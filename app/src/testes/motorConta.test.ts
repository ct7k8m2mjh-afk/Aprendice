// Motor da resolução animada (comando 20): o estado final de cada passo é o texto dos dados, sempre; as transições
// reconhecidas movem os termos certos; o que não é reconhecido fica com a transição padrão (linha escrita).
import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { avalia, contaTransicoes, junta, montaRoteiro, tokeniza, type Roteiro } from '../logica/motorConta';
import { cruzamento } from '../logica/punnett';
import { ResolucaoAnimada } from '../ui/ResolucaoAnimada';
import { ResolucaoView } from '../ui/Resolucao';
import type { Questao, Resolucao } from '../dados/tipos';
import { DEST, calaAvisoDoReact, confereLinhas, ler, tem, todas } from './motorContaDados';

calaAvisoDoReact();

const texto = (rt: Roteiro, l: number, i: number, p?: 'n' | 'd') => { const t = rt.linhas[l].toks[i]; return p ? (p === 'n' ? t.n : t.d) : t.v; };
/** descrição curta dos termos que se movem: "43↷(+→−)" */
function movimentos(s: string, materia = 'mat') {
  const rt = montaRoteiro({ passos: [{ faz: '', conta: s, porque: '' }] }, materia);
  return rt.linhas[0].planos.map((p) => ({
    tipo: p.tipo,
    cruza: Object.entries(p.entradas).filter(([, e]) => e.atravessa).map(([k]) => { const [i, pp] = k.split(':'); return texto(rt, 0, +i, pp as 'n' | 'd'); }),
    riscos: p.riscos.map((x) => texto(rt, x.l, x.i, x.p)),
    trocas: Object.values(p.entradas).filter((e) => e.antes).map((e) => e.antes),
  }));
}

describe('tokens: a linha é sempre o texto dos dados', () => {
  it('juntar os termos devolve a linha, sem tirar nem pôr', () => {
    for (const s of ['43 + (n − 1)·r = 183', 'x = 140/35', '1 000 × 1,25 = 1 250 cm³', 'C(81,2) = (81 × 80) ÷ 2 = 6 480 ÷ 2 = 3 240', '207/82 Pb → 4/2 α + 203/80 Hg', '3ℓ ÷ 4 = 6 → 3ℓ = 24'])
      expect(junta(tokeniza(s))).toBe(s);
  });
  it('fração vira um termo empilhado; coeficiente e letra se separam', () => {
    const t = tokeniza('a = 224/7').filter((x) => x.k !== 'esp');
    expect(t.map((x) => x.k)).toEqual(['var', 'rel', 'frac']);
    expect([t[2].n, t[2].d]).toEqual(['224', '7']);
    const c = tokeniza('7a').map((x) => [x.v, !!x.cola]);
    expect(c).toEqual([['7', false], ['a', true]]);
  });
  it('avalia contas numéricas em português (vírgula decimal, milhar com espaço, expoente, raiz)', () => {
    expect(avalia(tokeniza('6 480 ÷ 2'))).toBe(3240);
    expect(avalia(tokeniza('19,00 − 4,60'))).toBeCloseTo(14.4);
    expect(avalia(tokeniza('√(9 + 16)'))).toBe(5);
    expect(avalia(tokeniza('(3 − 0)² + (0 − 4)²'))).toBe(25);
    expect(avalia(tokeniza('2 × x'))).toBeNull();
  });
});

