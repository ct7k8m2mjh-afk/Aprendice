// (c) Prova do visual: a mesma sequência de estados no arquivo antigo e no novo, página inteira, comparada ponto a ponto (sem tolerância).
// Duas passadas: "parado" (prefers-reduced-motion: nada anima, o voo é pulado) e "com movimento" (espera toda animação e transição terminar;
// o que anima sem parar, a respiração do camaleão, é pausado no instante 0 nos dois lados). Mouse fora de tudo (1, 1) e rolagem no topo em cada foto.
// Ruído do navegador: o Chromium desenha os degradês dos chips do cartão com 1 ou 2 níveis de diferença (em 255) de uma vez para outra, no MESMO arquivo
// (medido em e7.cjs: novo contra novo, 74 pontos de salto 2). Por isso cada estado é fotografado 5 vezes de cada lado (com 3, numa rodada, um estado da UEA não achou par: 16 pontos de salto 2), com uma repintura entre as fotos
// (opacidade do <body> 0,999 e de volta: não mexe em foco nem em rolagem); o estado conta como IGUAL quando uma foto do antigo é idêntica, ponto a ponto, a uma do novo.
// Uso: NODE_PATH=$(npm root -g) node visual.cjs   (LARG=1440 e MODO=parado|movimento limitam)
const { chromium, abre, espera } = require('./lib.cjs');
const fs = require('fs'), path = require('path');
const { PNG } = require('pngjs'); const pixelmatch = require('pixelmatch');
const DIR = path.join(__dirname, 'fotos'); fs.mkdirSync(DIR, { recursive: true });
const FOTOS = +(process.env.FOTOS || 5); // fotos por estado, de cada lado
const LARGS = process.env.LARG ? [+process.env.LARG] : [1440, 1280], MODOS = process.env.MODO ? [process.env.MODO] : ['parado', 'movimento'];

const pontoDoEstado = (page, uf) => page.evaluate((uf) => { const p = document.querySelector(`.uf[data-uf="${uf}"]`), r = p.getBoundingClientRect();
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12; if (document.elementFromPoint(x, y) === p) return [x, y]; } return null; }, uf);

