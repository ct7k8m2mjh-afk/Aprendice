// rodada 31: a página do artefato com a proposta nova (vitrine, antes e depois, respostas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    await p.goto('http://127.0.0.1:8991/index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 4).map((s) => s.id));
    confere(`${L} a proposta nova é a primeira`, secs[0] === 'inicio-r31' && secs[1] === 'inicio-r30', secs);
    confere(`${L} sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op31-quadro'), quadro = p.frames().find((f) => /inicio-pro31\.html/.test(f.url()));
    confere(`${L} o quadro abriu`, !!quadro);
    const dentro = () => quadro.evaluate(() => { const d = document.getElementById('depois').contentDocument.documentElement.dataset; return { cont: d.cont31, ins: d.ins31 }; });
    const imgs = await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth));
    confere(`${L} as seis miniaturas carregaram`, imgs.join() === '940,940,940,1352,1352,1352', imgs);
    confere(`${L} começa na trilha e no carimbo`, JSON.stringify(await dentro()) === '{"cont":"a","ins":"b"}', await dentro());
    await q.locator('#cont button[data-c="c"]').click(); await q.locator('#lnk button[data-i="a"]').click(); await p.waitForTimeout(400);
    confere(`${L} clicar na miniatura troca a tela`, JSON.stringify(await dentro()) === '{"cont":"c","ins":"a"}', await dentro());
    confere(`${L} a miniatura escolhida fica marcada`, await quadro.evaluate(() => document.querySelector('#cont button[data-c="c"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#cont [aria-pressed="true"]').length === 1));
    // as respostas da página trocam a tela e entram no resumo
    await p.check('input[name=ico31][value="Anel"]'); await p.check('input[name=iin31][value="Linha"]'); await p.waitForTimeout(500);
    confere(`${L} marcar a resposta mostra a forma na tela`, JSON.stringify(await dentro()) === '{"cont":"b","ins":"c"}', await dentro());
    const resumo = await p.evaluate(() => document.getElementById('r-iop31').textContent);
    confere(`${L} o resumo mostra as duas escolhas`, resumo === 'continuar: anel, inscrição: linha', resumo);
    await p.check('input[name=ico31][value="Nenhuma das três"]'); await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op31-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    confere(`${L} "Nenhuma das três" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op31-estado').textContent)), await p.evaluate(() => document.getElementById('op31-estado').textContent));
    // antes e depois lado a lado
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5000);
    const lado = await quadro.evaluate(() => { const a = document.getElementById('antes'), d = document.getElementById('depois'); return { antes: a.contentWindow.location.pathname, depois: d.contentWindow.location.pathname, velho: !!a.contentDocument.querySelector('.nv-cont .nv-tecla-x.pz-tecla') && !a.contentDocument.querySelector('.c31'), novo: !!d.contentDocument.querySelector('.c31'), insAntes: a.contentDocument.documentElement.dataset.ins29 }; });
    confere(`${L} antes = rodada 30 (botão e faixa escura), depois = rodada 31`, /pro30/.test(lado.antes) && /pro31/.test(lado.depois) && lado.velho && lado.novo && lado.insAntes === 'b', lado);
    await p.screenshot({ path: `f/i1-${L}-lado.png` });
    await q.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1500);
    // o Continuar funciona de dentro da página do artefato e a página acompanha
    await q.locator('#cont button[data-c="a"]').click(); await p.waitForTimeout(400);
    await q.frameLocator('#depois').locator('.c31-a').click(); await p.waitForTimeout(900);
    confere(`${L} dentro do artefato, o Continuar leva à tela de questões`, await quadro.evaluate(() => document.getElementById('depois').contentWindow.__rota14()) === 'q/cont');
    await quadro.evaluate(() => document.getElementById('depois').contentWindow.vai14('')); await p.waitForTimeout(800);
    await p.evaluate(() => scrollTo(0, document.getElementById('inicio-r31').getBoundingClientRect().top + scrollY - 160)); await p.waitForTimeout(500);
    await p.screenshot({ path: `f/i1-${L}.png` });
    // clicar numa miniatura leva a página até a tela
    const y0 = await p.evaluate(() => scrollY);
    await q.locator('#lnk button[data-i="a"]').click(); await p.waitForTimeout(1400);
    const pos = await p.evaluate(() => { const f = document.getElementById('op31-quadro'), t = f.contentDocument.getElementById('topo').getBoundingClientRect(); return Math.round(f.getBoundingClientRect().top + t.top); });
    confere(`${L} clicar numa miniatura leva a página até os controles da tela`, pos >= 0 && pos < 260 && (await p.evaluate(() => scrollY)) > y0, pos);
    await p.screenshot({ path: `f/i1-${L}-tela.png` });
    // primeiro acesso: a nota avisa e as miniaturas deixam de aparecer marcadas; escolher uma forma volta para quem já estuda
    await q.locator('#aluno button[data-a="novo"]').click(); await p.waitForTimeout(2500);
    const novo = await quadro.evaluate(() => ({ nota: document.getElementById('nota').textContent, sem: document.body.classList.contains('sem-formas'), c31: document.getElementById('depois').contentDocument.querySelectorAll('.c31').length }));
    confere(`${L} primeiro acesso: a nota avisa que não há de onde continuar`, /primeiro acesso ainda não há/.test(novo.nota) && novo.sem && novo.c31 === 0, novo);
    await q.locator('#cont-s button[data-c="b"]').click(); await p.waitForTimeout(3000);
    const volta = await quadro.evaluate(() => ({ aluno: document.querySelector('#aluno [aria-pressed="true"]').dataset.a, sem: document.body.classList.contains('sem-formas'), anel: document.getElementById('depois').contentDocument.querySelectorAll('.c31-b').length }));
    confere(`${L} escolher uma forma no primeiro acesso volta para quem já estuda, com a forma na tela`, volta.aluno === 'ativo' && !volta.sem && volta.anel === 1, volta);
    const borda = await quadro.evaluate(() => { const b = document.querySelector('#cont [aria-pressed="true"]').getBoundingClientRect(); return [Math.round(b.left), Math.round(document.documentElement.clientWidth - document.querySelector('#lnk button:last-child').getBoundingClientRect().right)]; });
    confere(`${L} o contorno da miniatura marcada cabe no quadro (3 px de cada lado)`, borda[1] >= 3 && (await quadro.evaluate(() => document.querySelector('#cont button').getBoundingClientRect().left)) >= 3, borda);
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    console.log(L, 'quadros:', JSON.stringify(lazy));
    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
