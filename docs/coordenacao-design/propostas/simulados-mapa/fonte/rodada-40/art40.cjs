// Rodada 40: a página do artefato de Simulados com a proposta nova (banco de mentira no localStorage)
const { chromium } = require('playwright');
const MOCK = () => {
  const le = () => { try { return JSON.parse(localStorage.getItem('__fake') || '{}'); } catch (e) { return {}; } };
  const db = { doc: (p) => ({ set: async (v) => { const t = le(); t[p] = JSON.parse(JSON.stringify(v)); localStorage.setItem('__fake', JSON.stringify(t)); }, get: async () => { const t = le(); return { exists: p in t, data: () => t[p] }; } }) };
  window.claude = { use: () => Promise.resolve(db) };
};
let falhas = 0; const ok = (c, t) => { if (!c) falhas++; console.log((c ? '  ok   ' : '  FALHA ') + t); };
(async () => { const b = await chromium.launch();
  for (const w of [1440, 1280]) { const ctx = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 800 } }); await ctx.addInitScript(MOCK);
    await ctx.addInitScript(() => { if (!localStorage.getItem('__fake')) localStorage.setItem('__fake', JSON.stringify({ 'respostas/simulados-ajustes-39': { resposta: 'Aprovo com a opção A', comentario: '', rodada: 39, quando: 1 } })); });
    const p = await ctx.newPage(); const erros = [], r404 = [];
    p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); }); p.on('response', (r) => { if (r.status() >= 400) r404.push(r.status() + ' ' + r.url()); });
    await p.goto('http://127.0.0.1:8999/index.html', { waitUntil: 'load' }); await p.waitForTimeout(4500);
    console.log(`\n== ${w} px ==`);
    ok((await p.locator('section').first().getAttribute('id')) === 'aj-r40', 'a proposta nova é a primeira da página');
    ok((await p.locator('.barra').first().innerText()).startsWith('Acertos, cartão e título: sem resposta'), 'resumo do topo começa pela rodada 40');
    const fr = () => p.frames().find((f) => f.url().includes('simulados-mapa-r40.html'));
    ok(!!fr(), 'a tela nova carregou'); ok(!p.frames().some((f) => /simulados-mapa-r3[89]\.html/.test(f.url())), 'a tela de antes e as das rodadas 39 e 38 não carregam ao abrir');
    const le = () => fr().evaluate(() => ({ t3: document.querySelector('#t3').innerText, aluno: window.__mapa21.aluno(), cartoes: document.documentElement.dataset.cartoes, bn: [...document.querySelectorAll('.r-bn')].map((e) => e.innerText.replace(/\s/g, '')).join(' '), b2: getComputedStyle(document.querySelector('#b2')).backgroundImage, hist: [...document.querySelectorAll('.hist li')].length, zero: !!document.querySelector('.r-zero') }));
    let v = await le(); ok(v.t3 === 'Acompanhe seus simulados' && v.aluno === 'ativo' && v.cartoes === '3' && v.b2 === 'none' && v.bn.startsWith('65/80'), 'tela nova: aluno que já fez, visual 3, cartão claro, acertos em número ' + JSON.stringify(v).slice(0, 180));
    await p.locator('#r40-titulo button[data-t=b]').click(); await p.waitForTimeout(300); v = await le(); ok(v.t3 === 'Histórico de simulados', 'título B troca na tela: ' + v.t3);
    await p.locator('#r40-titulo button[data-t=c]').click(); await p.waitForTimeout(300); v = await le(); ok(v.t3 === 'Retome ou reveja', 'título C troca na tela: ' + v.t3);
    await p.locator('#r40-aluno button[data-a=novo]').click(); await p.waitForTimeout(700); v = await le(); ok(v.aluno === 'novo' && v.zero && v.t3 === 'Retome ou reveja', 'aluno novo: ingresso em branco e o título escolhido continua');
    await p.locator('#r40-aluno button[data-a=ativo]').click(); await p.waitForTimeout(700);
    await p.locator('#r40-vista button[data-v=lado]').click(); await p.waitForTimeout(4500);
    const ant = p.frames().find((f) => f.url().includes('simulados-mapa-r39.html')); ok(!!ant, 'lado a lado carrega a tela aprovada da rodada 39 como "antes"');
    if (ant) { const a = await ant.evaluate(() => ({ t3: document.querySelector('#t3').innerText, cartoes: document.documentElement.dataset.cartoes, bn: document.querySelector('.r-bn').innerText.replace(/\s/g, ''), baixo: document.documentElement.dataset.baixo, aluno: window.__mapa21.aluno() })); ok(a.t3 === 'Seus simulados' && a.cartoes === '1' && a.bn === '81%' && a.baixo === 'a' && a.aluno === 'ativo', 'o "antes" fica como foi aprovado: ' + JSON.stringify(a)); }
    v = await le(); ok(v.cartoes === '3', 'a tela nova continua no visual 3');
    await p.screenshot({ path: `fotos/lado-${w}.png` });
    await p.locator('#r40-vista button[data-v=depois]').click(); await p.waitForTimeout(500);
    await p.locator('#r40-mostra button[data-m=resultados]').click(); await p.waitForTimeout(1500); await p.screenshot({ path: `fotos/res-${w}.png` });
    await p.locator('#r40-mostra button[data-m=cartoes]').click(); await p.waitForTimeout(1500); await p.screenshot({ path: `fotos/cartoes-${w}.png` });
    // respostas
    const fake = (d) => p.evaluate((x) => (JSON.parse(localStorage.getItem('__fake') || '{}'))[x] || null, d);
    await p.locator('#r40-obs').scrollIntoViewIfNeeded(); ok(await p.locator('input[name=r40]').count() === 3, '3 respostas');
    await p.locator('input[name=r40]').last().check(); await p.waitForTimeout(900);
    ok(!(await fake('respostas/simulados-ajustes-40')), '"Recuso" sem porquê não grava');
    await p.locator('input[name=r40]').first().check(); await p.waitForTimeout(1000); let g = await fake('respostas/simulados-ajustes-40'); ok(g && g.rodada === 40 && g.resposta === 'Aprovo' && g.titulo === 'Retome ou reveja', 'Aprovo grava com o título escolhido: ' + JSON.stringify(g).slice(0, 150));
    await p.locator('#r40-titulo button[data-t=a]').click(); await p.waitForTimeout(1000); g = await fake('respostas/simulados-ajustes-40'); ok(g.titulo === 'Acompanhe seus simulados', 'trocar o título depois de responder regrava: ' + g.titulo);
    ok((await p.locator('#r-r40').innerText()) === 'Aprovo (Acompanhe seus simulados)', 'resumo mostra a resposta e o título');
    const r39 = await fake('respostas/simulados-ajustes-39'); ok(r39 && r39.resposta === 'Aprovo com a opção A' && r39.quando === 1, 'a resposta da rodada 39 não foi tocada');
    await p.locator('#r40-titulo button[data-t=b]').click(); await p.waitForTimeout(1000);
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(4500);
    ok(await p.evaluate(() => (document.querySelector('input[name=r40]:checked') || {}).value === 'Aprovo') && (await p.locator('#r40-titulo button[aria-pressed=true]').innerText()) === 'Histórico de simulados' && (await le()).t3 === 'Histórico de simulados', 'recarregar repõe a resposta e o título, na página e na tela');
    ok((await p.locator('#r-r39').innerText()) === 'Aprovo com a opção A', 'a resposta da rodada 39 continua aparecendo no resumo');
    await p.locator('#aj-r39 h2').scrollIntoViewIfNeeded(); await p.waitForTimeout(3500); const f39 = p.frames().find((f) => f.url().includes('simulados-mapa-r39.html?inteira=1&aluno=novo'));
    ok(!!f39 && await f39.evaluate(() => window.__mapa21.aluno() === 'novo') && await p.evaluate(() => document.getElementById('r39-depois-caixa').clientHeight > 900), 'ao chegar na rodada 39, a tela dela carrega, no aluno novo e na altura inteira');
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'sem rolagem lateral');
    ok(erros.length === 0 && r404.length === 0, 'sem erro: ' + JSON.stringify(erros.slice(0, 4)) + ' ' + JSON.stringify(r404.slice(0, 4))); await ctx.close(); }
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); await b.close(); })();