async function sequencia(b, qual, w, h, modo, guarda) {
  const reduz = modo === 'parado';
  const quieto = async (page, semEspera) => { await page.mouse.move(1, 1); await espera(page, 80);
    if (!semEspera) await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || (a.effect && a.effect.getComputedTiming().iterations === Infinity)), null, { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; } window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); });
    // os selos e os pontos têm will-change: transform: o navegador guarda o desenho deles feito num instante qualquer do voo (meio ponto para lá ou para cá, diferente a cada vez, no mesmo arquivo).
    // Desliga e religa o will-change nos dois lados para o desenho ser refeito na posição final.
    await page.evaluate(() => new Promise((ok) => { const e = document.createElement('style'); e.textContent = '.pinos > * { will-change: auto !important; }'; document.head.appendChild(e); requestAnimationFrame(() => requestAnimationFrame(() => { e.remove(); requestAnimationFrame(() => requestAnimationFrame(ok)); })); }));
    await page.waitForTimeout(260); };
  const repinta = (page) => page.evaluate(() => new Promise((ok) => { const b = document.body, q = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); b.style.opacity = '0.999'; q().then(() => { b.style.opacity = ''; return q(); }).then(ok); }));
  const foto = async (page, nome, semEspera = false) => { await quieto(page, semEspera); const fs3 = [];
    for (let i = 0; i < FOTOS; i++) { if (i) { await repinta(page); await page.waitForTimeout(60); } fs3.push(await page.screenshot({ fullPage: true, animations: 'allow', caret: 'hide' })); if (semEspera) break; }
    guarda(nome, fs3); };
  const clica = async (page, loc) => { await loc.scrollIntoViewIfNeeded(); await loc.click(); };
  { const { page, ctx } = await abre(b, qual, { w, h, reduz });
    await foto(page, '01 base, aluno ativo (ingresso 1 aberto)');
    await clica(page, page.locator('.selo[data-uf="SP"]')); await foto(page, '03 estado de São Paulo');
    await clica(page, page.locator('.pino.grupo', { hasText: 'Campinas' })); await foto(page, '04 região de Campinas (zona)');
    await clica(page, page.locator('.pino.grupo', { hasText: 'Campinas' })); await foto(page, '05 cidade de Campinas (lista)');
    await clica(page, page.locator('.sig', { hasText: 'Unicamp' })); await foto(page, '06 ficha da Unicamp');
    await clica(page, page.locator('[data-ano="2024"]')); await foto(page, '06b Unicamp, depois de tocar no ano 2024');
    await clica(page, page.locator('#c-ir')); await foto(page, '15 aviso do Começar');
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page);
    await clica(page, page.locator('[data-k="at:Fuvest"]')); await foto(page, '06c ficha da Fuvest');
    await clica(page, page.locator('[data-ano="2025"]')); await foto(page, '06d Fuvest, depois de tocar no ano 2025');
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page);
    await clica(page, page.locator('[data-k="at:ENEM"]')); await foto(page, '07 ficha do ENEM');
    await clica(page, page.locator('[data-parte="d2"]')); await foto(page, '07b ENEM, depois de tocar no 2º dia');
    await clica(page, page.locator('[data-ano="2023"]')); await foto(page, '07c ENEM, depois de tocar em 2023');
    await clica(page, page.locator('#c-volta')); await foto(page, '07d Brasil, depois de sair do ENEM');
    await page.evaluate(() => { window.__mapa21.limpa(); }); await espera(page); await page.evaluate(() => window.__mapa21.prova('UEA')); await foto(page, '08 ficha da UEA');
    await clica(page, page.locator('[data-ano]').nth(1)); await foto(page, '08b UEA, depois de tocar no 2º ano da lista');
    if (await page.locator('[data-ed]').count()) { await clica(page, page.locator('[data-ed]').last()); await foto(page, '08c UEA, depois de tocar na última edição'); }
    await clica(page, page.locator('[data-ano]').first()); await clica(page, page.locator('[data-ed]').last()); await foto(page, '08d UEA, 1º ano, última edição (lista rolada)');
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page);
    await page.fill('#q', 'uf'); await foto(page, '09 busca com sugestões ("uf")');
    await page.fill('#q', 'zzzz'); await foto(page, '10 busca sem resultado ("zzzz")');
    await clica(page, page.locator('#q-x')); await foto(page, '10b depois do X da busca');
    await clica(page, page.locator('.selo[data-uf="MG"]')); await foto(page, '03b estado de Minas Gerais');
    await clica(page, page.locator('.pino:not(.grupo):not(.fora)').first()); await foto(page, '06e ponto de uma prova só aberto (MG)');
    await clica(page, page.locator('#t-volta')); await foto(page, '03c Minas Gerais, depois de voltar da prova');
    await page.evaluate(() => window.__mapa21.limpa()); await espera(page);
    const xy = await pontoDoEstado(page, 'BA'); await page.mouse.click(xy[0], xy[1]); await foto(page, '16 aviso de estado sem prova (Bahia)'); if ((await page.locator('#dica').textContent()) !== 'Ainda não temos provas da Bahia.') console.log(`   ATENÇÃO (${qual} ${w} ${modo}): o aviso da Bahia sumiu antes do fim das fotos`); await page.waitForTimeout(4300);
    await clica(page, page.locator('#b2-ir')); await foto(page, '11a simulado por conteúdo: falta a matéria');
    await clica(page, page.locator('[data-m="mat"]')); await clica(page, page.locator('[data-n="30"]')); await foto(page, '11 simulado por conteúdo: Matemática, 30');
    await clica(page, page.locator('#b2-ir')); await foto(page, '11b simulado por conteúdo: recado');
    await clica(page, page.locator('#hist [data-h="enem-2025:d1"]')); await foto(page, '12b seus simulados: recado do Continuar');
    await clica(page, page.locator('.r-bi').nth(1)); await foto(page, '13 ingresso 2 aberto');
    await clica(page, page.locator('.r-bi').nth(2)); await foto(page, '14 ingresso 3 aberto');
    await clica(page, page.locator('[data-ri="erradas"]')); await foto(page, '14b recado do Refazer as erradas');
    await clica(page, page.locator('[data-ri="correcao"]')); await foto(page, '14c recado do Ver correção');
    await clica(page, page.locator('.r-bi').nth(0)); await foto(page, '12 ingresso 1 aberto de novo');
    await clica(page, page.locator('#hist [data-h="res:fuvest-2025"]')); await page.waitForTimeout(700); await foto(page, '14d Ver resultado da Fuvest pelo histórico');
    await ctx.close(); }
  { const { page, ctx } = await abre(b, qual, { w, h, reduz, query: '&aluno=novo' });
    await page.waitForTimeout(reduz ? 100 : 1200); await foto(page, '02 base, aluno novo');
    await clica(page, page.locator('.selo[data-uf="PR"]')); await foto(page, '02b aluno novo, estado do Paraná');
    await ctx.close(); }
}

