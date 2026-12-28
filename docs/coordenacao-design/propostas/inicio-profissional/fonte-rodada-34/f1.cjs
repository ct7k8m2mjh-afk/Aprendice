// rodada 34: o ingresso do primeiro acesso com cada versão dos textos, em 1440 e 1280 (fotos e medidas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    await p.goto('http://127.0.0.1:8994/inicio/pro34.html?jeito=a&aluno=novo&texto34=0'); await p.waitForTimeout(2500);
    for (const v of ['0', 'a', 'b', 'c']) {
      await p.evaluate((x) => window.mudaTexto34(x), v); await p.waitForTimeout(350);
      const d = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const i = r('.in2-ingresso'), t = document.querySelector('#sp17-t'), c = document.querySelector('.sp17-c'), can = r('.pz-canhoto'), cr = r('.sp17-c');
        const cam = document.querySelector('#sp18-campo'); const sp = document.createElement('span'); sp.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(cam).font; sp.textContent = cam.placeholder; document.body.appendChild(sp); const pw = sp.getBoundingClientRect().width; sp.remove();
        const cs = getComputedStyle(cam);
        return { ing: [Math.round(i.left), Math.round(i.top), Math.round(i.width), Math.round(i.height)], titulo: t.textContent, tLinhas: Math.round(r('#sp17-t').height / parseFloat(getComputedStyle(t).lineHeight)), verde: c.textContent, vLinhas: Math.round(cr.height / parseFloat(getComputedStyle(c).lineHeight)), vFolga: [Math.round(cr.left - can.left), Math.round(can.right - cr.right), Math.round(cr.top - can.top), Math.round(can.bottom - cr.bottom)], grupos: [...c.querySelectorAll('.nq19')].map((g) => Math.round(g.getBoundingClientRect().width)),
          campo: cam.placeholder, rot: cam.getAttribute('aria-label'), phCabe: Math.round(cam.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - pw), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      console.log(L, v, JSON.stringify(d));
      await p.screenshot({ path: `f/f1-${L}-${v}.png`, clip: { x: d.ing[0] - 14, y: d.ing[1] - 14, width: d.ing[2] + 28, height: d.ing[3] + 34 } });
    }
    // busca sem resultado
    await p.fill('#sp18-campo', 'zzzz'); await p.waitForTimeout(500);
    console.log(L, 'nada:', await p.evaluate(() => { const n = document.querySelector('.sp18-nada'); return [n.hidden, n.textContent]; }));
    const i = await p.evaluate(() => { const g = document.querySelector('.in2-ingresso').getBoundingClientRect(); return [g.left, g.top, g.width, g.height]; });
    await p.screenshot({ path: `f/f1-${L}-nada.png`, clip: { x: i[0] - 14, y: i[1] - 14, width: i[2] + 28, height: i[3] + 120 } });
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
