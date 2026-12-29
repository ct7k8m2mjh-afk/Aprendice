// conferência própria: Início — foco roubado depois de "Marcar como feita"; data igual em todas as provas. Simulados — voo do mapa (sozinho)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto('http://127.0.0.1:8998/inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2500);
    for (const [i, m] of ['mat', 'qui'].entries()) { if (i) { await p.click('.bp-mais9 button'); await p.waitForTimeout(700); } await p.click('.s9-m.m-' + m); await p.waitForTimeout(700); await p.click('.s9-t >> nth=0'); await p.waitForTimeout(1100); }
    await p.click('.bp-p[aria-current="true"] .pz-feito'); await p.waitForTimeout(200);
    await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Mudar').click()); await p.waitForTimeout(300);
    const campo = p.locator('input[inputmode="numeric"], .mt17 input, .mt19 input').first(); await campo.click(); await p.keyboard.type('1'); await p.waitForTimeout(2200); await p.keyboard.type('20');
    console.log('G2 campo da meta ficou com', JSON.stringify(await campo.inputValue()), '| foco em:', await p.evaluate(() => document.activeElement.tagName + '.' + document.activeElement.className + ' "' + document.activeElement.textContent.trim().slice(0, 30) + '"'));
    await c.close(); }
  { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto('http://127.0.0.1:8998/inicio/pro37.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2500);
    const linha = () => p.evaluate(() => { const t = document.querySelector('#in2-ingresso'); const m = (t ? t.innerText : '').replace(/\s+/g, ' ').match(/[^.]*(semanas?|dias?) para a prova[^.]*/); return m ? m[0].trim().slice(0, 110) : '(sem linha de data)'; });
    console.log('M8 Unesp antes:', await linha());
    await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Informar a data').click()); await p.waitForTimeout(300);
    const d = p.locator('#in2-ingresso input[type=date], input[type=date]').first(); await d.fill('2027-11-07'); await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Salvar').click()); await p.waitForTimeout(500);
    console.log('M8 Unesp depois de informar 07/11/2027:', await linha());
    await p.click('.in2-aba-mais, .in2-abas button[aria-haspopup]'); await p.waitForTimeout(300); await p.evaluate(() => [...document.querySelectorAll('.pr14 button')].find((x) => /^ENEM/.test(x.textContent.trim())).click()); await p.waitForTimeout(700);
    console.log('M8 ENEM (nunca informei data):', await linha()); await p.locator('#in2-ingresso').screenshot({ path: 'v4-data-enem.png' });
    await c.close(); }
  // voo do mapa, sozinho, 3 rodadas
  for (let r = 0; r < 3; r++) { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto('http://127.0.0.1:8999/simulados-mapa-r30.html?inteira=1'); await p.waitForTimeout(2500);
    const conta = (ms) => p.evaluate((ms) => new Promise((ok) => { const t = []; let a = performance.now(); const f = (n) => { t.push(n - a); a = n; if (n - t0 < ms) requestAnimationFrame(f); else ok({ quadros: t.length, acima32: t.filter((x) => x > 32).length, pior: Math.round(Math.max(...t)) }); }; const t0 = performance.now(); requestAnimationFrame(f); }), ms);
    const parado = await conta(900); await p.evaluate(() => document.querySelector('.selo[data-uf="SP"]').click()); const voo = await conta(900); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#t-volta').click()); const volta = await conta(900);
    console.log('voo', r + 1, 'parado', JSON.stringify(parado), '| selo SP', JSON.stringify(voo), '| voltar ao Brasil', JSON.stringify(volta)); await c.close(); }
  await b.close();
})();