describe('transformações que o motor anima', () => {
  it('o termo que atravessa o "=" troca de sinal', () => {
    const [p] = movimentos('2x + 6 = 20 → 2x = 20 − 6');
    expect(p.tipo).toBe('troca-lado');
    expect(p.cruza).toContain('6');
    expect(p.trocas).toEqual(['+']);
  });
  it('o número que multiplica vai para o outro lado dividindo', () => {
    // "224 ÷ 7" é fração empilhada: o 7 desce para o denominador
    const [p] = movimentos('7a = 224 → a = 224 ÷ 7');
    expect(p.tipo).toBe('divide');
    expect(p.cruza).toEqual(['7']);
    // para o denominador de uma fração empilhada
    const [f] = movimentos('7a = 224 → a = 224/7');
    expect(f.tipo).toBe('divide');
    expect(f.cruza).toEqual(['7']);
  });
  it('o que divide vai multiplicando', () => {
    const [p] = movimentos('x ÷ 10 = 30 ÷ 50 → x = 10 × 30 ÷ 50');
    expect(p.tipo).toBe('multiplica');
    expect(p.cruza).toEqual(['10']);
  });
  it('multiplicação cruzada: os números da fração viajam até onde são multiplicados', () => {
    const [p] = movimentos('a/b = c/d → a × d = b × c');
    expect(p.tipo).toBe('cruzada');
    expect(p.cruza.sort()).toEqual(['b', 'd', '×']);
    const [q] = movimentos('20 ÷ (30 + N) = 1 ÷ 3 → 3 × 20 = 1 × (30 + N)');
    expect(q.tipo).toBe('cruzada');
  });
  it('o que se cancela é riscado', () => {
    const [p] = movimentos('X × 9y² = N × y² → X = N ÷ 9');
    expect(p.riscos).toEqual(['y²', 'y²']);
    const [q] = movimentos('x + 5 − 5 = 12 → x = 12');
    expect(q.tipo).toBe('cancela');
    expect(q.riscos).toEqual(['+', '5', '−', '5']);
  });
  it('o resultado novo aparece no lugar da conta (só quando a conta confere)', () => {
    const r = movimentos('d = √(9 + 16) = √25 = 5');
    expect(r.map((x) => x.tipo)).toEqual(['resultado', 'resultado']);
    expect(movimentos('8 − 4 = 4')[0].tipo).toBe('resultado');
    // conta que não confere: transição padrão (nada se move, a linha é escrita)
    expect(movimentos('8 − 4 = 5')).toEqual([]);
    // precedência: 10 − 3 + 2 não é 10 − 5
    expect(movimentos('10 − 3 + 2 = 10 − 5')).toEqual([]);
  });
  it('a passagem de uma linha para a seguinte também anima (quadro de São Camilo 2024/2, Q36)', () => {
    const rt = montaRoteiro({ quadro: [{ linha: '43 + (n − 1)·r = 183' }, { linha: '(n − 1)·r = 183 − 43' }, { linha: '(n − 1)·r = 140' }] }, 'mat');
    expect(rt.linhas[1].planos[0].tipo).toBe('troca-lado');
    expect(rt.linhas[2].planos[0].tipo).toBe('resultado');
  });
  it('sem transformação reconhecida, nada se move', () => {
    expect(movimentos('x² = 25 → x = 5')).toEqual([]);
    expect(movimentos('|x| = 3 → x = 3 ou x = −3')).toEqual([]);
  });
  it('texto (Biologia) não vira conta: entra com o termo-chave marcado', () => {
    const rt = montaRoteiro({ passos: [{ faz: 'Escolha o fator', conta: 'excesso de nutrientes → eutrofização', porque: '' }] }, 'bio');
    expect(rt.linhas[0].conta).toBe(false);
    const [a, b] = rt.linhas[0].marca!;
    expect(rt.linhas[0].texto.slice(a, b)).toBe('eutrofização');
  });
});

