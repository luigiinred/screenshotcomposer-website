# `sscc` CLI quirks (read before scripting)

`sscc` is shipping in phases. Several subcommands accept flags they then **silently drop** — the command exits 0, prints no warning, and the JSON shows no change. The only way to detect these is to inspect the bundle JSON after the call. This file is the running ledger of every quirk we've hit; read it during Step 7 (composition) and before writing any scaffold script.

For each quirk: the trap, how to detect it, and the workaround.

---

## Quirk 1 — `layer add background --source` silently drops the source

**Trap.**

```bash
sscc layer add background "$FILE" --composition "$COMP" --source assets/bg.png
```

Exits 0. Adds a `background` layer. **Does not attach the image.** The renderer falls back to the composition's `plate-color`, so every panel ships looking like a flat solid background. (And on top of that, `composition add` already auto-creates an empty background layer, so this call would also have produced a duplicate.)

**Detect.**

```bash
jq '[.compositions[].layers[] | select(.kind=="background") | select(.image.assetPath != null)] | length' "$FILE/$plat.json"
```

If this count is less than the composition count for that platform (and your plan called for image-fill on every panel), the bug fired.

**Workaround.** Skip `layer add background` entirely. Read the auto-created bg layer's UUID and attach via `layer set`:

```bash
BG_ID=$(jq -r --arg cid "$COMP" \
  '.compositions[] | select(.id==$cid) | .layers[] | select(.kind=="background") | .id' \
  "$FILE/$PLATFORM.json")
sscc layer set "$FILE" --id "$BG_ID" --source assets/bg.png   # this writes correctly
```

---

## Quirk 2 — `composition add` auto-creates an empty background layer

**Trap.**

```bash
COMP=$(sscc composition add "$FILE" --platform mac --title "Hero" --plate-color "#3E5A8C" --emit-id)
```

Returns one composition UUID, but the composition is **not empty** — it already has one `background` layer (no source). Adding "your own" background layer with `layer add background` produces two stacked bg layers per composition.

**Detect.**

```bash
jq '[.compositions[].layers[] | select(.kind=="background")] | length' "$FILE/$plat.json"
# Must equal the composition count. If it's 2× (or N×), you're double-adding.
```

**Workaround.** Treat the auto-created bg layer as the canonical one. Always `layer set --source` on it; never `layer add background`.

---

## Quirk 3 — Negative `--frame` origins parse as flag boundaries

**Trap.**

```bash
sscc layer add image ... --frame -100,700,2264,3019
```

`swift-argument-parser` treats the leading `-` as the start of a new flag and rejects the call.

**Workaround.** Use the `=` form so the value is glued to the flag name:

```bash
sscc layer add image ... --frame=-100,700,2264,3019
```

---

## Quirk 4 — Text layers do not interpret HTML entities

**Trap.** Passing `<br/>`, `<br />`, or `&nbsp;` to `--content` renders them as literal characters in the PNG.

**Workaround.** The text layer accepts `\n` only (per `sscc layer add text --help`: "Use `\n` for line breaks"). In a bash double-quoted string, write the two characters `\` and `n` literally — bash leaves them untouched and the CLI converts them at parse time:

```bash
sscc layer add text "$FILE" --composition "$COMP" \
  --content "Beautiful\nApp Store\nscreenshots." \
  --style headline --font-size 160 --align center,top
```

---

## Quirk 5 — There is no `--scale` flag for image layers

**Workaround.** Resize by editing the frame: `sscc layer set --id <id> --frame X,Y,W,H`.

---

## Quirk 6 — Image layers do not rotate via flag

**Workaround.** Bake the rotation into the source PNG at image-generation time (the prompt should specify the angle). The Phase 0 `--rotation` flag exists on `layer set` but is currently a stub.

---

## Quirk 7 — `sscc export --opaque` paints a checkerboard into transparent regions of plain image layers

**Trap.**

```bash
sscc export "$FILE" --output audit --opaque ...
```

When the bundle contains a plain (no-bezel) image layer with an alpha channel — a sticker, badge, decoration, hand-drawn highlight, etc. — the renderer fills the layer's transparent regions with the gray transparency-indicator checkerboard pattern instead of compositing onto the plate background. The opaque flag was designed for bezeled devices (whose surrounding region must be filled) and accidentally applies to every image layer.

**Detect.** Eyeball the audit PNG at the location of any plain image layer. A repeating ~20px gray-and-white checker means the bug fired.

**Workaround.** **Drop `--opaque` from the export command** for any bundle with plain image layers that have alpha. The resulting PNGs are RGBA; that's fine for previews and ASC accepts both RGB and RGBA. Bezeled image layers do not exhibit this bug, so bundles that only use bezeled images can keep `--opaque`.

```bash
bin/sscc export "$FILE" --output audit --naming title-slug --json   # no --opaque
```

---

## Quirk 8 — `GenerateImage` may bake the transparency checkerboard into the PNG as opaque pixels

**Trap.** Asking the image-generation tool to produce a "transparent PNG sticker on a transparent background" sometimes yields an RGB (no alpha) PNG where the checkerboard pattern that the model "sees" as the background is rendered as opaque ~#CCCCCC and ~#FFFFFF squares. The PNG looks transparent in a viewer that ignores its lack of alpha, but renders as a hard rectangle in the composition.

**Detect.**

```bash
magick identify -format "%[channels] alpha=%[opaque]\n" assets/decor.png
# srgba 4.0 → has alpha (good). srgb 3.0 → no alpha (bug). opaque=True → no transparent pixels.
```

**Workaround.** For decorative stickers and badges with simple shapes (rounded rectangles, polygons, short text), build the PNG procedurally with ImageMagick — that guarantees true alpha and pixel-precise control:

```bash
magick -size 600x600 xc:none \
  -fill "#22C55E" -draw "roundrectangle 40,40 560,360 60,60" \
  -fill "#22C55E" -draw "polygon 120,360 200,460 240,360" \
  -font "/System/Library/Fonts/Supplemental/Arial Bold.ttf" -fill white \
  -pointsize 200 -gravity center -annotate +0-30 "You" \
  decor-you-cursor.png
```

Reserve `GenerateImage` for full-bleed photographic / painterly background washes (where transparency is irrelevant), not for stickers that need crisp alpha.

---

## How to use this file

- **Before writing your scaffold script**, read this whole file.
- **For every `sscc` subcommand** you plan to call with a flag, sanity-check the flag against the quirks list. If the flag is listed here as silently-dropped, use the workaround.
- **After your scaffold runs**, run the bundle-content audit (Step 8.5 of `SKILL.md`) — that's the catch-net for any quirk this file doesn't yet know about.
- **When you discover a new quirk**, append it here with: trap, detection command, workaround. The next agent shouldn't have to discover it the hard way.

When in doubt about whether a flag took effect, the answer is always: open the platform JSON file with `jq` and look. The CLI does not warn you when it silently drops a flag.
