// rodada 36: o Continuar acompanha o estudo (tela e página do artefato), em 1440 e 1280
const { chromium } = require('playwright');
const EX = require('./ex36.json');
const BASE = 'http://127.0.0.1:8998/';
const ALVO = process.env.ALVO || 'pro38';   // rodada 38: a mesma bateria, apontada para o arquivo novo (a parte da página do artefato fica de fora)
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 } });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push(L + ' console: ' + m.text().slice(0, 160)); });
    const rota = () => p.evaluate(() => window.__rota14());
    const volta = async () => { await p.click('.t28-volta'); await p.waitForTimeout(350); };
    const continuar = async () => { await p.evaluate(() => document.querySelector('.nv-cont .c33-vai').click()); await p.waitForTimeout(350); };
    const avanca = async (n) => { for (let i = 0; i < n; i++) await p.click('.sim36-bt'); await p.waitForTimeout(120); };
    const cartao = () => p.evaluate(() => { const q = (s) => document.querySelector(s), t = (s) => (q(s) ? q(s).textContent : null), f = q('.nv-cont-faixa');
      return { cls: q('.nv-cont').className, mat: t('.nv-cont .pz-mat'), tema: t('.nv-cont-tema'), onde: t('.nv-cont-onde'), folha: t('.c33-cab b'), rotulo: q('.nv-cont .c33-vai') ? q('.nv-cont .c33-vai').getAttribute('aria-label') : null,
        cams: document.querySelectorAll('.nv-cont img.c33-cam35').length, h: f ? Math.round(f.getBoundingClientRect().height) : null, sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, img: q('.nv-cont-faixa > img') && q('.nv-cont-faixa > img').complete && q('.nv-cont-faixa > img').naturalWidth > 0 }; });
    const sim = () => p.evaluate(() => { const q = (s) => document.querySelector(s); return q('.sim36') ? { onde: q('.sim36-onde').textContent, bt: q('.sim36-bt').textContent, parado: q('.sim36-bt').disabled, oque: q('.t28-oque').textContent, foco: document.activeElement ? document.activeElement.className : '' } : null; });
    const certo = (c, mat, tema, k, n) => c.mat === mat && c.tema === tema && c.onde === `Questão ${k} de ${n}` && c.folha === String(k) && new RegExp(`questão ${k} de ${n}, `).test(c.rotulo || '') && c.cams === 2 && c.h === 134 && c.sobra === 0 && c.img;

    await p.goto(BASE + 'inicio/' + ALVO + '.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2400);
    let c = await cartao();
    confere(`${L} abre no exemplo de sempre: Biologia, questão 7 de 18, com a folha no 7`, certo(c, 'Biologia', 'Genética: 1ª lei de Mendel', 7, 18) && /m-bio/.test(c.cls), c);
    // continuar, avançar cinco questões e voltar: o cartão e a folha mostram a 12
    await continuar(); let s = await sim();
    confere(`${L} Continuar abre o estudo na questão 7 e o teste mostra a mesma`, (await rota()) === 'q/cont' && s && /questão 7 de 18/.test(s.onde) && /Abre na questão 7 de 18/.test(s.oque) && s.bt === 'Passar para a questão 8', s);
    await avanca(5); s = await sim();
    confere(`${L} avançar cinco questões: o teste mostra a 12 e o foco fica no botão`, /questão 12 de 18/.test(s.onde) && s.bt === 'Passar para a questão 13' && /sim36-bt/.test(s.foco), s);
    await volta(); c = await cartao();
    confere(`${L} de volta ao Início: o cartão e a folha mostram a questão 12`, (await rota()) === '' && certo(c, 'Biologia', 'Genética: 1ª lei de Mendel', 12, 18), c);
    await continuar(); s = await sim();
    confere(`${L} Continuar de novo abre na 12`, /questão 12 de 18/.test(s.onde) && /Abre na questão 12 de 18/.test(s.oque), s);
    await avanca(6); s = await sim();
    confere(`${L} na última questão o botão para e o foco vai para Voltar ao Início`, /questão 18 de 18/.test(s.onde) && s.parado && s.bt === 'Esta é a última questão' && /t28-volta/.test(s.foco), s);
    await volta(); c = await cartao();
    confere(`${L} cartão na última questão: 18 de 18`, certo(c, 'Biologia', 'Genética: 1ª lei de Mendel', 18, 18), c);
    // outra tela que não é estudo não mexe no cartão
    await p.evaluate(() => window.vai14('flashcards')); await p.waitForTimeout(250); await volta();
    confere(`${L} visitar outra aba e voltar não muda o cartão`, certo(await cartao(), 'Biologia', 'Genética: 1ª lei de Mendel', 18, 18));
    // começar outra matéria no plano: o cartão passa para ela
    await p.click('.op .s9-m.m-mat'); await p.waitForTimeout(250); await p.click('.op .s9-t.m-mat'); await p.waitForTimeout(600);
    await p.click('.bp-bts .pz-tecla-g:not([disabled])'); await p.waitForTimeout(500);
    const rMat = await rota(); s = await sim();
    confere(`${L} Começar Matemática no plano abre o estudo na questão 1`, /^q\/mat\|/.test(rMat) && s && /questão 1 de \d+/.test(s.onde), [rMat, s]);
    const nMat = +(s.onde.match(/de (\d+)/) || [])[1];
    await avanca(3); await volta(); c = await cartao();
    confere(`${L} de volta: o cartão é de Matemática, na questão 4, com a folha no 4 e a cor da matéria`, c.mat === 'Matemática' && /m-mat/.test(c.cls) && c.onde === `Questão 4 de ${nMat}` && c.folha === '4' && c.cams === 2 && c.h === 134 && c.sobra === 0, c);
    await continuar(); s = await sim();
    confere(`${L} Continuar leva ao estudo de Matemática, na questão 4, e a tela diz onde parou`, (await rota()) === rMat && /questão 4 de/.test(s.onde) && /^Matemática, .+\. Abre na questão 4 de \d+, onde você parou\.$/.test(s.oque), [await rota(), s]);
    await volta();
    // sair e voltar (recarregar a tela): o cartão continua no que foi estudado
    await p.reload(); await p.waitForTimeout(2200); c = await cartao();
    confere(`${L} recarregar a tela: o cartão continua em Matemática, na questão 4`, c.mat === 'Matemática' && /m-mat/.test(c.cls) && c.onde === `Questão 4 de ${nMat}` && c.folha === '4' && c.cams === 2 && c.h === 134, c);
    await continuar(); confere(`${L} e o Continuar, depois de recarregar, leva ao mesmo estudo`, (await rota()) === rMat && /questão 4 de/.test((await sim()).onde), await rota()); await avanca(1); await volta();
    await p.reload(); await p.waitForTimeout(2200); confere(`${L} recarregar de novo: questão 5`, (await cartao()).onde === `Questão 5 de ${nMat}`, await cartao());
    await p.evaluate(() => window.vai14('q/cont')); await p.waitForTimeout(250); confere(`${L} Biologia continua guardada na 18 depois de recarregar`, /questão 18 de 18/.test((await sim()).onde)); await volta();
    confere(`${L} e abrir Biologia de novo traz o cartão de volta para ela`, (await cartao()).mat === 'Biologia' && (await cartao()).onde === 'Questão 18 de 18', await cartao());
    // a revisão do dia aberta por outro caminho também vira o cartão
    await p.evaluate(() => window.vai14('q/rev')); await p.waitForTimeout(250); await avanca(2); await volta(); c = await cartao();
    confere(`${L} abrir a revisão do dia e voltar: o cartão passa para a revisão, na questão 3`, c.mat === 'Revisão' && c.onde === 'Questão 3 de 14' && c.folha === '3' && c.h === 134, c);
    await continuar(); confere(`${L} e o Continuar leva à revisão`, (await rota()) === 'q/rev'); await volta();
    // os exemplos
    for (let i = 0; i < EX.length; i++) { const x = EX[i];
      await p.evaluate((i) => window.mostraOnde36(i), i); await p.waitForTimeout(350); c = await cartao();
      confere(`${L} exemplo ${x.mat}, questão ${x.k}: cartão, folha e cor certos, mesma altura`, certo(c, x.mat, x.sub, x.k, x.n), c);
      await continuar(); s = await sim();
      confere(`${L} exemplo ${x.mat}: Continuar leva ao estudo certo, na questão ${x.k}`, (await rota()) === x.r && s && new RegExp(`questão ${x.k} de ${x.n}`).test(s.onde) && s.oque.endsWith(`Abre na questão ${x.k} de ${x.n}${x.k > 1 ? ', onde você parou' : ''}.`) && s.parado === (x.k === x.n), [await rota(), s]);
      await volta();
    }
    // teclado: Tab até o objeto e Enter
    await p.mouse.click(5, 5); let achou = false;
    for (let i = 0; i < 90 && !achou; i++) { await p.keyboard.press('Tab'); achou = await p.evaluate(() => document.activeElement && document.activeElement.classList.contains('c33-vai')); }
    if (achou) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
    confere(`${L} pelo teclado o Continuar leva ao estudo do cartão`, achou && (await rota()) === EX[EX.length - 1].r, await rota());
    // pelo endereço
    await p.goto(BASE + 'inicio/' + ALVO + '.html?jeito=a&aluno=ativo&onde36=2'); await p.waitForTimeout(2200);
    confere(`${L} pelo endereço: abre no exemplo de Química, questão 118`, certo(await cartao(), EX[2].mat, EX[2].sub, EX[2].k, EX[2].n), await cartao());
    // primeiro acesso: sem cartão de continuar; ao começar, ele aparece e acompanha
    await p.goto(BASE + 'inicio/' + ALVO + '.html?jeito=a&aluno=novo'); await p.waitForTimeout(2200);
    confere(`${L} primeiro acesso: sem objeto de continuar`, await p.evaluate(() => document.querySelectorAll('.c33, .c33-solto').length === 0 && document.documentElement.scrollWidth === document.documentElement.clientWidth));
    await p.click('.op .s9-m.m-qui'); await p.waitForTimeout(250); await p.click('.op .s9-t.m-qui'); await p.waitForTimeout(600);
    await p.click('.bp-bts .pz-tecla-g:not([disabled])'); await p.waitForTimeout(500); await avanca(2); await volta(); c = await cartao();
    confere(`${L} primeiro acesso: depois de começar Química, o cartão aparece na questão 3`, c.mat === 'Química' && /^Questão 3 de \d+$/.test(c.onde) && c.folha === '3' && c.cams === 2 && c.sobra === 0, c);

    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
