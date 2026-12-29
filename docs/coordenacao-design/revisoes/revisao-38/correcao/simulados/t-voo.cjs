// S6: o voo do mapa ficou mais leve sem mudar o desenho?
// Parte 1 (igualdade): o relógio do voo é controlado por aqui (requestAnimationFrame e performance.now trocados antes de a página carregar),
//   as transições e animações do CSS ficam desligadas nos dois lados, e o mapa é fotografado nos mesmos instantes no arquivo antigo e no novo.
//   Compara ponto a ponto a foto e, letra a letra, a posição gravada em cada camada do mapa, em cada selo e em cada ponto.
// Parte 2 (peso): relógio de verdade; por voo, quadros desenhados em 900 ms, layouts, recálculos de estilo e tempo gasto (medidas do próprio navegador).
// Uso: NODE_PATH=$(npm root -g) node t-voo.cjs   (PARTE=1 ou PARTE=2 limita)
const { chromium, abre, espera } = require('./lib.cjs'); const { PNG } = require('pngjs');
const PARTE = process.env.PARTE || '12';
const relogio = () => { let agora = 5000, n = 0; const fila = new Map(); const now0 = performance.now.bind(performance), raf0 = window.requestAnimationFrame.bind(window), caf0 = window.cancelAnimationFrame.bind(window);
  window.__rel = { ligado: false };
  window.requestAnimationFrame = (f) => { if (!window.__rel.ligado) return raf0(f); n++; fila.set(1e9 + n, f); return 1e9 + n; };
  window.cancelAnimationFrame = (i) => { if (i >= 1e9) fila.delete(i); else caf0(i); };
  performance.now = () => (window.__rel.ligado ? agora : now0());
  window.__avanca = (ms) => { agora += ms; const fs = [...fila.values()]; fila.clear(); for (const f of fs) f(agora); return fila.size; }; };
const retrato = () => ({ voando: document.querySelector('#palco').classList.contains('voando'),
  camadas: [...document.querySelectorAll('#mapa g[transform]')].map((g) => g.getAttribute('transform') + '|' + (g.style.opacity || '')).join(' ; '),
  pinos: [...document.querySelector('#pinos').children].map((e) => `${e.dataset.k || e.className}:${e.style.transform}:${e.classList.contains('fora') ? 'fora' : ''}`).join(' ; '),
  foco: document.activeElement === document.body ? 'body' : (document.activeElement.dataset.k || document.activeElement.id) + (document.activeElement.matches(':focus-visible') ? ' com anel' : ''),
  sobe: [...document.querySelectorAll('.sobe')].map((e) => e.dataset.uf + (e.tagName === 'path' ? ':' + getComputedStyle(e).transform : '')).join(','),
  s: document.querySelector('#mapa').style.getPropertyValue('--s') });
const pontoDoEstado = (page, uf) => page.evaluate((uf) => { const p = document.querySelector(`.uf[data-uf="${uf}"]`), r = p.getBoundingClientRect();
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12; if (document.elementFromPoint(x, y) === p) return [x, y]; } return null; }, uf);
const difere = (a, b) => { const A = PNG.sync.read(a), B = PNG.sync.read(b); if (A.width !== B.width || A.height !== B.height) return -1; let n = 0; for (let i = 0; i < A.data.length; i += 4) if (A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2]) n++; return n; };

