# `CompositionRecord` and `CompositionLayerRecord` schema

Field-by-field reference for the JSON inside `<platform>.json -> compositions[]`. Defaults match `CompositionRecord.init` / `CompositionLayerRecord.init` in `ScreenShotComposer/ScreenshotDocumentFormat.swift`. Anywhere a field is "optional, default X", you may omit it; the encoder still emits it on save (`.sortedKeys` is on), but decoders accept either form.

## `CompositionRecord`

```json
{
  "id": "UUID-string",
  "title": "Hero Spotlight – Home",
  "createdAt": "2026-04-19T12:34:56Z",
  "headline": "",
  "caption": "",
  "exportPresetRaw": "2560x1600",
  "exportPlateRed":   0.18,
  "exportPlateGreen": 0.18,
  "exportPlateBlue":  0.19,
  "exportPlateLinearGradient": null,
  "exportPlateAdvancedGradient": null,
  "plateBackgroundKindRaw": null,
  "image": null,
  "layers": [ /* CompositionLayerRecord[] */ ]
}
```

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID string | Stable per composition; preserved across copy/duplicate within the bundle. |
| `title` | string | User-visible label; also feeds `assets/` filename slugs. |
| `createdAt` | ISO-8601 date | Display only. |
| `headline`, `caption` | string | **Legacy** fields. New files should leave them empty and use `kind: "text"` layers instead. They are migrated into layers on load when `layers` is empty. |
| `exportPresetRaw` | string | Pixel token for this composition (`"2560x1600"`, `"1290x2796"`, ...). On save, mirrored from the bucket's `exportGroupPreset*`. |
| `exportPlateRed/Green/Blue` | double 0...1 | sRGB color of the plate fill (used when no gradient is active). |
| `exportPlateLinearGradient` | object \| null | 2-stop gradient. Start color is the flat `exportPlate*`; end color + angle are stored here. See "Gradients" below. |
| `exportPlateAdvancedGradient` | object \| null | Multi-stop gradient. Replaces the 2-stop gradient when `plateBackgroundKindRaw == "advanced_gradient_fill"`. |
| `plateBackgroundKindRaw` | string \| null | Pages-style fill discriminator (`PlateBackgroundFillKind` raw value). Null = infer from the other fields (advanced gradient -> 2-stop gradient -> flat). |
| `image` | `EmbeddedImageAsset` \| null | **Legacy** composition-level image. Modern files use a `kind: "image"` layer. |
| `layers` | array \| null | Layer stack. Required for any new file. Order in array doesn't matter — `sortOrder` decides paint order (lower paints first). |

### `PlateBackgroundFillKind` raw values

```
"no_fill" | "color_fill" | "gradient_fill" | "advanced_gradient_fill" | "image_fill" | "advanced_image_fill"
```

`image_fill` / `advanced_image_fill` use a `kind: "background"` layer with bytes; the renderer paints that layer behind everything. Set the raw kind explicitly when you want predictable behavior across loaders.

### Gradients

`ExportPlateLinearGradientSettings` (2-stop):

```json
{
  "endRed": 0.10,
  "endGreen": 0.13,
  "endBlue": 0.22,
  "angleDegrees": 90
}
```

- Start color = the flat `exportPlateRed/Green/Blue`.
- `angleDegrees`: 0 = left-to-right, 90 = top-to-bottom (+y down). See `CompositionRecord.linearGradientUnitPoints(angleDegrees:)`.

`ExportPlateAdvancedGradientSettings` (multi-stop, Pages-style):

```json
{
  "stops": [
    { "id": "UUID", "red": 0.90, "green": 0.18, "blue": 0.32, "location": 0.0 },
    { "id": "UUID", "red": 0.55, "green": 0.10, "blue": 0.40, "location": 0.5 },
    { "id": "UUID", "red": 0.32, "green": 0.06, "blue": 0.42, "location": 1.0 }
  ],
  "angleDegrees": 135
}
```

- `stops`: at least 2; renderer sorts by `location` (clamped to 0...1) before drawing.
- `angleDegrees`: same convention as the 2-stop case.

## `CompositionLayerRecord`

Common fields (all kinds):

```json
{
  "id": "UUID-string",
  "sortOrder": 0,
  "kind": "background" | "text" | "image" | "group",
  "isHidden": null,
  "parentGroupId": null,
  "plateFrame": { "minX": 0, "minY": 0, "maxX": 100, "maxY": 100 },
  "plateRotationDegrees": null
}
```

- `sortOrder`: lower paints first. The single `background` layer must hold the **smallest** `sortOrder` in the composition (`ensureBackgroundLayerIfNeeded()` enforces this; new files should write it that way directly).
- `plateFrame`: pixel-space rectangle in the plate's coordinate system (top-left origin; may extend off-plate for partial off-canvas placement). Replaces every `*OffsetNormalized` / `*WidthFraction` legacy field.
- `plateRotationDegrees`: rotation around the frame center, degrees clockwise. `null` / omitted = 0.
- `isHidden`: `true` removes the layer from canvas + thumbnail + PNG export but keeps it selectable in the Object List. `null` / `false` = visible.
- `parentGroupId`: `UUID` of a `kind: "group"` layer that owns this row. `null` = root level. v1 supports one level of grouping.

### `kind: "background"`

Exactly one per composition. Paints the plate fill (via `exportPlate*` + gradients above) and, optionally, a tiled or fitted image:

```json
{
  "id": "UUID",
  "sortOrder": -1,
  "kind": "background",
  "image": { "mimeType": "image/png", "assetPath": "assets/mac-01-hero-background-01.png" }
}
```

Background layers ignore `plateFrame` / rotation; the renderer fills the whole plate.

### `kind: "text"`

