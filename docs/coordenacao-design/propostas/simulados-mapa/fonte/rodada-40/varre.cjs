const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const erros = [];
  p.on('pageerror', (e) => erros.push(String(e).slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 160)); });
  await p.addInitScript(() => { window.claude = { use: () => new Promise(() => {}) }; });
  await p.goto('http://127.0.0.1:8999/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3000);
  for (const id of ['r39', 'r38', 'r30', 'r25', 'r24', 'r23', 'c22', 'm21', 'b20']) {
    const q = p.locator('#' + id + '-quadro'); await q.evaluate((e) => e.closest('section').scrollIntoView()); await p.waitForTimeout(600); await q.scrollIntoViewIfNeeded(); await p.waitForTimeout(3200);
    const r = await p.evaluate((i) => { const f = document.getElementById(i + '-quadro'); let ok = false, al = ''; try { ok = !!f.contentWindow.__mapa21 || f.contentDocument.body.innerText.length > 200; al = f.contentWindow.__mapa21 ? f.contentWindow.__mapa21.aluno() : ''; } catch (e) { ok = 'erro'; } return { src: (f.getAttribute('src') || '').slice(0, 44), viva: ok, aluno: al, caixa: f.parentElement.clientHeight }; }, id);
    console.log(id, JSON.stringify(r)); }
  console.log('erros', erros.length, erros.slice(0, 3)); await b.close(); })();
