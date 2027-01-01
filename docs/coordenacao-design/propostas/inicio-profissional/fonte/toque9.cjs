// Rodada 9: toques de dedo (tap) em todo o caminho, dentro da página de aprovação (index.html > inicio-pro9.html > inicio/pro9.html).
const { chromium } = require('playwright');
const W = Number(process.argv[2] || 1280);
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio9/r/';
let ok = 0, falha = 0; const diz = (c, t, x) => { if (c) ok++; else { falha++; console.log('FALHA', W, t, x === undefined ? '' : JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:8942/index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(6000);
  diz(await p.evaluate(() => document.querySelector('main section, section').id === 'inicio-op2-simples'), 'a proposta nova é a primeira da página');
  diz(await p.evaluate(() => ['inicio-op2-formas', 'inicio-op2', 'inicio-tres', 'inicio-novo', 'inicio-pro'].every((id) => !!document.getElementById(id))), 'as propostas anteriores continuam na página');
  await p.locator('#inicio-op2-simples').scrollIntoViewIfNeeded();
  const comp = p.frameLocator('#op9-quadro'), dep = comp.frameLocator('#depois');
  const jan = () => document.getElementById('op9-quadro').contentDocument.getElementById('depois').contentWindow;
  const est = () => p.evaluate(`(${jan})().__plano9.estado()`);
  const bp = () => p.evaluate(`(${jan})().__bp.estado()`);
  // o alvo fica mesmo debaixo do dedo (nada por cima, como a barra fixa da página)
  const t = async (sel) => { try { const l = dep.locator(sel).first(); await l.evaluate((el) => el.scrollIntoView({ block: 'center' }), null, { timeout: 8000 }); await p.waitForTimeout(150); await l.tap({ timeout: 8000 }); } catch (x) { falha++; console.log('FALHA', W, 'toque em', sel, String(x.message).split('\n')[0].slice(0, 120)); } await p.waitForTimeout(450); };
  diz(await comp.locator('#lado').evaluate((e) => e.classList.contains('so-depois')), 'abre já no depois grande');

  /* ---- opção A: na tela inicial ---- */
  let e = await est();
  diz(e.jeito === 'a' && e.vista === 'escolha' && e.plano.length === 0, 'opção A começa na escolha, sem nada marcado', e);
  await p.screenshot({ path: R + 'idx-a1-' + W + '.png' });
  await t('.s9-m[data-mat="qui"]'); await t('.s9-t >> nth=4'); e = await est();
  diz(e.vista === 'inicio' && e.plano.length === 1 && e.plano[0].startsWith('qui|'), 'A: dois toques (matéria, tema) põem a tarefa', e.plano);
  await t('.bp-mais9 button'); await t('.s9-m[data-k="rev"]'); e = await est();
  diz(e.plano.length === 2 && e.plano[1] === 'rev', 'A: "+" e Revisão com o dedo', e.plano);
  await t('.bp-mais9 button');
  const q = dep.locator('.s9-busca input'); await q.evaluate((el) => el.scrollIntoView({ block: 'center' })); await q.tap(); await q.fill('citologia'); await p.waitForTimeout(400);
  await t('.s9-t >> nth=0'); e = await est();
  diz(e.plano.length === 3 && e.plano[2].startsWith('bio|'), 'A: busca e toque no resultado', e.plano);
  await t('.bp-mais9 button'); await t('.s9-m[data-mat="geo"]'); await t('.s9-tit .s9-volta'); await t('.s9-m[data-mat="his"]'); await t('.s9-t >> nth=0'); e = await est();
  diz(e.plano.length === 4 && e.plano[3].startsWith('his|'), 'A: voltar para Matérias e escolher outra', e.plano);
  diz(await dep.locator('.bp-mais9').count() === 0, 'A: com 4 tarefas o "+" some');
  await p.waitForTimeout(500); await p.screenshot({ path: R + 'idx-a2-' + W + '.png' });
  await t('.bp-p:not([aria-current="true"]) .bp-aba'); await t('.bp-p[aria-current="true"] .pz-feito'); let s = await bp();
  diz(s.feitas.length === 1, 'A: toque abre outro cartão e marca como feita', s.feitas);
  await t('.bp-p[aria-current="true"] .bp-tira9'); e = await est();
  diz(e.plano.length === 3, 'A: toque no X tira a tarefa', e.plano);
  await t('.bp-mais9 button'); await t('.s9-volta[data-fecha]'); diz((await est()).vista === 'inicio', 'A: "Plano" volta aos cartões');

  /* ---- opção B pelos botões da comparação ---- */
  await comp.locator('#jeito button[data-j="b"]').tap(); await p.waitForTimeout(800); e = await est();
  diz(e.jeito === 'b' && e.vista === 'inicio' && e.plano.length === 0, 'botão "Opção B" troca e recomeça vazio', e);
  await t('.bp-vz-bt'); e = await est();
  diz(e.vista === 'tela', 'B: toque em "Montar meu plano" abre a outra tela', e);
  await p.waitForTimeout(500);
  diz(await p.evaluate(`(() => { const f = document.getElementById('op9-quadro'); const fr = f.getBoundingClientRect(); const d = f.contentDocument.getElementById('depois'); const dr = d.getBoundingClientRect(); const h = d.contentDocument.getElementById('t9-t').getBoundingClientRect(); const esc = dr.width / d.offsetWidth; const y = fr.top + dr.top + h.top * esc; return y > 0 && y < innerHeight - 100; })()`), 'B: o título da tela fica à vista');
  await p.screenshot({ path: R + 'idx-b1-' + W + '.png' });
  await t('.s9-m[data-mat="mat"]'); await t('.s9-t >> nth=8'); await t('.s9-m[data-k="rev"]'); await t('.s9-m[data-mat="fs"]'); await t('.s9-t >> nth=2'); e = await est();
  diz(e.rascunho.length === 3, 'B: três tarefas com o dedo', e.rascunho);
  await t('.t9-i.on .t9-x'); e = await est(); diz(e.rascunho.length === 2, 'B: toque no X da vaga tira', e.rascunho);
  await p.screenshot({ path: R + 'idx-b2-' + W + '.png' });
  await t('.t9-pronto'); e = await est();
  diz(e.vista === 'inicio' && e.plano.length === 2, 'B: toque em Pronto volta com os cartões', e);
  await p.waitForTimeout(500); await p.screenshot({ path: R + 'idx-b3-' + W + '.png' });
  await t('.bp-editar'); await t('.t9-volta'); e = await est(); diz(e.vista === 'inicio' && e.plano.length === 2, 'B: Editar plano e voltar por "Início"', e);

  /* ---- escolher pelos cartões da página de aprovação ---- */
  await p.locator('input[name=iop9][data-j="a"]').check(); await p.waitForTimeout(900); e = await est();
  diz(e.jeito === 'a', 'escolher "Opção A" embaixo mostra a opção A no quadro', e.jeito);
  diz(await comp.locator('#jeito button[data-j="a"]').getAttribute('aria-pressed') === 'true', 'o botão do topo acompanha');
  await comp.locator('#vista button[data-v="lado"]').tap(); await p.waitForTimeout(900);
  diz(await comp.locator('#antes').isVisible(), 'antes e depois lado a lado');
  await comp.locator('#vista button[data-v="depois"]').tap(); await p.waitForTimeout(600);
  await comp.locator('#larg button[data-w="1280"]').tap(); await p.waitForTimeout(900);
  diz(await comp.locator('#depois').evaluate((f) => f.style.width === '1280px'), 'troca a largura para 1280');
  await p.locator('#op9-obs').fill('teste'); await p.locator('#op9-salvar').tap(); await p.waitForTimeout(1500);
  diz((await p.locator('#r-iop9').textContent()).trim() === 'Opção A', 'resumo mostra a opção escolhida', await p.locator('#r-iop9').textContent());
  diz(/salva|guardada/i.test(await p.locator('#op9-estado').textContent()), 'salvar dá retorno', await p.locator('#op9-estado').textContent());
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'página de aprovação sem rolagem lateral');
  diz(errs.length === 0, 'sem erros', errs);
  console.log(W, ok, 'passaram,', falha, 'falharam');
  await b.close(); process.exit(falha ? 1 : 0);
})();
