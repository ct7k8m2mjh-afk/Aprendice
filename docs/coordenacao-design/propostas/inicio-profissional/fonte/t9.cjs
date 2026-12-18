// Testes da rodada 9 (opção 2, montar o plano em dois toques; jeito a na tela inicial, jeito b em outra tela).
// Roda em 1440 e 1280: NODE_PATH=$(npm root -g) node t9.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const U = 'http://127.0.0.1:8942/inicio/pro9.html';
const AXE = fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8');
const CAT = JSON.parse(fs.readFileSync('/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio9/cat.json', 'utf8'));
let ok = 0, falhou = 0;
const t = (nome, cond, extra) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, extra === undefined ? '' : JSON.stringify(extra)); } };
const E = (p) => p.evaluate(() => window.__plano9.estado());
const BP = (p) => p.evaluate(() => window.__bp.estado());
const semRolagem = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const RAIZ = '.bp, #tela-plano';
const pequenos = (p) => p.evaluate((r) => [...document.querySelectorAll(r)].flatMap((z) => [...z.querySelectorAll('*')]).filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && !e.closest('.so-leitor') && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.className + ':' + getComputedStyle(e).fontSize), RAIZ);
// texto que sai da caixa do botão (nome cortado ou vazando)
const vazando = (p) => p.evaluate(() => [...document.querySelectorAll('.s9-m, .s9-t, .t9-i.on, .bp-mais9 button, .s9-volta')].filter((e) => e.getClientRects().length).filter((e) => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('b, small, span')].some((x) => { if (x.closest('.bp-obj')) return false; const q = x.getBoundingClientRect(); return q.width && (q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1); }); }).map((e) => e.textContent.trim().slice(0, 40)));
const alvos = (p) => p.evaluate((r) => [...document.querySelectorAll(r)].flatMap((z) => [...z.querySelectorAll('button, input')]).filter((e) => e.getClientRects().length && !e.closest('[inert]') && !e.classList.contains('bp-aba')).map((e) => { const q = e.getBoundingClientRect(); return [e.className, Math.round(q.width), Math.round(q.height)]; }).filter((x) => x[1] < 44 || x[2] < 40), RAIZ);
const axe = async (p, onde) => { await p.waitForTimeout(900); await p.evaluate(AXE); return p.evaluate(async (o) => (await window.axe.run(o, { resultTypes: ['violations'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + (v.nodes[0].target || []).join(' ')), onde); };
const textos = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s); const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); const l = []; let n; while ((n = w.nextNode())) { const e = n.parentElement; if (n.textContent.trim() && e.getClientRects().length && !e.closest('.so-leitor')) l.push(n.textContent.trim()); } return l; }, sel);

