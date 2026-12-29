// Rodada 38: prova das correções da aba Início. Uso: NODE_PATH=$(npm root -g) node t38.cjs corr|reg|vis [filtro]
//   corr: um teste por correção, rodado no arquivo antigo (tem de FALHAR) e no novo (tem de PASSAR)
//   reg:  os caminhos principais no arquivo novo, 0 erro de página e 0 erro no console
//   vis:  fotos da tela parada, antigo x novo, comparadas ponto a ponto (1440x900 e 1280x800)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { PNG } = require('./node_modules/pngjs');
const { poeTema, cl } = require('./estados.cjs');
const RAIZ = 'http://127.0.0.1:8998/';
const VELHO = RAIZ + 'inicio/pro37.html', NOVO = RAIZ + 'inicio/pro38.html';
const parte = process.argv[2] || 'corr', filtro = process.argv[3] || '';
const AXE = fs.readFileSync(path.join(__dirname, 'node_modules/axe-core/axe.min.js'), 'utf8');

let navegador;
// uma tela nova (contexto novo a cada cenário); anota erros de página e do console
async function nova(U, o = {}) {
  const { w = 1440, aluno = 'ativo', jeito = 'a', extra = '', toque = false, calmo = false, init = null, espera = 1800, url = null } = o;
  const ctx = await navegador.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 800 }, ...(toque ? { hasTouch: true, isMobile: true } : {}), ...(calmo ? { reducedMotion: 'reduce' } : {}) });
  const p = await ctx.newPage(); p.erros = []; p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => p.erros.push('pageerror: ' + String(e.stack || e).slice(0, 200)));
  p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) p.erros.push('console: ' + m.text().slice(0, 200)); });
  if (init) await p.addInitScript(init);
  await p.goto(url || `${U}?jeito=${jeito}&aluno=${aluno}${extra}`, { waitUntil: 'load' });
  await p.waitForTimeout(espera);
  p.fecha = () => ctx.close();
  return p;
}
const T = (p, ms) => p.waitForTimeout(ms);
const centro = (p, sel, n = 0) => p.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, n]);
const ativo = (p) => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'BODY'; return (a.id ? '#' + a.id : '') + '.' + String(a.className).trim().split(/\s+/).join('.') + '|' + (a.textContent || '').trim().slice(0, 24) + '|' + (a.getClientRects().length && !a.closest('[inert]') ? 'visivel' : 'ESCONDIDO'); });
const plano = (p) => p.evaluate(() => { const e = window.__plano9.estado(), b = window.__bp.estado(); return { ids: e.plano, feitas: e.feitas, atual: b.atual, prog: b.prog, pausado: b.pausado, rota: window.__rota14() }; });
const rolaAte = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); }, sel);

/* =========================== um teste por correção: devolve true quando o defeito NÃO existe =========================== */
const C = {};

C['C1 "x" inteiro e clicável com 1, 2, 3 e 4 tarefas (1440 e 1280)'] = async (U) => {
  const det = [];
  for (const w of [1440, 1280]) for (const n of [1, 2, 3, 4]) {
    const p = await nova(U, { w }); const mats = [['mat', 0], ['qui', 1], ['bio', 2], ['fis', 0]].slice(0, n);
    for (const [m, i] of mats) await poeTema(p, m, i); await T(p, 1200);
    const g = await p.evaluate(() => { const c = document.querySelector('.bp-p[aria-current="true"]'), x = c.querySelector('.bp-tira9'), r = x.getBoundingClientRect(), k = c.getBoundingClientRect();
      const dentro = r.left >= k.left - .5 && r.right <= k.right + .5 && r.top >= k.top - .5 && r.bottom <= k.bottom + .5, em = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const t = c.querySelector('.bp-tit'), rg = document.createRange(); rg.selectNodeContents(t); const tr = rg.getBoundingClientRect();
      return { dentro, alvo: !!em && (em === x || x.contains(em)), cx: r.left + r.width / 2, cy: r.top + r.height / 2, titCortado: tr.right > k.right - 1 || t.getBoundingClientRect().right > k.right, cantoDir: Math.round(k.right - r.right), cantoTopo: Math.round(r.top - k.top) }; });
    // foco no "x" pelo teclado não rola o miolo do cartão
    await p.evaluate(() => document.querySelector('.bp-p[aria-current="true"] .bp-tira9').focus()); await T(p, 150);
    const rolou = await p.evaluate(() => document.querySelector('.bp-p[aria-current="true"]').scrollLeft);
    // clique de mouse de verdade no meio do "x": a tarefa sai do plano
    await p.mouse.click(g.cx, g.cy); await T(p, 500);
    const sobrou = (await p.evaluate(() => window.__plano9.estado().plano.length));
    const ok = g.dentro && g.alvo && !g.titCortado && rolou === 0 && sobrou === n - 1;
    det.push(`${w}/${n}t:${ok ? 'ok' : 'FALHA'}(dentro=${g.dentro},alvo=${g.alvo},tit=${g.titCortado ? 'cortado' : 'ok'},rolou=${rolou},ficaram=${sobrou},canto=${g.cantoDir}x${g.cantoTopo})`);
    await p.fecha();
  }
  return { ok: det.every((d) => /:ok/.test(d)), det: det.join(' ') };
};

C['C2 "Marcar como feita" não rouba o foco 1,5 s depois'] = async (U) => {
  const det = [];
  for (const calmo of [false, true]) {
    const p = await nova(U, { calmo }); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 900);
    const a0 = (await plano(p)).atual; await p.click('.bp-p[aria-current="true"] .pz-feito'); await T(p, calmo ? 0 : 150);
    if (calmo) { // no modo calmo a troca é imediata: o foco só pode acompanhar porque ainda está no botão clicado
      await T(p, 300); det.push('calmo:' + (/pz-feito/.test(await ativo(p)) ? 'ok' : 'FALHA ' + await ativo(p))); await p.fecha(); continue; }
    await p.click('.mt17-muda'); await T(p, 250); await p.click('#mt19-campo'); await p.keyboard.type('1'); await T(p, 1900); await p.keyboard.type('20');
    const v = await p.evaluate(() => (document.querySelector('#mt19-campo') || {}).value), f = await ativo(p), e = await plano(p);
    det.push(`campo="${v}" foco=${f.split('|')[0]} cartão ${a0}→${e.atual}`);
    if (!(v === '120' && /mt19-campo/.test(f) && e.atual !== a0)) det.push('FALHA');
    // e quando o foco continua no botão clicado, ele acompanha a troca
    const p2 = await nova(U); await poeTema(p2, 'mat', 0); await poeTema(p2, 'qui', 1); await T(p2, 900);
    await p2.click('.bp-p[aria-current="true"] .pz-feito'); await T(p2, 2100);
    const f2 = await ativo(p2); det.push('fica no botão:' + (/pz-feito/.test(f2) && /visivel/.test(f2) ? 'ok' : 'FALHA ' + f2));
    await p.fecha(); await p2.fecha();
  }
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join(' ') };
};

