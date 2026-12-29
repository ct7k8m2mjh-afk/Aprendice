// Rodada 39, aba Simulados: prova de função das três mudanças e de que o aluno que já fez simulados só ganhou o painel.
const { chromium } = require('playwright');
const { PNG } = require('/tmp/claude-0/s/103782816177/scratchpad/aaron/rev38/fix-sim/node_modules/pngjs');
const B = 'http://127.0.0.1:8999/';
let falhas = 0; const ok = (c, t) => { if (!c) falhas++; console.log((c ? '  ok   ' : '  FALHA ') + t); };
const abre = async (b, arq, w, h, q = '', extra = {}) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', ...extra }); const p = await ctx.newPage(); const erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(B + arq + '?inteira=1' + q, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.dataset.pronto === '1'); await p.waitForTimeout(300); return { ctx, p, erros }; };
const para = async (p) => { await p.waitForFunction(() => !window.__mapa21.estado().voando).catch(() => {}); await p.waitForTimeout(250); };
(async () => {
  const b = await chromium.launch(); const errosTodos = [];
  for (const [w, h] of [[1440, 900], [1280, 800]]) {
    console.log(`\n== ${w} px, aluno novo ==`);
    { const { ctx, p, erros } = await abre(b, 'simulados-mapa-r39.html', w, h, '&aluno=novo');
      ok(await p.locator('#c-corpo .c-rot').innerText() === 'Prova nacional', 'caixa: rótulo "Prova nacional" no lugar de "Suas provas"');
      ok(await p.locator('#c-corpo .atalho').count() === 1 && (await p.locator('#c-corpo .atalho b').innerText()) === 'ENEM', 'caixa: só o ENEM (sem Fuvest)');
      ok(!(await p.locator('body').innerText()).includes('Suas provas'), 'a tela não diz "Suas provas" em lugar nenhum');
      // painel A
      const e = p.locator('#extra39'); ok(await e.isVisible() && await e.locator('.leg li').count() === 5 && await e.locator('.chip').count() === 15, 'painel A: 5 regiões e 15 estados');
      const cx = await p.locator('#cartao').boundingBox(), ex = await e.boundingBox(), pal = await p.locator('#palco').boundingBox();
      ok(Math.abs(ex.x - cx.x) < 1 && Math.abs(ex.width - cx.width) < 1 && Math.abs(ex.y - (cx.y + cx.height + 12)) < 1.5 && ex.y + ex.height <= pal.y + pal.height - 15.5, `painel A: alinhado com a caixa, 12 px embaixo dela, dentro do mapa (sobra ${Math.round(pal.y + pal.height - ex.y - ex.height)} px)`);
      ok(await e.evaluate((x) => [...x.querySelectorAll('.chip')].every((c) => { const r = c.getBoundingClientRect(); return r.width >= 43.5 && r.height >= 43.5 && r.right <= x.getBoundingClientRect().right - 10; })), 'painel A: cada estado tem 44 px ou mais e cabe no painel');
      ok((await e.locator('.leg-pe').innerText()) === '56 vestibulares em 15 estados', 'painel A: "56 vestibulares em 15 estados"');
      const soma = await p.evaluate(() => [...document.querySelectorAll('.selo')].reduce((t, s) => t + +s.textContent, 0)); ok(soma === 56, `a soma dos selos do mapa é ${soma}`);
      await e.locator('[data-uf="MG"]').hover(); await p.waitForTimeout(150);
      ok(await p.evaluate(() => document.querySelector('.uf[data-uf="MG"]').classList.contains('sobe') && !document.querySelector('#rotulo-uf').hidden && document.querySelector('#rotulo-uf').textContent.includes('Minas Gerais')), 'passar o mouse em MG levanta Minas Gerais no mapa e mostra o nome');
      await p.mouse.move(5, 5); await p.waitForTimeout(100);
      ok(await p.evaluate(() => !document.querySelector('.uf.sobe') && document.querySelector('#rotulo-uf').hidden), 'tirar o mouse baixa o estado');
      await e.locator('[data-uf="MG"]').click(); await para(p);
      ok(await p.evaluate(() => window.__mapa21.estado().uf === 'MG' && document.querySelector('#extra39').hidden && document.querySelector('.c-nome').textContent === 'Minas Gerais'), 'tocar em MG abre Minas Gerais e o painel sai');
      ok(await p.evaluate(() => document.activeElement.classList.contains('pino')), 'o foco vai para o primeiro ponto do estado');
      await p.locator('#c-volta').click(); await para(p);
      ok(await p.evaluate(() => !window.__mapa21.estado().uf && !document.querySelector('#extra39').hidden), 'voltar ao Brasil traz o painel de volta');
      // São Paulo: sem "Sua prova aqui", sem ponto e lista realçados
      await p.evaluate(() => window.__mapa21.uf('SP')); await para(p);
      ok(!(await p.locator('#c-corpo').innerText()).includes('Sua prova') && await p.locator('.pino.sua, .ponto.sua').count() === 0, 'São Paulo: nada de "Sua prova aqui" nem ponto realçado');
      await p.evaluate(() => window.__mapa21.prova('Fuvest')); await para(p);
      ok(await p.locator('.c-sua').count() === 0 && await p.locator('.c-nome').innerText() === 'Fuvest', 'Fuvest aberta: sem o selo "Sua prova"');
      await p.evaluate(() => window.__mapa21.brasil()); await para(p);
      await p.fill('#q', 'f'); await p.waitForTimeout(150);
      ok(await p.locator('#extra39').isHidden() && await p.locator('#sug button').count() > 0, 'com a busca aberta o painel sai');
      const ordem = await p.locator('#sug button b').allInnerTexts(); ok(!ordem.includes('Fuvest') || ordem.indexOf('Fuvest') > ordem.indexOf('Famema'), 'busca "f": a Fuvest não passa na frente por ser "sua" (' + ordem.join(', ') + ')');
      await p.locator('#q-x').click(); await p.waitForTimeout(150); ok(await p.locator('#extra39').isVisible(), 'apagar a busca traz o painel de volta');
      // ENEM pela caixa
      await p.locator('#c-corpo .atalho').click(); await para(p);
      ok(await p.evaluate(() => window.__mapa21.estado().prova === 'ENEM' && document.querySelector('#extra39').hidden) && await p.locator('.c-sua').count() === 0, 'ENEM abre pela caixa, sem "Sua prova", e o painel sai');
      await p.keyboard.press('Escape'); await para(p); ok(await p.locator('#extra39').isVisible() && await p.evaluate(() => document.activeElement.classList.contains('atalho')), 'Esc volta ao Brasil, com o foco no ENEM da caixa');
      // resultados vazios
      ok(await p.locator('#res-zero').isVisible() && (await p.locator('.rz-t').innerText()).replace(/\s+/g, ' ') === 'Termine um simulado para ver a sua nota.' && await p.locator('.rz-mats li').count() === 9, '"Meus resultados": ingresso em branco, com as 9 matérias');
      ok(await p.evaluate(() => document.querySelector('#b4').classList.contains('solto')), '"Meus resultados" solto na página mesmo abrindo já como aluno novo');
      await p.evaluate(() => window.__mapa21.uf('SP')); await para(p);
      await p.locator('#rz-ir').click(); await p.waitForTimeout(500);
      ok(await p.evaluate(() => document.activeElement.id === 'q' && !window.__mapa21.estado().uf), '"Escolher uma prova" volta ao Brasil inteiro e põe o cursor na busca');
      // painel B
      ok(await p.evaluate(() => window.__mapa21.baixo('b')) === 'b' && await p.locator('.ing39').isVisible(), 'opção B entra pelo gancho da página de fora');
      ok((await p.locator('.ing-rot').innerText()) === 'Para começar' && (await p.locator('.ing-nome').innerText()) === 'ENEM 2025' && (await p.locator('.ing-parte').innerText()) === '1º dia' && (await p.locator('.ing-info').innerText()).replace(/\s+/g, ' ').includes('90 questões'), 'ingresso do aluno novo: "Para começar", ENEM 2025, 1º dia, 90 questões');
      ok(await p.locator('#c-corpo .atalho').count() === 0 && await p.locator('#c-corpo').isHidden(), 'opção B, aluno novo: a caixa fica só com a busca (o ENEM não aparece duas vezes)');
      { const c = await p.locator('#cartao').boundingBox(), i = await p.locator('.ing39').boundingBox(); ok(i.x >= c.x && i.x + i.width <= c.x + c.width, 'o ingresso inclinado não passa da largura da caixa'); }
      await p.locator('.ing-ir').click(); await para(p);
      ok(await p.evaluate(() => window.__mapa21.estado().prova === 'ENEM' && document.querySelector('[data-ano][aria-checked="true"]').dataset.ano === '2025' && document.querySelector('[data-parte][aria-checked="true"]').dataset.parte === 'd1' && document.activeElement.id === 'c-ir'), '"Ver esta prova" abre o ENEM 2025, 1º dia, com o foco em Começar');
      await p.evaluate(() => window.__mapa21.brasil()); await para(p);
      // troca de aluno pelo gancho
      await p.evaluate(() => window.__mapa21.aluno('ativo')); await p.waitForTimeout(300);
      ok((await p.locator('#c-corpo .c-rot').innerText()) === 'Suas provas' && await p.locator('#c-corpo .atalho').count() === 2 && await p.locator('.r-pilha .r-bi').count() === 3 && await p.locator('#res-zero').count() === 0, 'trocar para quem já fez simulados: "Suas provas" e os 3 ingressos voltam');
      ok((await p.locator('.ing-rot').innerText()) === 'Você ainda não fez' && (await p.locator('.ing-nome').innerText()) === 'ENEM 2023' && (await p.locator('.ing-parte').innerText()) === '1º dia', 'ingresso de quem já estuda: "Você ainda não fez", ENEM 2023 (o 2025 está começado e o 2024 está feito)');
      await p.locator('.ing-ir').click(); await para(p);
      ok(await p.evaluate(() => document.querySelector('[data-ano][aria-checked="true"]').dataset.ano === '2023' && document.querySelector('[data-parte][aria-checked="true"]').dataset.parte === 'd1' && document.querySelector('#c-ir').textContent.trim().startsWith('Começar')), 'abre o ENEM 2023, 1º dia, com "Começar"');
      await p.evaluate(() => { window.__mapa21.brasil(); window.__mapa21.baixo('a'); window.__mapa21.aluno('novo'); }); await p.waitForTimeout(300);
      ok(await p.locator('#res-zero').isVisible() && (await p.locator('#c-corpo .c-rot').innerText()) === 'Prova nacional', 'voltar para o aluno novo repõe a caixa e o ingresso em branco');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');
      ok(erros.length === 0, 'sem erro de programa: ' + JSON.stringify(erros)); errosTodos.push(...erros); await ctx.close(); }
    console.log(`\n== ${w} px, teclado ==`);
    { const { ctx, p, erros } = await abre(b, 'simulados-mapa-r39.html', w, h, '&aluno=novo');
      await p.locator('#q').focus(); const vis = [];
      for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab'); vis.push(await p.evaluate(() => { const a = document.activeElement; return (a.dataset.k || a.id || a.className) + (a.matches(':focus-visible') ? '' : '(sem anel)'); })); if (vis[vis.length - 1].startsWith('b2') || vis.length > 18) break; }
      console.log('        Tab depois da busca:', vis.join(' > '));
      ok(vis[0] === 'at:ENEM' && vis.slice(1, 16).every((k, i) => k.startsWith('leg:')) , 'Tab: ENEM da caixa, depois os 15 estados do painel, todos com anel de foco');
      await p.locator('[data-k="leg:SP"]').focus(); await p.keyboard.press('Enter'); await para(p);
      ok(await p.evaluate(() => window.__mapa21.estado().uf === 'SP'), 'Enter num estado do painel abre o estado');
      errosTodos.push(...erros); await ctx.close(); }
    console.log(`\n== ${w} px, toque ==`);
    { const { ctx, p, erros } = await abre(b, 'simulados-mapa-r39.html', w, h, '&aluno=novo', { hasTouch: true });
      await p.locator('#extra39 [data-uf="RJ"]').tap(); await para(p);
      ok(await p.evaluate(() => window.__mapa21.estado().uf === 'RJ' && !document.querySelector('.uf.sobe')), 'toque em RJ no painel abre o Rio de Janeiro, sem estado levantado esquecido');
      errosTodos.push(...erros); await ctx.close(); }
    console.log(`\n== ${w} px, quem já fez simulados: a tela antiga x a nova (o painel é a única diferença) ==`);
    const ESTADOS = [['base', async () => {}, true], ['uf-MG', async (p) => { await p.evaluate(() => window.__mapa21.uf('MG')); }], ['unicamp', async (p) => { await p.evaluate(() => window.__mapa21.prova('Unicamp')); }],
      ['enem-2023-d2', async (p) => { await p.evaluate(() => window.__mapa21.prova('ENEM')); await p.waitForTimeout(300); await p.locator('[data-ano="2023"]').click(); await p.locator('[data-parte="d2"]').click(); }],
      ['busca-uni', async (p) => { await p.fill('#q', 'uni'); }], ['resultado-2', async (p) => { await p.locator('.r-bi').nth(1).click(); }, true], ['sp-cidade', async (p) => { await p.evaluate(() => window.__mapa21.prova('Fuvest')); }]];
    for (const [nome, faz, comPainel] of ESTADOS) { const fotos = []; let caixa = null;
      for (const arq of ['simulados-mapa-r38.html', 'simulados-mapa-r39.html']) { const { ctx, p } = await abre(b, arq, w, h);
        await faz(p); await p.waitForTimeout(700); await p.mouse.move(1, 1); await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); }); await p.waitForTimeout(250);
        if (arq.includes('r39')) caixa = await p.evaluate(() => { const e = document.querySelector('#extra39'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return [r.x - 60, r.y + scrollY - 60, r.right + 60, r.bottom + scrollY + 60]; });
        fotos.push(PNG.sync.read(await p.screenshot({ fullPage: true }))); await ctx.close(); }
      const [a, c] = fotos; let d = 0;
      if (a.width !== c.width || a.height !== c.height) d = -1; else for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { if (caixa && x >= caixa[0] && x <= caixa[2] && y >= caixa[1] && y <= caixa[3]) continue; const i = (y * a.width + x) * 4; if (a.data[i] !== c.data[i] || a.data[i + 1] !== c.data[i + 1] || a.data[i + 2] !== c.data[i + 2]) d++; }
      ok(d === 0 && !!caixa === !!comPainel, `${nome}: ${d === 0 ? 'igual' : d === -1 ? 'tamanho diferente' : d + ' pontos diferentes'}${comPainel ? ' fora do painel' : ' (painel fora da tela)'}`); }
  }
  console.log(`\n${falhas ? falhas + ' FALHA(S)' : 'tudo certo'}; erros de programa: ${errosTodos.length}`); await b.close(); process.exit(falhas ? 1 : 0);
})();
