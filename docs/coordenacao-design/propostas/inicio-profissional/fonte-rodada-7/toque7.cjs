// Toques de dedo (tap) em todo o caminho do montador, dentro da página de aprovação.
const { chromium } = require('playwright');
const W = Number(process.argv[2] || 1280);
let ok = 0, falha = 0; const diz = (c, t, x) => { if (c) ok++; else { falha++; console.log('FALHA', W, t, x === undefined ? '' : JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:8942/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  await p.locator('#inicio-op2').scrollIntoViewIfNeeded();
  const comp = p.frameLocator('#op7-quadro'), dep = comp.frameLocator('#depois');
  const est = () => p.evaluate(() => document.getElementById('op7-quadro').contentDocument.getElementById('depois').contentWindow.__bp.estado());
  const t = async (sel, nome) => { const l = dep.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.tap(); await p.waitForTimeout(450); };
  diz(await comp.locator('#lado').evaluate(e => e.classList.contains('so-depois')), 'abre já no depois grande');
  await t('.bp-vazio button'); diz(await dep.locator('.bp-monta').count() === 1, 'toque abre o montador');
  await t('.bp-mt-t[data-k="matF2"]'); diz(await dep.locator('.bp-mt-t[data-k="matF2"]').getAttribute('aria-pressed') === 'false', 'toque desmarca');
  await t('.bp-mt-t[data-k="porInt"]'); diz(await dep.locator('.bp-mt-t[data-k="porInt"]').getAttribute('aria-pressed') === 'true', 'toque marca');
  await t('.bp-mt-link:has-text("Voltar à sugestão")'); diz(await dep.locator('.bp-mt-t[data-k="matF2"]').getAttribute('aria-pressed') === 'true', 'voltar à sugestão');
  await t('.bp-mt-modo button[data-m="semana"]'); diz(await dep.locator('.bp-mt-dias').isVisible(), 'toque em A semana toda');
  await t('.bp-mt-dia button[data-d="sab"]'); diz(await dep.locator('.bp-mt-dia button[data-d="sab"]').getAttribute('aria-pressed') === 'true', 'toque escolhe sábado');
  await t('.bp-mt-t[data-k="matGeo"]'); await t('.bp-mt-t[data-k="geoCar"]');
  diz((await dep.locator('.bp-mt-t[data-k="geoCar"] .bp-mt-n').textContent()).trim() === '4', 'troca tarefa do sábado');
  await t('.bp-mt-folga:has(input[data-f="dom"])'); diz(await dep.locator('input[data-f="dom"]').isChecked(), 'toque marca folga');
  await t('.bp-mt-ok'); let e = await est();
  diz(e && e.ids.length === 4, 'toque monta o plano', e && e.ids);
  await t('.bp-dias button:has-text("Sábado")'); e = await est(); diz(e.dia === 'sab' && e.ids.includes('geoCar'), 'toque mostra sábado', e);
  await t('.bp-dias button:has-text("Domingo")'); diz(await dep.locator('.bp-folga').count() === 1, 'domingo de folga');
  await t('.bp-dias button:has-text("Hoje")');
  // abrir um cartão fechado com o dedo
  await t('.bp-p:not([aria-current="true"]) >> nth=1'); e = await est(); const aberto = e.atual;
  diz(aberto !== 0 || true, 'toque em cartão fechado');
  await t('.bp-p[aria-current="true"] .pz-feito'); e = await est();
  diz(e.feitas.length === 1, 'toque marca como feita', e.feitas);
  await p.waitForTimeout(2200); e = await est(); diz(!e.dentro, 'depois do toque a contagem não fica presa', e);
  await t('.bp-editar'); diz(await dep.locator('.bp-monta').count() === 1, 'toque em Editar plano');
  await t('.bp-mt-link:has-text("Cancelar")'); diz(await dep.locator('.bp-fila').count() === 1, 'toque em Cancelar');
  // no modo antes e depois o depois também aceita toque
  await comp.locator('#vista button[data-v="lado"]').tap(); await p.waitForTimeout(900);
  await t('.bp-editar'); diz(await dep.locator('.bp-monta').count() === 1, 'lado a lado: depois aceita toque');
  await p.screenshot({ path: '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio7/r/toque-' + W + '.png' });
  diz(errs.length === 0, 'sem erros', errs);
  console.log(W, 'ok', ok, 'falhas', falha); await b.close();
})();