C['C3 toque duplo não aperta o botão que acabou de aparecer'] = async (U) => {
  const det = []; const duplo = async (p, sel, n = 0, ms = 120) => { await p.evaluate(([s, n]) => document.querySelectorAll(s)[n].scrollIntoView({ block: 'center' }), [sel, n]); await T(p, 250); const c = await centro(p, sel, n); await p.mouse.click(c[0], c[1]); await T(p, ms); await p.mouse.click(c[0], c[1]); await T(p, 700); };
  for (const w of [1440, 1280]) {
    let p = await nova(U, { w });
    let e;
    for (const m of ['bio', 'ing']) { await duplo(p, `.s9-m[data-mat="${m}"]`); e = await plano(p); const temas = await p.evaluate(() => document.querySelectorAll('.s9-t').length); det.push(`${w} matéria→tema (${m}):${e.ids.length === 0 && temas > 3 ? 'ok' : 'FALHA entrou ' + e.ids}`); await p.fecha(); p = await nova(U, { w }); }
    await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 1000);
    // o dedo raramente acerta o meio: toque na metade esquerda do "x" (o "x" da tarefa seguinte aparece 31 px à esquerda)
    { const c = await centro(p, '.bp-p[aria-current="true"] .bp-tira9'); await p.mouse.click(c[0] - 14, c[1]); await T(p, 200); await p.mouse.click(c[0] - 14, c[1]); await T(p, 700); }
    e = await plano(p); det.push(`"x" com 2:${e.ids.length === 1 ? 'ok' : 'FALHA sobrou ' + e.ids.length}`);
    await rolaAte(p, '.fl15'); await T(p, 300); await duplo(p, '.fl15', 0, 200); det.push(`Flashcards:${(await p.evaluate(() => window.__rota14())) === 'flashcards' ? 'ok' : 'FALHA rota ' + await p.evaluate(() => window.__rota14())}`);
    await p.fecha(); p = await nova(U, { w });
    await duplo(p, '#pz-data-bt', 0, 200); let s = await p.evaluate(() => ({ aberto: !document.querySelector('#pz-data-form').hidden, erro: (document.querySelector('.erro28') || {}).hidden === false }));
    det.push(`"Informar a data":${s.aberto && !s.erro ? 'ok' : 'FALHA ' + JSON.stringify(s)}`);
    await duplo(p, '#pz-data-cancela', 0, 200); s = await p.evaluate(() => document.querySelector('#pz-data-form').hidden); det.push(`Cancelar da data:${s ? 'ok' : 'FALHA reabriu'}`);
    await rolaAte(p, '.m15'); await T(p, 300);
    await duplo(p, '.mt17-muda', 0, 200); s = await p.evaluate(() => !!document.querySelector('.mt17-cancela')); det.push(`Mudar:${s ? 'ok' : 'FALHA fechou'}`);
    // o 1º toque nunca é barrado, e um 2º toque depois de 400 ms vale
    await p.fecha(); p = await nova(U, { w });
    await rolaAte(p, '.s9-m[data-mat="bio"]'); await T(p, 250); const c = await centro(p, '.s9-m[data-mat="bio"]'); await p.mouse.click(c[0], c[1]); await T(p, 450); const temTemas = await p.evaluate(() => document.querySelectorAll('.s9-t').length > 3);
    await p.mouse.click(c[0], c[1]); await T(p, 600); e = await plano(p); det.push(`sem pressa vale:${temTemas && e.ids.length === 1 ? 'ok' : 'FALHA'}`);
    await p.fecha();
    // o mesmo botão redesenhado no mesmo lugar aceita toques seguidos (passar de questão três vezes, sem esperar)
    p = await nova(U, { w }); await p.click('.c33-vai'); await T(p, 500); for (let i = 0; i < 3; i++) await p.click('.sim36-bt'); await T(p, 300);
    const onde = await p.evaluate(() => document.querySelector('.sim36-onde').textContent); det.push(`três toques seguidos em "Passar para a questão":${/questão 10 de 18/.test(onde) ? 'ok' : 'FALHA ' + onde}`);
    await p.fecha();
  }
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join(' ') };
};

// o toque de verdade do navegador (dedo que fica na tela), pelo protocolo do Chrome
const dedo = async (p) => { const s = await p.context().newCDPSession(p); return { desce: (x, y) => s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }), sobe: () => s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }; };

C['C4a dedo na fileira zera a contagem e segura a passagem'] = async (U) => {
  const p = await nova(U, { toque: true }); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await p.evaluate(() => document.activeElement.blur()); await T(p, 3000);
  const antes = (await plano(p)).prog, d = await dedo(p), c = await centro(p, '.bp-p[aria-current="true"] .bp-tit');
  await d.desce(c[0], c[1]); await T(p, 300); const a = (await plano(p)).prog; await T(p, 1500); const b = (await plano(p)).prog;
  await d.sobe(); await T(p, 1500); const dps = (await plano(p)).prog;
  await p.fecha();
  return { ok: antes > .1 && a === 0 && b === 0 && dps > .05 && dps < .3, det: `antes=${antes.toFixed(2)} com o dedo=${a.toFixed(2)}/${b.toFixed(2)} depois de soltar=${dps.toFixed(2)}` };
};

