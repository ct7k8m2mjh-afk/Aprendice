import { texto } from './ferramentas.mjs';
export const desc = 'Cem reais em 5 partes de 20. Na divisão direta, João fica com 40 e Rui com 60. Na inversa, João fica com 60 e Rui com 40.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 108, x0 = 50, h = 45, y1 = H >= 330 ? 70 : 40, y2 = y1 + (H >= 300 ? 150 : 120), x = (k) => x0 + k * cw;
  const barra = (y, nj, tit, r1, r2) => { let o = texto(x0, y - 17, tit, { c: 'm', a: 'start', solto: true });
    for (let k = 0; k < 5; k++) o += `<rect class="${k < nj ? 'f-tri' : 'f-tc'}" style="stroke:var(${k < nj ? '--lv-p' : '--lv-cos'});stroke-width:1.8" x="${x(k)}" y="${y}" width="${cw}" height="${h}" rx="4"/>` + texto(x(k) + cw / 2, y + 29, '20', { c: 'semh', solto: true });
    return o + texto(x(nj / 2), y + h + 26, r1, { c: 'm p', solto: true }) + texto(x(nj + (5 - nj) / 2), y + h + 26, r2, { c: 'm cos', solto: true }); };
  return barra(y1, 2, 'direta a 2 e 3', 'João: 40', 'Rui: 60') + barra(y2, 3, 'inversa a 2 e 3', 'João: 60', 'Rui: 40') + (H >= 270 ? texto(320, y2 + h + (H >= 330 ? 62 : 58), 'na inversa, faltas · dinheiro dá o mesmo: 2 · 60 = 3 · 40', { solto: true }) : '');
};
