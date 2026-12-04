#!/usr/bin/env python3
"""Turn episodes/<id>/scenes.json into studio/public/episode/{timeline.json,voice.mp3}.

Voice: free Microsoft Edge neural voices via `edge-tts` (no API key). Word timings
come from the TTS itself, so captions are synced without Whisper. If TTS is not
reachable, timings are estimated (3.0 words/s) and the video renders silent, and
QC will fail it on purpose.

Usage: python3 scripts/build_episode.py episodes/001-molasses-flood
"""
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile

FPS = 30
GAP = 0.28          # seconds of breath between scenes
TAIL = 1.2          # seconds after the last line
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "studio", "public", "episode")


def ffprobe_duration(path: str) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", path], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


async def tts_scene(text: str, voice: str, path: str, rate: str):
    import edge_tts  # imported lazily so the fallback works without it
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"text": chunk["text"], "start": chunk["offset"] / 1e7,
                              "end": (chunk["offset"] + chunk["duration"]) / 1e7})
    return words


def _prop_words(text: str, dur: float):
    """fallback word timings: spread words over the clip by length"""
    toks = text.split(); w = [len(t) + 2 for t in toks]; tot = sum(w); t = 0.0; out = []
    for tok, n in zip(toks, w):
        d = dur * n / tot; out.append({"text": tok, "start": t, "end": t + d - 0.03}); t += d
    return out


def _pause_words(text: str, path: str, dur: float):
    """fallback that still lands on the voice: split the line at its punctuation, match those chunks to the
    pauses ffmpeg hears in the clip, then spread each chunk's words by length"""
    import re as _re
    out = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in _re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in _re.findall(r"silence_end: ([0-9.]+)", out)]
    pauses = [(a, b) for a, b in zip(st, en) if 0.15 < a < dur - 0.15]
    toks = text.split()
    breaks = [i + 1 for i, t in enumerate(toks[:-1]) if _re.search(r"[,.:;!?]$", t)]
    if not pauses or not breaks:
        return _prop_words(text, dur)
    # keep the longest pauses, as many as there are punctuation breaks (or fewer)
    pauses = sorted(sorted(pauses, key=lambda p: p[0] - p[1])[: len(breaks)])
    # choose which breaks they belong to: the break whose length-share is nearest to each pause time
    w = [len(t) + 2 for t in toks]; tot = sum(w); cum = [sum(w[:b]) / tot * dur for b in breaks]
    used, chosen = set(), []
    for a, b in pauses:
        k = min((k for k in range(len(breaks)) if k not in used), key=lambda k: abs(cum[k] - a), default=None)
        if k is not None: used.add(k); chosen.append((breaks[k], a, b))
    chosen.sort()
    words, i0, t0 = [], 0, 0.0
    for brk, a, b in chosen + [(len(toks), dur, dur)]:
        if brk <= i0 or a <= t0: continue
        for x in _prop_words(" ".join(toks[i0:brk]), a - t0):
            words.append({"text": x["text"], "start": t0 + x["start"], "end": t0 + x["end"]})
        i0, t0 = brk, b
    return words if len(words) == len(toks) else _prop_words(text, dur)


_WHISPER = []


def align_words(text: str, path: str, dur: float):
    """word timings for a recorded line: Whisper word timestamps mapped onto the script words"""
    src = path
    try:
        if not _WHISPER:
            from faster_whisper import WhisperModel
            _WHISPER.append(WhisperModel("base.en", device="cpu", compute_type="int8"))
        import numpy as _np  # decode with ffmpeg ourselves: the PyAV that faster-whisper ships can break on mp3
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        path = _np.frombuffer(pcm, _np.float32).copy()
        try:
            segs, _ = _WHISPER[0].transcribe(path, word_timestamps=True, language="en", initial_prompt=text)
            heard = [w for sg in segs for w in (sg.words or [])]
        except TypeError:
            segs, _ = _WHISPER[0].transcribe(path, word_timestamps=True)
            heard = [w for sg in segs for w in (sg.words or [])]
    except Exception as e:
        import traceback
        print(f"[voice] alignment unavailable ({e.__class__.__name__}: {e}) at {traceback.format_exc().strip().splitlines()[-3:]}; using pauses + word length", file=sys.stderr)
        return _pause_words(text, src, dur)
    import difflib, re as _re
    nz = lambda x: _re.sub(r"[^a-z0-9]", "", x.lower())
    toks = text.split()
    sm = difflib.SequenceMatcher(a=[nz(t) for t in toks], b=[nz(w.word) for w in heard], autojunk=False)
    times = [None] * len(toks)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            times[a + k] = (heard[b + k].start, heard[b + k].end)
    # fill words Whisper missed by interpolating between their neighbours
    est = _prop_words(text, dur)
    for i in range(len(toks)):
        if times[i] is None:
            prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
            nxt = next((times[j][0] for j in range(i + 1, len(toks)) if times[j]), dur)
            run = [j for j in range(i, len(toks)) if times[j] is None]
            run = run[: next((k for k, j in enumerate(run) if j != i + k), len(run))]
            span = (nxt - prev) / max(1, len(run))
            for k, j in enumerate(run):
                times[j] = (prev + k * span, prev + (k + 1) * span - 0.03)
    matched = sum(n for _, _, n in sm.get_matching_blocks())
    print(f"[voice] aligned {matched}/{len(toks)} words", file=sys.stderr)
    return [{"text": t, "start": a, "end": b} for t, (a, b) in zip(toks, times)]


