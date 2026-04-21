# Workflow — edit an existing template

Use when the user wants to change a template that's already in `ComposerTemplateLibrary`. Goal: make the smallest change that hits the user's intent without disrupting the rest of the catalog.

## 1. Find the template

```bash
rg -n '"<template-id>"' ScreenShotComposer/ComposerTemplateLibrary.swift
```

Each template has up to four entry points in that file:

- The `ComposerTemplate(...)` row in `ComposerTemplateLibrary.templates`.
- The `case "<id>": return Builders.<name>` line in `builderFor(templateID:)`.
- The builder function `Builders.<name>(_:)`.
- Per-scene copy in `Builders.copy(for:scene:)`.
- Wireframe content in `homeWireframe(_:)` / `featureWireframe(_:)`.

Identify which subset is in scope before editing.

## 2. Decide the change axis

| User asks for ... | Edit |
|---|---|
| "Different headline copy" | `Builders.copy(for:scene:)` only. |
| "Different on-screen wireframe rows" | `homeWireframe(_:)` / `featureWireframe(_:)` only. |
| "Move/resize the device" | The `bezelImageLayer(... frame: ctx.centeredFrame(...))` call in the builder. |
| "Different device finish (e.g. orange instead of blue)" | Override `primaryBezelID(_:)` for that builder, or pass an explicit `bezelId:` to `bezelImageLayer`. Keep using a bundled bezel id (no new artwork). |
| "Different palette" | `base(... startR/G/B, gradient: ...)` and the matching `socialProofScene(... palette: ...)`. |
| "Different category in the chooser" | Update `category:` on the `ComposerTemplate(...)` row. May orphan Recents entries (id stays stable). |
| "Different label / summary" | The `ComposerTemplate(...)` row. Don't change `id`. |
| "Add a 4th scene" | Add a case to `ComposerTemplateScene` (with `displayLabel`, `systemImage`, `sortIndex`); handle it in **every** builder; re-render previews. This is a catalog-wide change — use the **product-docs-specs** skill and surface the scope to the user first. |
| "Replace the social-proof page on every template" | `Builders.socialProofScene(_:palette:)` — that single function is shared. |
| "Retire the template" | Remove its `ComposerTemplate(...)` row, the `case "<id>"` line, the builder function, and the per-id `copy/homeWireframe/featureWireframe` cases. Run `bin/refresh-template-previews --clean` so the now-orphan `<id>-*-*.png` files don't ship. |

## 3. Avoid these mistakes

- **Don't rename a template id.** It's the key for Recents (`UserDefaults`), preview filenames, and any Notion/Jira references. If the new design is meaningfully different, prefer a new template + retiring the old one.
- **Don't hard-code pixel coordinates** in a "tiny" patch — keep using `ctx.frame(...)` / `ctx.centeredFrame(...)` so the change holds across all three plate sizes.
- **Don't bypass `base(...)`** to skip `ensureBackgroundLayerIfNeeded()`. The pinned background is required.
- **Don't ship a builder change without re-rendering previews.** The chooser will still show the old PNGs from `ScreenShotComposer/TemplatePreviews/` until you re-run `bin/refresh-template-previews`.

## 4. Verify

```bash
# Targeted tests for the edited template (if a test class exists)
xcodebuild ... test -only-testing:ScreenShotComposerTests/<TemplateTests>

# Re-render the 9 previews for this template (refresh writes all templates;
# scan the diff for just the changed ones)
bin/refresh-template-previews

# Smoke check the chooser
bin/launch-mac
```

## 5. Update specs

If user-visible behavior changed (label, summary, category, scene set, copy tone), update the relevant row in `docs/product-specs/screens/composer-workspace.md` per the **screen-specs** skill. Pure visual tweaks (palette, layout) don't require a spec edit.
