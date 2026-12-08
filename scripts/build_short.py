#!/usr/bin/env python3
"""Fast Shorts pipeline ("Absurd But True" template).

episodes/<id>/short.json  ->  studio/public/short/{timeline.json, audio.wav}
Then render with:  npx --prefix studio remotion render src/index.ts AbsurdShort out/<id>.mp4

Voice: Kokoro (local, free, no network after the model download). Set KOKORO_DIR to the
folder holding kokoro.onnx and voices.bin. Word timings: each line is split at punctuation,
every chunk is voiced separately, and words inside a chunk are spread by length.

Sound: if SFX_DIR points at a folder of sound effects (the owner's licensed library, never
committed), whooshes land on every cut, a hit on every stamp, and an ambience bed runs low
under the voice. Without SFX_DIR the video gets voice only.

Usage: KOKORO_DIR=~/tts SFX_DIR=~/sfx python3 scripts/build_short.py episodes/101-beer-for-breakfast
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

FPS = 30
SR = 24000
LEAD = 0.15        # silence before the first word
GAP = 0.22         # breath between scenes
CHUNK_GAP = 0.12   # pause at commas / full stops inside a line
TAIL = 0.6
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "studio", "public", "short")

# role -> file name candidates inside SFX_DIR (first match wins)
SFX = {
    "whoosh": ["Whoosh/InspectorJ - Swoosh - Quick Stereo Whoosh.wav", "Whoosh/Cinematic Whoosh.mp3"],
    "whoosh2": ["Stutters Risers/Short Whoosh.wav", "Whoosh/Cinematic Whoosh.mp3"],
    "hit": ["Cinematic/dramatic_hit_01.mp3", "Hits/HIT 1.wav"],
    "bighit": ["Cinematic/Bass_Boom.mp3", "Hits/HIT 3.wav"],
    "page": ["Paper/Mechanical Wave - Paper - Book Turning Page.wav"],
    "pop": ["Ui Sound/SoundCrib - Game Coin Collector - Coin Pick Up.wav"],
    "ambience": ["SFX/Crowd Talking Free Sound Effects.mp3", "RANDOM/Ambient/AMBIENT 1.wav"],
    "riser": ["Stutters Risers/Sharp Riser.wav"],
}


def load_audio(path: str) -> np.ndarray:
    """decode any file to mono float32 at SR with ffmpeg"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def chunks_of(line: str):
    parts = re.split(r"(?<=[.,?!:;])\s+", line.strip())
    return [p for p in parts if p]


def synth(kokoro, text: str, voice: str, speed: float) -> np.ndarray:
    lang = "en-gb" if voice.startswith("b") else "en-us"
    s, sr = kokoro.create(text, voice=voice, speed=speed, lang=lang)
    assert sr == SR
    # trim leading/trailing near-silence so timings are tight
    idx = np.where(np.abs(s) > 0.01)[0]
    if len(idx):
        s = s[max(0, idx[0] - 600): idx[-1] + 1200]
    return s.astype(np.float32)


def spread_words(text: str, start: float, dur: float):
    toks = text.split()
    w = [len(re.sub(r"\W", "", t)) + 1.5 for t in toks]
    tot = sum(w); t = start; out = []
    for tok, n in zip(toks, w):
        d = dur * n / tot
        out.append({"text": tok, "start": round(t, 3), "end": round(t + d - 0.02, 3)})
        t += d
    return out


def main(ep_dir: str):
    spec = json.load(open(os.path.join(ep_dir, "short.json")))
    vo = spec.get("voFile")
    if vo:
        vo = os.path.expanduser(os.path.join(ep_dir, vo) if not os.path.isabs(vo) else vo)
        voice_track, scenes, t = align_vo(vo, spec["scenes"])
    else:
        voice_track, scenes, t = kokoro_vo(spec)
    resolve_icons(scenes)
    finish(spec, voice_track, scenes, t)


def resolve_icons(scenes):
    path = os.path.join(ROOT, "studio", "node_modules", "@iconify-json", "game-icons", "icons.json")
    if not os.path.exists(path):
        return
    icons = json.load(open(path))["icons"]
    for sc in scenes:
        for a in sc.get("actors", []):
            if a.get("icon") and not a["icon"].startswith("fig-"):
                if a["icon"] not in icons:
                    raise SystemExit(f"unknown icon {a['icon']}")
                a["body"] = icons[a["icon"]]["body"]


