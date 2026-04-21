import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";

export const metadata: Metadata = {
  title: "Tips for using sscc with AI",
  description:
    "Patterns and pitfalls for driving ScreenShotComposer from an AI agent — Cursor, Claude Code, or your own — without burning render cycles on broken bundles.",
};

export default function AiPage() {
  return (
    <div className="container-page py-16">
      <header className="max-w-3xl">
        <p className="pill mb-4">AI workflow</p>
        <h1 className="h1">
          Tips for using <code className="font-mono">sscc</code> with AI.
        </h1>
        <p className="lede mt-4">
          The CLI was designed for agent loops first and humans second. These
          are the patterns that work, the failure modes that don&rsquo;t, and
          the small disciplines that keep the agent from looping on broken
          bundles.
        </p>
      </header>

      <section className="mt-12 space-y-12">
        <Tip
          n={1}
          title="Always install the create-screenshot-file skill before you start"
        >
          <p>
            The skill is a 12-step workflow with three editorial gates that fire
            <em> before</em> any composition is built. Without it, agents tend to
            jump from &ldquo;the user wants screenshots&rdquo; straight to{" "}
            <code className="font-mono">sscc new</code>, which produces bland,
            generic listings. With it, the agent enumerates visual ingredients
            panel-by-panel, gets your approval on the plan, then scaffolds.
          </p>
          <Link className="btn-ghost mt-3" href="/skills#create-screenshot-file">
            Install the skill →
          </Link>
        </Tip>

        <Tip
          n={2}
          title="Make the agent read the live catalog before it freehand-types any id"
        >
          <p>
            The four <code className="font-mono">sscc catalog</code> commands
            (<code className="font-mono">templates</code>,{" "}
            <code className="font-mono">bezels</code>,{" "}
            <code className="font-mono">presets</code>,{" "}
            <code className="font-mono">fonts</code>) return the canonical ids
            the rest of the CLI accepts. Agents that skip this step hallucinate
            bezel names like &ldquo;<code className="font-mono">iphone-15-pro</code>&rdquo;
            (the real id is{" "}
            <code className="font-mono">iphone-17-pro-deep-blue-portrait</code>).
          </p>
          <CodeBlock language="bash">
            {`# In the agent's first scaffold pass:
sscc catalog bezels  --json > .sscc/bezels.json
sscc catalog presets --json > .sscc/presets.json
sscc catalog fonts   --json > .sscc/fonts.json

# Then have the agent grep these files for valid ids
# instead of inventing them.`}
          </CodeBlock>
        </Tip>

        <Tip
          n={3}
          title="Capture every UUID at create-time"
        >
          <p>
            Every mutating command takes <code className="font-mono">--id &lt;uuid&gt;</code>.
            Agents that don&rsquo;t capture <code className="font-mono">--emit-id</code>{" "}
            output spend the next ten tool calls re-discovering UUIDs via{" "}
            <code className="font-mono">sscc show</code>. Persist them in a
            scaffold file:
          </p>
          <CodeBlock language="bash">
            {`# Map every (platform, panel) → composition UUID once,
# in a file the agent can re-read between turns.
declare -A IDS
for plat in mac iphone ipad; do
  for n in 01 02 03 04 05; do
    IDS[$plat-$n]=$(sscc composition add MyApp.screenshot \\
      --platform $plat --title "$n" --emit-id)
  done
done

printf '%s\\n' "\${!IDS[@]}" "\${IDS[@]}" \\
  | jq -Rsn '[inputs] | _nwise(2) | { (.[0]): .[1] }' \\
  | jq -s add > DraftTemplates/<slug>/ids.json`}
          </CodeBlock>
        </Tip>

        <Tip n={4} title="Verify before you render">
          <p>
            <code className="font-mono">sscc validate</code> proves the file is
            well-formed JSON. It does <em>not</em> prove the bundle will{" "}
            <em>render correctly</em>: a headline can fit the JSON schema and
            still clip past its frame, a background can be silently dropped, an
            asset can be referenced but missing.
          </p>
          <p>
            The <Link href="/skills#create-screenshot-file">create-screenshot-file</Link>{" "}
            skill ships a <code className="font-mono">verify.sh</code> script
            that runs three classes of <code className="font-mono">jq</code>{" "}
            checks before you spend render time. Wire it into the agent&rsquo;s loop:
          </p>
          <CodeBlock language="bash">
            {`# After every batch of mutations, BEFORE sscc export.
bash .cursor/skills/create-screenshot-file/references/verify.sh \\
  DraftTemplates/<slug>

# Exit code is 0 when:
#  - every composition has its background image attached
#  - no headline's font-size × line-count × 1.2 exceeds its frame height
#  - no plan-side PNG is missing from the bundle
#
# Re-render only after this exits 0.`}
          </CodeBlock>
        </Tip>

        <Tip n={5} title="Read the audit PNGs the agent renders">
          <p>
            Agents that skip the visual audit ship listings with width-wrapped
            headlines, font fallbacks, and decorative assets in the wrong
            z-order. The agent should always:
          </p>
          <ol className="list-decimal space-y-2 pl-5 text-ink/80">
            <li>
              <code className="font-mono">rm -rf audit/ &amp;&amp; sscc export
              --output audit/</code> (clean folder — stale PNGs lie).
            </li>
            <li>Open at least one PNG per platform.</li>
            <li>
              Count the lines in every rendered headline against the design
              plan. If the plan said 2 lines and the PNG shows 3, the frame is
              too narrow at the chosen font size — narrow the typography and
              re-render.
            </li>
            <li>
              Confirm every decorative asset, every device bezel, and every
              wallpaper the plan called for is visibly present.
            </li>
          </ol>
        </Tip>

        <Tip n={6} title="Use --json everywhere; parse the envelope">
          <p>
            Every command supports <code className="font-mono">--json</code>{" "}
            and returns a stable envelope. Parse the envelope, never the human
            text. The agent should also surface{" "}
            <code className="font-mono">data.warnings[]</code> — a{" "}
            <code className="font-mono">FONT_FALLBACK</code> warning means the
            PNG shipped with the wrong typeface.
          </p>
          <CodeBlock language="bash">
            {`OUT=$(sscc layer add text MyApp.screenshot \\
  --composition "$COMP" --content "Hello" \\
  --frame 100,100,800,200 --emit-id --json)

if [ "$(jq -r '.ok' <<<"$OUT")" != "true" ]; then
  echo "Failed: $(jq -r '.error.message' <<<"$OUT")"
  exit 1
fi

LAYER_ID=$(jq -r '.data.id' <<<"$OUT")
jq -r '.warnings[]?.message' <<<"$OUT"`}
          </CodeBlock>
        </Tip>

        <Tip n={7} title="Plan ambitiously; let the CLI's primitives realize it">
          <p>
            When the agent drafts a design plan, it should describe what it{" "}
            <em>actually wants</em> — not what&rsquo;s easy to scaffold, not
            what the catalog already ships with. &ldquo;Hand-drawn coral arrow
            pointing from headline to device screen, ~-10° rotation&rdquo; is a
            valid plan ingredient. The realization step (image generation +
            adding a non-bezel image layer) handles it.
          </p>
          <p>
            Constraint thinking belongs <em>after</em> the plan, not during it.
            The agent should never silently drop a planned ingredient because
            it &ldquo;can&rsquo;t do arrows&rdquo; — it can.
          </p>
        </Tip>

        <Tip
          n={8}
          title="Keep work in DraftTemplates/<slug>/ — never tmp/"
        >
          <p>
            The skill convention is to keep every in-progress listing under{" "}
            <code className="font-mono">DraftTemplates/&lt;slug&gt;/</code> at
            the repo root, with this shape:
          </p>
          <CodeBlock language="bash">
            {`DraftTemplates/<slug>/
├── README.md                     # status + intent
├── design-plan.md                # the per-panel ingredient plan
├── refs/                         # reference screenshots (input)
├── assets/                       # generated backgrounds, decorations
├── captures/<platform>/          # placeholder captures, swapped later
├── scaffold.sh                   # idempotent rebuild from the plan
├── <ListingName>.screenshot/     # the saved bundle
└── audit/                        # freshly rendered PNGs`}
          </CodeBlock>
          <p>
            <code className="font-mono">tmp/</code> is gitignored and used only
            by the <code className="font-mono">template-author</code> skill for
            downloaded App Store screenshots. Putting the design plan there
            means it disappears between sessions.
          </p>
        </Tip>

        <Tip
          n={9}
          title="Address by UUID, never by title"
        >
          <p>
            Every composition and layer has a stable UUID. Titles are
            display-only and can collide. Agents that match by title
            occasionally edit the wrong composition once two panels share an{" "}
            <code className="font-mono">&ldquo;Hero&rdquo;</code> title.
          </p>
        </Tip>

        <Tip
          n={10}
          title="Render narrow during iteration; render wide for final"
        >
          <p>
            Re-rendering the whole listing for a one-panel fix is slow.
            <code className="font-mono"> --composition</code> takes a UUID and
            is repeatable:
          </p>
          <CodeBlock language="bash">
            {`# Tightened the Mac hero headline. Re-render that panel only.
sscc layer set MyApp.screenshot --id "$MAC_HERO_HEADLINE" \\
  --content "Your day,\\non one screen."

sscc export MyApp.screenshot --output audit/ \\
  --composition "$MAC_HERO_COMP" --opaque --overwrite`}
          </CodeBlock>
        </Tip>
      </section>

      {/* Anti-patterns */}
      <section className="mt-16">
        <h2 className="h2">Anti-patterns</h2>
        <p className="mt-3 max-w-2xl text-ink/80">
          The fastest way to ship a broken listing.
        </p>
        <ul className="mt-6 space-y-3">
          {ANTIPATTERNS.map((a) => (
            <li key={a.title} className="flex gap-3 rounded-xl border border-ink/10 bg-white p-4">
              <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-red-100 text-red-700">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5.3 4.3a1 1 0 011.4 0L10 7.6l3.3-3.3a1 1 0 111.4 1.4L11.4 9l3.3 3.3a1 1 0 01-1.4 1.4L10 10.4l-3.3 3.3a1 1 0 01-1.4-1.4L8.6 9 5.3 5.7a1 1 0 010-1.4z" />
                </svg>
              </span>
              <div>
                <strong>{a.title}.</strong>{" "}
                <span className="text-ink/70">{a.body}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <div className="card flex flex-col items-start gap-4 bg-gradient-to-br from-white via-white to-accent-soft md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="h2">Ready to wire it up?</h2>
            <p className="mt-2 text-ink/70 max-w-xl">
              Install the skills, point your agent at the CLI reference, and
              tell it &ldquo;design a 6-panel listing for &lt;your app&gt;.&rdquo;
            </p>
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row">
            <Link className="btn-primary" href="/skills">
              Install the skills
            </Link>
            <Link className="btn-ghost" href="/cli">
              Open the CLI reference
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Tip({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-7">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-sm text-accent">#{String(n).padStart(2, "0")}</span>
        <h3 className="h3">{title}</h3>
      </div>
      <div className="mt-3 space-y-3 text-ink/80 leading-relaxed">{children}</div>
    </article>
  );
}

const ANTIPATTERNS = [
  {
    title: "Skipping the design plan and going straight to sscc new",
    body: "Generic, lifeless listings. The plan is the cheapest place to iterate.",
  },
  {
    title: "Hallucinating bezel ids or font names",
    body: "Always read sscc catalog bezels --json and sscc catalog fonts --json first.",
  },
  {
    title: "Calling sscc layer add background --source",
    body: "It's silently dropped. Use sscc layer set --source on the auto-created bg layer instead.",
  },
  {
    title: "Trusting sscc validate alone",
    body: "It only checks JSON shape. Run the verify.sh script from the create-screenshot-file skill before rendering.",
  },
  {
    title: "Telling the user 'opened it for you' without sampling the audit PNGs",
    body: "The agent must read at least one rendered PNG per platform — that's the only way to catch font fallbacks, width-induced wrap, and decoration-z-order bugs.",
  },
  {
    title: "Letting the agent rebuild the entire bundle for a one-panel fix",
    body: "sscc export --composition <uuid> renders just the panel you edited.",
  },
  {
    title: "Using <br/> for line breaks in --content",
    body: "Renders as literal characters. Use \\n inside double-quoted bash strings.",
  },
  {
    title: "Passing --opaque on a bundle that has transparent decorations",
    body: "Renders the alpha regions as a gray checkerboard. Drop --opaque for those bundles.",
  },
];