async function filme(b, qual, w, h) { const { page, ctx, log } = await abre(b, qual, { w, h, init: relogio }); const quadros = [];
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' }); await page.mouse.move(1, 1); await page.waitForTimeout(200);
  // o navegador redesenha um ladrilho do mapa com até 3 níveis de diferença de uma vez para outra, no mesmo arquivo (medido em e8.cjs): cada quadro é fotografado 3 vezes, com uma repintura entre elas
  const repinta = () => page.evaluate(() => new Promise((ok) => { const b = document.body; b.style.opacity = '0.999'; setTimeout(() => { b.style.opacity = ''; setTimeout(ok, 40); }, 40); }));
  const tira = async (nome) => { await page.waitForTimeout(40); const r = await page.evaluate(retrato), fs3 = []; for (let i = 0; i < 3; i++) { if (i) await repinta(); fs3.push(await page.screenshot({ animations: 'allow', caret: 'hide' })); } quadros.push({ nome, r, fs3 }); };
  const clica = async (sel, txt) => { const xy = await page.evaluate(([sel, txt]) => { const e = [...document.querySelectorAll(sel)].find((p) => !txt || p.textContent.includes(txt)), r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, txt]); await page.mouse.click(xy[0], xy[1]); await page.mouse.move(1, 1); };
  const voo = async (nome, comeca, instantes, noMeio) => { await page.evaluate(() => { window.__rel.ligado = true; }); await comeca(); let t = 0;
    for (const alvo of instantes) { await page.evaluate((d) => window.__avanca(d), alvo - t); t = alvo; if (noMeio) await noMeio(alvo); await tira(`${nome} · ${alvo} ms`); }
    await page.evaluate(() => { window.__avanca(100); window.__avanca(100); window.__rel.ligado = false; }); await page.mouse.move(1, 1); await espera(page, 200); await tira(`${nome} · chegou`); };
  const T = [0, 150, 300, 450, 600, 750, 899, 900];
  await voo('Brasil → SP (selo)', () => clica('.selo[data-uf="SP"]'), T);
  await voo('SP → região de Campinas', () => clica('.pino.grupo', 'Campinas'), T);
  await voo('região → SP (seta do título)', () => clica('#t-volta'), T);
  await voo('SP → Brasil (seta do título)', () => clica('#t-volta'), T);
  // com o mouse em cima de um estado no meio do voo (o estado levantado usa a escala do mapa)
  await voo('Brasil → MG com o mouse sobre um estado', () => clica('.selo[data-uf="MG"]'), T, async (t) => { if (t === 300) { const xy = await pontoDoEstado(page, 'GO') || await pontoDoEstado(page, 'MG'); await page.mouse.move(xy[0], xy[1]); await page.waitForTimeout(60); } if (t === 750) { await page.mouse.move(1, 1); await page.waitForTimeout(60); } });
  await voo('MG → Brasil, o mouse entra num estado no quadro 450', () => clica('#t-volta'), T, async (t) => { if (t === 450) { const xy = await pontoDoEstado(page, 'MG'); await page.mouse.move(xy[0], xy[1]); await page.waitForTimeout(60); } });
  // voo interrompido por outro voo
  await voo('Brasil → PR interrompido aos 300 ms por voltar', () => clica('.selo[data-uf="PR"]'), [0, 150, 300, 450, 600, 900, 1200], async (t) => { if (t === 300) await page.evaluate(() => window.__mapa21.brasil()); });
  const erros = log.pageerror.concat(log.console); await ctx.close(); return { quadros, erros }; }

async function peso(b, qual) { const { page, ctx } = await abre(b, qual, { init: () => { window.__q = 0; const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { if (n === 'transform' && this.id === 'g-topo') window.__q++; return sa.call(this, n, v); }; } });
  const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable'); const met = async () => { const { metrics } = await cdp.send('Performance.getMetrics'); const o = {}; for (const m of metrics) o[m.name] = m.value; return o; };
  await page.mouse.move(1, 1); await page.waitForTimeout(400);
  const parado = await page.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); const f = (t) => { n++; if (t - t0 < 900) requestAnimationFrame(f); else ok(n); }; requestAnimationFrame(f); }));
  const mede = async (faz) => { await page.evaluate(() => { window.__q = 0; }); const a = await met(); await faz(); await page.waitForFunction(() => !document.querySelector('#palco').classList.contains('voando'), null, { timeout: 5000 }); const c = await met(); const q = await page.evaluate(() => window.__q); await page.waitForTimeout(500);
    return { quadros: q, layouts: c.LayoutCount - a.LayoutCount, estilos: c.RecalcStyleCount - a.RecalcStyleCount, msLayout: (c.LayoutDuration - a.LayoutDuration) * 1000, msEstilo: (c.RecalcStyleDuration - a.RecalcStyleDuration) * 1000, msScript: (c.ScriptDuration - a.ScriptDuration) * 1000 }; };
  const ida = await mede(() => page.evaluate(() => document.querySelector('.selo[data-uf="SP"]').click())); const volta = await mede(() => page.evaluate(() => document.querySelector('#t-volta').click()));
  await ctx.close(); return { parado, ida, volta }; }

