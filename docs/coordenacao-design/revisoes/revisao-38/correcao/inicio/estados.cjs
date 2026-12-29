// preparação de cada estado da tela (roda com Playwright; cliques de preparação por el.click())
const cl = (page, sel, n = 0) => page.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n]; if (!e) throw new Error('sem ' + s + ' [' + n + ']'); e.click(); }, [sel, n]);
const espera = (page, ms) => page.waitForTimeout(ms);
// põe um tema no plano (jeito a): matéria e depois o tema
async function poeTema(page, mat, i = 0) {
  if (await page.$('.bp-mais9 button')) { await cl(page, '.bp-mais9 button'); await espera(page, 80); }
  if (mat === 'rev') { await cl(page, '.s9-m[data-k="rev"]'); await espera(page, 120); return; }
  await cl(page, `.s9-m[data-mat="${mat}"]`); await espera(page, 80);
  await cl(page, '.s9-t', i); await espera(page, 120);
}
const E = {
  inicio: async () => {},
  'menu-recolhido': async (p) => { await cl(p, '.lado .marca button'); await espera(p, 500); },
  'busca-topo': async (p) => { await cl(p, '.busca-btn'); await p.keyboard.type('gene'); await espera(p, 200); },
  'busca-topo-vazia': async (p) => { await cl(p, '.busca-btn'); await espera(p, 200); },
  perfil: async (p) => { await cl(p, '.perfil-chip'); await espera(p, 200); },
  'provas-mais': async (p) => { await cl(p, '.in2-aba.mais'); await espera(p, 200); },
  'duas-provas': async (p) => { await cl(p, '.in2-aba.mais'); await espera(p, 100); await p.evaluate(() => [...document.querySelectorAll('.pr14 button')].find((b) => b.textContent === 'ENEM').click()); await espera(p, 400); },
  'data-form': async (p) => { await cl(p, '#pz-data-bt'); await espera(p, 200); },
  'data-posta': async (p) => { await cl(p, '#pz-data-bt'); await p.fill('#pz-data-campo', '2027-11-07'); await p.keyboard.press('Enter'); await espera(p, 300); },
  'plano-temas': async (p) => { await cl(p, '.s9-m[data-mat="mat"]'); await espera(p, 200); },
  'plano-busca': async (p) => { await p.fill('#s9a-q', 'gen'); await espera(p, 200); },
  'plano-1': async (p) => { await poeTema(p, 'mat', 0); await espera(p, 400); },
  'plano-2': async (p) => { await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await espera(p, 400); },
  'plano-4': async (p) => { await poeTema(p, 'rev'); await poeTema(p, 'mat', 0); await poeTema(p, 'qui', 1); await poeTema(p, 'bio', 2); await espera(p, 400); },
  'plano-4-escolha': async (p) => { await E['plano-4'](p); },
  'plano-completo': async (p) => { await E['plano-4'](p); for (let i = 0; i < 4; i++) { await p.evaluate((i) => document.querySelectorAll('.bp-p .pz-feito')[i].click(), i); await espera(p, 60); } await espera(p, 1800); },
  'meta-mudar': async (p) => { await cl(p, '.mt17-muda'); await espera(p, 200); },
  'destino-q': async (p) => { await poeTema(p, 'mat', 0); await espera(p, 300); await cl(p, '.bp-p[aria-current="true"] .pz-tecla-g'); await espera(p, 300); },
  'destino-m': async (p) => { await p.evaluate(() => window.vai14('m/mat')); await espera(p, 300); },
  estatisticas: async (p) => { await p.evaluate(() => document.querySelector('.pv-todos').scrollIntoView()); await espera(p, 300); await cl(p, '.pv-todos'); await espera(p, 2500); },
  pista: async (p) => { await p.evaluate(() => document.querySelector('.pv').scrollIntoView({ block: 'center' })); await espera(p, 7000); },
  // aluno novo
  'prova-busca': async (p) => { await p.click('#sp18-campo'); await p.keyboard.type('uni'); await espera(p, 250); },
  'prova-unesp': async (p) => { await p.evaluate(() => document.querySelector('.sp17-lista button[data-prova="Unesp"]').click()); await espera(p, 500); },
  'prova-enem': async (p) => { await p.evaluate(() => document.querySelector('.sp17-lista button[data-prova="ENEM"]').click()); await espera(p, 500); },
  'prova-ita': async (p) => { await p.click('#sp18-campo'); await p.keyboard.type('ITA'); await espera(p, 250); await p.keyboard.press('Enter'); await espera(p, 500); },
  'meta-150': async (p) => { await cl(p, '.mt17-op', 2); await espera(p, 300); },
  'novo-completo': async (p) => { await E['prova-unesp'](p); await cl(p, '.mt17-op', 2); await espera(p, 200); await poeTema(p, 'mat', 0); await espera(p, 300); },
};
module.exports = { E, cl, poeTema, espera };
