// Rodada 38 da aba Simulados: (a) um teste por correção, que falha no arquivo antigo e passa no novo;
// (b) regressão dos fluxos principais, com 0 erro de página e 0 erro no console; (c) prova do visual (em visual.cjs, chamado no fim).
// Uso: NODE_PATH=$(npm root -g) node t38.cjs            (tudo)
//      SO=S4,S8 NODE_PATH=$(npm root -g) node t38.cjs   (só algumas partes: S1..S15, REG, VISUAL)
const { chromium, abre, espera } = require('./lib.cjs');
const fs = require('fs');
const SO = (process.env.SO || '').split(',').filter(Boolean);
const quer = (n) => !SO.length || SO.includes(n);
const NB = '\u00a0';
const feita = (id, nome, ano, pct) => `['${id}', ${JSON.stringify(nome)}, '${ano}', ${pct}, '18 de dezembro', '4${NB}h${NB}31', '18${NB}dez', {}]`;
const comFeitas = (lista) => (t) => { const i = t.indexOf('const FEITAS = ['), j = t.indexOf(']];', i); if (i < 0 || j < 0) throw new Error('FEITAS não achado'); return t.slice(0, i) + 'const FEITAS = [' + lista.join(',\n') + '];' + t.slice(j + 3); };
const logs = { velho: [], novo: [] };
const junta = (qual, log) => { for (const k of ['pageerror', 'console']) for (const x of log[k]) logs[qual].push(k + ': ' + x); };
const ativo = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.id ? '#' + a.id : a.tagName + (a.className && a.className.baseVal === undefined ? '.' + String(a.className).split(' ').join('.') : '')) : 'nada'; });
/** um ponto da tela dentro do desenho de um estado */
const pontoDoEstado = (page, uf) => page.evaluate((uf) => { const p = document.querySelector(`.uf[data-uf="${uf}"]`), r = p.getBoundingClientRect();
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12; if (document.elementFromPoint(x, y) === p) return [x, y]; } return null; }, uf);

const T = {};

T.S1 = async (b, qual) => { const { page, log } = await abre(b, qual); const r = [];
  for (const [q, quer] of [['PUC-SP', 'PUC-SP'], ['puc sp', 'PUC-SP'], ['PUC São Paulo', 'PUC-SP'], ['pucsp', 'PUC-SP'], ['pucrio', 'PUC-Rio'], ['pucminas', 'PUC Minas']]) {
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page, 60); await page.fill('#q', q); await page.keyboard.press('Enter'); await espera(page, 80);
    const p = await page.evaluate(() => window.__mapa21.estado().prova); r.push(`${q}→${p}${p === quer ? '' : ' ERRADO'}`); }
  junta(qual, log); await page.context().close(); return { ok: !r.some((x) => x.includes('ERRADO')), d: r.join('; ') }; };

T.S2 = async (b, qual) => { const { page, log } = await abre(b, qual); const r = []; let ok = true;
  for (const [q, prova, ano] of [['enem 2024', 'ENEM', '2024'], ['fuvest 2025', 'Fuvest', '2025']]) {
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page, 60); await page.fill('#q', q); await page.keyboard.press('Enter'); await espera(page, 80);
    const e = await page.evaluate(() => ({ p: window.__mapa21.estado().prova, a: (document.querySelector('[data-ano][aria-checked="true"]') || {}).textContent }));
    r.push(`${q}→${e.p} ${e.a}`); if (e.p !== prova || e.a !== ano) ok = false; }
  await page.evaluate(() => window.__mapa21.limpa()); await espera(page, 60); await page.fill('#q', '2025'); await page.waitForTimeout(60);
  const l = await page.evaluate(() => { const s = [...document.querySelectorAll('#sug button')].map((x) => x.dataset.prova); const sem = s.filter((e) => !window.PROVAS.find((o) => o.escola === e).eds.some((x) => x.ano === '2025'));
    const tem = window.PROVAS.filter((o) => o.eds.some((x) => x.ano === '2025')).length, mais = (document.querySelector('.sug-mais') || {}).textContent || ''; return { n: s.length, sem, tem, mais }; });
  r.push(`"2025": ${l.n} linhas${l.mais ? ' + "' + l.mais + '"' : ''}, ${l.sem.length} sem 2025, ${l.tem} provas têm 2025`); if (!l.n || l.sem.length || l.n + (+(/\d+/.exec(l.mais) || [0])[0]) !== l.tem) ok = false;
  for (const q of ['unicamp 2ª fase', 'enem 1 dia', 'enem 1º dia', 'fuvest 2 fase']) { await page.fill('#q', q); await page.waitForTimeout(40); const n = await page.locator('#sug button').count(); r.push(`"${q}": ${n} linha(s)`); if (n !== 1) ok = false; }
  junta(qual, log); await page.context().close(); return { ok, d: r.join('; ') }; };

