// rodada 34: os textos do ingresso no primeiro acesso (tela e página do artefato), em 1440 e 1280
const { chromium } = require('playwright');
const T = { a: ['Selecione seu vestibular', 'Digite o nome do vestibular ou da universidade', 'O estudo segue o vestibular selecionado.', 'Nenhum vestibular encontrado. Tente o nome da universidade ou da cidade.'],
  b: ['Selecione sua prova', 'Digite o nome da prova ou da universidade', 'O conteúdo é priorizado conforme a prova.', 'Nenhuma prova encontrada. Tente o nome da universidade ou da cidade.'],
  c: ['Defina sua prova-alvo', 'Pesquise por prova ou universidade', 'Questões e simulados seguem a prova.', 'Nenhuma prova encontrada. Tente o nome da universidade ou da cidade.'],
  0: ['Onde você quer passar?', 'Busque a prova ou a universidade', 'A prova manda no seu estudo.', 'Não achamos essa prova. Tente o nome da universidade ou da cidade.'] };
(async () => {
  const b = await chromium.launch(); const ok = [], falhou = [], erros = [];
  const confere = (n, c, x) => (c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x)));
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 } });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 260)));
    const le = () => p.evaluate(() => { const c = document.querySelector('#sp18-campo'), t = document.querySelector('#sp17-t'), v = document.querySelector('.sp17-c'), can = document.querySelector('.pz-canhoto').getBoundingClientRect(), vr = v.getBoundingClientRect(), n = document.querySelector('.sp18-nada');
      return { t: t.textContent, tAlt: Math.round(t.getBoundingClientRect().height), campo: c.placeholder, rot: c.getAttribute('aria-label'), verde: v.textContent, nada: n.textContent, dentro: vr.left >= can.left + 12 && vr.right <= can.right - 12 && vr.top >= can.top + 40 && vr.bottom <= can.bottom - 40, ing: Math.round(document.querySelector('.in2-ingresso').getBoundingClientRect().height), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    const alt = L === 1440 ? 236 : 228;
    for (const v of ['a', 'b', 'c', '0']) {
      await p.goto('http://127.0.0.1:8994/inicio/pro34.html?jeito=a&aluno=novo&texto34=' + v); await p.waitForTimeout(2200);
      const d = await le();
      confere(`${L} texto ${v}: título, campo (e nome para leitor de tela), canhoto e aviso certos`, d.t === T[v][0] && d.campo === T[v][1] && d.rot === T[v][1] && d.verde === T[v][2] && d.nada === T[v][3], d);
      confere(`${L} texto ${v}: título numa linha, frase dentro do canhoto, ingresso na altura de sempre, sem rolagem lateral`, d.tAlt < 50 && d.dentro && d.ing === alt && d.sobra === 0, d);
      // a busca continua funcionando: acha a Fuvest e avisa quando não acha
      await p.fill('#sp18-campo', 'fuv'); await p.waitForTimeout(400);
      const lista = await p.evaluate(() => [...document.querySelectorAll('#sp18-lista [role=option]')].map((o) => o.textContent.trim().slice(0, 30)));
      confere(`${L} texto ${v}: a busca acha a Fuvest`, lista.some((x) => /Fuvest/.test(x)), lista);
      await p.fill('#sp18-campo', 'zzzz'); await p.waitForTimeout(400);
      const n = await p.evaluate(() => { const e = document.querySelector('.sp18-nada'); return [e.hidden, e.textContent]; });
      confere(`${L} texto ${v}: busca sem resultado mostra o aviso da versão`, n[0] === false && n[1] === T[v][3], n);
      await p.fill('#sp18-campo', ''); await p.waitForTimeout(200);
      // escolher a prova troca o ingresso, como antes
      await p.click('.sp17-lista button[data-prova="Fuvest"]'); await p.waitForTimeout(700);
      const dep = await p.evaluate(() => ({ h1: document.querySelector('.in2-ing-a h1').textContent, sem: document.querySelector('.in2-pasta').classList.contains('sem-prova17') }));
      confere(`${L} texto ${v}: escolher Fuvest abre o ingresso da prova`, dep.h1 === 'Fuvest' && !dep.sem, dep);
    }
    // quem já estuda não vê nada disso
    await p.goto('http://127.0.0.1:8994/inicio/pro34.html?jeito=a&aluno=ativo&texto34=a'); await p.waitForTimeout(2200);
    confere(`${L} quem já estuda: o ingresso da prova e o Continuar seguem iguais`, await p.evaluate(() => document.querySelector('.in2-ing-a h1').textContent === 'Unesp' && !!document.querySelector('.nv-cont .c33-vai') && (!document.querySelector('.sp17') || getComputedStyle(document.querySelector('.sp17')).display === 'none')));
    // trocar na hora
    await p.goto('http://127.0.0.1:8994/inicio/pro34.html?jeito=a&aluno=novo'); await p.waitForTimeout(2200);
    confere(`${L} sem escolher, abre na primeira versão`, (await le()).t === T.a[0]);
    for (const v of ['c', '0', 'b']) { await p.evaluate((x) => window.mudaTexto34(x), v); await p.waitForTimeout(200); const d = await le(); confere(`${L} troca na hora para ${v}`, d.t === T[v][0] && d.campo === T[v][1] && d.verde === T[v][2] && d.nada === T[v][3], d); }

    // ---------- a página do artefato ----------
    await p.goto('http://127.0.0.1:8994/index.html'); await p.waitForTimeout(6000);
    const secs = await p.evaluate(() => [...document.querySelectorAll('section[id]')].slice(0, 3).map((s) => s.id));
    confere(`${L} página: a proposta nova é a primeira e as anteriores continuam`, secs.join() === 'inicio-r34,inicio-r33,inicio-r32', secs);
    confere(`${L} página: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    const q = p.frameLocator('#op34-quadro'), quadro = p.frames().find((f) => /inicio-pro34\.html/.test(f.url()));
    confere(`${L} página: o quadro abriu`, !!quadro);
    const dentro = (id) => quadro.evaluate((id) => { const d = document.getElementById(id).contentDocument; const t = d && d.querySelector('#sp17-t'); return t ? [t.textContent, d.querySelector('#sp18-campo').placeholder, d.querySelector('.sp17-c').textContent] : null; }, id || 'depois');
    confere(`${L} página: as três miniaturas carregaram`, (await quadro.evaluate(() => [...document.querySelectorAll('.vit img')].map((i) => i.complete && i.naturalWidth))).join() === '1160,1160,1160');
    confere(`${L} página: começa na primeira versão`, ((await dentro()) || [])[0] === T.a[0], await dentro());
    await q.locator('#cont button[data-c="b"]').click(); await p.waitForTimeout(900);
    confere(`${L} página: clicar na miniatura troca os três textos e marca a miniatura`, (await dentro()).join('|') === T.b.slice(0, 3).join('|') && await quadro.evaluate(() => document.querySelector('#cont [aria-pressed="true"]').dataset.c === 'b' && document.querySelector('#cont-s [aria-pressed="true"]').dataset.c === 'b'), await dentro());
    await p.check('input[name=ico34][value="Defina sua prova-alvo"]'); await p.waitForTimeout(500);
    confere(`${L} página: marcar a resposta mostra a versão na tela e entra no resumo`, (await dentro())[0] === T.c[0] && (await p.evaluate(() => document.getElementById('r-iop34').textContent)) === 'Defina sua prova-alvo', await dentro());
    const espera = () => p.waitForFunction(() => !/Salvando/.test(document.getElementById('op34-estado').textContent), null, { timeout: 15000 }).catch(() => {});
    await p.check('input[name=ico34][value="Nenhuma delas"]'); await espera();
    confere(`${L} página: "Nenhuma delas" pede o comentário`, /Falta escrever o porquê/.test(await p.evaluate(() => document.getElementById('op34-estado').textContent)));
    await p.fill('#op34-obs', 'teste'); await p.click('#op34-salvar'); await espera();
    confere(`${L} página: com o comentário, não falta mais nada`, !/Falta escrever/.test(await p.evaluate(() => document.getElementById('op34-estado').textContent)));
    await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5500);
    const a = await dentro('antes'), d = await dentro('depois');
    confere(`${L} página, lado a lado: o antes tem os textos de antes e o depois os novos`, a && d && a.join('|') === T[0].slice(0, 3).join('|') && d[0] === T.c[0], [a, d]);
    confere(`${L} página, lado a lado: sem rolagem lateral`, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) === 0);
    await p.screenshot({ path: `f/t1-${L}-lado.png` });
    const lazy = await p.evaluate(() => [...document.querySelectorAll('iframe')].slice(0, 3).map((f) => [f.id, f.loading]));
    confere(`${L} página: só o quadro novo carrega junto`, lazy[0][0] === 'op34-quadro' && lazy[0][1] !== 'lazy' && lazy[1][1] === 'lazy' && lazy[2][1] === 'lazy', lazy);
    await q.locator('#vista button[data-v="depois"]').click(); await q.locator('#cont-s button[data-c="a"]').click(); await p.waitForTimeout(1500);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: `f/t1-${L}.png`, fullPage: false });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 1500 } }); await p.goto('http://127.0.0.1:8994/inicio-pro34.html'); await p.waitForTimeout(5000); await p.screenshot({ path: 'f/quadro.png' });
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