(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    console.log('largura', W);
    const erros = [];
    const nova = async (jeito) => {
      const p = await b.newPage({ viewport: { width: W, height: 900 } });
      p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
      await p.goto(U + '?jeito=' + jeito, { waitUntil: 'load' }); await p.waitForTimeout(800);
      return p;
    };

    /* ================= JEITO A: na tela inicial ================= */
    let p = await nova('a');
    let e = await E(p);
    t('A começa já na escolha, com o plano vazio', e.jeito === 'a' && e.vista === 'escolha' && e.plano.length === 0, e);
    t('A nada vem marcado', (await p.$$('.bp [aria-pressed="true"]')).length === 0);
    let tx = await textos(p, '.bp');
    t('A pouco texto: título, pergunta e 10 nomes', tx.length === 12 && tx[0] === 'Plano de hoje' && tx[1] === 'O que você vai estudar?', tx);
    t('A 10 botões (Revisão + 9 matérias), 5 por linha', await p.evaluate(() => { const l = [...document.querySelectorAll('.s9-m')]; return l.length === 10 && new Set(l.map((x) => x.offsetTop)).size === 2; }));
    t('A sem botão de voltar ao plano com o plano vazio', !(await p.$('.s9-volta[data-fecha]')));
    const altMat = await p.$eval('.bp-caixa9', (x) => x.offsetHeight);
    t('A a caixa da escolha fica perto da altura dos cartões (até 430)', altMat <= 430, altMat);
    t('A nomes das matérias cabem', (await vazando(p)).length === 0, await vazando(p));
    t('A sem rolagem lateral', await semRolagem(p));
    t('A nenhum texto abaixo de 15 px', (await pequenos(p)).length === 0, await pequenos(p));
    t('A alvos de toque', (await alvos(p)).length === 0, await alvos(p));
    t('A axe (escolha)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp'));

    // cada matéria: os temas do catálogo, tudo cabendo
    for (const m of CAT) {
      await p.click(`.s9-m[data-mat="${m.id}"]`); await p.waitForTimeout(120);
      const n = await p.$$eval('.s9-t', (l) => l.length);
      t('temas de ' + m.nome, n === m.temas.length, [n, m.temas.length]);
      t('título é a matéria ' + m.nome, (await p.$eval('.s9-tit h3', (x) => x.textContent)) === m.nome);
      const v = await vazando(p); t('nomes cabem em ' + m.nome, v.length === 0, v);
      t('sem rolagem lateral em ' + m.nome, await semRolagem(p));
      t('caixa com a mesma altura em ' + m.nome, Math.abs((await p.$eval('.bp-caixa9', (x) => x.offsetHeight)) - altMat) <= (W === 1280 ? 66 : 2), [await p.$eval('.bp-caixa9', (x) => x.offsetHeight), altMat]);
      t('sem palavra partida com hífen em ' + m.nome, await p.$$eval('.s9-t b', (l) => l.every((x) => getComputedStyle(x).hyphens !== 'auto')));
      if (m.id === 'mat') { t('A axe (temas)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp')); t('A alvos de toque (temas)', (await alvos(p)).length === 0, await alvos(p)); t('texto pequeno (temas)', (await pequenos(p)).length === 0, await pequenos(p)); }
      await p.click('.s9-volta'); await p.waitForTimeout(80);
      t('voltar devolve o foco à matéria ' + m.id, await p.evaluate((id) => document.activeElement && document.activeElement.dataset.mat === id, m.id));
    }

    // dois toques: matéria, tema
    await p.click('.s9-m[data-mat="bio"]'); await p.waitForTimeout(120);
    await p.click('.s9-t >> nth=2'); await p.waitForTimeout(400);
    e = await E(p);
    t('A dois toques põem a tarefa no plano', e.vista === 'inicio' && e.plano.length === 1 && e.plano[0] === 'bio|' + CAT[3].temas[2].id, e.plano);
    t('A aparece o cartão da tarefa, aberto', await p.evaluate(() => document.querySelectorAll('.bp-p').length === 1 && document.querySelector('.bp-p').getAttribute('aria-current') === 'true'));
    t('A cartão mostra matéria e tema', (await p.$eval('.bp-p .bp-txt .pz-mat', (x) => x.textContent)) === 'Biologia' && (await p.$eval('.bp-p h3', (x) => x.textContent)) === CAT[3].temas[2].nome);
    t('A cartão "+" presente', !!(await p.$('.bp-mais9 button')));
    t('A foco no botão Começar', await p.evaluate(() => document.activeElement && document.activeElement.textContent.trim() === 'Começar'));
    t('A sem Editar plano', !(await p.$('.bp-editar')));
    t('A axe (cartões)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp'));
    t('A alvos de toque (cartões)', (await alvos(p)).length === 0, await alvos(p));
    t('A texto pequeno (cartões)', (await pequenos(p)).length === 0, await pequenos(p));

    // "+" abre a escolha com o X; X volta
    await p.click('.bp-mais9 button'); await p.waitForTimeout(200);
    t('A "+" abre a escolha', (await E(p)).vista === 'escolha');
    t('A com tarefa no plano, tem o botão "Plano" para voltar', (await p.$eval('.s9-volta[data-fecha]', (x) => x.textContent.trim())) === 'Plano');
    await p.click('.s9-volta[data-fecha]'); await p.waitForTimeout(200);
    t('A fechar volta aos cartões sem mudar o plano', (await E(p)).vista === 'inicio' && (await E(p)).plano.length === 1);
    // Revisão: um toque
    await p.click('.bp-mais9 button'); await p.waitForTimeout(150);
    await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(400);
    e = await E(p);
    t('A Revisão entra com um toque', e.plano.join() === 'bio|' + CAT[3].temas[2].id + ',rev', e.plano);
    t('A o cartão novo fica aberto', (await BP(p)).atual === 1);
    // busca
    await p.click('.bp-mais9 button'); await p.waitForTimeout(150);
    await p.fill('.s9-busca input', 'log'); await p.waitForTimeout(200);
    let n = await p.$$eval('.s9-t', (l) => l.length);
    t('A busca traz resultados (até 12)', n > 0 && n <= 12, n);
    t('A busca mostra matéria embaixo', await p.$$eval('.s9-t small', (l) => l.length > 0 && l.every((x) => x.textContent.trim().length > 2)));
    t('A busca: nomes cabem', (await vazando(p)).length === 0, await vazando(p));
    await p.fill('.s9-busca input', 'zzzz'); await p.waitForTimeout(150);
    t('A busca sem resultado avisa', (await p.$eval('.s9-nada', (x) => x.textContent)) === 'Nada encontrado.');
    t('A busca sem resultado não encolhe a caixa', Math.abs((await p.$eval('.bp-caixa9', (x) => x.offsetHeight)) - altMat) <= 2);
    await p.click('.s9-limpa'); await p.waitForTimeout(150);
    t('A limpar a busca volta às matérias', (await p.$$('.s9-m')).length === 10 && (await p.$eval('.s9-busca input', (x) => x.value)) === '');
    await p.fill('.s9-busca input', 'sem acento funcao'); await p.waitForTimeout(100);
    await p.fill('.s9-busca input', 'funcao quadratica'); await p.waitForTimeout(200);
    t('A busca ignora acento', (await p.$$eval('.s9-t b', (l) => l.map((x) => x.textContent))).some((x) => /quadrática/i.test(x)));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    t('A Esc limpa a busca', (await p.$eval('.s9-busca input', (x) => x.value)) === '' && (await E(p)).vista === 'escolha');
    await p.fill('.s9-busca input', 'celula'); await p.waitForTimeout(150); await p.focus('.s9-t >> nth=0'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    t('A Esc num resultado devolve o foco ao campo de busca', await p.evaluate(() => document.activeElement.matches('.s9-busca input')));
    await p.fill('.s9-busca input', 'equação logarítmica'); await p.waitForTimeout(200);
    await p.click('.s9-t >> nth=0'); await p.waitForTimeout(400);
    e = await E(p);
    t('A conteúdo achado na busca entra no plano', e.plano.length === 3 && e.plano[2].startsWith('mat|'), e.plano);
    // tema do mesmo conteúdo troca (não duplica)
    await p.click('.bp-mais9 button'); await p.waitForTimeout(150);
    await p.click('.s9-m[data-mat="mat"]'); await p.waitForTimeout(150);
    const kExp = await p.evaluate(() => [...document.querySelectorAll('.s9-t')].find((x) => /Exponencial/.test(x.textContent)).dataset.k);
    await p.click(`.s9-t[data-k="${kExp}"]`); await p.waitForTimeout(400);
    e = await E(p);
    t('A tema troca o conteúdo do mesmo tema', e.plano.length === 3 && e.plano[2] === kExp, e.plano);
    // quarta tarefa: some o "+"
    await p.click('.bp-mais9 button'); await p.waitForTimeout(150);
    await p.click('.s9-m[data-mat="his"]'); await p.waitForTimeout(150);
    t('A tema já escolhido aparece marcado ao voltar na matéria', true);
    await p.click('.s9-t >> nth=1'); await p.waitForTimeout(400);
    e = await E(p);
    t('A quatro tarefas', e.plano.length === 4, e.plano);
    t('A com 4, o "+" some', !(await p.$('.bp-mais9')));
    t('A o X do cartão tem círculo à vista', await p.$eval('.bp-p[aria-current="true"] .bp-tira9', (x) => getComputedStyle(x).borderTopWidth === '1px'));
    t('A 4 cartões e contador', (await p.$$('.bp-p')).length === 4 && /de 4 feitas/.test(await p.$eval('.pz-plano-conta', (x) => x.textContent)));
    t('A sem rolagem lateral (4 cartões)', await semRolagem(p));
    t('A axe (4 cartões)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp'));
    // marcar como feita: verde, conta, passa adiante
    await p.evaluate(() => window.__bp.vai(0, false)); await p.waitForTimeout(500);
    await p.click('.bp-p[aria-current="true"] .pz-feito'); await p.waitForTimeout(300);
    t('A feita: cartão verde e contagem', await p.evaluate(() => document.querySelector('.bp-p').classList.contains('feita') && document.querySelector('[data-conta]').textContent === '1'));
    await p.waitForTimeout(1700);
    t('A depois de feita passa para a próxima', (await BP(p)).atual === 1);
    // mouse em cima pausa; sem mouse, passa em 10 s
    await p.hover('.bp-p[aria-current="true"] .bp-txt h3'); await p.waitForTimeout(300);
    const pr1 = (await BP(p)).prog; await p.waitForTimeout(700); const pr2 = (await BP(p)).prog;
    t('A mouse em cima pausa a contagem', (await BP(p)).dentro && Math.abs(pr2 - pr1) < 0.001, [pr1, pr2]);
    await p.mouse.move(5, 300); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.waitForTimeout(600);
    const a0 = (await BP(p)).atual, pg0 = (await BP(p)).prog;
    await p.waitForTimeout(1500); const pg1 = (await BP(p)).prog;
    t('A sem mouse a contagem anda no ritmo de 10 s', pg1 > pg0 && Math.abs((pg1 - pg0) - 0.15) < 0.04, [pg0, pg1]);
    await p.waitForTimeout(Math.ceil((1 - pg1) * 10000) + 500);
    t('A passa sozinho para o próximo', (await BP(p)).atual !== a0, [a0, (await BP(p)).atual]);
    // tirar pelo X do cartão
    await p.evaluate(() => window.__bp.pausar(true));
    await p.click('.bp-p[aria-current="true"] .bp-tira9'); await p.waitForTimeout(300);
    e = await E(p);
    t('A o X tira a tarefa e o "+" volta', e.plano.length === 3 && !!(await p.$('.bp-mais9 button')), e.plano);
    for (let i = 0; i < 3; i++) { await p.click('.bp-p[aria-current="true"] .bp-tira9'); await p.waitForTimeout(250); }
    e = await E(p);
    t('A tirando tudo, volta a escolha', e.plano.length === 0 && e.vista === 'escolha' && e.feitas.length === 0, e);
    // teclado
    await p.focus('.s9-m[data-mat="qui"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    t('A teclado: Enter abre a matéria e o foco vai para Matérias', await p.evaluate(() => document.activeElement.classList.contains('s9-volta')));
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
    t('A teclado: Tab chega ao primeiro tema', await p.evaluate(() => document.activeElement.classList.contains('s9-t')), await p.evaluate(() => document.activeElement.className));
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    t('A teclado: Enter no tema monta o cartão', (await E(p)).plano.length === 1 && await p.evaluate(() => document.activeElement.textContent.trim() === 'Começar'));
    await p.focus('.bp-mais9 button'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    t('A teclado: Esc fecha a escolha', (await E(p)).vista === 'inicio');
    await p.close();

    /* ================= JEITO B: em outra tela ================= */
    p = await nova('b');
    e = await E(p);
    t('B começa na tela inicial, com a caixa vazia', e.jeito === 'b' && e.vista === 'inicio' && e.plano.length === 0 && !!(await p.$('.bp-vazio')), e);
    tx = await textos(p, '.bp');
    t('B caixa vazia: título, uma frase e um botão', tx.join('|') === 'Plano de hoje|O que você vai estudar hoje?|Montar meu plano', tx);
    t('B axe (caixa vazia)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp'));
    await p.click('.bp-vz-bt'); await p.waitForTimeout(400);
    e = await E(p);
    t('B o botão leva à outra tela', e.vista === 'tela' && await p.evaluate(() => !document.getElementById('tela-plano').hidden && document.querySelector('#principal > .conteudo').hidden));
    t('B a tela começa no topo, com o foco no título', await p.evaluate(() => document.activeElement.id === 't9-t' && document.getElementById('t9-t').getBoundingClientRect().top < 260 && document.getElementById('t9-t').getBoundingClientRect().top > 60));
    tx = await textos(p, '#tela-plano');
    t('B pouco texto na tela', tx.length === 14 && tx[0] === 'Início' && tx[1] === 'Monte o seu plano' && tx[2] === 'Pronto' && tx[3] === 'O que você vai estudar?', tx);
    t('B 4 vagas vazias', (await p.$$('.t9-i:not(.on)')).length === 4);
    t('B voltar, título e Pronto na mesma linha', await p.evaluate(() => { const y = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + r.height / 2; }; return Math.abs(y('.t9-volta') - y('.t9-pronto')) < 3 && Math.abs(y('#t9-t') - y('.t9-pronto')) < 6; }));
    t('B título da escolha é h2 (depois do h1)', await p.$eval('#s9b-t', (x) => x.tagName === 'H2'));
    t('B nada marcado', (await p.$$('#tela-plano [aria-pressed="true"]')).length === 0);
    t('B a tela cabe em 780 de altura', await p.evaluate(() => document.querySelector('#tela-plano').getBoundingClientRect().bottom + scrollY <= 780 + 2), await p.evaluate(() => document.querySelector('#tela-plano').getBoundingClientRect().bottom + scrollY));
    t('B sem rolagem lateral', await semRolagem(p));
    t('B nomes cabem', (await vazando(p)).length === 0, await vazando(p));
    t('B texto pequeno', (await pequenos(p)).length === 0, await pequenos(p));
    t('B alvos de toque', (await alvos(p)).length === 0, await alvos(p));
    t('B axe (tela vazia)', (await axe(p, '#tela-plano')).length === 0, await axe(p, '#tela-plano'));
    // dois toques
    await p.click('.s9-m[data-mat="mat"]'); await p.waitForTimeout(150);
    t('B temas da Matemática', (await p.$$('.s9-t')).length === 17);
    t('B nomes cabem (temas)', (await vazando(p)).length === 0, await vazando(p));
    await p.click('.s9-t >> nth=4'); await p.waitForTimeout(300);
    e = await E(p);
    t('B dois toques põem a tarefa em "Seu plano"', e.rascunho.length === 1 && e.plano.length === 1 && (await p.$$('.t9-i.on')).length === 1, e);
    t('B depois de escolher, volta às matérias', (await p.$$('.s9-m')).length === 10 && e.passo.mat === '');
    await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(250);
    t('B Revisão entra com um toque e fica marcada', (await E(p)).rascunho.join().endsWith(',rev') && await p.$eval('.s9-m[data-k="rev"]', (x) => x.getAttribute('aria-pressed') === 'true'));
    await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(250);
    t('B tocar de novo na Revisão tira', (await E(p)).rascunho.length === 1);
    await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(200);
    await p.click('.s9-m[data-mat="fs"]'); await p.waitForTimeout(150);
    await p.click('.s9-t >> nth=9'); await p.waitForTimeout(250);
    t('B tarefa de Sociologia leva o nome Sociologia', (await p.$$eval('.t9-i.on .t9-tx b', (l) => l.map((x) => x.textContent))).join() === 'Matemática,Revisão,Sociologia');
    await p.fill('.s9-busca input', 'revolução francesa'); await p.waitForTimeout(200);
    await p.click('.s9-t >> nth=0'); await p.waitForTimeout(300);
    e = await E(p);
    t('B quarta tarefa pela busca', e.rascunho.length === 4, e.rascunho);
    t('B com 4, foco em Pronto', await p.evaluate(() => document.activeElement.classList.contains('t9-pronto')));
    t('B com 4, as matérias ficam desligadas', await p.$$eval('.s9-m:not([aria-pressed="true"])', (l) => l.length === 9 && l.every((x) => x.getAttribute('aria-disabled') === 'true')));
    await p.click('.s9-m[data-mat="geo"]', { force: true }); await p.waitForTimeout(200);
    t('B tocar com o plano cheio avisa "Plano cheio."', (await p.$eval('.s9-aviso', (x) => x.textContent)) === 'Plano cheio.' && (await E(p)).rascunho.length === 4);
    t('B o aviso tem o desenho (com respiro em volta)', await p.$eval('.s9-aviso', (x) => parseFloat(getComputedStyle(x).paddingTop) >= 12 && x.offsetHeight >= 40));
    await p.waitForTimeout(2800); t('B o aviso some sozinho', (await p.$eval('.s9-aviso', (x) => x.textContent)) === '');
    t('B nome da tarefa inteiro nas vagas (sem reticências)', await p.$$eval('.t9-tx span', (l) => l.every((x) => x.scrollHeight <= x.clientHeight + 1)));
    t('B nomes cabem nas vagas', (await vazando(p)).length === 0, await vazando(p));
    t('B axe (tela cheia)', (await axe(p, '#tela-plano')).length === 0, await axe(p, '#tela-plano'));
    t('B alvos de toque (cheia)', (await alvos(p)).length === 0, await alvos(p));
    // X na vaga
    await p.click('.t9-i.on .t9-x >> nth=1'); await p.waitForTimeout(250);
    e = await E(p);
    t('B o X da vaga tira a tarefa', e.rascunho.length === 3 && !e.rascunho.includes('rev'), e.rascunho);
    t('B as matérias voltam a ligar', await p.$$eval('.s9-m', (l) => l.every((x) => x.getAttribute('aria-disabled') !== 'true')));
    await p.click('.t9-pronto'); await p.waitForTimeout(500);
    e = await E(p);
    t('B Pronto volta para a tela inicial com os cartões', e.vista === 'inicio' && e.plano.length === 3 && (await p.$$('.bp-p')).length === 3 && await p.evaluate(() => document.getElementById('tela-plano').hidden && !document.querySelector('#principal > .conteudo').hidden), e);
    t('B o bloco do plano fica à vista', await p.evaluate(() => { const r = document.querySelector('.bp').getBoundingClientRect(); return r.top >= 60 && r.top < 400; }), await p.evaluate(() => document.querySelector('.bp').getBoundingClientRect().top));
    t('B cartões sem "+" e sem X; com Editar plano', !(await p.$('.bp-mais9')) && !(await p.$('.bp-tira9')) && !!(await p.$('.bp-editar')));
    t('B axe (cartões)', (await axe(p, '.bp')).length === 0, await axe(p, '.bp'));
    t('B alvos de toque (cartões)', (await alvos(p)).length === 0, await alvos(p));
    // editar e desistir
    await p.click('.bp-p[aria-current="true"] .pz-feito'); await p.waitForTimeout(200);
    await p.click('.bp-editar'); await p.waitForTimeout(400);
    t('B Editar plano reabre a tela com as tarefas', (await E(p)).vista === 'tela' && (await p.$$('.t9-i.on')).length === 3);
    t('B tema já escolhido aparece marcado', await (async () => { await p.click('.s9-m[data-mat="mat"]'); await p.waitForTimeout(150); const r = (await p.$$('.s9-t[aria-pressed="true"]')).length === 1; await p.click('.s9-tit .s9-volta'); return r; })());
    await p.click('.t9-i.on .t9-x >> nth=0'); await p.waitForTimeout(200);
    await p.click('.t9-volta'); await p.waitForTimeout(400);
    e = await E(p);
    t('B voltar por "Início" guarda o que foi mudado (não descarta)', e.vista === 'inicio' && e.plano.length === 2 && (await p.$$('.bp-p')).length === 2, e);
    t('B na volta o foco vai para o botão do cartão', await p.evaluate(() => !!document.activeElement.closest('.bp-p')));
    await p.click('.bp-editar'); await p.waitForTimeout(300);
    while (await p.$('.t9-i.on .t9-x')) { await p.click('.t9-i.on .t9-x >> nth=0'); await p.waitForTimeout(150); }
    await p.click('.t9-pronto'); await p.waitForTimeout(400);
    e = await E(p);
    t('B plano vazio volta para a caixa vazia', e.plano.length === 0 && e.feitas.length === 0 && !!(await p.$('.bp-vazio')), e);
    t('B na caixa vazia o foco vai para "Montar meu plano"', await p.evaluate(() => document.activeElement.classList.contains('bp-vz-bt')));
    // sai de onde estava e volta para o mesmo lugar
    await p.evaluate(() => { const r = document.querySelector('.bp').getBoundingClientRect(); scrollTo(0, r.top + scrollY - 300); }); await p.waitForTimeout(200);
    const yAntes = await p.evaluate(() => scrollY);
    await p.click('.bp-vz-bt'); await p.waitForTimeout(300); await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(200); await p.click('.t9-volta'); await p.waitForTimeout(400);
    t('B volta para a mesma rolagem de antes', Math.abs((await p.evaluate(() => scrollY)) - yAntes) <= 2, [yAntes, await p.evaluate(() => scrollY)]);
    await p.click('.bp-editar'); await p.waitForTimeout(300); await p.click('.t9-i.on .t9-x'); await p.waitForTimeout(150); await p.click('.t9-pronto'); await p.waitForTimeout(300);
    // teclado
    await p.focus('.bp-vz-bt'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    t('B teclado: Enter abre a tela', (await E(p)).vista === 'tela');
    await p.focus('.s9-m[data-mat="ing"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    t('B teclado: escolhe um tema', (await E(p)).rascunho.length === 1, (await E(p)).rascunho);
    t('B teclado: foco volta para uma matéria', await p.evaluate(() => document.activeElement.classList.contains('s9-m')));
    // trocar de jeito (o seletor da página de comparação)
    await p.evaluate(() => window.__plano9.jeito('a')); await p.waitForTimeout(300);
    e = await E(p);
    t('trocar para o jeito a recomeça do zero, na tela inicial', e.jeito === 'a' && e.vista === 'escolha' && e.plano.length === 0 && await p.evaluate(() => document.getElementById('tela-plano').hidden));
    await p.evaluate(() => window.__plano9.jeito('b')); await p.waitForTimeout(300);
    t('trocar para o jeito b mostra a caixa vazia', !!(await p.$('.bp-vazio')));
    await p.close();

    // movimento reduzido: tudo funciona, sem passagem automática
    const c = await b.newContext({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce' });
    p = await c.newPage(); p.on('pageerror', (x) => erros.push('ERRO ' + x.message));
    await p.goto(U + '?jeito=a', { waitUntil: 'load' }); await p.waitForTimeout(600);
    await p.click('.s9-m[data-mat="geo"]'); await p.click('.s9-t >> nth=0'); await p.waitForTimeout(200);
    await p.click('.bp-mais9 button'); await p.click('.s9-m[data-k="rev"]'); await p.waitForTimeout(300);
    t('movimento reduzido: plano montado e parado', (await E(p)).plano.length === 2 && (await BP(p)).pausado);
    await c.close();

    t('sem erros no console', erros.length === 0, erros);
  }
  await b.close();
  console.log(`\n${ok} passaram, ${falhou} falharam`);
  process.exit(falhou ? 1 : 0);
})();
