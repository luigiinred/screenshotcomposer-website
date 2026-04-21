# Design plan

The single most important deliverable in this skill — and the one the original workflow skipped. Before any `sscc` command runs, before any composition is created, you produce a **per-panel design plan** that names every visual ingredient: which devices, where they sit, which edges they bleed past, what decorative assets are layered behind/in front of them, what background fills the plate, what color the headline is, what fonts are involved.

The plan is the **design intent at full resolution**. It is the source of truth that every subsequent step — asset generation, scaffolding, populating, auditing — refers back to.

## Three principles

### 1. Plan ambitiously, ignoring tool limits

When you draft the plan, **describe what you actually want**. Not what's easy to scaffold. Not what the catalog has built in. Not what the renderer obviously supports.

If the reference listing has a giant pink arrow pointing from a headline to a device — the plan says "giant pink arrow pointing from headline to device". You will figure out how to realize it later (image-generate the arrow as a transparent PNG, add it as an image layer with no bezel). If the plan calls for three iPhones cascaded across the plate at descending sizes — say so. If it calls for a soft-focus landscape behind a desktop computer with handwritten-style annotations floating over the menu bar — say so.

The plan is allowed to call for things the app cannot natively render with a single click. The skill's job in later steps is to express the plan using the primitives that exist (image layers, bezel'd devices, generated PNGs, image-fill plates, multi-device frame math). **Constraint thinking belongs after the plan, not during it.**

### 2. Deconstruct, don't impressionistically describe

