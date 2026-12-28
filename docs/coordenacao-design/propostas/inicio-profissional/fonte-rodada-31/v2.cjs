// rodada 31, depois da revisão: estudos curtos, cupom com o mouse, deslizar no meio, carimbo de perto, contraste em Filosofia
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:8991/inicio/pro31.html?jeito=a&aluno=ativo&cont31=a&ins31=a'); await p.waitForTimeout(2500);
  const corte = async (nome, sel, m = 10, esc = 1) => { const r = await p.evaluate((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }, sel); await p.screenshot({ path: `f/v2-${nome}.png`, clip: { x: Math.max(0, r[0] - m), y: Math.max(0, r[1] - m), width: r[2] + 2 * m, height: r[3] + 2 * m } }); };
  let i = 0;
  for (const [k, n] of [[1, 1], [1, 2], [2, 5], [9, 9], [30, 45]]) { await p.evaluate(([k, n]) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont31('a'); }, [k, n]); await p.waitForTimeout(250); await corte('curto-' + (i++), '.nv-cont-faixa', 8); }
  await p.evaluate(() => { document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>45</b> de 45'; window.mudaCont31('b'); }); await p.waitForTimeout(250); await corte('curto-' + (i++), '.nv-cont-faixa', 8);
  await p.evaluate(() => { document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>7</b> de 18'; window.mudaCont31('c'); }); await p.waitForTimeout(250);
  const g = await p.evaluate(() => { const k = document.querySelector('.c31-pino').getBoundingClientRect(); return [k.left + 26, k.top + 26]; });
  await p.mouse.move(g[0], g[1]); await p.mouse.down(); await p.mouse.move(g[0] + 85, g[1], { steps: 8 }); await p.waitForTimeout(200); await corte('curto-' + (i++), '.nv-cont-faixa', 8); await p.mouse.move(g[0], g[1], { steps: 4 }); await p.mouse.up();
  await p.hover('#ins20'); await p.waitForTimeout(500); await corte('cupom-hover', '.pz-canhoto', 10);
  await p.mouse.move(5, 5); await p.evaluate(() => window.mudaIns31('b')); await p.waitForTimeout(300);
  const ctx2 = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 3 });
  await ctx2.goto('http://127.0.0.1:8991/inicio/pro31.html?jeito=a&aluno=ativo&cont31=a&ins31=b'); await ctx2.waitForTimeout(2500);
  const r = await ctx2.evaluate(() => { const q = document.querySelector('#ins20').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
  await ctx2.screenshot({ path: 'f/v2-carimbo-zoom.png', clip: { x: r[0] - 6, y: r[1] - 6, width: r[2] + 12, height: r[3] + 12 } });
  await ctx2.evaluate(() => { document.querySelector('#ins20-rot').textContent = 'Inscrição pela Fundação Carlos Chagas'; }); await ctx2.waitForTimeout(300);
  await ctx2.screenshot({ path: 'f/v2-carimbo-longo.png', clip: { x: r[0] - 6, y: r[1] - 6, width: r[2] + 12, height: r[3] + 12 } });
  // contraste do texto do deslizar em cada matéria
  const cs = await p.evaluate(() => { window.mudaCont31('c'); const sec = document.querySelector('.nv-cont'), era = sec.className; const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const rgb = (cor) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#FCFAF5'; cv.fillRect(0, 0, 1, 1); cv.fillStyle = cor; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const o = {}; for (const m of ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']) { sec.className = 'nv-cont m-' + m; const t = rgb(getComputedStyle(document.querySelector('.c31-txt')).color), f = rgb(getComputedStyle(document.querySelector('.c31-c')).backgroundColor); const a = lum(t), b2 = lum(f); o[m] = +((Math.max(a, b2) + .05) / (Math.min(a, b2) + .05)).toFixed(2); } sec.className = era; return o; });
  console.log('contraste do texto do deslizar:', JSON.stringify(cs));
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();
