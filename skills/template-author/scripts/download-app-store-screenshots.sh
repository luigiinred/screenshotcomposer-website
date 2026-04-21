#!/usr/bin/env bash
# download-app-store-screenshots.sh
#
# Resolve an App Store listing across all three Apple software entities and
# download every screenshot at full resolution into <output-dir>/<platform>/.
# Used by the template-author skill when recreating a listing as a template.
#
# Usage:
#   download-app-store-screenshots.sh <url-or-id> <output-dir> [--country=us]
#
# Output layout:
#   <output-dir>/iphone/01-<basename>.png
#   <output-dir>/ipad/01-<basename>.png
#   <output-dir>/mac/01-<basename>.png
#
# Requires: curl, jq.
set -euo pipefail

INPUT=""
OUT_DIR=""
COUNTRY_ARG=()
positional_idx=0
for arg in "$@"; do
  case "$arg" in
    -h|--help)
      sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    --country=*) COUNTRY_ARG+=("$arg") ;;
    --*) echo "unknown flag: $arg" >&2; exit 2 ;;
    *)
      case "$positional_idx" in
        0) INPUT="$arg" ;;
        1) OUT_DIR="$arg" ;;
        *) echo "extra positional arg: $arg" >&2; exit 2 ;;
      esac
      positional_idx=$((positional_idx + 1))
      ;;
  esac
done

if [[ -z "$INPUT" || -z "$OUT_DIR" ]]; then
  echo "usage: $(basename "$0") <url-or-id> <output-dir> [--country=us]" >&2
  exit 2
fi

for cmd in curl jq; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "missing dependency: $cmd" >&2
    exit 3
  fi
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LISTING_JSON="$("${SCRIPT_DIR}/fetch-app-store-listing.sh" "$INPUT" "${COUNTRY_ARG[@]}")"

mkdir -p "$OUT_DIR"

# Returns the full-resolution URL for an iTunes screenshot URL by replacing the
# trailing size segment (e.g. /643x0w.png, /800x0w.jpg) with /0x0w.<ext>.
upgrade_url() {
  local url="$1"
  echo "$url" | sed -E 's#/[0-9]+x[0-9]+(bb)?w?\.([a-zA-Z0-9]+)$#/0x0w.\2#'
}

# Pull a JSON array of screenshot URLs out of the listing for a given platform
# bucket. iPhone uses .screenshotUrls, iPad uses .ipadScreenshotUrls, Mac uses
# .screenshotUrls inside the macSoftware result.
download_for() {
  local platform="$1"      # iphone | ipad | mac
  local jq_path="$2"       # e.g. .platforms.iphone.screenshotUrls
  local target_dir="${OUT_DIR}/${platform}"

  local urls
  urls=$(printf '%s' "$LISTING_JSON" | jq -r "${jq_path} // [] | .[]")

  if [[ -z "$urls" ]]; then
    echo "[${platform}] no screenshots reported by App Store"
    return 0
  fi

  mkdir -p "$target_dir"
  local idx=0
  while IFS= read -r raw_url; do
    [[ -z "$raw_url" ]] && continue
    idx=$((idx + 1))
    local full
    full="$(upgrade_url "$raw_url")"
    local basename ext
    basename="$(basename "$full")"
    ext="${basename##*.}"
    local padded
    padded="$(printf '%02d' "$idx")"
    local out="${target_dir}/${padded}-${basename}"
    if [[ -e "$out" ]]; then
      echo "[${platform}] $padded -> exists, skipping"
      continue
    fi
    echo "[${platform}] $padded -> $out"
    curl -sSL --fail "$full" -o "$out" || {
      echo "  curl failed for $full" >&2
      rm -f "$out"
    }
  done <<< "$urls"
}

download_for "iphone" '.platforms.iphone.screenshotUrls'
download_for "ipad"   '.platforms.ipad.ipadScreenshotUrls'
download_for "mac"    '.platforms.mac.screenshotUrls'

echo
echo "Done. Reference screenshots written to ${OUT_DIR}/"
