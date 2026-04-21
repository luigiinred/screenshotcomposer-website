# Message hierarchy

The narrative arc an App Store listing must convey, and how to lay it out across a `.screenshot` document. This is the editorial plan — not the UI plan.

## Core idea

The App Store page is read top-to-bottom in about one second. The **first three panels** appear above the fold on the listing preview; everything after depends on the reader scrolling. Design accordingly: front-load the hook and differentiator, put craft proof in the middle, close with trust and a clear call-to-mind at the end.

## The generic narrative arc

Seven possible slots, ranked by hook strength. Adapt to the user's panel count — pick the slots that fit, drop the rest.

| # | Slot | Purpose | When to include |
|---|---|---|---|
| 1 | **Hero** | The one sentence the reader should walk away remembering. The tagline panel. | **Always.** |
| 2 | **Differentiator** | What makes this app unique vs. the category. The "why this one?" panel. | Always if panel count ≥ 3. |
| 3 | **Core feature #1** | The single strongest feature. One idea, one headline. | Always if panel count ≥ 4. |
| 4 | **Core feature #2** | Second-strongest feature. | Include if panel count ≥ 5. |
| 5 | **Core feature #3** | Third-strongest feature, or an ecosystem surface (watch, widgets, share sheet). | Include if panel count ≥ 6. |
| 6 | **Trust signal** | "Made for people who…" identity, awards, reviews, featured-by-Apple, or creator note. Second-to-last position. | Include if panel count ≥ 5. |
| 7 | **Close / More** | Sign-off, feature pills, "and so much more," or a clear call-to-mind ("Try it free"). Last position. | Include only if panel count ≥ 6 and there are genuine extras; otherwise skip and let the last feature panel close. |

### Recommended layouts by panel count

| Panel count | Arc |
|---|---|
| **3** (minimum) | Hero → Differentiator → Core feature #1. |
| **4** | Hero → Differentiator → Core feature #1 → Core feature #2. |
| **5** | Hero → Differentiator → Core feature #1 → Core feature #2 → Trust. |
| **6** (typical) | Hero → Differentiator → Core feature #1 → Core feature #2 → Core feature #3 → Trust. |
| **7** | Hero → Differentiator → Core feature #1 → Core feature #2 → Core feature #3 → Trust → Close. |
| **8–10** | As 7, plus additional feature panels inserted between Core #3 and Trust. Never add extras after Trust. |

## Scene allocation

The `.screenshot` format tags each composition with a scene — `.home`, `.feature`, `.socialProof`. Map arc slots to scenes:

| Arc slot | Scene |
|---|---|
| Hero | `.home` |
| Differentiator | `.home` |
| Core features | `.feature` |
| Trust signal | `.socialProof` |
| Close / More | `.socialProof` |

Scene tags drive which template-bundled preview each composition gets rendered into; matching the scene to the arc role keeps previews legible and keeps bundled templates drop-in compatible if the user later promotes the file to a reusable template.

## Pose rotation rule

Never repeat the same device pose twice in a row. Rotate across:

1. **Centered device** — single plate, centered, large. Hero-feeling.
2. **Tilted pair** — two surfaces side-by-side, slightly rotated, one in front. Comparison / before-after / feature-plus-detail.
3. **Multi-device** — 3+ surfaces visible. Scale claim, ecosystem, or "works on every device" story.
4. **Edge bleed** — device deliberately sized larger than the plate so it crops past one or more edges. Reads as a window into a larger scene; adds asymmetry and forward energy. See "Edge-bleed pose" below for the eight variants.
5. **Text-led** — oversized headline, no device or device kept small/cropped. Identity, trust, or sign-off.

### Default pose per arc slot

