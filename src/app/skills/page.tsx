import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Drop-in skill files for Cursor and Claude Code that teach an AI agent how to author screenshot files, recreate App Store listings, and read the .screenshot format.",
};

const skills = [
  {
    id: "create-screenshot-file",
    title: "create-screenshot-file",
    tag: "planner",
    summary:
      "12-step workflow from app pitch to ASC-ready PNGs. Three editorial gates (discovery, design plan, copy approval), then composition, audit, and export. The skill the agent should reach for first.",
    use: [
      "User says: 'create App Store screenshots for my app'",
      "User says: 'recreate this app's listing for my app'",
      "User says: 'refresh my listing — here are the new captures'",
    ],
  },
  {
    id: "template-author",
    title: "template-author",
    tag: "bundled templates",
    summary:
      "Add or edit reusable bundled templates that ship inside the Mac app. Includes scripts to fetch every screenshot from any apps.apple.com URL across iPhone, iPad, and Mac in one call.",
    use: [
      "User says: 'design a template that looks like X'",
      "User says: 'recreate this App Store listing as a template'",
      "User says: 'generate a background image for this template'",
    ],
  },
  {
    id: "screenshot-format",
    title: "screenshot-format",
    tag: "reference",
    summary:
      "Field-by-field schema for the .screenshot package — JSON manifest, per-platform composition lists, layer schema, asset packaging, export pixel sizes, bezel catalog. Pure reference; agents read this when they're hand-writing JSON or debugging a save/load issue.",
    use: [
      "Agent is hand-writing a .screenshot file or test fixture",
      "Agent is writing a parser/exporter in another language",
      "Debugging serialization or asset rehydration",
    ],
  },
];