T.S3 = async (b, qual) => { const { page, log } = await abre(b, qual);
  await page.locator('[data-k="at:ENEM"]').click(); await espera(page, 400);
  const e = await page.evaluate(() => { const ss = [...document.querySelectorAll('.selo')]; return { n: ss.length, vis: ss.filter((s) => !s.matches('[inert], [inert] *') && getComputedStyle(s).visibility !== 'hidden').length, op: ss.filter((s) => getComputedStyle(s).opacity !== '0').length }; });
  const caiu = []; await page.focus('#c-volta'); for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); const s = await page.evaluate(() => (document.activeElement.classList.contains('selo') ? document.activeElement.dataset.uf : '')); if (s) caiu.push(s); }
  const cdp3 = await page.context().newCDPSession(page); const { nodes } = await cdp3.send('Accessibility.getFullAXTree'); const arvore = nodes.filter((n) => !n.ignored && n.role && n.role.value === 'button' && n.name && /vestibular/.test(n.name.value)).length; await cdp3.detach();
  const prova = await page.evaluate(() => window.__mapa21.estado().prova);
  await page.evaluate(() => window.__mapa21.volta()); await espera(page, 400);
  const d = await page.evaluate(() => { const ss = [...document.querySelectorAll('.selo')]; return ss.filter((s) => !s.inert && s.tabIndex === 0 && getComputedStyle(s).opacity === '1').length; });
  junta(qual, log); await page.context().close();
  return { ok: e.vis === 0 && e.op === 0 && !caiu.length && arvore === 0 && prova === 'ENEM' && d === e.n, d: `ENEM aberto: ${e.n} selos, ${e.vis} ainda alcançáveis, ${arvore} na árvore do leitor de tela, ${e.op} com opacidade; 40 Tabs caíram em selo: ${caiu.length ? caiu.join(',') : 'nenhum'}; prova no fim: ${prova}; ao voltar, ${d} selos visíveis e no Tab` }; };

const transicoes = (sel) => `(() => document.getAnimations().filter((a) => a.constructor.name === 'CSSTransition' && a.effect && a.effect.target && a.effect.target.matches(${JSON.stringify(sel)})).map((a) => a.transitionProperty))()`;
T.S4 = async (b, qual) => { const { page, log } = await abre(b, qual); const r = []; let ok = true;
  // ingresso
  await page.locator('#b4').scrollIntoViewIfNeeded(); await page.evaluate(() => { for (const x of document.querySelectorAll('.r-bi')) x.__m = 1; });
  await page.locator('.r-bi').nth(1).click();
  const t1 = await page.evaluate(transicoes('.r-bi')), m1 = await page.evaluate(() => [...document.querySelectorAll('.r-bi')].filter((x) => x.__m).length);
  await page.waitForTimeout(60); const meio = await page.evaluate(() => getComputedStyle(document.querySelectorAll('.r-bi')[1]).transform); await page.waitForTimeout(500);
  const fim = await page.evaluate(() => getComputedStyle(document.querySelectorAll('.r-bi')[1]).transform);
  r.push(`ingresso: ${m1} de 3 nós mantidos; transições rodando logo depois do toque: ${t1.length} (${[...new Set(t1)].join(', ') || 'nenhuma'}); transform 60 ms depois ${meio === fim ? '= final (corte seco)' : 'no meio do caminho'}`);
  if (m1 !== 3 || !t1.includes('transform') || !t1.includes('box-shadow') || !t1.includes('background-color') || meio === fim) ok = false;
  // chip de ano
  await page.evaluate(() => window.__mapa21.prova('Fuvest')); await espera(page); await page.evaluate(() => { for (const x of document.querySelectorAll('.chip')) x.__m = 1; });
  await page.locator('.chip[data-ano="2025"]').click(); const t2 = await page.evaluate(transicoes('.chip')), m2 = await page.evaluate(() => [...document.querySelectorAll('[data-ano]')].filter((x) => x.__m).length + ' de ' + document.querySelectorAll('[data-ano]').length);
  r.push(`chip de ano: ${m2} nós mantidos; transições: ${[...new Set(t2)].join(', ') || 'nenhuma'}`); if (!t2.includes('border-top-color') || !t2.includes('background-color')) ok = false;
  // dia do ENEM
  await page.evaluate(() => window.__mapa21.prova('ENEM')); await espera(page); await page.evaluate(() => { for (const x of document.querySelectorAll('.chip')) x.__m = 1; });
  await page.locator('.chip[data-parte="d2"]').click(); const t3 = await page.evaluate(transicoes('.chip')), m3 = await page.evaluate(() => [...document.querySelectorAll('.chip')].filter((x) => x.__m).length + ' de ' + document.querySelectorAll('.chip').length);
  r.push(`chip de dia: ${m3} nós mantidos; transições: ${[...new Set(t3)].join(', ') || 'nenhuma'}`); if (!t3.includes('border-top-color')) ok = false;
  // ponto do mapa
  await page.evaluate(() => window.__mapa21.limpa()); await espera(page); await page.evaluate(() => window.__mapa21.uf('SP')); await espera(page, 1400);
  await page.evaluate(() => { for (const x of document.querySelectorAll('.pino')) x.__m = 1; });
  await page.locator('.pino:not(.grupo):not(.fora)').first().click(); const t4 = await page.evaluate(transicoes('.p-cx')), m4 = await page.evaluate(() => [...document.querySelectorAll('.pino')].filter((x) => x.__m).length + ' de ' + document.querySelectorAll('.pino').length);
  r.push(`ponto: ${m4} nós mantidos; transições: ${[...new Set(t4)].join(', ') || 'nenhuma'}`); if (!t4.includes('background-color') || !t4.includes('box-shadow')) ok = false;
  junta(qual, log); await page.context().close(); return { ok, d: r.join(' | ') }; };

T.S5 = async (b, qual) => { const { page, log } = await abre(b, qual);
  await page.locator('.selo[data-uf="SP"]').click(); await page.waitForTimeout(250);
  const voando = await page.evaluate(() => window.__mapa21.estado().voando); await page.locator('#c-volta').click({ force: true, noWaitAfter: true }); await espera(page, 300);
  const e = await page.evaluate(() => window.__mapa21.estado()); junta(qual, log); await page.context().close();
  return { ok: voando && e.uf === null && !e.voando, d: `clique na seta do cartão 250 ms depois do selo (voando=${voando}): no fim uf=${e.uf}, escala ${e.escala}` }; };

