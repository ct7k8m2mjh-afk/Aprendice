/**
 * Compara dois prints PNG do mesmo tamanho (antes e depois) e grava uma imagem com as diferenças em vermelho.
 * Uso: node scripts/confere/compara.cjs antes.png depois.png diferenca.png
 * Saída: quantos pixels mudaram e a porcentagem. 0 = nada mudou. Registro: docs/revisao-site/atelie/FERRAMENTAS.md
 */
const fs = require('fs');
const { PNG } = require('pngjs');
const pm = require('pixelmatch');
const pixelmatch = pm.default || pm;

const [a, b, saida] = process.argv.slice(2);
if (!a || !b || !saida) {
  console.log('Uso: node scripts/confere/compara.cjs antes.png depois.png diferenca.png');
  process.exit(2);
}
const A = PNG.sync.read(fs.readFileSync(a));
const B = PNG.sync.read(fs.readFileSync(b));
if (A.width !== B.width || A.height !== B.height) {
  console.log(`Tamanhos diferentes: ${A.width}x${A.height} e ${B.width}x${B.height}. Tire os dois prints com a mesma janela.`);
  process.exit(2);
}
const D = new PNG({ width: A.width, height: A.height });
const n = pixelmatch(A.data, B.data, D.data, A.width, A.height, { threshold: 0.1 });
fs.writeFileSync(saida, PNG.sync.write(D));
console.log(`${n} pixels diferentes (${((100 * n) / (A.width * A.height)).toFixed(2)}%). Diferenças em ${saida}.`);
