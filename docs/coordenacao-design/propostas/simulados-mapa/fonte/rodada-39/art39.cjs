// Rodada 39: a página do artefato de Simulados com a seção nova (banco falso no lugar do banco do artefato)
const { chromium } = require('playwright');
const MOCK = () => {
  const le = () => { try { return JSON.parse(localStorage.getItem('__fake') || '{}'); } catch (e) { return {}; } };
  const db = { doc: (p) => ({ set: async (v) => { const t = le(); t[p] = JSON.parse(JSON.stringify(v)); localStorage.setItem('__fake', JSON.stringify(t)); }, get: async () => { const t = le(); return { exists: p in t, data: () => t[p] }; } }) };
  window.claude = { use: () => Promise.resolve(db) };
};
let falhas = 0; const ok = (c, t) => { if (!c) falhas++; console.log((c ? '  ok   ' : '  FALHA ') + t); };
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 800 } }); await ctx.addInitScript(MOCK); const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8999/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3500);
    const src = (id) => p.evaluate((i) => { const f = document.getElementById(i); try { return f.contentWindow.location.pathname + f.contentWindow.location.search; } catch (e) { return 'sem acesso'; } }, id);
    const dentro = (id, f) => p.evaluate(([i, fn]) => { const w = document.getElementById(i).contentWindow; return new Function('w', 'return (' + fn + ')(w)')(w); }, [id, f.toString()]);
    console.log(`\n== ${w} px ==`);
    ok((await p.locator('section').first().getAttribute('id')) === 'aj-r39', 'a seção nova é a primeira da página');
    ok((await src('r39-quadro')).startsWith('/simulados-mapa-r39.html') && (await src('r39-quadro-a')) === 'about:blank' || (await src('r39-quadro')).startsWith('/simulados-mapa-r39.html'), 'depois = tela da rodada 39');
    ok(await dentro('r39-quadro', (w) => w.__mapa21.estado().aluno) === 'novo' && await dentro('r39-quadro', (w) => w.__mapa21.baixo()) === 'a', 'abre no aluno novo, opção A');
    ok((await p.locator('.barra > div').first().innerText()).startsWith('Aluno novo: sem resposta'), 'resumo do topo começa por "Aluno novo: sem resposta"');
    await p.screenshot({ path: `fotos/p39-${w}-topo.png` });
    await p.locator('#r39-baixo button[data-b="b"]').click(); await p.waitForTimeout(500);
    ok(await dentro('r39-quadro', (w) => w.__mapa21.baixo() === 'b' && !!w.document.querySelector('.ing39')), 'botão "B · Ingresso" troca o painel da tela de dentro');
    await p.locator('#r39-aluno button[data-a="ativo"]').click(); await p.waitForTimeout(500);
    ok(await dentro('r39-quadro', (w) => w.__mapa21.estado().aluno === 'ativo' && w.document.querySelector('.ing-rot').textContent === 'Você ainda não fez'), 'botão "Já fez simulados" troca o aluno');
    await p.locator('#r39-vista button[data-v="lado"]').click(); await p.waitForTimeout(3500);
    ok((await src('r39-quadro-a')).startsWith('/simulados-mapa-r38.html') && await dentro('r39-quadro-a', (w) => w.__mapa21.estado().aluno) === 'ativo', 'lado a lado: antes = tela da rodada 38, já no aluno escolhido');
    const alt = await p.evaluate(() => [document.getElementById('r39-antes-caixa').offsetHeight, document.getElementById('r39-depois-caixa').offsetHeight]); ok(alt[0] > 300 && alt[1] > 300, 'as duas telas aparecem inteiras: alturas ' + alt.join(' e '));
    await p.screenshot({ path: `fotos/p39-${w}-lado.png` });
    await p.locator('#r39-aluno button[data-a="novo"]').click(); await p.waitForTimeout(600);
    ok(await dentro('r39-quadro-a', (w) => w.__mapa21.estado().aluno) === 'novo' && await dentro('r39-quadro', (w) => w.__mapa21.estado().aluno) === 'novo', 'aluno novo vale nas duas telas');
    await p.locator('#r39-vista button[data-v="depois"]').click(); await p.locator('#r39-baixo button[data-b="a"]').click(); await p.waitForTimeout(500);
    await p.locator('#r39-mostra button[data-m="resultados"]').click(); await p.waitForTimeout(1300);
    const y1 = await p.evaluate(() => Math.round(scrollY)); ok(y1 > 300, '"Mostrar · Meus resultados" rola a página até o bloco (scrollY ' + y1 + ')');
    await p.screenshot({ path: `fotos/p39-${w}-res.png` });
    const f = p.frameLocator('#r39-quadro');
    await f.locator('#rz-ir').click(); await p.waitForTimeout(900);
    ok(await dentro('r39-quadro', (w) => w.document.activeElement.id) === 'q', 'dentro da tela: "Escolher uma prova" leva o cursor à busca');
    await p.locator('#r39-mostra button[data-m="mapa"]').click(); await p.waitForTimeout(1200);
    await f.locator('#extra39 [data-uf="SP"]').click(); await p.waitForTimeout(1600);
    ok(await dentro('r39-quadro', (w) => w.__mapa21.estado().uf) === 'SP', 'dentro da tela: tocar em SP no painel abre São Paulo');
    // resposta
    await p.locator('#r39-obs').scrollIntoViewIfNeeded(); ok(await p.locator('input[name=r39]').count() === 4, '4 respostas: Aprovo A, Aprovo B, Peço mudanças, Recuso');
    await p.screenshot({ path: `fotos/p39-${w}-respostas.png` });
    await p.locator('input[name=r39]').nth(3).check(); await p.waitForTimeout(700);
    ok((await p.locator('#r39-estado').innerText()).includes('Escreva o porquê') && !(await p.evaluate(() => JSON.parse(localStorage.getItem('__fake') || '{}')['respostas/simulados-ajustes-39'])), '"Recuso" sem porquê não grava e pede o porquê');
    await p.locator('input[name=r39]').nth(1).check(); await p.waitForTimeout(900);
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem('__fake') || '{}')['respostas/simulados-ajustes-39']); ok(g && g.resposta === 'Aprovo com a opção B' && g.rodada === 39, '"Aprovo com a opção B" grava no documento da rodada 39: ' + JSON.stringify(g).slice(0, 120));
    ok((await p.locator('#r-r39').innerText()) === 'Aprovo com a opção B', 'o resumo do topo mostra a resposta');
    await p.locator('#r39-obs').click(); await p.keyboard.type('teste 39'); await p.waitForTimeout(1400);
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2200);
    ok(await p.evaluate(() => (document.querySelector('input[name=r39]:checked') || {}).value) === 'Aprovo com a opção B' && (await p.locator('#r39-obs').inputValue()) === 'teste 39', 'recarregar repõe a resposta e o comentário');
    ok(await p.locator('#aj-r39 .tira-btn').count() === 1, 'a seção nova tem o botão "Tirar da página"');
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'sem rolagem lateral');
    ok(await p.evaluate(() => (document.querySelector('input[name=r38]:checked') || {}).value === undefined) , 'a resposta da rodada 38 não foi tocada');
    ok(erros.length === 0, 'sem erro: ' + JSON.stringify(erros.slice(0, 4))); await ctx.close();
  }
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); await b.close(); process.exit(falhas ? 1 : 0);
})();
