const { chromium, abre, espera } = require('./lib.cjs');
const fs = require('fs');
const P = JSON.parse(fs.readFileSync('../c/provas.json', 'utf8'));
(async () => {
  const b = await chromium.launch();
  const qual = process.argv[3] || 'novo'; const w = +(process.argv[2] || 1440), h = w === 1440 ? 900 : 800;
  const { ctx, page, log } = await abre(b, qual, { w, h, reduz: true });
  const out = [];
  const le = () => page.evaluate(() => {
    const c = document.querySelector('#c-corpo'), t = (s) => { const e = c.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; };
    const cartao = document.querySelector('#cartao').getBoundingClientRect(), palco = document.querySelector('#palco').getBoundingClientRect();
    const ir = c.querySelector('#c-ir'), irR = ir ? ir.getBoundingClientRect() : null;
    return { nome: t('.c-nome'), sua: t('.c-sua'), sub: t('.c-sub'), um: t('.c-um'), info: t('.c-info'), nota: t('.nota'), ir: ir ? ir.innerText.trim() : null, irLabel: ir ? ir.getAttribute('aria-label') : null,
      anos: [...c.querySelectorAll('[data-ano]')].map((x) => [x.textContent, x.getAttribute('aria-checked'), x.tabIndex]),
      eds: [...c.querySelectorAll('[data-ed],[data-parte]')].map((x) => [x.innerText.replace(/\s+/g, ' ').trim(), x.getAttribute('aria-checked'), x.dataset.ed || x.dataset.parte, x.tabIndex]),
      rotEd: t('#rot-ed'), rola: c.classList.contains('rola'), sh: c.scrollHeight, ch: c.clientHeight, st: c.scrollTop,
      cartaoFora: cartao.bottom > palco.bottom + 0.5 || cartao.top < palco.top - 0.5, cartaoH: Math.round(cartao.height), palcoH: Math.round(palco.height),
      irVisivel: irR ? (irR.top >= cartao.top - 1 && irR.bottom <= cartao.bottom + 1) : null,
      edSelVis: (() => { const e = c.querySelector('[data-ed][aria-checked="true"]'); if (!e) return null; const r = e.getBoundingClientRect(), cr = c.getBoundingClientRect(), pe = c.querySelector('.c-pe').getBoundingClientRect(); return r.top >= cr.top - 1 && r.bottom <= pe.top + 1; })(),
      trilha: document.querySelector('#trilha').innerText.replace(/\s+/g, ' ').trim(), dica: document.querySelector('#dica').textContent, estado: window.__mapa21.estado(),
      ruim: /NaN|undefined|null|\[object/.test(document.querySelector('#principal').innerText) };
  });
  for (const o of P) {
    await page.evaluate((e) => window.__mapa21.prova(e), o.escola); await page.waitForTimeout(60);
    const base = await le();
    const reg = { escola: o.escola, base, anos: [] };
    const nAnos = base.anos.length || 1;
    for (let i = 0; i < nAnos; i++) {
      if (base.anos.length) { await page.locator('#c-corpo [data-ano]').nth(i).click(); await page.waitForTimeout(40); }
      const a = await le(); const nEd = a.eds.length || 1; const edsReg = [];
      for (let j = 0; j < nEd; j++) {
        if (a.eds.length) { const loc = page.locator('#c-corpo [data-ed],#c-corpo [data-parte]').nth(j); await loc.scrollIntoViewIfNeeded(); await loc.click(); await page.waitForTimeout(40); }
        const antes = await le();
        await page.locator('#c-ir').click(); await page.waitForTimeout(40);
        const depois = await le();
        edsReg.push({ antes, nota: depois.nota, irVisivel: depois.irVisivel, notaVisivel: await page.evaluate(() => { const n = document.querySelector('#c-corpo .nota'); if (!n) return null; const r = n.getBoundingClientRect(), c = document.querySelector('#cartao').getBoundingClientRect(); return r.top >= c.top - 1 && r.bottom <= c.bottom + 1; }), cartaoFora: depois.cartaoFora });
      }
      reg.anos.push({ ano: base.anos.length ? base.anos[i][0] : base.um, eds: edsReg });
    }
    out.push(reg);
  }
  fs.writeFileSync(`varre-${qual}-${w}.json`, JSON.stringify(out, null, 1));
  console.log('LOG', JSON.stringify(log));
  await b.close();
})();
