# Connectors in claude.ai and outside tools for website design, UX and visual quality (December 2026)

Context: APRENDICE is a React 18 + Vite 5 + TypeScript site with Supabase and Vitest, deployed on Vercel (aprendice.vercel.app). It has one owner who approves every visual change. The repo already has `.claude/settings.json`, `.claude/skills/` and `.claude/agents/`, and no `.mcp.json` (checked in `/home/user/aprendice/app/package.json` and `/home/user/aprendice/.claude/settings.json` on 2026-12-07).

Observation from this session (first-hand, not a web source): the Claude Code cloud session that wrote these notes had these account connectors loaded as tools: Figma, Adobe, Vercel, Supabase, Gmail, Google Drive, Claude Docs, WPVibe for WordPress and Three.js 3D Viewer. The repo's committed `.claude/settings.json` already pre-approves three Vercel tools (`create_deployment`, `get_deployment`, `list_deployments`). So in this account, connectors added on claude.ai do reach cloud sessions today.

## Q1: What each connector or tool does for a website design workflow, with source, price, privacy and setup

### Takeaway
The design connectors that matter (Figma, Canva, Adobe, Webflow, Vercel) are remote MCP servers. You connect them once in claude.ai under Customize/Settings > Connectors by signing in with OAuth. The vendor's own plan sets the limits. Figma, for example, allows 200 read calls per day on a paid Full or Dev seat and only 20 per month on View or Collab seats. Most QA tools (Playwright, axe-core, Lighthouse, Style Dictionary) are free, open source and run inside the repo, so no data leaves for a third party.

### Cited Findings

