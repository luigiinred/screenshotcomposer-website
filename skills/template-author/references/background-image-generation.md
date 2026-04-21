# Background image generation

When a flat color or 2-stop gradient can't capture the mood you want — landscape photography, soft minimalist arches, mesh gradients, geometric shapes, abstract grain — generate a plate background image and wire it into the builder as the plate fill. This is the path most App Store listings actually use; reach for it whenever the source design has any non-trivial visual structure behind the device.

This doc complements [`palette-and-typography.md`](palette-and-typography.md). Read that first to confirm a flat / 2-stop fill genuinely won't do; an image fill is heavier (bytes embedded in every instantiated `.screenshot`) and harder for end users to retint.

## When to generate vs. flat / gradient

Pick the **cheapest** representation that captures the feel.

| Source design has… | Use |
|---|---|
| One dominant color, no texture | `base(...)` flat fill |
| Two-color soft transition, single direction | `base(..., gradient: ...)` linear gradient |
| Three or more anchor stops, still a smooth blend | `ExportPlateAdvancedGradientSettings` |
| Soft mesh / radial blob / non-linear blend | **Generated image** |
| Geometric arches, half-circles, layered shapes | **Generated image** |
| Photographic landscape, sky, terrain, water | **Generated image** |
| Grain, noise, organic texture over a hue | **Generated image** |
| Any bespoke illustration | **Generated image** |

If you're unsure, render the template once with a flat color first. If the chooser preview looks lifeless next to the App Store reference, swap in a generated background.

## Visual-language catalog

These are the looks you'll most often want to recreate. Each entry pairs a one-line description with a starter prompt you can adapt. Keep prompts short, declarative, and explicit about composition (centered, asymmetric, off-canvas), color, and finish — image models drift when given vague mood words alone.

### Minimalist arches / half-circles

A pale background with one or two large soft-edged arches or half-circles peeking from the bottom or sides. Reads as Apple Marketing 2023+. Pairs with `Builders.quietMinimal`-style headlines.

> Soft pastel marketing background. One large half-circle arch peeking up from the bottom-right in muted coral, behind a slightly larger off-white arch from the bottom-left. Flat 2D, no shading, no texture, generous negative space across the top two-thirds. Background is warm cream `#F4ECE2`. No text, no devices, no people.

### Sunset / sunrise gradient sky

Saturated horizontal bands of color blending warm-to-cool, often with a subtle vignette. Common in lifestyle and travel apps.

> Abstract sunrise sky gradient, no horizon line. Deep magenta at the top fading through orange and amber into a pale peach at the bottom. Smooth blend, no banding, no clouds, no sun, no texture. Square composition.

### Landscape — distant mountains or terrain

Painterly, low-detail landscapes work better than photoreal. The device sits on top of the lower third, so keep the bottom calm.

> Minimal painterly landscape. Layered silhouettes of distant mountain ridges receding into atmospheric haze: foreground deep teal, middle slate, far ridge pale lavender, sky soft cream. No trees, no buildings, no people. Lower third of the canvas is empty pale sky-cream so a phone bezel can sit on top without competing.

### Mesh gradient / aurora blob

A diffuse multi-color blob with smooth radial falloff. Modern, brand-forward, used heavily by music and creator apps.

> Smooth mesh gradient, no shapes or edges. Soft blobs of magenta, indigo, and cyan blending diffusely across the canvas, slightly off-center weighted toward the upper-left. No grain, no texture, no banding. Saturated but not neon.

### Geometric grid / dotted

A repeating subtle pattern (dots, fine grid, isometric lines) in a single muted color over a flat plate. Engineering / dev-tool listings.

> Pale slate-gray flat background `#1B1F26` with a fine dotted grid: small `#2A3140` dots on a `40 px` square pitch, gently fading toward the edges via a vignette. No other shapes, no text, no light source.

### Grainy / organic texture

A flat or gradient base with noticeable film grain. Lifestyle, journaling, photo apps.

