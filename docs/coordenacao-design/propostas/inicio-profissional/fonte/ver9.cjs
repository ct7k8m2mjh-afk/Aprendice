// Prints das duas opções da rodada 9, para eu conferir (deviceScaleFactor 1).
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio9/r/';
const U = 'http://127.0.0.1:8942/inicio/pro9.html';
(async () => {
  const b = await chromium.launch();
  for (const L of [1440, 1280]) {
    const pg = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    const erros = [];
    pg.on('pageerror', (e) => erros.push(String(e)));
    pg.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    const foto = async (nome, sel) => {
      await pg.waitForTimeout(500);
      const el = pg.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      await pg.evaluate((s) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 110); }, sel);
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: R + L + '-' + nome + '.png' });
    };
    // ---- jeito a
    await pg.goto(U + '?jeito=a', { waitUntil: 'load' });
    await pg.waitForTimeout(1200);
    await foto('a1-vazio', '.bp');
    await pg.click('.s9-m[data-mat="mat"]');
    await foto('a2-mat', '.bp');
    await pg.click('.s9-tit .s9-volta');
    await pg.click('.s9-m[data-mat="fs"]');
    await foto('a3-fs', '.bp');
    await pg.click('.s9-tit .s9-volta');
    await pg.click('.s9-m[data-mat="bio"]');
    await foto('a4-bio', '.bp');
    await pg.click('.s9-t >> nth=9');
    await foto('a5-um', '.bp');
    await pg.click('.bp-mais9 button');
    await foto('a6-mais', '.bp');
    await pg.fill('.s9-busca input', 'log');
    await foto('a7-busca', '.bp');
    await pg.click('.s9-t >> nth=0');
    await pg.click('.bp-mais9 button'); await pg.click('.s9-m[data-k="rev"]');
    await foto('a8-tres', '.bp');
    await pg.click('.bp-mais9 button'); await pg.click('.s9-m[data-mat="qui"]'); await pg.click('.s9-t >> nth=3');
    await foto('a9-quatro', '.bp');
    await pg.close();
    // ---- jeito b
    const p2 = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p2.on('pageerror', (e) => erros.push(String(e)));
    const f2 = async (nome, sel, topo) => {
      await p2.waitForTimeout(500);
      await p2.evaluate(([s, t]) => { const e = document.querySelector(s); window.scrollTo(0, t ? 0 : e.getBoundingClientRect().top + scrollY - 110); }, [sel, topo]);
      await p2.waitForTimeout(250);
      await p2.screenshot({ path: R + L + '-' + nome + '.png' });
    };
    await p2.goto(U + '?jeito=b', { waitUntil: 'load' });
    await p2.waitForTimeout(1200);
    await f2('b1-vazio', '.bp');
    await p2.click('.bp-vz-bt');
    await f2('b2-tela', '#tela-plano', true);
    await p2.click('.s9-m[data-mat="mat"]');
    await f2('b3-mat', '#tela-plano', true);
    await p2.click('.s9-t >> nth=4');
    await p2.click('.s9-m[data-k="rev"]');
    await p2.click('.s9-m[data-mat="bio"]'); await p2.click('.s9-t >> nth=9');
    await f2('b4-tres', '#tela-plano', true);
    await p2.fill('.s9-busca input', 'revolução');
    await f2('b5-busca', '#tela-plano', true);
    await p2.click('.s9-t >> nth=1');
    await f2('b6-cheio', '#tela-plano', true);
    await p2.click('.t9-pronto');
    await f2('b7-volta', '.bp');
    console.log(L, 'rolagem lateral', await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'erros', erros);
    await p2.close();
  }
  await b.close();
})();
