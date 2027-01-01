// Conferência da rodada 6: as três opções, uma largura e um tema por execução.
// uso: node t6.cjs <largura> <claro|escuro>
const { chromium } = require('playwright');
const fs = require('fs');
const [W, tema] = [Number(process.argv[2] || 1440), process.argv[3] || 'claro'];
const URL = 'http://localhost:8942/inicio/pro6.html';
let falhas = 0, total = 0;
const diz = (ok, nome, extra) => { total++; if (!ok) { falhas++; console.log('  FALHA ' + nome + (extra !== undefined ? ' => ' + JSON.stringify(extra).slice(0, 400) : '')); } };

// clica no primeiro botão de feita que está de fato na tela (fora de trechos inertes ou encobertos)
const clicaFeito = (p, apertado) => p.evaluate((apertado) => {
  for (const e of document.querySelectorAll('#op > .op-sec:first-child .pz-feito[aria-pressed="' + apertado + '"]')) {
    if (e.closest('[inert]') || e.closest('[hidden]')) continue;
    e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width) continue;
    const em = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (em && (em === e || e.contains(em))) { e.click(); return true; }
  }
  return false;
}, apertado);

(async () => {
  const b = await chromium.launch();
  for (const op of ['a', 'b', 'c']) {
    console.log(`== opção ${op} ${W} ${tema}`);
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 300)));
    await p.goto(URL + '?op=' + op + (tema === 'escuro' ? '#noite' : ''), { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    diz(await p.evaluate(() => document.documentElement.dataset.theme) === (tema === 'escuro' ? 'dark' : 'light'), 'tema certo');
    diz(await p.evaluate(() => document.querySelector('#op').dataset.op) === op, 'opção certa na tela');

    // rola a página toda para acordar as entradas
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(140); }
    await p.waitForTimeout(1400);
    diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');

    // 1. os mesmos números de sempre
    const lerTudo = async () => {
      if (op !== 'c') return p.evaluate(() => document.querySelector('#op').innerText.replace(/\s+/g, ' '));
      let t = await p.evaluate(() => document.querySelector('#op .cf').innerText);
      for (let k = 0; k < 4; k++) { await p.evaluate((k) => window.__cp.vai(k), k); await p.waitForTimeout(900); t += ' ' + await p.evaluate(() => document.querySelector('#op .cp').innerText); }
      return t.replace(/\s+/g, ' ');
    };
    const txt = await lerTudo();
    for (const s of ['Plano de hoje', '14 questões para revisar', 'Eletrodinâmica', 'Estequiometria', 'Função do 2º grau', 'Meta da semana', '92', '150', '58 questões', '20 por dia', 'Meus resultados', '61', '75', '68', 'a melhor', 'Unesp 2023, 1ª fase', 'Biologia: Genética e Evolução', 'Unesp 2024, 1ª fase', 'Seu desempenho', '199', '66', '27', '132', 'Sua preparação para a Unesp', '45', '72', 'Treinar'])
      diz(txt.includes(s), 'texto presente: ' + s);
    diz(!/[—–]/.test(txt), 'sem travessão nos textos');

    // 2. período do desempenho
    if (op === 'c') { await p.evaluate(() => window.__cp.vai(2)); await p.waitForTimeout(700); }
    const seg = p.locator('#op .pz-seg');
    await seg.scrollIntoViewIfNeeded();
    await seg.locator('button[data-p="7"]').click(); await p.waitForTimeout(1100);
    const sec7 = await p.evaluate((op) => { const s = document.querySelector(op === 'c' ? '#op .cp' : '#op .pz-seg').closest('section'); return s.innerText.replace(/\s+/g, ' ') + ' ' + [...s.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '); }, op);
    diz(/\b45\b/.test(sec7) && /\b62\b/.test(sec7), '7 dias: 45 questões e 62%', sec7.slice(0, 200));
    diz(/História[^.]{0,40}sem questões/i.test(sec7), '7 dias: História sem questões', sec7.slice(0, 400));
    await seg.locator('button[data-p="tudo"]').click(); await p.waitForTimeout(1100);
    diz(await seg.locator('button[data-p="tudo"]').getAttribute('aria-pressed') === 'true', 'Tudo fica marcado');
    await seg.locator('button[data-p="30"]').click(); await p.waitForTimeout(1100);
    const sec30 = await p.evaluate(() => document.querySelector('#op .pz-seg').closest('section').innerText);
    diz(/\b199\b/.test(sec30) && /\b66\b/.test(sec30), '30 dias volta a 199 e 66%');

    // 3. passar sozinho e pausar (opções 2 e 3)
    if (op === 'b' || op === 'c') {
      const alvo = op === 'b' ? '__bp' : '__cp', chave = op === 'b' ? 'atual' : 'sel';
      await p.evaluate((op) => document.querySelector(op === 'b' ? '#op .bp' : '#op .cp').scrollIntoView({ block: 'center' }), op); await p.mouse.move(5, 5);
      const pausa = p.locator(op === 'b' ? '#op .bp .op-pausa' : '#op .cp .op-pausa');
      const est0 = await p.evaluate((a) => window[a].estado(), alvo);
      if (est0.pausado) { await pausa.click(); await p.waitForTimeout(200); }
      const a0 = (await p.evaluate((a) => window[a].estado(), alvo))[chave];
      await p.waitForTimeout(op === 'b' ? 7600 : 10200);
      const a1 = (await p.evaluate((a) => window[a].estado(), alvo))[chave];
      diz(a1 !== a0, 'passa sozinho', { a0, a1, est0 });
      if (!(await p.evaluate((a) => window[a].estado().pausado, alvo))) await pausa.click();
      await p.waitForTimeout(300);
      const a2 = (await p.evaluate((a) => window[a].estado(), alvo))[chave];
      await p.waitForTimeout(op === 'b' ? 7600 : 10200);
      const a3 = (await p.evaluate((a) => window[a].estado(), alvo))[chave];
      diz(a3 === a2, 'pausado, não passa', { a2, a3 });
      diz(/continuar|retomar|passar|voltar/i.test(await pausa.getAttribute('aria-label') || ''), 'botão de pausa diz o que faz', await pausa.getAttribute('aria-label'));
    }

    // 4. plano: marcar as quatro como feitas
    await p.evaluate(() => document.querySelector('#op > .op-sec').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
    diz((await p.locator('#op [data-conta]').first().innerText()).trim() === '0', 'plano começa em 0 de 4');
    for (let n = 1; n <= 4; n++) {
      diz(await clicaFeito(p, 'false'), 'achou botão de marcar ' + n); await p.waitForTimeout(950);
      diz((await p.locator('#op [data-conta]').first().innerText()).trim() === String(n), 'conta ' + n + ' de 4');
    }
    diz((await p.evaluate(() => window.ed.feitas().length)) === 4, 'as quatro ficaram feitas');
    diz(/Plano de hoje completo/.test(await p.evaluate(() => document.querySelector('#op > .op-sec').innerText)), 'aviso de plano completo');
    await p.screenshot({ path: `r/t-${op}-${W}-${tema}-plano-feito.png`, clip: await p.evaluate(() => { const r = document.querySelector('#op > .op-sec').getBoundingClientRect(); return { x: Math.max(0, r.x - 30), y: Math.max(0, r.y - 10), width: Math.min(innerWidth, r.width + 60), height: Math.min(900, r.height + 20) }; }) });
    // desmarcar uma
    if (op === 'a') { await p.locator('#op .ra-topo').first().click(); await p.waitForTimeout(700); }
    diz(await clicaFeito(p, 'true'), 'achou botão de desmarcar'); await p.waitForTimeout(800);
    diz((await p.locator('#op [data-conta]').first().innerText()).trim() === '3', 'desmarcar volta a 3 de 4');

    // 5. teclado: cada parada dentro das opções tem foco visível
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    if (op !== 'a') { const al = op === 'b' ? '__bp' : '__cp'; await p.evaluate((a) => window[a].pausar && window[a].pausar(true), al); }
    await p.evaluate(() => { const f = document.querySelector('#op button, #op a, #op [tabindex="0"]'); f.focus(); });
    await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
    const paradas = [];
    for (let i = 0; i < 40; i++) {
      const d = await p.evaluate(() => { const e = document.activeElement; if (!e || !e.closest('#op')) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { t: (e.getAttribute('aria-label') || e.innerText || e.className).replace(/\s+/g, ' ').slice(0, 30), anel: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, w: Math.round(r.width), h: Math.round(r.height) }; });
      if (!d) break; paradas.push(d); await p.keyboard.press('Tab');
    }
    diz(paradas.length >= 6, 'teclado chega nos controles', paradas.length);
    diz(paradas.every((d) => d.anel), 'foco visível em toda parada', paradas.filter((d) => !d.anel));
    diz(paradas.every((d) => d.h >= 28), 'nenhum alvo com menos de 28 px de altura', paradas.filter((d) => d.h < 28));
    if (op === 'c') {
      await p.locator('#op .cp-aba[aria-selected="true"]').focus(); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(700);
      diz(await p.evaluate(() => document.activeElement.id) === 'cp-aba-sims' && await p.evaluate(() => document.querySelector('#cp-painel').innerText.includes('Meus resultados')), 'seta para baixo troca o assunto');
    }

    // 6. texto pequeno ou cortado, em cada estado
    const peq = async () => p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('#op *')) { const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' '); if (!t || e.classList.contains('so-leitor')) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || !e.getClientRects().length || e.closest('[hidden]')) continue; let apagado = false; for (let x = e; x && x.id !== 'op'; x = x.parentElement) { const c = getComputedStyle(x); if (parseFloat(c.opacity) === 0 || c.visibility === 'hidden') { apagado = true; break; } } if (apagado) continue; const fs = parseFloat(cs.fontSize); if (fs < 15) out.push([fs, t.slice(0, 30), e.className]); if (e.scrollWidth > e.clientWidth + 1 && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis') out.push(['corta', t.slice(0, 30), e.className]); const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1) out.push(['fora', t.slice(0, 30), e.className]); } return out.slice(0, 12); });
    if (op === 'c') { for (let k = 0; k < 4; k++) { await p.evaluate((k) => window.__cp.vai(k), k); await p.waitForTimeout(700); const q = await peq(); diz(q.length === 0, 'sem texto pequeno ou cortado, painel ' + k, q); } }
    else { const q = await peq(); diz(q.length === 0, 'sem texto pequeno ou cortado', q); }

    // 7. axe
    { const H2 = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H2; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(140); } await p.waitForTimeout(1500); }
    await p.addScriptTag({ content: fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8') });
    const axe = await p.evaluate(async () => { const r = await window.axe.run(document.querySelector('#op'), { resultTypes: ['violations'] }); return r.violations.map((v) => v.id + '/' + v.impact + '(' + v.nodes.length + '): ' + v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' ; ')); });
    diz(axe.length === 0, 'axe sem avisos', axe);

    // 8. movimento reduzido: nada passa sozinho
    const ctx2 = await b.newContext({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce' });
    const p2 = await ctx2.newPage();
    await p2.goto(URL + '?op=' + op + (tema === 'escuro' ? '#noite' : ''), { waitUntil: 'networkidle' }); await p2.waitForTimeout(400);
    if (op !== 'a') {
      const alvo = op === 'b' ? '__bp' : '__cp', chave = op === 'b' ? 'atual' : 'sel';
      const e0 = await p2.evaluate((a) => window[a].estado(), alvo); await p2.waitForTimeout(op === 'b' ? 7600 : 10200); const e1 = await p2.evaluate((a) => window[a].estado(), alvo);
      diz(e0[chave] === e1[chave], 'movimento reduzido: não passa sozinho', { e0, e1 });
    }
    await ctx2.close();

    diz(errs.length === 0, 'sem erro no console', errs);
    await ctx.close();
  }
  console.log(`${W} ${tema}: ${total - falhas}/${total}`);
  await b.close();
})();
