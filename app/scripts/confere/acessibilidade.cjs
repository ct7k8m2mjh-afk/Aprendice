/**
 * Conferência automática de acessibilidade e contraste (axe-core) nas abas do site, no computador, claro e escuro.
 * Uso (com o site local no ar em http://127.0.0.1:5173):
 *   node scripts/confere/acessibilidade.cjs                 todas as abas da lista abaixo
 *   node scripts/confere/acessibilidade.cjs /simulados /m/bio   só estas rotas
 * Saída: cada problema com a regra, quantos elementos e um seletor de exemplo. Termina com o total.
 * Registro: docs/revisao-site/atelie/FERRAMENTAS.md
 */
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const BASE = process.env.SITE || 'http://127.0.0.1:5173';
const ROTAS = process.argv.slice(2).length ? process.argv.slice(2) : [
  '/', '/materias', '/m/mat', '/m/bio', '/m/bio/tema/B01', '/m/mat/escada/M01.1', '/flashcards?m=bio', '/flashcards?m=bio&so=novos',
  '/simulados', '/simulados?aba=conteudo', '/revisao', '/provas', '/config',
];

(async () => {
  const b = await chromium.launch();
  const c0 = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p0 = await c0.newPage();
  await p0.goto(BASE + '/#/');
  await p0.waitForSelector('#ent-email');
  await p0.fill('#ent-email', 'teste@exemplo.com');
  await p0.fill('#ent-senha', '123456');
  await p0.click('.l-botao');
  await p0.waitForTimeout(3000);
  for (let k = 0; k < 6; k++) {
    const bt = await p0.$('button:has-text("Continuar"), button:has-text("Começar")');
    if (!bt) break;
    await bt.click();
    await p0.waitForTimeout(1500);
  }
  const st = await c0.storageState();
  await c0.close();
  let total = 0;
  for (const tema of ['claro', 'escuro']) {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: st });
    const pg = await c.newPage();
    await pg.goto(BASE + '/#/');
    await pg.waitForTimeout(2500);
    if (tema === 'escuro') {
      await pg.evaluate(() => { const t = [...document.querySelectorAll('.tema-seg button')][1]; if (t) t.click(); });
      await pg.waitForTimeout(800);
    }
    for (const r of ROTAS) {
      await pg.goto(BASE + '/#' + r);
      await pg.waitForTimeout(2500);
      const res = await new AxeBuilder({ page: pg }).withTags(['wcag2a', 'wcag2aa']).exclude('.abertura').analyze();
      for (const v of res.violations) {
        total += v.nodes.length;
        console.log(`[${tema}] ${r}  ${v.id} (${v.impact}): ${v.nodes.length} elemento(s), ex.: ${v.nodes[0].target.join(' ')}`);
      }
    }
    await c.close();
  }
  console.log(total ? `Total: ${total} elemento(s) com problema.` : 'Nenhum problema encontrado.');
  await b.close();
  process.exit(total ? 1 : 0);
})();
