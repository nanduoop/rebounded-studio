#!/usr/bin/env bash
# Build + render one "Absurd But True" Short.  Usage: scripts/render_short.sh episodes/101-beer-for-breakfast
# Needs KOKORO_DIR (voice model) and optionally SFX_DIR (owner's licensed SFX, never committed).
set -euo pipefail
EP="$1"; ID="$(basename "$EP")"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 "$ROOT/scripts/build_short.py" "$EP"
BX="${BROWSER_EXECUTABLE:-}"; ARGS=(); [ -n "$BX" ] && ARGS=(--browser-executable="$BX")
COMP=AbsurdShort; grep -q '"style": "ink"' "$ROOT/studio/public/short/timeline.json" && COMP=InkShort
# the tapestry look is paint-heavy: parallel Chrome tabs drop raster tiles (tiled glitch frames), so render it in one tab
CONC="$(nproc)"; grep -q '"look": "tapestry"' "$ROOT/studio/public/short/timeline.json" && CONC=1
mkdir -p "$ROOT/out"
(cd "$ROOT/studio" && npx remotion render src/index.ts "$COMP" "$ROOT/out/$ID.mp4" --codec h264 --audio-codec aac \
  --concurrency "$CONC" --log=error "${ARGS[@]}")
python3 "$ROOT/scripts/qc.py" "$ROOT/out/$ID.mp4" --frames "$ROOT/out/$ID-frames" | tail -12
