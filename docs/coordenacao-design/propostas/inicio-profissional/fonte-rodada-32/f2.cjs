// o canhoto nos três estados (a definir, formulário, com data), nas duas larguras, e nas provas de nome diferente
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    await p.goto('http://127.0.0.1:8992/inicio/pro32.html?jeito=a&aluno=ativo&cont32=a&ins32=g'); await p.waitForTimeout(2800);
    const foto = async (nome) => { const t = await p.evaluate(() => { const q = document.querySelector('.in2-pasta .pz-canhoto').getBoundingClientRect(), i = document.querySelector('#ins20').getBoundingClientRect(), d = document.querySelector('.pz-data').getBoundingClientRect(); return [q.left, q.top, q.width, q.height, Math.round(i.top - d.bottom), Math.round(q.bottom - i.bottom), Math.round(q.right - i.right), Math.round(i.left - q.left)]; }); await p.screenshot({ path: `f/f2-${L}-${nome}.png`, clip: { x: t[0] - 30, y: t[1] - 10, width: t[2] + 40, height: t[3] + 24 } }); console.log(L, nome, 'canhoto', Math.round(t[3]), 'folgas do carimbo: até a data', t[4], 'até o pé', t[5], 'direita', t[6], 'esquerda', t[7]); };
    await foto('definir');
    await p.click('#pz-data-bt'); await p.waitForTimeout(400); await foto('form');
    await p.fill('#pz-data-campo', '2027-11-14'); await p.click('#pz-data-form button[type=submit]'); await p.waitForTimeout(500); await foto('data');
    console.log(JSON.stringify(await p.evaluate(() => [...document.querySelector('.pz-data').children].filter((e) => e.getClientRects().length).map((e) => { const q = e.getBoundingClientRect(); return String(e.className).slice(0, 14) + ' ' + [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; }))));
    await p.click('#pz-data-bt'); await p.waitForTimeout(400); await foto('troca');
    await p.click('#pz-data-cancela'); await p.waitForTimeout(300);
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
