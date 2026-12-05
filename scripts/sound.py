"""Sound design, generated entirely in code (no samples, so no licensing risk).

Builds a music bed + sound effects from the timeline and mixes them under the voice:
  - music: a medieval tabor drum + pipe tune whose energy follows each scene's "sound" mood
  - whoosh on every camera cut, a low hit on every highlighted key word
  - crowd stomps and murmur under dancing scenes
  - "stop" moods cut the music dead (the story's silence beat)
Scene moods (scenes.json, per scene): "sound": {"mood": "dance"|"dark"|"calm"|"stop", "energy": 0..1}
Usage: called by build_episode.py; or  python3 scripts/sound.py episodes/<id>  after a build.
"""
import json, os, re, subprocess, sys
import numpy as np

SR = 48000
FPS = 30
rng = np.random.default_rng(1518)
norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)


def lowpass(x, k):
    """cheap one-pole low-pass, k in (0,1]: smaller = darker"""
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y


def drum(big=False):
    n = int(SR * (0.5 if big else 0.28)); t = np.arange(n) / SR
    f = (70 if big else 110) * (1 + 1.5 * np.exp(-t * 30))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18 if big else 0.09)
    snare = rng.standard_normal(n) * env(n, 0.001, 0.03) * (0.15 if big else 0.35)
    return (body + snare) * (1.0 if big else 0.7)


def pipe_note(freq, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 4)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)  # reedy
    breath = lowpass(rng.standard_normal(n), 0.3) * 0.04
    a = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.05).clip(0)
    return (tone + breath) * a * 0.22


# D dorian tune, 8 bars of 8th notes (0 = rest)
D = 293.66
SCALE = {k: D * 2 ** (s / 12) for k, s in zip("defgabCD", [0, 2, 3, 5, 7, 9, 10, 12])}
TUNE = "dfafgfedd0faCaga" "fgabagfeddefg0ed" "afaCaCDCaggfedd0" "faCDCagfedefdd00"


