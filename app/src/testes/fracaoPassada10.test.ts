import { describe, expect, it } from 'vitest';
import { montaRoteiro } from '../logica/motorConta';
import type { Resolucao } from '../dados/tipos';
import exemplos from './exemplos/fracaoPassada10.json';

/* Revisão de 21/11/2026, 10ª passada, C1 e C2 (questao-correcao-10.md). Os exemplos são resoluções de verdade, congeladas em
   exemplos/fracaoPassada10.json: o teste confere o motor, e não o texto do dia (as sessões de conteúdo reescrevem as resoluções, e
   antes cada revisão quebrava este arquivo). As resoluções vivas, todas, são conferidas em motorContaTodas1..4.test.ts. */
const EXEMPLOS = exemplos as unknown as Record<string, Resolucao>;
function res(m: string, id: string): Resolucao {
  const r = EXEMPLOS[`${m} ${id}`];
  if (!r) throw new Error(`${m} ${id} não está em exemplos/fracaoPassada10.json`);
  return r;
}
const porPasso = (m: string, id: string) => {
  const rt = montaRoteiro(res(m, id), m);
  return rt.passos.map((p) => p.linhas.map((l) => rt.linhas[l].texto + (rt.linhas[l].nota ? ` «${rt.linhas[l].nota}»` : '')));
};
const tudo = (m: string, id: string) => porPasso(m, id).flat();

describe('C1: linha do quadro que repete a conta não entra de novo', () => {
  it('mat Pf994201f: número arredondado ("0,0256" e "0,02564"), a nota vai para a conta', () => {
    const ps = porPasso('mat', 'Pf994201f');
    expect(ps[1]).toEqual(['(4,40 − 4,29)/4,29 = 0,11/4,29 ≈ 0,02564 → 2,56 % «dividir pela base»']);
    expect(ps[2]).toEqual(['(4,58 − 4,31)/4,31 = 0,27/4,31 ≈ 0,06265 → 6,26 % «dividir pela base»']);
  });
  it('mat P146f445c: "100" é "4 × 25"; a linha do meio da conta não volta depois do fim', () => {
    // a super revisão de Mat (SR-1) trocou "·" por "×" na conta; continua uma linha só, sem a linha do meio repetida
    expect(porPasso('mat', 'P146f445c')[1]).toEqual(['(32 − 6c)² − 4 × 25 × (c² − 48) = 0 → −64c² − 384c + 5824 = 0 → c² + 6c − 91 = 0 «quadrado perfeito em y»']);
  });
  it('quí Peb5ea8ca: "0,0034 L" é "3,4 × 10⁻³ L"', () => {
    // super revisão de Química (SR-5, 16/12/2026): "C" virou "concentração" por extenso
    expect(porPasso('qui', 'Peb5ea8ca')[2]).toEqual(['concentração = (2,70 × 10⁻³ mol)/(3,4 × 10⁻³ L) ≈ 0,79 mol/L «divide pelo volume final»']);
  });
  it('fís P41dcc9b8: a linha do quadro igual à da conta entra uma vez só, com a nota', () => {
    // a super revisão de Física (22/12/2026) pôs o desenho das forças no passo 1 e as contas nos passos 2 e 3
    const ps = porPasso('fis', 'P41dcc9b8');
    expect(ps[1]).toEqual(['P − NA = (m × v²)/R «resultante para baixo»', 'NA < P «ponto mais alto»']);
    expect(ps[2]).toEqual(['NB − P = (m × v²)/R «resultante para cima»', 'NB > P «ponto mais baixo»']);
  });
  it('mat P7c100bf7: "840/7 = 120 «média»" é o "média 120" da conta', () => {
    // a super revisão de Mat (SR-1, M14.3) separou a soma e a média em duas contas; a média aparece uma vez só, com a nota
    const l = porPasso('mat', 'P7c100bf7')[0];
    expect(l).toEqual(['120 + 100 + 110 + 140 + 170 + 100 + 100 = 840', '840/7 = 120 «média»']);
    expect(new Set(l).size).toBe(l.length);
  });
  it('bio Pba6766ee: "homem: ii Rr" e "mulher: ii rr" são o fim da seta da conta', () => {
    const ps = porPasso('bio', 'Pba6766ee');
    expect(ps[0]).toEqual(['O Rh+ com mãe Rh− (rr) → ii Rr «recebeu r da mãe»']);
    expect(ps[1]).toEqual(['O Rh− → ii rr']);
  });
  it('mat P13525e2d: "centrais: 24,50 e 24,80" é o passo 2', () => {
    const ps = porPasso('mat', 'P13525e2d');
    expect(ps[0]).toHaveLength(1);
    // a super revisão de Mat (SR-1, M14.1) escreveu os dois centrais em duas contas; continuam no passo 2
    expect(ps[1]).toEqual(['4.º valor = 24,50', '5.º valor = 24,80 «os dois centrais»']);
  });
  it('mat Pb28d85a4: "mulheres: 2020 = 47,3 | 2021 = 52,3" são as linhas de 2020 e 2021', () => {
    const ps = porPasso('mat', 'Pb28d85a4');
    // a super revisão de Mat (SR-1, M14.2) tirou a nota da linha de 2021; continua um ano por linha
    expect(ps[0]).toEqual(['2019: 54,6', '2020: 47,3', '2021: 52,3', '2022: 53,4', '2023: 52,3', '2024: 52,8']);
  });
  it('linhas que dizem outra coisa continuam', () => {
    expect(tudo('mat', 'P4133018e')).toContain('y = z − 4 → y = 3 − 4 = −1 «y = z − 4»');
    // P466ce997, P84c242f6 e P38be2c42: a super revisão de Mat (SR-1, M06.3 e M16.1) reescreveu as contas; as linhas continuam
    expect(tudo('mat', 'P466ce997').some((l) => l.startsWith('log (2 × 10^(−7)) = log 2 + log 10^(−7)'))).toBe(true);
    expect(tudo('mat', 'P84c242f6').some((l) => l.startsWith('(p² − 2q)² − 2q² → p⁴ − 4p²q + 4q² − 2q²'))).toBe(true);
    expect(tudo('mat', 'P38be2c42').some((l) => l.startsWith('2^x = 700/27 → x = log₂(700/27)'))).toBe(true);
    expect(tudo('fis', 'Pc89ec3fc').some((l) => l.startsWith('2,5 × 8 + 1,6 × 12 = 39,2 J'))).toBe(true);
    expect(tudo('mat', 'P1aee808c').some((l) => l.includes('= 16/6 = 8/3'))).toBe(true);
    expect(tudo('qui', 'P0fc6f7b7').some((l) => l.startsWith('álcool: 1 e 3'))).toBe(true);
    expect(tudo('mat', 'Pb0b64def').some((l) => l.startsWith('A: 22, 24, 26, 28, 30, 32'))).toBe(true);
  });
});

