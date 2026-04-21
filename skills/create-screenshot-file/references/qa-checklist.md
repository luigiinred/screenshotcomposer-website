# QA checklist

Run before hand-off. Any "no" is a blocker.

This checklist is applied at **Step 12** of [`SKILL.md`](../SKILL.md), after the audit loop in Steps 9–10 has converged. The first section runs against the **bundle JSON** (it catches silent populate-step failures that would otherwise look like "intentional flat backgrounds" in the PNG); the rest runs against the **freshly rendered PNGs** in `$WORK/audit/` or `$WORK/ship/`.

## Pre-render verify (Step 8.5)

Before any visual audit, the bundle JSON must pass [`references/verify.sh`](verify.sh). The script consolidates every JSON-derivable invariant — bundle content, headline-fit math, asset embedding — and exits non-zero with a checklist of failures.

```bash
bash .cursor/skills/create-screenshot-file/references/verify.sh DraftTemplates/<slug>
# Add --allow-flat-plates if some panels intentionally use flat or gradient plates
```

- [ ] **`verify.sh` exited 0.** Step 9 (and every PNG audit below) is blocked otherwise. A failed verify means the bundle is wrong, not that the renderer is wrong — fix the populate step (`sscc layer set --source`, `--frame`, `--font-size`, or rewrite copy) and re-run verify until clean.

The script catches all of:

- Composition + layer counts (Quirk 2: duplicate background layers).
- Every background layer has its `image.assetPath` set (Quirk 1: silent `--source` drop).
- No empty text layers.
- **`fontSizePoints × line-count × 1.2 ≤ (plateFrame.maxY − minY)` for every text layer** — headlines that would clip past their frame's bottom edge.
- Every PNG in `DraftTemplates/<slug>/{assets,captures}/` is embedded in `<bundle>/assets/`.

If `verify.sh` reports issues you don't yet have a workaround for, document the new quirk in [`cli-quirks.md`](cli-quirks.md) before moving on — the next agent shouldn't have to discover it the hard way.

## Audit-folder freshness (Step 9)

After verify passes, before any PNG audit:

- [ ] **Audit folder is fresh.** `rm -rf $AUDIT && sscc export ...` was the last thing that ran before reading PNGs. Stale audit PNGs from earlier scaffold passes lie. Spot-check: every `$AUDIT/*.png` mtime is newer than `$FILE`'s mtime.
- [ ] **Width-induced wrap eyeball.** Verify counts explicit `\n` line breaks; it cannot detect a single-line headline that's too wide for its frame at the given font size. For each panel, count the rendered headline's lines in the PNG and confirm it matches the plan. If a 2-line plan rendered as 3, narrow typography (smaller font, wider frame, or shorter copy) and re-run verify + render.

## Plan fidelity

Run this section first. It compares the rendered PNGs against the approved design plan (`DraftTemplates/<slug>/design-plan.md`). Failures here usually mean a layer was added at the wrong frame, a generated asset was substituted, or an ingredient was silently dropped during scaffolding.

Open the design plan side-by-side with each rendered PNG and walk the per-panel ingredient table:

- [ ] **Plate background matches the plan.** Flat → flat with the right hex; gradient → gradient with the right stops + angle; image-fill → the right generated PNG, cropped as expected. Substitutions (gradient where the plan called for an image, or vice versa) are fidelity failures unless the plan was revised first.
- [ ] **Every device named in the plan is present.** Multi-device panels show all 2/3/4 devices the plan listed; no quiet drops.
- [ ] **Each device uses the bezel ID the plan named** (cross-check `sscc show <file> --json | jq '.. | select(.kind? == "image") | .image.bezelID'`). Substitutions to "the closest available bezel" are fine *only if* the plan was updated to record the substitution before scaffolding.
- [ ] **Each device's frame matches the plan's frame** (within a few points of slop). A device the plan put at `1100,200,2200,1500` should not render at `120,260,1700,1100`.
- [ ] **Bleed direction matches the plan.** A bottom-right corner bleed in the plan should crop the device past the bottom and right edges in the PNG. If the device fully fits inside the plate, the bleed didn't happen — re-check the frame extent vs plate size.
- [ ] **Every decorative asset named in the plan appears in the PNG.** Hand-drawn arrows, halos, badges, callout pills, mascots, sparkles, star clusters. Missing decorations are the most-common silent fidelity failure.
- [ ] **Decorative-asset z-order matches the plan.** "In front of device" decorations should not be hidden behind the bezel; "behind device" decorations should not occlude the device. Fix by re-ordering `sscc layer add` calls.
- [ ] **Headline placement matches the plan's quadrant** (top-left / top-center / etc.). A plan that put the headline in top-left should not render with a centered headline.
- [ ] **Per-platform asymmetry is preserved.** If the plan said the Mac panel uses two devices but the iPhone version uses one, the rendered PNGs should reflect that. Don't accidentally render the same device count across platforms when the plan said otherwise.
- [ ] **Palette hexes match the plan** for plate color, headline color, caption color, decorative accents. Eyedropper a few sample pixels in Preview if you're unsure.
- [ ] **Generated assets match their prompt intent.** If a generated arrow is the wrong color or angle, the asset was generated correctly but the prompt drifted from the plan. Regenerate with a tighter prompt and re-import; don't try to compensate in the layer frame.

