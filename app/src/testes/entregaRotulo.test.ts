// Rótulo que entrega a resposta (31/12/2026, itens 3.4, 3.5 e 3.8 de docs/revisao-site/atelie/resposta-antes-da-hora/): enquanto a questão espera
// ser refeita, o nome do conteúdo ou o conceito que traz a certa, e nenhuma outra, dá lugar à fonte. Só nesses casos.
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { conceitoMarcada, rotuloNaFila, textoDegrau } from '../logica/escada';
import { temaDaResposta } from '../logica/rodadaTreino';

const APP = join(__dirname, '..', '..');
const alts = (A: string, B: string, C: string, D: string) => ({ A, B, C, D });

describe('scripts/entrega.py: o rótulo traz a certa e nenhuma outra?', () => {
  const casos = [
    { rotulo: 'Barroco e Arcadismo', alts: alts('barroco.', 'romântico.', 'realista.', 'modernista.'), gab: 'A', ok: true },
    { rotulo: 'migrações e xenofobia', alts: alts('fascismo', 'xenofobia.', 'populismo', 'anarquismo'), gab: 'B', ok: true },
    { rotulo: 'Nomear o Simbolismo pela descrição de um crítico', alts: alts('simbolista.', 'romântico.', 'realista.', 'barroco.'), gab: 'A', ok: true },
    // o rótulo traz duas alternativas: não diz qual é
    { rotulo: 'Barroco e Arcadismo', alts: alts('barroco.', 'arcadista.', 'realista.', 'arcadismo.'), gab: 'A', ok: false },
    { rotulo: 'protistas e fungos', alts: alts('aos fungos', 'aos protistas', 'aos animais', 'às plantas'), gab: 'A', ok: false },
    // só uma palavra em comum numa alternativa comprida
    { rotulo: 'ética e moral: conceitos', alts: alts('busca de lucro imediato', 'percepção de responsabilidade ética do empresário', 'medo da lei', 'pressão dos sócios'), gab: 'B', ok: false },
    // o rótulo bate com uma errada
    { rotulo: 'mitose', alts: alts('mitose', 'meiose', 'apoptose', 'necrose'), gab: 'B', ok: false },
    // a mesma palavra em outra forma: -ismo e -ista, gênero e plural (casos do revisor)
    { rotulo: 'Realismo e Naturalismo, com Machado de Assis', alts: alts('romântica.', 'barroca.', 'realista.', 'simbolista.'), gab: 'C', ok: true },
    { rotulo: 'Barroco e Arcadismo', alts: alts('romântico.', 'realista.', 'simbolista.', 'árcade.'), gab: 'D', ok: true },
    { rotulo: 'ligação covalente, fórmula eletrônica e estrutural', alts: alts('ligações iônicas.', 'ligações covalentes.', 'ligações metálicas.', 'forças de Van der Waals.'), gab: 'B', ok: true },
    { rotulo: 'Identificar a fome como falta de um direito social.', alts: alts('Direitos políticos.', 'Direitos civis.', 'Direitos difusos.', 'Direitos sociais.'), gab: 'D', ok: true },
    { rotulo: 'democracia, justiça e direitos humanos', alts: alts('oligárquico.', 'tirânico.', 'monárquico.', 'democrático.'), gab: 'D', ok: true },
    { rotulo: 'protistas e fungos', alts: alts('Animal.', 'Fungi.', 'Protista.', 'Monera.'), gab: 'C', ok: false },
    // alternativas só no texto do print
    { rotulo: 'apoptose e câncer', alts: alts('', '', '', ''), enun: 'A morte celular programada chama-se\n(A) mitose. (B) autólise. (C) necrose. (D) apoptose.', gab: 'D', ok: true },
    { rotulo: 'apoptose e câncer', alts: alts('', '', '', ''), enun: 'Sem as alternativas no texto.', gab: 'D', ok: false },
    { rotulo: 'ciclo hidrológico e bacias', alts: { ...alts('', '', '', ''), E: '' }, enun: 'afeta de forma imediata o(a)\nA \nA nível altimétrico.\nB \nB ciclo hidrológico.\nC \nC padrão climático.\nD \nD tectônica de placas.\nE \nE estrutura das rochas.', gab: 'B', ok: true },
    { rotulo: 'ética e moral: conceitos', alts: { ...alts('', '', '', ''), E: '' }, enun: 'campo da ação humana, denominado\na) Filosofia. b) Ciência. c) Religião. d) Arte. e) Ética.', gab: 'E', ok: true },
    { rotulo: 'autodeterminação dos povos', alts: alts('', '', '', ''), enun: 'defesa da ideia de:\n(A) estatização\n(B) apropriação\n(C) emancipação\n(D) autodeterminação\n55\nFoto: Beto Ricardo/ISA, acervo do instituto', gab: 'D', ok: true },
    // cinco alternativas, e o texto só tem quatro itens marcados: não são elas
    { rotulo: 'origina os tecidos condutores', alts: { ...alts('', '', '', ''), E: '' }, enun: '(A) Pelos. (B) Raízes. (C) Reveste o embrião. (D) Origina os tecidos condutores.', gab: 'D', ok: false },
  ];
  it('casos', () => {
    const saida = JSON.parse(execFileSync('python3', [join(APP, 'scripts', 'entrega.py')], { input: JSON.stringify(casos), encoding: 'utf-8' })) as boolean[];
    expect(saida).toEqual(casos.map((c) => c.ok));
  });
});

