// contraste por amostragem: tira a página com o texto e sem o texto e mede o fundo real atrás de cada texto
const { chromium } = require('playwright'); const fs = require('fs');
const [W, tema] = [Number(process.argv[2] || 1440), process.argv[3] || 'claro'];
(async () => {
  const b = await chromium.launch(); const saida = [];
  const estados = [['a', null], ['b', null], ['c', 0], ['c', 1], ['c', 2], ['c', 3]];
  for (const [op, k] of estados) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await p.goto('http://localhost:8942/inicio/pro6.html?op=' + op + (tema === 'escuro' ? '#noite' : ''), { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    if (k != null) { await p.evaluate((k) => window.__cp.vai(k), k); await p.waitForTimeout(700); }
    const nome = `r/ct-${op}${k == null ? '' : k}-${W}-${tema}`;
    const itens = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('#op *')) { const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' '); if (!t || e.classList.contains('so-leitor')) continue; const cs = getComputedStyle(e); if (!e.getClientRects().length || e.closest('[hidden]') || e.closest('[inert]')) continue; let op = 1, some = false; for (let x = e; x && x.id !== 'op'; x = x.parentElement) { const c = getComputedStyle(x); op *= parseFloat(c.opacity); if (c.visibility === 'hidden') some = true; } if (some || op < .05) continue; const tn = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); const rg = document.createRange(); rg.setStartBefore(tn[0]); rg.setEndAfter(tn[tn.length - 1]); const r = rg.getClientRects()[0] || rg.getBoundingClientRect(); out.push({ t: t.slice(0, 28), c: e.className || e.tagName, cor: cs.color, fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight), op, x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, off: e.closest(':disabled') ? 1 : 0 }); } return out; });
    await p.addStyleTag({ content: '#op, #op * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; } #op svg text { fill: transparent !important; }' });
    await p.waitForTimeout(200);
    await p.screenshot({ path: nome + '.png', fullPage: true });
    saida.push({ op, k, img: nome + '.png', itens });
    await p.close();
  }
  fs.writeFileSync(`r/ct-${W}-${tema}.json`, JSON.stringify(saida));
  await b.close();
})();
