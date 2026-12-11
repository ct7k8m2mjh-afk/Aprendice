import { describe, expect, it } from 'vitest';
import { partesFracao } from '../logica/fracao';
import { itensDaConta, junta as juntaToks, montaRoteiro, tokeniza } from '../logica/motorConta';

/* Revisão de 21/11/2026, 6ª passada, itens Y (questao-correcao-5.md) */
const fr = (s: string, m?: string) => partesFracao(s, m).filter((p) => p.t === 'frac').map((p) => (p.t === 'frac' ? `${p.n}|${p.d}` : ''));
const junta = (s: string, m?: string) => partesFracao(s, m).map((p) => (p.t === 'txt' ? p.v : p.orig)).join('');

describe('Y1: o "× 10ⁿ" que multiplica depois da fração fica fora do denominador', () => {
  it('quí P3187c6e8 (cederj-2025-1): 32 ÷ 600, e o 10⁶ multiplica depois', () => {
    const s = '2,00 ppm sai de usar a massa molar do enxofre (32 g/mol) no lugar da do SO2 (64 g/mol): 3,75 × 10⁻⁵ × 32 ÷ 600 × 10⁶ = 2,00.';
    expect(fr(s, 'qui')).toEqual(['32|600']);
    expect(fr(s)).toEqual(['32|600']);
    expect(junta(s, 'qui')).toBe(s);
    expect(fr('2,40 × 10⁻³/600 × 10⁶ = 4,00 ppm', 'qui')).toEqual(['2,40 × 10⁻³|600']);
  });
  it('quí P88e49d5b (uel-2022): o parêntese fecha o numerador e o 10⁻² multiplica depois', () => {
    const s = 'C sai de calcular só o bário: (80 × 10⁻⁶)/137,3 × 10⁻² ≈ 5,8 × 10⁻⁹ mol. Faltam o chumbo e o antimônio.';
    expect(fr(s, 'qui')).toEqual(['80 × 10⁻⁶|137,3']);
    expect(junta(s, 'qui')).toBe(s);
  });
  it('a animação lê o mesmo', () => {
    const s = '3,75 × 10⁻⁵ × 32 ÷ 600 × 10⁶ = 2,00';
    const f = tokeniza(s).filter((t) => t.k === 'frac');
    expect(f.map((t) => [t.n, t.d])).toEqual([['32', '600']]);
    expect(juntaToks(tokeniza(s))).toBe(s);
  });
  it('o resultado escrito decide: um número só embaixo quando confere ("3,0 × 10⁸/13,6 × 10⁶ ≈ 22")', () => {
    expect(fr('λ = 3,0 × 10⁸ ÷ 10,6 × 10⁶ ≈ 28,3 m, e não 22 m.', 'fis')).toEqual(['3,0 × 10⁸|10,6 × 10⁶']);
    expect(fr('= 3,0 × 10⁸/13,6 × 10⁶ ≈ 22 m', 'fis')).toEqual(['3,0 × 10⁸|13,6 × 10⁶']);
    expect(fr('Árvore: 75 × 10²³/6 × 10²³ = 12,5 mol', 'qui')).toEqual(['75 × 10²³|6 × 10²³']);
  });
  it('sem resultado, só a mantissa (1 a menos de 10) puxa a potência', () => {
    expect(fr('6,3 × 10⁴/1,0 × 10⁵ e mais', 'fis')).toEqual(['6,3 × 10⁴|1,0 × 10⁵']);
    expect(fr('2,40 × 10⁻³/600 × 10⁶ e mais', 'qui')).toEqual(['2,40 × 10⁻³|600']);
    expect(fr('T = 0,6 ÷ 3,448 × 10⁻³ = 174 K', 'qui')).toEqual(['0,6|3,448 × 10⁻³']);
  });
});

