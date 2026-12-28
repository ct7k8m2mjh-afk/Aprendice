// rodada 32: a página do artefato com a proposta nova (vitrine, antes e depois, respostas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    await p.goto('http://127.0.0.1:8992/index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 4).map((s) => s.id));
    confere(`${L} a proposta nova é a primeira e as anteriores continuam`, secs[0] === 'inicio-r32' && secs[1] === 'inicio-r31' && secs[2] === 'inicio-r30', secs);
    confere(`${L} sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op32-quadro'), quadro = p.frames().find((f) => /inicio-pro32\.html/.test(f.url()));
    confere(`${L} o quadro abriu`, !!quadro);
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument; if (!d || !d.documentElement.dataset.cont32) return null; const h = d.documentElement.dataset, l = d.querySelector('#ins20'); return { cont: h.cont32, ins: h.ins32, obj: d.querySelectorAll('.nv-cont .c32-vai').length, casa: l ? l.parentElement.className.slice(0, 10) : '' }; }, id || 'depois');
    const imgs = await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth));
    confere(`${L} as cinco miniaturas carregaram`, imgs.join() === '940,940,940,1352,1352', imgs);
    confere(`${L} começa no marca-página, com o carimbo no verde`, JSON.stringify(await dentro()) === '{"cont":"a","ins":"g","obj":1,"casa":"in2-ing-b "}', await dentro());
    const borda = await quadro.evaluate(() => { const c = document.documentElement.clientWidth, a = document.querySelector('#cont button').getBoundingClientRect(), z = document.querySelector('#cont button:last-child').getBoundingClientRect(); return [Math.round(a.left), Math.round(c - z.right)]; });
    confere(`${L} o contorno da miniatura marcada cabe no quadro`, borda[0] >= 3 && borda[1] >= 3, borda);
    await q.locator('#cont button[data-c="c"]').click(); await p.waitForTimeout(900);
    confere(`${L} clicar na miniatura troca a tela e marca a miniatura`, (await dentro()).cont === 'c' && await quadro.evaluate(() => document.querySelector('#cont button[data-c="c"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#cont [aria-pressed="true"]').length === 1 && document.querySelector('#cont-s [aria-pressed="true"]').dataset.c === 'c'), await dentro());
    const visto = await p.evaluate(() => { const f = document.getElementById('op32-quadro'), t = f.contentDocument.getElementById('topo').getBoundingClientRect(); return Math.round(f.getBoundingClientRect().top + t.top); });
    confere(`${L} clicar na miniatura leva a página até a tela de baixo`, visto >= 0 && visto < 320, visto);
    await q.locator('#cont-s button[data-c="b"]').click(); await p.waitForTimeout(400);
    confere(`${L} o controle ao lado da tela troca a forma`, (await dentro()).cont === 'b', await dentro());
    // as respostas da página trocam a tela e entram no resumo
    await p.check('input[name=ico32][value="Camaleão"]'); await p.check('input[name=iin32][value="Aprovo"]'); await p.waitForTimeout(500);
    confere(`${L} marcar a resposta mostra a forma na tela`, (await dentro()).cont === 'c', await dentro());
    const resumo = await p.evaluate(() => document.getElementById('r-iop32').textContent);
    confere(`${L} o resumo mostra as duas respostas`, resumo === 'continuar: camaleão, carimbo no verde: aprovo', resumo);
    const espera = () => p.waitForFunction(() => !/Salvando/.test(document.getElementById('op32-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await p.check('input[name=ico32][value="Nenhuma das três"]'); await espera();
    confere(`${L} "Nenhuma das três" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op32-estado').textContent)), await p.evaluate(() => document.getElementById('op32-estado').textContent));
    await p.check('input[name=ico32][value="Folha"]'); await p.check('input[name=iin32][value="Peço mudanças"]'); await espera();
    confere(`${L} "Peço mudanças" no carimbo pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op32-estado').textContent)));
    await p.fill('#op32-obs', 'teste'); await p.click('#op32-salvar'); await espera();
    confere(`${L} com o comentário, não falta mais nada`, !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op32-estado').textContent)), await p.evaluate(() => document.getElementById('op32-estado').textContent));
    // antes e depois lado a lado
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5500);
    const a = await dentro('antes'), d = await dentro('depois');
    confere(`${L} lado a lado: antes com o botão verde e o carimbo no escuro; depois com o objeto e o carimbo no verde`, a && d && a.cont === 'v' && a.ins === 'p' && a.obj === 0 && /in2-ing-a/.test(a.casa) && d.cont === 'b' && d.ins === 'g' && d.obj === 1, [a, d]);
    confere(`${L} lado a lado: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await p.screenshot({ path: `f/i1-${L}-lado.png` });
    // o Continuar funciona de dentro da página do artefato
    await q.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1500);
    const tela = quadro.childFrames().find((f) => /pro32\.html/.test(f.url()) && /cont32=b/.test(f.url())) || quadro.childFrames().find((f) => /pro32\.html/.test(f.url()));
    await tela.evaluate(() => document.querySelector('.nv-cont .c32-vai').click()); await p.waitForTimeout(700);
    confere(`${L} dentro do artefato, o Continuar leva ao estudo`, (await tela.evaluate(() => window.__rota14())) === 'q/cont');
    await tela.evaluate(() => window.vai14('')); await p.waitForTimeout(500);
    // primeiro acesso: a nota avisa; escolher uma forma volta para quem já estuda
    await q.locator('#aluno button[data-a="novo"]').click(); await p.waitForTimeout(2500);
    const novo = await quadro.evaluate(() => ({ nota: document.getElementById('nota').textContent, sem: document.body.classList.contains('sem-formas'), obj: document.getElementById('depois').contentDocument.querySelectorAll('.c32').length }));
    confere(`${L} primeiro acesso: a nota avisa que não há de onde continuar`, /primeiro acesso ainda não há/.test(novo.nota) && novo.sem && novo.obj === 0, novo);
    await q.locator('#cont-s button[data-c="a"]').click(); await p.waitForTimeout(3000);
    confere(`${L} escolher uma forma no primeiro acesso volta para quem já estuda`, (await quadro.evaluate(() => document.querySelector('#aluno [aria-pressed="true"]').dataset.a)) === 'ativo' && ((await dentro()) || {}).obj === 1, await dentro());
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    confere(`${L} só o quadro novo carrega junto com a página`, lazy[0][0] === 'op32-quadro' && lazy[0][1] !== 'lazy' && lazy[1][1] === 'lazy' && lazy[2][1] === 'lazy', lazy);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: `f/i1-${L}.png` });
    await p.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
