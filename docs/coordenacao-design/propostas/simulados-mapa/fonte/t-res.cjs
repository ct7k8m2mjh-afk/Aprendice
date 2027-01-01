/* "Meus resultados" na aba Simulados: confere o bloco novo em 1440 e 1280 (L=...). */
const { chromium } = require('playwright');
const L = +(process.env.L || 1440), URL = process.env.URL || 'http://127.0.0.1:8961/simulados-mapa-res.html';
(async () => {
  const b = await chromium.launch(); let ok = 0; const ruins = [];
  const t = (nome, cond, extra) => { if (cond) ok++; else ruins.push(nome + (extra ? ' → ' + extra : '')); };
  const p = await b.newPage({ viewport: { width: L, height: 900 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await p.goto(URL); await p.waitForFunction(() => document.documentElement.dataset.pronto); await p.waitForTimeout(400);
  t('o bloco aparece para quem já terminou simulado', await p.isVisible('#b4') && await p.isVisible('#r-cartao'));
  t('fica depois dos outros blocos', await p.evaluate(() => document.getElementById('b4').getBoundingClientRect().top > document.getElementById('b2').getBoundingClientRect().bottom));
  t('três simulados para escolher, do mais antigo ao mais novo, o mais novo aberto', (await p.$$eval('[data-r]', (x) => x.map((y) => y.dataset.r + ':' + y.getAttribute('aria-checked')))).join(' ') === 'fuvest-2025:false enem-2024:false famerp-2025:true');
  t('cada simulado aparece uma vez só no bloco', await p.evaluate(() => document.querySelectorAll('#b4 .r-abas').length === 0 && document.querySelectorAll('#b4 [data-r]').length === 3));
  for (const id of ['famerp-2025', 'enem-2024', 'fuvest-2025']) {
    await p.click('[data-r="' + id + '"]'); await p.waitForTimeout(80);
    const r = await p.evaluate(() => window.__mapa21.resultado());
    const tela = await p.evaluate(() => ({ pct: document.querySelector('.r-pct').textContent, certas: document.querySelector('.r-certas b').textContent, dia: document.querySelector('.r-dia').textContent, botao: document.querySelector('[data-ri="erradas"]').textContent.trim(), fracas: [...document.querySelectorAll('.r-barras .fraca .r-m')].map((x) => x.textContent), barras: [...document.querySelectorAll('.r-barras li')].map((li) => li.querySelector('.r-v').textContent), nome: document.querySelector('.r-nome').textContent, agora: document.querySelector('.r-ev[aria-checked="true"] b').textContent, frase: document.querySelector('.r-frase').textContent }));
    const soma = (f) => r.mats.reduce((x, m) => x + f(m), 0);
    t(id + ': as contas fecham', r.certas + r.erradas === r.q && soma((m) => m.certas) === r.certas && soma((m) => m.total) === r.q && r.mats.every((m) => m.certas <= m.total && m.certas >= 0) && Math.abs(Math.round(r.certas / r.q * 100) - r.pct) <= 1, JSON.stringify(r));
    t(id + ': a tela mostra os mesmos números', tela.pct === r.pct + '%' && tela.certas === r.certas + ' de ' + r.q && tela.botao === 'Refazer as ' + r.erradas + ' erradas' && tela.dia.includes(r.dia) && tela.dia.includes(r.tempo) && tela.nome === r.nome && tela.agora === r.pct + '%' && tela.barras.length === r.mats.length && tela.barras.every((x, i) => x === r.mats[i].certas + ' de ' + r.mats[i].total), JSON.stringify(tela));
    const pior = [...r.mats].filter((m) => m.total >= 4).sort((a, c) => a.certas / a.total - c.certas / c.total).slice(0, 2).map((m) => m.nome);
    t(id + ': a frase aponta as duas matérias com menos acerto', tela.frase === 'Suas matérias mais fracas: ' + pior[0] + ' e ' + pior[1] + '.' && tela.fracas.slice().sort().join() === pior.slice().sort().join(), tela.frase + ' | ' + tela.fracas);
    t(id + ': nada vaza do bloco', await p.evaluate(() => { const c = document.getElementById('b4').getBoundingClientRect(); return [...document.querySelectorAll('#b4 *')].every((e) => { const q = e.getBoundingClientRect(); return q.width === 0 || (q.left >= c.left - 1 && q.right <= c.right + 1); }); }));
  }
  t('evolução do mais antigo ao mais novo, com o ano', (await p.$$eval('.r-ev b', (x) => x.map((y) => y.textContent))).join(' ') === '64% 72% 81%' && (await p.$$eval('.r-ev span', (x) => x.map((y) => y.textContent))).join('|') === 'Fuvest 2025|ENEM 2024|Famerp 2025');
  t('as matérias fracas mudam de um simulado para outro', await p.evaluate(() => new Set(['famerp-2025', 'enem-2024', 'fuvest-2025'].map((id) => window.__mapa21.resultado(id).piores.map((m) => m.id).sort().join())).size > 1));
  await p.click('[data-r="fuvest-2025"]'); await p.waitForTimeout(80);
  await p.click('[data-ri="erradas"]'); await p.waitForTimeout(120);
  t('Refazer erradas responde com o recado', (await p.textContent('#b4 .nota')).includes('refaz as 32 questões que errou') && await p.evaluate(() => document.activeElement.dataset.ri === 'erradas'));
  await p.click('[data-ri="correcao"]'); await p.waitForTimeout(120);
  t('Ver correção responde com o recado', (await p.textContent('#b4 .nota')).includes('abre a correção'));
  /* "Ver resultado", no bloco de cima, abre o resultado embaixo */
  await p.evaluate(() => scrollTo(0, 0));
  t('Seus simulados: um "Continuar" e três "Ver resultado"', (await p.$$eval('#b3 [data-h]', (x) => x.map((y) => y.textContent.trim()))).join('|') === 'Continuar|Ver resultado|Ver resultado|Ver resultado');
  await p.click('#b3 [data-h="res:enem-2024"]'); await p.waitForTimeout(900);
  t('Ver resultado: o aberto fica marcado em Seus simulados', (await p.$$eval('#b3 [data-h^="res:"]', (x) => x.map((y) => y.getAttribute('aria-pressed')))).join() === 'false,true,false');
  t('Ver resultado: abre o ENEM 2024 embaixo, à vista, com o foco no simulado', (await p.textContent('.r-nome')) === 'ENEM 2024' && await p.evaluate(() => { const q = document.getElementById('b4').getBoundingClientRect(); return q.top < innerHeight - 200 && document.activeElement.dataset.r === 'enem-2024'; }));
  /* teclado */
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  t('setas trocam o simulado', (await p.textContent('.r-nome')) === 'Famerp 2025' && await p.evaluate(() => document.activeElement.dataset.r === 'famerp-2025'));
  await p.keyboard.press('Shift+Tab');
  t('Shift+Tab volta ao Ver correção, com contorno de foco', await p.evaluate(() => { const a = document.activeElement; return a.dataset.ri === 'correcao' && getComputedStyle(a).outlineStyle !== 'none'; }));
  t('a nota do cartão é lida por leitor de tela', await p.evaluate(() => !document.querySelector('.r-pct').hasAttribute('aria-hidden')));
  t('o painel da nota e a coluna das matérias terminam na mesma linha', await p.evaluate(() => Math.abs(document.querySelector('.r-nota').getBoundingClientRect().bottom - document.querySelector('.r-mats').getBoundingClientRect().bottom) <= 1));
  /* tamanho e toque */
  t('nenhum texto abaixo de 15 px', await p.evaluate(() => [...document.querySelectorAll('#b4 *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).every((e) => parseFloat(getComputedStyle(e).fontSize) >= 15)));
  t('botões e escolhas com 44 px ou mais', await p.$$eval('#b4 button', (x) => x.every((y) => y.offsetHeight >= 44 && y.offsetWidth >= 44)));
  t('os dois botões do cartão têm a mesma largura', await p.$$eval('.r-acoes button', (x) => Math.abs(x[0].offsetWidth - x[1].offsetWidth) <= 1));
  t('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  /* acessibilidade */
  await p.addScriptTag({ path: '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js' });
  const ax = await p.evaluate(async () => (await axe.run('#b4', { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => v.id + ': ' + v.nodes.length));
  t('axe no bloco: zero violações', ax.length === 0, ax.join(', '));
  const ax3 = await p.evaluate(async () => (await axe.run('#b3', { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => v.id + ': ' + v.nodes.length));
  t('axe em Seus simulados: zero violações', ax3.length === 0, ax3.join(', '));
  /* aluno novo: o bloco fica, com a frase */
  await p.evaluate(() => window.__mapa21.aluno('novo')); await p.waitForTimeout(150);
  t('aluno novo: bloco à vista, só com a frase', await p.isVisible('#b4') && (await p.textContent('#res-vazio')).startsWith('Termine um simulado') && !(await p.$('#r-cartao')) && !(await p.$('[data-r]')) && await p.evaluate(() => window.__mapa21.resultado() === null));
  t('aluno novo: título inteiro, numa linha', await p.evaluate(() => { const h = document.getElementById('t4'); return h.getBoundingClientRect().height < 50 && h.textContent === 'Meus resultados'; }));
  await p.evaluate(() => window.__mapa21.aluno('ativo')); await p.waitForTimeout(150);
  t('volta o aluno que já fez: os resultados voltam', await p.isVisible('#r-cartao'));
  t('sem erro no console', erros.length === 0, erros.join(' | '));
  console.log('L=' + L + ': ' + ok + ' passaram, ' + ruins.length + ' falharam'); for (const r of ruins) console.log('  FALHOU', r.slice(0, 500));
  await b.close();
})();
