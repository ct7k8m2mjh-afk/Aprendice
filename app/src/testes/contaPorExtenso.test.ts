// Decisão d11 do dono (02/12/2026), divisões por extenso que ficavam na linha (questão-correção 6, Z4): "depende: se for
// conta em explicação, use embaixo do outro, pois na conta será usado um embaixo do outro, então a explicação precisa
// ser como na conta". logica/fracao.ts, contasPorExtenso.
import { describe, expect, it } from 'vitest';
import { partesFracao } from '../logica/fracao';

const ver = (s: string, m: string) => partesFracao(s, m).map((p) => (p.t === 'frac' ? `[${p.n} | ${p.d}]` : p.t === 'txt' ? p.v : '?')).join('');
const texto = (s: string, m: string) => partesFracao(s, m).map((p) => (p.t === 'txt' ? p.v : p.orig)).join('');

describe('conta por extenso na explicação empilha como na conta (d11)', () => {
  it('razão nomeada: carga/massa, lucro/custo, B/A e o outro lado da igualdade', () => {
    expect(ver('A menor razão carga/massa para a partícula subir 5 cm em 1 s no campo de 10⁴ N/C.', 'fis'))
      .toBe('A menor razão [carga | massa] para a partícula subir 5 cm em 1 s no campo de 10⁴ N/C.');
    expect(ver('A espectrometria de massas separa íons pela relação carga/massa.', 'qui'))
      .toBe('A espectrometria de massas separa íons pela relação [carga | massa].');
    expect(ver('A razão lucro/custo foi de 1 para 1,5: multiplicada por 1,5, o que também é um aumento de 50%.', 'mat'))
      .toBe('A razão [lucro | custo] foi de 1 para 1,5: multiplicada por 1,5, o que também é um aumento de 50%.');
    expect(ver('Energia seria força × comprimento; a razão B/A é comprimento/tempo².', 'fis'))
      .toBe('Energia seria força × comprimento; a razão [B | A] é [comprimento | tempo²].');
    expect(ver('Velocidade seria comprimento/tempo; aqui o tempo aparece ao quadrado.', 'fis'))
      .toBe('Velocidade seria [comprimento | tempo]; aqui o tempo aparece ao quadrado.');
  });
  it('a unidade junto continua na linha ("C/kg", "N/C")', () => {
    expect(ver('Quem marca C toma a aceleração, 0,1 m/s², como a razão carga/massa e esquece de dividir pelo campo, 10⁴ N/C: 0,1 C/kg = 10⁻⁴ C/g.', 'fis'))
      .toBe('Quem marca C toma a aceleração, 0,1 m/s², como a razão [carga | massa] e esquece de dividir pelo campo, 10⁴ N/C: 0,1 C/kg = 10⁻⁴ C/g.');
  });
  it('divisão por extenso numa igualdade: o nome inteiro em cima e embaixo', () => {
    expect(ver('tempo que falta = trabalho que falta ÷ ritmo novo', 'mat')).toBe('tempo que falta = [trabalho que falta | ritmo novo]');
    expect(ver('n = número de átomos ÷ 6,0 × 10²³', 'qui')).toBe('n = [número de átomos | 6,0 × 10²³]');
    expect(ver('n = 7,2 × 10¹⁷ átomos ÷ 6,0 × 10²³ átomos/mol = 1,2 × 10⁻⁶ mol', 'qui'))
      .toBe('n = [7,2 × 10¹⁷ átomos | 6,0 × 10²³ átomos/mol] = 1,2 × 10⁻⁶ mol');
  });
  it('"ao quadrado ÷": o quadrado inteiro em cima', () => {
    expect(ver('Chamando de x o que reage, a expressão fica x ao quadrado ÷ C = K, e com a aproximação da base fraca vale x ao quadrado = K x C.', 'qui'))
      .toBe('Chamando de x o que reage, a expressão fica [x ao quadrado | C] = K, e com a aproximação da base fraca vale x ao quadrado = K x C.');
    expect(ver('2 × 10⁻⁴ corresponderia a Kb = (2 × 10⁻⁴) ao quadrado ÷ 0,02 = 2 × 10⁻⁶, e não ao 1,8 × 10⁻⁵ do quadro de dados.', 'qui'))
      .toBe('2 × 10⁻⁴ corresponderia a Kb = [(2 × 10⁻⁴) ao quadrado | 0,02] = 2 × 10⁻⁶, e não ao 1,8 × 10⁻⁵ do quadro de dados.');
    expect(ver('Teste a alternativa pelo caminho inverso: (6 × 10⁻⁴) ao quadrado ÷ 0,02 = 3,6 × 10⁻⁷ ÷ 2 × 10⁻² = 1,8 × 10⁻⁵.', 'qui'))
      .toBe('Teste a alternativa pelo caminho inverso: [(6 × 10⁻⁴) ao quadrado | 0,02] = [3,6 × 10⁻⁷ | 2 × 10⁻²] = 1,8 × 10⁻⁵.');
  });
  it('razão entre parênteses', () => {
    expect(ver('semelhança: (área da secção ÷ área da base) = (distância ao vértice ÷ h)²', 'mat'))
      .toBe('semelhança: ([área da secção | área da base]) = ([distância ao vértice | h])²');
  });
  it('fica na linha: par de "ou", matéria de texto, frase sem razão nomeada', () => {
    expect(ver('a razão masculino/feminino da turma', 'mat')).toBe('a razão masculino/feminino da turma');
    expect(ver('a razão carga/massa', 'his')).toBe('a razão carga/massa');
    expect(ver('Julgue a II: de que partícula é a carga/massa', 'qui')).toBe('Julgue a II: de que partícula é a carga/massa');
  });
  it('o texto não muda: só a forma', () => {
    for (const [s, m] of [['n = 7,2 × 10¹⁷ átomos ÷ 6,0 × 10²³ átomos/mol = 1,2 × 10⁻⁶ mol', 'qui'], ['semelhança: (área da secção ÷ área da base) = (distância ao vértice ÷ h)²', 'mat'],
      ['Energia seria força × comprimento; a razão B/A é comprimento/tempo².', 'fis']]) expect(texto(s, m)).toBe(s);
  });
});
