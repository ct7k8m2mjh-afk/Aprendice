// A10: peso da página do Início, antes (8996) e depois (8998). uso: node t38_peso.cjs parado|rolar|pulo antigo|novo [1440|1180]
const { chromium } = require('playwright');
const fs = require('fs');
const modo = process.argv[2] || 'parado', versao = process.argv[3] || 'novo', larg = +(process.argv[4] || 1440);
const URL = versao === 'novo' ? 'http://127.0.0.1:8998/index.html' : 'http://127.0.0.1:8996/index.html';
const R = {}; const diz = (k, v) => { R[k] = v; console.log(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v))); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(larg === 1180 ? { viewport: { width: 1180, height: 820 }, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const avisos = [], erros = [];
  page.on('console', (m) => { const t = m.text(); if (/Too many active WebGL/.test(t)) avisos.push(t); else if (m.type() === 'error' && !/Failed to load resource|GL Driver/.test(t)) erros.push(t.slice(0, 140)); });
  page.on('pageerror', (e) => erros.push('pageerror ' + String(e.message).slice(0, 140)));
  const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
  const metr = async () => { const m = {}; (await cdp.send('Performance.getMetrics')).metrics.forEach((x) => { m[x.name] = x.value; }); return m; };
  const parado = async () => { const reps = []; for (let i = 0; i < 3; i++) { const a = await metr(); await page.waitForTimeout(5000); const b = await metr(), dt = b.Timestamp - a.Timestamp; reps.push({ fioPct: +(100 * (b.TaskDuration - a.TaskDuration) / dt).toFixed(1), layoutsPorSeg: Math.round((b.LayoutCount - a.LayoutCount) / dt), estilosPorSeg: Math.round((b.RecalcStyleCount - a.RecalcStyleCount) / dt), heapMB: +(b.JSHeapUsedSize / 1048576).toFixed(1), documentos: b.Documents }); } const o = [...reps].sort((x, y) => x.fioPct - y.fioPct); return { mediana: o[1], tres: reps.map((r) => r.fioPct) }; };
  const telas = () => { const fr = page.frames().map((f) => f.url()); return { quadros: fr.length, telasDe1MB: fr.filter((u) => /\/inicio\/pro[\w-]*\.html/.test(u)).length, comparacoes: fr.filter((u) => /\/inicio-pro[\w-]*\.html/.test(u)).length }; };
  const pronto37 = () => page.waitForFunction(() => { try { const d = document.getElementById('op37-quadro').contentDocument.getElementById('depois'); return d.contentDocument.readyState === 'complete' && typeof d.contentWindow.__rota14 === 'function'; } catch (e) { return false; } }, null, { timeout: 120000 });
  const tresD = async (arq) => { await page.evaluate(() => scrollTo(0, 0)); await pronto37(); await page.waitForTimeout(3500);
    const k = await page.evaluate(() => { const q = document.getElementById('op37-quadro'), f = q.contentDocument.getElementById('depois'), d = f.contentDocument, s = f.getBoundingClientRect().width / f.offsetWidth, c = d.querySelector('canvas'); if (!c) return null; let gl = null; for (const t of ['webgl2', 'webgl']) { try { gl = c.getContext(t); } catch (e) {} if (gl) break; } const r = c.getBoundingClientRect(); return { perdido: gl ? gl.isContextLost() : null, yDoc: q.getBoundingClientRect().top + scrollY + f.getBoundingClientRect().top + r.top * s, x: q.getBoundingClientRect().left + f.getBoundingClientRect().left + r.left * s }; });
    if (!k) return 'sem canvas'; await page.evaluate((y) => scrollTo(0, Math.max(0, y - 380)), k.yDoc); await page.waitForTimeout(3000); const sy = await page.evaluate(() => scrollY);
    await page.screenshot({ path: __dirname + '/shots/' + arq, clip: { x: Math.max(0, k.x - 260), y: Math.max(0, k.yDoc - sy - 160), width: 760, height: 420 } }); return { contextoPerdido: k.perdido, foto: arq }; };
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await pronto37(); await page.waitForLoadState('load').catch(() => {}); await page.waitForTimeout(16000);
  if (modo === 'parado') { diz(`${versao} ${larg} parada no topo`, { ...(await parado()), ...telas() }); }
  if (modo === 'pulo') {
    // prova de que a página não se mexe quando um quadro esvazia: a janela encolhe em altura (a largura não muda), o quadro da 1ª proposta passa a estar "longe" e é esvaziado sem ninguém rolar
    await page.evaluate(() => { const s = document.getElementById('inicio-r36'); scrollTo(0, s.getBoundingClientRect().top + scrollY + 700); }); await page.waitForTimeout(9000);
    const foto = () => page.evaluate(() => ({ scrollY, alturaDaPagina: document.documentElement.scrollHeight, secoes: [...document.querySelectorAll('main > section')].slice(0, 8).map((s) => +(s.getBoundingClientRect().top + scrollY).toFixed(2)), q37: document.getElementById('op37-quadro').getBoundingClientRect().height, estado: window.__r38.estadoQuadros().slice(0, 4), src37: (() => { try { return document.getElementById('op37-quadro').contentWindow.location.href.replace(/^.*\//, ''); } catch (e) { return '?'; } })() }));
    const a = await foto(); await page.setViewportSize({ width: larg, height: 100 }); await page.waitForTimeout(2500); const b = await foto();
    diz('antes de esvaziar', a); diz('depois de esvaziar (sem rolar)', b);
    diz('pulo em px', { scrollY: b.scrollY - a.scrollY, alturaDaPagina: b.alturaDaPagina - a.alturaDaPagina, maiorDesvioDeSecao: Math.max(...a.secoes.map((v, i) => Math.abs(v - b.secoes[i]))), quadro37: b.q37 - a.q37, esvaziou: b.src37 === 'blank' || /about:blank/.test(b.src37) || b.estado[0].endsWith(':vazio') });
    await page.setViewportSize({ width: larg, height: larg === 1180 ? 820 : 900 }); await page.waitForTimeout(800);
    // volta à 1ª proposta: recarrega no mesmo endereço, a altura volta à de antes e a página não fica com sobra
    await page.evaluate(() => document.getElementById('inicio-r37').scrollIntoView()); await pronto37(); await page.waitForTimeout(9000); const c = await foto();
    diz('de volta à 1ª proposta', { estado: c.estado[0], src37: c.src37, quadro37: c.q37, igualAntes: c.q37 === a.q37, trava: await page.evaluate(() => { const f = document.getElementById('op37-quadro'); return [f.style.minHeight, f.style.maxHeight]; }) });
  }
  if (modo === 'rolar') {
    diz('3D da 1ª proposta ao abrir', await tresD(`peso-${versao}-${larg}-3d-ao-abrir.png`));
    const t0 = Date.now(); const ids = await page.evaluate(() => [...document.querySelectorAll('main > section')].filter((s) => !s.hidden).map((s, i) => { s.dataset.p = i; return i; }));
    let pico = 0; for (const i of ids) { if (Date.now() - t0 > 170000) { diz('parou antes do fim, na seção', i + ' de ' + ids.length); break; } await page.evaluate((i) => document.querySelector('[data-p="' + i + '"]').scrollIntoView(), i); await page.waitForTimeout(1300); pico = Math.max(pico, telas().telasDe1MB); }
    diz('desceu seção por seção', { secoes: ids.length, segundos: Math.round((Date.now() - t0) / 1000), picoDeTelasVivas: pico, avisosWebGL: avisos.length });
    await page.evaluate(() => scrollTo(0, 0)); await pronto37(); await page.waitForTimeout(8000);
    diz('de volta ao topo', { ...telas(), avisosWebGL: avisos.length });
    diz('3D da 1ª proposta depois de voltar', await tresD(`peso-${versao}-${larg}-3d-depois.png`));
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(4000);
    diz(`${versao} ${larg} parada no topo depois de rolar tudo`, { ...(await parado()), ...telas() });
  }
  diz('erros', erros.slice(0, 6));
  fs.writeFileSync(`${__dirname}/t38-peso-${modo}-${versao}-${larg}.json`, JSON.stringify(R, null, 1));
  await browser.close();
})().catch((e) => { console.log('FALHOU', String(e.stack || e).slice(0, 900)); process.exit(1); });