def align_vo(path, specs):
    """one recorded take for the whole script: cut it at its longest pauses, one cut per scene change"""
    audio = load_audio(path)
    dur = len(audio) / SR
    out = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "silencedetect=n=-40dB:d=0.15", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    sil = [(a, b) for a, b in zip(st, en) if a > 0.3 and b < dur - 0.2]
    need = len(specs) - 1
    if len(sil) < need:
        raise SystemExit(f"VO has {len(sil)} usable pauses, need {need}")
    # choose one pause per scene change: the pauses whose position in *speech time* best matches
    # where each scene should end by its share of the script's characters (DP, keeps time order)
    def speech_at(t):
        return t - sum(min(b, t) - a for a, b in sil if a < t)
    total = speech_at(dur)
    clean = [re.sub(r"\[[^\]]*\]\s*", "", sc["line"]) for sc in specs]
    lens = [len(c) for c in clean]; cum = np.cumsum(lens) / sum(lens)
    exp = [total * cum[k] for k in range(need)]
    pos = [speech_at(a) for a, b in sil]; plen = [b - a for a, b in sil]
    n = len(sil); INF = 1e18
    seg = [total * l / sum(lens) for l in lens]          # expected speech seconds per scene
    def c(k, length):                                     # relative pace error of scene k, plus pause reward
        return ((length - seg[k]) / seg[k]) ** 2
    cost = [[INF] * n for _ in range(need)]; back = [[-1] * n for _ in range(need)]
    for j in range(n):
        cost[0][j] = c(0, pos[j]) - 0.15 * plen[j]
    for k in range(1, need):
        for j in range(k, n):
            for i in range(k - 1, j):
                v = cost[k - 1][i] + c(k, pos[j] - pos[i]) - 0.15 * plen[j]
                if v < cost[k][j]:
                    cost[k][j], back[k][j] = v, i
    j = min(range(n), key=lambda j: cost[need - 1][j] + c(need, total - pos[j])); pick = []
    for k in range(need - 1, -1, -1):
        pick.append(j); j = back[k][j]
    cuts = [sil[j] for j in reversed(pick)]
    voice_track = np.concatenate([np.zeros(int(LEAD * SR), np.float32), audio, np.zeros(int(TAIL * SR), np.float32)])
    bounds = [0.0] + [(a + b) / 2 for a, b in cuts] + [dur]
    scenes = []
    for i, sc in enumerate(specs):
        s0, s1 = bounds[i], bounds[i + 1]
        # speech inside the scene: from end of the previous pause to start of the next
        sp0 = cuts[i - 1][1] if i else 0.05
        sp1 = cuts[i][0] if i < need else dur - 0.1
        inner = [(a, b) for a, b in zip(st, en) if sp0 < a and b < sp1]
        chunks = chunks_of(re.sub(r"\[[^\]]*\]\s*", "", sc["line"]))
        # split speech span at its inner pauses, as many as there are punctuation chunks
        k = min(len(chunks) - 1, len(inner))
        ip = sorted(sorted(inner, key=lambda ab: ab[1] - ab[0], reverse=True)[:k])
        spans = []; a0 = sp0
        for a, b in ip:
            spans.append((a0, a)); a0 = b
        spans.append((a0, sp1))
        if len(spans) < len(chunks):  # merge leftover chunks into the last span
            chunks = chunks[:len(spans) - 1] + [" ".join(chunks[len(spans) - 1:])]
        words = []
        for ch, (a, b) in zip(chunks, spans):
            words += spread_words(ch, a + LEAD, max(0.2, b - a))
        scenes.append({**sc, "line": re.sub(r"\[[^\]]*\]\s*", "", sc["line"]), "start": s0 + LEAD if i else 0.0, "end": s1 + LEAD, "words": words})
    return voice_track, scenes, dur + LEAD + TAIL


def kokoro_vo(spec):
    from kokoro_onnx import Kokoro
    kd = os.path.expanduser(os.environ.get("KOKORO_DIR", "~/tts"))
    kokoro = Kokoro(os.path.join(kd, "kokoro.onnx"), os.path.join(kd, "voices.bin"))
    voice, speed = spec.get("voice", "bm_george"), float(spec.get("speed", 1.05))

    pieces = [np.zeros(int(LEAD * SR), np.float32)]
    t = LEAD
    scenes = []
    for i, sc in enumerate(spec["scenes"]):
        sc = {**sc, "line": re.sub(r"\[[^\]]*\]\s*", "", sc["line"])}
        s_start = t
        words = []
        for j, ch in enumerate(chunks_of(sc["line"])):
            a = synth(kokoro, ch, voice, speed)
            dur = len(a) / SR
            words += spread_words(ch, t, dur)
            pieces.append(a); t += dur
            pause = CHUNK_GAP * (2 if ch.endswith((".", "?", "!")) else 1)
            pieces.append(np.zeros(int(pause * SR), np.float32)); t += pause
        pieces.append(np.zeros(int(GAP * SR), np.float32)); t += GAP
        scenes.append({**sc, "start": s_start, "end": t, "words": words})
    pieces.append(np.zeros(int(TAIL * SR), np.float32)); t += TAIL
    return np.concatenate(pieces), scenes, t


