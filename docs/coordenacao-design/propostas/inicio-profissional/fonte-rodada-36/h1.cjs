const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const L of [1440, 1280]) { const p = await b.newPage({ viewport: { width: L, height: 900 } });
    await p.goto('http://127.0.0.1:8996/inicio/pro36.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2200);
    for (let i = 0; i < 6; i++) { await p.evaluate((i) => window.mostraOnde36(i), i); await p.waitForTimeout(250);
      console.log(L, i, await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const f = r('.nv-cont-faixa'), im = r('.nv-cont-faixa > img'), t = r('.nv-cont-txt'), m = getComputedStyle(document.querySelector('.nv-cont .pz-mat')); return JSON.stringify({ h: f.height, img: [Math.round(im.width), Math.round(im.height)], txt: Math.round(t.height), mat: [m.fontSize, m.lineHeight, m.fontFamily.slice(0, 16)] }); })); }
    await p.close(); }
  await b.close();
})();