const contaVoo = () => { window.__c = { s: 0, larg: 0, quadros: 0 };
  const sp = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (n, v, p) { if (n === '--s') window.__c.s++; return sp.call(this, n, v, p); };
  const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth'); Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { get() { if (this.id === 'cartao') window.__c.larg++; return d.get.call(this); } });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { if (n === 'transform' && this.id === 'g-topo') window.__c.quadros++; return sa.call(this, n, v); }; };
T.S6 = async (b, qual) => { const { page, log } = await abre(b, qual, { init: contaVoo }); const r = []; let ok = true;
  for (const [nome, faz] of [['Brasil → SP', () => page.locator('.selo[data-uf="SP"]').click()], ['SP → Brasil', () => page.locator('#t-volta').click()]]) {
    await page.mouse.move(1, 1); await page.evaluate(() => { window.__c.s = 0; window.__c.larg = 0; window.__c.quadros = 0; }); await faz(); await page.mouse.move(1, 1); await espera(page, 200);
    const c = await page.evaluate(() => window.__c); r.push(`${nome}: ${c.quadros} quadros desenhados, --s gravado ${c.s} vez(es), largura do cartão lida ${c.larg} vez(es)`); if (c.s > 2 || c.larg > 8 || c.quadros < 5) ok = false; }
  junta(qual, log); await page.context().close(); return { ok, d: r.join('; ') }; };

const S7 = { tabela: { 2020: [90, 88, 178], 2021: [90, 89, 179], 2022: [90, 89, 179], 2023: [90, 89, 179], 2024: [90, 89, 179], 2025: [90, 87, 177] }, visto: {} };
T.S7 = async (b, qual) => { const { page, log } = await abre(b, qual); await page.locator('[data-k="at:ENEM"]').click(); await espera(page, 200); const r = [], v = {}; let ok = true;
  for (const ano of Object.keys(S7.tabela)) { await page.locator(`[data-ano="${ano}"]`).click(); await page.waitForTimeout(120); const t = [];
    for (const d of ['d1', 'd2', 'inteira']) { await page.locator(`[data-parte="${d}"]`).click(); await page.waitForTimeout(120); t.push((await page.locator('.c-info').innerText()).replace(/\s+/g, ' ').trim()); }
    v[ano] = t; const n = t.map((x) => +/^(\d+)/.exec(x)[1]), q = S7.tabela[ano]; const bom = n[0] === q[0] && n[1] === q[1] && n[2] === q[2] && / · 5 h 30$/.test(t[0]) && / · 5 h$/.test(t[1]) && / · 10 h 30$/.test(t[2]);
    r.push(`${ano}: ${n[0]} | ${n[1]} | inteira ${n[2]}${bom ? '' : ' ERRADO'}`); if (!bom) ok = false; }
  S7.visto[qual] = v; if (qual === 'novo' && S7.visto.velho) { const iguais = Object.keys(v).filter((a) => v[a][2] === S7.visto.velho[a][2]).length, dias = Object.keys(v).filter((a) => v[a][0] !== S7.visto.velho[a][0] || v[a][1] !== S7.visto.velho[a][1]);
    r.push(`prova inteira igual à do arquivo antigo em ${iguais} de 6 anos (frase e tempo); anos em que o dia mudou: ${dias.join(', ') || 'nenhum'}; frases do novo em 2021: "${v[2021].join('" · "')}"`); if (iguais !== 6 || dias.join() !== '2021,2022') ok = false; }
  junta(qual, log); await page.context().close(); return { ok, d: r.join('; ') }; };

T.S8 = async (b, qual) => { const r = []; let ok = true;
  const caso = async (nome, lista, f) => { let p; try { p = await abre(b, qual, { rota: comFeitas(lista) }); } catch (e) { r.push(`${nome}: a página não abriu`); ok = false; return; }
    try { const x = await f(p.page); r.push(`${nome}: ${x.d}`); if (!x.ok || p.log.pageerror.length) { ok = false; if (p.log.pageerror.length) r.push('  erro: ' + p.log.pageerror[0].split('\n')[0]); } } catch (e) { r.push(`${nome}: quebrou (${String(e).slice(0, 90)})`); ok = false; }
    await p.ctx.close(); };
  const txt = (page) => page.evaluate(() => document.querySelector('#b4').innerText.replace(/\s+/g, ' '));
  await caso('a) prova de 23 questões (fema-2020)', [feita('fema-2020', 'Fema', '2020', 70)], async (page) => { const t = await txt(page); return { ok: /Fema 2020/.test(t) && !/undefined|NaN/.test(t), d: (/Su[a-z ]+ mais frac[a-z]+: [^.]*\./.exec(t) || ['sem frase de matéria fraca'])[0] }; });
  await caso('b) nota 0%', [feita('fuvest-2025', 'Fuvest', '2025', 0), feita('enem-2024', 'ENEM', '2024', 72)], async (page) => { const t = await txt(page); const barras = await page.evaluate(() => [...document.querySelectorAll('.r-barras .r-v')].map((x) => x.textContent).slice(0, 3).join(', ')); return { ok: !/NaN/.test(t) && /0 de 90/.test(t), d: `barras "${barras}"${/NaN/.test(t) ? ' TEM NaN' : ''}` }; });
  await caso('c) 6 resultados, "Ver resultado" do 5º', [feita('famerp-2025', 'Famerp', '2025', 81), feita('enem-2024', 'ENEM', '2024', 72), feita('fuvest-2025', 'Fuvest', '2025', 64), feita('unicamp-2025', 'Unicamp', '2025', 58), feita('ufpr-2025', 'UFPR', '2025', 55), feita('uerj-2025', 'UERJ', '2025', 50)], async (page) => {
    const bt = page.locator('#hist [data-h="res:ufpr-2025"]'); if (!(await bt.count())) return { ok: false, d: 'sem botão do 5º resultado' }; await bt.click(); await page.waitForTimeout(700);
    const e = await page.evaluate(() => ({ nome: document.querySelector('#r-cartao .r-nome').textContent, press: [...document.querySelectorAll('#hist [aria-pressed="true"]')].map((x) => x.dataset.h).join(','), foco: document.activeElement === document.body ? 'BODY' : (document.activeElement.dataset.k || document.activeElement.tagName), tab0: document.querySelectorAll('.r-bi[tabindex="0"]').length, acesos: document.querySelectorAll('.r-bi[aria-checked="true"]').length }));
    await page.locator('.r-bi').nth(1).click(); await page.waitForTimeout(500); const volta = await page.evaluate(() => document.querySelector('#r-cartao .r-nome').textContent + '/' + document.querySelectorAll('.r-bi[aria-checked="true"]').length);
    return { ok: e.nome === 'UFPR 2025' && e.press === 'res:ufpr-2025' && e.foco !== 'BODY' && e.tab0 === 1 && volta === 'ENEM 2024/1', d: `detalhe "${e.nome}", botão marcado ${e.press}, foco ${e.foco}, ingressos acesos ${e.acesos}, com tabindex 0: ${e.tab0}; depois, tocar no 2º ingresso → ${volta}` }; });
  await caso('d) nota 100%', [feita('fuvest-2025', 'Fuvest', '2025', 100), feita('enem-2024', 'ENEM', '2024', 72)], async (page) => { const t = await txt(page); return { ok: !/Refazer as 0|mais frac/.test(t) && /90 de 90/.test(t) && /Ver correção/.test(t), d: `${/Refazer as 0/.test(t) ? 'TEM "Refazer as 0 erradas"' : 'sem botão de refazer'}, ${/mais frac/.test(t) ? 'TEM frase das fracas' : 'sem frase das fracas'}` }; });
  await caso('e) 1 errada (99% de 90)', [feita('fuvest-2025', 'Fuvest', '2025', 99), feita('enem-2024', 'ENEM', '2024', 72)], async (page) => { const bt = await page.locator('[data-ri="erradas"]').innerText(); await page.locator('[data-ri="erradas"]').click(); await page.waitForTimeout(200); const n = await page.locator('#b4 .nota').innerText();
    return { ok: bt.trim() === 'Refazer a 1 errada' && n.trim() === 'Aqui você refaz a 1 questão que errou.', d: `botão "${bt.trim()}", recado "${n.trim()}"` }; });
  await caso('f) nenhum resultado', [], async (page) => { const t = await txt(page); return { ok: /Termine um simulado/.test(t), d: t.slice(0, 70) }; });
  await caso('g) dados de exemplo (3 resultados)', [feita('famerp-2025', 'Famerp', '2025', 81), feita('enem-2024', 'ENEM', '2024', 72), feita('fuvest-2025', 'Fuvest', '2025', 64)], async (page) => { const t = await txt(page); return { ok: /Refazer as \d+ erradas/.test(t) && /Suas matérias mais fracas: .+ e .+\./.test(t), d: (/Refazer as \d+ erradas/.exec(t) || [''])[0] + ' · ' + (/Suas matérias mais fracas: [^.]*\./.exec(t) || [''])[0] }; });
  return { ok, d: '\n      ' + r.join('\n      ') }; };

T.S9 = async (b, qual) => { const r = []; let ok = true;
  { const { page, log } = await abre(b, qual); await page.focus('.selo[data-uf="RR"]'); await page.keyboard.press('Enter'); await espera(page, 300);
    const e = await page.evaluate(() => { const a = document.activeElement; return { a: a === document.body ? 'BODY' : a.className + ' "' + a.textContent + '"', vis: a !== document.body && getComputedStyle(a).visibility === 'visible', fv: a.matches(':focus-visible') }; });
    r.push(`a) Enter em Roraima: foco em ${e.a}${e.vis ? ', visível, anel de teclado ' + (e.fv ? 'aceso' : 'apagado') : ''}`); if (!e.vis || !/pino/.test(e.a) || !e.fv) ok = false; junta(qual, log); await page.context().close(); }
  { const { page, log } = await abre(b, qual); await page.focus('.selo[data-uf="SP"]'); await page.keyboard.press('Enter'); await espera(page, 300); await page.keyboard.press('Tab');
    const antes = await ativo(page); await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(500); const d1 = await ativo(page); await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(500); const d2 = await ativo(page);
    r.push(`b) foco em ${antes}; 1440→1280: ${d1}; →1440: ${d2}`); if (!/pino/.test(d1) || !/pino/.test(d2)) ok = false; junta(qual, log); await page.context().close(); }
  { const { page, log } = await abre(b, qual); await page.locator('.selo[data-uf="MG"]').click(); await espera(page, 300);
    const e = await page.evaluate(() => { const a = document.activeElement; return { a: a === document.body ? 'BODY' : a.className, fv: a.matches(':focus-visible'), anel: a.querySelector && a.querySelector('.p-cx') ? getComputedStyle(a.querySelector('.p-cx')).outlineStyle : '' }; });
    r.push(`c) clique do mouse no selo de MG: foco em ${e.a}, :focus-visible ${e.fv}, contorno "${e.anel}"`); if (!/pino/.test(e.a) || e.fv || e.anel !== 'none') ok = false;
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page); const xy = await pontoDoEstado(page, 'RS'); await page.mouse.click(xy[0], xy[1]); await espera(page, 300);
    const e2 = await page.evaluate(() => { const a = document.activeElement; return { a: a === document.body ? 'BODY' : a.className, fv: a.matches(':focus-visible'), uf: window.__mapa21.estado().uf }; });
    r.push(`clique do mouse no desenho do RS: uf=${e2.uf}, foco em ${e2.a}, :focus-visible ${e2.fv} (a área do estado fica como era: sem anel)`); if (e2.fv) ok = false; junta(qual, log); await page.context().close(); }
  return { ok, d: r.join(' | ') }; };

