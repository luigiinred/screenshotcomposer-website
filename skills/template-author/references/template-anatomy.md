# Template anatomy

Concrete map of the types and helpers in `ScreenShotComposer/ComposerTemplateLibrary.swift` (`CW-71`, `CW-77`).

## `ComposerTemplate` metadata

```swift
struct ComposerTemplate {
    var id: String                               // stable, lowercase-hyphenated; used in chooser, Recents, preview filenames
    var label: String                            // chooser row title
    var summary: String                          // short caption under the label
    var category: ComposerTemplateCategory       // .devices | .hero | .minimal | .multiDevice | .editorial
    var supportedPlatforms: Set<ScreenshotPlatform>   // default: all three
    var scenes: [ComposerTemplateScene]          // default: [.home, .feature, .socialProof]
}
```

The chooser groups templates by `category.sectionTitle` (Devices / Hero / Minimal / Multi-device / Editorial) and renders one preview card per scene per platform.

## Scenes

```swift
enum ComposerTemplateScene { case home, feature, socialProof }
```

- `.home` — value-prop hero. Big headline, primary device showing the app's home screen.
- `.feature` — one feature deep-dive. Same layout shape as home but different on-device wireframe + copy.
- `.socialProof` — star rating, two short testimonial blocks, "trusted by ... · Featured by Apple" footer. Built by `Builders.socialProofScene(_:palette:)`; only the palette should differ across templates.

You can extend the array with future scenes (`.callToAction`, `.deepLink`, ...) without changing the chooser; just add the case to `ComposerTemplateScene`, give it `displayLabel`/`systemImage`/`sortIndex`, and handle it in every builder's `switch ctx.scene`.

## Builder dispatch

```swift
ComposerTemplateLibrary.builderFor(templateID:) -> (TemplateBuildContext) -> CompositionRecord
```

Every template id has one entry in this `switch`. Add yours alongside the others, e.g.:

```swift
case "your-new-template": return Builders.yourNewTemplate
```

Builders are `@MainActor` (they touch SwiftUI image rendering for placeholder bytes).

## `TemplateBuildContext`

Threaded into every builder. Read what you need; ignore the rest.

```swift
struct TemplateBuildContext {
    let platform: ScreenshotPlatform     // .mac | .iphone | .ipad
    let scene: ComposerTemplateScene
    let plate: CGSize                    // pixel size of the export plate
    let exportPresetRaw: String          // matches the bucket's exportGroupPreset*
    let label: String                    // = template.label, used as record.title fallback

    var plateAspectIsLandscape: Bool

    func frame(xFrac: Double, yFrac: Double, wFrac: Double, hFrac: Double) -> PlateAxisAlignedFrame
    func centeredFrame(aspect: Double, maxWFrac: Double, maxHFrac: Double,
                       centerXFrac: Double, centerYFrac: Double) -> PlateAxisAlignedFrame
}
```

- `frame(...)` — top-left fractional positioning. Pass values in 0...1 of the plate.
- `centeredFrame(...)` — fits a rect of `aspect = w/h` inside `(maxWFrac × maxHFrac)` of the plate, centered on `(centerXFrac, centerYFrac)`. Use this for any device bezel layer so the bezel's intrinsic aspect ratio is preserved across plate sizes.

**Always work in fractions, never raw pixels.** Templates are rendered at multiple plate sizes (Mac 2560×1600, iPhone 1290×2796, iPad 2064×2752) and any hard-coded `minX = 154` will look fine on one plate and broken on the others.

## Layer helpers (under `enum Builders`)

```swift
static func base(_ ctx, startR/G/B, gradient: ExportPlateLinearGradientSettings? = nil) -> CompositionRecord

static func textLayer(sortOrder, style, text, fontPt, weight: String?,
                      color, horizontal, vertical, frame) -> CompositionLayerRecord

static func bezelImageLayer(sortOrder, bezelId, placeholder: TemplatePlaceholderStyle,
                            frame, rotationDegrees: Double? = nil) -> CompositionLayerRecord

static func headlineFontPt(_ ctx, scale: Double = 0.10) -> Double
static func captionFontPt(_ ctx, scale: Double = 0.034) -> Double

static func primaryBezelID(_ ctx) -> String
static func primaryAspect(_ ctx) -> Double
static let accentPhoneBezel: String              // small companion phone for multi-device templates
static let accentPhoneAspect: Double
```

- `base` returns a `CompositionRecord` already wired with the export preset and a pinned background layer; append your content layers to `rec.layers!`.
- `textLayer` always sets `fontSizePoints` (so the font size is plate-relative via `headlineFontPt` / `captionFontPt`), color, alignment, and `plateFrame`. Don't set `fontScale` from a template — that field is reserved for legacy migration.
- `bezelImageLayer` populates the layer's `image` with a generated placeholder PNG (via `TemplatePlaceholderProvider`), so the user opens to a real-looking device, not an empty rectangle. Pick the placeholder style intentionally — see `Builders.homeWireframe(_:)`, `featureWireframe(_:)`, `socialProofGradient()`.
- `primaryBezelID(_:)` chooses the right device bezel for the platform + plate orientation (Mac → MacBook Neo, iPhone landscape → iPhone 17 Pro landscape, etc.). Override only if the template explicitly wants a non-default device.

