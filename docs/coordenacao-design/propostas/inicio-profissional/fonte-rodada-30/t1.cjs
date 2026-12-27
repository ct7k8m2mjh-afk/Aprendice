// rodada 29: os caminhos da tela nova, pelo quadro de comparação (uso: node t1.cjs <largura da janela>)
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440);
const ok = [], ruim = [];
const confere = (nome, cond, extra) => { (cond ? ok : ruim).push(nome + (extra != null ? ' [' + extra + ']' : '')); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
  await p.goto('http://127.0.0.1:8991/inicio-pro30.html');
  await p.waitForTimeout(3500);
  const f = p.frameLocator('#depois');
  const fr = () => p.frames().find((x) => /inicio\/pro30/.test(x.url()));
  const est = () => fr().evaluate(() => window.__es29.estado());
  // 1. o cartão do Início e o "Ver todas"
  confere('título do cartão', (await f.locator('#pv-t').innerText()).replace(/\s+/g, ' ').trim() === 'Minhas estatísticas');
  await f.locator('.pv-todos').scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  confere('bandeiras com a nota no Início', (await f.locator('.pf.res').count()) === 3, await f.locator('.pf.res').count());
  await f.locator('.pv-todos').click(); await p.waitForTimeout(3800);
  confere('abre a pista', (await f.locator('.es29-cena').count()) === 1);
  let e = await est();
  confere('camaleão 3D na pista', e.motor === '3d', e.motor);
  confere('começa na largada', e.parada === 0 && Math.round(e.cam) === 0);
  confere('janela foi ao alto do quadro', (await p.evaluate(() => scrollY)) < 200, await p.evaluate(() => scrollY));
  confere('canvas saiu do Início', await fr().evaluate(() => !!document.querySelector('.es29-cm canvas') && !document.querySelector('#op .pv canvas')));
  // 2. arrastar
  const caixa = await f.locator('.es29-cena').boundingBox();
  await p.mouse.move(caixa.x + caixa.width * .7, caixa.y + caixa.height * .8); await p.mouse.down();
  for (let i = 1; i <= 12; i++) { await p.mouse.move(caixa.x + caixa.width * .7 - i * 40, caixa.y + caixa.height * .8); await p.waitForTimeout(16); }
  await p.waitForTimeout(200); await p.mouse.up(); await p.waitForTimeout(600);
  e = await est(); confere('arrastar move a pista', e.cam > 300, Math.round(e.cam));
  await p.waitForTimeout(4500); e = await est();
  confere('camaleão foi atrás', e.parada === e.vista && !e.correndo && e.parada >= 1, e.parada + '/' + e.vista);
  confere('dica some', await f.locator('.es29-dica.some').count() === 1);
  // 3. teclado
  await f.locator('.es29-cena').focus(); await p.keyboard.press('End'); await p.waitForTimeout(5200);
  e = await est(); confere('End leva à chegada', e.parada === 4 && !e.correndo, e.parada);
  confere('seta da direita apagada na chegada', await f.locator('.es29-seta.dir[disabled]').count() === 1);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(3000); e = await est(); confere('seta esquerda volta uma parada', e.parada === 3, e.parada);
  await p.keyboard.press('Home'); await p.waitForTimeout(5200); e = await est(); confere('Home volta à largada', e.parada === 0 && Math.round(e.cam) === 0, e.parada);
  // 4. parada Matérias, balão, Treinar e a volta
  await f.locator('.es29-rota button[data-p="1"]').click(); await p.waitForTimeout(4600);
  await f.locator('.tt29[data-mat="bio"]').click(); await p.waitForTimeout(500);
  confere('balão da matéria', (await f.locator('.bal29:not([hidden]) .pz-mat').innerText()) === 'Biologia');
  confere('balão com o acerto', /79% de acerto em 236 questões/.test((await f.locator('.bal29 p:not(.pz-mat)').innerText()).replace(/\s+/g, ' ')));
  const bb = await f.locator('.bal29').boundingBox(), cc = await f.locator('.es29-cena').boundingBox();
  confere('balão dentro da pista', bb.x >= cc.x && bb.x + bb.width <= cc.x + cc.width && bb.y + bb.height <= cc.y + cc.height);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  confere('Esc fecha o balão', await f.locator('.bal29[hidden]').count() === 1);
  await f.locator('.tt29[data-mat="bio"]').click(); await p.waitForTimeout(300);
  await f.locator('.bal29 [data-vai]').click(); await p.waitForTimeout(900);
  confere('Treinar abre a matéria', (await fr().evaluate(() => window.__rota14())) === 'm/bio', await fr().evaluate(() => window.__rota14()));
  confere('camaleão voltou ao Início enquanto isso', await fr().evaluate(() => !document.querySelector('.es29')));
  confere('volta leva às estatísticas', (await f.locator('.t28-volta').innerText()).trim() === 'Voltar às estatísticas');
  await f.locator('.t28-volta').click(); await p.waitForTimeout(2500);
  e = await est(); confere('volta à pista, na parada das matérias', e && e.parada === 1 && e.motor === '3d', e && e.parada);
  // 5. bandeira de simulado
  await f.locator('.es29-rota button[data-p="3"]').click(); await p.waitForTimeout(5200);
  confere('três bandeiras no canteiro dos simulados', await f.locator('.sm30.on .bf30').count() === 3);
  confere('cada bandeira com o nome da prova inteiro', await fr().evaluate(() => [...document.querySelectorAll('.bf30 .c')].every((x) => x.textContent.trim().length > 3 && x.scrollWidth <= x.clientWidth)), await fr().evaluate(() => [...document.querySelectorAll('.bf30 .c')].map((x) => x.textContent + ' ' + x.scrollWidth + '/' + x.clientWidth)));
  await f.locator('.bf30').nth(1).click(); await p.waitForTimeout(900);
  confere('bandeira abre o resultado', /^res\//.test(await fr().evaluate(() => window.__rota14())), await fr().evaluate(() => window.__rota14()));
  await f.locator('.t28-volta').click(); await p.waitForTimeout(2200);
  // 6. onde você erra
  await f.locator('.es29-rota button[data-p="2"]').click(); await p.waitForTimeout(4200);
  confere('canteiro Onde você erra de pé, com os dois títulos', (await f.locator('.er30.on h3').allInnerTexts()).join('|') === 'Acerto por nível|Conteúdos com menos acerto', (await f.locator('.er30 h3').allInnerTexts()).join('|'));
  await f.locator('.ec30 button').first().click(); await p.waitForTimeout(900);
  confere('conteúdo abre o tema', (await fr().evaluate(() => window.__rota14())) === 't/fis/F11', await fr().evaluate(() => window.__rota14()));
  await f.locator('.t28-volta').click(); await p.waitForTimeout(2200);
  // 7. a chegada
  await f.locator('.es29-rota button[data-p="3"]').click(); await p.waitForTimeout(4800);
  await f.locator('.cg30').click(); await p.waitForTimeout(1200); e = await est();
  confere('canteiro da chegada leva o camaleão', e.parada === 4, e.parada);
  await p.waitForTimeout(4200); e = await est(); confere('chegou', !e.correndo && Math.abs(e.g - e.GT) < 1);
  // 8. voltar ao Início: o camaleão volta para a pista pequena
  await f.locator('.es29-volta').click(); await p.waitForTimeout(1800);
  confere('voltou ao Início', (await fr().evaluate(() => window.__rota14())) === '');
  confere('canvas de volta na pista do Início', await fr().evaluate(() => { const c = document.querySelector('canvas.pv-c3'); return !!c && !!c.closest('#op') && !c.closest('.es29') && !/scale/.test(c.style.transform); }));
  confere('foco em Ver todas', await fr().evaluate(() => document.activeElement && document.activeElement.classList.contains('pv-todos')));
  await p.screenshot({ path: `f/t1-${L}-volta.png` });
  // 9. de novo, pelo atalho do quadro
  await p.locator('#abre-est').click(); await p.waitForTimeout(3000); e = await est();
  confere('atalho abre a pista', !!e && e.motor === '3d' && e.parada === 0, e && e.motor);
  // 10. largura 1280: nada sobra para os lados
  await p.locator('#larg button[data-w="1280"]').click(); await p.waitForTimeout(1500);
  confere('1280 sem rolagem lateral', (await fr().evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
  confere('janela de fora sem rolagem lateral', (await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
  e = await est(); confere('pista mede a largura nova', e.vw > 900 && e.vw < 1000, e.vw);
  await f.locator('.es29-rota button[data-p="4"]').click(); await p.waitForTimeout(5200);
  await f.locator('.es29').screenshot({ path: 'f/t1-1280-chegada.png' });
  await p.locator('#larg button[data-w="1440"]').click(); await p.waitForTimeout(800);
  // 11. os cinco canteiros: cada um com o seu título, na mesma linha de cima
  const cant = await fr().evaluate(() => [...document.querySelectorAll('.pc30')].map((x) => ({ t: x.querySelector(':scope > h2').textContent, topo: x.offsetTop, sobra: x.scrollHeight - x.clientHeight })));
  confere('cinco canteiros com título', cant.map((c) => c.t).join('|') === 'Seu placar|Acerto por matéria|Onde você erra|Acerto nos simulados|Chegada', cant.map((c) => c.t).join('|'));
  confere('todos na mesma linha de cima e nada transborda', cant.every((c) => c.topo === 26 && c.sobra <= 1), JSON.stringify(cant));
  // 12. primeiro acesso: sem "Escolher a prova"; o atalho volta para quem já estuda
  await p.locator('#aluno button[data-a="novo"]').click(); await p.waitForTimeout(3200);
  confere('primeiro acesso sem Escolher a prova', (await fr().evaluate(() => [...document.querySelectorAll('.pe17-bt')].filter((x) => x.getClientRects().length).length)) === 0);
  confere('boas-vindas sem botão', (await fr().evaluate(() => [...document.querySelectorAll('.nv-cont button, .bv17-bt')].filter((x) => x.getClientRects().length && x.textContent.trim()).length)) === 0);
  confere('boas-vindas com a mensagem', /Boas-vindas/.test(await fr().evaluate(() => (document.querySelector('.nv-cont') || document.body).innerText)));
  await p.locator('#abre-est').click(); await p.waitForTimeout(5200); e = await est();
  confere('atalho no primeiro acesso abre a pista de quem já estuda', !!e && (await fr().evaluate(() => document.documentElement.dataset.aluno17)) === 'ativo');
  // 13. a Meta com o alvo
  confere('Meta com o alvo', (await fr().evaluate(() => document.documentElement.dataset.meta28)) === 'b');
  console.log('PASSOU', ok.length); console.log('FALHOU', JSON.stringify(ruim, null, 1)); console.log('ERROS', JSON.stringify(erros));
  await b.close();
})().catch((e) => { console.log('PAROU', String(e.stack || e).slice(0, 900)); console.log('PASSOU', ok.length, 'FALHOU', JSON.stringify(ruim)); process.exit(1); });
