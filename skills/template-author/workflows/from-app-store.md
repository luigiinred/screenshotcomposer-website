# Workflow — recreate an App Store listing as a template

Use when the user shares an `apps.apple.com` URL, an iTunes track id (`id1234567890`), or a bundle id (`com.example.app`) and wants the resulting template to mimic that listing.

## 1. Parse the input

Accept any of:

- Full URL: `https://apps.apple.com/us/app/<slug>/id1234567890`
- Localized URL: `https://apps.apple.com/jp/app/<slug>/id1234567890`
- ID-only: `1234567890` or `id1234567890`
- Bundle id: `com.example.app`

The two helper scripts below normalize all of these. You usually don't need to parse by hand.

## 2. Inspect every Apple platform

```bash
.cursor/skills/template-author/scripts/fetch-app-store-listing.sh <url-or-id>
```

The script hits `https://itunes.apple.com/lookup` three times (`entity=software`, `entity=iPadSoftware`, `entity=macSoftware`) and merges the results. Output shape:

```json
{
  "input": "<original arg>",
  "trackId": 1234567890,
  "bundleId": "com.example.app",
  "platforms": {
    "iphone": {
      "found": true,
      "trackName": "...",
      "sellerName": "...",
      "primaryGenreName": "...",
      "screenshotUrls": ["https://is1-ssl.mzstatic.com/..."],
      "minimumOsVersion": "...",
      "languageCodesISO2A": ["EN", ...]
    },
    "ipad":   { "found": true,  "ipadScreenshotUrls": [ ... ], ... },
    "mac":    { "found": false, "reason": "no result for entity=macSoftware" }
  }
}
```

`found: false` is normal — many apps don't ship on every Apple platform. Note which platforms are present; the template's `supportedPlatforms` set should usually match (use the catalog default — all three platforms — even if the source app is iPhone-only, since the template will still be useful to other apps; just call out the asymmetry to the user).

## 3. Download the screenshots at full resolution

```bash
.cursor/skills/template-author/scripts/download-app-store-screenshots.sh \
  <url-or-id> tmp/<template-id>-refs
```

Files land at `tmp/<template-id>-refs/<platform>/<NN>-<basename>.png`. The script rewrites the iTunes URL's trailing `/643x0w.png` segment to `/0x0w.png` to grab the full-resolution capture instead of the thumbnail.

`tmp/` is the agreed scratch directory; it's already covered by `.gitignore` (or add it if not). Don't commit reference screenshots into the repo.

## 4. Read the screenshots, not just the metadata

Open the downloaded PNGs and answer these questions explicitly before writing any Swift:

- **Layout family** — centered hero (`heroSpotlight`-like), inverted (`headlineBelow`), editorial column (`editorialLeft`/`sideCaption`), headline-only (`boldGradient`), multi-device (`multiDevice`/`featureTour`/`tiltedPair`), or quiet/minimal?
- **Plate background** — flat color, 2-stop gradient (note approximate angle), multi-stop, or **image** (landscape, minimalist arches, mesh gradient, geometric grid, grain, paper-cut, photographic)? Pick the cheapest representation that captures the feel. If the source is anything other than flat / gradient, plan to generate a matching background — see step 5b below.
- **Headline weight + scale** — extra-heavy oversized? bold standard? semibold quiet?
- **Headline alignment** — center, leading, or trailing?
- **Device pose** — single centered, two side-by-side, three staggered, primary + accent phone? Note rotation in degrees.
- **Bezel color/finish** — pick the closest existing entry from `ScreenShotComposer/ProductBezels/catalog.json` (see `screenshot-format` skill `references/bezels.md`). Don't author a new bezel just for the template.

> **For one-off `.screenshot` files** (not reusable templates), the per-panel ingredient checklist in [`create-screenshot-file/references/design-plan.md`](../../create-screenshot-file/references/design-plan.md) is the more thorough deconstruction tool. It additionally captures off-frame bleed direction per device, decorative assets (arrows, badges, callouts), per-platform asymmetry, and an asset manifest that drives a single batched image-generation pass. Use it when you're building a `.screenshot` file rather than a `ComposerTemplate` builder.

## 5. Pick palette colors

Sample 2–4 colors from the screenshots — typically the dominant background and one or two text colors. Prefer reusing the existing tokens (`Builders.lightText`, `Builders.inkText`, `Builders.mutedDarkText`, `Builders.mutedLightText`, `Builders.goldStar`) over inventing new ones. Inline custom `TemplatePlaceholderColor(...)` only when the template's brand demands it.

If the source has a strong gradient, capture both stops and the angle. `0°` = left-to-right; `90°` = top-to-bottom; `135°` = diagonal top-left to bottom-right.

## 5b. Generate a matching background image (when needed)

If you flagged the listing's background as image-shaped in step 4, head to [`../references/background-image-generation.md`](../references/background-image-generation.md) and:

1. Match the listing to a visual language in the catalog (landscape, arches, mesh, geometric, grain, paper-cut, photography).
2. Draft a prompt that pins the colors you sampled in step 5 (use hexes, not adjectives), the composition (where the device will sit — usually centered or lower third), and the finish ("flat 2D, no shading", "soft focus", "matte"). Always forbid people, text, devices, brand marks.
3. Generate, optimize (`pngquant --quality 70-90`), save to `ScreenShotComposer/TemplateBackgrounds/<template-id>-<platform-or-shared>-<scene>.png`.
4. The builder you write next will load it via the `imageFillBase(...)` helper in the reference doc.

Skip this step if the source design is just a flat color or a clean 2-stop gradient — `base(..., gradient: ...)` is dramatically lighter than an image fill.

## 6. Map to template metadata

```swift
ComposerTemplate(
    id: "<short-hyphenated-id>",
    label: "<Display Label>",
    summary: "<one-sentence summary of what this layout is good for>",
    category: <best matching ComposerTemplateCategory>
)
```

The `summary` should describe the **layout pattern**, not the source app. Templates are reusable across apps; future users won't know (or care) that the design originated from a specific App Store listing.

## 7. Continue with the main `template-author` workflow

Jump back to **Common steps** in `SKILL.md` (step 3 onward): pick id → background decision → spec → builder → test → preview → launch.

## Edge cases

- **Universal app, different IDs per platform** — Some apps publish a Mac-only build under a separate track id. If the user gave you the iOS id and the Mac variant has a different one, run the script again with the Mac id; mention both in your summary.
- **Mac Catalyst app on the iPhone API** — `entity=software` may return `kind: "software"` with Mac-shaped screenshots. Trust the platform that returned non-empty `screenshotUrls`/`ipadScreenshotUrls`.
- **No `screenshotUrls` returned** — Some listings provide only a marketing video. In that case, ask the user for direct image references; don't fabricate.
- **Geo-restricted listings** — The iTunes lookup API uses the `country=` parameter (default `us`). If the app isn't on the US store, retry with `country=<cc>` (the script accepts `--country=<cc>`).
- **Localized text** — The headlines in the source screenshots may be in a non-English locale. Translate to a generic English headline for `Builders.copy(for:scene:)`; mention it to the user.

## Don't do this

- Don't copy headlines verbatim from the source app's screenshots into `Builders.copy(for:scene:)`. The template ships in everyone's chooser; pick a generic placeholder that captures the layout's tone.
- Don't pixel-trace fonts. Stick with the system stack (`fontPostScriptName == nil`); users can swap fonts via the inspector.
- Don't ship a template that only supports one platform unless there's a strong reason. The catalog standard is "all three platforms".
