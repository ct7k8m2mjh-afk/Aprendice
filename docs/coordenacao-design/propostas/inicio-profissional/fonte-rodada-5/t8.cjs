// node t8.cjs W tema : conferências da rodada 5 (as mesmas informações, mais espaço, letra maior, menos caixas)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [w, tema] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  const errs = [], ok = [], ruim = [];
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  p.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 300)));
  const diz = (c, nome, extra) => (c ? ok : ruim).push(nome + (extra !== undefined ? ' => ' + JSON.stringify(extra) : ''));
  await p.goto('http://localhost:8942/inicio/pro5.html', { waitUntil: 'networkidle' });
  await p.evaluate((t) => { window.ed.mudarTema(t === 'dark' ? 'escuro' : 'claro'); window.ed.plano.pausar(true); }, tema);
  await p.waitForTimeout(700);

  // 1. o que o Aaron apontou
  const g = await p.evaluate(() => {
    const vis = (e) => !!e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0;
    const comTexto = [...document.querySelectorAll('.nv *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const tam = comTexto.map((e) => parseFloat(getComputedStyle(e).fontSize));
    const mao = comTexto.filter((e) => /Caveat/i.test(getComputedStyle(e).fontFamily)).map((e) => e.textContent.trim().slice(0, 24));
    const setas = [...document.querySelectorAll('.nv svg')].filter((s) => vis(s) && s.closest('.pz-ir, .in2-chamada, .pz-nota')).length;
    const partes = ['.in2-pasta', '.nv-cont', '.pz-plano', '.nv-dupla', '.nv-des', '.nv-prep'].map((s) => document.querySelector(s).getBoundingClientRect());
    const cartoes = [...document.querySelectorAll('.nv section, .nv .nv-dupla')].filter((e) => { const c = getComputedStyle(e); return c.boxShadow !== 'none' || (c.backgroundImage !== 'none' && !e.closest('.in2-pasta')); }).map((e) => e.className);
    return { menor: Math.min(...tam), mao, setas, vaos: partes.slice(1).map((x, i) => Math.round(x.top - partes[i].bottom)), cal: document.querySelectorAll('.pz-cal, #pz-cal-img, .pz-canhoto img').length,
      pinos: document.querySelectorAll('.pz-plano-pinos, .pz-ordem, .pz-nota svg, .pz-ir').length, chamada: document.querySelectorAll('.nv .in2-chamada').length, cartoes, h2: [...document.querySelectorAll('.nv > section h2, .nv-dupla h2')].map((h) => parseFloat(getComputedStyle(h).fontSize)),
      sub: [...document.querySelectorAll('.nv .pz-sub')].map((h) => parseFloat(getComputedStyle(h).fontSize)), larg: document.documentElement.scrollWidth, janela: innerWidth,
      ladoE: [...new Set(['.in2-ingresso', '.nv-cont h2', '.nv-cont-faixa', '.pz-plano h2', '.nv-meta h2', '.nv-des h2', '.nv-prep h2', '.pz-temas', '.pz-faltas'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left)))],
      ladoD: [...new Set(['.in2-ingresso', '.nv-cont-faixa', '.pz-plano-conta', '.nv-res-lista', '.pz-seg', '.pz-mats', '.pz-faltas'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().right)))] };
  });
  diz(g.menor >= 15, 'nenhum texto abaixo de 15 px (antes havia 13 e 13,5)', g.menor);
  diz(g.h2.every((v) => v === 32) && g.h2.length === 6, 'os seis títulos de parte com 32 px', g.h2);
  diz(g.sub.every((v) => v === 17), 'subtítulos com 17 px (antes 15,5)', g.sub);
  diz(g.mao.length === 0 && g.chamada === 1, 'letra à mão só na chamada "Faça um simulado" do cartão da prova (um desenho só)', [g.mao, g.chamada]);
  diz(g.cal === 0, 'sem calendário na data da prova', g.cal);
  diz(g.pinos === 0, 'sem pinos, "1º" à mão, círculos à mão e seta de continuar', g.pinos);
  diz(g.vaos[0] >= 60 && g.vaos.slice(1).every((v) => v >= 76), 'vão entre as partes de 76 px ou mais (antes 24 a 26)', g.vaos);
  diz(g.cartoes.length === 0, 'meta, resultados, desempenho e preparação sem cartão em volta', g.cartoes);
  diz(g.larg === g.janela, 'sem rolagem lateral', [g.larg, g.janela]);
  diz(g.ladoE.length === 1 && g.ladoD.length === 1, 'bordas esquerda e direita das partes na mesma linha', { e: g.ladoE, d: g.ladoD });

  // 2. nada cortado e nomes com folga
  const cortes = await p.evaluate(() => {
    const folga = (e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round((e.clientWidth - r.getBoundingClientRect().width) * 10) / 10; };
    return { tema: Math.min(...[...document.querySelectorAll('.pz-tema .n')].map(folga)), falta: Math.min(...[...document.querySelectorAll('.pz-falta .pz-mat')].map(folga)), mat: Math.min(...[...document.querySelectorAll('.pz-mat-l .n')].map(folga)),
      dancing: [...document.querySelectorAll('.nv .pz-mat')].map((e) => parseFloat(getComputedStyle(e).fontSize)),
      cortados: [...document.querySelectorAll('.nv h2, .nv h3, .nv p, .nv .n, .nv .pz-mat, .nv small, .nv em, .nv button, .nv .t')].filter((e) => e.offsetParent && (e.scrollWidth > e.clientWidth + 1) && getComputedStyle(e).overflowX !== 'visible').map((e) => e.textContent.slice(0, 24)) };
  });
  diz(cortes.cortados.length === 0, 'nenhum texto cortado', cortes.cortados);
  diz(cortes.tema >= 12 && cortes.falta >= 12 && cortes.mat >= 12, 'nomes de matéria com 12 px de folga ou mais', cortes);
  diz(cortes.dancing.every((v) => v >= 24), 'Dancing Script com 24 px ou mais', [...new Set(cortes.dancing)]);

  // 3. data da prova
  await p.click('#pz-data-bt');
  const d = new Date(); d.setDate(d.getDate() + 60);
  await p.fill('#pz-data-campo', d.toISOString().slice(0, 10));
  await p.click('#pz-data-form button[type=submit]'); await p.waitForTimeout(300);
  const data = await p.evaluate(() => ({ v: document.querySelector('#pz-data-v').textContent, s: document.querySelector('#pz-data-s').textContent, bt: document.querySelector('#pz-data-bt').textContent, cabe: (() => { const c = document.querySelector('.pz-canhoto'), r = c.getBoundingClientRect(); return [...c.querySelectorAll('.pz-data > *')].filter((e) => e.offsetParent).every((e) => { const x = e.getBoundingClientRect(); return x.left >= r.left + 4 && x.right <= r.right - 4 && x.top >= r.top + 4 && x.bottom <= r.bottom - 4; }); })(), alt: Math.round(document.querySelector('.in2-ingresso').getBoundingClientRect().height) }));
  diz(/^\d+$/.test(data.v) && /semanas para a prova/.test(data.s) && data.bt === 'Trocar a data' && data.cabe, 'informar a data: mostra quanto falta e tudo cabe no canhoto', data);
  await p.screenshot({ path: __dirname + '/r/data-' + w + '-' + tema + '.png', clip: await p.evaluate(() => { const r = document.querySelector('.in2-pasta').getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; }) });

  // 4. plano: passa sozinho, vizinhas sem texto, marcar como feita
  await p.locator('.pz-plano').scrollIntoViewIfNeeded();
  await p.evaluate(() => { window.ed.plano.irPara(0, false); window.ed.plano.pausar(false); });
  await p.waitForTimeout(6600);
  const pl = await p.evaluate(() => ({ atual: window.ed.plano.estado().atual, viz: [...document.querySelectorAll('.pz-tarefa:not([data-pos="0"]) .pz-tarefa-corpo')].map((e) => getComputedStyle(e).opacity), meio: getComputedStyle(document.querySelector('.pz-tarefa[data-pos="0"] .pz-tarefa-corpo')).opacity, chao: getComputedStyle(document.querySelector('.pz-tarefa-arte'), '::after').display }));
  diz(pl.atual === 1, 'o plano passa sozinho para a tarefa seguinte em 6 s', pl.atual);
  diz(pl.viz.every((o) => o === '0') && pl.meio === '1', 'as vizinhas não mostram texto cortado', pl);
  diz(pl.chao === 'none', 'sem a sombra oval embaixo do ícone', pl.chao);
  await p.evaluate(() => { window.ed.plano.pausar(true); window.ed.plano.irPara(0, false); }); await p.waitForTimeout(700);
  await p.click('.pz-tarefa[data-pos="0"] .pz-feito'); await p.waitForTimeout(200);
  const feita = await p.evaluate(() => ({ n: document.querySelector('.pz-plano-conta').textContent.trim(), dis: document.querySelector('.pz-tarefa[data-pos="0"] .pz-tecla').disabled }));
  diz(feita.n === '1 de 4 feitas' && feita.dis, 'marcar como feita conta 1 de 4', feita);
  await p.click('.pz-tarefa[data-pos="0"] .pz-feito');

  // 5. meta, resultados, desempenho e preparação: os mesmos números de antes
  await p.locator('.nv-dupla').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const num = await p.evaluate(() => ({ barras: [...document.querySelectorAll('.pz-bd i')].map((i) => Math.round(i.getBoundingClientRect().height)), rot: [...document.querySelectorAll('.pz-bd b')].map((x) => +x.textContent),
    meta: document.querySelector('.nv-meta .nv-num').textContent.trim().replace(/\s+/g, ' '), frase: document.querySelector('.nv-frase').textContent.trim(), notas: [...document.querySelectorAll('.nv-nota')].map((n) => n.textContent.trim()),
    melhor: document.querySelector('.melhor .t').textContent, des: [...document.querySelectorAll('.nv-n')].map((n) => n.textContent.trim().replace(/\s+/g, ' ')), mats: [...document.querySelectorAll('.pz-mat-l')].map((l) => l.querySelector('.n').textContent + ' ' + l.querySelector('b').textContent + ' ' + l.querySelector('small').textContent),
    prep: document.querySelector('.nv-prep .nv-num').textContent.trim().replace(/\s+/g, ' '), temas: [...document.querySelectorAll('.pz-tema b')].map((x) => x.textContent.trim().split(' de ').map(Number)), faltas: [...document.querySelectorAll('.pz-falta')].map((f) => f.querySelector('.pz-mat').textContent + ': ' + f.querySelector('span').textContent + ' | ' + f.querySelector('button').getAttribute('aria-label')) }));
  diz(JSON.stringify(num.rot) === '[22,18,25,27]' && num.barras.every((h, i) => Math.abs(h - num.rot[i] / 30 * 132) <= 1), 'barras da meta proporcionais (22, 18, 25, 27)', num.barras);
  diz(num.meta === '92 de 150' && num.frase === 'Faltam 58 questões: uns 20 por dia até domingo.', 'meta: 92 de 150, faltam 58, 20 por dia', [num.meta, num.frase]);
  diz(JSON.stringify(num.notas) === '["68%","75%a melhor","61%"]' && num.melhor === 'Biologia: Genética e Evolução', 'resultados: 68, 75 (a melhor) e 61', num.notas);
  diz(JSON.stringify(num.des) === '["199questões feitas+45 nesta semana","66%de acerto132 certas","27dias seguidos4 dias nesta semana"]', 'desempenho em 30 dias: 199, 66%, 27', num.des);
  diz(num.mats.join('|') === 'Matemática 60% 36 de 60 certas|Português 82% 31 de 38 certas|Química 53% 16 de 30 certas|Biologia 73% 33 de 45 certas|Física 29% 4 de 14 certas|História 100% 12 de 12 certas', 'acerto por matéria igual ao de antes', num.mats);
  const soma = num.temas.reduce((a, [o, t]) => [a[0] + o, a[1] + t], [0, 0]);
  diz(num.prep === '45 de 72 temas que mais caem' && soma[0] === 45 && soma[1] === 72, 'preparação soma 45 de 72', [num.prep, soma]);
  diz(JSON.stringify(num.faltas) === JSON.stringify(['Física: faltam 5 temas | Treinar Física', 'Química: faltam 4 temas | Treinar Química', 'Filosofia e Sociologia: faltam 3 temas | Treinar Filosofia e Sociologia']), 'onde falta mais: Física, Química, Filosofia e Sociologia', num.faltas);
  await p.click('#pz-periodo button[data-p="7"]'); await p.waitForTimeout(900);
  const sete = await p.evaluate(() => ({ des: [...document.querySelectorAll('.nv-n')].slice(0, 2).map((n) => n.textContent.trim().replace(/\s+/g, ' ')), his: document.querySelector('.pz-mat-l.m-his small').textContent, alt: Math.round(document.querySelector('.nv-des').getBoundingClientRect().height) }));
  diz(sete.des[0] === '45questões feitasuns 6 por dia' && sete.des[1] === '62%de acerto28 certas' && sete.his === 'sem questões', 'trocar para 7 dias: 45 feitas, 62%, História sem questões', sete);
  await p.click('#pz-periodo button[data-p="30"]'); await p.waitForTimeout(900);
  await p.hover('.pz-falta.m-fis');
  diz(await p.evaluate(() => document.querySelector('.pz-tema.m-fis').classList.contains('luz')), 'passar o mouse em "Física" destaca a matéria na lista');

  // 6. contraste: barras contra o trilho (pelo fio), números coloridos no texto, e axe
  const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m; };
  const lum = ([r, g2, b2]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g2) + .0722 * f(b2); };
  const cr = (a, b2) => { const [x, y] = [lum(a), lum(b2)].sort((m, n) => n - m); return Math.round((x + .05) / (y + .05) * 100) / 100; };
  const cores = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
    const px = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
    const sobre = (c, fundo) => { const [r, g2, b2, a] = px(c), f = px(fundo); const k = a / 255; return [0, 1, 2].map((i) => Math.round([r, g2, b2][i] * k + f[i] * (1 - k))); };
    const papel = getComputedStyle(document.documentElement).getPropertyValue('--papel').trim() || getComputedStyle(document.body).backgroundColor;
    const el = (s) => document.querySelector(s), cs = (e) => getComputedStyle(e);
    const trilho = sobre(cs(el('.pz-mat-l .pz-barra')).backgroundColor, papel);
    const fios = {}; document.querySelectorAll('.pz-mat-l, .pz-tema').forEach((l) => { const i = l.querySelector('.pz-barra i'); const m = cs(i).boxShadow.match(/(rgba?\([^)]+\)|color\([^)]+\))/); const cheio = sobre(cs(i).backgroundColor, papel); fios[l.querySelector('.n').textContent] = { fio: m ? sobre(m[1], '#' + cheio.map((v) => v.toString(16).padStart(2, '0')).join('')) : null, cheio }; });
    return { papel: sobre(papel, papel), trilho, fios, cor: sobre(cs(el('.nv .cor')).color, papel), lapis: sobre(cs(el('.nv .pz-sub')).color, papel), nota: sobre(cs(el('.nv-nota em')).color, papel), ordem: [...document.querySelectorAll('.nv-ordem')].map((e) => { const t = e.closest('.pz-tarefa'); return sobre(cs(e).color, papel); }) };
  });
  const cont = { 'número colorido no texto x fundo (precisa 4,5)': cr(cores.cor, cores.papel), 'texto secundário x fundo (precisa 4,5)': cr(cores.lapis, cores.papel), '"a melhor" x fundo (precisa 4,5)': cr(cores.nota, cores.papel) };
  Object.entries(cores.fios).forEach(([n, v]) => { cont['barra de ' + n + ' x trilho (fio ou cor, o maior)'] = Math.max(v.fio ? cr(v.fio, cores.trilho) : 0, cr(v.cheio, cores.trilho)); });
  Object.entries(cont).forEach(([k, v]) => diz(v >= (k.includes('4,5') ? 4.5 : 3), 'contraste ' + k, v));
  await p.addScriptTag({ content: fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8') });
  const axe = await p.evaluate(async () => { const r = await window.axe.run(document, { resultTypes: ['violations'] }); return r.violations.map((v) => v.id + '/' + v.impact + '(' + v.nodes.length + '): ' + v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')); });
  diz(axe.filter((v) => !v.includes('.busca-btn')).length === 0, 'axe sem avisos (fora o .busca-btn da casca do site)', axe);

  // 7. teclado: ordem do foco e anel visível
  await p.evaluate(() => { scrollTo(0, 0); document.activeElement && document.activeElement.blur(); });
  const foco = [];
  await p.focus('.in2-anos2-ano');
  for (let i = 0; i < 26; i++) { await p.keyboard.press('Tab'); foco.push(await p.evaluate(() => { const e = document.activeElement; if (!e || !e.closest('.nv')) return null; const c = getComputedStyle(e); return (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 22) + (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2 ? '' : ' [SEM ANEL]'); })); }
  const f = foco.filter(Boolean);
  diz(f.length >= 14 && f.every((x) => !x.includes('SEM ANEL')) && f.includes('Continuar') && f.some((x) => x.startsWith('Treinar Física')), 'teclado: chega em Continuar, no plano, no período e em Treinar, sempre com anel de foco', f);

  console.log(JSON.stringify({ w, tema, ok: ok.length, ruim, errs, cont }, null, 1));
  await b.close();
})();