describe('rodada 2 da auditoria (comando 20)', () => {
  const quadro = (ls: string[], m = 'fis') => montaRoteiro({ quadro: ls.map((linha) => ({ linha })) }, m);
  it('multiplicação cruzada com as frações escritas "a / b" e os lados trocados (São Camilo 2024/2, Q34)', () => {
    const rt = quadro(['7,0 mm / f = 7 / 800', '7 · f = 7,0 · 800', 'f = 800 mm']);
    expect(rt.linhas[1].planos[0].tipo).toBe('cruzada');
    expect(rt.linhas[2].planos.length).toBe(1);
  });
  it('"corte o 18 de cima e de baixo": os dois 18 são riscados (Q40)', () => {
    const rt = quadro(['média = 18·(15 + 16 + 17) ÷ (18·3)', 'média = (15 + 16 + 17) ÷ 3'], 'mat');
    const p = rt.linhas[1].planos[0];
    expect(p.tipo).toBe('cancela');
    expect(p.riscos.map((r) => (r.p ? (r.p === 'n' ? rt.linhas[0].toks[r.i].nt! : rt.linhas[0].toks[r.i].dt!)[r.s!].v : rt.linhas[0].toks[r.i].v)).filter((v) => v !== '·')).toEqual(['18', '18']);
  });
  it('mesmo nome dos dois lados: a conta da direita é feita ("ΔH = 20 − 5" → "ΔH = +15 kcal/mol", Q28)', () => {
    const rt = quadro(['ΔH = 20 − 5', 'ΔH = +15 kcal/mol'], 'qui');
    expect(rt.linhas[1].planos[0].tipo).toBe('resultado');
  });
  it('conta com o nome da quantidade ("36 dias ÷ 3 = 12 dias", "200 kg − 156 kg = 44 kg de CO2")', () => {
    expect(movimentos('36 dias ÷ 3 = 12 dias', 'qui')[0].tipo).toBe('resultado');
    expect(movimentos('200 kg − 156 kg = 44 kg de CO2', 'qui')[0].tipo).toBe('resultado');
  });
  it('destaque no termo inteiro, nunca dentro de outro (Q29 "4", Q37 "SQ", Q40 "÷ 3")', () => {
    const q29 = montaRoteiro({ quadro: [{ linha: '240 ÷ 60 = 4', destaque: '4' }] }, 'qui').linhas[0];
    expect(q29.texto.slice(...q29.marca!)).toBe('4');
    expect(q29.marca![0]).toBe(q29.texto.length - 1);
    const q37 = montaRoteiro({ quadro: [{ linha: 'Área(PQRS) = Área(SPQ) + Área(SQR)', destaque: 'SQ' }] }, 'mat').linhas[0];
    expect(q37.marca).toBeUndefined();
    const q40 = montaRoteiro({ quadro: [{ linha: 'média = 18·(15 + 16 + 17) ÷ (18·3)', destaque: '18·' }] }, 'mat').linhas[0];
    expect(q40.texto.slice(...q40.marca!)).toBe('18');
  });
  it('processo desenhado pelo mesmo motor: reação, fluxo, cadeia, pares, contraste e etapas', () => {
    const tipo = (s: string, m = 'bio') => montaRoteiro({ passos: [{ faz: '', conta: s, porque: '' }] }, m).linhas[0].diagrama?.tipo;
    expect(tipo('aminoácido + aminoácido → peptídeo + água', 'qui')).toBe('reacao');
    expect(tipo('inversa: C + D → A + B', 'qui')).toBe('reacao');
    expect(tipo('cápsula (2n) → meiose → esporos (n)')).toBe('fluxo');
    expect(tipo('HS–CH2–CH2–CH(NH2)–COOH', 'qui')).toBe('cadeia');
    expect(tipo('algas: 0  |  peixes, moluscos, pessoas: −')).toBe('pares');
    expect(tipo('genes ativados × genes inativados')).toBe('contraste');
    expect(tipo('O gene tinha íntrons e éxons. Os íntrons são retirados no processamento.')).toBe('etapas');
    // conta com "=" continua com o motor da conta; Português não ganha diagrama
    expect(tipo('n = 4,86 g ÷ 24,32 g/mol ≈ 0,2 mol', 'qui')).toBeUndefined();
    expect(tipo('autor → obra', 'por')).toBeUndefined();
  });
});

