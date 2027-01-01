/* Confere se o texto senta na pauta. Uso: node confere-pauta.cjs <pasta do modelo> [tolerancia_px]
   Contrato do protótipo:
   - cada folha pautada tem o atributo data-pauta e as variáveis CSS --pauta (passo, em px) e --pauta-y0 (distância, em px, do topo
     da folha até a 1.ª linha); as linhas ficam em y = topo + y0 + k × pauta;
   - telas: index.html?t=topico|mapa|abre|licao|exemplo  e  &tema=escuro;
   - fica fora da conferência só o que estiver dentro de [data-livre] (controles: botões, abas, campos) ou de [data-frac] (fração empilhada). */
const { chromium } = require('playwright');
const path = require('path');
const dir = path.resolve(process.argv[2] || '.'); const tol = +(process.argv[3] || 1);
const TELAS = ['topico', 'mapa', 'abre', 'licao', 'exemplo'];
(async () => {
  const b = await chromium.launch(); let ruim = 0;
  for (const [w, h] of [[1440, 900], [1280, 800], [1366, 657]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    for (const t of TELAS) {
      await p.goto('file://' + dir + '/index.html?t=' + t); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
      const r = await p.evaluate((tol) => {
        const out = { folhas: 0, textos: 0, livres: 0, fora: [], max: 0, sw: document.documentElement.scrollWidth, iw: innerWidth };
        for (const f of document.querySelectorAll('[data-pauta]')) {
          const cs = getComputedStyle(f); const P = parseFloat(cs.getPropertyValue('--pauta')); const y0 = parseFloat(cs.getPropertyValue('--pauta-y0')) || P;
          if (!P) { out.fora.push({ erro: 'folha sem --pauta', el: f.className }); continue; }
          out.folhas++; const topo = f.getBoundingClientRect().top + f.clientTop - f.scrollTop * 0;
          const desvio = (y) => { const k = (y - topo - y0) / P; return Math.abs(k - Math.round(k)) * P; };
          const visivel = (el) => { const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05 && r.width > 0 && r.height > 0; };
          const tw = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); const nos = []; let n;
          while ((n = tw.nextNode())) nos.push(n);
          for (const no of nos) {
            const txt = no.nodeValue; if (!txt.trim()) continue; const pai = no.parentElement; if (!pai || !visivel(pai)) continue;
            if (pai.closest('[data-pauta]') !== f) continue;
            if (pai.closest('[data-livre]')) { out.livres++; continue; } if (pai.closest('[data-frac]')) continue;
            let y;
            const svgT = pai.closest('text');
            if (svgT) { try { const pt = svgT.getStartPositionOfChar(0).matrixTransform(svgT.getScreenCTM()); y = pt.y; } catch (e) { continue; } }
            else {
              const i = txt.search(/\S/); const resto = no.splitText(i); const s = document.createElement('span');
              s.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;padding:0;margin:0;border:0'; pai.insertBefore(s, resto);
              y = s.getBoundingClientRect().bottom; s.remove(); pai.normalize();
              const lh = parseFloat(getComputedStyle(pai).lineHeight); const linhas = pai.getClientRects().length;
              if (lh && linhas > 1) { const m = lh / P; if (Math.abs(m - Math.round(m)) * P > 0.5) out.fora.push({ erro: 'altura de linha ' + lh + 'px não é múltiplo da pauta ' + P, txt: txt.trim().slice(0, 40) }); }
            }
            out.textos++; const d = desvio(y); if (d > out.max) out.max = d;
            if (d > tol) out.fora.push({ d: +d.toFixed(1), txt: txt.trim().slice(0, 40), el: (svgT ? 'svg ' : '') + pai.tagName.toLowerCase() + '.' + String(pai.className.baseVal ?? pai.className).split(' ')[0] });
          }
        }
        return out;
      }, tol);
      const ok = r.folhas > 0 && !r.fora.length && r.sw <= r.iw; if (!ok) ruim++;
      console.log(`${w}x${h} ${t.padEnd(8)} ${ok ? 'OK  ' : 'FALHA'} folhas ${r.folhas} · textos ${r.textos} (livres ${r.livres}) · desvio máx ${r.max.toFixed(2)}px${r.sw > r.iw ? ' · ROLAGEM LATERAL ' + r.sw : ''}`);
      for (const x of r.fora.slice(0, 8)) console.log('     ', JSON.stringify(x));
    }
    await p.close();
  }
  await b.close(); console.log(ruim ? `\n${ruim} tela(s) com falha` : '\nTudo na pauta.'); process.exit(ruim ? 1 : 0);
})();