(async () => {
  const b = await chromium.launch(); let total = 0, difTotal = 0; const linhas = [], resumo = [], ruidos = [];
  for (const modo of MODOS) for (const w of LARGS) { const h = w === 1440 ? 900 : 800; const f = { velho: {}, novo: {} };
    for (const qual of ['velho', 'novo']) await sequencia(b, qual, w, h, modo, (nome, buf) => { f[qual][nome] = buf; });
    const nomes = Object.keys(f.velho); let dif = 0, primeira = 0, ruido = 0;
    const difere = (A, B) => { if (A.width !== B.width || A.height !== B.height) return [-1, 0]; let n = 0, max = 0; const a = A.data, c = B.data; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2]), Math.abs(a[i + 3] - c[i + 3])); if (d) { n++; if (d > max) max = d; } } return [n, max]; };
    for (const nome of nomes) { total++; const As = f.velho[nome].map((x) => PNG.sync.read(x)), Bs = (f.novo[nome] || []).map((x) => PNG.sync.read(x)); let melhor = null, ia = 0, ib = 0;
      for (let a = 0; a < As.length && !(melhor && melhor[0] === 0); a++) for (let c = 0; c < Bs.length; c++) { const d = difere(As[a], Bs[c]); if (!melhor || (d[0] >= 0 && (melhor[0] < 0 || d[0] < melhor[0]))) { melhor = d; ia = a; ib = c; } if (d[0] === 0) { if (a === 0 && c === 0) primeira++; break; } }
      const proprio = As.length > 1 ? Math.max(...As.slice(1).map((x) => difere(As[0], x)[0]), ...Bs.slice(1).map((x) => difere(Bs[0], x)[0])) : 0; if (proprio > 0) { ruido++; ruidos.push(`${w} ${modo} · ${nome}: o mesmo arquivo contra ele mesmo, até ${proprio} pontos`); }
      const base = `${w}-${modo}-${nome.replace(/[^a-z0-9]+/gi, '_')}`;
      if (modo === 'movimento') fs.writeFileSync(path.join(DIR, base + '-novo.png'), f.novo[nome][0]);
      if (!melhor || melhor[0] !== 0) { dif++; difTotal++; const A = As[ia], B = Bs[ib]; fs.writeFileSync(path.join(DIR, base + '-DIF-antigo.png'), f.velho[nome][ia]); if (B) fs.writeFileSync(path.join(DIR, base + '-DIF-novo.png'), f.novo[nome][ib]);
        if (melhor && melhor[0] > 0) { const D = new PNG({ width: A.width, height: A.height }); pixelmatch(A.data, B.data, D.data, A.width, A.height, { threshold: 0 }); fs.writeFileSync(path.join(DIR, base + '-DIF-mapa.png'), PNG.sync.write(D)); }
        linhas.push(`DIFERENTE ${w} ${modo} · ${nome}: ${!melhor || melhor[0] < 0 ? 'tamanho da página diferente ou sem foto' : melhor[0] + ' pontos, maior salto ' + melhor[1]}`); }
    }
    resumo.push(`${w} px, ${modo}: ${nomes.length} estados; iguais já na 1ª foto ${primeira}; iguais numa das ${FOTOS} fotos ${nomes.length - dif - primeira}; diferentes ${dif}; estados em que o próprio arquivo varia entre as ${FOTOS} fotos: ${ruido}`);
    console.log(resumo[resumo.length - 1]); }
  for (const l of linhas) console.log('   ' + l);
  if (ruidos.length) console.log(`Ruído do navegador (o mesmo arquivo, fotografado ${FOTOS} vezes, não sai igual):\n   ` + ruidos.join('\n   '));
  console.log(`PROVA DO VISUAL: ${total} comparações, ${difTotal} com diferença`);
  await b.close(); process.exitCode = difTotal ? 2 : 0;
})();
