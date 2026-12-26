/** Cenas de Matemática: Números e álgebra, e Funções (os capítulos que não estão em mat.ts). Regras das cenas em motor.ts. */
import { area, em, fracao, grupo, mix, ponto, ret, reta, risco, txt, type Cena } from './motor';

const rot = { c: 'c-r' }, forte = { c: 'c-m c-mf' };

/** Teoria dos conjuntos (G01): os dois conjuntos se aproximam e o elemento comum vira um só */
export const teoriaConjuntos: Cena = {
  dur: 5.0,
  legenda: 'Na união, quem está nos dois conjuntos conta uma vez só.',
  desc: 'Dois círculos que se cruzam: A, com 1, 2 e 3, e B, com 3 e 4. O 3 fica na parte comum, pintada. Embaixo: A união B é o conjunto 1, 2, 3, 4, com o 3 contado uma vez só.',
  quadro: (s) => {
    const r = 58, y = 92, junta = em(s, 1.3, 2.8), a = mix(66, 114, junta), b = mix(234, 186, junta), p0 = em(s, 0, 0.5), n0 = em(s, 0.5, 0.9), alto = 17 * (1 - em(s, 2.5, 2.8));
    const circ = (cx: number) => `M${cx + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`, h = Math.sqrt(r * r - 36 * 36), fim = em(s, 3.6, 4.2);
    return area(circ(a), p0, 'c-a') + area(circ(b), p0, 'c-a') + area(`M150 ${y - h}A${r} ${r} 0 0 1 150 ${y + h}A${r} ${r} 0 0 1 150 ${y - h}Z`, em(s, 2.7, 3.2), 'c-a c-a3')
      + risco(circ(a), em(s, 0, 0.7)) + risco(circ(b), em(s, 0, 0.7))
      + txt(a - 34, 26, 'A', p0, { c: 'c-r c-esc', a: 'end' }) + txt(b + 34, 26, 'B', p0, { c: 'c-r c-esc', a: 'start' })
      + txt(a - 32, 82, 1, n0) + txt(a - 24, 122, 2, n0) + txt(b + 28, 101, 4, n0)
      // os dois 3 chegam ao meio, um por cima e outro por baixo (lado a lado se leria 33), e viram um
      + txt(a + 36, 101 - alto, 3, n0, forte) + (junta < 1 ? txt(b - 36, 101 + alto, 3, n0, forte) : '')
      + txt(63, 186, 'A', fim) + (fim > 0 ? `<path class="c-l c-fino c-tinta" opacity="${+fim.toFixed(2)}" d="M76 ${(171 + 6 * (1 - fim)).toFixed(1)}q-3 15 5 15t9 -15"/>` : '') + txt(171, 186, 'B = {1, 2, 3, 4}', fim);
  },
};

/** Matemática financeira (M03.2): o segundo aumento é calculado sobre o valor já aumentado */
export const financeira: Cena = {
  dur: 5.8,
  legenda: 'Em aumentos seguidos, o segundo é sobre o valor já aumentado.',
  desc: 'Três barras: 100, 110 e 121. Um décimo da barra de 100, que vale 10, sobe para o alto da segunda; um décimo da barra de 110, que vale 11, sobe para o alto da terceira. Dois aumentos de 10% levam 100 a 121.',
  quadro: (s) => {
    const base = 164, w = 46, x = [32, 128, 224], u = 1.04;
    const barra = (dx: number, v: number, p: number) => area(ret(dx, base - v * u, w, v * u), p, 'c-a c-a2 c-fio');
    const fatia = (dx: number, y: number, h: number, p: number) => area(ret(dx, y, w, h), p, 'c-a c-a3 c-fio');
    const passo = (i: number, v: number, t: number) => {
      const copia = em(s, t, t + 0.6), marca = em(s, t + 0.55, t + 0.85), sobe = em(s, t + 0.9, t + 1.6), h = (v / 10) * u;
      return {
        // a barra inteira é copiada para o lado; um décimo dela, marcado embaixo, sobe para o alto da cópia
        barra: copia > 0 ? barra(mix(x[i - 1], x[i], copia), v, 1) : '',
        fatia: fatia(x[i - 1], base - h, h, marca) + (sobe > 0 ? fatia(mix(x[i - 1], x[i], sobe), mix(base - h, base - v * u - h, sobe) - 10 * Math.sin(Math.PI * sobe), h, 1) : ''),
        nome: txt(x[i] - 8, base - v * u + 3, `+ ${v / 10}`, em(s, t + 1.5, t + 1.8), { ...forte, a: 'end', t: 21 }),
      };
    };
    const a = passo(1, 100, 0.8), b = passo(2, 110, 2.9), v = (i: number, val: number, p: number, o = {}) => txt(x[i] + w / 2, base - val * u - 10, val, p, o);
    return b.barra + a.barra + barra(x[0], 100, em(s, 0.1, 0.6)) + reta(6, base, 294, base, em(s, 0, 0.5), 'c-l2') + a.fatia + b.fatia + a.nome + b.nome
      + v(0, 100, em(s, 0.3, 0.7)) + v(1, 110, em(s, 2.5, 2.8)) + v(2, 121, em(s, 4.6, 5.0), forte)
      + txt(x[1] + w / 2, 188, '+ 10%', em(s, 2.5, 2.8), rot) + txt(x[2] + w / 2, 188, '+ 10%', em(s, 4.6, 5.0), rot);
  },
};

