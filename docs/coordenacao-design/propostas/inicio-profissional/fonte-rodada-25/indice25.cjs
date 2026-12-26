/* Rodada 25: a página do artefato servida aqui (index-r25.html = o index novo), com a seção nova no topo. */
const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r25/ini/fotos/';
let ok = 0, falhou = 0;
const t = (nome, cond, det) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, det === undefined ? '' : JSON.stringify(det)); } };
(async () => {
  const b = await chromium.launch();
  for (const [nome, vw, vh] of [['computador', 1500, 1000], ['iPad deitado', 1180, 820]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh }, hasTouch: nome !== 'computador' });
    const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text().slice(0, 160)));
    await p.goto('http://127.0.0.1:8972/index-r25.html', { waitUntil: 'load' }); await p.waitForTimeout(6000);
    const dentro = p.frames().find((f) => /inicio-pro25\.html/.test(f.url()));
    t(nome + ': a página de comparação da rodada 25 carregou', !!dentro);
    const pg = await p.evaluate(() => {
      const ss = [...document.querySelectorAll('main section, body section')].filter((x, i, a) => a.indexOf(x) === i), s = document.getElementById('inicio-r25'), q24 = document.getElementById('op24-quadro'), q25 = document.getElementById('op25-quadro');
      return { primeira: ss[0] && ss[0].id, segunda: ss[1] && ss[1].id, n: ss.length, cab: !!s.querySelector(':scope > .tira-cab > h2'), tira: (s.querySelector(':scope > .tira-cab > .tira-btn') || {}).textContent, botoesTira: document.querySelectorAll('.tira-btn').length,
        h2: s.querySelector('h2').textContent, sub: s.querySelector('.sub').textContent, frases: s.querySelector('.sub').textContent.split(/[.;] /).length, lazy24: q24.getAttribute('loading'), lazy25: q25.getAttribute('loading'), src24: q24.getAttribute('src'),
        resumo: document.querySelector('.escolha-resumo').textContent.slice(0, 80), radios: [...s.querySelectorAll('input[name=ilk25]')].map((r) => r.value).join('|'), y: scrollY,
        lateral: document.documentElement.scrollWidth - document.documentElement.clientWidth, alto25: q25.getBoundingClientRect().height, visivel: s.getBoundingClientRect().height > 400 };
    });
    t(nome + ': a seção nova é a primeira e a da rodada 24 vem logo depois', pg.primeira === 'inicio-r25' && pg.segunda === 'inicio-r24', pg);
    t(nome + ': a seção nova tem o botão "Tirar da página" (h2 filho direto)', pg.cab && pg.tira === 'Tirar da página', pg);
    t(nome + ': toda seção continua com o seu botão de tirar', pg.botoesTira >= pg.n - 1 && pg.botoesTira > 10, { b: pg.botoesTira, n: pg.n });
    t(nome + ': título curto e no máximo 2 frases', pg.h2.length <= 50 && pg.frases <= 2, { h2: pg.h2, sub: pg.sub, f: pg.frases });
    t(nome + ': a rodada 24 só carrega quando chega perto; a 25 carrega logo', pg.lazy24 === 'lazy' && !pg.lazy25 && pg.src24 === 'inicio-pro24.html', pg);
    t(nome + ': a barra de cima mostra a rodada 25 primeiro', /^Início, rodada 25: nenhuma · Início, rodada 24:/.test(pg.resumo), pg.resumo);
    t(nome + ': três respostas', pg.radios === 'Aprovo|Peço mudanças|Recuso', pg.radios);
    t(nome + ': a página não rolou sozinha ao abrir e não tem rolagem lateral', pg.y === 0 && pg.lateral <= 1, { y: pg.y, l: pg.lateral });
    t(nome + ': o quadro tem a altura da página de dentro', pg.alto25 > 600 && pg.alto25 !== 1700, pg.alto25);
    const tela = async (id) => dentro.evaluate((i) => {
      const f = document.getElementById(i); let w, d; try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return { erro: 1 }; }
      if (!w.__r20) return { branco: true, url: w.location.href };
      const r = (e) => e.getBoundingClientRect(), c = d.querySelector('.pz-canhoto'), l = d.getElementById('ins20'), s = d.getElementById('ins20-site');
      return { pagina: w.location.pathname.split('/').pop(), prova: w.__r20.prova(), larg: f.offsetWidth, vis: f.offsetParent != null && r(f).width > 0, link: l && !l.hidden && r(l).height > 0, rot: l && d.getElementById('ins20-rot').textContent, site: s && s.textContent, href: l && l.getAttribute('href'), alvo: l && l.target,
        folga: l && Math.round((r(c).bottom - r(s).bottom) * 10) / 10, cima: l && Math.round((r(l.querySelector('b')).top - r(l).top) * 10) / 10, alto: Math.round(r(c).height), r25: / r25$/.test(d.querySelector('.grade-texto').className) };
    }, id);
    const ate = async (cond, ms = 30000) => { const t0 = Date.now(); for (;;) { const x = { d: await tela('depois'), a: await tela('antes') }; if (cond(x) || Date.now() - t0 > ms) return; await p.waitForTimeout(250); } };
    const pronta = (x) => x && !x.branco && !x.erro && x.prova && x.link;
    await ate((x) => pronta(x.d));
    let d = await tela('depois'), a = await tela('antes');
    t(nome + ': abre só com o depois, com a UnB já escolhida e o link à vista', d.pagina === 'pro25.html' && d.r25 && d.prova === 'UnB' && d.link && d.vis && d.rot === 'Inscrição pelo Cebraspe' && d.site === 'cebraspe.org.br' && a.branco, { d, a });
    t(nome + ': depois: 21 px do endereço à borda e 13 px da linha ao rótulo, cartão com 296 px', d.folga === 21 && d.cima === 13 && d.alto === 296, d);
    t(nome + ': o link continua um link de verdade, para o site da banca', /^https:\/\/www\.cebraspe\.org\.br/.test(d.href || '') && d.alvo === '_blank', d);
    await p.screenshot({ path: `${F}indice-${vw}-topo.png` });
    await dentro.locator('#vista [data-v="lado"]').click(); await ate((x) => pronta(x.d) && pronta(x.a)); await p.waitForTimeout(1500);
    d = await tela('depois'); a = await tela('antes');
    t(nome + ': "Antes e depois": as duas telas com a UnB escolhida', a.pagina === 'pro24.html' && !a.r25 && a.prova === 'UnB' && a.link && d.pagina === 'pro25.html' && d.prova === 'UnB' && d.link, { a, d });
    t(nome + ': antes 12 px, depois 21 px, mesma altura do cartão', a.folga === 12 && d.folga === 21 && a.alto === d.alto, { a: a.folga, d: d.folga });
    await p.screenshot({ path: `${F}indice-${vw}-lado.png` });
    // de perto, como o Aaron vê: o pé verde das duas telas
    for (const id of ['antes', 'depois']) { const h = await dentro.locator('#' + id).elementHandle(), fr = await h.contentFrame(); await fr.locator('.pz-canhoto').screenshot({ path: `${F}indice-${vw}-${id}-pe.png` }); }
    // clicável por dentro: o toque em "Informar a data" abre o campo
    { const h = await dentro.locator('#depois').elementHandle(), fr = await h.contentFrame(); await fr.locator('#pz-data-bt').click(); await p.waitForTimeout(300);
      t(nome + ': a tela de dentro continua clicável (Informar a data abre o campo)', await fr.evaluate(() => !document.getElementById('pz-data-form').hidden)); await fr.locator('#pz-data-cancela').click(); }
    await dentro.locator('#larg [data-w="1280"]').click(); await p.waitForTimeout(1500);
    d = await tela('depois'); a = await tela('antes');
    t(nome + ': em 1280 as duas telas têm 1280 e as folgas se mantêm', a.larg === 1280 && d.larg === 1280 && a.folga === 12 && d.folga === 21 && a.prova === 'UnB' && d.prova === 'UnB', { a, d });
    await dentro.locator('#prova25 [data-q="Unesp"]').click(); await p.waitForTimeout(400); await ate((x) => pronta(x.d) && pronta(x.a) && x.d.prova === 'Unesp' && x.a.prova === 'Unesp'); await p.waitForTimeout(800);
    d = await tela('depois'); a = await tela('antes');
    t(nome + ': trocar para Unesp recomeça as duas telas com a Unesp e "Inscrição pela Vunesp"', a.prova === 'Unesp' && d.prova === 'Unesp' && d.rot === 'Inscrição pela Vunesp' && d.site === 'vunesp.com.br' && d.folga === 21 && a.folga === 12, { a, d });
    await dentro.locator('#vista [data-v="antes"]').click(); await ate((x) => pronta(x.a) && x.d.branco); await p.waitForTimeout(500);
    d = await tela('depois'); a = await tela('antes');
    t(nome + ': "Só o antes" esvazia o depois', a.pagina === 'pro24.html' && a.prova === 'Unesp' && d.branco, { a, d });
    await dentro.locator('#vista [data-v="depois"]').click(); await ate((x) => pronta(x.d) && x.a.branco); await p.waitForTimeout(500);
    d = await tela('depois'); a = await tela('antes');
    t(nome + ': "Só o depois" volta com a prova escolhida', d.pagina === 'pro25.html' && d.prova === 'Unesp' && d.link && a.branco, { a, d });
    // a resposta
    await p.locator('#inicio-r25 input[value="Peço mudanças"]').check(); await p.waitForFunction(() => document.getElementById('op25-estado').textContent !== 'Salvando…', null, { timeout: 50000 }).catch(() => {});
    const r = await p.evaluate(() => ({ estado: document.getElementById('op25-estado').textContent, resumo: document.getElementById('r-iop25').textContent }));
    t(nome + ': marcar a resposta atualiza a barra e cobra o porquê', r.resumo === 'link de inscrição: peço mudanças' && /Falta escrever o porquê/.test(r.estado), r);
    const fim = await p.evaluate(() => ({ lateral: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    t(nome + ': sem rolagem lateral no fim', fim.lateral <= 1, fim);
    t(nome + ': zero erro no console', erros.length === 0, erros.slice(0, 5));
    await p.close();
  }
  console.log(`\n${ok} passaram, ${falhou} falharam`);
  await b.close();
})();
