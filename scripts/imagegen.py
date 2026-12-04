#!/usr/bin/env python3
"""Generate an episode's scene images with Meta Muse Image (free Model API credits).

Reads episodes/<id>/images.json:
  style:   art-direction words added to every prompt
  anchors: recurring characters and sets, generated first as ONE chained conversation
           (character sheets / empty location plates), so every later image stays on-model
  shots:   one entry per picture in the video; each chains from the last anchor turn

Writes episodes/<id>/img/<name>.png (existing files are skipped, so re-runs only fill gaps;
delete a file to regenerate it). Muse Image is ~$0.01 per image plus tokens.
"""
import base64, json, os, re, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BASE = (os.environ.get("LLAMA_BASE_URL") or "https://api.meta.ai/v1").rstrip("/")
MODEL = os.environ.get("IMAGE_MODEL") or "muse-image-1.0"


def key():
    k = (os.environ.get("LLAMA_API_KEY") or "").strip().strip('"').strip("'")
    m = re.match(r"^LLM_(\d+)_(.+)$", k)
    return f"LLM|{m.group(1)}|{m.group(2)}" if m and "|" not in k else k


def call(body, tries=3):
    for i in range(tries):
        req = urllib.request.Request(BASE + "/responses", data=json.dumps(body).encode(), method="POST",
                                     headers={"Authorization": f"Bearer {key()}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:400]
            print(f"  HTTP {e.code}: {msg}", file=sys.stderr)
            if e.code in (400, 401, 403):
                raise
        except Exception as e:  # timeouts, resets
            print(f"  error: {e}", file=sys.stderr)
        time.sleep(10 * (i + 1))
    raise RuntimeError("image call failed")


def save(res, path):
    b64 = next((o.get("result") for o in res.get("output", []) if o.get("type") == "image_generation_call" and o.get("result")), None)
    if not b64:
        raise RuntimeError(f"no image in response: {json.dumps(res)[:300]}")
    raw = base64.b64decode(b64)
    tmp = path.with_suffix(".raw")
    tmp.write_bytes(raw)
    try:  # normalise webp/jpeg/png to png
        from PIL import Image
        Image.open(tmp).convert("RGB").save(path)
        tmp.unlink()
    except Exception:
        tmp.rename(path)
    u = res.get("usage", {})
    print(f"  saved {path.name}  tokens in/out {u.get('input_tokens')}/{u.get('output_tokens')}")


def turn(prompt, size, prev=None, refs=(), **_):
    body = {"model": MODEL, "tools": [{"type": "image_generation", "size": size}]}
    if refs:
        parts = [{"type": "input_text", "text": prompt}]
        for r in refs:
            parts.append({"type": "input_image", "image_url": "data:image/png;base64," + base64.b64encode(Path(r).read_bytes()).decode()})
        body["input"] = [{"role": "user", "content": parts}]
    else:
        body["input"] = prompt
    if prev:
        body["previous_response_id"] = prev
    return call(body)


def main(ep):
    ep = Path(ep)
    spec = json.loads((ep / "images.json").read_text())
    out = ep / "img"; out.mkdir(exist_ok=True)
    style = spec["style"]
    only = set(filter(None, (os.environ.get("ONLY") or "").split(",")))
    limit = int(os.environ.get("LIMIT") or 0)

    # 1. anchors: one chained conversation. Existing anchor files are re-attached as references.
    prev, done_refs = None, []
    for a in spec["anchors"]:
        path = out / f"{a['name']}.png"
        if path.exists():
            done_refs.append(path); continue
        print(f"anchor {a['name']}")
        res = turn(f"{a['prompt']}\n\nArt style: {style}", a.get("size", "1536x1024"), prev, refs=done_refs if not prev else ())
        save(res, path); prev = res["id"]
    if prev is None or (done_refs and len(done_refs) < len(spec["anchors"])):
        # anchors (partly) on disk: start a conversation that holds ALL of them as references
        print("anchors exist; attaching them as references")
        names = ", ".join(a["name"] for a in spec["anchors"])
        res = turn(f"These are the reference sheets for our story ({names}), in this order. "
                   f"Remember each by name. Reply with one small neutral image of the first one.\n\nArt style: {style}",
                   "1024x1024", refs=[out / f"{a['name']}.png" for a in spec["anchors"]], prev=None)
        prev = res["id"]

    # 2. shots: each chains from the anchor conversation (parallel, independent of each other)
    todo = [s for s in spec["shots"] if not (out / f"{s['name']}.png").exists() and (not only or s["name"] in only)]
    if limit: todo = todo[:limit]
    print(f"{len(todo)} shots to make")

    def one(s):
        print(f"shot {s['name']}")
        p = (f"{s['prompt']}\n\nUse the established characters and places exactly as in the reference sheets. "
             f"Vertical 9:16 frame, one clear subject, no text, no captions, no watermark.\nArt style: {style}")
        save(turn(p, s.get("size", "1024x1536"), prev), out / f"{s['name']}.png")
        return s["name"]

    fails = []
    with ThreadPoolExecutor(4) as ex:
        futs = {ex.submit(one, s): s["name"] for s in todo}
        for f, n in futs.items():
            try: f.result()
            except Exception as e: fails.append(n); print(f"FAILED {n}: {e}", file=sys.stderr)
    print(f"done; failed: {fails or 'none'}")
    return 1 if fails and len(fails) == len(todo) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
