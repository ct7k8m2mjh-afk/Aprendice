// Testes da rodada 8 (opção 2, montador com escolha livre). Roda em 1440 e 1280: node t8.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const U = 'http://127.0.0.1:8942/inicio/pro8.html';
const AXE = fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8');
let ok = 0, falhou = 0;
const t = (nome, cond, extra) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, extra === undefined ? '' : JSON.stringify(extra)); } };
const E = (p) => p.evaluate(() => window.__plano8.estado());
const semRolagem = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const pequenos = (p) => p.evaluate(() => [...document.querySelectorAll('.bp *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.className + ':' + getComputedStyle(e).fontSize));
const cortados = (p) => p.evaluate(() => [...document.querySelectorAll('.bp-monta button, .bp-monta h3, .bp-monta h4, .bp-monta h5')].filter((e) => !e.matches('.mt-v-x') && e.getClientRects().length && e.scrollWidth > e.clientWidth + 2).map((e) => e.className + '|' + e.textContent.trim().slice(0, 30)));

(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    console.log('largura', W);
    const erros = [];
    const nova = async (forma) => {
      const p = await b.newPage({ viewport: { width: W, height: 900 } });
      p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
      await p.goto(U + '?forma=' + forma); await p.waitForTimeout(700);
      return p;
    };

    /* ---- caixa vazia e nada marcado ---- */
    let p = await nova('a');
    t('começa na caixa vazia', (await E(p)).vista === 'vazio');
    t('caixa vazia: uma frase e um botão', (await p.$$eval('.bp-vazio h3, .bp-vazio p, .bp-vazio button', (l) => l.map((x) => x.textContent.trim()))).length === 2);
    await p.click('.bp-vz-bt'); await p.waitForTimeout(350);
    let e = await E(p);
    t('abre o montador', e.vista === 'monta' && e.forma === 'a');
    t('nada vem marcado', Object.values(e.rascunho.dias).every((l) => l.length === 0), e.rascunho.dias);
    t('nenhum botão marcado na tela', (await p.$$('.bp-monta [data-k][aria-pressed="true"]')).length === 0);
    t('nenhum filtro de matéria marcado', (await p.$$('.mt-filtros [aria-pressed="true"]')).length === 0);
    t('Montar plano desligado sem tarefa', await p.$eval('.bp-mt-ok', (x) => x.disabled || x.getAttribute('aria-disabled') === 'true'));
    t('4 vagas vazias', (await p.$$('.mt-vagas .mt-v:not(.on)')).length === 4);
    t('sem rolagem lateral (A)', await semRolagem(p));
    t('nenhum texto abaixo de 15 px (A)', (await pequenos(p)).length === 0, await pequenos(p));
    t('filtros numa linha só', await p.evaluate(() => new Set([...document.querySelectorAll('.mt-filtros button')].map((x) => x.offsetTop)).size === 1));
    t('9 matérias, 106 temas na lista', await p.evaluate(() => document.querySelectorAll('.mt-a section').length === 9 && document.querySelectorAll('.mt-a-th').length === 106));

    /* ---- forma A: filtro, tema que abre, escolher, tirar ---- */
    await p.click('.mt-filtros [data-amat="qui"]'); await p.waitForTimeout(250);
    t('filtro mostra só Química', await p.evaluate(() => document.querySelectorAll('.mt-a section').length === 1 && !!document.querySelector('.mt-a section.m-qui')));
    await p.click('.mt-filtros [data-amat="qui"]'); await p.waitForTimeout(250);
    t('tocar de novo no filtro volta todas', await p.evaluate(() => document.querySelectorAll('.mt-a section').length === 9));
    await p.click('.mt-a-th >> nth=0'); await p.waitForTimeout(250);
    t('tema abre', await p.$eval('.mt-a-th >> nth=0', (x) => x.getAttribute('aria-expanded') === 'true'));
    const ls = await p.$$('.mt-a-cs .mt-l');
    t('linhas: tema inteiro + conteúdos', ls.length >= 3, ls.length);
    await ls[1].click(); await ls[2].click(); await p.waitForTimeout(250);
    e = await E(p);
    t('duas tarefas na ordem do toque', e.rascunho.dias.hoje.length === 2, e.rascunho.dias.hoje);
    t('vagas preenchidas com número', (await p.$$eval('.mt-v.on .mt-v-n', (l) => l.map((x) => x.textContent))).join() === '1,2');
    t('linha marcada mostra o número', (await p.$$eval('.mt-l[aria-pressed="true"] .mt-l-m', (l) => l.map((x) => x.textContent.trim()))).join() === '1,2');
    t('Montar plano ligado', await p.$eval('.bp-mt-ok', (x) => !x.disabled && x.getAttribute('aria-disabled') !== 'true'));
    // tema inteiro tira os conteúdos do mesmo tema
    await ls[0].click(); await p.waitForTimeout(250);
    e = await E(p);
    t('tema inteiro substitui os conteúdos do tema', e.rascunho.dias.hoje.length === 1 && /\|M\d+$/.test(e.rascunho.dias.hoje[0]), e.rascunho.dias.hoje);
    await p.click('.mt-v-x >> nth=0'); await p.waitForTimeout(250);
    t('x tira a tarefa', (await E(p)).rascunho.dias.hoje.length === 0);

    /* ---- busca ---- */
    await p.fill('#mt-q', 'equacao'); await p.waitForTimeout(300);
    let res = await p.$$eval('.mt-res .mt-l', (l) => l.map((x) => x.textContent));
    t('busca sem acento acha "Equação"', res.length >= 3 && res.some((x) => /Equação/.test(x)), res.length);
    t('filtros somem durante a busca', await p.$eval('.mt-filtros', (x) => x.hidden));
    await p.click('.mt-res .mt-l >> nth=0'); await p.waitForTimeout(200);
    t('escolhe pelo resultado da busca', (await E(p)).rascunho.dias.hoje.length === 1);
    await p.fill('#mt-q', 'zzzz'); await p.waitForTimeout(300);
    t('busca sem resultado avisa', /Nada encontrado/.test(await p.$eval('.mt-cat', (x) => x.textContent)));
    await p.press('#mt-q', 'Escape'); await p.waitForTimeout(250);
    t('Esc limpa a busca', (await p.$eval('#mt-q', (x) => x.value)) === '' && (await p.$$('.mt-a section')).length === 9);
    await p.fill('#mt-q', 'celula'); await p.waitForTimeout(250);
    await p.click('.mt-limpa-q'); await p.waitForTimeout(250);
    t('botão de limpar a busca', (await p.$eval('#mt-q', (x) => x.value)) === '');

    /* ---- limite de 4, Revisão, sugestão, limpar ---- */
    await p.click('.mt-rev'); await p.waitForTimeout(200);
    t('Revisão entra pelo botão', (await E(p)).rascunho.dias.hoje.includes('rev'));
    await p.fill('#mt-q', 'historia'); await p.waitForTimeout(300);
    const rr = await p.$$('.mt-res .mt-l:not([aria-pressed="true"])');
    await rr[0].click(); await rr[1].click(); await p.waitForTimeout(250);
    e = await E(p);
    t('quatro tarefas', e.rascunho.dias.hoje.length === 4, e.rascunho.dias.hoje);
    await rr[2].click({ force: true }); await p.waitForTimeout(200);
    t('a quinta não entra', (await E(p)).rascunho.dias.hoje.length === 4);
    t('aviso de plano cheio ao tentar a quinta', /Plano cheio/.test(await p.$eval('.mt-aviso', (x) => x.textContent)));
    await p.press('#mt-q', 'Escape');
    await p.click('.bp-mt-link:has-text("Limpar")'); await p.waitForTimeout(250);
    t('Limpar esvazia o dia', (await E(p)).rascunho.dias.hoje.length === 0);
    await p.click('.bp-mt-link:has-text("Sugestão")'); await p.waitForTimeout(250);
    t('Sugestão do Aprendice preenche o dia', (await E(p)).rascunho.dias.hoje.length === 4);
    await p.click('.bp-mt-link:has-text("Cancelar")'); await p.waitForTimeout(300);
    t('Cancelar volta à caixa vazia sem plano', (await E(p)).vista === 'vazio' && !(await E(p)).plano.modo);

    /* ---- teclado ---- */
    await p.focus('.bp-vz-bt'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    await p.focus('.mt-a-th >> nth=2'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(250);
    t('teclado: abre o tema e escolhe com Espaço', (await E(p)).rascunho.dias.hoje.length === 1, (await E(p)).rascunho.dias.hoje);
    t('foco continua no item escolhido', await p.evaluate(() => document.activeElement && document.activeElement.matches('.mt-l[aria-pressed="true"]')));
    // axe no montador
    await p.waitForTimeout(600);
    await p.addScriptTag({ content: AXE });
    let ax = await p.evaluate(async () => (await axe.run('.bp', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + v.nodes[0].html.slice(0, 120)));
    t('axe limpo no montador (A)', ax.length === 0, ax);
    await p.close();

    /* ---- forma B ---- */
    p = await nova('b');
    await p.click('.bp-vz-bt'); await p.waitForTimeout(350);
    t('B: 9 cartões de matéria, nenhum marcado', (await p.$$('.mt-b-m')).length === 9 && (await p.$$('.mt-b-m[aria-pressed="true"]')).length === 0);
    t('B: sem conteúdo à mostra antes de escolher a matéria', (await p.$$('.mt-chip')).length === 0);
    t('B: sem rolagem lateral', await semRolagem(p));
    t('B: nada cortado (fechada)', (await cortados(p)).length === 0, await cortados(p));
    await p.click('.mt-b-m[data-bmat="geo"]'); await p.waitForTimeout(350);
    const ch = await p.$$('.mt-chip');
    t('B: abre os temas e conteúdos da matéria', ch.length > 10, ch.length);
    await ch[1].click(); await ch[3].click(); await p.waitForTimeout(250);
    e = await E(p);
    t('B: escolhe por botão', e.rascunho.dias.hoje.length === 2 && e.rascunho.dias.hoje.every((k) => k.startsWith('geo|')), e.rascunho.dias.hoje);
    t('B: nada cortado (aberta)', (await cortados(p)).length === 0, await cortados(p));
    t('B: nenhum texto abaixo de 15 px', (await pequenos(p)).length === 0, await pequenos(p));
    await p.click('.mt-b-m[data-bmat="geo"]'); await p.waitForTimeout(300);
    t('B: tocar de novo na matéria volta aos 9 cartões', (await p.$$('.mt-chip')).length === 0 && (await E(p)).rascunho.dias.hoje.length === 2);
    await p.addScriptTag({ content: AXE });
    ax = await p.evaluate(async () => (await axe.run('.bp', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + v.nodes[0].html.slice(0, 120)));
    t('axe limpo no montador (B)', ax.length === 0, ax);
    await p.close();

    /* ---- forma C, semana, folga, cartões ---- */
    p = await nova('c');
    await p.click('.bp-vz-bt'); await p.waitForTimeout(350);
    t('C: 9 matérias, nenhuma marcada, colunas 2 e 3 vazias', (await p.$$('.mt-c-1 .mt-c-b')).length === 9 && (await p.$$('.mt-c [aria-pressed="true"]')).length === 0 && (await p.$$('.mt-c-2 .mt-c-b, .mt-c-3 .mt-l')).length === 0);
    await p.click('.mt-c-b[data-cmat="bio"]'); await p.waitForTimeout(250);
    t('C: temas da matéria na coluna 2', (await p.$$('.mt-c-2 .mt-c-b')).length > 5);
    await p.click('.mt-c-2 .mt-c-b >> nth=0'); await p.waitForTimeout(250);
    const l3 = await p.$$('.mt-c-3 .mt-l');
    t('C: conteúdos na coluna 3', l3.length >= 3, l3.length);
    await l3[1].click(); await p.waitForTimeout(200);
    t('C: escolhe o conteúdo', (await E(p)).rascunho.dias.hoje.length === 1);
    t('C: sem rolagem lateral', await semRolagem(p));
    t('C: nenhum texto abaixo de 15 px', (await pequenos(p)).length === 0, await pequenos(p));
    // semana
    await p.click('.bp-mt-modo button >> nth=1'); await p.waitForTimeout(350);
    t('semana: 4 dias', (await p.$$('.bp-mt-dia')).length === 4);
    await p.click('.bp-mt-dia >> nth=1'); await p.waitForTimeout(250);
    t('semana: outro dia começa vazio', (await E(p)).rascunho.dia === 'sex' && (await p.$$('.mt-v.on')).length === 0);
    await p.click('.mt-c-3 .mt-l >> nth=2'); await p.click('.mt-rev'); await p.waitForTimeout(250);
    e = await E(p);
    t('semana: tarefas de sexta separadas das de hoje', e.rascunho.dias.sex.length === 2 && e.rascunho.dias.hoje.length === 1, e.rascunho.dias);
    await p.click('.bp-mt-dia >> nth=2'); await p.waitForTimeout(200);
    await p.check('.bp-mt-dia >> nth=2 >> input[type=checkbox]').catch(async () => { await p.click('.bp-mt-folga >> nth=1'); });
    await p.waitForTimeout(250);
    e = await E(p);
    t('semana: folga no sábado', !!e.rascunho.folga.sab, e.rascunho.folga);
    t('folga desliga a escolha no dia', await p.evaluate(() => { const l = document.querySelector('.mt-c-3 .mt-l, .mt-rev'); return !l || l.getAttribute('aria-disabled') === 'true' || l.disabled; }));
    await p.addScriptTag({ content: AXE });
    ax = await p.evaluate(async () => (await axe.run('.bp', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + v.nodes[0].html.slice(0, 120)));
    t('axe limpo no montador (C, semana)', ax.length === 0, ax);
    await p.click('.bp-mt-ok'); await p.waitForTimeout(900);
    e = await E(p);
    t('monta o plano da semana', e.vista === 'cartoes' && e.plano.modo === 'semana' && e.plano.dias.hoje.length === 1 && e.plano.dias.sex.length === 2, e.plano);
    t('cartões: um por tarefa de hoje', (await p.$$('.bp-fila .bp-p')).length === 1);
    t('cartão sem frases extras (só matéria, título, chips, botões)', await p.evaluate(() => [...document.querySelectorAll('.bp-fila .bp-p .bp-txt')].every((x) => [...x.children].map((c) => c.className.split(' ')[0]).join() === 'pz-mat,bp-tit,pz-info,bp-bts')));
    await p.click('.bp-dias button >> nth=1'); await p.waitForTimeout(700);
    t('sexta: 2 cartões', (await p.$$('.bp-fila .bp-p')).length === 2);
    let s0 = await p.evaluate(() => window.__bp.estado().atual);
    await p.mouse.move(5, 5); await p.waitForTimeout(10800);
    let s1 = await p.evaluate(() => window.__bp.estado().atual);
    t('cartões passam sozinhos a cada 10 s', s1 !== s0, [s0, s1]);
    const cx = await p.$('.bp-fila'); const bb = await cx.boundingBox();
    await p.mouse.move(bb.x + 120, bb.y + 120); await p.waitForTimeout(11500);
    t('mouse em cima segura a passagem', (await p.evaluate(() => window.__bp.estado().atual)) === s1);
    await p.mouse.move(5, 5);
    // feita: verde com o sinal de certo
    await p.click('.bp-fila .bp-p[aria-current="true"] .pz-feito').catch((x) => console.log('  (feita)', x.message.slice(0, 90)));
    await p.waitForTimeout(700);
    t('marcar como feita deixa o cartão verde', (await p.$$('.bp-fila .bp-p.feita')).length === 1);
    await p.click('.bp-dias button >> nth=2'); await p.waitForTimeout(500);
    t('sábado mostra folga', /[Ff]olga/.test(await p.$eval('.bp', (x) => x.textContent)));
    await p.click('.bp-dias button >> nth=3'); await p.waitForTimeout(500);
    t('domingo sem tarefa avisa', /Nenhuma tarefa/.test(await p.$eval('.bp', (x) => x.textContent)));
    await p.click('.bp-editar'); await p.waitForTimeout(400);
    e = await E(p);
    t('Editar plano reabre com o que foi montado', e.vista === 'monta' && e.rascunho.dias.sex.length === 2 && e.rascunho.modo === 'semana', e.rascunho);
    // trocar de forma por fora (botões da página de comparação)
    await p.evaluate(() => window.__plano8.forma('b')); await p.waitForTimeout(300);
    e = await E(p);
    t('trocar de forma mantém o que foi escolhido', e.forma === 'b' && e.rascunho.dias.sex.length === 2 && (await p.$$('.mt-b-m')).length === 9, e);
    t('sem rolagem lateral no fim', await semRolagem(p));
    await p.close();

    /* ---- títulos longos nos cartões ---- */
    p = await nova('a');
    await p.click('.bp-vz-bt'); await p.waitForTimeout(300);
    await p.fill('#mt-q', 'variacao linguistica'); await p.waitForTimeout(300);
    await p.click('.mt-res .mt-l >> nth=0');
    const longo = await p.evaluate(() => { let m = ['', '']; CAT8.forEach((a) => a.temas.forEach((b) => b.cs.forEach((c) => { if (c[1].length > m[1].length) m = [a.id + '|' + c[0], c[1]]; }))); return m; }).catch(() => null);
    if (longo) { await p.fill('#mt-q', longo[1].slice(0, 30)); await p.waitForTimeout(300); await p.click('.mt-res .mt-l >> nth=0'); }
    await p.press('#mt-q', 'Escape');
    await p.click('.bp-mt-ok'); await p.waitForTimeout(900);
    t('título longo cabe no cartão', await p.evaluate(() => [...document.querySelectorAll('.bp-fila .bp-p[aria-current="true"] .bp-tit')].every((x) => { const c = x.closest('.bp-p').getBoundingClientRect(), r = x.getBoundingClientRect(); return r.right <= c.right + 1 && r.bottom <= c.bottom && x.scrollWidth <= x.clientWidth + 2; })));
    await p.screenshot({ path: '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio8/r/longo-' + W + '.png', clip: await (await p.$('.bp')).boundingBox() });
    await p.waitForTimeout(1200);
    await p.addScriptTag({ content: AXE });
    ax = await p.evaluate(async () => (await axe.run('.bp', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + v.nodes[0].html.slice(0, 120)));
    t('axe limpo nos cartões', ax.length === 0, ax);
    await p.close();
    t('sem erro no console', erros.length === 0, erros.slice(0, 3));
  }
  console.log('passou', ok, 'falhou', falhou);
  await b.close();
})();
