// O título do caderno em duas linhas (dono, 31/12/2026): a regra que parte o título, com os títulos de verdade.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parteTitulo } from '../logica/folha';

const D = join(process.cwd(), '../docs/revisao/mat/folhas');
const titulos = readdirSync(D).filter((f) => f.endsWith('.json')).flatMap((f) => (JSON.parse(readFileSync(join(D, f), 'utf8')).folhas as { titulo: string }[]).map((x) => x.titulo));
const junta = (t: string) => parteTitulo(t).join(' / ');

describe('título do caderno em duas linhas', () => {
  it('a segunda linha é o que diferencia o tema', () => {
    for (const t of ['Regra de três / simples', 'Regra de três / composta', 'Juros / compostos', 'Teorema / de Pitágoras', 'Losango / e trapézio', 'Dispersão / e desvio padrão',
      'Seno, cosseno e tangente / da soma', 'Injetora, sobrejetora / e bijetora', 'O que é / uma função', 'O que é / logaritmo', 'Contar / com dois conjuntos', 'Propriedades / da PA', 'Folha / de véspera'])
      expect(junta(t.replace(' / ', ' '))).toBe(t);
  });
  it('número e sinal não ficam sozinhos', () => {
    for (const t of ['Os ângulos / de 30°, 45° e 60°', 'Matriz / inversa 2 × 2', 'Determinante / 2 × 2', 'Equação / do 1.º grau']) expect(junta(t.replace(' / ', ' '))).toBe(t);
  });
  it('dois-pontos partem o título, e a frase não muda de sentido no corte', () => {
    for (const t of ['Parábola: / foco e diretriz', 'Cone: / geratriz e área', 'Distância / de ponto a reta', 'Total menos / os casos ruins', 'Um sólido / dentro do outro']) expect(junta(t.replace(' / ', ' '))).toBe(t);
  });
  it('título de uma palavra não se parte', () => { expect(parteTitulo('Fatoração')).toEqual(['', 'Fatoração']); });
  it('com a cursiva em cima, o começo comprido passa palavras para a linha de baixo', () => {
    for (const t of ['Regra de três / simples', 'Par ordenado / e produto cartesiano', 'Seno, cosseno / e tangente da soma', 'Áreas de figuras / semelhantes', 'Raízes racionais / e Bolzano', 'Equações polinomiais / e Girard']) expect(parteTitulo(t.replace(' / ', ' '), true).join(' / ')).toBe(t);
    for (const t of titulos) { const [a, b] = parteTitulo(t, true); expect((a ? a + ' ' : '') + b).toBe(t); }
  });
  it('em todos os títulos: nenhuma palavra se perde e a primeira linha não acaba em preposição', () => {
    expect(titulos.length).toBeGreaterThan(250);
    for (const t of titulos) {
      const [a, b] = parteTitulo(t);
      expect((a ? a + ' ' : '') + b).toBe(t);
      expect(a, t).not.toMatch(/ (d[aeo]s?|e|ou|em|com|por|para|n[ao]s?|pel[ao]s?|entre)$/);
      expect(b.length, t).toBeGreaterThan(3);
    }
  });
});
