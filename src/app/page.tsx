import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[640px] w-[1100px] -translate-x-1/2 rounded-full bg-gradient-to-br from-accent-soft via-white to-warm blur-3xl opacity-70"
        />
        <div className="container-page relative pt-20 pb-24 sm:pt-28">
          <p className="pill mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            v0.1 · macOS app · scriptable CLI · Cursor / Claude skills
          </p>
          <h1 className="h1 max-w-4xl">
            App Store screenshots,{" "}
            <span className="text-accent">scripted by you</span> — or by your
            agent.
          </h1>
          <p className="lede mt-6 max-w-2xl">
            ScreenShotComposer is a native macOS app and headless CLI for
            composing the screenshots Apple wants. Real device bezels, JSON-first
            documents, AI-friendly skills, exports at every ASC pixel size.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a className="btn-primary" href="#download">
              Get the Mac app
            </a>
            <Link className="btn-ghost" href="/cli">
              Read the CLI docs
            </Link>
            <Link className="btn-ghost" href="/skills">
              Install the skills
            </Link>
          </div>
          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            <Stat
              kpi="3"
              label="Apple platforms"
              detail="Mac · iPhone · iPad — single document, three buckets"
            />
            <Stat
              kpi="1 cmd"
              label="From file to ASC PNGs"
              detail="sscc export ships every required pixel size"
            />
            <Stat
              kpi="JSON"
              label="Source of truth"
              detail="Documents are git-friendly. Diffs read like Markdown."
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-page py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="h2">Built for the way you actually ship.</h2>
          <p className="lede mt-3">
            Every part of the app is exposed twice: through a polished native UI
            for design, and through a stable CLI for automation.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Feature
            title="Real device bezels"
            body="A curated catalog of current Mac, iPhone, and iPad bezels — with inner-rect coordinates so your captures land pixel-perfect."
          />
          <Feature
            title="A JSON-first document"
            body="The .screenshot package is plain JSON plus an assets/ folder. Roundtrips cleanly through git, scripts, and AI agents."
          />
          <Feature
            title="A scriptable CLI"
            body="sscc covers every operation the GUI does — discovering catalogs, mutating layers, validating, rendering, exporting."
          />
          <Feature
            title="Skills for Cursor & Claude Code"
            body="Drop the included skills into your IDE so AI agents know how to author templates, build from App Store URLs, and audit themselves."
          />
          <Feature
            title="Templates from any listing"
            body="Point an agent at an apps.apple.com URL and the template-author skill rebuilds the visual signature panel-by-panel."
          />
          <Feature
            title="ASC-ready exports"
            body="Render once, export to every required pixel slot — Mac 2880×1800, iPhone 1320×2868, iPad 2064×2752 — with one flag."
          />
        </div>
      </section>

      {/* CLI peek */}
      <section className="container-page py-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="h2">A CLI an agent can drive end-to-end.</h2>
            <p className="lede mt-3">
              <code className="font-mono text-base">sscc</code> exposes
              everything the macOS app does: catalogs, schema, compositions,
              layers, assets, render. Every mutating command is atomic, returns
              JSON, and addresses things by UUID — never by title.
            </p>
            <ul className="mt-6 space-y-3 text-ink/80">
              <li className="flex gap-3">
                <Check />
                <span>
                  <code className="font-mono">--json</code> on every command for
                  machine-readable output.
                </span>
              </li>
              <li className="flex gap-3">
                <Check />
                <span>
                  Atomic writes — the bundle is either updated cleanly or
                  untouched.
                </span>
              </li>
              <li className="flex gap-3">
                <Check />
                <span>
                  Schema introspection (<code className="font-mono">sscc schema layer --kind text</code>) so agents
                  can self-describe.
                </span>
              </li>
              <li className="flex gap-3">
                <Check />
                <span>
                  Live catalogs (<code className="font-mono">sscc catalog bezels / fonts / presets</code>) so agents
                  never freehand IDs.
                </span>
              </li>
            </ul>
            <div className="mt-8 flex gap-3">
              <Link className="btn-primary" href="/cli">
                Full CLI reference
              </Link>
              <Link className="btn-ghost" href="/ai">
                Tips for AI agents
              </Link>
            </div>
          </div>
          <div>
            <CodeBlock filename="ship one panel" language="bash">
              {`# 1. Make a doc with all three Apple platforms.
sscc new MyApp.screenshot --platforms mac,iphone,ipad

# 2. Add a hero panel on the Mac bucket.
COMP=$(sscc composition add MyApp.screenshot \\
  --platform mac --title "01 Hero" \\
  --plate-color "#0F0F18" --emit-id)

# 3. Drop in a bezeled capture.
sscc layer add image MyApp.screenshot \\
  --composition "$COMP" \\
  --source captures/mac-hero.png \\
  --bezel macbook-neo-silver-w2560h1600 \\
  --frame 320,360,1920,1200

# 4. Add a headline that won't clip.
sscc layer add text MyApp.screenshot \\
  --composition "$COMP" \\
  --content "Made for the\\nApp Store." \\
  --style headline --font-size 130 \\
  --color "#FAFAF7" --frame 140,80,2280,260

# 5. Render every ASC size, opaque PNGs, deterministic naming.
sscc export MyApp.screenshot --output ship/ \\
  --opaque --naming title-slug --json`}
            </CodeBlock>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section className="container-page py-16">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="h2">Skills your AI agent can actually follow.</h2>
            <p className="lede mt-3">
              We ship the same skills we use internally to design Acorn 8 and
              Canva style templates. Drop them into Cursor, Claude Code, or any
              agent that supports the SKILL.md spec.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <SkillCard
                id="create-screenshot-file"
                title="create-screenshot-file"
                tag="planner"
                body="The 12-step workflow for going from an app pitch to ASC-ready PNGs. Three editorial gates, then composition, then audit."
              />
              <SkillCard
                id="template-author"
                title="template-author"
                tag="bundled templates"
                body="Recreate any apps.apple.com listing as a reusable bundled template. Includes scripts to fetch the source assets."
              />
              <SkillCard
                id="screenshot-format"
                title="screenshot-format"
                tag="reference"
                body="Field-by-field schema for the .screenshot package — JSON manifest, layer model, asset packaging, export pixel sizes."
              />
            </div>
            <div className="mt-8">
              <Link className="btn-primary" href="/skills">
                Install the skills
              </Link>
            </div>
          </div>
          <div>
            <CodeBlock filename="install in Cursor or Claude Code" language="bash">
              {`# Pick the one you want.
SKILL=create-screenshot-file
DEST=.cursor/skills           # or ~/.claude/skills

mkdir -p "$DEST/$SKILL"
curl -L "https://raw.githubusercontent.com/luigiinred/screenshotcomposer-website/main/skills/$SKILL/SKILL.md" \\
  -o "$DEST/$SKILL/SKILL.md"

# Then ask your agent:
#   "Use the create-screenshot-file skill to design a listing for MyApp."`}
            </CodeBlock>
          </div>
        </div>
      </section>

      {/* Download */}
      <section id="download" className="container-page py-20">
        <div className="card flex flex-col items-start gap-6 bg-gradient-to-br from-white via-white to-accent-soft p-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="h2">Get the Mac app.</h2>
            <p className="lede mt-2 max-w-xl">
              ScreenShotComposer is in private TestFlight. Drop your email and
              we&rsquo;ll send the invite. The CLI ships with the app.
            </p>
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row">
            <a
              className="btn-primary"
              href="mailto:hello@screenshotcomposer.com?subject=ScreenShotComposer%20TestFlight"
            >
              Request TestFlight
            </a>
            <Link className="btn-ghost" href="/cli">
              I just want the CLI
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({
  kpi,
  label,
  detail,
}: {
  kpi: string;
  label: string;
  detail: string;
}) {
  return (
    <div className="card">
      <div className="font-mono text-3xl font-semibold tracking-tight">
        {kpi}
      </div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="mt-1 text-sm text-ink/60">{detail}</div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="card transition hover:-translate-y-0.5 hover:shadow-md">
      <h3 className="h3">{title}</h3>
      <p className="mt-2 text-ink/70">{body}</p>
    </div>
  );
}

function SkillCard({
  id,
  title,
  tag,
  body,
}: {
  id: string;
  title: string;
  tag: string;
  body: string;
}) {
  return (
    <Link
      href={`/skills#${id}`}
      className="card group flex h-full flex-col justify-between transition hover:border-ink/30"
    >
      <div>
        <span className="pill">{tag}</span>
        <h3 className="h3 mt-3 font-mono">{title}</h3>
        <p className="mt-2 text-ink/70">{body}</p>
      </div>
      <span className="mt-4 text-sm font-semibold text-accent group-hover:underline">
        How to use →
      </span>
    </Link>
  );
}

function Check() {
  return (
    <svg
      aria-hidden
      className="mt-1 h-4 w-4 flex-none text-accent"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 010 1.4l-7.4 7.4a1 1 0 01-1.4 0L3.3 9.5a1 1 0 011.4-1.4l3.9 3.9 6.7-6.7a1 1 0 011.4 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}