def finish(spec, voice_track, scenes, t):

    # frames
    for sc in scenes:
        sc["from"] = int(round(sc["start"] * FPS)) if sc is not scenes[0] else 0
    for a, b in zip(scenes, scenes[1:] + [None]):
        a["duration"] = (b["from"] if b else int(round(t * FPS))) - a["from"]
        for w in a["words"]:
            w["f0"] = int(round(w["start"] * FPS)) - a["from"]
            w["f1"] = int(round(w["end"] * FPS)) - a["from"]

    # actors enter on the beat: "at" names a word to wait for; otherwise they are spread over the line
    for sc in scenes:
        acts = sc.get("actors", []); ws = sc["words"]; n = len(acts)
        for i, a in enumerate(acts):
            if "delay" in a and "at" not in a:
                continue
            f = None
            if a.get("at"):
                for w in ws:
                    if re.sub(r"\W", "", w["text"]).lower().startswith(a["at"].lower()):
                        f = w["f0"]; break
            if f is None:
                f = ws[min(len(ws) - 1, int(len(ws) * i / max(1, n) * 0.75))]["f0"] if ws and i else 0
            a["delay"] = max(0, f)
        # never an empty frame: the earliest actor is on screen from the cut (max 0.4 s in)
        if acts and min(a["delay"] for a in acts) > 12:
            min(acts, key=lambda a: a["delay"])["delay"] = 6

    mix = voice_track * 0.95
    sfx_dir = os.environ.get("SFX_DIR")
    cues = []
    if sfx_dir and os.path.isdir(sfx_dir):
        cache = {}

        def get(role):
            if role not in cache:
                cache[role] = None
                for rel in SFX.get(role, []):
                    p = os.path.join(sfx_dir, rel)
                    if os.path.exists(p):
                        cache[role] = load_audio(p); break
            return cache[role]

        def place(role, at, gain):
            s = get(role)
            if s is None: return
            i0 = int(at * SR)
            if i0 >= len(mix): return
            seg = s[: len(mix) - i0]
            mix[i0:i0 + len(seg)] += seg * gain
            cues.append({"role": role, "t": round(at, 2)})

        amb = get("ambience")
        if amb is not None:
            reps = int(np.ceil(len(mix) / len(amb)))
            bed = np.tile(amb, reps)[: len(mix)]
            fade = np.minimum(1, np.arange(len(mix)) / (SR * 1.0))
            mix += bed * 0.06 * fade
        for k, sc in enumerate(scenes):
            if k > 0:
                place("whoosh" if k % 2 else "whoosh2", max(0, sc["start"] - 0.18), 0.35)
            if sc.get("stamp"):
                at = sc["start"] + (sc["end"] - sc["start"]) * float(sc.get("stampAt", 0.5))
                sc["stampFrame"] = int(round((at - sc["start"]) * FPS))
                place("bighit" if sc.get("stampStyle") == "big" else "hit", at, 0.45 if sc.get("stampStyle") == "big" else 0.3)
            for a in sc.get("actors", []):
                if a.get("anim") in ("pop", "grow"):
                    place("pop", sc["start"] + a.get("delay", 0) / FPS + 0.05, 0.12)
        peak = np.max(np.abs(mix))
        if peak > 0.98:
            mix *= 0.98 / peak
    for sc in scenes:
        if sc.get("stamp") and "stampFrame" not in sc:
            sc["stampFrame"] = int(round(sc["duration"] * float(sc.get("stampAt", 0.5))))

    os.makedirs(OUT, exist_ok=True)
    raw = os.path.join(OUT, "audio_raw.wav")
    sf.write(raw, mix, SR)
    # YouTube plays at about -14 LUFS: two-pass-free loudnorm is close enough for Shorts
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
                    os.path.join(OUT, "audio.wav")], check=True)
    os.remove(raw)
    total = int(round(t * FPS))
    timeline = {"style": spec.get("style", "emoji"), "look": spec.get("look"), "title": spec["title"], "series": spec.get("series", "ABSURD BUT TRUE"), "fps": FPS,
                "totalFrames": total, "audio": "short/audio.wav", "scenes": scenes, "sfx": cues}
    json.dump(timeline, open(os.path.join(OUT, "timeline.json"), "w"), ensure_ascii=False, indent=1)
    print(f"built {len(scenes)} scenes, {t:.1f}s, {len(cues)} sfx cues -> {OUT}")


if __name__ == "__main__":
    main(sys.argv[1])
