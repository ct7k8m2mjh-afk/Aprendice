// Teste da prévia "Aba Simulados em blocos" (2ª passada). Uso: NODE_PATH=$(npm root -g) node t-sim.cjs
// Abre o arquivo pronto direto do disco (file://), só no Chromium, em 1440 e 1280, com mouse/teclado, com toque e com movimento reduzido.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const ARQ = 'file://' + path.join(__dirname, 'pagina', 'simulados-blocos.html');
const AXE = fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8');
const NUMEROS = {}; // o que vai para o relatório

let feitos = 0; const falhas = [];
let onde = '';
const ok = (cond, nome, extra) => { feitos++; if (!cond) { falhas.push(`[${onde}] ${nome}${extra !== undefined ? ' -> ' + JSON.stringify(extra) : ''}`); console.log('  FALHOU', `[${onde}]`, nome, extra !== undefined ? JSON.stringify(extra).slice(0, 700) : ''); } };
const igual = (a, b, nome) => ok(JSON.stringify(a) === JSON.stringify(b), nome, { veio: a, esperado: b });

const abre = async (b, opcoes, q = '') => {
  const ctx = await b.newContext(opcoes); const p = await ctx.newPage();
  const erros = [], rede = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.type() + ': ' + m.text()); });
  p.on('request', (r) => { if (!/^(file|data|blob|about):/.test(r.url())) rede.push(r.url()); });
  await p.goto(ARQ + q); await p.waitForSelector('html[data-pronto]'); await p.evaluate(() => document.fonts.ready);
  return { ctx, p, erros, rede };
};
const est = (p) => p.evaluate(() => window.__sim20.estado());
const limpa = async (p) => { await p.evaluate(() => { window.__sim20.limpa(); scrollTo(0, 0); }); };
const semRolagemLateral = async (p, nome) => { const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })); ok(r.sw <= r.cw, 'sem rolagem lateral: ' + nome, r); };
const limpo = (t) => t.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const linhas = (p) => p.evaluate(() => [...document.querySelectorAll('.lin')].map((li) => { const limpo = (t) => t.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); const ir = li.querySelector('.l-ir'), marcada = li.querySelector('.eds [aria-checked="true"]');
  return { sigla: li.dataset.escola, sua: !!li.querySelector('.l-sua'), seletor: !!li.querySelector('.ano-bt'), ano: (li.querySelector('.ano-bt .num') || li.querySelector('.ano-fixo')).textContent.replace('Ano ', '').trim(),
    segunda: (li.querySelector('.l-ext') || { textContent: '' }).textContent, eds: [...li.querySelectorAll('.eds button')].map((x) => limpo(x.innerText)), marcada: marcada ? limpo(marcada.innerText) : '',
    info: limpo(li.querySelector('.l-info').innerText.replace(/\n+/g, ' | ')), botao: ir.textContent.trim(), tecla: ir.classList.contains('tecla'), nota: li.querySelector('.nota') ? limpo(li.querySelector('.nota').textContent) : null }; }));
const notas = (p) => p.evaluate(() => [...document.querySelectorAll('.nota')].filter((n) => n.textContent.trim()).map((n) => ({ t: n.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), papel: n.getAttribute('role'), pos: getComputedStyle(n).position,
  dentro: n.closest('.lin') ? 'lin:' + n.closest('.lin').dataset.escola : n.closest('#hist li') ? 'hist' : n.closest('#b2') ? 'b2' : '?' })));
