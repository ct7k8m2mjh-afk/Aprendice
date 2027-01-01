const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('r', { recursive: true });
  const b = await chromium.launch();
  for (const w of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 200)));
    await p.goto('http://localhost:8942/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
    const ordem = await p.evaluate(() => [...document.querySelectorAll('main section, body > section, section[id]')].map(s => s.id).filter(Boolean));
    console.log(w, 'secoes', ordem.join(','));
    await p.locator('#inicio-novo').scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    const q = () => p.evaluate(() => { const f = document.getElementById('novo-quadro'); const d = f.contentDocument; const a = d.getElementById('antes'), e = d.getElementById('depois'); return { alt: Math.round(f.getBoundingClientRect().height), larg: Math.round(f.getBoundingClientRect().width), antes: a && a.contentWindow.ed && a.contentWindow.ed.opcoes ? a.contentWindow.ed.opcoes() : null, antesRaiz: a && a.contentDocument.querySelector('.pz') ? a.contentDocument.querySelector('.pz').dataset.plano : null, depois: e && !!e.contentDocument.querySelector('.nv'), tema: [a.contentDocument.documentElement.getAttribute('data-theme') || a.contentDocument.documentElement.className, e.contentDocument.documentElement.getAttribute('data-theme') || e.contentDocument.documentElement.className], hA: Math.round(a.getBoundingClientRect().height), hD: Math.round(e.getBoundingClientRect().height), wA: Math.round(a.getBoundingClientRect().width), wD: Math.round(e.getBoundingClientRect().width) }; });
    console.log(w, 'quadro', JSON.stringify(await q()));
    await p.locator('#inicio-novo').screenshot({ path: `r/idx-${w}-lado.png` });
    const fq = p.frameLocator('#novo-quadro');
    // tema escuro
    await fq.locator('#tema button[data-t="escuro"]').click(); await p.waitForTimeout(1200);
    console.log(w, 'escuro', JSON.stringify(await q()));
    await p.locator('#inicio-novo').screenshot({ path: `r/idx-${w}-lado-escuro.png` });
    await fq.locator('#tema button[data-t="claro"]').click(); await p.waitForTimeout(600);
    // só o depois, para clicar
    await fq.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1800);
    console.log(w, 'so depois', JSON.stringify(await q()));
    await p.locator('#inicio-novo').screenshot({ path: `r/idx-${w}-so.png` });
    // clicar dentro do depois: período de 7 dias
    const dep = fq.frameLocator('#depois');
    await dep.locator('#pz-periodo button').first().click().catch(e => console.log('periodo', String(e).slice(0, 120)));
    await p.waitForTimeout(500);
    // larguras
    for (const v of await fq.locator('#larg button').evaluateAll(bs => bs.map(x => x.dataset.w))) { await fq.locator(`#larg button[data-w="${v}"]`).click(); await p.waitForTimeout(900); console.log(w, 'larg', v, JSON.stringify(await q())); }
    await fq.locator('#vista button[data-v="lado"]').click().catch(() => {}); await p.waitForTimeout(900);
    // responder e salvar
    await p.locator('input[name=inovo]').first().check(); await p.fill('#novo-obs', 'teste de comentário'); await p.click('#novo-salvar'); await p.waitForTimeout(1500);
    console.log(w, 'estado:', await p.textContent('#novo-estado'), '| resumo:', await p.textContent('#r-inovo'), '| ipro:', await p.textContent('#r-ipro'), '| local:', await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('inicio-novo')).map(k => k + '=' + localStorage.getItem(k)).join(' ')));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(5000);
    console.log(w, 'recarregou:', await p.evaluate(() => [(document.querySelector('input[name=inovo]:checked') || {}).value, document.getElementById('novo-obs').value, document.getElementById('r-inovo').textContent]));
    // a proposta antiga continua inteira
    await p.locator('#inicio-pro').scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    console.log(w, 'antiga', await p.evaluate(() => { const f = document.getElementById('pro-quadro'); const d = f.contentDocument; return { alt: Math.round(f.getBoundingClientRect().height), src: [d.getElementById('antes').getAttribute('src'), d.getElementById('depois').getAttribute('src')], doca: Math.round(document.getElementById('pro-doca').getBoundingClientRect().height), marcados: [...document.querySelectorAll('#pro-doca button[aria-pressed="true"]')].map(b => b.dataset.v).join(',') }; }));
    await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('inicio-novo')).forEach(k => localStorage.removeItem(k)));
    console.log(w, 'over', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), errs.slice(0, 6));
    await p.close();
  }
  await b.close();
})();
