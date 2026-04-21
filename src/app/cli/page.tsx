import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";

export const metadata: Metadata = {
  title: "CLI reference",
  description:
    "Every sscc command, flag, and JSON envelope, plus the conventions agents need to drive the .screenshot format.",
};

const sections = [
  { id: "install", title: "Install" },
  { id: "conventions", title: "Conventions" },
  { id: "catalog", title: "catalog" },
  { id: "schema", title: "schema" },
  { id: "new", title: "new" },
  { id: "info", title: "info" },
  { id: "show", title: "show" },
  { id: "validate", title: "validate" },
  { id: "composition", title: "composition" },
  { id: "layer", title: "layer" },
  { id: "asset", title: "asset" },
  { id: "export", title: "export" },
  { id: "exit-codes", title: "Exit codes & --json envelope" },
  { id: "quirks", title: "Known quirks" },
];

export default function CliPage() {
  return (
    <div className="container-page py-16">
      <header className="max-w-3xl">
        <p className="pill mb-4">CLI reference</p>
        <h1 className="h1">
          <code className="font-mono">sscc</code>
        </h1>
        <p className="lede mt-4">
          Headless authoring and rendering for{" "}
          <code className="font-mono">.screenshot</code> documents. Every
          operation the macOS app performs — discovering catalogs, creating
          documents, mutating compositions and layers, validating, and rendering
          PNGs — exposed as a scriptable, agent-first interface.
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[220px_1fr]">
        {/* TOC */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="rounded-2xl border border-ink/10 bg-white p-4 text-sm">
            <div className="mb-2 px-2 text-[11px] uppercase tracking-wider text-ink/40">
              On this page
            </div>
            <ul className="space-y-0.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block rounded-md px-2 py-1 font-mono text-ink/70 hover:bg-ink/5 hover:text-ink"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Content */}
        <article className="prose-inline max-w-none space-y-12">
          <Section id="install" title="Install">
            <p>
              <code className="font-mono">sscc</code> ships with the
              ScreenShotComposer macOS app. The Mac app installs the binary at
              <code className="font-mono">/usr/local/bin/sscc</code> on first
              launch (you can disable this in <em>Settings → Advanced</em>).
            </p>
            <p>If you cloned the repo to build from source:</p>
            <CodeBlock language="bash">
              {`git clone https://github.com/luigiinred/ScreenShotComposer.git
cd ScreenShotComposer
bin/sscc --help`}
            </CodeBlock>
            <p>
              Confirm the API version your scripts target —{" "}
              <code className="font-mono">sscc</code> bumps it on every breaking
              change to the JSON envelope:
            </p>
            <CodeBlock language="bash">{`sscc --api-version`}</CodeBlock>
          </Section>

          <Section id="conventions" title="Conventions">
            <ul className="list-disc space-y-2 pl-5 text-ink/80">
              <li>
                <strong>Address by UUID, never by title.</strong> Every command
                that mutates a composition or layer takes{" "}
                <code className="font-mono">--id &lt;uuid&gt;</code>. Capture
                UUIDs at create-time with{" "}
                <code className="font-mono">--emit-id</code>.
              </li>
              <li>
                <strong>Add <code className="font-mono">--json</code></strong>{" "}
                for machine-readable output. Every command returns a stable
                envelope —{" "}
                <code className="font-mono">{`{ "ok": true, "data": ... }`}</code>{" "}
                on success,{" "}
                <code className="font-mono">{`{ "ok": false, "error": { "code", "message" } }`}</code>{" "}
                on failure.
              </li>
              <li>
                <strong>Mutations are atomic.</strong> Either the bundle is
                updated cleanly or it is untouched on disk. No partial writes.
              </li>
              <li>
                <strong>
                  Frames are <code className="font-mono">X,Y,W,H</code> in plate
                  points
                </strong>
                , top-left origin. Negative origins are valid (for edge bleeds);
                use the <code className="font-mono">=</code> form so{" "}
                <code className="font-mono">swift-argument-parser</code>{" "}
                doesn&rsquo;t mistake a leading <code className="font-mono">-</code> for a
                flag boundary:{" "}
                <code className="font-mono">--frame=-200,300,800,1200</code>.
              </li>
              <li>
                <strong>Text accepts <code className="font-mono">\n</code> only.</strong>{" "}
                Pass it literally inside double-quoted bash strings; the CLI
                converts it at parse time. <code className="font-mono">&lt;br/&gt;</code>{" "}
                renders as the literal characters.
              </li>
              <li>
                <strong>Image sizing is frame-only.</strong> There is no{" "}
                <code className="font-mono">--scale</code> flag. To grow an
                image, pass a bigger frame.
              </li>
            </ul>
          </Section>

          <Section id="catalog" title="catalog">
            <p>Enumerate live catalogs — templates, bezels, presets, fonts.</p>
            <CommandGrid
              rows={[
                {
                  cmd: "sscc catalog templates [--json]",
                  desc: "Every bundled template — id, label, supported platforms.",
                },
                {
                  cmd: "sscc catalog bezels [--platform <p>] [--json]",
                  desc: "Every device bezel — id, platform, inner rect coordinates.",
                },
                {
                  cmd: "sscc catalog presets [--json]",
                  desc: "Every ASC export preset — token, platform, pixel dimensions.",
                },
                {
                  cmd: "sscc catalog fonts [--json]",
                  desc: "Every installed font available to text layers — PostScript names + families.",
                },
              ]}
            />
            <p>
              These four catalogs are the source of truth for any{" "}
              <em>id</em> your scripts pass elsewhere. Always cross-check before
              freehand-typing a bezel id, font name, or preset token.
            </p>
            <CodeBlock language="bash">
              {`# Pick the iPhone 17 Pro bezel from the live catalog.
sscc catalog bezels --platform iphone --json | jq -r '.data[].id' | head`}
            </CodeBlock>
          </Section>

          <Section id="schema" title="schema">
            <p>Emit JSON Schema for the document nodes. Use these to validate generated payloads, build editors, or teach an agent the field grammar.</p>
            <CommandGrid
              rows={[
                {
                  cmd: "sscc schema manifest [--json]",
                  desc: "Top-level info.json shape (schemaVersion, app, presets, sidebar order).",
                },
                {
                  cmd: "sscc schema composition [--json]",
                  desc: "One CompositionRecord — title, plateFill, preset, layers[].",
                },
                {
                  cmd: "sscc schema layer [--kind text|image|background|group] [--json]",
                  desc: "Layer record for one (or all) kinds.",
                },
              ]}
            />
          </Section>

          <Section id="new" title="new">
            <p>Create a new <code className="font-mono">.screenshot</code> document.</p>
            <CodeBlock language="bash">
              {`sscc new <path>
  [--template <id>]              # bundled template id (sscc catalog templates)
  [--platforms mac,iphone,ipad]  # default: all three
  [--overwrite]
  [--emit-id]                    # print only the absolute created path
  [--json]`}
            </CodeBlock>
            <p>
              Each requested platform gets a <code className="font-mono">&lt;platform&gt;.json</code>{" "}
              with an empty <code className="font-mono">compositions: []</code>.
            </p>
          </Section>

          <Section id="info" title="info">
            <p>Summarize what&rsquo;s in a bundle.</p>
            <CodeBlock language="bash">{`sscc info <path> [--json]`}</CodeBlock>
            <p>
              The JSON variant is the right way to assert composition counts in
              a scaffold script.
            </p>
            <CodeBlock language="bash">
              {`sscc info MyApp.screenshot --json | jq '.data.compositions | map_values(length)'
# { "mac": 6, "iphone": 6, "ipad": 6 }`}
            </CodeBlock>
          </Section>

          <Section id="show" title="show">
            <p>Print the full bundle (or one composition or one layer) as JSON.</p>
            <CodeBlock language="bash">
              {`sscc show <path>
  [--composition <uuid>]   # limit to that composition
  [--layer <uuid>]         # limit to that layer
  [--json]`}
            </CodeBlock>
          </Section>

          <Section id="validate" title="validate">
            <p>Validate a bundle against the documented schema.</p>
            <CodeBlock language="bash">
              {`sscc validate <path> [--strict] [--json]`}
            </CodeBlock>
            <p>
              <code className="font-mono">--strict</code> promotes warnings to
              errors. Run this after every batch of edits.
            </p>
            <p className="text-ink/60 text-sm">
              <strong>Note:</strong> validate proves the file is well-formed
              JSON; it does not prove the bundle will <em>render</em> correctly.
              For that, see the{" "}
              <Link href="/skills#create-screenshot-file">
                create-screenshot-file
              </Link>{" "}
              skill&rsquo;s pre-render verify gate.
            </p>
          </Section>

          <Section id="composition" title="composition">
            <p>Manage compositions inside a bundle.</p>
            <CommandGrid
              rows={[
                {
                  cmd: "sscc composition add <path> --platform <p> [--title <t>] [--plate-color <#hex>] [--preset <token>] [--emit-id]",
                  desc: "Append a composition to a platform bucket. Returns the new UUID.",
                },
                {
                  cmd: "sscc composition set <path> --id <uuid> [--title <t>] [--plate-color <#hex>] [--preset <token>]",
                  desc: "Mutate composition metadata.",
                },
                {
                  cmd: "sscc composition remove <path> --id <uuid>",
                  desc: "Remove a composition.",
                },
                {
                  cmd: "sscc composition reorder <path> --platform <p> --order <uuid,uuid,...>",
                  desc: "Reorder compositions inside a platform bucket.",
                },
              ]}
            />
            <p className="text-ink/60 text-sm">
              <strong>Heads up:</strong>{" "}
              <code className="font-mono">composition add</code> auto-creates one
              empty <code className="font-mono">background</code> layer per
              composition. Don&rsquo;t add another via{" "}
              <code className="font-mono">layer add background</code> — see{" "}
              <a href="#quirks">Known quirks</a>.
            </p>
          </Section>

          <Section id="layer" title="layer">
            <p>Manage layers (text, image, background, group) inside a composition.</p>
            <CommandGrid
              rows={[
                {
                  cmd: "sscc layer add text --composition <uuid> --content <str> [--style headline|body|caption] [--font-size N] [--font-weight <token>] [--frame X,Y,W,H] [--color <#hex>] [--align H,V] [--emit-id]",
                  desc: "Add a text layer. Use \\n for line breaks.",
                },
                {
                  cmd: "sscc layer add image --composition <uuid> --source <png> [--bezel <id>] [--frame X,Y,W,H] [--radius N] [--inset N] [--border W,#hex] [--rotation deg] [--emit-id]",
                  desc: "Add a (optionally bezeled) image layer.",
                },
                {
                  cmd: "sscc layer add background --composition <uuid> [--source <png>]",
                  desc: "Add a plate-filling background layer. (Avoid — use layer set on the auto-created bg.)",
                },
                {
                  cmd: "sscc layer add group --composition <uuid> [--title <t>]",
                  desc: "Group nested layers.",
                },
                {
                  cmd: "sscc layer set --id <uuid> [--content <str>] [--source <png>] [--frame ...] [--color <#hex>] [--font-size N] [--font-weight <t>] [--align H,V] [--style <s>] [--bezel <id>|none] [--rotation deg]",
                  desc: "Mutate any field on an existing layer.",
                },
                {
                  cmd: "sscc layer remove --id <uuid>",
                  desc: "Remove a layer.",
                },
                {
                  cmd: "sscc layer reorder --composition <uuid> --order <uuid,uuid,...>",
                  desc: "Re-stack layers inside a composition (sets sortOrder).",
                },
                {
                  cmd: "sscc layer move --id <uuid> [--composition <uuid>] [--parent-group <uuid>|none]",
                  desc: "Move a layer between compositions or in/out of a group.",
                },
              ]}
            />
          </Section>

          <Section id="asset" title="asset">
            <p>Manage embedded image assets inside a bundle.</p>
            <CommandGrid
              rows={[
                {
                  cmd: "sscc asset embed <path> --source <file> [--id <id>]",
                  desc: "Copy an external image into the bundle's assets/ dir.",
                },
                {
                  cmd: "sscc asset list <path>",
                  desc: "Enumerate every asset — id, byte size, references.",
                },
                {
                  cmd: "sscc asset clear <path> [--dry-run]",
                  desc: "Remove orphan assets that no layer references.",
                },
              ]}
            />
          </Section>

          <Section id="export" title="export">
            <p>Render PNGs for every composition (or a filtered subset).</p>
            <CodeBlock language="bash">
              {`sscc export <path> --output <dir>
  [--platform mac|iphone|ipad]   # restrict to one bucket
  [--composition <uuid>]         # repeatable
  [--format png]                 # default & only option today
  [--opaque]                     # alpha-stripped RGB PNG (ASC-friendly)
  [--at-preset <token>]          # render-time preset override
  [--naming preset|uuid|title-slug]
  [--overwrite]
  [--json]`}
            </CodeBlock>
            <p>
              <code className="font-mono">--at-preset</code> is a render-time
              override; the document on disk keeps its original presets, so the
              same source can produce every ASC slot:
            </p>
            <CodeBlock language="bash">
              {`# Largest required sizes for every platform.
sscc export MyApp.screenshot --output ship/largest \\
  --opaque --naming title-slug --json > ship/largest/manifest.json

# Plus an additional iPhone 6.5" slot.
sscc export MyApp.screenshot --output ship/iphone-6.5 \\
  --platform iphone --at-preset 1284x2778 --opaque`}
            </CodeBlock>
            <p className="text-ink/60 text-sm">
              <strong>Heads up:</strong>{" "}
              <code className="font-mono">--opaque</code> currently paints a
              gray transparency-checkerboard into plain (non-bezel) image layers
              that have alpha. Drop <code className="font-mono">--opaque</code>{" "}
              when your bundle has stickers, badges, or other transparent
              decorations. See{" "}
              <a href="#quirks">Known quirks</a>.
            </p>
          </Section>

          <Section id="exit-codes" title="Exit codes & --json envelope">
            <p>
              Every command exits <code className="font-mono">0</code> on
              success and a non-zero code on a known error class:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-ink/80">
              <li>
                <code className="font-mono">0</code> &mdash; ok
              </li>
              <li>
                <code className="font-mono">2</code> &mdash; usage error
                (bad / missing flag)
              </li>
              <li>
                <code className="font-mono">3</code> &mdash; not found (path,
                composition, layer, asset)
              </li>
              <li>
                <code className="font-mono">4</code> &mdash; validation error
              </li>
              <li>
                <code className="font-mono">5</code> &mdash; render error
              </li>
              <li>
                <code className="font-mono">10</code> &mdash; internal error
              </li>
            </ul>
            <p>
              On success, <code className="font-mono">--json</code> emits:
            </p>
            <CodeBlock language="json">
              {`{
  "ok": true,
  "apiVersion": 1,
  "data": { /* command-specific payload */ },
  "warnings": [
    { "code": "FONT_FALLBACK", "message": "..." }
  ]
}`}
            </CodeBlock>
            <p>On failure:</p>
            <CodeBlock language="json">
              {`{
  "ok": false,
  "apiVersion": 1,
  "error": { "code": "NOT_FOUND", "message": "Layer ABC… not found" }
}`}
            </CodeBlock>
            <p>
              Parse the envelope, never the human text. Codes are stable across
              minor versions.
            </p>
          </Section>

          <Section id="quirks" title="Known quirks">
            <p>
              <code className="font-mono">sscc</code> is shipping in phases.
              These behaviours bite agents and humans equally — if you write a
              scaffold script, read this list once first.
            </p>
            <Quirk
              title="layer add background --source is silently dropped"
              body={
                <>
                  The flag is accepted but never written to the JSON; renders
                  fall back to the plate fill color, so every panel looks like a
                  flat background. Workaround: each composition is born with one
                  empty background layer — read its UUID from{" "}
                  <code className="font-mono">&lt;bundle&gt;/&lt;platform&gt;.json</code>{" "}
                  and attach the wallpaper with{" "}
                  <code className="font-mono">sscc layer set --id &lt;bg&gt; --source bg.png</code>.
                </>
              }
            />
            <Quirk
              title="composition add auto-creates an empty background layer"
              body={
                <>
                  Treat that as the canonical bg. Calling{" "}
                  <code className="font-mono">layer add background</code> on top
                  produces two stacked bg layers per composition.
                </>
              }
            />
            <Quirk
              title="Negative --frame origins parse as flag boundaries"
              body={
                <>
                  Use the <code className="font-mono">=</code> form:{" "}
                  <code className="font-mono">--frame=-100,700,2264,3019</code>.
                </>
              }
            />
            <Quirk
              title="Text layers don't interpret HTML entities"
              body={
                <>
                  <code className="font-mono">&lt;br/&gt;</code> renders as
                  literal characters. Use <code className="font-mono">\n</code>{" "}
                  inside double-quoted bash strings; the CLI converts it at
                  parse time.
                </>
              }
            />
            <Quirk
              title="No --scale flag for image layers"
              body={
                <>
                  Resize by editing the frame:{" "}
                  <code className="font-mono">sscc layer set --id &lt;id&gt; --frame X,Y,W,H</code>.
                </>
              }
            />
            <Quirk
              title="--rotation on image layers is a Phase 0 stub"
              body={<>Bake the rotation into the source PNG.</>}
            />
            <Quirk
              title="export --opaque paints a checkerboard into transparent regions of plain image layers"
              body={
                <>
                  Drop <code className="font-mono">--opaque</code> for any
                  bundle with plain (non-bezel) image layers that have alpha
                  (stickers, badges, decorations). Bezeled images are
                  unaffected.
                </>
              }
            />
            <Quirk
              title="GenerateImage may bake the transparency checkerboard as opaque pixels"
              body={
                <>
                  Some image-generation tools produce RGB PNGs (no alpha) where
                  the &ldquo;transparent&rdquo; checkerboard is opaque gray.
                  Verify with{" "}
                  <code className="font-mono">magick identify -format &quot;%[channels]&quot;</code>.
                  For crisp transparent stickers (rounded rectangles, polygons,
                  short text), build the PNG procedurally with ImageMagick.
                </>
              }
            />
          </Section>
        </article>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="h2 font-mono">{title}</h2>
      <div className="mt-4 space-y-4 text-ink/80 leading-relaxed">{children}</div>
    </section>
  );
}

function CommandGrid({ rows }: { rows: { cmd: string; desc: string }[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
      <table className="w-full text-sm">
        <tbody className="divide-y divide-ink/5">
          {rows.map((r) => (
            <tr key={r.cmd}>
              <td className="w-1/2 align-top px-4 py-3 font-mono text-xs text-ink/90">
                {r.cmd}
              </td>
              <td className="px-4 py-3 text-ink/70">{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Quirk({ title, body }: { title: string; body: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-accent-soft text-accent">
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 4a1 1 0 011 1v4a1 1 0 11-2 0V7a1 1 0 011-1zm0 8a1.25 1.25 0 110 2.5A1.25 1.25 0 0110 14z" />
          </svg>
        </span>
        <div>
          <h4 className="font-semibold text-ink">{title}</h4>
          <p className="mt-1 text-sm text-ink/70">{body}</p>
        </div>
      </div>
    </div>
  );
}
