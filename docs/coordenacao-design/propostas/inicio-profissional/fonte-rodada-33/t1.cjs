// rodada 33: o protótipo (inicio/pro33.html). A folha, as três posições do camaleão e as três formas de link, em 1440 e 1280.
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8993/inicio/pro33.html';
(async () => {
  const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  const b = await chromium.launch();
  for (const L of [1440, 1280]) {
    const ctx = await b.newContext({ viewport: { width: L, height: L === 1440 ? 900 : 800 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 300)));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(L + ' console: ' + m.text().slice(0, 200)); });
    const abre = async (q) => { await p.goto(BASE + '?jeito=a&aluno=ativo' + (q || '')); await p.waitForTimeout(2200); };
    const rota = () => p.evaluate(() => window.__rota14());
    const volta = async () => { await p.evaluate(() => window.vai14('')); await p.waitForTimeout(350); };
    // a peça que fica mais perto do texto, em cada forma (no "de perto", conta de onde o desenho já está cheio)
    const BEIRA = { b: '.c33-adesivo', c1: '.c33-junto', c2: '.c33-balao', c3: '.c33-perto' };
    const mede = (v) => p.evaluate(([beira, v]) => {
      const r = (e) => e.getBoundingClientRect(), f = r(document.querySelector('.nv-cont-faixa')), bt = document.querySelector('.nv-cont .c33-vai');
      const ing = r(document.querySelector('.in2-ingresso')), prox = r([...document.querySelectorAll('.op > *')].find((e) => e.getBoundingClientRect().height > 20)), velho = document.querySelector('.nv-cont .nv-tecla-x.pz-tecla');
      let fim = 0; for (const e of document.querySelectorAll('.nv-cont-txt h2, .nv-cont-txt .pz-mat, .nv-cont-txt .nv-cont-tema, .nv-cont-txt .nv-cont-onde')) { const g = document.createRange(); g.selectNodeContents(e); for (const q of g.getClientRects()) fim = Math.max(fim, q.right); }
      // o que aparece de cada peça solta (o que sai do recorte não conta)
      let cima = 1e9, baixo = -1e9, esq = 1e9, dir = -1e9;
      for (const e of document.querySelectorAll('.nv-cont .c33-papel, .nv-cont .c33-adesivo, .nv-cont .c33-junto img, .nv-cont .c33-lado, .nv-cont .c33-perto, .nv-cont .c33-balao')) { const q = r(e); cima = Math.min(cima, q.top); baixo = Math.max(baixo, Math.min(q.bottom, e.closest('.c33-folha') ? f.bottom : q.bottom)); esq = Math.min(esq, q.left); dir = Math.max(dir, q.right); }
      const imgs = [...document.querySelectorAll('.nv-cont img.c33-cam')];
      return { n: document.querySelectorAll('.nv-cont .c33-vai').length, velho: velho ? getComputedStyle(velho).display : 'não há', rotulo: bt.getAttribute('aria-label'), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        cartao: [Math.round(f.width), Math.round(f.height)], dentroLado: esq >= f.left && dir <= f.right + 0.5, ateIngresso: Math.round(cima - ing.bottom), ateProximo: Math.round(prox.top - baixo),
        folgaTexto: Math.round(r(document.querySelector(beira)).left + (v === 'c3' ? 46 : 0) - fim), cam: imgs.length, camOk: imgs.every((i) => i.complete && i.naturalWidth === 704) };
    }, [BEIRA[v], v]);

    for (const v of ['b', 'c1', 'c2', 'c3']) {
      await abre('&cont33=' + v + '&ins33=c');
      const d = await mede(v);
      confere(`${L} cont ${v}: um objeto só, botão antigo escondido, sem rolagem lateral`, d.n === 1 && d.velho === 'none' && d.sobra === 0, d);
      confere(`${L} cont ${v}: o nome para leitor de tela diz continuar e a questão`, /Continu/.test(d.rotulo) && /questão 7 de 18, Biologia, Genética/.test(d.rotulo), d.rotulo);
      confere(`${L} cont ${v}: o objeto fica dentro do cartão pelos lados e longe do texto`, d.dentroLado && d.folgaTexto >= 24, d);
      confere(`${L} cont ${v}: não encosta no ingresso de cima nem no bloco de baixo`, d.ateIngresso >= 6 && d.ateProximo >= 4, d);
      confere(`${L} cont ${v}: o cartão continua com a altura de antes (134)`, d.cartao[1] === 134, d.cartao);
      confere(`${L} cont ${v}: ${v === 'b' ? 'sem camaleão' : 'um camaleão, com a imagem carregada'}`, v === 'b' ? d.cam === 0 : d.cam === 1 && d.camOk, d);
      // com o mouse em cima: nada encosta no ingresso (mede várias vezes durante o movimento)
      const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left + 300, q.top + 60]; });
      await p.mouse.move(c[0], c[1]); let menor = 99, lateral = 0;
      for (let i = 0; i < 12; i++) { await p.waitForTimeout(60); const e = await mede(v); menor = Math.min(menor, e.ateIngresso); lateral = Math.max(lateral, e.sobra); }
      confere(`${L} cont ${v}: com o mouse em cima, continua longe do ingresso e sem rolagem lateral`, menor >= 5 && lateral === 0, [menor, lateral]);
      await p.mouse.move(5, 5); await p.waitForTimeout(500);
      // clique no objeto e no texto
      const alvo = await p.evaluate((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + Math.min(q.height / 2, 60)]; }, BEIRA[v]);
      await p.mouse.click(alvo[0], alvo[1]); await p.waitForTimeout(350);
      const tela = await p.evaluate(() => (document.querySelector('.d14') || {}).textContent || '');
      confere(`${L} cont ${v}: clicar no objeto leva ao estudo`, (await rota()) === 'q/cont' && /Você clicou em Continuar[\s\S]*questão 7 de 18/.test(tela), [await rota(), tela.slice(0, 90)]);
      await volta();
      confere(`${L} cont ${v}: de volta ao Início, o objeto continua lá`, (await p.evaluate(() => document.querySelectorAll('.nv-cont .c33-vai').length)) === 1);
      const tx = await p.evaluate(() => { const q = document.querySelector('.nv-cont-onde').getBoundingClientRect(); return [q.left + 30, q.top + q.height / 2]; });
      await p.mouse.click(tx[0], tx[1]); await p.waitForTimeout(350);
      confere(`${L} cont ${v}: clicar no texto do cartão também leva`, (await rota()) === 'q/cont', await rota()); await volta();
      // teclado
      await p.mouse.click(5, 5); let achou = false;
      for (let i = 0; i < 90 && !achou; i++) { await p.keyboard.press('Tab'); achou = await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('c33-vai')); }
      const foco = achou ? await p.evaluate(() => { const s = getComputedStyle(document.activeElement, '::before'); return [s.outlineStyle, s.outlineWidth]; }) : null;
      confere(`${L} cont ${v}: o Tab chega ao objeto e o foco aparece em volta do cartão`, achou && foco[0] === 'solid' && foco[1] === '2px', foco);
      if (achou) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); confere(`${L} cont ${v}: Enter leva ao estudo`, (await rota()) === 'q/cont', await rota()); await volta(); }
      // estudos curtos e compridos
      for (const [k, n] of [[1, 1], [45, 45], [118, 120]]) {
        await p.evaluate(([k, n, v]) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont33(v); }, [k, n, v]); await p.waitForTimeout(120);
        const e = await mede(v);
        confere(`${L} cont ${v}, questão ${k} de ${n}: objeto no lugar, sem rolagem lateral`, e.n === 1 && e.sobra === 0 && e.dentroLado && e.folgaTexto >= 24 && e.cartao[1] === 134 && new RegExp(`questão ${k} de ${n}`).test(e.rotulo), e);
        if (v === 'c2') confere(`${L} pela lateral, questão ${k}: o texto do balão cabe numa linha por parte`, await p.evaluate(() => { const b = document.querySelector('.c33-balao b').getBoundingClientRect(), o = document.querySelector('.c33-balao').getBoundingClientRect(); return b.height < 26 && b.right <= o.right - 10; }));
      }
    }

    // ---------- depois de "Começar" num cartão do plano ----------
    await abre('&cont33=b&ins33=c');
    await p.click('.op .s9-m.m-mat'); await p.waitForTimeout(500);
    await p.click('.op .s9-t.m-mat'); await p.waitForTimeout(600);
    const tem = await p.evaluate(() => { const b = document.querySelector('.bp-bts .pz-tecla-g:not([disabled])'); if (!b) return false; b.click(); return true; });
    confere(`${L} depois de Começar: achou um cartão do plano com Começar`, tem);
    if (tem) {
      await p.waitForTimeout(500); await volta();
      for (const v of ['b', 'c1', 'c2', 'c3']) {
        await p.evaluate((x) => window.mudaCont33(x), v); await p.waitForTimeout(250);
        const d = await mede(v), onde = await p.evaluate(() => [document.querySelector('.nv-cont-onde').textContent, document.querySelector('.nv-cont').className]);
        confere(`${L} depois de Começar, cont ${v}: objeto redesenhado na questão 1, na matéria nova`, d.n === 1 && /questão 1 de/.test(d.rotulo) && /Questão 1 de/.test(onde[0]) && /m-mat/.test(onde[1]) && d.dentroLado && d.folgaTexto >= 24, [d, onde]);
        await p.click('.nv-cont .c33-vai', { force: true }); await p.waitForTimeout(350);
        confere(`${L} depois de Começar, cont ${v}: leva ao estudo começado`, !!(await rota()), await rota()); await volta();
      }
    }

    // ---------- o link de inscrição, sem carimbo ----------
    const lk = () => p.evaluate(() => {
      const l = document.querySelector('#ins20'), c = document.querySelector('.in2-pasta .pz-canhoto').getBoundingClientRect(), q = l.getBoundingClientRect(), d = document.querySelector('.pz-data');
      let baixo = 0; for (const e of d.children) { const g = e.getBoundingClientRect(); if (g.height) baixo = Math.max(baixo, g.bottom); }
      const g = document.createRange(); g.selectNodeContents(document.querySelector('#ins20-rot')); const t = g.getBoundingClientRect();
      return { casa: l.parentElement.className.slice(0, 24), href: l.href, alvo: l.target, rel: l.rel, txt: document.querySelector('#ins20-rot').textContent, carimbo: document.querySelectorAll('#ins20 svg[class*="car"]').length, svgs: l.querySelectorAll('svg').length,
        dentro: q.left >= c.left - 0.5 && q.right <= c.right + 0.5 && q.bottom <= c.bottom + 0.5, texto: t.left >= c.left + 10 && t.right <= c.right - 10 && t.height < 26, ateData: Math.round(q.top - baixo), alto: Math.round(q.height), canhoto: Math.round(c.height), ing: Math.round(document.querySelector('.in2-ingresso').getBoundingClientRect().height), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    for (const i of ['c', 'a', 'o']) {
      await abre('&cont33=b&ins33=' + i);
      let d = await lk();
      confere(`${L} link ${i}: um link no canhoto verde, sem carimbo, que abre o site da banca em outra aba`, /pz-canhoto/.test(d.casa) && d.href === 'https://www.vunesp.com.br/' && d.alvo === '_blank' && /noopener/.test(d.rel) && d.carimbo === 0 && d.svgs === 1 && d.txt === 'Inscrição pela Vunesp', d);
      confere(`${L} link ${i}, data a definir: dentro do verde, longe da data, área de toque de 44 ou mais, ingresso na altura de sempre (296)`, d.dentro && d.texto && d.ateData >= 6 && d.alto >= 44 && d.ing === 296 && d.sobra === 0, d);
      await p.click('#pz-data-bt'); await p.waitForTimeout(350); d = await lk();
      confere(`${L} link ${i}, formulário aberto: dentro do verde e sem encostar no formulário`, d.dentro && d.ateData >= 4 && d.ing === 296, d);
      await p.fill('#pz-data-campo', '2027-11-14'); await p.click('#pz-data-form button[type=submit]'); await p.waitForTimeout(500); d = await lk();
      confere(`${L} link ${i}, com a data informada: dentro do verde e sem encostar no botão`, d.dentro && d.ateData >= 4 && d.ing === 296, d);
      await p.click('#ins20'); await p.waitForTimeout(350);
      const fora = await p.evaluate(() => (document.querySelector('.d14') || {}).textContent || '');
      confere(`${L} link ${i}: o clique mostra a saída para vunesp.com.br`, (await rota()) === 'fora' && /Você clicou em Inscrição pela Vunesp[\s\S]*vunesp\.com\.br/.test(fora), fora.slice(0, 120)); await volta();
      await p.evaluate(() => document.querySelector('#pz-data-bt').focus()); await p.keyboard.press('Tab');
      const fc = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a, '::after'); return [a.id, s.borderTopStyle, s.borderTopWidth, s.content]; });
      confere(`${L} link ${i}: depois do botão da data, o Tab chega nele e o foco aparece`, fc[0] === 'ins20' && fc[1] === 'solid' && fc[2] === '2px', fc);
      // trocar de prova: o link acompanha (a Fuvest faz a própria inscrição)
      await abre('&cont33=b&ins33=' + i);
      await p.click('.in2-aba.mais'); await p.waitForTimeout(250);
      const pos = await p.evaluate(() => { const b = [...document.querySelectorAll('.pr14 button')].find((x) => x.textContent.trim() === 'Fuvest'); if (!b) return false; b.click(); return true; });
      await p.waitForTimeout(600); d = await lk();
      confere(`${L} Fuvest, link ${i}: um link só, "Inscrição", para fuvest.br, dentro do verde`, pos && (await p.evaluate(() => document.querySelectorAll('#ins20').length)) === 1 && d.txt === 'Inscrição' && d.href === 'https://www.fuvest.br/' && d.dentro && d.ateData >= 6, d);
    }

    // ---------- primeiro acesso ----------
    await p.goto(BASE + '?jeito=a&aluno=novo&cont33=c1&ins33=c'); await p.waitForTimeout(2200);
    const novo = await p.evaluate(() => { const l = document.querySelector('#ins20'); return { c33: document.querySelectorAll('.c33, .c33-solto').length, link: l ? (l.hidden || l.getBoundingClientRect().width === 0 ? 'escondido' : 'visível') : 'não há', sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    confere(`${L} primeiro acesso: sem objeto de continuar, sem link e sem rolagem lateral`, novo.c33 === 0 && novo.link !== 'visível' && novo.sobra === 0, novo);
    await ctx.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
