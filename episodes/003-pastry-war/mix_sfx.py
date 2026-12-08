"""Mix sound effects into this episode's built Shorts timeline.

Run after scripts/build_short.py with SFX_DIR unset. The source voice track is
kept in audio.wav, so running the mix again does not layer effects twice.
Pass --sfx-dir to add texture from the studio's licensed library.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

import numpy as np
import soundfile as sf


# A zero-based scene index and a spoken cue, or an exact scene-relative flash frame.
# The opening and bombardment use the foreground ship's 40-frame firing cycle.
CUES = (
    (0, 1, "cannon", 0.21), (0, 41, "cannon", 0.14),
    (2, "stormed", "feet", 0.15), (2, "looted", "glass", 0.20),
    (7, "blockaded", "distant cannon", 0.14),
    (8, 41, "cannon", 0.23), (8, 81, "cannon", 0.16),
    (9, "charging", "crowd", 0.15),
    (10, "hit", "cannon", 0.25),
    (13, "funeral", "drum", 0.17), (13, "cannons", "distant cannon", 0.16),
    (14, "crowd", "crowd", 0.25),
    (15, "funeral", "drum", 0.14),
)


# Paths are relative to the external SFX library. The source files stay there.
LIBRARY = {
    "cannon": ("skymography/Artlist Original - Epic Moments - Echoing Gunshot.wav", 0.00, 0.30),
    "glass": ("skymography/BOOM Library - ICE Bomb Hit with glass debris.wav", 0.22, 0.37),
    "crowd": ("SFX/Crowd Talking Free Sound Effects.mp3", 5.00, 0.66),
}


def library_clip(folder, kind, rate, length):
    filename, offset, blend = LIBRARY[kind]
    audio = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(offset), "-i", folder / filename,
         "-t", str(length / rate), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"],
        stdout=subprocess.PIPE, check=True,
    ).stdout
    clip = np.frombuffer(audio, dtype="<f4").astype(np.float64)
    t = np.arange(len(clip)) / rate
    clip *= np.minimum(1, t / 0.018) * np.clip((len(clip) / rate - t) / 0.17, 0, 1)
    clip /= max(np.max(np.abs(clip), initial=0), 1e-9)
    return np.pad(clip[:length], (0, max(0, length - len(clip)))), blend


def effect(kind, rate, rng):
    seconds = {"cannon": 1.45, "distant cannon": 1.35, "glass": 0.9,
               "feet": 0.8, "crowd": 1.65, "drum": 1.35}[kind]
    t = np.arange(round(seconds * rate)) / rate
    wave = np.zeros_like(t)

    def noise(center, width):
        bins = np.fft.rfftfreq(len(t), 1 / rate)
        band = np.exp(-0.5 * ((bins - center) / width) ** 2)
        signal = np.fft.irfft(np.fft.rfft(rng.normal(size=len(t))) * band, n=len(t))
        return signal / max(np.max(np.abs(signal)), 1e-9)

    if kind in {"cannon", "distant cannon"}:
        bass = np.sin(2 * np.pi * (47 * t + 4 * (1 - np.exp(-12 * t))))
        wave = (0.70 * bass + 0.55 * noise(130, 135)) * np.exp(-4.5 * t)
        if kind == "cannon":
            wave += 0.45 * noise(1100, 950) * np.exp(-25 * t)
    elif kind == "glass":
        for delay, freq in zip(rng.uniform(0, 0.27, 13), rng.uniform(1500, 5900, 13)):
            u = np.maximum(0, t - delay)
            wave += np.sin(2 * np.pi * freq * u) * np.exp(-19 * u)
        wave += 0.7 * noise(3400, 1700) * np.exp(-14 * t)
    elif kind == "crowd":
        for _ in range(15):
            pitch = rng.uniform(94, 225)
            syllables = np.maximum(0, np.sin(2 * np.pi * rng.uniform(2, 5) * t + rng.uniform(0, 6))) ** 2
            phase = 2 * np.pi * (pitch * t + rng.uniform(0.7, 2.0) * np.sin(8 * t))
            chatter = sum(np.sin(harmonic * phase) / harmonic for harmonic in range(2, 7))
            wave += syllables * chatter
        wave += 1.6 * noise(730, 470)
        wave *= np.sin(np.pi * t / seconds) ** 1.2
    else:
        drum = kind == "drum"
        skin = noise(900 if drum else 340, 440 if drum else 230)
        for delay in ((0, 0.30, 0.59, 0.88) if drum else (0, 0.14, 0.32, 0.47, 0.64)):
            u = np.maximum(0, t - delay)
            body = np.sin(2 * np.pi * (106 if drum else 72) * u)
            wave += (skin * 0.47 + body * 0.53) * np.exp(-(22 if drum else 35) * u) * (t >= delay)

    # Short fades avoid clicks at placement and at the end of a tail.
    wave *= np.minimum(1, t / 0.008) * np.clip((seconds - t) / 0.085, 0, 1)
    return wave / max(np.max(np.abs(wave)), 1e-9)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build_dir", type=Path, help="directory with timeline.json and audio.wav")
    parser.add_argument("--sfx-dir", type=Path, help="studio SFX library for cannon, glass and crowd layers")
    args = parser.parse_args()
    folder = args.build_dir
    timeline_path = folder / "timeline.json"
    timeline = json.loads(timeline_path.read_text())
    voice, rate = sf.read(folder / "audio.wav", always_2d=True)
    fps = timeline["fps"]
    rng = np.random.default_rng(1838)
    mix = voice * 0.90
    samples = {}

    for index, cue, kind, gain in CUES:
        scene = timeline["scenes"][index]
        if isinstance(cue, str):
            word = next((w for w in scene["words"] if re.sub(r"[^a-z]", "", w["text"].lower()) == cue), None)
            if word is None:
                raise ValueError(f"Scene {index + 1} has no audio cue for {cue!r}")
            frame = word["f0"]
        else:
            frame = cue
        if not 0 <= frame < scene["duration"]:
            raise ValueError(f"Effect falls outside scene {index + 1}: {cue!r}")
        start = round((scene["from"] + frame) * rate / fps)
        signal = effect(kind, rate, rng)
        if args.sfx_dir and kind in LIBRARY:
            if kind not in samples:
                samples[kind] = library_clip(args.sfx_dir, kind, rate, len(signal))
            clip, blend = samples[kind]
            signal = signal * (1 - blend) + clip * blend
        signal = signal[: len(mix) - start]
        mix[start:start + len(signal)] += gain * signal[:, None]
        print(f"{start / rate:5.2f}s  {kind}")

    with tempfile.TemporaryDirectory(dir=folder) as temp:
        raw = Path(temp) / "mix.wav"
        sf.write(raw, mix, rate, subtype="FLOAT")
        normal = Path(temp) / "normalized.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw,
                        "-af", "loudnorm=I=-14:TP=-2:LRA=11", "-ar", str(rate), normal], check=True)
        normal.replace(folder / "pastry-mix.wav")
    timeline["audio"] = "short/pastry-mix.wav"
    timeline_path.write_text(json.dumps(timeline, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    main()
