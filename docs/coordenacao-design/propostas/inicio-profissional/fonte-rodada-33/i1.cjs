// rodada 33: a página do artefato com a proposta nova (vitrines, antes e depois, respostas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    await p.goto('http://127.0.0.1:8993/index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 4).map((s) => s.id));
    confere(`${L} a proposta nova é a primeira e as anteriores continuam`, secs[0] === 'inicio-r33' && secs[1] === 'inicio-r32' && secs[2] === 'inicio-r31', secs);
    confere(`${L} sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op33-quadro'), quadro = p.frames().find((f) => /inicio-pro33\.html/.test(f.url()));
    confere(`${L} o quadro abriu`, !!quadro);
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument; if (!d || !d.documentElement.dataset) return null; const h = d.documentElement.dataset, l = d.querySelector('#ins20'); return { cont: h.cont33 || h.cont32, ins: h.ins33 || h.ins32, obj: d.querySelectorAll('.nv-cont .c33-vai, .nv-cont .c32-vai').length, carimbo: d.querySelectorAll('#ins20 .ins32-car').length }; }, id || 'depois');
    const imgs = await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth));
    confere(`${L} as sete miniaturas carregaram`, imgs.join() === '880,880,880,880,920,920,920', imgs);
    confere(`${L} começa na folha, com o link em linha e sem carimbo`, JSON.stringify(await dentro()) === '{"cont":"b","ins":"c","obj":1,"carimbo":0}', await dentro());
    const borda = await quadro.evaluate(() => { const c = document.documentElement.clientWidth, a = document.querySelector('#cont button').getBoundingClientRect(), z = document.querySelector('#cont button:last-child').getBoundingClientRect(); return [Math.round(a.left), Math.round(c - z.right)]; });
    confere(`${L} o contorno da miniatura marcada cabe no quadro`, borda[0] >= 3 && borda[1] >= 3, borda);
    const tit = await quadro.evaluate(() => [...document.querySelectorAll('#cont button b')].map((x) => Math.round(x.getBoundingClientRect().height)));
    confere(`${L} os nomes das miniaturas cabem em até duas linhas`, tit.every((h) => h <= 44), tit);
    await q.locator('#cont button[data-c="c2"]').click(); await p.waitForTimeout(900);
    confere(`${L} clicar na miniatura troca a tela e marca a miniatura`, (await dentro()).cont === 'c2' && await quadro.evaluate(() => document.querySelector('#cont button[data-c="c2"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#cont [aria-pressed="true"]').length === 1 && document.querySelector('#cont-s [aria-pressed="true"]').dataset.c === 'c2'), await dentro());
    const visto = await p.evaluate(() => { const f = document.getElementById('op33-quadro'), t = f.contentDocument.getElementById('topo').getBoundingClientRect(); return Math.round(f.getBoundingClientRect().top + t.top); });
    confere(`${L} clicar na miniatura leva a página até a tela de baixo`, visto >= 0 && visto < 320, visto);
    await q.locator('#lnk-s button[data-i="o"]').click(); await p.waitForTimeout(400);
    confere(`${L} o controle ao lado da tela troca o link`, (await dentro()).ins === 'o' && await quadro.evaluate(() => document.querySelector('#lnk [aria-pressed="true"]').dataset.i === 'o'), await dentro());
    // as respostas da página trocam a tela e entram no resumo
    await p.check('input[name=ico33][value="Camaleão de perto"]'); await p.check('input[name=iin33][value="Cupom"]'); await p.waitForTimeout(500);
    const dd = await dentro();
    confere(`${L} marcar a resposta mostra a forma na tela`, dd.cont === 'c3' && dd.ins === 'a', dd);
    const resumo = await p.evaluate(() => document.getElementById('r-iop33').textContent);
    confere(`${L} o resumo mostra as duas respostas`, resumo === 'continuar: camaleão de perto, link: cupom', resumo);
    const espera = () => p.waitForFunction(() => !/Salvando/.test(document.getElementById('op33-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await p.check('input[name=ico33][value="Nenhuma delas"]'); await espera();
    confere(`${L} "Nenhuma delas" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op33-estado').textContent)), await p.evaluate(() => document.getElementById('op33-estado').textContent));
    await p.check('input[name=ico33][value="Folha"]'); await p.check('input[name=iin33][value="Nenhuma das três"]'); await espera();
    confere(`${L} "Nenhuma das três" no link pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op33-estado').textContent)));
    await p.fill('#op33-obs', 'teste'); await p.click('#op33-salvar'); await espera();
    confere(`${L} com o comentário, não falta mais nada`, !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op33-estado').textContent)), await p.evaluate(() => document.getElementById('op33-estado').textContent));
    // antes e depois lado a lado: o antes é a rodada 32, com o carimbo; folha com folha, camaleão com camaleão
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5500);
    let a = await dentro('antes'), d = await dentro('depois');
    confere(`${L} lado a lado, folha: antes com a folha e o carimbo; depois com a folha e sem carimbo`, a && d && a.cont === 'b' && a.ins === 'g' && a.carimbo === 1 && d.cont === 'b' && d.carimbo === 0 && d.obj === 1, [a, d]);
    await q.locator('#cont-s button[data-c="c1"]').click(); await p.waitForTimeout(900); a = await dentro('antes'); d = await dentro('depois');
    confere(`${L} lado a lado, camaleão: o antes mostra o camaleão da rodada 32`, a.cont === 'c' && d.cont === 'c1', [a, d]);
    confere(`${L} lado a lado: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await p.screenshot({ path: `f/i1-${L}-lado.png` });
    // o Continuar funciona de dentro da página do artefato
    await q.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1500);
    const tela = quadro.childFrames().find((f) => /pro33\.html/.test(f.url()));
    await tela.evaluate(() => document.querySelector('.nv-cont .c33-vai').click()); await p.waitForTimeout(700);
    confere(`${L} dentro do artefato, o Continuar leva ao estudo`, (await tela.evaluate(() => window.__rota14())) === 'q/cont');
    await tela.evaluate(() => window.vai14('')); await p.waitForTimeout(500);
    // primeiro acesso
    await q.locator('#aluno button[data-a="novo"]').click(); await p.waitForTimeout(2500);
    const novo = await quadro.evaluate(() => ({ nota: document.getElementById('nota').textContent, sem: document.body.classList.contains('sem-formas'), obj: document.getElementById('depois').contentDocument.querySelectorAll('.c33').length }));
    confere(`${L} primeiro acesso: a nota avisa que não há de onde continuar`, /primeiro acesso ainda não há/.test(novo.nota) && novo.sem && novo.obj === 0, novo);
    await q.locator('#cont-s button[data-c="b"]').click(); await p.waitForTimeout(3000);
    confere(`${L} escolher uma forma no primeiro acesso volta para quem já estuda`, (await quadro.evaluate(() => document.querySelector('#aluno [aria-pressed="true"]').dataset.a)) === 'ativo' && ((await dentro()) || {}).obj === 1, await dentro());
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    confere(`${L} só o quadro novo carrega junto com a página`, lazy[0][0] === 'op33-quadro' && lazy[0][1] !== 'lazy' && lazy[1][1] === 'lazy' && lazy[2][1] === 'lazy', lazy);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: `f/i1-${L}.png`, fullPage: false });
    await p.evaluate(() => { const s = document.querySelector('#inicio-r33 .textos'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 120); }); await p.waitForTimeout(400); await p.screenshot({ path: `f/i1-${L}-resp.png` });
    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
