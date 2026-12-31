#!/usr/bin/env node
/**
 * PROVA DO BORRÃO: o que importa aparece primeiro? (regra do dono, CLAUDE.md, princípio 8, "O que importa é maior")
 *
 *   node ferramentas/visual/borrao.cjs <endereço> <saida.png> [seletor da área] [1440x900]
 *   ex.: node ferramentas/visual/borrao.cjs "http://localhost:4885/#/m/mat/geral/M05.3?p=2" borrao.png ".fo-mesa"
 *
 * Grava a tela de verdade ao lado da mesma tela desfocada: o que ainda se destaca no borrão é o que o aluno vê primeiro. Tem de ser o que
 * ele precisa guardar (a regra, a resposta), nunca o texto de apoio nem o botão.
 * Tela que depende do que o aluno já fez: ESTADO=<arquivo .json com o conteúdo de aprendice.v1> usa esse progresso, e
 * ANTES=<arquivo .cjs que exporta async (page) => {…}> faz os cliques até lá (responder a questão, por exemplo) antes da foto.
 * E lista os textos por tamanho, do maior para o menor, e avisa quando tamanhos diferentes estão perto demais para se distinguir.
 */
const { chromium } = require('playwright');
const [, , url, saida, area = 'body', janela = '1440x900'] = process.argv;
if (!url || !saida) { console.error('uso: borrao.cjs <endereço> <saida.png> [seletor] [1440x900]'); process.exit(2); }
const PERFIL = process.env.ESTADO ? require('fs').readFileSync(process.env.ESTADO, 'utf8') : JSON.stringify({ versao: 8, perfil: { nome: 'Ana', email: 't@t.com', provasAlvo: ['enem'], meta: 50, criadoEm: 1 }, pref: { tema: process.env.TEMA || 'claro', menuFechado: false, ultimaMateria: null, regioes: null }, materias: {} });
(async () => {
  const [width, height] = janela.split('x').map(Number), b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage();
  await p.addInitScript((v) => { if (!localStorage.getItem('aprendice.v1')) localStorage.setItem('aprendice.v1', v); }, PERFIL);
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForSelector(area, { timeout: 20000 }); await p.waitForTimeout(+process.env.ESPERA || 2500);
  if (process.env.ANTES) { await require(require('path').resolve(process.env.ANTES))(p); await p.waitForTimeout(600); }
  const nitida = (await p.screenshot()).toString('base64');
  const textos = await p.evaluate((sel) => {
    const o = {}, raiz = document.querySelector(sel), it = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n; (n = it.nextNode());) {
      const t = n.data.trim(), e = n.parentElement; if (!t || !e) continue;
      const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(), s = getComputedStyle(e);
      if (!q.width || !q.height || q.bottom < 0 || q.top > innerHeight || s.visibility === 'hidden' || +s.opacity === 0 || e.closest('.sr,[hidden]')) continue;
      const svg = e.closest('svg'), m = svg && e.getCTM ? e.getScreenCTM() : null, tam = Math.round(parseFloat(s.fontSize) * (m ? Math.abs(m.a) : 1) * 2) / 2;
      (o[tam] ??= { letras: 0, ex: [] }).letras += t.length; if (o[tam].ex.length < 4) o[tam].ex.push(t.slice(0, 34));
    }
    return o;
  }, area);
  const folha = await (await b.newContext({ viewport: { width: width * 2, height } })).newPage();
  await folha.setContent(`<style>body{margin:0;display:flex;background:#fff}div{width:${width}px;height:${height}px;overflow:hidden}img{display:block;width:100%}</style><div><img src="data:image/png;base64,${nitida}"></div><div><img style="filter:blur(7px)" src="data:image/png;base64,${nitida}"></div>`);
  await folha.waitForTimeout(300); await folha.screenshot({ path: saida }); await b.close();
  const L = Object.entries(textos).map(([t, v]) => ({ t: +t, ...v })).sort((x, y) => y.t - x.t);
  console.log('tamanho  letras  exemplos'); for (const v of L) console.log(String(v.t).padStart(6), String(v.letras).padStart(7), ' ', v.ex.join(' | '));
  const perto = L.slice(1).map((v, i) => [L[i].t, v.t]).filter(([a, c]) => a / c < 1.15);
  console.log(`\n${L.length} tamanhos na área.` + (perto.length ? ` Perto demais para se distinguir (menos de 1,15 vez): ${perto.map((x) => x.join(' e ')).join('; ')}` : ' Todos se distinguem.'));
  console.log(`Imagem: ${saida}. Olhe a metade desfocada: o que se destaca é o que o aluno precisa guardar?`);
})();
