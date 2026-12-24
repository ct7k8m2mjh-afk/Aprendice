/* Rodada 25: camaleão com pescoço no cartão vazio, mais trabalhado; "Meus resultados" em 3 ingressos. L=1440|1280 */
const { chromium } = require('playwright');
const fs = require('fs');
const L = +(process.env.L || 1440), URL = process.env.URL || 'http://127.0.0.1:8961/simulados-mapa-r25.html';
(async () => {
  const b = await chromium.launch(); let ok = 0; const ruins = [];
  const t = (nome, cond, extra) => { if (cond) ok++; else ruins.push(nome + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); };
  const p = await b.newPage({ viewport: { width: L, height: 900 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await p.goto(URL + '?inteira=1'); await p.waitForFunction(() => document.documentElement.dataset.pronto); await p.waitForTimeout(500);
  const centro = (sel) => p.$eval(sel, (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const razao = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

  /* 1. ingressos de "Meus resultados" */
  await p.evaluate(() => document.getElementById('b4').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
  t('página da rodada 25', await p.evaluate(() => document.documentElement.dataset.r25 === '1' && document.documentElement.dataset.r24 === '1'));
  let m = await p.evaluate(() => [...document.querySelectorAll('.r-bi')].map((x) => { const r = x.getBoundingClientRect(); return { t: x.querySelector('.r-be b').textContent, s: x.querySelector('.r-be span').textContent, n: x.querySelector('.r-bn').textContent, melhor: x.classList.contains('melhor'), em: (x.querySelector('em') || {}).textContent || '', sel: x.getAttribute('aria-checked'), x: r.left, y: r.top, w: x.offsetWidth, h: x.offsetHeight, rot: getComputedStyle(x).transform, linhas: Math.round(x.querySelector('.r-be span').getBoundingClientRect().height / 20.9) }; }));
  t('3 ingressos, do mais novo ao mais antigo', m.length === 3 && m.map((x) => x.t).join('|') === 'Famerp 2025|ENEM 2024|Fuvest 2025', m.map((x) => x.t));
  t('notas 81, 72 e 64', m.map((x) => x.n).join('|') === '81%|72%|64%', m.map((x) => x.n));
  t('"a melhor" só no de maior nota', m.filter((x) => x.melhor).length === 1 && m[0].melhor && m[0].em === 'a melhor');
  t('tipo, data e tempo em cada ingresso', m.every((x) => /^Prova inteira, \d+\u00a0(dez|nov), em \d+\u00a0h\u00a0\d\d min$/.test(x.s)), m.map((x) => x.s));
  t('o tempo não quebra com "min" sozinho (no máximo 2 linhas)', m.every((x) => x.linhas <= 2), m.map((x) => x.linhas));
  t('os 3 lado a lado, mesma largura e altura', Math.abs(m[0].w - m[1].w) < 1 && Math.abs(m[1].w - m[2].w) < 1 && Math.abs(m[0].h - m[2].h) < 1 && m[0].x < m[1].x && m[1].x < m[2].x, m.map((x) => [Math.round(x.w), Math.round(x.h)]));
  t('ingresso com pelo menos 98 px de altura', m.every((x) => x.h >= 97));
  t('o aberto fica reto; os outros, inclinados', m[0].sel === 'true' && /matrix\(1, 0, 0, 1/.test(m[0].rot) && !/matrix\(1, 0, 0, 1/.test(m[1].rot) && !/matrix\(1, 0, 0, 1/.test(m[2].rot), m.map((x) => x.rot));
  t('frase: a nota subiu 17 pontos', await p.$eval('.r-sub', (x) => x.textContent.replace(/\s+/g, ' ') === 'Os últimos 3, do mais novo ao mais antigo. A nota subiu 17 pontos desde o primeiro.'), await p.$eval('.r-sub', (x) => x.textContent));
  t('o bloco deixa de ser uma caixa (os ingressos ficam soltos no papel)', await p.$eval('#b4', (x) => { const c = getComputedStyle(x); return c.backgroundImage === 'none' && c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.boxShadow === 'none' && c.borderTopWidth === '0px'; }));
  t('título com a marca-texto', await p.$eval('#t4 .t2', (x) => getComputedStyle(x, '::before').backgroundImage.includes('svg')));
  t('detalhe do ingresso aberto: Famerp, 65 de 80, 9 matérias', await p.evaluate(() => document.querySelector('.r-det .r-nome').textContent === 'Famerp 2025' && /65 de 80/.test(document.querySelector('.r-det .r-certas').textContent) && document.querySelectorAll('.r-det .r-barras li').length === 9));
  t('a seta do detalhe aponta para o ingresso aberto', await p.evaluate(() => { const d = document.querySelector('.r-det'), s = getComputedStyle(d, '::before'), cx = d.getBoundingClientRect().left + parseFloat(s.left) + 8 + parseFloat(s.marginLeft || 0) + 8 - 8; const r = document.querySelector('.r-bi[aria-checked="true"]').getBoundingClientRect(); return Math.abs(cx - (r.left + r.width / 2)) < 6; }));
  /* trocar de ingresso: mouse */
  let c = await centro('.r-bi[data-r="fuvest-2025"]'); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(450);
  t('toque no 3º ingresso abre a Fuvest', await p.evaluate(() => document.querySelector('.r-det .r-nome').textContent === 'Fuvest 2025' && document.querySelector('.r-bi[data-r="fuvest-2025"]').getAttribute('aria-checked') === 'true' && document.querySelectorAll('.r-bi[aria-checked="true"]').length === 1));
  t('a seta do detalhe acompanha', await p.evaluate(() => { const d = document.querySelector('.r-det'), s = getComputedStyle(d, '::before'), cx = d.getBoundingClientRect().left + parseFloat(s.left) + parseFloat(s.marginLeft || 0) + 8; const r = document.querySelector('.r-bi[aria-checked="true"]').getBoundingClientRect(); return Math.abs(cx - (r.left + r.width / 2)) < 6; }));
  t('"Seus simulados" marca o mesmo resultado', await p.evaluate(() => { const x = document.querySelector('#hist [data-h="res:fuvest-2025"]'); return x && x.getAttribute('aria-pressed') === 'true'; }));
  t('o foco fica no ingresso tocado', await p.evaluate(() => document.activeElement && document.activeElement.dataset.r === 'fuvest-2025'));
  /* teclado */
  await p.focus('.r-bi[aria-checked="true"]');
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(350);
  t('teclado: seta para a esquerda abre o ENEM', await p.evaluate(() => document.querySelector('.r-det .r-nome').textContent === 'ENEM 2024' && document.activeElement.dataset.r === 'enem-2024'), await p.evaluate(() => document.querySelector('.r-det .r-nome').textContent + ' / ' + (document.activeElement.dataset.r || document.activeElement.tagName)));
  t('teclado: foco visível no ingresso', await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }));
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350);
  t('teclado: a seta dá a volta', await p.evaluate(() => ['famerp-2025', 'fuvest-2025'].includes(document.activeElement.dataset.r)));
  /* "Ver resultado" de "Seus simulados" abre o ingresso */
  await p.evaluate(() => document.getElementById('b3').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
  c = await centro('#hist [data-h="res:enem-2024"]'); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(700);
  t('"Ver resultado" abre o ingresso certo', await p.evaluate(() => document.querySelector('.r-bi[data-r="enem-2024"]').getAttribute('aria-checked') === 'true' && document.querySelector('.r-det .r-nome').textContent === 'ENEM 2024'));
  /* botões do detalhe */
  await p.evaluate(() => document.querySelector('.r-det').scrollIntoView({ block: 'center' })); await p.waitForTimeout(700);
  c = await centro('.r-det [data-ri="erradas"]'); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(350);
  t('"Refazer as erradas" responde', await p.evaluate(() => !!document.querySelector('.r-det .nota') && /refaz/.test(document.querySelector('.r-det .nota').textContent)), await p.evaluate(() => (document.querySelector('.r-det .nota') || {}).textContent));
  t('botões do detalhe com pelo menos 44 px', await p.evaluate(() => [...document.querySelectorAll('.r-det button')].every((x) => x.offsetHeight >= 44)));
  t('nada passa da largura do bloco', await p.evaluate(() => { const k = document.getElementById('b4').getBoundingClientRect(); return [...document.querySelectorAll('#b4 *')].every((x) => { const r = x.getBoundingClientRect(); return !r.width || (r.left >= k.left - 12 && r.right <= k.right + 12); }); }));
  t('textos do detalhe não cortados', await p.evaluate(() => [...document.querySelectorAll('.r-det .r-m, .r-det .r-v, .r-det .r-nome, .r-be b')].every((x) => x.scrollWidth <= x.clientWidth + 1)));
  /* contraste dos textos dos ingressos */
  const cores = await p.evaluate(() => { const rgb = (s) => { const k = document.createElement('canvas').getContext('2d'); k.fillStyle = s; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const g = (sel, prop) => rgb(getComputedStyle(document.querySelector(sel))[prop]);
    return { lapis: g('.r-be span', 'color'), folha: g('.r-bi', 'backgroundColor'), melhorTxt: g('.r-bi.melhor .r-bd', 'color'), melhorFundo: g('.r-bi.melhor .r-bd', 'backgroundColor'), sobe: g('.r-sobe', 'color'), papel: rgb(getComputedStyle(document.documentElement).getPropertyValue('--papel')), sub: g('.r-sub', 'color') }; });
  t('contraste: data do ingresso ≥ 4,5', razao(cores.lapis, cores.folha) >= 4.5, razao(cores.lapis, cores.folha).toFixed(2));
  t('contraste: "a melhor" sobre a lima ≥ 4,5', razao(cores.melhorTxt, cores.melhorFundo) >= 4.5, razao(cores.melhorTxt, cores.melhorFundo).toFixed(2));
  t('contraste: "17 pontos" e a frase sobre o papel ≥ 4,5', razao(cores.sobe, cores.papel) >= 4.5 && razao(cores.sub, cores.papel) >= 4.5, [razao(cores.sobe, cores.papel).toFixed(2), razao(cores.sub, cores.papel).toFixed(2)]);
  /* os três visuais de cartão continuam valendo, agora no painel do detalhe */
  const vis = [];
  for (const n of [1, 2, 3]) { await p.evaluate((k) => window.__mapa21.cartoes(k), n); await p.waitForTimeout(120);
    vis.push(await p.$eval('.r-det', (x) => { const s = getComputedStyle(x); return s.backgroundImage.slice(0, 40) + '|' + s.borderTopWidth + '|' + s.borderTopColor; })); }
  t('os 3 visuais de cartão mudam o painel do detalhe', new Set(vis).size === 3, vis);
  await p.evaluate(() => window.__mapa21.cartoes(1));

  /* 2. aluno novo: camaleão com pescoço e cartão trabalhado */
  await p.evaluate(() => window.__mapa21.aluno('novo')); await p.waitForTimeout(1300);
  const n = await p.evaluate(() => { const r = (s) => { const x = document.querySelector(s); if (!x) return null; const q = x.getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
    const e = document.querySelector('.espia2'), s = e && getComputedStyle(e), bg = s ? s.backgroundSize.split(' ')[0] : '';
    return { b3: r('#b3'), b2: r('#b2'), e: r('.espia2'), f: r('.h-fala'), t: r('#t3'), bil: document.querySelectorAll('.h-bil').length, bg: parseFloat(bg), fala: (document.querySelector('.h-fala') || {}).textContent, velho: !!document.querySelector('.espia, .h-balao'), marca: !!document.querySelector('#t3 .t2'), falaFundo: getComputedStyle(document.querySelector('.h-fala')).backgroundColor, falaCor: getComputedStyle(document.querySelector('.h-fala b')).color, falaCor2: getComputedStyle(document.querySelector('.h-fala span')).color, f1: parseFloat(getComputedStyle(document.querySelector('.h-fala b')).fontSize), f2: parseFloat(getComputedStyle(document.querySelector('.h-fala span')).fontSize), res: (document.getElementById('res-vazio') || {}).textContent, bis: document.querySelectorAll('.r-bi').length }; });
  t('aluno novo: camaleão novo e balão novo (os da rodada 24 saem)', n.e && n.f && !n.velho);
  /* a imagem inteira tem 460 x 662: o que aparece no quadro tem de ir até o fim dela, onde ficam o pescoço e os ombros */
  t('o camaleão aparece inteiro, com o pescoço (o quadro mostra a imagem até o fim)', n.e && n.e.h >= n.bg * 662 / 460 - 4, n.e && [Math.round(n.e.h), Math.round(n.bg * 662 / 460)]);
  t('o camaleão encosta na base do cartão', n.e && Math.abs(n.e.b - n.b3.b) <= 2, n.e && [n.e.b, n.b3.b]);
  t('menor que o da rodada 24 (224 px de largura)', n.bg < 224, n.bg);
  t('o topo da cabeça fica abaixo do título', n.e.y >= n.t.b - 6, [n.e.y, n.t.b]);
  t('cabe no cartão', n.e.x >= n.b3.x && n.e.r <= n.b3.r + 1 && n.f.x >= n.b3.x && n.f.r <= n.b3.r);
  t('o balão não cobre o rosto (fica à esquerda da cabeça ou acima dela)', n.f.r <= n.e.x + n.e.w * .34 || n.f.b <= n.e.y + 6, [n.f, n.e]);
  t('frase do balão', n.fala === 'Aqui aparecem os seus simulados. Comece um e continue de onde parou.', n.fala);
  t('balão em lima, letras de pelo menos 15 px', n.f1 >= 15 && n.f2 >= 15 && /rgb\(201, 228, 5\d\)/.test(n.falaFundo), [n.f1, n.f2, n.falaFundo]);
  const rgb = (s) => s.match(/\d+/g).slice(0, 3).map(Number);
  t('contraste do balão ≥ 4,5', razao(rgb(n.falaCor), rgb(n.falaFundo)) >= 4.5 && razao(rgb(n.falaCor2), rgb(n.falaFundo)) >= 4.5, [razao(rgb(n.falaCor), rgb(n.falaFundo)).toFixed(2), razao(rgb(n.falaCor2), rgb(n.falaFundo)).toFixed(2)]);
  t('título "Seus simulados" com a marca-texto', n.marca);
  t('dois ingressos vazios de enfeite', n.bil === 2);
  t('o cartão acompanha a altura do vizinho', Math.abs(n.b3.h - n.b2.h) <= 1, [n.b3.h, n.b2.h]);
  t('aluno novo: sem ingressos, com o convite em "Meus resultados"', n.bis === 0 && /Termine um simulado/.test(n.res || ''), n.res);
  t('camaleão e enfeites fora da leitura de tela', await p.evaluate(() => [...document.querySelectorAll('.espia2, .h-bil')].every((x) => x.getAttribute('aria-hidden') === 'true')));
  await p.evaluate(() => window.__mapa21.aluno('ativo')); await p.waitForTimeout(300);
  t('de volta ao aluno com simulados: lista e ingressos', await p.evaluate(() => !!document.getElementById('hist') && document.querySelectorAll('.r-bi').length === 3 && !document.querySelector('.espia2')));

  /* 3. geral */
  t('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (fs.existsSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js')) {
    for (const a of ['ativo', 'novo']) { await p.evaluate((x) => window.__mapa21.aluno(x), a); await p.waitForTimeout(900);
      await p.addScriptTag({ path: '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js' });
      const v = await p.evaluate(async () => (await window.axe.run(document.querySelector('main'), { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((x) => x.id + ':' + x.nodes.length + ':' + x.nodes[0].target.join(' ')));
      t('axe sem falhas (' + a + ')', v.length === 0, v); } }
  /* movimento reduzido */
  const ctx = await b.newContext({ viewport: { width: L, height: 900 }, reducedMotion: 'reduce' }); const q = await ctx.newPage(); await q.goto(URL + '?inteira=1&aluno=novo'); await q.waitForFunction(() => document.documentElement.dataset.pronto); await q.waitForTimeout(300);
  t('movimento reduzido: camaleão e balão parados e visíveis', await q.evaluate(() => ['.espia2', '.h-fala'].every((s) => { const c = getComputedStyle(document.querySelector(s)); return c.animationName === 'none' && c.opacity === '1'; })));
  await q.evaluate(() => window.__mapa21.aluno('ativo')); await q.waitForTimeout(200);
  t('movimento reduzido: ingresso sem transição', await q.$eval('.r-bi', (x) => parseFloat(getComputedStyle(x).transitionDuration) === 0));
  await ctx.close();
  /* toque */
  const ct = await b.newContext({ viewport: { width: L, height: 900 }, hasTouch: true }); const z = await ct.newPage(); await z.goto(URL + '?inteira=1'); await z.waitForFunction(() => document.documentElement.dataset.pronto); await z.waitForTimeout(300);
  const cz = await z.$eval('.r-bi[data-r="enem-2024"]', (x) => { x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await z.touchscreen.tap(cz[0], cz[1]); await z.waitForTimeout(400);
  t('toque com o dedo abre o ingresso', await z.evaluate(() => document.querySelector('.r-det .r-nome').textContent === 'ENEM 2024'));
  await ct.close();
  t('sem erros no console', erros.length === 0, erros.slice(0, 3));
  console.log(`L=${L}: ${ok}/${ok + ruins.length}`); ruins.forEach((r) => console.log('  FALHOU', r.slice(0, 420)));
  await b.close();
})();
