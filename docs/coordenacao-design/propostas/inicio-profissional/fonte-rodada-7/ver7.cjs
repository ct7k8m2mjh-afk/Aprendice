const { chromium } = require('playwright');
const W = Number(process.argv[2] || 1440);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 300)));
  await p.goto('http://localhost:8942/inicio/pro7.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio7/r/';
  const sec = p.locator('.bp');
  await sec.scrollIntoViewIfNeeded(); await p.mouse.move(5, 5);
  await sec.screenshot({ path: R + W + '-1-vazio.png' });
  await p.click('.bp-vazio'); await p.waitForTimeout(600);
  await sec.screenshot({ path: R + W + '-2-hoje.png' });
  await p.click('.bp-mt-modo button[data-m="semana"]'); await p.waitForTimeout(500);
  await sec.screenshot({ path: R + W + '-3-semana.png' });
  await p.click('.bp-mt-dia button[data-d="sex"]'); await p.waitForTimeout(300);
  await p.click('.bp-mt-t[data-k="geoCar"]', { force: true }); await p.waitForTimeout(300); // cheio: deve avisar
  await sec.screenshot({ path: R + W + '-4-sexta-cheio.png' });
  await p.click('.bp-mt-ok'); await p.waitForTimeout(900); await p.mouse.move(5, 5);
  await sec.screenshot({ path: R + W + '-5-cartoes.png' });
  await p.click('.bp-p[aria-current="true"] .pz-feito'); await p.waitForTimeout(700);
  await sec.screenshot({ path: R + W + '-6-feita.png' });
  await p.waitForTimeout(1400); await p.mouse.move(5, 5); await p.waitForTimeout(500);
  await sec.screenshot({ path: R + W + '-7-depois.png' });
  const H = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, est: window.__bp.estado() }));
  console.log(W, JSON.stringify(H), errs);
  await b.close();
})();