describe('revisão 19/11: passos + quadro, risco, itens e processo', () => {
  it('item 6: com quadro, cada passo mostra a sua conta (numerada, com faz/porque) e a nota do quadro', () => {
    // mat Peefb04b4 (UEA 2025, q. 8): o quadro só tinha "540", "315", "225/45 = 5"
    const r = {
      passos: [
        { faz: 'Total', conta: '120 × 4,5 = 540', porque: 'Média × alunos.' },
        { faz: 'P, Q, R', conta: '20 × 6 + 30 × 4 + 25 × 3 = 120 + 120 + 75 = 315', porque: 'Conhecidos.' },
        { faz: 'Turma S', conta: '(540 − 315)/45 = 225/45 = 5 → alternativa C', porque: 'Por aluno.' },
      ],
      quadro: [{ linha: '540', nota: 'total' }, { linha: '315', nota: 'P, Q, R' }, { linha: '225/45 = 5', nota: 'S' }],
    };
    const rt = montaRoteiro(r, 'mat');
    expect(rt.origem).toBe('passos');
    expect(rt.passos.map((p) => p.faz)).toEqual(['Total', 'P, Q, R', 'Turma S']);
    expect(rt.passos.map((p) => p.porque)).toEqual(['Média × alunos.', 'Conhecidos.', 'Por aluno.']);
    expect(rt.linhas.map((l) => l.texto)).toEqual(r.passos.map((p) => p.conta));
    expect(rt.linhas.map((l) => l.nota)).toEqual(['total', 'P, Q, R', 'S']);
    // a conta que leva ao resultado anima (o resultado nasce da conta)
    expect(rt.linhas.every((l) => l.planos.length)).toBe(true);
    expect(confereLinhas(r, rt)).toBeNull();
  });
  it('item 6: linha do quadro que não está na conta entra no passo certo, inteira', () => {
    const r = {
      passos: [
        { faz: 'S2', conta: '100% − 99,95% = 0,05% → 0,0005 × 10 L = 0,005 L', porque: '' },
        { faz: 'Novo total', conta: '0,001 × T = 0,005', porque: '' },
        { faz: 'Retirado', conta: '10 L − 5 L = 5 L de S1', porque: '' },
      ],
      quadro: [
        { linha: 'S2 = 0,0005 × 10 = 0,005 L', nota: 'não muda' },
        { linha: '0,001 × T = 0,005', nota: 'novo total' },
        { linha: 'T = 0,005/0,001 = 5 L', nota: 'o 0,001 passa dividindo' },
        { linha: '10 − 5 = 5 L', nota: 'tudo S1' },
      ],
    };
    const rt = montaRoteiro(r, 'mat');
    expect(rt.passos[1].linhas.map((l) => rt.linhas[l].texto)).toEqual(['0,001 × T = 0,005', 'T = 0,005/0,001 = 5 L']);
    expect(rt.linhas[rt.passos[1].linhas[1]].planos.map((p) => p.tipo)).toContain('divide');
    expect(rt.linhas[rt.passos[0].linhas[0]].nota).toBe('não muda');
    expect(rt.linhas[rt.passos[2].linhas[0]].nota).toBe('tudo S1');
    expect(confereLinhas(r, rt)).toBeNull();
  });
  it('item 7: o m que se cancela é riscado (fis P6478b5c2, µ com o sinal de micro)', () => {
    const rt = montaRoteiro({ passos: [{ faz: 'Iguale', conta: 'µ × m × g = m × v²/R → µ = v²/(R × g)', porque: '' }] }, 'fis');
    const [p] = rt.linhas[0].planos;
    expect(p.riscos.map((x) => rt.linhas[0].toks[x.i].v)).toEqual(['m', 'm']);
    // e o g atravessa o igual e vai dividindo
    expect(p.tipo).toBe('divide');
  });
  it('item 7: o passo diz "cancela" e o termo some: risca os dois (fallback do texto)', () => {
    const rt = montaRoteiro({ passos: [
      { faz: 'Escreva', conta: 'k · q · Q/d² = q · E', porque: '' },
      { faz: 'Cancela q dos dois lados', conta: 'E = k · Q/d²', porque: '' },
    ] }, 'fis');
    const riscos = rt.linhas[1].planos.flatMap((p) => p.riscos);
    expect(riscos.map((x) => rt.linhas[x.l].toks[x.i].v)).toEqual(['q', 'q']);
  });
  it('item 7: cancelamento dentro da igualdade encadeada ("18·x ÷ (18·3) = x ÷ 3")', () => {
    const rt = montaRoteiro({ passos: [{ faz: '', conta: 'm = 18·(a + b) ÷ (18·3) = (a + b) ÷ 3', porque: '' }] }, 'mat');
    const rs = rt.linhas[0].planos.flatMap((p) => p.riscos).map((x) => { const t = rt.linhas[0].toks[x.i]; return x.p ? (x.s != null ? (x.p === 'n' ? t.nt! : t.dt!)[x.s].v : (x.p === 'n' ? t.n : t.d)) : t.v; });
    expect(rs.filter((v) => v === '18').length).toBe(2);
  });
  it('item 8b: o separador " | " nunca aparece cru; cada item vira uma linha', () => {
    const rt = montaRoteiro({ passos: [{ faz: '', conta: 'I correto | II correto | III falso | IV falso → C', porque: '' }] }, 'bio');
    expect(rt.linhas.map((l) => l.texto)).toEqual(['I correto', 'II correto', 'III falso', 'IV falso → C']);
    // módulo de Matemática não é separador
    expect(montaRoteiro({ passos: [{ faz: '', conta: '|x| = 3 → x = 3 ou x = −3', porque: '' }] }, 'mat').linhas.length).toBe(1);
  });
  it('item 8a: frase em Biologia é texto (Familjen); só a fórmula vai à mão', () => {
    const rt = montaRoteiro({ passos: [{ faz: '', conta: 'só homem afetado + variante passando por mulheres que não manifestam → recessiva ligada ao X → II correto', porque: '' }] }, 'bio');
    expect(rt.linhas[0].conta).toBe(false);
    const html = renderToStaticMarkup(createElement(ResolucaoAnimada, { r: { passos: [{ faz: '', conta: 'Kenisa XᴬXᵃ × marido XᴬY → criança XᵃY = 1/2 × 1/2 → 1/4 = 25% → I correto', porque: '' }] } as unknown as Resolucao, materia: 'bio' }));
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const mao = [...doc.querySelectorAll('.dg-mao')].map((e) => e.textContent);
    const txt = [...doc.querySelectorAll('.dg-txt')].map((e) => e.textContent);
    expect(mao).toContain('1/4 = 25%');
    expect(txt).toContain('I correto');
    expect(txt.some((t) => t!.startsWith('Kenisa'))).toBe(true);
  });
  it('item 8c: cruzamento vira quadro de Punnett montado pelo motor', () => {
    const q = cruzamento('Kenisa XᴬXᵃ × marido XᴬY → criança XᵃY = 1/2 × 1/2 → 1/4 = 25% → I correto')!;
    expect(q.pais).toEqual(['XᴬXᵃ', 'XᴬY']);
    expect(q.gametas).toEqual([['Xᴬ', 'Xᵃ'], ['Xᴬ', 'Y']]);
    expect(q.casas).toEqual([['XᴬXᴬ', 'XᴬXᵃ'], ['XᴬY', 'XᵃY']]);
    expect(q.alvos).toEqual(['XᵃY']);
    const di = cruzamento('AaBb × aabb')!;
    expect(di.casas.length).toBe(4);
    expect(di.casas[0]).toEqual(['AaBb', 'Aabb', 'aaBb', 'aabb']);
    expect(cruzamento('IᴬIᴮ × ii')!.casas).toEqual([['Iᴬi', 'Iᴮi'], ['Iᴬi', 'Iᴮi']]);
    // não é cruzamento: fórmula química, multiplicação, dois pais com Y
    expect(cruzamento('NaCl × H2O')).toBeNull();
    expect(cruzamento('1/2 × 1/2')).toBeNull();
    expect(cruzamento('XᴬY × XᵃY')).toBeNull();
    const rt = montaRoteiro({ passos: [{ faz: '', conta: 'Kenisa XᴬXᵃ × marido XᴬY → criança XᵃY', porque: '' }] }, 'bio');
    expect(rt.linhas[0].cruza?.casas.flat()).toContain('XᵃY');
    expect(montaRoteiro({ passos: [{ faz: '', conta: 'Aa × aa', porque: '' }] }, 'mat').linhas[0].cruza).toBeUndefined();
  });
  it('item 8c: um par só ("avó: XᴬXᵃ") é rótulo e valor; reação com coeficiente marca o coeficiente', () => {
    expect(montaRoteiro({ passos: [{ faz: '', conta: 'avó: XᴬXᵃ', porque: '' }] }, 'bio').linhas[0].diagrama?.tipo).toBe('pares');
    const html = renderToStaticMarkup(createElement(ResolucaoAnimada, { r: { passos: [{ faz: '', conta: '2 H2 + O2 → 2 H2O', porque: '' }] } as unknown as Resolucao, materia: 'qui' }));
    expect((html.match(/dg-coef/g) || []).length).toBe(2);
  });
});

