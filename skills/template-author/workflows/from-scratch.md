# Workflow — design a template from scratch

Use when there's no App Store reference. Goal: get enough design intent from the user that you can pick the right helpers in `Builders` without guessing.

## Clarify before coding

Ask (use `AskQuestion` if available):

1. **Category** — `.devices` (device-forward), `.hero` (no device, oversized headline), `.minimal` (quiet, soft palette), `.multiDevice` (multiple devices), `.editorial` (long-form left-aligned column).
2. **Mood / palette** — light or dark plate? Brand color? Gradient or flat fill?
3. **Background style** — flat color, 2-stop gradient, multi-stop gradient, or **generated image** (landscape, minimalist arches, mesh gradient, geometric grid, grain, paper-cut, photograph)? If image, see [`../references/background-image-generation.md`](../references/background-image-generation.md) for the visual-language catalog and prompt patterns.
4. **Device pose** — single centered, primary + accent, two side-by-side (tilt?), three staggered? Or no device?
5. **Headline weight + alignment** — heavy/bold/semibold; centered/leading?
6. **Per-scene copy** — does the user have specific headlines for `.home` and `.feature`, or should you draft generic placeholders that match the catalog tone?
7. **Bezel preference** — defer to `primaryBezelID(_:)` unless they want a specific finish (e.g. `iphone-17-pro-cosmic-orange-portrait` instead of the deep-blue default).

## Map answers to existing patterns

Each answer narrows you to a small set of existing builders to mirror — see the **What good looks like** table in `references/template-anatomy.md`. Almost every new template can be implemented as "take the structure of `<existing builder>` and change the palette + copy + device pose".

If the user wants something genuinely new (e.g. a 4-device tour, a portrait-oriented Mac shot, a templated CTA chip), surface that explicitly before you start writing — it may need a new helper in `Builders` rather than a one-off inline implementation.

## Default scaffolding

```swift
ComposerTemplate(
    id: "<id>",
    label: "<Label>",
    summary: "<one-sentence layout description>",
    category: .<category>
    // supportedPlatforms defaults to all three
    // scenes defaults to [.home, .feature, .socialProof]
)
```

```swift
static func <id-camelCase>(_ ctx: TemplateBuildContext) -> CompositionRecord {
    switch ctx.scene {
    case .home, .feature:
        var rec = base(ctx, startR: ..., startG: ..., startB: ..., gradient: ...)
        // For an image-fill plate instead, use:
        //   var rec = imageFillBase(ctx, templateID: "<id>",
        //                           fallbackR: ..., fallbackG: ..., fallbackB: ...)
        // (see references/background-image-generation.md for the helper + naming convention)
        // headline + device + caption
        return rec
    case .socialProof:
        return socialProofScene(ctx, palette: .init(...))
    }
}
```

Then loop back to **Common steps** in `SKILL.md`.

## Sanity checks before you call it done

- All three platforms render without overflow when previewed (`bin/refresh-template-previews` writes 9 PNGs; visually scan them).
- Social-proof page palette feels like the same brand as home + feature.
- Headline reads at the smallest plate (iPhone portrait); shrink the `headlineFontPt` scale if it overflows on tall plates.
- The chooser row's `summary` describes the layout, not a specific use case.
- If the template ships a generated background image: the asset is committed under `ScreenShotComposer/TemplateBackgrounds/`, the chooser previews crop cleanly on every platform (no key shape clipped), and the builder's fallback color reads as intentional even when the bundle lookup fails.
