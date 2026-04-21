# CLI authoring loop

Concrete `sscc` command recipes for Steps 4–9 of [`SKILL.md`](../SKILL.md). Flag grammar, exit codes, and the `--json` envelope are defined once in [`cli-reference/conventions.md`](../../../../docs/product-specs/services/cli-reference/conventions.md); the per-command pages in [`cli-reference/`](../../../../docs/product-specs/services/cli-reference/) are the full flag inventory. This file is the **workflow**, not the reference.

All examples assume the listing's working directory has already been created at `DraftTemplates/<slug>/` (see [`SKILL.md`](../SKILL.md) § "Working directory convention" — never use `tmp/`, that's gitignored scratch for the `template-author` skill):

```bash
SLUG=acorn-8-style                    # kebab-case, descriptive of the visual style
WORK="DraftTemplates/$SLUG"
FILE="$WORK/<ListingName>.screenshot" # e.g. ScreenShotComposer-acorn8.screenshot
mkdir -p "$WORK" "$WORK/assets" "$WORK/captures" "$WORK/audit" "$WORK/ship"
```

## 1. Discover the catalog (Step 4)

Run these four once at the start of the session. The outputs are the universe of valid `--template`, `--bezel`, `--at-preset`, and `--font-post-script-name` values.

```bash
sscc catalog templates --json > "$WORK/catalog-templates.json"
sscc catalog bezels    --json > "$WORK/catalog-bezels.json"
sscc catalog presets   --json > "$WORK/catalog-presets.json"
sscc catalog fonts     --json > "$WORK/catalog-fonts.json"
```

Useful jq one-liners for picking values:

```bash
# Templates that cover all three platforms, sorted by label:
jq '[.data[] | select(.platforms == ["mac","iphone","ipad"])] | sort_by(.label)' \
   "$WORK/catalog-templates.json"

# Bezels matching the iPhone 17 Pro portrait aspect:
jq '[.data[] | select(.platform == "iphone" and .orientation == "portrait")]' \
   "$WORK/catalog-bezels.json"

# ASC largest-required presets per platform:
jq '.data | group_by(.platform) | map({platform: .[0].platform,
        largest: (max_by(.pixelWidth * .pixelHeight) | .token)})' \
   "$WORK/catalog-presets.json"
```

ASC largest-required presets as of 2026:

