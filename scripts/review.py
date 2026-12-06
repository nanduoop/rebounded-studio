#!/usr/bin/env python3
"""Owner review notes for Shorts (the "Thimbleworth Review Room" page).

The owner plays each Short on the review page, clicks a second on the timeline and
pins a note there. Notes live in the page's database (artifact slug in REVIEW.md);
this script mirrors them into the repo and lets Jev sort them.

  python3 scripts/review.py export dump.json        # db rows -> episodes/<ep>/review.json
  python3 scripts/review.py triage episodes/*/review.json   # Jev: priority, area, rule-or-one-off
  python3 scripts/review.py todo episodes/104-great-stink/review.json   # open notes as a checklist
  python3 scripts/review.py add <ep> <version> <video.mp4> [short.json]  # put a new render on the page

dump.json is a list of {"id", "data"} rows as the artifact db tools return them
(one collection per video: videos/<video-id>/comments), or {"<video-id>": [rows]}.
Standard library only (plus ffmpeg for `add`).
"""
import json
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PAGE = os.path.join(ROOT, "studio", "review-page")
sys.path.insert(0, HERE)
import jev  # noqa: E402

AREAS = {
    "visual": "What is drawn: sets, characters, props, colours, composition",
    "motion": "How things move: camera, walking, animation timing inside a shot",
    "caption": "On-screen words: captions, stamps, title cards",
    "voice": "Narration delivery, emotion, pronunciation",
    "sound": "Music, SFX, mix levels",
    "timing": "Cut points, pacing, holds that are too long or short",
    "script": "The words themselves: hook, facts, jokes, ending",
}


def fmt(t):
    t = float(t or 0)
    return f"{int(t // 60)}:{t % 60:04.1f}"


def _rows(dump):
    if isinstance(dump, dict):
        for vid, rows in dump.items():
            for r in rows:
                d = dict(r.get("data", r))
                d.setdefault("video", vid)
                yield r.get("id"), d
    else:
        for r in dump:
            yield r.get("id"), dict(r.get("data", r))


def export(path):
    dump = json.load(open(path))
    by_ep = {}
    for cid, d in _rows(dump):
        ep = d.get("episode") or re.sub(r"-v\d+$", "", d.get("video", ""))
        if not ep:
            continue
        by_ep.setdefault(ep, []).append({"id": cid, **{k: d.get(k) for k in (
            "video", "version", "t", "t2", "line", "lineText", "kind", "status", "text", "reply", "jev", "createdAt", "updatedAt")}})
    for ep, notes in by_ep.items():
        out = os.path.join(ROOT, "episodes", ep, "review.json")
        old = {}
        if os.path.exists(out):
            old = {n["id"]: n for n in json.load(open(out)).get("notes", [])}
        for n in notes:  # keep Jev's verdict from an earlier triage when the db copy has none
            if not n.get("jev") and old.get(n["id"], {}).get("jev"):
                n["jev"] = old[n["id"]]["jev"]
        notes.sort(key=lambda n: (n.get("video") or "", float(n.get("t") or 0)))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump({"episode": ep, "synced": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                   "open": sum(n["status"] == "open" for n in notes), "notes": notes},
                  open(out, "w"), indent=1, ensure_ascii=False)
        print(f"{out}: {len(notes)} notes")