describe('C2: linha do quadro no passo certo, nunca depois da conclusão', () => {
  it('mat P5be7ca9e: "j(1) = 0 → j(2) = −1" vai para o passo do "j decrescente"; "|x| ≥ 0 …" para a afirmação C', () => {
    // a super revisão de Mat (SR-1) refez a resolução sem as linhas soltas do quadro: "j decrescente" fica no passo das afirmações de D, nada depois da conclusão
    const ps = porPasso('mat', 'P5be7ca9e');
    expect(ps[3].at(-1)).toBe('j decrescente');
    expect(ps[4]).toEqual([]);
    expect(ps[2]).toEqual(["'g é linear' falsa", "'i é par' falsa", "'imagem de g é ℝ' falsa: Im(g) = [−2, +∞["]);
    expect(ps[1].some((l) => l.startsWith('|x|'))).toBe(false);
  });
  it('quí P0d56efd8: "137 = 137 + 0" é a massa da equação do item II (nuclídeo), não entra no passo 1', () => {
    const ps = porPasso('qui', 'P0d56efd8');
    expect(ps[0]).toEqual(['decaimento espontâneo; meia-vida não depende do ambiente']);
    expect(ps[1]).toEqual(['¹³⁷₅₅Cs → ¹³⁷₅₆Ba + ⁰₋₁β «massa; carga: Z sobe 1»']);
  });
  it('bio Pba6766ee: "Rr × rr → Rr | rr" fica no "Cruze"', () => {
    const ps = porPasso('bio', 'Pba6766ee');
    expect(ps[2]).toEqual(['ii Rr × ii rr → ii Rr (O Rh+), ii rr (O Rh−) «1/2 Rh+ e 1/2 Rh−»']);
    expect(ps[3]).toEqual(['C: ABO e Rh são genes diferentes', 'D: IAi Rr × IBIB RR → todos Rh+', 'E: IAi Rr × IBi Rr → A, B, AB, O']);
  });
  it('mat Pb28d85a4: "maior alta = 5,0 → C" é a conclusão do passo 5, não entra no meio das letras', () => {
    const ps = porPasso('mat', 'Pb28d85a4');
    // a super revisão de Mat (SR-1, M14.2) pôs a alta de 2020 para 2021 no passo 2; nada dela no meio das letras nem depois
    expect(ps[3].some((l) => l.includes('5,0 «alta'))).toBe(false);
    expect(ps[1]).toEqual(['52,3 − 47,3 = 5,0 «alta de 2020 para 2021, a maior»']);
    expect(ps[4]).toEqual([]);
  });
  it('nenhuma linha do quadro depois da conclusão do passo, mat (resolução de exemplo)', () => {
    // a conta não termina mais em "→ alternativa X" (super revisão de Mat, regra de 03/12); a letra vai para o porque
    expect(porPasso('mat', 'P12681577')[3].at(-1)).toBe('t ≈ 13,2 + 1 = 14,2 anos «soma o 1º ano»');
  });
  it('nenhuma linha do quadro depois da conclusão do passo (resoluções de exemplo)', () => {
    // super revisão de Física (22/12/2026): a conclusão é o passo 3 e não termina mais em "→ alternativa A"
    expect(porPasso('fis', 'P733b8dee').at(-1)!.at(-1)).toBe('com as ranhuras: atrito maior entre pneu e piso «resposta»');
    // SR-5 (16/12/2026): a leitura do período e do grupo foi para o passo 2; a conclusão termina em ": B", sem "→" como "logo"
    expect(porPasso('qui', 'P988a6ce2')[3]).toEqual(['4º período, grupo 2, 2 elétrons de valência: B']);
  });
  it('o lugar não muda por uma palavra solta da nota (fís P20f45835, Clarice no passo 1; quí P1e14511a)', () => {
    expect(porPasso('fis', 'P20f45835')[0]).toEqual(['vê de perto, não de longe → miopia', 'Clarice: miopia → divergente «não vê de longe»']);
    expect(porPasso('qui', 'P1e14511a')[0]).toEqual(['dependem da quantidade de partículas, não da natureza', '1 g/0,01 mol = 100 g/mol «exemplo de massa molar»']);
    // SR-5 (16/12/2026): as equações dos decaimentos foram para o passo 1 e os nomes saíram do quadro (repetiam o passo 0)
    expect(porPasso('qui', 'Pdeb86dd5')[0]).toEqual(['U (92) → Np (93) → Pu (94)']);
    expect(porPasso('qui', 'Pdeb86dd5')[3]).toEqual(['alternativa D']);
  });
});

