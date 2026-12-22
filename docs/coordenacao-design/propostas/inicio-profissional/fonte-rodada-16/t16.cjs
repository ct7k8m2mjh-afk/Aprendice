// Testes da rodada 16 do Início (cartões do plano soltos e menores, títulos variados, prévia de página inteira).
// Roda em 1440 e 1280: NODE_PATH=$(npm root -g) node t16.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const U = 'http://127.0.0.1:8951/inicio/pro16.html';
const AXE = fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8');
let ok = 0, falhou = 0;
const t = (nome, cond, extra) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, extra === undefined ? '' : JSON.stringify(extra)); } };
const E = (p) => p.evaluate(() => window.__plano9.estado());
const BP = (p) => p.evaluate(() => window.__bp.estado());
const semRolagem = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
// letras menores que 15 px na tela (dentro da pista, a letra é multiplicada pelo quanto a pista encolheu)
const pequenos = (p) => p.evaluate(() => [...document.querySelectorAll('#principal .conteudo:not([hidden]) *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && !e.closest('.so-leitor, [aria-hidden="true"]:not(.pf-n)'))
  .map((e) => { const palco = e.closest('.pv-palco'); const k = palco ? palco.getBoundingClientRect().width / palco.offsetWidth : 1; return [e.className || e.tagName, +(parseFloat(getComputedStyle(e).fontSize) * k).toFixed(1)]; }).filter((x) => x[1] < 14.95));
const alvos = (p) => p.evaluate(() => [...document.querySelectorAll('#principal .conteudo:not([hidden]) :is(button, a, input)')].filter((e) => e.getClientRects().length && !e.closest('[inert]') && !e.closest('.in2-pasta')).map((e) => { const q = e.getBoundingClientRect(); return [e.className, Math.round(q.width), Math.round(q.height)]; }).filter((x) => x[1] < 44 || x[2] < 44));
const axe = async (p, onde) => { await p.waitForTimeout(900); await p.evaluate(AXE); return p.evaluate(async (o) => (await window.axe.run(o, { resultTypes: ['violations'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + (v.nodes[0].target || []).join(' ')), onde); };
const caixa = (p, s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; });
const escolhe = async (p, im) => {
  const mais = await p.$('.bp-mais9 button'); if (mais) { await mais.click(); await p.waitForTimeout(250); }
  await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(250);
  const tm = p.locator('.s9-t').first(); if (await tm.count()) { await tm.click(); await p.waitForTimeout(350); }
};

(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    console.log('largura', W);
    const erros = [];
    const nova = async (extra, opts) => {
      const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, ...(opts || {}) });
      const p = await ctx.newPage();
      p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
      await p.goto(U + (extra || ''), { waitUntil: 'load' }); await p.waitForTimeout(900);
      return p;
    };

    /* ---------- 1. começa pela escolha; os cartões só aparecem depois de escolher ---------- */
    let p = await nova();
    let e = await E(p);
    t('começa na escolha, com o plano vazio', e.vista === 'escolha' && e.plano.length === 0, e);
    t('sem cartões alternando antes de escolher', !(await p.$('.bp-fila')));
    t('a escolha fica dentro da caixa do plano', !!(await p.$('.bp .bp-caixa9 .s9-m')));
    t('sem rolagem lateral (vazio)', await semRolagem(p));
    t('sem letra menor que 15 px (vazio)', (await pequenos(p)).length === 0, await pequenos(p));
    t('alvos de toque com 44 px (vazio)', (await alvos(p)).length === 0, await alvos(p));
    let ax = await axe(p, '#principal');
    t('axe sem violações (vazio)', ax.length === 0, ax);

    /* ---------- 2. escolhe uma matéria e um tema: entram os cartões que se alternam, dentro da caixa ---------- */
    await escolhe(p, 1);
    e = await E(p);
    t('a tarefa entrou no plano', e.plano.length === 1 && e.vista === 'inicio', e);
    const solto = await p.$eval('.bp .pc15', (x) => { const s = getComputedStyle(x); return { fundo: s.backgroundColor, borda: s.borderTopWidth, sombra: s.boxShadow, pad: s.paddingLeft }; });
    t('os cartões do plano estão soltos: sem caixa em volta (sem fundo, borda, sombra nem barra)', solto.fundo === 'rgba(0, 0, 0, 0)' && solto.borda === '0px' && solto.sombra === 'none' && solto.pad === '0px', solto);
    t('o título Plano de hoje fica em cima dos cartões', (await p.$eval('.pc15 #bp-t', (x) => x.textContent.trim())) === 'Plano de hoje');
    t('não sobrou a caixa de quatro lugares da rodada 14', !(await p.$('.pl-fila')));
    await escolhe(p, 3); await escolhe(p, 5);
    e = await E(p);
    t('três tarefas no plano', e.plano.length === 3, e);
    const cf = await caixa(p, '.bp-fila'), cc = await caixa(p, '.bp-caixa9');
    t('a fileira dos cartões ficou menor: 272 px (era 320)', cf.h === 272, cf);
    t('o plano inteiro (título e cartões) tem até 340 px', cc.h <= 340, cc);
    t('há a vaga Adicionar com menos de 4 tarefas', !!(await p.$('.bp-mais9 button')));
    let bp = await BP(p);
    t('o cartão aberto é o que acabou de entrar', bp.atual === 2, bp);
    await p.waitForTimeout(900);
    const largo = await p.$$eval('.bp-p', (l) => l.map((x) => Math.round(x.getBoundingClientRect().width)));
    t('um cartão largo e os outros estreitos', largo[2] > largo[0] * 2.5 && Math.abs(largo[0] - largo[1]) < 3, largo);
    t('o cartão fechado ficou mais estreito que na rodada 15', largo[0] <= (W >= 1440 ? 128 : 122), largo);
    const cabe = await p.$$eval('.bp-p', (l) => l.map((x) => { const a = x.querySelector('.bp-aba .pz-mat'), r = a.getBoundingClientRect(), c = x.getBoundingClientRect(); return x.getAttribute('aria-current') === 'true' || (r.left >= c.left + 2 && r.right <= c.right - 2); }));
    t('o nome da matéria cabe no cartão fechado', cabe.every(Boolean), cabe);
    const txt = await p.$eval('.bp-p[aria-current="true"] .bp-txt', (x) => ({ sh: x.scrollHeight, ch: x.clientHeight }));
    t('o texto do cartão aberto cabe na altura nova', txt.sh <= txt.ch + 1, txt);
    await p.evaluate(() => window.__bp.vai(0, false)); await p.waitForTimeout(700);
    // passa sozinho; para com o mouse em cima
    await p.mouse.move(4, 4); await p.waitForTimeout(1200);
    const pr1 = (await BP(p)).prog; await p.waitForTimeout(900); const pr2 = (await BP(p)).prog;
    t('a contagem anda sozinha', pr2 > pr1, [pr1, pr2]);
    const rf = await p.$eval('.bp-p[aria-current="true"]', (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 30]; });
    await p.mouse.move(rf[0], rf[1]); await p.waitForTimeout(300);
    const pr3 = (await BP(p)).prog; await p.waitForTimeout(800); const pr4 = (await BP(p)).prog;
    t('mouse parado em cima pausa a contagem', Math.abs(pr4 - pr3) < 0.002, [pr3, pr4]);
    await p.mouse.move(4, 4);
    await p.evaluate(() => { const s = window.__bp.estado(); window.__teste_antes = s.atual; });
    // espera a troca automática (10 s)
    await p.waitForFunction(() => window.__bp.estado().atual !== window.__teste_antes, null, { timeout: 13000 }).catch(() => {});
    t('troca de cartão sozinho depois de 10 s', (await BP(p)).atual !== (await p.evaluate(() => window.__teste_antes)));
    // clicar em um cartão estreito abre
    await p.locator('.bp-p').nth(1).locator('.bp-aba').click(); await p.waitForTimeout(600);
    t('clicar no cartão estreito abre ele', (await BP(p)).atual === 1);
    // o botão principal do cartão leva à tela de passagem e a volta guarda o plano
    const kAt = await p.$eval('.bp-p[aria-current="true"]', (x) => x.dataset.k);
    await p.locator('.bp-p[aria-current="true"] .pz-tecla').click(); await p.waitForTimeout(400);
    t('Começar abre a tela da tarefa', (await p.evaluate(() => window.__rota14())) === 'q/' + kAt, await p.evaluate(() => window.__rota14()));
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(400);
    t('a volta guarda o plano de 3 tarefas', (await E(p)).plano.length === 3);
    t('no cartão, Começar vem antes de Marcar como feita (ordem do Tab igual à da tela)', await p.$eval('.bp-p[aria-current="true"] .bp-bts', (x) => x.firstElementChild.classList.contains('pz-tecla') && x.firstElementChild.getBoundingClientRect().left < x.lastElementChild.getBoundingClientRect().left));
    t('sem rolagem lateral (com plano)', await semRolagem(p));
    t('sem letra menor que 15 px (com plano)', (await pequenos(p)).length === 0, await pequenos(p));
    t('alvos de toque com 44 px (com plano)', (await alvos(p)).length === 0, await alvos(p));
    // marcar como feita: fica feita e passa para a próxima
    await p.locator('.bp-p[aria-current="true"] .pz-feito').click(); await p.waitForTimeout(300);
    t('marcar como feita marca o cartão', (await p.$$('.bp-p.feita')).length === 1 && (await p.$eval('[data-conta]', (x) => x.textContent)) === '1');
    await p.waitForTimeout(1900);
    t('depois de marcar, passa para a próxima', (await BP(p)).atual !== 1, await BP(p));
    // tirar do plano
    await p.locator('.bp-p[aria-current="true"] .bp-tira9').click(); await p.waitForTimeout(400);
    t('o X tira a tarefa do plano', (await E(p)).plano.length === 2);
    ax = await axe(p, '#principal');
    t('axe sem violações (com plano)', ax.length === 0, ax);

    await p.locator('.bp-mais9 button').click(); await p.waitForTimeout(300); await p.locator('.s9-m').nth(0).click(); await p.waitForTimeout(500);
    const rv = await p.evaluate(() => { const li = document.querySelector('.bp-p.pz-da-casa'); if (!li) return null; const b = getComputedStyle(li.querySelector('.pz-tecla')), m = getComputedStyle(li.querySelector('.bp-txt .pz-mat')); return { fundo: b.backgroundColor, letra: b.color, fonte: m.fontFamily.split(',')[0] }; });
    t('Revisão no plano: botão lima com letra escura e nome em Inter Tight', !!rv && rv.fundo === 'rgb(182, 211, 18)' && rv.letra === 'rgb(23, 24, 28)' && /Inter Tight/.test(rv.fonte), rv);
    await p.locator('.bp-p.pz-da-casa .bp-tira9').click({ force: true }).catch(() => {}); await p.waitForTimeout(400);
    if ((await E(p)).plano.includes('rev')) { await p.locator('.bp-p.pz-da-casa .bp-aba').click(); await p.waitForTimeout(600); await p.locator('.bp-p.pz-da-casa .bp-tira9').click(); await p.waitForTimeout(400); }

    /* ---------- 3. as linhas em par ---------- */
    const g1 = await caixa(p, '.r15-l1 .grande-item'), m1 = await caixa(p, '.r15-l1 .m15'), pv = await caixa(p, '.r15-l2 .pv-cartao'), bq = await caixa(p, '.r15-l2 .bq-cartao');
    t('Flashcards e Meta na mesma linha, com 22 px entre elas', g1.y === m1.y && g1.h === m1.h && m1.x - (g1.x + g1.w) === 22, [g1, m1]);
    t('Meus resultados e Sua preparação na mesma linha', pv.y === bq.y && pv.h === bq.h && bq.x - (pv.x + pv.w) === 22, [pv, bq]);
    t('proporção das caixas como na aba da matéria (1,75 para 1)', Math.abs(g1.w / m1.w - 1.75) < 0.02 && Math.abs(pv.w / bq.w - 1.75) < 0.02, [g1.w / m1.w, pv.w / bq.w]);
    t('a caixa dos resultados continua menor (até 415 px de altura; era 560)', pv.h <= 415, pv);
    const vao = await p.evaluate(() => Math.round(document.querySelector('.pv-janela').getBoundingClientRect().top - document.querySelector('.pv-cab').getBoundingClientRect().bottom));
    t('sem faixa vazia entre o subtítulo e a pista (14 px)', vao === 14, vao);
    t('a Meta antiga (escura) não aparece no Início', await p.$eval('.op > .op-sec.bd', (x) => getComputedStyle(x).display === 'none'));
    const est = await p.evaluate(() => { const c = (s) => getComputedStyle(document.querySelector(s)); return { raio: [c('.pc15 .bp-p').borderRadius, c('.grande-item').borderRadius, c('.m15').borderRadius, c('.pv-cartao').borderRadius, c('.p15 .bq-cartao').borderRadius, c('.nv-cont-faixa').borderRadius], tit: c('#bp-t').fontFamily.split(',')[0] + ' ' + c('#bp-t').fontWeight + ' ' + c('#bp-t').fontSize, tg: c('.grande-tit').fontSize, botao: c('.nv-cont .pz-tecla').borderRadius + ' ' + c('.nv-cont .pz-tecla').minHeight }; });
    t('todas as caixas com o canto de 18 px do site', est.raio.every((r) => r === '18px'), est.raio);
    t('título de bloco em Inter Tight 800 (30 px em 1440, 26 px em 1280)', est.tit === `"Inter Tight" 800 ${W >= 1440 ? 30 : 26}px` && est.tg === `${W >= 1440 ? 30 : 26}px`, est);
    // títulos variados (ordem do Aaron): o objeto 3D só no Plano e na Meta; o lima não se repete em todos
    const mk = await p.evaluate(() => Object.fromEntries(Object.entries({ plano: '#bp-t', flash: '.fl15 .grande-tit', meta: '#bm15-t', result: '#pv-t', prep: '#bq-t' }).map(([k, s]) => { const h = document.querySelector(s), t2 = h.querySelector('.t2'); const a = getComputedStyle(t2, '::before'), o = getComputedStyle(h, '::before'); const r = h.getBoundingClientRect(), c = h.closest('.pc15, .grande-item, .m15, .pv-cartao, .bq-cartao').getBoundingClientRect(); const temMarca = a.content !== 'none' && /C9E43B/i.test(a.backgroundImage); return [k, { obj: o.content !== 'none' && /webp/.test(o.backgroundImage) && parseFloat(o.width) >= 42, marca: temMarca, altMarca: temMarca ? Math.round(parseFloat(a.height)) : 0, cor2: getComputedStyle(t2).color, cabe: r.right <= c.right - 8 && t2.getBoundingClientRect().right <= c.right - 8, h: Math.round(r.height) }]; })));
    t('objeto 3D só no Plano de hoje e na Meta da semana', mk.plano.obj && mk.meta.obj && !mk.flash.obj && !mk.result.obj && !mk.prep.obj, mk);
    t('a marca lima cheia só no Plano; em Meus resultados vira um traço fino embaixo', mk.plano.marca && mk.plano.altMarca >= 14 && mk.result.marca && mk.result.altMarca <= 10 && !mk.flash.marca && !mk.meta.marca && !mk.prep.marca, mk);
    t('Meta e Preparação em dois tons (a segunda parte mais clara)', mk.meta.cor2 !== 'rgb(23, 24, 28)' && mk.meta.cor2 === mk.prep.cor2, mk);
    t('nenhum título vaza da caixa', Object.values(mk).every((x) => x.cabe), mk);
    t('Continue de onde parou também leva a marca', await p.$eval('#nv-cont-t .t2', (x) => /C9E43B/i.test(getComputedStyle(x, '::before').backgroundImage)));
    t('botão liso do site (canto de 11 px, 46 px de altura)', est.botao === '11px 46px', est.botao);

    /* ---------- 4. todo botão leva a algum lugar ---------- */
    await p.locator('.grande-item.fl15').click(); await p.waitForTimeout(400);
    t('Flashcards abre a tela de passagem dos flashcards', (await p.evaluate(() => window.__rota14())) === 'flashcards' && (await p.$eval('.d14 h1', (x) => x.textContent)) === 'Flashcards');
    await p.locator('.d14 [data-vai=""]').first().click(); await p.waitForTimeout(400);
    t('volta ao Início com o plano guardado', (await p.evaluate(() => window.__rota14())) === '' && (await E(p)).plano.length === 2);
    await p.locator('.p15 .bq-tecla').first().click(); await p.waitForTimeout(400);
    t('Treinar abre a matéria', /^m\//.test(await p.evaluate(() => window.__rota14())));
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(300);
    await p.locator('.pv-todos').click(); await p.waitForTimeout(500);
    t('Ver todos abre os Simulados', (await p.evaluate(() => window.__rota14())) === 'simulados');
    t('nos Simulados, as linhas do Início somem e os resultados aparecem', await p.evaluate(() => [...document.querySelectorAll('.r15-duo')].every((x) => getComputedStyle(x).display === 'none') && getComputedStyle(document.querySelector('.op .br')).display !== 'none'));
    t('sem rolagem lateral (Simulados)', await semRolagem(p));
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(400);
    t('de volta ao Início, as linhas voltam', await p.evaluate(() => [...document.querySelectorAll('.r15-duo')].every((x) => getComputedStyle(x).display === 'grid')));
    await p.locator('.p15 .bq-tecla').first().scrollIntoViewIfNeeded();
    await p.locator('.pf.res .pf-n').first().click(); await p.waitForTimeout(400);
    t('a bandeira leva aos Simulados', (await p.evaluate(() => window.__rota14())) === 'simulados');
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(300);

    /* ---------- 5. a pista: menor e, no teste, solta sobre o fundo ---------- */
    await p.locator('.pv').scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    const k = await p.$eval('.pv-palco', (x) => x.getBoundingClientRect().width / x.offsetWidth);
    t('a pista cabe na caixa (encolhida) e guarda a medida', k > 0.45 && k < 0.7 && Math.abs(parseFloat(await p.$eval('.pv-palco', (x) => x.style.getPropertyValue('--k'))) - k) < 0.01, k);
    await p.evaluate(() => window.__pista.fim()); await p.waitForTimeout(300);
    t('as três bandeiras de resultado estão de pé, com a nota', (await p.$$eval('.pf.res.on .pf-n b', (l) => l.map((x) => x.textContent))).join() === '61,75,68');
    const dentro = await p.evaluate(() => { const j = document.querySelector('.pv-janela').getBoundingClientRect(); return [...document.querySelectorAll('.pf-chip, .pf-n')].filter((x) => x.getClientRects().length && getComputedStyle(x).opacity !== '0').map((x) => { const r = x.getBoundingClientRect(); return [x.textContent.trim(), r.left >= j.left - 1 && r.right <= j.right + 1 && r.top >= j.top - 1]; }).filter((x) => !x[1]); });
    t('nenhuma plaquinha cortada pela borda da pista', dentro.length === 0, dentro);
    for (const nome of ['Santa Casa', 'Einstein']) {
      await p.evaluate((n) => window.provaPista14(n), nome); await p.waitForTimeout(500);
      const corta = await p.evaluate(() => { const j = document.querySelector('.pv-janela').getBoundingClientRect(), r = document.querySelector('.pf.fim .pf-chip').getBoundingClientRect(); return r.right > j.right + 1 || r.top < j.top - 1; });
      t('o nome da prova na chegada cabe: ' + nome, !corta);
    }
    await p.evaluate(() => window.provaPista14('Unesp')); await p.waitForTimeout(400);
    await p.evaluate(() => window.mudaPista15('solta')); await p.waitForTimeout(500);
    const solta = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.pv-cartao')), f = getComputedStyle(document.querySelector('.pv-fundo')); return { sombra: c.boxShadow, fundo: c.backgroundColor, img: f.backgroundImage }; });
    t('teste da pista solta: a caixa some e entra a pista recortada', solta.sombra === 'none' && /pista-solta\.webp/.test(solta.img) && /rgba\(0, 0, 0, 0\)|transparent/.test(solta.fundo), solta);
    t('a imagem recortada existe', await p.evaluate(async () => (await fetch('pista/pista-solta.webp')).ok));
    t('sem rolagem lateral (pista solta)', await semRolagem(p));
    await p.evaluate(() => window.mudaPista15('caixa')); await p.waitForTimeout(300);
    t('volta para a pista na caixa', (await p.$eval('.pv-cartao', (x) => getComputedStyle(x).boxShadow)) !== 'none');

    /* ---------- 6. teclado ---------- */
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator('.fl15').focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
    const foco = await p.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return [a.className, c.outlineStyle, c.outlineWidth]; });
    t('o bloco Flashcards recebe o foco do teclado, com contorno', /fl15/.test(foco[0]) && foco[1] === 'solid' && foco[2] === '2px', foco);
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    t('Enter no bloco Flashcards abre a tela', (await p.evaluate(() => window.__rota14())) === 'flashcards');
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(300);
    await p.locator('.bp-p[aria-current="true"] .pz-tecla').focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(200);
    const pf1 = (await BP(p)).prog; await p.waitForTimeout(800); const pf2 = (await BP(p)).prog;
    t('com o foco do teclado nos cartões, a passagem para', Math.abs(pf2 - pf1) < 0.002, [pf1, pf2]);
    await p.context().close();

    /* ---------- 7. reduzir movimento ---------- */
    p = await nova('', { reducedMotion: 'reduce' });
    await escolhe(p, 1); await escolhe(p, 2);
    t('sem movimento: os cartões da prévia dos flashcards ficam parados', (await p.$$eval('.fp-cartao', (l) => l.every((x) => getComputedStyle(x).animationName === 'none'))));
    const q1 = (await BP(p)).prog; await p.waitForTimeout(900); const q2 = (await BP(p)).prog;
    t('sem movimento: o plano não passa sozinho', q1 === q2 && (await BP(p)).pausado === true, [q1, q2]);
    await p.locator('.pv').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    t('sem movimento: as bandeiras já aparecem de pé', (await p.$$('.pf.res.on')).length === 3);
    t('sem movimento: os números já estão no valor final', (await p.$eval('.m15 [data-sobe]', (x) => x.textContent)) === '92');
    await p.context().close();

    /* ---------- 8. toque (dedo) ---------- */
    p = await nova('', { hasTouch: true });
    await p.locator('.s9-m').nth(2).tap(); await p.waitForTimeout(300);
    await p.locator('.s9-t').first().tap(); await p.waitForTimeout(400);
    t('com o dedo: matéria e tema põem a tarefa no plano', (await E(p)).plano.length === 1);
    await p.locator('.bp-mais9 button').tap(); await p.waitForTimeout(300);
    await p.locator('.s9-m').nth(4).tap(); await p.waitForTimeout(300); await p.locator('.s9-t').first().tap(); await p.waitForTimeout(400);
    await p.locator('.bp-p').nth(0).locator('.bp-aba').tap(); await p.waitForTimeout(600);
    t('com o dedo: tocar no cartão estreito abre ele', (await BP(p)).atual === 0);
    await p.locator('.bp-p[aria-current="true"] .pz-feito').tap(); await p.waitForTimeout(300);
    t('com o dedo: marcar como feita', (await p.$$('.bp-p.feita')).length === 1);
    await p.locator('.fl15').tap(); await p.waitForTimeout(400);
    t('com o dedo: Flashcards abre', (await p.evaluate(() => window.__rota14())) === 'flashcards');
    await p.context().close();

    t('sem erros no console', erros.length === 0, erros.slice(0, 5));
  }

  /* ---------- 9. a página de comparação e a seção nova do artefato ---------- */
  // tamanhos de iPad e de computador, com toque: a tela aparece inteira e só a página do artefato rola
  for (const [nome, vw, vh] of [['iPad deitado', 1180, 820], ['iPad em pé', 820, 1180], ['computador', 1500, 1000]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: true });
    const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
    await p.goto('http://127.0.0.1:8951/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3200);
    const m = () => p.evaluate(() => { const q = document.getElementById('op16-quadro'), dq = q.contentDocument, f = dq.getElementById('depois'), dd = f.contentDocument, dw = f.contentWindow; const s = f.getBoundingClientRect().width / f.offsetWidth; return { quadro: Math.round(q.getBoundingClientRect().height), corpo: Math.round(dq.body.getBoundingClientRect().height), janela: f.offsetHeight, pagina: Math.round(dd.querySelector('.conteudo-wrap').getBoundingClientRect().bottom + dw.scrollY), rolaDentro: dd.documentElement.scrollHeight - dw.innerHeight, palco: Math.round(f.parentElement.getBoundingClientRect().height), escala: s, fimNaPagina: Math.round(q.getBoundingClientRect().top + scrollY + f.parentElement.getBoundingClientRect().top + f.offsetHeight * s), alturaDoc: document.documentElement.scrollHeight }; });
    let a = await m();
    t(`${nome}: a rodada 16 é a primeira proposta`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r16'));
    t(`${nome}: a janela tem a altura da página inteira (nada para rolar por dentro)`, a.janela >= a.pagina && a.rolaDentro <= 0, a);
    t(`${nome}: o quadro do artefato mostra a janela inteira (sem corte no fim)`, a.quadro >= a.corpo && Math.abs(a.palco - Math.ceil(a.janela * a.escala)) <= 1 && a.fimNaPagina <= a.alturaDoc, a);
    const dep = p.frameLocator('#op16-quadro').frameLocator('#depois');
    // monta o plano: a página cresce e a janela acompanha
    for (const im of [1, 3]) { const mais = dep.locator('.bp-mais9 button'); if (await mais.count()) { await mais.tap(); await p.waitForTimeout(300); } await dep.locator('.s9-m').nth(im).tap(); await p.waitForTimeout(350); await dep.locator('.s9-t').first().tap(); await p.waitForTimeout(500); }
    await p.waitForTimeout(1600); a = await m();
    t(`${nome}: com o plano montado a janela continua inteira`, a.janela >= a.pagina && a.rolaDentro <= 0 && a.quadro >= a.corpo, a);
    // dá para chegar ao fim arrastando só a página: o último bloco aparece inteiro
    await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400);
    const fim = await p.evaluate(() => { const q = document.getElementById('op16-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const ult = f.contentDocument.querySelector('.r15-l2').getBoundingClientRect(); const y = q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + ult.bottom * s; return { fimDoUltimoBloco: Math.round(y + scrollY), ateOndeRola: Math.round(document.documentElement.scrollHeight) }; });
    t(`${nome}: o fim da tela (última caixa) fica ao alcance da rolagem da página`, fim.fimDoUltimoBloco <= fim.ateOndeRola, fim);
    // outra tela começa no alto; a volta devolve onde estava
    await dep.locator('.pv-todos').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    const yAntes = await p.evaluate(() => scrollY);
    await dep.locator('.pv-todos').tap(); await p.waitForTimeout(900);
    const topo = await p.evaluate(() => { const q = document.getElementById('op16-quadro'), f = q.contentDocument.getElementById('depois'); return { tela: Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top), barra: Math.round(document.querySelector('.barra').getBoundingClientRect().bottom) }; });
    t(`${nome}: Ver todos abre os Simulados com o alto da tela à vista, logo abaixo da barra presa`, topo.tela >= topo.barra && topo.tela <= topo.barra + 40 && await dep.locator('.sim-cab h1').count() === 1, topo);
    const tSim = await dep.locator('.br > .tt').evaluate((h) => { const o = getComputedStyle(h, '::before'), a = getComputedStyle(h.querySelector('.t2'), '::before'); return { obj: o.content !== 'none', alt: Math.round(parseFloat(a.height)) }; });
    t(`${nome}: nos Simulados "Meus resultados" tem o mesmo título do Início (sem objeto, traço fino)`, !tSim.obj && tSim.alt <= 10, tSim);
    a = await m();
    t(`${nome}: nos Simulados a janela encolhe para a altura da tela nova`, a.janela >= a.pagina && a.janela <= Math.max(900, a.pagina) + 2, a);
    await p.evaluate(() => document.getElementById('op16-quadro').contentDocument.getElementById('depois').contentWindow.vai14('')); await p.waitForTimeout(900);
    const yDepois = await p.evaluate(() => scrollY);
    t(`${nome}: ao voltar ao Início a página volta para onde estava`, Math.abs(yDepois - yAntes) <= 30, [yAntes, yDepois]);
    // os botões de cima levam ao ponto sem deixar o título atrás da barra presa
    await p.frameLocator('#op16-quadro').locator('#acoes button').nth(1).tap(); await p.waitForTimeout(900);
    const pt = await p.evaluate(() => { const q = document.getElementById('op16-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const h = f.contentDocument.querySelector('#pv-t').getBoundingClientRect(); return { titulo: Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + h.top * s), barra: Math.round(document.querySelector('.barra').getBoundingClientRect().bottom) }; });
    t(`${nome}: "Ver a corrida de novo" mostra a caixa dos resultados com o título abaixo da barra`, pt.titulo >= pt.barra, pt);
    t(`${nome}: sem rolagem lateral`, await semRolagem(p));
    t(`${nome}: sem erros`, erros.length === 0, erros.slice(0, 4));
    if (nome === 'computador') {
      t('artefato: as propostas anteriores continuam', await p.evaluate(() => ['inicio-r15', 'inicio-r14', 'inicio-op2-simples', 'inicio-op2-formas', 'inicio-op2', 'inicio-tres', 'inicio-novo', 'inicio-pro'].every((id) => !!document.getElementById(id))));
      await p.locator('input[name="ipista16"][data-p="solta"]').check(); await p.waitForTimeout(900);
      t('artefato: escolher "Pista solta" mostra a pista solta na janela', await dep.locator('html[data-pista15="solta"]').count() === 1);
      await p.locator('input[name="itela16"][value="Peço mudanças"]').check(); await p.waitForTimeout(900);
      t('artefato: a resposta entra no resumo', /peço mudanças; resultados: pista solta no fundo/.test(await p.$eval('#r-iop16', (x) => x.textContent)), await p.$eval('#r-iop16', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op16-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op16-estado', (x) => x.textContent)), await p.$eval('#op16-estado', (x) => x.textContent));
      // a página de comparação sozinha: botões, antes e depois, 1280
      await p.goto('http://127.0.0.1:8951/inicio-pro16.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const d2 = p.frameLocator('#depois');
      t('comparação: o depois é a rodada 16 e o antes a rodada 15', await d2.locator('html.r16').count() === 1 && await p.frameLocator('#antes').locator('html.r15:not(.r16)').count() === 1);
      await p.locator('#pista [data-p="solta"]').click(); await p.waitForTimeout(700);
      t('comparação: o botão do teste solta a pista', await d2.locator('html[data-pista15="solta"]').count() === 1);
      await p.locator('#pista [data-p="caixa"]').click(); await p.waitForTimeout(400);
      await p.locator('#vista [data-v="lado"]').click(); await p.waitForTimeout(1800);
      t('comparação: o menu do antes também tem a altura de uma tela', await p.evaluate(() => ['antes', 'depois'].map((id) => Math.round(document.getElementById(id).contentDocument.querySelector('.lado').getBoundingClientRect().height)).every((h) => h === 900)), await p.evaluate(() => ['antes', 'depois'].map((id) => Math.round(document.getElementById(id).contentDocument.querySelector('.lado').getBoundingClientRect().height))));
      t('comparação: antes e depois lado a lado, os dois inteiros', await p.evaluate(() => ['antes', 'depois'].every((id) => { const f = document.getElementById(id); return f.getClientRects().length > 0 && f.offsetHeight >= f.contentDocument.querySelector('.conteudo-wrap').getBoundingClientRect().bottom; })));
      await p.locator('#larg [data-w="1280"]').click(); await p.waitForTimeout(1200);
      t('comparação: troca para 1280', await p.$eval('#depois', (f) => f.style.width === '1280px'));
      t('comparação: sem rolagem lateral', await semRolagem(p));
    }
    await ctx.close();
  }

  console.log(`\n${ok} passaram, ${falhou} falharam`);
  await b.close();
})();