If any plan-fidelity check fails, the fix happens in Step 10 (iterate) — re-edit the layer, re-generate the asset, then narrowed re-render. Do not reshape the plan to fit the renderer's drift.

## Message quality

- [ ] Each panel sells **exactly one** idea. No "and"-joined headlines.
- [ ] Panel 1 (Hero) is the strongest hook. It carries the listing if the reader stops scrolling after the first panel.
- [ ] Every headline passes the **"one second at arm's length"** test (see `headline-craft.md`).
- [ ] Every headline respects the Iron Rules: one idea, short common words, 3–5 words per line, intentional line breaks.
- [ ] Caption text is present on every panel and stays ≤ 10 words; no lorem ipsum, no placeholder copy, no exclamation points, no call-to-action verbs.
- [ ] **No template placeholder strings remain** — search every text layer for known placeholders ("Your tagline here", "Headline goes here", lorem ipsum fragments). Run `sscc show <file> --json | jq '.. | select(.textContent? // "" | test("your |goes here|lorem"; "i"))'` and expect no matches.
- [ ] No two panels repeat the same copy approach back-to-back (Paint / Outcome / Pain feel varied across the set).
- [ ] No claims that aren't true in the current build. Every feature referenced actually ships.

## Narrative arc

- [ ] Arc follows the order in `references/message-hierarchy.md` for the panel count (Hero → Differentiator → Features → Trust → Close).
- [ ] First three panels work above the fold — Hero hooks, Differentiator earns the scroll, first Feature rewards it.
- [ ] Trust / Close (if present) sit at the end, not buried in the middle.
- [ ] At panel count ≥ 5, at least one contrast (inverted-background) panel exists for visual rhythm.

## Visual quality — rendered PNG audit

Run these against the PNGs in `$WORK/audit/`, not the source document.

