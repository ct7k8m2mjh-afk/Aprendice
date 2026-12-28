const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8994/inicio/pro33.html?jeito=a&aluno=novo'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const t = document.querySelector('.in2-pasta'); const c = t.cloneNode(true); c.querySelectorAll('svg').forEach((s) => s.replaceWith('[svg]')); return c.outerHTML.replace(/\s+/g, ' ').slice(0, 3500); });
  console.log(r);
  const m = await p.evaluate(() => { const o = {}; for (const s of ['.in2-pasta h1, .in2-pasta h2', '.in2-pasta input', '.in2-pasta .pz-canhoto']) { const e = document.querySelector(s); if (!e) { o[s] = null; continue; } const g = e.getBoundingClientRect(), c = getComputedStyle(e); o[s] = [Math.round(g.width), Math.round(g.height), c.font.slice(0, 60)]; } return o; });
  console.log(JSON.stringify(m));
  await p.screenshot({ path: 'f/d1.png', clip: { x: 240, y: 60, width: 1200, height: 420 } });
  await b.close();
})();
