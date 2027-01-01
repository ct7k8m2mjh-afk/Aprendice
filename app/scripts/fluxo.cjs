// Teste de ponta a ponta no navegador: percorre os fluxos principais como um aluno, em 1440 px claro e 1280 px escuro
// (só computador, por enquanto: decisão do dono, 13/12/2026).
// Uso: node scripts/fluxo.cjs [endereço]   (sem endereço, usa BASE ou o `npm run dev` em http://localhost:5173/)
//   ex.: node scripts/fluxo.cjs http://127.0.0.1:4830/
const { chromium } = require('playwright');
const assert = require('assert');
const endereco = process.argv[2] || process.env.BASE || 'http://localhost:5173/';
const BASE = endereco.endsWith('/') ? endereco : endereco + '/';
const VISTAS = [[1440, 'claro'], [1280, 'escuro']];
const TEMA = { claro: ['Tema claro', 'light'], escuro: ['Tema escuro', 'dark'] };

async function percorre(b, largura, tema) {
  const ctx = await b.newContext({ viewport: { width: largura, height: 900 } });
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  const estado = () => p.evaluate(() => JSON.parse(localStorage.getItem('aprendice.v1') || 'null'));
  // texto de uma peça da tela, com os espaços que não quebram trocados por espaço comum
  const texto = async (sel) => (await p.textContent(sel)).replace(/\s+/g, ' ').trim();
  const passo = (t) => console.log('  ok  ' + t);
  const poeTema = async (t) => {
    await p.click(`.tema-seg button[title="${TEMA[t][0]}"]`);
    assert.strictEqual(await p.evaluate(() => document.documentElement.dataset.theme), TEMA[t][1]);
  };
  console.log(`${largura} px, tema ${tema}`);

  // 1. login de demonstração e boas-vindas (provas-alvo e meta)
  await p.goto(BASE + '#/login');
  await p.waitForSelector('#ent-email');
  await p.waitForSelector('.abertura', { state: 'detached' }); // a abertura animada do logo cobre a tela
  await poeTema(tema);
  await p.fill('#ent-email', 'teste.fluxo@x.com');
  await p.fill('#ent-senha', '123456');
  await p.click('.l-botao');
  await p.click('.ep-item:has-text("Fuvest")');
  await p.click('.bv-acoes >> text=Continuar');
  await p.click('.bv-acoes >> text=Começar a estudar');
  await p.waitForSelector('.perfil-chip');
  assert.match(await texto('.perfil-chip .nome'), /Teste/);
  await p.waitForTimeout(500);
  let e = await estado();
  assert.deepStrictEqual(e.perfil.provasAlvo.sort(), ['enem', 'fuvest']);
  assert.strictEqual(e.perfil.meta, 150);
  passo('entrada: login de demonstração, provas-alvo (ENEM + Fuvest) e meta salvos');

  // 2. responder uma questão errando
  await p.goto(BASE + '#/m/bio/q/P0e6c3a7?ctx=escada');
  await p.waitForSelector('.alts');
  await p.keyboard.press('A');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.resolucao');
  assert.match(await texto('.res-cab h2'), /Você marcou A\. A resposta correta é B/);
  assert.match(await texto('.resolucao .cor-bloco >> nth=0'), /Por que eu errei/, 'a correção começa pela letra marcada');
  passo('questão: erro registrado e correção começa por “Por que eu errei”');

  // 3. recarregar e conferir que o progresso ficou
  await p.waitForTimeout(500);
  await p.reload();
  await p.waitForSelector('.alts');
  e = await estado();
  const t = e.materias.bio.q.P0e6c3a7.tent;
  assert.strictEqual(t.length, 1); assert.strictEqual(t[0].letra, 'A'); assert.strictEqual(t[0].ok, false);
  passo('progresso persiste depois de recarregar a página');

  // 4. a questão volta na revisão (vence amanhã: força a data)
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('aprendice.v1')); e.materias.bio.q.P0e6c3a7.tent[0].ts -= 2 * 864e5; localStorage.setItem('aprendice.v1', JSON.stringify(e)); });
  await p.goto(BASE + '#/revisao?aba=questoes'); await p.reload(); // endereço antigo: leva ao Início
  await p.waitForSelector('a[href*="/inicio/revisar?seguir="]');
  await p.click('a[href*="/inicio/revisar?seguir="]');
  await p.waitForURL(/\/m\/bio\/q\/P0e6c3a7/);
  passo('revisão espaçada: a questão errada volta pela Revisão de hoje, no Início');

  // 5. flashcard: resposta de uma palavra, correção no aparelho, voto e próximo cartão
  const mat = await (await ctx.request.get(BASE + 'conteudo/bio/materia.json')).json();
  const cartao = mat.flash.find((c) => /^\p{L}+$/u.test(c.verso));
  assert.ok(cartao, 'há um cartão com resposta de uma palavra só');
  await p.goto(BASE + '#/flashcards?m=bio&c=' + cartao.id);
  await p.waitForSelector('.fcard-linha');
  await p.fill('.fcard-linha', cartao.verso);
  await p.click('.fcard-cx-enviar');
  await p.waitForSelector('.fcard-ver');
  const ver = await texto('.fcard-ver');
  assert.strictEqual(ver, 'Você acertou');
  assert.strictEqual(await texto('.fcard-pal'), cartao.verso, 'a resposta certa aparece grande');
  await p.click('.fcard-sim');
  await p.click('.fcard-px');
  await p.waitForTimeout(1200);
  e = await estado();
  assert.deepStrictEqual(Object.keys(e.materias.bio.flash), [cartao.id], 'cartão registrado');
  assert.strictEqual(e.materias.bio.flash[cartao.id].hist[0].v, 'a');
  assert.strictEqual(e.materias.bio.flg[cartao.id].g, 1, 'voto Curtiu registrado');
  passo(`flashcard: correção (“${ver}”), voto e agendamento salvos`);

  // 6. treino geral: responder o primeiro item e sair; ao voltar, retoma
  await p.goto(BASE + '#/m/qui/treino?comecar=1');
  await p.waitForSelector('.alts, .fcard-linha, .cz-in');
  if (await p.isVisible('.alts')) { await p.keyboard.press('C'); await p.keyboard.press('Enter'); await p.waitForSelector('.resolucao'); await p.click('.q-acoes >> text=Continuar'); }
  else if (await p.isVisible('.fcard-linha')) { await p.click('.fcard-cx-gab'); await p.click('.fcard-px'); await p.waitForTimeout(800); }
  else { await p.click('text=Não sei: ver a resposta'); await p.click('.nota.n-e'); }
  await p.waitForTimeout(500);
  e = await estado();
  assert.strictEqual(e.treino.qui.i, 1);
  await p.goto(BASE + '#/m/qui');
  await p.waitForSelector('text=Retomar (2 de');
  passo('treino geral: salvo no meio e oferece “Retomar”');

  // 7. simulado de prova completa (UEL 2026): começar, responder 2, entregar; resultado por matéria
  await p.goto(BASE + '#/simulados');
  await p.waitForSelector('text=ENEM');
  assert.strictEqual(await p.locator('text=Por objetivo').count(), 0, 'sem simulado por objetivo');
  await p.goto(BASE + '#/simulados/prova/uel-2026');
  await p.click('text=Começar simulado');
  await p.waitForSelector('.alts');
  await p.waitForSelector('.q-print img, .q-transcricao');
  await p.keyboard.press('B');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(300);
  await p.keyboard.press('D');
  await p.click('.q-barra >> text=Entregar');
  await p.click('text=Entregar e ver resultado');
  await p.waitForSelector('.res-sim');
  await p.waitForTimeout(600);
  e = await estado();
  const f = e.simuladosFeitos[0];
  assert.strictEqual(f.total, 59); assert.strictEqual(f.itens.filter((x) => x.letra).length, 2);
  assert.ok(f.porArea && Object.keys(f.porArea).length >= 2, 'resultado por matéria');
  assert.strictEqual(e.simulado, null);
  await p.click('button.gq >> nth=0');
  await p.waitForSelector('.q-print img, .q-transcricao');
  passo(`simulado UEL 2026 (prova completa, ${f.total} questões): entregue com 2 respondidas, ${f.acertos} acertos, resultado por matéria e a questão da prova`);

  // 7b. simulado inexistente (edição parcial antiga) não abre
  await p.goto(BASE + '#/simulados/prova/' + encodeURIComponent('Fuvest|2020|1ª fase'));
  await p.waitForSelector('text=Simulado não encontrado');
  passo('simulado que não existe: aviso “Simulado não encontrado”');

  // 8. importar progresso no formato do protótipo
  const S = { q: { P0a240e7: { tent: [{ letra: 'D', ok: true, ts: 1761900000000, seg: 40 }] } }, ult: 'P0a240e7', sims: [], flash: {}, flg: {}, sessoes: [] };
  await p.goto(BASE + '#/config');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Importar progresso')]);
  await fc.setFiles({ name: 'progresso.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(S)) });
  await p.waitForSelector('.toast');
  assert.match(await texto('.toast'), /Progresso importado: 1 questões/);
  await p.waitForTimeout(400);
  e = await estado();
  assert.ok(e.materias.bio.q.P0a240e7 && e.materias.bio.q.P0e6c3a7, 'importou sem apagar o que havia');
  passo('importação do arquivo do protótipo: junta sem apagar');

  // 9. troca de tema e busca
  await p.goto(BASE + '#/');
  await poeTema(tema === 'claro' ? 'escuro' : 'claro');
  await p.keyboard.press('Control+K');
  await p.fill('.busca input', 'osmose');
  await p.waitForSelector('.busca-item');
  passo('troca de tema e busca (Ctrl K) funcionando');

  await ctx.close();
  return erros;
}

(async () => {
  const b = await chromium.launch();
  const erros = [];
  for (const [largura, tema] of VISTAS) erros.push(...(await percorre(b, largura, tema)).map((x) => `${largura} ${tema}: ${x}`));
  await b.close();
  if (erros.length) { console.log('ERROS NA PÁGINA:\n' + erros.join('\n')); process.exit(1); }
  console.log('Todos os fluxos passaram.');
})().catch((err) => { console.error('FALHOU:', err.message); process.exit(1); });
