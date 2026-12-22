// Teste do ajuste de 21/12/2026 (R8 e R9), com movimento ligado: o que saiu não aparece em nenhuma tela; as funções aprovadas
// continuam funcionando; a parada fica "lida" ao chegar ao fim; o que estava como "Entendi" conta como lido.
const { chromium } = require('playwright'); const path = require('path');
const PASSOS = [5, 7, 7, 5, 6, 5, 4, 10, 7, 9], EX = [0, 1, 1, 0, 0, 0, 0, 1, 1, 1];
const PROIBIDO = [/Revisado em/i, /Cai na prova/i, /entendi em/i, /voltar depois/i, /\d+ perguntas/i, /Parada \d+ de \d+/i, /passo \d+ de \d+/i, /folha \d de \d/i,
  /Enter ou/i, /\bEntendi\b/, /Ainda não/i, /Nesta parada/i, /‹ Mapa/, /entendida/i, /questões reais/i, /Intermediário/i, /Avançado/i, /se entendeu/i];
(async () => {
  const b = await chromium.launch(); let falhas = 0; const erros = [];
  const ok = (c, m) => { if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + m); };
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', (e) => erros.push(e.message));
  const abre = async (t) => { await p.goto('file://' + __dirname + '/index.html?' + t); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450); };
  const texto = () => p.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' '));

  // 1. nada do que saiu aparece, em nenhuma tela, passo ou folha (claro; o texto é o mesmo no escuro)
  const telas = ['t=topico', 't=mapa'];
  for (let i = 1; i <= 10; i++) { for (let k = 0; k < PASSOS[i - 1]; k++) telas.push(`t=parada&p=${i}&passo=${k}`); telas.push(`t=parada&p=${i}&tudo=1`); if (EX[i - 1]) telas.push(`t=parada&p=${i}&tudo=1&f=B`); }
  let achou = [];
  for (const t of telas) { await abre(t); const tx = await texto(); for (const r of PROIBIDO) if (r.test(tx)) achou.push(t + ' → ' + r); }
  ok(!achou.length, `nenhum texto que saiu (Cai na prova, Revisado em, Entendi, Ainda não, contadores, Enter ou →, ‹ Mapa…) em ${telas.length} telas` + (achou.length ? ': ' + achou.slice(0, 6).join('; ') : ''));
  await p.evaluate(() => sessionStorage.clear());

  // 2. o que estava como "Entendi" conta como lido; o registro antigo continua guardado
  await abre('t=mapa');
  const est = await p.evaluate(() => JSON.parse(sessionStorage.getItem('aprendice.m2.estado')));
  ok(est.entendi && Object.keys(est.entendi).length === 4 && ['porque', 'radiano', 'arco', 'ciclo'].every((k) => est.lida[k]), 'as 4 paradas marcadas com "Entendi" contam como lidas; o registro antigo continua guardado');
  ok(await p.locator('.cam .no.ok').count() === 4 && (await p.textContent('.cam .no.vez')).includes('você parou aqui'), 'no mapa, as 4 lidas levam só a marca; "você parou aqui" na parada 5');
  ok(!(await p.textContent('.cam .no.ok')).match(/\d{2}\/\d{2}/), 'parada lida sem data no mapa');
  const cabT = await p.textContent('.cab'); ok(['Matemática', 'Capítulo', 'Trigonometria', 'Tópico', 'Ciclo trigonométrico e arcos'].every((x) => cabT.includes(x)) && !/Revisado/.test(cabT), 'cabeçalho: Matemática, Capítulo e Tópico (sem data)');

  // 3. passo a passo: Continuar até o fim; no fim, um botão só, com a próxima; a parada fica lida
  await abre('t=parada&p=5&passo=0');
  ok(await p.locator('.pe .bt-ir').count() === 1 && (await p.textContent('.pe .bt-ir')).trim() === 'Continuar', 'na pergunta, um botão só: "Continuar"');
  await p.fill('#palp', 'Acho que no eixo.');
  for (let k = 0; k < 4; k++) { await p.click('[data-continuar]'); await p.waitForTimeout(350); }
  ok(await p.locator('.par').count() === 4, 'Continuar mostra os 4 parágrafos, um por vez');
  await p.click('[data-continuar]'); await p.waitForTimeout(400);
  const bt = (await p.textContent('.pe .bt-ir')).trim();
  ok(bt === 'Próxima: 6. O sinal em cada quadrante' && await p.locator('.pe .bt-ir, .pe .bt-2').count() === 1, 'no fim da parada 5, um botão só: "' + bt + '"');
  ok(await p.locator('.divs .div.ok >> text="5"').count() === 1, 'a parada 5 fica lida ao chegar ao fim (a aba ganha a marca)');
  ok((await p.textContent('.cont')).includes('Você tinha escrito: Acho que no eixo.'), 'o palpite volta no fim da parada');
  await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  ok(new URL(p.url()).searchParams.get('p') === '6', 'Enter no fim leva à parada 6');
  // pela aba "Mapa", como o aluno faz (recarregar a página logo depois de uma escrita pode ler o sessionStorage antigo no
  // Chromium automatizado; no site o progresso fica na nuvem)
  await p.click('.divs [data-ir="mapa"]'); await p.waitForTimeout(400); const vezT = await p.evaluate(() => (document.querySelector('.cam .no.vez') || {}).textContent || 'nenhuma');
  ok(vezT.includes('O sinal em cada quadrante') && vezT.includes('você parou aqui'), 'no mapa, "você parou aqui" passa para a parada 6 (' + vezT.trim() + ')');
  await p.click('.pe .bt-ir'); await p.waitForTimeout(400); ok(new URL(p.url()).searchParams.get('p') === '6', '"Continuar na parada 6" abre a parada 6');

  // 4. a próxima pelo botão; ver a seção inteira e voltar
  await abre('t=parada&p=3&tudo=1'); await p.click('[data-folha="B"]'); await p.waitForTimeout(400);
  ok((await p.textContent('.pe .bt-ir')).trim() === 'Próxima: 4. Como o ciclo é montado', 'seção inteira, folha do exemplo: "Próxima: 4. Como o ciclo é montado"');
  await p.click('[data-proxima]'); await p.waitForTimeout(400); ok(new URL(p.url()).searchParams.get('p') === '4', 'o botão leva à parada 4');
  await p.click('[data-tudo]'); await p.waitForTimeout(400); ok(new URL(p.url()).searchParams.get('tudo') === '1', '"ver a seção inteira" continua');
  await p.click('[data-passoapasso]'); await p.waitForTimeout(400); ok(new URL(p.url()).searchParams.get('tudo') === null, '"Voltar ao passo a passo" continua');

  // 5. parada 10: no fim, "Confira"
  await abre('t=parada&p=10&passo=8');
  ok((await p.textContent('.pe .bt-ir')).trim() === 'Confira', 'parada 10, no fim: "Confira"');
  await p.click('.pe .bt-ir'); await p.waitForTimeout(300); ok((await p.textContent('#torrada')).includes('parada neste exemplo'), 'Confira fica parado neste protótipo (aviso sem data nem contagem)');

  // 6. exemplo em passos e "Escrever de novo"
  await abre('t=parada&p=8&passo=6');
  ok(await p.locator('.ficha .ex-l:not(.futuro)').count() === 1, 'exemplo: 1.º passo escrito à mão');
  await p.click('[data-continuar]'); await p.waitForTimeout(500); ok(await p.locator('.ficha .ex-l:not(.futuro)').count() === 2, 'Continuar escreve o 2.º passo');
  await p.click('#reescreve'); await p.waitForTimeout(200); ok(true, '"Escrever de novo" sem erro');

  // 7. Levar para a véspera
  await abre('t=parada&p=3&tudo=1'); const n0 = +(await p.textContent('#btVesp b'));
  await p.click('.folha.dir [data-vespera]'); await p.waitForTimeout(900);
  ok(+(await p.textContent('#btVesp b')) === n0 + 1 && (await p.textContent('.folha.dir [data-vespera]')).includes('Na véspera'), 'Levar para a véspera: a ficha ganha a marca e o contador sobe');
  ok(!/\d{2}\/\d{2}/.test(await p.textContent('#torrada')), 'aviso da véspera sem data');
  await p.click('#btVesp'); await p.waitForTimeout(200); ok(await p.locator('#vespPop li').count() === n0 + 1, 'a Folha de véspera lista as fichas'); await p.keyboard.press('Escape');

  // 8. "Da parada anterior" e "Antes você precisa saber"
  await abre('t=parada&p=5&passo=0');
  ok((await p.textContent('.folha.esq')).includes('Raio 1, saída em A(1, 0), anti-horário é positivo.'), 'parada 5: "Da parada anterior" traz o Guarde da parada 4');
  ok((await p.textContent('.folha.esq')).includes('Razões trigonométricas no triângulo retângulo') && (await p.textContent('.folha.esq')).includes('cateto oposto'), 'parada 5: "Antes você precisa saber" com sen e cos do triângulo');
  ok(await p.locator('.folha.dir .ficha').count() === 0, 'na pergunta, a ficha de fórmulas desta parada não aparece (seria a resposta)');
  await abre('t=parada&p=7&passo=0');
  ok(!/Notáveis/.test(await p.textContent('.folha.esq')), 'parada 7, na pergunta: nada dos valores notáveis antes da explicação');

  // 9. figura: Tocar de novo e arrastar o P
  await abre('t=parada&p=5&tudo=1'); await p.waitForTimeout(1600);
  await p.click('#tocar'); await p.waitForTimeout(300); ok(true, '"Tocar de novo" sem erro');
  const svg = await p.$('#fig svg'), bb = await svg.boundingBox(); const v0 = await p.getAttribute('.c-P', 'aria-valuenow');
  await p.mouse.move(bb.x + bb.width / 2 - 60, bb.y + bb.height * .2); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2 - 120, bb.y + bb.height * .3, { steps: 5 }); await p.mouse.up();
  ok((await p.getAttribute('.c-P', 'aria-valuenow')) !== v0, 'arrastar o P muda o ângulo');

  // 10. tópico: Marcar como lido (sem data), Errei uma questão no mapa
  await abre('t=topico'); await p.click('[data-lido]'); await p.waitForTimeout(400);
  ok((await p.textContent('[data-lido]')).trim() === 'Lido' && !/Revisado/.test(await p.textContent('#torrada')), 'Marcar como lido: vira "Lido", sem aviso de data');
  await abre('t=mapa'); await p.click('.folha.dir .bt-2'); await p.waitForTimeout(300); ok((await p.textContent('#torrada')).length > 0, '"Errei uma questão" continua (parado neste protótipo)');

  // 11. Rodada 2 (revisor/AJUSTE-RELATORIO-1.md e entendimento/problemas-1.json). Figura parada: movimento reduzido
  const ctx2 = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const q = await ctx2.newPage();
  q.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); }); q.on('pageerror', (e) => erros.push(e.message));
  const vai = async (t, w, h) => { if (w) await q.setViewportSize({ width: w, height: h }); await q.goto('file://' + __dirname + '/index.html?' + t); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(350); };
  // M1: no fim da parada, a última coisa da folha esquerda é da própria parada; os blocos de antes vêm antes da explicação
  const ordem = () => q.evaluate(() => { const c = document.querySelector('.folha.esq .cont'), vis = (e) => e.offsetParent && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
    const tops = (sel) => [...c.querySelectorAll(sel)].filter(vis).map((e) => e.getBoundingClientRect().top);
    const pre = tops('.opc.pre'), expl = tops('.txt, .ex-ini'), gd = tops('.gd'), ult = [...c.children].filter((e) => vis(e) && !e.classList.contains('enche') && !e.classList.contains('v1')).pop();
    return { preAntes: pre.every((y) => !expl.length || y < Math.min(...expl)), depoisGd: gd.length ? [...c.querySelectorAll('.opc.pre')].filter(vis).filter((e) => e.getBoundingClientRect().top > gd[0]).length : 0, ult: ult ? ult.className + ' ' + ult.textContent.trim().slice(0, 30) : '' }; });
  let m1 = [];
  for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (const t of ['t=parada&p=1&passo=4', 't=parada&p=7&passo=3', 't=parada&p=10&passo=8', 't=parada&p=9&tudo=1&f=B', 't=parada&p=1&tudo=1', 't=parada&p=5&passo=2', 't=parada&p=8&passo=6']) {
    await vai(t, w, h); const r = await ordem(); if (!r.preAntes || r.depoisGd || (/passo=[48]|f=B|p=1&tudo/.test(t) && !/(gd|cuid|t-peq)/.test(r.ult))) m1.push(`${w}x${h} ${t}: ${JSON.stringify(r)}`); }
  ok(!m1.length, 'M1: "Antes você precisa saber" e "Da parada anterior" vêm antes da explicação, e o Guarde fecha a parada (3 larguras)' + (m1.length ? ': ' + m1.slice(0, 3).join(' | ') : ''));
  // M1: no passo a passo, o texto que já está na folha não muda de linha quando o próximo parágrafo entra
  // (rodada 3: quando o texto se divide entre a folha A e a folha C, compara os passos de cada folha)
  const linha1 = () => q.evaluate(() => { const e = document.querySelector('.folha.esq'); return (e.querySelector('.perg') ? 'A' : e.querySelector('.ex-ini') ? 'B' : 'C') + Math.round(e.querySelector('.txt, .ex-ini').getBoundingClientRect().top); });
  let pula = [];
  for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (const [pp, de, ate] of [[5, 1, 4], [10, 1, 3], [8, 5, 7], [3, 1, 2], [8, 1, 4], [1, 1, 3]]) { const ys = []; for (let k = de; k <= ate; k++) { await vai(`t=parada&p=${pp}&passo=${k}`, w, h); ys.push(await linha1()); }
    const porFolha = {}; for (const y of ys) (porFolha[y[0]] = porFolha[y[0]] || new Set()).add(y); if (Object.values(porFolha).some((x) => x.size > 1)) pula.push(`${w}x${h} p${pp}: ${ys.join(',')}`); }
  ok(!pula.length, 'M1: no passo a passo, o começo da explicação fica na mesma linha de um passo para o outro' + (pula.length ? ': ' + pula.join(' | ') : ''));
  // M2: a parada lida é anunciada ao leitor de tela, sem data
  await vai('t=mapa', 1440, 900); const snap = await q.locator('nav.cam').ariaSnapshot(), snapAbas = await q.locator('nav.divs').ariaSnapshot();
  ok(/Por que existe o ciclo ?, lida/.test(snap) && !/Seno e cosseno são coordenadas ?, lida/.test(snap) && !/\d{2}\/\d{2}/.test(snap), 'M2: no mapa, a parada lida é lida como ", lida" (sem data); a não lida, não');
  ok(/Por que existe o ciclo, lida/.test(snapAbas) && !/coordenadas, lida/.test(snapAbas), 'M2: nas abas, ", lida" no nome da parada lida');
  // B1: cabeçalho de uma pauta, com "Capítulo:" e "Tópico:" para o leitor de tela
  await vai('t=mapa', 1366, 657); ok(/Capítulo: Trigonometria.*Tópico: Ciclo trigonométrico e arcos/.test(await q.locator('header.cab').ariaSnapshot()), 'B1: na janela baixa, o leitor de tela ouve "Capítulo:" e "Tópico:"');
  // B3: mapa na janela baixa, uma pauta inteira em branco entre a ficha e o pé
  const vao = await q.evaluate(() => document.querySelector('.folha.dir .bt-2').getBoundingClientRect().top - document.querySelector('.folha.dir .ficha').getBoundingClientRect().bottom);
  ok(vao >= 32, `B3: mapa 1366×657, vão entre a ficha e "Errei uma questão" de ${vao.toFixed(0)}px (pelo menos uma pauta)`);
  // B2: o tópico sem o link repetido do próximo tópico no pé
  let b2 = true; for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) { await vai('t=topico', w, h); b2 = b2 && !(await q.locator('.pe a').count()) && (await q.locator('.vz', { hasText: 'Potências e radicais' }).count()) === 1; }
  ok(b2, 'B2: o tópico não repete "Potências e radicais ›" no pé; ele continua em "A seguir neste capítulo"');
  // B4: a fórmula da ficha não passa por baixo de "Levar para a véspera"
  let b4 = []; for (const t of ['t=parada&p=9&passo=4', 't=parada&p=10&passo=3', 't=parada&p=6&passo=0', 't=parada&p=5&tudo=1']) { await vai(t, 1366, 657);
    b4.push(...await q.evaluate(() => [...document.querySelectorAll('.ficha')].filter((f) => f.offsetParent && f.querySelector('.acao') && f.querySelector('.f-form .mao')).filter((f) => { const a = f.querySelector('.acao').getBoundingClientRect(), m = f.querySelector('.f-form .mao').getBoundingClientRect(); return m.right > a.left - 8 && m.left < a.right; }).map((f) => f.textContent.slice(0, 30)))); }
  ok(!b4.length, 'B4: na janela baixa, a fórmula da ficha fica longe do botão "Levar para a véspera"' + (b4.length ? ': ' + b4.join(' | ') : ''));
  // figura (L3 a L52)
  const fig = (sel) => q.evaluate((s) => [...document.querySelectorAll('#fig ' + s)].filter((e) => e.style.display !== 'none' && (!e.parentNode.style || e.parentNode.style.display !== 'none')).map((e) => e.textContent), sel);
  const leg = () => q.evaluate(() => document.querySelector('#fig .c-leg').textContent.replace(/\s+/g, ' ').trim());
  let l3 = true; for (const pp of [1, 2, 3]) { await vai(`t=parada&p=${pp}&tudo=1`, 1440, 900); const ts = await fig('text'); l3 = l3 && !ts.some((t) => /^(sen|cos|A|A\(1, 0\))$/.test(t)); }
  await vai('t=parada&p=4&tudo=1'); const t4 = await fig('text'); await vai('t=parada&p=5&tudo=1'); const t5 = await fig('text');
  ok(l3 && t4.includes('A(1, 0)') && !t4.includes('sen') && t5.includes('sen') && t5.includes('cos') && t5.includes('A'), 'L3: sem "sen", "cos" e "A" no giro, no radiano e no arco; "A(1, 0)" nos quadrantes; "sen", "cos" e "A" a partir das coordenadas');
  await vai('t=parada&p=1&tudo=1'); ok(await q.evaluate(() => { const s = document.querySelector('#fig .c-seta'); return !!s && s.style.display !== 'none' && s.getBBox().width > 4; }), 'L4: ponta de seta no fim do arquinho do giro');
  await vai('t=parada&p=2&tudo=1&f=B'); const l13 = await leg(); ok(await q.evaluate(() => document.querySelector('#fig .c-arcoR').style.display === 'none') && !/1 rad/.test(l13) && /210°/.test(l13), 'L13: folha do exemplo da parada 2 sem o arco de 1 rad e sem a legenda dele (' + l13 + ')');
  await vai('t=parada&p=2&tudo=1'); ok(/57,3°/.test(await q.textContent('#fig .c-ang')), 'L14: a leitura grande mostra 57,3°');
  await vai('t=parada&p=3&tudo=1'); const l19 = await q.evaluate(() => document.querySelector('#fig .c-leg').innerHTML); ok(/arco = <b><span class="fr"[^>]*><span>2π<\/span><span>3<\/span>/.test(l19) && /2,09 raios/.test(l19), 'L19: arco = 2π/3 (fração em pé) ≈ 2,09 raios');
  await vai('t=parada&p=3&tudo=1&f=B'); ok(/com raio 6 cm: 4π cm/.test(await leg()), 'L19: na folha do exemplo, "com raio 6 cm: 4π cm"');
  ok(['0°', '90°', '180°', '270°'].every((x) => t4.includes(x)), 'L21: 0°, 90°, 180° e 270° nas pontas dos eixos, na cena quadrantes');
  ok(['x', 'y', 'θ'].every((x) => t5.includes(x)), 'L24: x, y e θ na cena coordenadas');
  await vai('t=parada&p=10&tudo=1'); const t10 = await fig('text.c-cat'); ok(t10.includes('cos') && t10.includes('sen'), 'L24: cos e sen nos catetos, na cena pitagoras');
  await vai('t=parada&p=5&tudo=1'); ok(await q.evaluate(() => [...document.querySelectorAll('#fig .c-lsen')].filter((e) => e.style.display !== 'none' && e.getAttribute('x1') === e.getAttribute('x2')).map((e) => e.getAttribute('x1')).length === 2), 'L28: o seno também no eixo vertical, na cena coordenadas');
  await vai('t=parada&p=8&tudo=1'); const t8 = await fig('text'); ok(t8.includes('α') && t8.includes('ponto espelho') && await q.evaluate(() => document.querySelector('#fig .c-alfa').style.display !== 'none'), 'L41: o arco de α com a letra, e o ponto espelho com o nome (rodada 4: "ponto espelho")');
  await vai('t=parada&p=9&tudo=1&f=B'); const l42 = await leg(); ok(/1 110°/.test(l42) && /3 voltas inteiras/.test(l42), 'L42: o exemplo da parada 9 fica em 1 110° (' + l42 + ')');
  await vai('t=parada&p=10&tudo=1'); const l52 = await q.evaluate(() => document.querySelector('#fig .c-leg').innerHTML); ok(/−0,80<span class="c-eq2"> = <\/span>−<span class="fr"/.test(l52) && /0,60<span class="c-eq2"> = <\/span><span class="fr"/.test(l52), 'L52: cos = −0,80 = −4/5 e sen = 0,60 = 3/5, com a fração em pé');
  // a regra dos tons: a capa do fichário (área grande) num tom suave da matéria
  const capa = await q.evaluate(() => getComputedStyle(document.querySelector('.capa')).backgroundColor);
  ok(!/rgb\(31, 63, 166\)/.test(capa) && !/0\.10\d+ 0\.21/.test(capa), 'Tons: a capa do fichário não usa a cor principal forte (' + capa + ')');
  // 12. Rodada 3 (texto novo da lição). O texto inteiro de cada parada aparece na tela, palavra por palavra, nas três larguras:
  // pergunta, parágrafos, Guarde, Cuidado, exemplo (enunciado, passos, contas e resposta) e ficha de fórmulas. A seção inteira é
  // lida folha por folha (A, a continuação C, se houver, e o exemplo B); cada trecho tem de estar à vista, dentro da folha
  const normal = (t) => t.replace(/≈|\u2060/g, '').replace(/\s+/g, '');
  let falta = [], folhasC = [];
  for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (let i = 1; i <= 10; i++) {
    const vistos = [];
    for (const f of ['A', 'C', 'B']) { await vai(`t=parada&p=${i}&tudo=1&f=${f}`, w, h); const fol = await q.evaluate(() => { const e = document.querySelector('.folha.esq'); return e.querySelector('.perg') ? 'A' : e.querySelector('.ex-ini') ? 'B' : 'C'; }); if (fol !== f) continue; if (f === 'C') folhasC.push(`${w}x${h} p${i}`);
      vistos.push(...await q.evaluate(() => { const out = []; for (const pg of document.querySelectorAll('.folha')) { const R0 = pg.getBoundingClientRect();
          for (const e of pg.querySelectorAll('.par, .perg, .t-guarde, .cuid p, .t-enun, .ex-passo p, .ficha .conta, .resp-m, .f-form')) { const r = e.getBoundingClientRect();
            const vis = e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && r.height > 0 && r.top >= R0.top - 1 && r.bottom <= R0.bottom + 1;
            if (vis) { const c = e.cloneNode(true); c.querySelectorAll('.rv').forEach((x) => x.remove()); c.querySelectorAll('svg.gl').forEach((g) => g.replaceWith(g.getAttribute('aria-label') === 'teta' ? 'θ' : g.getAttribute('aria-label') === 'diferente de' ? '≠' : '')); out.push(c.textContent); } } } return out; })); }
    const esperado = await q.evaluate((i) => { const b = window.LICAO.blocos[i - 1], d = document.createElement('div'), txt = (h) => { d.innerHTML = h; d.querySelectorAll('.rz-l').forEach((x) => x.remove()); return d.textContent; };
      const lista = [['pergunta', b.pergunta], ...b.texto.map((t, k) => ['texto[' + k + ']', t]), ['guarde', b.guarde]];
      if (b.cuidado) lista.push(['cuidado', b.cuidado]); if (b.formula) lista.push(['formula', b.formula]);
      if (b.exemplo) { lista.push(['enunciado', b.exemplo.enunciado], ['resposta', b.exemplo.resposta]); b.exemplo.passos.forEach((p, k) => lista.push(['passo ' + (k + 1), p.faz], ['conta ' + (k + 1), p.conta])); }
      return lista.map(([n, h]) => [n, txt(h)]); }, i);
    const tela = vistos.map(normal);
    for (const [nome, t] of esperado) if (!tela.some((x) => x.includes(normal(t)))) falta.push(`${w}x${h} p${i} ${nome}`); }
  ok(!falta.length, 'Rodada 3: o texto inteiro de cada parada aparece na tela, palavra por palavra, nas três larguras (seção inteira, folha por folha)' + (falta.length ? ': falta ' + falta.slice(0, 8).join(' | ') : ''));
  console.log('      folha C (continuação) em: ' + (folhasC.join(', ') || 'nenhuma'));
  // o passo a passo também mostra cada parágrafo inteiro, um por vez, e a folha nunca rola
  let pp2 = [];
  for (const [w, h] of [[1440, 900], [1280, 800]]) for (let i = 1; i <= 10; i++) { const nT = await q.evaluate((i) => window.LICAO.blocos[i - 1].texto.length, i);
    for (let k = 1; k <= nT; k++) { await vai(`t=parada&p=${i}&passo=${k}`, w, h);
      const r = await q.evaluate(([i, k]) => { const b = window.LICAO.blocos[i - 1], d = document.createElement('div'); d.innerHTML = b.texto[k - 1]; d.querySelectorAll('.rz-l').forEach((x) => x.remove());
        const alvo = d.textContent.replace(/≈/g, '').replace(/\s+/g, ''), pars = [...document.querySelectorAll('.folha.esq .par')].map((e) => e.textContent.replace(/\u2060/g, '').replace(/\s+/g, ''));
        const rola = [...document.querySelectorAll('.rola')].some((x) => x.scrollHeight > x.clientHeight + 1); return { tem: pars.some((x) => x.includes(alvo)), rola }; }, [i, k]);
      if (!r.tem || r.rola) pp2.push(`${w}x${h} p${i} passo ${k}${r.rola ? ' (rola)' : ''}`); } }
  ok(!pp2.length, 'Rodada 3: no passo a passo, cada parágrafo aparece inteiro no passo dele, e nenhuma folha rola (1440 e 1280)' + (pp2.length ? ': ' + pp2.slice(0, 6).join(' | ') : ''));
  // a figura acompanha os "mov" novos e o milhar sai com o espaço estreito
  await vai('t=parada&p=1&passo=3', 1440, 900); ok(/150°/.test(await q.textContent('#fig .c-ang')), 'Rodada 3: parada 1, no 3.º parágrafo, a figura para em 150° (mov[2])');
  await vai('t=parada&p=1&passo=2'); ok((await q.textContent('#fig .c-ang')).includes('1\u2009110°'), 'Rodada 3: parada 1, no 2.º parágrafo, a figura vai a 1 110°, com o espaço estreito no milhar');
  await vai('t=parada&p=9&passo=2'); const l9 = await leg(); ok(/765°/.test(l9) && /2 voltas inteiras/.test(l9) && /45°/.test(l9), 'Rodada 3: parada 9, no 2.º parágrafo, a figura vai a 765° (2 voltas inteiras + 45°)');
  await vai('t=parada&p=6&passo=1'); ok(/300°/.test(await q.textContent('#fig .c-ang')), 'Rodada 3: parada 6, o ponto do 4.º quadrante fica em 300°');
  await vai('t=parada&p=9&tudo=1&f=B'); ok((await q.textContent('#fig .c-ang')).includes('1\u2009110°'), 'Rodada 3: a folha do exemplo da parada 9 mostra "1 110°"');
  // o espaço do milhar se vê: na leitura grande da figura e no texto da lição (o U+202F, que as fontes não têm, vira U+2009 preso)
  const vaoFig = await q.evaluate(() => { const b = document.querySelector('#fig .c-ang b'), m = b && b.querySelector('.mil'); if (!m) return 0; const r = document.createRange(); r.selectNodeContents(m); return r.getBoundingClientRect().width; });
  const vaoDe = (sel) => q.evaluate((sel) => { const ws = [...document.querySelectorAll(sel)].map((m) => { const r = document.createRange(); r.selectNodeContents(m); return r.getBoundingClientRect().width; }); return { ws, nw: [...document.querySelectorAll(sel)].every((m) => m.parentNode.classList.contains('nw') && getComputedStyle(m.parentNode).whiteSpace === 'nowrap'), resto: document.querySelector('.fich').textContent.includes('\u202F') }; }, sel);
  await vai('t=parada&p=9&passo=0'); const t9 = await vaoDe('.folha.esq .mil'); await vai('t=parada&p=9&tudo=1&f=B'); const t9b = await vaoDe('.folha.esq .mil, .ex-mao .mil, .folha .mao .mil');
  const ws9 = [...t9.ws, ...t9b.ws];
  ok(vaoFig >= 3.5 && ws9.length >= 4 && Math.min(...ws9) >= 2.5 && t9.nw && t9b.nw && !t9.resto && !t9b.resto, `Rodada 3: "1 110°" com o espaço estreito visível e sem quebra, na figura (${vaoFig.toFixed(1)} px) e no texto (${ws9.map((x) => x.toFixed(1)).join(', ')} px)`);
  // Frações e decimais (M01.1) entra em "Antes você precisa saber" (rodada 4: na folha do exemplo, onde a conta está)
  await vai('t=parada&p=2&tudo=1&f=B'); const a2 = await q.textContent('.folha.esq'); await vai('t=parada&p=3&tudo=1&f=B'); const a3 = await q.textContent('.folha.esq');
  ok(a2.includes('Frações e decimais') && a2.includes('Multiplicar: numerador com numerador, denominador com denominador') && a3.includes('Multiplicar: numerador com numerador, denominador com denominador'), 'Rodada 3 (e 4): "Antes você precisa saber" com Frações e decimais na folha do exemplo das paradas 2 e 3, com os pontos de geral.json');
  await vai('t=mapa'); ok((await q.textContent('.folha.dir .ficha')).includes('Frações e decimais'), 'Rodada 3: a ficha do capítulo lista Frações e decimais em "Antes você precisa saber"');
  // a folha C: na seção inteira, A → C → B com o botão e com as setas do teclado
  await vai('t=parada&p=8&tudo=1', 1280, 800); const temC = await q.locator('.pe [data-folha="C"]').count();
  if (temC) { await q.click('.pe [data-folha="C"]'); await q.waitForTimeout(300); const u1 = new URL(q.url()).searchParams.get('f'); await q.keyboard.press('ArrowRight'); await q.waitForTimeout(300); const u2 = new URL(q.url()).searchParams.get('f'); await q.keyboard.press('ArrowLeft'); await q.waitForTimeout(300); const u3 = new URL(q.url()).searchParams.get('f');
    ok(u1 === 'C' && u2 === 'B' && u3 === 'C', `Rodada 3: parada 8 em 1280×800, a seção inteira vai da folha A para a continuação (C) e para o exemplo (B), e volta (${u1}, ${u2}, ${u3})`); }
  else ok(false, 'Rodada 3: parada 8 em 1280×800 deveria ter a folha C');
  // ---------------- rodada 4 ----------------
  const TAMS = [[1440, 900], [1280, 800], [1366, 657]];
  // A1: na folha do exemplo, a ficha da parada nunca encosta no Cuidado nem no Guarde (uma pauta em branco entre eles, no mínimo)
  { const ruins = []; let vistas = 0;
    for (const [w, h] of TAMS) for (const i of [2, 3, 9, 10]) for (const t of [`t=parada&p=${i}&tudo=1&f=B`, `t=parada&p=${i}&passo=${PASSOS[i - 1] - 1}`]) { await vai(t, w, h);
      const r = await q.evaluate(() => { const e = document.querySelector('.folha.esq'), fi = [...e.querySelectorAll('.ficha')].find((x) => x.offsetParent); if (!fi) return null;
        const depois = [...e.querySelectorAll('.cuid, .gd-rot, .gd')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect().top - 10); if (!depois.length) return null;
        return Math.min(...depois) - fi.getBoundingClientRect().bottom; });
      if (r == null) continue; vistas++; if (r < 20) ruins.push(`${w}x${h} ${t} (${Math.round(r)}px)`); }
    ok(!ruins.length, `A1: na folha do exemplo, a ficha fica a uma pauta em branco do Cuidado e do Guarde (${vistas} telas)` + (ruins.length ? ': ' + ruins.slice(0, 5).join(' | ') : '')); }

  // M1: um bloco de apoio aparece uma vez só por parada (seção inteira: folhas A, C e B; passo a passo: todos os passos)
  { const ruins = []; const nomesDe = () => q.evaluate(() => { const e = document.querySelector('.folha.esq'); const vis = (x) => { for (let el = x; el && el !== e; el = el.parentElement) if (el.style && el.style.display === 'none') return false; return true; };
      return [...e.querySelectorAll('.opc.pre[data-bloco]')].filter(vis).map((x) => x.dataset.bloco).filter((x) => x === 'anterior' || x === 'ficha-anterior'); });
    const folhaDe = () => q.evaluate(() => { const e = document.querySelector('.folha.esq'); return e.querySelector('.ex-ini') ? 'B' : e.querySelector('.perg, .perg-g') ? 'A' : 'C'; });
    for (const [w, h] of TAMS) for (let i = 2; i <= 10; i++) {
      const porFolha = {}; for (const f of ['A', 'C', 'B']) { await vai(`t=parada&p=${i}&tudo=1&f=${f}`, w, h); const fl = await folhaDe(); if (fl !== f) continue; porFolha[f] = await nomesDe(); }
      const tudoRep = Object.values(porFolha).flat().filter((x, k, a) => a.indexOf(x) !== k); if (tudoRep.length) ruins.push(`${w}x${h} p${i} seção inteira: ${tudoRep.join(',')}`);
      const viu = {}; for (let k = 0; k < PASSOS[i - 1]; k++) { await vai(`t=parada&p=${i}&passo=${k}`, w, h); const fl = await folhaDe(); for (const n of await nomesDe()) (viu[n] = viu[n] || new Set()).add(fl); }
      for (const n in viu) if (viu[n].size > 1) ruins.push(`${w}x${h} p${i} passo a passo: ${n} em ${[...viu[n]].join(' e ')}`); }
    ok(!ruins.length, 'M1: "Da parada anterior" aparece numa folha só de cada parada, na seção inteira e no passo a passo (3 larguras)' + (ruins.length ? ': ' + ruins.slice(0, 5).join(' | ') : '')); }

  // B1: no passo a passo, o começo da explicação fica na mesma linha até o fim da parada. Na folha do exemplo, os passos só
  // descem nos passos de antes do fim quando a regra do vazio pede (no máximo 3 pautas) e, no fim, só sobem: nunca descem
  { const ruins = [], movem = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (let i = 1; i <= 10; i++) { const tops = {};
      for (let k = 1; k < PASSOS[i - 1]; k++) { await vai(`t=parada&p=${i}&passo=${k}`, w, h);
        const r = await q.evaluate(() => { const e = document.querySelector('.folha.esq'), b = e.querySelector('.ex-ini'), a = b ? e.querySelector('.ex-passo') : e.querySelector('.txt .par'); return a ? [b ? 'B' : e.querySelector('.perg') ? 'A' : 'C', Math.round(a.getBoundingClientRect().top)] : null; });
        if (!r) continue; (tops[r[0]] = tops[r[0]] || []).push(r[1]); }
      for (const f in tops) { const t = tops[f], dif = new Set(t).size > 1;
        if (f !== 'B' && dif) ruins.push(`${w}x${h} p${i} folha ${f}: ${t.join('/')}`);
        if (f === 'B' && dif) { const sobe = t.every((x, k) => !k || x <= t[k - 1]), quanto = t[0] - t[t.length - 1]; movem.push(`${w} p${i}: ${quanto / 32} pauta(s)`); if (!sobe || quanto > 96 || quanto % 32) ruins.push(`${w}x${h} p${i} folha B: ${t.join('/')}`); } } }
    ok(!ruins.length, 'B1: no passo a passo, a explicação começa na mesma linha em todos os passos da folha; os passos do exemplo só sobem no fim, no máximo 3 pautas, quando a regra do vazio pede' + (ruins.length ? ': ' + ruins.slice(0, 6).join(' | ') : '') + (movem.length ? ' (sobem: ' + movem.join(', ') + ')' : '')); }

  // M2: na ficha do capítulo, as pautas em branco antes de "Antes você precisa saber" e de "Depois vem" entram juntas
  { const r = []; for (const [w, h] of TAMS) { await vai('t=mapa', w, h);
      r.push(await q.evaluate(() => { const fi = document.querySelector('.folha.dir .ficha'), ls = [...fi.querySelectorAll('.l')].filter((x) => x.offsetParent);
        const brancas = (rot) => { const el = ls.find((x) => x.textContent.trim().toLowerCase() === rot); if (!el) return -1; let n = 0, p = el.previousElementSibling; while (p && p.classList.contains('v1')) { if (p.offsetHeight) n++; p = p.previousElementSibling; } return n; };
        return [innerWidth, brancas('antes você precisa saber'), brancas('depois vem'), fi.textContent.includes('Equação do 1.º grau')]; })); }
    ok(r.every((x) => x[1] === x[2] && x[3]), 'M2: na ficha do capítulo, as duas pautas em branco entram juntas, e os 6 tópicos de "Antes" aparecem (' + r.map((x) => `${x[0]}: ${x[1]}/${x[2]}`).join(', ') + ')'); }

  // M3: na página direita, nenhuma ficha fica a menos de 19px do pé (botões), em nenhuma tela das três larguras
  { const ruins = [];
    for (const [w, h] of TAMS) for (let i = 1; i <= 10; i++) for (const t of [`t=parada&p=${i}&tudo=1`, `t=parada&p=${i}&tudo=1&f=C`, `t=parada&p=${i}&tudo=1&f=B`, `t=parada&p=${i}&passo=${PASSOS[i - 1] - 1}`]) { await vai(t, w, h);
      const v = await q.evaluate(() => { const fo = document.querySelector('.folha.dir'), fi = [...fo.querySelectorAll('.ficha')].filter((x) => x.offsetParent), pe = fo.querySelector('.pe'); if (!fi.length || !pe) return null;
        const alvos = [...pe.querySelectorAll('button, .lk')].filter((x) => x.offsetParent); return Math.min(...alvos.map((x) => x.getBoundingClientRect().top)) - Math.max(...fi.map((x) => x.getBoundingClientRect().bottom)); });
      if (v != null && v < 19) ruins.push(`${w}x${h} ${t} (${Math.round(v)}px)`); }
    ok(!ruins.length, 'M3: nenhuma ficha da página direita fica a menos de 19px dos botões do pé' + (ruins.length ? ': ' + [...new Set(ruins)].slice(0, 5).join(' | ') : '')); }

  // M4: arrastando o P na cena das coordenadas (de 1 em 1 grau, figuras de 6, 5 e 4 pautas), o "1" do raio não fica sobre o
  // tracejado de P até o eixo nem encosta na seta do giro
  { await vai('t=parada&p=5&tudo=1', 1440, 900);
    const r = await q.evaluate(() => { const out = []; const cx = document.createElement('div'); cx.style.cssText = 'position:absolute;left:0;top:0;width:560px'; document.querySelector('.folha.dir .cont').appendChild(cx);
      for (const n of [6, 5, 4]) { const c = window.Ciclo.cria(cx, { n, cena: 'coordenadas', ang: 0, largura: 560 });
        for (let a = 0; a < 360; a++) { c.angulo(a, 0); const um = cx.querySelector('.c-um'); if (!um || um.style.display === 'none') continue; const ux = +um.getAttribute('x'), uy = +um.getAttribute('y'), uw = um.getComputedTextLength(), u = { x: ux - uw / 2, y: uy - 12, width: uw, height: 14 };
          const bate = (x1, y1, x2, y2) => { const k = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let i = 0; i <= k; i++) { const x = x1 + (x2 - x1) * i / k, y = y1 + (y2 - y1) * i / k; if (x > u.x - 1 && x < u.x + u.width + 1 && y > u.y - 1 && y < u.y + u.height + 1) return true; } return false; };
          const pj = [...cx.querySelectorAll('.c-pj')].filter((x) => x.style.display !== 'none'); for (const l of pj) if (bate(+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2'))) { out.push(`n${n} ${a}° tracejado`); break; }
          const se = cx.querySelector('.c-seta'); if (se && se.style.display !== 'none') { const s = se.getBBox(); if (s.x < u.x + u.width + 1 && s.x + s.width > u.x - 1 && s.y < u.y + u.height + 1 && s.y + s.height > u.y - 1) out.push(`n${n} ${a}° seta`); } } }
      cx.remove(); return out; });
    ok(!r.length, 'M4: ao arrastar o P (cena das coordenadas, 0° a 359°), o "1" do raio não fica sobre o tracejado nem na seta' + (r.length ? ': ' + r.slice(0, 8).join(', ') : '')); }

  // M5, R31 e B2: nenhuma conta parte no fim da linha (nada de "=", "+" ou "−" no fim da linha; o "−" fica colado na fração)
  { const ruins = [];
    for (const [w, h] of TAMS) for (let i = 1; i <= 10; i++) for (const f of ['A', 'C', 'B']) { await vai(`t=parada&p=${i}&tudo=1&f=${f}`, w, h); if (f !== 'A' && !(await q.evaluate((f) => location.search.includes('f=' + f), f))) continue;
      const r = await q.evaluate(() => { const res = [];
        for (const par of document.querySelectorAll('.folha.esq :is(.par, .cuid p, .ex-passo p, .t-enun, .t-guarde, .perg, .t-ant)')) { if (!par.offsetParent) continue; const ch = []; const tw = document.createTreeWalker(par, NodeFilter.SHOW_TEXT); let n;
          while ((n = tw.nextNode())) { const fr = n.parentElement.closest('.fr,.rz'); if (fr) { if (!ch.length || ch[ch.length - 1].el !== fr) ch.push({ c: '▯', b: fr.getBoundingClientRect().bottom - 8, el: fr }); continue; }
            for (let i = 0; i < n.length; i++) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const q2 = rg.getClientRects()[0]; if (q2) ch.push({ c: n.data[i], b: q2.bottom }); } }
          for (let i = 1; i < ch.length; i++) if (ch[i].b > ch[i - 1].b + 16) { let j = i - 1; while (j > 0 && /\s/.test(ch[j].c)) j--; if (/[=+−–·≈]/.test(ch[j].c)) res.push(ch.slice(Math.max(0, j - 12), j + 1).map((x) => x.c).join('') + ' | ' + ch.slice(i, i + 6).map((x) => x.c).join('')); } }
        return res; });
      r.forEach((x) => ruins.push(`${w}x${h} p${i}${f}: ${x}`)); }
    ok(!ruins.length, 'M5/R31: nenhuma conta parte no fim da linha, em nenhuma folha das três larguras' + (ruins.length ? ': ' + ruins.slice(0, 5).join(' || ') : '')); }

  // R32: o risco das contas do exemplo, como no site: no fim do exemplo e na seção inteira, à vista
  { const ESP = { 2: [2, 2], 3: [4, 4], 9: [1, 0], 10: [2, 0] }, ruins = [];
    for (const [w, h] of TAMS) for (const i of [2, 3, 9, 10]) for (const t of [`t=parada&p=${i}&tudo=1&f=B`, `t=parada&p=${i}&passo=${PASSOS[i - 1] - 1}`]) { await vai(t, w, h);
      const r = await q.evaluate(() => { const fi = document.querySelector('.ficha[data-risca]'); if (!fi) return null;
        const rks = [...fi.querySelectorAll('.rk')].filter((x) => { const li = x.closest('.ex-l'); return li && !li.classList.contains('futuro') && (!x.classList.contains('longo') || x.classList.contains('on')) && getComputedStyle(x, '::after').visibility !== 'hidden'; });
        const rvs = [...fi.querySelectorAll('.rv')].filter((x) => getComputedStyle(x).opacity > .5 && !x.closest('.futuro'));
        // o valor novo fica em cima ou embaixo do número riscado, sem encostar nele
        const lugar = rvs.every((v) => { const a = v.getBoundingClientRect(), b = v.parentElement.getBoundingClientRect(); return v.classList.contains('cima') ? a.bottom <= b.top + 6 : a.top >= b.bottom - 6; });
        const ex = [...fi.querySelectorAll('.ex-l')].every((x) => !x.classList.contains('futuro'));
        return [rks.length, rvs.length, lugar, ex]; });
      if (!r || r[0] !== ESP[i][0] || r[1] !== ESP[i][1] || !r[2] || !r[3]) ruins.push(`${w}x${h} ${t}: ${JSON.stringify(r)}`); }
    ok(!ruins.length, 'R32: o risco das contas aparece no fim do exemplo e na seção inteira (210 → 7 e 180 → 6; 120 → 2, 180 → 3, 12 → 4 e 3 → 1; "3 · 360° +"; o 5 com o 5), com o valor novo em cima ou embaixo' + (ruins.length ? ': ' + ruins.slice(0, 4).join(' | ') : ''));
    // no passo a passo, o risco só aparece quando o passo dele é escrito
    await vai('t=parada&p=9&passo=4', 1440, 900); const antes = await q.evaluate(() => { const e = document.querySelector('.rk.longo'); return e && e.classList.contains('on'); });
    await vai('t=parada&p=9&passo=5', 1440, 900); const depois = await q.evaluate(() => { const e = document.querySelector('.rk.longo'); return e && e.classList.contains('on'); });
    ok(antes === false && depois === true, 'R32: no passo a passo, "3 · 360° +" só é riscado quando o 2.º passo do exemplo é escrito'); }

  // pré-requisitos (R35 e R53): os pontos que a parada usa, palavra por palavra de geral.json
  { await vai('t=parada&p=7&passo=0', 1440, 900); const t7 = await q.textContent('.folha.esq');
    await vai('t=parada&p=10&tudo=1', 1440, 900); const t10 = await q.textContent('.folha.esq'); await vai('t=parada&p=10&tudo=1&f=B', 1440, 900); const t10b = await q.textContent('.folha.esq');
    await vai('t=parada&p=2&tudo=1', 1440, 900); const t2 = await q.textContent('.folha.esq');
    ok(/Dividir: repita a primeira e multiplique pelo inverso da segunda/.test(t7) && /Potências e radicais/.test(t7) && /Ternas: 3-4-5, 5-12-13, 8-15-17/.test(t10) && /Passe termos trocando o sinal; o que multiplica passa dividindo/.test(t10b) && /Comprimento:/.test(t2),
      'R35 e R53: parada 7 com "Dividir" e √a · √b (rodada 5); parada 10 com as ternas (folha do texto) e "passe termos trocando o sinal" (folha do exemplo); parada 2 com C = 2πr (1440×900)'); }

  // figura (problemas-2.json): leituras e rótulos novos
  { await vai('t=parada&p=1&tudo=1', 1440, 900); const g1 = await q.textContent('#fig .c-leg');
    await vai('t=parada&p=6&tudo=1', 1440, 900); const g6 = await q.textContent('#fig .c-leg');
    await vai('t=parada&p=10&tudo=1&f=B', 1440, 900); const g10 = await q.textContent('#fig .c-leg');
    await vai('t=parada&p=8&tudo=1', 1440, 900); const g8 = await q.textContent('#fig .c-leg'); const liga = await q.evaluate(() => { const l = document.querySelector('#fig .c-liga'); return l && l.style.display !== 'none'; });
    ok(!/rad/.test(g1) && /150°/.test(g1) && /cos\s*\(\+\)/.test(g6) && /sen\s*\(−\)/.test(g6) && !/rad|=/.test(g6.replace(/tg:.*/, '')) && !/143/.test(g10) && /−0,80/.test(g10) && /α \(ângulo espelho\)/.test(g8) && !liga,
      'R2, R33, R55 e R44: giro só com os graus; sinais só com os sinais; exemplo da relação fundamental sem os graus; "α (ângulo espelho)" e sem a linha entre P e o espelho'); }

  // ---------------- rodada 5 ----------------
  // M1: na folha do exemplo da parada 8, o nome do ponto espelho não fica colado na leitura (a 24px dela, no mínimo)
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (const t of ['t=parada&p=8&tudo=1&f=B', 't=parada&p=8&passo=7', 't=parada&p=8&passo=8', 't=parada&p=8&passo=9']) { await vai(t, w, h);
      const r = await q.evaluate(() => { const svg = document.querySelector('#fig svg'), leg = document.querySelector('#fig .c-leg'); if (!svg || !document.querySelector('#fig .lado, #fig.lado, .ciclo.lado')) return null;
        const e = [...svg.querySelectorAll('text')].find((x) => /espelho/.test(x.textContent) && x.style.display !== 'none'); if (!e) return 'sem nome';
        const a = e.getBoundingClientRect(); let d = 1e9; for (const li of leg.children) { const b = li.getBoundingClientRect(); if (!b.height || b.bottom < a.top || b.top > a.bottom) continue; const sp = li.querySelector('span'); const x0 = sp ? sp.getBoundingClientRect().left : b.left; d = Math.min(d, x0 - a.right); } return [e.textContent, Math.round(d)]; });
      if (r && r !== 'sem nome' && (r[1] < 24 || r[0] !== 'espelho')) ruins.push(`${w}x${h} ${t}: ${JSON.stringify(r)}`); }
    ok(!ruins.length, 'M1: na parada 8, ao lado da leitura, o nome é "espelho" e fica a 24px dela, no mínimo' + (ruins.length ? ': ' + ruins.slice(0, 4).join(' | ') : '')); }
  // M2: o θ aparece na figura parada da parada 5, nas três larguras
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (const t of ['t=parada&p=5&tudo=1', 't=parada&p=5&tudo=1&f=C', 't=parada&p=5&passo=5']) { await vai(t, w, h);
      const r = await q.evaluate(() => { const e = [...document.querySelectorAll('#fig svg text')].find((x) => x.textContent === 'θ'); return !!e && e.style.display !== 'none'; }); if (!r) ruins.push(`${w}x${h} ${t}`); }
    ok(!ruins.length, 'M2: o θ aparece na figura da parada 5 (seção inteira e fim do passo a passo), nas três larguras' + (ruins.length ? ': ' + ruins.join(' | ') : '')); }
  // M3: "A" e "cos" não se leem juntos (parada 6 e 7, três larguras): na mesma linha, a 20px um do outro, no mínimo
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (const t of ['t=parada&p=6&tudo=1', 't=parada&p=6&passo=4', 't=parada&p=7&tudo=1', 't=parada&p=8&tudo=1']) { await vai(t, w, h);
      const r = await q.evaluate(() => { const ts = [...document.querySelectorAll('#fig svg text')].filter((x) => x.style.display !== 'none'); const a = ts.find((x) => x.textContent === 'A'), c = ts.find((x) => x.textContent === 'cos' && x.classList.contains('c-t')); if (!a || !c) return null;
        const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect(); return Math.abs(+a.getAttribute('y') - +c.getAttribute('y')) > 1 ? 99 : Math.round(rc.left - ra.right); });
      if (r != null && r < 20) ruins.push(`${w}x${h} ${t}: ${r}px`); }
    ok(!ruins.length, 'M3: "A" e "cos" nunca ficam colados na mesma linha (20px no mínimo), nas três larguras' + (ruins.length ? ': ' + ruins.join(' | ') : '')); }
  // M4 e alunos: a parada 7 mostra "Dividir" (M01.1) e √a · √b (M01.2) na mesma folha do texto que os usa, nas três larguras e nos dois modos
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) { const telas = ['t=parada&p=7&tudo=1']; for (let k = 0; k < PASSOS[6]; k++) telas.push(`t=parada&p=7&passo=${k}`);
      for (const t of telas) { await vai(t, w, h);
        const r = await q.evaluate(() => { const e = document.querySelector('.folha.esq'), txt = e.textContent, usa = /dividido por/.test(txt), perg = !!e.querySelector('.perg-g');
          const caixa = [...e.querySelectorAll('.ant')].find((x) => x.offsetParent && getComputedStyle(x).display !== 'none'), ct = caixa ? caixa.textContent : '';
          return { usa, perg, div: /Dividir: repita a primeira e multiplique pelo inverso da segunda/.test(ct), raiz: /Potências e radicais/.test(ct) && /com a\s*≥\s*0 e b\s*≥\s*0/.test(ct.replace(/\s+/g, ' ')), soma: /some com denominador comum/.test(ct) }; });
        if ((r.usa || r.perg) && (!r.div || !r.raiz || r.soma)) ruins.push(`${w}x${h} ${t}: ${JSON.stringify(r)}`); } }
    ok(!ruins.length, 'M4: na parada 7, "Dividir" e √a · √b ficam na folha do texto que os usa (e na pergunta), nas três larguras, na seção inteira e no passo a passo; a soma saiu' + (ruins.length ? ': ' + ruins.slice(0, 4).join(' | ') : '')); }
  // alunos: a leitura da figura na ordem da tabela (sen, cos, tg), em todas as cenas que mostram os valores
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1366, 657]]) for (const t of ['p=5&tudo=1', 'p=6&tudo=1', 'p=7&tudo=1', 'p=8&tudo=1', 'p=8&tudo=1&f=B', 'p=9&tudo=1', 'p=9&tudo=1&f=B', 'p=10&tudo=1', 'p=10&tudo=1&f=B']) { await vai('t=parada&' + t, w, h); if (!(await q.$('#fig .c-leg'))) continue;
      const g = (await q.textContent('#fig .c-leg')).replace(/\s+/g, ' '); const iS = g.search(/sen\b/), iC = g.search(/cos\b/), iT = g.search(/tg\b/);
      if (iS < 0 || iC < 0 || iS > iC || (iT >= 0 && iT < iC)) ruins.push(`${w}x${h} ${t}: ${g.slice(0, 60)}`); }
    ok(!ruins.length, 'Alunos: a leitura da figura vem na ordem sen, cos, tg, como a tabela, em todas as cenas com valores' + (ruins.length ? ': ' + ruins.slice(0, 4).join(' | ') : '')); }
  // alunos: o ponto da parada 7 tem a letra P; a parada 10 não mostra o ângulo solto (143,1°)
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) { await vai('t=parada&p=7&tudo=1', w, h);
      const p7 = await q.evaluate(() => { const e = document.querySelector('#fig svg .c-rp'); return !!e && e.style.display !== 'none' && e.textContent === 'P'; }); if (!p7) ruins.push(`${w}x${h} p7 sem P`);
      for (const t of ['t=parada&p=10&tudo=1', 't=parada&p=10&tudo=1&f=B', 't=parada&p=10&passo=3']) { await vai(t, w, h); const g = (await q.$('#fig .c-leg')) ? await q.textContent('#fig .c-leg') : ''; if (/°/.test(g)) ruins.push(`${w}x${h} ${t}: ${g.slice(0, 40)}`); } }
    ok(!ruins.length, 'Alunos: a parada 7 tem o "P" no ponto; a parada 10 não mostra os graus em nenhuma folha' + (ruins.length ? ': ' + ruins.join(' | ') : '')); }
  // alunos (parada 3, folha do exemplo) e B3: "L" junto do arco (a 14px dele, no máximo) e "r" no raio
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800]]) for (const t of ['t=parada&p=3&tudo=1', 't=parada&p=3&tudo=1&f=B']) { await vai(t, w, h);
      const r = await q.evaluate(() => { const svg = document.querySelector('#fig svg'); if (!svg) return 'sem figura'; const ts = [...svg.querySelectorAll('text')].filter((x) => x.style.display !== 'none');
        const L = ts.find((x) => x.textContent === 'L'), rr = ts.find((x) => /^r( = .*)?$/.test(x.textContent)); if (!L || !rr) return { L: !!L, r: !!rr };
        const arco = svg.querySelector('.c-arco.c-grosso'), b = L.getBBox(); let d = 1e9; const len = arco.getTotalLength();
        for (let s0 = 0; s0 <= len; s0 += 1) { const p0 = arco.getPointAtLength(s0); const dx = Math.max(b.x - p0.x, 0, p0.x - b.x - b.width), dy = Math.max(b.y - p0.y, 0, p0.y - b.y - b.height); d = Math.min(d, Math.hypot(dx, dy)); }
        return { d: Math.round(d - 3) }; });
      if (typeof r === 'string' || r.L === false || r.r === false || r.d > 14) ruins.push(`${w}x${h} ${t}: ${JSON.stringify(r)}`); }
    ok(!ruins.length, 'Alunos e B3: na parada 3 (texto e exemplo), o "L" fica junto do arco (até 14px do traço) e o "r" no raio' + (ruins.length ? ': ' + ruins.join(' | ') : '')); }
  // B2: "1 raio" e "L" na cor deles (não no cinza dos outros nomes)
  { await vai('t=parada&p=2&tudo=1', 1440, 900); const c2 = await q.evaluate(() => { const t = [...document.querySelectorAll('#fig svg text')].find((x) => x.textContent === '1 raio'), o = document.querySelector('#fig svg text.c-n:not(.c-r1):not(.c-L)'); return t && o ? [getComputedStyle(t).fill, getComputedStyle(o).fill] : null; });
    await vai('t=parada&p=3&tudo=1', 1440, 900); const c3 = await q.evaluate(() => { const t = [...document.querySelectorAll('#fig svg text')].find((x) => x.textContent === 'L'); return t ? [getComputedStyle(t).fill, getComputedStyle(t).fontWeight] : null; });
    ok(!!c2 && c2[0] !== c2[1] && !!c3 && +c3[1] >= 700, 'B2: "1 raio" e "L" saem na cor deles, não no cinza dos outros nomes (' + JSON.stringify([c2, c3]) + ')'); }
  // B5: a letra à mão dos pré-requisitos não cola no texto ao lado ("a ≥ 0 e b ≥ 0", "(a hipotenusa)")
  { await vai('t=parada&p=7&tudo=1', 1440, 900); const g = await q.evaluate(() => { const ms = [...document.querySelectorAll('.ant-pm p.l .mao, .ant-p .mao')].filter((m) => m.offsetParent); return ms.map((m) => { const n = m.nextSibling; if (!n || n.nodeType !== 3 || !n.nodeValue.trim()) return 99; const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, Math.min(2, n.nodeValue.length)); return Math.round(r.getBoundingClientRect().left - m.getBoundingClientRect().right); }); });
    ok(g.length > 0 && g.every((x) => x >= 2), 'B5: a letra à mão dos pré-requisitos fica a 2px ou mais do texto ao lado (' + g.join(', ') + ')'); }
  // B7: "cos 210°" (e toda função com o ângulo) não se parte no fim da linha
  { const ruins = [];
    for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) for (let i = 1; i <= 10; i++) for (const t of [`t=parada&p=${i}&passo=0`, `t=parada&p=${i}&tudo=1`, `t=parada&p=${i}&tudo=1&f=C`, `t=parada&p=${i}&tudo=1&f=B`]) { await vai(t, w, h);
      const r = await q.evaluate(() => { const out = []; const tw = document.createTreeWalker(document.querySelector('.folha.esq'), NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { const re = /(?<![a-zà-ú])(sen|cos|tg)²? /g; let m; while ((m = re.exec(n.nodeValue))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, Math.min(n.nodeValue.length, m.index + m[0].length + 1)); const rs = [...rg.getClientRects()].filter((x) => x.width); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 8) out.push(n.nodeValue.slice(m.index, m.index + 12)); } }
        return out; });
      for (const x of r) ruins.push(`${w}x${h} ${t}: "${x}"`); }
    ok(!ruins.length, 'B7: nenhuma função (sen, cos, tg) fica no fim da linha separada do ângulo, nas três larguras' + (ruins.length ? ': ' + ruins.slice(0, 4).join(' | ') : '')); }
  // B8: "Escrever de novo" no passo que acabou de ser escrito refaz o risco depois da conta
  { const c3 = await b.newContext({ viewport: { width: 1440, height: 900 } }), q3 = await c3.newPage(); await q3.goto('file://' + __dirname + '/index.html?t=parada&p=3&passo=3'); await q3.evaluate(() => document.fonts.ready); await q3.waitForTimeout(500);
    await q3.click('[data-continuar]').catch(() => q3.keyboard.press('Enter')); await q3.waitForTimeout(2800); await q3.click('#reescreve'); await q3.waitForTimeout(80);
    const r = await q3.evaluate(() => { const novo = document.querySelectorAll('.ficha .novo').length; const an = document.getAnimations().filter((a) => a.animationName === 'risca' || a.animationName === 'rv'); return { novo, n: an.length, ok: an.length > 0 && an.every((a) => a.currentTime < 400 || a.playState === 'running') }; });
    await c3.close(); ok(r.novo === 0 && r.ok, 'B8: "Escrever de novo" no passo da vez recomeça o risco e o valor novo, depois da conta (' + JSON.stringify(r) + ')'); }
  await ctx2.close();

  ok(!erros.length, 'nenhum erro no console' + (erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
})();
