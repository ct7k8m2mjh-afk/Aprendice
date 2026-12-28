// rodada 31: o "Continuar" (trilha, anel, deslizar) e o link de inscrição (cupom, carimbo, linha) funcionam e cabem
// uso: NODE_PATH=$(npm root -g) node t1.cjs [porta]
const { chromium } = require('playwright');
const PORTA = process.argv[2] || 8991, BASE = `http://127.0.0.1:${PORTA}/inicio/pro31.html`;
const ok = [], falhou = [], erros = [];
const confere = (nome, cond, extra) => { (cond ? ok : falhou).push(nome + (cond || extra === undefined ? '' : ' -> ' + JSON.stringify(extra))); };
(async () => {
  const b = await chromium.launch();
  for (const L of [1440, 1280]) {
    const ctx = await b.newContext({ viewport: { width: L, height: L === 1440 ? 900 : 800 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e.stack || e).slice(0, 300)));
    const abre = async (q) => { await p.goto(BASE + '?jeito=a&aluno=ativo' + (q || '')); await p.waitForTimeout(2200); };
    const rota = () => p.evaluate(() => window.__rota14());
    const volta = async () => { await p.evaluate(() => window.vai14('')); await p.waitForTimeout(350); };

    // ---------- Continuar ----------
    for (const v of ['a', 'b', 'c']) {
      await abre('&cont31=' + v);
      const d = await p.evaluate(() => {
        const f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(), c = document.querySelector('.nv-cont .c31'), r = c.getBoundingClientRect(), velho = document.querySelector('.nv-cont .nv-tecla-x.pz-tecla');
        const txt = document.querySelector('.nv-cont-txt').getBoundingClientRect();
        return { n: document.querySelectorAll('.nv-cont .c31').length, velho: getComputedStyle(velho).display, dentro: r.left >= f.left + 8 && r.right <= f.right - 8 && r.top >= f.top + 2 && r.bottom <= f.bottom - 2, r: [r.left, r.top, r.right, r.bottom].map(Math.round), f: [f.left, f.top, f.right, f.bottom].map(Math.round),
          semEncostar: r.left - txt.right, sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, alvo: Math.min(r.width, r.height),
          cheias: document.querySelectorAll('.c31-tr i.f').length, contas: document.querySelectorAll('.c31-tr > i').length, leg: (document.querySelector('.c31-leg') || {}).textContent,
          rotulo: (document.querySelector('.nv-cont .c31-vai') || { getAttribute: () => '' }).getAttribute('aria-label') };
      });
      confere(`${L} cont ${v}: uma peça nova, botão antigo escondido`, d.n === 1 && d.velho === 'none', d);
      confere(`${L} cont ${v}: dentro do cartão`, d.dentro, d);
      confere(`${L} cont ${v}: sem rolagem lateral`, d.sobra === 0, d.sobra);
      confere(`${L} cont ${v}: alvo de toque de 44 px ou mais`, d.alvo >= 44, d.alvo);
      confere(`${L} cont ${v}: nome para o leitor de tela fala em continuar e na questão 7 de 18`, /continuar/i.test(d.rotulo || '') && /7 de 18/.test(d.rotulo || ''), d.rotulo);
      if (v === 'a') {
        confere(`${L} trilha: 6 feitas, 17 contas e a tecla`, d.cheias === 6 && d.contas === 17, d);
        confere(`${L} trilha: legenda "Continuar da questão 7"`, d.leg === 'Continuar da questão 7', d.leg);
        const leg = await p.evaluate(() => { const l = document.querySelector('.c31-leg').getBoundingClientRect(), f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return l.left >= f.left && l.right <= f.right - 16 && l.bottom <= f.bottom - 4; });
        confere(`${L} trilha: legenda dentro do cartão`, leg);
        await p.click('.c31-a'); await p.waitForTimeout(400);
        confere(`${L} trilha: o clique leva para a tela de questões`, (await rota()) === 'q/cont', await rota());
        confere(`${L} trilha: a tela diz onde chegou`, /Você clicou em Continuar[\s\S]*questão 7 de 18/.test(await p.evaluate(() => document.querySelector('.d14').textContent)));
        await volta(); confere(`${L} trilha: ao voltar, a peça continua lá`, await p.evaluate(() => document.querySelectorAll('.nv-cont .c31-a').length === 1));
        await p.focus('.c31-a'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
        confere(`${L} trilha: Enter leva`, !!(await rota())); await volta();
      }
      if (v === 'b') {
        // o cartão inteiro leva: clique no texto, longe do anel
        const q = await p.evaluate(() => { const t = document.querySelector('.nv-cont-tema').getBoundingClientRect(); return [t.left + 20, t.top + 8]; });
        await p.mouse.click(q[0], q[1]); await p.waitForTimeout(400);
        confere(`${L} anel: clique no texto do cartão leva`, !!(await rota())); await volta();
        await p.click('.c31-disco'); await p.waitForTimeout(400);
        confere(`${L} anel: clique na seta leva`, !!(await rota())); await volta();
        const arco = await p.evaluate(() => { const a = document.querySelector('.c31-b .ar'); return a ? +a.getAttribute('stroke-dashoffset') / +a.getAttribute('stroke-dasharray') : null; });
        confere(`${L} anel: mostra 6 de 18 feitas (um terço)`, arco != null && Math.abs((1 - arco) - 6 / 18) < .01, arco);
        await p.focus('.c31-b'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
        confere(`${L} anel: Enter leva`, !!(await rota())); await volta();
      }
      if (v === 'c') {
        const g = await p.evaluate(() => { const t = document.querySelector('.c31-c').getBoundingClientRect(), k = document.querySelector('.c31-pino').getBoundingClientRect(); return { x: k.left + k.width / 2, y: k.top + k.height / 2, fim: t.right - 5 - k.width / 2 }; });
        // arrasto curto: volta ao começo e não leva
        await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x + 80, g.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(700);
        const meio = await p.evaluate(() => getComputedStyle(document.querySelector('.c31-c')).getPropertyValue('--x'));
        confere(`${L} deslizar: arrasto curto volta ao começo e fica no Início`, !(await rota()) && parseFloat(meio) === 0, meio);
        // arrasto até o fim: leva
        await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.fim + 10, g.y, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(900);
        confere(`${L} deslizar: arrastar até o fim leva`, !!(await rota())); await volta(); await p.waitForTimeout(500);
        confere(`${L} deslizar: parado, o trilho não guarda a classe de soltar`, await p.evaluate(() => !document.querySelector('.c31-c').classList.contains('solta')));
        confere(`${L} deslizar: de volta ao Início, a tecla está no começo`, parseFloat(await p.evaluate(() => getComputedStyle(document.querySelector('.c31-c')).getPropertyValue('--x'))) === 0);
        // um toque na tecla também vale
        await p.click('.c31-pino'); await p.waitForTimeout(900);
        confere(`${L} deslizar: um toque na tecla leva`, !!(await rota())); await volta(); await p.waitForTimeout(500);
        await p.focus('.c31-pino'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
        confere(`${L} deslizar: Enter leva`, !!(await rota())); await volta();
      }
    }

    // ---------- estudos curtos e compridos: nada sai do cartão ----------
    await abre('&cont31=a');
    for (const [k, n] of [[1, 1], [1, 2], [2, 2], [1, 3], [1, 4], [2, 5], [5, 5], [2, 6], [9, 9], [1, 20], [20, 20], [30, 45], [45, 45], [118, 120]]) {
      for (const v of ['a', 'b', 'c']) {
        const d = await p.evaluate(([k, n, v]) => { document.querySelector('.nv-cont-onde').innerHTML = `Questão <b>${k}</b> de ${n}`; window.mudaCont31(v);
          const f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(), c = document.querySelector('.nv-cont .c31').getBoundingClientRect(), l = document.querySelector('.c31-leg'), no = document.querySelector('.c31-no');
          const o = { folga: Math.round(f.right - c.right), dentro: c.left >= f.left && c.right <= f.right - 16 && c.top >= f.top && c.bottom <= f.bottom, alto: Math.round(f.height) };
          if (l) { const q = l.getBoundingClientRect(), m = no.getBoundingClientRect(); o.leg = q.left >= c.left - .5 && q.right <= c.right + .5 && q.bottom <= c.bottom + .5; o.centro = Math.round(Math.abs((q.left + q.right) / 2 - (m.left + m.right) / 2)); o.cheias = document.querySelectorAll('.c31-tr i.f').length; o.contas = document.querySelectorAll('.c31-tr > i').length; }
          return o; }, [k, n, v]);
        confere(`${L} questão ${k} de ${n}, cont ${v}: peça inteira dentro do cartão`, d.dentro && (v !== 'a' || d.leg), d);
        if (v === 'a' && n <= 20) confere(`${L} questão ${k} de ${n}: ${k - 1} feitas e ${n} lugares na trilha`, d.cheias === k - 1 && d.contas === n - 1, d);
      }
    }
    const meio = await p.evaluate(() => { document.querySelector('.nv-cont-onde').innerHTML = 'Questão <b>7</b> de 18'; window.mudaCont31('a'); const q = document.querySelector('.c31-leg').getBoundingClientRect(), m = document.querySelector('.c31-no').getBoundingClientRect(); return Math.abs((q.left + q.right) / 2 - (m.left + m.right) / 2); });
    confere(`${L} trilha: no meio do caminho, a legenda fica centrada embaixo da tecla`, meio < 1.5, meio);
    // de volta de outra tela, a legenda continua embaixo da tecla
    await p.click('.c31-a'); await p.waitForTimeout(400); await volta(); await p.waitForTimeout(300);
    const dep = await p.evaluate(() => { const q = document.querySelector('.c31-leg').getBoundingClientRect(), m = document.querySelector('.c31-no').getBoundingClientRect(); return Math.abs((q.left + q.right) / 2 - (m.left + m.right) / 2); });
    confere(`${L} trilha: ao voltar de outra tela, a legenda continua embaixo da tecla`, dep < 1.5, dep);

    // ---------- depois de "Começar" num cartão do plano: o Continuar é desenhado de novo, na questão 1 ----------
    await abre('&cont31=a');
    await p.click('.op .s9-m.m-mat'); await p.waitForTimeout(500);
    await p.click('.op .s9-t.m-mat'); await p.waitForTimeout(600);
    const tem = await p.evaluate(() => { const b = document.querySelector('.bp-bts .pz-tecla-g:not([disabled])'); if (!b) return [...document.querySelectorAll('.op .bp button')].map((x) => x.className + '|' + x.textContent.trim().slice(0, 20)).slice(0, 30); b.click(); return true; });
    if (tem !== true) console.log('botões do plano:', JSON.stringify(tem));
    if (tem === true) {
      await p.waitForTimeout(500); await volta();
      for (const v of ['a', 'b', 'c']) {
        await p.evaluate((x) => window.mudaCont31(x), v); await p.waitForTimeout(250);
        const d = await p.evaluate(() => ({ n: document.querySelectorAll('.nv-cont .c31').length, cheias: document.querySelectorAll('.c31-tr i.f').length, arco: !!document.querySelector('.c31-b .ar'), onde: (document.querySelector('.nv-cont-onde') || {}).textContent, vis: (() => { const c = document.querySelector('.nv-cont .c31'); return c && c.getBoundingClientRect().width > 40; })() }));
        confere(`${L} depois de Começar, cont ${v}: peça desenhada na questão 1`, d.n === 1 && d.vis && d.cheias === 0 && !d.arco && /Questão 1 de/.test(d.onde || ''), d);
      }
      await p.click('.nv-cont .c31-vai'); await p.waitForTimeout(900);
      confere(`${L} depois de Começar: o Continuar leva ao estudo começado`, !!(await rota()), await rota()); await volta();
    } else confere(`${L} depois de Começar: achou um cartão do plano com Começar`, false);

    // ---------- link de inscrição ----------
    for (const v of ['a', 'b', 'c']) {
      await abre('&ins31=' + v);
      const d = await p.evaluate(() => {
        const l = document.querySelector('#ins20'), r = l.getBoundingClientRect(), ing = document.querySelector('.in2-ingresso').getBoundingClientRect();
        const caixa = (el) => { const c = el.getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom]; };
        const txt = (el) => { const g = document.createRange(); g.selectNodeContents(el); return caixa(g); };
        const bate = (a) => !(a[2] <= r.left || a[0] >= r.right || a[3] <= r.top || a[1] >= r.bottom);
        const vizinhos = [['nome da prova', txt(document.querySelector('.in2-ing-a h1'))], ['anos', caixa(document.querySelector('.in2-anos2'))], ['data', caixa(document.querySelector('#pz-data-bt'))], ['valor da data', txt(document.querySelector('#pz-data-v'))]];
        const ch = document.querySelector('.in2-chamada'); if (ch) vizinhos.push(['chamada', caixa(ch)]);
        return { href: l.href, alvo: l.target, rel: l.rel, r: [r.left, r.top, r.right, r.bottom].map(Math.round), dentro: r.left >= ing.left && r.right <= ing.right + 1 && r.top >= ing.top && r.bottom <= ing.bottom + 1, w: r.width, h: r.height,
          bate: vizinhos.filter((x) => bate(x[1])).map((x) => x[0]), topo: (() => { const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && e.closest('#ins20')); })(),
          texto: l.querySelector('#ins20-rot').textContent, arcos: [...l.querySelectorAll('textPath')].map((t) => t.textContent), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, sr: l.querySelector('#ins20-mais').textContent };
      });
      confere(`${L} link ${v}: aponta para o site da Vunesp em outra aba`, d.href === 'https://www.vunesp.com.br/' && d.alvo === '_blank' && /noopener/.test(d.rel), d);
      confere(`${L} link ${v}: dentro do ingresso e clicável`, d.dentro && d.topo && d.w >= 44 && d.h >= 44, d);
      confere(`${L} link ${v}: não encosta em nada do ingresso`, d.bate.length === 0, d.bate);
      confere(`${L} link ${v}: sem rolagem lateral`, d.sobra === 0);
      confere(`${L} link ${v}: texto "Inscrição pela Vunesp"`, d.texto === 'Inscrição pela Vunesp' && /Unesp, abre em outra aba/.test(d.sr), d);
      if (v === 'b') confere(`${L} carimbo: "Inscrição" em cima e "pela Vunesp" embaixo`, d.arcos[0] === 'Inscrição' && d.arcos[1] === 'pela Vunesp', d.arcos);
      // no protótipo, o link que sai do site mostra para onde leva (rodada 28)
      await p.click('#ins20'); await p.waitForTimeout(450);
      const fora = await p.evaluate(() => document.querySelector('.d14').textContent);
      confere(`${L} link ${v}: o clique mostra a saída para vunesp.com.br`, (await rota()) === 'fora' && /Você clicou em Inscrição pela Vunesp[\s\S]*vunesp\.com\.br/.test(fora), fora.slice(0, 120));
      await volta();
      confere(`${L} link ${v}: ao voltar, o link continua no lugar`, await p.evaluate(() => { const l = document.querySelector('#ins20'); return !!l && l.getBoundingClientRect().width > 40; }));
    }
    // trocar de prova: o link acompanha nas três formas (Fuvest faz a própria inscrição: o texto é só "Inscrição")
    await abre('&ins31=b');
    await p.click('.in2-aba.mais');
    await p.waitForTimeout(250);
    const pos = await p.evaluate(() => { const b = [...document.querySelectorAll('.pr14 button')].find((x) => x.textContent.trim() === 'Fuvest'); if (!b) return false; b.click(); return true; });
    await p.waitForTimeout(600);
    confere(`${L} trocar de prova: achou a Fuvest na lista`, pos);
    for (const v of ['b', 'a', 'c']) {
      await p.evaluate((x) => window.mudaIns31(x), v); await p.waitForTimeout(250);
      const d = await p.evaluate(() => { const l = document.querySelector('#ins20'), r = l.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(document.querySelector('.in2-ing-a h1')); const h = g.getBoundingClientRect();
        return { n: document.querySelectorAll('#ins20').length, href: l.href, txt: l.querySelector('#ins20-rot').textContent, arcos: [...l.querySelectorAll('textPath')].map((t) => t.textContent), prova: document.querySelector('.in2-ing-a h1').textContent, pai: l.parentElement.className.slice(0, 30), vis: r.width > 40 && !l.hidden, bate: !(h.right <= r.left || h.left >= r.right || h.bottom <= r.top || h.top >= r.bottom) }; });
      confere(`${L} Fuvest, link ${v}: um link só, para fuvest.br, visível, sem encostar no nome`, d.n === 1 && d.href === 'https://www.fuvest.br/' && d.vis && !d.bate && d.txt === 'Inscrição', d);
      if (v === 'b') confere(`${L} Fuvest, carimbo: "Inscrição" em cima e "Fuvest" embaixo`, d.arcos[0] === 'Inscrição' && d.arcos[1] === 'Fuvest', d.arcos);
    }
    // o nome mais comprido das provas ao lado do carimbo
    const largo = await p.evaluate(() => { window.mudaIns31('b'); const h = document.querySelector('.in2-ing-a h1'), era = h.textContent; h.textContent = 'São Camilo'; const g = document.createRange(); g.selectNodeContents(h); const a = g.getBoundingClientRect(), l = document.querySelector('#ins20').getBoundingClientRect(); h.textContent = era; return Math.round(l.left - a.right); });
    confere(`${L} carimbo: sobra espaço ao lado do nome de prova mais comprido (São Camilo)`, largo >= 24, largo);

    // ---------- primeiro acesso: não há de onde continuar; sem prova, não há link ----------
    await p.goto(BASE + '?jeito=a&aluno=novo&cont31=a&ins31=b'); await p.waitForTimeout(2200);
    const novo = await p.evaluate(() => { const l = document.querySelector('#ins20'); return { c31: document.querySelectorAll('.c31').length, link: l ? (l.hidden || l.getBoundingClientRect().width === 0 ? 'escondido' : 'visível') : 'não há', sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    confere(`${L} primeiro acesso: sem peça de continuar e sem rolagem lateral`, novo.c31 === 0 && novo.sobra === 0, novo);
    console.log(L, 'primeiro acesso:', JSON.stringify(novo));
    await ctx.close();
  }
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();
