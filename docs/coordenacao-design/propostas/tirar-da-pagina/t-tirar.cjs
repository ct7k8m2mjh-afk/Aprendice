/* Confere o "Tirar da página" num index de artefato. URL=..., NOME=sim|ini */
const { chromium } = require('playwright');
(async () => {
  const URL = process.env.URL, NOME = process.env.NOME, F = '/tmp/claude-0/s/103782816177/scratchpad/aaron/r24/tirar/';
  const b = await chromium.launch(); let ok = 0; const ruins = [];
  const t = (nome, cond, extra) => { if (cond) ok++; else ruins.push(nome + (extra ? ' → ' + extra : '')); };
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(URL); await p.waitForTimeout(2500);
  const n = await p.evaluate(() => ({ secs: [...document.querySelectorAll('section')].filter((s) => s.querySelector(':scope > .tira-cab > h2')).length, soltas: [...document.querySelectorAll('section')].filter((s) => s.querySelector(':scope > h2')).length, bots: document.querySelectorAll('.tira-btn').length, pegaDb: typeof pegaDb }));
  console.log(NOME, JSON.stringify(n));
  t('toda proposta com título tem o botão', n.bots === n.secs && n.soltas === 0 && n.bots >= 5, JSON.stringify(n));
  t('a página alcança o armazenamento do artefato', n.pegaDb === 'function');
  t('botões com 44 px ou mais e texto de 15 px', await p.evaluate(() => [...document.querySelectorAll('.tira-btn')].every((x) => x.offsetHeight >= 44 && parseFloat(getComputedStyle(x).fontSize) >= 15)));
  t('o botão fica na linha do título, à direita, dentro da página', await p.evaluate(() => [...document.querySelectorAll('.tira-cab')].filter((c) => c.offsetParent).every((c) => { const h = c.querySelector('h2').getBoundingClientRect(), x = c.querySelector('button').getBoundingClientRect(); return x.left >= h.right - 1 && x.right <= innerWidth && Math.abs(x.top - h.top) < 12; })));
  t('nada tirado: a lista do fim não aparece', await p.evaluate(() => document.getElementById('tiradas').hidden));
  const tit = await p.evaluate(() => [...document.querySelectorAll('.tira-cab h2')].map((h) => h.textContent.trim()));
  // tira a 2ª
  await p.locator('.tira-btn').nth(1).click(); await p.waitForTimeout(250);
  t('tirar esconde a proposta e avisa', await p.evaluate((x) => document.querySelectorAll('.tira-cab')[1].closest('section').hidden && document.querySelector('.tira-aviso').textContent.includes(x) && !document.querySelector('.tira-aviso').hidden, tit[1]));
  t('a lista do fim mostra 1', await p.evaluate(() => !document.getElementById('tiradas').hidden && document.querySelector('#tiradas summary').textContent.includes('(1)') && document.querySelectorAll('#tiradas li').length === 1));
  t('o foco vai para a proposta seguinte', await p.evaluate(() => document.activeElement === document.querySelectorAll('.tira-btn')[2]));
  await p.screenshot({ path: F + NOME + '-1.png' });
  await p.click('.tira-aviso button'); await p.waitForTimeout(200);
  t('Desfazer traz de volta', await p.evaluate(() => !document.querySelectorAll('.tira-cab')[1].closest('section').hidden && document.getElementById('tiradas').hidden));
  // tira três e recarrega
  for (const i of [4, 2, 1]) { await p.locator('.tira-btn').nth(i).click(); await p.waitForTimeout(120); }
  await p.reload(); await p.waitForTimeout(2500);
  t('depois de recarregar continuam tiradas (3)', await p.evaluate(() => [1, 2, 4].every((i) => document.querySelectorAll('.tira-cab')[i].closest('section').hidden) && document.querySelector('#tiradas summary').textContent.includes('(3)')));
  t('as outras continuam à vista, a primeira no topo', await p.evaluate(() => !document.querySelectorAll('.tira-cab')[0].closest('section').hidden && !document.querySelectorAll('.tira-cab')[3].closest('section').hidden));
  await p.evaluate(() => document.querySelector('#tiradas details').open = true); await p.evaluate(() => document.getElementById('tiradas').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await p.screenshot({ path: F + NOME + '-2.png' });
  t('a lista segue a ordem da página', await p.evaluate((x) => [...document.querySelectorAll('#tiradas li span')].map((s) => s.textContent).join('|') === [x[1], x[2], x[4]].join('|'), tit));
  await p.addScriptTag({ path: '/home/user/Aprendice/app/node_modules/axe-core/axe.min.js' });
  const ax = await p.evaluate(async () => (await axe.run('#tiradas, .tira-cab', { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => v.id + ': ' + v.nodes.length + ' ' + v.nodes[0].target));
  t('axe sem violações no que é novo', ax.length === 0, ax.join(', '));
  await p.click('#tiradas [data-volta]'); await p.waitForTimeout(400);
  t('Trazer de volta mostra a proposta, rola até ela e põe o foco nela', await p.evaluate(() => { const s = document.querySelectorAll('.tira-cab')[1].closest('section'), r = s.getBoundingClientRect(); return !s.hidden && r.top < innerHeight && r.bottom > 0 && document.activeElement === s.querySelector('.tira-btn') && document.querySelector('#tiradas summary').textContent.includes('(2)'); }));
  t('a prévia que voltou tem tamanho (não ficou com altura zero)', await p.evaluate(() => { const s = document.querySelectorAll('.tira-cab')[1].closest('section'); const qs = [...s.querySelectorAll('iframe')]; return s.offsetHeight > 200 && (!qs.length || qs.some((q) => q.offsetHeight > 100)); }));
  // teclado
  await p.locator('.tira-btn').nth(0).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  t('teclado: Enter no botão tira a proposta', await p.evaluate(() => document.querySelectorAll('.tira-cab')[0].closest('section').hidden));
  await p.evaluate(() => document.querySelector('#tiradas details').open = true); await p.click('#tira-todas'); await p.waitForTimeout(300);
  t('Trazer todas de volta', await p.evaluate(() => document.querySelectorAll('section[hidden]:not(#tiradas)').length === 0 && document.getElementById('tiradas').hidden && JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.endsWith('-tiradas')))).length === 0));
  t('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  t('sem erro na página', erros.length === 0, erros.join(' | ').slice(0, 300));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.screenshot({ path: F + NOME + '-0.png' });
  console.log(NOME + ': ' + ok + ' passaram, ' + ruins.length + ' falharam'); for (const x of ruins) console.log('  FALHOU', x.slice(0, 500));
  await b.close();
})();
