/**
 * O que mudou de tamanho no caderno? Abre cada página em dois sites (o que está no ar e a proposta), casa os textos um a um e lista toda
 * diferença de tamanho na tela (px, já com o zoom e a escala do desenho). `FORA=h1` separa o que podia mudar.
 *   A=http://127.0.0.1:4886 B=http://127.0.0.1:4885 FORA=h1 node ferramentas/visual/compara_letras.cjs 1440x900 [claro|escuro]
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const DOCS = path.join(__dirname, '../../docs/revisao/mat'), S = [process.env.A, process.env.B], FORA = process.env.FORA || 'h1', [w, h] = (process.argv[2] || '1440x900').split('x').map(Number);
const EST = JSON.parse(JSON.parse(fs.readFileSync(path.join(__dirname, '../revisao-cenas/aluno-exemplo.json')))['aprendice.v1']);
const ls = (d) => fs.readdirSync(path.join(DOCS, d)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)), ler = (d, id) => JSON.parse(fs.readFileSync(path.join(DOCS, d, id + '.json')));
const L = []; for (const id of ls('licoes')) for (const q of ['', ...ler('licoes', id).blocos.map((_, i) => 's' + (i + 1)), 'confira', 'vespera']) L.push([id, q]);
for (const id of ls('folhas')) ler('folhas', id).folhas.forEach((_, i) => L.push([id, String(i + 1)]));
const mede = (fora) => { const o = [], w = document.createTreeWalker(document.querySelector('.fo-fich'), 4); for (let k; (k = w.nextNode());) { const e = k.parentElement, t = k.data.replace(/\u00A0/g, ' ').trim(); if (!t || e.closest('.sr,title,desc,style')) continue; const m = e instanceof SVGElement ? e.getScreenCTM() : null; o.push([t.slice(0, 24), Math.round(parseFloat(getComputedStyle(e).fontSize) * (m ? Math.hypot(m.a, m.b) : e.currentCSSZoom || 1) * 10) / 10, !!e.closest(fora)]); } return o; };
(async () => {
  const b = await chromium.launch(), N = L.length, dif = [], tit = []; let textos = 0;
  await Promise.all([1, 2, 3, 4].map(async () => {
    const P = await Promise.all(S.map(async (s) => { const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.routeWebSocket(() => true, () => {});
      await p.addInitScript((v) => localStorage.setItem('aprendice.v1', v), JSON.stringify({ ...EST, pref: { ...EST.pref, tema: process.argv[3] || 'claro' } }));
      await p.route('**/conteudo/mat/revisao/{folhas,licoes}/*.json', (r) => { const m = /(folhas|licoes)\/([^/]+)\.json/.exec(r.request().url()), f = path.join(DOCS, m[1], m[2] + '.json'); return fs.existsSync(f) ? r.fulfill({ contentType: 'application/json', body: fs.readFileSync(f, 'utf8') }) : r.continue(); });
      await p.goto(`${s}/#/m/mat/geral/G01?p=1`); await p.waitForSelector('.fo-fich', { timeout: 40000 }); await p.waitForFunction(() => !document.querySelector('.abertura')); await p.evaluate(() => document.fonts.ready); return p; }));
    while (L.length) { const [id, q] = L.shift();
      const vai = (espera) => Promise.all(P.map(async (p, i) => { if (!espera) await p.goto(`${S[i]}/#/m/mat/geral/${id}${q ? '?p=' + q : ''}`); await p.waitForTimeout(espera || 260); return p.evaluate(mede, FORA); }));
      // o que podia mudar (FORA) é comparado à parte: pode até ter outro número de pedaços (o título em duas letras)
      const resto = (a) => a.filter((x) => !x[2]), fora = (a) => a.filter((x) => x[2]).map((x) => x[1]);
      const iguais = (A, Z) => { const a = resto(A), z = resto(Z); return a.length === z.length && a.every((x, i) => x[0] === z[i][0] && Math.abs(x[1] - z[i][1]) <= 0.11); };
      let [a, z] = await vai(0), antes = ''; // ainda carregando: mede até dar duas vezes o mesmo, e, se os dois sites diferem, espera mais
      for (let v = 0; v < 14; v++) { const agora = JSON.stringify([a, z]); if (agora === antes && (iguais(a, z) || v > 9)) break; antes = agora; [a, z] = await vai(iguais(a, z) ? 110 : 400); }
      if (fora(a).length && fora(z).length) tit.push([Math.max(...fora(a)), Math.max(...fora(z)), id, q]); a = resto(a); z = resto(z); textos += a.length; if (a.length !== z.length) { dif.push(`${id} ${q}: ${a.length} textos no ar, ${z.length} na proposta`); continue; }
      a.forEach((x, i) => { const y = z[i]; if (x[0] !== y[0]) dif.push(`${id} ${q}: texto "${x[0]}" virou "${y[0]}"`); else if (Math.abs(x[1] - y[1]) > 0.11) dif.push(`${id} ${q}: "${x[0]}" ${x[1]} → ${y[1]}`); }); }
  }));
  const f = (i) => { const v = tit.map((t) => t[i]).sort((a, b) => a - b); return `${v[0]} a ${v.at(-1)}`; };
  console.log(`${w}x${h}: ${N} páginas, ${textos} textos · títulos: ${tit.length}, de ${f(0)} px para ${f(1)} px (menores que antes: ${tit.filter((t) => t[1] <= t[0]).length}) · outras diferenças: ${dif.length}`);
  dif.slice(0, 25).forEach((d) => console.log('  ', d)); await b.close();
})();