| Platform | Token | Pixels |
|---|---|---|
| Mac | `2880x1800` | 2880 × 1800 (MacBook Pro 16") |
| iPhone | `1320x2868` | 1320 × 2868 (iPhone 6.9") |
| iPad | `2064x2752` | 2064 × 2752 (iPad 13") |

Verify against `sscc catalog presets --json` before relying on these tokens — Apple's requirements change.

## 2. Create the document (Step 5)

### Template start

```bash
sscc new "$FILE" \
    --template "$TEMPLATE_ID" \
    --platforms mac,iphone,ipad \
    --json \
  | tee "$WORK/new.json"

jq '.data.compositions' "$WORK/new.json" > "$WORK/ids.json"
```

The template lands with **placeholder copy** — template text layers carry literal strings like "Your tagline here." Every text layer gets rewritten in [§ 4. Populate](#4-populate-text-and-image-layers-step-6).

### Blank start

```bash
sscc new "$FILE" --platforms mac,iphone,ipad
```

Then one composition per panel, per platform. Capture every UUID:

```bash
declare -A COMPS

for platform in mac iphone ipad; do
  for panel_num in 01 02 03 04 05 06; do
    panel_msg=${MESSAGES[$panel_num]}
    uuid=$(sscc composition add "$FILE" \
        --platform "$platform" \
        --title "$panel_num · $panel_msg" \
        --scene home \
        --emit-id)
    COMPS["$platform.$panel_num"]=$uuid
  done
done

printf '%s\n' "${!COMPS[@]}" "${COMPS[@]}" \
  | paste -d= - - \
  > "$WORK/ids.env"
```

### Verify

```bash
sscc validate "$FILE" --strict
sscc info     "$FILE" --json | jq '.data.compositions | map_values(length)'
# Expect: { "mac": 6, "iphone": 6, "ipad": 6 }
```

## 3. Enumerate placeholder layers (template start, Step 6)

Templates ship compositions with real layers (text, image, background, decorative). An agent editing a template-born document needs the per-composition map of text-layer UUIDs → current text content, and image-layer UUIDs → current asset path.

```bash
sscc show "$FILE" --json | jq '
  .data.compositions | to_entries[] | .key as $plat |
  .value[] | .id as $comp | .title as $title |
  (.layers // [])[] |
  select(.kind == "text" or .kind == "image") |
  {
    platform:    $plat,
    composition: $comp,
    compTitle:   $title,
    layerId:     .id,
    kind:        .kind,
    content:     (.textContent // .image.assetPath)
  }
' > "$WORK/layer-map.json"
```

The resulting `layer-map.json` drives the populate loop in § 4.

## 4. Populate text and image layers (Step 6)

### Rewrite a text layer (headline or caption)

```bash
sscc layer set "$FILE" \
    --id "$HEADLINE_LAYER_ID" \
    --content "Your day,\non one screen." \
    --font-size 144 \
    --font-weight bold \
    --align center,top \
    --color "#0E1117"
```

Use `\n` for intentional line breaks — never rely on auto-wrap. Omitted flags preserve the existing value; pass `none` to clear a nullable field (e.g. `--shadow none`).

See [`cli-reference/layer-add-text.md`](../../../../docs/product-specs/services/cli-reference/layer-add-text.md) for the full text-layer flag inventory (`--style`, `--font-design`, `--font-post-script-name`, `--line-height`, `--tracking`, `--shadow`, `--background`, etc.).

### Swap an image layer's capture (template start)

```bash
sscc layer set "$FILE" \
    --id "$IMAGE_LAYER_ID" \
    --source ./captures/mac-hero.png
```

The bezel, frame, and corner radius set by the template are preserved. Use `sscc layer set --bezel <BEZEL_ID>` to change the bezel without replacing the raster.

### Add an image layer from scratch (blank start)

```bash
sscc layer add image "$FILE" \
    --composition "$COMP_ID" \
    --source ./captures/mac-hero.png \
    --bezel macbook-neo-silver-w2560h1600 \
    --frame 320,480,1920,1200 \
    --emit-id
```

No `--scale` flag — size is purely `--frame`. See [`cli-reference/layer-add-image.md`](../../../../docs/product-specs/services/cli-reference/layer-add-image.md) for the full image-layer flag inventory.

### Add a headline + caption to a blank composition

```bash
HEADLINE_ID=$(sscc layer add text "$FILE" \
    --composition "$COMP_ID" \
    --content "Your day,\non one screen." \
    --style headline \
    --font-size 144 \
    --font-weight bold \
    --align center,top \
    --color "#0E1117" \
    --frame 160,120,2240,520 \
    --emit-id)

CAPTION_ID=$(sscc layer add text "$FILE" \
    --composition "$COMP_ID" \
    --content "Focus without losing the plot." \
    --style caption \
    --font-size 56 \
    --align center,top \
    --color "#4B4F58" \
    --frame 160,680,2240,120 \
    --emit-id)
```

### Set the plate background

```bash
# Solid:
sscc composition set "$FILE" --id "$COMP_ID" --plate-color "#F4EFE7"

# 2-stop gradient:
sscc composition set "$FILE" --id "$COMP_ID" \
    --plate-gradient "#F4EFE7,#E6DFD3,180deg"

# Image fill (plate-filling background image):
# IMPORTANT: `sscc layer add background --source` is buggy (Phase 0): the --source
# is silently dropped. Use the workaround below instead — `composition add` already
# auto-creates an empty background layer, so just attach the wallpaper to it.
BG_ID=$(jq -r --arg cid "$COMP_ID" \
    '.compositions[] | select(.id==$cid) | .layers[] | select(.kind=="background") | .id' \
    "$FILE/$PLATFORM.json")
sscc layer set "$FILE" --id "$BG_ID" --source ./backgrounds/mesh-warm.png
```

### Validate after every batch

```bash
sscc validate "$FILE" --strict
# Exit 0 = clean. Exit 2 = schema / reference error; read stderr.
```

## 4½. Multi-device and decorative layers (Step 8)

A composition can hold any number of image layers. The renderer draws them in **declaration order** — earlier `sscc layer add` calls go to the back, later ones go to the front. Author bottom-up: plate → background motifs → behind-device decorations → device(s) → in-front-of-device decorations → text.

Every layer's stacking position is fixed by add-order. There is no `--z-index` flag. To reorder later, delete and re-add (or use the GUI to drag layers in the inspector).

### Add a device with edge bleed

A frame whose origin or extent crosses the plate boundary is rendered with the overflow clipped to the plate. The bezel and capture extend naturally past the edge.

```bash
# Plate: 2560 × 1600 (mac default).
# Bottom-right corner bleed: top-left of frame inside plate, bottom-right past it.
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source captures/mac/feature.png \
  --bezel macbook-neo-silver-w2560h1600 \
  --frame 1100,200,2200,1500
```

For negative origins (left or top bleed), use the `--frame=...` form so `swift-argument-parser` doesn't read the leading `-` as a flag separator:

```bash
# Left bleed: device anchored against the right side of the plate.
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source captures/iphone/feature.png \
  --bezel iphone-17-pro-titanium-portrait \
  --frame=-300,250,1200,1800
```

### Multi-device composition (tilted pair, cascade, ecosystem)

Two devices side-by-side, the front one on top:

```bash
# Back device — Mac. Drawn first.
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source captures/mac/feature.png \
  --bezel macbook-neo-silver-w2560h1600 \
  --frame 120,260,1700,1100 \
  --emit-id

# Front device — iPhone. Drawn second, sits on top of the Mac on overlap.
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source captures/iphone/feature.png \
  --bezel iphone-17-pro-titanium-portrait \
  --frame 1700,520,700,1050 \
  --emit-id
```

Three-device cascade (largest → middle → smallest), each smaller device on top of the prior:

```bash
sscc layer add image "$FILE" --composition "$COMP" \
  --source captures/ipad/home.png   --bezel ipad-pro-13-silver-landscape \
  --frame 100,150,1700,1300

sscc layer add image "$FILE" --composition "$COMP" \
  --source captures/iphone/home.png --bezel iphone-17-pro-titanium-portrait \
  --frame 1500,800,700,1050

sscc layer add image "$FILE" --composition "$COMP" \
  --source captures/watch/home.png  --bezel watch-ultra-2-titanium \
  --frame 2050,1100,380,460
```

Z-order is set entirely by add-order. If the design plan calls for the iPad to sit *behind* the iPhone, add the iPad first.

> **Image layers don't rotate** as of `CW-XX`. The `.screenshot` schema doesn't carry a per-layer rotation field; passing one would be silently dropped. If the design plan calls for a tilted device, **bake the rotation into the source PNG** before importing — render the device + capture into a transparent PNG at the desired angle in another tool (or generate it as part of the asset prep in Step 6 of the parent skill).

### Decorative image layers (no bezel)

Any PNG can be added as an image layer with **no bezel** by omitting `--bezel`. The renderer draws the raster directly at the given frame.

Hand-drawn arrow generated as a transparent PNG, sitting in front of the device:

```bash
# Rotation is baked into the PNG (the prompt asked for "~-10° tilt").
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source assets/arrow-handdrawn-coral.png \
  --frame 1500,500,800,400
```

Soft halo glow behind the device — added before the device in z-order:

```bash
# Halo (back)
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source assets/halo-warm.png \
  --frame 1000,150,2400,1600

# Device (front of halo)
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source captures/mac/feature.png \
  --bezel macbook-neo-silver-w2560h1600 \
  --frame 1200,200,2000,1400
```

Star-row badge for a Trust panel:

```bash
sscc layer add image "$FILE" \
  --composition "$COMP" \
  --source assets/stars-gold-row.png \
  --frame 700,1280,1160,140
```

### Plate-fill background image

Plate-fill backgrounds use a dedicated `background` layer kind that always sits at the bottom of the z-stack (under everything else). **Each composition is born with one empty background layer** — never call `layer add background`; instead, look up the auto-created layer's UUID and attach the source via `layer set` (the Phase 0 `add background --source` flag is silently dropped):

```bash
BG_ID=$(jq -r --arg cid "$COMP" \
  '.compositions[] | select(.id==$cid) | .layers[] | select(.kind=="background") | .id' \
  "$FILE/$PLATFORM.json")
sscc layer set "$FILE" --id "$BG_ID" --source assets/bg-recipe-warm.png
```

If you've already set a `--plate-color` or `--plate-gradient` on the composition, the background image takes precedence on render. The flat / gradient color stays in the document as a fallback for cases where the asset is missing.

### Common layer-order recipe (for the populate loop)

For a typical "device with halo behind and arrow in front" panel:

```bash
# 1. Plate fill (gradient + image-fill background, in that order).
sscc composition set "$FILE" --id "$COMP" --plate-gradient "#F4ECE2,#E6DFD3,180deg"
BG_ID=$(jq -r --arg cid "$COMP" \
  '.compositions[] | select(.id==$cid) | .layers[] | select(.kind=="background") | .id' \
  "$FILE/$PLATFORM.json")
sscc layer set "$FILE" --id "$BG_ID" --source assets/bg-recipe-warm.png

# 2. Behind-device decoration.
sscc layer add image "$FILE" --composition "$COMP" --source assets/halo-warm.png --frame 1000,150,2400,1600

# 3. Device.
sscc layer add image "$FILE" --composition "$COMP" --source captures/mac/recipe-search.png \
  --bezel macbook-neo-silver-w2560h1600 --frame 1200,200,2000,1400

# 4. In-front decoration.
sscc layer add image "$FILE" --composition "$COMP" --source assets/arrow-handdrawn-coral.png --frame 1500,500,800,400

# 5. Text.
sscc layer add text "$FILE" --composition "$COMP" --content "A recipe\nfor tonight." \
  --font-size 180 --font-weight bold --color "#0E1117" --align leading,top --frame 160,160,1500,420
sscc layer add text "$FILE" --composition "$COMP" --content "Type two ingredients. Pick a meal." \
  --font-size 60 --color "#5A5F68" --align leading,top --frame 160,640,1500,120
```

### Pulling frames from the design plan

The design plan's per-panel sections already specify every frame. The populate loop should read the plan's tables, not invent frames. Concretely, encode the plan as a small JSON or shell map indexed by `<platform>.<panel>.<layer-role>` and have the populate script look up frames from there:

```bash
# Example: jq lookup against a plan.json that mirrors design-plan.md
DEVICE_FRAME=$(jq -r '.panels["02"].mac.devices[0].frame' "$WORK/plan.json")
sscc layer add image "$FILE" --composition "$COMP" \
  --source "$(jq -r '.panels["02"].mac.devices[0].source' "$WORK/plan.json")" \
  --bezel  "$(jq -r '.panels["02"].mac.devices[0].bezel'  "$WORK/plan.json")" \
  --frame  "$DEVICE_FRAME"
```

This keeps the plan as the single source of truth and prevents drift between the markdown plan and the scaffold script.

## 5. Render the audit set (Step 7)

```bash
sscc export "$FILE" \
    --output "$WORK/audit" \
    --opaque \
    --naming title-slug \
    --json \
  > "$WORK/audit/manifest.json"
```

Output shape (from `manifest.json`):

- `data.files[]` — one entry per rendered composition, ordered `(platform, compositionIndex)`, each with `file`, `pixelSize`, `bytes`, `sha256`.
- `data.totals.byPlatform` — file counts and byte totals per bucket.
- `data.warnings[]` — non-fatal issues to investigate before Step 9.

### Inspect warnings

```bash
jq '.data.warnings // []' "$WORK/audit/manifest.json"
```

- `FONT_FALLBACK` — a referenced font is not installed. The PNG is wrong. Install the font **or** `sscc layer set --id <layer> --font-post-script-name none` to fall back to the system font explicitly.
- `HOSTING_FALLBACK` — informational. `ImageRenderer.cgImage` returned nil and the CLI used the `NSHostingView` path; output is identical.

### Open every PNG and audit it

Never ship a PNG you haven't visually inspected. Open each file in Preview.app or pipe to a vision model for automated review:

```bash
open "$WORK/audit"
# or
ls "$WORK/audit"/*.png | xargs -I{} qlmanage -p {} -o "$WORK/audit/ql"
```

Audit against [`qa-checklist.md`](qa-checklist.md) — the visual rhythm, pose rotation, and thumbnail-legibility checks apply to the **rendered PNGs**, not the source JSON.

## 6. Iterate: narrow re-render (Step 8)

Rendering one composition is dramatically faster than rendering the whole document. Use `--composition <UUID>` to scope:

```bash
sscc layer set       "$FILE" --id "$HERO_HEADLINE_ID"     --content "Your day,\non one screen."
sscc composition set "$FILE" --id "$HERO_COMP_ID"         --plate-color "#0E1117"

sscc export "$FILE" \
    --output "$WORK/audit" \
    --composition "$HERO_COMP_ID" \
    --opaque \
    --overwrite
```

For multi-panel fixes, pass a comma-separated list: `--composition "$UUID1,$UUID2"`.

## 7. Final export (Step 9)

Once the audit set is clean, write the shipping PNGs:

```bash
# Largest-required sizes (always emit these):
sscc export "$FILE" \
    --output "$WORK/ship/largest" \
    --opaque \
    --naming title-slug \
    --json \
  > "$WORK/ship/largest/manifest.json"

# Additional ASC slots — only if the listing requires them:
sscc export "$FILE" --output "$WORK/ship/iphone-6.5" --platform iphone --at-preset 1284x2778 --opaque
sscc export "$FILE" --output "$WORK/ship/ipad-12.9"  --platform ipad   --at-preset 2048x2732 --opaque
sscc export "$FILE" --output "$WORK/ship/mac-2560"   --platform mac    --at-preset 2560x1600 --opaque
```

### Cross-check bytes match the audit

```bash
# Compare SHA-256 between the audit set and the largest shipping set.
diff \
  <(jq -r '.data.files[] | .sha256 + "  " + (.file | split("/") | last)' \
        "$WORK/audit/manifest.json" | sort) \
  <(jq -r '.data.files[] | .sha256 + "  " + (.file | split("/") | last)' \
        "$WORK/ship/largest/manifest.json" | sort)
# No output = bit-identical. Any diff = re-audit.
```

## Appendix — Cheat sheet

| I want to… | Command |
|---|---|
| See all templates | `sscc catalog templates --json` |
| Create a document from template `X` | `sscc new <path> --template X` |
| Create a blank document | `sscc new <path>` |
| Add a composition | `sscc composition add <path> --platform P --title "..." --emit-id` |
| Set plate color | `sscc composition set <path> --id COMP --plate-color "#HEX"` |
| Set 2-stop gradient | `sscc composition set <path> --id COMP --plate-gradient "#A,#B,90deg"` |
| Dump all text layers | `sscc show <path> --json \| jq '.. \| select(.kind? == "text")'` |
| Rewrite a headline | `sscc layer set <path> --id L --content "..."` |
| Swap an image layer's raster | `sscc layer set <path> --id L --source file.png` |
| Add a new text layer | `sscc layer add text <path> --composition COMP --content "..." --emit-id` |
| Add a new image layer | `sscc layer add image <path> --composition COMP --source file.png --bezel BEZEL --frame X,Y,W,H --emit-id` |
| Add a decorative image (no bezel) | `sscc layer add image <path> --composition COMP --source assets/arrow.png --frame X,Y,W,H` (omit `--bezel`) |
| Add a plate-fill background image | Each composition is born with an empty bg layer. Look up its UUID via `jq` on `<bundle>/<platform>.json` and attach the source via `sscc layer set --id <bg_id> --source <path>` — never `layer add background --source`, that flag is dropped. |
| Edge-bleed an image past plate edges | Pass a `--frame` whose origin or extent lies outside plate bounds; use `--frame=-200,300,...` for negative origins |
| Stack 2+ devices in a composition | Multiple `sscc layer add image` calls in z-order — earlier calls draw behind, later in front |
| Resize an image layer | `sscc layer set <path> --id L --frame X,Y,W,H` (no `--scale` flag) |
| Validate | `sscc validate <path> --strict` |
| Render everything for audit | `sscc export <path> --output DIR --opaque --json` |
| Re-render one panel | `sscc export <path> --output DIR --composition COMP --opaque --overwrite` |
| Render at a different ASC size | `sscc export <path> --output DIR --at-preset WxH --opaque` |
| Dump a layer's schema | `sscc schema layer --kind text --json` |
| Introspect a single layer | `sscc show <path> --layer L --json` |

## See also

- [`design-plan.md`](design-plan.md) — the per-panel design plan that drives this loop. Frames, devices, decorations, and asset filenames in the populate calls all come from there.
- [`cli.md`](../../../../docs/product-specs/services/cli.md) — service spec: design principles, command families, distribution.
- [`cli-reference/conventions.md`](../../../../docs/product-specs/services/cli-reference/conventions.md) — flag grammar, exit codes, `--json` envelope.
- [`cli-reference/`](../../../../docs/product-specs/services/cli-reference/) — per-command reference pages.
- [`screenshot-format`](../../screenshot-format/) — the `.screenshot` bundle format the CLI reads and writes.