def triage(paths):
    """Jev judges each open note without a verdict: how much it hurts the video,
    which part of the pipeline owns it, and whether it is a general rule for every
    future Short (those go into the template) or a one-off fix."""
    for path in paths:
        doc = json.load(open(path))
        changed = False
        for n in doc.get("notes", []):
            if n.get("status") not in ("open", "doing") or n.get("jev"):
                continue
            state = {"video": n.get("video"), "at": fmt(n.get("t")), "script_line_near": n.get("lineText"),
                     "owner_tagged_as": n.get("kind"), "owner_note": n.get("text")}
            qs = {
                "impact": {"type": "score", "instructions": "How much does the problem in this owner note hurt viewer retention if left unfixed?",
                           "criteria": ["Cosmetic, few would notice", "Noticeable, small drop", "Clear problem, viewers likely skip here",
                                        "Severe, breaks the video or the story"]},
                "area": {"type": "choice", "instructions": "Which part of the studio pipeline has to change to apply this note?", "criteria": AREAS},
                "rule": {"type": "noul", "instructions": "Is this note a general rule that should apply to every future Short "
                                                        "(style, pacing, captions, look), rather than a one-off fix for this exact moment?"},
            }
            ans, tok = jev.decide(state, qs)
            if ans is None:
                print("[review] Jev unavailable; notes left unsorted")
                return
            impact = jev._p(ans, "impact", "score")
            n["jev"] = {"priority": 1 if impact >= 2.3 else 2 if impact >= 1.3 else 3, "impact": round(impact, 2),
                        "area": (ans.get("area") or {}).get("choice"), "rule": round(jev._p(ans, "rule"), 2)}
            jev._log("review", f"{n.get('video')}@{fmt(n.get('t'))}", ans, n["jev"], tok)
            changed = True
        if changed:
            json.dump(doc, open(path, "w"), indent=1, ensure_ascii=False)
            print(f"{path}: sorted")
    print(jev.totals_line())


def todo(path):
    doc = json.load(open(path))
    notes = [n for n in doc.get("notes", []) if n.get("status") in ("open", "doing")]
    notes.sort(key=lambda n: ((n.get("jev") or {}).get("priority", 9), float(n.get("t") or 0)))
    print(f"## Owner notes for {doc['episode']} ({len(notes)} open)\n")
    for n in notes:
        j = n.get("jev") or {}
        tag = f"P{j['priority']} " if j.get("priority") else ""
        rule = " (rule for all Shorts)" if j.get("rule", 0) >= 0.6 else ""
        span = fmt(n["t"]) + (f"-{fmt(n['t2'])}" if n.get("t2") else "")
        print(f"- [ ] {tag}{n.get('video')} {span} [{n.get('kind')}]{rule}: {n.get('text')}")
        if n.get("lineText"):
            print(f"      near line {int(n.get('line', -1)) + 1}: \"{n['lineText']}\"")


def add(ep, version, mp4, short_json=None):
    """Make a review copy of a render (720x1280, about 4 MB) and add it to videos.json.
    Then publish studio/review-page (index.html, videos.json, v/<id>.mp4, v/<id>.jpg)
    to the review artifact with publish_files (patch mode); see REVIEW.md."""
    vid = f"{ep}-{version}"
    vdir = os.path.join(PAGE, "v")
    os.makedirs(vdir, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp4, "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "23", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", f"{vdir}/{vid}.mp4"], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "3", "-i", mp4, "-frames:v", "1", "-vf", "scale=180:320",
                    "-q:v", "4", f"{vdir}/{vid}.jpg"], check=True)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                         f"{vdir}/{vid}.mp4"]).decode())
    title, lines = ep, []
    if short_json and os.path.exists(short_json):
        sj = json.load(open(short_json))
        title = sj.get("title", ep)
        texts = [re.sub(r"\[[^\]]*\]\s*", "", s.get("line", "")).strip() for s in sj.get("scenes", [])]
        words = [max(1, len(x.split())) for x in texts]
        t, span = 0.3, dur - 0.6
        for x, w in zip(texts, words):  # word-count estimate; close, not exact
            lines.append({"t": round(t, 1), "text": x})
            t += span * w / sum(words)
    mpath = os.path.join(PAGE, "videos.json")
    videos = [v for v in json.load(open(mpath)) if v["id"] != vid]
    videos.insert(0, {"id": vid, "episode": ep, "version": version, "title": title, "duration": round(dur, 2),
                      "src": f"v/{vid}.mp4", "poster": f"v/{vid}.jpg", "added": time.strftime("%Y-%m-%d"), "lines": lines})
    json.dump(videos, open(mpath, "w"), indent=1, ensure_ascii=False)
    print(f"added {vid} ({dur:.1f}s). Publish: index.html, videos.json, v/{vid}.mp4, v/{vid}.jpg")


if __name__ == "__main__":
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 1 else ("", [])
    if cmd == "export" and args:
        export(args[0])
    elif cmd == "triage" and args:
        triage(args)
    elif cmd == "todo" and args:
        todo(args[0])
    elif cmd == "add" and len(args) >= 3:
        add(*args[:4])
    else:
        print(__doc__)
        sys.exit(1)
