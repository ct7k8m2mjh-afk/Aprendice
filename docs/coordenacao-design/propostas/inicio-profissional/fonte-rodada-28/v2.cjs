// Conferência dos acertos da revisão independente (rodada 28).
const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r28/v2/';
const B = 'http://127.0.0.1:8991/';
(async () => {
  const br = await chromium.launch(); const erros = [];
  const nova = async (L, H = 900) => { const p = await br.newPage({ viewport: { width: L, height: H } }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); }); return p; };
  for (const L of [1440, 1280]) {
    // ---- anos com 8 botões, prova sem simulado, largura da tela de passagem, foco na volta, bandeiras pelo teclado
    let p = await nova(L);
    await p.goto(B + 'inicio/pro28.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2800);
    await p.locator('.in2-aba.mais, [aria-label="Adicionar ou trocar provas"]').first().click(); await p.waitForTimeout(400);
    await p.locator('[role=dialog] button, .jp-op, [role=option]', { hasText: 'Fuvest' }).first().click(); await p.waitForTimeout(900);
    console.log(L, 'Fuvest:', await p.evaluate(() => { const t = document.querySelector('#pz-anos'), bs = [...t.querySelectorAll('.in2-anos2-ano')].filter((b) => !b.hidden); const tops = new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top))); return bs.length + ' botões em ' + tops.size + ' linha(s), trilho ' + Math.round(t.getBoundingClientRect().height) + ' px de altura, ' + Math.round(t.getBoundingClientRect().width) + ' de largura; pai ' + Math.round(t.parentElement.getBoundingClientRect().width); }));
    await p.locator('.in2-pasta').screenshot({ path: F + 'fuvest-' + L + '.png' });
    const larg = [];
    for (const sel of ['a[href="#/m/mat"]', 'a[href="#/flashcards"]', 'a[href="#/m/fs"]', 'a[href="#/config"]', 'a[href="#/simulados"]']) { await p.locator('.lado ' + sel).first().click(); await p.waitForTimeout(250); larg.push(await p.evaluate(() => { const r = document.querySelector('.t28').getBoundingClientRect(); return Math.round(r.left) + '+' + Math.round(r.width); })); }
    console.log(L, 'caixa de passagem (esquerda+largura):', larg.join(' | '));
    console.log(L, 'botão voltar em matéria:', await (async () => { await p.locator('.lado a[href="#/m/mat"]').click(); await p.waitForTimeout(250); return p.evaluate(() => getComputedStyle(document.querySelector('.t28-volta')).backgroundColor + ' / ' + getComputedStyle(document.querySelector('.t28-volta')).color); })(), '| em Simulados:', await (async () => { await p.locator('.lado a[href="#/simulados"]').click(); await p.waitForTimeout(250); return p.evaluate(() => getComputedStyle(document.querySelector('.t28-volta')).backgroundColor); })());
    await p.locator('.t28-volta').click(); await p.waitForTimeout(300);
    // foco na volta: clica em "Treinar" e volta
    const tr = p.locator('.in2 button, .in2 a', { hasText: /^Treinar/ }).first(); await tr.scrollIntoViewIfNeeded(); const yAntes = await p.evaluate(() => scrollY); await tr.click(); await p.waitForTimeout(300);
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    console.log(L, 'volta pelo teclado: foco em', await p.evaluate(() => (document.activeElement.textContent || '').trim().slice(0, 30)), '| rolagem', yAntes, '→', await p.evaluate(() => scrollY));
    // bandeiras pelo teclado
    await p.waitForTimeout(2500);
    console.log(L, 'bandeiras:', await p.evaluate(() => [...document.querySelectorAll('.pf.res')].map((b) => b.tabIndex + ' ' + b.getAttribute('role') + ' "' + b.getAttribute('aria-label') + '"').join(' ; ')));
    await p.evaluate(() => { const b = document.querySelector('.pf.res'); b.scrollIntoView({ block: 'center' }); b.focus(); }); await p.waitForTimeout(300);
    await p.locator('.pv-palco, .pista, .in2').first().screenshot({ path: F + 'bandeira-foco-' + L + '.png' }).catch(() => {});
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    console.log(L, 'bandeira Enter →', await p.evaluate(() => { const t = document.querySelector('.t28'); return t ? t.innerText.replace(/\n+/g, ' | ').slice(0, 150) : 'NADA'; }));
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    console.log(L, 'voltou; foco em', await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.className));
    await p.close();
    // ---- prova sem simulado
    p = await nova(L);
    await p.goto(B + 'inicio/pro28.html?jeito=a&aluno=novo'); await p.waitForTimeout(2600);
    await p.locator('.in2-pasta input').first().fill('unb'); await p.waitForTimeout(400);
    await p.locator('.in2-pasta [role=option]', { hasText: 'UnB' }).first().click(); await p.waitForTimeout(900);
    console.log(L, 'UnB: chamada visível?', await p.evaluate(() => { const c = document.querySelector('.in2-chamada'); return !!(c && c.getClientRects().length); }), '| botões:', await p.evaluate(() => [...document.querySelectorAll('#pz-anos .ac28')].map((b) => b.textContent + ' ' + Math.round(b.getBoundingClientRect().width) + 'px').join(' ¦ ')));
    await p.locator('.in2-pasta').screenshot({ path: F + 'unb-' + L + '.png' });
    await p.locator('#pz-anos .ac28', { hasText: 'Simulado' }).click(); await p.waitForTimeout(300);
    console.log(L, 'Simulado →', await p.evaluate(() => document.querySelector('.t28').innerText.replace(/\n+/g, ' | ').slice(0, 120)));
    await p.close();
    // ---- página de fora: a volta devolve a rolagem
    for (const H of [900, 720]) {
      p = await nova(L, H);
      await p.goto(B + 'inicio-pro28.html'); await p.waitForTimeout(5500);
      const d = p.frameLocator('#depois');
      for (const nome of ['Treinar', 'Ver todos']) {
        const b = d.locator('.in2 button, .in2 a', { hasText: new RegExp('^' + nome) }).first(); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
        const y0 = await p.evaluate(() => Math.round(scrollY)); await b.click(); await p.waitForTimeout(700);
        const y1 = await p.evaluate(() => Math.round(scrollY)); await d.locator('.t28-volta').click(); await p.waitForTimeout(1800);
        console.log(L + '×' + H, 'fora,', nome + ':', y0, '→ (destino)', y1, '→ (volta)', await p.evaluate(() => Math.round(scrollY)));
      }
      await p.close();
    }
  }
  // ---- dentro do índice (a página do artefato)
  const p = await nova(1440);
  await p.route('**/*', (r) => { const u = r.request().url(); if (/inicio-pro(1|2[0-5]|[5-9])|editor\.html|inicio-opcoes|mascote|noticias|painel\.html/.test(u)) return r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body></body></html>' }); return r.continue(); });
  await p.goto(B + 'index.html'); await p.waitForTimeout(7000);
  const d = p.frameLocator('#op28-quadro').frameLocator('#depois');
  for (const nome of ['Treinar', 'Ver todos', 'Continuar']) {
    const b = d.locator('.in2 button, .in2 a', { hasText: new RegExp('^' + nome) }).first(); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    const y0 = await p.evaluate(() => Math.round(scrollY)); await b.click(); await p.waitForTimeout(800);
    const y1 = await p.evaluate(() => Math.round(scrollY)); const topo = await p.evaluate(() => Math.round(document.getElementById('op28-quadro').getBoundingClientRect().top));
    await d.locator('.t28-volta').click(); await p.waitForTimeout(1900);
    console.log('índice,', nome + ':', y0, '→ (destino)', y1, 'quadro a', topo, 'px do alto → (volta)', await p.evaluate(() => Math.round(scrollY)));
  }
  console.log('ERROS', erros);
  await br.close();
})();