T.S10 = async (b, qual) => { const { page, log } = await abre(b, qual); await page.fill('#q', 'ufu'); await page.waitForTimeout(60);
  const xy = await pontoDoEstado(page, 'BA'); await page.mouse.click(xy[0], xy[1]); await page.waitForTimeout(200);
  const e = await page.evaluate(() => ({ q: document.querySelector('#q').value, sug: document.querySelectorAll('#sug button').length, x: !document.querySelector('#q-x').hidden, dica: document.querySelector('#dica').textContent, corpo: document.querySelector('#c-corpo').innerText.replace(/\s+/g, ' ').slice(0, 40) }));
  junta(qual, log); await page.context().close(); return { ok: e.q === '' && e.sug === 0 && !e.x && /Bahia/.test(e.dica), d: `campo "${e.q}", ${e.sug} linha(s) de sugestão na tela, X ${e.x ? 'à vista' : 'escondido'}, cartão "${e.corpo}", aviso "${e.dica}"` }; };

T.S11 = async (b, qual) => { const { page, log } = await abre(b, qual); const r = []; let ok = true;
  for (const [q, quer] of [['bahia', 'Ainda não temos provas da Bahia.'], ['acre', 'Ainda não temos provas do Acre.'], ['zzzz', 'Não achamos essa prova.']]) { await page.fill('#q', q); await page.waitForTimeout(50); const t = (await page.locator('.c-vazio').innerText()).split('\n')[0]; r.push(`${q}: "${t}"`); if (t !== quer) ok = false; }
  junta(qual, log); await page.context().close(); return { ok, d: r.join('; ') }; };

