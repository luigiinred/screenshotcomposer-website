#!/usr/bin/env bash
# fetch-app-store-listing.sh
#
# Lookup an App Store listing across all three Apple software entities (iPhone,
# iPad, Mac) and emit a single merged JSON object on stdout. Used by the
# template-author skill when recreating a listing as a template.
#
# Usage:
#   fetch-app-store-listing.sh <url-or-id> [--country=us]
#
# Accepts:
#   - https://apps.apple.com/<cc>/app/<slug>/id1234567890
#   - id1234567890
#   - 1234567890
#   - com.example.app   (bundle id; resolved against entity=software)
#
# Requires: curl, jq.
set -euo pipefail

INPUT=""
COUNTRY="us"
for arg in "$@"; do
  case "$arg" in
    -h|--help)
      sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    --country=*) COUNTRY="${arg#--country=}" ;;
    --*) echo "unknown flag: $arg" >&2; exit 2 ;;
    *)
      if [[ -n "$INPUT" ]]; then
        echo "extra positional arg: $arg" >&2
        exit 2
      fi
      INPUT="$arg"
      ;;
  esac
done

if [[ -z "$INPUT" ]]; then
  echo "usage: $(basename "$0") <url-or-id> [--country=us]" >&2
  exit 2
fi

for cmd in curl jq; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "missing dependency: $cmd" >&2
    exit 3
  fi
done

# Normalize input -> either id=<number> or bundleId=<reverse-dns>.
LOOKUP_PARAM=""
if [[ "$INPUT" =~ id([0-9]+) ]]; then
  LOOKUP_PARAM="id=${BASH_REMATCH[1]}"
elif [[ "$INPUT" =~ ^[0-9]+$ ]]; then
  LOOKUP_PARAM="id=${INPUT}"
elif [[ "$INPUT" =~ ^[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+ ]]; then
  LOOKUP_PARAM="bundleId=${INPUT}"
else
  echo "could not parse '<url-or-id>': $INPUT" >&2
  exit 4
fi

API="https://itunes.apple.com/lookup"

# Three entity buckets the App Store splits software into.
ENTITIES=(software iPadSoftware macSoftware)
PLATFORM_KEYS=(iphone ipad mac)

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for i in "${!ENTITIES[@]}"; do
  ENTITY="${ENTITIES[$i]}"
  PLATFORM="${PLATFORM_KEYS[$i]}"
  URL="${API}?${LOOKUP_PARAM}&entity=${ENTITY}&country=${COUNTRY}"
  curl -sSL "$URL" > "${TMP}/${PLATFORM}.json" || {
    echo "{\"found\":false,\"reason\":\"curl failed for entity=${ENTITY}\"}" > "${TMP}/${PLATFORM}.json"
  }
done

# Build the merged output. For each platform, surface the first matching result
# or {found:false, reason:...} when iTunes returned an empty resultCount.
jq -n \
  --arg input "$INPUT" \
  --arg country "$COUNTRY" \
  --slurpfile iphone "${TMP}/iphone.json" \
  --slurpfile ipad   "${TMP}/ipad.json" \
  --slurpfile mac    "${TMP}/mac.json" \
  '
  # iTunes lookup ignores entity= when id= is used, so the response can include
  # songs/albums/movies that share the numeric id. Match by kind to keep only
  # software hits, and require at least one screenshot URL for the platform we
  # are looking at (iPhone/iPad use screenshotUrls/ipadScreenshotUrls; Mac uses
  # screenshotUrls on a mac-software kind).
  def is_software(r; platform):
    (r.kind // "") as $k
    | if platform == "iphone" then
        ($k == "software" or $k == "iosSoftware")
      elif platform == "ipad" then
        ($k == "software" or $k == "iosSoftware")
      elif platform == "mac" then
        ($k == "mac-software" or $k == "macSoftware")
      else false end;

  def first_software(raw; platform; entity):
    (raw[0].results // []) as $rs
    | ([ $rs[] | select(is_software(.; platform)) ][0] // null) as $hit
    | if $hit == null then
        {found: false, reason: ("no software result for entity=" + entity)}
      else
        $hit + {found: true}
      end;

  def trim_for_template(r):
    if r.found == true then
      {
        found: true,
        kind: r.kind,
        trackId: r.trackId,
        bundleId: r.bundleId,
        trackName: r.trackName,
        sellerName: r.sellerName,
        primaryGenreName: r.primaryGenreName,
        minimumOsVersion: (r.minimumOsVersion // r.macOsMinimumVersion // null),
        languageCodesISO2A: r.languageCodesISO2A,
        screenshotUrls: r.screenshotUrls,
        ipadScreenshotUrls: r.ipadScreenshotUrls,
        appletvScreenshotUrls: r.appletvScreenshotUrls,
        artworkUrl512: r.artworkUrl512,
        trackViewUrl: r.trackViewUrl
      }
    else
      r
    end;

  {
    input: $input,
    country: $country,
    platforms: {
      iphone: trim_for_template(first_software($iphone; "iphone"; "software")),
      ipad:   trim_for_template(first_software($ipad;   "ipad";   "iPadSoftware")),
      mac:    trim_for_template(first_software($mac;    "mac";    "macSoftware"))
    }
  }
  | . + {
      trackId: (
        (.platforms.iphone.trackId // .platforms.ipad.trackId // .platforms.mac.trackId)
      ),
      bundleId: (
        (.platforms.iphone.bundleId // .platforms.ipad.bundleId // .platforms.mac.bundleId)
      )
    }
  '