describe('Y2: o nome da função e o ângulo ficam no lugar certo', () => {
  it('mat P5943cbb6: "sen 3π/2" é sen (3π sobre 2), a função fica fora da fração', () => {
    const s = 'f(9) = sen 3π/2 = −1 | g(9) = sen π/2 = 1';
    expect(fr(s, 'mat')).toEqual(['3π|2', 'π|2']);
    expect(junta(s, 'mat')).toBe(s);
    const f = tokeniza(s).filter((t) => t.k === 'frac');
    expect(f.map((t) => [t.n, t.d])).toEqual([['3π', '2'], ['π', '2']]);
    expect(juntaToks(tokeniza(s))).toBe(s);
  });
  it('M10.4, M10.5 e M16.2: "cos 3π/4", "sen 7π/6", "sen 2π/3", "cos 5π/4"', () => {
    expect(fr('cos 0 = 1 | cos 3π/4 = −√2/2', 'mat')).toEqual(['3π|4', '√2|2']);
    expect(fr('sen π/2 = 1 | sen 3π/2 = −1 | sen 2π/3 = √3/2', 'mat')).toEqual(['π|2', '3π|2', '2π|3', '√3|2']);
    expect(fr('z = √2 · (cos 5π/4 + i sen 5π/4)', 'mat')).toEqual(['5π|4', '5π|4']);
  });
  it('M10 "Ângulos notáveis": "30°: sen 1/2" é o valor do seno', () => {
    expect(fr('30°: sen 1/2 · cos √3/2 · tg √3/3', 'mat')).toEqual(['1|2', '√3|2', '√3|3']);
    expect(fr('60°: sen √3/2 · cos 1/2 · tg √3', 'mat')).toEqual(['√3|2', '1|2']);
    const s = '30°: sen 1/2 · cos √3/2 · tg √3/3';
    expect(junta(s, 'mat')).toBe(s);
  });
  it('fora da tabela, função de um número sobre um número continua inteira em cima ("log 8/2", "cos 1/2 + cos 2/4")', () => {
    expect(fr('a área é log 8/2 = log √8.', 'mat')).toEqual(['log 8|2']);
    expect(fr('Pela soma numérica: cos 1/2 + cos 2/4 + cos 3/8 + …', 'mat')).toEqual(['cos 1|2', 'cos 2|4', 'cos 3|8']);
  });
  it('mat P8af6b4ab e M10.2: a letra e o grau ficam no denominador, mesmo com vírgula depois', () => {
    expect(fr('A tangente de 2θ é sen 2θ/cos 2θ, e não se divide por zero.', 'mat')).toEqual(['sen 2θ|cos 2θ']);
    expect(fr('lei dos senos BC = 8 · sen 75°/sen 60°, com sen 75° = (√6 + √2)/4.', 'mat')).toEqual(['sen 75°|sen 60°', '√6 + √2|4']);
    expect(fr('então BE = 5/sen 40°, e o ângulo AEB mede 50°.', 'mat')).toEqual(['5|sen 40°']);
    // a vírgula decimal continua dentro do número: "sen 2,5" não vira "sen 2"
    expect(fr('x = 3/sen 2,5 + 1', 'mat')).toEqual(['3|sen 2,5']);
  });
});

describe('Y3: palavra solta não vira numerador', () => {
  // decisão d11 do dono (02/12/2026): conta por extenso na explicação empilha como na conta, com o quadrado inteiro em
  // cima; a palavra solta continua sem virar numerador ("o que reage" não sobe)
  it('quí P23cb376 e P1dfb107: "x ao quadrado ÷ C" empilha inteiro (d11)', () => {
    const s = 'Chamando de x o que reage, a expressão fica x ao quadrado ÷ C = K, e com a aproximação da base fraca vale x ao quadrado = K x C.';
    expect(fr(s, 'qui')).toEqual(['x ao quadrado|C']);
    expect(fr('Kb = (2 × 10⁻⁴) ao quadrado ÷ 0,02 = 2 × 10⁻⁶, e não', 'qui')).toEqual(['(2 × 10⁻⁴) ao quadrado|0,02']);
    const t = 'x ao quadrado ÷ C = K';
    expect(tokeniza(t).filter((k) => k.k === 'frac')).toEqual([]);
  });
  it('Q04.1 P0229d63 e F04.2: unidade depois da potência de 10 não é numerador', () => {
    // d11: a quantidade inteira, com a unidade, em cima e embaixo
    expect(fr('n = 7,2 × 10¹⁷ átomos ÷ 6,0 × 10²³ átomos/mol = 1,2 × 10⁻⁶ mol', 'qui')).toEqual(['7,2 × 10¹⁷ átomos|6,0 × 10²³ átomos/mol']);
    expect(fr('1,2 × 10⁸ J úteis ÷ 1,2 × 10⁷ J por bloco = 10.', 'fis')).toEqual([]);
    expect(fr('1 U3O8 → 3 UF6; 10⁶ g ÷ 842 ≈ 1 187,6 mol', 'qui')).toEqual([]);
    // a variável com expoente antes não é número: "π r² h ÷ 2" continua com h sobre 2
    expect(fr('V₁ = π r² h ÷ 2', 'mat')).toEqual(['h|2']);
  });
  it('M11.3, M04.5 e Q06.1: "ao vértice", "não ÷ novo", "nem ÷ média", "não ÷10"', () => {
    // d11: a razão entre parênteses empilha com o nome inteiro ("ao vértice" fica no nome)
    expect(fr('semelhança: (área da secção ÷ área da base) = (distância ao vértice ÷ h)²', 'mat')).toEqual(['área da secção|área da base', 'distância ao vértice|h']);
    expect(fr('O desconto é 5 ÷ preço antigo (22), não ÷ novo (17) nem ÷ média; não arredonde a razão no meio da conta.', 'mat')).toEqual(['5|preço antigo']);
    expect(fr('Pressão menor faz o volume CRESCER (×10, não ÷10); e a temperatura', 'qui')).toEqual([]);
  });
  it('nome com "novo" ou "antigo" cabe inteiro embaixo; verbo depois de "que" não é numerador', () => {
    expect(fr('Variação percentual = diferença ÷ valor antigo.', 'mat')).toEqual(['diferença|valor antigo']);
    expect(fr('valor antigo = valor novo ÷ (1 + i)', 'mat')).toEqual(['valor novo|1 + i']);
    expect(fr('tempo que falta = trabalho que falta ÷ ritmo novo', 'mat')).toEqual(['trabalho que falta|ritmo novo']); // d11
    expect(fr('dizer que r ÷ q = 6 é dizer que r é 6 vezes q', 'mat')).toEqual(['r|q']);
  });
});

