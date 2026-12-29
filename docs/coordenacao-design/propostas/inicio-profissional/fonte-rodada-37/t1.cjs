// rodada 37: "Monte seu plano de estudos" sem a caixa do fundo (tela e página do artefato), em 1440 e 1280
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8997/';
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  // o que se mede no bloco, igual para o antes (pro36) e o depois (pro37)
  const MEDE = () => {
    const q = (s) => document.querySelector(s), cs = (e, ps) => getComputedStyle(e, ps || null), r = (e) => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top + scrollY), Math.round(x.width), Math.round(x.height)]; };
    const bp = q('.op .bp'), cx = q('.bp-caixa9'), o = { bp: r(bp), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, rota: window.__rota14() };
    if (cx && !cx.classList.contains('pc15')) {
      const c = cs(cx), tit = q('.s9-tit'), t = cs(tit), h = q('#s9a-t'), bu = q('.s9-busca input');
      o.caixa = { fundo: c.backgroundColor + '|' + c.backgroundImage, borda: c.borderTopWidth, sombra: c.boxShadow, pad: c.padding, box: r(cx) };
      o.tit = { box: r(tit), raio: parseFloat(t.borderTopLeftRadius), fundo: t.backgroundColor, borda: t.borderTopWidth, sombra: t.boxShadow, texto: h.textContent.replace(/\s+/g, ' ').trim(), fonte: cs(h).fontFamily.split(',')[0], tam: cs(h).fontSize, volta: q('.s9-volta') ? q('.s9-volta').textContent.trim() : null };
      o.busca = { box: r(bu), raio: parseFloat(cs(bu).borderTopLeftRadius) };
      o.mats = [...document.querySelectorAll('.s9-mats > .s9-m')].map((m) => { const c = cs(m), n = m.querySelector('b'), ob = m.querySelector('.bp-ob'); return { nome: n.textContent, box: r(m), fundo: c.backgroundImage.slice(0, 15), sombra: c.boxShadow !== 'none', op: c.opacity, tr: c.transform, an: c.animationName, cabe: m.scrollHeight <= m.clientHeight + 1 && m.scrollWidth <= m.clientWidth + 1, fonte: parseFloat(cs(n).fontSize), ob: cs(ob).transform, img: m.querySelector('.bp-ob img').complete && m.querySelector('.bp-ob img').naturalWidth > 0, hImg: Math.round(m.querySelector('.bp-ob img').getBoundingClientRect().height) }; });
      o.temas = [...document.querySelectorAll('.s9-temas > .s9-t')].map((m) => { const c = cs(m); return { box: r(m), op: c.opacity, tr: c.transform, an: c.animationName, cabe: m.scrollWidth <= m.clientWidth + 1 }; });
      o.res = !!q('.s9-temas.s9-res');
    }
    if (q('.pc15')) { o.plano = { cab: r(q('.pc15-cab')), cabEstilo: cs(q('.pc15-cab')).borderRadius + '|' + cs(q('.pc15-cab')).boxShadow + '|' + cs(q('.pc15-cab')).backgroundColor, cartoes: [...document.querySelectorAll('.bp-fila > li')].map((x) => r(x).join()), fundo: cs(q('.bp-fila .bp-p')).backgroundImage, titulo: q('.pc15-cab h3').textContent.replace(/\s+/g, ' ').trim() }; }
    return o;
  };
  for (const L of [1440, 1280]) {
    const nova = async (extra) => { const c = await b.newContext({ viewport: { width: L, height: 900 }, ...(extra || {}) }); const p = await c.newPage(); p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push(L + ' console: ' + m.text().slice(0, 160)); }); return p; };
    const pa = await nova(), p = await nova();
    const visto = []; await p.exposeFunction('anota37', (x) => visto.push(x));
    await p.addInitScript(() => { const olha = () => { const c = document.querySelector('.op .bp > .bp-caixa9'); if (c && window.anota37) window.anota37(getComputedStyle(c).boxShadow === 'none' ? 'sem' : 'COM'); if (performance.now() < 1500) requestAnimationFrame(olha); }; requestAnimationFrame(olha); });
    await pa.goto(BASE + 'inicio/pro36.html?jeito=a&aluno=ativo'); await p.goto(BASE + 'inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2600);
    const A = await pa.evaluate(MEDE); let D = await p.evaluate(MEDE);

    // ---------- 1. a caixa saiu ----------
    confere(`${L} ao carregar, a caixa antiga não aparece em nenhum quadro`, visto.length > 10 && !visto.includes('COM'), [visto.length, visto.filter((x) => x === 'COM').length]);
    confere(`${L} "Filosofia e Sociologia" cabe em uma linha`, await p.evaluate(() => { const n = document.querySelector('.s9-m.m-fs b'); return n.getClientRects().length === 1 && n.getBoundingClientRect().height < 30 && n.scrollWidth <= n.clientWidth + 1; }));
    const livros = await p.evaluate(() => getComputedStyle(document.querySelector('#s9a-t'), '::before').width);
    confere(`${L} o ícone dos livros tem o tamanho do da caixinha do plano montado (44 em 1440, 42 em 1280)`, livros === (L === 1440 ? '44px' : '42px'), livros);
    confere(`${L} antes havia a caixa (fundo, borda e sombra), para a comparação valer`, A.caixa.borda === '1px' && A.caixa.sombra !== 'none' && !/rgba\(0, 0, 0, 0\)\|none/.test(A.caixa.fundo), A.caixa);
    confere(`${L} a caixa do fundo saiu: sem fundo, sem borda, sem sombra, sem as barras dos lados`, D.caixa.fundo === 'rgba(0, 0, 0, 0)|none' && D.caixa.borda === '0px' && D.caixa.sombra === 'none' && D.caixa.pad === '0px', D.caixa);
    confere(`${L} o bloco ocupa o mesmo lugar e a mesma altura de antes (a página não pula)`, D.bp.join() === A.bp.join(), [A.bp, D.bp]);
    confere(`${L} sem rolagem lateral`, D.sobra === 0, D.sobra);
    // ---------- 2. o título na caixinha flutuante ----------
    confere(`${L} o título está numa caixinha arredondada, com fundo, borda e sombra, de 58 px de altura`, D.tit.box[3] === 58 && D.tit.raio >= 29 && D.tit.borda === '1px' && D.tit.sombra !== 'none' && D.tit.fundo !== 'rgba(0, 0, 0, 0)', D.tit);
    confere(`${L} a caixinha começa na beira esquerda do bloco e o texto é "Monte seu plano de estudos" em Inter Tight`, D.tit.box[0] === D.bp[0] && D.tit.box[1] === D.bp[1] && D.tit.texto === 'Monte seu plano de estudos' && /Inter Tight/.test(D.tit.fonte) && D.tit.volta === null, D.tit);
    confere(`${L} a busca flutua do outro lado, termina na beira direita do bloco e não encosta no título`, D.busca.box[0] + D.busca.box[2] === D.bp[0] + D.bp[2] && D.busca.box[2] === 280 && D.busca.raio >= 24 && D.busca.box[0] - (D.tit.box[0] + D.tit.box[2]) >= 40, [D.busca, D.tit.box]);
    // ---------- 3. as matérias ----------
    confere(`${L} as dez matérias continuam, na mesma ordem de antes`, D.mats.length === 10 && D.mats.map((m) => m.nome).join() === A.mats.map((m) => m.nome).join(), D.mats.map((m) => m.nome));
    confere(`${L} cada matéria tem degradê, sombra, 124 px de altura e o objeto maior (antes 106 e 46)`, D.mats.every((m) => m.fundo === 'linear-gradient' && m.sombra && m.box[3] === 124 && m.img && m.hImg > 46 && m.hImg <= 60) && A.mats.every((m) => m.box[3] === 106), D.mats.map((m) => [m.fundo, m.box[3], m.hImg]));
    confere(`${L} nenhum nome de matéria é cortado e o nome em Dancing Script não fica abaixo de 24 px`, D.mats.every((m) => m.cabe && (m.nome === 'Revisão' || m.fonte >= 24)), D.mats.filter((m) => !m.cabe).map((m) => m.nome));
    confere(`${L} as matérias ocupam a largura toda do bloco, em 5 colunas e 2 linhas`, D.mats[0].box[0] === D.bp[0] && D.mats[4].box[0] + D.mats[4].box[2] === D.bp[0] + D.bp[2] && D.mats[5].box[1] > D.mats[0].box[1] && D.mats[9].box[1] + D.mats[9].box[3] <= D.bp[1] + D.bp[3], [D.mats[0].box, D.mats[4].box, D.mats[9].box, D.bp]);
    confere(`${L} a chegada terminou: todas visíveis e paradas no lugar`, D.mats.every((m) => m.op === '1' && m.tr === 'none' && m.an === 'r37-chega'), D.mats.map((m) => [m.op, m.tr, m.an]));
    // ---------- 4. o movimento com o mouse ----------
    const centro = (sel) => p.evaluate((sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, sel);
    let c = await centro('.s9-m.m-qui'); await p.mouse.move(c[0], c[1]); await p.waitForTimeout(700); D = await p.evaluate(MEDE);
    const qui = D.mats.find((m) => m.nome === 'Química'), mat = D.mats.find((m) => m.nome === 'Matemática');
    confere(`${L} com o mouse a matéria sobe 3 px e o objeto mais 7 (10 px na tela); as vizinhas não se mexem`, qui.tr === 'matrix(1, 0, 0, 1, 0, -3)' && qui.ob === 'matrix(1, 0, 0, 1, 0, -7)' && mat.tr === 'none' && mat.ob === 'none', [qui.tr, qui.ob, mat.tr, mat.ob]);
    confere(`${L} com o mouse em cima, nada sai do bloco nem cria rolagem`, D.sobra === 0 && D.bp.join() === A.bp.join());
    await p.mouse.move(5, 5); await p.waitForTimeout(600);
    confere(`${L} tirando o mouse, volta ao lugar`, (await p.evaluate(MEDE)).mats.find((m) => m.nome === 'Química').tr === 'none');
    // ---------- 5. teclado ----------
    await p.focus('.s9-m.m-bio'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
    const foco = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return [e.className, c.outlineStyle, c.outlineWidth, c.boxShadow.slice(0, 40)]; });
    confere(`${L} pelo teclado o foco aparece na matéria`, /s9-m m-bio/.test(foco[0]) && foco[1] !== 'none' && parseFloat(foco[2]) >= 2, foco);
    await p.keyboard.press('Enter'); await p.waitForTimeout(900); D = await p.evaluate(MEDE);
    confere(`${L} Enter abre os temas da matéria: a caixinha mostra "Matérias" e o nome em Dancing Script`, D.temas.length > 3 && D.tit.volta === 'Matérias' && D.tit.texto === 'Biologia' && /Dancing Script/.test(D.tit.fonte) && parseFloat(D.tit.tam) >= 24 && D.tit.box[3] === 58, D.tit);
    confere(`${L} os temas chegaram todos (visíveis, parados) e nenhum é cortado`, D.temas.every((t) => t.op === '1' && t.tr === 'none' && t.an === 'r37-chega' && t.cabe) && D.caixa.sombra === 'none' && D.sobra === 0, D.temas.filter((t) => t.op !== '1' || !t.cabe));
    await pa.click('.op .s9-m.m-bio'); await pa.waitForTimeout(500); const At = await pa.evaluate(MEDE);
    confere(`${L} nos temas o bloco tem a mesma altura de antes`, D.bp.join() === At.bp.join(), [At.bp, D.bp]);
    // ---------- 5b. matéria com poucos temas não deixa papel vazio; com muitos, as fileiras de sempre ----------
    for (const [m, n, cols] of [['ing', 4, 2], ['his', 8, 4], ['geo', 13, 4], ['mat', 17, 4]]) {
      await p.click('.s9-volta'); await p.waitForTimeout(350); await p.click('.op .s9-m.m-' + m); await p.waitForTimeout(900);
      const T = await p.evaluate(() => { const ts = [...document.querySelectorAll('.s9-temas > .s9-t')].map((t) => t.getBoundingClientRect()), bp = document.querySelector('.op .bp').getBoundingClientRect(); return { n: ts.length, cols: new Set(ts.map((r) => Math.round(r.left))).size, h: ts.map((r) => Math.round(r.height)), vao: Math.round(bp.bottom - Math.max(...ts.map((r) => r.bottom))), bp: Math.round(bp.height), cabe: [...document.querySelectorAll('.s9-temas > .s9-t')].every((t) => t.scrollHeight <= t.clientHeight + 1 && t.scrollWidth <= t.clientWidth + 1) }; });
      confere(`${L} temas de ${m}: ${n} temas em ${cols} colunas, sem vão embaixo, nenhum cortado`, T.n === n && T.cols === cols && T.vao <= 24 && T.cabe && Math.max(...T.h) <= 125 && Math.min(...T.h) >= 56 && (m === 'mat' ? T.bp === 390 : T.bp === 336), T);
    }
    await p.click('.s9-volta'); await p.waitForTimeout(350); await p.click('.op .s9-m.m-bio'); await p.waitForTimeout(800);
    await p.click('.op .s9-t.m-bio'); await pa.click('.op .s9-t.m-bio'); await p.waitForTimeout(1000); D = await p.evaluate(MEDE); const Ap = await pa.evaluate(MEDE);
    confere(`${L} escolher um tema monta o plano, igual ao de antes (caixinha, cartão e lugar)`, D.plano && JSON.stringify(D.plano) === JSON.stringify(Ap.plano) && D.bp.join() === Ap.bp.join(), [Ap.plano, D.plano]);
    await p.click('.bp-mais9 button'); await p.waitForTimeout(900); D = await p.evaluate(MEDE);
    confere(`${L} "Adicionar" volta às matérias sem caixa, com "Plano" na caixinha do título`, D.caixa && D.caixa.sombra === 'none' && D.tit.volta === 'Plano' && D.tit.texto === 'Monte seu plano de estudos' && D.mats.length === 10 && D.mats.every((m) => m.op === '1' && m.cabe) && D.sobra === 0, [D.tit, D.caixa]);
    confere(`${L} com "Plano" na caixinha, a busca ainda não encosta no título`, D.busca.box[0] - (D.tit.box[0] + D.tit.box[2]) >= 24, [D.busca.box, D.tit.box]);
    await p.click('.op .s9-m.m-bio'); await p.waitForTimeout(800);
    const marc = await p.evaluate(() => { const t = document.querySelector('.s9-t[aria-pressed="true"]'), o = document.querySelector('.s9-t[aria-pressed="false"]'); return t && o ? [getComputedStyle(t).boxShadow, getComputedStyle(t).backgroundImage, getComputedStyle(o).boxShadow] : null; });
    confere(`${L} o tema que já está no plano continua marcado (anel de 2 px na cor da matéria e fundo cheio)`, marc && /0px 0px 0px 2px inset/.test(marc[0]) && marc[1] === 'none' && !/2px inset/.test(marc[2]), marc);
    await p.click('.s9-volta'); await p.waitForTimeout(500);
    await p.click('.s9-volta'); await p.waitForTimeout(700); D = await p.evaluate(MEDE);
    confere(`${L} "Plano" devolve o plano montado`, !!D.plano && D.plano.titulo === 'Plano de estudos', D.plano);
    // ---------- 7. a busca ----------
    await p.click('.bp-mais9 button'); await p.waitForTimeout(900);
    await p.evaluate(() => { window.__an37 = 0; document.addEventListener('animationstart', (e) => { if (e.animationName === 'r37-chega') window.__an37++; }, true); });
    await p.click('#s9a-q'); await p.keyboard.type('g'); await p.waitForTimeout(400); await p.keyboard.type('e'); await p.waitForTimeout(300); await p.keyboard.press('Backspace'); await p.waitForTimeout(300); await p.keyboard.press('Backspace'); await p.waitForTimeout(400);
    confere(`${L} digitar e apagar na busca não reanima as matérias`, (await p.evaluate(() => window.__an37)) === 0 && (await p.evaluate(MEDE)).mats.every((m) => m.op === '1'), await p.evaluate(() => window.__an37));
    await p.click('.op .s9-m.m-qui'); await p.waitForTimeout(700);
    confere(`${L} depois da busca, tocar numa matéria volta a animar a chegada dos temas`, (await p.evaluate(() => window.__an37)) === 12, await p.evaluate(() => window.__an37));
    await p.click('.s9-volta'); await p.waitForTimeout(600);
    await p.fill('#s9a-q', 'gen'); await p.waitForTimeout(600); D = await p.evaluate(MEDE);
    confere(`${L} a busca mostra os resultados soltos na tela, sem animação a cada letra`, D.res && D.temas.length > 3 && D.temas.every((t) => t.an === 'none' && t.op === '1' && t.cabe) && D.tit.texto === 'Busca' && D.sobra === 0, [D.tit.texto, D.temas.slice(0, 2)]);
    await p.fill('#s9a-q', 'zzzz'); await p.waitForTimeout(500);
    const vazio = await p.evaluate(() => { const c = document.querySelector('.s9-corpo'), r = c.getBoundingClientRect(); return [c.textContent.replace(/\s+/g, ' ').trim().slice(0, 90), Math.round(r.height), document.documentElement.scrollWidth - document.documentElement.clientWidth]; });
    confere(`${L} busca sem resultado: o aviso aparece num quadro do tamanho do corpo e o bloco não cresce`, vazio[0] === 'Nada encontrado.' && vazio[1] === 258 && vazio[2] === 0 && (await p.evaluate(MEDE)).bp[3] === 336, vazio);
    await p.screenshot({ path: `f/t1-${L}-vazio.png`, clip: await p.evaluate(() => { const q = document.querySelector('.op .bp').getBoundingClientRect(); return { x: q.left - 16, y: Math.max(0, q.top - 20), width: q.width + 32, height: q.height + 40 }; }) });
    await p.fill('#s9a-q', ''); await p.waitForTimeout(500); D = await p.evaluate(MEDE);
    confere(`${L} limpar a busca devolve as matérias`, D.mats.length === 10 && D.tit.texto === 'Monte seu plano de estudos', D.tit);
    // ---------- 8. a rodada 36 continua valendo nesta tela ----------
    await p.click('.s9-volta'); await p.waitForTimeout(600); await p.click('.bp-bts .pz-tecla-g:not([disabled])'); await p.waitForTimeout(600);
    const rB = await p.evaluate(() => window.__rota14()); await p.click('.sim36-bt'); await p.click('.t28-volta'); await p.waitForTimeout(500);
    const cont = await p.evaluate(() => [document.querySelector('.nv-cont .pz-mat').textContent, document.querySelector('.nv-cont-onde').textContent, document.querySelector('.c33-cab b').textContent]);
    confere(`${L} começar Biologia pelo plano e voltar: o Continuar acompanha (rodada 36)`, /^q\/bio\|/.test(rB) && cont[0] === 'Biologia' && /^Questão 2 de \d+$/.test(cont[1]) && cont[2] === '2', [rB, cont]);
    await p.close(); await pa.close();

    // ---------- 9. primeiro acesso e quem pede menos movimento ----------
    const pn = await nova(); await pn.goto(BASE + 'inicio/pro37.html?jeito=a&aluno=novo'); await pn.waitForTimeout(2400); const N = await pn.evaluate(MEDE);
    confere(`${L} primeiro acesso: o mesmo bloco sem caixa, com as dez matérias`, N.caixa && N.caixa.sombra === 'none' && N.mats.length === 10 && N.mats.every((m) => m.op === '1' && m.cabe && m.box[3] === 124) && N.tit.box[3] === 58 && N.sobra === 0, [N.caixa, N.tit]);
    await pn.close();
    const pr = await nova({ reducedMotion: 'reduce' }); await pr.goto(BASE + 'inicio/pro37.html?jeito=a&aluno=ativo'); await pr.waitForTimeout(2200);
    c = await pr.evaluate(() => { const q = document.querySelector('.s9-m.m-qui').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await pr.mouse.move(c[0], c[1]); await pr.waitForTimeout(400);
    const R = await pr.evaluate(MEDE), rq = R.mats.find((m) => m.nome === 'Química');
    confere(`${L} com "reduzir movimento": sem chegada animada, sem salto e sem a sombra do objeto apagar, tudo visível`, R.mats.every((m) => m.an === 'none' && m.op === '1') && rq.tr === 'none' && rq.ob === 'none' && (await pr.evaluate(() => getComputedStyle(document.querySelector('.s9-m.m-qui .bp-so')).opacity)) === '1', [rq, R.mats[0].an]);
    const jb = []; for (const pg of ['pro36', 'pro37']) { await pr.goto(BASE + 'inicio/' + pg + '.html?jeito=b&aluno=ativo'); await pr.waitForTimeout(1800); jb.push(await pr.evaluate(() => { const bt = [...document.querySelectorAll('button')].find((x) => /Montar|plano/i.test(x.textContent) && x.offsetParent && x.closest('.bp')); if (bt) bt.click(); return new Promise((ok) => setTimeout(() => { const c = document.querySelector('.bp-caixa9:not(.pc15)'); ok(c ? [getComputedStyle(c).boxShadow, getComputedStyle(c).padding, c.getBoundingClientRect().height, document.querySelectorAll('.s9-m').length, document.querySelector('.s9-m') ? getComputedStyle(document.querySelector('.s9-m')).height : null].join('|') : 'sem seletor'); }, 700)); })); }
    confere(`${L} a tela de montar o plano do jeito b fica igual à de antes`, jb[0] === jb[1], jb);
    await pr.close();

    // ---------- 10. a página do artefato ----------
    const pg = await nova(); await pg.goto(BASE + 'index.html'); await pg.waitForTimeout(6000);
    const secs = await pg.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 4).map((x) => x.id));
    confere(`${L} página: a proposta nova é a primeira e as anteriores continuam`, secs.join() === 'inicio-r37,inicio-r36,inicio-r35,inicio-r34', secs);
    confere(`${L} página: sem rolagem lateral`, await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = pg.frameLocator('#op37-quadro'), quadro = pg.frames().find((f) => /inicio-pro37\.html/.test(f.url()));
    confere(`${L} página: o quadro abriu`, !!quadro);
    confere(`${L} página: as duas miniaturas (antes e depois) carregaram`, (await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth))).join() === '1770,1770');
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument, cx = d && d.querySelector('.bp-caixa9'); if (!cx) return null; return [/pro3\d/.exec(d.location.href)[0], getComputedStyle(cx).boxShadow === 'none' ? 'sem caixa' : 'com caixa', d.querySelectorAll('.s9-m').length]; }, id);
    confere(`${L} página: abre no depois, com as matérias soltas`, ((await dentro('depois')) || []).join('|') === 'pro37|sem caixa|10', await dentro('depois'));
    const alt = await pg.evaluate(() => { const f = document.getElementById('op37-quadro'); return [f.offsetHeight, f.contentDocument.body.scrollHeight]; });
    confere(`${L} página: o quadro mostra a tela inteira, sem rolagem de dentro`, alt[0] >= alt[1] && alt[0] > 1500, alt);
    await pg.screenshot({ path: `f/t1-${L}.png` });
    const tela = quadro.childFrames().find((f) => /pro37\.html/.test(f.url()) && !f.isDetached());
    await tela.click('.op .s9-m.m-mat'); await pg.waitForTimeout(700); await tela.click('.op .s9-t.m-mat'); await pg.waitForTimeout(900);
    confere(`${L} página: dentro do artefato dá para montar o plano tocando na matéria e no tema`, await tela.evaluate(() => !!document.querySelector('.pc15') && document.querySelectorAll('.bp-fila .bp-p').length === 1));
    await q.locator('#vista button[data-v="lado"]').click(); await pg.waitForTimeout(6000);
    confere(`${L} página, lado a lado: antes com a caixa, depois sem`, ((await dentro('antes')) || []).join('|') === 'pro36|com caixa|10' && ((await dentro('depois')) || []).slice(0, 2).join('|') === 'pro37|sem caixa', [await dentro('antes'), await dentro('depois')]);
    confere(`${L} página, lado a lado: sem rolagem lateral`, await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await pg.evaluate(() => { const f = document.getElementById('op37-quadro'); scrollTo(0, f.getBoundingClientRect().top + scrollY + 40); }); await pg.waitForTimeout(400); await pg.screenshot({ path: `f/t1-${L}-lado.png` });
    await q.locator('#larg button[data-w="1280"]').click(); await pg.waitForTimeout(1500);
    confere(`${L} página: em 1280 as duas telas continuam inteiras e sem rolagem lateral`, (await quadro.evaluate(() => [...document.querySelectorAll('iframe')].map((f) => f.offsetWidth).join())) === '1280,1280' && (await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) === 0);
    await q.locator('#vista button[data-v="antes"]').click(); await pg.waitForTimeout(1500);
    confere(`${L} página: "Só o antes" esvazia o depois`, (await dentro('depois')) === null && ((await dentro('antes')) || [])[1] === 'com caixa', [await dentro('antes'), await dentro('depois')]);
    const espera = () => pg.waitForFunction(() => !/Salvando/.test(document.getElementById('op37-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await pg.check('input[name=ico37][value="Aprovo"]'); await espera();
    confere(`${L} página: "Aprovo" entra no resumo e não pede comentário`, (await pg.evaluate(() => document.getElementById('r-iop37').textContent)) === 'Aprovo' && !/Falta escrever/.test(await pg.evaluate(() => document.getElementById('op37-estado').textContent)));
    await pg.check('input[name=ico37][value="Peço mudanças"]'); await espera();
    confere(`${L} página: "Peço mudanças" pede o comentário`, /Falta escrever o porquê/.test(await pg.evaluate(() => document.getElementById('op37-estado').textContent)));
    await pg.fill('#op37-obs', 'teste'); await pg.click('#op37-salvar'); await espera();
    confere(`${L} página: com o comentário, não falta mais nada`, !/Falta escrever/.test(await pg.evaluate(() => document.getElementById('op37-estado').textContent)));
    const lazy = await pg.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.getAttribute('loading')]));
    confere(`${L} página: só a proposta nova carrega de início; as anteriores esperam`, lazy[0].join() === 'op37-quadro,' && lazy[1].join() === 'op36-quadro,lazy' && lazy[2][1] === 'lazy', lazy);
    confere(`${L} página: a resposta da rodada 36 continua no lugar`, await pg.evaluate(() => document.querySelectorAll('input[name=ico36]').length === 3 && !!document.getElementById('op36-salvar') && !!window.aoAlturaOp36 && !!window.aoAlturaOp37));
    await pg.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1).slice(0, 5000)); console.log('ERROS', JSON.stringify(erros.slice(0, 8)));
  await b.close();
})();