describe.skipIf(!tem)('todas as resoluções do site', () => {
  const itens = todas();
  // a conferência resolução por resolução roda em partes, ao mesmo tempo: motorContaTodas1..4.test.ts (motorContaDados.ts)
  it('há mais de mil resoluções no site', () => {
    expect(itens.length).toBeGreaterThan(1000);
  });
  it('cobertura: resoluções de Matemática com pelo menos uma transição animada', () => {
    const mat = itens.filter((x) => x.m === 'mat');
    let com = 0, comMov = 0;
    const tipos: Record<string, number> = {};
    for (const { r } of mat) {
      const c = contaTransicoes(montaRoteiro(r, 'mat'));
      if (Object.keys(c).length) com++;
      if (Object.keys(c).some((t) => t !== 'resultado')) comMov++;
      for (const [t, k] of Object.entries(c)) tipos[t] = (tipos[t] || 0) + (k || 0);
    }
    console.log(`[motor] Matemática: ${com} de ${mat.length} resoluções com transição animada; ${comMov} com termo trocando de lado, dividindo, cruzando ou cancelando`, tipos);
    expect(com / mat.length).toBeGreaterThan(0.7);
  });
  it('cobertura: Biologia, Química e Física com processo ou conta animada', () => {
    for (const m of ['bio', 'qui', 'fis']) {
      const xs = itens.filter((x) => x.m === m);
      if (!xs.length) continue;
      let conta = 0, processo = 0, alguma = 0;
      for (const { r } of xs) {
        const rt = montaRoteiro(r, m);
        const c = rt.linhas.some((l) => l.planos.length), p = rt.linhas.some((l) => l.diagrama);
        if (c) conta++; if (p) processo++; if (c || p) alguma++;
      }
      console.log(`[motor] ${m}: ${alguma} de ${xs.length} com animação (${conta} com conta em movimento, ${processo} com processo desenhado)`);
      expect(alguma / xs.length).toBeGreaterThan(0.6);
    }
  });
});

