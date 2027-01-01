// Varredura do site inteiro (dono, 22/12/2026): os defeitos corrigidos que dependem de conta ou de regra.
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { duracaoEscrita } from '../dados/provas';
import { pontosDaFrase } from '../logica/caderno';
import { feedbackNiveis, type DesempenhoNivel } from '../logica/nivel';
import { figurasPorCartao } from '../telas/Tema';
import { comContasMarcadas, comFracoes, partesExpressao } from '../ui/Fracao';
import { svgClaroNoEscuro } from '../logica/figuraEscura';
import { comecoDeFrase } from '../ui/Resolucao';
import type { Figura } from '../dados/tipos';

const contas = (s: string) => partesExpressao(s).filter((p) => p.conta).map((p) => p.v);
const nivel = (nivel: DesempenhoNivel['nivel'], total: number, feitas: number, acerto: number | null) => ({ nivel, total, feitas, acerto } as DesempenhoNivel);

describe('conta no meio do texto: inteira na mesma letra', () => {
  it.each([
    ['A escala 1 : 25 000 e V = 500 mL no fim', 'V = 500 mL'],
    ['Use d = m/V para achar', 'd = m/V'],
    ['Queima: CH₄ + 2 O₂ → CO₂ + 2 H₂O, exotérmica', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'],
    ['Logo f(x) = 3x + 1.', 'f(x) = 3x + 1'],
    ['De lado 4: A = 16√3/4 = 4√3.', 'A = 16√3/4 = 4√3'],
    ['Vértice: xᵥ = −40/(2 · (−1)) = 20 unidades', 'xᵥ = −40/(2 · (−1)) = 20'],
    ['Num campo uniforme de 5·10⁴ N/C, uma carga', '5·10⁴ N/C'],
    ['Daniell: E°(Cu²⁺/Cu) = +0,34 V.', 'E°(Cu²⁺/Cu) = +0,34 V'],
    ['No cátodo, Cu²⁺ + 2 e⁻ → Cu.', 'Cu²⁺ + 2 e⁻ → Cu'],
    ['Queima: CO + ½ O₂ → CO₂, exotérmica', 'CO + ½ O₂ → CO₂'],
    ['Velocidade: v = k[A]ᵃ[B]ᵇ.', 'v = k[A]ᵃ[B]ᵇ'],
    ['Raízes de |2x − 1| = 5: duas', '|2x − 1| = 5'],
    ['Aparecem sen 2x, (sen x + cos x)², ou cosseno', '(sen x + cos x)²'],
    ['Então sen 2x = 2 · sen x · cos x', 'sen 2x = 2 · sen x · cos x'],
    ['Logo log 12 = 2 log 2 + log 3 ≈ 1,08.', 'log 12 = 2 log 2 + log 3 ≈ 1,08'],
  ])('%s', (texto, conta) => expect(contas(texto)).toContain(conta));
  it('fração, unidade e ano sozinhos continuam no texto', () => {
    for (const s of ['a 80 km/h na pista', 'a safra de 1998/99', 'metade, ou seja, a/b']) expect(contas(s)).toEqual([]);
  });
});

it('separar a conta não muda fração, e nome de composto não é conta', () => {
  const fr = (t: string) => [...renderToStaticMarkup(createElement('p', null, comContasMarcadas(t))).matchAll(/data-p="n">(.*?)<\/span><span class="sr">/g)].length;
  expect(fr('A = 16√3/4 = 4√3')).toBe(1); expect(fr('A = 6 · 4√3/4 = 6√3')).toBe(1); expect(fr('campo de 5·10⁴ N/C')).toBe(0);
  expect(contas('Propeno: prop (3 C) + en (dupla) + o')).toEqual([]); expect(contas('íons Na⁺, F⁻ e O²⁻ têm 10 elétrons')).toEqual([]);
});

it('molécula no escuro: clareia o título e não mexe nos átomos', () => {
  const r = svgClaroNoEscuro("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><circle cx='5' cy='5' r='2' fill='#FFFFFF'/><text x='5' y='9' font-size='1' fill='#6E779C'>Água</text></svg>", '#1C151D')!;
  expect(r).toContain('fill="#FFFFFF"'); expect(r).not.toContain('#6E779C');
});

describe('número, escala, potência, unidade e sufixo não quebram no meio', () => {
  it.each([['vale 100 000 cm no mapa', '100 000 cm'], ['na escala 1 : 25 000 cabe', '1 : 25 000'], ['degrau de 0,8 m de altura', '0,8 m'], ['termina em -ity ou -ion', '-ion']])('%s', (texto, junto) => {
    expect(renderToStaticMarkup(createElement('p', null, comFracoes(texto)))).toContain(`<span class="nq">${junto}</span>`);
  });
});

describe('recado da escada', () => {
  it('não manda "avançar" para um nível abaixo do que o aluno já faz', () => {
    const t = feedbackNiveis([nivel('basico', 3, 0, null), nivel('intermediario', 9, 4, 1), nivel('avancado', 0, 0, null)])!;
    expect(t).not.toMatch(/Avance/); expect(t).toMatch(/básico/);
  });
  it('com nível acima ainda por fazer, manda avançar para ele', () => {
    expect(feedbackNiveis([nivel('basico', 3, 3, 1), nivel('intermediario', 9, 0, null), nivel('avancado', 0, 0, null)])).toMatch(/Avance para o nível intermediário/);
  });
  it('só fala em todos os níveis quando os três têm respostas', () => {
    expect(feedbackNiveis([nivel('basico', 0, 0, null), nivel('intermediario', 9, 4, 1), nivel('avancado', 0, 0, null)])).not.toMatch(/todos os níveis/);
    expect(feedbackNiveis([nivel('basico', 3, 3, 1), nivel('intermediario', 9, 4, 1), nivel('avancado', 5, 3, 1)])).toMatch(/todos os níveis/);
  });
  it('não pede mais questões de um nível de 1 ou 2 que já acabou', () => {
    expect(feedbackNiveis([nivel('basico', 2, 2, 1), nivel('intermediario', 9, 4, 1), nivel('avancado', 0, 0, null)])).not.toMatch(/básico/);
    expect(feedbackNiveis([nivel('basico', 2, 1, 1), nivel('intermediario', 9, 4, 1), nivel('avancado', 0, 0, null)])).toMatch(/básico/);
  });
});

it('duração da prova escrita como hora', () => {
  expect(duracaoEscrita(5)).toBe('5 h'); expect(duracaoEscrita(4.5)).toBe('4 h 30'); expect(duracaoEscrita(null)).toBeNull();
  expect(duracaoEscrita('5,5 (1º dia) / 5 (2º dia)')).toBe('5 h 30 (1º dia) e 5 h (2º dia)');
});

it('caderno: valor curto depois de dois-pontos não vai para outra linha', () => {
  expect(pontosDaFrase('N e P: 3; C e Si: 4')).not.toContain('3;');
  expect(pontosDaFrase('corrente ou contato: v igual; mesmo eixo: ω igual')[0]).toBe('corrente ou contato: v igual;');
  expect(pontosDaFrase('quantitativa (anos 1950): modelos; crítica (anos 1970): Milton Santos, Lacoste')).toEqual(['quantitativa (anos 1950): modelos;', 'crítica (anos 1970): Milton Santos, Lacoste']);
});

it('figura da teoria vai para o cartão que fala dela', () => {
  const fig = (t: string): Figura => ({ t, u: t, subs: ['B02.2'], fonte: '', licenca: '' });
  const cartao = (titulo: string, oque: string) => ({ sub: 'B02.2', titulo, oque });
  const r = figurasPorCartao([cartao('Carboidratos', 'Amido, glicogênio e celulose são polissacarídeos.'), cartao('Lipídios', 'Triglicerídeos têm glicerol e ácidos graxos.')],
    [fig('Formação do triglicerídeo: glicerol + 3 ácidos graxos'), fig('Polissacarídeos: amilose, glicogênio e celulose')]);
  expect(r.map((l) => l.map((f) => f.t.split(':')[0]))).toEqual([['Polissacarídeos'], ['Formação do triglicerídeo']]);
  // devolução da coordenação (22/12): a figura que sobra ocupa a vaga de outro cartão que também fala dela; a lista à mão vence;
  // sem palavra em comum, fica de fora
  const c2 = [{ sub: 'B02.2', titulo: 'pH e pOH', oque: 'Medem a acidez.' }, { sub: 'B02.2', titulo: 'Hidrólise de sais', oque: 'Sal em água muda o meio; a curva mostra.' }];
  const r2 = figurasPorCartao(c2, [fig('Escala de pH com exemplos'), fig('Curva A'), fig('Curva B'), fig('Fluxograma')]);
  expect(r2.map((l) => l.map((f) => f.t))).toEqual([['Escala de pH com exemplos'], ['Curva A', 'Curva B']]);
});

it('pegadinha: palavra começa com maiúscula, variável e função não mudam', () => {
  expect(comecoDeFrase('o enunciado só diz')).toBe('O enunciado só diz'); expect(comecoDeFrase('calcular 1,05 V e parar')).toBe('Calcular 1,05 V e parar');
  for (const s of ['a > 3 não deixa', 'x + 2y = 16', 'log 8 não é 0,3', 'cos 2θ é', 'c e d mudam', 'h é o tempo', 'k é o raio']) expect(comecoDeFrase(s)).toBe(s);
});

it('conta comprida só passa de linha antes de "=", "≈" ou seta, sem perder fração; a pontuação encosta na conta', () => {
  const h = (t: string) => renderToStaticMarkup(createElement('p', null, comContasMarcadas(t)));
  expect(h('Q = 500 × 1 × 10 = 5 000 cal ≈ 21 kJ').match(/class="mt-p"/g)).toHaveLength(3);
  expect(h('Lei dos senos: a/sen A = b/sen B = c/sen C = 2R').match(/class="mt-p"/g)).toHaveLength(1);
  expect(h('A = 6π.')).toMatch(/class="mt cola"/);
  expect(h('O volume é (1/2)³ = 1/8 do volume')).not.toMatch(/cola/);
  expect(h('reta x = k, vertical')).not.toMatch(/cola/);
  expect(h('Use π (π = 3) no fim')).toMatch(/<span class="nq">\(<span class="mt/);
});

it('"o =CH₂" é ligação dupla, não conta com o artigo', () => { expect(contas('e o =CH₂ vira CO₂')).toEqual([]); });
