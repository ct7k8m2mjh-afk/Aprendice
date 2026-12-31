#!/usr/bin/env node
/**
 * PROVA DO CAMALEÃO: ele está vivo, fala e olha para o aluno? Serve para qualquer corpo, 2D ou 3D.
 *   node ferramentas/revisao-cenas/prova-camaleao.cjs <pasta de saída> [M04.5-3] [M04.5?p=3]      (com o site de desenvolvimento aberto; P=porta)
 * 1. PELA IMAGEM (o que o aluno vê): fotografa a caixa dele 20 vezes por segundo e diz em que parte do tempo algo mudou.
 * 2. PELOS DADOS, se a cena exporta `pose(H, E)` com forma, vira, olhar, longe e cabeca: formas de boca e movimentos de cabeça por fala, e parte da
 *    fala com os olhos no aluno. Corpo que não exporta um deles recebe "sem dado": aí vale a folha de fotos, no olho.
 * 3. PARA O OLHO: boca-<n>.png (a boca no meio de cada som de cada fala, com o som escrito) e olhar.png (nos trechos em que ele tem de estar no aluno, e
 *    na hora da língua, em que tem de olhar para o número).
 * Sai com 1 se alguma medida ficar abaixo do limite.
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), P = require('./pagina.cjs');
const [, , saida, cena = 'M04.5-3', rota = 'M04.5?p=3'] = process.argv; if (!saida) { console.error('uso: prova-camaleao.cjs <pasta de saída> [cena] [rota]'); process.exit(2); }
const FIG = path.join(__dirname, '../../docs/revisao/mat/folhas/figuras/'), FPS = 20, LIMITE = { mexe: 99, olha: 90 };
/** as caixas, em px da figura, a partir do focinho (x) e do alto da mureta (y): o corpo inteiro sem o balão, e a cabeça */
const CORPO = [-126, -92, 142, 96], ROSTO = [-50, -88, 74, 86];
(async () => {
  const C = await import(FIG + cena + '.mjs'), T = await import(FIG + 'tempo.mjs'), L = C.linha, A = C.atuacao, H = C.alturas[0], est = (t) => T.estado(L, t).E, Pal = C.palco(H);
  fs.rmSync(path.join(saida, 'q'), { recursive: true, force: true }); fs.mkdirSync(path.join(saida, 'q'), { recursive: true });
  const b = await P.navegador(), nc = b.newContext.bind(b); b.newContext = (o) => nc({ ...o, deviceScaleFactor: 2 });
  const { p } = await P.abre(b, rota, [1440, 900], process.env.TEMA || 'claro'); await P.cenaPronta(p); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForTimeout(300);
  const M = await p.evaluate(() => { const s = [...document.querySelectorAll('.fo-figura svg')].sort((x, y) => y.getBoundingClientRect().width - x.getBoundingClientRect().width)[0], m = s.getScreenCTM(); return [m.a, m.e, m.f]; });
  const foto = async (t, [dx, dy, w, h]) => { await p.evaluate((x) => { window.__cena.ir(x); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t); const x = Pal.X(C.km(est(t))) + dx, y = Pal.BAR + dy; return p.screenshot({ clip: { x: M[1] + x * M[0], y: M[2] + y * M[0], width: w * M[0], height: h * M[0] } }); };
  // 1. pela imagem
  const n = Math.floor(L.dur * FPS); for (let i = 0; i <= n; i++) fs.writeFileSync(path.join(saida, 'q', String(i).padStart(5, '0') + '.png'), await foto(i / FPS, CORPO));
  const parado = JSON.parse(execFileSync('python3', ['-c', `
import sys,glob,json,numpy as np
from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'/*.png')); a=None; o=[]
for i,f in enumerate(F):
    b=np.asarray(Image.open(f).convert('RGB')).astype(int)
    if a is not None and a.shape==b.shape and (np.abs(a-b).max(2)>20).sum()<16: o.append(i)
    a=b
print(json.dumps(o))`, path.join(saida, 'q')], { maxBuffer: 1e8 }).toString());
  const mexe = 100 * (1 - parado.length / n), ruins = []; if (mexe < LIMITE.mexe) ruins.push('fica parado');
  console.log(`algo se mexe nele em ${mexe.toFixed(1)}% do tempo (mínimo ${LIMITE.mexe}%)${parado.length ? '; parado em ' + parado.slice(0, 12).map((i) => (i / FPS).toFixed(2) + ' s').join(', ') : ''}`);
  // 2. pelos dados
  const tem = C.pose ? C.pose(H, est(1)) : {}, F = A.map((m) => {
    const Q = []; for (let t = m.fala.ini; t < m.fala.fim; t += 1000 / 30) Q.push(C.pose ? C.pose(H, est(t / 1000)) : {});
    const dito = m.fala.sons.filter((s) => s.som !== 'fecha'); let formas = 'sem dado', olha = 'sem dado', cabeca = 'sem dado';
    if (tem.forma) { formas = 0; let a = ''; for (const s of m.fala.sons) { const f = JSON.stringify(C.pose(H, est((s.ini * 0.35 + s.fim * 0.65) / 1000)).forma); if (f !== a && s.som !== 'fecha') formas++; a = f; } if (formas < m.fala.silabas) ruins.push(`fala ${m.momento}: ${formas} formas para ${m.fala.silabas} sílabas`); }
    if (tem.olhar && 'vira' in tem) { olha = Math.round(100 * Q.filter((q) => q.vira >= 0.5 && Math.hypot(...q.olhar) < 0.3).length / Q.length); if (olha < LIMITE.olha) ruins.push(`fala ${m.momento}: olha para o aluno em ${olha}%`); }
    if ('cabeca' in tem) { cabeca = 0; let r = Q[0].cabeca, d = 0; for (const q of Q) { const v = q.cabeca - r; if (Math.abs(v) >= 2) { if (Math.sign(v) !== d) { cabeca++; d = Math.sign(v); } r = q.cabeca; } else if (Math.sign(v) === d) r = q.cabeca; } if (cabeca < 1) ruins.push(`fala ${m.momento}: a cabeça não se mexe`); }
    return { fala: m.fala.texto, silabas: m.fala.silabas, sons: dito.length, formas, 'olha %': olha, cabeca };
  });
  console.table(F);
  // 3. para o olho
  const folha = async (nome, L2, cols) => { const g = await b.newPage(); await g.setViewportSize({ width: cols * 190, height: 400 }); await g.setContent(`<body style="margin:0;background:#fff;font:600 15px sans-serif;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px">` + L2.map(([t, f]) => `<div><img style="width:100%" src="data:image/png;base64,${f.toString('base64')}"><div>${t}</div></div>`).join('')); await g.screenshot({ path: path.join(saida, nome), fullPage: true }); await g.close(); };
  for (const m of A) { const G = []; for (const s of m.fala.sons) { const w = m.fala.palavras.find((q) => s.ini >= q.ini - 1 && s.fim <= q.fim + 1); G.push([`${s.som}${w ? ' · ' + w.t : ''}`, await foto((s.ini * 0.35 + s.fim * 0.65) / 1000, ROSTO)]); } await folha(`boca-${m.momento}.png`, G, 8); }
  const O = []; for (const m of A) { O.push([`fala ${m.momento}: no ALUNO`, await foto((m.fala.ini + m.fala.fim) / 2000, ROSTO)]); for (const l of m.lingua) O.push([`língua no ${l.numero}: no NÚMERO`, await foto((l.ini + l.dispara) / 2000, ROSTO)]); } await folha('olhar.png', O, 5);
  await b.close(); fs.rmSync(path.join(saida, 'q'), { recursive: true, force: true });
  console.log(ruins.length ? 'PROVA DO CAMALEÃO: FALHOU — ' + ruins.join('; ') : 'PROVA DO CAMALEÃO: OK (falta o olho: boca-*.png e olhar.png)'); process.exit(ruins.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
