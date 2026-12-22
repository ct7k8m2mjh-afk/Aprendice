import { texto, ret } from './ferramentas.mjs';
export const desc = 'Quadro de 1 a 100 com os 25 números primos marcados: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89 e 97.';
export const alturas = [330, 300];
export const desenho = (H) => {
  const primo = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const g = 55, x0 = 45, dy = H >= 330 ? 30 : 0; let s = '';
  for (let n = 1; n <= 100; n++) {
    const c = (n - 1) % 10, l = Math.floor((n - 1) / 10), x = x0 + c * g, y = 23 + dy + l * 30, p = primo(n);
    if (p) s += ret(x + 5, y - 20, g - 10, 26, 'f-b1', 7);
    s += texto(x + g / 2, y - .5, String(n), { c: p ? 'semh' : 'l semh', solto: true }).replace('<text ', p ? '<text style="fill:var(--lv-p-ink);font-weight:700" ' : '<text style="font-weight:500" ');
  }
  return s;
};
