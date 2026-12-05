"""Voice one episode with ElevenLabs. Usage: voice_eleven.py episodes/<id>/vo.request.json outdir"""
import json, os, re, sys, urllib.request

KEY = os.environ["ELEVENLABS_API_KEY"]
API = "https://api.elevenlabs.io/v1"


def call(path, body=None, raw=False):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = r.read()
    return data if raw else json.loads(data)


req_path, out = sys.argv[1], sys.argv[2]
ep = os.path.dirname(req_path)
rq = json.load(open(req_path))
spec = json.load(open(os.path.join(ep, "short.json")))
lines = rq.get("lines") or [s["line"] for s in spec["scenes"]]
text = "\n".join(lines)

voices = call("/voices")["voices"]
v = next((x for x in voices if x["name"].strip().lower() == rq["voice"].strip().lower()), None)
if not v:
    sys.exit(f"voice {rq['voice']!r} not found; have: {[x['name'] for x in voices]}")
models = [m["model_id"] for m in call("/models")]
print("models:", models)
model = rq.get("model") or next((m for m in models if re.search(r"v4", m)), None) or "eleven_v3"
print(f"voicing {ep} with {v['name']} ({v['voice_id']}) on {model}: {len(text)} chars")
body = {"text": text, "model_id": model,
        "voice_settings": {"stability": rq.get("stability", 0.5), "similarity_boost": rq.get("similarity", 0.75),
                           "style": rq.get("style", 0.0), "speed": rq.get("speed", 1.0)}}
audio = call(f"/text-to-speech/{v['voice_id']}?output_format=mp3_44100_128", body, raw=True)
name = os.path.basename(ep) + ".mp3"
open(os.path.join(out, name), "wb").write(audio)
print("wrote", name, len(audio), "bytes")
