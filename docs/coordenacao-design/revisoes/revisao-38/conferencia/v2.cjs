// conferência própria: Simulados, toque (sem :active; ingresso recriado; voo descarta toque)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const U = 'http://127.0.0.1:8999/simulados-mapa-r30.html?inteira=1';
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true }); const p = await c.newPage(); await p.goto(U); await p.waitForTimeout(2500);
  // regras :active e :hover fora de (hover:hover)
  console.log(await p.evaluate(() => { const at = [], hf = []; const anda = (rs, emHover) => { for (const r of rs) { if (r.cssRules && r.media) anda(r.cssRules, emHover || /hover:\s*hover/.test(r.media.mediaText)); else if (r.selectorText) { if (/:active/.test(r.selectorText)) at.push(r.selectorText); if (/:hover/.test(r.selectorText) && !emHover) hf.push(r.selectorText); } } }; for (const s of document.styleSheets) { try { anda(s.cssRules, false); } catch (e) {} } return JSON.stringify({ ativos: at, hoverFora: hf.length }); }));
  // G3: o ingresso é o mesmo nó depois do toque?
  const r = await p.evaluate(async () => { const bs = [...document.querySelectorAll('.r-bi')]; const alvo = bs.find((x) => x.getAttribute('aria-checked') !== 'true') || bs[1]; alvo.__marca = 1; const rot = alvo.textContent.replace(/\s+/g, ' ').trim().slice(0, 30); alvo.click(); await new Promise((ok) => setTimeout(ok, 120)); const depois = [...document.querySelectorAll('.r-bi')]; return { n: bs.length, rot, mesmoNo: depois.some((x) => x.__marca === 1), tr: getComputedStyle(depois[0]).transition.slice(0, 90) }; });
  console.log('G3', JSON.stringify(r));
  // M3: toque na seta do cartão durante o voo
  const est = () => p.evaluate(() => { const e = window.__mapa21.estado(); return 'uf=' + e.uf + ' prova=' + e.prova; });
  await p.evaluate(() => scrollTo(0, 0)); const q = await p.locator('.selo[data-uf="SP"]').boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(250);
  const v = await p.locator('#c-volta').boundingBox(); console.log('M3 a 250 ms', await est(), 'seta do cartão visível', !!v); if (v) { await p.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2); await p.waitForTimeout(1500); console.log('M3 depois do toque na seta do cartão durante o voo', await est()); }
  // M4: altura do cartão ao trocar de ano na UEA
  await p.evaluate(() => window.__mapa21.prova('UEA')); await p.waitForTimeout(1600); const h = []; for (const a of ['2025', '2024']) { await p.locator(`[data-ano="${a}"]`).click(); await p.waitForTimeout(400); h.push(a + ': cartão ' + Math.round((await p.locator('#cartao').boundingBox()).height) + ' px, Começar em y=' + Math.round((await p.locator('#c-ir').boundingBox()).y)); } console.log('M4', h.join(' | '));
  await b.close();
})();
