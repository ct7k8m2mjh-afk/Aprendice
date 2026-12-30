/**
 * Toca a cena no ritmo de verdade, na página do livro, e confere o tocador inteiro.
 *   node toca.cjs <ID?p=N> [LARGxALT] [claro|escuro]
 */
const { navegador, abre, cenaPronta } = require('./pagina.cjs');
const [, , rota, tam = '1366x768', tema = 'claro'] = process.argv, tela = tam.split('x').map(Number), res = [];
const ok = (nome, certo, det = '') => { res.push(certo); console.log(`${certo ? 'ok  ' : 'RUIM'} ${nome}${det ? ': ' + det : ''}`); };
const perto = (a, b, e) => Math.abs(a - b) <= e;
const T = (p) => p.evaluate(() => __cena.r.t), AND = (p) => p.evaluate(() => __cena.r.anda), FRASE = (p) => p.evaluate(() => document.querySelector('.fo-cena-pe p').textContent), BOT = (p) => p.evaluate(() => document.querySelector('.fo-cena-de')?.getAttribute('aria-label'));
/** abre sem o véu e já com movimento: a cena começa quando se manda */
const aberta = async (b, op) => { const x = await abre(b, rota, tela, tema, op); await cenaPronta(x.p); await x.p.emulateMedia({ reducedMotion: 'no-preference' }); await x.p.waitForTimeout(120); return x; };
const meio = async (p) => { const r = await p.locator('.fo-cena>svg').boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2, r]; };
const PROVAS = {
  // com o véu: espera ele sair, toca sozinha, frase certa em cada quadro pintado, 60 por segundo, acaba na figura pronta
  async inteira(b) {
    const { p, erros } = await abre(b, rota, tela, tema, { reduz: false, espera: false });
    await p.waitForFunction(() => window.__cena, null, { timeout: 20000 });
    const R = await p.evaluate(() => new Promise((fim) => {
      const o = [], t0 = performance.now(); let veu = 0, ini = 0, ant = 0, dts = [];
      const f = (a) => { const c = window.__cena; if (!c) return requestAnimationFrame(f); if (document.querySelector('.abertura')) { veu = a; if (c.r.t > 0) ini = -1; } else if (!ini && c.r.t > 0) ini = a;
        const s = [...document.querySelectorAll('.fo-cena-pe p span')]; o.push([c.r.t, s.map((x) => x.textContent).join(''), s.map((x) => (x.style.opacity === '' ? 1 : +x.style.opacity))]);
        if (ini > 0) { if (ant) dts.push(a - ant); ant = a; }
        if (c.r.t >= c.linha.dur) requestAnimationFrame(() => { const v = document.createElementNS('http://www.w3.org/2000/svg', 'g'); v.innerHTML = c.pronta; fim({ o, dts, espera: ini - veu, veu: veu > 0, cedo: ini < 0, igual: v.innerHTML === document.querySelector('.fo-cena>svg>g').innerHTML, total: a - ini, M: c.linha.M.map((m) => [m.ini, m.fim, m.fala, m.partes.map((x) => x.a)]), dur: c.linha.dur, atraso: a - t0 }); }); else requestAnimationFrame(f); };
      requestAnimationFrame(f); }));
    ok('véu Aprendice: a cena espera ele sair e mais 0,5 s', !R.cedo && (!R.veu || (R.espera >= 480 && R.espera < 800)), R.veu ? `começou ${Math.round(R.espera)} ms depois` : 'não havia véu');
    let ruim = ''; const limpo = (s) => s.replace(/\s/g, ' ').trim();
    R.o.forEach(([t, s, op], i) => { const m = R.M.find((x) => t >= x[0] && t < x[1]) || R.M.at(-1); if (limpo(s) !== limpo(m[2])) ruim ||= `${t.toFixed(2)} s: "${s}"`; op.forEach((v, j) => { const e = Math.max(0, Math.min(1, (t - m[0] - m[3][j]) / 0.25)); if (!perto(v, e, 0.011)) ruim ||= `${t.toFixed(2)} s: pedaço ${j + 1} com opacidade ${v}, e não ${e.toFixed(2)}`; }); if (i && t - R.o[i - 1][0] > 0.0501) ruim ||= `${t.toFixed(2)} s: o tempo pulou`; });
    ok('frase certa em cada quadro pintado', !ruim, ruim || `${R.o.length} quadros, ${R.M.length} frases`);
    const d = R.dts.sort((x, y) => x - y), med = d[d.length >> 1], p95 = d[Math.floor(d.length * 0.95)];
    ok('cerca de 60 quadros por segundo', med < 18 && p95 < 34, `intervalo do meio ${med.toFixed(1)} ms, 95% até ${p95.toFixed(1)} ms; tocou em ${(R.total / 1000).toFixed(1)} s (a conta dá ${R.dur})`);
    ok('o último quadro é a figura pronta, e o botão vira "Tocar de novo"', R.igual && (await BOT(p)) === 'Tocar de novo');
    // uma vez por visita: outra página e de volta
    const url = p.url(); await p.locator('.fo-bt-ir').click(); await p.waitForFunction((u) => location.href !== u && !window.__cena, url); await p.goBack(); await cenaPronta(p); await p.waitForTimeout(900);
    ok('uma vez por visita: na volta, a figura já está pronta e parada', !(await AND(p)) && (await T(p)) === R.dur && (await BOT(p)) === 'Tocar de novo');
    ok('nenhum erro na página', !erros.length, erros[0]);
  },
  async mao(b) {
    const { p } = await aberta(b), L = await p.evaluate(() => ({ dur: __cena.linha.dur, M: __cena.linha.M.map((m) => ({ ini: m.ini, fim: m.fim, fala: m.fala })) })), [x, y, r] = await meio(p), X0 = r.x + r.width * 0.9;
    // arrastar: do fim até o começo e de volta, com a frase certa em cada passo
    let ruim = '', apagada = '', ts = []; await p.mouse.move(X0, y); await p.mouse.down();
    const passo = async (dx) => { await p.mouse.move(X0 + dx, y); const [t, s, certa, op] = await p.evaluate(() => [__cena.r.t, document.querySelector('.fo-cena-pe p').textContent, __cena.estado(__cena.r.t).fala, document.querySelector('.fo-cena-pe p span').style.opacity === '']); ts.push(t); if (s.replace(/\s/g, ' ').trim() !== certa) ruim ||= `${t}: "${s}"`; if (!op) apagada ||= t.toFixed(2) + ' s'; };
    for (let dx = 0; dx >= -r.width * 0.8; dx -= 12) await passo(dx); const noComeco = ts.at(-1); const m1 = ts.length;
    const volta0 = -r.width * 0.8; for (let dx = volta0; dx <= volta0 + r.width * 0.8; dx += 12) await passo(dx); await p.mouse.up();
    ok('arrastar para trás chega ao começo, e para a frente ao fim', perto(noComeco, 0.25, 1e-6) && ts.at(-1) === L.dur && ts.slice(1, m1).every((t, i) => t <= ts[i]) && ts.slice(m1 + 1).every((t, i) => t >= ts[m1 + i]), `${ts.length} posições, ${noComeco.toFixed(2)} e ${ts.at(-1).toFixed(2)} s`); if (process.env.VE) console.log(ts.map((t) => t.toFixed(2)).join(" "));
    ok('arrastar: a frase certa em cada posição', !ruim, ruim); ok('arrastar: a frase está acesa em cada posição, também no começo', !apagada, apagada);
    // soltar no meio deixa parado; o clique continua; outro clique pausa
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 30, y); await p.mouse.move(x - 160, y); await p.mouse.up(); const t0 = await T(p); await p.waitForTimeout(300);
    ok('soltar no meio: fica parado ali', (await T(p)) === t0 && t0 > 0 && t0 < L.dur && (await BOT(p)) === 'Continuar', t0.toFixed(2) + ' s');
    await p.mouse.click(x, y); await p.waitForTimeout(700); const t1 = await T(p); await p.mouse.click(x, y); const t2 = await T(p); await p.waitForTimeout(300);
    ok('clicar no desenho continua, e clicar de novo pausa', t1 > t0 + 0.4 && (await T(p)) === t2 && !(await AND(p)), `${t0.toFixed(2)} → ${t2.toFixed(2)} s`);
    // botões
    await p.evaluate((t) => __cena.ir(t), L.M[2].ini + 1.2); await p.getByLabel('Passo anterior', { exact: true }).first().click(); const a = await T(p);
    ok('‹ volta ao começo do momento', a >= L.M[2].ini && a < L.M[2].ini + 0.3 && (await AND(p)), `${a.toFixed(2)} s`);
    await p.locator('.fo-cena-pe button').first().click(); const a2 = await T(p); ok('‹ no começo vai ao momento anterior', a2 >= L.M[1].ini && a2 < L.M[1].ini + 0.3, `${a2.toFixed(2)} s`);
    await p.locator('.fo-cena-pe button').last().click(); const a3 = await T(p); ok('› vai ao próximo momento', a3 >= L.M[2].ini && a3 < L.M[2].ini + 0.3); ok('aria-live diz a frase quando o aluno muda de momento', (await p.evaluate(() => document.querySelector('.fo-cena [aria-live]').textContent)) === L.M[2].fala);
    // computador travado por 1,5 s
    const v = await p.evaluate(async () => { const a = __cena.r.t, x = performance.now(); while (performance.now() - x < 1500); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return __cena.r.t - a; });
    ok('travado por 1,5 s, a história não pula', v <= 0.16, `andou ${v.toFixed(2)} s`);
  },
  // um por vez com o "Assistir" do exemplo (que só aparece quando a página abre com movimento)
  async umSo(b) {
    const { p } = await abre(b, rota, tela, tema, { reduz: false }); await cenaPronta(p); const bt = p.locator('.fo-toc-bt'), fim = await p.evaluate(() => __cena.linha.dur);
    if (!(await bt.count())) { console.log('--   esta página não tem "Assistir" no exemplo'); return; }
    await p.waitForFunction(() => __cena.r.t > 0.5); await bt.click(); await p.waitForTimeout(150); ok('começar o "Assistir" encerra a figura (fica pronta)', (await T(p)) === fim && !(await AND(p)) && /Próximo/.test(await bt.textContent()));
    await p.locator('.fo-cena-de').click(); await p.waitForTimeout(150); ok('tocar a figura encerra o "Assistir"', (await bt.textContent()) === 'Assistir' && (await AND(p)) && (await T(p)) < 0.5);
  },
  async teclado(b) {
    const { p } = await aberta(b), L = await p.evaluate(() => ({ dur: __cena.linha.dur, M: __cena.linha.M.map((m) => m.ini) })), pg = () => new URL(p.url()).hash;
    const ini = pg(); await p.locator('.fo-cena>svg').focus(); await p.keyboard.press('ArrowLeft'); const a = await T(p); ok('foco no desenho: ← vai ao momento anterior, sem virar a página', a >= L.M.at(-1) && a < L.M.at(-1) + 0.4 && pg() === ini, a.toFixed(2) + ' s');
    await p.keyboard.press(' '); const t = await T(p); await p.waitForTimeout(250); ok('espaço pausa', (await T(p)) === t && !(await AND(p))); await p.keyboard.press(' '); await p.waitForTimeout(250); ok('espaço continua', (await T(p)) > t);
    await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); const h = await T(p); ok('→ vai ao próximo momento', h >= L.M[1] && h < L.M[1] + 0.4 && pg() === ini); ok('aria-valuetext diz o passo e a frase', /^Passo 2 de \d+: .+/.test(await p.getAttribute('.fo-cena>svg', 'aria-valuetext')));
    await p.keyboard.press('Escape'); ok('Esc deixa a figura pronta e não sai do livro', (await T(p)) === L.dur && pg() === ini);
    await p.locator('.fo-cena-de').focus(); await p.keyboard.press('ArrowLeft'); ok('foco no botão da figura: ← anda nos momentos', (await T(p)) < L.dur && pg() === ini);
    await p.keyboard.press('Escape'); await p.locator('.fo-cena>svg').focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); ok('com a história no fim, → vira a página', pg() !== ini, pg());
    await p.goBack(); await cenaPronta(p); await p.waitForTimeout(200); await p.evaluate(() => { document.activeElement.blur(); __cena.ir(3); }); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); ok('foco fora da figura: → vira a página', pg() !== ini, pg());
  },
  // o Esc com o foco fora da figura, e as teclas do livro com o foco no desenho
  async livro(b) {
    const pg = (p) => new URL(p.url()).hash, anda = async (p) => { await p.evaluate(() => { document.activeElement.blur(); __cena.ir(0); }); await p.locator('.fo-cena-de').click(); await p.waitForTimeout(500); };
    const { p } = await aberta(b), fim = await p.evaluate(() => __cena.linha.dur), ini = pg(p), foco = () => p.evaluate(() => document.activeElement.className?.baseVal ?? document.activeElement.className);
    await anda(p); await p.locator('.fo-esq h1, .fo-esq h2').first().click(); await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok('Esc sem foco na figura deixa ela pronta e não sai do livro', pg(p) === ini && (await T(p)) === fim && !(await AND(p)));
    await anda(p); await p.locator('.lv-bt-vesp').click(); await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('com a lista da véspera aberta, o primeiro Esc fecha a lista e a história segue', pg(p) === ini && !(await p.locator('.lv-vesp-pop').count()) && (await AND(p)));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('o segundo Esc deixa a figura pronta', pg(p) === ini && (await T(p)) === fim);
    for (const [tecla, nome] of [['PageDown', 'Page Down vai ao próximo tópico'], ['Enter', 'Enter segue adiante']]) { const x = await aberta(b), q = x.p; await anda(q); await q.locator('.fo-cena>svg').click(); const parada = !(await AND(q)) && (await q.evaluate(() => document.activeElement.matches('.fo-cena>svg'))); await q.keyboard.press(tecla); await q.waitForTimeout(400); ok(`depois de clicar no desenho, ${nome}`, parada && pg(q) !== ini, pg(q)); await x.c.close(); }
    await anda(p); await p.locator('.fo-cena>svg').click(); await p.keyboard.press('/'); ok('depois de clicar no desenho, "/" leva à busca', (await p.evaluate(() => document.activeElement.type)) === 'search', await foco());
    // na busca, Esc é do campo; fora dela, com a figura pronta, sai do livro
    await p.keyboard.press('Escape'); await p.evaluate((x) => { document.activeElement.blur(); __cena.ir(x); }, fim); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForFunction(() => location.hash === '#/revisao', null, { timeout: 3000 }).catch(() => {}); ok('com a figura pronta, Esc sai do livro', pg(p) === '#/revisao', pg(p));
  },
  async reduzido(b) {
    const { p } = await abre(b, rota, tela, tema); await cenaPronta(p); await p.waitForTimeout(700); const L = await p.evaluate(() => ({ dur: __cena.linha.dur, M: __cena.linha.M.map((m) => m.fala) })), limpo = (s) => s.replace(/\s/g, ' ').trim();
    ok('reduzir movimento: abre pronta e não toca', (await T(p)) === L.dur && !(await AND(p)) && limpo(await FRASE(p)) === L.M.at(-1) && !(await p.locator('.fo-cena-de').count()));
    let bom = true; for (let k = L.M.length - 2; k >= 0; k--) { await p.locator('.fo-cena-pe button').first().click(); await p.waitForTimeout(60); const [t, igual] = await p.evaluate((k) => { const m = __cena.linha.M[k]; return [__cena.r.t, JSON.stringify(__cena.estado(__cena.r.t).E) === JSON.stringify(m.depois)]; }, k); bom &&= igual && !(await AND(p)) && limpo(await FRASE(p)) === L.M[k] && t > 0; }
    ok('reduzir movimento: ‹ mostra o fim de cada momento, parado', bom);
  },
  async carga(b) {
    const { p } = await abre(b, 'M01.1', tela, tema), nome = (id) => new RegExp(`vivas/${id.replace(/\./g, '\\.')}\\.mjs`), [id, q] = rota.split('?p='), arq = id + (+q > 1 ? '-' + q : '');
    await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.route(nome(arq), (r) => r.abort()); await p.evaluate((h) => { location.hash = h; }, `/m/mat/geral/${rota}`); await p.waitForSelector('.fo-cena'); await p.waitForTimeout(2300);
    const s = await p.evaluate(() => ({ des: document.querySelector('.fo-cena>svg>g').innerHTML.length, pe: getComputedStyle(document.querySelector('.fo-cena-pe')).visibility, grab: document.querySelector('.fo-cena>svg').getAttribute('class') }));
    ok('a carga falhou: figura pronta, parada, sem botões', s.des > 100 && s.pe === 'hidden' && !s.grab);
    const c2 = await abre(b, 'M01.1', tela, tema); await c2.p.emulateMedia({ reducedMotion: 'no-preference' }); await c2.p.route(nome(arq), async (r) => { await new Promise((f) => setTimeout(f, 700)); r.continue(); });
    await c2.p.evaluate(() => { window.__v = []; const f = () => { const g = document.querySelector('.fo-cena>svg>g'); if (g) window.__v.push([!!window.__cena, g.innerHTML.length, window.__cena?.r.t ?? -1]); requestAnimationFrame(f); }; f(); });
    await c2.p.evaluate((h) => { location.hash = h; }, `/m/mat/geral/${rota}`); await cenaPronta(c2.p); await c2.p.waitForTimeout(900); const v = await c2.p.evaluate(() => window.__v);
    ok('enquanto a cena carrega, nada de figura pronta que depois pula para o começo', v.some((x) => !x[0]) && v.filter((x) => x[2] < 0).every((x) => x[1] === 0) && v.filter((x) => x[2] >= 0).every((x, i, o) => x[2] < 2 && (!i || x[2] >= o[i - 1][2])), `${v.filter((x) => x[2] < 0).length} quadros vazios antes`);
  },
};
(async () => {
  const b = await navegador(), so = (process.env.SO || '').split(',').filter(Boolean);
  // a prova da fluidez roda sozinha; as outras, juntas
  if (!so.length || so.includes('inteira')) await PROVAS.inteira(b).catch((e) => ok('inteira', false, String(e).slice(0, 400)));
  await Promise.all(Object.keys(PROVAS).filter((n) => n !== 'inteira' && (!so.length || so.includes(n))).map((n) => PROVAS[n](b).catch((e) => ok(n, false, String(e).slice(0, 400)))));
  await b.close(); const r = res.filter((x) => !x).length; console.log(r ? `${r} de ${res.length} RUINS` : `TUDO CERTO (${res.length})`); process.exit(r ? 1 : 0);
})();