C['C4b toque logo depois da troca automática não aciona a tarefa errada'] = async (U) => {
  const det = [];
  for (const atraso of [150, 500]) {
    const p = await nova(U, { toque: true }); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await p.evaluate(() => document.activeElement.blur()); await T(p, 600);
    const a0 = (await plano(p)).atual;
    await p.waitForFunction((a) => window.__bp.estado().atual !== a, a0, { timeout: 20000, polling: 30 });
    await T(p, atraso);
    const antes = await plano(p), c = await centro(p, '.bp-p[aria-current="true"] .pz-tecla-g');
    await p.touchscreen.tap(c[0], c[1]); await T(p, 500);
    const dps = await plano(p), mudou = antes.rota !== dps.rota || antes.atual !== dps.atual || antes.feitas.join() !== dps.feitas.join();
    det.push(`${atraso} ms depois: ${mudou ? 'ACIONOU (rota ' + dps.rota + ', cartão ' + dps.atual + ', feitas ' + dps.feitas + ')' : 'ignorado'}`);
    if (mudou) det.push('FALHA');
    if (atraso === 150 && !mudou) { // passada a janela, o toque vale
      await T(p, 500); const c2 = await centro(p, '.bp-p[aria-current="true"] .pz-tecla-g'); await p.touchscreen.tap(c2[0], c2[1]); await T(p, 500);
      const r = (await plano(p)).rota; det.push('depois da janela: ' + (/^q\//.test(r) ? 'vale' : 'FALHA não abriu')); }
    await p.fecha();
  }
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C4c passagem parada com o Início escondido (tela de destino aberta)'] = async (U) => {
  const p = await nova(U); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 800);
  await p.click('.bp-p[aria-current="true"] .pz-tecla-g'); await T(p, 400); const a = await plano(p);
  await T(p, 11500); const b = await plano(p);
  await p.click('.t28-volta'); await T(p, 400); const f = await ativo(p);
  await p.fecha();
  return { ok: /^q\//.test(a.rota) && a.atual === b.atual && Math.abs(a.prog - b.prog) < .02 && /pz-tecla-g/.test(f) && /visivel/.test(f), det: `cartão ${a.atual}→${b.atual}, contagem ${a.prog.toFixed(2)}→${b.prog.toFixed(2)}, foco na volta: ${f}` };
};

C['C4d "reduzir movimento" ligado com a tela aberta pausa a passagem'] = async (U) => {
  const p = await nova(U); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 800);
  const a = await plano(p); await p.emulateMedia({ reducedMotion: 'reduce' }); await T(p, 600); const b = await plano(p);
  const bt = await p.evaluate(() => document.querySelector('.op-pausa').getAttribute('aria-pressed'));
  // abrindo já com "reduzir movimento", começa pausada (isso já era assim)
  const p2 = await nova(U, { calmo: true }); await poeTema(p2, 'mat', 0); await poeTema(p2, 'qui', 1); await T(p2, 500); const c = await plano(p2);
  await p.fecha(); await p2.fecha();
  return { ok: !a.pausado && b.pausado && bt === 'true' && c.pausado, det: `antes pausado=${a.pausado}; depois de ligar=${b.pausado} (botão ${bt}); abrindo já ligado=${c.pausado}` };
};

C['C5a foco volta para o botão de onde o aluno saiu'] = async (U) => {
  const det = []; const volta = async (p) => { await T(p, 500); await p.click('.t28-volta'); await T(p, 400); return ativo(p); };
  let p = await nova(U); await p.click('.c33-vai'); let f = await volta(p); det.push('Continuar:' + (/c33-vai/.test(f) && /visivel/.test(f) ? 'ok' : 'FALHA ' + f)); await p.fecha();
  p = await nova(U); await p.click('.busca-btn'); await p.keyboard.type('gene'); await T(p, 300); await p.keyboard.press('Enter'); f = await volta(p); det.push('busca do topo:' + (/busca-btn/.test(f) ? 'ok' : 'FALHA ' + f)); await p.fecha();
  p = await nova(U); await p.click('.lado a[href="#/flashcards"]'); f = await volta(p); det.push('menu lateral:' + (/item-nav/.test(f) && /Flashcards/.test(f) ? 'ok' : 'FALHA ' + f)); await p.fecha();
  p = await nova(U, { aluno: 'novo' }); await p.click('#sp18-campo'); await p.keyboard.type('UFRGS'); await T(p, 300); await p.keyboard.press('Enter'); await T(p, 600);
  await p.evaluate(() => [...document.querySelectorAll('.ac28')].find((b) => b.textContent === 'Simulado').setAttribute('data-t38', '1')); await p.click('[data-t38]'); f = await volta(p);
  det.push('"Simulado" de prova sem simulado:' + (/ac28/.test(f) && /Simulado/.test(f) ? 'ok' : 'FALHA ' + f)); await p.fecha();
  // o botão guardado ficou escondido (o cartão do plano mudou enquanto a tela de destino estava aberta): vai para o botão principal do cartão aberto
  p = await nova(U); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 800); await p.click('.bp-p[aria-current="true"] .pz-tecla-g'); await T(p, 300);
  await p.evaluate(() => window.__bp.vai(0, false)); f = await volta(p); det.push('botão guardado escondido:' + (/pz-tecla-g/.test(f) && /visivel/.test(f) ? 'ok' : 'FALHA ' + f)); await p.fecha();
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C5b Esc e Tab no "Meu perfil" e na lista do "+"'] = async (U) => {
  const det = []; let p = await nova(U);
  await p.click('.perfil-chip'); await T(p, 200); await p.keyboard.press('Escape'); await T(p, 200); let f = await ativo(p); det.push('Esc no perfil:' + (/perfil-chip/.test(f) ? 'ok' : 'FALHA ' + f));
  await p.click('.in2-aba.mais'); await T(p, 200); await p.keyboard.press('Escape'); await T(p, 200); f = await ativo(p); det.push('Esc no "+":' + (/in2-aba\.mais/.test(f) ? 'ok' : 'FALHA ' + f));
  await p.click('.perfil-chip'); await T(p, 200); await p.keyboard.press('Tab'); await T(p, 200); f = await ativo(p); let ab = await p.evaluate(() => !!document.querySelector('.pp14'));
  det.push('Tab para fora do perfil:' + (!ab && f !== 'BODY' ? 'ok' : `FALHA painel ${ab ? 'aberto' : 'fechado'}, foco ${f}`));
  await p.click('.in2-aba.mais'); await T(p, 200); for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); await T(p, 200); f = await ativo(p); ab = await p.evaluate(() => !!document.querySelector('.pr14'));
  det.push('Tab para fora do "+":' + (!ab && f !== 'BODY' ? 'ok' : `FALHA lista ${ab ? 'aberta' : 'fechada'}, foco ${f}`));
  await p.click('.in2-aba.mais'); await T(p, 200); await p.keyboard.press('Shift+Tab'); await T(p, 200); f = await ativo(p); ab = await p.evaluate(() => !!document.querySelector('.pr14'));
  det.push('Shift+Tab para fora do "+":' + (!ab && /in2-aba\.mais/.test(f) ? 'ok' : `FALHA lista ${ab ? 'aberta' : 'fechada'}, foco ${f}`));
  await p.fecha(); return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C5c 1º acesso: prova escolhida pelo teclado deixa o foco num alvo visível'] = async (U) => {
  const det = [];
  for (const prova of ['ENEM', 'Unesp', 'UFPR', 'Fuvest']) {
    const p = await nova(U, { aluno: 'novo' }); await p.focus(`.sp17-lista button[data-prova="${prova}"]`); await p.keyboard.press('Enter'); await T(p, 600);
    const f = await ativo(p); det.push(prova + ':' + (f !== 'BODY' && /visivel/.test(f) ? 'ok ' + f.split('|')[1] : 'FALHA ' + f)); await p.fecha();
  }
  const p = await nova(U, { aluno: 'novo' }); await p.click('#sp18-campo'); await p.keyboard.type('ufrgs'); await T(p, 300); await p.keyboard.press('Enter'); await T(p, 600);
  const f = await ativo(p); det.push('busca UFRGS:' + (f !== 'BODY' && /visivel/.test(f) ? 'ok ' + f.split('|')[1] : 'FALHA ' + f)); await p.fecha();
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C5d abas das provas: setas, Home e End; painel com o nome da aba escolhida'] = async (U) => {
  const p = await nova(U); const det = [];
  for (const n of ['ENEM', 'Fuvest']) { await p.click('.in2-aba.mais'); await T(p, 200); await p.evaluate((n) => [...document.querySelectorAll('.pr14 button')].find((b) => b.textContent === n).click(), n); await T(p, 500); }
  const le = () => p.evaluate(() => { const on = document.querySelector('.in2-aba[aria-selected="true"]'), a = document.activeElement, pn = document.querySelector('#in2-ingresso'); return { on: on.textContent, foco: a.textContent, rot: pn.getAttribute('aria-labelledby'), idOn: on.id, h1: pn.querySelector('h1').textContent, ids: [...document.querySelectorAll('.in2-abas-l .in2-aba')].map((b) => b.id || '(sem id)').join(',') }; });
  await p.focus('.in2-aba[aria-selected="true"]'); let s = await le(); det.push('ids:' + (!/sem id/.test(s.ids) && s.rot === s.idOn ? 'ok' : 'FALHA ' + JSON.stringify(s)));
  for (const [tecla, quer] of [['ArrowLeft', 'ENEM'], ['ArrowLeft', 'Unesp'], ['ArrowLeft', 'Fuvest'], ['ArrowRight', 'Unesp'], ['End', 'Fuvest'], ['Home', 'Unesp']]) {
    await p.keyboard.press(tecla); await T(p, 350); s = await le();
    det.push(`${tecla}→${quer}:` + (s.on === quer && s.foco === quer && s.h1 === quer && s.rot === s.idOn && s.idOn ? 'ok' : 'FALHA ' + JSON.stringify(s)));
  }
  await p.fecha(); return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C5e "Meu perfil": Espaço abre o painel e não rola a página'] = async (U) => {
  const p = await nova(U); await p.focus('.perfil-chip'); await p.keyboard.press('Space'); await T(p, 400);
  const s = await p.evaluate(() => ({ painel: !!document.querySelector('.pp14'), y: scrollY, papel: document.querySelector('.perfil-chip').getAttribute('role'), exp: document.querySelector('.perfil-chip').getAttribute('aria-expanded') }));
  await p.keyboard.press('Escape'); await T(p, 200); await p.keyboard.press('Enter'); await T(p, 300); const enter = await p.evaluate(() => !!document.querySelector('.pp14'));
  await p.fecha(); return { ok: s.painel && s.y === 0 && s.papel === 'button' && s.exp === 'true' && enter, det: JSON.stringify(s) + ' Enter abre=' + enter };
};