describe('Y4: frações de conta que estavam na linha', () => {
  it('fís P8be725f1: "tTerra/tLua = gLua/gTerra" empilha, também na animação', () => {
    const s = 'tTerra/tLua = gLua/gTerra';
    expect(fr(s, 'fis')).toEqual(['tTerra|tLua', 'gLua|gTerra']);
    const f = tokeniza(s, 'fis').filter((t) => t.k === 'frac');
    expect(f.map((t) => [t.n, t.d])).toEqual([['tTerra', 'tLua'], ['gLua', 'gTerra']]);
    expect(juntaToks(tokeniza(s, 'fis'))).toBe(s);
  });
  it('variável com índice escrito com "_"', () => {
    expect(fr('Potência (ou energia) útil dividida pela total: η = P_útil/P_total.', 'fis')).toEqual(['P_útil|P_total']);
    expect(fr('sen θL = n_casca/n_núcleo = 1,44/1,60 = 0,90.', 'fis')).toEqual(['n_casca|n_núcleo', '1,44|1,60']);
    expect(fr('série, mesma i: P_lâmpada/P_total = R_lâmpada/R_total', 'fis')).toEqual(['P_lâmpada|P_total', 'R_lâmpada|R_total']);
    expect(fr('tamanho_img/dist_img = tamanho_obj/dist_obj', 'fis')).toEqual(['tamanho_img|dist_img', 'tamanho_obj|dist_obj']);
    expect(fr('p_janela/p_tímpano = (F_janela/F_tímpano) × (A_tímpano/A_janela)', 'fis')).toEqual(['p_janela|p_tímpano', 'F_janela|F_tímpano', 'A_tímpano|A_janela']);
    expect(fr('tg θ = B_eletroímã/B_Terra (ângulo com o norte)', 'fis')).toEqual(['B_eletroímã|B_Terra']);
  });
  it('parêntese de um lado, depois de "="', () => {
    expect(fr('variação = (novo − antigo)/antigo', 'mat')).toEqual(['novo − antigo|antigo']);
    expect(fr('IMC = massa/(altura)²', 'mat')).toEqual(['massa|(altura)²']);
    expect(fr('luminância = intensidade/(distância)²', 'mat')).toEqual(['intensidade|(distância)²']);
    expect(fr('meses = investimento/(economia por mês)', 'mat')).toEqual(['investimento|economia por mês']);
    expect(fr('altura relativa à hipotenusa: h = (cateto · cateto)/hipotenusa', 'mat')).toEqual(['cateto · cateto|hipotenusa']);
    expect(fr('tg β = (15 − lado)/lado', 'mat')).toEqual(['15 − lado|lado']);
    const p = partesFracao('variação = (novo − antigo)/antigo', 'mat').find((x) => x.t === 'frac');
    expect(p).toMatchObject({ pn: true });
    const q = partesFracao('IMC = massa/(altura)²', 'mat').find((x) => x.t === 'frac');
    expect(q && q.t === 'frac' && !!q.pd).toBe(false);
    for (const s of ['variação = (novo − antigo)/antigo', 'IMC = massa/(altura)²', 'meses = investimento/(economia por mês)']) expect(junta(s, 'mat')).toBe(s);
  });
  it('nomes com espaço dos dois lados de " / ", numa igualdade', () => {
    expect(fr('altura do poste / sombra do poste = altura do estudante / sombra do estudante', 'mat'))
      .toEqual(['altura do poste|sombra do poste', 'altura do estudante|sombra do estudante']);
    expect(fr('triângulos semelhantes: tamanho da imagem / tamanho do objeto = distância da imagem / distância do objeto. Com', 'fis'))
      .toEqual(['tamanho da imagem|tamanho do objeto', 'distância da imagem|distância do objeto']);
    expect(fr('E = desenho / real (mesma unidade)', 'mat')).toEqual(['desenho|real']);
    expect(fr('média mensal = total / número de meses', 'mat')).toEqual(['total|número de meses']);
  });
  // decisão d11 do dono (02/12/2026): a razão com nome é conta na explicação e empilha; verso e "e/ou" ficam na linha
  it('razão com nome empilha (d11); verso e "e/ou" ficam na linha', () => {
    expect(fr('A espectrometria de massas separa íons pela relação carga/massa.', 'qui')).toEqual(['carga|massa']);
    expect(fr('A razão lucro/custo foi de 1 para 1,5', 'mat')).toEqual(['lucro|custo']);
    expect(fr('Energia seria força × comprimento; a razão B/A é comprimento/tempo².', 'fis')).toEqual(['B|A', 'comprimento|tempo²']);
    expect(fr('enganos, / tu que', 'por')).toEqual([]);
    expect(fr('e/ou', 'ing')).toEqual([]);
  });
});

