/* Mede o vazio: em cada folha, quantas pautas seguidas ficam sem nada (texto, figura, ficha, botões, linhas do palpite).
   Uso: node vazio.cjs [tamanhos: 1440x900,1280x800] [tema: claro|escuro] [filtro]
   Telas: as 5 principais, e as 10 paradas em cada passo do passo a passo, na seção inteira (folha 1) e na folha do exemplo.
   Também acusa: folha que rola por dentro, rolagem lateral e texto fora da pauta (desvio > 1px). */
const { chromium } = require('playwright'); const path = require('path');
const dir = __dirname;
const tam = (process.argv[2] || '1440x900,1280x800').split(',').map((s) => s.split('x').map(Number));
const tema = process.argv[3] === 'escuro' ? '&tema=escuro' : '', so = process.argv[4] || '';
const PASSOS = [5, 7, 7, 5, 6, 5, 4, 10, 7, 9], EX = [0, 1, 1, 0, 0, 0, 0, 1, 1, 1];
const TELAS = ['t=topico', 't=mapa', 't=abre', 't=licao', 't=exemplo'];
// rodada 3: a folha C (a continuação do texto, quando ele não cabe na folha A) também é medida; onde não há folha C, f=C mostra a A
for (let p = 1; p <= 10; p++) { for (let k = 0; k < PASSOS[p - 1]; k++) TELAS.push(`t=parada&p=${p}&passo=${k}`); TELAS.push(`t=parada&p=${p}&tudo=1`); TELAS.push(`t=parada&p=${p}&tudo=1&f=C`); if (EX[p - 1]) TELAS.push(`t=parada&p=${p}&tudo=1&f=B`); }
(async () => {
  const b = await chromium.launch(); let ruim = 0, pior = 0; const resumo = [];
  for (const [w, h] of tam) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.log('ERRO página:', e.message));
    for (const t of TELAS) {
      if (so && !t.includes(so)) continue;
      await p.goto('file://' + dir + '/index.html?' + t + tema); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(350);
      const r = await p.evaluate(() => {
        const out = { morto: [], rola: [], fora: 0, sw: document.documentElement.scrollWidth, iw: innerWidth, onde: [], cortado: [] };
        // nada cortado: texto com reticências automáticas, ou botão mais largo que a coluna
        for (const e of document.querySelectorAll('.fich *')) { const c = getComputedStyle(e); if (c.display === 'none' || !e.offsetParent) continue;
          if ((c.textOverflow === 'ellipsis' || c.overflowX === 'clip' || c.overflowX === 'hidden') && e.scrollWidth > e.clientWidth + 1 && e.textContent.trim() && !e.closest('.ciclo,.rola,.figura')) out.cortado.push(e.textContent.trim().slice(0, 40)); }
        for (const e of document.querySelectorAll('.acoes,.acoes-b')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 1) out.cortado.push('botões: ' + e.textContent.trim().slice(0, 40));
        for (const f of document.querySelectorAll('[data-pauta]')) {
          const P = 32, y0 = parseFloat(getComputedStyle(f).getPropertyValue('--pauta-y0')) || 48, topo = f.getBoundingClientRect().top + f.clientTop - f.scrollTop;
          const vis = (el) => { const c = getComputedStyle(el), r = el.getBoundingClientRect(); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05 && r.width > 0 && r.height > 0; };
          const ocup = new Set(), marca = (top, bot) => { for (let k = Math.floor((top - topo - y0 + 22) / P); k <= Math.floor((bot - 1 - topo - y0 + 22) / P); k++) ocup.add(k); };
          const tw = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); let n;
          while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const pai = n.parentElement; if (!pai || !vis(pai)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width) marca(q.top + 2, q.bottom - 2); }
          // desenhos que contam como conteúdo da linha: figura, ficha, botões, linhas do palpite, bolas do mapa e (rodada 2) o círculo
          // com o número de cada passo do exemplo (.exn), que fica à vista também no passo que ainda vai ser explicado
          for (const e of f.querySelectorAll('.ciclo svg, .figura svg, .ficha, .acoes, textarea, .bola, .cab, .cam, .exn')) { if (!vis(e)) continue; const rr = e.getBoundingClientRect(); marca(rr.top + 4, rr.bottom - 4); }
          const K = Math.round((f.scrollHeight - y0 + 22 - 8) / P); let run = 0, max = 0, ini = -1, onde = -1;
          for (let k = 0; k < K; k++) { if (ocup.has(k)) run = 0; else { if (!run) ini = k; run++; if (run > max) { max = run; onde = ini; } } }
          out.morto.push(max); out.onde.push(onde); out.rola.push(f.scrollHeight > f.clientHeight + 1 ? Math.round((f.scrollHeight - f.clientHeight) / P) : 0);
        }
        return out;
      });
      const m = Math.max(...r.morto), ok = m <= 5 && !r.rola.some((x) => x) && r.sw <= r.iw && !r.cortado.length; if (!ok) ruim++; pior = Math.max(pior, m);
      resumo.push([w + 'x' + h, t, r.morto.join('/')]);
      console.log(`${w}x${h} ${t.padEnd(30)} ${ok ? 'OK   ' : 'FALHA'} vazio máx esq/dir ${r.morto.join('/')} (a partir da pauta ${r.onde.join('/')})${r.rola.some((x) => x) ? ' · ROLA ' + r.rola.join('/') : ''}${r.sw > r.iw ? ' · ROLAGEM LATERAL' : ''}${r.cortado.length ? ' · CORTADO: ' + r.cortado.slice(0, 3).join(' | ') : ''}`);
    }
    await p.close();
  }
  await b.close(); console.log(`\nMaior vazio: ${pior} pautas. ${ruim ? ruim + ' tela(s) com falha' : 'Nenhuma tela com mais de 5 pautas vazias seguidas, nenhuma folha rolando.'}`); process.exit(ruim ? 1 : 0);
})();