/** Lógica e sistemas de numeração (M17.2): 13 bolinhas se separam em grupos de 8, 4 e 1 */
export const numeracao: Cena = {
  dur: 5.6,
  legenda: 'Na base 2, cada casa vale o dobro da casa à direita.',
  desc: 'Treze bolinhas separadas em casas que valem 8, 4, 2 e 1: um grupo de 8, um de 4, nenhum de 2 e um de 1. Embaixo de cada casa, o algarismo: 1, 1, 0 e 1. O número 13 na base 2 é 1101.',
  quadro: (s) => {
    const cx = [54, 118, 182, 246], vale = [8, 4, 2, 1], alg = [1, 1, 0, 1], y0 = 34, alt = 82;
    const destino: number[][] = [];
    for (let i = 0; i < 8; i++) destino.push([cx[0] - 10 + 20 * (i % 2), y0 + 12 + 19.3 * Math.floor(i / 2)]);
    for (let i = 0; i < 4; i++) destino.push([cx[1] - 10 + 20 * (i % 2), y0 + 31 + 19.3 * Math.floor(i / 2)]);
    destino.push([cx[3], y0 + alt / 2]);
    let q = s < 4.5 ? txt(150, 188, '13 bolinhas', em(s, 0.1, 0.4) - em(s, 4.2, 4.5)) : '';
    cx.forEach((x, k) => {
      const p = em(s, 0.9 + k * 0.1, 1.4 + k * 0.1);
      q += area(ret(x - 27, y0, 54, alt), p, 'c-a c-fio') + txt(x, 24, vale[k], p, { c: 'c-r c-esc' });
    });
    destino.forEach(([x, y], i) => {
      const t = i < 8 ? 1.6 + i * 0.09 : i < 12 ? 2.6 + (i - 8) * 0.1 : 3.3;
      // cada bolinha anda por baixo das casas e só sobe na coluna dela: nenhuma passa por dentro da casa de outro grupo
      const ox = 42 + (i % 7) * 36 + (i > 6 ? 18 : 0), oy = 134 + 22 * Math.floor(i / 7);
      q += ponto(mix(ox, x, em(s, t, t + 0.4)), mix(oy, y, em(s, t + 0.15, t + 0.6)), em(s, 0.02 * i, 0.3 + 0.02 * i), 'c-p', 7);
    });
    cx.forEach((x, k) => { q += txt(x, 146, alg[k], em(s, [2.8, 3.5, 4.0, 4.0][k], [3.2, 3.9, 4.4, 4.4][k]), { ...forte, t: 32 }); });
    return q + txt(150, 188, '13 na base 2 é 1101', em(s, 4.6, 5.1));
  },
};

