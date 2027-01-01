// Rodada 8: toques de dedo (tap) em todo o caminho, dentro da página de aprovação (index.html > inicio-pro8.html > inicio/pro8.html).
const { chromium } = require('playwright');
const W = Number(process.argv[2] || 1280);
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio8/r/';
let ok = 0, falha = 0; const diz = (c, t, x) => { if (c) ok++; else { falha++; console.log('FALHA', W, t, x === undefined ? '' : JSON.stringify(x)); } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto('http://localhost:8942/index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(6000);
  diz(await p.evaluate(() => document.querySelector('main section, section').id === 'inicio-op2-formas'), 'a proposta nova é a primeira da página');
  await p.locator('#inicio-op2-formas').scrollIntoViewIfNeeded();
  const comp = p.frameLocator('#op8-quadro'), dep = comp.frameLocator('#depois');
  const est = () => p.evaluate(() => document.getElementById('op8-quadro').contentDocument.getElementById('depois').contentWindow.__plano8.estado());
  const bp = () => p.evaluate(() => document.getElementById('op8-quadro').contentDocument.getElementById('depois').contentWindow.__bp.estado());
  const t = async (sel) => { try { const l = dep.locator(sel).first(); await l.evaluate((el) => el.scrollIntoView({ block: 'center' }), null, { timeout: 8000 }); await p.waitForTimeout(120); await l.tap({ timeout: 8000 }); } catch (x) { falha++; console.log('FALHA', W, 'toque em', sel, String(x.message).split('\n')[0].slice(0, 120)); } await p.waitForTimeout(450); };
  diz(await comp.locator('#lado').evaluate((e) => e.classList.contains('so-depois')), 'abre já no depois grande');
  diz((await est()).vista === 'vazio', 'começa na caixa vazia');
  await t('.bp-vz-bt'); let e = await est();
  diz(e.vista === 'monta' && e.rascunho.dias.hoje.length === 0, 'toque abre o montador sem nada marcado', e.rascunho.dias);
  // forma 1
  await t('.mt-filtros [data-amat="bio"]'); await t('.mt-a-th'); await t('.mt-a-cs .mt-l >> nth=1'); e = await est();
  diz(e.rascunho.dias.hoje.length === 1 && e.rascunho.dias.hoje[0].startsWith('bio|'), 'forma 1: filtro, tema e conteúdo com o dedo', e.rascunho.dias.hoje);
  await p.screenshot({ path: R + 'idx-a-' + W + '.png' });
  // forma 2 pelos botões da comparação
  await comp.locator('#forma button[data-f="b"]').tap(); await p.waitForTimeout(700); e = await est();
  diz(e.forma === 'b' && e.rascunho.dias.hoje.length === 1, 'botão Forma 2 troca e mantém a escolha', e);
  await t('.mt-b-m[data-bmat="fis"]'); await t('.mt-chip >> nth=2'); e = await est();
  diz(e.rascunho.dias.hoje.length === 2, 'forma 2: matéria e conteúdo com o dedo', e.rascunho.dias.hoje);
  await p.screenshot({ path: R + 'idx-b-' + W + '.png' });
  // forma 3 pelo cartão de escolha da página de aprovação
  await p.locator('input[name=iop8][data-f="c"]').check(); await p.waitForTimeout(900); e = await est();
  diz(e.forma === 'c', 'escolher "Forma 3" embaixo mostra a forma 3 no quadro', e.forma);
  diz(await comp.locator('#forma button[data-f="c"]').getAttribute('aria-pressed') === 'true', 'o botão do topo acompanha');
  await p.locator('#inicio-op2-formas').scrollIntoViewIfNeeded();
  await t('.mt-c-b[data-cmat="his"]'); await t('.mt-c-2 .mt-c-b >> nth=1'); await t('.mt-c-3 .mt-l >> nth=1'); e = await est();
  diz(e.rascunho.dias.hoje.length === 3, 'forma 3: três colunas com o dedo', e.rascunho.dias.hoje);
  await p.screenshot({ path: R + 'idx-c-' + W + '.png' });
  // busca digitando
  const q = dep.locator('#mt-q'); await q.evaluate((el) => el.scrollIntoView({ block: 'center' })); await q.tap(); await q.fill('logaritmo'); await p.waitForTimeout(400);
  await t('.mt-res .mt-l'); e = await est();
  diz(e.rascunho.dias.hoje.length === 4, 'busca e toque no resultado', e.rascunho.dias.hoje);
  await dep.locator('.mt-res .mt-l[aria-disabled="true"]').first().tap({ force: true }); await p.waitForTimeout(300);
  diz(/Plano cheio/.test(await dep.locator('.mt-aviso').textContent()), 'aviso de plano cheio ao tocar numa quinta');
  await t('.mt-limpa-q');
  await t('.mt-v-x'); e = await est(); diz(e.rascunho.dias.hoje.length === 3, 'toque no x tira a tarefa');
  // semana e folga
  await t('.bp-mt-modo button >> nth=1'); diz(await dep.locator('.bp-mt-dias').isVisible(), 'toque em Semana');
  await t('.bp-mt-dia >> nth=2'); await t('.mt-rev'); e = await est();
  diz(e.rascunho.dia === 'sab' && e.rascunho.dias.sab.join() === 'rev', 'sábado: Revisão com o dedo', e.rascunho.dias);
  await t('.bp-mt-dia >> nth=3 >> .bp-mt-folga'); e = await est(); diz(!!e.rascunho.folga.dom, 'toque marca folga no domingo', e.rascunho.folga);
  await t('.bp-mt-ok'); e = await est();
  diz(e.vista === 'cartoes' && e.plano.dias.hoje.length === 3, 'toque monta o plano', e.plano);
  await p.waitForTimeout(600); await p.screenshot({ path: R + 'idx-cartoes-' + W + '.png' });
  await t('.bp-p:not([aria-current="true"])'); await t('.bp-p[aria-current="true"] .pz-feito'); let s = await bp();
  diz(s.feitas.length === 1, 'toque abre cartão e marca como feita', s.feitas);
  await t('.bp-dias button >> nth=2'); s = await bp(); diz(s.dia === 'sab' && s.ids.join() === 'rev', 'toque mostra sábado', s);
  await t('.bp-dias button >> nth=3'); diz(await dep.locator('.bp-folga').count() === 1, 'domingo de folga');
  await t('.bp-editar'); e = await est(); diz(e.vista === 'monta' && e.rascunho.dias.hoje.length === 3, 'toque em Editar plano');
  await t('.bp-mt-link:has-text("Cancelar")'); diz((await est()).vista === 'cartoes', 'toque em Cancelar volta aos cartões');
  // antes e depois, largura
  await comp.locator('#vista button[data-v="lado"]').tap(); await p.waitForTimeout(900);
  diz(await comp.locator('#antes').isVisible(), 'antes e depois lado a lado');
  await comp.locator('#vista button[data-v="depois"]').tap(); await p.waitForTimeout(600);
  await comp.locator('#larg button[data-w="1280"]').tap(); await p.waitForTimeout(900);
  diz(await comp.locator('#depois').evaluate((f) => f.style.width === '1280px'), 'troca a largura para 1280');
  // salvar a resposta (sem banco aqui: fica no navegador)
  await p.locator('#op8-obs').fill('teste'); await p.locator('#op8-salvar').tap(); await p.waitForTimeout(1500);
  diz((await p.locator('#r-iop8').textContent()).trim() === 'Forma 3', 'resumo mostra a forma escolhida', await p.locator('#r-iop8').textContent());
  diz(/salva|guardada/i.test(await p.locator('#op8-estado').textContent()), 'salvar dá retorno', await p.locator('#op8-estado').textContent());
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'página de aprovação sem rolagem lateral');
  diz(await p.evaluate(() => ['inicio-op2', 'inicio-tres', 'inicio-novo', 'inicio-pro'].every((i) => !!document.getElementById(i))), 'as propostas antigas continuam na página');
  diz(errs.length === 0, 'sem erro', errs.slice(0, 3));
  console.log(W, 'passou', ok, 'falhou', falha);
  await b.close();
})();