C['C6 data informada vale só para a prova em que foi informada'] = async (U) => {
  const p = await nova(U); const le = () => p.evaluate(() => document.querySelector('#pz-data').innerText.replace(/\s+/g, ' ').trim().slice(0, 90));
  await p.click('#pz-data-bt'); await p.fill('#pz-data-campo', '2027-11-07'); await p.keyboard.press('Enter'); await T(p, 400); const unesp = await le();
  for (const n of ['ENEM', 'Fuvest']) { await p.click('.in2-aba.mais'); await T(p, 200); await p.evaluate((n) => [...document.querySelectorAll('.pr14 button')].find((b) => b.textContent === n).click(), n); await T(p, 500); }
  const fuvest = await le(); await p.evaluate(() => [...document.querySelectorAll('.in2-abas-l .in2-aba')].find((b) => b.textContent === 'ENEM').click()); await T(p, 400); const enem = await le();
  await p.click('#pz-data-bt'); await p.fill('#pz-data-campo', '2027-11-14'); await p.keyboard.press('Enter'); await T(p, 400); const enem2 = await le();
  await p.evaluate(() => document.querySelector('#in2-aba-unesp').click()); await T(p, 400); const unesp2 = await le();
  await p.evaluate(() => [...document.querySelectorAll('.in2-abas-l .in2-aba')].find((b) => b.textContent === 'ENEM').click()); await T(p, 400); const enem3 = await le();
  await p.fecha();
  const ok = /7 de novembro de 2027/.test(unesp) && /a definir/.test(fuvest) && !/novembro/.test(fuvest) && /a definir/.test(enem) && /14 de novembro/.test(enem2) && unesp2 === unesp && enem3 === enem2;
  return { ok, det: `Unesp="${unesp}" | Fuvest="${fuvest}" | ENEM="${enem}" | ENEM com data="${enem2}" | de volta à Unesp="${unesp2}"` };
};

