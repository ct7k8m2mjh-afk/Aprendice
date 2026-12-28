// rodada 32: o protótipo (inicio/pro32.html). As três formas do Continuar e o carimbo no canhoto verde, em 1440 e 1280.
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8992/inicio/pro32.html';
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
    const OBJ = { a: '.c32-fita', b: '.c32-folha .c32-papel', c: '.c32-cam' }, BEIRA = { a: '.c32-mao', b: '.c32-adesivo', c: '.c32-cam' };
    // medidas do cartão e do objeto de cada forma
    const mede = (v) => p.evaluate(([obj, beira]) => {
      const r = (e) => e.getBoundingClientRect(), f = r(document.querySelector('.nv-cont-faixa')), bt = document.querySelector('.nv-cont .c32-vai'), o = r(document.querySelector(obj)), txt = r(document.querySelector('.nv-cont-txt'));
      const ing = r(document.querySelector('.in2-ingresso')), prox = r([...document.querySelectorAll('.op > *')].find((e) => e.getBoundingClientRect().height > 20)), velho = document.querySelector('.nv-cont .nv-tecla-x.pz-tecla');
      // o texto do cartão não pode ficar embaixo do objeto: mede a última letra de cada linha
      let fim = 0; for (const e of document.querySelectorAll('.nv-cont-txt h2, .nv-cont-txt .pz-mat, .nv-cont-txt .nv-cont-tema, .nv-cont-txt .nv-cont-onde')) { const g = document.createRange(); g.selectNodeContents(e); for (const q of g.getClientRects()) fim = Math.max(fim, q.right); }
      return { n: document.querySelectorAll('.nv-cont .c32-vai').length, velho: velho ? getComputedStyle(velho).display : 'não há', rotulo: bt.getAttribute('aria-label'), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        cartao: [Math.round(f.width), Math.round(f.height)], dentroLado: o.left >= f.left && o.right <= f.right - 14, acima: Math.round(f.top - o.top), abaixo: Math.round(o.bottom - f.bottom), ateIngresso: Math.round(o.top - ing.bottom), ateProximo: Math.round(prox.top - o.bottom),
        folgaTexto: Math.round(r(document.querySelector(beira)).left - fim), txtDir: Math.round(txt.right) };
    }, [OBJ[v], BEIRA[v]]);

    // ---------- as três formas ----------
    for (const v of ['a', 'b', 'c']) {
      await abre('&cont32=' + v + '&ins32=g');
      const d = await mede(v);
      confere(`${L} cont ${v}: um objeto só, botão antigo escondido, sem rolagem lateral`, d.n === 1 && d.velho === 'none' && d.sobra === 0, d);
      confere(`${L} cont ${v}: o nome para leitor de tela diz continuar e a questão`, /Continu/.test(d.rotulo) && /questão 7 de 18, Biologia, Genética/.test(d.rotulo) && (await p.evaluate(() => { const b = document.querySelector('.nv-cont .c32-vai'), t = b.innerText.replace(/\s+/g, ' ').trim(); return !t || b.getAttribute('aria-label').startsWith(t); })), d.rotulo);
      confere(`${L} cont ${v}: o objeto fica dentro do cartão pelos lados e longe do texto`, d.dentroLado && d.folgaTexto >= 24, d);
      confere(`${L} cont ${v}: não encosta no ingresso de cima nem no bloco de baixo`, d.ateIngresso >= 8 && (v === 'b' || d.ateProximo >= 4), d);   // a folha é cortada na beira do cartão (conferido abaixo)
      confere(`${L} cont ${v}: o cartão continua com a altura de antes (134)`, d.cartao[1] === 134, d.cartao);
      if (v === 'a') confere(`${L} marca-página: a fita começa na beira de cima e sobra de 10 a 16 px embaixo`, d.acima >= -1 && d.acima <= 0 && d.abaixo >= 10 && d.abaixo <= 16, d);
      if (v === 'b') confere(`${L} folha: espia de 10 a 24 px acima do cartão e é cortada na beira de baixo`, d.acima >= 7 && d.acima <= 24 && (await p.evaluate(() => { const z = document.querySelector('.c32-folha').getBoundingClientRect(), f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return Math.abs(z.bottom - f.bottom) < 1.5; })), d);
      if (v === 'c') confere(`${L} camaleão: a imagem carregou e cabe no cartão`, (await p.evaluate(() => { const i = document.querySelector('.c32-cam'); return i.complete && i.naturalWidth === 704; })) && d.acima <= 0 && d.abaixo <= 0, d);
      // clique no objeto
      const alvo = await p.evaluate((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + Math.min(q.height / 2, 60)]; }, OBJ[v]);
      await p.mouse.click(alvo[0], alvo[1]); await p.waitForTimeout(350);
      const tela = await p.evaluate(() => (document.querySelector('.d14') || {}).textContent || '');
      confere(`${L} cont ${v}: clicar no objeto leva ao estudo`, (await rota()) === 'q/cont' && /Você clicou em Continuar[\s\S]*questão 7 de 18/.test(tela), [await rota(), tela.slice(0, 90)]);
      await volta();
      confere(`${L} cont ${v}: de volta ao Início, o objeto continua lá`, (await p.evaluate(() => document.querySelectorAll('.nv-cont .c32-vai').length)) === 1);
      // clique no texto do cartão (o cartão inteiro leva)
      const tx = await p.evaluate(() => { const q = document.querySelector('.nv-cont-onde').getBoundingClientRect(); return [q.left + 30, q.top + q.height / 2]; });
      await p.mouse.click(tx[0], tx[1]); await p.waitForTimeout(350);
      confere(`${L} cont ${v}: clicar no texto do cartão também leva`, (await rota()) === 'q/cont', await rota()); await volta();
      // teclado: Tab até o objeto, foco visível, Enter leva
      await p.mouse.click(5, 5); let achou = false;
      for (let i = 0; i < 90 && !achou; i++) { await p.keyboard.press('Tab'); achou = await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('c32-vai')); }
      const foco = achou ? await p.evaluate(() => { const s = getComputedStyle(document.activeElement, '::before'); return [s.outlineStyle, s.outlineWidth]; }) : null;
      confere(`${L} cont ${v}: o Tab chega ao objeto e o foco aparece em volta do cartão`, achou && foco[0] === 'solid' && foco[1] === '2px', foco);
      if (achou) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); confere(`${L} cont ${v}: Enter leva ao estudo`, (await rota()) === 'q/cont', await rota()); await volta(); }
      // estudos curtos e compridos: o objeto não sai do lugar
      for (const [k, n] of [[1, 1], [9, 9], [45, 45], [118, 120]]) {
        await p.evaluate(([k, n, v]) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont32(v); }, [k, n, v]); await p.waitForTimeout(120);
        const e = await mede(v);
        confere(`${L} cont ${v}, questão ${k} de ${n}: objeto no lugar, sem rolagem lateral`, e.n === 1 && e.sobra === 0 && e.dentroLado && e.folgaTexto >= 24 && e.cartao[1] === 134 && new RegExp(`questão ${k} de ${n}`).test(e.rotulo), e);
        if (v === 'a') confere(`${L} marca-página, questão ${k}: o número cabe na fita`, await p.evaluate(() => { const f = document.querySelector('.c32-fita').getBoundingClientRect(), n = document.querySelector('.c32-fita b'); const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); return q.left >= f.left + 7 && q.right <= f.right - 7; }));
      }
    }

    // ---------- 'v': o botão de antes (para o quadro do antes) ----------
    await abre('&cont32=v&ins32=p');
    const antes = await p.evaluate(() => { const v = document.querySelector('.nv-cont .nv-tecla-x.pz-tecla'), l = document.querySelector('#ins20'); return { c32: document.querySelectorAll('.nv-cont .c32, .nv-cont .c32-solto').length, velho: v && getComputedStyle(v).display !== 'none' && v.getBoundingClientRect().width > 60, casa: l.parentElement.className.slice(0, 12), lado: Math.round(l.getBoundingClientRect().width), ing: Math.round(document.querySelector('.in2-ingresso').getBoundingClientRect().height) }; });
    confere(`${L} antes: botão verde de volta, sem objeto, carimbo no corpo escuro e ingresso na altura de antes`, antes.c32 === 0 && antes.velho && /in2-ing-a/.test(antes.casa) && antes.lado > 120 && antes.ing === 296, antes);

    // ---------- depois de "Começar" num cartão do plano ----------
    await abre('&cont32=a&ins32=g');
    await p.click('.op .s9-m.m-mat'); await p.waitForTimeout(500);
    await p.click('.op .s9-t.m-mat'); await p.waitForTimeout(600);
    const tem = await p.evaluate(() => { const b = document.querySelector('.bp-bts .pz-tecla-g:not([disabled])'); if (!b) return false; b.click(); return true; });
    confere(`${L} depois de Começar: achou um cartão do plano com Começar`, tem);
    if (tem) {
      await p.waitForTimeout(500); await volta();
      for (const v of ['a', 'b', 'c']) {
        await p.evaluate((x) => window.mudaCont32(x), v); await p.waitForTimeout(250);
        const d = await mede(v), onde = await p.evaluate(() => [document.querySelector('.nv-cont-onde').textContent, document.querySelector('.nv-cont').className]);
        confere(`${L} depois de Começar, cont ${v}: objeto redesenhado na questão 1, na cor da matéria nova`, d.n === 1 && /questão 1 de/.test(d.rotulo) && /Questão 1 de/.test(onde[0]) && /m-mat/.test(onde[1]) && d.dentroLado && d.folgaTexto >= 24, [d, onde]);
        await p.click('.nv-cont .c32-vai', { force: true }); await p.waitForTimeout(350);
        confere(`${L} depois de Começar, cont ${v}: leva ao estudo começado`, !!(await rota()), await rota()); await volta();
      }
    }

    // ---------- o carimbo no canhoto verde ----------
    await abre('&cont32=a&ins32=g');
    const car = () => p.evaluate(() => {
      const l = document.querySelector('#ins20'), c = document.querySelector('.in2-pasta .pz-canhoto').getBoundingClientRect(), s = l.querySelector('.ins32-car'), d = document.querySelector('.pz-data');
      // o círculo de verdade (a caixa do link gira e a medida dela fica maior que o desenho)
      const q = l.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, raio = l.offsetWidth / 2;
      let baixo = 0; for (const e of d.children) { const g = e.getBoundingClientRect(); if (g.height && Math.abs((g.left + g.right) / 2 - cx) < g.width / 2 + raio) baixo = Math.max(baixo, g.bottom); }
      return { casa: l.parentElement.className.slice(0, 24), href: l.href, alvo: l.target, rel: l.rel, lado: l.offsetWidth, cor: getComputedStyle(l).color, arcos: [...s.querySelectorAll('textPath')].map((t) => t.textContent), nome: l.textContent.replace(/\s+/g, ' ').trim().slice(0, 60),
        pe: Math.round(c.bottom - (cy + raio)), dir: Math.round(c.right - (cx + raio)), esq: Math.round(cx - raio - c.left), ateData: Math.round(cy - raio - baixo), canhoto: Math.round(c.height), ing: Math.round(document.querySelector('.in2-ing-a').getBoundingClientRect().height), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    let d = await car();
    confere(`${L} carimbo: mora no canhoto verde, com a tinta escura, e abre o site da banca em outra aba`, /pz-canhoto/.test(d.casa) && d.href === 'https://www.vunesp.com.br/' && d.alvo === '_blank' && /noopener/.test(d.rel) && d.cor === 'rgb(43, 39, 34)' && d.lado >= 104, d);
    confere(`${L} carimbo: "Inscrição" em cima e "pela Vunesp" embaixo; o nome do link continua para leitor de tela`, d.arcos.join('|') === 'Inscrição|pela Vunesp' && /Inscrição pela Vunesp/.test(d.nome), d);
    confere(`${L} carimbo, data a definir: inteiro dentro do verde e longe da data`, d.pe >= 8 && d.dir >= 12 && d.esq >= 12 && d.ateData >= 8 && d.sobra === 0, d);
    const alturas = [d.canhoto, d.ing];
    await p.click('#pz-data-bt'); await p.waitForTimeout(350); d = await car();
    confere(`${L} carimbo, formulário aberto: inteiro dentro do verde e longe do formulário`, d.pe >= 8 && d.ateData >= 8 && d.canhoto === alturas[0], d);
    await p.fill('#pz-data-campo', '2027-11-14'); await p.click('#pz-data-form button[type=submit]'); await p.waitForTimeout(500); d = await car();
    confere(`${L} carimbo, com a data informada: inteiro dentro do verde, sem encostar no botão, ingresso na mesma altura`, d.pe >= 8 && d.ateData >= 6 && d.canhoto === alturas[0] && d.ing === alturas[1], d);
    const selo = await p.evaluate(() => { const k = document.querySelector('.pz-data-k').getBoundingClientRect(), s = document.querySelector('#pz-data-selo').getBoundingClientRect(), c = document.querySelector('.in2-pasta .pz-canhoto').getBoundingClientRect(); return [Math.abs((k.top + k.bottom) / 2 - (s.top + s.bottom) / 2) < 3, Math.round(k.left - c.left), Math.round(c.right - s.right), Math.round(s.left - k.right)]; });
    confere(`${L} com a data: o selo "sua data" fica ao lado do título, os dois dentro do canhoto`, selo[0] && selo[1] >= 12 && selo[2] >= 12 && selo[3] >= 6, selo);
    await p.click('#pz-data-bt'); await p.waitForTimeout(350);
    const ordem = await p.evaluate(() => [...document.querySelectorAll('#pz-data-form > span > *')].map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().left)]));
    confere(`${L} trocar a data: Salvar vem antes de Cancelar, como antes`, ordem.length === 2 && ordem[0][0] === 'Salvar' && ordem[0][1] < ordem[1][1], ordem);
    await p.click('#pz-data-cancela'); await p.waitForTimeout(300);
    // o clique no carimbo mostra para onde ele leva
    await p.click('#ins20'); await p.waitForTimeout(350);
    const fora = await p.evaluate(() => (document.querySelector('.d14') || {}).textContent || '');
    confere(`${L} carimbo: o clique mostra a saída para vunesp.com.br`, (await rota()) === 'fora' && /Você clicou em Inscrição pela Vunesp[\s\S]*vunesp\.com\.br/.test(fora), fora.slice(0, 120)); await volta();
    // foco pelo teclado
    await p.evaluate(() => document.querySelector('#pz-data-bt').focus()); await p.keyboard.press('Tab');
    const fc = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a, '::after'); return [a.id, s.borderTopStyle, s.borderTopColor, s.borderTopWidth]; });
    confere(`${L} carimbo: depois do botão da data, o Tab chega nele e o foco aparece`, fc[0] === 'ins20' && fc[1] === 'solid' && fc[2] === 'rgb(43, 39, 34)', fc);
    // trocar de prova: o carimbo acompanha (a Fuvest faz a própria inscrição)
    await abre('&cont32=a&ins32=g');
    await p.click('.in2-aba.mais'); await p.waitForTimeout(250);
    const pos = await p.evaluate(() => { const b = [...document.querySelectorAll('.pr14 button')].find((x) => x.textContent.trim() === 'Fuvest'); if (!b) return false; b.click(); return true; });
    await p.waitForTimeout(600); d = await car();
    confere(`${L} Fuvest: um carimbo só, "Inscrição" e "Fuvest", para fuvest.br, dentro do verde`, pos && (await p.evaluate(() => document.querySelectorAll('#ins20').length)) === 1 && d.arcos.join('|') === 'Inscrição|Fuvest' && d.href === 'https://www.fuvest.br/' && d.pe >= 8 && d.ateData >= 8, d);

    // ---------- primeiro acesso: não há de onde continuar; sem prova, não há carimbo ----------
    await p.goto(BASE + '?jeito=a&aluno=novo&cont32=a&ins32=g'); await p.waitForTimeout(2200);
    const novo = await p.evaluate(() => { const l = document.querySelector('#ins20'); return { c32: document.querySelectorAll('.c32, .c32-solto').length, link: l ? (l.hidden || l.getBoundingClientRect().width === 0 ? 'escondido' : 'visível') : 'não há', sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    confere(`${L} primeiro acesso: sem objeto de continuar, sem carimbo e sem rolagem lateral`, novo.c32 === 0 && novo.link !== 'visível' && novo.sobra === 0, novo);
    await ctx.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