When the user gives you a reference listing (an `apps.apple.com` URL, a screenshot of someone else's listing, a Figma file, anything), don't describe it with adjectives like "modern", "clean", "playful". Describe it with the **visual ingredient checklist** in [Section 1 — Visual deconstruction](#section-1--visual-deconstruction). One row per ingredient, per panel. Hex codes, not "warm beige". Bleed directions, not "feels off-frame". Asset counts, not "lots of stuff".

Good plans are auditable. Bad plans handwave.

### 3. Enumerate every asset before generating any of them

The plan ends with an **asset manifest**: the explicit list of every PNG file the document needs at scaffold time. Real captures the user is providing; decorative PNGs you will image-generate; background PNGs you will image-generate; bezel IDs from the catalog. This manifest drives a single batch of image-generation calls in Step 7 of the parent skill, and the scaffold script in Step 8 reads it directly. Never generate assets one-at-a-time inline.

---

## Section 1 — Visual deconstruction

When a reference listing exists, walk every panel through this checklist. The output is a `DraftTemplates/<slug>/deconstruction/<NN>-<short-slug>.md` file per source panel.

### Step 1.1 — Pull the source PNGs

If the reference is an App Store URL:

```bash
.cursor/skills/template-author/scripts/download-app-store-screenshots.sh \
  <url-or-id> DraftTemplates/<slug>/refs
```

The script fetches every panel for every Apple platform the app ships on, at full resolution (it rewrites `/643x0w.png` to `/0x0w.png`). Files land at `DraftTemplates/<slug>/refs/<platform>/<NN>-<basename>.png`.

If the reference is a hand-shared screenshot, drop it into `DraftTemplates/<slug>/refs/source/` with a numbered name. If it's a Figma file, export each frame at 2× and drop those.

### Step 1.2 — Per-panel ingredient checklist

For every source panel, fill out this table in the panel's `deconstruction/<NN>.md`. Don't skip rows — explicit "none" is informative.

| Ingredient | What to record |
|---|---|
| **Plate background — kind** | flat color / 2-stop gradient / multi-stop gradient / mesh / image / photographic / multi-image (state which) |
| **Plate background — colors / hexes** | sample 2–4 hexes from the source. Eyedropper, don't guess |
| **Background motifs** | "two soft sage arches anchored bottom-left", "fine dotted grid 40 px pitch fading to vignette", "blurred wooden desk surface" — describe shapes, not vibes |
| **Device count** | 1 / 2 / 3+ |
| **Device platforms** | every device's product family — MacBook / iPhone / iPad / Apple Watch — and finish (silver / midnight / starlight / titanium) |
| **Device sizes** | for each device, "larger than plate" / "fits inside plate" / "smaller than plate, X% of plate width" |
| **Device positions** | for each device, where its **center** sits in plate coordinates (top-left / top-right / centered / lower-third / bottom-right corner / off-frame to the left, etc.) |
| **Bleed directions** | for each device, which plate edges (if any) it crops past — `none` / `bottom` / `top` / `left` / `right` / `top-left` / `top-right` / `bottom-left` / `bottom-right` |
| **Device rotations** | "0°", "tilted ~6° clockwise", "tilted ~12° away from camera" |
| **Device stacking order** | which device is in front when they overlap |
| **Headline placement** | top-left / top-center / top-right / middle-left / centered / bottom-center / above-device / below-device — name the **quadrant**, not "near the top" |
| **Headline weight + size** | thin / regular / medium / bold / heavy / black, and **as a fraction of plate height** (e.g. "single line, ~12% of plate height") |
| **Headline color + hex** | sample the hex |
| **Caption presence + placement** | none / immediately under headline / opposite corner from headline / overlaid on device |
| **Decorative shapes** | every non-device, non-text PNG / SVG: arrows, badges, stars, callouts, sparkles, mascots, hand-drawn marks, pill-shaped tags, geometric blobs. Position + color per shape |
| **Decorative shape connections** | does any decoration connect two things? "Arrow pointing from headline to device screen" / "callout pill anchored to a specific UI element inside the device" |
| **Light effects / shadows** | drop shadow on device? glow behind device? cast shadow on plate? |
| **Color contrast direction** | dark on light / light on dark / warm on warm / monochromatic |

### Step 1.3 — Read off-frame intentionally

Off-frame placement is the most-missed ingredient in App Store listings. For every device, ask:

- **Does the bezel touch a plate edge?** If yes, by how many points / pixels does it extend past?
- **Which corner / side?** Use the eight-variant vocabulary in [`message-hierarchy.md`](message-hierarchy.md) § "Edge-bleed pose".
- **Is the headline filling the freed space?** If yes, the listing is using bleed to create a typographic stage — note that the headline is the focal element, the device is supporting context.

### Step 1.4 — Count the platforms

A reference listing built for `mac` + `iphone` + `ipad` may use **different ingredient counts per platform**. The Mac panel often shows two devices side-by-side; the iPhone version of the same panel shows one centered phone. Record per-platform counts separately. Don't assume parity.

The deconstruction folder ends up shaped like:

```
DraftTemplates/<slug>/
├── refs/
│   ├── mac/01-hero.png  02-…  03-…  …
│   ├── iphone/01-hero.png  02-…  …
│   └── ipad/…
└── deconstruction/
    ├── mac-01-hero.md
    ├── mac-02-differentiator.md
    ├── iphone-01-hero.md
    └── …
```

---

## Section 2 — Design plan template

Once deconstruction is done (or, if there's no reference, immediately after the user answers the discovery questions), produce one **design plan document** at `DraftTemplates/<slug>/design-plan.md` covering every panel of the *target* listing.

If a reference exists, the design plan typically tracks the reference 1:1 per panel, adjusted for the user's app and copy. If no reference exists, the plan is invented from the style direction + arc.

### Top of file — listing-wide decisions

```md
# Design plan — <App Name> App Store listing

- **Reference listing:** <url, or "none — invented from style direction `clean editorial`">
- **Platforms:** mac, iphone, ipad
- **Panel count:** 6
- **Narrative arc:** Hero → Differentiator → Core #1 → Core #2 → Core #3 → Trust
- **Color palette (sampled / chosen):**
  - Plate primary: `#F4ECE2`
  - Plate accent: `#E26B4B`
  - Headline: `#0E1117`
  - Caption: `#5A5F68`
  - Decorative accent: `#FFD400`
- **Typography:**
  - Headline: SF Pro Display, Bold (no PostScript override — system default)
  - Caption: SF Pro Text, Regular
- **Background style:** flat plates with one image-generated background on Differentiator (panel 2), Trust (panel 6)
- **Pose rotation:** Centered → Bottom-right corner bleed → Centered → Tilted pair → Multi-device → Text-led with corner device
```

### Per-panel section

Repeat this block for every panel × platform combination. Group by panel number (so all three platforms for panel 1 sit together) — this makes it easy to scan for asymmetry.

```md
## Panel 02 — Differentiator

**Message (one sentence):** "Find dinner fast — the recipe finder that knows your fridge."

**Approved headline (after Step 3 of parent skill):**
- Mac:    "A recipe\nfor tonight."
- iPhone: "Dinner,\nfast."
- iPad:   "A recipe\nfor tonight."

**Approved caption:**
- All:    "Type two ingredients. Pick a meal."

**Pose:** Bottom-right corner bleed.

**Plate background:**
- Kind: image-fill
- Source: image-generated, see asset manifest entry `bg-recipe-warm.png`
- Fallback color (if asset fails to load): `#F4ECE2`

**Devices (per platform):**

| Platform | Device | Bezel ID | Frame (X,Y,W,H, plate points) | Bleed | Notes |
|---|---|---|---|---|---|
| mac | MacBook (silver) | `macbook-neo-silver-w2560h1600` | `1100,200,2200,1500` | bottom-right corner | Top-left of plate is empty stage for headline |
| iphone | iPhone 17 Pro (titanium) | `iphone-17-pro-titanium-portrait` | `400,800,1600,2400` | bottom | Headline + caption stack across upper half |
| ipad | iPad Pro 13 (silver) | `ipad-pro-13-silver-landscape` | `900,200,2400,1900` | bottom-right corner | Mirror Mac comp |

**Capture (real screen content shown inside each bezel):**

| Platform | Capture file (user provides) |
|---|---|
| mac | `captures/mac/recipe-search-empty-state.png` |
| iphone | `captures/iphone/recipe-search-empty-state.png` |
| ipad | `captures/ipad/recipe-search-empty-state.png` |

**Headline placement:**
- Mac:    quadrant TOP-LEFT, frame `160,160,1500,420`, color `#0E1117`, font-size 180, weight bold, align `leading,top`
- iPhone: quadrant TOP-CENTER, frame `120,200,1050,400`, color `#0E1117`, font-size 140, weight bold, align `center,top`
- iPad:   quadrant TOP-LEFT, frame `200,200,1600,440`, color `#0E1117`, font-size 200, weight bold, align `leading,top`

**Caption placement:** immediately under headline, font-size 60, color `#5A5F68`, frame width matches headline.

**Decorative assets (in front of / behind devices):**

| Asset | Position (frame in plate points) | Z-order | Source | Notes |
|---|---|---|---|---|
| Hand-drawn arrow pointing from headline to device screen | `mac: 1500,500,800,400` | above device (drawn on top of bezel) | image-generated transparent PNG, see `arrow-handdrawn-coral.png` | rotation ~ -10°, not actually rotated by renderer — bake the angle into the PNG |
| Soft-glow halo behind device | `mac: 1000,150,2400,1600` | below device | image-generated radial-gradient PNG with alpha, `halo-warm.png` | scale device-sized + 200 px on each side |

**Light / shadow:** device gets the renderer's default shadow; no plate-cast shadow.

**Contrast / inversion:** none — light plate, dark text.

---
```

Repeat for every panel. The Trust panel example, showing a multi-device + text-led mix:

```md
## Panel 06 — Trust ("Made for cooks")

**Message:** "Built by people who actually cook."

**Approved headline:** "Built by cooks,\nfor cooks."

**Pose:** Text-led with corner device (top-left corner bleed, small device).

**Plate background:** flat `#0E1117` (inverted contrast against the rest of the listing).

**Devices:**

| Platform | Device | Bezel ID | Frame | Bleed | Notes |
|---|---|---|---|---|---|
| mac | iPhone 17 Pro (titanium) — quoted user testimonial screen | `iphone-17-pro-titanium-portrait` | `2200,1100,500,750` | bottom-right corner | Smaller-than-plate device tucked into corner; headline dominates |

**Headline placement:** quadrant CENTERED, frame `200,400,2160,800`, color `#F4ECE2`, font-size 280, weight heavy, align `center,center`.

**Caption:** none — the headline carries everything.

**Decorative assets:**

| Asset | Position | Z-order | Source | Notes |
|---|---|---|---|---|
| Five-star row | `mac: 700,1280,1160,140` | above plate, below headline | reuse existing star asset OR image-generate `stars-gold-row.png` | gold `#FFD400` |
| App Store featured-by-Apple badge | `mac: 200,1300,400,200` | above plate | image-generate or use real badge if user provides it | optional — only if the user has the Apple-Featured callout |

---
```

### Bottom of file — asset manifest

This section is **the explicit list every other step depends on**. Format:

```md
## Asset manifest

### Placeholder captures (generated at scaffold time; swapped for real captures later)

> **Always use placeholder captures during the design pass.** Never ask the user for raw captures. The manifest enumerates one placeholder PNG per panel × per device-bearing platform; the scaffold script generates each as a solid-fill PNG at the plate dimensions, color-matched to the panel's plate palette. Real captures are swapped in *after* layout approval via `sscc layer set --source <real.png>` — this keeps the iteration loop tight (design first, real-capture last) and keeps the same plan reusable for future releases when the captures change but the layout doesn't.

| Path | Plate (W × H) | Subject | Placeholder fill hex |
|---|---|---|---|
| `captures/mac/01-composer-canvas.png` | 2560×1600 | composer canvas with a screenshot in progress | `#3E5A8C` |
| `captures/mac/02-platform-sidebar.png` | 2560×1600 | sidebar showing all three platform buckets | `#5C5BB5` |
| `captures/iphone/01-composer-canvas.png` | 1290×2796 | composer canvas (iPhone composition) | `#3E5A8C` |
| … (one row per panel × per platform that uses a device) | | | |

### Backgrounds to generate (Step 7 — image generation)

| File | Used in | Visual language | Prompt sketch |
|---|---|---|---|
| `assets/bg-recipe-warm.png` | Panel 02, all platforms | Soft mesh / aurora | Warm cream `#F4ECE2` background with two soft sage arches `#A6B59C` peeking from bottom-left and bottom-right; flat 2D, no shading, no texture, no people, no devices, no text, generous negative space across the upper third |
| `assets/bg-recipe-grain.png` | Panel 04, mac + ipad | Grainy organic | Flat warm cream `#EFE6D5` with subtle film grain across the canvas; slight vignette; no shapes, no patterns, no text |

### Decorative assets to generate

| File | Used in | What | Prompt sketch |
|---|---|---|---|
| `assets/arrow-handdrawn-coral.png` | Panel 02, mac + ipad | Transparent PNG. Hand-drawn-style arrow, single coral stroke `#E26B4B`, slight curve, ~-10° tilt baked into the PNG so the renderer doesn't need to rotate it | Hand-drawn arrow, single coral `#E26B4B` brush stroke, slight downward curve from upper-left to lower-right, transparent background, no shadow, no fill. Square 1024×1024 canvas |
| `assets/halo-warm.png`           | Panel 02, all          | Transparent PNG. Radial gradient from cream `#F4ECE2` (center, 60% alpha) to fully transparent at edges; no hard edge | Soft radial glow, warm cream `#F4ECE2` center fading to fully transparent at edges, square 2048×2048, transparent background, no shapes, no text |
| `assets/stars-gold-row.png`      | Panel 06, mac          | Five filled five-pointed gold stars `#FFD400` in a horizontal row, even spacing, transparent background | Five solid gold `#FFD400` five-pointed stars in a horizontal row, even 24 px spacing between stars, flat 2D, no outline, no shading, transparent background |

### Bezel IDs (from `sscc catalog bezels`)

| Platform | Bezel ID | Used in panels |
|---|---|---|
| mac | `macbook-neo-silver-w2560h1600` | 01, 02, 03, 04, 05 |
| iphone | `iphone-17-pro-titanium-portrait` | 01, 02, 03, 04, 05, 06 |
| ipad | `ipad-pro-13-silver-landscape` | 01, 02, 03, 04, 05 |

### Fonts (from `sscc catalog fonts`)

| Role | PostScript name (or `system`) | Used in panels |
|---|---|---|
| Headline | system | all |
| Caption | system | all |
```

---

## Section 3 — Multi-device compositions

When a panel calls for 2+ devices on one plate, the plan must specify per-device frames in plate-point coordinates. Common arrangements and their starter frame math (Mac plate `2560×1600`):

### Tilted pair (two devices side-by-side)

Two devices, slightly overlapping, the front one larger and shifted right.

```
Back device  (Mac):       frame  120,260,1700,1100   — ~6° rotation baked into the source raster, OR no rotation if the renderer doesn't support it (note: at time of writing, image layers do NOT rotate — bake the rotation into the source PNG before importing).
Front device (iPhone):    frame 1700,520, 700,1050  — overlapping the Mac on the right; phone bezel sits in front because layer order = drawn order.
```

Add the iPhone layer **after** the Mac layer in the composition so it draws on top.

### Three-device cascade (multi-device pose)

Three devices descending in size, anchored top-left to bottom-right.

```
Largest:  iPad,    frame  100,150,1700,1300
Middle:   iPhone,  frame 1500,800, 700,1050
Smallest: Watch,   frame 2050,1100, 380, 460
```

Z-order: largest → middle → smallest (each smaller device on top of the prior, slightly cropping it).

### Ecosystem panel (one of each Apple platform)

Mac + iPad + iPhone + Watch arranged across the plate. Use a common baseline (centered vertically) and let widths fall where they will.

```
Mac:    frame  100,500,1200,950
iPad:   frame 1200,500, 800,950
iPhone: frame 1900,500, 320,950 — narrowed to portrait
Watch:  frame 2200,500, 280,950
```

The plan should show this arrangement as ASCII or sketch it with a coordinate table — do **not** make the scaffolding script do the math from a high-level "ecosystem panel" description.

### Edge-bleed multi-device

Two devices, both bleeding off opposite edges. Headline runs through the middle.

```
Left device:  iPhone, frame -200,300, 800,1200  (bleeds off LEFT edge; X = -200 means 200 points outside the plate)
Right device: Mac,    frame 1900,300,1500,1100  (bleeds off RIGHT edge; X+W = 3400, plate width = 2560)
```

Note: `swift-argument-parser` parses negative numeric values poorly when passed as the first character of an arg. Use the `--frame=-200,300,800,1200` form (with an `=` sign) to avoid the parser interpreting `-200` as a flag.

---

## Section 4 — Decorative assets

The plan often calls for non-device, non-text image layers. Categories the renderer supports today (added as image layers with no bezel — `--bezel none` or omit `--bezel`):

| Category | Examples | Generation hint |
|---|---|---|
| **Arrows / pointers** | hand-drawn arrows pointing from headline to device, callout pointers | Single brush-stroke style; bake angle into PNG; transparent BG |
| **Badges** | "App of the Day", "Editor's Choice", review-star clusters | Square or pill shapes; transparent BG; reusable across panels |
| **Sparkles / accents** | small star bursts, dots, decorative marks around a feature word | Generate a small "sticker sheet" PNG with multiple variants; crop in plan |
| **Callout pills** | rounded-rectangle text-on-color tags ("New", "Free", "Pro") | Bake the text into the PNG only if the text never changes; otherwise keep as text layer with `--background` |
| **Mascots / illustrations** | small character or product illustrations sitting on the plate | Per-panel; transparent BG |
| **Decorative shapes** | arches, blobs, geometric accents that aren't the plate background | Transparent BG so they composite over the plate without re-painting it |
| **Connector lines** | dotted lines linking two UI screens, flow arrows between devices | Transparent BG; bake the geometry into the PNG |

Every decorative asset gets a row in the asset manifest. Every prompt should:

- **Specify "transparent background"** — image models default to white if you don't say so.
- **Specify the canvas size** in pixels — match the intended plate frame size at 2× for crispness.
- **Pin colors with hex codes** that match the listing palette.
- **Forbid**: text (unless explicitly desired), drop shadows (renderer can add them), other devices, brand logos, watermarks.

---

## Section 5 — When there's no reference

If the user invented the design from scratch (style direction only — "moody, editorial, dark, with a single accent color"), the deconstruction phase is replaced by a **reverse-deconstruction**: write the per-panel ingredient checklist as if you were designing for someone who needed to recreate it. Every cell in the table still gets filled.

Anchor the plan to **one or two well-known reference listings in the same vibe** — even if you don't recreate them. "Moody editorial" → look at Mela / Things / Linear's macOS listing for plate background style; "playful" → look at Bear / Highlights. Naming references makes color, weight, and pose decisions defensible at review time.

---

## Section 6 — Plan-to-CLI mapping

The plan is design-intent. The CLI is the realization layer. The mapping is mechanical:

| Plan ingredient | Realized as |
|---|---|
| Flat plate color | `sscc composition set --id $COMP --plate-color "#HEX"` |
| 2-stop gradient | `sscc composition set --id $COMP --plate-gradient "#A,#B,180deg"` |
| Image-fill background | `sscc layer add background --composition $COMP --source assets/bg-X.png` |
| Bezeled device | `sscc layer add image --composition $COMP --source captures/X.png --bezel $BEZEL --frame X,Y,W,H` |
| Decorative PNG (no bezel) | `sscc layer add image --composition $COMP --source assets/arrow.png --frame X,Y,W,H` (omit `--bezel`) |
| Headline | `sscc layer add text --composition $COMP --content "..." --font-size N --font-weight bold --color "#HEX" --frame X,Y,W,H` |
| Caption | same, with `--style caption` and a smaller `--font-size` |
| Edge bleed | give the device's `--frame` a width that exceeds the plate width, or an origin that goes past the plate edge (use `--frame=-200,300,800,1200` for negative origins) |
| Multi-device | multiple `sscc layer add image` calls in z-order — later calls draw on top |
| Inverted contrast | dark `--plate-color` + light `--color` on text layers, OR swap an image-fill background and matching text colors |
| Star cluster | image-generated transparent PNG OR (future) a built-in star-row layer once `CW-XXX` ships |
| Drop shadow on device | bezels render with their built-in shadow; if the design wants a stronger shadow, generate a `halo-shadow.png` and place it under the device in z-order |

Do **not** edit the plan to fit what the CLI can do. Edit the realization step — `assets/` files, scaffold script, narrowed re-renders — to fit what the plan demands.

---

## Section 7 — Plan presentation gate

Before any asset is generated, **show the design plan to the user**. They get to:

- Reorder panels.
- Swap pose rotations.
- Drop or add decorative assets.
- Adjust palette.
- Replace generated backgrounds with specific images they want to provide instead.

The plan is the cheapest place to iterate. Iterating after assets are generated wastes image-generation tokens. Iterating after the document is scaffolded wastes CLI calls. Iterating after the audit set renders wastes everyone's time.

**Mark the design plan as `approved: true` at the top of the file** before proceeding to asset generation. Re-show it after every revision the user requests.

---

## Common failures this doc prevents

| Failure | Root cause | Plan-phase fix |
|---|---|---|
| "The listing looks flat — devices are all centered" | Pose rotation never planned | Section 2 device-position rows force you to write a quadrant per device per panel |
| "We forgot to download the App Store reference for the Mac platform" | Deconstruction skipped a platform bucket | Section 1.4 mandates per-platform deconstruction |
| "The decorative arrow we wanted got dropped because the CLI can't rotate" | Treated rotation as a renderer feature instead of an asset feature | Section 4 says: bake rotation into the PNG at image-gen time |
| "The plan called for a hand-drawn arrow but we never generated one" | Asset manifest missing | Section 2 ends with the asset manifest table; nothing scaffolds without it |
| "The Mac panel has 2 devices, the iPhone panel has 1, but the headline copy assumes 2" | Per-platform asymmetry not captured | Section 1.4 + Section 2 device tables are per-platform |
| "We only deconstructed the visible UI, not the off-frame bleed" | Edge bleed is invisible if you only describe what's in frame | Section 1.3 explicitly asks for bleed direction per device |
| "Generated a background that looked great in isolation, looks busy behind the device" | Generated assets weren't planned together | Section 2 asset-manifest forces all assets to be enumerated together so prompts can reference each other ("calm under the device area for the upper-third") |
| "Re-generated the arrow three times because each generation went into the doc and got audited separately" | One-asset-at-a-time generation | Section 2 asset manifest enables a single batch generation in Step 7 of the parent skill |

---

## See also

- [`message-hierarchy.md`](message-hierarchy.md) — narrative arc, pose rotation, edge-bleed pose definitions.
- [`headline-craft.md`](headline-craft.md) — the copy approval gate that runs before asset generation.
- [`cli-authoring-loop.md`](cli-authoring-loop.md) — the realization layer; how to express the plan with `sscc`.
- [`../../template-author/references/background-image-generation.md`](../../template-author/references/background-image-generation.md) — visual-language catalog for plate backgrounds, prompt-writing tips, plate sizing constraints.
- [`../../template-author/workflows/from-app-store.md`](../../template-author/workflows/from-app-store.md) — App Store metadata + screenshot fetcher scripts.
