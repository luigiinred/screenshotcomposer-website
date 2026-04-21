# Product bezels (`productBezelId`)

Bezels are device frame PNGs from Apple Design Resources. The catalog lives at `ScreenShotComposer/ProductBezels/catalog.json` and the artwork at `ScreenShotComposer/ProductBezels/<id>.png`. Only entries with a matching bundled PNG are surfaced at runtime (`ProductBezelCatalog.definitionsWithBundledPNG`).

To inspect the live catalog from a script:

```bash
jq '.bezels[] | {id, screenshotWidth, screenshotHeight}' \
  ScreenShotComposer/ProductBezels/catalog.json
```

To regenerate after dropping new PNGs into the workspace, run `bin/refresh-product-bezels`.

## `ProductBezelDefinition` shape

```json
{
  "id": "iphone-17-pro-deep-blue-portrait",
  "displayName": "iPhone 17 Pro — Deep Blue (Portrait, 1290×2796)",
  "screenshotWidth": 1290,
  "screenshotHeight": 2796,
  "assetWidth": 1530,
  "assetHeight": 3036,
  "innerX": 0.0784,
  "innerY": 0.0395,
  "innerWidth": 0.8431,
  "innerHeight": 0.9210,
  "bundleImageName": "iphone-17-pro-deep-blue-portrait"
}
```

| Field | Meaning |
|-------|---------|
| `id` | Use this exact string in `CompositionLayerRecord.productBezelId`. |
| `screenshotWidth/Height` | Pixel size the **inner** raster is designed for (the screenshot that fits inside the bezel). |
| `assetWidth/Height` | Pixel size of the bezel PNG itself (slightly larger than the screenshot due to chrome). |
| `innerX/Y/Width/Height` | Inner screen rectangle in normalized coordinates (0...1) of the bezel artwork. The renderer uses these to inset the raster inside the chrome. |
| `bundleImageName` | PNG base name (no extension) inside `ScreenShotComposer/ProductBezels/`. |

## Naming convention

```
<device>-<color or finish>-<orientation>
```

Examples:

- `iphone-17-pro-deep-blue-portrait`
- `iphone-17-pro-cosmic-orange-landscape`
- `ipad-pro-m5-13-space-black-portrait`
- `ipad-a16-blue-landscape`
- `macbook-neo-silver-w2560h1600`
- `studio-display-...` (Mac, when present)

`ProductBezelDefinition.bezelMenuDeviceTitle` parses the `id` prefix to bucket bezels into device groups (iPhone 17, iPhone 17 Pro, iPhone 17 Pro Max, iPhone Air, iPad (A16), iPad Pro 11"/13" (M5), MacBook Neo, Studio Display (Mac), Other).

## Pairing a bezel with a plate size

Choose a bezel whose `screenshotWidth × screenshotHeight` matches (in either orientation) the **plate** for that platform, e.g.:

| Plate (typical) | Recommended bezel id (default catalog) |
|---|---|
| Mac `2560x1600` | `macbook-neo-silver-w2560h1600` |
| iPhone `1290x2796` (portrait) | `iphone-17-pro-deep-blue-portrait` |
| iPhone `2796x1290` (landscape) | `iphone-17-pro-deep-blue-landscape` |
| iPad `2064x2752` (portrait) | `ipad-pro-m5-13-space-black-portrait` |
| iPad `2752x2064` (landscape) | `ipad-pro-m5-13-space-black-landscape` |

Programmatic lookup: `ProductBezelCatalog.shared.definitionsMatchingScreenshotPixels(width:height:)`. If you need an aspect-ratio fallback (the raster isn't an exact App Store size), use `bezelRecommendations(imageWidth:imageHeight:limit:)`.

## What bezels do at render time

The renderer draws the bezel PNG at the layer's `plateFrame`, then aspect-fits the layer's raster into `innerRectNormalized` of the bezel. Cap `imageCornerRadiusPoints` to the inner rect; pad with `imageContentInsetPoints` (default **0** pt). Shadow / border styling on the **layer** still applies after the bezel composites.
