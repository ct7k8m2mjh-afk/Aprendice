// rodada 37: fotos de todos os estados do "Monte seu plano de estudos", em 1440 e 1280
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
    p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push('console: ' + m.text().slice(0, 160)); });
    const foto = async (nome) => { await p.waitForTimeout(900); const r = await p.evaluate(() => { const q = document.querySelector('.op .bp').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height, document.documentElement.scrollWidth - document.documentElement.clientWidth]; }); console.log(L, nome, 'bloco', Math.round(r[3]), 'sobra', r[4]); await p.screenshot({ path: `f/f1-${L}-${nome}.png`, fullPage: true, clip: { x: r[0] - 20, y: r[1] - 30, width: r[2] + 40, height: r[3] + 60 } }); };
    await p.goto('http://127.0.0.1:8997/inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2400);
    await foto('1-materias');
    const c = await p.evaluate(() => { const q = document.querySelector('.s9-m.m-qui').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    await p.mouse.move(c[0], c[1]); await foto('1b-mouse'); await p.mouse.move(5, 5);
    await p.click('.op .s9-m.m-mat'); await foto('2-temas');
    await p.click('.op .s9-t.m-mat'); await foto('3-plano1');
    await p.click('.bp-mais9 button'); await foto('4-mais');
    await p.goto('http://127.0.0.1:8997/inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2200); await p.fill('#s9a-q', 'gen'); await foto('6-busca');
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