C['C7 busca do topo acha provas e abas'] = async (U) => {
  const p = await nova(U); const det = [];
  const QUER = { enem: /^de\/ENEM\/sim\//, fuvest: /^de\/Fuvest\/sim\//, 'enem 2024': /^de\/ENEM\/sim\/2024$/, flashcards: /^flashcards$/, flashcard: /^flashcards$/, 'revisão': /^revisao$/, revisao: /^revisao$/, 'revisão do dia': /^q\/rev$/, simulados: /^simulados$/, simulado: /^simulados$/, 'estatísticas': /^estatisticas$/, 'configurações': /^config$/, unesp: /^sim\//, 'matemática': /^m\/mat$/, mendel: /^q\/|^t\// };
  await p.click('.busca-btn'); await T(p, 200);
  for (const [q, re] of Object.entries(QUER)) {
    await p.fill('.b14 input', q); await T(p, 150);
    const r = await p.evaluate(() => [...document.querySelectorAll('.b14-res button')].map((b) => b.dataset.vai));
    det.push(q + ':' + (r.some((x) => re.test(x)) ? 'ok(' + r.length + ')' : 'FALHA ' + (r.length ? r.slice(0, 3).join(',') : 'Nada encontrado')));
  }
  // o resultado de outra prova abre o destino dela, sem trocar a prova da tela
  await p.fill('.b14 input', 'enem 2024'); await T(p, 200); await p.keyboard.press('Enter'); await T(p, 500);
  const s = await p.evaluate(() => ({ t: (document.querySelector('.t28') || {}).innerText || '', prova: window.__d28.prova, abas: document.querySelectorAll('.in2-abas-l .in2-aba').length }));
  det.push('abre ENEM 2024:' + (/ENEM 2024/.test(s.t) && /enem-2024/.test(s.t) && s.prova === 'Unesp' && s.abas === 1 ? 'ok' : 'FALHA ' + JSON.stringify(s).slice(0, 200)));
  await p.fecha(); return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C8 textos da meta no singular e campo "Outro" sem consertar o número'] = async (U) => {
  const det = []; let p = await nova(U); await rolaAte(p, '.m15');
  const define = async (n) => { await p.click('.mt17-muda'); await T(p, 250); await p.fill('#mt19-campo', String(n)); await p.click('.mt19-ok'); await T(p, 400); return p.evaluate(() => ({ total: document.querySelector('.m15 .mp-total').innerText.replace(/\s+/g, ' ').trim(), frase: document.querySelector('.m15-frase').innerText.trim(), aviso: document.querySelector('.m15 [role=status]').textContent })); };
  let s = await define(1); det.push('meta 1:' + (/92 de 1 questão$/.test(s.total) && s.aviso === 'Meta de 1 questão por semana.' ? 'ok' : 'FALHA ' + JSON.stringify(s)));
  s = await define(93); det.push('falta 1:' + (s.frase === 'Falta 1: 1 por dia até domingo.' ? 'ok' : 'FALHA "' + s.frase + '"'));
  s = await define(150); det.push('150 igual a antes:' + (s.total === '92 de 150 questões' && s.frase === 'Faltam 58: uns 20 por dia até domingo.' ? 'ok' : 'FALHA ' + JSON.stringify(s)));
  await p.click('.mt17-muda'); await T(p, 250);
  for (const [txt, quer] of [['1000', true], ['1.5', true], ['-5', true], ['0', true], ['', true], ['150', false], ['7', false]]) {
    await p.click('#mt19-campo'); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); if (txt) await p.keyboard.type(txt); await T(p, 100);
    const r = await p.evaluate(() => ({ v: document.querySelector('#mt19-campo').value, des: document.querySelector('.mt19-ok').disabled }));
    det.push(`"${txt}"→"${r.v}" ${r.des ? 'desligado' : 'ligado'}:` + (r.v === txt && r.des === quer ? 'ok' : 'FALHA'));
  }
  await p.fecha(); p = await nova(U, { aluno: 'novo' }); await rolaAte(p, '.m15'); await p.fill('#mt19-campo', '1'); await p.click('.mt19-ok'); await T(p, 400);
  s = await p.evaluate(() => ({ total: document.querySelector('.m15 .mp-total').innerText.replace(/\s+/g, ' ').trim(), frase: document.querySelector('.m15-frase').innerText.trim() }));
  det.push('novo, meta 1:' + (s.total === '0 de 1 questão' && s.frase === 'Dá 1 por dia.' ? 'ok' : 'FALHA ' + JSON.stringify(s)));
  await p.fecha(); return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C9 Esc fecha o campo da data e as opções de "Mudar"'] = async (U) => {
  let p = await nova(U); const det = [];
  await p.click('#pz-data-bt'); await T(p, 200); await p.keyboard.press('Escape'); await T(p, 200);
  let s = await p.evaluate(() => document.querySelector('#pz-data-form').hidden), f = await ativo(p); det.push('data:' + (s && /pz-data-bt/.test(f) ? 'ok' : `FALHA fechado=${s} foco=${f}`));
  await p.fecha(); p = await nova(U);
  await rolaAte(p, '.m15'); await p.click('.mt17-muda'); await T(p, 250); await p.keyboard.press('Escape'); await T(p, 250);
  s = await p.evaluate(() => !document.querySelector('.mt17-ops')); f = await ativo(p); det.push('meta:' + (s && /mt17-muda/.test(f) ? 'ok' : `FALHA fechado=${s} foco=${f}`));
  await p.fecha(); p = await nova(U); await rolaAte(p, '.m15');
  await p.click('.mt17-muda'); await T(p, 250); await p.click('#mt19-campo'); await p.keyboard.type('33'); await p.keyboard.press('Escape'); await T(p, 250);
  s = await p.evaluate(() => !document.querySelector('.mt17-ops') && /de 150/.test(document.querySelector('.m15 .mp-total').innerText)); det.push('meta, do campo:' + (s ? 'ok' : 'FALHA'));
  await p.fecha(); return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C10 ?op=a, ?op=c e ?tela=simulados sem erro de página'] = async (U) => {
  const det = [];
  for (const x of ['&op=a', '&op=c', '&tela=simulados', '&op=b']) {
    const p = await nova(U, { extra: x }); const s = await p.evaluate(() => ({ plano: !!document.querySelector('.op .bp'), meta: !!document.querySelector('.m15'), rota: window.__rota14 && window.__rota14() }));
    det.push(`${x.slice(1)}: ${p.erros.length} erro(s), tela ${s.plano && s.meta ? 'inteira' : 'VAZIA'}` + (p.erros.length || !s.plano || !s.meta ? ' FALHA' : '')); await p.fecha();
  }
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C11 pista sem botões dentro de imagem (axe nested-interactive)'] = async (U) => {
  const p = await nova(U); await rolaAte(p, '.pv'); await T(p, 6000); await p.evaluate(AXE);
  const r = await p.evaluate(async () => { const x = await window.axe.run(document, { runOnly: ['nested-interactive'] }); const j = document.querySelector('.pv-janela'); return { n: x.violations.reduce((s, v) => s + v.nodes.length, 0), papel: j.getAttribute('role'), nome: (j.getAttribute('aria-label') || '').slice(0, 40), band: document.querySelectorAll('.pf.res[tabindex="0"]').length }; });
  await p.fecha(); return { ok: r.n === 0 && r.papel === 'group' && /^Pista de corrida/.test(r.nome) && r.band > 0, det: JSON.stringify(r) };
};

