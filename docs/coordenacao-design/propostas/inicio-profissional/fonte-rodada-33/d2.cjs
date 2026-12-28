const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto('http://127.0.0.1:8993/inicio/pro33.html?jeito=a&aluno=ativo&cont33=c1&ins33=c'); await p.waitForTimeout(2300);
  // os nomes mais compridos de tema: quanto de largura a linha "matéria + tema" pede
  const r = await p.evaluate(() => { const out = []; const l = document.querySelector('.nv-cont-linha'); const cs = getComputedStyle(l);
    for (const [m, t] of [['Matemática', 'áreas de figuras simples, unidades e escala'], ['Filosofia e Sociologia', 'Filosofia política: contratualismo'], ['Matemática', 'volume, capacidade em litros e escala'], ['Biologia', 'Genética: 1ª lei de Mendel']]) {
      document.querySelector('.pz-mat').textContent = m; document.querySelector('.nv-cont-tema').textContent = t; l.style.whiteSpace = 'nowrap'; l.style.width = 'max-content'; out.push([m, t.length, Math.round(l.getBoundingClientRect().width)]); l.style.whiteSpace = ''; l.style.width = ''; }
    return { out, disp: cs.display, gap: cs.gap, txt: getComputedStyle(document.querySelector('.nv-cont-txt')).cssText.slice(0, 0), pad: getComputedStyle(document.querySelector('.nv-cont-faixa')).padding, cols: getComputedStyle(document.querySelector('.nv-cont-faixa')).gridTemplateColumns, g: getComputedStyle(document.querySelector('.nv-cont-faixa')).gap }; });
  console.log(JSON.stringify(r));
  await b.close();
})();
