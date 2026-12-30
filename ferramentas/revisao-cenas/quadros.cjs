/**
 * Folha de contato de uma cena, tirada da página de verdade do livro.
 *   node quadros.cjs <ID?p=N> <LARGxALT> <claro|escuro> [instantes em segundos…]
 * Sem instantes: começo, meio e fim de cada momento. Saída: quadros/<ID>-<LARG>x<ALT>-<tema>.png (o caminho sai na tela).
 * TUDO=1 mostra a folha esquerda inteira em cada quadro; sem isso, a primeira imagem é a folha inteira e as outras, só a figura.
 * COLS=3 muda o número de colunas.
 */
const fs = require('fs'), path = require('path'), { navegador, abre, cenaPronta } = require('./pagina.cjs');
const [, , rota, tam, tema = 'claro', ...inst] = process.argv, tela = tam.split('x').map(Number);
(async () => {
  const b = await navegador(), { p, erros } = await abre(b, rota, tela, tema); await cenaPronta(p);
  await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForTimeout(150); // sem o véu, e com os três botões
  const L = await p.evaluate(() => ({ dur: __cena.linha.dur, H: __cena.H, M: __cena.linha.M.map((m) => ({ ini: m.ini, fim: m.fim, a: Math.min(...m.trilhas.filter((x) => !x.luz).map((x) => x.a), m.dur), b: Math.max(...m.trilhas.map((x) => x.b)) })) }));
  // começo: a frase acesa, nada andou ainda; meio: metade do movimento; fim: tudo no lugar
  const ts = inst.length ? inst.map(Number) : L.M.flatMap((m, k) => [m.ini + 0.3, m.ini + (m.a + m.b) / 2, k === L.M.length - 1 ? L.dur : m.fim - 0.05]);
  const caixa = (s) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, s);
  const folha = await caixa('.fo-folha.fo-esq'), fig = await caixa('.fo-figura'), corte = { x: folha.x, y: fig.y - 6, width: folha.width, height: fig.height + 12 }, fotos = [];
  for (const [i, t] of ts.entries()) {
    await p.evaluate((x) => __cena.ir(x), t); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const e = await p.evaluate((x) => __cena.estado(x), t);
    fotos.push({ src: (await p.screenshot({ clip: process.env.TUDO || (!i && !inst.length) ? folha : corte })).toString('base64'), s: `${t.toFixed(2)} s · momento ${e.k + 1}` });
  }
  const cols = +process.env.COLS || (ts.length < 3 ? ts.length : 3), q = await (await b.newContext({ viewport: { width: Math.round(cols * (corte.width + 14) + 14), height: 400 } })).newPage(), cor = tema === 'escuro' ? '#000' : '#8a8f9c';
  await q.setContent(`<style>body{margin:0;background:${cor};padding:14px;display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;font:600 14px sans-serif;color:#fff}figure{margin:0;width:${corte.width}px}img{display:block;width:100%}figcaption{padding:4px 2px 0}.g{display:grid;grid-template-columns:repeat(${cols},${corte.width}px);gap:10px 14px}.g>figure:first-child{grid-row:span ${fotos.length > 2 && !process.env.TUDO && !inst.length ? 2 : 1}}</style><div class=g>` + fotos.map((f) => `<figure><img src="data:image/png;base64,${f.src}"><figcaption>${f.s}</figcaption></figure>`).join('') + '</div>');
  fs.mkdirSync(path.join(__dirname, 'saida'), { recursive: true });
  const saida = path.join(__dirname, 'saida', `${rota.replace(/\W+/g, '-')}-${tam}-${tema}${inst.length ? '-' + inst.join('_') : ''}.png`); await q.screenshot({ path: saida, fullPage: true });
  console.log(`${saida}\naltura do desenho ${L.H} px, ${L.dur} s, ${ts.length} quadros: ${ts.map((t) => t.toFixed(2)).join(' ')}`); if (erros.length) console.log('ERROS NA PÁGINA:', [...new Set(erros)].join('\n'));
  await b.close(); process.exit(erros.length ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
