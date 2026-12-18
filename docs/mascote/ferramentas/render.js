// Monta as seis pranchas do mascote em ../pranchas/ a partir de pranchas.html. Uso: node render.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1.25 });
  await p.goto('file://' + __dirname + '/pranchas.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  // cada prancha começa e termina em pixel inteiro da imagem final (escala 1,25): altura múltipla de 4
  await p.evaluate(() => document.querySelectorAll('.prancha').forEach(e => { e.style.height = Math.ceil(e.getBoundingClientRect().height/4)*4 + 'px'; }));
  const nomes = { p1: 'prancha-1-personagem', p2: 'prancha-2-rosto-e-olhar', p3: 'prancha-3-corpo-e-poses', p4: 'prancha-4-cor-e-camuflagem', p5: 'prancha-5-nova-cara', p6: 'prancha-6-corpo-e-movimento' };
  for (const id of Object.keys(nomes)) { await p.locator('#' + id).screenshot({ path: path.join(__dirname, '..', 'pranchas', nomes[id] + '.png') }); }
  const ruins = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
  console.log('imagens quebradas:', ruins.length, ruins.join(' '));
  await b.close();
})();
