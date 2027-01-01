#!/usr/bin/env node
/**
 * PROVA DE USO DOS FLASHCARDS: usa a aba como o aluno, antes de cada entrega (guia: docs/coordenacao/flashcards.md).
 *
 *   NODE_PATH=$(npm root -g) node ferramentas/visual/uso-flashcards.cjs <endereço> [pasta das fotos] [cartão,cartão…]
 *   ex.: NODE_PATH=$(npm root -g) node ferramentas/visual/uso-flashcards.cjs http://127.0.0.1:4861 /tmp/fotos geo-d042
 *   PARTE=uso faz só o uso e PARTE=fotos só as fotos: rodar as duas ao mesmo tempo leva cerca de um minuto.
 *
 * 1. Rodada inteira até o fim, nas três janelas do princípio 9, claro e escuro: só teclado, Enter segurado e clique duplo em cada botão.
 * 2. Baralho: abre um tema e volta ao mesmo lugar; tira um cartão com "Não", traz de volta e desfaz.
 * 3. Com a pasta, fotografa os seis lugares do cartão (4 desenhados e 2 copiados); com os cartões, a frente e a correção de cada um.
 * ERRO faz o programa sair com 1: também é erro um botão do cartão, da correção ou do fim da rodada fora da janela, com a página no alto.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const [, , base, pasta, lista = ''] = process.argv;
const cartoes = lista.split(',').filter(Boolean), cartao = cartoes[0], PARTE = process.env.PARTE || 'tudo';
if (!base) { console.error('uso: uso-flashcards.cjs <endereço> [pasta das fotos] [cartão,cartão…]'); process.exit(2); }
const B = base.replace(/\/$/, '');
const JANELAS = [[1440, 900], [1366, 657], [1280, 720]];
const MS = ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs'];
const DIA = 864e5, VENCIDOS = 7;
if (pasta) fs.mkdirSync(pasta, { recursive: true });

let certos = 0, errados = 0;
const diz = (nome, ok, viu = '') => { if (ok) certos++; else { errados++; console.log('ERRO ', nome, '|', String(viu).slice(0, 200)); } };

(async () => {
  const b = await chromium.launch();
  const conteudo = {};
  for (const m of MS) conteudo[m] = (await (await fetch(`${B}/conteudo/${m}/materia.json`)).json()).flash;

  // aluno de exemplo: em cada matéria, 7 cartões vencidos, 20 em dia (memorizados) e o resto novo
  // (e um Treino geral de cada matéria já aberto num cartão, para não depender do sorteio)
  const aluno = (tema) => JSON.stringify({
    versao: 1, simulado: null, simuladosFeitos: [], migradoDe: [],
    treino: Object.fromEntries(MS.map((m) => [m, { it: [{ k: 'f', id: cartao && cartao.startsWith(m + '-') ? cartao : conteudo[m][0].id }, { k: 'f', id: conteudo[m][1].id }], i: 0, res: {}, t0: Date.now() }])),
    perfil: { nome: 'Ana', email: '', provasAlvo: ['enem'], meta: 50, criadoEm: 1766000000000 },
    pref: { tema, menuFechado: false, ultimaMateria: null },
    materias: Object.fromEntries(MS.map((m) => [m, {
      q: {}, ult: null, sims: [], flg: {}, sessoes: [], revs: {}, geral: {},
      flash: Object.fromEntries(conteudo[m].slice(0, 27).map((c, i) => [c.id, i < VENCIDOS
        ? { etapa: 0, vence: Date.now() - 3e6, hist: [{ ts: Date.now() - 2 * DIA, v: 'e' }] }
        : { etapa: 2, vence: Date.now() + 5 * DIA, hist: [{ ts: Date.now() - DIA, v: 'a' }] }])),
    }])),
  });
  const abre = async (rota, [width, height] = JANELAS[0], tema = 'claro', dsf = 1) => {
    const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dsf });
    await c.addInitScript((v) => { if (!localStorage.getItem('aprendice.v1')) localStorage.setItem('aprendice.v1', v); localStorage.setItem('ap-flash-escolha-vista', '1'); }, aluno(tema));
    const p = await c.newPage();
    p.erros = [];
    p.on('pageerror', (e) => p.erros.push(String(e).slice(0, 160)));
    p.on('console', (m) => { if (m.type() === 'error') p.erros.push(m.text().slice(0, 160)); });
    await p.goto(`${B}/#${rota}`);
    await p.waitForFunction(() => !document.querySelector('.abertura') && document.querySelector('h1, .fcard-frente'), null, { timeout: 30000 });
    await p.waitForTimeout(1500);
    return p;
  };
  const texto = (p, sel) => p.locator(sel).first().innerText({ timeout: 4000 }).then((t) => t.replace(/\s+/g, ' ').trim()).catch(() => '');
  const pergunta = (p) => texto(p, '.fcard-frente .fcard-perg');
  const numero = async (p) => +((await texto(p, '.fcard-pe')).match(/Cartão (\d+)/) || [])[1];
  const frente = async (p) => { await p.waitForSelector('.fcard-frente input', { timeout: 6000 }); await p.waitForTimeout(450); };
  const correcao = (p) => p.waitForSelector('.fcard-corr', { timeout: 6000 });
  const segura = async (p, ms = 1400) => { for (let t = 0; t < ms; t += 40) { await p.keyboard.down('Enter'); await p.waitForTimeout(40); } await p.keyboard.up('Enter'); };
  const foto = (p, nome) => (pasta ? p.screenshot({ path: `${pasta}/${nome}.png` }) : null);
  // nada passa da tela para o lado, a pergunta não corta e os botões (da caixa, da correção ou do fim) cabem na janela
  const mede = async (p, onde, sel = '.fcard-cx-acoes') => {
    const r = await p.evaluate((s) => {
      const a = document.querySelector(s).getBoundingClientRect(), q = document.querySelector('.fcard-perg');
      return { lado: document.documentElement.scrollWidth - innerWidth, falta: Math.round(a.bottom + scrollY - innerHeight), corta: q ? Math.max(q.scrollWidth - q.clientWidth, 0) : 0 };
    }, sel);
    diz(`${onde}: sem rolagem lateral`, r.lado <= 0, r.lado + ' px');
    diz(`${onde}: a pergunta cabe`, r.corta <= 1, r.corta + ' px');
    diz(`${onde}: os botões cabem na janela`, r.falta <= 0, `${r.falta} px abaixo`);
  };

  const rodada = async (janela, tema) => {
    const nome = `rodada ${janela.join('×')} ${tema}`, p = await abre('/flashcards?m=bio&so=venc', janela, tema);
    const passa = async (n) => { await p.waitForFunction((k) => new RegExp(`Cartão ${k} `).test(document.querySelector('.fcard-pe')?.innerText.replace(/\s+/g, ' ') || ''), n, { timeout: 5000 }).catch(() => {}); await frente(p); diz(`${nome}: chegou ao cartão ${n}, sem pular`, (await numero(p)) === n, await texto(p, '.fcard-pe')); await mede(p, `${nome}, cartão ${n}`); };
    await passa(1);
    // 1. só teclado: o cursor já está no campo
    diz(`${nome}: o cursor começa no campo`, await p.evaluate(() => !!document.activeElement.closest('.fcard-caixa')));
    const q = await pergunta(p), c1 = conteudo.bio.find((c) => c.frente.replace(/\s+/g, ' ') === q);
    await p.keyboard.type(c1 ? c1.verso : 'hemólise'); await p.keyboard.press('Enter'); await correcao(p);
    diz(`${nome}: resposta certa`, /Você acertou/.test(await texto(p, '.fcard-ver')), await texto(p, '.fcard-ver'));
    await p.waitForTimeout(800); await mede(p, `${nome}, acertou`, '.fcard-curt'); await p.keyboard.press('Enter'); await passa(2);
    // 2. Enter segurado corrige e para na correção
    await p.keyboard.type('zzzz'); await segura(p); await p.waitForTimeout(300);
    diz(`${nome}: Enter segurado não pula a correção`, /Você errou/.test(await texto(p, '.fcard-ver'))); await mede(p, `${nome}, errou`, '.fcard-curt');
    await p.keyboard.press('Enter'); await passa(3);
    // 3. clique duplo em "Enviar resposta" e no botão do próximo
    await p.keyboard.type('zzzz'); await p.locator('.fcard-cx-enviar').dblclick(); await correcao(p); await p.waitForTimeout(800);
    diz(`${nome}: clique duplo em Enviar para na correção`, await p.locator('.fcard-corr').count() === 1);
    await p.locator('.fcard-px').dblclick(); await p.waitForTimeout(900); await passa(4);
    // 4. clique duplo na pista: um traço por letra e o cursor continua no campo
    await p.locator('.fcard-cx-pista').dblclick(); await p.waitForTimeout(2200);
    const q4 = await pergunta(p), c4 = conteudo.bio.find((c) => c.frente.replace(/\s+/g, ' ') === q4);
    if (c4) { const letras = (c4.verso.match(/\p{L}|\d/gu) || []).length, tracos = await p.locator('.fcard-forca .fcard-fp i').count(); diz(`${nome}: um traço por letra`, letras === tracos, `${tracos} traços, ${letras} letras (${c4.id})`); }
    await p.keyboard.type('zz'); diz(`${nome}: depois da pista, digita sem clicar`, (await p.locator('.fcard-cx-campo').inputValue()) === 'zz');
    if (tema === 'claro') await foto(p, `pista-${janela[0]}`);
    // dois Enter colados: o segundo não pula a correção
    await p.keyboard.press('Enter'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    diz(`${nome}: dois Enter seguidos param na correção`, await p.locator('.fcard-corr').count() === 1 && (await numero(p)) === 4, await texto(p, '.fcard-pe'));
    await p.keyboard.press('Enter'); await passa(5);
    // 5. clique duplo em "Ver gabarito"
    await p.locator('.fcard-cx-gab').dblclick(); await correcao(p); await p.waitForTimeout(800);
    diz(`${nome}: clique duplo em Ver gabarito para na correção`, await p.locator('.fcard-corr').count() === 1);
    await p.keyboard.press('Enter'); await passa(6);
    // 6 em diante, até o fim: cartão errado volta no fim da rodada
    for (let i = 0; i < 20 && !(await p.$('.ffim')); i++) {
      await frente(p).catch(() => {}); if (await p.$('.ffim')) break;
      await p.keyboard.type('zzzz'); await p.keyboard.press('Enter'); await correcao(p); await p.waitForTimeout(700);
      await segura(p, 700); await p.waitForTimeout(700);
    }
    diz(`${nome}: a rodada termina, e o Enter segurado não pula o fim`, await p.locator('.ffim').count() === 1, await texto(p, '.fcard-pe'));
    await p.waitForTimeout(900); await foto(p, `fim-${janela[0]}-${tema}`); await mede(p, `${nome}, fim`, '.ffim-acoes');
    await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    diz(`${nome}: do fim ao baralho pelo teclado`, await p.locator('.bar-capa').count() === 1, p.url());
    diz(`${nome}: console limpo`, !p.erros.length, p.erros.join(' | '));
    await p.context().close();
  };

  const baralho = async () => {
    const p = await abre('/flashcards?m=bio');
    await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(200);
    const monte = p.locator('.bar-monte').nth(6), tema = (await monte.innerText()).split('\n')[0];
    await monte.dblclick(); await frente(p);
    diz('baralho: clique duplo no tema abre o cartão 1', (await numero(p)) === 1, await texto(p, '.fcard-pe'));
    await p.click('.fcard-volta'); await p.waitForSelector('.bar-capa'); await p.waitForTimeout(700);
    diz(`baralho: volta ao mesmo lugar (${tema})`, await p.evaluate(() => Math.abs(scrollY - 300) < 2 && !!document.activeElement.closest('.bar-monte')), await p.evaluate(() => scrollY + ' ' + document.activeElement.className));
    await p.click('.bar-comecar'); await frente(p); await p.keyboard.type('zzzz'); await p.keyboard.press('Enter'); await correcao(p); await p.waitForTimeout(800);
    await p.click('.fcard-nao'); await p.waitForTimeout(200);
    diz('cartão: "Não" avisa que sai', /Sai das sessões/.test(await texto(p, '.fcard-pxv')), await texto(p, '.fcard-pxv'));
    await p.click('.fcard-volta'); await p.waitForSelector('.bar-elo'); await p.locator('.bar-elo').scrollIntoViewIfNeeded();
    await p.locator('.bar-elo').dblclick(); await p.waitForTimeout(800);
    diz('baralho: clique duplo em Trazer de volta traz uma vez', /volt(ou|aram) para as sessões/.test(await texto(p, '.bar-tirados')), await texto(p, '.bar-tirados'));
    await p.locator('.bar-elo').click(); await p.waitForTimeout(500);
    diz('baralho: Desfazer tira de novo', /Trazer de volta/.test(await texto(p, '.bar-tirados')), await texto(p, '.bar-tirados'));
    diz('baralho: console limpo', !p.erros.length, p.erros.join(' | '));
    await p.context().close();
  };

  // o cartão em seis lugares: desenhado na aba, no Treino geral, no botão da matéria e no do Início; copiado no baralho e no fim da rodada
  // (a foto do fim sai da rodada inteira, acima)
  const lugares = async (janela, tema) => {
    const m = (cartao || 'bio').split('-')[0], s = `${janela[0]}-${tema}`;
    const tira = async (nome, rota, sel, cartaoDaFoto = '') => {
      const p = await abre(rota, janela, tema); if (sel) await p.locator(sel).first().scrollIntoViewIfNeeded({ timeout: 6000 }).catch(() => diz(`${nome} ${s}: achou ${sel}`, false));
      await p.waitForTimeout(600); await foto(p, `${nome}${cartaoDaFoto}-${s}`);
      diz(`${nome}${cartaoDaFoto} ${s}: sem rolagem lateral nem erro`, !p.erros.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.erros.join(' | '));
      if (nome === 'aba') { await p.locator('.fcard-cx-gab').click(); await correcao(p); await p.waitForTimeout(900); await p.evaluate(() => scrollTo(0, 0)); await foto(p, `aba${cartaoDaFoto}-correcao-${s}`); }
      await p.context().close();
    };
    await Promise.all([...(cartoes.length ? cartoes.map((c) => tira('aba', `/flashcards?m=${c.split('-')[0]}&c=${c}`, '', '-' + c)) : [tira('aba', `/flashcards?m=${m}&so=venc`)]), tira('baralho', `/flashcards?m=${m}`), tira('materia', `/m/${m}`, '.mat-grandes'), tira('inicio', '/', '[data-bloco=flashcards]'), tira('treino', `/m/${m}/treino?comecar=1`, '.fcard-frente')]);
  };

  const pega = (f, nome) => f.catch((e) => diz(nome + ' quebrou', false, e));
  const fila = PARTE === 'fotos' ? [] : [...JANELAS.flatMap((j) => ['claro', 'escuro'].map((t) => () => pega(rodada(j, t), `rodada ${j[0]} ${t}`))), () => pega(baralho(), 'baralho')];
  if (pasta && PARTE !== 'uso') fila.push(...JANELAS.flatMap((j) => ['claro', 'escuro'].map((t) => () => pega(lugares(j, t), `lugares ${j[0]} ${t}`))));
  await Promise.all(Array.from({ length: PARTE === 'tudo' ? 4 : PARTE === 'uso' ? 7 : 2 }, async () => { while (fila.length) await fila.shift()(); }));
  console.log(`USO DOS FLASHCARDS: ${errados ? 'FALHOU' : 'OK'} (${certos} certos, ${errados} errados)`);
  await b.close(); process.exit(errados ? 1 : 0);
})();
