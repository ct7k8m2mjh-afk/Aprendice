// Teste de fumaça no navegador: entra com a conta de demonstração e abre cada tela pedida nas três janelas do princípio 9 do CLAUDE.md
// (só computador), ao mesmo tempo: 1440×900 claro, 1366×657 claro (notebook com as barras do navegador) e 1280×720 escuro. A barra de rolagem fica
// à vista, como nos computadores comuns (escondida, ela não mostra o que muda quando aparece). Para cada tela: erros no console, rolagem
// lateral e um print, com a largura e a altura da janela no nome.
//   node ferramentas/coordenacao/fumaca.cjs <endereço do site> <pasta dos prints> <rota> [rota…]
//   ex.: node ferramentas/coordenacao/fumaca.cjs http://127.0.0.1:4830/ /tmp/prints '#/' '#/flashcards?carta=bio-d001'
// Rota com "=>texto" no fim digita o texto no primeiro campo e aperta Enter antes do print (ex.: '#/flashcards?carta=qui-d002=>SO4').
// Sai com 1 se alguma tela teve erro ou rolagem lateral. ESPERA=ms muda a espera antes do print (padrão 2500).
const { chromium } = require('playwright');
const [, , baseArg, pasta, ...rotas] = process.argv;
if (!baseArg || !pasta || !rotas.length) { console.error('uso: fumaca.cjs <site> <pasta> <rota> [rota…]'); process.exit(2); }
const B = baseArg.endsWith('/') ? baseArg : baseArg + '/';
const ESPERA = Number(process.env.ESPERA || 2500);
const TELAS = [[1440, 900, 'light'], [1366, 657, 'light'], [1280, 720, 'dark']];
require('fs').mkdirSync(pasta, { recursive: true });

(async () => {
  const br = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  const linhas = [];
  let ruim = false;
  // cada tela em cada largura tem a sua conta nova: uma tela não herda o estado da anterior (ex.: sessão de flashcards em andamento)
  const fila = TELAS.flatMap(([w, h, tema]) => rotas.map((r, i) => ({ w, h, tema, r, i })));
  async function uma({ w, h, tema, r, i }) {
    const ctx = await br.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    const erros = [];
    p.on('pageerror', (e) => erros.push(e.message.slice(0, 140)));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 140)); });
    await p.goto(B + '#/login'); await p.waitForTimeout(1500);
    await p.fill('#ent-email', `fumaca${w}${h}${tema}${i}x${Date.now() % 100000}@x.com`); await p.fill('#ent-senha', '123456'); await p.click('.l-botao');
    await p.waitForTimeout(1500);
    for (let k = 0; k < 8 && p.url().includes('boas-vindas'); k++) {
      await p.locator('button:has-text("Continuar"), button:has-text("Começar"), button:has-text("Pronto")').last().click().catch(() => {});
      await p.waitForTimeout(500);
    }
    const poeTema = () => p.evaluate((t) => document.documentElement.setAttribute('data-theme', t), tema);
    const [rota, digita] = r.split('=>');
    erros.length = 0;
    await poeTema();
    await p.goto(B + rota); await p.waitForTimeout(ESPERA);
    await poeTema();
    let semCampo = false;
    if (digita !== undefined) {
      // o campo de resposta da tela (fora da busca do topo)
      const campo = p.locator('main input:not([type=hidden]), main textarea').first();
      if (await campo.count()) { await campo.fill(digita); await p.keyboard.press('Enter'); await p.waitForTimeout(ESPERA); } else semCampo = true;
    }
    const lateral = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const texto = await p.locator('body').innerText();
    const veredito = texto.match(/Você acertou|Você errou|Foi quase/)?.[0] || '';
    const perdida = /Página não encontrada/i.test(texto); // rota que não existe não é tela conferida
    const arq = `${pasta}/${String(i + 1).padStart(2, '0')}-${w}x${h}-${tema}.png`;
    await p.screenshot({ path: arq });
    if (erros.length || lateral || semCampo || perdida) ruim = true;
    linhas.push(`${r} | ${w}x${h} ${tema} | erros=${erros.length ? erros.join(' ; ') : 0} | rolagem lateral=${lateral ? 'SIM' : 'não'}${semCampo ? ' | SEM CAMPO PARA DIGITAR' : ''}${perdida ? ' | PÁGINA NÃO ENCONTRADA' : ''}${veredito ? ' | ' + veredito : ''} | ${arq}`);
    await ctx.close();
  }
  // até 6 telas ao mesmo tempo
  const trabalhadores = Array.from({ length: Math.min(6, fila.length) }, async () => { while (fila.length) await uma(fila.shift()); });
  await Promise.all(trabalhadores);
  console.log(linhas.sort().join('\n'));
  console.log(ruim ? 'FUMAÇA: FALHOU' : 'FUMAÇA: OK');
  await br.close();
  process.exit(ruim ? 1 : 0);
})();
