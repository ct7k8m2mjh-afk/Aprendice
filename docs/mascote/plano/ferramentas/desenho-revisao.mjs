// Pranchas da Revisão com o camaleão em 2D do caderno (o mesmo desenho e o mesmo boneco que já estão no site).
import { camaleao, galho, lingua, boca, olho } from './camaleao.mjs';
import fs from 'node:fs';
const CSS = `@font-face{font-family:'Caveat';src:url(caveat-latin-wght-normal.woff2) format('woff2');font-weight:400 700}
@font-face{font-family:'Familjen Grotesk';src:url(familjen-grotesk-latin-wght-normal.woff2) format('woff2');font-weight:400 700}
html,body{margin:0;background:#fff}.f-img{image-rendering:auto}`;
const bicho = (o, { comGalho = true, lingueta = null, vira = false, escala = 1 } = {}) => {
  const g = comGalho ? galho(o, o.y + 42) : { fio: '', svg: '' };
  const naBoca = lingueta ? lingua(boca(o), lingueta, 0.04) : '';
  const corpo = camaleao(o, g, naBoca);
  const t = [];
  if (escala !== 1 || vira) t.push(`translate(${o.x} ${o.y}) scale(${vira ? -escala : escala} ${escala}) translate(${-o.x} ${-o.y})`);
  return `<g${t.length ? ` transform="${t.join(' ')}"` : ''}>${corpo}</g>`;
};
const pagina = (nome, w, h, miolo) => fs.writeFileSync(nome + '.html', `<!doctype html><meta charset="utf-8"><style>${CSS}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${miolo}</svg>`);
const mao = (x, y, txt, { tam = 26, cor = '#1d2a6b', ancora = 'start', peso = 600 } = {}) => `<text x="${x}" y="${y}" text-anchor="${ancora}" style="font:${peso} ${tam}px Caveat;fill:${cor}">${txt}</text>`;
const rot = (x, y, txt, { tam = 15, cor = '#3b3a36', ancora = 'middle', peso = 500 } = {}) => `<text x="${x}" y="${y}" text-anchor="${ancora}" style="font:${peso} ${tam}px 'Familjen Grotesk';fill:${cor}">${txt}</text>`;

// 1. Folha de poses: o que o boneco de hoje já consegue fazer com mais vida (sem arte nova)
{
  const W = 1560, H = 300, passo = 260, y = 196, E = 1.3;
  const poses = [
    { t: 'Olha para você', s: 'no começo e no fim de cada ideia', o: { cabeca: -4, boca: 0, olhar: [-0.75, 0.1], fecha: 0, cauda: 0 } },
    { t: 'Fala', s: 'a boca abre em cada sílaba', o: { cabeca: -7, boca: 0.62, olhar: [-0.6, 0.05], fecha: 0, cauda: -4 } },
    { t: 'Pergunta', s: 'cabeça inclinada, um olho no número', o: { cabeca: -15, boca: 0.18, olhar: [0.7, 0.55], fecha: 0, cauda: 6 } },
    { t: 'Aponta', s: 'a cabeça vira para o que importa', o: { cabeca: 9, boca: 0, olhar: [0.9, 0.5], fecha: 0, cauda: -2 } },
    { t: 'Leva o número', s: 'o bote da língua', o: { cabeca: 4, boca: 1, olhar: [0.95, 0.3], fecha: 0, cauda: -8 }, lingua: [30, -26] },
    { t: 'Fecha a conta', s: 'acena com a cabeça e olha para você', o: { cabeca: 8, boca: 0.28, olhar: [-0.7, 0.05], fecha: 0.06, cauda: 10 } },
  ];
  let m = `<rect width="${W}" height="${H}" fill="#FBFAF6"/>`;
  for (let k = 40; k < H; k += 26) m += `<line x1="0" x2="${W}" y1="${k}" y2="${k}" stroke="#E4E6EE" stroke-width="1"/>`;
  poses.forEach((p, i) => {
    const x = 124 + i * passo, o = { x, y, ...p.o };
    const b = boca(o), alvo = p.lingua ? [b[0] + p.lingua[0] / E, b[1] + p.lingua[1] / E] : null;
    m += bicho(o, { escala: E, lingueta: alvo });
    if (alvo) { const ax = x + (alvo[0] - x) * E, ay = y + (alvo[1] - y) * E; m += `<circle cx="${ax + 15}" cy="${ay + 5}" r="15" fill="#fff" stroke="#1F3FA6" stroke-width="2"/><text x="${ax + 15}" y="${ay + 12}" text-anchor="middle" style="font:700 22px Caveat;fill:#1F3FA6">4</text>`; }
  });
  pagina('poses', W, H, m);
}
// 2. Na margem do caderno: página real do livro, ele embaixo do bloco "Cuidado", dizendo o que o bloco diz
{
  const o = { x: 1232, y: 772, cabeca: -6, boca: 0.5, olhar: [-0.7, -0.5], fecha: 0, cauda: 4 };
  let m = `<image href="rev_mat.png" width="1440" height="900"/>`;
  m += bicho(o, { vira: true, escala: 1.08 });
  m += mao(1126, 744, 'Não some os denominadores!', { tam: 27, ancora: 'end', cor: '#B3261E' });
  pagina('margem', 1440, 900, m);
}
// 3. No tabuleiro: a peça que marca onde o aluno está é ele
{
  const o = { x: 126, y: 110, cabeca: -4, boca: 0, olhar: [-0.5, 0.3], fecha: 0, cauda: 0 };
  let m = `<image href="tabuleiro_sem.png" width="1440" height="900"/>`;
  m += bicho(o, { comGalho: false, escala: 0.42 });
  pagina('tabuleiro2', 1440, 900, m);
}
console.log('ok');