describe('passadas anteriores continuam (Z, A1–A5, B1–B3)', () => {
  it('A1: mat P476c4b22 sem linha repetida', () => {
    // a super revisão de Mat M03.1 (lote 6, 01/12/2026) refez o passo 1 numa conta só; continua sem linha repetida
    const l = porPasso('mat', 'P476c4b22')[0];
    expect(l).toEqual(['A = 1,35 × (2018) → 2018 = A/1,35 ≈ 0,741A → 2017 = A/1,45 ≈ 0,690A → 2016 = A/1,28 ≈ 0,781A «áreas; 2018 < 2016»']);
    expect(new Set(l).size).toBe(l.length);
  });
  it('A2: mat Pf7605a63 ("mediana" no passo 3) e fís Pce134e95 ("Fat = µ × N" antes da tabela)', () => {
    // a super revisão de Mat (SR-1, M14.1): a mediana é a nota do meio, no passo 2; o passo final não tem conta
    expect(porPasso('mat', 'Pf7605a63')[1]).toEqual(['2 × 2,6 = 5,2 «nota do meio: a mediana»', '3 × 2,6 = 7,8 «terceira nota»']);
    expect(porPasso('mat', 'Pf7605a63')[2]).toEqual([]);
    expect(porPasso('fis', 'Pce134e95')[0][0]).toBe('Fat = µ × N «força de atrito»');
  });
  it('A3 e B2: quí Pf90acda4 (pH numa linha; Mg no passo 2)', () => {
    const ps = porPasso('qui', 'Pf90acda4');
    // SR-5 (16/12/2026): "→" como "logo" virou ":" e ","
    expect(ps[2]).toEqual(['pH: 4,0; 3,6; 2,5, todos < 7: caráter ácido «todas ácidas: C cai»']);
    expect(ps[1][1]).toBe('Mg: abacaxi 70,0 > acerola 48,0 > cajá 23,0 mg/100 g «cajá é o menor: D cai»');
    expect(ps[3]).toEqual(['8,61% e 7,49% > 5,13%: alternativa A']);
  });
  it('B1: mat Pc9132e4a, um jogador por linha', () => {
    // a super revisão de Mat (SR-1) escreveu vitórias, empates e derrotas por extenso, sem ";"; continua um jogador por linha
    expect(porPasso('mat', 'Pc9132e4a')[0]).toEqual(['Alice: 1 vitória, 2 empates, 1 derrota', 'Bruno: 3 vitórias, 0 empate, 1 derrota', 'Carla: 2 vitórias, 1 empate, 1 derrota', 'Diego: 1 vitória, 1 empate, 2 derrotas', 'Elias: 0 vitória, 2 empates, 2 derrotas «único sem vitória»']);
  });
  it('B2 e B3: quí P16af84a2 e fís P9ba33c4c', () => {
    // SR-5 (16/12/2026): uma ideia por linha, sem "→" como "logo"; a conclusão fica só no passo 3
    expect(porPasso('qui', 'P16af84a2')[2]).toEqual(['ΔH = −92,6 kJ/mol: direta exotérmica', 'esfriar favorece a direta, mais NH₃', 'II correta']);
    expect(porPasso('qui', 'P16af84a2')[3]).toEqual(['I e II corretas: alternativa C']);
    const f = porPasso('fis', 'P9ba33c4c');
    expect(f[1]).toEqual(['d > r: V = k · Q/d → d = 2r: V = (k · Q/r)/2 «como carga pontual; decai com 1/d»']);
    expect(f[3]).toEqual(['d > r: V decai com 1/d']);
  });
});
