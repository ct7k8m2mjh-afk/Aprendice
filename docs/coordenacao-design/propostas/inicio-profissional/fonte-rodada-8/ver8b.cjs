// Fotos da rodada 8, parte 2: formas B e C com escolhas, semana, cartões e sombras de perto.
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio8/r/';
const U = 'http://127.0.0.1:8942/inicio/pro8.html';
const W = +(process.argv[2] || 1440);
(async () => {
  const b = await chromium.launch();
  const erros = [];
  async function abre(forma, dsf) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: dsf || 1 });
    p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    p.on('pageerror', e => erros.push('ERRO ' + e.message));
    await p.goto(U + '?forma=' + forma);
    await p.waitForTimeout(900);
    return p;
  }
  async function foto(p, nome) {
    await p.mouse.move(5, 300);
    const el = await p.$('.bp');
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(400);
    await el.screenshot({ path: R + nome + '-' + W + '.png' });
  }
  let p = await abre('a');
  await p.click('.bp-vazio button'); await p.waitForTimeout(400);
  await foto(p, 'a0');
  await p.close();

  p = await abre('b');
  await p.click('.bp-vazio button'); await p.waitForTimeout(400);
  await foto(p, 'b0');
  await p.click('.mt-b-m[data-bmat="qui"]'); await p.waitForTimeout(400);
  let chips = await p.$$('.mt-chip');
  await chips[1].click(); await chips[4].click();
  await foto(p, 'b1');
  await p.close();

  p = await abre('c');
  await p.click('.bp-vazio button'); await p.waitForTimeout(400);
  await p.click('.mt-c-b[data-cmat="fis"]'); await p.waitForTimeout(300);
  await foto(p, 'c1');
  const t2 = await p.$$('.mt-c-2 .mt-c-b');
  await t2[3].click(); await p.waitForTimeout(300);
  let ls = await p.$$('.mt-c-3 .mt-l');
  await ls[1].click(); await ls[2].click();
  await p.click('.mt-rev');
  await p.click('.mt-c-b[data-cmat="his"]'); await p.waitForTimeout(200);
  await (await p.$$('.mt-c-2 .mt-c-b'))[2].click(); await p.waitForTimeout(200);
  ls = await p.$$('.mt-c-3 .mt-l');
  await ls[0].click();
  await foto(p, 'c2');
  // semana
  await p.click('.bp-mt-modo button:nth-of-type(2), .bp-mt-modo [data-modo="semana"]').catch(e => console.log('modo', e.message.slice(0, 80)));
  await p.waitForTimeout(400);
  await foto(p, 'c-sem');
  await p.click('.bp-mt-ok'); await p.waitForTimeout(1200);
  await foto(p, 'cartoes');
  await p.close();

  // sombras de perto, 2x
  p = await abre('c', 2);
  await p.click('.bp-vazio button'); await p.waitForTimeout(300);
  await p.click('.bp-mt-pe .bp-mt-link'); await p.waitForTimeout(300);
  await p.click('.bp-mt-ok'); await p.waitForTimeout(1500);
  await p.mouse.move(5, 300);
  const f = await p.$('.bp-fila');
  await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await f.screenshot({ path: R + 'sombra-nova-' + W + '.png' });
  console.log('estado', JSON.stringify(await p.evaluate(() => window.__plano8.estado().plano)));
  await p.close();
  console.log('erros', erros);
  await b.close();
})();
