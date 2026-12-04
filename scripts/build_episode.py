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