- [ ] **No two adjacent panels use the same device pose** (centered / tilted pair / multi-device / edge-bleed / text-led). Open the platform's directory in Finder icon view and scan the thumbnails left-to-right.
- [ ] **Multi-device panels keep the right z-order.** When 2+ devices overlap, the device the plan put in front actually sits in front; no device's screen content is obscured by an overlapping device unless the plan said so.
- [ ] **Edge-bleed panels actually bleed past the plate edge.** A device the plan put at `--frame 1100,200,2200,1500` on a `2560×1600` plate should crop past the right and bottom edges in the rendered PNG. If the bezel fits entirely inside the plate, the bleed didn't take — re-check the frame extent.
- [ ] **Decorative assets sit at the right z-order.** "Behind device" decorations (halos, soft shadows) appear under the device; "in front of device" decorations (arrows pointing at UI, callout pills) appear on top of the bezel.
- [ ] **Every headline is legible at thumbnail size.** Downscale each PNG to ~400 px wide (`sips -Z 400 <file>` into a temp folder) and read the headline at arm's length. If it fades into the background, the text color or plate background needs adjustment.
- [ ] **Bezel for each panel matches the platform bucket** — picked from `sscc catalog bezels --json`, not freehand-cropped.
- [ ] **No capture letterboxing inside the bezel** — when the source aspect doesn't match the bezel's inner rect, the raster falls back to a centered fit with padding. If a panel shows letterbox bars, either pick a different bezel or resize the source to the bezel's `screenshotWidth × screenshotHeight`.
- [ ] **No text clipping** — no headline or caption touches a frame edge. Zoom to 100% in Preview and scan every text layer.
- [ ] **Every headline shows its full text.** (Verify catches height-overflow; this catches width-induced wrap that pushed a final line off-frame. Read the *last* word of each panel's headline in the PNG and compare to the plan.)
- [ ] **No literal `<br/>`, `<br />`, or `&nbsp;` artifacts in any text layer.** The CLI accepts `\n` for line breaks only — any HTML markup will render as visible text. (See [`cli-quirks.md`](cli-quirks.md) Quirk 4.)
- [ ] **Snap guides and alignment are clean** — no layers 1–2 pt off-grid, no overlap between headline and bezel. (The CLI emits layers at the exact coordinates you specify; clipping here is always a `--frame` error, not a renderer bug.)
- [ ] **Decorative layers either support the one idea or are removed.** No filler.
- [ ] **Background style matches the brand palette** and style direction from Step 1. No off-brand color drift.

## Render warnings

The `$WORK/audit/manifest.json` (and `$WORK/ship/largest/manifest.json`) must have a clean `data.warnings` array for ship-ready output. Check:

```bash
jq '.data.warnings // [] | map(.code) | unique' "$WORK/ship/largest/manifest.json"
# Expect: []
```

- [ ] **`FONT_FALLBACK` is empty.** Any entry means the render used the system font instead of the requested typeface — the PNG is wrong. Install the missing font (check `sscc catalog fonts --json` first to confirm availability) or explicitly fall back via `sscc layer set --id <layer> --font-post-script-name none`.
- [ ] `HOSTING_FALLBACK` entries are informational only — the output is byte-identical to the non-fallback path. No action required, but log them if your pipeline tracks render determinism.

## Platform coverage

- [ ] Every platform bucket the app ships on has the same number of compositions. Verify with:

  ```bash
  sscc info <file> --json | jq '.data.compositions | map_values(length)'
  ```

- [ ] Each composition is tagged with the correct scene (`.home` / `.feature` / `.socialProof`) per the arc plan.
- [ ] Mac and iPad compositions use landscape export; iPhone compositions use portrait. (Confirm by looking at `data.files[].pixelSize` in the export manifest.)
- [ ] iPhone Hero / Differentiator headlines are tightened to 2–3 words (thumbnail readability).
- [ ] No empty buckets — any platform the app doesn't ship on was excluded at `sscc new --platforms` time. Verify with `sscc info --json`.

## Export quality

- [ ] Every composition exported at the **ASC largest-required size** for its bucket — confirm by comparing `data.files[].preset` in `$WORK/ship/largest/manifest.json` against the ASC largest list (Mac `2880x1600`, iPhone `1320x2868`, iPad `2064x2752`).
- [ ] Any additional ASC sizes the listing requires are exported into sibling `$WORK/ship/<slot>/` folders via `--at-preset`, same layouts.
- [ ] Exported PNGs are **flattened RGB** (no alpha channel). `--opaque` was passed. Confirm spot-check:

  ```bash
  sips -g pixelFormat "$WORK/ship/largest"/*.png | grep -c "RGB" # should equal file count
  ```

  App Store Connect rejects PNGs whose IHDR declares transparency.
- [ ] Exported PNGs sort correctly by filename (`mac-01-…`, `mac-02-…`, `mac-10-…`). The `--naming title-slug` default handles this; confirm.
- [ ] Exported PNGs open cleanly in Preview.app — no transparent regions, no clipped text, no missing bezel rendering.
- [ ] Headlines and captions are not clipped at export resolution. (A layout that looks fine at 50% preview can clip at 100%.)

## Audit-to-ship byte parity

For every composition rendered at the same preset in both `$WORK/audit/` and `$WORK/ship/largest/`, the SHA-256 in the two manifests must match. A mismatch means something changed between audit and final export and the ship set has not been visually reviewed.

```bash
diff \
  <(jq -r '.data.files[] | .sha256 + "  " + (.file | split("/") | last)' "$WORK/audit/manifest.json" | sort) \
  <(jq -r '.data.files[] | .sha256 + "  " + (.file | split("/") | last)' "$WORK/ship/largest/manifest.json" | sort)
```

- [ ] `diff` produces no output.

## File durability

- [ ] `.screenshot` document saved at a stable location the user can re-open next release (Documents, iCloud Drive, project repo — their choice).
- [ ] Every embedded asset (raw captures, generated backgrounds, decorative images) is inside the `.screenshot` package — the file must be portable without broken references. Verify:

  ```bash
  sscc info <file> --json | jq '.data.assets | length'
  # expect > 0 for any bundle with image layers
  ```

- [ ] `sscc validate <file> --strict` exits `0`.
- [ ] Document opens cleanly in ScreenShotComposer after save (launch the GUI as a final smoke test).
- [ ] All text layers survive the round-trip — `sscc show <file> --json | jq '[.. | select(.kind? == "text") | .textContent] | map(length == 0) | any'` returns `false` (no empty-string text layers).

## Localization (if applicable)

- [ ] Per-locale copy re-written, not literally translated, per `headline-craft.md`.
- [ ] Line breaks adjusted per locale — no German or French overflow.
- [ ] RTL locales use mirrored asymmetric layouts, not just flipped text.
- [ ] One-second test passes **per locale**, not just the source English.
- [ ] Each locale's document validates and renders without `FONT_FALLBACK` warnings (non-Latin locales often need explicit font configuration).