describe.skipIf(!tem)('correção em 4 blocos (São Camilo 2024/2)', () => {
  const prova = ler(join(DEST, 'provas', 'saocamilo-2024-2', 'prova.json'));
  const q = (n: number) => prova.questoes.find((x: { n: number }) => x.n === n);
  const questao = (x: { n: number; gab: string; id: string; res: Resolucao }, materia: string) =>
    ({ id: x.id, escola: 'São Camilo', ano: '2024/2', n: x.n, gab: x.gab, modulo: materia === 'mat' ? 'M01' : materia === 'qui' ? 'Q01' : 'B01', sub: '', conceito: '', url: '#', origem: 'prova' } as unknown as Questao);
  const titulos = (html: string) => [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.cor-tit, .cor-outras summary')].map((e) => e.textContent);
  it('errou: Por que eu errei → Resposta correta → Resolução animada → Por que as outras estão erradas', () => {
    for (const [n, m] of [[36, 'mat'], [27, 'qui'], [21, 'bio']] as const) {
      const x = q(n);
      const errada = (['A', 'B', 'C', 'D', 'E'] as const).find((l) => l !== x.gab && x.res.erradas[l])!;
      const html = renderToStaticMarkup(createElement(ResolucaoView, { q: questao(x, m), r: x.res, marcada: errada }));
      expect(titulos(html)).toEqual(['Por que eu errei', 'Resposta correta', 'Resolução animada', 'Por que as outras estão erradas']);
      expect(html).toContain(x.res.armadilha.slice(0, 20).replace(/"/g, '&quot;'));
      // os outros campos não ocupam a correção
      for (const campo of [x.res.checagem, x.res.essencial?.chave, x.res.antes?.texto]) if (campo) expect(html).not.toContain(campo.slice(0, 30));
      // "Por que as outras" começa fechado
      expect(html).toMatch(/<details class="cor-outras">/);
    }
  });
  it('acertou: sem "Por que eu errei"', () => {
    const x = q(36);
    const html = renderToStaticMarkup(createElement(ResolucaoView, { q: questao(x, 'mat'), r: x.res, marcada: x.gab }));
    expect(titulos(html)).toEqual(['Resposta correta', 'Resolução animada', 'Por que as outras estão erradas']);
  });
  it('sem resolução: o aviso de sempre', () => {
    const x = q(36);
    const html = renderToStaticMarkup(createElement(ResolucaoView, { q: questao(x, 'mat'), r: null, marcada: 'B' }));
    expect(html).toContain('está em revisão');
    expect(titulos(html)).toEqual([]);
  });
});

describe('o que se cancela e o que só se calcula (super revisão de Física, 30/12/2026)', () => {
  const riscados = (conta: string, faz = '', materia = 'fis') => {
    const rt = montaRoteiro({ passos: [{ faz, conta }] } as unknown as Resolucao, materia);
    return rt.linhas.flatMap((L) => L.planos.flatMap((p) => p.riscos.map((r) => {
      const t = rt.linhas[r.l].toks[r.i];
      return r.p ? (r.s == null ? (r.p === 'n' ? t.n : t.d) : (r.p === 'n' ? t.nt! : t.dt!)[r.s].v) : t.v;
    })));
  };
  it('fatores que só se multiplicam e dão 1 não são riscados', () => {
    for (const c of ['f = µ × M × g = 0,1 × 200 × 10 = 200 N', 'Fat = μ × m × g = 0,1 × 2 × 10 = 2 N', 'V = π × 1² × 3 → V = 3π', '4,04 × 1² = 404 × x² → x² = 4,04/404', '1,0 × 0,87 = 1,5 × sen r → sen r = 0,87/1,5'])
      expect(riscados(c), c).toEqual([]);
  });
  it('o que se cancela continua riscado', () => {
    expect(riscados('π × R² = 1 024 × π × 1² → R² = 1 024')).toEqual(['π', 'π']);
    expect(riscados('7 · f = 7,0 · 800 → f = 800')).toEqual(['7', '7,0']);
    expect(riscados('(2 × v²)/2 = 13 → v² = 13')).toEqual(['2', '2']);
  });
  it('"V cancela" risca o V da fração da própria linha, não o da linha de cima', () => {
    const rt = montaRoteiro({ passos: [{ faz: 'Some', conta: 'V total = 4V + 2V = 6V' }, { faz: 'Divida', conta: 'd = (30V)/(6V) = 5 g/cm³', porque: 'O V cancela.' }] } as unknown as Resolucao, 'fis');
    expect(rt.linhas[1].planos.flatMap((p) => p.riscos.map((r) => [r.l, r.p]))).toEqual([[1, 'n'], [1, 'd']]);
  });
  it('dentro de parênteses, uma letra sozinha não se cancela', () => {
    expect(riscados('pq(p + q)/((p + q)(p^2 − pq + q^2)) = 6/7', 'Cancele p + q', 'mat')).toEqual([]);
  });
});
