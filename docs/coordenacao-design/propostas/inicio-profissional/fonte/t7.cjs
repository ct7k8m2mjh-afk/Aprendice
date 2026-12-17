// Testes da rodada 7: pausa com o mouse, teclado, avanço de 10 s, feita, folga, cancelar, axe.
const { chromium } = require('playwright');
const fs = require('fs');
const W = Number(process.argv[2] || 1440);
let ok = 0, falha = 0;
const diz = (c, t, x) => { if (c) ok++; else { falha++; console.log('FALHA', W, t, x === undefined ? '' : JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200))); p.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 300)));
  await p.goto('http://localhost:8942/inicio/pro7.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  const est = () => p.evaluate(() => window.__bp ? window.__bp.estado() : null);
  await p.locator('.bp').scrollIntoViewIfNeeded(); await p.mouse.move(5, 5);
  diz(await p.locator('.bp-vazio').count() === 1, 'caixa vazia aparece');
  // a caixa tem a largura da fila de 4 cartões (largura do bloco)
  const lv = await p.evaluate(() => { const s = document.querySelector('.bp'), v = document.querySelector('.bp-vazio'); return [Math.round(v.getBoundingClientRect().width), Math.round(s.getBoundingClientRect().width)]; });
  diz(Math.abs(lv[0] - lv[1]) < 4, 'caixa do tamanho do bloco', lv);

  // teclado: Tab até o botão Montar meu plano e Enter
  await p.focus('.bp-vazio button'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  diz(await p.locator('.bp-monta').count() === 1, 'Enter abre o montador');
  const foco = await p.evaluate(() => document.activeElement && document.activeElement.closest('.bp-monta') !== null);
  diz(foco, 'foco vai para o montador');
  // Cancelar volta à caixa vazia
  await p.click('.bp-mt-link:has-text("Cancelar")'); await p.waitForTimeout(400);
  diz(await p.locator('.bp-vazio').count() === 1, 'Cancelar volta à caixa vazia');
  await p.click('.bp-vazio'); await p.waitForTimeout(400);
  // desmarca e marca pelo teclado (Espaço)
  await p.focus('.bp-mt-t[data-k="matF2"]'); await p.keyboard.press('Space'); await p.waitForTimeout(150);
  diz(await p.getAttribute('.bp-mt-t[data-k="matF2"]', 'aria-pressed') === 'false', 'Espaço desmarca');
  diz(/3 tarefas/.test(await p.textContent('.bp-mt-conta')), 'resumo conta 3 tarefas', await p.textContent('.bp-mt-conta'));
  await p.focus('.bp-mt-t[data-k="bioCit"]'); await p.keyboard.press('Space'); await p.waitForTimeout(150);
  diz((await p.textContent('.bp-mt-t[data-k="bioCit"] .bp-mt-n')).trim() === '4', 'nova tarefa vira a 4ª');
  // semana com folga no domingo
  await p.click('.bp-mt-modo button[data-m="semana"]'); await p.waitForTimeout(300);
  await p.check('input[data-f="dom"]'); await p.waitForTimeout(200);
  diz(/Folga/.test(await p.textContent('.bp-mt-dia button[data-d="dom"]')), 'domingo vira folga');
  await p.click('.bp-mt-ok'); await p.waitForTimeout(800);
  let e = await est();
  diz(e && e.ids.join() === 'rev,fisEle,quiEst,bioCit', 'plano de hoje montado na ordem', e && e.ids);
  // dia de folga na faixa
  await p.click('.bp-dias button:has-text("Domingo")'); await p.waitForTimeout(400);
  diz(await p.locator('.bp-folga').count() === 1, 'domingo mostra folga');
  await p.click('.bp-dias button:has-text("Hoje")'); await p.waitForTimeout(400);

  // avanço automático em 10 s com o mouse fora
  await p.mouse.move(5, 5);
  e = await est(); const a0 = e.atual;
  await p.waitForTimeout(10600);
  e = await est();
  diz(e.atual !== a0, 'troca sozinho em ~10 s', [a0, e.atual]);
  // mouse parado em cima: não troca por 13 s
  const box = await p.locator('.bp-fila').boundingBox();
  await p.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2); await p.waitForTimeout(300);
  e = await est(); const a1 = e.atual;
  diz(e.dentro || e.pausado || (await p.evaluate(() => document.querySelector('.bp-fila').classList.contains('parada'))), 'mouse em cima pausa', e);
  await p.waitForTimeout(13000);
  e = await est();
  diz(e.atual === a1, 'com o mouse em cima não troca (13 s)', [a1, e.atual]);
  // tirou o mouse: volta a contar e troca
  await p.mouse.move(5, 5); await p.waitForTimeout(11000);
  e = await est();
  diz(e.atual !== a1, 'tirou o mouse: volta a trocar', [a1, e.atual]);

  // marcar como feita: verde + check, e passa depois de ~1,5 s
  const atualAntes = (await est()).atual;
  await p.click('.bp-p[aria-current="true"] .pz-feito'); await p.waitForTimeout(300);
  const verde = await p.evaluate(() => { const c = document.querySelector('.bp-p.feita .bp-certo'); return c ? getComputedStyle(c).opacity : null; });
  diz(verde !== null && Number(verde) > 0.5, 'check aparece na imagem', verde);
  await p.waitForTimeout(1800); await p.mouse.move(5, 5);
  e = await est();
  diz(e.atual !== atualAntes, 'depois da feita passa para a próxima', [atualAntes, e.atual]);

  // Editar plano abre o montador com o plano atual
  await p.click('.bp-editar'); await p.waitForTimeout(400);
  diz(await p.getAttribute('.bp-mt-t[data-k="bioCit"]', 'aria-pressed') === 'true', 'Editar plano traz o plano atual');
  await p.click('.bp-mt-link:has-text("Cancelar")'); await p.waitForTimeout(400);
  diz(await p.locator('.bp-fila').count() === 1, 'Cancelar no editar volta aos cartões');

  // sem rolagem lateral
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');
  // axe no bloco (montador e cartões)
  await p.addScriptTag({ content: fs.readFileSync('/home/user/Aprendice/app/node_modules/axe-core/axe.min.js', 'utf8') });
  const ax = async () => p.evaluate(async () => { const r = await window.axe.run(document.querySelector('.bp'), { resultTypes: ['violations'] }); return r.violations.map((v) => v.id + '/' + v.impact + '(' + v.nodes.length + '): ' + v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')); });
  await p.waitForTimeout(1600);
  let r = await ax(); diz(r.length === 0, 'axe nos cartões', r);
  await p.click('.bp-editar'); await p.waitForTimeout(400);
  r = await ax(); diz(r.length === 0, 'axe no montador', r);
  diz(errs.length === 0, 'sem erros no console', errs);
  console.log(W, 'ok', ok, 'falhas', falha);
  await b.close();
})();
