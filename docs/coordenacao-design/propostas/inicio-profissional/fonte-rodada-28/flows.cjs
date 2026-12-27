const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r28/';
const L = +(process.argv[2] || 1440);
(async () => {
  const br = await chromium.launch();
  const erros = [];
  const abre = async (aluno) => { const p = await br.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8991/inicio/pro28.html?jeito=a&aluno=' + aluno); await p.waitForTimeout(2800); return p; };
  const tela = (p) => p.evaluate(() => { const t = document.querySelector('.t28'); return (t ? t.innerText.replace(/\n+/g, ' | ') : 'INÍCIO (rota "' + window.__rota14() + '")') + (document.documentElement.scrollWidth > innerWidth + 1 ? ' ROLAGEM LATERAL' : ''); });
  const volta = async (p) => { const b = p.locator('.t28-volta'); if (await b.count()) { await b.click(); await p.waitForTimeout(400); } };
  const bts = (p, q) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).map((x) => (x.getAttribute('aria-label') || x.innerText).replace(/\s+/g, ' ').trim().slice(0, 40) + (x.hidden ? '(x)' : '')).join(' ¦ '), q);
  let p;
  if (process.argv[3] !== 'resto') {
  p = await abre('ativo');
  // a. bandeiras
  const nb = await p.locator('.pf.res').count(); console.log('bandeiras:', nb);
  for (let i = 0; i < nb; i++) { const f = p.locator('.pf.res .pf-chip').nth(i); await p.locator('.pv').scrollIntoViewIfNeeded(); await p.waitForTimeout(i ? 600 : 4500); const bx = await f.boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForTimeout(500); console.log(' bandeira', i, '→', await tela(p)); await volta(p); }
  // b. plano
  console.log('plano botões:', await bts(p, '.bp button, .bp a'));
  await p.locator('.bp .s9-m[data-k="rev"]').click(); await p.waitForTimeout(900);
  console.log('após Revisão:', await bts(p, '.bp button, .bp a'));
  const rv = p.locator('.bp .bp-bts .pz-tecla-g').first(); if (await rv.count()) { await rv.click(); await p.waitForTimeout(600); console.log(' Revisar →', await tela(p)); await volta(p); }
  await p.locator('.bp button', { hasText: 'Adicionar' }).first().click(); await p.waitForTimeout(700);
  console.log('após Adicionar:', (await bts(p, '.bp button, .bp a')).slice(0, 500));
  await p.locator('.bp .s9-m:not([data-k="rev"])').first().click(); await p.waitForTimeout(900);
  console.log('após matéria:', (await bts(p, '.bp button, .bp a')).slice(0, 700));
  const tm = p.locator('.bp .s9-t, .bp .s9-temas button').first(); if (await tm.count()) { await tm.click(); await p.waitForTimeout(900); console.log('após tema:', (await bts(p, '.bp button, .bp a')).slice(0, 900)); }
  const cm = p.locator('.bp .bp-bts .pz-tecla-g', { hasText: 'Começar' }).first(); if (await cm.count()) { await cm.click(); await p.waitForTimeout(600); console.log(' Começar →', await tela(p)); await volta(p); console.log(' de volta, Continue:', await p.evaluate(() => document.querySelector('.nv-cont').innerText.replace(/\s+/g, ' ').slice(0, 160))); await p.locator('.nv-cont .nv-tecla-x').click(); await p.waitForTimeout(500); console.log(' Continuar →', await tela(p)); await volta(p); }
  const ab = p.locator('.bp .pl-ir, .bp [aria-label^="Abrir"]').first(); if (await ab.count()) { await ab.click(); await p.waitForTimeout(600); console.log(' Abrir cartão →', await tela(p)); await volta(p); }
  await p.screenshot({ path: F + 'f-plano-' + L + '.png' });
  await p.close();
  }
  // c. busca
  p = await abre('ativo');
  if (process.argv[3] !== 'resto') {
  await p.locator('.busca-btn').click(); await p.waitForTimeout(400);
  console.log('busca sugestões:', await bts(p, '.b14-res button'));
  const ns = await p.locator('.b14-res button').count();
  for (let i = 0; i < ns; i++) { if (i) { await p.locator('.busca-btn').click(); await p.waitForTimeout(300); } await p.locator('.b14-res button').nth(i).click(); await p.waitForTimeout(500); console.log(' sug', i, '→', await tela(p)); await volta(p); }
  for (const q of ['gene', '2026', 'unesp', 'fis', 'zzzz']) { await p.locator('.busca-btn').click(); await p.waitForTimeout(300); await p.keyboard.type(q); await p.waitForTimeout(300); const n = await p.locator('.b14-res button').count(); console.log('busca "' + q + '":', (await bts(p, '.b14-res button, .b14-res p')).slice(0, 260));
    if (n) { await p.locator('.b14-res button').first().click(); await p.waitForTimeout(500); console.log('   1º →', await tela(p)); await volta(p); } else { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } }
  }
  // d. perfil
  await p.locator('.perfil-chip').click(); await p.waitForTimeout(300); await p.locator('.pp14 button').click(); await p.waitForTimeout(400); console.log('perfil → Configurações →', await tela(p)); await volta(p);
  // h. tema
  const at = () => p.evaluate(() => [...document.documentElement.attributes].map((a) => a.name + '=' + a.value.slice(0, 60)).join(' ')); const t0 = await at(); await p.locator('button[aria-label^="Noite"]').click(); await p.waitForTimeout(400); const t1 = await at(); console.log('tema muda:', t0 !== t1, '|', t1.slice(0, 200)); await p.locator('button[aria-label^="Dia"]').click(); await p.waitForTimeout(300); console.log('tema volta:', (await at()) === t0);
  // g. data
  await p.locator('#pz-data-bt').click(); await p.waitForTimeout(300); await p.locator('#pz-data-form button[type=submit]').click(); await p.waitForTimeout(300);
  console.log('data vazia →', await p.evaluate(() => { const a = document.querySelector('.erro28'); return a.hidden ? '(sem aviso)' : a.textContent; }), '| foco:', await p.evaluate(() => document.activeElement.id));
  await p.locator('.pz-canhoto').screenshot({ path: F + 'f-data-aviso-' + L + '.png' });
  await p.locator('#pz-data-campo').fill('2020-01-01'); await p.locator('#pz-data-form button[type=submit]').click(); await p.waitForTimeout(300); console.log('data passada →', await p.evaluate(() => document.querySelector('.erro28').textContent));
  await p.locator('#pz-data-campo').fill('2027-11-07'); await p.waitForTimeout(100); console.log('aviso some ao digitar:', await p.evaluate(() => document.querySelector('.erro28').hidden));
  await p.locator('#pz-data-form button[type=submit]').click(); await p.waitForTimeout(400); console.log('data boa →', await p.evaluate(() => document.querySelector('.pz-data').innerText.replace(/\s+/g, ' ')));
  // e. + provas
  for (const nome of ['ENEM', 'Fuvest', 'UFU', 'UERJ']) {
    await p.locator('.in2-aba.mais').click(); await p.waitForTimeout(300); if (nome === 'ENEM') console.log('lista +:', await bts(p, '.pr14 button'));
    await p.locator('.pr14 button', { hasText: nome }).first().click(); await p.waitForTimeout(700);
    console.log(nome, 'anos:', await bts(p, '#pz-anos .in2-anos2-ano'), '| inscrição:', await p.evaluate(() => (document.querySelector('#ins20') || {}).innerText.replace(/\s+/g, ' ')));
    await p.locator('#pz-anos .in2-anos2-ano:not([hidden])').first().click(); await p.waitForTimeout(400); console.log('  1º ano →', await tela(p)); await volta(p);
    if (nome === 'Fuvest') await p.locator('.in2-pasta').screenshot({ path: F + 'f-fuvest-' + L + '.png' });
    await p.locator('a.ins20').click(); await p.waitForTimeout(400); console.log('  inscrição →', await tela(p)); await volta(p);
  }
  await p.locator('.busca-btn').click(); await p.waitForTimeout(300); console.log('busca com UERJ:', await bts(p, '.b14-res button')); await p.keyboard.press('Escape');
  await p.close();
  // f. primeiro acesso
  p = await abre('novo');
  console.log('NOVO: rápidas:', await bts(p, '.sp17-lista button'));
  console.log('novo botões:', (await bts(p, '.conteudo.in2 button, .conteudo.in2 a')).slice(0, 900));
  await p.screenshot({ path: F + 'f-novo-' + L + '.png', fullPage: true });
  const campo = p.locator('.sp17 input, .sp18 input, .in2-pasta input[type=search], .in2-pasta input[type=text]').first();
  if (await campo.count()) { await campo.fill('unb'); await p.waitForTimeout(500); console.log('busca de prova "unb":', await bts(p, '.in2-pasta [role=option], .in2-pasta .sp18-res button, .in2-pasta li button')); }
  await p.screenshot({ path: F + 'f-novo-unb-' + L + '.png' });
  await p.close();
  console.log('ERROS', erros);
  await br.close();
})();