C['C12 busca do topo aberta trava o resto da página'] = async (U) => {
  const p = await nova(U); await p.click('.busca-btn'); await T(p, 250);
  const a = await p.evaluate(() => ({ casca: !!document.querySelector('.casca').closest('[inert]'), busca: !!document.querySelector('.b14').closest('[inert]'), foco: document.activeElement.tagName }));
  await p.keyboard.press('Escape'); await T(p, 250); const b = await p.evaluate(() => ({ casca: !!document.querySelector('.casca').closest('[inert]'), sobra: document.querySelectorAll('[inert][data-inerte38]').length })), f = await ativo(p);
  // abrir um resultado também destrava
  await p.click('.busca-btn'); await T(p, 200); await p.keyboard.type('gene'); await T(p, 200); await p.keyboard.press('Enter'); await T(p, 400); const c = await p.evaluate(() => !!document.querySelector('.casca').closest('[inert]'));
  // com a busca aberta, o Tab não sai dela
  await p.evaluate(() => window.vai14('')); await T(p, 300); await p.click('.busca-btn'); await T(p, 200); const fora = []; for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); fora.push(await p.evaluate(() => !!document.activeElement.closest('.b14') || document.activeElement === document.body)); }
  await p.fecha(); return { ok: a.casca === true && !a.busca && a.foco === 'INPUT' && b.casca === false && /busca-btn/.test(f) && c === false && fora.every(Boolean), det: `aberta: página travada=${a.casca}; fechada: travada=${b.casca}, foco ${f.split('|')[0]}; depois de abrir um resultado: travada=${c}; 4 passos de Tab ficam na busca: ${fora.join()}` };
};

C['C13 estatísticas: o menu lateral não herda "Voltar às estatísticas"'] = async (U) => {
  const p = await nova(U); await rolaAte(p, '.pv-todos'); await p.click('.pv-todos'); await T(p, 2500);
  await p.click('.lado a[href="#/simulados"]'); await T(p, 500); const menu = await p.evaluate(() => document.querySelector('.t28-volta').textContent.trim());
  if (menu !== 'Voltar ao Início') { await p.fecha(); return { ok: false, det: `aberta pelo menu lateral, a tela "Simulados" mostra o botão "${menu}"` }; }
  await p.click('.t28-volta'); await T(p, 500); const r1 = await p.evaluate(() => window.__rota14());
  // o caminho certo continua: da pista das estatísticas para um resultado, o botão volta para as estatísticas
  await rolaAte(p, '.pv-todos'); await p.click('.pv-todos'); await T(p, 2500); await p.evaluate(() => document.querySelector('.bf30').click()); await T(p, 500);
  const band = await p.evaluate(() => document.querySelector('.t28-volta').textContent.trim());
  await p.fecha(); return { ok: menu === 'Voltar ao Início' && r1 === '' && band === 'Voltar às estatísticas', det: `pelo menu: "${menu}" (volta para "${r1 || 'Início'}"); pela bandeira: "${band}"` };
};

// conta os quadros pedidos pelo laço do plano e os relógios de 1,2 s
const CONTA = () => {
  window.__q = 0; window.__rel = new Map();
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => { if (/DUR9/.test(String(f))) window.__q++; return raf(f); };
  const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window);
  window.setInterval = (f, ms, ...r) => { const id = si(f, ms, ...r); if (ms === 1200) window.__rel.set(id, 1); return id; };
  window.clearInterval = (id) => { window.__rel.delete(id); return ci(id); };
};
C['C14 laços parados: plano pausado, fora da tela e com o Início escondido; bandeiras só com a pista na tela'] = async (U) => {
  const p = await nova(U, { init: CONTA }); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await p.evaluate(() => document.activeElement.blur()); await p.mouse.move(5, 5); await T(p, 800);
  const em1s = async () => { const a = await p.evaluate(() => window.__q); await T(p, 1000); return (await p.evaluate(() => window.__q)) - a; };
  const det = []; const andando = await em1s(); const rel0 = await p.evaluate(() => window.__rel.size);
  await p.click('.op-pausa'); await T(p, 200); await p.mouse.move(5, 5); const pausado = await em1s(); await p.click('.op-pausa'); await p.mouse.move(5, 5); await T(p, 300); const voltou = await em1s();
  // janela mais baixa para o plano sair inteiro da tela ao rolar até o fim
  await p.setViewportSize({ width: 1440, height: 560 }); await T(p, 300); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await T(p, 700);
  const saiu = await p.evaluate(() => document.querySelector('.bp-fila').getBoundingClientRect().bottom < 0); const fora = await em1s();
  await p.evaluate(() => scrollTo(0, 0)); await p.setViewportSize({ width: 1440, height: 900 }); await T(p, 700); const dentro = await em1s(); const relTopo = await p.evaluate(() => window.__rel.size);
  const pr0 = (await plano(p)).prog; await p.evaluate(() => window.vai14('flashcards')); await T(p, 400); const destino = await em1s(); await p.evaluate(() => window.vai14('')); await T(p, 500); const dps = await em1s();
  await rolaAte(p, '.pv'); await T(p, 7000); const relPista = await p.evaluate(() => window.__rel.size); const band = await p.evaluate(() => [document.querySelectorAll('.pf.res').length, document.querySelectorAll('.pf.res[tabindex="0"]').length]);
  await p.fecha();
  det.push(`quadros por segundo do laço do plano: andando ${andando}, pausado ${pausado}, de volta ${voltou}, plano fora da tela ${fora}, de volta ${dentro}, tela de destino aberta ${destino}, de volta ${dps}`);
  det.push(`relógios de 1,2 s: no alto da página ${rel0}/${relTopo}, com a pista na tela ${relPista}; bandeiras com teclado ${band[1]} de ${band[0]}`);
  return { ok: saiu && andando > 20 && pausado === 0 && voltou > 20 && fora === 0 && dentro > 10 && destino === 0 && dps > 10 && rel0 === 0 && relTopo === 0 && relPista === 1 && band[0] > 0 && band[0] === band[1], det: det.join('; ') };
};

