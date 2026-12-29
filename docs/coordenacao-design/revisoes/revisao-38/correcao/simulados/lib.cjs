const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8999/';
const ARQ = { velho: 'simulados-mapa-r30.html', novo: 'simulados-mapa-r38.html' };
async function abre(browser, qual, { w = 1440, h = 900, query = '', init = null, reduz = false, rota = null, toque = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduz ? 'reduce' : 'no-preference', hasTouch: toque });
  const page = await ctx.newPage();
  const log = { pageerror: [], console: [], falhas: [], resp: [] };
  page.on('pageerror', (e) => log.pageerror.push(String(e && e.stack || e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error') log.console.push(m.text().slice(0, 200) + ' @' + (m.location().url || '')); });
  page.on('requestfailed', (r) => log.falhas.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) log.resp.push(r.status() + ' ' + r.url()); });
  if (init) await page.addInitScript(init);
  if (rota) await page.route('**/' + ARQ[qual] + '*', async (route) => { const r = await route.fetch(); let t = await r.text(); t = rota(t); await route.fulfill({ response: r, body: t }); });
  await page.goto(BASE + ARQ[qual] + '?inteira=1' + query, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.pronto === '1', null, { timeout: 20000 });
  await page.waitForTimeout(300);
  return { ctx, page, log };
}
const espera = async (page, extra = 150) => { await page.waitForFunction(() => !window.__mapa21.estado().voando, null, { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(extra); };
module.exports = { chromium, BASE, ARQ, abre, espera };
