// depois da revisão: contraste na fita em todas as matérias, folga do número, folha parada e com o mouse, no claro e no escuro
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1280, 1440]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    await p.goto('http://127.0.0.1:8992/inicio/pro32.html?jeito=a&aluno=ativo&cont32=a&ins32=g'); await p.waitForTimeout(2300);
    if (L === 1280) {
      const cs = await p.evaluate(() => {
        const lum = (c) => { let m = c.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number); if (/^color\(/.test(c)) m = m.map((v) => v * 255); const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
        const rz = (a, b) => { const x = lum(a), y = lum(b); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2); };
        const sec = document.querySelector('.nv-cont'), out = {};
        const tmp = document.createElement('i'); document.body.appendChild(tmp);
        for (const m of ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']) {
          sec.className = 'nv-cont m-' + m; const st = getComputedStyle(sec);
          tmp.style.cssText = 'color: color-mix(in srgb, ' + st.getPropertyValue('--c') + ' 94%, #000); background-color: ' + st.getPropertyValue('--ink');
          const t = getComputedStyle(tmp); const cab = document.createElement('i'); cab.style.color = 'color-mix(in srgb, ' + st.getPropertyValue('--c') + ' 42%, #17181C)'; document.body.appendChild(cab);
          const mao = document.createElement('i'); mao.style.color = 'color-mix(in srgb, ' + st.getPropertyValue('--c') + ' 62%, ' + st.getPropertyValue('--tinta') + ')'; document.body.appendChild(mao);
          out[m] = { fita: rz(t.color, t.backgroundColor), folha: rz(getComputedStyle(cab).color, 'rgb(245,240,228)'), mao: rz(getComputedStyle(mao).color, 'rgb(252,250,245)') }; cab.remove(); mao.remove();
        }
        sec.className = 'nv-cont m-bio'; tmp.remove(); return out;
      });
      console.log('contraste', JSON.stringify(cs));
      for (const k of [7, 10, 45, 99, 100, 118]) {
        const f = await p.evaluate((k) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de 120`; window.mudaCont32('a'); const fi = document.querySelector('.c32-fita').getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(document.querySelector('.c32-fita b')); const q = g.getBoundingClientRect(); return [k, +(q.left - fi.left - 7.5).toFixed(1), +(fi.right - q.right - 7.5).toFixed(1)]; }, k);
        console.log('folga do número até o pesponto', JSON.stringify(f));
      }
      await p.evaluate(() => { document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>45</b> de 60'; window.mudaCont32('a'); });
      await p.locator('.nv-cont').screenshot({ path: 'f/g1-a-45.png' });
      await p.evaluate(() => { document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>7</b> de 18'; });
    }
    for (const v of ['a', 'b', 'c']) {
      await p.evaluate((v) => window.mudaCont32(v), v); await p.mouse.move(5, 5); await p.waitForTimeout(500);
      const y = async () => p.evaluate(() => { const ing = document.querySelector('.in2-ingresso').getBoundingClientRect().bottom, o = document.querySelector('.c32-papel, .c32-fita, .c32-cam').getBoundingClientRect(), op = [...document.querySelectorAll('.op > *')].find((e) => e.getBoundingClientRect().height > 20).getBoundingClientRect().top; return [+(o.top - ing).toFixed(1), +(op - o.bottom).toFixed(1)]; });
      const parado = await y();
      const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left + 300, q.top + 60, q.left, q.top, q.width, q.height]; });
      await p.mouse.move(c[0], c[1]); let pico = [99, 99];
      for (let i = 0; i < 14; i++) { await p.waitForTimeout(45); const z = await y(); pico = [Math.min(pico[0], z[0]), Math.min(pico[1], z[1])]; }
      console.log(L, v, 'até o ingresso / até o bloco de baixo: parado', JSON.stringify(parado), 'menor com o mouse', JSON.stringify(pico));
      await p.waitForTimeout(500);
      await p.screenshot({ path: `f/g1-${L}-${v}-hover.png`, clip: { x: c[2] - 10, y: c[3] - 150, width: c[4] + 20, height: c[5] + 190 } });
      // a parte de fora do cartão também clica
      if (v !== 'c') { const o = await p.evaluate((v) => { const q = document.querySelector(v === 'a' ? '.c32-fita' : '.c32-papel').getBoundingClientRect(), f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return v === 'a' ? [q.left + 12, f.bottom + 4] : [q.left + q.width / 2, f.top - 3]; }, v);
        await p.mouse.click(o[0], o[1]); await p.waitForTimeout(300); console.log(L, v, 'clique na parte de fora ->', await p.evaluate(() => window.__rota14())); await p.evaluate(() => window.vai14('')); await p.waitForTimeout(300); }
      await p.mouse.move(5, 5);
    }
    if (L === 1280) {
      await p.click('.tema-btn[data-tema="escuro"], [data-tema="noite"], .tema-noite').catch(async () => { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Noite'); if (b) b.click(); }); });
      await p.waitForTimeout(500);
      for (const v of ['a', 'b', 'c']) { await p.evaluate((v) => window.mudaCont32(v), v); await p.waitForTimeout(300); await p.locator('.nv-cont').screenshot({ path: `f/g1-esc-${v}.png` }); }
    }
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
