# Claude Code plugins, subagents, hooks and workflows for UI/UX and visual QA (as of Dec 2026)

Context note (local, not a web source): the APRENDICE repo already has `impeccable` vendored at `.claude/skills/impeccable/` plus four `impeccable-*` agents in `.claude/agents/`; `.claude/settings.json` has only `permissions` (no `enabledPlugins`, no `extraKnownMarketplaces`, no hooks). Checked 2026-12-07.

## Which plugins/marketplaces exist, who maintains them, license, adoption, and how to enable them at project level (incl. cloud sessions)

### Takeaway
Anthropic runs two general marketplaces (`claude-plugins-official`, auto-added; `claude-community`, opt-in) plus topic marketplaces; the flagship design plugin is Anthropic's `frontend-design` (1.13M installs, a single SKILL.md). Project-level enablement via `.claude/settings.json` `enabledPlugins` + `extraKnownMarketplaces` works for local clones after workspace trust, but **Anthropic-hosted cloud sessions do NOT add marketplaces declared in the repo**; for cloud, either add the plugin to the claude.ai account (claude.ai/customize/plugins) or commit the plugin's skills/agents directly into the repo's `.claude/` (which is what APRENDICE already does with impeccable).

### Cited Findings
**Marketplaces**
- Anthropic publishes two general marketplaces: official (`anthropics/claude-plugins-official`, name `claude-plugins-official`: "Plugins Anthropic maintains, plus plugins from partners and other authors") and community (`anthropics/claude-plugins-community`, name `claude-community`: "Third-party plugins that their authors submitted to Anthropic"). Official is added automatically the first time an interactive terminal session starts; community must be added with `/plugin marketplace add anthropics/claude-plugins-community`. Topic marketplaces also exist (`anthropics/skills`, `anthropics/knowledge-work-plugins`). — [Anthropic's marketplaces (docs)](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- "Most of what [official] lists comes from partners and other authors rather than from Anthropic"; Anthropic maintains a smaller set (e.g. `commit-commands`, `code-review`, `feature-dev`, LSP plugins). Claude Marketplace web catalog shows install counts and marks some plugins "Anthropic verified". — [same](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- "Anthropic doesn't review third-party marketplaces." — [same](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- The old `claude-code-plugins` marketplace inside `anthropics/claude-code` is **deprecated**; skip tutorials that run `/plugin marketplace add anthropics/claude-code` (older blog posts from 2025 often do). — [same](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- `anthropics/claude-plugins-official` repo: Apache-2.0 at repo level ("check each plugin's own LICENSE"), ~49.4k stars, 5.2k forks; `/plugins` = Anthropic-maintained, `/external_plugins` = older third-party submissions; new third-party submissions go via claude.ai/directory/manage; Anthropic "does not control what MCP servers, files, or software plugins include" and cannot verify them. — [GitHub repo](https://github.com/anthropics/claude-plugins-official)
- Official-marketplace plugins auto-update by default; community and third-party marketplaces have auto-update off by default. — [Install plugins (docs)](https://code.claude.com/docs/en/plugins/install)
- The plugin detail pane (official marketplace) shows "Context cost": tokens added every turn vs when invoked; `claude plugin details <name>` shows `Always-on` tokens; `/plugin` lists "Not used recently" plugins. — [Install plugins](https://code.claude.com/docs/en/plugins/install)
- Plugins can bundle commands, agents, skills, hooks, MCP and LSP servers; manifest at `.claude-plugin/plugin.json`. — [Install plugins](https://code.claude.com/docs/en/plugins/install); [official repo](https://github.com/anthropics/claude-plugins-official)

**frontend-design (Anthropic)**
- Marketplace listing: author Anthropic, "Anthropic verified", **1,134,112 installs**, "Frontend design skill for UI/UX implementation", activates automatically on frontend requests. — [Claude Marketplace](https://claude.com/marketplace/plugins/frontend-design)
- It is a single skill, no commands/agents/hooks. — [DeepWiki analysis](https://deepwiki.com/anthropics/claude-code/4.6-frontend-design-plugin); [Thomas Wiegold blog](https://thomas-wiegold.com/blog/claude-code-frontend-design-plugin/)
- Origin: Anthropic post "Improving frontend design through Skills" (12 Nov 2025, older) explains "distributional convergence": unguided landing pages converge to Inter, purple gradients on white, minimal animation. — [claude.com blog](https://claude.com/blog/improving-frontend-design-through-skills)
- Rewrite (commit `423563cf`, "June 18", v1.1.0): replaced "Pick an extreme… Don't hold back" with "one real aesthetic risk you can justify" / "Spend your boldness in one place"; added a 5-step loop ending in screenshot-and-critique. — [DEV, Ken Imoto](https://dev.to/kenimo49/anthropic-rewrote-frontend-design-skill-3-ai-design-cliches-named-with-hex-codes-22m4) (third-party; consistent with the current SKILL.md below)
- Current SKILL.md (fetched 2026-12-07 from claude-plugins-official) names five AI-design clusters to avoid as defaults: (1) warm cream bg near #F4F1EA + high-contrast serif + terracotta accent near #D97757; (2) near-black bg + single acid-green/vermilion accent; (3) broadsheet hairline rules, zero radius, dense columns; (4) "SaaS-card kit" (identical rounded cards, same rgba(0,0,0,.1) shadow, gradient washes); (5) template chrome (ALL-CAPS eyebrows, "A · B · C" meta strings, "WORD — fragment", #0B0B0B/#111 as black, monospace data labels, "→" on buttons). Also bans: accenting a single word in a headline, all-caps labels, numbered 01/02/03 markers when content isn't a sequence, fade-and-slide-up on every section. Crucially: "Where the brief pins down a visual direction, follow it exactly — the brief's own words always win." Process: token plan (4–6 hex, type roles, ASCII wireframes) → review plan against brief → build → screenshot self-critique ("a picture is worth 1000 tokens"); quality floor: responsive, visible focus, reduced motion, accessible. License: "Complete terms in LICENSE.txt". — [SKILL.md (raw)](https://raw.githubusercontent.com/anthropics/claude-plugins-official/main/plugins/frontend-design/skills/frontend-design/SKILL.md)
- Many forks/mirrors of frontend-design exist on skills.sh / claudepluginhub (udecode/plate, composiohq, etc.); provenance varies. — [skills.sh listing](https://www.skills.sh/anthropics/claude-plugins-official/frontend-design); [Tessl mirror](https://tessl.io/registry/skills/github/udecode/plate/frontend-design)

**Impeccable (community, Paul Bakaus)**
- Open-source design-skill system, Apache 2.0, began as an extension of Anthropic's frontend-design; ~23–24 commands (/audit, /polish, /typeset…) and a detector with ~62 rules; install `npx skills add pbakaus/impeccable` or via plugin marketplace then `/impeccable init`. Counts differ by version. — [impeccable README (npm 2.3.2)](https://cdn.jsdelivr.net/npm/impeccable@2.3.2/README.repo.md); [Tessl registry](https://tessl.io/registry/skills/github/pbakaus/impeccable/impeccable--impeccable)
- Bakaus: "It's never going to be a tool for one-shot design"; "There is no auto, and there will be no auto"; designers are at least half its audience; uses internal routing to save tokens; AI does first 80%, human owns last 20%. — [Latent Space, Richard MacManus (Jul 2026)](https://www.latent.space/p/skill-engineering-design)

**Other design-adjacent integrations**
- Storybook MCP (`npx storybook add @storybook/addon-mcp`, Storybook 10.3+, React) exposes components, usage docs and design tokens to agents; "primarily tested with Claude Code"; docs recommend a CLAUDE.md/AGENTS.md instruction to consult the MCP before using a component — without it Claude wrote bespoke Tailwind instead of design-system components. Chromatic can host Storybook MCP. — [Storybook MCP docs](https://storybook.js.org/docs/ai/mcp/overview); [LogRocket](https://blog.logrocket.com/storybook-mcp-component-libraries/); [Chromatic MCP](https://www.chromatic.com/docs/mcp)

**Project-level enablement (exact mechanics)**
- Project scope writes `enabledPlugins` to committed `.claude/settings.json`; "Committing that entry turns the plugin on for your collaborators but doesn't download it to their machines. Each collaborator also runs `claude plugin install <name>@<marketplace> --scope project` once per clone." Install ID format `<plugin>@<marketplace>`; local scope overrides project which overrides user. — [Install plugins](https://code.claude.com/docs/en/plugins/install)
- `extraKnownMarketplaces` (and `permissions.allow`, most `env`) "apply only after each teammate trusts the folder… Until then they… don't get plugins from a marketplace the file declares." — [Settings (docs)](https://code.claude.com/docs/en/settings)
- **Cloud sessions:** "Marketplaces declared in your repo's `.claude/settings.json`: No, in an Anthropic-hosted environment — The session doesn't add the marketplaces a repository lists under `extraKnownMarketplaces`." Repo `.claude/skills/`, `.claude/agents/`, `.claude/commands/`, `CLAUDE.md`, `.claude/rules/`, and (single-repo session) `.claude/settings.json` hooks/permissions and `.mcp.json` **do** carry over. User-scope plugins do not. "To make your own configuration available in cloud sessions, commit it to the repo." — [Cloud environments (docs)](https://code.claude.com/docs/en/cloud-environments)
- Cloud plugin route: "add it to your claude.ai account at claude.ai/customize/plugins, then start a new session"; on Team/Enterprise an Owner controls this. — [Install plugins, Cloud tab](https://code.claude.com/docs/en/plugins/install)
- Multi-repo cloud session reads only `enabledPlugins`/`extraKnownMarketplaces` from each repo's settings; project "threads" skip repo hooks/permissions/env. — [Settings](https://code.claude.com/docs/en/settings)
- Reserved names: adding a marketplace named `claude-plugins-official` from elsewhere is refused. — [Create a marketplace](https://code.claude.com/docs/en/plugin-marketplaces)

### Inferences
- For APRENDICE (cloud sessions on one repo), the reliable way to ship design tooling to every session is what's already done: vendor skills/agents into `.claude/skills` and `.claude/agents`, and put hooks in `.claude/settings.json`. Adding `enabledPlugins`/`extraKnownMarketplaces` would help local clones only. A plugin from `claude-plugins-official` could also be turned on via the owner's claude.ai account.
- Vendoring third-party skills means no auto-update; someone must re-sync and re-read (licensing: frontend-design has its own LICENSE.txt; impeccable is Apache 2.0, so redistribution with notice is permitted).
- Important tension: frontend-design's cliché #1 (cream bg + serif + warm accent) resembles APRENDICE's "creme fora das matérias" rule. The skill itself says the brief wins, so the owner's DESIGN.md must be loaded as the brief; otherwise the skill may push away from approved design.

### Gaps
- Exact JSON example of `extraKnownMarketplaces` was not captured verbatim (the settings page links to settings-reference); the key name and trust behavior are confirmed.
- No reliable adoption numbers for impeccable (stars/installs) were found in primary sources.
- Did not verify whether a Figma or Playwright plugin is currently listed in claude-plugins-official (repo page didn't list plugins; catalog "changes often").

## Example subagent and hook configurations for design review; pitfalls

### Takeaway
The most-cited design-review subagent is OneRedOak's `design-review` agent (Playwright MCP, 7 phases, 1440/768/375 viewports, Blocker/High/Medium/Nit triage, "problems over prescriptions"). Hooks: Anthropic recommends Stop hooks (exit 2) for must-pass checks and PostToolUse only for fast, deterministic ones; community hooks for odiff/axe exist but are unvetted.

### Cited Findings
**Subagents**
- OneRedOak `claude-code-workflows/design-review/design-review-agent.md`: frontmatter `name: design-review`, `model: sonnet`, tools include Playwright MCP browser tools (navigate, snapshot, click, screenshot, resize, console), Context7, Bash, Read/Edit. Phases: 0 Preparation (diff, preview, 1440x900) → 1 Interaction/user flow → 2 Responsiveness (1440/768/375, no horizontal scroll/overlap) → 3 Visual polish (alignment, spacing, type, color, hierarchy) → 4 Accessibility WCAG 2.1 AA (keyboard, focus, semantics, contrast) → 5 Robustness (overflow, empty/loading/error states) → 6 Code health (component reuse, token usage) → 7 Content & console. Triage: [Blocker], [High-Priority], [Medium-Priority], Nit. Principles: "Live Environment First", "You describe problems and their impact, not technical solutions", screenshots as evidence. — [design-review-agent.md](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md); repo described as from "an AI-native startup" — [SourcePulse](https://www.sourcepulse.org/projects/12217828)
- Variants: gstack design-review (Garry Tan), secondsky design-review skill (prefers Playwright MCP), ai-coding-config design-reviewer. — [Tessl gstack](https://tessl.io/registry/skills/github/garrytan/gstack/design-review); [skills.sh secondsky](https://skills.sh/secondsky/claude-skills/design-review); [claudepluginhub](https://www.claudepluginhub.com/agents/technickai-core-plugins-core/agents/design-reviewer)
- Anthropic best practice: review "by someone who didn't write the code" — `/code-review` runs in a fresh subagent "not swayed by the reasoning that produced the code"; pitfall: "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers…" (they add "skip style" to scope reviewers). Ask for *evidence*: the command output or "the screenshot". `/verify` builds/runs the app and looks at the result. — [Best practices (docs)](https://code.claude.com/docs/en/best-practices)

**Hooks**
- PostToolUse exit 2 does not block (tool already ran) but "Shows stderr to Claude"; Stop exit 2 "Prevents Claude from stopping"; matcher `"Edit|Write"`, narrower via `if` e.g. `"Edit(*.ts)"`; Stop has no matcher; command hook default timeout 600 s; `async: true` runs in background (can't block); `asyncRewake` wakes Claude on exit 2. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- Anthropic: put must-pass checks in a Stop hook; after **8 consecutive blocked stops** Claude Code overrides (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`). "If something has to happen every time, make it a hook… CLAUDE.md is for guidelines"; but "keep the enforced set small… If you ever find yourself at forty of them, most are probably preferences"; `prompt`/`agent` hooks are not deterministic; `onFailure: "block"` if a crashed hook must stop the action. — [Best practices](https://code.claude.com/docs/en/best-practices)
- Repo hooks start running only after workspace trust. — [Best practices](https://code.claude.com/docs/en/best-practices)
- Community examples: PostToolUse screenshot→odiff baseline diff (warns not to put in user/global settings); axe-core scan of HTML after Edit/Write; JSX a11y anti-pattern check. — [heyclau.de visual regression hook](https://heyclau.de/entry/hooks/screenshot-visual-regression); [heyclau.de accessibility checker](https://heyclau.de/entry/hooks/accessibility-checker); [DEV, 9 audit hooks](https://dev.to/raxxostudios/the-9-claude-code-hooks-that-audit-every-file-i-write-29bo)
- Playwright `toHaveScreenshot()` loop: baseline → change → rerun → HTML diff report; agent reads the diff image to judge intent. — [Steve Kinney course lab](https://stevekinney.com/courses/self-testing-ai-agents/lab-wire-visual-regression-into-the-dev-loop); [claudskills playwright-visual-regression](https://claudskills.com/skills/playwright-visual-regression/SKILL.md)

### Inferences
- Pattern that fits the docs: cheap static checks (CSS lint, banned-token grep e.g. raw hex outside tokens, emoji check) in PostToolUse; screenshots at 390/768/1280/1440 × light/dark + axe + pixel diff in a Stop hook or on demand, since PostToolUse fires on every edit and full browser runs are slow.
- The OneRedOak viewports (375) differ from APRENDICE's mandated 390; adapt rather than copy.
- Pitfalls: reviewer over-reporting (scope it to the design system), Stop-hook loops capped at 8, hooks not running before trust, pixel diffs flaky across fonts/antialiasing (use thresholds and fixed fonts).

### Gaps
- No primary-source benchmark of how often design-review subagents catch real issues vs false positives.
- Community hook scripts were not code-reviewed here.

## What practitioners recommend as best workflow for high visual quality / avoiding "AI look"

### Takeaway
Consensus: give the model a concrete brief/design-system (DESIGN.md / tokens / Storybook MCP) because the brief overrides defaults; plan tokens before code; build; screenshot and critique against the target (ideally by a separate reviewer); enforce non-negotiables deterministically; keep a human on taste ("no auto").

### Cited Findings
- Anthropic: Claude "stops when the work looks done"; give it a check, e.g. "A browser screenshot next to the mockup"; paste screenshots of designs into prompts; say "be ambitious: empty and error states… keyboard navigation"; write SPEC.md then build in fresh session; CLAUDE.md under ~200 lines; repeated-ignored rules belong in hooks. — [Best practices](https://code.claude.com/docs/en/best-practices)
- frontend-design process: token plan → self-review vs brief for genericness → build → screenshot critique; "Spend your boldness in one place"; remove one accessory (Chanel). — [SKILL.md](https://raw.githubusercontent.com/anthropics/claude-plugins-official/main/plugins/frontend-design/skills/frontend-design/SKILL.md)
- Distributional convergence explanation (Inter, purple gradients). — [Anthropic blog, Nov 2025](https://claude.com/blog/improving-frontend-design-through-skills)
- Bakaus: steering via precise vocabulary ("bolder", "quieter", "denser" defined as concrete hierarchy/scale changes); "An adjective with nothing behind it is just a nice apostrophe"; truth "somewhere in the middle" between Figma-centric and "loopmaxxing". — [Latent Space](https://www.latent.space/p/skill-engineering-design)
- Storybook: grounding the agent in real components/tokens and instructing it to consult them prevents bespoke one-off styling. — [Storybook MCP docs](https://storybook.js.org/docs/ai/mcp/overview); [LogRocket](https://blog.logrocket.com/storybook-mcp-component-libraries/)
- OneRedOak: "Live Environment First" — evaluate the rendered, interactive UI before reading code. — [design-review-agent.md](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)

### Inferences
- APRENDICE's existing rules (render at 4 widths × 2 themes, separate reviewer agent, approval page before visual change) already match the leading practice; the gap is mainly *automation* (scripted screenshot matrix, pixel diff baseline, axe run) rather than new plugins.

### Gaps
- Did not find Figma's or Vercel's own 2026 guides in this pass; no conference talks captured.

## Which tools are overhyped, redundant, risky, or not worth installing

### Takeaway
Risk is mostly in unreviewed third-party marketplaces/hooks and in stacking overlapping design skills; Playwright MCP's token cost is contested; deprecated marketplaces still appear in tutorials.

### Cited Findings
- Third-party marketplaces are not reviewed by Anthropic; plugins can run hooks and MCP servers — "read the pane before you install". — [Anthropic's marketplaces](https://code.claude.com/docs/en/plugins/anthropic-marketplaces); [Install plugins](https://code.claude.com/docs/en/plugins/install)
- Deprecated `claude-code-plugins` marketplace (anthropics/claude-code). — [Anthropic's marketplaces](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- Playwright CLI vs MCP: Playwright docs rate CLI token cost lower ("skills loaded on demand") vs MCP higher ("tool schemas + snapshots in context"); blogs claim ~4x (114k vs 27k tokens, unverified); Checkly's test found "more or less the same token consumption"; GitHub's gh-aw made its built-in Playwright tool CLI-only (Sep 2026). — [Playwright CLI docs](https://playwright.dev/agent-cli/introduction); [Checkly](https://www.checklyhq.com/blog/mcp-vs-cli-token-efficiency/); [gh-aw blog](https://github.github.com/gh-aw/blog/2026-09-01-why-playwright-cli-replaces-playwright-mcp/); [Shipyard](https://shipyard.build/blog/playwright-mcp-vs-cli/)
- Plugins carry always-on context cost; docs surface "Not used recently" for removal. — [Install plugins](https://code.claude.com/docs/en/plugins/install)
- Over-enforcement: >~40 hooks signals preferences masquerading as rules; reviewers always find something. — [Best practices](https://code.claude.com/docs/en/best-practices)
- Many near-duplicate "frontend-design" forks on skills.sh/claudepluginhub of unclear provenance. — [skills.sh search results e.g.](https://www.skills.sh/composiohq/awesome-claude-plugins/frontend-design)

### Inferences
- Installing frontend-design on top of vendored impeccable (which already derives from it) is largely redundant and could inject the "avoid cream/serif" heuristic against APRENDICE's approved design; if used, it must be subordinate to DESIGN.md.
- Prefer a repo script (Playwright test runner + `toHaveScreenshot` + `@axe-core/playwright`) over a heavy MCP for routine screenshot matrices; reserve interactive MCP/browser for exploratory review.
- Hosted visual-regression SaaS (Percy/Chromatic) likely unnecessary for a static-HTML site without Storybook; local Playwright baselines suffice (inference, not sourced).

### Gaps
- No primary data found on Percy/Chromatic/pixelmatch adoption with Claude Code specifically, nor Lighthouse-in-hook examples from reputable sources.
