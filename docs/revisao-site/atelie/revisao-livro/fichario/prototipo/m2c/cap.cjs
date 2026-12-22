const { chromium } = require('playwright'); const D = __dirname + '/';
(async () => { const b = await chromium.launch(); const T = (process.argv[2] || 'topico,mapa,abre,licao,exemplo,licao8').split(','), [w, h] = (process.argv[3] || '1440x900').split('x').map(Number), esc = process.argv[4] === 'escuro';
  for (const t of T) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.argv[5] || 1), reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.log(t, 'ERRO', e.message)); await p.goto('file://' + D + 'index.html?t=' + t + (esc ? '&tema=escuro' : '')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700); await p.screenshot({ path: `${D}ver-${t}${esc ? '-esc' : ''}-${w}.png` }); await p.close(); }
  await b.close(); })();
