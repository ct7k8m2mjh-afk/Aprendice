// as três formas nas outras matérias (cor da fita, do adesivo e do balão) e com número de três algarismos
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:8992/inicio/pro32.html?jeito=a&aluno=ativo&cont32=a&ins32=g'); await p.waitForTimeout(2800);
  let i = 0;
  for (const [m, nome, tema, k, n] of [['mat', 'Matemática', 'Funções: função do 2º grau e o vértice da parábola', 118, 120], ['fs', 'Filosofia e Sociologia', 'Ética e política em Aristóteles', 12, 30], ['qui', 'Química', 'Estequiometria', 1, 10]]) {
    for (const v of ['a', 'b', 'c']) {
      await p.evaluate(([m, nome, tema, k, n, v]) => { const s = document.querySelector('.nv-cont'); s.className = 'nv-cont m-' + m; document.querySelector('.nv-cont .pz-mat').textContent = nome; document.querySelector('.nv-cont-tema').textContent = tema; document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont32(v); }, [m, nome, tema, k, n, v]);
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height]; });
      await p.screenshot({ path: `f/f3-${i++}.png`, fullPage: true, clip: { x: r[0] - 8, y: r[1] - 26, width: r[2] + 16, height: r[3] + 50 } });
    }
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
