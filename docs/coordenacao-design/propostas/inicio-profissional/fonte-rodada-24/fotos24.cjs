// Fotos das fases do camaleão (só o banner) e da página inteira. Uso: node fotos24.cjs <pagina> <largura> [extra da URL]
const { chromium } = require('playwright');
const [pagina, largS, extra] = process.argv.slice(2);
const larg = +largS || 1440, alt = Math.round(larg * 900 / 1440);
const P = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r24/ini/fotos/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: larg, height: alt } });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto('http://127.0.0.1:8971/inicio/' + pagina + '.html?jeito=a&aluno=novo' + (extra || ''));
  await p.waitForFunction(() => window.__cm20 && window.__cm20.estado().fase === 'parado', null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  const nome = pagina + '-' + larg + (extra ? '-' + extra.replace(/[^a-z0-9]/gi, '') : '');
  await p.screenshot({ path: P + nome + '-pagina.png', fullPage: true });
  await p.evaluate(() => scrollTo(0, 0));
  const clip = await p.evaluate(() => { const c = document.querySelector('.cm20').getBoundingClientRect(), n = document.querySelector('.nv-cont').getBoundingClientRect(); return { x: Math.round(n.left), y: Math.round(Math.min(c.top, n.top) - 8), width: Math.round(Math.min(n.width, 760)), height: Math.round(Math.max(c.bottom, n.bottom) - Math.min(c.top, n.top) + 16) }; });
  // a entrada de novo, com a página assentada: fotos em instantes marcados
  await p.evaluate(() => window.reveCamaleao20());
  await p.waitForFunction(() => ['espera', 'camuflado'].includes(window.__cm20.estado().fase), null, { polling: 16 });
  const t0 = Date.now();
  const fotos = [];
  for (const ms of [150, 650, 900, 1150, 1500, 2100, 2800, 4300, 5000]) {
    const falta = ms - (Date.now() - t0); if (falta > 0) await p.waitForTimeout(falta);
    const e = await p.evaluate(() => window.__cm20.estado());
    await p.screenshot({ path: P + nome + '-t' + String(ms).padStart(4, '0') + '.png', clip });
    fotos.push({ pedido: ms, real: Date.now() - t0, fase: e.fase, tempo: e.tempo, frente: e.frente });
  }
  await p.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 20000 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: P + nome + '-parado.png', clip });
  const rol = await p.evaluate(() => ({ lateral: document.documentElement.scrollWidth - document.documentElement.clientWidth, estado: window.__cm20.estado() }));
  console.log(JSON.stringify({ nome, fotos, rol, erros }));
  await b.close();
})();
