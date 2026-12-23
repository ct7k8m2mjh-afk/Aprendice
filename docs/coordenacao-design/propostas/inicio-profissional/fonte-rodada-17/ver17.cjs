// prints da rodada 17 para eu olhar: primeiro acesso, cada passo do aluno e o estado de quem já estuda
// uso: node ver17.cjs [1440|1280]
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio17/r/';
const U = 'http://127.0.0.1:8951/inicio/pro17.html?jeito=a';
(async () => {
  const L = +(process.argv[2] || 1440);
  const b = await chromium.launch();
  const erros = [];
  const abre = async (extra = '') => { const p = await b.newPage({ viewport: { width: L, height: Math.round(L * 900 / 1440) } }); p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && erros.push(m.text())); await p.goto(U + extra, { waitUntil: 'load' }); await p.waitForTimeout(1800); return p; };
  let p = await abre();
  await p.screenshot({ path: `${R}a-novo-${L}.png`, fullPage: true });
  await p.locator('.r15-l2').screenshot({ path: `${R}g-prep-vazia-${L}.png` });
  // escolhe a prova, cria a meta, monta o plano, começa uma tarefa e volta
  await p.locator('.sp17-lista button', { hasText: 'ENEM' }).click(); await p.waitForTimeout(500);
  await p.locator('.mt17-op[data-n="150"]').click(); await p.waitForTimeout(500);
  for (const im of [1, 3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); const t = p.locator('.s9-t').first(); if (await t.count()) { await t.click(); await p.waitForTimeout(500); } }
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${R}b-montado-${L}.png`, fullPage: true });
  await p.evaluate(() => window.mudaPlano17('escura')); await p.waitForTimeout(900);
  await p.locator('.bp').screenshot({ path: `${R}c-escura-${L}.png` });
  await p.evaluate(() => window.mudaPlano17('clara')); await p.waitForTimeout(600);
  await p.locator('.bp-p[aria-current="true"] .pz-tecla-g').click(); await p.waitForTimeout(700);
  await p.evaluate(() => window.vai14('')); await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  await p.screenshot({ path: `${R}d-comecou-${L}.png`, fullPage: true });
  await p.locator('.mt17-muda').click(); await p.waitForTimeout(400);
  await p.locator('.r15-l1').screenshot({ path: `${R}e-mudando-${L}.png` });
  await p.close();
  p = await abre('&aluno=ativo');
  await p.screenshot({ path: `${R}f-ativo-${L}.png`, fullPage: true });
  await p.close();
  console.log('erros', erros.length, erros.slice(0, 5));
  await b.close();
})();
