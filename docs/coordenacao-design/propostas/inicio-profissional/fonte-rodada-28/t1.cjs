const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r28/';
(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:8991/inicio/pro28.html?jeito=a&aluno=ativo'); await p.waitForTimeout(3000);
  const rotas = ['m/mat', 't/bio/B06', 'q/cont', 'q/rev', 'sim/2023', 'sim/2026', 'simulados', 'simulados/resultados', 'res/0', 'flashcards', 'revisao', 'config', 'fora', 'sim/2027', 'provas/x'];
  for (const r of rotas) {
    const ok = await p.evaluate((r) => window.vai14(r), r);
    const t = await p.evaluate(() => { const t = document.querySelector('.t28'); return t ? t.innerText.replace(/\n+/g, ' | ') : '(sem tela)'; });
    const menu = await p.evaluate(() => (document.querySelector('.item-nav.ativo') || {}).title);
    console.log(r, ok, '=>', t, '[menu:', menu + ']');
    await p.evaluate(() => window.vai14(''));
  }
  const its = await p.evaluate(() => Object.keys(window.__d28.IT8).slice(0, 5));
  console.log('IT8', its);
  await p.evaluate((k) => window.vai14('q/' + k), its[0]); console.log(await p.evaluate(() => document.querySelector('.t28').innerText.replace(/\n+/g, ' | ')));
  await p.screenshot({ path: F + 't1-q.png' });
  await p.evaluate(() => window.vai14('m/mat')); await p.screenshot({ path: F + 't1-mat.png' });
  await p.evaluate(() => window.vai14(''));
  console.log('anos', await p.evaluate(() => [...document.querySelectorAll('#pz-anos .in2-anos2-ano')].map((b) => b.textContent + (b.hidden ? '(x)' : '')).join(' ')));
  console.log('ERROS', erros);
  await br.close();
})();