T.S12 = async (b, qual) => { const { page, log } = await abre(b, qual); const r = []; let ok = true;
  const certo = { AC: 'do Acre', AL: 'de Alagoas', AP: 'do Amapá', BA: 'da Bahia', MS: 'de Mato Grosso do Sul', PA: 'do Pará', PB: 'da Paraíba', PI: 'do Piauí', RN: 'do Rio Grande do Norte', RO: 'de Rondônia', SE: 'de Sergipe', DF: 'do Distrito Federal' };
  for (const uf of Object.keys(certo)) { await page.evaluate((u) => window.__mapa21.uf(u), uf); const t = await page.locator('#dica').textContent(); const bom = t === `Ainda não temos provas ${certo[uf]}.`; if (!bom) { ok = false; r.push(`${uf}: "${t}" ERRADO`); } }
  const de = await page.evaluate(() => { const m = /const DE = \{([^}]*)\}/.exec(document.documentElement.innerHTML.slice(-400000)); return m ? m[1] : ''; });
  r.push(`12 estados sem prova conferidos; tabela: ${/MT|MS/.test(de) ? 'MT/MS ainda com "do"' : 'MT e MS fora da lista do "do" (levam "de")'}`); if (/MT|MS/.test(de)) ok = false;
  junta(qual, log); await page.context().close(); return { ok, d: r.join('; ') }; };

T.S13 = async (b, qual) => { const { page, log } = await abre(b, qual); await page.evaluate(() => window.__mapa21.uf('SP')); await espera(page, 300);
  const ps = await page.evaluate(() => [...document.querySelectorAll('.pino.grupo')].map((p) => ({ t: p.textContent, l: p.getAttribute('aria-label') })));
  await page.addScriptTag({ path: '../c/node_modules/axe-core/axe.min.js' });
  const v = await page.evaluate(async () => { const x = await window.axe.run(document.querySelector('#palco'), { runOnly: ['label-content-name-mismatch'] }); return x.violations.reduce((n, y) => n + y.nodes.length, 0); });
  junta(qual, log); await page.context().close(); const bom = ps.every((p) => / \d+$/.test(p.t) && p.l.startsWith(p.t));
  return { ok: bom && v === 0, d: `texto dos pontos agrupados: ${ps.map((p) => `"${p.t}"`).join(', ')}; axe (nome visível dentro do nome falado): ${v} violação(ões)` }; };

T.S14 = async (b, qual) => { const r = []; let ok = true;
  { const { page, log } = await abre(b, qual, { rota: comFeitas([feita('famerp-2025', 'Fa<u>mer</u>p', '2025', 81), feita('enem-2024', 'ENEM', '2024', 72)]) });
    const e = await page.evaluate(() => ({ u: document.querySelectorAll('#hist u').length, t: [...document.querySelectorAll('#hist .h-txt b')].map((x) => x.textContent)[1] })); r.push(`histórico com nome "Fa<u>mer</u>p": ${e.u} elemento(s) <u> criados, texto "${e.t}"`); if (e.u) ok = false; junta(qual, log); await page.context().close(); }
  { const { page, log } = await abre(b, qual, { rota: (t) => { if (!t.includes('"escola":"Fema"')) throw new Error('Fema'); return t.replace('"escola":"Fema"', '"escola":"Fe<u>m</u>a"'); } });
    await page.evaluate(() => window.__mapa21.prova('Fe<u>m</u>a')); await espera(page); await page.locator('#c-ir').click(); await page.waitForTimeout(150);
    const e = await page.evaluate(() => ({ u: document.querySelectorAll('#c-corpo .nota u').length, t: document.querySelector('#c-corpo .nota').textContent })); r.push(`recado do Começar com sigla "Fe<u>m</u>a": ${e.u} <u> criado(s), texto "${e.t.slice(0, 48)}…"`); if (e.u) ok = false; junta(qual, log); await page.context().close(); }
  return { ok, d: r.join(' | ') }; };

