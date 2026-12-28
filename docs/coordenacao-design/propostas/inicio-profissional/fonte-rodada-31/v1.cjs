// rodada 31: fotos dos estados (mouse em cima, foco, depois de Começar, outra prova)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:8991/inicio/pro31.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2500);
  const corte = async (nome, sel, m = 10) => { const r = await p.evaluate((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }, sel); await p.screenshot({ path: `f/v1-${nome}.png`, clip: { x: Math.max(0, r[0] - m), y: Math.max(0, r[1] - m), width: r[2] + 2 * m, height: r[3] + 2 * m } }); };
  for (const v of ['a', 'b', 'c']) {
    await p.evaluate((x) => { window.mudaCont31(x); window.mudaIns31(x); }, v); await p.waitForTimeout(300);
    await p.hover(v === 'c' ? '.c31-pino' : '.nv-cont .c31'); await p.waitForTimeout(600); await corte('cont-hover-' + v, '.nv-cont-faixa', 14);
    await p.mouse.move(5, 5); await p.focus('.nv-cont .c31-vai'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); await corte('cont-foco-' + v, '.nv-cont-faixa', 14);
    await p.hover('#ins20'); await p.waitForTimeout(600); await corte('ins-hover-' + v, '.in2-ingresso', 14);
    await p.mouse.move(5, 5); await p.focus('#ins20'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); await corte('ins-foco-' + v, '.in2-ingresso', 14);
  }
  // deslizar no meio do caminho
  await p.evaluate(() => { window.mudaCont31('c'); }); await p.waitForTimeout(300);
  const g = await p.evaluate(() => { const k = document.querySelector('.c31-pino').getBoundingClientRect(); return [k.left + 26, k.top + 26]; });
  await p.mouse.move(g[0], g[1]); await p.mouse.down(); await p.mouse.move(g[0] + 120, g[1], { steps: 8 }); await p.waitForTimeout(200); await corte('cont-meio-c', '.nv-cont-faixa', 14); await p.mouse.move(g[0], g[1], { steps: 4 }); await p.mouse.up();
  // Fuvest
  await p.click('.in2-aba.mais'); await p.waitForTimeout(250);
  await p.evaluate(() => [...document.querySelectorAll('.pr14 button')].find((x) => x.textContent.trim() === 'Fuvest').click()); await p.waitForTimeout(600);
  for (const v of ['a', 'b', 'c']) { await p.evaluate((x) => window.mudaIns31(x), v); await p.waitForTimeout(300); await p.mouse.move(5, 5); await corte('fuvest-' + v, '.in2-ingresso', 14); }
  // depois de Começar (Matemática, questão 1)
  await p.click('.op .s9-m.m-mat'); await p.waitForTimeout(500); await p.click('.op .s9-t.m-mat'); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.bp-bts .pz-tecla-g').click()); await p.waitForTimeout(500); await p.evaluate(() => window.vai14('')); await p.waitForTimeout(500);
  for (const v of ['a', 'b', 'c']) { await p.evaluate((x) => window.mudaCont31(x), v); await p.waitForTimeout(300); await corte('comecou-' + v, '.nv-cont-faixa', 14); }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
