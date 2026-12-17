// prints de cada painel da opção 3 e dos estados do plano
const { chromium } = require('playwright');
const [W, tema] = [Number(process.argv[2] || 1440), process.argv[3] || 'claro'];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 300)));
  await p.goto('http://localhost:8942/inicio/pro6.html?op=c' + (tema === 'escuro' ? '#noite' : ''), { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  const cp = await p.$('#op .cp');
  for (let k = 0; k < 4; k++) {
    await p.evaluate((k) => window.__cp.vai(k), k);
    await p.waitForTimeout(900);
    await cp.screenshot({ path: `r/c-${W}-${tema}-painel${k}.png` });
    if (k === 2) {
      for (const per of ['7', 'tudo']) {
        const bt = await p.$(`#cp-painel .pz-seg button[data-v="${per}"], #cp-painel .pz-seg button[data-p="${per}"]`);
        if (bt) { await bt.click(); await p.waitForTimeout(900); await cp.screenshot({ path: `r/c-${W}-${tema}-painel2-${per}.png` }); }
        else console.log('sem botão de período', per, await p.$$eval('#cp-painel .pz-seg button', bs => bs.map(x => x.outerHTML.slice(0, 120))));
      }
    }
    const info = await p.evaluate(() => { const pal = document.querySelector('#cp-painel'); const r = pal.getBoundingClientRect(); const f = pal.firstElementChild.getBoundingClientRect(); return { palco: [Math.round(r.width), Math.round(r.height)], dentro: [Math.round(f.width), Math.round(f.height)], sw: document.documentElement.scrollWidth }; });
    console.log(k, JSON.stringify(info));
  }
  console.log(JSON.stringify(errs));
  await b.close();
})();
