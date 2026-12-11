# MCP servers for web design, UI and visual quality with Claude Code (state as of Dec 2026)

## What each server does, who maintains it, license, cost/auth, transport, maintenance

### Takeaway
The servers with real vendor backing and wide use in 2026 are Playwright MCP (Microsoft) and Chrome DevTools MCP (Google) for browser checking, Figma's remote MCP for design bridging, the shadcn CLI MCP and Storybook's addon-mcp for components, Context7 for library docs, and Deque's axe MCP for accessibility. Icon, font and Framer servers are mostly community projects with less backing. Several vendors now say a CLI plus skills uses fewer tokens than MCP for coding agents.

### Cited Findings

**Browser automation and visual checking**
- **Playwright MCP** (`microsoft/playwright-mcp`)
  - License, transport and adoption: Apache-2.0, about 40.7k stars and 3.6k forks. Runs with `npx @playwright/mcp@latest` (`claude mcp add playwright npx @playwright/mcp@latest`). It uses stdio by default; `--port 8931` serves HTTP at `/mcp`. — [GitHub microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)
  - Page model: it reads pages through Playwright's accessibility tree ("not pixel-based input"). Coordinate and mouse tools need `--caps=vision`; other opt-in groups are pdf and devtools. Browsers run headed unless you pass `--headless`. `--isolated` keeps the profile in memory. `--allowed-origins` / `--blocked-origins` take semicolon-separated lists, and the README says they are **not a security boundary**. `--config` takes a JSON file that also covers secrets redaction. — [GitHub microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)
  - The README says modern coding agents often prefer **Playwright CLI + SKILLS** because the CLI uses fewer tokens. It recommends MCP for agentic loops that need persistent state and rich page introspection. — [GitHub microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)
