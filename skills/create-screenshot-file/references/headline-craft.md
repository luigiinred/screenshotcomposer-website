# Headline craft

Copy is approved **before** layouts are built. Non-negotiable. Bad copy ruins good design and wastes composition work.

## The Iron Rules

1. **One idea per headline.** Never join two things with "and."
2. **Short, common words.** 1–2 syllables dominate. No jargon unless it's domain-specific to the app's audience.
3. **3–5 words per line.** Must read at thumbnail size in the App Store.
4. **Line breaks are intentional.** Control every break. Don't let the renderer decide.

## Three approaches — pick one per panel

| Type | What it does | Example |
|---|---|---|
| **Paint a moment** | Reader pictures themselves doing it. | "Check your coffee without opening the app." |
| **State an outcome** | What their life looks like after they use it. | "A home for every coffee you buy." |
| **Kill a pain** | Name a problem and destroy it. | "Never waste a great bag of coffee." |

Guidance:

- Use **Paint a moment** on Hero (`.home`) panels — they need action energy and reader-identification.
- Use **State an outcome** on Feature (`.feature`) panels — they earn the right to claim craft.
- Use **Kill a pain** sparingly — at most once per set, and only on a Feature or Differentiator panel. Overused, the listing feels defensive.

## What NEVER works

- **Feature lists as headlines.** "Log every item with tags, categories, and notes." Nobody parses a comma list at arm's length.
- **Two ideas joined by "and."** "Track habits and stay motivated." Pick one; or split into two panels.
- **Vague aspirational.** "Every habit, tracked." Could be any app. No specific promise.
- **Marketing buzzwords.** "AI-powered insights," "revolutionary," "seamlessly integrated," "beautifully crafted." Empty.
- **Tool-name leaks.** "Open \<App Name\> and tap…" The reader already knows what they're looking at.
- **Questions to the reader.** "Want to track your coffee?" The App Store isn't a conversation; make the claim.

## Bad → better

| Weak | Better | Why it wins |
|---|---|---|
| Track habits and stay motivated every day. | Keep your streak alive. | One idea. Outcome-first. |
| Organize tasks with AI-powered summaries. | Turn notes into next steps. | Outcome over mechanism; drops the buzzword. |
| Save recipes with tags and favorites. | Find dinner fast. | Sells the benefit, not the UI. |
| Manage budgets and never miss payments. | See where money goes. | Cleaner promise; no dual claim. |
| A powerful task manager for busy professionals. | Your day, on one screen. | Identity + outcome. Drops the "for busy professionals" puffery. |
| Seamlessly sync your notes across all devices. | Your notes, everywhere. | Three words. No "seamlessly." |

## Copy process

1. **Draft 3 options per panel** using the three approaches. Label each option with its approach so the user can see the range.
2. **Read each at arm's length.** If you can't parse it in 1 second, it's too complex — cut a word or rewrite with a different approach.
3. **Check every line is 3–5 words.** Adjust line breaks with explicit `\n` or newlines.
4. **Write all options** into a single markdown table at `DraftTemplates/<slug>/copy.md`. Example shape:

   ```md
   ## Panel 1 — Hero

   | Option | Approach | Headline | Caption |
   |---|---|---|---|
   | A | Paint a moment | "Check your coffee\nwithout opening the app." | Widgets show your next pour. |
   | B | State an outcome | "A home for every\ncoffee you buy." | Tag, rate, and revisit. |
   | C | Kill a pain | "Never waste\na great bag." | Know what to brew next. |
   ```

5. **Present the full table to the user** and ask them to pick one per panel. Do not proceed until they've marked an `approved` column or equivalent in `copy.md`.

## The "one second at arm's length" test

Step back from the screen. Look at the draft headline. Can you parse the message in under a second?

- **Yes** → ship.
- **Almost** → drop a word or tighten the line break.
- **No** → rewrite from scratch with a different approach.

Apply before every layout. Apply again at the QA gate.

## Caption lines (the supporting text)

Captions live **below** the headline and explain the claim in one short sentence. Rules:

- **≤ 10 words.** Ideally 6–8.
- **Active voice.** "Ship every size from one file." — not "Every size can be shipped from one file."
- **No duplication with the headline.** The headline names the outcome; the caption shows the mechanism or adds a concrete proof.
- **No exclamation points.** Ever.
- **No call-to-action verbs.** "Download now" / "Get started" belong on buttons, not captions.

## Reference apps for copy style

Study these listings when stuck:

- **Raycast** — specific, descriptive, one concrete value per slide.
- **Turf** — ultra-simple action verbs, conversational.
- **Mela** — warm, minimal, elegant sign-offs.
- **Notion** — outcome-first, zero jargon despite complex product.
- **Things** — sparse text, device-forward, trusts the craft.

## Localization (when it lands)

If the user asks for localized screenshots:

- **Do not literally translate** headlines. Re-write for the target market.
- **Re-check line breaks per locale.** German / French / Portuguese routinely need 1–2 fewer words per line. Japanese / Korean usually need 1–2 more.
- **For RTL languages** (`ar`, `he`, `fa`, `ur`), mirror asymmetric layouts intentionally — don't just flip the text.
- Apply the **one second test** per locale, not just the source English.