C['C15 "Continue de onde parou": um quadro não muda o outro'] = async (U) => {
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  const src = U + '?jeito=a&aluno=ativo';
  await p.route('**/__dois38.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><title>dois quadros</title><iframe id="qa" src="${src}" width="700" height="800"></iframe><iframe id="qb" src="${src}" width="700" height="800"></iframe>` }));
  await p.goto(RAIZ + '__dois38.html'); await T(p, 4000);
  const quadro = async (id) => { const h = await p.$('#' + id); return h.contentFrame(); };
  let A = await quadro('qa'), B = await quadro('qb');
  await A.evaluate(() => window.mostraOnde36(2)); await T(p, 300);
  await B.evaluate(() => location.reload()); await T(p, 3500); B = await quadro('qb');
  const b = await B.evaluate(() => window.__onde36().cartao);
  await A.evaluate(() => location.reload()); await T(p, 3500); A = await quadro('qa'); const a = await A.evaluate(() => window.__onde36().cartao);
  const chaves = await A.evaluate(() => Object.keys(sessionStorage).filter((k) => /onde36/.test(k)));
  // sozinha (fora de quadro) continua guardando
  const s = await ctx.newPage(); await s.goto(src); await T(s, 1800); await s.evaluate(() => window.mostraOnde36(3)); await s.reload(); await T(s, 2000); const so = await s.evaluate(() => window.__onde36().cartao);
  await ctx.close();
  return { ok: b === 'q/cont' && a === 'q/qui|Q04.3' && so === 'q/his|H04.2', det: `quadro A mudou para Química; quadro B recarregado mostra ${b}; quadro A recarregado mostra ${a}; sozinha recarregada mostra ${so}; chaves: ${chaves.join(' , ')}` };
};

C['C16a botões que afundavam de estalo agora têm transição'] = async (U) => {
  const det = []; const tr = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return 'SEM ' + s; const c = getComputedStyle(e); return c.transitionProperty + ' / ' + c.transitionDuration; }, sel);
  let p = await nova(U); await poeTema(p, 'mat', 0); await T(p, 600);
  for (const [nome, sel] of [['Começar', '.bp-p .pz-tecla-g'], ['Continuar (botão antigo)', '.nv-tecla-x'], ['Treinar', '.bq-tecla'], ['Início do menu', '.lado .item-nav.nav-destaque']]) { const t = await tr(p, sel); det.push(`${nome}: ${t}` + (/transform/.test(t) ? '' : ' FALHA')); }
  // apertado de verdade (mouse segurado): desce 1 px e a transição roda
  const c = await centro(p, '.bp-p[aria-current="true"] .pz-tecla-g'); await p.mouse.move(c[0], c[1]); await T(p, 300); await p.mouse.down(); await T(p, 40);
  const meio = await p.evaluate(() => getComputedStyle(document.querySelector('.bp-p[aria-current="true"] .pz-tecla-g')).transform); await T(p, 300);
  const fim = await p.evaluate(() => getComputedStyle(document.querySelector('.bp-p[aria-current="true"] .pz-tecla-g')).transform); await p.mouse.move(5, 5); await p.mouse.up();
  det.push(`Começar apertado: aos 40 ms ${meio}, no fim ${fim}` + (fim === 'matrix(1, 0, 0, 1, 0, 1)' && meio !== fim ? '' : ' FALHA'));
  await rolaAte(p, '.pv-todos'); await p.click('.pv-todos'); await T(p, 2500); let t = await tr(p, '.es29-volta'); det.push(`voltar das estatísticas: ${t}` + (/transform/.test(t) && /box-shadow/.test(t) ? '' : ' FALHA')); await p.fecha();
  p = await nova(U, { aluno: 'novo' }); t = await tr(p, '.sp17-lista button'); det.push(`provas do 1º acesso: ${t}` + (/transform/.test(t) ? '' : ' FALHA')); await p.fecha();
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C16b itens do menu lateral respondem ao aperto (como o "Início")'] = async (U) => {
  const p = await nova(U); const c = await centro(p, '.lado a[href="#/flashcards"]'); await p.mouse.move(c[0], c[1]); await T(p, 300); await p.mouse.down(); await T(p, 400);
  const t = await p.evaluate(() => getComputedStyle(document.querySelector('.lado a[href="#/flashcards"]')).transform); await p.mouse.move(700, 5); await p.mouse.up(); await T(p, 500);
  const parado = await p.evaluate(() => getComputedStyle(document.querySelector('.lado a[href="#/flashcards"]')).transform);
  await p.fecha(); return { ok: t === 'matrix(1, 0, 0, 1, 0, 1)' && parado === 'none', det: `apertado: ${t}; parado: ${parado}` };
};

// regras :hover fora de @media (hover: hover) que ainda valem
const HOVER = () => { let n = 0; const ex = []; const anda = (d, dentro) => { let rs; try { rs = d.cssRules; } catch (e) { return; } for (const r of rs || []) { if (r.type === 4) anda(r, dentro || /hover\s*:\s*hover/.test(r.conditionText)); else if (r.cssRules && r.type !== 1) anda(r, dentro); else if (r.type === 1 && !dentro && /:hover/.test(r.selectorText) && !/^[^,]*:not\(:hover\)[^,]*$/.test(r.selectorText)) { n++; if (ex.length < 4) ex.push(r.selectorText.slice(0, 60)); } } }; [...document.styleSheets].forEach((s) => anda(s, false)); return { n, ex, semMouse: matchMedia('(hover: none)').matches, marca: document.documentElement.dataset.hover38 || null }; };
C['C16c no toque, nenhuma regra :hover fica valendo fora de @media (hover: hover)'] = async (U) => {
  const p = await nova(U, { toque: true }); const t = await p.evaluate(HOVER); await p.fecha();
  // com mouse o trecho não faz nada: as mesmas regras :hover do arquivo antigo, nenhuma mexida
  const m = await nova(U), mv = await nova(VELHO); const tm = await m.evaluate(HOVER), tv = await mv.evaluate(HOVER); await m.fecha(); await mv.fecha();
  return { ok: t.semMouse && t.n === 0 && !tm.semMouse && tm.marca === null && tm.n === tv.n, det: `aparelho sem mouse=${t.semMouse}; regras :hover soltas: ${t.n}${t.n ? ' (ex.: ' + t.ex.join(' | ') + ')' : ''}; regras passadas para dentro de @media: ${t.marca}; com mouse: ${tm.n} regras :hover soltas (no antigo ${tv.n}), mexidas: ${tm.marca === null ? 0 : tm.marca}` };
};

