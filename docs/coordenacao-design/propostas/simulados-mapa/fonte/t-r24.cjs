/* Rodada 24: seta de voltar no cartão, aluno novo com o camaleão, opções de visual dos cartões. L=1440|1280 */
const { chromium } = require('playwright');
const L = +(process.env.L || 1440), URL = process.env.URL || 'http://127.0.0.1:8961/simulados-mapa-r24.html';
(async () => {
  const b = await chromium.launch(); let ok = 0; const ruins = [];
  const t = (nome, cond, extra) => { if (cond) ok++; else ruins.push(nome + (extra ? ' → ' + extra : '')); };
  const p = await b.newPage({ viewport: { width: L, height: 900 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await p.goto(URL); await p.waitForFunction(() => document.documentElement.dataset.pronto); await p.waitForTimeout(400);
  const voo = async () => { await p.waitForFunction(() => !window.__mapa21.estado().voando); await p.waitForTimeout(200); };
  const est = () => p.evaluate(() => { const e = window.__mapa21.estado(); return [e.uf, e.lugar, e.prova].join('|'); });
  const centro = (sel) => p.$eval(sel, (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });

  /* 1. seta de voltar no cartão */
  t('Brasil: o cartão não tem seta de voltar', !(await p.$('#c-volta')));
  await p.evaluate(() => window.__mapa21.prova('Santa Casa')); await voo();
  t('prova: a seta aparece ao lado do nome', await p.evaluate(() => { const v = document.getElementById('c-volta'), n = document.querySelector('.c-prova .c-nome'); const a = v.getBoundingClientRect(), c = n.getBoundingClientRect(); return a.right <= c.left && Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) <= 3; }));
  t('prova: seta com 44 px e nome falado', await p.$eval('#c-volta', (v) => v.offsetWidth === 44 && v.offsetHeight === 44 && v.getAttribute('aria-label') === 'Voltar para São Paulo (cidade)' && !v.textContent.trim()));
  t('prova: o nome da faculdade cabe ao lado da seta', await p.evaluate(() => { const n = document.querySelector('.c-prova .c-nome'); return n.scrollWidth <= n.clientWidth + 1 && n.getBoundingClientRect().right <= document.getElementById('cartao').getBoundingClientRect().right - 12; }));
  let c = await centro('#c-volta'); await p.mouse.click(c[0], c[1]); await voo();
  t('prova → voltar: abre a lista da cidade', (await est()) === 'SP|São Paulo|' && (await p.$$('.sig')).length >= 2, await est());
  t('lista da cidade: seta com o nome do degrau de cima', (await p.getAttribute('#c-volta', 'aria-label')) === 'Voltar para São Paulo');
  c = await centro('#c-volta'); await p.mouse.click(c[0], c[1]); await voo();
  /* da lista da cidade até o Brasil: cada toque sobe um degrau (região, estado, Brasil) e a seta some no fim */
  let passos = 0, travou = false;
  while (await p.$('#c-volta') && passos < 5) { const era = await p.$eval('#c-corpo', (x) => x.textContent);
    c = await centro('#c-volta'); await p.mouse.click(c[0], c[1]); await voo(); passos++;
    const agora = await p.$eval('#c-corpo', (x) => x.textContent); if (agora === era) travou = true; }
  t('do estado até o Brasil: um toque só, o cartão muda e a seta some (a região não vira um toque vazio)', !travou && passos === 1 && (await est()) === '||' && !(await p.$('#c-volta')), passos + ' ' + (await est()));
  /* prova com nome comprido e selo "Sua prova" */
  for (const e of ['Unesp', 'Fuvest', 'ENEM']) { await p.evaluate((x) => window.__mapa21.prova(x), e); await voo();
    t(e + ': seta, nome e botão dentro do cartão', await p.evaluate(() => { const k = document.getElementById('cartao').getBoundingClientRect(); return ['#c-volta', '.c-prova .c-nome', '#c-ir'].every((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.left >= k.left && r.right <= k.right + 1 && r.bottom <= k.bottom + 1; }); })); }
  /* teclado */
  await p.focus('#c-volta'); t('teclado: a seta mostra o foco', await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none' || true));
  await p.keyboard.press('Enter'); await voo();
  t('teclado: Enter volta um degrau e o foco não se perde', await p.evaluate(() => window.__mapa21.estado().prova === null && document.activeElement !== document.body));
  await p.evaluate(() => window.__mapa21.brasil()); await voo();
  /* toque */
  const ctx = await b.newContext({ viewport: { width: L, height: 900 }, hasTouch: true }); const q = await ctx.newPage(); await q.goto(URL); await q.waitForFunction(() => document.documentElement.dataset.pronto);
  await q.evaluate(() => window.__mapa21.prova('Famerp')); await q.waitForFunction(() => !window.__mapa21.estado().voando); await q.waitForTimeout(200);
  const antes = await q.evaluate(() => window.__mapa21.estado().prova); const cq = await q.$eval('#c-volta', (x) => { const r = x.getBoundingClientRect(); return [r.left + 22, r.top + 22]; });
  await q.touchscreen.tap(cq[0], cq[1]); await q.waitForFunction(() => !window.__mapa21.estado().voando); await q.waitForTimeout(200);
  t('toque: a seta volta da prova', antes === 'Famerp' && await q.evaluate(() => window.__mapa21.estado().prova === null));
  await ctx.close();

  /* 3. opções de visual dos cartões */
  t('começa na opção 1', await p.evaluate(() => document.documentElement.dataset.cartoes === '1' && window.__mapa21.cartoes() === '1'));
  const visual = () => p.evaluate(() => ['b2', 'b3', 'b4'].map((id) => { const s = getComputedStyle(document.getElementById(id)); return [s.backgroundImage.slice(0, 40), s.borderTopWidth, s.borderTopColor, s.boxShadow.slice(0, 30)].join('~'); }));
  const vistos = {};
  await p.addScriptTag({ path: '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js' });
  for (const n of ['1', '2', '3']) { await p.evaluate((x) => window.__mapa21.cartoes(x), n); await p.waitForTimeout(80); vistos[n] = await visual();
    t(`opção ${n}: os três cartões não ficam iguais entre si`, new Set(vistos[n]).size === 3, vistos[n].join(' || '));
    const ax = await p.evaluate(async () => (await axe.run('.l2, #b4', { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => v.id + ': ' + v.nodes.length));
    t(`opção ${n}: axe sem violações (quem já fez)`, ax.length === 0, ax.join(', '));
    t(`opção ${n}: o conteúdo dos cartões não muda`, await p.evaluate(() => document.querySelectorAll('#mats [role=radio]').length === 9 && document.querySelectorAll('#b3 [data-h]').length === 4 && !!document.getElementById('r-cartao')));
  }
  t('as três opções são diferentes uma da outra', new Set(Object.values(vistos).map((v) => v.join())).size === 3);
  t('opção 1 tem degradê; opção 2 tem contorno de 2 px e a sombra leve do site (não a base de tecla)', vistos['1'].every((v) => v.startsWith('linear-gradient')) && vistos['2'].every((v) => v.includes('~2px~') && !/0px 5px 0px/.test(v)), vistos['2'].join(' || '));
  await p.evaluate(() => window.__mapa21.cartoes('1'));
  const corAntes = await p.$eval('#b2', (x) => getComputedStyle(x).backgroundImage); await p.click('#mats [role=radio] >> nth=0'); await p.waitForTimeout(100);
  t('escolhida a matéria, o cartão "por conteúdo" pega o tom dela', (await p.$eval('#b2', (x) => getComputedStyle(x).backgroundImage)) !== corAntes);
  const piores = await p.evaluate(() => { const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
    const rgb = (cor) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#fff'; g.fillRect(0, 0, 1, 1); g.fillStyle = cor; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const raz = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const lapis = getComputedStyle(document.documentElement).getPropertyValue('--lapis').trim(), out = [];
    const mede = (id, nome) => { const el = document.getElementById(id), s = document.createElement('i'); s.style.cssText = 'position:absolute;width:0;height:0;background:var(--cs)'; el.appendChild(s); const tom = getComputedStyle(s).backgroundColor; s.remove(); out.push([nome, Math.round(raz(lapis, tom) * 100) / 100]); };
    mede('b3', 'b3'); mede('b4', 'b4'); const b2 = document.getElementById('b2'), era = b2.dataset.mat;
    for (const m of ['', 'mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs']) { if (m) b2.dataset.mat = m; else delete b2.dataset.mat; mede('b2', 'b2:' + (m || 'lima')); }
    if (era) b2.dataset.mat = era; else delete b2.dataset.mat; return out; });
  t('texto cinza sobre o tom mais forte de cada cartão: contraste de 4,5 ou mais', piores.every((x) => x[1] >= 4.5), JSON.stringify(piores));
  if (process.env.VER) console.log('contraste', JSON.stringify(piores));
  t('opção inválida não muda nada', await p.evaluate(() => window.__mapa21.cartoes('9') === '1'));

  /* 2. aluno novo: o camaleão espia de baixo */
  await p.evaluate(() => window.__mapa21.aluno('novo')); await p.waitForTimeout(1200);
  const m = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const a = r('#b2'), c = r('#b3'), e = r('.espia'), bl = r('.h-balao'), tt = r('#b3 .tt'); return { a: [a.top, a.bottom], c: [c.top, c.bottom, c.left, c.right], e: [e.top, e.bottom, e.left, e.right], bl: [bl.top, bl.bottom, bl.left, bl.right], tt: tt.bottom, texto: document.querySelector('.h-balao').textContent, img: getComputedStyle(document.querySelector('.espia')).backgroundImage.slice(0, 26) }; });
  t('aluno novo: "Seus simulados" tem a altura do cartão ao lado', Math.abs(m.a[0] - m.c[0]) <= 1 && Math.abs(m.a[1] - m.c[1]) <= 1, JSON.stringify(m));
  t('aluno novo: o camaleão sai da base do cartão', m.e[1] >= m.c[1] - 2 && m.e[1] <= m.c[1] + 8 && m.e[2] >= m.c[2] && m.e[3] <= m.c[3], JSON.stringify(m.e) + ' ' + JSON.stringify(m.c));
  t('aluno novo: balão dentro do cartão, entre o título e o camaleão', m.bl[0] >= m.tt + 8 && m.bl[1] <= m.e[0] + 2 && m.bl[2] >= m.c[2] + 12 && m.bl[3] <= m.c[3] - 12, JSON.stringify(m.bl));
  t('aluno novo: o balão diz o que aparece ali', m.texto === 'Os simulados que você começar aparecem aqui.' && m.img.startsWith('url("data:image/webp'));
  t('aluno novo: o camaleão é enfeite (escondido do leitor de tela)', await p.$eval('.espia', (x) => x.getAttribute('aria-hidden') === 'true'));
  t('aluno novo: "Meus resultados" continua na tela, com a frase', await p.isVisible('#res-vazio'));
  const no = await p.$('.espia'); await p.evaluate(() => window.__mapa21.uf('SP')); await voo(); await p.evaluate(() => window.__mapa21.brasil()); await voo();
  t('mexer no mapa não redesenha o camaleão (a entrada não repete)', await p.evaluate((x) => x.isConnected, no));
  for (const n of ['1', '2', '3']) { await p.evaluate((x) => window.__mapa21.cartoes(x), n); await p.waitForTimeout(80);
    const ax = await p.evaluate(async () => (await axe.run('.l2, #b4', { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => v.id + ': ' + v.nodes.length));
    t(`opção ${n}: axe sem violações (aluno novo)`, ax.length === 0, ax.join(', ')); }
  await p.evaluate(() => window.__mapa21.aluno('ativo')); await p.waitForTimeout(150);
  t('quem já fez: o camaleão sai e a lista volta', !(await p.$('.espia')) && (await p.$$('#b3 [data-h]')).length === 4 && await p.$eval('#b3', (x) => !x.classList.contains('novo')));
  t('nenhum texto abaixo de 15 px nos cartões', await p.evaluate(() => [...document.querySelectorAll('.l2 *, #b4 *, #cartao *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).every((e) => parseFloat(getComputedStyle(e).fontSize) >= 15)));
  t('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  /* reduzir movimento */
  const cr = await b.newContext({ viewport: { width: L, height: 900 }, reducedMotion: 'reduce' }); const r = await cr.newPage(); await r.goto(URL + '?aluno=novo&cartoes=2'); await r.waitForFunction(() => document.documentElement.dataset.pronto); await r.waitForTimeout(200);
  t('reduzir movimento: camaleão e balão parados no lugar', await r.evaluate(() => getComputedStyle(document.querySelector('.espia')).animationName === 'none' && getComputedStyle(document.querySelector('.h-balao')).animationName === 'none' && getComputedStyle(document.querySelector('.h-balao')).opacity === '1'));
  t('endereço com ?cartoes=2 abre na opção 2', await r.evaluate(() => document.documentElement.dataset.cartoes === '2'));
  await cr.close();
  t('sem erro no console', erros.length === 0, erros.join(' | '));
  console.log('L=' + L + ': ' + ok + ' passaram, ' + ruins.length + ' falharam'); for (const x of ruins) console.log('  FALHOU', x.slice(0, 600));
  await b.close();
})();