def music(seconds, moods):
    """moods: list of (t0, t1, mood, energy)"""
    n = int(seconds * SR) + SR
    out = np.zeros(n)
    bpm = 116; beat = 60 / bpm; eighth = beat / 2
    t = 0.0; i = 0
    while t < seconds:
        m = next((x for x in moods if x[0] <= t < x[1]), (0, 0, "stop", 0))
        mood, e = m[2], m[3]
        s = int(t * SR)
        if mood == "dance":
            if i % 2 == 0:  # drum on every beat, big on the 1
                d = drum(i % 8 == 0) * (0.5 + 0.5 * e); out[s:s + len(d)] += d[: n - s]
            elif e > 0.6 and i % 4 == 3:
                d = drum() * 0.4; out[s:s + len(d)] += d[: n - s]
            if e > 0.25:
                c = TUNE[i % len(TUNE)]
                if c != "0":
                    p = pipe_note(SCALE[c] * (2 if e > 0.85 and (i // 32) % 2 else 1), eighth * 0.95) * (0.4 + 0.6 * e)
                    out[s:s + len(p)] += p[: n - s]
        elif mood in ("dark", "calm") and i % 16 == 0:  # a slow drone note every 2 bars
            dur = eighth * 16; f = D / 2 if mood == "dark" else D
            k = int(SR * dur); tt = np.arange(k) / SR
            dr = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.sin(np.pi * tt / dur) * 0.12
            out[s:s + k] += dr[: n - s]
        t += eighth; i += 1
    return out


def whoosh():
    n = int(SR * 0.32); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sweep = np.empty(n); acc = 0.0
    for j in range(n):  # resonant-ish sweep: low-pass opening then closing
        k = 0.02 + 0.5 * np.sin(np.pi * j / n) ** 2
        acc += k * (noise[j] - acc); sweep[j] = acc
    return sweep * np.sin(np.pi * t / t[-1]) ** 2 * 0.35


def hit():
    n = int(SR * 0.6); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * 55 * t * (1 + 0.8 * np.exp(-t * 25))) * env(n, 0.002, 0.25)
    click = rng.standard_normal(n) * env(n, 0.0005, 0.012) * 0.6
    return (boom + click) * 0.55


def crowd(seconds, energy):
    n = int(seconds * SR)
    mur = lowpass(rng.standard_normal(n), 0.04) * 0.25 * energy
    out = mur.copy()
    for _ in range(int(seconds * 6 * energy)):  # stomps
        s = int(rng.uniform(0, max(1, n - SR * 0.2)))
        d = drum() * rng.uniform(0.08, 0.2); d = lowpass(d, 0.15)
        out[s:s + len(d)] += d[: n - s]
    return out


def cuts_for(scene, timed):
    """camera cut frames, same snapping rule as studio/src/town/shots.ts plan()"""
    keys = (scene.get("shot3d") or {}).get("keys") or [{}, {}]
    a0, b0 = timed["from"], timed["from"] + timed["duration"]; n = len(keys); cuts = [a0]
    for j in range(1, n):
        on = keys[j].get("on")
        w = next((x for x in timed["words"] if on and x["start"] > cuts[-1] + 12 and norm(x["text"]).startswith(norm(on))), None)
        cuts.append(max(cuts[-1] + 12, w["start"] - 2) if w else round(a0 + (b0 - a0) * j / n))
    return cuts


DEFAULT = {"mood": "dance", "energy": 0.5}


def design(timeline, scenes, voice_path, out_path):
    total = timeline["totalFrames"] / FPS
    moods, fx = [], np.zeros(int(total * SR) + SR)
    def add(sig, at, g=1.0):
        s = int(at * SR)
        if s < len(fx): fx[s:s + len(sig)] += (sig * g)[: len(fx) - s]
    W, H = whoosh(), hit()
    recorded = any(sc.get("sfx") for sc in scenes)  # real recorded SFX come later as a stem (sfx_stem.py): music only here
    for sc, tm in zip(scenes, timeline["scenes"]):
        snd = {**DEFAULT, **(sc.get("sound") or {})}
        t0, t1 = tm["from"] / FPS, (tm["from"] + tm["duration"]) / FPS
        moods.append((t0, t1, snd["mood"], snd["energy"]))
        if recorded: continue
        for c in cuts_for(sc, tm):
            if c > 0: add(W, c / FPS - 0.16, 0.8)
        hi = {norm(w) for h in sc.get("highlight", []) for w in h.split()}
        prev = False
        for w in tm["words"]:
            on = norm(w["text"]) in hi
            if on and not prev: add(H, w["start"] / FPS - 0.02, 0.9)
            prev = on
        if snd["mood"] == "dance" and snd["energy"] > 0.3:
            add(crowd(t1 - t0, snd["energy"]), t0, 0.7)
        for x in snd.get("hits", []):  # extra one-off hits on named words, e.g. the final drum
            w = next((y for y in tm["words"] if norm(y["text"]).startswith(norm(x))), None)
            if w: add(drum(True) * 1.4, w["start"] / FPS)
    bed = music(total, moods)[: len(fx)]
    bed = np.pad(bed, (0, max(0, len(fx) - len(bed))))
    mix = bed * 0.55 + fx * 0.6
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    tmp = out_path + ".sfx.wav"
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    import wave
    with wave.open(tmp, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
    # duck the bed under the voice (sidechain), then loudness-normalise the whole mix
    fc = ("[1:a]volume=0.32[bed];[bed][0:a]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[duck];"
          "[0:a][duck]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", voice_path, "-i", tmp, "-filter_complex", fc,
                    "-map", "[out]", "-ar", "48000", "-b:a", "192k", out_path], check=True)
    os.remove(tmp)


if __name__ == "__main__":
    ep_dir = sys.argv[1]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pub = os.path.join(root, "studio", "public", "episode")
    tl = json.load(open(os.path.join(pub, "timeline.json")))
    sc = json.load(open(os.path.join(ep_dir, "scenes.json")))["scenes"]
    v = os.path.join(pub, "voice.mp3")
    design(tl, sc, v, os.path.join(pub, "mix.mp3"))
    print("[sound] wrote", os.path.join(pub, "mix.mp3"))
