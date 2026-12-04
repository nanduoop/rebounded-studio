#!/usr/bin/env python3
"""Shared Jev client and decision gates for the studio bots.

Jev (TypeSafe) is a decision model: it answers named questions about a "state"
with probabilities. It never writes text, so Llama/Muse and Claude still do the
writing; Jev only judges.

  python3 scripts/jev.py ping              # check the key and model
  python3 scripts/jev.py triage <issue#>   # classify one issue (used by triage.yml)

Env: JEV_API_KEY (secret), JEV_MODE = off | shadow | on (default shadow),
optional JEV_BASE_URL, JEV_LOG (JSONL usage log path).

Every public function is safe to call: on a missing key, an API error or
JEV_MODE=off it returns None and the caller carries on exactly as before.
Standard library only.
"""
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
KEY = os.environ.get("JEV_API_KEY", "").strip()
BASE = (os.environ.get("JEV_BASE_URL") or "https://api.typesafe.ai").rstrip("/")
MODE = (os.environ.get("JEV_MODE") or "shadow").strip().lower()
LOG = os.environ.get("JEV_LOG") or "jev-usage.jsonl"
PRICE_PER_TOKEN = 0.042 / 1_000_000

try:
    with open(os.path.join(HERE, "..", "studio", "jev.json")) as f:
        CFG = json.load(f)
except Exception:
    CFG = {}
MODEL = CFG.get("model", "jev-latest")
try:
    with open(os.path.join(HERE, "..", "studio", "jev_context.md")) as f:
        CONTEXT = f.read().strip()
except Exception:
    CONTEXT = ""
_cache = {}
_totals = {"calls": 0, "tokens": 0}


def enabled():
    return bool(KEY) and MODE in ("shadow", "on")


def acting(gate=None):
    """True only when gates may change labels or skip work.
    JEV_MODE=on switches on the gates listed as live in studio/jev.json."""
    if not (enabled() and MODE == "on"):
        return False
    return gate is None or bool(CFG.get("live", {}).get(gate, False))


def _summary(line):
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a") as f:
            f.write(line + "\n")


def _log(gate, ref, answers, verdict, tokens):
    row = {"t": int(time.time()), "gate": gate, "ref": ref, "mode": MODE, "tokens": tokens,
           "cost_usd": round(tokens * PRICE_PER_TOKEN, 8), "verdict": verdict, "answers": answers}
    try:
        with open(LOG, "a") as f:
            f.write(json.dumps(row) + "\n")
    except OSError:
        pass
    print(f"[jev] {gate} {ref}: {json.dumps(verdict)} ({tokens} tok, mode {MODE})")
    _summary(f"- **Jev {gate}** `{ref}` ({MODE}): {json.dumps(verdict)}")