C['C16d toque sem clarão cinza e sem espera do toque duplo'] = async (U) => {
  const p = await nova(U); await poeTema(p, 'mat', 0); await T(p, 500);
  const r = await p.evaluate(() => { const o = {}; [['.bp-p .pz-tecla-g', 'Começar'], ['.pz-feito', 'Marcar'], ['.lado .item-nav', 'menu'], ['.pv-todos', 'Ver todas'], ['.in2-anos2-ano', 'ano'], ['.bp-tira9', 'x']].forEach(([s, n]) => { const c = getComputedStyle(document.querySelector(s)); o[n] = c.touchAction + '/' + c.webkitTapHighlightColor; }); return o; });
  await p.fecha(); const ok = ['Começar', 'Marcar', 'menu', 'Ver todas'].every((n) => r[n] === 'manipulation/rgba(0, 0, 0, 0)') && /^manipulation\//.test(r.ano) && /^manipulation\//.test(r.x);
  return { ok, det: JSON.stringify(r) };
};

// contraste (WCAG) entre duas cores rgb
const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
C['C17 tema escuro: "Boas-vindas ao Aprendice" e "Ver todas" legíveis'] = async (U) => {
  const det = []; let p = await nova(U); await p.evaluate(() => window.ed.mudarTema('escuro')); await T(p, 600);
  let c = await p.evaluate(() => getComputedStyle(document.querySelector('.pv-todos')).color); let k = contraste(c, 'rgb(243, 238, 226)'); det.push(`"Ver todas": ${c}, contraste ${k.toFixed(1)}:1` + (k >= 4.5 ? '' : ' FALHA')); await p.fecha();
  p = await nova(U, { aluno: 'novo' }); await p.evaluate(() => window.ed.mudarTema('escuro')); await T(p, 600);
  c = await p.evaluate(() => [getComputedStyle(document.querySelector('#nv-cont-t')).color, getComputedStyle(document.querySelector('#nv-cont-t .t2')).color, getComputedStyle(document.querySelector('.pv17-bt')).color]);
  k = Math.min(contraste(c[0], 'rgb(216, 236, 107)'), contraste(c[1], 'rgb(216, 236, 107)')); det.push(`"Boas-vindas ao Aprendice": ${c[0]}, contraste ${k.toFixed(1)}:1` + (k >= 3 ? '' : ' FALHA'));
  k = contraste(c[2], 'rgb(243, 238, 226)'); det.push(`"Fazer o primeiro simulado": ${c[2]}, contraste ${k.toFixed(1)}:1` + (k >= 4.5 ? '' : ' FALHA')); await p.fecha();
  return { ok: !det.some((d) => /FALHA/.test(d)), det: det.join('; ') };
};

C['C18 menu lateral sem nada para rolar deixa a página rolar'] = async (U) => {
  const p = await nova(U, { toque: true }); const s = await p.evaluate(() => { const r = document.querySelector('.lado-rolo'); return { sobra: r.scrollHeight - r.clientHeight, regra: getComputedStyle(r).overscrollBehaviorY }; });
  // arrasto de dedo de verdade começando no menu
  const k = await p.context().newCDPSession(p), c = await centro(p, '.lado a[href="#/m/geo"]');
  await k.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] });
  for (let i = 1; i <= 10; i++) { await k.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c[0], y: c[1] - i * 16 }] }); await T(p, 16); }
  await k.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await T(p, 500);
  const y = await p.evaluate(() => scrollY); await p.fecha();
  return { ok: s.sobra <= 1 && s.regra === 'auto' && y > 60, det: `menu com ${s.sobra} px para rolar; overscroll-behavior: ${s.regra}; arrasto de 160 px no menu rolou a página ${Math.round(y)} px` };
};

/* =========================== as partes =========================== */
const corr = async () => {
  const linhas = []; let falhas = 0;
  for (const nome of Object.keys(C)) {
    if (filtro && !nome.startsWith(filtro + ' ')) continue;
    const r = {};
    for (const [rot, U] of [['antigo', VELHO], ['novo', NOVO]]) { try { r[rot] = await C[nome](U); } catch (e) { r[rot] = { ok: false, det: 'ERRO DO TESTE: ' + String(e.message || e).split('\n')[0].slice(0, 200) }; } }
    const certo = !r.antigo.ok && r.novo.ok; if (!certo) falhas++;
    linhas.push({ nome, antigo: r.antigo.ok ? 'passa' : 'falha', novo: r.novo.ok ? 'passa' : 'falha', certo });
    console.log(`${certo ? 'OK   ' : 'RUIM '} ${nome}\n   antigo: ${r.antigo.ok ? 'PASSA' : 'falha'} | ${r.antigo.det}\n   novo:   ${r.novo.ok ? 'passa' : 'FALHA'} | ${r.novo.det}`);
  }
  console.log(`\nCORREÇÕES: ${linhas.filter((l) => l.certo).length} de ${linhas.length} testes falham no antigo e passam no novo; ${falhas} fora do esperado`);
  fs.writeFileSync(path.join(__dirname, 'corr' + (filtro ? '-' + filtro : '') + '.json'), JSON.stringify(linhas, null, 1));
};

module.exports = { nova, T, centro, ativo, plano, rolaAte, VELHO, NOVO, RAIZ, HOVER, abre: async () => { navegador = await chromium.launch(); return navegador; } };
if (require.main === module) (async () => {
  navegador = await chromium.launch();
  if (parte === 'corr') await corr();
  else if (parte === 'reg') await require('./t38-reg.cjs')(module.exports);
  else if (parte === 'vis') await require('./t38-vis.cjs')(module.exports);
  await navegador.close();
})();