const focoEm = (p) => p.evaluate(() => { const a = document.activeElement; return a ? (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.k ? '[k=' + a.dataset.k + ']' : '') + (a.dataset && a.dataset.m ? '[m=' + a.dataset.m + ']' : '') + (a.dataset && a.dataset.n ? '[n=' + a.dataset.n + ']' : '') || a.tagName : null; });
const axe = async (p, nome) => {
  if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(async () => { const x = await window.axe.run(document, { resultTypes: ['violations', 'incomplete'] });
    return { v: x.violations.map((v) => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')), passou: x.passes.length }; });
  ok(r.v.length === 0, 'axe sem violações: ' + nome, r.v);
  return r;
};
// nada preso à janela: nenhum elemento nem pseudoelemento com position: fixed
const fixos = (p) => p.evaluate(() => { const r = []; for (const el of document.querySelectorAll('*')) for (const ps of [null, '::before', '::after']) if (getComputedStyle(el, ps).position === 'fixed') r.push((el.id || el.className || el.tagName) + (ps || '')); return r; });
// nenhum branco puro nem preto puro em cor de texto, fundo, borda ou sombra
const purezas = (p) => p.evaluate(() => { const r = new Set(); const puro = (c) => { for (const m of String(c).matchAll(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g)) { if (m[4] !== undefined && +m[4] === 0) continue; if ((m[1] === '255' && m[2] === '255' && m[3] === '255') || (m[1] === '0' && m[2] === '0' && m[3] === '0')) return true; } return /(^|[^-\w])(white|black)([^-\w]|$)/.test(String(c)); };
  for (const el of document.body.querySelectorAll('*')) { if (el.closest('script, style, defs')) continue; for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(el, ps); if (ps && cs.content === 'none') continue;
    for (const k of ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'boxShadow', 'backgroundImage', 'fill', 'stroke', 'outlineColor', 'textDecorationColor']) { if (k.startsWith('border') && parseFloat(cs.borderTopWidth) === 0 && parseFloat(cs.borderBottomWidth) === 0) continue;
      if (k === 'outlineColor' && cs.outlineStyle === 'none') continue; if ((k === 'fill' || k === 'stroke') && !(el instanceof SVGElement)) continue; const v = k === 'backgroundImage' ? cs[k].replace(/url\("[^"]*"\)/g, '') : cs[k]; if (puro(v)) r.add((el.id || String(el.className.baseVal !== undefined ? el.className.baseVal : el.className) || el.tagName) + (ps || '') + ' ' + k + ': ' + v.slice(0, 60)); } } }
  return [...r].slice(0, 12); });
// a parte da tela que é a proposta (o menu e o topo são o cenário, com as medidas que o site já tem)
const ESCOPO = '#principal';
const textosPequenos = (p) => p.evaluate((escopo) => { const ruins = []; let n = 0;
  for (const raiz of document.querySelectorAll(escopo)) { const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim()) continue; const el = t.parentElement; if (el.closest('.sr, [hidden], script, style')) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue; n++; const px = parseFloat(cs.fontSize); if (px < 15) ruins.push(px + 'px "' + t.textContent.trim().slice(0, 30) + '"'); } }
  return { n, ruins }; }, ESCOPO);
const alvosPequenos = (p, sel) => p.evaluate((sel) => { const ruins = []; let n = 0;
  for (const el of document.querySelectorAll(sel)) { if (el.closest('[hidden]') || el.hidden) continue; const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue; n++;
    if (r.width < 43.99 || r.height < 43.99) ruins.push((el.id || el.className || el.tagName) + ' "' + el.textContent.trim().slice(0, 20) + '" ' + Math.round(r.width * 10) / 10 + 'x' + Math.round(r.height * 10) / 10); }
  return { n, ruins }; }, sel);
// o contorno de foco: existe, tem 2 px ou mais, não é cortado por pai com overflow, não sai da janela nem fica embaixo da barra de cima
const focoInteiro = (p) => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return { tem: false, quem: 'nada' };
  const dono = a.id === 'q' ? a.closest('.busca') : a; /* no campo de busca o contorno é da caixa inteira */
  const cs = getComputedStyle(dono), larg = parseFloat(cs.outlineWidth) || 0, tem = cs.outlineStyle !== 'none' && larg >= 2, fora = (parseFloat(cs.outlineOffset) || 0) + larg;
  const r = dono.getBoundingClientRect(), anel = { l: r.left - Math.max(0, fora), t: r.top - Math.max(0, fora), r: r.right + Math.max(0, fora), b: r.bottom + Math.max(0, fora) };
  let inteiro = anel.l >= 0 && anel.t >= 0 && anel.r <= innerWidth && anel.b <= innerHeight, cortadoPor = inteiro ? '' : 'janela';
  for (let e = a.parentElement; e && e !== document.documentElement; e = e.parentElement) { const o = getComputedStyle(e); if (/(hidden|clip|auto|scroll)/.test(o.overflowX + o.overflowY)) { const q = e.getBoundingClientRect();
    if (anel.l < q.left - .5 || anel.t < q.top - .5 || anel.r > q.right + .5 || anel.b > q.bottom + .5) { inteiro = false; cortadoPor = e.id || e.className; } } }
  const topo = document.querySelector('#topo').getBoundingClientRect();
  const coberto = !a.closest('#topo, #lado') && anel.t < topo.bottom - .5;
  return { tem, inteiro, coberto: !!coberto, cortadoPor, quem: (a.id || a.dataset.k || a.className || a.tagName) + ' "' + a.textContent.trim().slice(0, 18) + '"' }; });
// onde começa a coluna do ano e o primeiro algarismo do ano, em cada linha
const xDoAno = (p) => p.evaluate(() => [...document.querySelectorAll('.lin')].map((li) => { const a = li.querySelector('.ano-bt, .ano-fixo'); const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); let no = null;
  while (w.nextNode()) if (/^\d{4}$/.test(w.currentNode.textContent.trim())) no = w.currentNode; const r = document.createRange(); r.selectNodeContents(no);
  return [Math.round(a.getBoundingClientRect().left * 10) / 10, Math.round(r.getBoundingClientRect().left * 10) / 10, Math.round(li.querySelector('.l-info').getBoundingClientRect().left * 10) / 10, Math.round(li.querySelector('.l-ir').getBoundingClientRect().left * 10) / 10]; }));
const contraste = (a, b) => { const L = (c) => { const [r, g, bl] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * bl; }; const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const rgb = (t) => { const n = t.match(/[\d.]+/g).map(Number); return t.startsWith('color(') ? n.slice(0, 3).map((v) => v * 255) : n.slice(0, 3); };
const alfa = (t) => { const n = t.match(/[\d.]+/g).map(Number); return n.length > 3 ? n[3] : 1; };
const escolheAno = async (p, bt, ano) => { await p.click(bt); await p.click(`#pop li >> text="${ano}"`); };
const abreTodas = async (p) => { const b = await p.$('#mais-bt'); if (b) await b.click(); };

const roteiro = async (b, W, H) => {
  onde = String(W);
  const { ctx, p, erros, rede } = await abre(b, { viewport: { width: W, height: H } });
  const PROVAS = await p.evaluate(() => window.PROVAS.map((o) => ({ escola: o.escola, uf: o.uf, cidade: o.cidade, nome: o.nome, regiao: o.regiao, rede: o.rede, anos: [...new Set(o.eds.map((e) => e.ano))].sort().reverse(), eds: o.eds.map((e) => ({ id: e.id, ano: e.ano, q: e.q, h: e.h })) })));
  const dado = Object.fromEntries(PROVAS.map((o) => [o.escola, o]));
  igual([PROVAS.length, PROVAS.reduce((t, o) => t + o.eds.length, 0)], [57, 415], 'os dados são os do site: 57 instituições, 415 provas');

  /* ---- 1. como a tela abre ---- */
  let e = await est(p);
  igual(Object.keys(e).slice(0, 6), ['busca', 'regiao', 'tipo', 'ano', 'visiveis', 'escolhida'], 'window.__sim20.estado() devolve busca, regiao, tipo, ano, visiveis, escolhida');
  igual([e.busca, e.regiao, e.tipo, e.ano, e.escolhida, e.aluno], ['', 'minha', null, null, null, 'ativo'], 'estado inicial (aluno ativo por padrão)');
  igual(e.visiveis.length, 8, 'abre com 8 linhas'); igual(e.total, 19, 'minha região = 19 instituições (ENEM + São Paulo)');
  igual(e.visiveis.slice(0, 2), ['ENEM', 'Fuvest'], 'provas-alvo no topo');
  let ls = await linhas(p);
  igual(ls.filter((l) => l.sua).map((l) => l.sigla), ['ENEM', 'Fuvest'], '"Sua prova" só nas duas provas-alvo');
  igual(ls[0].botao, 'Continuar', 'a prova começada mostra Continuar'); ok(ls.slice(1).every((l) => l.botao === 'Começar'), 'as outras mostram Começar');
  igual([ls[0].ano, ls[0].info, ls[0].eds, ls[0].marcada], ['2025', '90 questões | 5 h 30', ['1º dia', '2º dia', 'Prova inteira'], '1º dia'], 'ENEM abre em 2025, 1º dia, com as três partes escritas por extenso');
  igual([ls[1].ano, ls[1].info], [dado.Fuvest.anos[0], `${dado.Fuvest.eds.find((x) => x.ano === dado.Fuvest.anos[0]).q} questões | 5 h`], 'Fuvest abre no ano mais recente');
  ok(ls.every((l) => l.seletor === (dado[l.sigla].anos.length > 1)), 'sem filtro de ano, cada linha com mais de um ano tem o seletor de ano', ls.map((l) => [l.sigla, l.seletor]));
  igual(await p.evaluate(() => [document.querySelectorAll('.bloco.b1').length, document.querySelectorAll('#b2').length, document.querySelectorAll('#b3').length, document.querySelector('h1').textContent]), [1, 1, 1, 'Simulados'], 'três blocos e o título da tela');
  igual(await p.evaluate(() => [...document.querySelectorAll('#principal h2')].map((h) => h.textContent)), ['Encontre sua prova', 'Simulado por conteúdo', 'Seus simulados'], 'títulos dos três blocos');
  await semRolagemLateral(p, 'tela inicial');

  /* ---- 2. item 1: sem barra de confirmação e nada preso à janela ---- */
  igual(await p.evaluate(() => [!!document.querySelector('#confirma'), document.body.classList.contains('com-barra'), !!document.querySelector('.confirma')]), [false, false, false], 'a barra de confirmação do pé não existe mais');
  igual(await fixos(p), [], 'nenhum position: fixed na tela inicial');
  igual(await p.evaluate(() => /position:\s*fixed/.test([...document.querySelectorAll('style')].map((s) => s.textContent).join('\n'))), false, 'o CSS não tem position: fixed');
  // Começar: guarda a escolha e mostra o recado dentro da linha, junto do botão
  await p.click('[data-k="ir:Fuvest"]');
  e = await est(p); igual(e.escolhida, { chave: `fuvest-${dado.Fuvest.anos[0]}`, titulo: `Fuvest ${dado.Fuvest.anos[0]}` }, 'Começar marca a escolha em estado().escolhida');
  let ns = await notas(p);
  igual(ns, [{ t: `Aqui o simulado começa: Fuvest ${dado.Fuvest.anos[0]}, 79 questões, 5 h.`, papel: 'status', pos: 'static', dentro: 'lin:Fuvest' }], 'o recado aparece dentro da linha clicada, com role=status e sem ficar preso à janela');
  const perto = await p.evaluate(() => { const n = document.querySelector('.lin[data-escola="Fuvest"] .nota').getBoundingClientRect(), b = document.querySelector('[data-k="ir:Fuvest"]').getBoundingClientRect(); return { dist: Math.round(n.top - b.bottom), naTela: n.bottom <= innerHeight && n.top >= 61 }; });
  ok(perto.dist >= 0 && perto.dist <= 24 && perto.naTela, 'o recado fica logo abaixo do botão clicado e dentro da tela', perto);
  igual(await fixos(p), [], 'nenhum position: fixed com o recado aberto');
  // escolher outra coisa: o recado anterior some
  await p.click('[data-k="ir:ENEM"]');
  ns = await notas(p); igual(ns.map((n) => [n.dentro, n.t]), [['lin:ENEM', 'Aqui o simulado continua: ENEM 2025, 1º dia, questão 39, com 3 h 10 no relógio.']], 'Continuar: o recado muda de linha e diz de onde continua');
  igual((await est(p)).escolhida, { chave: 'enem-2025:d1', titulo: 'ENEM 2025' }, 'a escolha passa a ser o ENEM 2025');
  await p.focus('[data-k="ir:Famema"]'); await p.keyboard.press('Enter');
  igual(await focoEm(p), '[k=ir:Famema]', 'pelo teclado, o foco continua no botão depois de escolher');
  igual((await notas(p)).map((n) => n.dentro), ['lin:Famema'], 'um recado só por vez');
  await p.keyboard.press('Escape'); igual([(await est(p)).escolhida, (await notas(p)).length, await focoEm(p)], [null, 0, '[k=ir:Famema]'], 'Esc desfaz a escolha, tira o recado e mantém o foco');
  await p.click('[data-k="ir:Fuvest"]'); await p.click('[data-tipo="publica"]'); igual([(await est(p)).escolhida, (await notas(p)).length], [null, 0], 'mexer no filtro desfaz a escolha'); await limpa(p);
  // o cenário (menu e topo) responde ao toque sem nada preso à janela
  await p.click('#lado .item-nav.inicio');
  igual(await p.evaluate(() => { const r = document.querySelector('#recado'); const q = r.getBoundingClientRect(), i = document.querySelector('#lado .item-nav.inicio').getBoundingClientRect(); return [r.hidden, r.textContent, getComputedStyle(r).position, q.top >= i.bottom && q.top - i.bottom < 12, q.left >= 0 && q.right <= 244]; }), [false, 'Nesta prévia, só a aba Simulados funciona.', 'absolute', true, true], 'clicar no menu mostra um recado dentro do menu, logo abaixo do item clicado');
  await p.click('#lado .rodape .item-nav'); igual(await p.evaluate(() => { const q = document.querySelector('#recado').getBoundingClientRect(), i = document.querySelector('#lado .rodape .item-nav').getBoundingClientRect(); return [q.bottom <= i.top, q.top >= 0, q.right <= 244]; }), [true, true, true], 'no último item do menu o recado abre para cima, sem sair da tela');
  igual(await fixos(p), [], 'nenhum position: fixed com o recado do menu');
  await p.click('#topo .perfil-chip');
  igual(await p.evaluate(() => { const r = document.querySelector('#recado').getBoundingClientRect(), i = document.querySelector('#topo .perfil-chip').getBoundingClientRect(); return [document.querySelector('#recado').hidden, r.top >= i.bottom, r.right <= innerWidth, r.left >= 244]; }), [false, true, true, true], 'clicar no topo mostra o recado embaixo do que foi clicado');
  await p.click('#topo .tema-seg button[aria-pressed="false"]'); igual(await p.evaluate(() => document.querySelector('#recado').textContent), 'Esta prévia só tem o tema claro.', 'o botão Noite avisa que a prévia só tem o tema claro');
  await p.evaluate(() => { document.querySelector('#recado').hidden = true; });

  /* ---- 3. item 2: edições com nome, embaixo do nome da instituição; colunas fixas ---- */
  igual(await p.evaluate(() => { const li = document.querySelector('.lin[data-escola="Fatec"]'), g = li.querySelector('.eds'); return [g.parentElement.className, g.getAttribute('role'), !!g.getAttribute('aria-label'), [...g.children].map((x) => x.getAttribute('role') + ':' + x.getAttribute('aria-checked') + ':' + x.tabIndex)]; }),
    ['l-nome', 'radiogroup', true, ['radio:true:0', 'radio:false:-1']], 'as edições são um radiogroup dentro da célula do nome');
  ls = await linhas(p); igual(ls.find((l) => l.sigla === 'Fatec').eds, ['I · 1º semestre', 'II · 2º semestre'], 'Fatec: edições com o nome por extenso');
  ok(ls.every((l) => l.eds.every((t) => !/fase/i.test(t))), 'nenhuma pílula com a palavra "fase" na tela inicial');
  await p.click('[data-reg="todas"]'); await abreTodas(p);
  const nomes = {};
  for (const [sigla, ano, esperado] of [['Santa Casa', '2022', ['I · Enfermagem e demais cursos', 'II · Medicina']], ['Einstein', '2021', ['I · Enfermagem, 2º semestre', 'II · Medicina e Enfermagem']], ['Unesp', '2021', ['I · Biológicas', 'II · Exatas e Humanidades']],
    ['Unesp', '2026', ['I', 'II · Meio de ano']], ['Acafe', '2026', ['I · Verão', 'II · Inverno']], ['Unicamp', '2022', ['I', 'II · Vestibular Indígena']], ['Mackenzie', '2026', ['I · 1º semestre', 'II · 2º semestre', 'III · 2º semestre, 15/07']], ['PUC-Rio', '2024', ['I · Grupo 2', 'II · Grupo 4']]]) {
    await escolheAno(p, `[data-k="ano:${sigla}"]`, ano); const l = (await linhas(p)).find((x) => x.sigla === sigla); nomes[sigla + ' ' + ano] = l.eds; igual([l.ano, l.eds], [ano, esperado], `${sigla} ${ano}: pílulas com o nome da edição`); }
  // trocar de edição pela pílula e pelas setas
  await p.click('[data-k="ed:Santa Casa:' + dado['Santa Casa'].eds.filter((x) => x.ano === '2022')[1].id + '"]');
  let l = (await linhas(p)).find((x) => x.sigla === 'Santa Casa'); igual([l.marcada, l.info], ['II · Medicina', `${dado['Santa Casa'].eds.filter((x) => x.ano === '2022')[1].q} questões | 5 h`], 'clicar na pílula troca a prova e o tamanho');
  await p.keyboard.press('ArrowLeft'); l = (await linhas(p)).find((x) => x.sigla === 'Santa Casa'); igual(l.marcada, 'I · Enfermagem e demais cursos', 'seta para a esquerda volta à primeira edição');
  ok((await focoEm(p)).startsWith('[k=ed:Santa Casa:'), 'o foco acompanha a pílula escolhida', await focoEm(p));
  await p.click('[data-k="ir:Santa Casa"]'); igual((await notas(p)).map((n) => n.t), ['Aqui o simulado começa: Santa Casa 2022, Enfermagem e demais cursos, 60 questões, 5 h.'], 'o recado diz a edição pelo nome');
  await limpa(p);
  // ENEM: partes
  await p.click('[data-k="ed:ENEM:d2"]'); l = (await linhas(p))[0]; igual([l.marcada, l.info, l.botao, l.tecla], ['2º dia', '87 questões | 5 h', 'Começar', false], 'ENEM 2º dia: 87 questões, 5 h, e o botão vira Começar (liso)');
  await p.keyboard.press('ArrowRight'); l = (await linhas(p))[0]; igual([l.marcada, l.info], ['Prova inteira', '177 questões | 10 h 30'], 'ENEM prova inteira: 177 questões, 10 h 30');
  await p.keyboard.press('ArrowRight'); l = (await linhas(p))[0]; igual([l.marcada, l.botao, l.tecla], ['1º dia', 'Continuar', true], 'a seta dá a volta e o 1º dia volta a ser Continuar (tecla)');
  await limpa(p);
  // a coluna do ano no mesmo x em qualquer resultado
  const xs = {};
  xs.padrao = await xDoAno(p);
  await p.fill('#q', 'uni'); xs.busca = await xDoAno(p);
  await p.fill('#q', ''); await escolheAno(p, '#f-ano', '2023'); xs.filtro2023 = await xDoAno(p);
  await p.fill('#q', 'santa casa 2022'); xs.buscaComAno = await xDoAno(p);
  await p.fill('#q', ''); await limpa(p); await p.click('[data-reg="todas"]'); await abreTodas(p); xs.todas = await xDoAno(p);
  await p.click('[data-tipo="privada"]'); await abreTodas(p); xs.particulares = await xDoAno(p);
  await limpa(p); await p.evaluate(() => window.__sim20.aluno('novo')); xs.alunoNovo = await xDoAno(p); await p.evaluate(() => window.__sim20.aluno('ativo'));
  const todosX = Object.values(xs).flat();
  igual([...new Set(todosX.map((x) => x[0]))].length, 1, 'a coluna do ano começa no mesmo x em qualquer resultado (padrão, busca, filtro, todas, particulares, aluno novo)');
  igual([...new Set(todosX.map((x) => x[1]))].length, 1, 'o algarismo do ano fica no mesmo x com seletor ou com o ano fixo', [...new Set(todosX.map((x) => x[1]))]);
  igual([[...new Set(todosX.map((x) => x[2]))].length, [...new Set(todosX.map((x) => x[3]))].length], [1, 1], 'as colunas do tamanho e do botão também não mudam de lugar');
  NUMEROS['x da coluna do ano em ' + W] = todosX[0][0] + ' px (em ' + todosX.length + ' linhas medidas)';
  igual(await p.evaluate(() => { const a = getComputedStyle(document.querySelector('.ano-bt')), f = getComputedStyle(document.querySelector('.ano-fixo')); return [a.width, f.width, a.borderTopWidth, f.borderTopWidth, f.borderTopColor.includes(', 0)') || f.borderTopColor === 'rgba(0, 0, 0, 0)']; }), ['92px', '92px', '1px', '1px', true], 'seletor e ano fixo: 92 px, com a mesma borda de 1 px (transparente no fixo)');
  // linhas sem edição: todas da mesma altura (quando o nome cabe numa linha)
  await p.click('[data-reg="todas"]'); await abreTodas(p);
  const alturas = await p.evaluate(() => [...document.querySelectorAll('.lin')].map((li) => { const ext = li.querySelector('.l-ext'); return { s: li.dataset.escola, h: Math.round(li.getBoundingClientRect().height), eds: li.classList.contains('com-eds'), quebra: !!ext && ext.getBoundingClientRect().height > 30, siglaQuebra: li.querySelector('.l-sigla').getBoundingClientRect().height > 30 }; }));
  igual(alturas.length, 57, 'todas as regiões, lista aberta: 57 linhas');
  igual([...new Set(alturas.filter((a) => !a.eds && !a.quebra).map((a) => a.h))].length, 1, 'as linhas sem edição têm todas a mesma altura', [...new Set(alturas.filter((a) => !a.eds && !a.quebra).map((a) => a.h))]);
  NUMEROS['linhas em que o nome quebra em ' + W] = alturas.filter((a) => a.quebra || a.siglaQuebra).length + ' de 57' + (alturas.some((a) => a.quebra) ? ' (' + alturas.filter((a) => a.quebra || a.siglaQuebra).map((a) => a.s).join(', ') + ')' : '');
  NUMEROS['altura da linha sem edição em ' + W] = alturas.find((a) => !a.eds && !a.quebra).h + ' px; com edições, ' + [...new Set(alturas.filter((a) => a.eds).map((a) => a.h))].sort((x, y) => x - y).join('/') + ' px';
  ok(alturas.every((a) => !a.siglaQuebra), 'nenhuma sigla quebra de linha');
  await semRolagemLateral(p, 'lista inteira aberta'); await axe(p, 'lista inteira (57 linhas)');
  await limpa(p);

  /* ---- 4. item 3: um jeito só de escolher o ano ---- */
  await escolheAno(p, '#f-ano', '2023'); await abreTodas(p);
  ls = await linhas(p); e = await est(p);
  igual([e.ano, await p.evaluate(() => [document.querySelector('#f-ano-v').textContent, document.querySelector('#f-ano').classList.contains('com-valor')])], ['2023', ['2023', true]], 'filtro Ano em 2023');
  ok(ls.length > 3 && ls.every((x) => x.ano === '2023' && !x.seletor), 'com o filtro num ano, toda linha mostra esse ano fixo, sem seletor', ls.filter((x) => x.ano !== '2023' || x.seletor));
  ok(ls.every((x) => dado[x.sigla].anos.includes('2023')), 'só entram instituições que têm prova de 2023');
  igual(await p.evaluate(() => document.querySelectorAll('.ano-bt').length), 0, 'nenhum seletor de ano nas linhas com o filtro ligado');
  await p.fill('#q', 'fuvest'); igual([(await est(p)).ano, (await linhas(p)).map((x) => [x.sigla, x.ano])], ['2023', [['Fuvest', '2023']]], 'buscar um nome mantém o ano do filtro');
  await p.fill('#q', ''); igual((await est(p)).ano, '2023', 'apagar a busca não mexe no filtro que o aluno ligou');
  await p.click('#f-limpa'); igual([(await est(p)).ano, await p.evaluate(() => document.querySelector('#f-ano-v').textContent), (await linhas(p))[1].seletor, await focoEm(p)], [null, 'Mais recente', true, '#f-ano[k=f-ano]'], 'Limpar volta a "Mais recente", os seletores voltam e o foco vai para o filtro Ano');
  // o ano digitado na busca liga o filtro
  await p.fill('#q', 'fuvest 20'); igual([(await est(p)).ano, (await linhas(p)).map((x) => x.sigla)], [null, ['Fuvest']], 'ano ainda sendo digitado ("fuvest 20") não esvazia a lista nem liga o filtro');
  await p.fill('#q', 'fuvest 2024'); e = await est(p); ls = await linhas(p);
  igual([e.busca, e.ano, ls.map((x) => [x.sigla, x.ano, x.seletor]), await p.evaluate(() => [document.querySelector('#f-ano-v').textContent, document.querySelector('#f-ano').classList.contains('com-valor')])], ['fuvest 2024', '2024', [['Fuvest', '2024', false]], ['2024', true]], 'digitar o ano na busca liga o filtro Ano (a pílula mostra 2024 e a linha mostra 2024 fixo)');
  await p.fill('#q', 'fuvest'); igual([(await est(p)).ano, (await linhas(p))[0].seletor, await p.evaluate(() => document.querySelector('#f-ano-v').textContent)], [null, true, 'Mais recente'], 'apagar o ano da busca desliga o filtro que ela ligou');
  await p.fill('#q', 'fuvest 2024'); await escolheAno(p, '#f-ano', '2022');
  igual([await p.inputValue('#q'), (await est(p)).busca, (await est(p)).ano, (await linhas(p)).map((x) => [x.sigla, x.ano])], ['fuvest', 'fuvest', '2022', [['Fuvest', '2022']]], 'trocar o ano pelo filtro tira o ano escrito na busca: a tela nunca diz dois anos');
  await p.fill('#q', 'fuvest 2024'); await p.click('#f-limpa'); igual([await p.inputValue('#q'), (await est(p)).ano], ['fuvest', null], 'Limpar também tira o ano escrito na busca');
  await p.fill('#q', '2021'); await abreTodas(p); e = await est(p); ls = await linhas(p);
  igual([e.ano, e.total, ls.every((x) => x.ano === '2021' && !x.seletor)], ['2021', PROVAS.filter((o) => o.anos.includes('2021')).length, true], 'digitar só "2021" lista todas as instituições com prova de 2021');
  await p.fill('#q', '2019'); igual([(await est(p)).total, await p.evaluate(() => !!document.querySelector('.vazio'))], [0, true], 'ano sem prova (2019): lista vazia com a frase de ajuda');
  await p.fill('#q', ''); await limpa(p);
  // com "Mais recente", o seletor da linha funciona como antes
  const outro = dado.Fuvest.anos[2]; await escolheAno(p, '[data-k="ano:Fuvest"]', outro);
  l = (await linhas(p))[1]; igual([l.ano, l.info, await focoEm(p), (await est(p)).ano], [outro, `${dado.Fuvest.eds.find((x) => x.ano === outro).q} questões | 5 h`, '[k=ano:Fuvest]', null], 'sem filtro, o seletor da linha troca o ano só daquela linha');
  await p.click('[data-k="ano:Fuvest"]');
  igual(await p.evaluate(() => { const u = document.querySelector('#pop'); return [u.getAttribute('role'), u.querySelectorAll('[role=option]').length > 2, u.querySelector('[aria-selected=true]').textContent, getComputedStyle(u).position, document.activeElement === u]; }), ['listbox', true, outro, 'absolute', true], 'a lista de anos é um listbox, com o ano atual marcado, sem ficar presa à janela');
  igual(await fixos(p), [], 'nenhum position: fixed com a lista de anos aberta');
  const pr = await p.evaluate(() => { const r = document.querySelector('#pop').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }); ok(pr, 'a lista de anos cabe inteira na janela');
  await axe(p, 'lista de anos aberta');
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); igual([(await linhas(p))[1].ano, await focoEm(p)], [dado.Fuvest.anos[1], '[k=ano:Fuvest]'], 'pelo teclado: seta e Enter escolhem o ano e o foco volta ao seletor');
  await p.click('[data-k="ano:Fuvest"]'); await p.keyboard.press('Escape'); igual([await p.evaluate(() => !!document.querySelector('#pop')), await focoEm(p)], [false, '[k=ano:Fuvest]'], 'Esc fecha a lista e devolve o foco');
  await p.click('#f-ano'); await p.mouse.click(W - 40, H - 30); igual(await p.evaluate(() => !!document.querySelector('#pop')), false, 'clicar fora fecha a lista');
  await limpa(p);

  /* ---- 5. item 4: menos altura, menos cliques ---- */
  const cab = await p.evaluate(() => Math.round(document.querySelector('.b1-topo').getBoundingClientRect().height * 10) / 10);
  NUMEROS['altura do cabeçalho escuro em ' + W] = cab + ' px';
  ok(cab <= 200, 'o cabeçalho escuro do bloco 1 tem no máximo 200 px', cab);
  igual(await p.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('.busca')).height) >= 56, parseFloat(getComputedStyle(document.querySelector('#q')).fontSize) >= 18]), [true, true], 'a busca continua grande (56 px, letra de 18 px)');
  igual(await p.evaluate(() => document.querySelector('#mais-bt').textContent), 'Mostrar todas as 19', 'o botão diz quantas são: "Mostrar todas as 19"');
  await p.focus('#mais-bt'); await p.keyboard.press('Enter');
  e = await est(p); igual([e.visiveis.length, e.total, await p.evaluate(() => !!document.querySelector('#mais-bt')), await focoEm(p)], [19, 19, false, '[k=ano:' + e.visiveis[8] + ']'], 'um clique abre a lista inteira, o botão some e o foco vai para a primeira linha nova');
  await p.click('[data-reg="todas"]'); igual([(await est(p)).visiveis.length, await p.evaluate(() => document.querySelector('#mais-bt').textContent)], [8, 'Mostrar todas as 57'], 'mudar o filtro volta a 8 linhas e o botão diz 57');
  await p.click('#mais-bt'); igual((await est(p)).visiveis.length, 57, 'todas as 57 de uma vez');
  ls = await linhas(p);
  igual(['Anhembi Morumbi', 'Cederj', 'Einstein', 'FMABC', 'Mackenzie', 'Santa Casa', 'São Camilo'].map((s) => ls.find((x) => x.sigla === s).segunda), ['São Paulo, SP', 'Rio de Janeiro', 'São Paulo', 'Santo André, SP', 'São Paulo, SP', 'São Paulo, SP', 'São Paulo'], 'nome que só repete a sigla não aparece duas vezes: a segunda linha diz a cidade e o estado');
  ok(ls.every((x) => !x.segunda || !(x.segunda.toLowerCase().includes(x.sigla.toLowerCase()) && ['Anhembi Morumbi', 'Cederj', 'Einstein', 'FMABC', 'Mackenzie', 'Santa Casa', 'São Camilo'].includes(x.sigla))), 'nenhuma dessas sete repete a sigla na segunda linha');
  igual(ls.find((x) => x.sigla === 'Unicamp').segunda, 'Universidade Estadual de Campinas', 'as outras continuam com o nome por extenso');
  await limpa(p);

  /* ---- 6. item 5: botões como na aba Início ---- */
  const bt = await p.evaluate(() => { const m = (s) => { const el = document.querySelector(s), cs = getComputedStyle(el); return [Math.round(el.getBoundingClientRect().height), cs.borderRadius, cs.fontWeight, cs.fontSize, cs.boxShadow]; };
    return { comecar: m('[data-k="ir:Fuvest"]'), todas: m('#mais-bt'), refazer: m('#hist .liso'), escolher: m('#b2-ir'), continuarLista: m('[data-k="ir:ENEM"]'), continuarHist: m('#hist .tecla'), teclas: [...document.querySelectorAll('.tecla')].map((x) => x.textContent.trim()), lisos: [...new Set([...document.querySelectorAll('.liso')].map((x) => x.textContent.trim().replace(/\d+/, 'N')))] }; });
  for (const k of ['comecar', 'todas', 'refazer']) igual(bt[k].slice(0, 4), [46, '11px', '600', '15px'], `botão liso (${k}): 46 px de altura, canto 11, peso 600, letra 15 px, como o "Continuar" liso do Início`);
  ok(['comecar', 'todas', 'refazer'].every((k) => !/0px [2-9]px 0px 0px/.test(bt[k][4])), 'os botões lisos não têm a borda de baixo de tecla', [bt.comecar[4], bt.todas[4], bt.refazer[4]]);
  for (const k of ['escolher', 'continuarLista', 'continuarHist']) { igual(bt[k].slice(0, 4), [44, '13px', '700', '15.5px'], `tecla (${k}): 44 px, canto 13, peso 700, letra 15,5 px, como a tecla escura do Início`); ok(/0px 3px 0px 0px/.test(bt[k][4]) && /inset/.test(bt[k][4]), `tecla (${k}): borda de baixo de 3 px e luz por dentro`, bt[k][4]); }
  igual(bt.teclas, ['Continuar', 'Escolher os conteúdos', 'Continuar'], 'tecla só na ação principal: os dois "Continuar" do simulado começado e "Escolher os conteúdos"');
  igual(bt.lisos, ['Começar', 'Mostrar todas as N', 'Refazer erradas'], 'as ações de item são botões lisos');
  igual(await p.evaluate(() => getComputedStyle(document.querySelector('#b2-ir')).backgroundImage), 'linear-gradient(rgb(43, 39, 34), rgb(39, 35, 31))', 'tecla escura: o degradê da referência (#2B2722 → 90% com preto), sem preto puro escrito');
  igual(await p.evaluate(() => { const fonte = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n').replace(/url\([^)]*\)/g, ''); return (fonte.match(/#fff(?![0-9a-f])|#ffffff|#000(?![0-9a-f])|#000000|rgba?\(\s*255[\s,]+255[\s,]+255|rgba?\(\s*0[\s,]+0[\s,]+0[\s,/]|\bwhite\b(?!-)|\bblack\b/gi) || []); }), [], 'o CSS não escreve branco puro nem preto puro');
  igual(await purezas(p), [], 'nenhuma cor calculada na tela é branco puro ou preto puro');
  await p.click('[data-k="ir:Fuvest"]'); await p.click('[data-h="erradas:fuvest-2025"]'); igual(await purezas(p), [], 'idem com um recado aberto');
  await limpa(p);

  /* ---- 7. item 6: o fundo aprovado ---- */
  const fundo = await p.evaluate(() => { const pr = document.querySelector('.principal'), a = getComputedStyle(pr, '::before'), d = getComputedStyle(pr, '::after'), cs = getComputedStyle(pr), i = document.querySelector('.fundo-a i'), ci = getComputedStyle(i), r = i.getBoundingClientRect();
    return { fibra: cs.backgroundImage.startsWith('url("data:image/webp'), fibraTam: cs.backgroundSize, corpo: (a.maskImage || a.webkitMaskImage).startsWith('url("data:image/webp'), veio: (d.maskImage || d.webkitMaskImage).startsWith('url("data:image/webp'), pos: (a.maskPosition || a.webkitMaskPosition), tam: (a.maskSize || a.webkitMaskSize), rep: (a.maskRepeat || a.webkitMaskRepeat),
      op: [a.opacity, d.opacity], a: ci.backgroundImage.startsWith('url("data:image/webp'), aPos: ci.position, r: [Math.round(r.top * 10) / 10, Math.round((innerWidth - r.right) * 10) / 10, Math.round((innerHeight - r.bottom) * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10], z: [a.zIndex, getComputedStyle(document.querySelector('.fundo-a')).zIndex] }; });
  igual([fundo.fibra, fundo.fibraTam, fundo.corpo, fundo.veio, fundo.a], [true, '520px 520px', true, true, true], 'fundo: fibra de 520 px, as duas máscaras da aguada e o "A", todos embutidos no arquivo');
  igual([fundo.pos, fundo.rep, fundo.op, fundo.z], ['100% 61px', 'no-repeat', ['0.8', '0.36'], ['-2', '-1']], 'aguada no canto de cima à direita, logo abaixo da barra do topo, sem repetir; o "A" por cima dela, atrás do conteúdo');
  const vh = H, alt = Math.min(.66 * vh, .46 * W), fim = Math.min(40, Math.max(12, .026 * vh)), dir = Math.min(56, Math.max(16, .026 * W));
  ok(fundo.aPos === 'sticky' && Math.abs(fundo.r[4] - alt) < 1 && Math.abs(fundo.r[3] - alt * 1053 / 1320) < 1 && Math.abs(fundo.r[2] - fim) < 1 && Math.abs(fundo.r[1] - dir) < 1, 'o "A" tem o tamanho e o lugar da referência (66vh de altura, no canto de baixo à direita da janela)', { fundo: fundo.r, esperado: [vh - fim - alt, dir, fim, alt * 1053 / 1320, alt] });
  await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(60);
  const depois = await p.evaluate(() => { const r = document.querySelector('.fundo-a i').getBoundingClientRect(); return [Math.round((innerHeight - r.bottom) * 10) / 10, scrollY > 100]; });
  ok(Math.abs(depois[0] - fim) < 1 && depois[1], 'rolando a página, o "A" continua parado no canto de baixo da janela (sem position: fixed)', depois);
  await p.evaluate(() => scrollTo(0, 0));

  /* ---- 8. item 7: aluno novo (pelo gancho, sem recarregar) ---- */
  igual(await p.evaluate(() => window.__sim20.aluno('novo')), 'novo', '__sim20.aluno("novo") troca o aluno');
  ls = await linhas(p); e = await est(p);
  igual([e.aluno, ls.map((x) => x.botao).includes('Continuar'), ls[0].botao, ls[0].tecla, ls.filter((x) => x.sua).map((x) => x.sigla)], ['novo', false, 'Começar', false, ['ENEM', 'Fuvest']], 'aluno novo: nenhum "Continuar" na lista; "Sua prova" continua no ENEM e na Fuvest');
  igual(await p.evaluate(() => { const b3 = document.querySelector('#b3'); return [b3.querySelector('h2').textContent, b3.querySelectorAll('button, a').length, b3.querySelector('#hist-vazio').textContent, !!b3.querySelector('#hist')]; }), ['Seus simulados', 0, 'Seu primeiro simulado aparece aqui, com a nota e as questões para refazer.', false], '"Seus simulados" continua no lugar, com uma frase de começo e nenhum botão');
  igual(await p.evaluate(() => [...document.querySelectorAll('.tecla')].map((x) => x.textContent.trim())), ['Escolher os conteúdos'], 'aluno novo: a única tecla é "Escolher os conteúdos"');
  igual(await p.evaluate(() => { const a = document.querySelector('#b2').getBoundingClientRect(), b = document.querySelector('#b3').getBoundingClientRect(); return [Math.round(a.top) === Math.round(b.top), b.left > a.right]; }), [true, true], 'o bloco continua ao lado de "Simulado por conteúdo"');
  await p.click('[data-k="ir:ENEM"]'); igual((await notas(p)).map((n) => n.t), ['Aqui o simulado começa: ENEM 2025, 1º dia, 90 questões, 5 h 30.'], 'aluno novo: o ENEM começa do zero');
  await semRolagemLateral(p, 'aluno novo'); await axe(p, 'aluno novo'); igual((await textosPequenos(p)).ruins, [], 'aluno novo: textos com 15 px ou mais');
  igual(await p.evaluate(() => window.__sim20.aluno('ativo')), 'ativo', '__sim20.aluno("ativo") volta');
  igual([(await linhas(p))[0].botao, await p.evaluate(() => document.querySelectorAll('#hist li').length), (await est(p)).escolhida], ['Continuar', 4, null], 'aluno ativo de volta: Continuar no ENEM, quatro simulados no histórico, escolha desfeita');
  igual(await p.evaluate(() => window.__sim20.aluno('qualquer')), 'ativo', 'valor desconhecido não muda nada');

  /* ---- 9. item 9: acabamento ---- */
  // contorno dos controles de escolha: 3:1 ou mais contra o fundo
  await p.click('[data-reg="todas"]'); await p.waitForTimeout(260);
  const bordas = await p.evaluate(() => { const m = (s) => { const el = document.querySelector(s); return [getComputedStyle(el).borderTopColor, getComputedStyle(el).backgroundColor]; }; return { ano: m('.ano-bt'), edicao: m('.eds button[aria-checked="false"]'), quantidade: m('.qtd button[aria-checked="false"]'), filtro: [getComputedStyle(document.querySelector('.pil[aria-checked="false"]')).borderTopColor, 'rgb(43, 39, 34)'] }; });
  for (const k of ['ano', 'edicao', 'quantidade']) { const c = contraste(rgb(bordas[k][0]), rgb(bordas[k][1])); NUMEROS['contraste do contorno (' + k + ')'] = c.toFixed(2) + ':1'; ok(c >= 3, `contorno de ${k} com 3:1 ou mais contra o fundo`, [bordas[k], c.toFixed(2)]); }
  { const a = alfa(bordas.filtro[0]), f = [43, 39, 34], mist = rgb(bordas.filtro[0]).map((v, i) => v * a + f[i] * (1 - a)), c = contraste(mist, f); NUMEROS['contraste do contorno (filtro, no escuro)'] = c.toFixed(2) + ':1'; ok(c >= 3, 'contorno das pílulas de filtro com 3:1 ou mais contra o escuro', c.toFixed(2)); }
  await limpa(p);
  // título: as pernas do "p" não passam por cima do risco lima
  const tit = await p.evaluate(() => { const t2 = document.querySelector('#t1 .t2'), cs = getComputedStyle(t2), b = getComputedStyle(t2, '::before'); const m = document.createElement('span'); m.style.cssText = 'display:inline-block;width:0;height:0'; t2.append(m); const base = m.getBoundingClientRect().bottom; m.remove();
    const c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const desc = c.measureText('p').actualBoundingBoxDescent; const r = t2.getBoundingClientRect();
    const riscoTopo = r.top + parseFloat(b.top), riscoAlt = parseFloat(b.height); return { perna: Math.round((base + desc) * 10) / 10, riscoTopo: Math.round(riscoTopo * 10) / 10, riscoAlt: Math.round(riscoAlt * 10) / 10, fimCab: Math.round(document.querySelector('.busca').getBoundingClientRect().top * 10) / 10 }; });
  ok(tit.riscoTopo >= tit.perna - .5 && tit.riscoAlt >= 4 && tit.riscoTopo + tit.riscoAlt < tit.fimCab, 'título "Encontre sua prova": o risco lima começa abaixo das pernas do "p" e antes da busca', tit);
  // "Escolha a matéria primeiro." não faz o bloco crescer
  const hB2 = () => p.evaluate(() => [Math.round(document.querySelector('#b2').getBoundingClientRect().height * 10) / 10, Math.round(document.querySelector('#b3').getBoundingClientRect().height * 10) / 10, Math.round(document.documentElement.scrollHeight)]);
  const antes = await hB2(); await p.click('#b2-ir');
  igual([await p.evaluate(() => document.querySelector('#b2-nota').textContent), (await est(p)).escolhida, await focoEm(p)], ['Escolha a matéria primeiro.', null, '[m=mat]'], 'sem matéria, o botão pede a matéria e leva o foco à primeira');
  igual(await hB2(), antes, '"Escolha a matéria primeiro." não faz o bloco nem a página crescerem');
  igual(await p.evaluate(() => document.querySelector('#b2-nota').getAttribute('role')), 'status', 'o aviso do bloco é role=status');

  /* ---- 10. bloco 2 e bloco 3 ---- */
  await p.click('[data-m="bio"]'); igual([await p.evaluate(() => document.querySelector('#b2-nota').textContent), (await est(p)).materia], ['', 'bio'], 'escolher a matéria tira o aviso');
  await p.keyboard.press('ArrowRight'); igual([(await est(p)).materia, await focoEm(p)], ['fis', '[m=fis]'], 'setas trocam a matéria');
  await p.click('[data-n="30"]'); await p.keyboard.press('ArrowRight'); igual([(await est(p)).quantidade, await focoEm(p)], [45, '[n=45]'], 'setas trocam a quantidade');
  await p.click('#b2-ir'); e = await est(p);
  igual([e.escolhida, (await notas(p)).map((n) => [n.dentro, n.t, n.papel])], [{ chave: 'conteudo:fis:45', titulo: 'Física · 45 questões' }, [['b2', 'Aqui você escolhe os conteúdos: Física, 45 questões.', 'status']]], '"Escolher os conteúdos" marca a escolha e mostra o recado dentro do bloco');
  igual(await hB2(), antes, 'o recado do bloco 2 também não muda a altura de nada');
  igual(await p.evaluate(() => { const n = document.querySelector('#b2-nota').getBoundingClientRect(), b = document.querySelector('#b2-ir').getBoundingClientRect(); return n.bottom <= b.top && b.top - n.bottom < 40; }), true, 'o recado fica logo acima do botão clicado');
  await p.click('[data-n="10"]'); igual([(await est(p)).escolhida, (await notas(p)).length], [null, 0], 'trocar a quantidade desfaz a escolha');
  await p.click('[data-h="enem-2025:d1"]');
  igual([(await est(p)).escolhida, (await notas(p)).map((n) => [n.dentro, n.t])], [{ chave: 'enem-2025:d1', titulo: 'ENEM 2025' }, [['hist', 'Aqui o simulado continua: questão 39, com 3 h 10 no relógio.']]], 'histórico: Continuar mostra o recado na própria linha');
  await p.click('[data-h="erradas:fuvest-2025"]');
  igual([(await est(p)).escolhida, (await notas(p)).map((n) => [n.dentro, n.t])], [{ chave: 'erradas:fuvest-2025', titulo: 'Fuvest 2025 · erradas' }, [['hist', 'Aqui você refaz as 32 questões que errou.']]], 'histórico: Refazer erradas diz quantas são');
  igual(await p.evaluate(() => [...document.querySelectorAll('#hist li')].map((li) => li.querySelector('.h-txt').innerText.replace(/\n+/g, ' | ') + ' > ' + li.querySelector('button').textContent)), ['ENEM 2025 · 1º dia | 38 de 90 respondidas > Continuar', 'Fuvest 2025 | 64% de acertos > Refazer erradas', 'ENEM 2024 | 72% de acertos > Refazer erradas', 'Famerp 2025 | 81% de acertos > Refazer erradas'], 'o histórico do aluno de exemplo');
  await semRolagemLateral(p, 'com recado no histórico'); await axe(p, 'recado no histórico'); igual(await fixos(p), [], 'nenhum position: fixed com recado no histórico');
  await limpa(p);

  /* ---- 11. busca e filtros (o que não muda) ---- */
  await p.fill('#q', 'usp'); igual([(await est(p)).visiveis, (await est(p)).regiao], [['Fuvest'], 'todas'], 'buscar "usp" acha a Fuvest e a busca vale para todas as regiões');
  await p.fill('#q', 'sao jose'); ok((await est(p)).visiveis.includes('Famerp'), 'busca sem acento acha pela cidade (São José do Rio Preto)');
  await p.fill('#q', 'parana'); ok((await est(p)).total >= 3 && (await est(p)).visiveis.every((s) => dado[s].uf === 'PR' || /paran/i.test(dado[s].nome)), 'busca pelo estado (Paraná)', (await est(p)).visiveis);
  await p.fill('#q', 'zzz'); igual([(await est(p)).total, await p.evaluate(() => document.querySelector('.vazio').innerText.replace(/\n+/g, ' | ')), await p.evaluate(() => document.querySelector('#aviso').textContent)], [0, 'Não achamos essa prova. | Tente o nome da universidade ou da cidade.', 'Não achamos essa prova. Tente o nome da universidade ou da cidade.'], 'busca sem resultado: frase de ajuda na tela e para o leitor de tela');
  await axe(p, 'busca sem resultado'); await semRolagemLateral(p, 'busca sem resultado');
  await p.click('#q-x'); igual([await p.inputValue('#q'), (await est(p)).regiao, (await est(p)).total, await focoEm(p)], ['', 'minha', 19, '#q'], 'o X apaga a busca, volta à região de antes e devolve o foco ao campo');
  await p.fill('#q', 'unicamp'); await p.keyboard.press('Enter'); igual(await focoEm(p), '[k=ir:Unicamp]', 'Enter na busca leva o foco ao botão da primeira linha');
  await p.fill('#q', '');
  await p.click('[data-tipo="privada"]'); e = await est(p); ok(e.total > 0 && e.visiveis.every((s) => dado[s].rede === 'privada'), 'filtro Particular'); igual(await p.evaluate(() => document.querySelector('[data-tipo="privada"]').getAttribute('aria-pressed')), 'true', 'pílula Particular marcada');
  await p.click('[data-tipo="publica"]'); e = await est(p); ok(e.total > 0 && e.visiveis.every((s) => dado[s].rede !== 'privada'), 'filtro Pública troca o tipo');
  await p.click('[data-tipo="publica"]'); igual((await est(p)).tipo, null, 'clicar de novo desliga o filtro');
  await p.focus('[data-reg="minha"]'); await p.keyboard.press('ArrowRight'); igual([(await est(p)).regiao, await focoEm(p), (await est(p)).total], ['todas', '[k=reg:todas]', 57], 'setas trocam a região');
  await limpa(p); igual(await est(p), { busca: '', regiao: 'minha', tipo: null, ano: null, visiveis: e.visiveis.length ? (await est(p)).visiveis : [], escolhida: null, total: 19, materia: null, quantidade: 20, aluno: 'ativo' }, '__sim20.limpa() volta tudo ao começo');

  /* ---- 12. tamanhos, foco e acessibilidade ---- */
  await p.click('[data-reg="todas"]'); await abreTodas(p); await p.click('[data-k="ir:Fuvest"]');
  let tx = await textosPequenos(p); igual(tx.ruins, [], `textos da proposta com 15 px ou mais (${tx.n} medidos)`);
  let al = await alvosPequenos(p, '#principal button, #principal a, #principal input'); igual(al.ruins, [], `alvos de toque da proposta com 44 px ou mais (${al.n} medidos)`);
  NUMEROS['textos e alvos medidos em ' + W] = `${tx.n} textos (menor: 15 px) e ${al.n} alvos (todos com 44 px ou mais)`;
  await limpa(p); await axe(p, 'tela inicial');
  await p.fill('#q', 'fuvest 2024'); await axe(p, 'busca com ano'); await p.fill('#q', ''); await limpa(p);
  // Tab pela tela inteira: todo controle mostra o contorno inteiro e nunca fica embaixo da barra de cima
  await p.evaluate(() => { scrollTo(0, 0); document.querySelector('#principal h1').tabIndex = -1; document.querySelector('#principal h1').focus(); });
  const ruinsFoco = []; let passos = 0;
  for (let i = 0; i < 80; i++) { await p.keyboard.press('Tab'); const dentro = await p.evaluate(() => !!document.activeElement.closest('#principal')); if (!dentro) break; passos++; const f = await focoInteiro(p); if (!f.tem || !f.inteiro || f.coberto) ruinsFoco.push(f); }
  igual(ruinsFoco, [], `Tab pelos ${passos} controles da proposta: contorno de foco inteiro e à vista`); ok(passos >= 30, 'o Tab passa por todos os controles', passos);
  igual(erros, [], 'nenhum erro nem aviso no console'); igual(rede, [], 'nenhum pedido de rede');
  await ctx.close();
};

/* ?aluno=novo pelo endereço */
const alunoNovoPeloEndereco = async (b, W, H) => { onde = W + ' ?aluno=novo';
  const { ctx, p, erros } = await abre(b, { viewport: { width: W, height: H } }, '?aluno=novo');
  igual(await p.evaluate(() => [window.__sim20.estado().aluno, [...document.querySelectorAll('.l-ir')].map((x) => x.textContent).includes('Continuar'), !!document.querySelector('#hist-vazio'), document.querySelectorAll('#b3 button').length, [...document.querySelectorAll('.l-sua')].length]), ['novo', false, true, 0, 2], '?aluno=novo abre sem simulado começado nem feito, com "Sua prova" nas duas provas do cadastro');
  await axe(p, '?aluno=novo'); igual(erros, [], 'sem erro no console'); await ctx.close(); };

/* ?inteira=1: a página na altura do conteúdo */
const paginaInteira = async (b, W) => { onde = W + ' ?inteira=1';
  const alturaEm = {};
  for (const H of [900, 400, 3000]) { const { ctx, p, erros } = await abre(b, { viewport: { width: W, height: H } }, '?inteira=1');
    const m = () => p.evaluate(() => { const c = document.querySelector('.casca').getBoundingClientRect(), l = document.querySelector('#lado').getBoundingClientRect(), pr = document.querySelector('#principal').getBoundingClientRect(); const i = document.querySelector('.fundo-a i').getBoundingClientRect();
      return { classe: document.documentElement.classList.contains('inteira'), corpo: Math.round(document.body.getBoundingClientRect().height), casca: Math.round(c.height), lado: Math.round(l.height), conteudo: Math.round(pr.bottom + scrollY), topo: getComputedStyle(document.querySelector('#topo')).position, ladoPos: getComputedStyle(document.querySelector('#lado')).position, minH: getComputedStyle(document.querySelector('.casca')).minHeight, aPos: getComputedStyle(document.querySelector('.fundo-a i')).position, aDentro: i.bottom <= c.bottom && i.top >= c.top, aAlt: Math.round(i.height) }; });
    const a = await m(); alturaEm[H] = a.corpo;
    if (H === 900) { igual([a.classe, a.topo, a.ladoPos, ['0px', 'auto'].includes(a.minH)], [true, 'relative', 'relative', true], '?inteira=1: classe "inteira" no html, topo e menu sem grudar, casca sem altura mínima');
      igual([a.corpo, a.casca, a.lado], [a.conteudo, a.conteudo, a.conteudo], 'a altura do body é a do conteúdo e o menu lateral estica junto');
      ok(a.aPos === 'absolute' && a.aDentro, 'o "A" fica no canto de baixo da página, sem depender da janela', a);
      igual(await fixos(p), [], 'nenhum position: fixed'); await semRolagemLateral(p, 'página inteira');
      await p.fill('#q', 'zzz'); const menor = await m(); ok(menor.corpo < a.corpo - 300 && menor.corpo === menor.conteudo && menor.lado === menor.corpo, 'quando a lista encolhe, a página encolhe junto', [a.corpo, menor.corpo, menor.conteudo]);
      await p.fill('#q', ''); await p.click('[data-reg="todas"]'); await p.click('#mais-bt'); const maior = await m(); ok(maior.corpo > a.corpo + 1500 && maior.corpo === maior.conteudo && maior.lado === maior.corpo, 'e cresce com a lista inteira aberta', [a.corpo, maior.corpo]);
      await p.evaluate(() => window.__sim20.limpa()); await p.click('[data-k="ano:Fuvest"]'); igual(await p.evaluate(() => { const r = document.querySelector('#pop').getBoundingClientRect(); return [document.documentElement.scrollHeight === document.body.offsetHeight, r.top >= 0]; }), [true, true], 'a lista de anos abre sem aumentar a página'); await p.keyboard.press('Escape');
      await axe(p, 'página inteira'); NUMEROS['altura da página com ?inteira=1 em ' + W] = a.corpo + ' px (lista vazia: ' + menor.corpo + ' px; 57 linhas: ' + maior.corpo + ' px)'; }
    igual(erros, [], 'sem erro no console'); await ctx.close(); }
  igual([alturaEm[400], alturaEm[3000]], [alturaEm[900], alturaEm[900]], 'a altura da página não depende da altura da janela (400, 900 e 3000 px de janela dão a mesma)');
  // sem o parâmetro, tudo como hoje
  const { ctx, p } = await abre(b, { viewport: { width: W, height: 900 } });
  igual(await p.evaluate(() => [document.documentElement.classList.contains('inteira'), getComputedStyle(document.querySelector('#topo')).position, getComputedStyle(document.querySelector('#lado')).position, Math.round(document.querySelector('#lado').getBoundingClientRect().height), getComputedStyle(document.querySelector('.casca')).minHeight]), [false, 'sticky', 'sticky', 900, '900px'], 'sem o parâmetro: topo e menu grudados e casca com a altura da janela, como antes');
  await ctx.close();
};

/* primeira dobra: quantas linhas inteiras cabem */
const primeiraDobra = async (b, W, H) => { onde = `${W}x${H}`;
  const { ctx, p } = await abre(b, { viewport: { width: W, height: H } });
  const r = await p.evaluate(() => ({ inteiras: [...document.querySelectorAll('.lin')].filter((li) => li.getBoundingClientRect().bottom <= innerHeight).map((li) => li.dataset.escola), cab: document.querySelector('.b1-topo').getBoundingClientRect().height, lista: Math.round(document.querySelector('#lista').getBoundingClientRect().top) }));
  NUMEROS[`linhas inteiras na primeira tela em ${W}x${H}`] = r.inteiras.length + ' (' + r.inteiras.join(', ') + '); a lista começa em y = ' + r.lista;
  ok(r.inteiras.length >= (H >= 900 ? 7 : 5), 'linhas inteiras na primeira tela', r);
  await ctx.close(); };

/* a lista não pula ao carregar: CLS com a CPU 4x mais lenta */
const pulo = async (b, W, H) => { onde = `${W} CLS`;
  const vals = [];
  for (let k = 0; k < 6; k++) { const ctx = await b.newContext({ viewport: { width: W, height: H } }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(ARQ); await p.waitForSelector('html[data-pronto]'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
    vals.push(+(await p.evaluate(() => window.__cls)).toFixed(4)); await ctx.close(); }
  NUMEROS[`CLS com CPU 4x mais lenta em ${W}x${H} (6 cargas)`] = vals.join(' ');
  ok(Math.max(...vals) < 0.05, 'CLS abaixo de 0,05 com a CPU 4x mais lenta', vals);
};

/* com o dedo */
const comToque = async (b, W, H) => { onde = W + ' toque';
  const { ctx, p, erros } = await abre(b, { viewport: { width: W, height: H }, hasTouch: true });
  igual(await p.evaluate(() => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0), true, 'contexto com toque');
  await p.tap('[data-k="ir:Fuvest"]'); igual([(await est(p)).escolhida.titulo.startsWith('Fuvest'), (await notas(p)).map((n) => n.dentro)], [true, ['lin:Fuvest']], 'toque em Começar: escolha e recado na linha');
  await p.tap('[data-k="ed:ENEM:d2"]'); igual((await linhas(p))[0].marcada, '2º dia', 'toque na pílula do ENEM');
  await p.tap('[data-k="ano:Fuvest"]'); await p.tap('#pop li:nth-child(3)'); ok((await linhas(p))[1].ano !== (await p.evaluate(() => window.PROVAS.find((o) => o.escola === 'Fuvest').eds.map((x) => x.ano).sort().reverse()[0])), 'toque no seletor de ano e num ano da lista');
  await p.tap('#f-ano'); await p.tap('#pop li >> text="2023"'); igual([(await est(p)).ano, await p.evaluate(() => document.querySelectorAll('.ano-bt').length)], ['2023', 0], 'toque no filtro Ano');
  await p.tap('#f-limpa'); igual((await est(p)).ano, null, 'toque em Limpar');
  await p.tap('[data-reg="todas"]'); await p.tap('[data-tipo="privada"]'); ok((await est(p)).regiao === 'todas' && (await est(p)).tipo === 'privada', 'toque nos filtros');
  await p.tap('#mais-bt'); igual((await est(p)).visiveis.length, (await est(p)).total, 'toque em "Mostrar todas"');
  await limpa(p);
  await p.tap('#q'); await p.keyboard.type('unesp 2021'); igual([(await est(p)).ano, (await linhas(p)).map((x) => x.eds)], ['2021', [['I · Biológicas', 'II · Exatas e Humanidades']]], 'digitar na busca com o teclado do aparelho');
  await p.tap('#q-x'); igual((await est(p)).busca, '', 'toque no X da busca');
  await p.tap('#b2-ir'); igual(await p.evaluate(() => document.querySelector('#b2-nota').textContent), 'Escolha a matéria primeiro.', 'toque em "Escolher os conteúdos" sem matéria');
  await p.tap('[data-m="qui"]'); await p.tap('[data-n="45"]'); await p.tap('#b2-ir'); igual((await est(p)).escolhida, { chave: 'conteudo:qui:45', titulo: 'Química · 45 questões' }, 'toque na matéria, na quantidade e no botão');
  await p.tap('[data-h="erradas:enem-2024"]'); igual((await notas(p)).map((n) => n.dentro), ['hist'], 'toque em "Refazer erradas"');
  await p.tap('[data-h="enem-2025:d1"]'); igual((await est(p)).escolhida.chave, 'enem-2025:d1', 'toque em "Continuar" do histórico');
  await p.evaluate(() => scrollTo(0, 0)); await p.tap('#lado .item-nav.inicio'); igual(await p.evaluate(() => document.querySelector('#recado').hidden), false, 'toque no menu responde com o recado');
  await p.tap('#topo .busca-btn'); igual(await p.evaluate(() => [document.querySelector('#recado').hidden, getComputedStyle(document.querySelector('#recado')).position]), [false, 'absolute'], 'toque na busca do topo responde com o recado');
  const al = await alvosPequenos(p, '#principal button, #principal a, #principal input'); igual(al.ruins, [], 'com toque: alvos com 44 px ou mais');
  await semRolagemLateral(p, 'com toque'); igual(erros, [], 'sem erro no console'); await ctx.close();
};

/* movimento reduzido */
const semMovimento = async (b) => { onde = 'movimento reduzido';
  const { ctx, p, erros } = await abre(b, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await p.click('[data-k="ano:Fuvest"]');
  igual(await p.evaluate(() => ['.tecla', '.liso', '.pil', '.eds button', '.qtd button', '.ano-bt'].map((s) => getComputedStyle(document.querySelector(s)).transitionDuration).concat(getComputedStyle(document.querySelector('#pop')).animationName)), ['0s', '0s', '0s', '0s', '0s', '0s', 'none'], 'com movimento reduzido, nenhuma transição nem animação');
  await p.keyboard.press('Escape'); await p.click('[data-k="ir:Fuvest"]'); igual((await notas(p)).length, 1, 'e a tela continua funcionando');
  igual(erros, [], 'sem erro no console'); await ctx.close();
};
/* animações, quando há: rodam do começo ao fim */
const animacoes = async (b) => { onde = 'animações';
  const { ctx, p } = await abre(b, { viewport: { width: 1440, height: 900 } });
  await p.click('#f-ano'); const a = await p.evaluate(async () => { const an = document.querySelector('#pop').getAnimations(); await Promise.all(an.map((x) => x.finished)); return [an.length, an.every((x) => x.playState === 'finished'), getComputedStyle(document.querySelector('#pop')).opacity]; });
  igual(a, [1, true, '1'], 'a lista de anos entra com uma animação curta que termina visível');
  await ctx.close();
};

(async () => {
  const b = await chromium.launch();
  const t0 = Date.now();
  for (const [W, H] of [[1440, 900], [1280, 800]]) { await roteiro(b, W, H); await alunoNovoPeloEndereco(b, W, H); await paginaInteira(b, W); await comToque(b, W, H); }
  await primeiraDobra(b, 1440, 900); await primeiraDobra(b, 1280, 720);
  await pulo(b, 1440, 900); await pulo(b, 1280, 800);
  await semMovimento(b); await animacoes(b);
  await b.close();
  console.log('\n--- números ---'); for (const [k, v] of Object.entries(NUMEROS)) console.log(k + ': ' + v);
  console.log(`\n${feitos - falhas.length} de ${feitos} conferências passaram, ${falhas.length} falharam (${Math.round((Date.now() - t0) / 1000)} s)`);
  if (falhas.length) { console.log(falhas.join('\n')); process.exit(1); }
})();
