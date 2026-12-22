// Rodada 15: prints da página em 1440 e 1280, com o plano vazio e com 3 tarefas escolhidas
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440), EXTRA = process.argv[3] || '';
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio15/r/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: Math.round(L * 900 / 1440) } });
  const erros = [];
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
  await p.goto('http://127.0.0.1:8951/inicio/pro15.html' + (EXTRA ? '?' + EXTRA : ''));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${R}p15-${L}-vazio.png`, fullPage: true });
  // monta o plano: 3 tarefas (matéria e tema)
  const escolhe = async (im) => {
    const mais = await p.$('.bp-mais9 button'); if (mais) { await mais.click(); await p.waitForTimeout(300); }
    await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(300);
    const t = p.locator('.s9-t').first(); if (await t.count()) { await t.click(); await p.waitForTimeout(400); }
  };
  await escolhe(1); await escolhe(3); await escolhe(5);
  await p.waitForTimeout(600);
  await p.mouse.move(5, 5);
  // rola até o fim para tudo aparecer (as animações de entrada) e volta
  const alt = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alt; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(350); }
  await p.waitForTimeout(6500);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  await p.screenshot({ path: `${R}p15-${L}-plano${EXTRA ? '-' + EXTRA.replace(/\W+/g, '-') : ''}.png`, fullPage: true });
  const est = await p.evaluate(() => {
    const q = (s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return `${s} x${Math.round(r.left)} y${Math.round(r.top + scrollY)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
    return [].concat(q('.in2-pasta'), q('.nv-cont-faixa'), q('.bp-caixa9'), q('.bp-fila'), q('.grande-item'), q('.m15'), q('.pv-cartao'), q('.pv-janela'), q('.bq-cartao'), ['altura ' + document.documentElement.scrollHeight, 'rolagem lateral ' + (document.documentElement.scrollWidth > innerWidth)]);
  });
  console.log(est.join('\n'));
  console.log('erros', erros.slice(0, 6));
  await b.close();
})();
