// rodada 29: fotos das partes mexidas (uso: node v2.cjs <largura> <pasta>)
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440), SAI = process.argv[3] || 'f';
const BASE = 'http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=';
(async () => {
  const b = await chromium.launch();
  const erros = [];
  const abre = async (q) => {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('console', (m) => { if (m.type() === 'error') erros.push(q + ': ' + m.text().slice(0, 300)); });
    p.on('pageerror', (e) => erros.push(q + ': uncaught: ' + String(e.stack || e).slice(0, 400)));
    await p.goto(BASE + q); await p.waitForTimeout(2600); return p;
  };
  // 1. a pista: três paradas e o balão de uma matéria
  let p = await abre('ativo&abre29=estatisticas');
  await p.waitForSelector('.es29-cena'); await p.waitForTimeout(1500);
  for (const i of [1, 3]) { await p.evaluate((k) => window.__es29.vaiPara(k), i); await p.waitForTimeout(5200); await p.locator('.es29').screenshot({ path: `${SAI}/e2-${L}-${i}.png` }); }
  await p.evaluate(() => window.__es29.vaiPara(1)); await p.waitForTimeout(4200);
  await p.locator('.tt29[data-mat="qui"]').click(); await p.waitForTimeout(700);
  await p.locator('.es29').screenshot({ path: `${SAI}/e2-${L}-balao.png` });
  console.log('rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  await p.close();
  // 2. o Início do aluno ativo: o cartão da prova com cada jeito do link, a Meta e o cartão das estatísticas
  for (const v of ['0', 'a', 'b', 'c']) {
    p = await abre('ativo&ins29=' + v);
    const c = p.locator('.pz-canhoto.com-ins20').first();
    if (await c.count()) await c.screenshot({ path: `${SAI}/ins-${L}-${v}.png` });
    console.log('ins', v, JSON.stringify(await p.evaluate(() => { const a = document.querySelector('#ins20'); if (!a) return null; const r = a.getBoundingClientRect(), k = a.closest('.pz-canhoto').getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), canhoto: [Math.round(k.width), Math.round(k.height)] }; })));
    if (v === 'b') { await p.screenshot({ path: `${SAI}/ini-${L}.png`, fullPage: true }); }
    await p.close();
  }
  // 3. quem acabou de entrar
  p = await abre('novo');
  await p.screenshot({ path: `${SAI}/novo-${L}.png`, fullPage: true });
  console.log('pe17-bt visivel', await p.evaluate(() => [...document.querySelectorAll('.pe17-bt')].filter((x) => x.getClientRects().length).length));
  await p.close();
  console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
