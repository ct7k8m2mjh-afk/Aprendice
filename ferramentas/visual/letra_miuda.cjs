/**
 * Mede a letra que o aluno vê de verdade (px na tela, já com o zoom do caderno e a escala do desenho) em todas as páginas do
 * caderno de Matemática e lista o que fica abaixo do limite, por tipo de texto.
 *   SITE=http://127.0.0.1:4890/ LIM=12 node ferramentas/visual/letra_miuda.cjs 1440x900   (cerca de 1 min por tela)
 * O resultado inteiro vai para /tmp/letra-miuda-<tela>.json: [página, folha, px, classe, fig|txt, quantos, exemplos].
 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../docs/revisao/mat'), U = process.env.SITE || 'http://127.0.0.1:4890/', LIM = +(process.env.LIM || 12);
const [w, h] = (process.argv[2] || '1366x657').split('x').map(Number);
const ler = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), ls = (d) => fs.readdirSync(path.join(R, d)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const pg = [];
for (const id of ls('licoes')) { const n = ler(path.join(R, 'licoes', id + '.json')).blocos.length; pg.push([id, '']); for (let i = 1; i <= n; i++) pg.push([id, 's' + i]); }
for (const id of ls('folhas')) { const n = ler(path.join(R, 'folhas', id + '.json')).folhas.length; for (let i = 0; i < n; i++) pg.push([id, i ? String(i + 1) : '']); }
(async () => {
  const b = await chromium.launch(); const out = []; let k = 0;
  await Promise.all(Array.from({ length: 5 }, async () => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await c.addInitScript(() => localStorage.setItem('aprendice.v1', JSON.stringify({ versao: 8, perfil: { nome: 'Teste', email: 't@t.com', provasAlvo: ['enem'], meta: 50, criadoEm: 1 }, pref: { tema: 'claro', menuFechado: false, ultimaMateria: null }, materias: {} })));
    const p = await c.newPage();
    while (k < pg.length) {
      const [id, q] = pg[k++];
      await p.goto(`${U}#/m/mat/geral/${id}${q ? '?p=' + q : ''}`); await p.waitForSelector('.fo-fich', { timeout: 15000 }).catch(() => {});
      await p.evaluate(() => document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 90))));
      const r = await p.evaluate((LIM) => {
        const f = document.querySelector('.fo-fich'); if (!f) return null; const o = {};
        const it = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        for (let n; (n = it.nextNode());) {
          const t = n.data.trim(), e = n.parentElement; if (!t || e.closest('.sr,.fo-dica,title,desc,style,mjx-assistive-mml')) continue;
          const s = getComputedStyle(e); if (s.visibility === 'hidden') continue; let op = 1; for (let x = e; x && x !== f; x = x.parentElement) op *= +getComputedStyle(x).opacity; if (op < .1) continue;
          const g = document.createRange(); g.selectNodeContents(n); if (!g.getBoundingClientRect().width) continue;
          let px = parseFloat(s.fontSize); if (e instanceof SVGElement) { const m = e.getScreenCTM(); px *= Math.hypot(m.a, m.b); } else px *= e.currentCSSZoom || 1;
          if (px < LIM) { const c = (e.className.baseVal ?? e.className ?? '') || e.closest('[class]')?.getAttribute('class'); const kk = px.toFixed(1) + '|' + c + '|' + (e.closest('.fo-figura') ? 'fig' : 'txt'); (o[kk] ||= []).push(t.slice(0, 22)); }
        }
        return o;
      }, LIM);
      if (!r) { console.log('SEM', id, q); continue; }
      for (const [kk, v] of Object.entries(r)) out.push([id, q, ...kk.split('|'), v.length, v.slice(0, 4).join(' ; ')]);
    }
    await c.close();
  }));
  await b.close(); fs.writeFileSync(`/tmp/letra-miuda-${w}x${h}.json`, JSON.stringify(out));
  const g = {}; for (const [id, q, px, cl, on, n, ex] of out) { const z = (g[cl + '|' + on] ||= { n: 0, pag: new Set(), min: 99, ex }); z.n += n; z.pag.add(id + (q ? '-' + q : '')); if (+px < z.min) { z.min = +px; z.ex = ex; } }
  console.log(w + 'x' + h, pg.length, 'páginas'); for (const [kk, z] of Object.entries(g).sort((a, b) => a[1].min - b[1].min)) console.log(z.min, kk, z.n, 'textos em', z.pag.size, 'páginas', [...z.pag].slice(0, 6).join(','), '::', z.ex);
})();
