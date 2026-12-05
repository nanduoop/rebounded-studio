#!/usr/bin/env python3
"""The always-on Producer. Runs in GitHub Actions, no Mac needed.

  python3 scripts/producer.py scout    # 8:00 AM IST: open 5 topic ideas as issues
  python3 scripts/producer.py router   # hourly: route approved ideas, nudge stuck tickets
  python3 scripts/producer.py report   # 9:30 PM IST: nightly report on the "Producer report" issue

Env: GITHUB_TOKEN, GITHUB_REPOSITORY (set by Actions), LLAMA_API_KEY (secret),
optional LLAMA_BASE_URL, LLAMA_MODEL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
Uses only the Python standard library.
"""
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.request

try:  # Jev decision gates; optional, never required
    import jev
except Exception:
    jev = None

REPO = os.environ.get("GITHUB_REPOSITORY", "nanduoop/rebounded-studio")
GH = f"https://api.github.com/repos/{REPO}"
TOKEN = os.environ.get("GITHUB_TOKEN", "")
LLAMA_KEY = os.environ.get("LLAMA_API_KEY", "")
LLAMA_BASE = os.environ.get("LLAMA_BASE_URL") or "https://api.meta.ai/v1"  # Meta Model API (Muse), OpenAI-compatible
LLAMA_MODEL = os.environ.get("LLAMA_MODEL") or "muse-spark-1.3"
CODEX_PAT = os.environ.get("CODEX_PAT", "")  # owner's fine-grained token, so @codex sees a real user
REPORT_TITLE = "Producer report"
DONE_STAGES = {"stage:ready", "stage:posted"}
NOW = dt.datetime.now(dt.timezone.utc)


