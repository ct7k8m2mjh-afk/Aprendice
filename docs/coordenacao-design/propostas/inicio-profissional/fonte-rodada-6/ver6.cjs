const { chromium } = require('playwright');
const [W, tema, op, rot] = [Number(process.argv[2] || 1440), process.argv[3] || 'claro', process.argv[4] || 'a', process.argv[5] || ''];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 300)));
  await p.goto('http://localhost:8942/inicio/pro6.html?op=' + op + (tema === 'escuro' ? '#noite' : ''), { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  const nome = `r/${rot || op}-${W}-${tema}`;
  const secs = await p.$$eval('#op > .op-sec', ss => ss.map(s => { const r = s.getBoundingClientRect(); return { c: s.className.replace('op-sec ', ''), y: Math.round(r.top + scrollY), h: Math.round(r.height) }; }));
  const tot = await p.evaluate(() => ({ H: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, iw: innerWidth }));
  // texto pequeno ou cortado
  const peq = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('#op *')) { if (!e.childNodes.length) continue; const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' '); if (!t) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || !e.getClientRects().length) continue; const fs = parseFloat(cs.fontSize); if (fs < 15) out.push([fs, t.slice(0, 30), e.className]); if (e.scrollWidth > e.clientWidth + 1 && cs.overflow !== 'visible') out.push(['corta', t.slice(0, 30), e.className]); } return out.slice(0, 20); });
  console.log(JSON.stringify({ W, tema, op, tot, secs, peq, errs }));
  await p.screenshot({ path: nome + '-pag.png', fullPage: true });
  let k = 0; for (const s of await p.$$('#op > .op-sec')) { await s.screenshot({ path: `${nome}-${k++}.png` }); }
  await b.close();
})();
