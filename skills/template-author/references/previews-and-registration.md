# Previews and registration

How a new template flows from "added in code" to "visible in the chooser".

## Where the chooser pulls from

- `ComposerTemplateLibrary.templates` — flat catalog. Order in this array drives the order inside each category section.
- `ComposerStartScreenCatalog.groupedSections(templates:isRecentsSection:)` — groups the flat catalog into the sections the chooser renders top-to-bottom. The chooser no longer ships a sidebar UI, but this helper is still how templates are bucketed by `ComposerTemplateCategory.sectionTitle`. `ComposerStartScreenCatalog.templates(for:recents:)` and `ComposerStartScreenSidebarItem` are still defined for tests and for any future filtered surface, but the live chooser ignores them and always renders every category.
- `ComposerStartScreenRecentsStore` — UserDefaults-backed Recents persistence (key `ComposerStartScreenRecentTemplateIDs`). Currently unused by the live chooser (no Recents bucket in the full-screen layout) but kept around for tests / future surfaces.
- `ComposerTemplateCategory` — section buckets (`.devices`, `.hero`, `.minimal`, `.multiDevice`, `.editorial`). Add a case here only if a new bucket is genuinely needed; otherwise reuse an existing category.

If you need a new section bucket, update **both**: `ComposerTemplateCategory` (case + `sectionTitle`) and the screen spec for `composer-workspace.md`. The chooser will pick the new bucket up automatically through `ComposerStartScreenCatalog.groupedSections(...)`.

## Pre-rendered preview PNGs

The chooser does **not** render templates live. It reads pre-baked PNGs out of `ScreenShotComposer/TemplatePreviews/` (auto-bundled by Xcode's synchronized root group). Filenames are `<template-id>-<platform>-<scene>.png`, governed by `TemplatePreviewBundle.filename(...)`.

To regenerate after any builder, palette, copy, or wireframe change:

```bash
bin/refresh-template-previews
```

What it does:

1. Sets `EXPORT_TEMPLATE_PREVIEWS=1` and `TEMPLATE_PREVIEW_OUTPUT_DIR=ScreenShotComposer/TemplatePreviews` in the test environment.
2. Runs `xcodebuild test -only-testing:ScreenShotComposerTests/TemplatePreviewExporter/test_exportTemplatePreviewPNGs`.
3. The test loops every `(template, platform, scene)`, calls `ComposerTemplateLibrary.instantiate(...)`, renders via `CompositionExporter.renderPNGData(for:pixelSize:)` at the **canonical plate size** (Mac `2560×1600`, iPhone `1290×2796`, iPad `2064×2752`), then downsamples to a `480 px` tall thumbnail via `ImageIO`.

Per template that's **9 PNGs** (3 scenes × 3 platforms), each ~30–80 KB. Always commit these alongside the builder change so the chooser ships a full preview set.

Add `--clean` to wipe the directory first if you renamed or removed a template (otherwise stale previews stay around in the bundle).

## Recents storage

`ComposerStartScreenRecentsStore` persists the last 6 selected template ids in `UserDefaults` under `ComposerStartScreenRecentTemplateIDs`. Renaming a template id orphans the user's Recents entry; prefer adding a new template + retiring the old one over a hard rename.

## Spec + tests checklist

- [ ] `docs/product-specs/screens/composer-workspace.md` — add or update the row tracking the chooser catalog (`CW-71`, `CW-77` block). Status `planned` while implementing, `complete` after.
- [ ] `ScreenShotComposerTests/<YourTemplate>Tests.swift` — at minimum: builder output has a background layer at the smallest `sortOrder`, every text layer's `fontSizePoints > 0`, every `productBezelId` resolves in `ProductBezelCatalog.shared`, every `plateFrame` lies within `[-plate.width, 2 * plate.width] × [-plate.height, 2 * plate.height]` (off-canvas placement is fine; absurd values aren't).
- [ ] `bin/refresh-template-previews` ran and PNGs are committed.
- [ ] `bin/launch-mac` opens the chooser and the new row appears in the right category with three populated cards per platform.

## What `bin/launch-mac` will show you

When the new template's previews are missing, the chooser falls back to a placeholder card. That's the fastest visual signal that you forgot step 7 of the workflow — re-run `bin/refresh-template-previews`.