/** Exponenciais e logaritmos (M06.5): a cada meia-vida, metade some */
export const meiaVida: Cena = {
  dur: 5.6,
  legenda: 'A cada meia-vida T, resta a metade do que havia.',
  desc: 'Quatro barras nos tempos 0, T, 2T e 3T, com 80, 40, 20 e 10 gramas: cada uma tem a metade da altura da anterior. Uma curva que desce cada vez mais devagar passa pelo alto das barras.',
  quadro: (s) => {
    const base = 166, x = [40, 106, 172, 238], w = 34, v = [80, 40, 20, 10], u = 1.5;
    let q = '', rotulos = '';
    v.forEach((val, i) => {
      const t = 0.7 + (i - 1) * 1.1, h = val * u;
      if (i === 0) q += area(ret(x[0] - w / 2, base - h, w, h), em(s, 0.1, 0.6), 'c-a c-a2 c-fio');
      else {
        // a barra de antes é copiada para o tempo seguinte e a metade de cima se solta e some
        const vem = em(s, t, t + 0.45), some = em(s, t + 0.5, t + 0.95);
        // (só depois de chegar ela é cortada ao meio)
        if (vem > 0 && vem < 1) q += area(ret(mix(x[i - 1], x[i], vem) - w / 2, base - 2 * h, w, 2 * h), 1, 'c-a c-a2 c-fio');
        else if (vem) q += area(ret(x[i] - w / 2, base - h, w, h), 1, 'c-a c-a2 c-fio')
          + (some < 1 ? area(ret(x[i] - w / 2, base - 2 * h - 5 * some, w, h), 1 - some, some > 0 ? 'c-a c-fio' : 'c-a c-a2 c-fio') : '');
      }
      const p = i ? em(s, t + 0.8, t + 1.05) : em(s, 0.3, 0.7);
      rotulos += txt(x[i] + 10, base - h - 9, `${val} g`, p, { t: 25, a: 'start' }) + txt(x[i], base + 22, ['0', 'T', '2T', '3T'][i], p, { c: 'c-r c-esc' });
    });
    let curva = '';
    for (let a = 0; a <= 60; a++) curva += `${a ? 'L' : 'M'}${(x[0] + 3.3 * a).toFixed(1)} ${(base - 80 * u * Math.pow(0.5, a / 20)).toFixed(1)}`;
    return reta(12, base, 290, base, em(s, 0, 0.5), 'c-l2') + q + risco(curva, em(s, 4.0, 5.2)) + v.map((val, i) => ponto(x[i], base - val * u, em(s, 4.0 + i * 0.36, 4.3 + i * 0.36), 'c-p', 4)).join('') + rotulos;
  },
};

/** Sequências numéricas (M07.3): duas escadas iguais formam um retângulo */
export const somaPA: Cena = {
  dur: 5.4,
  legenda: 'Duas cópias da PA formam um retângulo: a soma é a metade dele.',
  desc: 'Uma escada de quadradinhos com colunas de 1, 2, 3, 4 e 5. Outra escada igual, virada de cabeça para baixo, encaixa em cima dela e forma um retângulo de 5 colunas por 6 de altura. A altura 6 é o primeiro termo mais o último, 1 mais 5. A soma S é 5 vezes 1 mais 5, sobre 2, igual a 15.',
  quadro: (s) => {
    const L = 19, x0 = 44, base = 160, x1 = 186;
    const escada = (x: number, c: string, t: number) => {
      let q = '';
      for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) q += area(ret(x + i * L + 1, base - (j + 1) * L + 1, L - 2, L - 2), em(s, t + i * 0.12, t + i * 0.12 + 0.3), c);
      return q;
    };
    const sobe = em(s, 1.7, 3.0), meio = 2.5 * L;
    // a segunda escada dá meia-volta e desce no lugar vazio de cima (o retângulo tem 6 de altura: 1 + 5)
    const dupla = grupo(escada(x1, 'c-a c-fio', 0.8), (x0 - x1) * sobe, -L * sobe - 8 * Math.sin(Math.PI * sobe), 180 * sobe, x1 + meio, base - meio);
    let nums = '';
    for (let i = 0; i < 5; i++) nums += txt(x0 + (i + 0.5) * L, base + 24, i + 1, em(s, 0.2 + i * 0.12, 0.5 + i * 0.12), { t: 24 });
    return escada(x0, 'c-a c-a3 c-fio', 0.1) + dupla + nums
      + risco(ret(x0, base - 6 * L, 5 * L, 6 * L), em(s, 3.0, 3.5)) + txt(x0 - 16, base - 3 * L + 8, 6, em(s, 3.2, 3.6), forte)
      + txt(x0 + meio, base - 6 * L - 10, 5, em(s, 3.2, 3.6), forte)
      + txt(168, 86, 'S =', em(s, 3.8, 4.2)) + fracao(239, 79, '5 × (1 + 5)', 2, em(s, 3.9, 4.3), { meia: 49, t: 25 }) + txt(222, 148, 'S = 15', em(s, 4.6, 5.1), { ...forte, t: 32 });
  },
};
