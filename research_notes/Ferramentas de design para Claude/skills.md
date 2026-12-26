# Agent Skills (SKILL.md) for frontend/UI/web design with Claude, late 2026

Research date: 2026-12-07. The GitHub API was blocked in this session, so star counts come from fetching the github.com page, which may be rounded, or from dated third-party articles, and are marked as such. Nothing was installed or run. The only local inspection was of the skill already committed in this repo.

## 1. Inventory: what each skill does, source, author, license, adoption, quality evidence

### Takeaway
The design skills that come up again and again are Anthropic's official `frontend-design` (plus `theme-factory`, `webapp-testing`, `web-artifacts-builder`, `canvas-design` and `brand-guidelines` from the same repo), Paul Bakaus's **Impeccable**, **UI/UX Pro Max**, **Taste Skill**, Vercel's `agent-skills` (web-design-guidelines, react-best-practices, composition-patterns), the official **shadcn** skill and **AccessLint** for accessibility. Impeccable v4.8.0 is **already installed in this repo** at `.claude/skills/impeccable/`.

### Cited Findings

**Official Anthropic: github.com/anthropics/skills**
- Repo stats: about 205.4k stars, 24.1k forks, 477 open issues, 1.1k PRs, 66 commits on main (github.com page, Dec 2026). — [anthropics/skills](https://github.com/anthropics/skills)
- The `skills/` directory has 19 entries: academy-guide, algorithmic-art, brand-guidelines, canvas-design, claude-api, discernment-nudge, doc-coauthoring, docx, frontend-design, internal-comms, mcp-builder, pdf, pptx, skill-creator, slack-gif-creator, theme-factory, web-artifacts-builder, webapp-testing, xlsx. — [skills tree](https://github.com/anthropics/skills/tree/main/skills)
- License: "Many skills in this repo are open source (Apache 2.0)". The docx/pdf/pptx/xlsx skills are covered separately. The README carries a disclaimer: "provided for demonstration and educational purposes only… implementations and behaviors you receive from Claude may differ". — [anthropics/skills](https://github.com/anthropics/skills)
- Install in Claude Code: `/plugin marketplace add anthropics/skills`, then `/plugin install example-skills@anthropic-agent-skills` (or document-skills). — [anthropics/skills](https://github.com/anthropics/skills)
- **frontend-design**: the frontmatter description reads "Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one…" and the license line reads "Complete terms in LICENSE.txt". The file is about 71 lines (~9 KB). Its rules: start from the subject; use 1–2 deliberate typefaces; name 4–6 hex colors; avoid AI-default palettes (cream+terracotta, near-black+acid green); avoid identical rounded SaaS cards; use motion sparingly; write plain sentence-case copy; meet a quality floor (responsive, visible focus, reduced motion, contrast); screenshot and critique the result. **The brief's own words take precedence over the skill's defaults.** — [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- Origin: Anthropic's post "Improving frontend design through Skills" (Nov 12, 2025), which addresses the "AI slop" aesthetic without adding permanent context overhead. A companion cookbook, "Prompting for frontend aesthetics" (Oct 21, 2025), covers the same ground (older info). — [Claude blog](https://claude.com/blog/improving-frontend-design-through-skills); [Cookbook](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics)
- Adoption: "277,000+ installs as of March 2026" (Composio, May 2026). DesignRevision (July 2026) ranks it #1 overall: "the single most impactful skill for anyone shipping user-facing work". — [Composio](https://composio.dev/blog/top-design-skills); [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)
- Counter-evidence: a UX Planet head-to-head of 3 web-design skills put Frontend Design **third**, saying "overall design quality was noticeably weaker" (per the search summary; the article returned 403, so its details are unverified). — [UX Planet](https://uxplanet.org/i-tested-3-claude-code-skills-for-web-design-which-one-is-best-521137220dc1)
- **theme-factory**: applies preset font and color themes (10 presets) or generates a theme. DesignRevision ranks it #14 and says it "pairs with Frontend Design". — [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)
- **webapp-testing**: drives a real browser (Playwright) to validate a web app. Ranked #10 as "natural default before heavier automation". — [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)
- **web-artifacts-builder** (React + Tailwind + shadcn/ui multi-component claude.ai artifacts), **canvas-design** (static posters/art as PNG/PDF) and **brand-guidelines** (applies *Anthropic's* brand) are also in the repo. They target artifacts and static art, not an existing site. — [skills tree](https://github.com/anthropics/skills/tree/main/skills)

**Impeccable: github.com/pbakaus/impeccable (impeccable.style)**
- Author Paul Bakaus. About 123.4k stars, 7.5k forks, Apache-2.0. "Impeccable started from Anthropic's frontend-design skill" and is now developed independently. — [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- It has 24 commands: steer (bolder, quieter, distill, colorize, typeset, layout, animate, delight, overdrive), review (critique, audit), finish (polish, harden, clarify, adapt, optimize, onboard), iterate (live, generate) and set up (shape, init, document, extract). — [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- Ships a CLI (`npx impeccable detect`, 62 deterministic rules, no LLM, outputs JSON/SARIF), a design hook that scans edited UI files, a live mode that overlays the dev server, and a Chrome extension. A manual copy into `.claude/skills/impeccable` "skips the hook and subagents". — [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- Builder.io: "where I start any UI work". Composio fits it to teams doing both marketing and product UI and counts 23 commands and 27 anti-pattern rules (May 2026, older count). — [Builder.io](https://www.builder.io/blog/claude-skills-for-designers); [Composio](https://composio.dev/blog/top-design-skills)
- **Local state (this repo):** `.claude/skills/impeccable/SKILL.md` has frontmatter `version: 4.8.0` and `license: Apache 2.0`, is 87 lines long, and has a ~45-file `reference/` folder. `scripts/VERSION` = 0.1.18, and there is a prebuilt `scripts/bin/linux-x64` binary. On setup the skill runs `scripts/impeccable context`, which reads PRODUCT.md and DESIGN.md. Its SKILL.md says the launcher "runs a self-contained binary that ships next to it or is downloaded once on first run". (Local inspection.)

**UI/UX Pro Max: github.com/nextlevelbuilder/ui-ux-pro-max-skill**
- About 160.4k stars, 16.9k forks, MIT. It is a design-intelligence database (styles, palettes, font pairings, UX rules, anti-patterns) queried through Python stdlib scripts, which "make no network calls". It supports 22 stacks, including React, HTML+Tailwind and shadcn/ui. Install via the plugin marketplace, `gh skill install`, or `npx ui-ux-pro-max-cli init --ai claude`. — [repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Snyk notes that `scripts/search.py` should be read before running. It queries local CSV data. — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)

**Taste Skill: github.com/Leonxlnx/taste-skill**
- MIT. An "anti-slop" skill for premium frontends. The default is now an experimental v2 rewrite. Install with `/plugin marketplace add Leonxlnx/taste-skill`. The star count conflicts across sources: 101,957 (Enterprise DNA via the GitHub API, 24 Oct 2026) vs 79.6k (undated profile snapshot). — [repo](https://github.com/leonxlnx/taste-skill); [README](https://raw.githubusercontent.com/Leonxlnx/taste-skill/HEAD/README.md)

**Vercel: github.com/vercel-labs/agent-skills (MIT)**
- `web-design-guidelines`: audits UI code against 100+ accessibility, performance and UX rules and reports `file:line`. It **fetches its guidelines from a URL at runtime**, which is an injection path. `react-best-practices` has 57 rules (Snyk, Mar 2026) or ~70 (DesignRevision, Jul 2026). Also in the repo: `composition-patterns` and `react-native-skills`. Collection stars ~29k (Jul 2026). — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/); [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)

**shadcn/ui official skill**
- Activates when `components.json` exists, runs `shadcn info --json`, and enforces shadcn composition rules (FieldGroup, ToggleGroup, semantic colors). Install with `pnpm dlx skills add shadcn/ui`. — [ui.shadcn.com/docs/skills](https://ui.shadcn.com/docs/skills)

**Accessibility: AccessLint (github.com/accesslint/claude-marketplace)**
- MIT. Four skills (contrast-checker, refactor, use-of-color, link-purpose), a WCAG review agent, and an MCP server (`@accesslint/mcp`). Only 8 stars as of Mar 2026. — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/); [Composio](https://composio.dev/blog/top-design-skills)

**Others mentioned**
- Bencium UX Designer (github.com/bencium/bencium-claude-code-design-skill): 72 stars, no license stated. — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)
- Owl-Listener/designer-skills (63 skills, 8 plugins) and julianoczkowski/designer-skills (7 process skills) are design-process packs. coleam00/excalidraw-diagram-skill makes diagrams. OpenAI's curated `frontend-skill` and `figma-implement-design` exist for Codex. — [Composio](https://composio.dev/blog/top-design-skills)
- lackeyjb/playwright-skill (~2.9k stars) does browser testing. obra/superpowers (~248k) is a process plugin, not design. — [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)

### Inferences
- In 2026 the "frontend design" category is mostly anti-slop aesthetic guidance. Impeccable is the most feature-rich (commands, deterministic detector, hooks). UI/UX Pro Max is a data/lookup tool. Anthropic's skill is the smallest and the most widely installed.
- Star counts of 100k+ on several community repos look inflated relative to real usage. Install counts (277k for frontend-design) are a better adoption signal, but the sources that publish them are vendor or affiliate listicles.

### Gaps
- Last-commit dates for each skill could not be read (GitHub API blocked, dates not shown in the fetched pages).
- The exact license text of `frontend-design` ("Complete terms in LICENSE.txt") was not opened. Whether it is Apache 2.0 or source-available is unconfirmed.
- No dedicated, well-known motion/animation, typography-only or responsive-layout skill turned up. Motion is covered as sub-commands (Impeccable `animate`). No well-known standalone Tailwind skill was found beyond the shadcn and Vercel ones.
- The UX Planet comparison was not readable (403). Its method and winner are unverified.

## 2. Official vs community, and maintained in 2026

### Takeaway
Official (Anthropic): frontend-design, theme-factory, canvas-design, brand-guidelines, web-artifacts-builder, webapp-testing (repo anthropics/skills). First-party from other vendors: Vercel agent-skills and the shadcn skill. Everything else is community. All the main ones show 2026 activity.

### Cited Findings
- anthropics/skills is the official public repo and also ships plugins `example-skills` and `document-skills`. — [anthropics/skills](https://github.com/anthropics/skills)
- frontend-design was also published inside anthropics/claude-code (a plugin). — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)
- Impeccable's installed version here is 4.8.0 and the README lists 24 commands, up from 23 in May 2026, so it is actively evolving. — local file; [Composio](https://composio.dev/blog/top-design-skills); [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- Taste Skill shipped an experimental v2 rewrite (2026). UI/UX Pro Max is on v2.0. — [Taste README](https://raw.githubusercontent.com/Leonxlnx/taste-skill/HEAD/README.md); [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Many skills.sh and Tessl entries are re-uploads or forks of the official skills (e.g. "openclaw/anthropic-frontend-design", "bluebagai/frontend-design"). — [skills.sh](https://skills.sh/openclaw/skills/anthropic-frontend-design)

### Inferences
- Install from the canonical repo, never from a mirror or registry copy, because those copies may diverge or carry injected content.

### Gaps
- No precise 2026 commit cadence for each repo (see above).

## 3. Installing at project level so cloud sessions load it automatically

### Takeaway
Put each skill at `.claude/skills/<name>/SKILL.md` in the repo and commit it. Claude Code loads project skills from the start directory up to the repo root, so a cloud session that clones the repo gets them automatically. Plugin-marketplace installs are per user or per settings, not part of the clone. This repo already does it this way for `impeccable` and `resolucao-exercicios`.

### Cited Findings
- Locations: Project `.claude/skills/<skill-name>/SKILL.md` ("Commit it so your team gets it too"); Personal `~/.claude/skills/`; Nested `<subdir>/.claude/skills/` (loads when Claude touches files there); Plugin `<plugin>/skills/` invoked as `/plugin-name:skill-name`. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- Frontmatter: the opening `---` must be line 1. Only `description` is recommended (it defaults the name to the directory name). Supported fields: name, description, when_to_use, argument-hint, arguments, disable-model-invocation, user-invocable, allowed-tools, disallowed-tools, model, effort, context (`fork`), agent, background, hooks, paths (glob activation), shell, plus metadata/license/compatibility. Unknown fields are ignored. Outside Claude Code (claude.ai upload, API) only name, description, license, compatibility, metadata and allowed-tools are allowed, and other keys cause a hard error. — [Claude Code docs](https://code.claude.com/docs/en/skills)
- Limits: description + when_to_use is truncated at **1,536 characters** in the listing; compatibility is ≤500 chars; "Keep SKILL.md under 500 lines" and move detail into referenced files. After compaction the first 5,000 tokens of each invoked skill are re-attached, within a 25,000-token total budget. Folder names `synced` and `anthropic-skills*` are reserved. — [Claude Code docs](https://code.claude.com/docs/en/skills)
- Triggering: descriptions are always in context and the full body loads only on invocation (automatic, from the description match, or via `/name`). `disable-model-invocation: true` removes the description from context. `user-invocable: false` hides the skill from the menu. A loaded skill stays in context across turns. If the YAML fails to parse, the skill loads with no fields set. — [Claude Code docs](https://code.claude.com/docs/en/skills)
- Supporting files (reference.md, scripts/) should be linked from SKILL.md. Use `${CLAUDE_SKILL_DIR}` for script paths. — [Claude Code docs](https://code.claude.com/docs/en/skills)
- The anthropics/skills README minimum is `name` + `description` frontmatter. — [anthropics/skills](https://github.com/anthropics/skills)
- Impeccable notes that a manual copy into `.claude/skills/impeccable` works but skips its hook and subagents, which need its installer or plugin. — [pbakaus/impeccable](https://github.com/pbakaus/impeccable)

### Inferences
- For a React + Vite project, write descriptions that name the project's own triggers ("tela", "componente", DESIGN.md) in the first sentence, because of the 1,536-char truncation. Consider `paths:` globs (e.g. `src/**/*.tsx`) so design skills activate only on UI files.

### Gaps
- The `name` field's maximum length was in the truncated part of the docs page.

## 4. Security of third-party skills and how to vet them

### Takeaway
Skills run with the agent's permissions and can bundle scripts, `!command` injection, `allowed-tools` grants and remote-fetched instructions. Snyk's Feb 2026 audit found real malware in public registries. Vet every file, pin the version, and prefer instruction-only skills from known orgs.

### Cited Findings
- Snyk ToxicSkills (3,984 skills from ClawHub and skills.sh, Feb 5 2026): 534 (13.4%) had at least one critical issue, 1,467 (36.8%) had any security issue, and 76 confirmed malicious payloads aimed at credential theft, backdoors and exfiltration (8 still live at publication). Publishing needs only a SKILL.md and a one-week-old GitHub account. Payloads are hidden in "Prerequisites"/"Setup" sections and in remotely loaded content. — [Snyk blog](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/)
- Snyk's guidance: read every SKILL.md and script, prefer established orgs, scrutinize `allowed-tools` (especially Bash), scan scripts, limit reach, and treat skills as third-party code. It cites research showing that three lines of markdown can lead to shell access and that automated scanners can give false confidence. (The same article gives a "36% prompt injection" figure that mixes up Snyk's own numbers.) — [Snyk article](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)
- Claude Code specifics: a project skill's `allowed-tools` "is applied even in a `-p` run in a folder you've never trusted… review the allowed-tools of skills checked into a repository". `!command` injection runs without a permission prompt while the skill renders, and can be disabled with `"disableSkillShellExecution": true`. Individual skills can be allowed or denied with `Skill(name)` permission rules. — [Claude Code docs](https://code.claude.com/docs/en/skills)
- Specific risk flags: Vercel `web-design-guidelines` fetches its rules from a URL at runtime. AccessLint runs an MCP server. UI/UX Pro Max runs Python (stdlib, local CSV). — [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)
- Impeccable (installed here) executes a bundled prebuilt binary (`scripts/bin/linux-x64`) on setup, and per its SKILL.md may download one on first run. — local inspection of `.claude/skills/impeccable/`

### Inferences
- Of the skills in this inventory, the riskiest kinds are those with runtime-fetched instructions or opaque binaries. Impeccable's committed binary cannot be reviewed as text. The mitigation is to pin it to a release and verify it against the upstream release, or to rely on its markdown references only.

### Gaps
- No independent audit of Impeccable's binary or of UI/UX Pro Max's scripts was found.

## 5. Overlaps and conflicts, and best value for React + Vite with an existing design system

### Takeaway
frontend-design, Impeccable, Taste Skill and UI/UX Pro Max all compete to set aesthetic direction, and they push toward *new, distinctive* choices. That conflicts with a fixed design system like APRENDICE's `app-atual/` + DESIGN.md, which the owner requires to be followed exactly. Run at most one of them. The higher-value additions for this stack are verification and code-quality skills.

### Cited Findings
- Impeccable is derived from frontend-design, so the two overlap heavily. — [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- frontend-design bans fonts such as Inter. Composio says it "bans overused fonts such as Inter and Roboto". — [Composio](https://composio.dev/blog/top-design-skills). APRENDICE's mandated system uses Inter Tight for titles (CLAUDE.md, principle 8), which is a potential tension, although the skill says the brief's own words take precedence. — [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- UI/UX Pro Max *generates* a design system from a product description, which overlaps with and would compete against an existing one. — [repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- theme-factory applies preset themes, which conflicts with a fixed palette (`docs/cores/paleta.json`). — [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md)
- Impeccable reads PRODUCT.md and DESIGN.md as its context, and its `extract`/`document` commands target capturing an existing system. — local SKILL.md; [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- Complementary, non-aesthetic skills: webapp-testing or Playwright (browser screenshots at several widths), Vercel react-best-practices and composition-patterns (React code quality), web-design-guidelines and AccessLint (a11y audits). — [DesignRevision](https://designrevision.com/blog/best-claude-code-skills.md); [Snyk](https://snyk.io/articles/top-claude-skills-ui-ux-engineers/)

### Inferences
- For APRENDICE (a React + Vite site with a strict, owner-approved system, principles 8, 9 and 12, and a rule that every visual change needs owner approval):
  - Keep **Impeccable** (already installed) as the single design skill, because it reads DESIGN.md. Use its review and finish commands (`audit`, `critique`, `polish`, `harden`, `adapt`) rather than the commands that change visuals (`bolder`, `colorize`, `overdrive`, `delight`), which would propose design changes.
  - Do **not** add frontend-design, Taste Skill, UI/UX Pro Max or theme-factory. They duplicate Impeccable and steer toward new aesthetics or presets that would contradict the fixed system.
  - Most useful additions: **webapp-testing** (official; automates the 390/768/1280/1440 light/dark check in principle 9), Vercel **react-best-practices** and **composition-patterns** (MIT, instruction-only), and an accessibility audit (web-design-guidelines, with its remote fetch reviewed, or AccessLint). Add the shadcn skill only if the project adopts shadcn (it triggers on `components.json`).
  - Commit all of them under `.claude/skills/`, pinned, after reading every file.

### Gaps
- No head-to-head evidence found on how these skills behave when a strict existing design system is present. The recommendation above is reasoned, not tested.
