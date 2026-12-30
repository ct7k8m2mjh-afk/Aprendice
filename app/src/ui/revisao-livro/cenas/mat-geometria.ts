/** Cenas de Matemática: Geometria plana (os capítulos que não estão em mat.ts). Regras das cenas em motor.ts. */
import { area, em, letraPi, mix, reta, risco, setor, txt, type Cena } from './motor';

const forte = { c: 'c-m c-mf' };
const G = 180 / Math.PI;

/** Triângulos (G14): os três cantos se soltam e formam meia-volta */
export const triangulos: Cena = {
  dur: 5.4,
  legenda: 'Os três ângulos internos de\u00a0um\u00a0triângulo somam 180°.',
  desc: 'Triângulo com os ângulos a, b e c marcados. Embaixo, os três cantos aparecem lado a lado sobre uma reta e formam meia-volta. Ao lado: a mais b mais c é igual a 180 graus.',
  quadro: (s) => {
    const A = [28, 112], B = [184, 112], C = [92, 16], r = 40, P = [106, 184];
    const a = Math.atan2(A[1] - C[1], C[0] - A[0]) * G, b = Math.atan2(B[1] - C[1], B[0] - C[0]) * G;
    const canto = (v: number[], a0: number, a1: number, giro: number, nome: string, cor: string, t: number) => {
      // anda de lado, já virando, e só depois desce: assim nenhum canto passa por cima do que já está no lugar
      // (o de cima desce sem parar e se vira devagar, já no meio do triângulo, antes de encaixar entre os outros dois)
      const vai = em(s, t, t + 0.4), g = giro * em(s, t + 0.2, t + 0.9), m = ((a0 + a1) / 2 + g) / G, x = mix(v[0], P[0], vai), y = mix(v[1], P[1], giro ? em(s, t, t + 1.3) : em(s, t + 0.35, t + 0.8)), marca = em(s, 0.7, 1.1);
      const peca = (px: number, py: number, g: number) => area(setor(px, py, r, a0 + g, a1 + g), marca, cor);
      const letra = (px: number, py: number, ang: number) => txt(px + 28 * Math.cos(ang), py - 26 * Math.sin(ang) + 5.5, nome, marca, { t: 21 });
      return [peca(v[0], v[1], 0) + letra(v[0], v[1], (a0 + a1) / 2 / G), vai > 0 ? peca(x, y, g) + letra(x, y, m) : ''];
    };
    const cantos = [canto(A, 0, a, 0, 'a', 'c-a c-a2 c-fio', 1.4), canto(B, 180 - b, 180, 0, 'b', 'c-a c-a3 c-fio', 2.1), canto(C, 180 + a, 360 - b, -180, 'c', 'c-a c-a0', 2.8)];
    // o contorno do triângulo fica entre os cantos marcados e os que andam: nenhum lado risca uma letra em movimento
    return cantos.map((c) => c[0]).join('') + risco(`M${A}L${B}L${C}Z`, em(s, 0, 0.7)) + cantos.map((c) => c[1]).join('') + reta(P[0] - 62, P[1], P[0] + 62, P[1], em(s, 1.1, 1.5))
      + txt(238, 78, 'a + b + c', em(s, 4.1, 4.5)) + txt(238, 114, '= 180°', em(s, 4.4, 4.9), { ...forte, t: 32 });
  },
};

/** Áreas e polígonos (M08.3): o círculo em fatias vira quase um retângulo de lados pi r e r */
export const areaCirculo: Cena = {
  dur: 5.8,
  legenda: 'Em fatias finas, o círculo vira quase um retângulo de πr por r.',
  desc: 'Contorno de um círculo de raio r. Embaixo, as 16 fatias em que ele foi cortado, encaixadas uma para cima e outra para baixo, formam quase um retângulo de base pi r e altura r. Ao lado: S é igual a pi r vezes r, ou seja, pi r ao quadrado.',
  quadro: (s) => {
    const N = 16, r = 48, cx = 74, cy = 56, x0 = 28, yb = 172, passo = 360 / N, meio = r * Math.sin(Math.PI / N);
    let q = '';
    for (let i = 0; i < N; i++) {
      // as fatias da metade de cima ficam com a ponta para baixo; as da metade de baixo, com a ponta para cima, encaixam entre elas
      const cima = i < N / 2, k = cima ? N / 2 - 1 - i : i - N / 2, ang = (i + 0.5) * passo, t = 1.0 + (cima ? k : k + 0.5) * 0.24, p = em(s, t, t + 0.7);
      const alvoX = x0 + meio + 2 * meio * k + (cima ? 0 : meio), alvoY = cima ? yb : yb - r * Math.cos(Math.PI / N);
      const alvo = cima ? 90 : 270, g = mix(ang, alvo, p);
      q += area(setor(mix(cx, alvoX, p), mix(cy, alvoY, p), r, g - passo / 2, g + passo / 2), em(s, 0, 0.5), cima ? 'c-a c-a2 c-fio' : 'c-a c-a3 c-fio');
    }
    const larg = 2 * meio * (N / 2), fim = em(s, 3.8, 4.2), conta = em(s, 4.4, 4.8), conta2 = em(s, 5.0, 5.5);
    return risco(`M${cx + r} ${cy}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`, em(s, 0, 0.6), 'c-l2') + q
      + reta(cx, cy, cx + r, cy, em(s, 3.6, 4.0), 'c-l') + txt(cx + r / 2, cy - 8, 'r', fim, { ...forte, t: 26 })
      + reta(x0 + larg + 20, yb, x0 + larg + 20, yb - r, fim, 'c-l') + txt(x0 + larg + 33, yb - r / 2 + 8, 'r', fim, { ...forte, t: 26 })
      + letraPi(x0 + meio + larg / 2 - 5, yb + 24, fim, 'c-l c-fino') + txt(x0 + meio + larg / 2 + 10, yb + 24, 'r', fim, { ...forte, t: 26 })
      + txt(176, 48, 'S =', conta) + letraPi(212, 48, conta) + txt(227, 48, 'r', conta) + txt(244, 48, '·', conta) + txt(260, 48, 'r', conta)
      + txt(176, 90, 'S =', conta2, forte) + letraPi(212, 90, conta2, 'c-l c-fino') + txt(232, 90, 'r²', conta2, forte);
  },
};
