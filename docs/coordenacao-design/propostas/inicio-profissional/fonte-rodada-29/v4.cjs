// rodada 29: a corrida acompanhada pela câmera (fotos no meio do caminho) e o custo de cada quadro
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: L === 1440 ? 900 : 800 }, deviceScaleFactor: 1 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
  await p.goto('http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo&abre29=estatisticas');
  await p.waitForSelector('.es29-cena'); await p.waitForTimeout(3500);
  // da largada à chegada de uma vez: a cada meio segundo, onde estão a câmera e o camaleão
  await p.evaluate(() => { window.__q = []; let a = performance.now(); const f = (t) => { window.__q.push(t - a); a = t; if (window.__q.length < 900) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.locator('.es29-rota button[data-p="4"]').click();
  const linha = [];
  for (let i = 0; i < 16; i++) {
    await p.waitForTimeout(500);
    const s = await p.evaluate(() => { const e = window.__es29.estado(); return { cam: Math.round(e.cam), x: Math.round(e.x), naTela: Math.round(e.x - e.cam), correndo: e.correndo, vista: e.vista, visiveis: document.querySelectorAll('[data-rv].on').length }; });
    linha.push(`${((i + 1) / 2).toFixed(1)}s cam ${s.cam} x ${s.x} naTela ${s.naTela} ${s.correndo ? 'correndo' : 'parado'} visiveis ${s.visiveis}`);
    if (i === 3 || i === 7) await p.locator('.es29').screenshot({ path: `f/v4-${L}-meio${i}.png` });
    if (!s.correndo && i > 4) break;
  }
  console.log(linha.join('\n'));
  const q = await p.evaluate(() => window.__q.slice(5));
  q.sort((a, c) => a - c);
  console.log('quadros', q.length, 'mediana', q[q.length >> 1].toFixed(1), 'p95', q[Math.floor(q.length * .95)].toFixed(1), 'max', q[q.length - 1].toFixed(1));
  await p.waitForTimeout(3200);
  await p.locator('.es29').screenshot({ path: `f/v4-${L}-fim.png` });
  await p.locator('.es29-rota button[data-p="2"]').click(); await p.waitForTimeout(1500);
  await p.locator('.es29').screenshot({ path: `f/v4-${L}-volta.png` });
  await p.waitForTimeout(3000);
  await p.locator('.bd29 button').nth(1).hover(); await p.waitForTimeout(400);
  await p.locator('.es29').screenshot({ path: `f/v4-${L}-bandeira.png` });
  console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
