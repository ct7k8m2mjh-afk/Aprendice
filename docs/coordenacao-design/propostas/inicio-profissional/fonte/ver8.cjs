// Fotos da rodada 8: caixa vazia, as três formas, busca, semana, cartões.
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio8/r/';
const U = 'http://127.0.0.1:8942/inicio/pro8.html';
const W = +(process.argv[2] || 1440);
const SO = process.argv[3] || '';
(async () => {
  const b = await chromium.launch();
  const erros = [];
  async function abre(forma) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1 });
    p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    p.on('pageerror', e => erros.push('ERRO ' + e.message));
    await p.goto(U + '?forma=' + forma);
    await p.waitForTimeout(900);
    return p;
  }
  async function foto(p, nome) {
    const el = await p.$('.bp');
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(350);
    await el.screenshot({ path: R + nome + '-' + W + '.png' });
  }
  let p = await abre('a');
  if (!SO || SO === 'vazio') await foto(p, 'vazio');
  await p.click('.bp-vazio .pz-tecla, .bp-vazio button');
  await p.waitForTimeout(500);
  if (!SO || SO === 'a') await foto(p, 'a0');
  // abre um tema e escolhe
  const temas = await p.$$('.mt-a-th');
  if (temas[0]) { await temas[0].click(); await p.waitForTimeout(300); }
  let ls = await p.$$('.mt-l');
  for (let i = 0; i < 2 && i < ls.length; i++) await ls[i + 1 < ls.length ? i + 1 : i].click();
  await p.waitForTimeout(300);
  if (!SO || SO === 'a') await foto(p, 'a1');
  await p.fill('#mt-q', 'equacao');
  await p.waitForTimeout(400);
  if (!SO || SO === 'a') await foto(p, 'a-busca');
  await p.fill('#mt-q', 'zzzz');
  await p.waitForTimeout(300);
  if (!SO || SO === 'a') await foto(p, 'a-nada');
  await p.close();

  p = await abre('b');
  await p.click('.bp-vazio button'); await p.waitForTimeout(500);
  if (!SO || SO === 'b') await foto(p, 'b0');
  const cs = await p.$$('.mt-b-m');
  if (cs[3]) { await cs[3].click(); await p.waitForTimeout(400); }
  const chips = await p.$$('.mt-chip');
  for (let i = 0; i < 3 && i < chips.length; i++) await chips[i * 2].click();
  await p.waitForTimeout(300);
  if (!SO || SO === 'b') await foto(p, 'b1');
  await p.close();

  p = await abre('c');
  await p.click('.bp-vazio button'); await p.waitForTimeout(500);
  if (!SO || SO === 'c') await foto(p, 'c0');
  console.log('estado', JSON.stringify(await p.evaluate(() => window.__plano8.estado())));
  console.log('html-c', (await p.$eval('.mt-cat', e => e.innerHTML)).slice(0, 900));
  await p.close();
  console.log('erros', erros);
  await b.close();
})();
