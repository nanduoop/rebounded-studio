#!/usr/bin/env python3
"""Automatic QC for a rendered video. Free: uses only ffmpeg/ffprobe.

Checks the mechanical mishaps (length, size, fps, audio present, loudness, peaks,
long silences, black frames, frozen video) and writes a Markdown report. With
--frames DIR it also saves one frame every 2 seconds plus a contact sheet for the
AI visual pass (Claude Code / Codex look at those images).

Usage: python3 scripts/qc.py out/video.mp4 [--frames out/frames] [--report out/qc.md] [--kind short|long]
Exit code 1 if any hard check fails.
"""
import argparse
import json
import os
import re
import subprocess
import sys


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    return json.loads(out.stdout)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--frames")
    ap.add_argument("--report", default="out/qc.md")
    ap.add_argument("--kind", default="short", choices=["short", "long"])
    a = ap.parse_args()

    info = probe(a.video)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    results = []  # (name, ok, detail, hard)

    def add(name, ok, detail, hard=True):
        results.append((name, ok, detail, hard))

    lo, hi = (61, 180) if a.kind == "short" else (240, 1200)
    add("Length", lo <= dur <= hi, f"{dur:.1f}s (target {lo} to {hi}s)")
    if v:
        w, h = int(v["width"]), int(v["height"])
        want = (1080, 1920) if a.kind == "short" else (1920, 1080)
        add("Resolution", (w, h) == want, f"{w}x{h} (target {want[0]}x{want[1]})")
        num, den = map(int, v["r_frame_rate"].split("/"))
        fps = num / den
        add("Frame rate", abs(fps - 30) < 0.5, f"{fps:.2f} fps")
    else:
        add("Video stream", False, "missing")

    if not au:
        add("Audio stream", False, "no audio track (voice missing)")
    else:
        add("Audio stream", True, f"{au['codec_name']} {au.get('sample_rate')} Hz")
        # loudness (EBU R128) and true peak
        r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-af", "ebur128=peak=true", "-f", "null", "-"])
        i_m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
        p_m = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)
        if i_m:
            lufs = float(i_m[-1])
            add("Loudness", -16.5 <= lufs <= -11.5, f"{lufs:.1f} LUFS (target -14)")
        if p_m:
            peak = float(p_m[-1])
            add("True peak", peak <= -0.5, f"{peak:.1f} dBTP (keep under -1)")
        # long silences inside the video (not counting the last 2 s)
        r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-af", "silencedetect=n=-45dB:d=1.5", "-f", "null", "-"])
        sil = [(float(s), float(e)) for s, e in zip(re.findall(r"silence_start: (-?[\d.]+)", r.stderr),
                                                   re.findall(r"silence_end: ([\d.]+)", r.stderr))]
        sil = [x for x in sil if x[0] < dur - 2]
        add("No dead air", not sil, "none" if not sil else ", ".join(f"{s:.1f}-{e:.1f}s" for s, e in sil[:5]))

    # black frames and frozen video
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.video, "-vf",
             "blackdetect=d=0.5:pix_th=0.06,freezedetect=n=0.002:d=2", "-an", "-f", "null", "-"])
    blacks = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", r.stderr)
    add("No black frames", not blacks, "none" if not blacks else ", ".join(f"{float(s):.1f}-{float(e):.1f}s" for s, e in blacks[:5]))
    freezes = re.findall(r"freeze_start: ([\d.]+)", r.stderr)
    add("No frozen video", not freezes, "none" if not freezes else ", ".join(f"at {float(s):.1f}s" for s in freezes[:5]))

    if a.frames:
        os.makedirs(a.frames, exist_ok=True)
        run(["ffmpeg", "-y", "-v", "error", "-i", a.video, "-vf", "fps=1/2,scale=360:-1", os.path.join(a.frames, "f%03d.jpg")])
        run(["ffmpeg", "-y", "-v", "error", "-i", a.video, "-vf", "fps=1/3,scale=270:-1,tile=6x5", "-frames:v", "1",
             os.path.join(a.frames, "contact_sheet.jpg")])

    hard_fail = any(not ok and hard for _, ok, _, hard in results)
    lines = [f"## QC report: {'PASS ✅' if not hard_fail else 'FAIL ❌'}", "",
             f"File: `{os.path.basename(a.video)}`", "", "| Check | Result | Detail |", "|---|---|---|"]
    lines += [f"| {n} | {'✅' if ok else '❌'} | {d} |" for n, ok, d, _ in results]
    lines += ["", "**Next:** AI visual pass on `frames/` (picture changes every 2 to 3 s, captions readable and in sync, "
              "characters consistent, nothing cut off, no glitches). See STUDIO.md section 7."]
    report = "\n".join(lines)
    os.makedirs(os.path.dirname(a.report) or ".", exist_ok=True)
    open(a.report, "w").write(report + "\n")
    print(report)
    sys.exit(1 if hard_fail else 0)


if __name__ == "__main__":
    main()
