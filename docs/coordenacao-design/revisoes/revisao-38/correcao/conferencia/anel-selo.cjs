// primeiro gesto da visita = toque (ou clique) na área de um estado: o novo não pode mostrar anel de foco que o antigo não mostrava
const { chromium } = require('playwright');
const { PNG } = require('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/node_modules/pngjs');
(async () => { const b = await chromium.launch(); let ruim = 0;
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (const modo of ['toque', 'mouse']) for (const uf of ['MG', 'MT', 'AM', 'RS']) {
    const f = {}, foco = {};
    for (const arq of ['simulados-mapa-r30.html', 'simulados-mapa-r38.html']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: modo === 'toque', reducedMotion: 'reduce' }); const p = await ctx.newPage();
      await p.goto('http://127.0.0.1:8999/' + arq + '?inteira=1', { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.dataset.pronto === '1'); await p.waitForTimeout(400);
      const xy = await p.evaluate((u) => { const svg = document.getElementById('mapa'); const ps = [...svg.querySelectorAll(`.uf[data-uf="${u}"]`)]; const selo = document.querySelector(`.selo[data-uf="${u}"]`).getBoundingClientRect();
        for (const el of ps) { const r = el.getBoundingClientRect(); for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = r.x + r.width * i / 12, y = r.y + r.height * j / 12; const e = document.elementFromPoint(x, y); if (e && e.closest && e.closest(`.uf[data-uf="${u}"]`) && Math.hypot(x - selo.x - 15, y - selo.y - 15) > 30) return [x, y]; } } return null; }, uf);
      { const s = await p.locator('.selo[data-uf="' + uf + '"]').boundingBox(); if (modo === 'toque') await p.touchscreen.tap(s.x + 15, s.y + 15); else await p.mouse.click(s.x + 15, s.y + 15); }
      await p.waitForTimeout(900); if (modo === 'mouse') await p.mouse.move(1, 1); await p.waitForTimeout(200);
      foco[arq] = await p.evaluate(() => { const a = document.activeElement; return (a === document.body ? 'BODY' : a.className.split(' ')[0]) + (a.matches(':focus-visible') ? '+anel' : '') + ' uf=' + window.__mapa21.estado().uf; });
      f[arq] = PNG.sync.read(await p.screenshot({ fullPage: true })); await ctx.close(); }
    const [a, c] = Object.values(f); let d = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== c.data[i]) d++;
    if (d) ruim++; console.log(`${w} ${modo} ${uf}: ${d ? d + ' valores diferentes' : 'IGUAL'} | antigo ${foco['simulados-mapa-r30.html']} | novo ${foco['simulados-mapa-r38.html']}`); }
  console.log('diferentes:', ruim); await b.close(); })();
