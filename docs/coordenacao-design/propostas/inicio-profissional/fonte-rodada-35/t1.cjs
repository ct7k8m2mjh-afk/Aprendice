// rodada 35: a folha com o camaleão atrás (tela e página do artefato), em 1440 e 1280
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8995/';
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 } });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push(L + ' console: ' + m.text().slice(0, 160)); });
    const rota = () => p.evaluate(() => window.__rota14());
    const volta = async () => { await p.evaluate(() => window.vai14('')); await p.waitForTimeout(350); };
    const mede = () => p.evaluate(() => {
      const r = (e) => e.getBoundingClientRect(), q = (s) => document.querySelector(s), f = r(q('.nv-cont-faixa')), im = q('.c33-atras img'), i = r(im), pa = r(q('.c33-papel')), ad = r(q('.c33-adesivo')), ing = r(q('.in2-ingresso')), bt = q('.nv-cont .c33-vai');
      let fim = 0; for (const e of document.querySelectorAll('.nv-cont-txt h2, .nv-cont-txt .pz-mat, .nv-cont-txt .nv-cont-tema, .nv-cont-txt .nv-cont-onde')) { const g = document.createRange(); g.selectNodeContents(e); for (const k of g.getClientRects()) fim = Math.max(fim, k.right); }
      const zi = (e) => +getComputedStyle(e).zIndex;
      return { n: document.querySelectorAll('.nv-cont .c33-vai').length, cams: document.querySelectorAll('.nv-cont .c33-atras img.c33-cam35').length, maos: document.querySelectorAll('.nv-cont .c33-mao img.c33-cam35').length, maoNaFrente: !!q('.c33-mao') && zi(q('.c33-mao')) > zi(q('.c33-folha')), maoIgual: (() => { const m = q('.c33-mao img'); if (!m) return false; const a = r(m); return Math.abs(a.left - i.left) < .5 && Math.abs(a.top - i.top) < .5 && Math.abs(a.width - i.width) < .5 && m.complete && m.naturalWidth === 327; })(), img: im.complete && im.naturalWidth, rotulo: bt.getAttribute('aria-label'), cartao: Math.round(f.height), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        folgaTexto: Math.round(i.left - fim), aparece: Math.round(pa.left - i.left), escondido: Math.round(i.right - pa.left), dentroTopo: Math.round(i.top - f.top), pe: Math.round(i.bottom - f.bottom), atras: zi(q('.c33-atras')) < zi(q('.c33-folha')), adesivoNaDireita: ad.left > pa.left + pa.width / 2, ateIngresso: Math.round(Math.min(pa.top, (() => { const c = r(q('.c33-atras')), w = im.offsetWidth, h = im.offsetHeight, l0 = c.right + 8 - w, t0 = c.bottom + 5 - h, t = getComputedStyle(im).transform, m = new DOMMatrix(t === 'none' ? undefined : t), o = [l0 + .58 * w, t0 + h], pt = m.transformPoint(new DOMPoint(l0 + .46 * w - o[0], t0 + .04 * h - o[1])); return o[1] + pt.y; })()) - ing.bottom), caixaAteIngresso: Math.round(i.top - ing.bottom), prop: Math.round(i.width / i.height * 1000) }; });
    await p.goto(BASE + 'inicio/pro35.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2400);
    let d = await mede();
    confere(`${L} abre na folha com o camaleão: um objeto, um camaleão com a imagem carregada, sem rolagem lateral`, d.n === 1 && d.cams === 1 && d.maos === 1 && d.img === 327 && d.sobra === 0, d);
    confere(`${L} a mão que aponta fica na frente da folha, no mesmo lugar do corpo, com o dedo em cima do papel`, d.maoNaFrente && d.maoIgual && d.escondido >= 40, d);
    confere(`${L} o camaleão fica atrás da folha, aparece pela esquerda e o resto some atrás do papel`, d.atras && d.aparece >= 55 && d.aparece <= 80 && d.escondido >= 12, d);
    confere(`${L} o adesivo da seta fica na beira direita da folha`, d.adesivoNaDireita, d);
    confere(`${L} não deforma a ilustração, cabe no cartão (134) e fica longe do texto e do ingresso`, Math.abs(d.prop - 768) <= 6 && d.cartao === 134 && d.dentroTopo >= -16 && d.pe >= 0 && d.folgaTexto >= 24 && d.ateIngresso >= 6, d);
    confere(`${L} o nome para leitor de tela diz continuar e a questão`, /Continuar da questão 7 de 18, Biologia, Genética/.test(d.rotulo), d.rotulo);
    // mouse em cima: ele sai mais um pouco, sem encostar no ingresso nem criar rolagem
    const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left + 300, q.top + 60]; });
    await p.mouse.move(c[0], c[1]); let menor = 99, lateral = 0, maisFora = 0;
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(60); const e = await mede(); menor = Math.min(menor, e.ateIngresso); lateral = Math.max(lateral, e.sobra); maisFora = Math.max(maisFora, e.aparece); }
    const juntas = await p.evaluate(() => { const t = (s) => getComputedStyle(document.querySelector(s)).transform; return [t('.c33-atras img'), t('.c33-mao img')]; });
    confere(`${L} com o mouse em cima: ele se inclina (corpo e mão juntos), longe do ingresso, sem rolagem lateral`, juntas[0] !== 'none' && juntas[0] === juntas[1] && menor >= 5 && lateral === 0, [juntas, maisFora, menor, lateral]);
    await p.mouse.move(5, 5); await p.waitForTimeout(600);
    confere(`${L} tirando o mouse, volta ao lugar`, (await mede()).aparece === d.aparece);
    // cliques: no camaleão, na folha e no texto
    for (const [nome, sel] of [['camaleão', '.c33-atras img'], ['folha', '.c33-papel'], ['texto', '.nv-cont-onde']]) {
      const a = await p.evaluate((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + Math.min(30, q.width / 3), q.top + q.height / 2]; }, sel);
      await p.mouse.click(a[0], a[1]); await p.waitForTimeout(350);
      confere(`${L} clicar no ${nome} leva ao estudo`, (await rota()) === 'q/cont', await rota()); await volta();
    }
    // teclado
    await p.mouse.click(5, 5); let achou = false;
    for (let i = 0; i < 90 && !achou; i++) { await p.keyboard.press('Tab'); achou = await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('c33-vai')); }
    const foco = achou ? await p.evaluate(() => { const s = getComputedStyle(document.activeElement, '::before'); return [s.outlineStyle, s.outlineWidth]; }) : null;
    confere(`${L} o Tab chega ao objeto, o foco aparece e o Enter leva`, achou && foco[0] === 'solid' && foco[1] === '2px', foco);
    if (achou) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); confere(`${L} Enter leva ao estudo`, (await rota()) === 'q/cont'); await volta(); }
    // estudos curtos e compridos, tema comprido, outras matérias
    for (const [k, n] of [[1, 1], [45, 45], [118, 120]]) {
      await p.evaluate(([k, n]) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont33('d'); }, [k, n]); await p.waitForTimeout(120);
      const e = await mede(); confere(`${L} questão ${k} de ${n}: tudo no lugar`, e.n === 1 && e.cams === 1 && e.maos === 1 && e.sobra === 0 && e.cartao === 134 && e.folgaTexto >= 24 && new RegExp(`questão ${k} de ${n}`).test(e.rotulo), e);
    }
    await p.evaluate(() => { document.querySelector('.nv-cont').className = 'nv-cont m-fs'; document.querySelector('.pz-mat').textContent = 'Filosofia e Sociologia'; document.querySelector('.nv-cont-tema').textContent = 'Filosofia política: contratualismo'; document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>7</b> de 18'; window.mudaCont33('d'); }); await p.waitForTimeout(250);
    d = await mede(); confere(`${L} matéria e tema compridos: o cartão não cresce e o texto não encosta no camaleão`, d.cartao === 134 && d.folgaTexto >= 8, d);
    // a folha sozinha continua existindo (o antes)
    await p.evaluate(() => window.mudaCont33('b')); await p.waitForTimeout(200);
    confere(`${L} a folha sozinha continua igual (sem camaleão)`, await p.evaluate(() => document.querySelectorAll('.nv-cont .c33-b').length === 1 && document.querySelectorAll('.nv-cont img').length === 1));
    // primeiro acesso
    await p.goto(BASE + 'inicio/pro35.html?jeito=a&aluno=novo'); await p.waitForTimeout(2200);
    confere(`${L} primeiro acesso: sem objeto de continuar e sem rolagem lateral`, await p.evaluate(() => document.querySelectorAll('.c33, .c33-solto').length === 0 && document.documentElement.scrollWidth === document.documentElement.clientWidth));
    // escuro: só precisa estar legível
    await p.goto(BASE + 'inicio/pro35.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2200);
    const noite = await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Noite'); if (!bt) return false; bt.click(); return true; }); await p.waitForTimeout(600);
    const cc = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
    if (noite) await p.screenshot({ path: `f/t1-${L}-noite.png`, clip: { x: cc[0] + cc[2] - 480, y: cc[1] - 40, width: 490, height: cc[3] + 70 } });

    // ---------- a página do artefato ----------
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 3).map((s) => s.id));
    confere(`${L} página: a proposta nova é a primeira e as anteriores continuam`, secs.join() === 'inicio-r35,inicio-r34,inicio-r33', secs);
    confere(`${L} página: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op35-quadro'), quadro = p.frames().find((f) => /inicio-pro35\.html/.test(f.url()));
    confere(`${L} página: o quadro abriu`, !!quadro);
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument; return d && d.querySelector('.nv-cont') ? [d.documentElement.dataset.cont33, d.querySelectorAll('.nv-cont img.c33-cam35').length, d.querySelectorAll('.nv-cont .c33-papel').length] : null; }, id);
    confere(`${L} página: as duas miniaturas carregaram`, (await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth))).join() === '880,880');
    confere(`${L} página: a tela mostra a folha com o camaleão`, ((await dentro('depois')) || []).join() === 'd,2,1', await dentro('depois'));
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5500);
    confere(`${L} página, lado a lado: antes só a folha, depois a folha com o camaleão`, ((await dentro('antes')) || []).join() === 'b,0,1' && ((await dentro('depois')) || []).join() === 'd,2,1', [await dentro('antes'), await dentro('depois')]);
    confere(`${L} página, lado a lado: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await p.screenshot({ path: `f/t1-${L}-lado.png` });
    await q.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1800);
    const tela = quadro.childFrames().find((f) => /pro35\.html/.test(f.url()));
    await tela.evaluate(() => document.querySelector('.nv-cont .c33-vai').click()); await p.waitForTimeout(700);
    confere(`${L} página: dentro do artefato o Continuar leva ao estudo`, (await tela.evaluate(() => window.__rota14())) === 'q/cont');
    await tela.evaluate(() => window.vai14('')); await p.waitForTimeout(500);
    const espera = () => p.waitForFunction(() => !/Salvando/.test(document.getElementById('op35-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await p.check('input[name=ico35][value="Aprovo"]'); await espera();
    confere(`${L} página: "Aprovo" entra no resumo e não pede comentário`, (await p.evaluate(() => document.getElementById('r-iop35').textContent)) === 'Aprovo' && !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op35-estado').textContent)));
    await p.check('input[name=ico35][value="Peço mudanças"]'); await espera();
    confere(`${L} página: "Peço mudanças" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op35-estado').textContent)));
    await p.fill('#op35-obs', 'teste'); await p.click('#op35-salvar'); await espera();
    confere(`${L} página: com o comentário, não falta mais nada`, !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op35-estado').textContent)));
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    confere(`${L} página: só o quadro novo carrega junto`, lazy[0][0] === 'op35-quadro' && lazy[0][1] !== 'lazy' && lazy[1][1] === 'lazy' && lazy[2][1] === 'lazy', lazy);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: `f/t1-${L}.png` });
    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