> Flat warm cream background `#EFE6D5` with subtle organic film grain layered evenly across the canvas. Slight vignette, no shapes, no patterns, no text. Matte, not glossy.

### Abstract paper-cut / overlapping shapes

Layered organic shapes in 2-3 brand colors, slightly overlapping, flat fills with no shading.

> Flat paper-cut illustration. Three large overlapping organic blob shapes in muted sage, dusty rose, and cream, arranged asymmetrically with the largest blob anchored to the lower-right. Pure flat fills, no gradients, no textures, no outlines. Off-white background.

### Editorial photography (use sparingly)

A real photograph, blurred or color-graded so it doesn't fight the device. Use only when the source listing clearly leans editorial.

> Soft-focus photograph of an empty desk surface from above: warm wooden grain, a folded linen napkin in the corner, soft window light from the left. Heavily blurred (gaussian blur), low contrast, warm white-balance. Lower two-thirds are calm and uncluttered.

## Prompt writing tips

- **Anchor on negative space.** Always say *where the device will sit*: "lower third empty", "calm middle band", "off-center weighted to the upper-left". Otherwise the model puts the visual interest exactly where the bezel ends up.
- **Forbid people, text, devices, and brand logos** explicitly. Image models love to add these.
- **Specify the finish.** "Flat 2D, no shading", "matte, not glossy", "no banding", "soft focus" — these dramatically change the output.
- **Pin colors with hex codes** when you want them to match the rest of the template's palette. Use the same hex you sample from the App Store reference (or that you derived in [`palette-and-typography.md`](palette-and-typography.md)).
- **Iterate on one variable at a time.** If the first generation is close but the colors are wrong, change only the color line of the prompt, not the composition.

## Plate sizing

Templates render at three canonical plate sizes — see `references/template-anatomy.md`. You don't need to generate three separate images per scene; one wide image per (template, scene) is enough as long as it can crop cleanly to all three aspect ratios.

| Platform | Plate (`px`) | Aspect |
|---|---|---|
| Mac | `2560 × 1600` | landscape 16:10 |
| iPhone portrait | `1290 × 2796` | tall portrait |
| iPad portrait | `2064 × 2752` | portrait 3:4-ish |

Strategy:

- **Generate at `2560 × 2796` square-ish or wider** so the same asset survives Mac (wide crop) and iPhone (tall crop).
- **Center the visual interest in the middle band** so cropping the edges doesn't cut off the focal shape.
- If a template specifically wants a different composition per platform, generate three: `<template-id>-mac-<scene>.png`, `<template-id>-iphone-<scene>.png`, `<template-id>-ipad-<scene>.png`.

The renderer fills the plate via aspect-fill (cover), so an oversized source is safer than an undersized one.

## File location and naming

Put generated PNGs at:

```
ScreenShotComposer/TemplateBackgrounds/<template-id>-<platform-or-shared>-<scene>.png
```

This mirrors `ScreenShotComposer/TemplatePreviews/`, which is auto-bundled by Xcode's synchronized root group (see [`previews-and-registration.md`](previews-and-registration.md)). If the folder doesn't exist yet, create it — Xcode will pick it up on the next build with no project edits required.

Examples:

```
ScreenShotComposer/TemplateBackgrounds/aurora-mesh-shared-home.png        # one image used for all platforms
ScreenShotComposer/TemplateBackgrounds/landscape-quiet-mac-home.png       # per-platform variants
ScreenShotComposer/TemplateBackgrounds/landscape-quiet-iphone-home.png
ScreenShotComposer/TemplateBackgrounds/landscape-quiet-ipad-home.png
```

Use `shared` as the platform segment when one image works for every platform; use the actual `ScreenshotPlatform.rawValue` (`mac` / `iphone` / `ipad`) when each platform needs its own composition.