```json
{
  "id": "UUID",
  "sortOrder": 2,
  "kind": "text",
  "textContent": "Built for the way you work.",
  "textStyle": "headline",
  "fontSizePoints": 192,
  "fontWeightRaw": "bold",
  "fontDesignRaw": null,
  "fontPostScriptName": null,
  "textBold": null,
  "textItalic": null,
  "textUnderline": null,
  "textStrikethrough": null,
  "textHorizontalAlignment": "center",
  "textVerticalAlignment": "center",
  "textLineHeightMultiple": null,
  "textListStyleRaw": null,
  "textIndentStep": null,
  "fontScale": null,
  "textColorRed": 0.97, "textColorGreen": 0.98, "textColorBlue": 1.00,
  "textShadowEnabled": null,
  "textShadowOpacity": null, "textShadowRadius": null,
  "textShadowOffset": null, "textShadowAngle": null,
  "textShadowRed": null, "textShadowGreen": null, "textShadowBlue": null,
  "plateFrame": { "minX": 154, "minY": 80, "maxX": 2406, "maxY": 288 }
}
```

Enums:

| Field | Allowed raw values |
|-------|---------------------|
| `textStyle` | `"headline"` \| `"caption"` \| `"body"` |
| `textHorizontalAlignment` | `"leading"` \| `"center"` \| `"trailing"` \| `"justified"` (null = center) |
| `textVerticalAlignment` | `"top"` \| `"center"` \| `"bottom"` (null = center) |
| `textListStyleRaw` | `"none"` \| `"bullet"` \| `"numbered"` (null = none) |
| `fontWeightRaw` | `"regular"`, `"medium"`, `"semibold"`, `"bold"`, `"heavy"`, etc. |
| `fontDesignRaw` | `"default"` \| `"serif"` \| `"rounded"` \| `"monospaced"` (ignored when `fontPostScriptName` is set) |

Sizing:

- `fontSizePoints` (export points) **takes precedence**; use this in templates for predictable output across plate sizes.
- `fontScale` is a legacy multiplier vs the role default; only use when matching pre-pixel-layout files.

Color: when all three of `textColorRed/Green/Blue` are present, they win. Otherwise the renderer falls back to semantic `.primary` (headline) / `.secondary` (body, caption).

### `kind: "image"`

```json
{
  "id": "UUID",
  "sortOrder": 1,
  "kind": "image",
  "image": { "mimeType": "image/png", "assetPath": "assets/mac-01-hero-image-02.png" },
  "productBezelId": "macbook-neo-silver-w2560h1600",
  "imageScale": null,
  "imageContentInsetPoints": null,
  "imageCornerRadiusPoints": null,
  "imageBorderWidthPoints": null,
  "imageBorderRed": null, "imageBorderGreen": null, "imageBorderBlue": null,
  "plateFrame": { "minX": 320, "minY": 200, "maxX": 2240, "maxY": 1400 }
}
```

- `image` is required for image layers (no bytes -> the layer is dropped on import).
- `productBezelId` (optional) draws an Apple-Design-Resources device frame around the raster. See `references/bezels.md` for valid IDs.
- `imageScale` multiplies the aspect-fit size after fitting to `plateFrame`. Default 1.0.
- `imageContentInsetPoints` pads the raster inside the image cell (default **0** pt).
- `imageCornerRadiusPoints` rounds the raster corners (capped to fit the bezel inner rect).
- Border: when `imageBorderWidthPoints > 0`, the renderer strokes the raster; provide all three RGB components for a custom color, otherwise the stroke is semantic `.primary`.

### `kind: "group"`

```json
{
  "id": "UUID",
  "sortOrder": 5,
  "kind": "group",
  "groupName": "Hero stack",
  "groupCollapsed": false,
  "parentGroupId": null
}
```

Groups have no raster and no text. Children point at the group's `id` via `parentGroupId`. The renderer recurses into visible descendants; hiding a group hides everything inside it.

## `EmbeddedImageAsset`

```json
{
  "mimeType": "image/png",
  "assetPath": "assets/mac-01-hero-image-02.png"
}
```

- `mimeType`: drives the asset file extension and the runtime decoder. Common values: `image/png`, `image/jpeg`, `image/gif`, `image/webp`, `image/heic`, `image/tiff`.
- `assetPath`: relative to the package root, always under `assets/`.
- `dataBase64` is **never** written to JSON; it is a runtime-only field populated from `assets/<filename>` on load.

## `PlateAxisAlignedFrame`

```json
{ "minX": 154.0, "minY": 80.0, "maxX": 2406.0, "maxY": 288.0 }
```

Pixel space, top-left origin. May be partially off-plate (negative or beyond the plate width/height); the renderer clips. Helpers in `ComposerTemplateLibrary.TemplateBuildContext` build these from fractional plate coordinates — when authoring templates, prefer those helpers over hand-computing `minX`/`maxX` so a template stays plate-size-agnostic.

## Minimal valid composition

```json
{
  "id": "11111111-1111-1111-1111-111111111111",
  "title": "Untitled",
  "createdAt": "2026-04-19T00:00:00Z",
  "headline": "",
  "caption": "",
  "exportPresetRaw": "2560x1600",
  "exportPlateRed": 0.10, "exportPlateGreen": 0.10, "exportPlateBlue": 0.12,
  "exportPlateLinearGradient": null,
  "exportPlateAdvancedGradient": null,
  "plateBackgroundKindRaw": "color_fill",
  "image": null,
  "layers": [
    {
      "id": "00000000-0000-0000-0000-000000000001",
      "sortOrder": -1,
      "kind": "background"
    }
  ]
}
```

This file round-trips through `ScreenshotPackageSerialization.decode` and re-encodes to the same shape (modulo sorted keys + `id` field ordering).
