// Monta as quatro pranchas do mascote em ../pranchas/ a partir de pranchas.html. Uso: node render.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 }, deviceScaleFactor: 1.25 });
  await p.goto('file://' + __dirname + '/pranchas.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  const nomes = { p1: 'prancha-1-personagem', p2: 'prancha-2-rosto-e-olhar', p3: 'prancha-3-corpo-e-poses', p4: 'prancha-4-cor-e-camuflagem' };
  for (const id of Object.keys(nomes)) { await p.locator('#' + id).screenshot({ path: path.join(__dirname, '..', 'pranchas', nomes[id] + '.png') }); }
  const ruins = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
  console.log('imagens quebradas:', ruins.length, ruins.join(' '));
  await b.close();
})();
