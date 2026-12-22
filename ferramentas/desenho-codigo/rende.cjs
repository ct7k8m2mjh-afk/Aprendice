const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 2 });
  const so = process.argv.slice(2); for (const f of (so.length ? so : fs.readdirSync('.').filter((x) => x.endsWith('.svg')))) { const s = fs.readFileSync(f, 'utf8'); const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/); await p.setViewportSize({ width: +w, height: +h }); await p.setContent(`<style>*{margin:0}body{background:transparent}</style>${s}`); await p.screenshot({ path: f.replace('.svg', '.png'), omitBackground: true }); }
  await b.close(); })();