def recorded_scene(url: str, text: str, path: str, tempo: float):
    """a pre-made voice line (e.g. vidIQ/ElevenLabs): download, speed up a touch, trim silence, align words"""
    import urllib.request
    raw = path + ".src.mp3"
    for attempt in range(4):
        try:
            urllib.request.urlretrieve(url, raw); break
        except Exception:
            if attempt == 3: raise
            import time; time.sleep(3 * 2 ** attempt)
    trim = "silenceremove=start_periods=1:start_threshold=-45dB"
    af = f"{trim},areverse,{trim},areverse,atempo={tempo}"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", af, "-ar", "48000", path], check=True)
    dur = ffprobe_duration(path)
    return align_words(text, path, dur)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ep_dir = os.path.abspath(sys.argv[1])
    ep = json.load(open(os.path.join(ep_dir, "scenes.json")))
    voice = ep.get("voice", "en-US-AndrewMultilingualNeural")
    rate = ep.get("voiceRate", "+6%")
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)

    tmp = tempfile.mkdtemp()
    clips, timed, t = [], [], 0.0
    have_voice = True
    for i, scene in enumerate(ep["scenes"]):
        words, dur = [], None
        if have_voice:
            path = os.path.join(tmp, f"s{i:02d}.mp3")
            for attempt in range(5):  # the free voice service drops connections now and then: retry with backoff
                try:
                    if ep.get("voFiles"):
                        words = recorded_scene(ep["voFiles"][i], scene["line"], path, float(ep.get("voTempo", 1.0)))
                    else:
                        words = asyncio.run(tts_scene(scene["line"], voice, path, rate))
                    dur = ffprobe_duration(path)
                    clips.append((path, dur))
                    break
                except ImportError as e:
                    err = e; break
                except Exception as e:  # network blocked, service hiccup, etc.
                    err = e
                    print(f"[voice] scene {i + 1} attempt {attempt + 1} failed ({e.__class__.__name__}); retrying", file=sys.stderr)
                    import time; time.sleep(4 * 2 ** attempt)
            if dur is None:
                print(f"[voice] TTS unavailable ({err.__class__.__name__}: {err}); estimating timings, no audio", file=sys.stderr)
                if os.environ.get("CI"):  # never spend a 40-minute cloud render on a silent video
                    sys.exit("[voice] no voice on CI: stopping before render")
                have_voice = False
                clips = []
        if not have_voice:
            toks = scene["line"].split()
            per = 1 / 3.0
            words = [{"text": w, "start": k * per, "end": (k + 1) * per - 0.05} for k, w in enumerate(toks)]
            dur = len(toks) * per + 0.2
        start = t
        seg = dur + GAP + (TAIL if i == len(ep["scenes"]) - 1 else 0)
        timed.append({**scene,
                      "from": round(start * FPS),
                      "duration": round((start + seg) * FPS) - round(start * FPS),
                      "words": [{"text": w["text"], "start": round((start + w["start"]) * FPS),
                                 "end": round((start + w["end"]) * FPS)} for w in words]})
        t += seg

    audio = None
    if have_voice and clips:
        # build one track: each clip padded with its gap, then loudness-normalised to -14 LUFS
        inputs, filters = [], []
        for k, (path, dur) in enumerate(clips):
            pad = GAP + (TAIL if k == len(clips) - 1 else 0)
            inputs += ["-i", path]
            filters.append(f"[{k}:a]aresample=48000,apad=pad_dur={pad}[a{k}]")
        concat = "".join(f"[a{k}]" for k in range(len(clips)))
        fc = ";".join(filters) + f";{concat}concat=n={len(clips)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[out]"
        dst = os.path.join(OUT, "voice.mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc, "-map", "[out]",
                        "-ar", "48000", "-b:a", "192k", dst], check=True)
        audio = "episode/voice.mp3"

    total = round(t * FPS)
    timeline = {k: v for k, v in ep.items() if k != "scenes"}
    timeline.update({"fps": FPS, "totalFrames": total, "audio": audio, "music": None, "scenes": timed})
    if audio:  # code-generated music + sound effects mixed under the voice (scripts/sound.py)
        try:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import sound
            sound.design(timeline, ep["scenes"], os.path.join(OUT, "voice.mp3"), os.path.join(OUT, "mix.mp3"))
            timeline["audio"] = "episode/mix.mp3"
            print("[sound] music + effects mixed under the voice")
        except Exception as e:
            print(f"[sound] skipped ({e.__class__.__name__}: {e})", file=sys.stderr)
            if os.environ.get("CI"):
                sys.exit("[sound] sound design failed on CI: stopping before render")
    json.dump(timeline, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
    # AI-image episodes: ship the picture list and the pictures next to the timeline
    if os.path.exists(os.path.join(ep_dir, "images.json")):
        shutil.copy(os.path.join(ep_dir, "images.json"), os.path.join(OUT, "images.json"))
        if os.path.isdir(os.path.join(ep_dir, "img")):
            shutil.copytree(os.path.join(ep_dir, "img"), os.path.join(OUT, "img"), dirs_exist_ok=True)
    print(f"[build] {len(timed)} scenes, {t:.1f}s, voice={'yes' if audio else 'NO'} -> {OUT}")


if __name__ == "__main__":
    main()