def decide(state, questions):
    """POST /v1/systemone. Returns (answers, input_tokens) or (None, 0)."""
    if not enabled():
        return None, 0
    if CONTEXT:  # every decision sees the studio rules and the owner's quality bar
        state = {"studio_context": CONTEXT, "item": state}
    body = {"model": MODEL, "state": state, "questions": questions}
    h = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    if h in _cache:
        return _cache[h], 0
    data = json.dumps(body).encode()
    for attempt in range(4):
        req = urllib.request.Request(BASE + "/v1/systemone", data=data, method="POST", headers={
            "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                res = json.loads(r.read())
            tokens = int(res.get("usage", {}).get("input_tokens", 0))
            _totals["calls"] += 1
            _totals["tokens"] += tokens
            _cache[h] = res.get("answers", {})
            return _cache[h], tokens
        except urllib.error.HTTPError as e:
            detail = e.read()[:300]
            if e.code in (429, 529) and attempt < 3:
                time.sleep(int(e.headers.get("retry-after") or 2 ** (attempt + 1)))
                continue
            print(f"[jev] HTTP {e.code}: {detail!r}; falling back", file=sys.stderr)
            return None, 0
        except Exception as e:
            print(f"[jev] {e.__class__.__name__}: {e}; falling back", file=sys.stderr)
            return None, 0
    return None, 0


def _p(answers, name, key="noul"):
    try:
        return float(answers[name][key])
    except (KeyError, TypeError, ValueError):
        return 0.0


# ------------------------------------------------------------------ gates
def rank_ideas(ideas):
    """Score the scout's ideas. Returns a list (same order) of
    {"score", "hook", "true_story", "fit", "keep"} or None if Jev is unavailable."""
    if not enabled() or not ideas:
        return None
    cfg = CFG.get("ideas", {})
    w = cfg.get("weights", {"hook": 0.6, "true_story": 0.25, "fit": 0.15})
    questions = {
        "hook": {"type": "score", "instructions": "How strongly would this hook stop a viewer scrolling YouTube Shorts in the first 2 seconds?",
                 "criteria": ["Boring or generic", "Mildly interesting", "Surprising", "Hard to believe, must keep watching",
                              "Impossible-sounding and instantly gripping"]},
        "true_story": {"type": "noul", "instructions": "Is this a real, well-documented event or fact, not a legend, myth or fiction?"},
        "fit": {"type": "noul", "instructions": "Does this fit a faceless educational Shorts channel about true-but-unbelievable "
                                                 "history, science what-ifs, how everyday things work, or psychology and money ideas?"},
    }
    out = []
    for idea in ideas:
        state = {k: idea.get(k) for k in ("title", "hook", "facts", "why")}
        answers, tokens = decide(state, questions)
        if answers is None:
            return None
        hook = _p(answers, "hook", "score") / 4.0
        v = {"hook": round(hook, 2), "true_story": round(_p(answers, "true_story"), 2), "fit": round(_p(answers, "fit"), 2)}
        v["score"] = round(w["hook"] * v["hook"] + w["true_story"] * v["true_story"] + w["fit"] * v["fit"], 3)
        out.append(v)
        _log("ideas", idea.get("title", "")[:60], answers, v, tokens)
    order = sorted(range(len(out)), key=lambda i: -out[i]["score"])
    keep = [i for i in order if out[i]["true_story"] >= cfg.get("min_true_story", 0.6)][:cfg.get("keep_top", 2)]
    for i, v in enumerate(out):
        v["keep"] = i in keep
    return out


def check_script(ep, script_md=""):
    """Check a draft against STUDIO.md section 6. Returns
    {"pass", "reasons", "answers"} or None. Counting is done in code, not by Jev."""
    if not enabled():
        return None
    cfg = CFG.get("script", {})
    lines = [s.get("line", "") for s in ep.get("scenes", [])]
    reasons = []
    title = ep.get("title", "")
    if len(title) > cfg.get("max_title_chars", 50):
        reasons.append(f"title is {len(title)} characters (max {cfg.get('max_title_chars', 50)})")
    words = sum(len(l.split()) for l in lines)
    if not cfg.get("min_words", 200) <= words <= cfg.get("max_words", 280):
        reasons.append(f"narration is {words} words (want {cfg.get('min_words', 200)} to {cfg.get('max_words', 280)})")
    state = {"title": title, "lines": [f"{n + 1}. {l}" for n, l in enumerate(lines)]}
    rules = {
        "hook": "Is line 1 a single surprising, impossible-sounding sentence that would hook a viewer in 2 seconds?",
        "rehook": "Does a new surprise, number or question appear at least every 3 or 4 lines, so attention is re-hooked?",
        "laugh": "Is there at least one genuinely funny beat?",
        "explain": "Is there a clear explanation section (for example starting 'You see...') that tells why it happened?",
        "flip": "Does the last line flip, pay off or call back to the opening line?",
    }
    questions = {k: {"type": "noul", "instructions": q} for k, q in rules.items()}
    for n, l in enumerate(lines):  # owner rule: every line must be illustrated literally
        questions[f"vis{n + 1}"] = {"type": "noul", "instructions": f"Can line {n + 1} (\"{l}\") be shown on screen literally, "
                                    "as one clear concrete picture of people, objects or places, without abstract symbols?"}
    questions["overall"] = {"type": "score", "instructions": "Overall, how good is this as a 60 to 75 second YouTube Shorts narration?",
                            "criteria": ["Unusable", "Weak", "Okay", "Good", "Excellent, would go viral"]}
    answers, tokens = decide(state, questions)
    if answers is None:
        return None
    for k in rules:
        if _p(answers, k) < cfg.get("min_each_rule", 0.5):
            reasons.append(f"{k}: {rules[k]} (Jev says {_p(answers, k):.2f})")
    abstract = [n + 1 for n in range(len(lines)) if _p(answers, f"vis{n + 1}") < cfg.get("min_literal", 0.5)]
    if len(abstract) > cfg.get("max_abstract_lines", 2):
        reasons.append(f"lines {abstract} are hard to show as a literal picture; rewrite them around something visible")
    overall = _p(answers, "overall", "score")
    if overall < cfg.get("min_overall", 2.5):
        reasons.append(f"overall score {overall:.1f}/4 is below {cfg.get('min_overall', 2.5)}")
    v = {"pass": not reasons, "overall": round(overall, 2), "abstract_lines": abstract, "reasons": reasons}
    _log("script", title[:60], answers, {"pass": v["pass"], "overall": v["overall"], "abstract_lines": abstract, "n_reasons": len(reasons)}, tokens)
    return v


ROLES = {
    "needs:research": "A topic that needs facts and sources gathered",
    "needs:script": "Needs narration written or rewritten",
    "needs:storyboard": "Needs camera, cast, props or shot planning",
    "needs:animation": "Needs new code in the animation engine (backgrounds, props, moves)",
    "needs:voice": "Needs voice-over work",
    "needs:qc": "Needs a quality check of a rendered video",
    "needs:fix": "A bug or broken render that needs fixing",
    "needs:owner": "Needs the owner's decision, approval or money",
}
KINDS = {
    "episode": "A ticket tracking one episode through the pipeline, titled [NNN-slug] Title",
    "idea": "A new video topic or story idea not yet started",
    "fix": "Something is broken or looks wrong",
    "task": "A request for work on an existing episode or the studio",
    "question": "A question for someone to answer",
    "noise": "Spam, a test, or nothing actionable",
}


def triage(title, body, labels=()):
    """Classify an issue. Returns {"kind", "role", "confidence", "action"} or None.
    action is "apply" (confident), "ask" (needs owner) or "ignore"."""
    if not enabled():
        return None
    cfg = CFG.get("triage", {})
    questions = {
        "kind": {"type": "choice", "instructions": "What kind of ticket is this?", "criteria": KINDS},
        "role": {"type": "choice", "instructions": "Which studio role should act on it next?", "criteria": ROLES},
    }
    answers, tokens = decide({"title": title, "body": (body or "")[:4000], "current_labels": list(labels)}, questions)
    if answers is None:
        return None
    conf = min(_p(answers, "kind", "confidence"), _p(answers, "role", "confidence"))
    action = "apply" if conf >= cfg.get("act_above", 0.8) else "ask" if conf >= cfg.get("ask_above", 0.55) else "ignore"
    v = {"kind": answers.get("kind", {}).get("choice"), "role": answers.get("role", {}).get("choice"),
         "confidence": round(conf, 2), "action": action}
    _log("triage", title[:60], answers, v, tokens)
    return v


def totals_line():
    t = _totals
    return f"Jev: {t['calls']} calls, {t['tokens']} tokens, ${t['tokens'] * PRICE_PER_TOKEN:.5f} (mode {MODE})"


# ------------------------------------------------------------------ CLI
def _gh(method, path, body=None):
    repo = os.environ.get("GITHUB_REPOSITORY", "nanduoop/rebounded-studio")
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}{path}", method=method,
                                 data=json.dumps(body).encode() if body is not None else None, headers={
                                     "Authorization": f"Bearer {os.environ.get('GITHUB_TOKEN', '')}",
                                     "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read() or "null")


def _triage_issue(num):
    issue = _gh("GET", f"/issues/{num}")
    have = {l["name"] for l in issue.get("labels", [])}
    if any(l.startswith(("needs:", "stage:")) for l in have):
        print(f"[jev] #{num} already routed ({sorted(have)}); skipping")
        return
    v = triage(issue["title"], issue.get("body"))
    if not v or not acting("triage"):
        return
    if v["action"] == "apply":
        add = [v["role"]] + (["stage:idea"] if v["kind"] == "idea" else [])
    elif v["action"] == "ask":
        add = ["needs:owner"]
    else:
        return
    _gh("POST", f"/issues/{num}/labels", {"labels": add})
    _gh("POST", f"/issues/{num}/comments", {"body": (
        f"Triage (Jev): looks like a **{v['kind']}** for `{v['role']}` (confidence {v['confidence']}). "
        f"Added {', '.join(f'`{a}`' for a in add)}. Change the labels if this is wrong.")})


def _file(path, ref):
    import base64
    try:
        return base64.b64decode(_gh("GET", f"/contents/{path}?ref={ref}")["content"]).decode()
    except Exception as e:
        print(f"[audit] can't read {path}@{ref}: {e}")
        return None


def _idea_from_issue(issue):
    body = issue.get("body") or ""
    hook = (body.split("**Hook:**", 1)[1].split("\n", 1)[0].strip() if "**Hook:**" in body else body[:200])
    facts = [l[2:].strip() for l in body.splitlines() if l.startswith("- ")][:3]
    return {"title": issue["title"].replace("Idea:", "").strip(), "hook": hook, "facts": facts, "why": ""}


def audit(targets):
    """One-off health check of existing work. targets: 'ep:<folder>@<ref>' items.
    Scores scripts as a whole and line by line, ranks idea issues, and triages
    open issues (never changes anything)."""
    md = ["## Jev audit"]
    for t in targets:
        folder, ref = t.split("@", 1)
        raw = _file(f"episodes/{folder}/scenes.json", ref)
        if not raw:
            continue
        ep = json.loads(raw)
        v = check_script(ep)
        md.append(f"\n### Script {folder} ({ref})\npass: {v and v['pass']}, overall {v and v['overall']}/4")
        for r in (v or {}).get("reasons", []):
            md.append(f"- {r}")
        lines = [s.get("line", "") for s in ep.get("scenes", [])]
        state = {"title": ep.get("title"), "lines": [f"{n + 1}. {l}" for n, l in enumerate(lines)]}
        qs = {}
        for n, l in enumerate(lines):
            qs[f"vis{n + 1}"] = {"type": "noul", "instructions": f"Can line {n + 1} (\"{l}\") be shown on screen literally, "
                                 "as one clear concrete picture of people, objects or places, without abstract symbols?"}
            qs[f"pull{n + 1}"] = {"type": "score", "instructions": f"How strongly does line {n + 1} (\"{l}\") make a viewer want to hear the next line?",
                                  "criteria": ["Drags", "Neutral", "Interesting", "Gripping"]}
        ans, tok = decide(state, qs)
        _log("audit-lines", folder, ans, {"lines": len(lines)}, tok)
        if ans:
            md.append("\n| # | line | literal picture (yes prob) | pull (0-3) |\n|---|---|---|---|")
            for n, l in enumerate(lines):
                md.append(f"| {n + 1} | {l[:70]} | {_p(ans, f'vis{n + 1}'):.2f} | {_p(ans, f'pull{n + 1}', 'score'):.1f} |")
    issues = [i for i in _gh("GET", "/issues?state=all&per_page=100") if "pull_request" not in i]
    ideas = [i for i in issues if any(l["name"] == "stage:idea" for l in i["labels"])]
    if ideas:
        ranks = rank_ideas([_idea_from_issue(i) for i in ideas]) or []
        md.append("\n### Ideas\n| # | title | state | hook | true | fit | score |\n|---|---|---|---|---|---|---|")
        for i, r in zip(ideas, ranks):
            md.append(f"| {i['number']} | {i['title'][:50]} | {i['state']} | {r['hook']} | {r['true_story']} | {r['fit']} | {r['score']} |")
    md.append("\n### Triage of open issues (what Jev would label)\n| # | title | current labels | kind | role | conf |\n|---|---|---|---|---|---|")
    for i in issues:
        if i["state"] != "open" or i["title"] == "Producer report":
            continue
        v = triage(i["title"], i.get("body"), [l["name"] for l in i["labels"]]) or {}
        md.append(f"| {i['number']} | {i['title'][:50]} | {', '.join(l['name'] for l in i['labels'])} | {v.get('kind')} | {v.get('role')} | {v.get('confidence')} |")
    md.append(f"\n{totals_line()}")
    text = "\n".join(md)
    print(text)
    _summary(text)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "ping"
    if cmd == "ping":
        print(f"[jev] key set: {bool(KEY)}, mode: {MODE}, base: {BASE}, model: {MODEL}")
        ans, tok = decide("The sky is blue.", {"ok": {"type": "noul", "instructions": "Is this sentence about the sky?"}})
        print(f"[jev] answer: {ans}, tokens: {tok}")
        sys.exit(0 if ans else 1)
    elif cmd == "audit":
        audit(sys.argv[2:])
    elif cmd == "triage":
        _triage_issue(int(sys.argv[2]))
    print(totals_line())
