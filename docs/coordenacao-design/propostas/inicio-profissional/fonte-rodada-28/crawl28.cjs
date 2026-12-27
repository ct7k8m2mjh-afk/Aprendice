/* Rodada 28: clica de verdade em cada botão visível da tela e anota para onde foi.
   Uso: node crawl28.cjs <url> <saida.json> [largura] [arquivo de preparo] */
const { chromium } = require('playwright');
const fs = require('fs');
const [URL, SAIDA, LARG, PREP] = process.argv.slice(2);
const L = +(LARG || 1440);
const prep = PREP ? fs.readFileSync(PREP, 'utf8') : '';
const SEL = 'a, button, [role=button], [role=tab], input, select, textarea, [data-vai], .pf.res';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: L, height: 900 } });
  const abre = async () => {
    const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 160)); });
    p.on('requestfailed', (r) => erros.push('pedido falhou: ' + r.url().slice(0, 120)));
    await p.goto(URL); await p.waitForTimeout(2600);
    if (prep) { await p.evaluate(prep); await p.waitForTimeout(900); }
    return [p, erros];
  };
  const lista = (p) => p.evaluate((SEL) => {
    const vis = (x) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return false; for (let y = x; y; y = y.parentElement) { if (y.hidden || (y.getAttribute('aria-hidden') === 'true' && y !== x) || y.inert) return false; } return true; };
    const nome = (x) => (x.getAttribute('aria-label') || x.innerText || x.value || x.getAttribute('placeholder') || x.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    return [...document.querySelectorAll(SEL)].map((x, i) => (vis(x) ? { i, tag: x.tagName.toLowerCase(), nome: nome(x), cls: x.className.toString().slice(0, 40), desligado: !!x.disabled || x.getAttribute('aria-disabled') === 'true' } : null)).filter(Boolean);
  }, SEL);
  const foto = (p) => p.evaluate(() => ({ rota: window.__rota14 ? window.__rota14() : '?', t28: (document.querySelector('.t28 .t28-h') || {}).innerText || '', de: (document.querySelector('.t28 .t28-de') || {}).innerText || '', end: (document.querySelector('.t28 .t28-end b') || {}).innerText || '',
    txt: document.body.innerText.replace(/\s+/g, ' ').length, dlg: [...document.querySelectorAll('[role=dialog]:not([hidden])')].map((x) => x.getAttribute('aria-label') || 'diálogo').join(','), marc: document.querySelectorAll('[aria-pressed=true], [aria-selected=true], [aria-expanded=true]').length,
    foco: (document.activeElement && (document.activeElement.id || document.activeElement.className.toString().split(' ')[0])) || '', rola: Math.round(scrollY), lat: document.documentElement.scrollWidth > innerWidth + 1, tema: document.documentElement.dataset.tema || document.documentElement.className.match(/escuro/) ? 'e' : 'c', menu: !!document.querySelector('.casca.recolhida, .lado.recolhido, html.trilho'), html: document.querySelector('.conteudo-wrap, main').innerHTML.length }));
  let [p0] = await abre(); const itens = await lista(p0); await p0.close();
  const saida = []; let k = 0;
  const um = async () => {
    while (k < itens.length) {
      const it = itens[k++]; const r = { ...it };
      if (it.desligado) { r.efeito = 'desligado (não clica)'; saida.push(r); continue; }
      const [p, erros] = await abre(); const pops = []; ctx.on('page', (n) => { if (n !== p && /^https?:/.test(n.url()) && !n.url().startsWith('http://127.0.0.1')) pops.push(n.url()); });
      try {
        const h = (await p.$$(SEL))[it.i]; if (!h) throw new Error('sumiu ao recarregar');
        await h.evaluate((x) => x.scrollIntoView({ block: 'center', inline: 'center' })); await p.waitForTimeout(300);
        const a = await foto(p);
        const c = await h.evaluate((x) => { const q = x.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, t = document.elementFromPoint(cx, cy); return { cx, cy, livre: !!t && (t === x || x.contains(t) || t.contains(x)) }; });
        if (c.livre) await p.mouse.click(c.cx, c.cy); else { r.coberto = true; await h.evaluate((x) => x.click()); }
        await p.waitForTimeout(1000);
        const d = await foto(p);
        r.efeito = d.t28 ? `DESTINO: ${d.t28} [${d.end}] (${d.de})` : d.rota !== a.rota ? 'rota ' + d.rota + ' SEM TELA' : d.dlg !== a.dlg ? 'abre: ' + (d.dlg || 'fecha') : d.html !== a.html || d.marc !== a.marc || d.txt !== a.txt ? 'muda na própria tela' : Math.abs(d.rola - a.rola) > 30 ? 'rola a tela' : d.foco !== a.foco ? 'só o foco: ' + d.foco : 'NADA MUDOU';
        if (d.lat) r.lateral = true;
        if (pops.length) r.novaAba = pops;
      } catch (e) { r.efeito = 'ERRO: ' + String(e).slice(0, 160); }
      if (erros.length) r.erros = erros;
      saida.push(r); await p.close();
    }
  };
  await Promise.all([um(), um(), um(), um()]);
  saida.sort((x, y) => x.i - y.i);
  fs.writeFileSync(SAIDA, JSON.stringify(saida, null, 1));
  for (const r of saida) console.log(String(r.i).padStart(3), (r.tag + ' ' + r.nome).slice(0, 46).padEnd(46), '→', r.efeito, r.erros ? ' ERROS ' + JSON.stringify(r.erros) : '', r.novaAba ? ' NOVA ABA ' + r.novaAba : '', r.lateral ? ' ROLAGEM LATERAL' : '', r.coberto ? ' (coberto)' : '');
  await b.close();
})();
