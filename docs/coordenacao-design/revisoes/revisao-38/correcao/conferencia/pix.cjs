// conferência independente: tela parada, antiga x nova, ponto a ponto
const { chromium } = require('playwright');
const { PNG } = require('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/node_modules/pngjs');
const B = 'http://127.0.0.1:8999/';
const ESTADOS = [
  ['base', async (p) => {}],
  ['novo', async (p) => { await p.evaluate(() => window.__mapa21.aluno('novo')); }],
  ['uf-MG', async (p) => { await p.evaluate(() => window.__mapa21.uf('MG')); }],
  ['uf-AM', async (p) => { await p.evaluate(() => window.__mapa21.uf('AM')); }],
  ['unicamp', async (p) => { await p.evaluate(() => window.__mapa21.prova('Unicamp')); }],
  ['enem', async (p) => { await p.evaluate(() => window.__mapa21.prova('ENEM')); }],
  ['enem-2023-d2', async (p) => { await p.evaluate(() => window.__mapa21.prova('ENEM')); await p.waitForTimeout(300); await p.locator('[data-ano="2023"]').click(); await p.locator('[data-parte="d2"]').click(); }],
  ['busca-uni', async (p) => { await p.fill('#q', 'uni'); }],
  ['resultado', async (p) => { await p.locator('.r-bi').nth(1).click(); }],
  ['unesp-2022', async (p) => { await p.evaluate(() => window.__mapa21.prova('Unesp')); await p.waitForTimeout(300); await p.locator('[data-ano="2022"]').click(); }],
];
(async () => {
  const b = await chromium.launch(); let dif = 0, n = 0;
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (const [nome, faz] of ESTADOS) {
    const fotos = {};
    for (const arq of ['simulados-mapa-r30.html', 'simulados-mapa-r38.html']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
      await p.goto(B + arq + '?inteira=1', { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.dataset.pronto === '1'); await p.waitForTimeout(300);
      try { await faz(p); } catch (e) { console.log('   erro em ' + nome + ' ' + arq + ': ' + String(e).slice(0, 120)); }
      await p.waitForTimeout(700); await p.mouse.move(1, 1); await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); }); await p.waitForTimeout(200);
      fotos[arq] = PNG.sync.read(await p.screenshot({ fullPage: true })); if (arq.includes('r38')) await p.screenshot({ path: `fotos/pix-${w}-${nome}.png` }); await ctx.close();
    }
    const [a, c] = Object.values(fotos); let d = 0, maxd = 0;
    if (a.width !== c.width || a.height !== c.height) { d = -1; } else for (let i = 0; i < a.data.length; i++) { const x = Math.abs(a.data[i] - c.data[i]); if (x) { d++; if (x > maxd) maxd = x; } }
    n++; if (d) dif++; console.log(`${w} ${nome}: ${d === 0 ? 'IGUAL' : d === -1 ? 'TAMANHO DIFERENTE ' + a.width + 'x' + a.height + ' / ' + c.width + 'x' + c.height : d + ' valores diferentes, salto máximo ' + maxd}`);
  }
  console.log(`total ${n}, diferentes ${dif}`); await b.close();
})();