describe('Y5: o separador " | " nunca aparece na conta à mão', () => {
  const textos = (r: Parameters<typeof montaRoteiro>[0], m: string) => {
    const rot = montaRoteiro(r, m);
    return rot.passos.map((p) => p.linhas.map((l) => rot.linhas[l].texto));
  };
  it('mat P5943cbb6: a linha do quadro com " | " não repete a conta nem mostra o "|"', () => {
    const r = {
      passos: [
        { faz: 'Calcule os arcos', conta: 'f: (1 + 9/2)π = 11π/2 | g: (1 − 9/2)π = −7π/2' },
        { faz: 'Reduza à 1.ª volta', conta: '11π/2 − 4π = 3π/2 | −7π/2 + 4π = π/2' },
        { faz: 'Ache os senos', conta: 'f(9) = sen 3π/2 = −1 | g(9) = sen π/2 = 1' },
        { faz: 'Multiplique', conta: 'K = (−1) × 1 = −1 → alternativa B' },
      ],
      quadro: [
        { linha: '(1 + 9/2)π = 11π/2 | (1 − 9/2)π = −7π/2', nota: 'arcos' },
        { linha: '11π/2 − 4π = 3π/2 | −7π/2 + 4π = π/2', nota: 'tira voltas' },
        { linha: 'sen 3π/2 = −1 | sen π/2 = 1', nota: 'senos' },
        { linha: 'K = (−1) × 1 = −1', nota: 'produto' },
      ],
    };
    const t = textos(r, 'mat');
    expect(t).toEqual([
      ['f: (1 + 9/2)π = 11π/2', 'g: (1 − 9/2)π = −7π/2'],
      ['11π/2 − 4π = 3π/2', '−7π/2 + 4π = π/2'],
      ['f(9) = sen 3π/2 = −1', 'g(9) = sen π/2 = 1'],
      ['K = (−1) × 1 = −1 → alternativa B'],
    ]);
    const rot = montaRoteiro(r, 'mat');
    expect(rot.linhas.filter((l) => l.nota).map((l) => l.nota)).toEqual(['arcos', 'tira voltas', 'senos', 'produto']);
  });
  it('linha do quadro com " | " que não está na conta entra no mesmo lugar, um item por linha, com a nota no último', () => {
    const r = { passos: [{ faz: 'Calcule', conta: 'a = 2 + 3 = 5' }], quadro: [{ linha: 'b = 1 | c = 4', nota: 'dados' }] };
    const rot = montaRoteiro(r, 'mat');
    expect(rot.linhas.map((l) => l.texto).filter((x) => x !== 'a = 2 + 3 = 5')).toEqual(['b = 1', 'c = 4']);
    expect(rot.linhas.find((l) => l.texto === 'c = 4')?.nota).toBe('dados');
    expect(rot.linhas.some((l) => / \| /.test(l.texto))).toBe(false);
  });
  it('só o quadro: os itens da mesma linha ficam no mesmo passo', () => {
    const r = { passos: [{ faz: 'Ache' }, { faz: 'Conclua' }], quadro: [{ linha: 'x = 2 | y = 3' }, { linha: 'x + y = 5' }] };
    expect(textos(r, 'mat')).toEqual([['x = 2', 'y = 3'], ['x + y = 5']]);
  });
  it('rótulo com parêntese que fecha ("a)") não impede a separação', () => {
    expect(itensDaConta('a) 3–2 | b) 2–1 | c) 3–4', 'mat')).toEqual(['a) 3–2', 'b) 2–1', 'c) 3–4']);
    // a barra de "dado que" dentro do parêntese continua: P(A | B)
    expect(itensDaConta('P(A | B) = 20/50 = 2/5', 'mat')).toEqual(['P(A | B) = 20/50 = 2/5']);
  });
});