**How connectors work (Anthropic)**
- A connector links Claude to an outside service so Claude can read from it and act in it. To add one, open the Connectors directory (claude.ai/customize/connectors), choose a connector, select "Connect to Claude" and sign in to the service with OAuth. Each listing is labelled "Verified" or "Community". Tool permissions can be set per tool to Always allow, Needs approval or Blocked. — [Claude docs: Get started with connectors](https://claude.com/docs/connectors/overview.md)
- "Claude Code: the connectors you add in claude.ai are available in Claude Code, in the terminal and in cloud sessions, when you sign in with your Claude account." — [Claude docs: Get started with connectors](https://claude.com/docs/connectors/overview.md)
- Connectors for remote apps require a paid Claude plan. Local desktop extensions run only in Claude Desktop. — [Anthropic: connectors directory announcement](https://anthropic.com/news/connectors-directory) (2025 announcement; may be outdated)
- The service itself "may require its own account or paid plan". On Team and Enterprise plans, an Owner adds the connector for the organization first. — [Claude docs: Get started with connectors](https://claude.com/docs/connectors/overview.md)
- A server that is not in the directory can be added by URL as a custom connector (Settings > Connectors > Add custom connector, on Pro, Max, Team and Enterprise). — [Vercel MCP docs](https://vercel.com/docs/agent-resources/vercel-mcp); [Claude docs](https://claude.com/docs/connectors/overview.md)
- Anthropic's advice is to use only connectors from developers you trust, because Anthropic does not control which tools a developer exposes. — [Claude blog: connectors directory](https://claude.com/blog/connectors-directory)

**Figma (official remote MCP, `https://mcp.figma.com/mcp`)**
- What it does: reads designs into code (design context, screenshots, variables/tokens, metadata), writes designs into Figma from code, maps components with Code Connect, and makes FigJam diagrams. The directory describes it as "Generate diagrams and better code from Figma context." — [claude.com/connectors](https://claude.com/connectors); confirmed by the tool list loaded in this session (`get_design_context`, `get_screenshot`, `get_variable_defs`, `use_figma`, `send_code_to_figma`, `html_to_figma`, `generate_diagram`, among others).
- Rate limits by seat and plan:

  | Seat | Starter | Professional | Organization | Enterprise |
  |---|---|---|---|---|
  | View or Collab | 20 calls/month | 20 calls/month | 20 calls/month | 20 calls/month |
  | Full or Dev | — | 200/day, 10/min | 200/day, 15/min | 600/day, 20/min |

  Tools that write to files are exempt (`create_new_file`, `generate_figma_design`, `add_code_connect_map`, `whoami`). — [Figma: rate limits & access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)
- Other sources gave different Starter limits (for example "6 tool calls per month") and different per-minute numbers. Figma's own table above wins, and Figma says it can change these limits. — [Figma forum](https://forum.figma.com/ask-the-community-7/has-figma-tightened-its-mcp-rate-limits-for-view-seats-60501); [Replit docs](https://docs.replit.com/features/mcp/figma)
- Seat prices, from a third-party source: Full seat about $16/month on Professional, $55 on Organization and $90 on Enterprise. — [Activepieces guide](https://www.activepieces.com/blog/figma-mcp-server-setup-and-limits-for-coding-tools.md). Check against [figma.com/pricing](https://www.figma.com/pricing/).
- Privacy: only design files go to Figma. No student data is involved.

**Canva (official connector)**
- Searches, creates, autofills and exports Canva designs. — [Claude connector page: Canva](https://claude.com/marketplace/connectors/canva)
- The one-click Claude connector needs a paid Claude plan. — [Canva developer docs](https://www.canva.dev/docs/connect/canva-mcp-server-setup)
- Sources conflict on which Canva plans can use it. One help page says all accounts, including Free. Another English help page lists Pro, Teams, Business and Nonprofit. — [canva.com/help](https://canva.com/help/mcp-agent-setup); [canva.com/en/help](https://www.canva.com/en/help/mcp-agent-setup/)
- Design generation uses the monthly Canva AI allowance. Brand templates, resize and autofill need Pro (third-party source). — [eesel.ai](https://www.eesel.ai/blog/canva-claude-connector); [Enrich Labs](https://www.enrichlabs.ai/blog/canva-mcp)

**Adobe (formerly "Adobe for creativity", launched April 2026)**
- Runs multi-step workflows across Creative Cloud apps, including Photoshop, Firefly and Express. — [Adobe blog, 2026-04-28](https://blog.adobe.com/en/publish/2026/04/28/adobe-for-creativity-connector)
- Renamed to "Adobe" with new productivity features (PDF and Acrobat). Available to guests and to users on free and paid plans. A free Adobe account adds more skills, generative AI, storage and continuity across sessions. — [Adobe HelpX: Adobe for Claude](https://helpx.adobe.com/creative-cloud/apps/integration-with-other-apps/adobe-connectors/adobe-for-claude.html); [Adobe blog, 2026-09-24](https://blog.adobe.com/en/publish/2026/09/24/adobe-comes-to-gemini-expands-what-you-can-do-in-claude)
- Tools seen in this session that matter for a website: background removal, crop and resize, vectorizing, font search, recommendations and type palettes (Adobe Fonts), Adobe Stock licensing, and export from HTML to Express. Adobe's own routing note says its design skill is not for responsive web or app UIs (observed in this session's server instructions).

**Webflow (official MCP, `https://mcp.webflow.com/mcp`)**
- A Claude connector exists. The server works on every Site plan, including the free Starter plan. MCP 2.0 shipped on July 21, 2026 at no extra cost. It cannot create Interactions (IX3), and actions on the canvas need the Bridge App open. — [Webflow developers](https://developers.webflow.com/mcp); [Webflow updates: MCP 2.0](https://webflow.com/updates/introducing-mcp-2-0)
- Only useful for sites built in Webflow.

**Vercel (official remote MCP, `https://mcp.vercel.com`, OAuth)**
- Covers deployments, logs, domains, projects, Web Analytics queries, Toolbar comments and documentation search. To add it in Claude Code: `claude mcp add --transport http vercel https://mcp.vercel.com`. — [Vercel MCP docs](https://vercel.com/docs/agent-resources/vercel-mcp); [tools reference](https://vercel.com/docs/agent-resources/vercel-mcp/tools)
- Also listed in the Claude directory. — [claude.com/marketplace/connectors/vercel](https://claude.com/marketplace/connectors/vercel)
- Already connected and in use in this project.

**Analytics and UX data**
- Microsoft Clarity: listed in the Claude directory. Microsoft also publishes an official open-source server, `@microsoft/clarity-mcp-server`, which a third-party source describes as using a project API token. — [claude.com/connectors/microsoft-clarity](https://claude.com/connectors/microsoft-clarity); [Clarity blog](https://clarity.microsoft.com/blog/introducing-the-microsoft-clarity-mcp-server-a-smarter-way-to-fetch-analytics-with-ai/)
- PostHog: official hosted MCP at `mcp.posthog.com/mcp`, with 27 tools in 7 categories (per a vendor blog). — [PostHog blog](https://posthog.com/blog/best-mcp-servers-for-startups)
- Sentry: a GitHub issue from April 2026 describes a user's Sentry connector that did not reach a cloud session at the time. — [anthropics/claude-code#54441](https://github.com/anthropics/claude-code/issues/54441). This is older than the current docs, which now say connectors do reach cloud sessions (see Q3).
- Privacy: session replay and heatmap tools (Clarity, Hotjar, PostHog replay) record student behaviour. They count as third-party processing of personal data under LGPD and need consent and masking. — inference; see Gaps

**Outside QA tools (non-Claude)**
- Chromatic (Storybook): free tier of 5,000 snapshots/month. Starter $179/month (35k), Pro $399/month (85k). — [chromatic.com/pricing](https://chromatic.com/pricing); [Argos comparison, Oct 2026](https://argos-ci.com/blog/visual-testing-pricing)
- Percy (BrowserStack): free plan of 5,000 screenshots/month, unlimited users. Builds on the free plan expire after 30 days. 2 pages × 2 browsers × 3 widths = 12 screenshots. — [BrowserStack Percy plans](https://www.browserstack.com/docs/percy/overview/plans-and-billing)
- Playwright `toHaveScreenshot()`: free and runs locally. It compares against stored baseline images and gives pass or fail. It needs a stable rendering environment (Docker is recommended in CI). An MCP screenshot, by contrast, is only an image to look at, not a test. — [Argos: Playwright visual regression in CI](https://argos-ci.com/blog/playwright-visual-regression-testing-ci); [Argos: Playwright MCP and visual testing](https://argos-ci.com/blog/playwright-mcp-visual-testing)
- axe-core: `@axe-core/playwright` gives an `AxeBuilder().withTags([...]).analyze()` scan inside Playwright tests. — [DEV: Playwright + axe-core](https://dev.to/vitalyskadorva/accessible-web-testing-with-playwright-and-axe-core-2kg1)
- Chrome DevTools MCP (Google): drives real Chrome. Tools include `performance_start_trace`, `performance_stop_trace` and `performance_analyze_insight` (LCP, CLS, render-blocking) plus `lighthouse_audit`. Sources disagree on whether `lighthouse_audit` includes Performance; the code-level wiki says it covers only Accessibility, SEO, Best Practices and Agentic Browsing. Needs Chrome stable and Node 20.19 or later. — [DebugBear](https://www.debugbear.com/blog/chrome-devtools-mcp-performance-debugging); [DeepWiki](https://deepwiki.com/ChromeDevTools/chrome-devtools-mcp/4.5-performance-analysis-tools); [Sitebulb](https://sitebulb.com/resources/guides/auditing-core-web-vitals-with-chrome-devtools-mcp/)
- Tokens Studio: the plugin's paid features moved into a "Team" plan. A third-party figure puts it at about $43/user/month (April 2026). Its changelog says it moved to Style Dictionary v5. — [Tokens Studio docs: pro licence](https://docs.tokens.studio/get-started/pro-licence); [ds-sync comparison](https://ds-sync.netlify.app/compare/tokens-studio); [Tokens Studio changelog](https://studio.featurebase.app/changelog)

### Inferences
- In the paid design connectors, the cost that matters is the vendor seat (a Figma Full or Dev seat, Canva Pro), not Claude. Figma View or Collab seats (20 calls/month) are almost useless for real work.
- Privacy risk is low for design connectors, because only design assets move. It is high for analytics and session replay, which carry student behaviour data.

### Gaps
- I found no official Anthropic list of directory entries for Framer, Netlify, Linear, Notion, Miro, Cloudinary, Unsplash, Google Analytics or Hotjar in this pass. I could not confirm their availability, prices or tools.
- I did not fetch Sentry's official MCP docs.
- I did not fetch official pages for Lighthouse CI, PageSpeed Insights API, BackstopJS, Responsively App or WCAG contrast tools. From general knowledge, all of them are free or open source, but this is unverified here.
- I did not fetch Canva's exact AI quota per plan.

## Q2: Which are worth it for a small React + Vite study site with one owner who approves visual changes

### Takeaway
Worth it: Vercel (already connected), Playwright with `toHaveScreenshot` + axe-core in the repo (free, which matches principle 9's checks at 390/768/1280/1440 px in light and dark), Chrome DevTools MCP or Lighthouse for performance and accessibility, and Adobe Fonts or image tools for occasional assets. Figma is worth it only if the owner wants to review mockups in Figma; the approval page artifact already does that job. Webflow, Canva, Chromatic, Percy and Tokens Studio are unnecessary.

### Cited Findings
- Playwright visual comparisons give pass or fail against baselines and run free in CI. — [Argos](https://argos-ci.com/blog/playwright-visual-regression-testing-ci)
- Chromatic and Percy free tiers (5,000 per month) cover a solo developer. Above that, Chromatic costs $179/month. — [Argos pricing comparison](https://argos-ci.com/blog/visual-testing-pricing); [chromatic.com/pricing](https://chromatic.com/pricing)
- Percy's 2 pages × 2 browsers × 3 widths = 12 screenshots. With 4 widths × 2 themes × N screens, the quota runs out fast. — [BrowserStack](https://www.browserstack.com/docs/percy/overview/plans-and-billing)
- Figma MCP is limited to 200 read calls per day on a paid Full or Dev seat. — [Figma](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)
- Webflow MCP is for sites hosted in Webflow. — [Webflow developers](https://developers.webflow.com/mcp)
- Vercel MCP exposes Web Analytics queries and Toolbar comments on preview deployments. — [Vercel MCP tools](https://vercel.com/docs/agent-resources/vercel-mcp/tools)

### Inferences
- Chromatic needs Storybook, and the project does not use it. Adding Storybook only for visual QA costs more than Playwright screenshots. Not recommended.
- Tokens Studio and Style Dictionary make sense when Figma is the source of truth for tokens. In APRENDICE the source is `app-atual/design/materia.css` and DESIGN.md (principle 8), so a token pipeline from Figma would invert the source of truth. Not recommended. A plain CSS-variables file is enough.
- Canva and Adobe Express make marketing graphics, not responsive UI. Adobe's own instructions route web UI elsewhere. They could help with social posts for launch, but not with site design.
- Analytics (Vercel Web Analytics, which is cookieless per Vercel's positioning, unverified here) is a safer LGPD default than Clarity or Hotjar session replay. If replay is ever used, mask text and inputs and get consent. Any of these needs the owner's decision under principle 10.
- Figma write-to-canvas (`html_to_figma` / `send_code_to_figma`) could put the live screens into Figma for side-by-side review. That duplicates the approval-page artifact the owner already chose (decision of 2026-12-02).

### Gaps
- I did not verify that Vercel Web Analytics is cookieless or how it stores data under LGPD.
- I found no practitioner benchmark of Chrome DevTools MCP against Lighthouse CI for small Vite sites.

## Q3: How connectors differ from project MCP servers and skills, and what new cloud sessions get automatically

### Takeaway
Three layers:
- **Connectors** are account-level remote MCP servers set up with OAuth on claude.ai. They follow the user into every surface, cloud sessions included, but each user must connect their own.
- **Project MCP servers** (`.mcp.json`) and **skills, agents and settings** (`.claude/`) are committed to the repo. Every new single-repo cloud session gets them automatically.
- **User-scope MCP and plugins** on a laptop do not reach cloud sessions.

### Cited Findings
- Connectors added in claude.ai are available in Claude Code, in the terminal and in cloud sessions. — [Claude docs: connectors](https://claude.com/docs/connectors/overview.md)
- In a cloud session, Claude Code does not run a sign-in flow for a connector, because the session's proxy authenticates with the grant you gave on claude.ai. If a connector needs re-authorizing, reconnect it at claude.ai/customize/connectors. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- Precedence when the same server is defined in several places: local > project (`.mcp.json`) > user > plugin > claude.ai connectors. Fields are not merged. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- `.mcp.json` is project scope, "shared with team via version control". Interactive sessions ask before using it. Cloud sessions outside a project's threads load it "without asking". Committed `enableAllProjectMcpServers` is ignored in an untrusted folder. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- "In cloud sessions, servers from `.mcp.json` or a plugin get no tasks... Add a remote server as a connector instead." — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)

What a cloud session picks up from the repo and the account:

| Item | Reaches a cloud session? |
|---|---|
| Repo `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, `.claude/agents/`, `.claude/commands/` | Yes |
| Repo `.claude/settings.json` hooks and permissions | Yes, with one repository |
| Repo `.mcp.json` | Yes, with one repository |
| Marketplaces in `extraKnownMarketplaces` | No, in Anthropic-hosted environments |
| User `~/.claude/` skills or CLAUDE.md | No |
| User-scope plugins | No |
| MCP servers added with `claude mcp add` at local or user scope | No (use `--scope project` and commit) |
| API keys | As environment "network secrets" |
| Skills enabled on claude.ai | Loaded automatically |

[Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)

- Cloud threads inside a *project* load less: no `.mcp.json` and no settings hooks or permissions. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments); [settings](https://code.claude.com/docs/en/settings)
- `disableClaudeAiConnectors: true` from any scope turns off claude.ai connectors in Claude Code. — [Claude Code docs: settings](https://code.claude.com/docs/en/settings)
- Plugins can bundle MCP servers together with skills (`mcp__plugin_<plugin>_<server>__<tool>`). — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp); [Claude docs](https://claude.com/docs/connectors/overview.md)
- Older conflicting report: in April 2026, users reported cloud sessions loading only the GitHub MCP and not account connectors like Sentry. — [anthropics/claude-code#54441](https://github.com/anthropics/claude-code/issues/54441); [claudeissues mirror](https://claudeissues.com/issue/54441-claude-code-on-the-web-cloud-sessions-dont-load-user-configured-mcp-servers-only). Current docs and this session's loaded tools show this has since changed.
- Cloud environments default to Limited network access. Whether MCP server hosts are reachable is an environment setting ("allow MCP servers"). — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)

### Inferences
- For APRENDICE:
  - Figma, Canva, Adobe, Vercel and Clarity are connectors. The owner connects them once on claude.ai and every future session gets them; nothing goes into the repo.
  - Free local tools like Chrome DevTools MCP or a Playwright MCP could go into a committed `.mcp.json` (stdio, via `npx`) so every session has them. Plain Playwright and axe tests in `app/` need no MCP at all. These would only be "added" because the repo has them.
  - Design rules belong in skills (`.claude/skills/`, already used: `impeccable`, `resolucao-exercicios`) and in CLAUDE.md or DESIGN.md.
  - No connector or MCP replaces principle 9's separate-agent visual review. They only provide the eyes (screenshots) and the numbers (Lighthouse, axe).
- Committed `.mcp.json` stdio servers need their npm packages to install inside the cloud environment. Package registries are reachable by default, so `npx` should work. This was not tested here.

### Gaps
- I did not confirm whether stdio `.mcp.json` servers that launch a browser (Chrome DevTools MCP needs Chrome stable) start in the Anthropic cloud image without a setup script.
- I did not confirm whether a connector the owner adds becomes available to an already running session or only to new sessions.
