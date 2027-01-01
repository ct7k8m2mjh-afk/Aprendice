#!/usr/bin/env node
/**
 * Fotografa todos os desenhos dos flashcards com e sem o fio claro do tema escuro, na caixa real do cartão e em tela comum (escala 1).
 * Quem mede é ferramentas/visual/fio-flashcards.py, que chama este programa. Usa o componente de verdade (app/src/ui/Desenho2D.tsx).
 *   NODE_PATH=$(npm root -g) node ferramentas/visual/fio-flashcards.cjs <pasta> <janela 0|1|2> <tamanhos.json>
 */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const APP = path.join(__dirname, '..', '..', 'app'), D = path.join(APP, 'public', 'ilustracoes', 'flash2d');
const [, , pasta, jan, tamanhos] = process.argv;
if (!tamanhos) { console.error('uso: fio-flashcards.cjs <pasta> <0|1|2> <tamanhos.json>'); process.exit(2); }
// a caixa do desenho no cartão (fração do pixel, largura e altura) em 1440×900, 1366×657 e 1280×720
const J = [[0.59375, 0.59375, 439.921875, 436.796875], [0.515625, 0.046875, 418.8125, 389.34375], [0.265625, 0.796875, 375.765625, 385.84375]][+jan];
const LADO = 460, COLS = 4, N = 12, TAM = JSON.parse(fs.readFileSync(tamanhos, 'utf8'));

function marcas() {
  const esb = require(path.join(APP, 'node_modules', 'esbuild'));
  const o = esb.buildSync({
    stdin: { resolveDir: APP, loader: 'ts', contents: `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import { Desenho2D } from './src/ui/Desenho2D';
      export const r = (id, w, h) => renderToStaticMarkup(createElement(Desenho2D, { dados: { src: 'http://fio.local/' + id + '.webp', w, h }, anima: false }));` },
    bundle: true, platform: 'node', format: 'cjs', write: false, define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'error',
  });
  const m = { exports: {} }; new Function('module', 'exports', 'require', o.outputFiles[0].text)(m, m.exports, require('module').createRequire(APP + '/'));
  return Object.fromEntries(Object.entries(TAM).map(([id, [w, h]]) => [id, m.exports.r(id, w, h)]));
}

(async () => {
  const M = marcas(), ids = Object.keys(M), fila = []; fs.mkdirSync(pasta, { recursive: true });
  for (let i = 0; i < ids.length; i += N) fila.push(ids.slice(i, i + N));
  const b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await (await b.newContext({ viewport: { width: COLS * LADO, height: (N / COLS) * LADO } })).newPage();
    await p.route('http://fio.local/**', (r) => r.fulfill({ path: path.join(D, r.request().url().split('/').pop()), contentType: 'image/webp' }));
    while (fila.length) {
      const l = fila.shift();
      // f: fio em verde puro sobre preto; s e w: sem o filtro, sobre preto e branco (daí sai a opacidade de cada ponto)
      for (const [n, fundo, fio] of [['f', '#000', 1], ['s', '#000', 0], ['w', '#fff', 0]]) {
        const pecas = l.map((id, k) => `<div style="position:absolute;left:${(k % COLS) * LADO + 10 + J[0]}px;top:${Math.floor(k / COLS) * LADO + 10 + J[1]}px;width:${J[2]}px;height:${J[3]}px">${M[id].split('fcard-contorno').join('fc-' + k).replace('<image ', `<image ${fio ? `filter="url(#fc-${k})" ` : ''}`)}</div>`).join('');
        await p.setContent(`<style>body{margin:0;background:${fundo}}svg{width:100%;height:100%;display:block}.fcard-d2-fio{flood-color:#00ff00;flood-opacity:1}</style>${pecas}`, { waitUntil: 'load' });
        await p.waitForTimeout(250); await p.screenshot({ path: path.join(pasta, `${l[0]}-${n}.png`) });
      }
      fs.writeFileSync(path.join(pasta, `${l[0]}.json`), JSON.stringify(l));
    }
  }));
  await b.close();
})();