T.S15 = async (b, qual) => { const r = []; let ok = true;
  const { page, log } = await abre(b, qual);
  const aperta = async (sel, prep) => { if (prep) await prep(); const loc = page.locator(sel).first(); await loc.scrollIntoViewIfNeeded(); const bx = await loc.boundingBox(); await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await page.waitForTimeout(250);
    const antes = await loc.evaluate((el) => getComputedStyle(el).transform); await page.mouse.down(); await page.waitForTimeout(40); const meio = await loc.evaluate((el) => getComputedStyle(el).transform); await page.waitForTimeout(260); const fim = await loc.evaluate((el) => getComputedStyle(el).transform);
    await page.mouse.move(1, 1); await page.mouse.up(); await page.waitForTimeout(150); return { antes, meio, fim }; };
  // a) liso
  { const x = await aperta('#hist .liso'); const anim = x.meio !== x.antes && x.meio !== x.fim; r.push(`a) liso: apertado ${x.fim}, 40 ms depois do dedo ${anim ? 'no meio do caminho (animado)' : 'já no fim (corte seco)'}`); if (x.fim !== 'matrix(1, 0, 0, 1, 0, 1)' || !anim) ok = false; }
  // b) botões lisos sem resposta
  for (const [nome, sel, prep] of [['matéria', '.mats button', null], ['quantidade', '.qtd button', null], ['linha da busca', '#sug button', async () => { await page.fill('#q', 'uf'); await page.waitForTimeout(60); }], ['X da busca', '#q-x', null],
    ['degrau da trilha', '.trilha li button', async () => { await page.fill('#q', ''); await page.evaluate(() => window.__mapa21.uf('SP')); await espera(page, 1300); }]]) {
    const x = await aperta(sel, prep); r.push(`b) ${nome}: repouso ${x.antes}, apertado ${x.fim}`); if (x.antes !== 'none' || x.fim !== 'matrix(1, 0, 0, 1, 0, 1)') ok = false; }
  // b) ponto do mapa: só o estado "apertado" (sem o mouse em cima), forçado pelo protocolo do navegador
  { await page.mouse.move(1, 1); await page.waitForTimeout(300); const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument'); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#pinos .pino:not(.fora):not(.sel)' });
    const loc = page.locator('#pinos .pino:not(.fora):not(.sel)').first(); const cor = () => loc.evaluate((el) => getComputedStyle(el.querySelector('.p-cx')).backgroundColor); const antes = await cor();
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] }); await page.waitForTimeout(350); const dep = await cor();
    const forte = await loc.evaluate((el) => { const t = document.createElement('i'); t.style.background = 'var(--forte)'; el.appendChild(t); const c = getComputedStyle(t).backgroundColor; t.remove(); return c; });
    await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] }); await page.waitForTimeout(300); const volta = await cor();
    r.push(`b) ponto apertado sem mouse em cima: fundo ${antes} → ${dep}${dep === forte ? ' (a cor do destaque do mouse)' : ''} → solto ${volta === antes ? 'volta ao repouso' : volta}`); if (dep === antes || dep !== forte || volta !== antes) ok = false; await cdp.detach(); }
  // b) toque no estado e no selo
  await page.evaluate(() => window.__mapa21.limpa()); await espera(page);
  { const xy = await pontoDoEstado(page, 'MG'); const e = await page.evaluate(([x, y]) => { const p = document.elementFromPoint(x, y); p.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: x, clientY: y, pointerId: 7 }));
      const a = { uf: document.querySelectorAll('.uf.sobe[data-uf="MG"]').length, selo: document.querySelectorAll('.selo.sobe[data-uf="MG"]').length, rot: !document.querySelector('#rotulo-uf').hidden && document.querySelector('#rotulo-uf').innerText.replace(/\s+/g, ' ') };
      p.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerType: 'touch', pointerId: 7 })); a.depois = document.querySelectorAll('.sobe').length; return a; }, xy);
    const s = await page.evaluate(() => { const b = document.querySelector('.selo[data-uf="PR"]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 8 })); const a = { selo: b.classList.contains('sobe'), uf: document.querySelectorAll('.uf.sobe[data-uf="PR"]').length, rot: !document.querySelector('#rotulo-uf').hidden && document.querySelector('#rotulo-uf').innerText.replace(/\s+/g, ' ') };
      b.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'touch', pointerId: 8 })); a.depois = document.querySelectorAll('.sobe').length; return a; });
    r.push(`b) dedo no estado MG: estado aceso ${e.uf}, selo aceso ${e.selo}, rótulo "${e.rot || ''}", depois de soltar ${e.depois} aceso(s); dedo no selo do PR: selo ${s.selo}, estado ${s.uf}, rótulo "${s.rot || ''}", depois ${s.depois}`);
    if (!e.uf || !e.selo || !e.rot || e.depois || !s.selo || !s.uf || !s.rot || s.depois) ok = false; }
  // c) clarão do toque, espera do toque duplo, ouvinte de toque
  { const e = await page.evaluate(() => { const c = (s, p) => getComputedStyle(document.querySelector(s))[p]; return { tap: ['#q', '#mapa', '.uf', '#pinos', '#c-busca', '#c-corpo', '#trilha', '#b2', '#b3', '#b4'].map((s) => s + ' ' + c(s, 'webkitTapHighlightColor')), ta: ['.atalho', '.mats button', '.r-bi', '#b2-ir', '.item-nav'].map((s) => s + ' ' + c(s, 'touchAction')) }; });
    const cdp = await page.context().newCDPSession(page); const { result } = await cdp.send('Runtime.evaluate', { expression: 'document' }); const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId }); const toque = listeners.filter((l) => l.type === 'touchstart').length;
    const semTap = e.tap.filter((x) => !/rgba\(0, 0, 0, 0\)/.test(x)), semTa = e.ta.filter((x) => !/manipulation/.test(x));
    r.push(`c) clarão do toque ainda ligado em: ${semTap.map((x) => x.split(' ')[0]).join(', ') || 'nenhum dos 10'}; sem touch-action manipulation: ${semTa.map((x) => x.split(' ')[0]).join(', ') || 'nenhum dos 5'}; ouvintes de touchstart no documento: ${toque}`); if (semTap.length || semTa.length || !toque) ok = false; }
  junta(qual, log); await page.context().close(); return { ok, d: '\n      ' + r.join('\n      ') }; };