def http(method, url, body=None, headers=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read()
        return json.loads(raw) if raw else None


def gh(method, path, body=None):
    return http(method, GH + path, body, {
        "Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json"})


def issues(state="open"):
    out, page = [], 1
    while True:
        batch = gh("GET", f"/issues?state={state}&per_page=100&page={page}")
        out += [i for i in batch if "pull_request" not in i]
        if len(batch) < 100:
            return out
        page += 1


def labels(issue):
    return {l["name"] for l in issue["labels"]}


def set_labels(issue, add=(), remove=()):
    for name in remove:
        if name in labels(issue):
            try:
                gh("DELETE", f"/issues/{issue['number']}/labels/{urllib.request.quote(name, safe='')}")
            except Exception:
                pass
    if add:
        gh("POST", f"/issues/{issue['number']}/labels", {"labels": list(add)})


def comment(num, body, token=None):
    if token:
        http("POST", f"{GH}/issues/{num}/comments", {"body": body}, {
            "Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json"})
    else:
        gh("POST", f"/issues/{num}/comments", {"body": body})


def llama(system, user, max_tokens=900):
    """Cheap text work on the owner's Meta Llama credits. Returns None if unavailable."""
    if not LLAMA_KEY:
        print("[llama] LLAMA_API_KEY not set; skipping AI step", file=sys.stderr)
        return None
    key = LLAMA_KEY.strip().strip('"').strip("'")
    keys = [key]
    # Meta keys look like LLM|<digits>|<token>; pasted keys sometimes arrive with "_" instead of "|".
    m = re.match(r"^LLM_(\d+)_(.+)$", key)
    if m and "|" not in key:
        keys.append(f"LLM|{m.group(1)}|{m.group(2)}")
    for k in keys:
        try:
            res = http("POST", LLAMA_BASE.rstrip("/") + "/chat/completions", {
                "model": LLAMA_MODEL, "max_completion_tokens": max_tokens, "reasoning_effort": "low",
                "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            }, {"Authorization": f"Bearer {k}", "Content-Type": "application/json"})
            if k is not key:
                print("[llama] key worked after restoring '|' separators; please re-save the secret with pipes", file=sys.stderr)
            return res["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"[llama] call failed: {e}", file=sys.stderr)
    return None


def telegram(text):
    tok, chat = os.environ.get("TELEGRAM_BOT_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    if tok and chat:
        try:
            http("POST", f"https://api.telegram.org/bot{tok}/sendMessage",
                 {"chat_id": chat, "text": text[:4000]}, {"Content-Type": "application/json"})
        except Exception as e:
            print(f"[telegram] failed: {e}", file=sys.stderr)


def age_hours(ts):
    return (NOW - dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))).total_seconds() / 3600


# ---------------------------------------------------------------- scout
def scout():
    existing = [i["title"] for i in issues("all")][:200]
    rules = open("STUDIO.md").read().split("## 6.")[0][-2500:]
    system = ("You are the topic scout for a faceless, code-animated YouTube Shorts channel. "
              "You only suggest TRUE stories you are confident are real and well documented.")
    user = (f"Channel rules:\n{rules}\n\nAlready on the board (do not repeat):\n- " + "\n- ".join(existing[:80]) +
            "\n\nSuggest 5 new video topics. Mix: 2 'true but unbelievable' history, 1 science what-if, "
            "1 how an everyday thing works, 1 psychology or money idea. Return ONLY a JSON array of objects with keys "
            "title (under 50 chars), hook (one impossible-sounding sentence), facts (3 short verifiable facts), "
            "sources (2 well-known sources to check), why (why it would go viral, one line).")
    raw = llama(system, user, 1400)
    if not raw:
        return
    m = re.search(r"\[.*\]", raw, re.S)
    try:
        ideas = json.loads(m.group(0)) if m else []
    except json.JSONDecodeError:
        ideas = []
    ideas = ideas[:5]
    try:
        ranks = jev.rank_ideas(ideas) if jev else None
    except Exception as e:
        print(f"[scout] jev skipped: {e}")
        ranks = None
    for n, idea in enumerate(ideas):
        rank = ranks[n] if ranks else None
        body = (f"**Hook:** {idea.get('hook','')}\n\n**Facts to verify:**\n" +
                "".join(f"- {f}\n" for f in idea.get("facts", [])) +
                "\n**Sources to check:** " + "; ".join(idea.get("sources", [])) +
                f"\n\n**Why it could work:** {idea.get('why','')}\n\n---\n"
                "_Opened by the Topic scout (Llama). Owner: add `approved:topic` to start it, or close it._")
        tags = ["stage:idea", "needs:owner"]
        if rank:
            body += f"\n<!-- jev {json.dumps(rank)} -->"
            if jev.acting("ideas") and not rank["keep"]:
                tags = ["stage:idea"]  # filed quietly; only the top ideas ask the owner
        gh("POST", "/issues", {"title": idea.get("title", "Untitled idea")[:80], "body": body, "labels": tags})
    print(f"[scout] opened {min(5, len(ideas))} ideas")


# ---------------------------------------------------------------- router
def router():
    moved = nudged = 0
    for i in issues():
        ls = labels(i)
        if i["title"] == REPORT_TITLE or not any(l.startswith("stage:") for l in ls):
            continue
        # owner approved an idea: hand it to research
        if "approved:topic" in ls and "stage:idea" in ls:
            set_labels(i, add=["needs:research"], remove=["needs:owner"])
            comment(i["number"], "### Handoff: Producer → Researcher\n**Done:** owner approved this topic.\n"
                    "**Next:** write `episodes/<NNN-slug>/brief.md` with verified facts and sources, then hand to Scriptwriter.\n"
                    "**Watch out:** only true, documented facts. Note anything dramatized.")
            moved += 1
            continue
        # ready video waiting for owner
        if "stage:ready" in ls and "approved:post" not in ls and "needs:owner" not in ls:
            set_labels(i, add=["needs:owner"])
        if ls & DONE_STAGES or "stage:idea" in ls:
            continue
        if not any(l.startswith("needs:") for l in ls):
            set_labels(i, add=["needs:owner"])
            comment(i["number"], "Producer: this ticket has no `needs:` label, so nobody owns the next step. Owner, please assign one.")
            continue
        if age_hours(i["updated_at"]) > 24:
            who = ", ".join(sorted(l for l in ls if l.startswith("needs:")))
            comment(i["number"], f"Producer nudge: no movement for {int(age_hours(i['updated_at']))} hours. Waiting on {who}. "
                    "If you're stuck, add `needs:owner` and say what you need in one line.")
            nudged += 1
    print(f"[router] routed {moved}, nudged {nudged}")


# ---------------------------------------------------------------- dispatch
# Hands each needs:<role> ticket to a bot that can be started without the owner.
# Codex starts a cloud task when a connected user writes "@codex <task>" on a pull request,
# so these comments are posted with CODEX_PAT (the owner's token). Claude Code picks up its
# labels from its own scheduled cloud task (see STUDIO.md "Who is connected").
CODEX_JOBS = {
    "needs:script": "Write or fix `script.md` and `scenes.json` for this episode following STUDIO.md sections 5 and 6 "
                    "(230-280 words, every line a literal picture). Push to this PR's branch.",
    "needs:animation": "Make the `studio/src` changes this episode needs (new backgrounds, props or moves named in the issue). "
                       "Keep the render passing. Push to this PR's branch.",
    "needs:fix": "Read the latest QC report on the episode's issue and fix every failed check in `scenes.json` or `studio/src`. "
                 "Push to this PR's branch so the render runs again.",
}


def comments(num):
    try:
        return gh("GET", f"/issues/{num}/comments?per_page=100") or []
    except Exception:
        return []


def episode_id(issue):
    m = re.search(r"\b(\d{3}-[a-z0-9-]+)", issue["title"] + " " + (issue.get("body") or ""))
    return m.group(1) if m else None


def episode_pr(ep):
    if not ep:
        return None
    for pr in gh("GET", "/pulls?state=open&per_page=100") or []:
        if ep in pr["title"] or ep in pr["head"]["ref"] or ep.split("-", 1)[1] in pr["head"]["ref"]:
            return pr
    return None


def dispatch():
    sent = 0
    for i in issues():
        ls = labels(i)
        if "needs:owner" in ls or ls & DONE_STAGES:
            continue
        for label, task in CODEX_JOBS.items():
            if label not in ls:
                continue
            mark = f"<!-- dispatch:codex:{label} -->"
            if any(mark in (c.get("body") or "") for c in comments(i["number"])):
                continue
            pr = episode_pr(episode_id(i))
            if not CODEX_PAT:
                print(f"[dispatch] #{i['number']} {label}: CODEX_PAT not set, Codex can't be started automatically")
                continue
            target = pr["number"] if pr else i["number"]
            comment(target, f"@codex {task}\n\nTicket: #{i['number']}. Rules: STUDIO.md. When done, post the handoff "
                    "from STUDIO.md section 4 on the ticket and swap the labels.", token=CODEX_PAT)
            where = f"PR #{target}" if pr else "this issue (no open PR found for the episode)"
            comment(i["number"], f"{mark}\n### Handoff: Producer → Codex\n**Done:** sent this `{label}` job to Codex on {where}.\n"
                    "**Next:** Codex pushes a fix; the render workflow re-runs QC.")
            sent += 1
    print(f"[dispatch] sent {sent} job(s) to Codex")


# ---------------------------------------------------------------- writer
ALLOWED = {
    "bg": {"town", "harbor", "sky", "room", "black", "park"},
    "camera": {"push", "pull", "pan-left", "pan-right", "shake"},
    "expr": {"neutral", "happy", "laugh", "surprised", "scared", "angry", "sad", "thinking", "smug"},
    "action": {"idle", "walk", "run", "jump", "shake", "point", "wave", "panic", "fall", "talk"},
    "prop": {"tank", "wave", "paper", "train", "bucket", "judge", "tree", "bench", "sign"},
    "hat": {"none", "cap", "bowler", "hair", "helmet", "wig"},
}


def read_file(path, ref="main"):
    import base64
    try:
        f = gh("GET", f"/contents/{path}?ref={ref}")
        return base64.b64decode(f["content"]).decode()
    except Exception:
        return ""


def put_file(path, text, branch, msg):
    import base64
    gh("PUT", f"/contents/{path}", {"message": msg, "branch": branch,
                                     "content": base64.b64encode(text.encode()).decode()})


def sanitize(ep):
    """Force the storyboard into what the engine can draw, so a render never crashes."""
    chars = {}
    for k, c in (ep.get("characters") or {}).items():
        chars[re.sub(r"\W", "", k)[:20] or "c"] = {
            "color": c.get("color", "#3d7cc9") if re.match(r"^#[0-9a-fA-F]{6}$", str(c.get("color", ""))) else "#3d7cc9",
            "hat": c.get("hat") if c.get("hat") in ALLOWED["hat"] else "none",
            "hatColor": c.get("hatColor", "#333333") if re.match(r"^#[0-9a-fA-F]{6}$", str(c.get("hatColor", ""))) else "#333333",
            **({"size": max(0.6, min(1.3, float(c["size"])))} if isinstance(c.get("size"), (int, float)) else {}),
        }
    if not chars:
        chars = {"host": {"color": "#3d7cc9", "hat": "cap", "hatColor": "#24456e"}}
    scenes = []
    for sc in ep.get("scenes", [])[:20]:
        line = str(sc.get("line", "")).strip()
        if not line:
            continue
        out = {"line": line, "emotion": str(sc.get("emotion", ""))[:30],
               "bg": sc.get("bg") if sc.get("bg") in ALLOWED["bg"] else "town",
               "camera": sc.get("camera") if sc.get("camera") in ALLOWED["camera"] else "push"}
        if sc.get("caption"):
            out["caption"] = str(sc["caption"])[:16]
        cast = []
        for c in (sc.get("cast") or [])[:4]:
            if c.get("char") not in chars:
                continue
            m = {"char": c["char"], "x": max(0.08, min(0.92, float(c.get("x", 0.5)))),
                 "expr": c.get("expr") if c.get("expr") in ALLOWED["expr"] else "neutral",
                 "action": c.get("action") if c.get("action") in ALLOWED["action"] else "idle"}
            if m["action"] in ("walk", "run") and isinstance(c.get("toX"), (int, float)):
                m["toX"] = max(-0.2, min(1.2, float(c["toX"])))
            cast.append(m)
        if cast:
            out["cast"] = cast
        props = [{k: v for k, v in pr.items() if k in ("type", "x", "state", "text", "scale")}
                 for pr in (sc.get("props") or [])[:3] if pr.get("type") in ALLOWED["prop"]]
        if props:
            out["props"] = props
        scenes.append(out)
    engine = ep.get("engine") if ep.get("engine") in ("town3d", "flat", "stills") else "town3d"  # 3D town is the default
    return {"title": str(ep.get("title", "Untitled"))[:60], "engine": engine, "look": "clay" if ep.get("look") != "flat" else "flat",
            "voice": "en-US-AndrewMultilingualNeural", "characters": chars, "scenes": scenes}


def slugify(title):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", title.lower())).strip("-")[:40] or "episode"


def write(limit=1):
    """Turn approved ideas (needs:research) into brief + script + storyboard on a branch, open a PR, start the render."""
    todo = [i for i in issues() if {"needs:research", "approved:topic"} <= labels(i)][:limit]
    if not todo:
        print("[writer] nothing to write")
        return
    if not LLAMA_KEY:
        print("[writer] LLAMA_API_KEY not set; leaving research for Claude/Codex")
        return
    rules = read_file("STUDIO.md")
    schema = read_file("studio/src/types.ts")
    example = read_file("episodes/001-molasses-flood/scenes.json")
    try:
        nums = [int(d["name"][:3]) for d in gh("GET", "/contents/episodes") if d["name"][:3].isdigit()]
    except Exception:
        nums = [1]
    for n, i in enumerate(todo):
        num = max(nums + [0]) + 1 + n
        system = ("You are the researcher and scriptwriter of a faceless, code-animated YouTube Shorts studio. "
                  "Only use facts you are confident are true and well documented. Output only JSON.")
        user = (f"STUDIO RULES:\n{rules[:6000]}\n\nSCHEMA (TypeScript):\n{schema}\n\nEXAMPLE scenes.json:\n{example}\n\n"
                f"TOPIC ISSUE:\nTitle: {i['title']}\n{i.get('body') or ''}\n\n"
                "Write a new episode on this topic. Narration total 230 to 280 words over 12 to 16 scenes (61 to 75 seconds). Every line must describe something that can be shown literally on screen. "
                "Hook in scene 1, laugh beat, a 'You see...' explanation, flip ending. Use only the bg, camera, expr, action and "
                "prop values the schema allows; every scene needs a cast or props so the picture changes. Return JSON with keys: "
                "brief_md (facts with sources, and what is dramatized), script_md (numbered lines with emotion in brackets), "
                "scenes (the scenes.json object).")
        raw = llama(system, user, 4000)
        m = re.search(r"\{.*\}", raw or "", re.S)
        try:
            out = json.loads(m.group(0))
            ep = sanitize(out["scenes"])
            assert len(ep["scenes"]) >= 6
        except Exception as e:
            comment(i["number"], f"Writer (Llama) couldn't produce a valid storyboard ({e.__class__.__name__}). "
                    "Handing to a human-grade writer.\n\n### Handoff: Writer → Scriptwriter\n**Next:** Codex or Claude, please write it.")
            set_labels(i, add=["needs:script"], remove=["needs:research"])
            continue
        try:
            verdict = jev.check_script(ep, str(out.get("script_md", ""))) if jev else None
        except Exception as e:
            print(f"[writer] jev skipped: {e}")
            verdict = None
        slug = f"{num:03d}-{slugify(ep['title'])}"
        branch = f"ep/{slug}"
        main_sha = gh("GET", "/git/ref/heads/main")["object"]["sha"]
        gh("POST", "/git/refs", {"ref": f"refs/heads/{branch}", "sha": main_sha})
        folder = f"episodes/{slug}"
        put_file(f"{folder}/brief.md", str(out.get("brief_md", "")), branch, f"Brief for {slug}")
        put_file(f"{folder}/script.md", str(out.get("script_md", "")), branch, f"Script for {slug}")
        put_file(f"{folder}/scenes.json", json.dumps(ep, indent=2), branch, f"Storyboard for {slug}")
        pr = gh("POST", "/pulls", {"title": f"Episode {slug}: {ep['title']}", "head": branch, "base": "main",
                                    "body": f"Closes #{i['number']}\n\nWritten by the Llama writer from the approved idea. "
                                            "Codex: please review facts against brief.md and the storyboard against studio/src/types.ts."
                                            + (f"\n<!-- jev {json.dumps(verdict)} -->" if verdict else "")})
        gh("PATCH", f"/issues/{i['number']}", {"title": f"[{slug}] {ep['title']}"})
        if verdict and not verdict["pass"] and jev.acting("script"):
            comment(i["number"], "### Handoff: Writer → Scriptwriter\n**Done:** draft in PR #%d, but the script gate (Jev) "
                    "held the render.\n**Next:** fix these, then push to the branch to render:\n%s" % (
                        pr["number"], "".join(f"- {r}\n" for r in verdict["reasons"])))
            set_labels(i, add=["needs:script", "stage:scripted"], remove=["needs:research", "stage:idea", "needs:owner"])
            continue
        words = sum(len(s["line"].split()) for s in ep["scenes"])
        comment(i["number"], f"### Handoff: Writer → Renderer\n**Done:** brief, script and storyboard ({len(ep['scenes'])} scenes, "
                f"{words} words) in PR #{pr['number']}.\n**Next:** Render + QC runs now on `{branch}`.\n"
                "**Watch out:** facts were written by Llama; Codex/Claude should check them against brief.md before posting.")
        set_labels(i, add=["stage:rendering"], remove=["needs:research", "stage:idea", "needs:owner"])
        gh("POST", "/actions/workflows/render.yml/dispatches", {"ref": branch, "inputs": {"episode": slug}})
        print(f"[writer] {slug} -> PR #{pr['number']}")


# ---------------------------------------------------------------- report
def report():
    all_open = issues()
    tickets = [i for i in all_open if i["title"] != REPORT_TITLE]
    stages = {}
    for i in tickets:
        st = next((l for l in labels(i) if l.startswith("stage:")), "stage:none")
        stages.setdefault(st, []).append(i)
    moved = [i for i in tickets if age_hours(i["updated_at"]) < 24]
    owner = [i for i in tickets if "needs:owner" in labels(i)]
    stuck = [i for i in tickets if age_hours(i["updated_at"]) > 48 and not (labels(i) & DONE_STAGES) and "stage:idea" not in labels(i)]

    def line(i):
        return f"- #{i['number']} {i['title']} ({', '.join(sorted(l for l in labels(i) if ':' in l))})"

    facts = (f"Open tickets by stage: " + ", ".join(f"{k.split(':')[1]} {len(v)}" for k, v in sorted(stages.items())) +
             f"\nMoved in last 24h: {len(moved)}\nNeeds owner: {len(owner)}\nStuck over 48h: {len(stuck)}")
    summary = llama("You are a friendly, brief studio producer. Write 3 short sentences for the owner: what moved, "
                    "what's blocked, and the single most useful thing they should do tomorrow. No markdown headings.",
                    facts + "\n\nNeeds owner:\n" + "\n".join(line(i) for i in owner[:15]), 300)
    date = (NOW + dt.timedelta(hours=5, minutes=30)).strftime("%a %d %b")
    def block(items, empty):
        return [line(i) for i in items[:20]] or [empty]

    body = "\n".join([f"## Producer report, {date}", "", summary or facts, "",
                      "### Needs you", *block(owner, "- nothing 🎉"), "",
                      "### Moved today", *block(moved, "- nothing moved"), "",
                      "### Stuck over 48 hours", *block(stuck, "- none")])
    rep = next((i for i in all_open if i["title"] == REPORT_TITLE), None)
    if not rep:
        rep = gh("POST", "/issues", {"title": REPORT_TITLE, "labels": ["report"],
                                      "body": "Nightly reports from the Producer land here as comments. Subscribe to this issue to get them by email."})
    comment(rep["number"], body)
    telegram(re.sub(r"[#*`]", "", body))
    print(body)


def diag():
    """Check the Llama key without printing it: which variant works and which models it can use."""
    key = LLAMA_KEY.strip().strip('"').strip("'")
    print(f"[diag] key length {len(key)}, starts {key[:4]!r}, has '|': {'|' in key}")
    variants = [("as saved", key)]
    m = re.match(r"^LLM_(\d+)_(.+)$", key)
    if m:
        variants.append(("pipes restored", f"LLM|{m.group(1)}|{m.group(2)}"))
    for name, k in variants:
        try:
            res = http("GET", LLAMA_BASE.rstrip("/") + "/models", None, {"Authorization": f"Bearer {k}"})
            print(f"[diag] {name}: OK, models = {[x.get('id') for x in res.get('data', [])]}")
        except urllib.error.HTTPError as e:
            print(f"[diag] {name}: HTTP {e.code} {e.read()[:300]!r}")
        except Exception as e:
            print(f"[diag] {name}: {e}")
        for model in [LLAMA_MODEL, "muse-spark-1.2", "muse-spark-1.1", "muse-ember-1.0"]:
            try:
                http("POST", LLAMA_BASE.rstrip("/") + "/chat/completions",
                     {"model": model, "max_completion_tokens": 50, "reasoning_effort": "minimal", "messages": [{"role": "user", "content": "hi"}]},
                     {"Authorization": f"Bearer {k}", "Content-Type": "application/json"})
                print(f"[diag] {name} chat {model}: OK")
            except urllib.error.HTTPError as e:
                print(f"[diag] {name} chat {model}: HTTP {e.code} {e.read()[:250]!r}")



def jev_ping():
    """Check the Jev key with one tiny decision (costs a fraction of a cent)."""
    if not jev or not jev.KEY:
        sys.exit("[jev] JEV_API_KEY not set")
    ans, tok = jev.decide("The sky is blue.", {"ok": {"type": "noul", "instructions": "Is this sentence about the sky?"}})
    print(f"[jev] mode {jev.MODE}, model {jev.MODEL}, answer {ans}, tokens {tok}")
    if ans is None:
        sys.exit(1)


if __name__ == "__main__":
    job = sys.argv[1]
    if job == "router":
        router()
        dispatch()
        write()
    else:
        {"scout": scout, "report": report, "dispatch": dispatch, "write": write, "diag": diag, "jev-ping": jev_ping}[job]()