Optimize before committing — PNGs in the `2-4 MB` range bloat the app and slow chooser instantiation. Run `pngquant --quality 70-90` (or `oxipng -o 4`) and target `< 800 KB` per file. Heavily photographic backgrounds should be re-encoded as JPEG inside the PNG container only as a last resort; prefer regenerating at lower complexity.

## Wiring the image into a builder

The infrastructure for image-fill plates already exists: `PlateBackgroundFillKind.imageFill` + bytes on the pinned background layer. Builders just need to load the bundled PNG, set the fill kind, and stash the bytes on `backgroundLayer.imageData`.

If a helper doesn't exist yet, add one to `enum Builders` (sketch — adapt to actual signatures in `ComposerTemplateLibrary.swift`):

```swift
/// Build a base record whose plate is filled by a bundled background image.
/// Falls through to a flat color if the asset is missing so previews still render.
static func imageFillBase(
    _ ctx: TemplateBuildContext,
    templateID: String,
    fallbackR: Double, fallbackG: Double, fallbackB: Double
) -> CompositionRecord {
    var rec = base(ctx, startR: fallbackR, startG: fallbackG, startB: fallbackB)
    let candidates = [
        "\(templateID)-\(ctx.platform.rawValue)-\(ctx.scene.rawValue)",
        "\(templateID)-shared-\(ctx.scene.rawValue)",
        "\(templateID)-shared-home",
    ]
    for name in candidates {
        if let url = Bundle.main.url(
            forResource: name, withExtension: "png",
            subdirectory: "TemplateBackgrounds"
        ) ?? Bundle.main.url(forResource: name, withExtension: "png"),
           let data = try? Data(contentsOf: url),
           !data.isEmpty,
           var bg = rec.backgroundLayer {
            bg.imageData = data
            rec.replaceLayer(id: bg.id, with: bg)        // or whatever the existing mutator is
            rec.plateBackgroundFillKind = .imageFill
            break
        }
    }
    return rec
}
```

Then your builder just calls it instead of `base(...)`:

```swift
case .home, .feature:
    var rec = imageFillBase(ctx, templateID: "aurora-mesh",
                            fallbackR: 0.05, fallbackG: 0.04, fallbackB: 0.18)
    // append text + bezel layers exactly as before
    return rec
```

The fallback color matters — if a contributor pulls the repo without LFS or before regenerating images, the chooser preview should still look intentional, not white.

## Iteration loop

1. Read the App Store reference (or design intent from the user) and pick a visual language from the catalog above.
2. Draft a prompt; mention placement (where the device will sit), color hexes, finish, and explicit forbids.
3. Generate. Inspect the output for: device-sit area calm? colors match palette? no people / text / brand marks?
4. If the colors drift but composition is right, regenerate with stronger color anchors. If composition drifts, restate the placement constraint up front.
5. Save the chosen PNG to `ScreenShotComposer/TemplateBackgrounds/...` with the right name.
6. Optimize (`pngquant` / `oxipng`).
7. Wire it into the builder via the helper above.
8. Re-run `bin/refresh-template-previews` and inspect the 9 chooser PNGs to confirm cropping looks good on every platform.
9. If a platform crops awkwardly, generate a per-platform variant (or shift the image's center of interest in the prompt) and re-render.

## Don't do this

- **Don't ship copyrighted or recognizable brand imagery.** Sunsets, abstract mesh, geometry — fine. Mickey Mouse silhouettes — not fine.
- **Don't generate one image per scene per platform unconditionally.** Start with one shared asset; only branch when a platform's crop fails.
- **Don't bake text into the background image.** All headline / caption / star copy lives in `Builders.copy(...)` so users can edit it. A baked-in headline would be uneditable and locale-locked.
- **Don't use an image background when a 2-stop gradient would do.** Image fills add `200 KB – 1 MB` per template instance; gradients add bytes you can count on one hand.
- **Don't forget the fallback color** when wiring the helper — it's the only thing the chooser shows when the asset isn't bundled yet (e.g. mid-PR before image regen).
