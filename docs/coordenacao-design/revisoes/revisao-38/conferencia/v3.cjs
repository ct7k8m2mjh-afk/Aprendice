// conferência própria: Início — "x" fora do cartão, toque duplo, passagem automática no toque, Dia/Noite no toque
const { chromium } = require('playwright');
const U = 'http://127.0.0.1:8998/inicio/pro37.html?jeito=a&aluno=ativo';
(async () => {
  const b = await chromium.launch();
  const abre = async (w, h, toque) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!toque }); const p = await c.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 120))); await p.goto(U); await p.waitForTimeout(2500); p.__erros = erros; return p; };
  const poe = async (p, mats) => { for (let i = 0; i < mats.length; i++) { if (i > 0) { await p.click('.bp-mais9 button'); await p.waitForTimeout(700); } await p.click('.s9-m.m-' + mats[i]); await p.waitForTimeout(700); await p.click('.s9-t >> nth=0'); await p.waitForTimeout(1100); } };
  for (const [w, h] of [[1440, 900], [1280, 800]]) {
    for (const n of [1, 3, 4]) {
      const p = await abre(w, h); await poe(p, ['mat', 'qui', 'bio', 'fis'].slice(0, n));
      await p.evaluate(() => { const x = document.querySelector('.op-pausa'); if (x && !x.disabled && x.getAttribute('aria-pressed') !== 'true') x.click(); }); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const li = document.querySelector('.bp-p[aria-current="true"]'); const x = li && li.querySelector('.bp-tira9'); if (!x) return { semX: true, n: document.querySelectorAll('.bp-p').length }; const a = li.getBoundingClientRect(), q = x.getBoundingClientRect(); const cx = q.left + q.width / 2, cy = q.top + q.height / 2; const el = document.elementFromPoint(cx, cy); return { n: document.querySelectorAll('.bp-p').length, cartao: [Math.round(a.left), Math.round(a.right)], x: [Math.round(q.left), Math.round(q.right)], foraPx: Math.round(q.right - a.right), recebeToque: !!(el && (el === x || x.contains(el))), adicionar: !!document.querySelector('.bp-mais9 button') }; });
      console.log(`G1 ${w} tarefas=${n}`, JSON.stringify(r)); if (n > 1) await p.locator('.op .bp').screenshot({ path: `v3-plano${n}-${w}.png` });
      await p.context().close();
    }
  }
  // M3: toque duplo numa matéria
  for (const m of ['qui', 'bio', 'fis']) { const p = await abre(1440, 900, true); const q = await p.locator('.s9-m.m-' + m).boundingBox(); const x = q.x + q.width / 2, y = q.y + q.height / 2; await p.touchscreen.tap(x, y); await p.waitForTimeout(250); await p.touchscreen.tap(x, y); await p.waitForTimeout(1300); console.log('M3 toque duplo em', m, '→ tarefas no plano:', await p.evaluate(() => [...document.querySelectorAll('.bp-p')].map((l) => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)))); await p.context().close(); }
  // M4: passagem automática continua depois do toque no cartão?
  { const p = await abre(1440, 900, true); await poe(p, ['mat', 'qui', 'bio']); const atual = () => p.evaluate(() => [...document.querySelectorAll('.bp-p')].findIndex((l) => l.getAttribute('aria-current') === 'true')); const a0 = await atual(); const q = await p.locator('.bp-p[aria-current="true"] h4, .bp-p[aria-current="true"] .bp-corpo').first().boundingBox(); await p.touchscreen.tap(q.x + 30, q.y + 10); const t0 = Date.now(); let mudou = null; for (let i = 0; i < 26; i++) { await p.waitForTimeout(500); if (await atual() !== a0) { mudou = Date.now() - t0; break; } } console.log('M4 depois do toque no cartão aberto, a passagem automática trocou em', mudou, 'ms (null = ficou parada 13 s)'); await p.context().close(); }
  // M6: Dia/Noite no toque
  { const p = await abre(1440, 900, true); console.log('M6 toque: .tema-seg display =', await p.evaluate(() => getComputedStyle(document.querySelector('.tema-seg')).display)); await p.context().close(); const p2 = await abre(1440, 900, false); console.log('M6 mouse: .tema-seg display =', await p2.evaluate(() => getComputedStyle(document.querySelector('.tema-seg')).display)); await p2.context().close(); }
  await b.close();
})();
