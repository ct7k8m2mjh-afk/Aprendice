// Rodada 38, prova visual: a tela parada (sem mouse em cima, sem foco de teclado) do arquivo antigo e do novo, comparadas
// ponto a ponto, em 1440x900 e 1280x800. O que foi congelado, igual nos dois lados: "reduzir movimento" ligado (para as
// animações da tela e a passagem automática do plano), o canvas da pista 3D e os vídeos escondidos, o cursor de texto
// escondido, o mouse fora da tela e o foco tirado do botão (blur) antes da foto.
const fs = require('fs'), path = require('path');
const { PNG } = require('./node_modules/pngjs');
const { poeTema, cl } = require('./estados.cjs');

module.exports = async (L) => {
  const { nova, T, VELHO, NOVO, rolaAte } = L;
  const PASTA = path.join(__dirname, 'fotos'); fs.mkdirSync(PASTA, { recursive: true });
  const filtro = process.argv[3] || '';
  const CONGELA = `canvas, video { visibility: hidden !important } * { caret-color: transparent !important } html { scroll-behavior: auto !important }`;
  const mais = async (p, nome) => { await cl(p, '.in2-aba.mais'); await T(p, 150); await p.evaluate((n) => [...document.querySelectorAll('.pr14 button')].find((b) => b.textContent === n).click(), nome); await T(p, 400); };
  // cada estado: [nome, aluno, preparação, opções]. "muda" diz o que a correção muda de propósito naquele estado
  const E = [
    ['inicio-ativo', 'ativo', async () => {}],
    ['inicio-novo', 'novo', async () => {}],
    ['temas-matematica', 'ativo', async (p) => { await cl(p, '.s9-m[data-mat="mat"]'); }],
    ['busca-plano-com-resultado', 'ativo', async (p) => { await p.fill('#s9a-q', 'gen'); }],
    ['busca-plano-sem-resultado', 'ativo', async (p) => { await p.fill('#s9a-q', 'zzzz'); }],
    ['plano-1', 'ativo', async (p) => { await poeTema(p, 'mat', 0); }],
    ['plano-2', 'ativo', async (p) => { await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); }],
    ['plano-3', 'ativo', async (p) => { await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await poeTema(p, 'bio', 2); }, { muda: 'C1' }],
    ['plano-4', 'ativo', async (p) => { await poeTema(p, 'rev'); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await poeTema(p, 'bio', 2); }, { muda: 'C1' }],
    ['plano-4-titulos-longos', 'ativo', async (p) => { for (const m of ['fs', 'por', 'geo', 'bio']) { const i = await p.evaluate((m) => { const c = window.__d28.CAT8.find((x) => x.id === m); let b = 0; c.temas.forEach((t, k) => { if (t.nome.length > c.temas[b].nome.length) b = k; }); return b; }, m); await poeTema(p, m, i); } }, { muda: 'C1' }],
    ['plano-2-uma-feita', 'ativo', async (p) => { await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await T(p, 300); await cl(p, '.bp-p[aria-current="true"] .pz-feito'); await T(p, 500); }],
    ['meta-aberta', 'ativo', async (p) => { await cl(p, '.mt17-muda'); }],
    ['meta-200', 'ativo', async (p) => { await cl(p, '.mt17-muda'); await T(p, 200); await cl(p, '.mt17-op', 3); }],
    ['lista-do-mais', 'ativo', async (p) => { await cl(p, '.in2-aba.mais'); }],
    ['duas-provas', 'ativo', async (p) => { await mais(p, 'ENEM'); }],
    ['busca-topo-aberta', 'ativo', async (p) => { await cl(p, '.busca-btn'); }],
    ['busca-topo-gene', 'ativo', async (p) => { await cl(p, '.busca-btn'); await T(p, 150); await p.fill('.b14 input', 'gene'); }],
    ['busca-topo-nada', 'ativo', async (p) => { await cl(p, '.busca-btn'); await T(p, 150); await p.fill('.b14 input', 'zzzzz'); }],
    ['perfil-aberto', 'ativo', async (p) => { await cl(p, '.perfil-chip'); }],
    ['data-campo-aberto', 'ativo', async (p) => { await cl(p, '#pz-data-bt'); }],
    ['data-informada', 'ativo', async (p) => { await cl(p, '#pz-data-bt'); await p.fill('#pz-data-campo', '2027-11-07'); await p.keyboard.press('Enter'); }],
    ['destino-questoes', 'ativo', async (p) => { await poeTema(p, 'mat', 0); await T(p, 300); await cl(p, '.bp-p[aria-current="true"] .pz-tecla-g'); }],
    ['destino-materia', 'ativo', async (p) => { await p.evaluate(() => window.vai14('m/mat')); }],
    ['destino-simulado-2024', 'ativo', async (p) => { await cl(p, '.in2-anos2-ano[data-ano="2024"]'); }],
    ['estatisticas', 'ativo', async (p) => { await cl(p, '.pv-todos'); await T(p, 2500); }],
    ['menu-recolhido', 'ativo', async (p) => { await cl(p, '.lado .marca button'); await T(p, 500); }],
    ['novo-prova-unesp', 'novo', async (p) => { await cl(p, '.sp17-lista button[data-prova="Unesp"]'); }],
    ['novo-prova-enem', 'novo', async (p) => { await cl(p, '.sp17-lista button[data-prova="ENEM"]'); }],
    ['novo-completo', 'novo', async (p) => { await cl(p, '.sp17-lista button[data-prova="Unesp"]'); await T(p, 300); await cl(p, '.mt17-op', 2); await T(p, 200); await poeTema(p, 'mat', 0); }],
    ['jeito-b', 'ativo', async () => {}, { jeito: 'b' }],
    ['jeito-b-montar', 'ativo', async (p) => { await cl(p, '.bp-vz-bt'); await T(p, 300); await cl(p, '.s9-m[data-mat="mat"]'); await T(p, 200); await cl(p, '.s9-t', 0); await T(p, 200); await cl(p, '.t9-pronto'); }, { jeito: 'b' }],
    ['jeito-b-plano-3', 'ativo', async (p) => { await cl(p, '.bp-vz-bt'); await T(p, 300); for (const [m, i] of [['mat', 0], ['qui', 1], ['bio', 2]]) { await cl(p, `.s9-m[data-mat="${m}"]`); await T(p, 200); await cl(p, '.s9-t', i); await T(p, 250); if (!(await p.$(`.s9-m[data-mat]`)) && await p.$('.s9-volta:not(.t9-volta)')) { await cl(p, '.s9-volta:not(.t9-volta)'); await T(p, 250); } } await cl(p, '.t9-pronto'); }, { jeito: 'b' }],
    ['jeito-b-plano-4', 'ativo', async (p) => { await cl(p, '.bp-vz-bt'); await T(p, 300); for (const [m, i] of [['fs', 0], ['por', 1], ['geo', 2], ['bio', 2]]) { await cl(p, `.s9-m[data-mat="${m}"]`); await T(p, 200); await cl(p, '.s9-t', i); await T(p, 250); if (!(await p.$(`.s9-m[data-mat]`)) && await p.$('.s9-volta:not(.t9-volta)')) { await cl(p, '.s9-volta:not(.t9-volta)'); await T(p, 250); } } await cl(p, '.t9-pronto'); }, { jeito: 'b' }],
    ['toque-inicio-ativo', 'ativo', async () => {}, { toque: true }],
    ['toque-plano-2', 'ativo', async (p) => { await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); }, { toque: true }],
    ['toque-inicio-novo', 'novo', async () => {}, { toque: true }],
    ['escuro-inicio-ativo', 'ativo', async (p) => { await p.evaluate(() => window.ed.mudarTema('escuro')); }, { muda: 'C17' }],
    ['escuro-inicio-novo', 'novo', async (p) => { await p.evaluate(() => window.ed.mudarTema('escuro')); }, { muda: 'C17' }],
    ['escuro-novo-prova-unesp', 'novo', async (p) => { await p.evaluate(() => window.ed.mudarTema('escuro')); await cl(p, '.sp17-lista button[data-prova="Unesp"]'); }, { muda: 'C17' }],
    ['escuro-plano-2', 'ativo', async (p) => { await p.evaluate(() => window.ed.mudarTema('escuro')); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); }, { muda: 'C17' }],
  ];
  const foto = async (U, w, [nome, aluno, prep, o = {}]) => {
    const p = await nova(U, { w, aluno, calmo: true, jeito: o.jeito || 'a', toque: !!o.toque, espera: 1500 });
    await p.addStyleTag({ content: CONGELA });
    await prep(p); await T(p, 3000);
    await p.mouse.move(0, 0);
    await p.evaluate(() => { const a = document.activeElement; if (a && a !== document.body && !a.closest('.b14')) a.blur(); scrollTo(0, 0); });
    await T(p, 500);
    const buf = await p.screenshot({ fullPage: true });
    const info = await p.evaluate(() => { const c = document.querySelector('.bp-p[aria-current="true"]'), r = c && c.getBoundingClientRect(), x = c && c.querySelector('.bp-tira9'), xr = x && x.getBoundingClientRect(); const cx = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top + scrollY), Math.round(q.right), Math.round(q.bottom + scrollY)]; };
      return { cartao: c ? cx(c) : null, x: x ? cx(x) : null, bpl: c ? getComputedStyle(c.querySelector('.bp-corpo')).width : null, todas: cx([...document.querySelectorAll('.pv-todos, .pv17-bt')].find((x) => x.getClientRects().length)), boas: cx(document.querySelector('.nv-cont.bv17 #nv-cont-t')) }; });
    const erros = p.erros.slice(); await p.fecha();
    return { buf, info, erros };
  };
  // compara ponto a ponto; devolve quantos pontos diferem e a caixa que os contém
  const compara = (a, b) => {
    const A = PNG.sync.read(a), B = PNG.sync.read(b);
    if (A.width !== B.width || A.height !== B.height) return { n: -1, tam: `${A.width}x${A.height} x ${B.width}x${B.height}` };
    let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const D = new PNG({ width: A.width, height: A.height }), pts = [];
    for (let i = 0; i < A.data.length; i += 4) {
      const dif = A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2] || A.data[i + 3] !== B.data[i + 3];
      D.data[i] = dif ? 255 : A.data[i] * .3 + 178; D.data[i + 1] = dif ? 0 : A.data[i + 1] * .3 + 178; D.data[i + 2] = dif ? 0 : A.data[i + 2] * .3 + 178; D.data[i + 3] = 255;
      if (dif) { n++; const k = i / 4, x = k % A.width, y = (k / A.width) | 0; pts.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { n, caixa: n ? [x0, y0, x1, y1] : null, dif: D, tam: `${A.width}x${A.height}`, pts };
  };
  const dentro = (c, k, folga = 2) => !!c && !!k && c[0] >= k[0] - folga && c[1] >= k[1] - folga && c[2] <= k[2] + folga && c[3] <= k[3] + folga;
  // quantos pontos diferentes ficam fora de todas as caixas dadas
  const foraDe = (pts, caixas, folga = 4) => { let f = 0; for (let i = 0; i < pts.length; i += 2) if (!caixas.some((k) => k && k[2] > k[0] && pts[i] >= k[0] - folga && pts[i] <= k[2] + folga && pts[i + 1] >= k[1] - folga && pts[i + 1] <= k[3] + folga)) f++; return f; };
  const linhas = []; let iguais = 0, esperadas = 0, ruins = 0, total = 0;
  for (const w of [1440, 1280]) for (const e of E) {
    if (filtro && !e[0].includes(filtro)) continue;
    const o = e[3] || {}; total++;
    let a, b, r, veredito, porque = '', nota = '';
    const base = path.join(PASTA, `${w}-${e[0]}`);
    // uma comparação fora do esperado é refeita (até 2 vezes) para separar diferença de verdade de foto tirada num mau momento;
    // quando a repetição dá certo, a linha diz quantos pontos a 1ª foto tinha dado
    for (let vez = 1; vez <= 3; vez++) {
      const antA = a, antB = b;
      try { a = await foto(VELHO, w, e); b = await foto(NOVO, w, e); r = compara(a.buf, b.buf); }
      catch (err) { veredito = 'RUIM'; r = { n: null }; porque = 'ERRO ' + String(err.message).split('\n')[0].slice(0, 160); continue; }
      porque = '';
      // repetição: diz qual das duas fotos (a do antigo ou a do novo) saiu diferente da foto anterior do mesmo arquivo
      if (vez > 1 && antA && antB) { try { nota += ` [da tentativa ${vez - 1} para a ${vez}: a foto do antigo mudou ${compara(antA.buf, a.buf).n} pontos e a do novo ${compara(antB.buf, b.buf).n}]`; } catch (err) { nota += ' [fotos repetidas de tamanho diferente]'; } }
      if (r.n === 0) veredito = 'IGUAL';
      else {
        fs.writeFileSync(base + '-antigo.png', a.buf); fs.writeFileSync(base + '-novo.png', b.buf); if (r.dif) fs.writeFileSync(base + '-dif.png', PNG.sync.write(r.dif));
        // a diferença tem de caber no lugar que a correção muda
        if (o.muda === 'C1' && dentro(r.caixa, b.info.cartao)) { veredito = 'ESPERADA'; porque = `C1: tudo dentro do cartão aberto do plano (${b.info.cartao}); o "x" foi de ${a.info.x} para ${b.info.x}; miolo ${a.info.bpl} → ${b.info.bpl}`; }
        else if (o.muda === 'C17' && foraDe(r.pts, [b.info.todas, b.info.boas]) === 0) { veredito = 'ESPERADA'; const noT = r.pts.length / 2 - foraDe(r.pts, [b.info.boas]), noB = r.pts.length / 2 - foraDe(r.pts, [b.info.todas]); porque = 'C17: só a cor da letra' + (noT ? ` de "Boas-vindas ao Aprendice" (${noT} pontos, título em ${b.info.boas})` : '') + (noT && noB ? ' e' : '') + (noB ? ` do botão claro dos resultados (${noB} pontos, botão em ${b.info.todas})` : ''); }
        else veredito = 'RUIM';
      }
      if (veredito !== 'RUIM') break;
      nota += ` [tentativa ${vez}: ${r.n} pontos na caixa ${r.caixa}]`;
    }
    if (veredito === 'IGUAL') iguais++; else if (veredito === 'ESPERADA') esperadas++; else ruins++;
    porque += nota;
    if (r.n === null) { console.log(`RUIM     ${w} ${e[0]}: ${porque}`); linhas.push({ w, estado: e[0], n: null, erro: porque }); continue; }
    if (a.erros.length || b.erros.length) porque += ` erros: antigo ${a.erros.length}, novo ${b.erros.length}`;
    linhas.push({ w, estado: e[0], n: r.n, caixa: r.caixa, veredito, porque, tam: r.tam, bplAntigo: a.info.bpl, bplNovo: b.info.bpl });
    console.log(`${veredito.padEnd(8)} ${w} ${e[0].padEnd(28)} ${String(r.n).padStart(7)} pontos diferentes${r.caixa ? ' na caixa ' + r.caixa.join(',') : ''} (foto ${r.tam}) ${porque}`);
  }
  console.log(`\nVISUAL: ${total} comparações; ${iguais} idênticas ponto a ponto; ${esperadas} com diferença explicada por uma correção; ${ruins} fora do esperado`);
  fs.writeFileSync(path.join(__dirname, 'vis' + (filtro ? '-' + filtro : '') + '.json'), JSON.stringify(linhas, null, 1));
};