| Arc slot | Default pose |
|---|---|
| Hero | Centered |
| Differentiator | Tilted pair OR centered with a contrast background |
| Core feature (1st) | Centered |
| Core feature (2nd) | Tilted pair OR edge bleed (bottom or right) |
| Core feature (3rd) | Multi-device (especially if it's the ecosystem surface), or edge bleed when the feature is about scale / scroll |
| Trust | Text-led OR edge bleed (corner-anchored, device small in one corner) |
| Close / More | Text-led or multi-device feature pills |

If the default would put the same pose on adjacent panels, shift one. Adjacent multi-device pairs are okay only if their *content* is clearly different (e.g. template grid vs. platform buckets).

## Edge-bleed pose

The Sketch / Apple-Marketing trick: the device is intentionally rendered **bigger than the plate** so the plate edge crops it. The reader's brain completes the rest of the device, which makes the plate feel like a viewport rather than a poster. Adds the energy a centered pose lacks without the noise of a tilted pair.

### When to use it

- **Differentiator panel** — corner-bleed says "there's more here than fits."
- **Scale / scroll feature** — bottom-bleed (device sliding down off-frame) implies "keep scrolling, the experience continues."
- **Trust / Close** — small device in a corner, with a large oversized headline filling the rest of the plate.
- Anywhere the centered pose would be the third in a row and you want energy without changing devices or counts.

### When NOT to use it

- **Hero panel.** The first panel must feel anchored, fully framed, complete. Cropping the device the reader most needs to grok is sabotage.
- When the cropped portion contains the **critical UI** the headline names ("see your unread count" → don't crop the badge off).
- On every panel. Edge bleed is a flavor, not a default. One or two edge-bleed panels in a 6-panel listing is right; four is exhausting.

### The eight variants

| Variant | Frame intent | Best for |
|---|---|---|
| **Bottom bleed** | Device descends past the bottom edge. Top of device + screen visible; lower half of bezel and any keyboard cropped. | Mac / iPad in landscape; "scroll" / "more" feature implications. |
| **Top bleed** | Device entering from above. Lower half of device visible. | Less common. Mac with notch + keyboard area featured. Skip on iPhone — the notch is the brand cue. |
| **Left bleed** | Device anchored against the right side of the plate, cropped on the left. Headline / caption fills the freed left space. | Caption-left compositions on Mac and iPad landscape. |
| **Right bleed** | Mirror of left bleed. Headline / caption fills the right space. | Left-aligned headline systems. |
| **Top-left corner** | Device anchored bottom-right; top + left edges crop. | Trust panels with a centered headline above and the device tucked under-and-behind. |
| **Top-right corner** | Mirror of top-left. | Same use case, opposite anchor. |
| **Bottom-left corner** | Device anchored top-right; bottom + left edges crop. | Differentiator with a top-left headline; device peeks in from below. |
| **Bottom-right corner** | Device anchored top-left; bottom + right edges crop. The classic Apple-Keynote arrangement. | Differentiator with a top-right headline. |

### How to compose it with the CLI

The `.screenshot` format renders any image layer using the `--frame X,Y,W,H` you give it, in **plate-point coordinates**. To bleed an image past the plate, give it a frame that **starts before, or extends past, the plate's bounds**:

```bash
# Plate is 2560 × 1600 (mac default).
# Bottom bleed: device 2400 wide centered horizontally, top at Y=520,
# height 1500 — so it ends at Y=2020, well past the plate's 1600 bottom.
sscc layer add image "$DOC" \
  --composition "$CID" \
  --source "$CAP" \
  --bezel macbook-neo-silver-w2560h1600 \
  --frame 80,520,2400,1500

# Bottom-right corner bleed: device anchored bottom-right, both edges crop.
# Frame origin can be negative; the renderer clips to plate bounds.
sscc layer add image "$DOC" \
  --composition "$CID" \
  --source "$CAP" \
  --bezel macbook-neo-silver-w2560h1600 \
  --frame 1200,1100,1800,1100
```

Two safety checks for bleed frames:

- **Keep the screen content the headline names visible.** Eyeball the rendered PNG; if the headline says "Folders show their contents" and the bleed has cropped the folder list off, recompose.
- **Never bleed the part the reader uses to identify the device.** Cropping a MacBook's keyboard is fine; cropping an iPhone's notch + Dynamic Island, or an iPad's full-screen aspect ratio, weakens the "this is real Apple hardware" cue. Prefer bleeds that crop the *bottom* or *side bezels* over the *top*.
- **Plate-bleed is incompatible with a baked plate-bleed bezel.** Each bezel ships with its own outer chrome — when you bleed it, the chrome crops naturally. That is the whole point. Do not attempt to extend the bezel beyond its native pixel count by stretching the frame; the renderer will respect the aspect ratio.

### Variant rotation discipline

Inside a single listing, vary the bleed direction so two adjacent edge-bleed panels don't share an anchor. Acceptable rotations across a 6-panel listing:

- Centered → Bottom bleed → Centered → Bottom-right corner → Tilted pair → Text-led
- Centered → Right bleed → Multi-device → Bottom-left corner → Centered → Text-led

Avoid:

- Two bottom bleeds in a row (the eye reads them as one tall composition)
- Bleed + tilted pair adjacent (both poses already break orthogonality; together they feel busy)
- Bleed on three or more panels in a 6-panel listing (the trick stops being a trick)

## Visual rhythm

At panel counts ≥ 5, include **at least one contrast panel** — inverted background (dark on light set, or light on dark set) — to prevent the listing from feeling like one continuous sheet.

Good contrast positions:

- Panel 2 (Differentiator) — sets up a dark/light rhythm early.
- Second-to-last (Trust) — resets attention before the close.

Avoid:

- Contrast on the Hero — the first panel must feel anchored, not weird.
- Two contrast panels adjacent to each other — the effect cancels.

## Per-platform adjustment

- **Mac / iPad landscape** — the wide canvas rewards asymmetric composition (caption-left + device-right). Headlines can run 3–5 words on 1–2 lines.
- **iPhone portrait** — narrow canvas. Tighten Hero / Differentiator headlines to **2–3 words** so they breathe at thumbnail size. Feature panels can run 3–5 words. Never stack more than 2 lines of headline on iPhone.

## Single-platform apps

If the app ships on only one platform, keep only that sidebar bucket and produce one arc (not three). Repeating the same arc across buckets you don't ship on just wastes export time and risks ASC-reject on dimension mismatches.

## Changes between releases

For a **minor release** (no new features), reopen the existing `.screenshot` file, swap the raw captures, and re-export. Do not re-plan.

For a **major release** (new feature worth leading with), reapply this skill from Step 1 and promote the new feature to an early slot:

- Hero-worthy new feature → swap into slot #1 (Hero) or #2 (Differentiator); demote the old tagline.
- Feature-worthy new feature → insert as a new Core feature panel, drop the weakest existing feature panel, keep everything else.
