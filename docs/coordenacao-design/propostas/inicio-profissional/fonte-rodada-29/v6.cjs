// rodada 29, depois da revisão: cada parada nas duas larguras (nada cortado), cada peça de pé em pelo menos uma parada,
// e a entrada apressada na pista (o camaleão tem de ficar na pista grande)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const erros = [];
  for (const [L, A] of [[1440, 900], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: L, height: A }, deviceScaleFactor: 1 });
    p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
    p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
    await p.goto('http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo&abre29=estatisticas');
    await p.waitForSelector('.es29-cena'); await p.waitForTimeout(3200);
    const viu = {};
    for (let i = 0; i < 5; i++) {
      await p.evaluate((k) => window.__es29.vaiPara(k), i); await p.waitForTimeout(i ? 5000 : 900);
      const e = await p.evaluate(() => { const s = window.__es29.estado(); const c = document.querySelector('.es29-cena').getBoundingClientRect();
        // alguma peça de pé passando da borda da janela da pista?
        const cortadas = [...document.querySelectorAll('[data-rv].on')].filter((x) => { const alvo = x.classList.contains('bd29') ? x.querySelector('button') : x; const r = alvo.getBoundingClientRect(); return r.left < c.left - 4 || r.right > c.right + 4; }).map((x) => x.className.split(' ')[0]);
        return { cam: Math.round(s.cam), x: Math.round(s.x - s.cam), y: Math.round(s.y), correndo: s.correndo, pecas: s.pecas, cortadas, baixo: Math.round(c.bottom) }; });
      e.pecas.forEach((q, k) => { if (q[3]) viu[k] = true; });
      console.log(L, 'parada', i, 'cam', e.cam, 'camaleão na tela', e.x, e.y, e.correndo ? 'CORRENDO' : '', 'de pé', e.pecas.filter((q) => q[3]).length, 'cortadas', JSON.stringify(e.cortadas), 'pé da pista', e.baixo);
      await p.locator('.es29').screenshot({ path: `f/v6-${L}-${i}.png` });
    }
    const pecas = await p.evaluate(() => window.__es29.estado().pecas);
    console.log(L, 'peças nunca de pé:', JSON.stringify(pecas.filter((_, k) => !viu[k]).map((q) => q.slice(0, 3))));
    // Tab dentro da pista, na parada das matérias: o balão pelo teclado
    await p.evaluate(() => window.__es29.vaiPara(1)); await p.waitForTimeout(4500);
    await p.locator('.tt29[data-mat="mat"]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    console.log(L, 'balão pelo teclado:', JSON.stringify(await p.evaluate(() => { const a = document.activeElement, bal = document.querySelector('.bal29'), n = bal.querySelector('.pz-mat'), cs = getComputedStyle(n); const r = bal.getBoundingClientRect(), c = document.querySelector('.es29-cena').getBoundingClientRect();
      return { foco: a && a.textContent.trim(), fonte: cs.fontFamily.split(',')[0], cor: cs.color, seta: bal.style.getPropertyValue('--seta'), dentro: r.left >= c.left && r.right <= c.right && r.bottom <= c.bottom }; })));
    await p.locator('.es29').screenshot({ path: `f/v6-${L}-balao.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    console.log(L, 'Esc devolve o foco ao totem:', await p.evaluate(() => document.activeElement && document.activeElement.dataset.mat));
    await p.close();
  }
  // entrada apressada: clicar em "Ver todas" assim que o cartão aparece
  for (const espera of [60, 150, 260, 400, 900]) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
    await p.goto('http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2200);
    await p.evaluate(() => document.querySelector('.pv-todos').scrollIntoView({ block: 'center' })); await p.waitForTimeout(espera);
    await p.locator('.pv-todos').click(); await p.waitForTimeout(4200);
    const d = await p.evaluate(() => { const c = document.querySelector('.es29-cm canvas'); const s = window.__es29.estado(); return { noLugar: !!c && /scale\(1\.25\)/.test(c.style.transform), tr: c ? c.style.transform.slice(0, 60) : 'sem canvas', motor: s.motor, x: Math.round(s.x), y: Math.round(s.y) }; });
    await p.waitForTimeout(1500);
    const d2 = await p.evaluate(() => { const c = document.querySelector('.es29-cm canvas'); return !!c && /scale\(1\.25\)/.test(c.style.transform) && /translate3d\(118\./.test(c.style.transform); });
    // e a volta: o camaleão na pista do Início, no fim, com as bandeiras
    await p.locator('.es29-volta').click(); await p.waitForTimeout(1600);
    const v = await p.evaluate(() => { const c = document.querySelector('canvas.pv-c3'); return { noInicio: !!c && !!c.closest('.pv-palco'), semEscala: !!c && !/scale/.test(c.style.transform), bandeiras: document.querySelectorAll('#op .pf.res.on').length, clique: !!c && typeof c.onclick === 'function' }; });
    console.log('entrada com', espera, 'ms:', JSON.stringify(d), 'continua no lugar', d2, '| volta', JSON.stringify(v));
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
