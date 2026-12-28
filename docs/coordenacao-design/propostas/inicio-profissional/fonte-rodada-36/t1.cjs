// rodada 36: o Continuar acompanha o estudo (tela e página do artefato), em 1440 e 1280
const { chromium } = require('playwright');
const EX = require('./ex36.json');
const BASE = 'http://127.0.0.1:8996/';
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

    await p.goto(BASE + 'inicio/pro36.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2400);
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
    await p.goto(BASE + 'inicio/pro36.html?jeito=a&aluno=ativo&onde36=2'); await p.waitForTimeout(2200);
    confere(`${L} pelo endereço: abre no exemplo de Química, questão 118`, certo(await cartao(), EX[2].mat, EX[2].sub, EX[2].k, EX[2].n), await cartao());
    // primeiro acesso: sem cartão de continuar; ao começar, ele aparece e acompanha
    await p.goto(BASE + 'inicio/pro36.html?jeito=a&aluno=novo'); await p.waitForTimeout(2200);
    confere(`${L} primeiro acesso: sem objeto de continuar`, await p.evaluate(() => document.querySelectorAll('.c33, .c33-solto').length === 0 && document.documentElement.scrollWidth === document.documentElement.clientWidth));
    await p.click('.op .s9-m.m-qui'); await p.waitForTimeout(250); await p.click('.op .s9-t.m-qui'); await p.waitForTimeout(600);
    await p.click('.bp-bts .pz-tecla-g:not([disabled])'); await p.waitForTimeout(500); await avanca(2); await volta(); c = await cartao();
    confere(`${L} primeiro acesso: depois de começar Química, o cartão aparece na questão 3`, c.mat === 'Química' && /^Questão 3 de \d+$/.test(c.onde) && c.folha === '3' && c.cams === 2 && c.sobra === 0, c);

    // ---------- a página do artefato ----------
    await p.evaluate(() => sessionStorage.clear());   // visita nova: nada estudado ainda
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 3).map((x) => x.id));
    confere(`${L} página: a proposta nova é a primeira e as anteriores continuam`, secs.join() === 'inicio-r36,inicio-r35,inicio-r34', secs);
    confere(`${L} página: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op36-quadro'), quadro = p.frames().find((f) => /inicio-pro36\.html/.test(f.url()));
    confere(`${L} página: o quadro abriu`, !!quadro);
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument, t = (s) => (d && d.querySelector(s) ? d.querySelector(s).textContent : null); return d && d.querySelector('.nv-cont') ? [t('.nv-cont .pz-mat'), t('.nv-cont-onde'), t('.c33-cab b')] : null; }, id);
    confere(`${L} página: as seis miniaturas carregaram`, (await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth))).join() === '2296,2296,2296,2296,2296,2296');
    confere(`${L} página: abre no exemplo de Biologia`, ((await dentro('depois')) || []).join('|') === 'Biologia|Questão 7 de 18|7', await dentro('depois'));
    await q.locator('#ex button[data-i="1"]').click(); await p.waitForTimeout(900);
    confere(`${L} página: tocar em "Matemática, questão 20" muda o cartão da tela e marca o exemplo`, ((await dentro('depois')) || []).join('|') === 'Matemática|Questão 20 de 35|20' && (await quadro.evaluate(() => [...document.querySelectorAll('#ex button')].map((x) => x.getAttribute('aria-pressed')).join())) === 'false,true,false,false,false,false', await dentro('depois'));
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(6000);
    confere(`${L} página, lado a lado: antes parado em Biologia 7, depois no exemplo escolhido`, ((await dentro('antes')) || []).join('|') === 'Biologia|Questão 7 de 18|7' && ((await dentro('depois')) || []).join('|') === 'Matemática|Questão 20 de 35|20', [await dentro('antes'), await dentro('depois')]);
    confere(`${L} página, lado a lado: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await p.screenshot({ path: `f/t1-${L}-lado.png` });
    await q.locator('#vista button[data-v="antes"]').click(); await p.waitForTimeout(1500);
    await q.locator('#ex button[data-i="2"]').click(); await p.waitForTimeout(6000);
    const yCartao = (await quadro.evaluate(() => { const f = document.getElementById('depois'), c = f.contentDocument.querySelector('.nv-cont'), e = f.getBoundingClientRect().width / f.offsetWidth; return f.getBoundingClientRect().top + c.getBoundingClientRect().top * e; })) + (await p.evaluate(() => document.getElementById('op36-quadro').getBoundingClientRect().top));
    confere(`${L} página: e a página desce até o cartão`, yCartao > 40 && yCartao < 700, Math.round(yCartao));
    confere(`${L} página: tocar num exemplo estando no "antes" volta para o depois, já nesse exemplo`, (await quadro.evaluate(() => document.querySelector('#vista button[data-v="depois"]').getAttribute('aria-pressed'))) === 'true' && ((await dentro('depois')) || []).join('|') === 'Química|Questão 118 de 136|118', await dentro('depois'));
    const tela = quadro.childFrames().find((f) => /pro36\.html/.test(f.url()) && !f.isDetached());
    await tela.evaluate(() => document.querySelector('.nv-cont .c33-vai').click()); await p.waitForTimeout(700);
    await tela.click('.sim36-bt'); await tela.click('.t28-volta'); await p.waitForTimeout(700);
    confere(`${L} página: dentro do artefato, estudar e voltar muda o cartão (Química, 119)`, ((await dentro('depois')) || []).join('|') === 'Química|Questão 119 de 136|119', await dentro('depois'));
    confere(`${L} página: com o cartão já mudado pelo estudo, nenhum exemplo fica marcado`, (await quadro.evaluate(() => [...document.querySelectorAll('#ex button')].filter((x) => x.getAttribute('aria-pressed') === 'true').length)) === 0);
    await q.locator('#larg button[data-w="1280"]').click(); await p.waitForTimeout(700); await q.locator('#larg button[data-w="1440"]').click(); await p.waitForTimeout(700);
    confere(`${L} página: trocar a largura não perde o que foi estudado`, ((await dentro('depois')) || []).join('|') === 'Química|Questão 119 de 136|119', await dentro('depois'));
    await q.locator('#vista button[data-v="antes"]').click(); await p.waitForTimeout(1200); await q.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(5000);
    confere(`${L} página: ir ao antes e voltar ao depois não perde o que foi estudado`, ((await dentro('depois')) || []).join('|') === 'Química|Questão 119 de 136|119', await dentro('depois'));
    const espera = () => p.waitForFunction(() => !/Salvando/.test(document.getElementById('op36-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await p.check('input[name=ico36][value="Aprovo"]'); await espera();
    confere(`${L} página: "Aprovo" entra no resumo e não pede comentário`, (await p.evaluate(() => document.getElementById('r-iop36').textContent)) === 'Aprovo' && !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op36-estado').textContent)));
    await p.check('input[name=ico36][value="Peço mudanças"]'); await espera();
    confere(`${L} página: "Peço mudanças" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op36-estado').textContent)));
    await p.fill('#op36-obs', 'teste'); await p.click('#op36-salvar'); await espera();
    confere(`${L} página: com o comentário, não falta mais nada`, !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op36-estado').textContent)));
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    confere(`${L} página: só o quadro novo carrega junto`, lazy[0][0] === 'op36-quadro' && lazy[0][1] !== 'lazy' && lazy[1][1] === 'lazy' && lazy[2][1] === 'lazy', lazy);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: `f/t1-${L}.png` });
    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
