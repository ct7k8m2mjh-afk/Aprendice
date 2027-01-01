/* Testes da aba Simulados no mapa (proposta de 23/12/2026). Uso: L=1440 node t-mapa.cjs (ou L=1280). */
const { chromium } = require('playwright');
const fs = require('fs');
const L = +(process.env.L || 1440), URL = process.env.URL || 'http://127.0.0.1:8961/simulados-mapa.html';
let ok = 0, ruim = 0; const falhas = [];
const t = (nome, cond, extra = '') => { if (cond) ok++; else { ruim++; falhas.push(nome + (extra ? ' → ' + extra : '')); } };
const AXE = fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8');
(async () => {
  const b = await chromium.launch();
  const abre = async (opc = {}, q = '') => { const c = await b.newContext({ viewport: { width: L, height: 900 }, ...opc }); const p = await c.newPage(); p.erros = [];
    p.on('pageerror', (e) => p.erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.erros.push(m.text()); });
    await p.goto(URL + q); await p.waitForFunction(() => document.documentElement.dataset.pronto); return p; };
  const est = (p) => p.evaluate(() => window.__mapa21.estado());
  const para = async (p) => { await p.waitForFunction(() => !window.__mapa21.estado().voando); await p.waitForTimeout(520); };
  const axe = async (p, nome) => { await p.evaluate(AXE); const r = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    t('axe: ' + nome, r.violations.length === 0, r.violations.map((v) => v.id + ' (' + v.nodes.length + '): ' + v.nodes[0].target).join(' | ')); };

  /* ---- 1. carga ---- */
  let p = await abre();
  let e = await est(p);
  t('57 instituições', e.total === 57); t('15 estados com prova', e.estados === 15);
  const selos = await p.$$eval('.selo', (xs) => xs.map((x) => ({ uf: x.dataset.uf, n: +x.textContent, nome: x.getAttribute('aria-label'), r: x.getBoundingClientRect().toJSON() })));
  t('15 selos', selos.length === 15); t('selos somam 56', selos.reduce((a, x) => a + x.n, 0) === 56);
  t('selo de São Paulo: 18', selos.find((x) => x.uf === 'SP').n === 18 && selos.find((x) => x.uf === 'SP').nome === 'São Paulo, 18 vestibulares');
  t('27 estados desenhados', await p.$$eval('#g-topo .uf', (x) => x.length) === 27);
  t('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const pal = await p.$eval('#palco', (x) => x.getBoundingClientRect().toJSON());
  t('selos dentro do palco', selos.every((s) => s.r.left > pal.left && s.r.right < pal.right && s.r.top > pal.top && s.r.bottom < pal.bottom));
  const sobre = (a, b2) => a.left < b2.right && b2.left < a.right && a.top < b2.bottom && b2.top < a.bottom;
  const cart = await p.$eval('#cartao', (x) => x.getBoundingClientRect().toJSON()), placa = await p.$eval('.palco-topo', (x) => x.getBoundingClientRect().toJSON());
  t('selos fora do cartão e da placa do título', selos.every((s) => !sobre(s.r, cart) && !sobre(s.r, placa)));
  let col = 0; for (let i = 0; i < selos.length; i++) for (let j = i + 1; j < selos.length; j++) if (sobre(selos[i].r, selos[j].r)) col++;
  t('selos não se sobrepõem', col === 0, String(col));
  const fontes = await p.evaluate(() => { const r = []; for (const x of document.querySelectorAll('#principal *')) { if (!x.offsetParent || x.closest('svg')) continue; if (![...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const f = parseFloat(getComputedStyle(x).fontSize); if (f < 15) r.push(x.className + ':' + f); } return r; });
  t('nenhum texto abaixo de 15 px', fontes.length === 0, fontes.slice(0, 5).join(', '));
  t('atalhos: ENEM e Fuvest', (await p.$$eval('.atalho b', (x) => x.map((y) => y.textContent))).join() === 'ENEM,Fuvest');
  t('sem trilha no Brasil', await p.$eval('#trilha', (x) => x.children.length === 0));
  t('dica do Brasil', (await p.textContent('#dica')) === 'Toque num estado para chegar mais perto.');
  await axe(p, 'Brasil');

  /* ---- 2. mouse: passar por cima e clicar ---- */
  const sp = selos.find((x) => x.uf === 'SP');
  await p.mouse.move(sp.r.left + 15, sp.r.top + 15); await p.waitForTimeout(250);
  t('passar o mouse: rótulo com o nome', await p.$eval('#rotulo-uf', (x) => !x.hidden && x.textContent.includes('São Paulo') && x.textContent.includes('18 vestibulares')));
  t('passar o mouse: estado aceso', await p.$eval('#g-topo .uf[data-uf="SP"]', (x) => x.classList.contains('sobe')));
  const e0 = (await est(p)).escala;
  await p.mouse.click(sp.r.left + 15, sp.r.top + 15); await p.waitForTimeout(350);
  const meio = await est(p); t('o voo acontece (escala no meio do caminho)', meio.voando && meio.escala > e0 && meio.uf === 'SP', JSON.stringify([meio.voando, meio.escala, e0]));
  await para(p); e = await est(p);
  t('chegou em São Paulo, mais perto', e.uf === 'SP' && e.escala > e0 * 3, String(e.escala));
  t('pinos de SP somam 18', e.pinos.reduce((a, x) => a + x.n, 0) === 18, JSON.stringify(e.pinos));
  t('trilha Brasil › São Paulo', (await p.$$eval('#trilha li', (x) => x.map((y) => y.textContent))).join('>') === 'Brasil>São Paulo');
  t('cartão: São Paulo, 18 vestibulares', (await p.textContent('#c-corpo')).includes('18 vestibulares'));
  t('cartão: atalho da prova do aluno no estado', await p.$$eval('#c-corpo .atalho', (x) => x.length === 1 && x[0].textContent.includes('Fuvest')));
  const caixas = async () => p.$$eval('.pino:not(.fora) .p-cx', (xs) => xs.map((x) => x.getBoundingClientRect().toJSON()));
  const confere = async (nome) => { const cs = await caixas(), ct = await p.$eval('#cartao', (x) => x.getBoundingClientRect().toJSON()), pl = await p.$eval('.palco-topo', (x) => x.getBoundingClientRect().toJSON());
    let c = 0; for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (sobre(cs[i], cs[j])) c++;
    t(nome + ': rótulos sem sobreposição', c === 0, String(c)); t(nome + ': rótulos fora do cartão e da placa', cs.every((r) => !sobre(r, ct) && !sobre(r, pl)));
    t(nome + ': rótulos dentro do palco', cs.every((r) => r.left >= pal.left && r.right <= pal.right && r.top >= pal.top && r.bottom <= pal.bottom));
    t(nome + ': alvo de toque de 44 px', await p.$$eval('.pino:not(.fora)', (xs) => xs.every((x) => x.offsetWidth >= 44 && x.offsetHeight >= 44))); };
  await confere('SP'); await axe(p, 'estado');
  /* grupo de cidades vizinhas → chega mais perto */
  const eAntes = e.escala;
  await p.locator('.pino.grupo.sua').click({ noWaitAfter: true }); await para(p); e = await est(p);
  t('grupo de cidades: o mapa chega mais perto', e.zona === 'São Paulo e região' && e.escala > eAntes * 2, JSON.stringify([e.zona, e.escala]));
  t('na região, São Paulo fica separada de Santo André', e.pinos.some((x) => x.texto === 'São Paulo' && x.n === 9) && e.pinos.some((x) => x.texto === 'FMABC'));
  await confere('região');
  await p.locator('.pino.grupo.sua').click(); e = await est(p);
  t('cidade com 9 provas: a lista vai para o cartão', e.lugar === 'São Paulo' && (await p.$$eval('.sig', (x) => x.length)) === 9);
  t('a prova do aluno vem marcada na lista', await p.$eval('.sig.sua', (x) => x.textContent === 'Fuvest'));
  t('trilha com (cidade) quando o nome repete', (await p.$$eval('#trilha li', (x) => x.map((y) => y.textContent))).join('>') === 'Brasil>São Paulo>São Paulo (cidade)');
  await axe(p, 'cidade');
  await p.locator('.sig', { hasText: 'Unesp' }).click(); e = await est(p);
  t('prova aberta: Unesp', e.prova === 'Unesp' && (await p.textContent('.c-nome')) === 'Unesp');
  t('o pino da cidade fica marcado', await p.$eval('.pino.sel', (x) => x.getAttribute('aria-current') === 'true'));
  t('ano mais novo já escolhido', await p.$eval('[data-ano][aria-checked="true"]', (x) => x.textContent === '2026'));
  t('foco no botão de começar', await p.evaluate(() => document.activeElement.id === 'c-ir'));
  await p.locator('[data-ano="2024"]').click();
  t('trocar o ano', await p.$eval('[data-ano][aria-checked="true"]', (x) => x.textContent === '2024'));
  t('os pontos não entram de novo ao repintar', await p.$eval('#pinos', (x) => x.classList.contains('quieto')));
  const info = await p.textContent('.c-info');
  await p.locator('#c-ir').click();
  t('começar: recado no cartão, sem abrir a prova', (await p.textContent('.c-prova .nota')).startsWith('Aqui o simulado começa: Unesp 2024') && (await est(p)).escolhida.titulo === 'Unesp 2024', await p.textContent('.c-prova .nota'));
  t('linha de questões e tempo', /\d+ questões·\d/.test(info.replace(/\s/g, ' ').replace(' questões ', ' questões')) || /questões/.test(info));
  await axe(p, 'prova');
  /* voltar: Esc sobe um nível por vez */
  const niveis = [];
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Escape'); await para(p); const x = await est(p); niveis.push([x.prova, x.lugar, x.zona, x.uf].map((v) => (v ? 1 : 0)).join('')); }
  t('Esc: recado → prova → cidade → região → estado → Brasil', niveis.join(' ') === '1111 0111 0011 0001 0000 0000', niveis.join(' '));
  t('ao voltar ao Brasil, o foco fica no selo do estado', await p.evaluate(() => document.activeElement.dataset.uf === 'SP'));
  /* estado sem prova */
  const ac = await p.$eval('#g-topo .uf[data-uf="PA"]', (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.click(ac[0], ac[1]); await p.waitForTimeout(150);
  t('estado sem prova: aviso e fica no Brasil', (await p.textContent('#dica')) === 'Ainda não temos provas do Pará.' && (await est(p)).uf === null, await p.textContent('#dica'));
  await p.waitForTimeout(4200); t('o aviso some sozinho', (await p.textContent('#dica')) === 'Toque num estado para chegar mais perto.');
  /* revisão: clique no desenho do estado não deixa anel de foco num ponto; a bolinha da cidade é clicável; o nome do vizinho fica na área livre */
  const dm = await p.$eval('#g-topo .uf[data-uf="MG"]', (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width * .6, r.top + r.height * .35]; });
  await p.mouse.click(dm[0], dm[1]); await para(p);
  t('clique no desenho: entra em Minas sem foco preso num ponto', (await est(p)).uf === 'MG' && await p.evaluate(() => !document.activeElement.classList.contains('pino')));
  const bolas = await p.$$eval('.ponto:not(.fora)', (xs) => xs.map((x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  let abriu = 0; for (const [bx, by] of bolas) { await p.mouse.click(bx, by); await para(p); const x = await est(p); if (x.prova || x.lugar || x.zona) abriu++; await p.evaluate(() => window.__mapa21.uf('MG')); await para(p); }
  t('clicar na bolinha da cidade abre (todas as de Minas)', abriu === bolas.length && bolas.length >= 3, abriu + ' de ' + bolas.length);
  const viz = await p.$$eval('#g-topo .uf.tem:not(.sel)', (xs) => xs.map((x) => x.dataset.uf)); let ruinsV = [];
  const palV = await p.$eval('#palco', (x) => x.getBoundingClientRect().toJSON()), cartV = await p.$eval('#cartao', (x) => x.getBoundingClientRect().toJSON()), placaV = await p.$eval('.palco-topo', (x) => x.getBoundingClientRect().toJSON());
  for (let gx = palV.left + 40; gx < cartV.left - 20; gx += 90) for (let gy = palV.top + 150; gy < palV.bottom - 80; gy += 70) { await p.mouse.move(gx, gy); const r = await p.$eval('#rotulo-uf', (x) => (x.hidden ? null : x.getBoundingClientRect().toJSON()));
    if (r && (r.top < placaV.bottom - 2 || r.bottom > palV.bottom - 8 || r.right > cartV.left || r.left < palV.left)) ruinsV.push(Math.round(gx) + ',' + Math.round(gy)); }
  t('nome do vizinho no hover: nunca sobre o título, o cartão ou fora do palco', viz.length > 0 && ruinsV.length === 0, ruinsV.join(' '));
  await p.mouse.move(5, 5);
  /* revisão: a roda do mouse em cima do cartão rola a página */
  const y0 = await p.evaluate(() => scrollY); await p.mouse.move(cartV.left + 100, cartV.top + 120); await p.mouse.wheel(0, 300); await p.waitForTimeout(250);
  t('roda do mouse em cima do cartão rola a página', (await p.evaluate(() => scrollY)) - y0 >= 250, String(await p.evaluate(() => scrollY)));
  await p.evaluate(() => scrollTo(0, 0)); await p.evaluate(() => window.__mapa21.brasil()); await para(p);
  /* ENEM */
  await p.locator('.atalho', { hasText: 'ENEM' }).click(); await para(p); e = await est(p);
  t('ENEM: prova nacional, mapa inteiro', e.prova === 'ENEM' && e.uf === null && await p.$eval('#palco', (x) => x.classList.contains('enem')));
  t('ENEM: três partes', (await p.$$eval('[data-parte]', (x) => x.map((y) => y.textContent))).join() === '1º dia,2º dia,Prova inteira');
  t('ENEM 2025, 1º dia: Continuar (aluno que já fez)', (await p.textContent('#c-ir')) === 'Continuar');
  await p.locator('[data-parte="inteira"]').click(); t('ENEM inteiro: 177 questões (as do banco), Começar', (await p.textContent('.c-info')).includes('177 questões') && (await p.textContent('#c-ir')) === 'Começar');
  await axe(p, 'ENEM');
  /* busca */
  const busca = async (txt) => { await p.fill('#q', txt); await p.waitForTimeout(60); return p.$$eval('#sug button', (x) => x.map((y) => y.querySelector('b').textContent)); };
  t('busca "usp" acha a Fuvest', (await busca('usp'))[0] === 'Fuvest');
  t('busca "parana" acha o estado', (await busca('parana'))[0] === 'Paraná');
  t('busca "curi" acha a cidade primeiro', (await busca('curi'))[0] === 'Curitiba');
  await axe(p, 'busca');
  await p.keyboard.press('Enter'); await para(p); e = await est(p);
  t('Enter na busca: voa até Curitiba e mostra as 4 provas', e.uf === 'PR' && e.lugar === 'Curitiba' && (await p.$$eval('.sig', (x) => x.length)) === 4 && e.busca === '');
  t('busca diz o que é estado e o que é cidade', (await (async () => { await p.fill('#q', 'rio de'); await p.waitForTimeout(60); return p.$$eval('#sug button span', (x) => x.map((y) => y.textContent)); })()).slice(0, 2).join('|') === 'estado · 4 vestibulares|cidade · 4 vestibulares');
  await p.fill('#q', 'sao paulo'); await p.waitForTimeout(60);
  t('busca longa: a prova do aluno aparece e o resto é avisado', (await p.$$eval('#sug b', (x) => x.map((y) => y.textContent))).includes('Fuvest') && (await p.textContent('.sug-mais')).startsWith('E mais '));
  t('botão de apagar a busca com 44 px', await p.$eval('#q-x', (x) => x.offsetWidth >= 44 && x.offsetHeight >= 44));
  await p.fill('#q', 'zzz'); t('busca sem resultado: recado', (await p.textContent('.c-vazio')).startsWith('Não achamos essa prova.'));
  await p.locator('#q-x').click(); t('apagar a busca devolve o cartão', (await p.$$eval('.sig', (x) => x.length)) === 4 && await p.evaluate(() => document.activeElement.id === 'q'));
  await p.fill('#q', 'ufsm'); await p.locator('#sug button').first().click(); await para(p); e = await est(p);
  t('busca por prova: voa até ela', e.uf === 'RS' && e.prova === 'UFSM');
  /* trilha */
  await p.locator('#trilha [data-ir="uf"]').click(); await para(p); e = await est(p); t('trilha: voltar ao estado', e.uf === 'RS' && !e.prova);
  await p.locator('#t-volta').click(); await para(p); t('botão voltar: Brasil', (await est(p)).uf === null);
  /* blocos de baixo */
  await p.locator('#b2-ir').click(); t('simulado por conteúdo sem matéria: pede a matéria', (await p.textContent('#b2-nota')) === 'Escolha a matéria primeiro.');
  await p.locator('[data-m="qui"]').click(); await p.locator('[data-n="30"]').click(); await p.locator('#b2-ir').click();
  t('simulado por conteúdo: Química, 30', (await p.textContent('#b2-nota')) === 'Aqui você escolhe os conteúdos: Química, 30 questões.');
  t('seus simulados: 4 linhas', (await p.$$eval('#hist li', (x) => x.length)) === 4);
  /* na página com resultados, o botão do histórico abre o resultado embaixo, e o "Refazer erradas" mora no cartão do resultado */
  if (await p.evaluate(() => document.documentElement.dataset.res === '1')) { await p.locator('[data-h="res:fuvest-2025"]').click(); await p.waitForTimeout(700); await p.locator('[data-ri="erradas"]').click(); t('refazer erradas: recado', (await p.textContent('#b4 .nota')).startsWith('Aqui você refaz as')); await p.evaluate(() => scrollTo(0, 0)); }
  else { await p.locator('[data-h="erradas:fuvest-2025"]').click(); t('refazer erradas: recado', (await p.textContent('#hist .nota')).startsWith('Aqui você refaz as')); }
  t('sem erro na página (mouse)', p.erros.length === 0, p.erros.join(' | '));
  await p.context().close();

  /* ---- 3. todas as provas e todos os estados ---- */
  p = await abre({ reducedMotion: 'reduce' });
  const todas = await p.evaluate(() => { const r = []; for (const o of window.PROVAS) { window.__mapa21.prova(o.escola); const e = window.__mapa21.estado(), b = document.getElementById('c-ir'), sel = document.querySelector('.pino.sel');
    const anos = document.querySelectorAll('[data-ano]').length, na = new Set(o.eds.map((x) => x.ano)).size;
    if (e.prova !== o.escola || !b || document.querySelector('.c-nome').textContent !== o.escola || (o.uf && (e.uf !== o.uf || !sel)) || (na > 1 && anos !== na) || e.voando) r.push(o.escola); } return r; });
  t('as 57 provas abrem pelo mapa, com o pino marcado', todas.length === 0, todas.join(', '));
  const ufs = await p.evaluate(() => { const r = []; const por = {}; for (const o of window.PROVAS) if (o.uf) por[o.uf] = (por[o.uf] || 0) + 1;
    for (const u of Object.keys(por)) { window.__mapa21.uf(u); const e = window.__mapa21.estado(); const pal = document.getElementById('palco').getBoundingClientRect(), ct = document.getElementById('cartao').getBoundingClientRect(), pl = document.querySelector('.palco-topo').getBoundingClientRect();
      const cs = [...document.querySelectorAll('.pino .p-cx')].map((x) => x.getBoundingClientRect()); const so = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; let c = 0;
      for (let i = 0; i < cs.length; i++) { for (let j = i + 1; j < cs.length; j++) if (so(cs[i], cs[j])) c++; if (so(cs[i], ct) || so(cs[i], pl) || cs[i].left < pal.left || cs[i].right > pal.right || cs[i].top < pal.top || cs[i].bottom > pal.bottom) c++; }
      if (e.pinos.reduce((a, x) => a + x.n, 0) !== por[u] || c || document.querySelectorAll('.pino.fora').length) r.push(u + ':' + c); } return r; });
  t('os 15 estados: pinos somam o total, sem sobreposição, tudo dentro do palco', ufs.length === 0, ufs.join(', '));
  const altos = await p.evaluate(() => { const r = []; for (const [s, a] of [['UEA', '2027'], ['UECE', '2022'], ['Unicamp', '2021']]) { window.__mapa21.prova(s); document.querySelector(`[data-ano="${a}"]`).click(); const eds = [...document.querySelectorAll('[data-ed]')];
    for (const alvo of [eds[eds.length - 1], null]) { if (alvo) document.querySelector(`[data-ed="${alvo.dataset.ed}"]`).click(); else document.getElementById('c-ir').click();
      const ir = document.getElementById('c-ir').getBoundingClientRect(), ct = document.getElementById('cartao').getBoundingClientRect(), pe = document.querySelector('.c-pe').getBoundingClientRect(), ed = document.querySelector('[data-ed][aria-checked="true"]').getBoundingClientRect();
      if (ir.bottom > ct.bottom || ir.top < ct.top || ed.bottom > pe.top + 1 || ed.top < ct.top + 60) r.push(s + (alvo ? ' ed' : ' nota')); } } return r; });
  t('cartão alto: o botão de começar e a edição escolhida ficam sempre à vista', altos.length === 0, altos.join(', '));
  t('movimento reduzido: sem voo', !(await est(p)).voando);
  t('sem erro na página (todas)', p.erros.length === 0, p.erros.join(' | '));
  await p.context().close();

  /* ---- 4. toque ---- */
  p = await abre({ hasTouch: true });
  const toca = async (s) => { const r = await p.locator(s).first().boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  const mg = await p.$eval('#g-topo .uf[data-uf="MG"]', (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width * .6, r.top + r.height * .35]; });
  await p.touchscreen.tap(mg[0], mg[1]); await para(p); e = await est(p);
  t('toque no estado (no desenho, não no selo): entra em Minas', e.uf === 'MG', JSON.stringify(e.uf));
  t('toque: sem rótulo de mouse preso', await p.$eval('#rotulo-uf', (x) => x.hidden));
  await toca('.pino:not(.grupo)'); e = await est(p); t('toque num ponto: abre a prova', !!e.prova, JSON.stringify(e.prova));
  await toca('#c-ir'); t('toque em começar: recado', !!(await p.$('.c-prova .nota')));
  await toca('#t-volta'); await para(p); await toca('.pino.grupo'); await para(p); e = await est(p);
  t('toque no grupo de BH: chega mais perto ou lista', !!(e.zona || e.lugar), JSON.stringify([e.zona, e.lugar]));
  await toca('#trilha [data-ir="br"]'); await para(p); t('toque na trilha: Brasil', (await est(p)).uf === null);
  await toca('.selo[data-uf="RR"]'); await para(p); t('toque no selo pequeno (Roraima)', (await est(p)).uf === 'RR');
  t('sem erro na página (toque)', p.erros.length === 0, p.erros.join(' | '));
  await p.context().close();

  /* ---- 5. teclado ---- */
  p = await abre();
  await p.locator('#q').focus(); await p.keyboard.press('Tab');
  t('Tab depois da busca: primeiro atalho', await p.evaluate(() => document.activeElement.classList.contains('atalho')));
  await p.locator('.selo[data-uf="CE"]').focus(); await p.keyboard.press('Enter'); await para(p); e = await est(p);
  t('Enter no selo: entra no Ceará e o foco vai para um ponto', e.uf === 'CE' && await p.evaluate(() => document.activeElement.classList.contains('pino')));
  const anel = await p.evaluate(() => { const x = document.activeElement.querySelector('.p-cx'); const s = getComputedStyle(x); return s.outlineStyle + ' ' + s.outlineWidth; });
  t('foco visível no ponto', anel === 'solid 2px', anel);
  await p.keyboard.press('Enter'); e = await est(p);
  t('Enter no ponto: prova ou lista', !!(e.prova || e.lugar));
  if (e.lugar) { await p.keyboard.press('Enter'); e = await est(p); }
  t('teclado chega à prova', !!e.prova && await p.evaluate(() => document.activeElement.id === 'c-ir'));
  await p.locator('[data-ano][aria-checked="true"]').focus(); await p.keyboard.press('ArrowRight');
  t('setas trocam o ano e o foco acompanha', await p.evaluate(() => { const a = document.activeElement; return a.dataset.ano && a.getAttribute('aria-checked') === 'true' && a !== document.querySelector('[data-ano]'); }));
  await p.keyboard.press('Escape'); await para(p); await p.keyboard.press('Escape'); await para(p); await p.keyboard.press('Escape'); await para(p);
  t('Esc até o Brasil pelo teclado', (await est(p)).uf === null);
  const ordem = await p.evaluate(() => { const fs = [...document.querySelectorAll('#palco button, #palco input')].filter((x) => x.offsetParent && !x.hidden); return fs.slice(0, 4).map((x) => x.id || x.className.split(' ')[0]).join(','); });
  t('ordem do teclado no palco: selos do mapa antes do cartão', ordem.startsWith('selo'), ordem);
  t('sem erro na página (teclado)', p.erros.length === 0, p.erros.join(' | '));
  await p.context().close();

  /* ---- 6. aluno novo e página inteira ---- */
  p = await abre({}, '?aluno=novo&inteira=1');
  t('aluno novo: histórico vazio com convite', /^(Seu primeiro simulado aparece aqui|O simulado que você começar fica aqui|Os simulados que você começar aparecem aqui|Aqui aparecem os seus simulados)/.test(await p.textContent('#hist-vazio')));
  await p.evaluate(() => window.__mapa21.prova('ENEM')); await para(p); t('aluno novo: ENEM começa, não continua', (await p.textContent('#c-ir')) === 'Começar');
  t('página inteira: sem rolagem por dentro', await p.evaluate(() => document.documentElement.classList.contains('inteira') && [...document.querySelectorAll('.principal, .conteudo, .casca')].every((x) => x.scrollHeight <= x.clientHeight + 1)));
  t('gancho de troca de aluno', await p.evaluate(() => window.__mapa21.aluno('ativo') === 'ativo' && document.querySelectorAll('#hist li').length === 4));
  await axe(p, 'aluno novo, inteira');
  t('sem erro na página (novo)', p.erros.length === 0, p.erros.join(' | '));
  await p.context().close();

  await b.close();
  console.log(`L=${L}: ${ok} passaram, ${ruim} falharam`); for (const f of falhas) console.log('  FALHOU: ' + f);
  process.exit(ruim ? 1 : 0);
})();
