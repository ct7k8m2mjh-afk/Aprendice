// Folha com os visuais da Meta da semana e medida de contraste dos rótulos e do tracejado sobre o fundo novo.
const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r28/';
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const razao = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
(async () => {
  const br = await chromium.launch();
  const aux = await br.newPage();
  const media = async (buf) => aux.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let pior = null, s = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; const l = d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722; if (!pior || l > pior.l) pior = { l, c: [d[i], d[i + 1], d[i + 2]] }; } return { media: s.map((v) => Math.round(v / n)), claro: pior.c }; }, buf.toString('base64'));
  const imgs = [];
  for (const L of [1440, 1280]) for (const aluno of ['ativo', 'novo']) {
    const p = await br.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8991/inicio/pro28.html?jeito=a&aluno=' + aluno); await p.waitForTimeout(2500);
    const m = p.locator('.m15').first(); await m.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200);
    for (const v of ['', 'a', 'b', 'c']) {
      await p.evaluate((v) => window.mudaMeta28(v), v); await p.waitForTimeout(200);
      const arq = F + 'meta-' + L + '-' + aluno + '-' + (v || '0') + '.png'; await m.screenshot({ path: arq }); imgs.push(arq);
      if (aluno === 'ativo' && v) {
        // contraste: esconde o texto, mede o fundo atrás de cada rótulo dos dias e do tracejado
        const cores = await p.evaluate(() => [...document.querySelectorAll('.m15 .m15-d')].map((d) => { const s = d.querySelector('small'), c = d.querySelector('.m15-col'); return { dia: s.textContent, cor: getComputedStyle(s).color, borda: c ? getComputedStyle(c).borderTopColor : '' }; }));
        await p.addStyleTag({ content: '.m15 .m15-d small, .m15 .m15-frase, .m15 .m15-frase b { color: transparent !important; }' });
        const out = [];
        const dias = p.locator('.m15 .m15-d');
        for (let i = 0; i < cores.length; i++) {
          const fundo = await media(await dias.nth(i).locator('small').screenshot());
          const rgba = cores[i].cor.match(/[\d.]+/g).map(Number); const a = rgba.length > 3 ? rgba[3] : 1; const txt = rgba.slice(0, 3).map((x, k) => Math.round(x * a + fundo.claro[k] * (1 - a)));
          let t = cores[i].dia + ' ' + razao(txt, fundo.claro).toFixed(2);
          if (i >= 4 && cores[i].borda) { const b = cores[i].borda.match(/[\d.]+/g).map(Number), ab = b.length > 3 ? b[3] : 1; const col = await dias.nth(i).locator('.m15-col').boundingBox(); const fb = await media(await p.screenshot({ clip: { x: col.x + col.width + 1, y: col.y + 4, width: 3, height: col.height - 8 } })); const bc = b.slice(0, 3).map((x, k) => Math.round(x * ab + fb.claro[k] * (1 - ab))); t += ' (tracejado ' + razao(bc, fb.claro).toFixed(2) + ')'; }
          out.push(t);
        }
        const fr = await media(await p.locator('.m15 .m15-frase').screenshot());
        console.log(L, 'meta', v, '| rótulos:', out.join(' · '), '| fundo da frase mais claro:', fr.claro.join(','));
        await p.reload(); await p.waitForTimeout(2500); await m.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
      }
    }
    if (aluno === 'ativo') { await p.locator('.mt17-muda').click(); await p.waitForTimeout(500);
      for (const v of ['a', 'b', 'c']) { await p.evaluate((v) => window.mudaMeta28(v), v); await p.waitForTimeout(200); const arq = F + 'meta-' + L + '-muda-' + v + '.png'; await m.screenshot({ path: arq }); imgs.push(arq); }
      // foco no campo "Outro" com a onda
      await p.evaluate(() => window.mudaMeta28('c')); await p.locator('.mt19-campo input, input.mt19-campo').first().focus(); await p.waitForTimeout(200); const arq = F + 'meta-' + L + '-muda-c-foco.png'; await m.screenshot({ path: arq }); imgs.push(arq); }
    await p.close();
  }
  for (const L of [1440, 1280]) {
    const s = await br.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
    const grupo = imgs.filter((a) => a.includes('meta-' + L + '-'));
    await s.setContent('<body style="margin:0;background:#F3EEE4;font:14px sans-serif"><div style="display:flex;flex-wrap:wrap;gap:12px;padding:12px">' + grupo.map((a) => '<figure style="margin:0"><img src="data:image/png;base64,' + require('fs').readFileSync(a).toString('base64') + '" style="width:' + (L === 1440 ? 348 : 345) + 'px;display:block"><figcaption>' + a.split('/').pop().replace('.png', '') + '</figcaption></figure>').join('') + '</div></body>');
    await s.waitForTimeout(600); await s.screenshot({ path: F + 'folha-meta-' + L + '.png', fullPage: true }); await s.close();
  }
  await br.close();
})();