(async () => {
  const b = await chromium.launch(); let falha = 0;
  if (PARTE.includes('1')) for (const [w, h] of [[1440, 900], [1280, 800]]) { const v = await filme(b, 'velho', w, h), n = await filme(b, 'novo', w, h); let iguais = 0, primeira = 0, difs = 0, focos = 0; const ruins = [];
    for (let i = 0; i < v.quadros.length; i++) { const a = v.quadros[i], c = n.quadros[i]; let px = -2; for (let x = 0; x < 3 && px !== 0; x++) for (let y = 0; y < 3; y++) { const d = difere(a.fs3[x], c.fs3[y]); if (px < 0 || d < px) px = d; if (d === 0) { if (!x && !y) primeira++; break; } } if (a.r.foco !== c.r.foco) focos++; /* o foco muda de propósito (S9): no novo vai para o ponto, sem anel */ const campos = ['voando', 'camadas', 'pinos', 'sobe'].filter((k) => a.r[k] !== c.r[k]); if (a.r.sobe && a.r.s !== c.r.s) campos.push('--s');
      if (px === 0 && !campos.length) iguais++; else { difs++; if (difs < 3) { require('fs').writeFileSync(`fotos/voo-${w}-${i}-antigo.png`, a.fs3[0]); require('fs').writeFileSync(`fotos/voo-${w}-${i}-novo.png`, c.fs3[0]); } ruins.push(`${a.nome}: ${px} pontos diferentes; campos diferentes: ${campos.join(', ') || 'nenhum'}`); } }
    const fim = ['voando', 'camadas', 'pinos', 's'].every((k) => v.quadros[v.quadros.length - 1].r[k] === n.quadros[n.quadros.length - 1].r[k]);
    console.log(`IGUALDADE ${w} px: ${v.quadros.length} quadros de 7 voos, nos mesmos instantes; idênticos (foto ponto a ponto + posições gravadas) ${iguais}, dos quais ${primeira} já na 1ª foto e ${iguais - primeira} numa das 3; diferentes ${difs}; --s igual no fim: ${fim}; quadros com estado levantado: ${v.quadros.filter((q) => q.r.sobe).length}; quadros em que só o foco (invisível, sem anel) está em outro lugar: ${focos}; erros: antigo ${v.erros.length}, novo ${n.erros.length}`);
    for (const r of ruins) console.log('   ' + r); if (difs || !fim) falha++; }
  if (PARTE.includes('2')) { const R = { velho: [], novo: [] };
    for (let i = 0; i < 3; i++) for (const qual of ['velho', 'novo']) R[qual].push(await peso(b, qual));
    const f = (x) => x.toFixed(1), linha = (r, k) => `${r[k].quadros} quadros, ${r[k].layouts} layouts, ${r[k].estilos} recálculos de estilo, layout ${f(r[k].msLayout)} ms + estilo ${f(r[k].msEstilo)} ms + programa ${f(r[k].msScript)} ms`;
    for (const qual of ['velho', 'novo']) { console.log(`PESO ${qual === 'velho' ? 'antigo' : 'novo'} (1440 px, 3 rodadas, voo de 900 ms):`); R[qual].forEach((r, i) => console.log(`   rodada ${i + 1}: parado ${r.parado} quadros em 900 ms | ida ao selo de SP: ${linha(r, 'ida')} | volta ao Brasil: ${linha(r, 'volta')}`)); }
    const med = (qual, k, c) => R[qual].map((r) => r[k][c]).sort((a, b) => a - b)[1];
    console.log(`MEDIANAS  ida: quadros ${med('velho', 'ida', 'quadros')} → ${med('novo', 'ida', 'quadros')}, layouts ${med('velho', 'ida', 'layouts')} → ${med('novo', 'ida', 'layouts')}, ms de layout+estilo ${f(med('velho', 'ida', 'msLayout') + med('velho', 'ida', 'msEstilo'))} → ${f(med('novo', 'ida', 'msLayout') + med('novo', 'ida', 'msEstilo'))} | volta: quadros ${med('velho', 'volta', 'quadros')} → ${med('novo', 'volta', 'quadros')}, layouts ${med('velho', 'volta', 'layouts')} → ${med('novo', 'volta', 'layouts')}, ms de layout+estilo ${f(med('velho', 'volta', 'msLayout') + med('velho', 'volta', 'msEstilo'))} → ${f(med('novo', 'volta', 'msLayout') + med('novo', 'volta', 'msEstilo'))}`); }
  await b.close(); process.exitCode = falha ? 1 : 0;
})();
