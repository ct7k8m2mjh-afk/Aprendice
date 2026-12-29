// S1/S2/S10/S11: os termos do teste antigo (t05) mais os novos, no arquivo antigo e no novo; imprime só o que mudou
const { chromium, abre, espera } = require('./lib.cjs');
const fs = require('fs');
const termos = ['sao', 'São', 'SÃO PAULO', 'sao paulo', 's', 'u', 'p', 'zzzz', 'puc-sp', 'PUC-SP', 'puc sp', 'puc-rio', 'puc minas', 'santa casa', 'unesp', 'usp', 'ita', 'campinas', 'rio', 'bahia', 'Acre', 'acre', 'minas', 'mg', 'sp', 'ufmg', 'medicina', 'universidade de sao paulo', 'federal', '   ', ' enem ', 'ENEM', 'enem 2024', 'fuvest 2025', '2025', 'sao jose', 'são josé dos campos', 'curitiba', 'vitoria', 'vitória', 'ceara', 'CEARÁ', 'einstein', 'albert', 'ufu', 'uf', 'unb', 'ufrj', '<img src=x onerror="window.__xss=1">', '"><svg onload=window.__xss=1>', "' & < > \"", '&amp;', '%', '\\', '.*', 'ç', 'ã', 'ñ', '１２', 'a'.repeat(300), 'são  paulo', 'sao-paulo', 'S. Paulo', 'santa maria', 'paraná', 'parana', 'pr',
  /* novos */ 'PUC São Paulo', 'pucsp', 'pucrio', 'pucminas', 'puc', 'pucs', 'puc pr', 'puc rs', 'PUC Paraná', 'puc campinas', 'santacasa', 'saocamilo', 'fcm mg', 'anhembi', 'unicamp 2ª fase', 'enem 1 dia', 'enem 1º dia', 'enem 2 dia', 'fuvest 2019', '2027', '2020', '1999', 'sp 2025', 'são paulo 2026', 'dia', 'fase', '1', '2', 'uea 2024', 'mato grosso', 'mato grosso do sul', 'distrito federal', 'df', 'ba', 'pa', 'rondonia', 'ms', 'puc-sp 2024', 'uem', 'ue', 'ac', 'al', 'pi', 'se', 'rn', 'pb', 'ap', 'ro', 'amapa', 'sergipe', 'piaui', 'alagoas', 'paraiba', 'para', 'rio grande do norte', 'rio grande', 'mato'];
const enters = ['puc-sp', 'PUC-SP', 'puc sp', 'PUC São Paulo', 'pucsp', 'pucrio', 'pucminas', 'puc', 'unicamp', 'campinas', 'rio', 'sp', 'enem', 'usp', 'santa casa', 'uea', 'ue', 'enem 2024', 'fuvest 2025', '2025', 'uea 2020', 'unicamp 2ª fase', 'enem 1 dia', 'bahia', 'puc-sp 2024'];
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const qual of ['velho', 'novo']) {
    const { page, log } = await abre(b, qual); const r = (res[qual] = { termos: {}, enters: {} });
    const le = () => page.evaluate(() => { const c = document.querySelector('#c-corpo'); const s = [...c.querySelectorAll('#sug button')].map((x) => x.innerText.replace(/\s+/g, ' ').trim() + (x.dataset.uf ? ' {uf}' : x.dataset.cidade ? ' {cidade}' : ' {prova}'));
      return (s.length ? s.join(' ; ') + ((c.querySelector('.sug-mais') || {}).textContent ? '  [' + c.querySelector('.sug-mais').textContent + ']' : '') : c.querySelector('.c-vazio') ? 'VAZIO: ' + c.querySelector('.c-vazio').innerText.replace(/\n/g, ' / ') : 'SEM LISTA: ' + c.innerText.replace(/\s+/g, ' ').slice(0, 60)) + (document.querySelector('#q-x').hidden ? ' (x escondido)' : '') + (c.querySelectorAll('img,script,iframe,svg:not(.ic)').length ? ' INJETADO' : '') + (window.__xss ? ' XSS' : ''); });
    for (const t of termos) { await page.fill('#q', ''); await page.fill('#q', t); await page.waitForTimeout(30); r.termos[t.slice(0, 60)] = await le(); }
    for (const t of enters) { await page.evaluate(() => window.__mapa21.limpa()); await espera(page, 60); await page.fill('#q', t); await page.keyboard.press('Enter'); await espera(page, 100);
      r.enters[t] = await page.evaluate(() => { const e = window.__mapa21.estado(), a = document.activeElement, ch = [...document.querySelectorAll('.chip[aria-checked="true"]')].map((x) => x.textContent.trim()); return `uf ${e.uf} prova ${e.prova} | cartão ${(document.querySelector('.c-nome') || {}).textContent} ${(document.querySelector('.c-um') || {}).textContent || ''} [${ch.join(',')}] | ${(document.querySelector('.c-info') || {}).textContent || ''} | q=${JSON.stringify(document.querySelector('#q').value)} foco ${a.id || a.className || a.tagName}`; }); }
    r.log = log; await page.context().close();
  }
  fs.writeFileSync('t-busca.json', JSON.stringify(res, null, 1));
  let iguais = 0, dif = 0;
  for (const t of Object.keys(res.velho.termos)) { if (res.velho.termos[t] === res.novo.termos[t]) iguais++; else { dif++; console.log(`TERMO ${JSON.stringify(t)}\n   antes: ${res.velho.termos[t]}\n   agora: ${res.novo.termos[t]}`); } }
  console.log(`termos: ${iguais} iguais, ${dif} mudaram (de ${termos.length})`);
  for (const t of enters) { if (res.velho.enters[t] !== res.novo.enters[t]) console.log(`ENTER ${JSON.stringify(t)}\n   antes: ${res.velho.enters[t]}\n   agora: ${res.novo.enters[t]}`); else console.log(`ENTER ${JSON.stringify(t)} igual: ${res.novo.enters[t]}`); }
  console.log('log velho', JSON.stringify(res.velho.log), 'log novo', JSON.stringify(res.novo.log));
  await b.close();
})();
