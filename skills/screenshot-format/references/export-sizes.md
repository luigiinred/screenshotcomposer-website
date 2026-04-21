# Export plate pixel sizes

Allowed values for `exportGroupPresetMac/IPhone/IPad` in `info.json` (and the mirrored `exportPresetRaw` on every composition). Source of truth: Apple's App Store Connect screenshot specifications, encoded in:

- `ScreenShotComposer/MacAppStoreExportPreset.swift`
- `ScreenShotComposer/AppStoreMobileExportDimensions.swift`

If you write a token that isn't in the lists below, `normalizeExportGroupPresetsAndSyncRecords()` overwrites it with the platform default on next save.

## Mac (`exportGroupPresetMac`)

16:10 aspect. Default = `2560x1600`.

| Token | Pixels |
|-------|--------|
| `1280x800` | 1280 × 800 |
| `1440x900` | 1440 × 900 |
| `2560x1600` | 2560 × 1600 (default) |
| `2880x1800` | 2880 × 1800 |

## iPhone (`exportGroupPresetIPhone`)

Default = `1290x2796` (6.9" portrait).

Each display class has both portrait and landscape variants. Tokens are `WIDTHxHEIGHT` integers.

```
6.9" : 1260x2736 / 2736x1260, 1290x2796 / 2796x1290, 1320x2868 / 2868x1320
6.5" : 1284x2778 / 2778x1284, 1242x2688 / 2688x1242
6.3" : 1179x2556 / 2556x1179, 1206x2622 / 2622x1206
6.1" : 1170x2532 / 2532x1170, 1125x2436 / 2436x1125, 1080x2340 / 2340x1080
5.5" : 1242x2208 / 2208x1242
4.7" :  750x1334 / 1334x750
4"   :  640x1096,  640x1136, 1136x600, 1136x640
3.5" :  640x920,   640x960,   960x600,  960x640
```

Validate with `AppStoreMobileExportDimensions.isValidIPhoneExportRaw(_:)`.

## iPad (`exportGroupPresetIPad`)

Default = `2064x2752` (13" portrait).

```
13" / 12.9" : 2064x2752 / 2752x2064, 2048x2732 / 2732x2048
11"         : 1488x2266 / 2266x1488, 1668x2420 / 2420x1668,
              1668x2388 / 2388x1668, 1640x2360 / 2360x1640
10.5"       : 1668x2224 / 2224x1668
9.7"        : 1536x2008, 1536x2048, 2048x1496, 2048x1536,
               768x1004,  768x1024, 1024x748,   1024x768
```

Validate with `AppStoreMobileExportDimensions.isValidIPadExportRaw(_:)`.

## Choosing per platform when authoring a template

When generating a composition from scratch (or via a template), pick the **default** for each platform unless a specific Apple display size is required:

```
mac    -> "2560x1600"
iphone -> "1290x2796"
ipad   -> "2064x2752"
```

These match the canonical plate sizes used by `TemplatePreviewExporter.canonicalPlateSize(for:)` so any template thumbnails you re-render line up with the rest of the catalog.
