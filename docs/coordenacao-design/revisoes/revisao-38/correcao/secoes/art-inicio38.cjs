// Rodada 38: a página do artefato do Início com a proposta "correções da revisão" (banco de mentira no localStorage)
const { chromium } = require('playwright');
const MOCK = () => {
  const le = () => { try { return JSON.parse(localStorage.getItem('__fake') || '{}'); } catch (e) { return {}; } };
  const db = { doc: (p) => ({ set: async (v) => { const t = le(); t[p] = JSON.parse(JSON.stringify(v)); localStorage.setItem('__fake', JSON.stringify(t)); }, get: async () => { const t = le(); return { exists: p in t, data: () => t[p] }; } }) };
  window.claude = { use: () => Promise.resolve(db) };
};
let falhas = 0; const ok = (c, t) => { if (!c) falhas++; console.log((c ? '  ok   ' : '  FALHA ') + t); };
(async () => { const b = await chromium.launch();
  for (const w of [1440, 1280]) { const ctx = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 800 } }); await ctx.addInitScript(MOCK); const p = await ctx.newPage(); const erros = [], r404 = [];
    p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); }); p.on('response', (r) => { if (r.status() >= 400) r404.push(r.status() + ' ' + r.url()); });
    await p.goto('http://127.0.0.1:8998/index.html', { waitUntil: 'load' }); await p.waitForTimeout(5000);
    console.log(`\n== ${w} px ==`);
    ok((await p.locator('section').first().getAttribute('id')) === 'inicio-r38', 'a proposta nova é a primeira da página');
    ok((await p.locator('.escolha-resumo').first().innerText()).startsWith('Início, rodada 38: nenhuma'), 'resumo do topo começa pela rodada 38');
    const quadro = p.frameLocator('#op38-quadro'); await p.locator('#op38-quadro').scrollIntoViewIfNeeded(); await p.waitForTimeout(4000);
    const fr = p.frames().find((f) => f.url().includes('inicio-pro38.html')); ok(!!fr, 'o quadro de comparação da rodada 38 carregou');
    const dentro = p.frames().filter((f) => /inicio\/pro3[78]\.html/.test(f.url())).map((f) => f.url().replace(/^.*inicio\//, '')); console.log('        telas dentro do quadro:', dentro.join(' | '));
    ok(dentro.some((u) => u.startsWith('pro38.html')), 'a tela "depois" é a da rodada 38');
    ok(await quadro.locator('img[src="inicio/r38/x-antes.webp"]').count() === 1 && await quadro.locator('img[src="inicio/r38/x-depois.webp"]').evaluate((i) => i.complete && i.naturalWidth === 1770), 'as duas miniaturas aparecem');
    await p.screenshot({ path: `fotos/inicio38-${w}.png` });
    // dentro da tela nova: montar 4 tarefas e ver o x inteiro
    const tela = p.frames().find((f) => f.url().includes('inicio/pro38.html'));
    if (tela) { const r = await tela.evaluate(async () => { const cl = (s, n = 0) => document.querySelectorAll(s)[n].click(), esp = (ms) => new Promise((r) => setTimeout(r, ms));
        const poe = async (mat, i) => { if (document.querySelector('.bp-mais9 button')) { cl('.bp-mais9 button'); await esp(100); } if (mat === 'rev') { cl('.s9-m[data-k="rev"]'); await esp(150); return; } cl(`.s9-m[data-mat="${mat}"]`); await esp(100); cl('.s9-t', i); await esp(150); };
        await poe('rev'); await poe('mat', 0); await poe('qui', 1); await poe('bio', 2); await esp(900);
        const x = document.querySelector('.bp-p[aria-current="true"] .bp-tira9'), c = document.querySelector('.bp-p[aria-current="true"]'); if (!x || !c) return null; const a = x.getBoundingClientRect(), k = c.getBoundingClientRect(); return { dentro: a.right <= k.right + .5 && a.left >= k.left, n: document.querySelectorAll('.bp-p').length }; });
      ok(r && r.dentro && r.n === 4, 'dentro da tela: plano com 4 tarefas e o "x" inteiro no cartão aberto ' + JSON.stringify(r)); } else ok(false, 'tela pro38 não achada');
    // resposta
    await p.locator('#op38-obs').scrollIntoViewIfNeeded(); ok(await p.locator('input[name=ico38]').count() === 3, '3 respostas');
    await p.locator('input[name=ico38]').last().check(); await p.waitForTimeout(900);
    const fake = () => p.evaluate(() => (JSON.parse(localStorage.getItem('__fake') || '{}'))['prototipos/inicio-op2-38'] || null);
    ok(!(await fake()) && (await p.locator('#op38-estado').innerText()).includes('Escreva o porquê'), '"Recuso" sem porquê não grava');
    await p.locator('input[name=ico38]').first().check(); await p.waitForTimeout(1000); const g = await fake(); ok(g && g.rodada === 38, 'Aprovo grava no documento da rodada 38: ' + JSON.stringify(g).slice(0, 140));
    ok(!(await p.evaluate(() => (JSON.parse(localStorage.getItem('__fake') || '{}'))['prototipos/inicio-op2-37'])), 'a resposta da rodada 37 não foi tocada');
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(3000); ok(await p.evaluate(() => !!document.querySelector('input[name=ico38]:checked')), 'recarregar repõe a resposta');
    ok(await p.locator('#inicio-r38 .tira-btn, #inicio-r38 [data-tira]').count() >= 1, 'a proposta nova tem o botão de tirar da página');
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'sem rolagem lateral');
    ok(erros.length === 0 && r404.length === 0, 'sem erro: ' + JSON.stringify(erros.slice(0, 4)) + ' ' + JSON.stringify(r404.slice(0, 4))); await ctx.close(); }
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\ntudo certo'); await b.close(); })();
