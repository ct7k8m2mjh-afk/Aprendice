// Testes da rodada 19 do Início (novos ajustes sobre a rodada 18; as linhas da rodada 17 que continuam valendo ficam): a tela de quem acabou de entrar (boas-vindas, prova, meta criada na caixa, resultados
// na linha inteira, título do plano na cápsula) e o estado de quem já estuda. Uso: node t17.cjs
// (a regressão das partes da rodada 16 sobre o aluno que já estuda fica em reg16.cjs)
const { chromium } = require('playwright');
const AXE = '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js';
const U = 'http://127.0.0.1:8951/inicio/pro19.html?jeito=a';
let ok = 0, falhou = 0;
const t = (nome, cond, det) => { if (cond) ok++; else { falhou++; console.log('  FALHOU:', nome, det === undefined ? '' : JSON.stringify(det)); } };
const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x = +x / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const semRolagem = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
const txt = (p, s) => p.$eval(s, (x) => x.textContent.replace(/\s+/g, ' ').trim());
const caixa = (p, s) => p.$eval(s, (x) => { const r = x.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; });

(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    console.log('largura', W);
    const erros = [];
    const nova = async (extra) => {
      const p = await b.newPage({ viewport: { width: W, height: Math.round(W * 900 / 1440) } });
      p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && erros.push(m.text()));
      p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
      await p.goto(U + (extra || ''), { waitUntil: 'load' }); await p.waitForTimeout(1200);
      return p;
    };
    const axe = async (p, nome) => { await p.addScriptTag({ path: AXE }); const r = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })); t(`${nome}: axe sem violações`, r.violations.length === 0, r.violations.map((v) => v.id + ': ' + v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | '))); };
    const L = W >= 1440 ? 1132 : 972; // largura da coluna de conteúdo

    /* ---------- 1. primeiro acesso: o que aparece e o que não aparece ---------- */
    let p = await nova();
    t('abre como primeiro acesso', await p.evaluate(() => document.documentElement.dataset.aluno17 === 'novo' && window.__aluno17.estado().prova === null && window.__aluno17.estado().meta === null));
    // o cartão da prova pergunta qual é
    t('o cartão de cima pergunta a prova', await txt(p, '#sp17-t') === 'Onde você quer passar?' && await p.$eval('.in2-pasta', (x) => x.classList.contains('sem-prova17')));
    const provas = await p.$$eval('.sp17-lista button', (l) => l.map((x) => ({ n: x.textContent, h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width })));
    t('sete provas para escolher, com 44 px ou mais', provas.map((x) => x.n).join() === 'ENEM,Fuvest,Unesp,Unicamp,UFRGS,UFMG,UnB' && provas.every((x) => x.h >= 44 && x.w >= 44), provas);
    t('as sete provas ficam numa linha só', new Set(await p.$$eval('.sp17-lista button', (l) => l.map((x) => Math.round(x.getBoundingClientRect().top)))).size === 1);
    t('sem prova escolhida não aparecem o nome da prova, os anos nem a data', await p.evaluate(() => ['#in2-ingresso h1', '.in2-chamada', '.in2-anos2', '.pz-data', '.in2-abas'].every((s) => { const x = document.querySelector(s); return !x || x.getClientRects().length === 0; })));
    t('o canhoto diz o que a prova muda, em letra grande e escura', await txt(p, '.sp17-c') === 'A prova manda no seu estudo.' && await p.$eval('.sp17-c', (x) => parseFloat(getComputedStyle(x).fontSize) >= 20 && getComputedStyle(x).color === 'rgb(23, 24, 28)'));
    // boas-vindas no lugar do Continue
    t('no lugar do Continue aparece a mensagem de boas-vindas', await txt(p, '#nv-cont-t') === 'Boas-vindas ao Aprendice' && !/Continue/.test(await txt(p, '.nv-cont')) && await p.$eval('.nv-cont', (x) => x.classList.contains('bv17')));
    t('boas-vindas: um título, uma frase e um botão', await p.$$eval('.nv-cont .nv-cont-txt > *', (l) => l.length) === 2 && await txt(p, '.bv17-vai') === 'Escolher a matéria' && (await txt(p, '.bv17-p')).split(/[.!?]\s/).length === 1);
    const bt = await p.$eval('.bv17-vai', (x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { f: s.backgroundColor, c: s.color, h: r.height, fs: parseFloat(s.fontSize) }; });
    t('o botão das boas-vindas é escuro com texto claro (contraste 4,5 ou mais), 44 px ou mais', contraste('rgb(43, 39, 34)', bt.c) >= 4.5 && bt.c === 'rgb(252, 250, 245)' && bt.h >= 44 && bt.fs >= 15, bt);
    const fr = await p.$eval('.bv17-p', (x) => { const s = getComputedStyle(x); return { c: s.color, fs: parseFloat(s.fontSize) }; });
    t('a frase das boas-vindas tem 15 px ou mais e contraste 4,5 ou mais sobre o cartão', fr.fs >= 15 && contraste(fr.c, 'rgb(238, 246, 194)') >= 4.5, fr);
    const altBv = (await caixa(p, '.nv-cont .nv-cont-faixa')).h, altMeta0 = (await caixa(p, '.m15')).h;
    t('as boas-vindas são mais altas que o Continue (pedido: mais chamativo)', altBv === (W >= 1440 ? 168 : 150), altBv);
    // o plano começa pela pergunta, sem nada marcado
    t('o plano abre na pergunta, sem nada marcado', await p.$$eval('.s9-m', (l) => l.length) === 10 && await p.$$eval('.s9-m[aria-pressed="true"]', (l) => l.length) === 0 && await p.$$eval('.bp-p', (l) => l.length) === 0);
    // a meta: convite para criar
    t('a meta da semana abre como convite, sem números de meta', await p.$eval('.m15', (x) => x.dataset.estado17) === 'escolha' && await txt(p, '.mt17-p') === 'Quantas questões por semana?' && await p.$$eval('.m15 .mp-total, .m15 .m15-dias', (l) => l.length) === 0);
    const ops = await p.$$eval('.mt17-op', (l) => l.map((x) => ({ n: x.textContent, on: x.getAttribute('aria-pressed'), h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width })));
    t('quatro metas para escolher (50, 100, 150, 200), nenhuma marcada, com 44 px ou mais', ops.map((x) => x.n).join() === '50,100,150,200' && ops.every((x) => x.on === 'false' && x.h >= 44 && x.w >= 44), ops);
    t('o título da meta continua com o alvo', await p.$eval('#bm15-t', (h) => /alvo\.webp/.test(getComputedStyle(h, '::before').backgroundImage)));
    // sem prova: a Preparação fica na tela com a mensagem de início, ao lado dos resultados
    t('sem prova a Preparação continua na tela, com a mensagem de início', await p.$eval('.p15', (x) => !x.hidden && x.classList.contains('vazia17') && x.getClientRects().length > 0) && await txt(p, '.pe17-p') === 'Escolha a prova e veja aqui os temas que mais caem nela.' && await txt(p, '#bq-t') === 'Sua preparação para a sua prova');
    t('a Preparação sem prova mostra a lista travada: embaçada, fora do teclado e do leitor de tela, sem número à vista', await p.evaluate(() => { const l = document.querySelector('.p15 .bq-faltas'), s = getComputedStyle(l); return document.querySelector('.p15 .p15-num').getClientRects().length === 0 && l.getClientRects().length > 0 && /blur/.test(s.filter) && l.inert && l.getAttribute('aria-hidden') === 'true' && s.pointerEvents === 'none' && [...l.querySelectorAll('span b')].every((b) => getComputedStyle(b).color === 'rgba(0, 0, 0, 0)'); }));
    const pe = await p.evaluate(() => { const b = document.querySelector('.pe17-bt').getBoundingClientRect(), k = document.querySelector('.p15 .bq-cartao').getBoundingClientRect(), m = document.querySelector('.pe17-p'), r = document.querySelector('.p15 .bq-rosca').getBoundingClientRect(), a = document.querySelector('.pv-cartao').getBoundingClientRect(), q = document.querySelector('.p15').getBoundingClientRect(); return { t: document.querySelector('.pe17-bt').textContent, h: b.height, dentro: b.left >= k.left + 16 && b.bottom <= k.bottom - 16, fs: parseFloat(getComputedStyle(m).fontSize), aoLado: m.getBoundingClientRect().left >= r.right + 8 && m.getBoundingClientRect().right <= k.right - 16, par: a.right < q.left && Math.abs(a.top - q.top) <= 2 && Math.abs(a.bottom - q.bottom) <= 2 }; });
    t('o botão "Escolher a prova" (44 px) e a mensagem cabem na caixa, ao lado da rosca', pe.t === 'Escolher a prova' && pe.h >= 44 && pe.dentro && pe.fs >= 15 && pe.aoLado, pe);
    t('com a mensagem, resultados e Preparação dividem a linha, com a mesma altura', pe.par, pe);
    await p.locator('.pe17-bt').click(); await p.waitForTimeout(900);
    t('"Escolher a prova" leva ao cartão da prova, com o foco no campo de busca', await p.evaluate(() => { const r = document.querySelector('.in2-pasta').getBoundingClientRect(); return document.activeElement.id === 'sp18-campo' && r.top >= -2 && r.top < innerHeight; }));
    // a forma anterior (para comparar): sem o bloco, e os resultados na linha inteira
    await p.evaluate(() => window.mudaPrep17('some')); await p.waitForTimeout(300);
    t('na forma "sem o bloco" a Preparação não aparece', await p.$eval('.p15', (x) => x.hidden && x.getClientRects().length === 0));
    const pv = await caixa(p, '.pv-cartao');
    t('"Meus resultados" ocupa a linha inteira', Math.abs(pv.w - L) <= 2, pv);
    t('esticada, a caixa dos resultados continua baixa (até 370 px)', pv.h <= 370, pv);
    const lados = await p.evaluate(() => { const c = document.querySelector('.pv-cab').getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(), k = document.querySelector('.pv-cartao').getBoundingClientRect(); return { texto: [Math.round(c.left - k.left), Math.round(c.width)], pista: [Math.round(j.left - k.left), Math.round(j.width), Math.round(j.height)], lado: c.right <= j.left + 1 && Math.abs(c.top - j.top) <= 2, fim: Math.round(k.right - j.right), pe: Math.round(k.bottom - j.bottom) }; });
    t('esticada: o texto fica à esquerda e a pista à direita, dentro da caixa', lados.lado && lados.fim >= 20 && lados.pe >= 18 && lados.pista[1] >= 560, lados);
    await p.evaluate(() => window.mudaPrep17('mensagem')); await p.waitForTimeout(300);
    t('resultados de quem ainda não fez simulado: sem bandeiras de nota, com a chegada', await p.$$eval('.pv .pf.res', (l) => l.length) === 0 && await p.$$eval('.pv .pf.fim', (l) => l.length) === 1);
    t('sem prova, quem chama para a prova é só a Preparação (o botão dos resultados espera a prova)', await p.$eval('.pv17-bt', (x) => x.hidden && x.getClientRects().length === 0));
    t('o texto e o botão dos resultados vazios', await txt(p, '.pv-cab p') === 'Cada simulado que você fizer vira uma bandeira nesta pista.' && await txt(p, '.pv17-bt') === 'Fazer o primeiro simulado' && await p.$$eval('.pv-todos', (l) => l.length) === 0);
    await p.waitForTimeout(2600);
    t('sem resultado, o camaleão espera na largada (não corre nem comemora)', await p.evaluate(() => { const c = document.querySelector('.pv-c3'); if (!c) return 'sem camaleão 3D neste navegador'; const m = c.style.transform.match(/translate3d\(([-\d.]+)px/); return m ? +m[1] < 0 : false; }));
    // flashcards: sem a contagem de quem já estuda
    const fl = await p.evaluate(() => { const n = document.querySelector('.fl15 .grande-num'), a = n.getBoundingClientRect(), q = document.querySelector('.fl15 .grande-palco').getBoundingClientRect(); return { t: n.textContent, cabe: a.right <= q.left - 4 }; });
    t('flashcards: convite no lugar de "24 para revisar hoje", sem cortar', fl.t === 'Conhecer os cartões' && fl.cabe, fl);
    t('primeiro acesso: sem rolagem lateral', await semRolagem(p));
    const pequenos = await p.evaluate(() => [...document.querySelectorAll('.sp17 *, .sp17-c, .nv-cont *, .m15 *, .pv-cab *, .p15 *')].filter((x) => x.children.length === 0 && x.textContent.trim() && x.getClientRects().length && parseFloat(getComputedStyle(x).fontSize) < 15).map((x) => x.className + ':' + getComputedStyle(x).fontSize));
    t('primeiro acesso: nenhum texto novo abaixo de 15 px', pequenos.length === 0, pequenos);
    await axe(p, 'primeiro acesso');
    // a ordem dos blocos de cima para baixo
    const ordem = await p.evaluate(() => ['.in2-pasta', '.nv-cont', '.bp', '.r15-l1', '.r15-l2'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
    t('ordem: prova, boas-vindas, plano, flashcards e meta, resultados', ordem.every((y, i) => !i || y > ordem[i - 1]), ordem);

    /* ---------- 2. os textos de boas-vindas ---------- */
    await p.evaluate(() => window.mudaTexto17(2));
    t('texto 2', await txt(p, '#nv-cont-t') === 'Comece seus estudos' && await txt(p, '.bv17-p') === 'Escolha uma matéria e resolva a primeira questão de prova.');
    await p.evaluate(() => window.mudaTexto17(3));
    t('texto 2: a mesma altura', (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv);
    t('texto 3', await txt(p, '#nv-cont-t') === 'Sua aprovação começa por uma questão' && /A correção mostra o que faltou/.test(await txt(p, '.bv17-p')));
    const t3 = await p.evaluate(() => { const h = document.querySelector('#nv-cont-t').getBoundingClientRect(), b = document.querySelector('.bv17-vai').getBoundingClientRect(); return h.right <= b.left - 8; });
    t('o título mais comprido não encosta no botão, e a altura não muda', t3 && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv, (await caixa(p, '.nv-cont .nv-cont-faixa')).h);
    await p.evaluate(() => window.mudaTexto17(1));
    // o botão leva ao plano e põe o foco na primeira escolha
    await p.locator('.bv17-vai').click(); await p.waitForTimeout(900);
    t('"Escolher a matéria" leva ao plano e põe o foco na primeira escolha', await p.evaluate(() => { const a = document.activeElement, r = document.querySelector('.bp').getBoundingClientRect(); return a.classList.contains('s9-m') && a.dataset.k !== 'rev' && r.top >= 0 && r.top < innerHeight; }));

    /* ---------- 3. escolher a prova traz a Preparação ---------- */
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(700);
    t('prova escolhida: o cartão mostra a prova, os anos e a data', await txt(p, '#in2-ingresso h1') === 'ENEM' && await p.$$eval('.sp17, .sp17-c', (l) => l.length) === 0 && await p.evaluate(() => ['.in2-chamada', '.in2-anos2-ano', '.pz-data'].every((s) => document.querySelector(s).getClientRects().length > 0)));
    const abas = await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => [x.textContent, x.getAttribute('aria-selected'), x.id]));
    t('fica só a aba da prova escolhida, marcada, e o painel aponta para ela', abas.length === 1 && abas[0][0] === 'ENEM' && abas[0][1] === 'true' && await p.$eval('#in2-ingresso', (x) => !!document.getElementById(x.getAttribute('aria-labelledby'))), abas);
    t('no clique o foco não pula para o primeiro ano (só no teclado)', await p.evaluate(() => !document.activeElement.classList.contains('in2-anos2-ano')));
    t('a Preparação aparece, com o nome da prova', await p.$eval('.p15', (x) => !x.hidden && !x.classList.contains('vazia17') && x.getClientRects().length > 0) && await txt(p, '#bq-t') === 'Sua preparação para o ENEM' && await p.evaluate(() => ['.pe17-p', '.pe17-bt'].every((s) => document.querySelector(s).getClientRects().length === 0)));
    t('a Preparação de quem não treinou: 0 de 72 e "Por onde começar"', await txt(p, '.p15-num') === '0de 72 temas que mais caem' || /^0\s*de 72 temas/.test(await txt(p, '.p15-num')), await txt(p, '.p15-num'));
    t('"Por onde começar": as três matérias com mais temas', await txt(p, '#bq-ft') === 'Por onde começar' && (await p.$$eval('.bq-faltas li', (l) => l.map((x) => x.querySelector('.pz-mat').textContent + ' ' + x.querySelector('p > span').textContent))).join('|') === 'Matemática 12 temas que mais caem|Português 10 temas que mais caem|Biologia 10 temas que mais caem', await p.$$eval('.bq-faltas li', (l) => l.map((x) => x.textContent)));
    t('a rosca sem nenhum tema pintado', await p.$$eval('.p15 .bq-f, .p15 .bq-b', (l) => l.every((x) => getComputedStyle(x).display === 'none')));
    const par = await p.evaluate(() => { const a = document.querySelector('.pv-cartao').getBoundingClientRect(), q = document.querySelector('.p15').getBoundingClientRect(); return { pv: Math.round(a.width), prep: Math.round(q.width), lado: a.right < q.left && Math.abs(a.top - q.top) <= 2 && Math.abs(a.bottom - q.bottom) <= 2 }; });
    t('com a prova, resultados e Preparação voltam a dividir a linha, com a mesma altura', par.lado && par.pv < L - 300, par);
    t('a chegada da pista leva o nome da prova', (await txt(p, '.pv .pf.fim .pf-chip')).startsWith('ENEM'), await txt(p, '.pv .pf.fim .pf-chip'));
    t('ainda sem bandeiras de nota, e agora com o botão do primeiro simulado', await p.$$eval('.pv .pf.res', (l) => l.length) === 0 && await txt(p, '.pv17-bt') === 'Fazer o primeiro simulado' && await p.$eval('.pv17-bt', (x) => !x.hidden && x.getClientRects().length > 0));
    const cabPv = await p.evaluate(() => { const b = document.querySelector('.pv17-bt').getBoundingClientRect(), h = document.querySelector('#pv-t').getBoundingClientRect(), k = document.querySelector('.pv-cartao').getBoundingClientRect(), f = document.querySelector('.pv-cab p').getBoundingClientRect(); return { dentro: b.right <= k.right - 20, semEncostar: f.right <= b.left - 8 && h.right <= b.left - 8 }; });
    t('na caixa estreita o botão "Fazer o primeiro simulado" cabe ao lado do título', cabPv.dentro && cabPv.semEncostar, cabPv);
    await p.locator('.bq-faltas li').first().locator('.bq-tecla').click(); await p.waitForTimeout(500);
    t('Treinar abre a matéria certa', await p.evaluate(() => window.__rota14()) === 'm/mat', await p.evaluate(() => window.__rota14()));
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(500);
    await p.locator('.pv17-bt').click(); await p.waitForTimeout(900);
    t('"Fazer o primeiro simulado" leva ao cartão da prova, com o foco no primeiro ano', await p.evaluate(() => { const r = document.querySelector('.in2-pasta').getBoundingClientRect(); return document.activeElement.classList.contains('in2-anos2-ano') && r.top >= -2 && r.top < innerHeight; }));

    /* ---------- 4. criar e mudar a meta ---------- */
    await p.locator('.mt17-op[data-n="150"]').click(); await p.waitForTimeout(500);
    t('meta criada: 0 de 150 e o ritmo por dia', await p.$eval('.m15', (x) => x.dataset.estado17) === 'meta' && /^0\s*de 150 questões$/.test(await txt(p, '.mp-total')) && await txt(p, '.m15-frase') === 'Dá uns 22 por dia.', [await txt(p, '.mp-total'), await txt(p, '.m15-frase')]);
    const altMeta1 = (await caixa(p, '.m15')).h;
    t('a caixa da meta não muda de altura ao criar a meta', altMeta0 === altMeta1 && altMeta1 === (W >= 1440 ? 302 : 295), [altMeta0, altMeta1]);
    t('o foco vai para o botão de mudar e o leitor de tela é avisado', await p.evaluate(() => document.activeElement.classList.contains('mt17-muda')) && await txt(p, '.m15 [role="status"]') === 'Meta de 150 questões por semana.');
    const muda = await p.$eval('.mt17-muda', (x) => { const r = x.getBoundingClientRect(), k = x.closest('.m15').getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(x.closest('.m15').querySelector('h2')); const h = g.getBoundingClientRect(); return { h: r.height, w: r.width, dentro: r.right <= k.right - 6 && r.top >= k.top + 6, livre: h.right <= r.left - 6 }; });
    t('"Mudar" tem 44 px, fica dentro da caixa e não encosta no título', muda.h >= 44 && muda.w >= 44 && muda.dentro && muda.livre, muda);
    t('a semana de quem começou hoje: sete dias, nenhum número inventado', await p.$$eval('.m15-d', (l) => l.length === 7 && l.every((x) => x.querySelector('b').textContent === '')));
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    t('ao mudar a meta a caixa também não muda de altura', (await caixa(p, '.m15')).h === altMeta1, (await caixa(p, '.m15')).h);
    t('Mudar reabre a escolha com a meta atual marcada e a saída "Cancelar"', await p.$eval('.mt17-op[aria-pressed="true"]', (x) => x.textContent) === '150' && await p.$$eval('.mt17-cancela', (l) => l.length) === 1 && await p.evaluate(() => document.activeElement.dataset.n === '150'));
    await p.locator('.mt17-cancela').click(); await p.waitForTimeout(300);
    t('Cancelar mantém a meta', /de 150 questões/.test(await txt(p, '.mp-total')));
    await p.locator('.mt17-muda').click(); await p.locator('.mt17-op[data-n="200"]').click(); await p.waitForTimeout(400);
    t('meta mudada para 200', /^0\s*de 200 questões$/.test(await txt(p, '.mp-total')) && await txt(p, '.m15-frase') === 'Dá uns 29 por dia.');
    const alt = await p.evaluate(() => { const a = document.querySelector('.fl15').getBoundingClientRect(), m = document.querySelector('.m15').getBoundingClientRect(); return [Math.round(a.height), Math.round(m.height)]; });
    t('flashcards e meta com a mesma altura', Math.abs(alt[0] - alt[1]) <= 1, alt);

    /* ---------- 5. o plano montado: o título na cápsula ---------- */
    for (const im of [1, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(600); }
    const cap = await p.evaluate(() => { const h = document.querySelector('.pc15-cab'), s = getComputedStyle(h), r = h.getBoundingClientRect(), f = document.querySelector('.bp-fila').getBoundingClientRect(); const dentro = (q) => { const x = h.querySelector(q).getBoundingClientRect(); return x.left >= r.left && x.right <= r.right && x.top >= r.top - 8 && x.bottom <= r.bottom + 8; }; return { fundo: s.backgroundColor, raio: parseFloat(s.borderRadius), borda: s.borderTopWidth, sombra: s.boxShadow !== 'none', w: Math.round(r.width), h: Math.round(r.height), esq: Math.round(r.left - f.left), vao: Math.round(f.top - r.bottom), tit: dentro('#bp-t'), conta: dentro('.pz-plano-conta'), pausa: dentro('.op-pausa'), pausaH: h.querySelector('.op-pausa').getBoundingClientRect().height }; });
    t('o título do plano fica numa cápsula (fundo, borda, canto redondo e sombra)', cap.fundo === 'rgb(252, 250, 245)' && cap.raio >= 100 && cap.borda === '1px' && cap.sombra, cap);
    t('dentro da cápsula: o título, a contagem e o botão de pausa', cap.tit && cap.conta && cap.pausa && cap.pausaH >= 44, cap);
    t('a cápsula abraça o conteúdo (não vira faixa), alinhada à esquerda dos cartões', cap.w < L * .5 && Math.abs(cap.esq) <= 1 && cap.vao === 20, cap);
    t('com o plano montado o botão das boas-vindas sai (o passo seguinte é Começar)', await p.$eval('.bv17-vai', (x) => x.hidden && x.getClientRects().length === 0) && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv);
    t('o título continua com os livros e o tracinho verde', await p.$eval('#bp-t', (h) => /livros\.webp/.test(getComputedStyle(h, '::before').backgroundImage) && /C9E43B/i.test(getComputedStyle(h.querySelector('.t2'), '::before').backgroundImage)));
    await p.evaluate(() => window.mudaPlano17('escura')); await p.waitForTimeout(300);
    const esc = await p.evaluate(() => { const h = document.querySelector('.pc15-cab'), c = (q) => getComputedStyle(h.querySelector(q)).color; return { fundo: getComputedStyle(h).backgroundColor, tit: c('#bp-t'), t2: c('#bp-t .t2'), conta: c('.pz-plano-conta'), n: c('.pz-plano-conta b'), marca: getComputedStyle(h.querySelector('.t2'), '::before').content }; });
    t('cápsula escura: a cor da aba da prova, com o texto legível (4,5 ou mais)', esc.fundo === 'rgb(43, 39, 34)' && [esc.tit, esc.t2, esc.conta, esc.n].every((c) => contraste(c, esc.fundo) >= 4.5) && esc.marca === 'none', esc);
    await p.locator('.pc15-cab .op-pausa').focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
    const fp = await p.$eval('.pc15-cab .op-pausa', (x) => { const s = getComputedStyle(x); return { c: s.outlineColor, w: s.outlineWidth, e: s.outlineStyle, brilho: s.boxShadow }; });
    t('cápsula escura: o foco do botão de pausa aparece (contorno lima, 3:1 ou mais) e sem o brilho branco', fp.e === 'solid' && fp.w === '2px' && contraste(fp.c, 'rgb(43, 39, 34)') >= 3 && fp.brilho === 'none', fp);
    await axe(p, 'plano montado, cápsula escura');
    await p.evaluate(() => window.mudaPlano17('clara')); await p.waitForTimeout(200);
    t('plano montado: sem rolagem lateral', await semRolagem(p));

    /* ---------- 6. começar uma tarefa traz o "Continue de onde parou" ---------- */
    t('antes de começar, ainda as boas-vindas', await txt(p, '#nv-cont-t') === 'Boas-vindas ao Aprendice');
    const cartao = await p.evaluate(() => { const c = document.querySelector('.bp-p[aria-current="true"]'); return { k: c.dataset.k, mat: c.querySelector('.bp-txt .pz-mat').textContent, tit: c.querySelector('.bp-tit').textContent }; });
    await p.locator('.bp-p[aria-current="true"] .pz-tecla-g').click(); await p.waitForTimeout(600);
    t('Começar abre a tarefa', await p.evaluate(() => window.__rota14()) === 'q/' + cartao.k);
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(700);
    t('o Continue entra com a mesma altura das boas-vindas', (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133, (await caixa(p, '.nv-cont .nv-cont-faixa')).h);
    t('de volta ao Início: "Continue de onde parou" com a tarefa começada', await txt(p, '#nv-cont-t') === 'Continue de onde parou' && await txt(p, '.nv-cont .pz-mat') === cartao.mat && await txt(p, '.nv-cont-tema') === cartao.tit && await txt(p, '.nv-cont-onde') === 'Questão 1 de 10' && await p.$$eval('.bv17-vai', (l) => l.length) === 0, [await txt(p, '.nv-cont'), cartao]);
    const cc = await p.$eval('.nv-cont .nv-tecla-x', (x) => { const s = getComputedStyle(x); return [s.backgroundColor, s.color]; });
    t('o botão Continuar leva a cor da matéria, com contraste', contraste(cc[0], cc[1]) >= 4.5, cc);
    await p.locator('.nv-cont .nv-tecla-x').click(); await p.waitForTimeout(500);
    t('Continuar volta para a mesma tarefa', await p.evaluate(() => window.__rota14()) === 'q/' + cartao.k);
    // telas de passagem com os dados do aluno
    await p.evaluate(() => window.vai14('config')); await p.waitForTimeout(200); await p.locator('.d14-cab').click(); await p.waitForTimeout(200);
    t('Configurações mostra a meta e a prova que o aluno escolheu', await p.$$eval('.d14-linha', (l) => l.map((x) => x.textContent.replace(/\s+/g, ' ')).filter((x) => /^(Meta|Prova)/.test(x)).join('|')) === 'Meta da semana200 questões|ProvaENEM', await p.$$eval('.d14-linha', (l) => l.map((x) => x.textContent)));
    await p.evaluate(() => window.vai14('simulados')); await p.waitForTimeout(400); await p.locator('.sim-cab').click(); await p.waitForTimeout(200);
    t('Simulados de quem ainda não fez nenhum: sem notas inventadas', /ainda não fez nenhum simulado/.test(await txt(p, '.vz17')) && await p.evaluate(() => ['.br', '.bt'].every((s) => document.querySelector(s).getClientRects().length === 0)));
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(400); await p.locator('.nv-cont-txt').click(); await p.waitForTimeout(200);
    t('ao sair dos Simulados o aviso some', await p.$$eval('.vz17', (l) => l.length) === 0);
    await axe(p, 'depois de tudo');
    await p.close();

    /* ---------- 7. escolher a Unesp (a prova que já estava na página) e a Revisão como primeira tarefa ---------- */
    p = await nova();
    await p.locator('.sp17-lista button[data-prova="Unesp"]').click(); await p.waitForTimeout(600);
    t('Unesp: cartão, aba e Preparação', await txt(p, '#in2-ingresso h1') === 'Unesp' && (await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent))).join() === 'Unesp' && await txt(p, '#bq-t') === 'Sua preparação para a Unesp' && await p.$$eval('.pv .pf.res', (l) => l.length) === 0);
    await p.locator('.in2-aba.mais').click(); await p.locator('.pr14 button', { hasText: 'Fuvest' }).click(); await p.waitForTimeout(500);
    t('o "+" continua somando provas, sem trazer notas de volta', (await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent))).join() === 'Unesp,Fuvest' && await txt(p, '#bq-t') === 'Sua preparação para a Fuvest' && await p.$$eval('.pv .pf.res', (l) => l.length) === 0 && await p.evaluate(() => window.__aluno17.estado().prova) === 'Fuvest');
    await p.locator('.s9-m[data-k="rev"]').click(); await p.waitForTimeout(700);
    await p.locator('.bp-p[aria-current="true"] .pz-tecla-g').click(); await p.waitForTimeout(500);
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(600);
    const rev = await p.$eval('.nv-cont', (x) => ({ t: x.textContent.replace(/\s+/g, ' ').trim(), fam: getComputedStyle(x.querySelector('.pz-mat')).fontFamily, bt: [getComputedStyle(x.querySelector('.nv-tecla-x')).backgroundColor, getComputedStyle(x.querySelector('.nv-tecla-x')).color] }));
    t('Revisão como primeira tarefa: Continue com o nome em Inter Tight e o botão da casa', /Continue de onde parou ?Revisão ?Revisão do dia ?Questão 1 de 14 ?Continuar/.test(rev.t) && /Inter Tight/.test(rev.fam) && contraste(rev.bt[0], rev.bt[1]) >= 4.5, rev);
    await p.close();

    /* ---------- 7b. com "reduzir movimento": sem simulado feito, o camaleão fica na largada ---------- */
    { const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, reducedMotion: 'reduce' }); const pr = await ctx.newPage();
      await pr.goto(U, { waitUntil: 'load' }); await pr.waitForTimeout(5000);
      const onde = await pr.evaluate(() => { const c = document.querySelector('.pv-c3'); if (!c) return null; const r = c.getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(); return (r.left + r.width / 2 - j.left) / j.width; });
      t('reduzir movimento: o camaleão está na metade esquerda da pista (largada)', onde === null || onde < .35, onde);
      await pr.locator('.pv').screenshot({ path: `/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio17/r/calmo-${W}.png` });
      await ctx.close(); }

    /* ---------- 8. quem já estuda: a tela da rodada 16, com a cápsula e o "Mudar" ---------- */
    p = await nova('&aluno=ativo');
    t('já estudando: Continue, a prova Unesp, a meta com os números e a Preparação', await txt(p, '#nv-cont-t') === 'Continue de onde parou' && await txt(p, '.nv-cont .pz-mat') === 'Biologia' && await txt(p, '#in2-ingresso h1') === 'Unesp' && /^92\s*de 150 questões$/.test(await txt(p, '.mp-total')) && await txt(p, '.m15-frase') === 'Faltam 58: uns 20 por dia até domingo.' && await p.$eval('.p15', (x) => !x.hidden) && await p.$$eval('.sp17, .bv17-vai, .pv17-bt', (l) => l.length) === 0);
    t('já estudando: os dias da semana com os números de antes', (await p.$$eval('.m15-d b', (l) => l.map((x) => x.textContent))).join() === '22,18,25,27,,,');
    t('já estudando: resultados com as três bandeiras e "Ver todos", ao lado da Preparação', await p.$$eval('.pv .pf.res', (l) => l.length) === 3 && await txt(p, '.pv-todos') === 'Ver todos' && await p.$eval('.r15-l2', (x) => !x.classList.contains('so17')));
    await p.locator('.nv-cont .pz-tecla').click(); await p.waitForTimeout(400);
    t('já estudando: Continuar abre a questão de onde parou', await p.evaluate(() => window.__rota14()) === 'q/cont');
    await p.evaluate(() => window.vai14('')); await p.waitForTimeout(400);
    await p.locator('.mt17-muda').click(); await p.locator('.mt17-op[data-n="200"]').click(); await p.waitForTimeout(1600);
    t('já estudando: mudar a meta refaz a conta com o que já foi feito', /^92\s*de 200 questões$/.test(await txt(p, '.mp-total')) && await txt(p, '.m15-frase') === 'Faltam 108: uns 36 por dia até domingo.' && await p.$eval('.mp-barra i', (x) => x.style.getPropertyValue('--w')) === '46%');
    await p.locator('.mt17-muda').click(); await p.locator('.mt17-op[data-n="50"]').click(); await p.waitForTimeout(300);
    t('meta menor que o já feito: batida, com a barra cheia', await txt(p, '.m15-frase') === 'Meta da semana batida.' && await p.$eval('.mp-barra i', (x) => x.style.getPropertyValue('--w')) === '100%');
    await axe(p, 'já estudando');
    t('já estudando: sem rolagem lateral', await semRolagem(p));
    await p.close();

    /* ---------- R18. os ajustes finos ---------- */
    p = await nova();
    // 1 e 6. o cartão da prova: quatro cantos redondos, busca e atalhos
    const cantos = await p.$eval('.in2-ing-a', (x) => { const s = getComputedStyle(x); return [s.borderTopLeftRadius, s.borderBottomLeftRadius]; });
    const cantosB = await p.$eval('.in2-ing-b', (x) => { const s = getComputedStyle(x); return [s.borderTopRightRadius, s.borderBottomRightRadius]; });
    t('r18: sem prova, o cartão tem os quatro cantos de fora arredondados por igual', cantos.concat(cantosB).every((c) => c === '24px'), [cantos, cantosB]);
    const campo = await p.$eval('#sp18-campo', (x) => { const r = x.closest('.sp18-busca').getBoundingClientRect(), s = getComputedStyle(x); return { h: r.height, w: r.width, fs: parseFloat(s.fontSize), papel: x.getAttribute('role'), exp: x.getAttribute('aria-expanded'), ctl: x.getAttribute('aria-controls'), rot: x.getAttribute('aria-label') || (x.labels && x.labels[0] && x.labels[0].textContent) || x.getAttribute('aria-labelledby'), ph: x.placeholder }; });
    t('r18: o campo de busca da prova é uma caixa de combinação com nome, 44 px ou mais e letra de 16 px ou mais', campo.papel === 'combobox' && campo.exp === 'false' && campo.ctl === 'sp18-lista' && !!campo.rot && campo.h >= 44 && campo.fs >= 16 && campo.w >= 400, campo);
    t('r18: a lista de provas começa fechada', await p.$eval('#sp18-lista', (x) => x.hidden || x.getClientRects().length === 0));
    await p.locator('#sp18-campo').click(); await p.locator('#sp18-campo').pressSequentially('sao paulo', { delay: 20 }); await p.waitForTimeout(250);
    let ops18 = await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => ({ n: x.dataset.prova, h: x.getBoundingClientRect().height, v: x.getClientRects().length > 0 })));
    t('r18: buscar "sao paulo" (sem acento) acha as provas de São Paulo, no máximo cinco, com 44 px ou mais', ops18.length >= 3 && ops18.length <= 5 && ops18.every((o) => o.v && o.h >= 44) && ops18[0].n === 'Fuvest' && ops18.some((o) => o.n === 'São Camilo'), ops18);
    t('r18: com a lista aberta o campo avisa (aria-expanded) e a lista não é cortada pelo cartão', await p.evaluate(() => { const c = document.getElementById('sp18-campo'), l = document.getElementById('sp18-lista').getBoundingClientRect(); const meio = document.elementFromPoint(l.left + l.width / 2, l.bottom - 12); return c.getAttribute('aria-expanded') === 'true' && !!meio && !!meio.closest('#sp18-lista'); }));
    t('r18: a lista aberta não cria rolagem lateral', await semRolagem(p));
    await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80);
    const ativo = await p.evaluate(() => { const c = document.getElementById('sp18-campo'), id = c.getAttribute('aria-activedescendant'), o = id && document.getElementById(id); return o ? { sel: o.getAttribute('aria-selected'), n: o.dataset.prova, fundo: getComputedStyle(o).backgroundColor } : null; });
    t('r18: a seta para baixo marca a primeira prova (aria-activedescendant e aria-selected)', !!ativo && ativo.sel === 'true' && ativo.fundo !== 'rgba(0, 0, 0, 0)', ativo);
    await p.keyboard.press('Escape'); await p.waitForTimeout(120);
    t('r18: Esc fecha a lista e o foco continua no campo', await p.evaluate(() => { const l = document.getElementById('sp18-lista'); return (l.hidden || l.getClientRects().length === 0) && document.activeElement.id === 'sp18-campo'; }));
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('xyzw', { delay: 20 }); await p.waitForTimeout(250);
    t('r18: busca sem resultado explica o que tentar', await p.evaluate(() => { const n = document.querySelector('.sp18-nada'), l = document.getElementById('sp18-lista'), c = document.getElementById('sp18-campo'); return /Não achamos essa prova/.test(n.textContent) && n.getClientRects().length > 0 && l.hidden && c.getAttribute('aria-expanded') === 'false' && document.getElementById('sp18-aviso').textContent === 'Nenhuma prova encontrada.'; }));
    await axe(p, 'r18, busca sem resultado');
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('rio', { delay: 20 }); await p.waitForTimeout(250);
    t('r18: buscar "rio" traz primeiro as provas do Rio de Janeiro', (await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => x.dataset.prova))).slice(0, 2).join() === 'UERJ,IME', await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => x.dataset.prova)));
    t('r18: o rótulo "Sua prova" não repete o título enquanto não há prova, e o nome do campo é igual ao texto dele', await p.$eval('.in2-olho', (x) => x.getClientRects().length === 0) && await p.$eval('#sp18-campo', (x) => x.getAttribute('aria-label') === x.placeholder));
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('einst', { delay: 20 }); await p.waitForTimeout(250);
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    t('r18: escolher pelo teclado uma prova fora dos atalhos (Einstein) monta o cartão dela', await txt(p, '#in2-ingresso h1') === 'Einstein' && await p.$$eval('.sp17, .sp17-c', (l) => l.length) === 0 && await p.$eval('.in2-pasta', (x) => !x.classList.contains('sem-prova17')) && await p.evaluate(() => window.__aluno17.estado().prova) === 'Einstein', await p.evaluate(() => window.__aluno17.estado()));
    t('r18: escolhendo pelo teclado o foco segue para os anos', await p.evaluate(() => document.activeElement.classList.contains('in2-anos2-ano')));
    t('r18: a aba e a Preparação levam o nome da prova, com o artigo certo', await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent.trim()).join()) === 'Einstein' && await txt(p, '#bq-t') === 'Sua preparação para o Einstein', [await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent.trim()).join()), await txt(p, '#bq-t')]);
    t('r18: com a prova escolhida o cartão volta à forma de pasta (aba em cima)', await p.$eval('.in2-ing-a', (x) => getComputedStyle(x).borderTopLeftRadius) === '0px' && await p.$eval('.in2-abas', (x) => x.getClientRects().length > 0));
    t('r18: prova escolhida: sem rolagem lateral', await semRolagem(p));
    await p.close();
    // com o toque numa opção da lista
    { const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, hasTouch: true }); const q = await ctx.newPage();
      await q.goto(U, { waitUntil: 'load' }); await q.waitForTimeout(1200);
      await q.locator('#sp18-campo').tap(); await q.locator('#sp18-campo').pressSequentially('rio', { delay: 20 }); await q.waitForTimeout(250);
      await q.locator('#sp18-lista [data-prova="UERJ"]').tap(); await q.waitForTimeout(900);
      t('r18: com o dedo, tocar numa prova da lista (UERJ) escolhe a prova', await txt(q, '#in2-ingresso h1') === 'UERJ' && await txt(q, '#bq-t') === 'Sua preparação para a UERJ', await txt(q, '#bq-t'));
      t('r18: no toque ou no clique nenhum ano ganha contorno de foco', await q.evaluate(() => !document.activeElement.classList.contains('in2-anos2-ano')));
      await ctx.close(); }

    // 3. as boas-vindas com o camaleão
    p = await nova();
    const cm = await p.evaluate(() => { const i = document.querySelector('.bv18-cm img'), r = i.getBoundingClientRect(), f = document.querySelector('.nv-cont .nv-cont-faixa').getBoundingClientRect(), h = document.querySelector('#nv-cont-t').getBoundingClientRect(), pa = document.querySelector('.in2-pasta').getBoundingClientRect(); return { ok: i.complete && i.naturalWidth > 0, src: i.currentSrc.split('/').pop(), alt: i.getAttribute('alt'), w: Math.round(r.width), sobe: Math.round(f.top - r.top), antesDoTitulo: r.right <= h.left + 4, naoCobreAProva: r.top >= pa.bottom - 1, dentroDosLados: r.left >= f.left - 1, fundo: getComputedStyle(document.querySelector('.nv-cont .nv-cont-faixa')).backgroundImage.includes('gradient') }; });
    t('r18: as boas-vindas mostram o camaleão (animado, decorativo), saindo por cima do cartão, sem cobrir o título nem a prova', cm.ok && cm.src === 'cm-ola.webp' && cm.alt === '' && cm.w >= 240 && cm.sobe > 0 && cm.antesDoTitulo && cm.naoCobreAProva && cm.dentroDosLados, cm);
    t('r18: as boas-vindas têm degradê', cm.fundo);
    const tb = await p.$eval('#nv-cont-t', (x) => ({ fs: parseFloat(getComputedStyle(x).fontSize), linhas: Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)) }));
    t('r18: o título das boas-vindas é maior que os outros títulos de bloco e cabe em uma linha', tb.fs >= 30 && tb.linhas === 1, tb);
    const fr18 = await p.$eval('.bv17-p', (x) => ({ c: getComputedStyle(x).color, fs: parseFloat(getComputedStyle(x).fontSize) }));
    t('r18: a frase das boas-vindas tem contraste 4,5 ou mais no ponto mais forte do degradê', fr18.fs >= 15 && contraste(fr18.c, 'rgb(201, 228, 59)') >= 4.5, fr18);
    await p.close();
    { const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, reducedMotion: 'reduce' }); const q = await ctx.newPage();
      await q.goto(U, { waitUntil: 'load' }); await q.waitForTimeout(1500);
      t('r18: com "reduzir movimento" o camaleão das boas-vindas fica parado', await q.$eval('.bv18-cm img', (i) => i.complete && i.naturalWidth > 0 && i.currentSrc.split('/').pop()) === 'cm-ola-parado.webp');
      await ctx.close(); }

    // 4. a meta escura com teclas
    p = await nova();
    const mt = await p.evaluate(() => { const m = document.querySelector('.m15'), s = getComputedStyle(m), f = document.querySelector('.fl15 > *') || document.querySelector('.fl15'); const cor = (q) => getComputedStyle(document.querySelector(q)).color; return { fundo: s.backgroundImage.includes('radial-gradient') && /43, 39, 34/.test(s.backgroundImage), h: Math.round(m.getBoundingClientRect().height), hf: Math.round(document.querySelector('.fl15').getBoundingClientRect().height), titulo: cor('#bm15-t'), pergunta: cor('.mt17-p'), nota: cor('.mt17-nota'), fsNota: parseFloat(getComputedStyle(document.querySelector('.mt17-nota')).fontSize) }; });
    t('r18: a meta da semana voltou a ser a caixa escura (degradê do #2B2722) com letras claras', mt.fundo && mt.titulo === 'rgb(252, 250, 245)' && mt.pergunta === 'rgb(252, 250, 245)', mt);
    t('r18: a nota apagada da meta tem contraste 4,5 ou mais sobre o escuro', mt.fsNota >= 15 && contraste('rgb(43, 39, 34)', 'rgb(193, 190, 184)') >= 4.5, mt);
    t('r18: a meta continua da altura do cartão de Flashcards', Math.abs(mt.h - mt.hf) <= 1, mt);
    const tec = await p.$$eval('.mt17-op', (l) => l.map((x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), fs: parseFloat(s.fontSize), c: s.color, borda: s.boxShadow !== 'none', linha: Math.round(r.top) }; }));
    t('r18: as quatro metas são teclas grandes (64 px ou mais, número de 24 px ou mais, com a borda de baixo), numa linha', tec.length === 4 && tec.every((k) => k.h >= 64 && k.w >= 56 && k.fs >= 24 && k.borda && k.c === 'rgb(252, 250, 245)') && new Set(tec.map((k) => k.linha)).size === 1, tec);
    await p.locator('.mt17-op[data-n="150"]').focus();
    t('r18: a tecla da meta mostra o foco no teclado', await p.$eval('.mt17-op[data-n="150"]', (x) => { const s = getComputedStyle(x); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }));
    await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    const mc = await p.evaluate(() => { const b = document.querySelector('.m15 .mp-total b'), s = getComputedStyle(b), m = document.querySelector('.m15'); return { n: b.textContent, cor: s.color, fs: parseFloat(s.fontSize), estado: m.dataset.estado17, h: Math.round(m.getBoundingClientRect().height), hf: Math.round(document.querySelector('.fl15').getBoundingClientRect().height), barra: getComputedStyle(document.querySelector('.m15 .mp-barra')).backgroundColor, mudar: getComputedStyle(document.querySelector('.m15 .mt17-muda')).color, dias: [...document.querySelectorAll('.m15 .m15-d small')].map((x) => parseFloat(getComputedStyle(x).fontSize)) }; });
    t('r18: meta criada: o número grande em lima sobre o escuro, o "Mudar" claro, os dias legíveis', mc.estado === 'meta' && mc.n === '0' && mc.cor === 'rgb(201, 228, 58)' && mc.fs >= 44 && contraste('rgb(43, 39, 34)', mc.cor) >= 4.5 && mc.dias.every((d) => d >= 15), mc);
    t('r18: meta criada: a caixa continua da altura dos Flashcards', Math.abs(mc.h - mc.hf) <= 1, mc);
    await p.locator('.m15 .mt17-muda').click(); await p.waitForTimeout(400);
    const tp = await p.$eval('.mt17-op[aria-pressed="true"]', (x) => { const s = getComputedStyle(x); return { n: x.textContent, c: s.color, f: s.backgroundImage + s.backgroundColor }; });
    t('r18: ao mudar, a meta atual aparece como tecla apertada em lima com número escuro', tp.n === '150' && tp.c === 'rgb(23, 24, 28)' && /(201, 228, 59|182, 211, 18)/.test(tp.f), tp);
    await axe(p, 'r18, meta em mudança');
    await p.close();

    // 5. Meus resultados: degradê e o camaleão chamando para correr
    p = await nova();
    const res = await p.evaluate(() => { const c = document.querySelector('.pv-cartao'), f = document.querySelector('.fala18'), r = f && f.getBoundingClientRect(), k = document.querySelector('.pv-c3').getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(); return { degrade: getComputedStyle(c).backgroundImage.includes('radial-gradient'), fala: f && f.textContent, oculta: f && f.getAttribute('aria-hidden'), fs: f && parseFloat(getComputedStyle(f).fontSize) * (r.height / f.offsetHeight), dentro: f && r.left >= j.left && r.right <= j.right && r.top >= j.top, acima: f && r.bottom <= k.top + k.height * .55, perto: f && Math.abs((r.left + r.width / 2) - (k.left + k.width / 2)) <= 90, cor: f && getComputedStyle(f).color }; });
    t('r18: Meus resultados tem degradê no cartão', res.degrade, res);
    t('r18: na pista vazia o camaleão chama ("Bora correr?"), com o balão acima dele, dentro da pista, em 15 px ou mais', res.fala === 'Bora correr?' && res.oculta === 'true' && res.fs >= 15 && res.dentro && res.acima && res.perto, res);
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(900);
    const res2 = await p.evaluate(() => { const f = document.querySelector('.fala18'), r = f && f.getBoundingClientRect(), k = document.querySelector('.pv-c3').getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(); return { tem: !!f, dentro: f && r.left >= j.left && r.right <= j.right && r.top >= j.top, acima: f && r.bottom <= k.top + k.height * .55 }; });
    t('r18: com a prova escolhida o balão continua acima do camaleão (a pista desce e ele acompanha)', res2.tem && res2.dentro && res2.acima, res2);
    const tecla = await p.$eval('.pv17-bt', (x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { h: r.height, sombra: s.boxShadow !== 'none', fs: parseFloat(s.fontSize), c: s.color }; });
    t('r18: "Fazer o primeiro simulado" é uma tecla clara com borda de baixo, 44 px ou mais', tecla.h >= 44 && tecla.sombra && tecla.fs >= 15 && contraste(tecla.c, 'rgb(252, 250, 245)') >= 4.5, tecla);
    await p.close();
    p = await nova('&aluno=ativo');
    t('r18: quem já estuda não vê o balão (a pista tem as bandeiras) e mantém o degradê', await p.$$eval('.fala18', (l) => l.length) === 0 && await p.$eval('.pv-cartao', (c) => getComputedStyle(c).backgroundImage.includes('radial-gradient')) && await p.$$eval('.pf.res', (l) => l.length) > 0);
    t('r18: quem já estuda vê a meta escura com a barra em lima', await p.evaluate(() => { const m = document.querySelector('.m15'); return /43, 39, 34/.test(getComputedStyle(m).backgroundImage) && getComputedStyle(m.querySelector('.mp-barra i')).backgroundColor === 'rgb(182, 211, 18)'; }));
    await axe(p, 'r18, já estudando');
    await p.close();

    // 8. os cartões fechados do plano com folga
    p = await nova();
    for (const im of [1, 3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(600); }
    await p.waitForTimeout(900);
    const fech = await p.$$eval('.bp-p:not([aria-current="true"])', (l) => l.map((li) => { const r = li.getBoundingClientRect(), so = li.querySelector('.bp-so'), ob = li.querySelector('.bp-ob img'), nm = li.querySelector('.pz-mat'); const q = (x) => x ? x.getBoundingClientRect() : null; const a = q(so), o = q(ob), n = q(nm); return { w: Math.round(r.width), folgaSombra: a ? Math.round(Math.min(a.left - r.left, r.right - a.right)) : null, folgaObjeto: o ? Math.round(Math.min(o.left - r.left, r.right - o.right)) : null, folgaNome: n ? Math.round(Math.min(n.left - r.left, r.right - n.right)) : null, nomeCabe: nm ? nm.scrollWidth <= nm.clientWidth + 1 : null }; }));
    t('r18: plano com três tarefas: os dois cartões fechados têm a largura nova e nada encosta na borda (sombra 10 px, objeto 24 px, nome 10 px de folga)', fech.length === 2 && fech.every((c) => c.w === (W >= 1440 ? 148 : 132) && c.folgaSombra >= 10 && c.folgaObjeto >= 24 && c.folgaNome >= 10 && c.nomeCabe !== false), fech);
    { const mais = p.locator('.bp-mais9 button'); await mais.click(); await p.waitForTimeout(300); await p.locator('.s9-m').nth(4).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(1200); }
    const quatro = await p.evaluate(() => { const fila = document.querySelector('.bp-fila').getBoundingClientRect(), ab = document.querySelector('.bp-p[aria-current="true"]').getBoundingClientRect(); return { fechados: [...document.querySelectorAll('.bp-p:not([aria-current="true"])')].map((x) => Math.round(x.getBoundingClientRect().width)), aberto: Math.round(ab.width), cabe: [...document.querySelectorAll('.bp-fila > li')].every((x) => x.getBoundingClientRect().right <= fila.right + 1) }; });
    t('r18: com quatro tarefas (o máximo) tudo cabe na fila, o aberto continua largo (420 px ou mais)', quatro.fechados.length === 3 && quatro.fechados.every((w) => w === (W >= 1440 ? 148 : 132)) && quatro.aberto >= 420 && quatro.cabe, quatro);
    t('r18: plano cheio: sem rolagem lateral', await semRolagem(p));
    await axe(p, 'r18, plano cheio');
    await p.close();
    // "Escolher a prova" na Preparação leva ao campo de busca, abaixo da barra presa
    p = await nova();
    await p.locator('.pe17-bt').scrollIntoViewIfNeeded(); await p.locator('.pe17-bt').click(); await p.waitForTimeout(1300);
    const ep = await p.evaluate(() => ({ foco: document.activeElement.id, topo: Math.round(document.querySelector('.in2-pasta').getBoundingClientRect().top), barra: Math.round(document.querySelector('.topo').getBoundingClientRect().bottom) }));
    t('r18: "Escolher a prova" põe o foco no campo de busca e o cartão fica abaixo da barra do alto', ep.foco === 'sp18-campo' && ep.topo >= ep.barra, ep);
    // a tela não pula quando o cartão da prova e as boas-vindas são vestidos
    const cls = await p.evaluate(() => new Promise((ok) => { let v = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { ok(-1); } setTimeout(() => ok(Math.round(v * 1000) / 1000), 400); }));
    console.log('  (salto de layout ao abrir, primeiro acesso, ' + W + ': ' + cls + ')');
    await p.close();
    // os três títulos do cartão da prova
    p = await nova('&prova19=2&verde19=3');
    t('r19: título 2 e frase verde 3 pelo endereço', await txt(p, '#sp17-t') === 'Qual é a sua prova?' && await txt(p, '.sp17-c') === 'Tudo aqui se ajusta à sua prova.');
    await p.evaluate(() => { window.mudaProva19(3); window.mudaVerde19(2); });
    t('r19: título 3 e frase verde 2 trocados na hora, o título numa linha só', await txt(p, '.sp17-c') === 'Primeiro, o que mais cai na sua prova.' && await txt(p, '#sp17-t') === 'Estude o que cai na sua prova' && await p.$eval('#sp17-t', (x) => Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)) === 1));
    await axe(p, 'r18, primeiro acesso');
    await p.close();

    /* ---------- R19. os novos ajustes ---------- */
    p = await nova('&aluno=novo');
    // 1. o bilhete: meias-luas dos dois lados, sem tracejado, e a lista da busca continua inteira
    const bil19 = await p.evaluate(() => { const a = document.querySelector('.in2-ing-a'), b = document.querySelector('.in2-ing-b'), fa = getComputedStyle(a, '::before'), sb = getComputedStyle(b), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return { fundoNoPreto: /radial-gradient/.test(fa.backgroundImage), recortePreto: /radial-gradient/.test(fa.maskImage || fa.webkitMaskImage), recorteVerde: /radial-gradient/.test(sb.maskImage || sb.webkitMaskImage), semTracejado: getComputedStyle(b, '::before').content === 'none', juntos: Math.abs(ra.right - rb.left) < 1, mesmaAltura: Math.abs(ra.top - rb.top) < 1 && Math.abs(ra.bottom - rb.bottom) < 1 }; });
    t('r19: o preto e o verde formam um bilhete só (mesma altura, recorte dos dois lados, sem tracejado)', Object.values(bil19).every(Boolean), bil19);
    await p.locator('#sp18-campo').fill('u'); await p.waitForTimeout(300);
    t('r19: a lista da busca continua por cima, sem corte', await p.evaluate(() => { const l = document.getElementById('sp18-lista'), u = l.lastElementChild.getBoundingClientRect(); const e = document.elementFromPoint(u.left + 20, u.bottom - 6); return !!e && l.contains(e); }));
    await p.locator('#sp18-campo').fill(''); await p.keyboard.press('Escape');
    // 2. os títulos do plano
    t('r19: a escolha do plano se chama "Monte seu plano de estudos", numa linha só', await txt(p, '#s9a-t') === 'Monte seu plano de estudos' && await p.$eval('#s9a-t', (x) => x.getBoundingClientRect().height < 60));
    t('r19: não sobra "hoje" nos títulos do plano', await p.evaluate(() => !/de hoje|estudar hoje/i.test(document.querySelector('.bp').textContent)));
    // 3. a meta: a tecla fica verde com o mouse por cima
    const antesPassa19 = await p.$eval('.mt17-op[data-n="100"]', (x) => getComputedStyle(x).backgroundImage);
    await p.locator('.mt17-op[data-n="100"]').hover(); await p.waitForTimeout(250);
    const passa19 = await p.$eval('.mt17-op[data-n="100"]', (x) => ({ f: getComputedStyle(x).backgroundImage, c: getComputedStyle(x).color }));
    t('r19: com o mouse por cima a tecla da meta fica verde, com o número escuro', passa19.f !== antesPassa19 && /224, 242, 122/.test(passa19.f) && passa19.c === 'rgb(23, 24, 28)' && contraste('rgb(205, 232, 74)', passa19.c) >= 4.5, passa19);
    await p.mouse.move(5, 5);
    // 4. a meta: o número que o aluno quiser
    const campo19 = p.locator('#mt19-campo'), okBt19 = p.locator('.mt19-ok');
    const cm19 = await p.evaluate(() => { const c = document.getElementById('mt19-campo'), o = document.querySelector('.mt19-ok'), m = document.querySelector('.m15'), f = document.querySelector('.fl15'); return { h: c.getBoundingClientRect().height, ho: o.getBoundingClientRect().height, rot: c.labels.length === 1 && /Outro número/.test(c.labels[0].textContent), dentro: o.getBoundingClientRect().bottom <= m.getBoundingClientRect().bottom - 12, mesma: Math.abs(m.getBoundingClientRect().height - f.getBoundingClientRect().height) <= 1, fs: parseFloat(getComputedStyle(c).fontSize), desligado: o.disabled, nota: document.querySelectorAll('.m15 .mt17-nota').length ? getComputedStyle(document.querySelector('.m15 .mt17-nota')).display : 'none' }; });
    t('r19: a meta tem um campo para outro número (44 px ou mais, com rótulo), dentro da caixa, que continua da altura dos Flashcards', cm19.h >= 44 && cm19.ho >= 44 && cm19.rot && cm19.dentro && cm19.mesma && cm19.fs >= 16 && cm19.desligado && cm19.nota === 'none', cm19);
    await campo19.fill('abc'); t('r19: o campo só aceita algarismos', await campo19.inputValue() === '' && await okBt19.isDisabled());
    await campo19.fill('0'); t('r19: zero não vale', await campo19.inputValue() === '' && await okBt19.isDisabled());
    await campo19.fill('12345'); t('r19: no máximo três algarismos', await campo19.inputValue() === '123' && await okBt19.isEnabled());
    await campo19.fill('75'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    const m7519 = await p.evaluate(() => ({ e: window.__aluno17.estado().meta, est: document.querySelector('.m15').dataset.estado17, tot: document.querySelector('.m15 .mp-total').textContent.replace(/\s+/g, ' ').trim(), foco: document.activeElement.classList.contains('mt17-muda'), mesma: Math.abs(document.querySelector('.m15').getBoundingClientRect().height - document.querySelector('.fl15').getBoundingClientRect().height) <= 1 }));
    t('r19: 75 e Enter criam a meta de 75 questões, com o foco em "Mudar"', m7519.e === 75 && m7519.est === 'meta' && /75/.test(m7519.tot) && m7519.foco && m7519.mesma, m7519);
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    const mud19 = await p.evaluate(() => ({ v: document.getElementById('mt19-campo').value, foco: document.activeElement.id, marcadas: document.querySelectorAll('.mt17-op[aria-pressed="true"]').length, cancela: (() => { const c = document.querySelector('.mt17-cancela').getBoundingClientRect(), m = document.querySelector('.m15').getBoundingClientRect(); return c.height >= 44 && c.top - m.top < 30 && m.right - c.right < 30; })(), ok: !document.querySelector('.mt19-ok').disabled }));
    t('r19: em "Mudar", a meta digitada volta no campo, com o foco nele e "Cancelar" no canto de cima', mud19.v === '75' && mud19.foco === 'mt19-campo' && mud19.marcadas === 0 && mud19.cancela && mud19.ok, mud19);
    await p.locator('.mt17-op[data-n="150"]').click(); await p.waitForTimeout(300);
    t('r19: as teclas continuam valendo depois de uma meta digitada', await p.evaluate(() => window.__aluno17.estado().meta === 150));
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    t('r19: com meta de tecla, o campo volta vazio e a tecla fica marcada', await p.evaluate(() => document.getElementById('mt19-campo').value === '' && document.querySelector('.mt17-op[aria-pressed="true"]').dataset.n === '150'));
    await p.locator('.mt17-op[data-n="100"]').hover(); await p.waitForTimeout(250);
    const duas19 = await p.evaluate(() => { const e = getComputedStyle(document.querySelector('.mt17-op[data-n="150"]')), m = getComputedStyle(document.querySelector('.mt17-op[data-n="100"]')); return { e: e.backgroundImage, m: m.backgroundImage, aro: /inset/.test(e.boxShadow) && /23, 24, 28/.test(e.boxShadow) }; });
    t('r19: mudando a meta, a tecla sob o mouse não se confunde com a escolhida (tom mais claro; a escolhida tem aro escuro)', duas19.e !== duas19.m && duas19.aro, duas19);
    await p.mouse.move(5, 5);
    t('r19: o campo mostra o limite', /999/.test(await p.$eval('#mt19-campo', (x) => x.placeholder)));
    const bc19 = await p.$eval('#mt19-campo', (x) => getComputedStyle(x).borderTopColor);
    const mis19 = (() => { const n = bc19.match(/[\d.]+/g).map(Number), a = n.length > 3 ? n[3] : 1; return 'rgb(' + [43, 39, 34].map((f, i) => Math.round(n[i] * a + f * (1 - a))).join(', ') + ')'; })();
    t('r19: a borda do campo tem contraste de contorno (3 ou mais)', contraste('rgb(43, 39, 34)', mis19) >= 3, { bc19, mis19 });
    await p.locator('#mt19-campo').fill('999'); await p.locator('.mt19-ok').click(); await p.waitForTimeout(400);
    const m99919 = await p.evaluate(() => { const m = document.querySelector('.m15'), b = m.querySelector('.mp-total b'); return { e: window.__aluno17.estado().meta, cabe: m.scrollWidth <= m.clientWidth + 1 && b.getBoundingClientRect().right <= m.getBoundingClientRect().right - 12 }; });
    t('r19: o botão "Definir" também grava, e 999 cabe na caixa', m99919.e === 999 && m99919.cabe, m99919);
    // 5. a Preparação sem prova
    await p.$eval('.p15', (x) => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    const pr19 = await p.evaluate(() => { const c = document.querySelector('.p15 .bq-cartao'), bt = c.querySelector('.pe17-bt'), l = c.querySelector('.bq-faltas'), h = c.querySelector('.p15-h'), rb = bt.getBoundingClientRect(), rl = l.getBoundingClientRect(), rc = c.getBoundingClientRect(), pv = document.querySelector('.pv').getBoundingClientRect();
      const meio = document.elementFromPoint(rb.left + rb.width / 2, rb.top + rb.height / 2);
      return { titNitido: getComputedStyle(h).filter === 'none' && h.getClientRects().length > 0, sobreALista: rb.top >= rl.top && rb.bottom <= rl.bottom, centro: Math.abs((rb.left + rb.right) / 2 - (rc.left + rc.right) / 2) <= 1, h: rb.height, clica: !!meio && bt.contains(meio), cadeado: !!bt.querySelector('svg[aria-hidden="true"]'), nome: bt.textContent.trim(), igualAosResultados: Math.abs(rc.height - pv.height) <= 1, contr: getComputedStyle(bt).color }; });
    t('r19: a Preparação sem prova mostra "Por onde começar" nítido, a lista travada e o botão no meio dela, clicável', pr19.titNitido && pr19.sobreALista && pr19.centro && pr19.h >= 44 && pr19.clica && pr19.cadeado && pr19.nome === 'Escolher a prova' && pr19.igualAosResultados && contraste('rgb(43, 39, 34)', pr19.contr) >= 4.5, pr19);
    const altVazia19 = (await caixa(p, '.p15')).h;
    await p.keyboard.press('Tab');
    t('r19: o teclado não entra na lista travada', await p.evaluate(() => [...document.querySelectorAll('.p15 .bq-faltas button')].every((x) => x.closest('[inert]'))));
    t('r19: "Por onde começar" continua no leitor de tela', await p.$eval('.p15 .p15-h', (x) => !x.hasAttribute('aria-hidden') && !x.inert));
    // as frases verdes quebram só entre grupos de palavras, sem palavra pendurada, e cabem na parte verde
    for (const v of [1, 2, 3]) {
      await p.evaluate((n) => window.mudaVerde19(n), v);
      const fr = await p.$eval('.sp17-c', (x) => { const g = [...x.querySelectorAll('.nq19')]; const c = x.getBoundingClientRect(), pai = x.parentElement.getBoundingClientRect(); return { grupos: g.length, inteiros: g.every((s) => s.getClientRects().length === 1), cabe: c.left >= pai.left + 14 && c.right <= pai.right - 14 }; });
      t('r19: frase verde ' + v + ' quebra só entre grupos de palavras e cabe na parte verde', fr.grupos >= 2 && fr.inteiros && fr.cabe, fr);
    }
    await p.evaluate(() => window.mudaVerde19(1));
    // os furinhos do picote ficam em número inteiro na altura: o primeiro some dentro da meia-lua
    t('r19: os furinhos do picote se repetem em número inteiro (não vazam da meia-lua)', await p.evaluate(() => { const a = getComputedStyle(document.querySelector('.in2-ing-a'), '::before'), b = getComputedStyle(document.querySelector('.in2-ing-b')); return [a, b].every((s) => /round/.test(s.maskRepeat || s.webkitMaskRepeat)); }));
    await axe(p, 'r19, primeiro acesso com meta digitada');
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(800);
    const cheia19 = await p.evaluate(() => { const l = document.querySelector('.p15 .bq-faltas'); return { nitida: getComputedStyle(l).filter === 'none', livre: !l.inert && !l.hasAttribute('aria-hidden'), numeros: [...l.querySelectorAll('span b')].every((b) => getComputedStyle(b).color !== 'rgba(0, 0, 0, 0)'), semBotao: document.querySelector('.p15 .pe17-bt').getClientRects().length === 0, h: Math.round(document.querySelector('.p15').getBoundingClientRect().height) }; });
    t('r19: com a prova escolhida a lista destrava (nítida, com números e botões) e o cartão não muda de altura', cheia19.nitida && cheia19.livre && cheia19.numeros && cheia19.semBotao && Math.abs(cheia19.h - altVazia19) <= 1, { ...cheia19, altVazia19 });
    // 6. o plano montado: "Plano de estudos" na cápsula, com o objeto dentro dela e os cartões mais longe
    for (const im of [3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(700); }
    await p.waitForTimeout(600);
    const cp19 = await p.evaluate(() => { const c = document.querySelector('.pc15-cab'), h = c.querySelector('h3'), rc = c.getBoundingClientRect(), ic = getComputedStyle(h, '::before'), rh = h.getBoundingClientRect(), f = document.querySelector('.bp-fila').getBoundingClientRect();
      return { tit: h.textContent.replace(/\s+/g, ' ').trim(), umaLinha: rh.height <= 46, icone: parseFloat(ic.width), iconeDentro: rh.left - parseFloat(ic.marginLeft || 0) >= rc.left + 8 && parseFloat(ic.height) + parseFloat(ic.marginTop) + parseFloat(ic.marginBottom) <= rc.height - 8, vao: Math.round(f.top - rc.bottom), w: Math.round(rc.width), h: Math.round(rc.height) }; });
    t('r19: a cápsula diz "Plano de estudos", com o objeto dentro dela, 20 px até os cartões e o plano inteiro em até 350 px', (cp19.h + cp19.vao + 272) <= 350 && cp19.tit === 'Plano de estudos' && cp19.umaLinha && cp19.icone <= 44 && cp19.iconeDentro && cp19.vao === 20 && cp19.w < L * .5, cp19);
    t('r19: sem rolagem lateral com tudo preenchido', await semRolagem(p));
    await axe(p, 'r19, prova escolhida e plano montado');
    await p.close();
    // o toque: mudar uma meta digitada não abre o teclado da tela
    {
      const ctxT = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, hasTouch: true });
      const pt = await ctxT.newPage(); await pt.goto(U + '&aluno=novo', { waitUntil: 'load' }); await pt.waitForTimeout(1200);
      await pt.locator('#mt19-campo').fill('80'); await pt.locator('.mt19-ok').tap(); await pt.waitForTimeout(400);
      await pt.locator('.mt17-muda').tap(); await pt.waitForTimeout(300);
      t('r19 (toque): "Definir" grava com o dedo e, em "Mudar", o foco não vai para o campo', await pt.evaluate(() => window.__aluno17.estado().meta === 80 && document.getElementById('mt19-campo').value === '80' && document.activeElement.id !== 'mt19-campo' && !document.activeElement.classList.contains('mt17-op')));
      await pt.locator('.mt17-op[data-n="50"]').tap(); await pt.waitForTimeout(300);
      t('r19 (toque): a tecla grava com o dedo', await pt.evaluate(() => window.__aluno17.estado().meta === 50));
      await ctxT.close();
    }
    t(`${W}: sem erros no console`, erros.length === 0, erros.slice(0, 5));
  }

  /* ---------- 9. a página de comparação e a seção nova do artefato (com toque, em tamanho de iPad e de computador) ---------- */
  for (const [nome, vw, vh] of [['iPad deitado', 1180, 820], ['iPad em pé', 820, 1180], ['computador', 1500, 1000]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: true });
    const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
    await p.goto('http://127.0.0.1:8951/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3200);
    const m = () => p.evaluate(() => { const q = document.getElementById('op19-quadro'), dq = q.contentDocument, f = dq.getElementById('depois'), dd = f.contentDocument, dw = f.contentWindow; const s = f.getBoundingClientRect().width / f.offsetWidth; return { quadro: Math.round(q.getBoundingClientRect().height), corpo: Math.round(dq.body.getBoundingClientRect().height), janela: f.offsetHeight, pagina: Math.round(dd.querySelector('.conteudo-wrap').getBoundingClientRect().bottom + dw.scrollY), rolaDentro: dd.documentElement.scrollHeight - dw.innerHeight, palco: Math.round(f.parentElement.getBoundingClientRect().height), escala: s }; });
    const dep = p.frameLocator('#op19-quadro').frameLocator('#depois');
    const barra = () => p.evaluate(() => Math.round(document.querySelector('.barra').getBoundingClientRect().bottom));
    const yDe = (sel) => p.evaluate((sel) => { const q = document.getElementById('op19-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const r = f.contentDocument.querySelector(sel).getBoundingClientRect(); return Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + r.top * s); }, sel);
    t(`${nome}: a rodada 19 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r19' && ['inicio-r18', 'inicio-r17', 'inicio-r16', 'inicio-r15', 'inicio-r14', 'inicio-op2-simples', 'inicio-op2-formas', 'inicio-op2', 'inicio-tres', 'inicio-novo', 'inicio-pro'].every((id) => !!document.getElementById(id))));
    let a = await m();
    t(`${nome}: a janela tem a altura da página inteira (nada para rolar por dentro)`, a.janela >= a.pagina && a.rolaDentro <= 0 && a.quadro >= a.corpo, a);
    t(`${nome}: abre no primeiro acesso`, await dep.locator('html[data-aluno17="novo"] #sp17-t').count() === 1);
    // com o dedo: a prova, a meta, o plano e a primeira tarefa
    await dep.locator('.sp17-lista button[data-prova="Fuvest"]').tap(); await p.waitForTimeout(600);
    await dep.locator('.mt17-op[data-n="100"]').tap(); await p.waitForTimeout(400);
    t(`${nome}: com o toque, a prova e a meta entram`, await dep.locator('#in2-ingresso h1').textContent() === 'Fuvest' && /de 100 questões/.test(await dep.locator('.mp-total').textContent()) && await dep.locator('.p15').isVisible());
    await dep.locator('.bv17-vai').tap(); await p.waitForTimeout(900);
    const yPlano = await yDe('.bp'), yB = await barra();
    t(`${nome}: "Escolher a matéria" leva a página até o plano, abaixo da barra presa`, yPlano >= yB && yPlano <= yB + 60, [yPlano, yB]);
    for (const im of [2, 4]) { const mais = dep.locator('.bp-mais9 button'); if (await mais.count()) { await mais.tap(); await p.waitForTimeout(300); } await dep.locator('.s9-m').nth(im).tap(); await p.waitForTimeout(350); await dep.locator('.s9-t').first().tap(); await p.waitForTimeout(600); }
    await p.waitForTimeout(1500); a = await m();
    t(`${nome}: com tudo montado a janela continua inteira`, a.janela >= a.pagina && a.rolaDentro <= 0 && a.quadro >= a.corpo, a);
    await dep.locator('.bp-p[aria-current="true"] .pz-tecla-g').tap(); await p.waitForTimeout(800);
    await dep.locator('.d14-acoes [data-vai=""]').tap(); await p.waitForTimeout(900);
    t(`${nome}: depois de começar e voltar aparece o Continue`, await dep.locator('#nv-cont-t').textContent() === 'Continue de onde parou');
    await dep.locator('.pv17-bt').scrollIntoViewIfNeeded(); await dep.locator('.pv17-bt').tap(); await p.waitForTimeout(900);
    const yPasta = await yDe('.in2-pasta'), yB2 = await barra();
    t(`${nome}: "Fazer o primeiro simulado" sobe até o cartão da prova, abaixo da barra presa`, yPasta >= yB2 && yPasta <= yB2 + 60, [yPasta, yB2]);
    await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400);
    const fim = await p.evaluate(() => { const q = document.getElementById('op19-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const ult = f.contentDocument.querySelector('.r15-l2').getBoundingClientRect(); return { fimDoUltimoBloco: Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + ult.bottom * s + scrollY), ateOndeRola: Math.round(document.documentElement.scrollHeight) }; });
    t(`${nome}: o fim da tela fica ao alcance da rolagem da página`, fim.fimDoUltimoBloco <= fim.ateOndeRola, fim);
    t(`${nome}: sem rolagem lateral`, await semRolagem(p));
    t(`${nome}: sem erros`, erros.length === 0, erros.slice(0, 4));
    if (nome === 'computador') {
      await p.locator('input[name="iprova19"][data-p="2"]').check(); await p.waitForTimeout(600);
      await p.frameLocator('#op19-quadro').locator('#bt-zero').click(); await p.waitForTimeout(2800);
      t('artefato: escolher "Título 2" troca o título do cartão da prova na janela', await dep.locator('#sp17-t').textContent() === 'Qual é a sua prova?');
      await p.locator('input[name="iverde19"][data-v="3"]').check(); await p.waitForTimeout(600);
      t('artefato: escolher a frase verde 3 troca a parte verde na janela', await dep.locator('.sp17-c').textContent() === 'Tudo aqui se ajusta à sua prova.');
      await p.locator('input[name="itela19"][value="Peço mudanças"]').check(); await p.waitForTimeout(700);
      t('artefato: as respostas entram no resumo', await p.$eval('#r-iop19', (x) => x.textContent) === 'peço mudanças; título 2; verde 3', await p.$eval('#r-iop19', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op19-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op19-estado', (x) => x.textContent)), await p.$eval('#op19-estado', (x) => x.textContent));
      t('artefato: as rodadas 18 e 17 continuam com a janela e as respostas delas', await p.evaluate(() => ['17', '18'].every((n) => !!document.getElementById('op' + n + '-quadro') && document.querySelectorAll('input[name="itela' + n + '"]').length === 3)));
      // a página de comparação sozinha
      await p.goto('http://127.0.0.1:8951/inicio-pro19.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const d2 = p.frameLocator('#depois'), a2 = p.frameLocator('#antes');
      t('comparação: o depois é a rodada 19 e o antes a rodada 18, os dois no primeiro acesso', await d2.locator('html.r19[data-aluno17="novo"]').count() === 1 && await a2.locator('html.r18:not(.r19)[data-aluno17="novo"]').count() === 1);
      await p.locator('#provat [data-p="3"]').click(); await p.waitForTimeout(400);
      t('comparação: o botão do título troca o cartão da prova', await d2.locator('#sp17-t').textContent() === 'Estude o que cai na sua prova');
      await p.locator('#verdet [data-v="2"]').click(); await p.waitForTimeout(400);
      t('comparação: o botão da frase verde troca a parte verde', await d2.locator('.sp17-c').textContent() === 'Primeiro, o que mais cai na sua prova.');
      await p.locator('#aluno [data-a="ativo"]').click(); await p.waitForTimeout(2800);
      t('comparação: em "Já estudando" os botões do título e da frase verde saem (lá eles não existem)', await p.evaluate(() => ['provat', 'verdet'].every((g) => document.getElementById(g).getClientRects().length === 0)));
      t('comparação: "Já estudando" abre a tela de quem já estuda, no antes e no depois', await d2.locator('html[data-aluno17="ativo"]').count() === 1 && await a2.locator('html[data-aluno17="ativo"]').count() === 1 && await d2.locator('.nv-cont .pz-mat').textContent() === 'Biologia');
      await p.locator('#aluno [data-a="novo"]').click(); await p.waitForTimeout(2800);
      t('comparação: de volta ao primeiro acesso os botões do título e da frase verde voltam', await p.evaluate(() => ['provat', 'verdet'].every((g) => document.getElementById(g).getClientRects().length > 0)));
      await d2.locator('.sp17-lista button[data-prova="UnB"]').click(); await p.waitForTimeout(500);
      await p.locator('#bt-zero').click(); await p.waitForTimeout(2800);
      t('comparação: "Recomeçar" volta ao primeiro acesso, com o título e a frase verde escolhidos', await d2.locator('.sp17-c').textContent() === 'Primeiro, o que mais cai na sua prova.' && await d2.locator('#sp17-t').textContent() === 'Estude o que cai na sua prova' && await d2.locator('.in2-pasta.sem-prova17').count() === 1);
      await p.locator('#vista [data-v="lado"]').click(); await p.waitForTimeout(1800);
      t('comparação: antes e depois lado a lado, os dois inteiros', await p.evaluate(() => ['antes', 'depois'].every((id) => { const f = document.getElementById(id); return f.getClientRects().length > 0 && f.offsetHeight >= f.contentDocument.querySelector('.conteudo-wrap').getBoundingClientRect().bottom; })));
      await p.locator('#larg [data-w="1280"]').click(); await p.waitForTimeout(1200);
      t('comparação: troca para 1280', await p.$eval('#depois', (f) => f.style.width === '1280px'));
      t('comparação: sem rolagem lateral', await semRolagem(p));
      const bts = await p.$$eval('.topo button', (l) => l.filter((x) => x.getBoundingClientRect().height < 44).length);
      t('comparação: todos os botões com 44 px', bts === 0, bts);
    }
    await ctx.close();
  }

  console.log(`\n${ok} passaram, ${falhou} falharam`);
  await b.close();
  process.exit(falhou ? 1 : 0);
})();
