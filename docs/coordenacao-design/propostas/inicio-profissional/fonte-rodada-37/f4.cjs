// rodada 37, depois da revisão: os estados corrigidos
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
    const foto = async (nome) => { await p.waitForTimeout(800); const r = await p.evaluate(() => { const q = document.querySelector('.op .bp').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height]; }); console.log(L, nome, 'bloco', Math.round(r[3])); await p.screenshot({ path: `f/f4-${L}-${nome}.png`, fullPage: true, clip: { x: r[0] - 20, y: r[1] - 24, width: r[2] + 40, height: r[3] + 48 } }); };
    // a carga: a caixa antiga aparece em algum quadro?
    const visto = []; await p.exposeFunction('anota37', (x) => visto.push(x));
    await p.addInitScript(() => { const olha = () => { const c = document.querySelector('.op .bp > .bp-caixa9'); if (c) { const s = getComputedStyle(c); window.anota37([Math.round(performance.now()), s.boxShadow === 'none' ? 'sem' : 'COM', document.documentElement.classList.contains('r37')].join()); } if (performance.now() < 1500) requestAnimationFrame(olha); }; requestAnimationFrame(olha); });
    await p.goto('http://127.0.0.1:8997/inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2600);
    console.log(L, 'quadros da carga', visto.length, 'com a caixa:', visto.filter((x) => /COM/.test(x)).length, visto.slice(0, 3).join(' | '));
    await foto('1-materias');
    for (const m of ['ing', 'his', 'bio', 'geo', 'mat']) { await p.click('.op .s9-m.m-' + m); await foto('2-' + m); await p.click('.s9-volta'); await p.waitForTimeout(400); }
    await p.click('.op .s9-m.m-his'); await p.waitForTimeout(400); await p.click('.op .s9-t.m-his'); await p.waitForTimeout(700); await p.click('.bp-mais9 button'); await p.waitForTimeout(500); await p.click('.op .s9-m.m-his'); await foto('3-marcado');
    await p.fill('#s9a-q', 'zzzz'); await foto('4-nada');
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
