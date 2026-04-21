# screenshotcomposer-website

Marketing site, CLI documentation, and Cursor / Claude Code skills hub for [ScreenShotComposer](https://github.com/luigiinred/ScreenShotComposer) — a native macOS app and headless `sscc` CLI for composing App Store screenshots.

The site is built with Next.js (static export) and deploys to GitHub Pages.

## Sections

| Path        | What it is                                                                |
| ----------- | ------------------------------------------------------------------------- |
| `/`         | Landing page — hero, features, CLI peek, skills peek, download CTA        |
| `/cli`      | Full `sscc` reference (every command, every flag, exit codes, JSON envelope, known quirks) |
| `/skills`   | What a skill is, how to install one in Cursor / Claude Code, the three skills we ship |
| `/ai`       | Tips for driving `sscc` from an AI agent, plus anti-patterns              |

## Skills hosted here

The [`skills/`](skills/) folder mirrors the skills committed inside the
ScreenShotComposer app repo. Pull them with `curl` or `tar -xz` from any
project:

```bash
SKILL=create-screenshot-file
DEST=.cursor/skills           # or ~/.claude/skills
mkdir -p "$DEST"
curl -L "https://github.com/luigiinred/screenshotcomposer-website/raw/main/skills/$SKILL.tar.gz" \
  | tar -xz -C "$DEST"
```

The three skills:

- **`create-screenshot-file`** — 12-step workflow from app pitch to ASC-ready PNGs.
- **`template-author`** — recreate any apps.apple.com listing as a reusable bundled template.
- **`screenshot-format`** — field-by-field schema for the `.screenshot` package.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # writes static site to ./out
```

## Deployment

GitHub Pages, via the workflow in `.github/workflows/deploy.yml`. Pushing to
`main` triggers a build and publishes `./out` to the `gh-pages` branch.

### Custom domain

When DNS is ready:

1. Create `public/CNAME` containing the bare domain (e.g. `screenshotcomposer.com`).
2. Set the domain via the GitHub API:
   ```bash
   gh api -X PUT repos/luigiinred/screenshotcomposer-website/pages \
     -f cname=screenshotcomposer.com
   ```
3. Push. The deploy workflow auto-detects the configured cname and rebuilds with an empty `basePath` so the site serves from `/` on the custom domain.

Until then, the workflow builds with `basePath=/screenshotcomposer-website` so assets resolve under the github.io subpath.

## Updating skill content

The skills here are the source of truth for the `tar.gz` downloads on the
site, but the same files also live in the ScreenShotComposer app repo at
`.cursor/skills/`. When you change a skill in either location, sync the other:

```bash
# From the app repo, push the latest skills into the website.
APP=/path/to/ScreenShotComposer
SITE=/path/to/screenshotcomposer-website

for s in create-screenshot-file template-author screenshot-format; do
  rm -rf "$SITE/skills/$s"
  cp -R "$APP/.cursor/skills/$s" "$SITE/skills/$s"
  tar -czf "$SITE/skills/$s.tar.gz" -C "$SITE/skills" "$s"
done
```

## License

Site copy and code: MIT.
Skill content: same license as the upstream
[ScreenShotComposer](https://github.com/luigiinred/ScreenShotComposer) repo.
