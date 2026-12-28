// rodada 35: temas compridos em 1280 e 1440, na folha sozinha (antes) e na folha com o camaleão (depois)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const TEMAS = [['m-mat', 'Matemática', 'Funções exponenciais e logarítmicas: equações'], ['m-mat', 'Matemática', 'áreas de figuras simples, unidades e escala'], ['m-fs', 'Filosofia e Sociologia', 'Filosofia política: contratualismo'], ['m-qui', 'Química', 'Equilíbrio químico e deslocamento de equilíbrio']];
  for (const L of [1280, 1440]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8995/inicio/pro35.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2500);
    for (const [cl, mat, tema] of TEMAS) for (const modo of ['b', 'd']) {
      const r = await p.evaluate(([cl, mat, tema, modo]) => { document.querySelector('.nv-cont').className = 'nv-cont ' + cl; document.querySelector('.pz-mat').textContent = mat; document.querySelector('.nv-cont-tema').textContent = tema; window.mudaCont33(modo);
        const f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); let fim = 0; for (const e of document.querySelectorAll('.nv-cont-txt .pz-mat, .nv-cont-txt .nv-cont-tema')) { const g = document.createRange(); g.selectNodeContents(e); for (const k of g.getClientRects()) fim = Math.max(fim, k.right); }
        const im = document.querySelector('.c33-atras img'); return [Math.round(f.height), im ? Math.round(im.getBoundingClientRect().left - fim) : null]; }, [cl, mat, tema, modo]);
      console.log(L, modo, r[0], 'folga', r[1], '|', mat, tema);
      if (L === 1280 && modo === 'd' && tema.startsWith('Funções')) { await p.waitForTimeout(300); const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }); await p.screenshot({ path: 'f/g1-1280.png', clip: { x: c[0] - 10, y: c[1] - 40, width: c[2] + 20, height: c[3] + 70 } }); }
    }
    await p.close();
  }
  await b.close();
})();
