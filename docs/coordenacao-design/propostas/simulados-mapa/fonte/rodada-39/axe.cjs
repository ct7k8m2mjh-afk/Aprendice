const { chromium } = require('playwright'); const fs = require('fs');
const AXE = fs.readFileSync('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/c/node_modules/axe-core/axe.min.js', 'utf8');
(async () => { const b = await chromium.launch(); let tot = 0;
  for (const w of [1440, 1280]) for (const bx of ['a', 'b']) for (const al of ['novo', 'ativo']) { const ctx = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(`http://127.0.0.1:8999/simulados-mapa-r39.html?inteira=1&aluno=${al}&baixo=${bx}`, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.dataset.pronto === '1'); await p.waitForTimeout(500);
    await p.evaluate(AXE); const r = await p.evaluate(async () => { const x = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }); return x.violations.map((v) => ({ id: v.id, imp: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' | ' + (n.any[0] ? n.any[0].message.slice(0, 140) : '')) })); });
    tot += r.length; console.log(w, bx, al, r.length ? JSON.stringify(r, null, 1) : 'sem violação'); await ctx.close(); }
  console.log('total', tot); await b.close(); })();
