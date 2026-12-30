const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const erros = [];
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (const al of ['ativo', 'novo']) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
    await p.goto(`http://127.0.0.1:8999/simulados-mapa-r40.html?inteira=1&aluno=${al}`, { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const b2 = await p.locator('#b2').boundingBox(), b4 = await p.locator('#b4').boundingBox(); const x0 = w === 1440 ? 260 : 232;
    await p.screenshot({ path: `r40-${w}-${al}.png`, clip: { x: x0, y: b2.y - 16, width: w - x0, height: b4.y + b4.height - b2.y + 40 }, fullPage: true });
    const t = await p.evaluate(() => { const o = {}; o.pct = (document.body.innerText.match(/[^\n]*%[^\n]*/g) || []).slice(0, 8); o.seus = (document.body.innerText.match(/[^\n]*Seus simulados[^\n]*/g) || []); o.t3 = document.querySelector('#t3').innerText; const t3 = document.querySelector('#t3'); o.t3h = Math.round(t3.getBoundingClientRect().height);
      o.bn = [...document.querySelectorAll('.r-bi')].map((e) => { const d = e.querySelector('.r-bd').getBoundingClientRect(), n = e.querySelector('.r-bn').getBoundingClientRect(); return e.querySelector('.r-bn').innerText.replace(/\s+/g, '') + ' canhoto ' + Math.round(d.width) + ' número ' + Math.round(n.width) + ' folga ' + Math.round((d.width - n.width) / 2); });
      o.hist = [...document.querySelectorAll('.hist li')].map((e) => e.innerText.replace(/\n+/g, ' | ')); o.sub = (document.querySelector('.r-sub') || {}).innerText; o.cert = (document.querySelector('.r-certas') || {}).innerText; o.rv = [...document.querySelectorAll('.r-v')].map((e) => e.innerText).join(' ');
      const z = document.querySelector('.rz-canhoto'); if (z) { const a = z.getBoundingClientRect(), n = z.querySelector('.rz-n').getBoundingClientRect(); o.zero = 'canhoto ' + Math.round(a.width) + ' quadrinhos ' + Math.round(n.width) + ' | ' + document.querySelector('.r-zero').innerText.replace(/\n+/g, ' | ').slice(0, 200); }
      o.rolagem = document.documentElement.scrollWidth > innerWidth; return o; });
    console.log(w, al, JSON.stringify(t)); await p.close(); }
  console.log('erros', erros.length, erros.slice(0, 3)); await b.close(); })();
