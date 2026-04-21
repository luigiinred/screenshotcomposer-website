# Palette and typography conventions

These are the shared tokens defined in `enum Builders` (`ScreenShotComposer/ComposerTemplateLibrary.swift`). Reuse them whenever possible so new templates feel like part of the existing catalog instead of one-off designs.

## Color tokens

```swift
static let inkText        = TemplatePlaceholderColor(0.10, 0.11, 0.13)   // dark plates: title text
static let lightText      = TemplatePlaceholderColor(0.97, 0.98, 1.00)   // dark plates: title text
static let mutedDarkText  = TemplatePlaceholderColor(0.30, 0.32, 0.36)   // light plates: caption / secondary
static let mutedLightText = TemplatePlaceholderColor(0.86, 0.90, 1.00)   // dark plates: caption / secondary
static let goldStar       = TemplatePlaceholderColor(1.00, 0.78, 0.16)   // social-proof star ratings
```

When you need a new color (template-specific accent, brand tint), define it inline in the builder rather than promoting it to a global token unless three or more templates would share it.

## Plate fill choices

In rough order of preference:

1. **Flat color** — set `exportPlateRed/Green/Blue` only. Cleanest, prints the smallest JSON.
2. **2-stop linear gradient** — pass `gradient: ExportPlateLinearGradientSettings(endRed:endGreen:endBlue:angleDegrees:)` to `base(_:startR:startG:startB:gradient:)`. `90°` = top-to-bottom, `135°` = top-left to bottom-right. Keep angles to multiples of 5° for readability.
3. **Multi-stop gradient (`ExportPlateAdvancedGradientSettings`)** — only when a template specifically needs more than two color anchors. Use `ExportPlateAdvancedGradientSettings.seeded(...)` to bootstrap from a 2-stop layout.
4. **Image fill (background layer with bytes)** — last resort; harder for users to swap.

Always set `plateBackgroundKindRaw` explicitly (`color_fill`, `gradient_fill`, `advanced_gradient_fill`) when you go beyond a flat fill so loaders don't guess.

## Font sizing

Templates render at three different plate sizes. Use the helpers:

```swift
static func headlineFontPt(_ ctx, scale: Double = 0.10) -> Double {
    min(ctx.plate.width, ctx.plate.height) * scale
}

static func captionFontPt(_ ctx, scale: Double = 0.034) -> Double {
    min(ctx.plate.width, ctx.plate.height) * scale
}
```

The shorter plate edge drives the size so a tall iPhone plate doesn't end up with a comically large headline. Practical scale ranges:

| Use | `headlineFontPt` scale | `captionFontPt` scale |
|-----|------------------------|------------------------|
| Hero headline (oversized, no device) | 0.16 – 0.22 | 0.030 |
| Standard headline above device | 0.06 – 0.085 | 0.024 – 0.030 |
| Subdued / editorial headline | 0.055 – 0.075 | 0.022 – 0.026 |
| Sub-headline / sub-rating | 0.030 – 0.045 | — |
| Footer trust line | — | 0.020 – 0.024 |

When in doubt, copy the scales from the closest existing template (`heroSpotlight` for centered devices, `boldGradient` for headline-only, `editorialLeft` for left-aligned editorial).

## Font weight

Pass via `weight:` on `textLayer(...)`. The renderer maps the string into a weight on the system stack:

```
"regular" | "medium" | "semibold" | "bold" | "heavy"
```

Heuristics:

- Hero headlines without competing chrome: `"heavy"` (`boldGradient`).
- Standard hero headlines: `"bold"`.
- Editorial / quiet templates: `"semibold"`.
- Body / caption: `"regular"` or `"medium"`.

For brand fonts, set `fontPostScriptName` instead of `weight`. The picker exposes installed fonts; bundle assumptions live in `MacFontPanelController` / `PlatformFontPicker`.

## Alignment

Default both `textHorizontalAlignment` and `textVerticalAlignment` to `.center` for hero scenes; switch to `.leading` + `.top` for any editorial column. The chooser preview thumbnails make subtle differences readable.

## Social-proof palette derivation

`socialProofScene(_:palette:)` takes a `SocialProofPalette`. Derive it from the home/feature scene:

| Home/feature plate | Suggested palette |
|---|---|
| Dark plate (e.g. `0.06, 0.07, 0.10`) with gradient | `headlineColor: lightText`, `ratingColor: goldStar`, `quoteColor: mutedLightText`, `captionColor: mutedLightText` |
| Light plate | `headlineColor: inkText`, `ratingColor: goldStar`, `quoteColor: mutedDarkText`, `captionColor: mutedDarkText` |
| Saturated brand plate (gradient) | `headlineColor: lightText`, `ratingColor: goldStar`, `quoteColor: TemplatePlaceholderColor(0.97, 0.94, 1.00)`, `captionColor: TemplatePlaceholderColor(0.92, 0.88, 1.00)` |

Reuse the same `startR/G/B` and `gradient` you used for the home/feature scenes so the listing reads as one brand from page 1 to page 3.

## Copy guidance

`Builders.copy(for:scene:)` is the canonical home for headline + caption strings. Keep them:

- Short. Headlines fit on one line at the smallest plate (iPhone portrait); 32 chars is a soft cap.
- Sentence case with a terminal period (matches existing entries).
- Generic enough that the user can ship without editing, but specific enough that it isn't placeholder-feeling. ("Built for the way you work." good. "Lorem ipsum." bad. "Your app's main value proposition here" bad.)

Wireframe content (what shows inside the bezel) lives in `homeWireframe(_:)` / `featureWireframe(_:)`. Pick three short body lines that fit the template's narrative — they're rendered into the placeholder PNG by `TemplatePlaceholderProvider.WireframePlaceholder`.
