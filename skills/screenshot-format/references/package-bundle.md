# `.screenshot` package bundle

The on-disk format is a **directory `FileWrapper`** (macOS package bundle). `ScreenshotPackageSerialization.encode(payload:)` builds it; `decode(from:)` reads it. Constants live as `static let` on that enum.

## Top-level entries

| Path | Required | Contents |
|------|----------|----------|
| `info.json` | yes | `Manifest` JSON (see below) |
| `mac.json` | yes (may be empty) | `PlatformFile` JSON for the Mac bucket |
| `iphone.json` | yes (may be empty) | `PlatformFile` JSON for the iPhone bucket |
| `ipad.json` | yes (may be empty) | `PlatformFile` JSON for the iPad bucket |
| `assets/` | yes | Directory of raster files referenced by `EmbeddedImageAsset.assetPath` |
| `QuickLook/Preview.png` | optional | First non-empty image in sidebar order; omit the whole `QuickLook/` directory if no composition has any image |

JSON encoder settings (use these when writing by hand or in tests so files diff cleanly):

```
JSONEncoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
JSONEncoder.dateEncodingStrategy = .iso8601
JSONDecoder.dateDecodingStrategy = .iso8601
```

## `info.json` (Manifest)

```json
{
  "schemaVersion": 4,
  "app": "ScreenShotComposer",
  "about": "human-readable description of the format (free-form)",
  "exportGroupPresetMac": "2560x1600",
  "exportGroupPresetIPhone": "1290x2796",
  "exportGroupPresetIPad": "2064x2752",
  "sidebarPlatformOrder": ["mac", "iphone", "ipad"]
}
```

Rules:

- `schemaVersion` is currently **4**. Bump only when making a breaking change.
- `exportGroupPreset*` must be one of the allowed pixel tokens (see `references/export-sizes.md`). Invalid tokens get normalized to the platform default (`MacAppStoreExportPreset.default`, `AppStoreMobileExportDimensions.defaultIPhoneRaw`, `defaultIPadRaw`).
- All compositions in a bucket inherit that bucket's `exportPresetRaw`. Per-composition `exportPresetRaw` is mirrored on save; mismatches are silently overwritten.
- `sidebarPlatformOrder` is the user's reorder of the three platform buckets. Dedupe + append-missing happens on load via `normalizedSidebarPlatformOrder`.

## `<platform>.json` (PlatformFile)

```json
{
  "platform": "mac",
  "compositions": [ /* CompositionRecord[] */ ]
}
```

- `platform` is one of `"mac" | "iphone" | "ipad"` and matches the filename. Redundant on disk, but useful when you copy a file out of context.
- `compositions` may be empty. Maximum length is **10** per `ScreenshotFilePayload.maxCompositionsPerPlatform`.

See `references/composition-record.md` for the full composition + layer schema.

## `assets/` directory

Each `EmbeddedImageAsset` with bytes gets one file. JSON only persists `mimeType` + `assetPath`; the base64 `dataBase64` field is **in-memory only** and never encoded.

### Asset filename convention

`ScreenshotPackageSerialization` builds names as:

```
<platform>-<NN>-<title-slug>-<kind>-<MM>.<ext>
```

Where:

- `<platform>`: `mac` | `iphone` | `ipad` (from the bucket).
- `<NN>`: 2-digit composition index in that bucket, starting at `01`.
- `<title-slug>`: lowercase ASCII slug of `CompositionRecord.title`. Non-letters/digits collapse to `-`; max 40 chars; empty -> `untitled`. See `ScreenshotPackageSerialization.slug(_:)`.
- `<kind>`: `legacy` (composition-level legacy `image`), `image` (image layer), `background` (background layer).
- `<MM>`: 2-digit layer index within that composition (1-based). Legacy composition-level images use `legacy` instead.
- `<ext>`: derived from `mimeType` via `extensionForMime(_:)` (png/jpg/gif/webp/heic/tiff, fallback `bin`).

Collisions get suffixed `-2`, `-3`, ... before the extension via `uniqueName(base:ext:used:)`. When writing files by hand, **any** unique name under `assets/` works as long as `EmbeddedImageAsset.assetPath` matches; the convention only matters for diff stability.

### `assetPath` value

Always written as:

```
"assetPath": "assets/<filename>.<ext>"
```

Forward slashes are kept unescaped in JSON. The decoder strips the `assets/` prefix and looks the file up by name in the `assets/` directory wrapper.

## `QuickLook/Preview.png`

Single PNG written so Finder + Quick Look show a thumbnail without an extension. Source bytes come from `ScreenshotFilePayload.firstImageBytesInSidebarOrder()`:

1. Walk `sidebarPlatformOrder`.
2. For each composition in that bucket, prefer the first **image** layer with bytes; fall back to the first **background** layer with bytes.
3. Fall back to the legacy `CompositionRecord.image` if `layers` is nil.
4. If nothing found, omit the `QuickLook/` directory entirely.

The bytes are written verbatim — no resizing — so PNG content is recommended (the field name reflects the convention; other formats also work but Finder may not render them).

## Round-trip invariants

When you write a file by hand and re-open it, ScreenShotComposer will:

- Run `normalizeExportGroupPresetsAndSyncRecords()` (mirrors group preset onto every composition).
- Run `migrateAllCompositionsPlateLayoutToPixelsIfNeeded()` (legacy normalized offsets become `plateFrame`).
- Run `ensureBackgroundLayerIfNeeded()` per composition (one pinned background at the smallest `sortOrder`).
- Rehydrate `EmbeddedImageAsset.dataBase64` from the bytes in `assets/`.

If your hand-built file already follows the conventions in this skill, those passes are no-ops.
