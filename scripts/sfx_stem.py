"""Build a mixed sound-effects stem for one render, from a local library of recorded SFX.

The library files stay on the owner's drive (licensed packs, never committed). This script mixes them against a
render's timeline.json into ONE track (episodes/<id>/sfx_stem.m4a) that the "Final mix" workflow lays under the video.

Usage: python3 scripts/sfx_stem.py episodes/002-dancing-plague /path/to/sfxlib
The library is a folder of 48 kHz stereo wavs named by role (whoosh1, whoosh2, whoosh_hit, boom, hit1, hit2, ominous,
riser, murmur, crowd, wind, wind_gust, bell, drumroll, thuds, fire, distant, eerie). Scene cues come from scenes.json
"sfx": {"beds": [[name, gain], ...], "on": {word: [name, gain]}, "lead": [[name, gain, seconds_before_scene_end]]}.
"""
import json, os, re, subprocess, sys, wave
import numpy as np

SR = 48000
FPS = 30
norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())


def load(lib, name):
    with wave.open(os.path.join(lib, name + ".wav")) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
    return x.reshape(-1, 2)


def cuts_for(scene, tm):
    keys = (scene.get("shot3d") or {}).get("keys") or [{}, {}]
    a0, b0 = tm["from"], tm["from"] + tm["duration"]; n = len(keys); cuts = [(a0, keys[0])]
    for j in range(1, n):
        on = keys[j].get("on"); last = cuts[-1][0]
        w = next((x for x in tm["words"] if on and x["start"] > last + 12 and norm(x["text"]).startswith(norm(on))), None)
        cuts.append((max(last + 12, w["start"] - 2) if w else round(a0 + (b0 - a0) * j / n), keys[j]))
    return cuts


def main(ep_dir, lib):
    tl = json.load(open(os.path.join(ep_dir, "timeline.json")))
    scenes = json.load(open(os.path.join(ep_dir, "scenes.json")))["scenes"]
    total = tl["totalFrames"] / FPS
    out = np.zeros((int(total * SR) + SR, 2), np.float32)
    cache = {}
    def snd(n):
        if n not in cache: cache[n] = load(lib, n)
        return cache[n]
    def add(name, t, g, length=None, fade=0.4):
        x = snd(name)
        if length is not None:
            n = int(length * SR)
            if n > len(x): x = np.tile(x, (n // len(x) + 1, 1))
            x = x[:n].copy(); f = min(int(fade * SR), n // 2)
            ramp = np.linspace(0, 1, f)[:, None]; x[:f] *= ramp; x[-f:] *= ramp[::-1]
        s = max(0, int(t * SR)); e = min(len(out), s + len(x))
        if e > s: out[s:e] += x[: e - s] * g
    k = 0
    for sc, tm in zip(scenes, tl["scenes"]):
        t0, t1 = tm["from"] / FPS, (tm["from"] + tm["duration"]) / FPS
        cue = sc.get("sfx") or {}
        for name, g in cue.get("beds", []):
            add(name, t0, g, length=t1 - t0, fade=0.5)
        for c, key in cuts_for(sc, tm):
            if c == 0: continue
            if key.get("move") == "crash": add("whoosh_hit", c / FPS - 0.12, 0.35)
            else: add("whoosh1" if k % 2 else "whoosh2", c / FPS - 0.12, 0.45); k += 1
        hi = {norm(w) for h in sc.get("highlight", []) for w in h.split()}
        prev = False
        for w in tm["words"]:
            on = norm(w["text"]) in hi
            if on and not prev: add("hit1" if k % 2 else "hit2", w["start"] / FPS - 0.03, 0.4); k += 1
            prev = on
        for word, (name, g, *ln) in (cue.get("on") or {}).items():
            w = next((x for x in tm["words"] if norm(x["text"]).startswith(norm(word))), None)
            if w: add(name, w["start"] / FPS - 0.05, g, length=ln[0] if ln else None)
        for name, g, before in cue.get("lead", []):
            add(name, t1 - before, g)
        if sc.get("caption"): add("boom", t0, 0.35)
    peak = np.abs(out).max()
    if peak > 0.98: out *= 0.98 / peak
    tmp = os.path.join(ep_dir, "_sfx.wav")
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
    dst = os.path.join(ep_dir, "sfx_stem.m4a")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-c:a", "aac", "-b:a", "160k", dst], check=True)
    os.remove(tmp)
    print("[sfx] wrote", dst, f"{total:.1f}s, peak {peak:.2f}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
