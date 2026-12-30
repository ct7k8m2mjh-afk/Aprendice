const { chromium } = require('playwright'); const { PNG } = require('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/node_modules/pngjs');
(async () => { const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (const al of ['ativo', 'novo']) { const fotos = [];
    for (const arq of ['simulados-mapa-r39.html', 'simulados-mapa-r40.html']) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await p.goto(`http://127.0.0.1:8999/${arq}?inteira=1&aluno=${al}&baixo=a`, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.dataset.pronto === '1'); await p.waitForTimeout(1800);
      const y = await p.evaluate(() => Math.floor(document.querySelector('#b2').getBoundingClientRect().top + scrollY) - 20);
      fotos.push(PNG.sync.read(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: y }, fullPage: true }))); await p.close(); }
    const [a, c] = fotos; let d = 0; if (a.width !== c.width || a.height !== c.height) d = -1; else for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - c.data[i]) + Math.abs(a.data[i + 1] - c.data[i + 1]) + Math.abs(a.data[i + 2] - c.data[i + 2]) > 6) d++;
    console.log(w, al, 'acima dos cartões de baixo:', d === 0 ? 'igual ponto a ponto' : d + ' pontos diferentes', `(${a.width}×${a.height})`); }
  await b.close(); })();