## Builder shape (recommended template)

```swift
static func yourNewTemplate(_ ctx: TemplateBuildContext) -> CompositionRecord {
    switch ctx.scene {
    case .home, .feature:
        var rec = base(
            ctx,
            startR: 0.06, startG: 0.07, startB: 0.10,
            gradient: ExportPlateLinearGradientSettings(
                endRed: 0.10, endGreen: 0.13, endBlue: 0.22, angleDegrees: 90
            )
        )
        let copyV = copy(for: "your-new-template", scene: ctx.scene)
        let placeholder = (ctx.scene == .home)
            ? homeWireframe("your-new-template")
            : featureWireframe("your-new-template")

        rec.layers!.append(bezelImageLayer(
            sortOrder: 1,
            bezelId: primaryBezelID(ctx),
            placeholder: placeholder,
            frame: ctx.centeredFrame(
                aspect: primaryAspect(ctx),
                maxWFrac: ctx.platform == .mac ? 0.74 : 0.62,
                maxHFrac: ctx.plateAspectIsLandscape ? 0.62 : 0.66,
                centerXFrac: 0.5, centerYFrac: 0.55
            )
        ))
        rec.layers!.append(textLayer(
            sortOrder: 2, style: .headline, text: copyV.headline,
            fontPt: headlineFontPt(ctx, scale: 0.07),
            weight: "bold", color: lightText,
            frame: ctx.frame(xFrac: 0.06, yFrac: 0.05, wFrac: 0.88, hFrac: 0.13)
        ))
        rec.layers!.append(textLayer(
            sortOrder: 3, style: .caption, text: copyV.caption,
            fontPt: captionFontPt(ctx, scale: 0.028),
            weight: "regular", color: mutedLightText,
            frame: ctx.frame(xFrac: 0.10, yFrac: 0.88, wFrac: 0.80, hFrac: 0.07)
        ))
        return rec

    case .socialProof:
        return socialProofScene(ctx, palette: .init(
            startR: 0.06, startG: 0.07, startB: 0.10,
            gradient: ExportPlateLinearGradientSettings(
                endRed: 0.10, endGreen: 0.13, endBlue: 0.22, angleDegrees: 90
            ),
            headlineColor: lightText,
            ratingColor: goldStar,
            quoteColor: mutedLightText,
            captionColor: mutedLightText
        ))
    }
}
```

Then register the copy:

```swift
static func copy(for templateID: String, scene: ComposerTemplateScene) -> SceneCopy {
    switch (templateID, scene) {
    // existing entries...
    case ("your-new-template", .home):
        return .init(headline: "Your headline.", caption: "Your supporting caption.")
    case ("your-new-template", .feature):
        return .init(headline: "Feature headline.", caption: "Feature supporting caption.")
    // .socialProof falls through to the shared default
    }
}
```

And the wireframe content shown inside the bezel:

```swift
static func homeWireframe(_ templateID: String) -> TemplatePlaceholderStyle {
    switch templateID {
    case "your-new-template":
        return .wireframe(headline: "Today", body: ["First row", "Second row", "Third row"])
    // existing entries...
    }
}

static func featureWireframe(_ templateID: String) -> TemplatePlaceholderStyle {
    switch templateID {
    case "your-new-template":
        return .wireframe(headline: "Capture", body: ["Quick note", "Snippet", "Highlight"])
    }
}
```

## What good looks like (existing templates to copy from)

| Style | Look at | Notes |
|-------|---------|-------|
| Centered hero with caption | `Builders.heroSpotlight` | Single device, top headline, bottom caption. Dark plate + subtle gradient. |
| Inverted (device top, copy bottom) | `Builders.headlineBelow` | Light plate, ink text. |
| Editorial paragraph next to device | `Builders.editorialLeft`, `Builders.sideCaption` | Left-aligned long-form copy column + device on the opposite side. |
| Headline-only, no device | `Builders.boldGradient` | Saturated diagonal gradient, oversized heavy headline. |
| Multi-device | `Builders.multiDevice`, `Builders.tiltedPair`, `Builders.featureTour` | Use `accentPhoneBezel` for the small companion; rotate via `plateRotationDegrees`. |
| Dark single device | `Builders.darkSpotlight` | Near-black plate, social-proof-style placeholder for the home screen. |
| Quiet / minimal | `Builders.quietMinimal` | Pale blue gradient, semibold (not bold) headline. |
