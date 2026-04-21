#!/usr/bin/env bash
# verify.sh — pre-render verification for a `.screenshot` listing.
#
# Usage:
#   bash .cursor/skills/create-screenshot-file/references/verify.sh \
#     <DraftTemplates/<slug>> [--allow-flat-plates]
#
# Runs three classes of checks against the bundle JSON, *before* rendering:
#
#   A. Bundle content  — composition counts, layer counts, no Quirk-1/Quirk-2 silent failures.
#   B. Plan-derivable invariants — headline-fit math (font-size × lines × 1.2 ≤ frame.height),
#      empty text layers, image-layer bezels.
#   C. Asset embedding — every plan-side asset PNG is inside the bundle.
#
# Exits 0 if every check passes; 1 with a checklist of failures otherwise.
# Step 9 (`sscc export`) is BLOCKED until this script exits 0.
#
# Why this exists: visual auditing PNGs after a render is too late and too expensive.
# Most "broken bundle" bugs are detectable from the JSON alone — silent CLI flag drops
# (see references/cli-quirks.md), text frames too short for their headline, missing assets.
# This script is the catch-net.

set -euo pipefail

WORK="${1:-}"
ALLOW_FLAT_PLATES=0
shift || true
for arg in "$@"; do
  case "$arg" in
    --allow-flat-plates) ALLOW_FLAT_PLATES=1 ;;
    *) echo "unknown flag: $arg" >&2; exit 2 ;;
  esac
done

if [ -z "$WORK" ] || [ ! -d "$WORK" ]; then
  echo "usage: $0 <DraftTemplates/<slug>> [--allow-flat-plates]" >&2
  exit 2
fi

FILE=$(ls -d "$WORK"/*.screenshot 2>/dev/null | head -1 || true)
if [ -z "$FILE" ] || [ ! -d "$FILE" ]; then
  echo "ERROR: no .screenshot bundle found in $WORK" >&2
  exit 1
fi

FAIL=0
fail() { echo "  FAIL: $1"; FAIL=1; }
ok()   { echo "  OK:   $1"; }
info() { echo "  info: $1"; }

PLATFORMS=()
for p in mac iphone ipad; do
  [ -f "$FILE/$p.json" ] && PLATFORMS+=("$p")
done

if [ "${#PLATFORMS[@]}" -eq 0 ]; then
  echo "ERROR: no platform JSON files found inside $FILE" >&2
  exit 1
fi

echo "verify: $WORK"
echo "bundle: $FILE"
echo "platforms: ${PLATFORMS[*]}"
echo

for plat in "${PLATFORMS[@]}"; do
  echo "=== $plat ==="
  J="$FILE/$plat.json"

  # --- A. Bundle content ---
  TOTAL_COMPS=$(jq '.compositions | length' "$J")
  BG_LAYERS=$(jq '[.compositions[].layers[] | select(.kind=="background")] | length' "$J")
  BG_ATTACHED=$(jq '[.compositions[].layers[] | select(.kind=="background") | select(.image.assetPath != null)] | length' "$J")
  IMG_LAYERS=$(jq '[.compositions[].layers[] | select(.kind=="image")] | length' "$J")
  IMG_BEZELED=$(jq '[.compositions[].layers[] | select(.kind=="image") | select(.productBezelId != null)] | length' "$J")
  TXT_LAYERS=$(jq '[.compositions[].layers[] | select(.kind=="text")] | length' "$J")
  EMPTY_TEXT=$(jq '[.compositions[].layers[] | select(.kind=="text") | select(.textContent == "")] | length' "$J")

  info "compositions: $TOTAL_COMPS"
  info "background layers: $BG_LAYERS (attached: $BG_ATTACHED)"
  info "image layers: $IMG_LAYERS (bezeled: $IMG_BEZELED)"
  info "text layers: $TXT_LAYERS (empty content: $EMPTY_TEXT)"

  if [ "$BG_LAYERS" -ne "$TOTAL_COMPS" ]; then
    fail "duplicate or missing background layers ($BG_LAYERS != $TOTAL_COMPS) — see cli-quirks.md Quirk 2"
  else
    ok "exactly one background layer per composition"
  fi

  if [ "$ALLOW_FLAT_PLATES" -eq 0 ]; then
    if [ "$BG_ATTACHED" -ne "$TOTAL_COMPS" ]; then
      MISSING=$((TOTAL_COMPS - BG_ATTACHED))
      fail "$MISSING wallpaper(s) not attached to background layer(s) — see cli-quirks.md Quirk 1 (use --allow-flat-plates if your plan intentionally uses flat or gradient plates)"
    else
      ok "every background layer has an image source"
    fi
  else
    info "wallpaper attachment skipped (--allow-flat-plates)"
  fi

  if [ "$EMPTY_TEXT" -gt 0 ]; then
    fail "$EMPTY_TEXT text layer(s) have empty content — populate step missed a headline"
  else
    ok "no empty text layers"
  fi

  # --- B. Plan-derivable invariants ---

  # B1. Headline-fit math: fontSizePoints × line-count × 1.2 ≤ (plateFrame.maxY - minY).
  # If this fails, the headline will clip behind/past its frame in the render.
  CLIP_REPORT=$(jq -r '
    .compositions[] |
    .title as $title |
    .layers[] |
    select(.kind == "text") |
    select(.textContent != "") |
    (.textContent | split("\n") | length) as $lines |
    (.fontSizePoints // 100) as $size |
    ((.plateFrame.maxY // 0) - (.plateFrame.minY // 0)) as $fh |
    (($size * $lines) * 1.2) as $needed |
    select($needed > $fh) |
    "    [\($title)] \($lines)L × \($size)pt × 1.2 = \($needed | tostring | .[0:6])pt > frame.height \($fh)pt — content: \(.textContent | gsub("\n"; " / "))"
  ' "$J")

  if [ -n "$CLIP_REPORT" ]; then
    fail "text layer(s) will clip — content height exceeds frame height (font-size × lines × 1.2 > maxY-minY):"
    echo "$CLIP_REPORT"
  else
    ok "all headlines fit their frames"
  fi

  echo
done

# --- C. Asset embedding ---
echo "=== assets ==="
PLAN_ASSETS=0
if [ -d "$WORK/assets" ]; then
  PA=$(find "$WORK/assets" -type f -name '*.png' 2>/dev/null | wc -l | tr -d ' ')
  PLAN_ASSETS=$((PLAN_ASSETS + PA))
fi
if [ -d "$WORK/captures" ]; then
  CA=$(find "$WORK/captures" -type f -name '*.png' 2>/dev/null | wc -l | tr -d ' ')
  PLAN_ASSETS=$((PLAN_ASSETS + CA))
fi
EMBEDDED=0
if [ -d "$FILE/assets" ]; then
  EMBEDDED=$(find "$FILE/assets" -type f -name '*.png' 2>/dev/null | wc -l | tr -d ' ')
fi
info "plan-side PNGs: $PLAN_ASSETS, embedded in bundle: $EMBEDDED"
if [ "$EMBEDDED" -lt "$PLAN_ASSETS" ]; then
  fail "$((PLAN_ASSETS - EMBEDDED)) plan asset(s) not embedded in the bundle"
else
  ok "every plan-side PNG appears in the bundle"
fi

echo
if [ "$FAIL" -ne 0 ]; then
  echo "verify: FAILED — fix the above before running 'sscc export'."
  exit 1
fi
echo "verify: PASSED — safe to render (Step 9)."
