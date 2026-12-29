// As duas miniaturas do quadro de comparação (o plano com 4 tarefas, antes e depois) e uma comparação parada independente
const { chromium } = require('playwright'); const fs = require('fs');
const { PNG } = require('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/node_modules/pngjs');
const E = require('./estados.cjs');
const B = 'http://127.0.0.1:8998/inicio/';
(async () => { const b = await chromium.launch();
  // miniaturas: 885 x 270 px de tela, com 2 pontos por px
  for (const [arq, nome] of [['pro37.html', 'x-antes'], ['pro38.html', 'x-depois']]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(B + arq + '?jeito=a&aluno=ativo', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await (E.E || E)['plano-4'](p); await p.waitForTimeout(900); await p.mouse.move(2, 2); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    const r = await p.evaluate(() => { const f = document.querySelector('.bp-fila'); f.scrollIntoView({ block: 'center' }); const x = f.getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height, r: x.right }; });
    console.log(arq, JSON.stringify(r));
    const x0 = Math.max(0, Math.round(r.r - 885 + 14)), y0 = Math.round(r.y + r.h / 2 - 135);
    await p.screenshot({ path: nome + '.png', clip: { x: Math.min(x0, 1440 - 885), y: y0, width: 885, height: 270 } }); await ctx.close(); }
  // comparação parada independente: 4 estados x 2 larguras
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (const [al, est] of [['ativo', 'inicio'], ['novo', 'inicio'], ['ativo', 'plano-2'], ['ativo', 'meta-mudar']]) { const fotos = [];
    for (const arq of ['pro37.html', 'pro38.html']) { const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
      await p.goto(B + arq + '?jeito=a&aluno=' + al, { waitUntil: 'load' }); await p.waitForTimeout(1500); await (E.E || E)[est](p);
      await p.addStyleTag({ content: 'canvas, video { visibility: hidden !important; } * { caret-color: transparent !important; }' }); await p.mouse.move(1, 1); await p.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo(0, 0); }); await p.waitForTimeout(3000);
      fotos.push(PNG.sync.read(await p.screenshot({ fullPage: true }))); await ctx.close(); }
    const [a, c] = fotos; let d = 0; if (a.width !== c.width || a.height !== c.height) d = -1; else for (let i = 0; i < a.data.length; i += 4) if (a.data[i] !== c.data[i] || a.data[i + 1] !== c.data[i + 1] || a.data[i + 2] !== c.data[i + 2]) d++;
    console.log(w, al, est, d === 0 ? 'igual ponto a ponto' : d + ' pontos diferentes'); }
  await b.close(); })();