/* ---------- (b) regressão: os fluxos principais continuam funcionando ---------- */
const regressao = async (b, qual) => { const r = []; let ok = true; const confere = (nome, cond, d = '') => { r.push(`${cond ? 'ok  ' : 'FALHOU'} ${nome}${d ? ' · ' + d : ''}`); if (!cond) ok = false; };
  for (const [w, h] of [[1440, 900], [1280, 800]]) { const { page, log } = await abre(b, qual, { w, h }); const est = () => page.evaluate(() => window.__mapa21.estado());
    r.push(`--- ${w} px`);
    let e = await est(); confere('abre no Brasil, 15 estados e 57 provas', e.uf === null && e.estados === 15 && e.total === 57 && (await page.locator('.selo').count()) === 15);
    await page.locator('.selo[data-uf="SP"]').click(); await espera(page); e = await est(); confere('selo de SP abre o estado', e.uf === 'SP' && e.pinos.length === 6, `${e.pinos.length} pontos, trilha "${(await page.locator('#trilha').innerText()).replace(/\s+/g, ' ')}"`);
    await page.locator('.pino.grupo', { hasText: 'Campinas' }).click(); await espera(page); e = await est(); confere('ponto de Campinas chega mais perto', e.zona === 'Campinas e região');
    await page.locator('.pino.grupo', { hasText: 'Campinas' }).click(); await espera(page); e = await est(); confere('cidade com 2 provas mostra a lista', e.lugar === 'Campinas' && (await page.locator('.sig').count()) === 2);
    await page.locator('.sig', { hasText: 'Unicamp' }).click(); await espera(page); e = await est(); confere('lista abre a prova', e.prova === 'Unicamp' && (await page.locator('#c-ir').innerText()).trim() === 'Começar');
    const anos = await page.locator('[data-ano]').allTextContents(); await page.locator('[data-ano]').nth(2).click(); await page.waitForTimeout(250); confere('troca de ano', (await page.locator('[data-ano][aria-checked="true"]').textContent()) === anos[2], `anos ${anos.join(' ')}; info "${(await page.locator('.c-info').innerText()).replace(/\s+/g, ' ')}"; foco ${await ativo(page)}`);
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200); confere('seta do teclado troca o ano e o foco acompanha', (await page.locator('[data-ano][aria-checked="true"]').textContent()) === anos[3] && (await page.evaluate(() => document.activeElement.dataset.ano)) === anos[3]);
    await page.locator('#c-ir').click(); await page.waitForTimeout(200); confere('Começar mostra o recado', /Aqui o simulado começa: Unicamp/.test(await page.locator('#c-corpo .nota').innerText()), (await page.locator('#c-corpo .nota').innerText()).trim());
    await page.keyboard.press('Escape'); await page.waitForTimeout(150); confere('Esc apaga o recado', (await page.locator('#c-corpo .nota').count()) === 0 && (await est()).prova === 'Unicamp');
    for (const quer of ['lugar', 'zona', 'uf', 'br']) { await page.keyboard.press('Escape'); await espera(page, 100); } e = await est(); confere('Esc volta nível por nível até o Brasil', e.uf === null && e.prova === null && (await page.locator('.selo').count()) === 15, `foco ${await ativo(page)}`);
    await page.locator('[data-k="at:ENEM"]').click(); await espera(page); confere('atalho do ENEM', (await est()).prova === 'ENEM' && (await page.locator('#dica').textContent()) === 'O ENEM vale no Brasil inteiro.');
    const dias = []; for (const d of ['d1', 'd2', 'inteira']) { await page.locator(`[data-parte="${d}"]`).click(); await page.waitForTimeout(120); dias.push((await page.locator('.c-info').innerText()).replace(/\s+/g, ' ')); } confere('ENEM: 1º dia, 2º dia e prova inteira', dias.length === 3 && /questões/.test(dias[2]), dias.join(' | '));
    await page.locator('[data-parte="d1"]').click(); await page.waitForTimeout(120); confere('ENEM 2025 1º dia: Continuar', (await page.locator('#c-ir').innerText()).trim() === 'Continuar');
    await page.locator('#c-volta').click(); await espera(page); confere('seta do cartão volta ao Brasil', (await est()).prova === null && (await page.locator('.selo').count()) === 15);
    await page.fill('#q', 'ufu'); await page.waitForTimeout(60); confere('busca "ufu" mostra 1 linha', (await page.locator('#sug button').count()) === 1); await page.keyboard.press('Enter'); await espera(page); confere('Enter abre a UFU', (await est()).prova === 'UFU' && (await est()).uf === 'MG', `foco ${await ativo(page)}`);
    await page.fill('#q', 'zzzz'); await page.waitForTimeout(60); confere('busca sem resultado', (await page.locator('.c-vazio').innerText()).startsWith('Não achamos essa prova.')); await page.locator('#q-x').click(); await page.waitForTimeout(80); confere('X apaga a busca e o cartão volta', (await page.inputValue('#q')) === '' && (await page.locator('.c-nome').textContent()) === 'UFU');
    await page.locator('#t-volta').click(); await espera(page); await page.locator('#t-volta').click(); await espera(page); confere('seta do título volta ao Brasil', (await est()).uf === null);
    const xy = await pontoDoEstado(page, 'BA'); await page.mouse.click(xy[0], xy[1]); await page.waitForTimeout(150); confere('estado sem prova avisa', (await page.locator('#dica').textContent()) === 'Ainda não temos provas da Bahia.');
    await page.locator('#b2-ir').click(); await page.waitForTimeout(120); confere('simulado por conteúdo sem matéria pede a matéria', (await page.locator('#b2-nota').innerText()).trim() === 'Escolha a matéria primeiro.');
    await page.locator('[data-m="qui"]').click(); await page.locator('[data-n="30"]').click(); await page.locator('#b2-ir').click(); await page.waitForTimeout(120); confere('matéria + quantidade + Escolher os conteúdos', (await page.locator('#b2-nota').innerText()).trim() === 'Aqui você escolhe os conteúdos: Química, 30 questões.');
    await page.locator('#hist [data-h="enem-2025:d1"]').click(); await page.waitForTimeout(150); confere('Continuar em "Seus simulados"', /Aqui o simulado continua: questão 39/.test(await page.locator('#hist .nota').innerText()));
    await page.locator('#hist [data-h="res:fuvest-2025"]').click(); await page.waitForTimeout(700); confere('Ver resultado abre o ingresso', (await page.locator('.r-bi[aria-checked="true"]').getAttribute('data-r')) === 'fuvest-2025' && (await page.locator('#r-cartao .r-nome').textContent()) === 'Fuvest 2025', `foco ${await ativo(page)}`);
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(500); confere('seta do teclado troca o ingresso', (await page.locator('.r-bi[aria-checked="true"]').getAttribute('data-r')) === 'enem-2024' && (await page.evaluate(() => document.activeElement.dataset.r)) === 'enem-2024');
    const bt = (await page.locator('[data-ri="erradas"]').innerText()).trim(); await page.locator('[data-ri="erradas"]').click(); await page.waitForTimeout(150); confere('Refazer as erradas', /^Refazer as \d+ erradas$/.test(bt) && /Aqui você refaz as \d+ questões que errou\./.test(await page.locator('#b4 .nota').innerText()), bt);
    await page.locator('[data-ri="correcao"]').click(); await page.waitForTimeout(150); confere('Ver correção', (await page.locator('#b4 .nota').innerText()).trim() === 'Aqui abre a correção, questão por questão.');
    await page.evaluate(() => window.__mapa21.aluno('novo')); await page.waitForTimeout(200); confere('aluno novo: sem histórico e sem resultado', (await page.locator('#hist-vazio').count()) === 1 && (await page.locator('#res-vazio').count()) === 1);
    await page.evaluate(() => window.__mapa21.aluno('ativo')); await page.waitForTimeout(200); confere('aluno ativo de volta: 3 ingressos', (await page.locator('.r-bi').count()) === 3);
    confere('sem rolagem lateral', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    confere('0 erro de página e 0 erro no console', !log.pageerror.length && !log.console.length, JSON.stringify(log.pageerror.concat(log.console)).slice(0, 200)); junta(qual, log); await page.context().close(); }
  return { ok, d: '\n      ' + r.join('\n      ') }; };