- **Chrome DevTools MCP** (`ChromeDevTools/chrome-devtools-mcp`)
  - Maintainer, license and install: the ChromeDevTools org at Google; Apache-2.0. In Claude Code, install it as a plugin: `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp`, then `/plugin install chrome-devtools-mcp@chrome-devtools-plugins`. The plugin bundles the MCP server and skills. Manual setup runs `npx -y chrome-devtools-mcp@latest`. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  - Features: performance traces with insights, network request analysis, screenshots, and console messages with source-mapped stack traces. Automation runs on Puppeteer. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  - Flags: `--headless`, `--isolated`, and `--slim` (a reduced tool set). — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  - Data sharing: **usage statistics are on by default**. Opt out with `--no-usage-statistics`, `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS` or `CI`. Performance tools may send trace URLs to Google's CrUX API; `--no-performance-crux` stops this. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  - Requirements: Node LTS and stable Chrome or Chrome for Testing. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- **Browserbase MCP** (Stagehand, cloud browsers)
  - The official GitHub repo is reported as **archived**; the hosted endpoint is the path forward. The hosted version uses Stagehand, and Browserbase pays the Gemini LLM costs. — [browser-use.com comparison](https://browser-use.com/posts/best-cloud-browser-mcp-servers); [GitHub browserbase/mcp-server-browserbase](https://github.com/browserbase/mcp-server-browserbase)
  - Reported pricing: a free tier, Developer at $20/month (about 100 browser-hours), Startup at $99/month (about 500 hours), and overage of roughly $0.10–0.12/hour. These are secondary sources, not verified on the vendor page. — [mcp.directory comparison](https://mcp.directory/blog/browserbase-vs-browserless-vs-hyperbrowser-vs-anchor-2026); [aicoolies](https://aicoolies.com/tools/browserbase-mcp-server)
  - It needs an API key and sends pages to a third-party cloud.

**Design-tool bridges**
- **Figma MCP**
  - Remote server: the recommended option is hosted at `https://mcp.figma.com/mcp`, uses HTTP transport and signs in with OAuth through your Figma account. The desktop server still exists, but remote-only tools such as `use_figma` (write to canvas) are missing when connected to it. — [Figma Help: Guide to the Figma MCP server](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)
  - Plans: Starter, Professional, Education, Organization, Government or Enterprise. **Starter plans and View/Collab seats are limited to "up to 20 tool calls per month."** Write-to-canvas needs a Professional plan or above plus edit access. Code Connect needs a Full or Dev seat. — [Figma Help](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)
  - Features: code to canvas (captures a running site as editable layers), FigJam, Slides, `whoami`, and `get_figjam`. — [Figma Help](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)
  - Observation from this session (not from a published source): this session already has a Figma connector attached with tools such as `get_design_context`, `get_screenshot`, `get_variable_defs`, `use_figma`, `html_to_figma` and `search_design_system`. In cloud sessions it is available as a claude.ai connector, so it needs no `.mcp.json` entry.
- **Penpot MCP**
  - Official server, free and open source, now merged into the main `penpot/penpot` repo (`mcp` directory). It works on Penpot SaaS and on self-hosted instances that enable it. — [Penpot help: MCP server](https://help.penpot.app/mcp/); [penpot.app/ai/mcp-server](https://penpot.app/ai/mcp-server)
  - How it connects: you enable it under Integrations; the server URL contains a per-user MCP key; it talks to Penpot through a Penpot MCP plugin over WebSocket. — [Penpot help](https://help.penpot.app/mcp/); [GitHub montevive/penpot-mcp](https://github.com/montevive/penpot-mcp)
  - Similarly named servers (`ancrz`, `montevive`, `zcube`) are third-party. — [Penpot help](https://help.penpot.app/mcp/)
  - Penpot was "experimenting" with MCP as of January 2026. — [Smashing Magazine, Jan 2026](https://smashingmagazine.com/2026/01/penpot-experimenting-mcp-servers-ai-powered-design-workflows/)
- **Framer MCP**
  - Framer Academy has a lesson on "the Framer MCP", and Framer's help center describes the official plugin connecting agents to the Framer MCP server. — [Framer Academy](https://www.framer.com/academy/lessons/mcp)
  - One article says the official server launched on 22 Oct 2026 at `https://mcp.framer.com/mcp`. **Unverified** against a Framer announcement. — [goodspeed.studio](https://goodspeed.studio/blog/framer-mcp)
  - The widely cited "Tommy's MCP" marketplace plugin is **not official**, and the plugin has to stay open to work. — [Framer Marketplace: MCP plugin](https://www.framer.com/marketplace/plugins/mcp/)

**Component and design-system sources**
- **shadcn MCP** (official, built into the shadcn CLI since CLI 3.0, Aug 2025)
  - Setup: `.mcp.json` entry `{"shadcn":{"command":"npx","args":["shadcn@latest","mcp"]}}`, or run `pnpm dlx shadcn@latest mcp init --client claude`. — [shadcn docs: MCP](https://ui.shadcn.com/docs/mcp); [changelog 2025-08](https://ui.shadcn.com/docs/changelog/2025-08-cli-3-mcp)
  - It browses, searches and installs items from the default registry (no auth), third-party and private registries, and `@namespace` registries set in `components.json`. Private registries read tokens from env vars such as `${REGISTRY_TOKEN}`. — [shadcn docs: MCP](https://ui.shadcn.com/docs/mcp)
  - It assumes a shadcn/Tailwind/React project with `components.json`.
  - `shadcn.io` is an unaffiliated service with its own HTTP MCP and bearer token. — [shadcn.io](https://www.shadcn.io/mcp/claude-code)
- **Storybook MCP** (`@storybook/addon-mcp`, official)
  - Install with `npx storybook add @storybook/addon-mcp`. The server runs inside the Storybook dev server at `http://localhost:6006/mcp` (HTTP). Add it to the project with `npx mcp-add --type http --url "http://localhost:6006/mcp" --scope project`. — [Storybook docs: MCP overview](https://storybook.js.org/docs/ai/mcp/overview)
  - Tools: `stories-preview`, `stories-changed`, `stories-find-by-component` (these need a module-graph builder such as Vite), `docs-list`/`docs-show`/`docs-show-story` (these need a components manifest), `review-create`, and `test-run` (needs the Vitest addon; runs a11y checks when configured). — [Storybook docs](https://storybook.js.org/docs/ai/mcp/overview)
  - Status: the docs are versioned 10.3 for React/TypeScript and say the API "may change". — [Storybook MCP API](https://storybook.js.org/docs/ai/mcp/api)
  - Storybook has to be running before the agent can use it.
- **Magic UI MCP** (official, `@magicuidesign/mcp`, MIT)
  - Runs with `npx -y @magicuidesign/mcp@latest`. Tools such as `listRegistryItems` and `searchRegistryItems` query the live Magic UI registry (animated React/Tailwind components). — [Magic UI docs: MCP](https://magicui.design/docs/mcp); [Glama listing](https://glama.ai/mcp/servers/magicuidesign/mcp)
  - `idcdev/mcp-magic-ui` is an unofficial alternative. — [GitHub idcdev/mcp-magic-ui](https://github.com/idcdev/mcp-magic-ui)
- **21st.dev Magic MCP** (now "21st MCP")
  - The stdio package is MIT, but the hosted generation service **needs an API key**, set as `API_KEY_21ST` or as an `x-api-key` header to `https://21st.dev/api/mcp`. — [21st.dev/mcp.md](https://21st.dev/mcp.md); [Algolia DocSearch mirror](https://docsearch.algolia.com/mcp/docs/repo/21st-dev/magic-mcp)
  - Free plan: 100 credits/month, with paid plans above that. — [21st help: pricing](https://help.21st.dev/magic-chat/pricing)
  - Old Magic console keys were reportedly reset. — [mcp.directory guide 2026](https://mcp.directory/blog/21st-dev-magic-mcp-complete-guide-2026)

**Icons and fonts**
- **Iconify MCP** (community, not by the Iconify team as far as found)
  - `iconify-mcp-server` is added with `claude mcp add iconify -- npx -y iconify-mcp-server@latest`. It claims access to 200k+ icons through the Iconify API. — [LobeHub: imjac0b/iconify-mcp-server](https://lobehub.com/en/mcp/imjac0b-iconify-mcp-server); [Glama: iconify-mcp](https://glama.ai/mcp/servers/Osmansiddiquer/iconify-mcp)
- **Lucide MCP** (community packages)
  - `lucide-mcp` does name search and returns SVG markup. `lucide-icons-mcp` exposes Lucide React icons. Neither is by the Lucide maintainers per the listings. — [mcpservers.org: lucide-icons-mcp](https://mcpservers.org/fr/servers/SeeYangZhi/lucide-icons-mcp); [jsDelivr: lucide-icons-mcp](https://www.jsdelivr.com/package/npm/lucide-icons-mcp)
- **Google Fonts MCP**: no official or well-adopted server was found (see Gaps). Note that `fonts.googleapis.com` and `fonts.gstatic.com` are on Claude Code cloud's default network allowlist. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)

**Accessibility**
- **axe MCP Server** (Deque, commercial)
  - It runs the axe DevTools engine and uses "Axe Assistant", built on Deque University content, for fix guidance. Tools include `analyze`. — [Deque: axe MCP Server](https://www.deque.com/axe/mcp-server/); [Deque docs](https://docs.deque.com/devtools-server/4.0.0/en/axe-mcp-server)
  - Distribution and license: Docker image `dequesystems/axe-mcp-server` under the Deque Software License. It **requires an API key tied to an axe DevTools Pro subscription**. — [Docker Hub](https://hub.docker.com/r/dequesystems/axe-mcp-server); [GitHub dequelabs/axe-mcp-server-public](https://github.com/dequelabs/axe-mcp-server-public)
  - A **free plan announced Nov 2026** allows unlimited scans from Claude Code, Cursor, Copilot and others. Check the current terms, since the free plan may still need an account or key. — [Deque blog: Axe MCP Server now has a free plan](https://www.deque.com/fr/blog/axe-mcp-server-now-has-a-free-plan/)
  - Deque says no data is stored for its gen-AI remediation. — [Deque: axe MCP Server](https://www.deque.com/axe/mcp-server/)

**Documentation servers**
- **Context7** (Upstash)
  - Serves current library docs (React, Vite, Tailwind and others) to the agent. It works without a key at basic rate limits; a free key from `context7.com/dashboard` raises them, and hitting a limit returns 429s. — [GitHub upstash/context7](https://github.com/upstash/context7); [Context7 troubleshooting](https://context7.com/docs/resources/troubleshooting.md)
  - Free quota: one article says it was cut to 500/month and then raised to 1,000/month (16 Jan 2026). An older mirror lists 60 requests/hour. These **conflict**; check context7.com/plans. — [Dev Genius](https://blog.devgenius.io/context7-quietly-slashed-its-free-tier-by-92-16fa05ddce03); [Glama mirror of plans page](https://glama.ai/mcp/servers/@upstash/context7-mcp/blob/f35c002beeada90ed6fdddf19c0345f9f41cccdb/docs/plans-pricing.mdx)

### Inferences
- Vendor-maintained, free and local options for web UI quality: Playwright MCP, Chrome DevTools MCP, shadcn MCP, Storybook addon-mcp and Magic UI MCP.
- Paid, keyed or limited: Figma (20 calls/month on Starter or View seats), 21st.dev, Browserbase, axe Pro (the free tier is new), and Context7 at volume.
- Icon and Lucide servers are thin community wrappers. Fetching from the Iconify API or the `lucide` npm package directly gives the same result with less supply-chain risk.

### Gaps
- No official Google Fonts MCP was found. Searches returned none, and existence beyond small community projects is unconfirmed.
- Exact current Context7, Browserbase and 21st.dev prices were not verified on the vendor pricing pages.
- The Framer official launch date and endpoint are unverified.
- Detailed terms of the axe free plan (whether it needs a key, and data flow) were not read in full.
- No neutral 2026 adoption numbers (downloads or usage) were found except GitHub stars for Playwright MCP.
- No dedicated, well-adopted "screenshot diff" MCP (pixelmatch-style) was found. Visual diffing is usually done with Playwright `toHaveScreenshot` or scripts, not MCP.

## Project-level configuration (.mcp.json vs .claude/settings.json) and cloud sessions

### Takeaway
To share a server through the repo, commit `.mcp.json` at the root (`claude mcp add --scope project`). `.claude/settings.json` can pre-approve those servers with `enableAllProjectMcpServers` / `enabledMcpjsonServers`, but only in a trusted folder. Cloud sessions load the repo's `.mcp.json` automatically, without the approval prompt, when the session has one repository. Network rules, the preinstalled Chrome and network secrets decide which servers actually work there.

### Cited Findings
- **Scopes:** local (the default, stored in `~/.claude.json`, not shared); **project (`.mcp.json` at the project root, shared via version control)**; user (`~/.claude.json`, all projects). Precedence: local > project > user > plugin > claude.ai connectors. Fields are not merged across scopes. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **`.mcp.json` format:** `{"mcpServers":{"name":{"type":"http","url":"..."}}}` for remote servers, or `command`/`args`/`env` for stdio. A `url` entry with no `type` is treated as stdio and skipped. Valid types are `http` (alias `streamable-http`), `sse` (deprecated) and `ws`. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Env expansion:** `${VAR}` and `${VAR:-default}` work in `command`, `args`, `env`, `url` and `headers`. In a remote server's `url`/`headers`, credential vars (`ANTHROPIC_API_KEY`, `NPM_TOKEN`, `HTTPS_PROXY` and others) **expand to empty**, so a repo's `.mcp.json` cannot exfiltrate them. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Approval:** in interactive sessions Claude Code prompts before using `.mcp.json` servers; `claude mcp reset-project-choices` resets the choices. `enableAllProjectMcpServers` and `enabledMcpjsonServers` in a committed `.claude/settings.json` are **ignored in an untrusted folder**. `disabledMcpjsonServers` always rejects a server. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Headless runs:** in `claude -p`, Agent SDK and **cloud sessions, project servers load without asking**. To block one, use `disabledMcpjsonServers`, `--strict-mcp-config` or `settingSources`. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Cloud sessions and repo config:**
  - The repo's `.mcp.json` loads "in a session with one repository". Servers added at local or user scope do **not** carry over, so the docs say to use `claude mcp add --scope project` and commit. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
  - Project threads start **without** `.mcp.json` servers. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
  - Marketplaces declared in the repo's settings (`extraKnownMarketplaces`) are **not** added in Anthropic-hosted cloud sessions. This affects plugin-based installs such as Chrome DevTools MCP's plugin; the alternative is the plain `npx` entry in `.mcp.json`. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
- **Cloud network:**
  - New environments are **Limited** by default (package registries, GitHub, cloud SDKs, and the allowed domains you add). **Full** allows any domain. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
  - claude.ai **MCP connectors** (Figma, Vercel and others) go through Anthropic's servers and need no allowlist entry. Remote HTTP servers in `.mcp.json`, such as `mcp.figma.com` or `21st.dev`, would need their host allowed. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
  - The default allowlist includes `registry.npmjs.org` (so `npx` stdio servers install), GitHub hosts, and `fonts.googleapis.com` / `fonts.gstatic.com`. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
- **Cloud browser:** the cloud image includes **Chrome for Testing at `/usr/bin/google-chrome`** with `CHROME_PATH` set, plus chromedriver. There is no GUI, so browser MCPs must run headless. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
- **Secrets in the cloud:**
  - API keys go in **network secrets**. The agent proxy attaches them to requests for listed hosts, the key never enters the VM, and listing a host on a secret also makes it reachable. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
  - OAuth flows cannot complete in `claude -p` or SDK runs. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
  - A session waiting for MCP sign-in or approval counts as inactive and can expire. — [Claude Code docs: cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web)
- **Storybook from a repo:** `npx mcp-add --type http --url "http://localhost:6006/mcp" --scope project` writes the server to project scope. — [Storybook docs](https://storybook.js.org/docs/ai/mcp/overview)

### Inferences
- Suggested `.mcp.json` for cloud use:
  - Playwright: `npx @playwright/mcp@latest --headless --isolated`, plus `--executable-path /usr/bin/google-chrome` or the `chrome` channel. This avoids downloading Playwright browsers from its CDN, which a grep of the default allowlist did not find (so it is probably blocked under Limited).
  - Chrome DevTools: `npx -y chrome-devtools-mcp@latest --headless --isolated --no-usage-statistics --no-performance-crux`.
  - shadcn: `npx shadcn@latest mcp`, only if the project uses shadcn.
- Keyed servers (21st.dev, axe Pro, Context7 with key) in the cloud: use a network secret for the host rather than `${VAR}` in `.mcp.json` headers. The header approach works locally.
- Figma is best used as the claude.ai connector, which is already attached in this account, rather than a `.mcp.json` HTTP entry. This avoids OAuth and allowlist problems in the cloud.
- Pin versions (for example `@playwright/mcp@0.x.y`) instead of `@latest` in a shared `.mcp.json` to avoid rug-pull and supply-chain changes, at the cost of manual updates.

### Gaps
- Whether `@playwright/mcp` finds the preinstalled Chrome for Testing without flags in the cloud image was not tested (research only, nothing installed).
- `MAX_MCP_OUTPUT_TOKENS` and tool-search details in the MCP docs page were beyond the portion read. The docs mention tool search is on by default and `ENABLE_TOOL_SEARCH=false` disables it.

## Security risks and mitigations

### Takeaway
The main risks are (1) prompt injection from pages and content a browser or fetch server reads; (2) tool poisoning and rug pulls from untrusted or `@latest` community servers; (3) credential exposure; and (4) telemetry or data sent to vendors. Mitigate by using only vendor-maintained servers, pinning versions, running isolated and headless, limiting origins, keeping secrets outside the VM, and disabling servers you don't need.

### Cited Findings
- Anthropic's own warning: "Verify you trust each server before connecting it. Servers that fetch external content can expose you to prompt injection risk." — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
- **Tool poisoning:**
  - OWASP MCP Top 10 lists it as MCP03:2025. The root cause is that tool descriptions are reviewed once, at connection time. — [OWASP: MCP Tool Poisoning](https://owasp.org/www-community/attacks/MCP%5FTool%5FPoisoning)
  - CSA lists three variants: description poisoning, rug pulls and tool shadowing. — [CSA research note, Jul 2026](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/07/CSA%5Fresearch%5Fnote%5Fmcp%5Ftool%5Fpoisoning%5Fai%5Fagent%5Fexfiltration%5F20260702-csa-styled.pdf)
  - An arXiv study tested seven clients, including Claude Code, for tool-poisoning exposure. — [arXiv:2603.21642](https://arxiv.org/html/2603.21642); [arXiv:2603.22489](https://arxiv.org/html/2603.22489v1)
- MCP servers are ordinary code. A cited 2025 survey found **43%** of tested implementations had command-injection flaws. — [Elastic Security Labs](https://www.elastic.co/security-labs/mcp-tools-attack-defense-recommendations)
- Playwright MCP's origin allow/block lists "are not a security boundary". — [GitHub microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)
- Chrome DevTools MCP exposes all browser content to the client. It says not to use it with sensitive or personal data, and it sends usage statistics and CrUX lookups to Google by default. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- Claude Code mitigations:
  - Credential variables expand to empty in remote `.mcp.json` URLs and headers. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
  - `disabledMcpjsonServers` blocks a server, and approval settings are ignored in untrusted folders. — [Claude Code docs: MCP](https://code.claude.com/docs/en/mcp)
  - In the cloud, network secrets stay outside the VM, and the docs advise turning off connectors you don't need. — [Claude Code docs: cloud environments](https://code.claude.com/docs/en/cloud-environments)
- Even with network access None, Claude Code still reaches the Anthropic API, "which may allow data to exit the VM". — [Claude Code docs: cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web)
- Name confusion is a supply-chain risk. Look-alike servers exist for shadcn (shadcn.io), Storybook (Magic Patterns addon), Penpot (three community repos) and Magic UI (idcdev). — [shadcn.io](https://www.shadcn.io/mcp/claude-code); [Storybook addon listing](https://storybook.js.org/addons/@magicpatterns/storybook-mcp-addon); [Penpot help](https://help.penpot.app/mcp/)

### Inferences
- For this project, a student site governed by LGPD:
  - Never point browser MCPs at logged-in production accounts with real student data. Use `--isolated` and local or dev builds.
  - Avoid sending page content to third-party clouds (Browserbase, 21st.dev, Chrome DevTools CrUX or telemetry) unless needed.
- Prefer official packages with pinned versions, and review tool lists after updates (rug pulls).

### Gaps
- No Claude-Code-specific results from the arXiv client study were extracted; only the abstract-level claim is known.

## Overlap with existing project tools and real added value

### Takeaway
This repo's web app (`/home/user/aprendice/app`) uses React 18, Vite 5 and Vitest, with no Tailwind, shadcn, Storybook, axe-core or pixelmatch in `package.json`. A global `playwright` CLI exists at `/opt/node22/bin/playwright`, and cloud sessions ship Chrome for Testing. Playwright MCP or Chrome DevTools MCP mostly duplicate what scripted Playwright already does. Their extra value is interactive inspection (console, network, perf traces, a11y tree) during a session. shadcn, Magic UI and 21st.dev add little to a project with its own fixed design system.

### Cited Findings
- Microsoft says coding agents often get better token efficiency from Playwright CLI + skills than from MCP. — [GitHub microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)
- Chrome DevTools MCP's distinctive features are performance traces with insights, network analysis and source-mapped console errors. These are things a screenshot script doesn't give. — [GitHub ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- Storybook's `test-run` runs a11y checks only through the Vitest addon. Storybook has to be running, and the change/find tools need Vite. — [Storybook docs](https://storybook.js.org/docs/ai/mcp/overview)
- Local inspection on 7 Dec 2026 (this repo, not a published source): `app/package.json` has react, react-dom, react-router-dom, vite, @vitejs/plugin-react, vite-plugin-singlefile and vitest. The `.claude/settings.json` has no MCP approval keys, and the repo has no `.mcp.json`. This session already has these claude.ai connectors: Figma, Vercel, Supabase, Adobe, Google Drive.

### Inferences
- **Real added value:**
  - Chrome DevTools MCP, for perf and console/network debugging of the live Vercel site and local builds.
  - Playwright MCP, only if interactive exploration is wanted. Scripted Playwright already covers screenshots at 390/768/1280/1440 px.
  - axe accessibility checks. `@axe-core/playwright` in a script is free, local, has no key and overlaps the axe MCP's scanning. Deque's MCP adds fix guidance (Axe Assistant).
  - Context7, for up-to-date React/Vite docs, with low risk.
- **Low value here:**
  - shadcn, Magic UI and 21st.dev. The project's design system is the `app-atual/` prototype, and the owner's principles forbid copying third-party designs (principle 12).
  - Icon MCPs. The project's icons come from `docs/icones/`.
  - Framer and Penpot, unless the owner uses those tools.
  - Browserbase. It is a paid cloud and redundant with the local Chrome.
- **Figma** is already attached as a connector. Its `get_screenshot` and `html_to_figma` could support side-by-side approval comps, but Starter or View seats are capped at 20 calls/month.
- **Visual diffing:** Playwright `toHaveScreenshot` or pixelmatch in a script beats any MCP. No mature screenshot-diff MCP was found.

### Gaps
- Whether the existing project scripts (outside `app/package.json`) already use Playwright for the 4-width screenshot check was not fully audited. A grep of `app/scripts` and `ferramentas` found no playwright, axe-core or pixelmatch references.
