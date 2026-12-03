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
import urllib.request

REPO = os.environ.get("GITHUB_REPOSITORY", "nanduoop/rebounded-studio")
GH = f"https://api.github.com/repos/{REPO}"
TOKEN = os.environ.get("GITHUB_TOKEN", "")
LLAMA_KEY = os.environ.get("LLAMA_API_KEY", "")
LLAMA_BASE = os.environ.get("LLAMA_BASE_URL") or "https://api.llama.com/compat/v1"
LLAMA_MODEL = os.environ.get("LLAMA_MODEL") or "Llama-4-Maverick-17B-128E-Instruct-FP8"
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


def comment(num, body):
    gh("POST", f"/issues/{num}/comments", {"body": body})


def llama(system, user, max_tokens=900):
    """Cheap text work on the owner's Meta Llama credits. Returns None if unavailable."""
    if not LLAMA_KEY:
        print("[llama] LLAMA_API_KEY not set; skipping AI step", file=sys.stderr)
        return None
    try:
        res = http("POST", LLAMA_BASE.rstrip("/") + "/chat/completions", {
            "model": LLAMA_MODEL, "max_tokens": max_tokens, "temperature": 0.8,
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        }, {"Authorization": f"Bearer {LLAMA_KEY}", "Content-Type": "application/json"})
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
    for idea in ideas[:5]:
        body = (f"**Hook:** {idea.get('hook','')}\n\n**Facts to verify:**\n" +
                "".join(f"- {f}\n" for f in idea.get("facts", [])) +
                "\n**Sources to check:** " + "; ".join(idea.get("sources", [])) +
                f"\n\n**Why it could work:** {idea.get('why','')}\n\n---\n"
                "_Opened by the Topic scout (Llama). Owner: add `approved:topic` to start it, or close it._")
        gh("POST", "/issues", {"title": idea.get("title", "Untitled idea")[:80], "body": body,
                               "labels": ["stage:idea", "needs:owner"]})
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


if __name__ == "__main__":
    {"scout": scout, "router": router, "report": report}[sys.argv[1]]()