describe('o que a lista mostra', () => {
  const q = { escola: 'Einstein', ano: '2023', n: '7', conceito: 'Reconhecer o Barroco' };
  it('nome do conteúdo: a fonte no lugar só na fila e só quando entrega', () => {
    expect(rotuloNaFila({ ...q, ent: 1 }, 1, 'Barroco e Arcadismo', true)).toBe('Einstein 2023');
    expect(rotuloNaFila({ ...q, ent: 2 }, 1, 'Barroco e Arcadismo', true)).toBe('Barroco e Arcadismo');
    expect(rotuloNaFila({ ...q, ent: 1 }, 1, 'Barroco e Arcadismo', false)).toBe('Barroco e Arcadismo');
    expect(rotuloNaFila(q, 1, 'Barroco e Arcadismo', true)).toBe('Barroco e Arcadismo');
  });
  it('conceito: na lista do conteúdo e nas marcadas', () => {
    expect(textoDegrau({ ...q, ent: 3 }, true, true)).toEqual({ titulo: 'Einstein 2023', apoio: '' });
    expect(textoDegrau({ ...q, ent: 3 }, true, false)).toEqual({ titulo: q.conceito, apoio: 'Einstein 2023' });
    expect(textoDegrau({ ...q, ent: 1 }, true, true)).toEqual({ titulo: q.conceito, apoio: 'Einstein 2023' });
    expect(conceitoMarcada({ ...q, ent: 2 }, true, true)).toBe('');
    expect(conceitoMarcada({ ...q, ent: 2 }, true, false)).toBe(q.conceito);
  });
  it('flashcards: o tema que diz a resposta de um cartão da sessão', () => {
    expect(temaDaResposta('Impulso e quantidade de movimento', [{ verso: 'Colisão' }, { verso: 'Impulso' }])).toBe(true);
    expect(temaDaResposta('Funções inorgânicas, Nox e misturas', [{ verso: 'Número de oxidação', aceita: ['Nox'] }])).toBe(true);
    expect(temaDaResposta('Impulso e quantidade de movimento', [{ verso: 'Colisão elástica' }])).toBe(false);
  });
});

const POR = join(APP, 'public', 'conteudo', 'por', 'banco.json');
describe.skipIf(!existsSync(POR))('no conteúdo montado', () => {
  it('a marca existe, é rara no nome do conteúdo e nunca está em questão fora do ar', () => {
    const b = JSON.parse(readFileSync(POR, 'utf-8')) as { id: string; ent?: number; pendente?: string }[];
    const nome = b.filter((x) => (x.ent || 0) & 1), conceito = b.filter((x) => (x.ent || 0) & 2);
    expect(nome.length).toBeGreaterThan(20); expect(nome.length / b.length).toBeLessThan(0.06);
    expect(conceito.length).toBeGreaterThan(100); expect(conceito.length / b.length).toBeLessThan(0.25);
    expect(b.filter((x) => x.ent && x.pendente)).toEqual([]);
  });
});