export default function SkillsPage() {
  return (
    <div className="container-page py-16">
      <header className="max-w-3xl">
        <p className="pill mb-4">Agent skills</p>
        <h1 className="h1">Skills your agent can actually follow.</h1>
        <p className="lede mt-4">
          A <em>skill</em> is a single Markdown file (
          <code className="font-mono">SKILL.md</code>) with YAML frontmatter that
          tells your AI agent <em>when</em> to use it and <em>how</em>. We ship
          three so any agent that supports the spec — Cursor, Claude Code, or
          your own — can author <code className="font-mono">.screenshot</code>{" "}
          documents the way our team does internally.
        </p>
      </header>

      {/* What is a skill */}
      <section className="mt-12 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="h2">What a skill is</h2>
          <p className="mt-3 text-ink/80 leading-relaxed">
            Skills are the unit of <em>procedural</em> knowledge for an AI
            agent. Where rules describe always-on conventions (lint settings,
            naming policies), a skill describes a workflow the agent should
            follow when a specific situation comes up — &ldquo;when the user
            asks for App Store screenshots, do these 12 steps in this order.&rdquo;
          </p>
          <p className="mt-4 text-ink/80 leading-relaxed">
            A skill file is plain Markdown. The YAML frontmatter has two fields
            the agent reads: <code className="font-mono">name</code> and{" "}
            <code className="font-mono">description</code>. The description
            tells the agent <em>when</em> to fire the skill (it&rsquo;s prompted
            to match the user&rsquo;s request against the description); the body is
            the actual procedure. Agents support optional supporting files in a{" "}
            <code className="font-mono">references/</code> or{" "}
            <code className="font-mono">workflows/</code> subdirectory that the
            skill body links to.
          </p>
          <p className="mt-4 text-ink/80 leading-relaxed">
            Every skill below is a real file from our repo, used unchanged by
            our internal team. None of them require an API key or any runtime —
            they&rsquo;re Markdown.
          </p>
        </div>
        <div>
          <CodeBlock filename="anatomy of a SKILL.md" language="markdown">
            {`---
name: create-screenshot-file
description: |
  Compose a .screenshot document for an app's App
  Store listing using the sscc CLI. Use when the
  user asks to create App Store screenshots,
  recreate a competitor's listing, or ship
  marketing screenshots for any Apple app.
---

# Create a \`.screenshot\` file

## Core principle
Screenshots are advertisements, not docs.

## Workflow
### Step 1 — Ask the user these questions
...
### Step 2 — Deconstruct any reference listing
...`}
          </CodeBlock>
        </div>
      </section>

      {/* Install */}
      <section className="mt-16">
        <h2 className="h2">Install a skill</h2>
        <p className="mt-3 max-w-2xl text-ink/80 leading-relaxed">
          Skills live in either a workspace folder (
          <code className="font-mono">.cursor/skills/</code> for Cursor,{" "}
          <code className="font-mono">.claude/skills/</code> for Claude Code) or
          a user-global folder (
          <code className="font-mono">~/.cursor/skills/</code> or{" "}
          <code className="font-mono">~/.claude/skills/</code>). Install
          per-project for portability or globally so every project gets it.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div>
            <h3 className="h3">Per-project (recommended)</h3>
            <CodeBlock language="bash">
              {`SKILL=create-screenshot-file
DEST=.cursor/skills           # or .claude/skills
mkdir -p "$DEST/$SKILL"

curl -L "https://raw.githubusercontent.com/luigiinred/screenshotcomposer-website/main/skills/$SKILL/SKILL.md" \\
  -o "$DEST/$SKILL/SKILL.md"

# Pull the references/ folder too if you want the full skill.
curl -L "https://github.com/luigiinred/screenshotcomposer-website/raw/main/skills/$SKILL.tar.gz" \\
  | tar -xz -C "$DEST"`}
            </CodeBlock>
          </div>
          <div>
            <h3 className="h3">Global (every project)</h3>
            <CodeBlock language="bash">
              {`SKILL=create-screenshot-file
DEST=~/.cursor/skills           # or ~/.claude/skills
mkdir -p "$DEST"

curl -L "https://github.com/luigiinred/screenshotcomposer-website/raw/main/skills/$SKILL.tar.gz" \\
  | tar -xz -C "$DEST"`}
            </CodeBlock>
          </div>
        </div>

        <p className="mt-6 text-ink/70 text-sm">
          After installing, restart your agent (or run a refresh command if your
          tool supports one). Then ask:{" "}
          <em>&ldquo;Use the create-screenshot-file skill to design a listing
          for MyApp.&rdquo;</em> The agent will read the skill on its own.
        </p>
      </section>

      {/* The three skills */}
      <section className="mt-16 space-y-12">
        <h2 className="h2">The skills</h2>
        {skills.map((s) => (
          <article
            key={s.id}
            id={s.id}
            className="scroll-mt-24 rounded-2xl border border-ink/10 bg-white p-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill">{s.tag}</span>
              <span className="pill">SKILL.md</span>
            </div>
            <h3 className="h2 mt-4 font-mono">{s.title}</h3>
            <p className="mt-3 text-ink/80 leading-relaxed">{s.summary}</p>

            <h4 className="mt-6 text-sm font-semibold uppercase tracking-wider text-ink/50">
              Use it when
            </h4>
            <ul className="mt-2 space-y-1.5 text-ink/80">
              {s.use.map((u) => (
                <li key={u} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent" />
                  <span>{u}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="btn-primary"
                href={`https://raw.githubusercontent.com/luigiinred/screenshotcomposer-website/main/skills/${s.id}/SKILL.md`}
              >
                View raw SKILL.md
              </a>
              <a
                className="btn-ghost"
                href={`https://github.com/luigiinred/screenshotcomposer-website/tree/main/skills/${s.id}`}
              >
                Browse on GitHub
              </a>
              <a
                className="btn-ghost"
                href={`https://github.com/luigiinred/screenshotcomposer-website/raw/main/skills/${s.id}.tar.gz`}
              >
                Download .tar.gz
              </a>
            </div>
          </article>
        ))}
      </section>

      {/* When to use which skill */}
      <section className="mt-16">
        <h2 className="h2">Which skill should the agent use?</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ink/5 text-left">
                <th className="px-4 py-3 font-semibold">If the user wants…</th>
                <th className="px-4 py-3 font-semibold">Use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              <tr>
                <td className="px-4 py-3">
                  A one-off <code className="font-mono">.screenshot</code> file
                  for a specific app
                </td>
                <td className="px-4 py-3 font-mono">create-screenshot-file</td>
              </tr>
              <tr>
                <td className="px-4 py-3">
                  A reusable bundled template that ships inside the Mac app
                </td>
                <td className="px-4 py-3 font-mono">template-author</td>
              </tr>
              <tr>
                <td className="px-4 py-3">
                  To recreate a competitor&rsquo;s listing as a one-off file
                </td>
                <td className="px-4 py-3 font-mono">
                  create-screenshot-file <span className="text-ink/40">+ template-author scripts</span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3">
                  To recreate a competitor&rsquo;s listing as a reusable template
                </td>
                <td className="px-4 py-3 font-mono">template-author</td>
              </tr>
              <tr>
                <td className="px-4 py-3">
                  To hand-write a .screenshot JSON file (test fixture, demo
                  content, port to another tool)
                </td>
                <td className="px-4 py-3 font-mono">screenshot-format</td>
              </tr>
              <tr>
                <td className="px-4 py-3">
                  Tips for driving any of this with an AI agent
                </td>
                <td className="px-4 py-3">
                  <Link className="font-semibold text-accent" href="/ai">
                    AI workflow page →
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
