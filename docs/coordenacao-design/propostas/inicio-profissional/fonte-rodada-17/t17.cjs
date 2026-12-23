// Testes da rodada 17 do Início: a tela de quem acabou de entrar (boas-vindas, prova, meta criada na caixa, resultados
// na linha inteira, título do plano na cápsula) e o estado de quem já estuda. Uso: node t17.cjs
// (a regressão das partes da rodada 16 sobre o aluno que já estuda fica em reg16.cjs)
const { chromium } = require('playwright');
const AXE = '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js';
const U = 'http://127.0.0.1:8951/inicio/pro17.html?jeito=a';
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
    t('o cartão de cima pergunta a prova', await txt(p, '.sp17-t') === 'Qual prova você vai fazer?' && await p.$eval('.in2-pasta', (x) => x.classList.contains('sem-prova17')));
    const provas = await p.$$eval('.sp17-lista button', (l) => l.map((x) => ({ n: x.textContent, h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width })));
    t('sete provas para escolher, com 44 px ou mais', provas.map((x) => x.n).join() === 'ENEM,Unesp,Fuvest,Unicamp,UFRGS,UFMG,UnB' && provas.every((x) => x.h >= 44 && x.w >= 44), provas);
    t('as sete provas ficam numa linha só', new Set(await p.$$eval('.sp17-lista button', (l) => l.map((x) => Math.round(x.getBoundingClientRect().top)))).size === 1);
    t('sem prova escolhida não aparecem o nome da prova, os anos nem a data', await p.evaluate(() => ['#in2-ingresso h1', '.in2-chamada', '.in2-anos2', '.pz-data', '.in2-abas'].every((s) => { const x = document.querySelector(s); return !x || x.getClientRects().length === 0; })));
    t('o canhoto explica para que serve a prova', /organiza seus simulados e a sua preparação/.test(await txt(p, '.sp17-c')));
    // boas-vindas no lugar do Continue
    t('no lugar do Continue aparece a mensagem de boas-vindas', await txt(p, '#nv-cont-t') === 'Boas-vindas ao Aprendice' && !/Continue/.test(await txt(p, '.nv-cont')) && await p.$eval('.nv-cont', (x) => x.classList.contains('bv17')));
    t('boas-vindas: um título, uma frase e um botão', await p.$$eval('.nv-cont .nv-cont-txt > *', (l) => l.length) === 2 && await txt(p, '.bv17-vai') === 'Escolher a matéria' && (await txt(p, '.bv17-p')).split(/[.!?]\s/).length === 1);
    const bt = await p.$eval('.bv17-vai', (x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { f: s.backgroundColor, c: s.color, h: r.height, fs: parseFloat(s.fontSize) }; });
    t('o botão das boas-vindas é o lima da casa com texto escuro (contraste 4,5 ou mais)', bt.f === 'rgb(182, 211, 18)' && contraste(bt.f, bt.c) >= 4.5 && bt.h >= 44 && bt.fs >= 15, bt);
    const fr = await p.$eval('.bv17-p', (x) => { const s = getComputedStyle(x); return { c: s.color, fs: parseFloat(s.fontSize) }; });
    t('a frase das boas-vindas tem 15 px ou mais e contraste 4,5 ou mais sobre o cartão', fr.fs >= 15 && contraste(fr.c, 'rgb(238, 246, 194)') >= 4.5, fr);
    const altBv = (await caixa(p, '.nv-cont .nv-cont-faixa')).h, altMeta0 = (await caixa(p, '.m15')).h;
    t('as boas-vindas têm a altura do Continue (133 px)', altBv === 133, altBv);
    // o plano começa pela pergunta, sem nada marcado
    t('o plano abre na pergunta, sem nada marcado', await p.$$eval('.s9-m', (l) => l.length) === 10 && await p.$$eval('.s9-m[aria-pressed="true"]', (l) => l.length) === 0 && await p.$$eval('.bp-p', (l) => l.length) === 0);
    // a meta: convite para criar
    t('a meta da semana abre como convite, sem números de meta', await p.$eval('.m15', (x) => x.dataset.estado17) === 'escolha' && await txt(p, '.mt17-p') === 'Quantas questões você quer resolver por semana?' && await p.$$eval('.m15 .mp-total, .m15 .m15-dias', (l) => l.length) === 0);
    const ops = await p.$$eval('.mt17-op', (l) => l.map((x) => ({ n: x.textContent, on: x.getAttribute('aria-pressed'), h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width })));
    t('quatro metas para escolher (50, 100, 150, 200), nenhuma marcada, com 44 px ou mais', ops.map((x) => x.n).join() === '50,100,150,200' && ops.every((x) => x.on === 'false' && x.h >= 44 && x.w >= 44), ops);
    t('o título da meta continua com o alvo', await p.$eval('#bm15-t', (h) => /alvo\.webp/.test(getComputedStyle(h, '::before').backgroundImage)));
    // sem prova: a Preparação fica na tela com a mensagem de início, ao lado dos resultados
    t('sem prova a Preparação continua na tela, com a mensagem de início', await p.$eval('.p15', (x) => !x.hidden && x.classList.contains('vazia17') && x.getClientRects().length > 0) && await txt(p, '.pe17-p') === 'Escolha a prova e veja aqui os temas que mais caem nela.' && await txt(p, '#bq-t') === 'Sua preparação para a sua prova');
    t('a mensagem de início não mostra números nem matérias', await p.evaluate(() => ['.p15-num', '.p15-h', '.bq-faltas'].every((s) => document.querySelector('.p15 ' + s).getClientRects().length === 0)));
    const pe = await p.evaluate(() => { const b = document.querySelector('.pe17-bt').getBoundingClientRect(), k = document.querySelector('.p15 .bq-cartao').getBoundingClientRect(), m = document.querySelector('.pe17-p'), r = document.querySelector('.p15 .bq-rosca').getBoundingClientRect(), a = document.querySelector('.pv-cartao').getBoundingClientRect(), q = document.querySelector('.p15').getBoundingClientRect(); return { t: document.querySelector('.pe17-bt').textContent, h: b.height, dentro: b.left >= k.left + 16 && b.bottom <= k.bottom - 16, fs: parseFloat(getComputedStyle(m).fontSize), aoLado: m.getBoundingClientRect().left >= r.right + 8 && m.getBoundingClientRect().right <= k.right - 16, par: a.right < q.left && Math.abs(a.top - q.top) <= 2 && Math.abs(a.bottom - q.bottom) <= 2 }; });
    t('o botão "Escolher a prova" (44 px) e a mensagem cabem na caixa, ao lado da rosca', pe.t === 'Escolher a prova' && pe.h >= 44 && pe.dentro && pe.fs >= 15 && pe.aoLado, pe);
    t('com a mensagem, resultados e Preparação dividem a linha, com a mesma altura', pe.par, pe);
    await p.locator('.pe17-bt').click(); await p.waitForTimeout(900);
    t('"Escolher a prova" leva à pergunta da prova, com o foco na primeira', await p.evaluate(() => { const r = document.querySelector('.in2-pasta').getBoundingClientRect(); return document.activeElement.dataset.prova === 'ENEM' && r.top >= -2 && r.top < innerHeight; }));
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
    t('texto 2: a mesma altura', (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133);
    t('texto 3', await txt(p, '#nv-cont-t') === 'Sua aprovação começa por uma questão' && /A correção mostra o que faltou/.test(await txt(p, '.bv17-p')));
    const t3 = await p.evaluate(() => { const h = document.querySelector('#nv-cont-t').getBoundingClientRect(), b = document.querySelector('.bv17-vai').getBoundingClientRect(); return h.right <= b.left - 8; });
    t('o título mais comprido não encosta no botão, e a altura não muda', t3 && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133, (await caixa(p, '.nv-cont .nv-cont-faixa')).h);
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
    t('o foco vai para o primeiro ano', await p.evaluate(() => document.activeElement.classList.contains('in2-anos2-ano')));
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
    t('a cápsula abraça o conteúdo (não vira faixa), alinhada à esquerda dos cartões', cap.w < L * .5 && Math.abs(cap.esq) <= 1 && cap.vao === 12, cap);
    t('com o plano montado o botão das boas-vindas sai (o passo seguinte é Começar)', await p.$eval('.bv17-vai', (x) => x.hidden && x.getClientRects().length === 0) && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133);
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
    t(`${W}: sem erros no console`, erros.length === 0, erros.slice(0, 5));
  }

  /* ---------- 9. a página de comparação e a seção nova do artefato (com toque, em tamanho de iPad e de computador) ---------- */
  for (const [nome, vw, vh] of [['iPad deitado', 1180, 820], ['iPad em pé', 820, 1180], ['computador', 1500, 1000]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: true });
    const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
    await p.goto('http://127.0.0.1:8951/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3200);
    const m = () => p.evaluate(() => { const q = document.getElementById('op17-quadro'), dq = q.contentDocument, f = dq.getElementById('depois'), dd = f.contentDocument, dw = f.contentWindow; const s = f.getBoundingClientRect().width / f.offsetWidth; return { quadro: Math.round(q.getBoundingClientRect().height), corpo: Math.round(dq.body.getBoundingClientRect().height), janela: f.offsetHeight, pagina: Math.round(dd.querySelector('.conteudo-wrap').getBoundingClientRect().bottom + dw.scrollY), rolaDentro: dd.documentElement.scrollHeight - dw.innerHeight, palco: Math.round(f.parentElement.getBoundingClientRect().height), escala: s }; });
    const dep = p.frameLocator('#op17-quadro').frameLocator('#depois');
    const barra = () => p.evaluate(() => Math.round(document.querySelector('.barra').getBoundingClientRect().bottom));
    const yDe = (sel) => p.evaluate((sel) => { const q = document.getElementById('op17-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const r = f.contentDocument.querySelector(sel).getBoundingClientRect(); return Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + r.top * s); }, sel);
    t(`${nome}: a rodada 17 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r17' && ['inicio-r16', 'inicio-r15', 'inicio-r14', 'inicio-op2-simples', 'inicio-op2-formas', 'inicio-op2', 'inicio-tres', 'inicio-novo', 'inicio-pro'].every((id) => !!document.getElementById(id))));
    let a = await m();
    t(`${nome}: a janela tem a altura da página inteira (nada para rolar por dentro)`, a.janela >= a.pagina && a.rolaDentro <= 0 && a.quadro >= a.corpo, a);
    t(`${nome}: abre no primeiro acesso`, await dep.locator('html[data-aluno17="novo"] .sp17-t').count() === 1);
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
    const fim = await p.evaluate(() => { const q = document.getElementById('op17-quadro'), f = q.contentDocument.getElementById('depois'), s = f.getBoundingClientRect().width / f.offsetWidth; const ult = f.contentDocument.querySelector('.r15-l2').getBoundingClientRect(); return { fimDoUltimoBloco: Math.round(q.getBoundingClientRect().top + f.parentElement.getBoundingClientRect().top + ult.bottom * s + scrollY), ateOndeRola: Math.round(document.documentElement.scrollHeight) }; });
    t(`${nome}: o fim da tela fica ao alcance da rolagem da página`, fim.fimDoUltimoBloco <= fim.ateOndeRola, fim);
    t(`${nome}: sem rolagem lateral`, await semRolagem(p));
    t(`${nome}: sem erros`, erros.length === 0, erros.slice(0, 4));
    if (nome === 'computador') {
      await p.locator('input[name="iplano17"][data-c="escura"]').check(); await p.waitForTimeout(600);
      t('artefato: escolher "Cápsula escura" troca a cápsula na janela', await dep.locator('html[data-plano17="escura"]').count() === 1);
      await p.locator('input[name="itela17"][value="Peço mudanças"]').check(); await p.waitForTimeout(700);
      await p.locator('input[name="itexto17"][data-t="3"]').check(); await p.waitForTimeout(700);
      t('artefato: as respostas entram no resumo', await p.$eval('#r-iop17', (x) => x.textContent) === 'peço mudanças; plano: cápsula escura; texto 3', await p.$eval('#r-iop17', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op17-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op17-estado', (x) => x.textContent)), await p.$eval('#op17-estado', (x) => x.textContent));
      // a página de comparação sozinha
      await p.goto('http://127.0.0.1:8951/inicio-pro17.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const d2 = p.frameLocator('#depois');
      t('comparação: o depois é a rodada 17 (primeiro acesso) e o antes a rodada 16', await d2.locator('html.r17[data-aluno17="novo"]').count() === 1 && await p.frameLocator('#antes').locator('html.r16:not(.r17)').count() === 1);
      await p.locator('#texto [data-t="2"]').click(); await p.waitForTimeout(400);
      t('comparação: o botão do texto troca as boas-vindas', await d2.locator('#nv-cont-t').textContent() === 'Comece seus estudos');
      await p.locator('#plano [data-c="escura"]').click(); await p.waitForTimeout(300);
      await p.locator('#aluno [data-a="ativo"]').click(); await p.waitForTimeout(2500);
      t('comparação: "Já estudando" abre a tela de quem já estuda, guardando a cápsula escolhida', await d2.locator('html[data-aluno17="ativo"][data-plano17="escura"]').count() === 1 && await d2.locator('.nv-cont .pz-mat').textContent() === 'Biologia');
      await p.locator('#aluno [data-a="novo"]').click(); await p.waitForTimeout(2500);
      await d2.locator('.sp17-lista button[data-prova="UnB"]').click(); await p.waitForTimeout(500);
      await p.locator('#bt-zero').click(); await p.waitForTimeout(2500);
      t('comparação: "Recomeçar" volta ao primeiro acesso, com o texto escolhido', await d2.locator('.sp17-t').count() === 1 && await d2.locator('#nv-cont-t').textContent() === 'Comece seus estudos');
      await p.locator('#prep [data-q="some"]').click(); await p.waitForTimeout(500);
      t('comparação: "Sem a Preparação" mostra a forma anterior, com os resultados na linha inteira', await d2.locator('.r15-l2.so17').count() === 1 && !(await d2.locator('.p15').isVisible()));
      await p.locator('#prep [data-q="mensagem"]').click(); await p.waitForTimeout(500);
      t('comparação: "Preparação com mensagem" traz o bloco de volta', await d2.locator('.p15.vazia17 .pe17-bt').isVisible());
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