(async () => {
  const b = await chromium.launch(); const linhas = []; let falhas = 0;
  for (const n of Object.keys(T)) { if (!quer(n)) continue; const res = {};
    for (const qual of ['velho', 'novo']) { try { res[qual] = await T[n](b, qual); } catch (e) { res[qual] = { ok: false, d: 'o teste quebrou: ' + String(e && e.stack || e).slice(0, 300) }; } }
    const bom = !res.velho.ok && res.novo.ok; if (!bom) falhas++;
    console.log(`\n${n}: ${bom ? 'PROVADO (falha no antigo, passa no novo)' : 'NÃO PROVADO'}\n   antigo ${res.velho.ok ? 'PASSA' : 'falha'}: ${res.velho.d}\n   novo   ${res.novo.ok ? 'passa' : 'FALHA'}: ${res.novo.d}`); linhas.push([n, bom]); }
  if (quer('REG')) for (const qual of ['velho', 'novo']) { let x; try { x = await regressao(b, qual); } catch (e) { x = { ok: false, d: 'quebrou: ' + String(e && e.stack || e).slice(0, 400) }; } if (!x.ok && qual === 'novo') falhas++; console.log(`\nREGRESSÃO no ${qual}: ${x.ok ? 'tudo passou' : 'TEM FALHA'}${x.d}`); linhas.push(['REG ' + qual, x.ok]); }
  await b.close();
  console.log('\nErros de página e de console somados em todos os testes: antigo ' + logs.velho.length + (logs.velho.length ? ' (' + [...new Set(logs.velho)].join(' | ').slice(0, 300) + ')' : '') + ', novo ' + logs.novo.length + (logs.novo.length ? ' (' + [...new Set(logs.novo)].join(' | ').slice(0, 300) + ')' : ''));
  console.log('RESUMO: ' + linhas.map(([n, k]) => `${n} ${k ? 'ok' : 'X'}`).join(' · '));
  if (quer('VISUAL')) { console.log('\n(c) prova do visual:'); try { require('child_process').execFileSync(process.execPath, ['visual.cjs'], { stdio: 'inherit', env: process.env }); } catch (e) { falhas++; console.log('A prova do visual achou diferença (ver as linhas acima).'); } }
  process.exitCode = falhas ? 1 : 0;
})();
