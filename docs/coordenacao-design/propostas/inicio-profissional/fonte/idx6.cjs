// página de aprovação com a proposta da rodada 6 (três opções) em cima das rodadas 5 e 4
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 200)));
    await p.goto('http://localhost:8942/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
    console.log(w, 'secoes', (await p.evaluate(() => [...document.querySelectorAll('section[id]')].map(s => s.id))).join(','));
    await p.locator('#inicio-tres').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    const q = () => p.evaluate(() => { const f = document.getElementById('op6-quadro'); const d = f.contentDocument; const a = d.getElementById('antes'), e = d.getElementById('depois'); return { alt: Math.round(f.getBoundingClientRect().height), op: e.contentDocument.querySelector('#op') && e.contentDocument.querySelector('#op').dataset.op, leg: d.getElementById('leg-op').textContent.slice(0, 18), antes: a.getAttribute('src'), tema: [a.contentDocument.documentElement.dataset.theme, e.contentDocument.documentElement.dataset.theme], hA: Math.round(a.getBoundingClientRect().height), hD: Math.round(e.getBoundingClientRect().height), wD: Math.round(e.getBoundingClientRect().width) }; });
    console.log(w, 'abre', JSON.stringify(await q()));
    await p.locator('#inicio-tres').screenshot({ path: `r/idx6-${w}-a.png` });
    const fq = p.frameLocator('#op6-quadro');
    for (const o of ['b', 'c', 'a']) { await fq.locator(`#opc button[data-o="${o}"]`).click(); await p.waitForTimeout(1900); console.log(w, 'opção', o, JSON.stringify(await q())); if (o !== 'a') await p.locator('#inicio-tres').screenshot({ path: `r/idx6-${w}-${o}.png` }); }
    await fq.locator('#tema button[data-t="escuro"]').click(); await p.waitForTimeout(1200); console.log(w, 'escuro', JSON.stringify(await q()));
    await fq.locator('#tema button[data-t="claro"]').click(); await p.waitForTimeout(600);
    await fq.locator('#vista button[data-v="depois"]').click(); await p.waitForTimeout(1800); console.log(w, 'so depois', JSON.stringify(await q()));
    await fq.locator('#opc button[data-o="c"]').click(); await p.waitForTimeout(1900);
    await p.locator('#inicio-tres').screenshot({ path: `r/idx6-${w}-so-c.png` });
    // clicar dentro do depois: marcar a tarefa como feita
    const dep = fq.frameLocator('#depois');
    await dep.locator('#op .cf-cartao .pz-feito').click(); await p.waitForTimeout(900);
    console.log(w, 'clicou dentro:', await dep.locator('#op [data-conta]').first().innerText());
    for (const v of ['1280', '1440']) { await fq.locator(`#larg button[data-w="${v}"]`).click(); await p.waitForTimeout(900); console.log(w, 'larg', v, JSON.stringify(await q())); }
    await fq.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(900);
    // escolher a opção 2 mostra a opção 2 no quadro e guarda a resposta
    await p.locator('input[name=iop6][data-o="b"]').check(); await p.waitForTimeout(1800);
    console.log(w, 'escolheu 2 ->', JSON.stringify(await q()), '| botão marcado:', await fq.locator('#opc button[aria-pressed="true"]').innerText());
    await p.fill('#op6-obs', 'teste de comentário'); await p.click('#op6-salvar'); await p.waitForTimeout(1500);
    console.log(w, 'estado:', await p.textContent('#op6-estado'), '| resumo:', await p.textContent('#r-iop6'), '| r5:', await p.textContent('#r-inovo'), '| r4:', await p.textContent('#r-ipro'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(5000);
    console.log(w, 'recarregou:', JSON.stringify(await p.evaluate(() => [(document.querySelector('input[name=iop6]:checked') || {}).value, document.getElementById('op6-obs').value, document.getElementById('r-iop6').textContent])));
    // as propostas antigas continuam inteiras
    console.log(w, 'antigas', JSON.stringify(await p.evaluate(() => { const f5 = document.getElementById('novo-quadro').contentDocument, f4 = document.getElementById('pro-quadro').contentDocument; return { r5: [f5.getElementById('antes').getAttribute('src'), f5.getElementById('depois').getAttribute('src')], r4: [f4.getElementById('antes').getAttribute('src'), f4.getElementById('depois').getAttribute('src')], doca: Math.round(document.getElementById('pro-doca').getBoundingClientRect().height) }; })));
    await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('inicio-opcoes')).forEach(k => localStorage.removeItem(k)));
    console.log(w, 'over', JSON.stringify(await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])), JSON.stringify(errs.slice(0, 6)));
    await p.close();
  }
  await b.close();
})();
