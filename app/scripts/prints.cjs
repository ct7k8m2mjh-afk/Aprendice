// Tira prints das telas em 1280 e 1440 px, claro e escuro (só computador, por enquanto: decisão do dono, 13/12/2026).
// Uso: node scripts/prints.cjs [saida] [filtro] [endereço]   (sem endereço, usa BASE ou http://localhost:5173/)
//   ex.: node scripts/prints.cjs /tmp/prints questao http://127.0.0.1:4830/   (o filtro vale para a tela ou a vista: 1440, escuro)
// DEMO=1 usa progresso de demonstração (scripts/demo.cjs). ESPERA=ms muda a espera depois da abertura do logo (padrão 2500).
// Sai com 1 se alguma tela teve erro no console ou não abriu no endereço pedido.
const { chromium } = require('playwright');
const SAIDA = process.argv[2] || 'prints';
const FILTRO = process.argv[3] || '';
const endereco = process.argv[4] || process.env.BASE || 'http://localhost:5173/';
const BASE = endereco.endsWith('/') ? endereco : endereco + '/';
const ESPERA = Number(process.env.ESPERA || 2500);
const DEMO = process.env.DEMO === '1' ? require('./demo.cjs')() : null;
const PERFIL = { nome: 'Ana Souza', email: '', provasAlvo: ['enem', 'fuvest', 'unesp', 'santacasa'], meta: 150, criadoEm: Date.now() };
const TELAS = [
  ['entrada', '#/login', { semPerfil: true }],
  ['boas-vindas-provas', '#/login', { semPerfil: true, entrar: 1 }],
  ['boas-vindas-ritmo', '#/login', { semPerfil: true, entrar: 2 }],
  ['inicio', '#/'],
  ['materias', '#/materias'],
  ['materia-bio', '#/m/bio'],
  ['tema', '#/m/qui/tema/Q01'],
  ['escada', '#/m/bio/escada/B01.1'],
  ['questao', '#/m/bio/q/P0e6c3a7?ctx=escada'],
  ['questao-resolucao', '#/m/bio/q/P0e6c3a7?ctx=escada', { responder: 'A', inteira: true }], // em 1280 px a correção fica embaixo da questão
  ['treino', '#/m/mat/treino'],
  ['treino-geral', '#/treino-geral'],
  ['flashcards', '#/flashcards'],
  ['flashcards-materia', '#/m/qui/flashcards'],
  ['flash-sessao', '#/m/bio/flashcards/sessao'],
  ['flash-corrigido', '#/m/bio/flashcards/sessao', { digitar: 'mitose' }],
  ['simulados', '#/simulados'],
  ['simulados-conteudo', '#/simulados?aba=conteudo'],
  ['simulado-prova', '#/simulados/prova/enem-2025'],
  ['revisao', '#/revisao'],
  ['revisao-questoes', '#/revisao?aba=questoes'],
  ['provas', '#/provas'],
  ['prova-detalhe', '#/provas/fuvest'],
  ['materia-fisica', '#/m/fis'],
  ['tema-fisica', '#/m/fis/tema/F02'],
  ['materia-geografia', '#/m/geo'],
  ['config', '#/config'],
  ['privacidade', '#/privacidade'],
];
const VISTAS = [['1280-claro', 1280, 800, 'claro'], ['1280-escuro', 1280, 800, 'escuro'], ['1440-claro', 1440, 900, 'claro'], ['1440-escuro', 1440, 900, 'escuro']];

/** A abertura animada do logo cobre a tela em cada carregamento: espera a tela montar e a abertura sair. */
const semAbertura = (p) => p.waitForFunction(() => !!document.querySelector('#raiz')?.children.length && !document.querySelector('.abertura'));

/** Entra com a conta de demonstração; para na escolha das provas-alvo (a conta ainda não tem perfil). */
async function entra(p) {
  await p.waitForSelector('#ent-email');
  await p.fill('#ent-email', 'ana.souza@x.com');
  await p.fill('#ent-senha', '123456');
  await p.click('.l-botao');
  await p.waitForSelector('.ep-item');
}

(async () => {
  require('fs').mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch();
  const erros = [];
  // o estado de partida é o que o próprio site grava ao entrar (o formato salvo de hoje); o perfil, o tema e o progresso
  // de demonstração entram por cima dele, tela por tela
  const c0 = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p0 = await c0.newPage();
  await p0.goto(BASE + '#/login');
  await semAbertura(p0);
  await entra(p0);
  await p0.waitForTimeout(500);
  const conta = await p0.evaluate(() => JSON.parse(localStorage.getItem('aprendice.v1')));
  await c0.close();

  async function uma([vn, w, h, tema], [nome, rota, op = {}]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erros.push(`${vn}/${nome}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(`${vn}/${nome} console: ${m.text()} ${m.location().url}`); });
    try {
      await ctx.addInitScript(([conta, perfil, tema, sem, demo]) => {
        if (sessionStorage.getItem('__prep')) return;
        sessionStorage.setItem('__prep', '1');
        const e = { ...conta, ...(sem ? { senhasLocais: {} } : demo) };
        e.perfil = sem ? null : perfil; e.pref = { ...conta.pref, tema };
        localStorage.setItem('aprendice.v1', JSON.stringify(e));
      }, [conta, PERFIL, tema, !!op.semPerfil, DEMO]);
      await p.goto(BASE + rota);
      await semAbertura(p);
      await p.waitForTimeout(ESPERA);
      if (op.entrar) await entra(p);
      if (op.entrar === 2) await p.click('.bv-acoes >> text=Continuar');
      if (op.responder) { await p.waitForSelector('.alts'); await p.keyboard.press(op.responder); await p.keyboard.press('Enter'); await p.waitForSelector('.resolucao'); }
      if (op.digitar) { await p.fill('.fcard-linha', op.digitar); await p.keyboard.press('Enter'); await p.waitForSelector('.fcard-ver'); }
      if (op.entrar || op.responder || op.digitar) { await p.waitForTimeout(1500); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); }
      // tela que saiu do site ou mudou de endereço não passa como conferida
      if (!op.semPerfil && !p.url().includes(rota.split('?')[0])) erros.push(`${vn}/${nome}: ${rota} levou a ${p.url()}`);
      if (await p.locator('text=Página não encontrada').count()) erros.push(`${vn}/${nome}: ${rota} não existe`);
      await p.screenshot({ path: `${SAIDA}/${nome}-${vn}.png`, fullPage: !!op.inteira });
    } catch (e) { erros.push(`${vn}/${nome}: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  const fila = VISTAS.flatMap((v) => TELAS.filter(([nome]) => !FILTRO || nome.includes(FILTRO) || v[0].includes(FILTRO)).map((t) => [v, t]));
  const total = fila.length;
  // até 4 telas ao mesmo tempo
  await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await uma(...fila.shift()); }));
  await b.close();
  console.log(`${total} telas em ${SAIDA}`);
  console.log(erros.length ? erros.sort().join('\n') : 'sem erros');
  process.exit(erros.length ? 1 : 0);
})().catch((err) => { console.error('FALHOU:', err.message); process.exit(1); });
