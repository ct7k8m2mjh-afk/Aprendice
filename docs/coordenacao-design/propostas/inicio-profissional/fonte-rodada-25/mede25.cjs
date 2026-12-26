/* Rodada 25: mede o pé da parte verde (link de inscrição) em todas as provas com site, sem e com data.
   PAG=pro24|pro25  L=1440|1280  FOTO=1 para fotos de perto */
const { chromium } = require('playwright');
(async () => {
  const PAG = process.env.PAG || 'pro24', L = +(process.env.L || 1440), F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r25/ini/fotos/';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: Math.round(L * 900 / 1440) } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text().slice(0, 140)));
  await p.goto(`http://127.0.0.1:8972/inicio/${PAG}.html?jeito=a&aluno=novo&pista24=ja`); await p.waitForTimeout(1200);
  const provas = await p.evaluate(() => Object.keys(window.__r20.inscricao));
  const escolhe = async (nome, primeira) => {
    if (primeira) await p.evaluate((n) => { const bt = document.querySelector(`.sp17-lista button[data-prova="${n}"]`); if (bt) { bt.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); return; } const c = document.getElementById('sp18-campo'); c.focus(); c.value = n; c.dispatchEvent(new Event('input', { bubbles: true })); }, nome);
    else await p.evaluate((n) => { const abas = document.querySelector('.in2-abas-l'), aba = document.createElement('button'); aba.type = 'button'; aba.className = 'in2-aba'; aba.textContent = n; aba.setAttribute('role', 'tab'); abas.append(aba); aba.click(); }, nome);
    await p.waitForTimeout(160);
  };
  const mede = () => p.evaluate(() => {
    const r = (e) => e.getBoundingClientRect(), c = document.querySelector('.pz-canhoto'), l = document.getElementById('ins20'), s = document.getElementById('ins20-site'), rot = l.querySelector('b'), d = document.getElementById('pz-data');
    const vis = [...d.querySelectorAll('.pz-data-k, .pz-data-v, .pz-data-s, .pz-selo, .pz-tecla, form')].filter((x) => x.offsetParent && !x.closest('form[hidden]') && r(x).height > 0);
    const ult = Math.max(...vis.map((x) => r(x).bottom)), pri = Math.min(...vis.map((x) => r(x).top));
    const faixa = document.querySelector('.in2-ing-a');
    return { prova: window.__r20.prova(), alto: Math.round(r(c).height * 10) / 10, altoEsq: faixa ? Math.round(r(faixa).height * 10) / 10 : null, topoAteConteudo: Math.round((pri - r(c).top) * 10) / 10, conteudoAteLinha: Math.round((r(l).top - ult) * 10) / 10,
      linhaAteRotulo: Math.round((r(rot).top - r(l).top) * 10) / 10, enderecoAteBorda: Math.round((r(c).bottom - r(s).bottom) * 10) / 10, pe: Math.round(r(l).height * 10) / 10, linhasEnd: Math.round(r(s).height / parseFloat(getComputedStyle(s).lineHeight)),
      rotLarg: Math.round(r(rot).width), larg: Math.round(r(c).width), fora: r(l).bottom > r(c).bottom + .5 || r(s).right > r(c).right || ult > r(l).top + .5 };
  });
  const linhas = [];
  let primeira = true;
  for (const nome of provas) { await escolhe(nome, primeira); primeira = false; const m = await mede(); if (m.prova !== nome) { console.log('NÃO ESCOLHEU', nome, m.prova); continue; } linhas.push(m);
    if (process.env.FOTO && ['UnB', 'Unesp', 'UFMG', 'ENEM'].includes(nome)) await p.locator('.pz-canhoto').screenshot({ path: `${F}${PAG}-${L}-${nome}-sem.png` }); }
  // com a data informada (semanas, e depois dias): na última prova e na UnB
  const comData = [];
  for (const nome of ['UnB', 'Unesp', 'Santa Casa', 'ENEM']) {
    await escolhe(nome, false);
    for (const dias of [200, 12, 1, 0]) {
      await p.evaluate(() => { const bt = document.getElementById('pz-data-bt'); bt.click(); });
      await p.evaluate((dd) => { const d = new Date(); d.setDate(d.getDate() + dd); const c = document.getElementById('pz-data-campo'); c.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, dias);
      if (process.env.FOTO && nome === 'UnB' && dias === 200) { const m0 = await mede(); comData.push({ ...m0, caso: 'editando' }); await p.locator('.pz-canhoto').screenshot({ path: `${F}${PAG}-${L}-${nome}-editando.png` }); }
      await p.evaluate(() => document.getElementById('pz-data-form').requestSubmit()); await p.waitForTimeout(150);
      const m = await mede(); comData.push({ ...m, caso: dias + ' dias' });
      if (process.env.FOTO && ['UnB', 'Unesp'].includes(nome)) await p.locator('.pz-canhoto').screenshot({ path: `${F}${PAG}-${L}-${nome}-data${dias}.png` });
    }
  }
  const faixa = (k, ls) => { const v = ls.map((x) => x[k]); return Math.min(...v) + ' a ' + Math.max(...v); };
  console.log(`${PAG} L=${L}: ${linhas.length} provas`);
  for (const k of ['alto', 'altoEsq', 'topoAteConteudo', 'conteudoAteLinha', 'linhaAteRotulo', 'enderecoAteBorda', 'pe', 'linhasEnd', 'rotLarg', 'larg']) console.log('  sem data ', k.padEnd(18), faixa(k, linhas), '| com data', faixa(k, comData));
  console.log('  fora:', JSON.stringify(linhas.concat(comData).filter((x) => x.fora).map((x) => x.prova + (x.caso || ''))), 'erros', JSON.stringify(erros.slice(0, 4)));
  if (process.env.TUDO) for (const x of linhas.concat(comData)) console.log(JSON.stringify(x));
  await b.close();
})();
