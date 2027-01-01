// As regras R6 (tradução), R8 (tamanho e tipo da resposta) e R10 (tamanho da pergunta) de
// fabrica_saida/conteudo/flash-perguntas/CRITERIO.md, em todos os cartões e frases (coordenação, 31/12/2026).
// A R6 da palavra repetida está em flashSemEntrega.test.ts. Lê a FONTE do conteúdo, não a conversão.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Completar, Flashcard } from '../dados/tipos';

const APP = join(__dirname, '..', '..');
const ler = (p: string) => JSON.parse(readFileSync(join(APP, p), 'utf-8'));
const PROTO = ['bio', 'qui', 'mat', 'por'];
const cartoes: Flashcard[] = [], frases: Completar[] = [];
for (const m of [...PROTO, 'fis', 'fs', 'geo', 'his', 'ing']) {
  const proto = PROTO.includes(m);
  const base = ler(proto ? `../app-atual/${m}/dados.json` : `conteudo-fonte/materias/${m}.json`);
  const novo = proto ? ler(`conteudo-fonte/flash/${m}.json`) : base;
  cartoes.push(...novo.flash, ...(novo.flash_img ?? novo.flashImg ?? []));
  for (const f of base.essencial.completar as Completar[]) frases.push({ ...f, ...(proto ? novo.completar?.[f.id] : {}) });
}
const falhas = <T extends { id: string }>(l: T[], ruim: (x: T) => unknown, mostra: (x: T) => string, menos: Record<string, string> = {}) => {
  const ids = l.filter(ruim).map((x) => x.id);
  // exceção que deixou de ser exceção sai da lista
  expect(Object.keys(menos).filter((k) => !ids.includes(k)), 'exceção sobrando').toEqual([]);
  return l.filter((x) => ids.includes(x.id) && !menos[x.id]).map((x) => `${x.id}: ${mostra(x)}`);
};

const sem = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Raiz da palavra e como ela se diz no dia a dia. */
const RAIZES: [RegExp, RegExp][] = ([
  ['foto', 'luz|luminos'], ['lise', 'quebr|romp|decomp|destru'], ['hidro', 'agua'], ['term', 'calor|temperat'], ['hemo|hema', 'sangue|hemac'],
  ['glico|glice', 'acucar|glicose'], ['uria', 'urina'], ['emia', 'sangue'], ['fobi', 'repel|medo|avers'], ['fili', 'atrai|afinidade'], ['fag', 'com[ei]|engol'],
  ['auto', 'propri|si mesm'], ['hetero', 'diferent'], ['iso|homo', 'mesm|igua|constante'], ['poli', 'muit|vari'], ['endo', 'absorv|dentro'], ['exo', 'liber|fora'],
  ['hiper', 'aument|excess|alt[ao]'], ['hipo', 'baix|falta|queda'], ['tetra', 'quatro'], ['edro', 'faces'], ['bio', 'vida|vivo'], ['etica', 'moral|etica'],
  ['geo', 'terra'], ['antropo', 'homem|human'], ['teo', 'deus|divin'], ['centr', 'centro'], ['cracia', 'govern|poder'], ['demo', 'povo'], ['monar', 'rei|um so'],
  ['xeno', 'estrang'], ['gene|geni', 'origem|gera'], ['neuro', 'nervo'], ['cardi', 'corac'], ['morf', 'forma'], ['plasm', 'plasma'], ['metro', 'medid'],
] as const).map(([r, v]) => [new RegExp(r), new RegExp(`(^|[^a-z])(${v})`)]);
/** Duas ou mais raízes da mesma palavra, todas ditas em português comum no texto. */
function traduzida(resp: string, texto: string): boolean {
  const t = sem(texto);
  return sem(resp).split(/[^a-z]+/).some((p) => { const r = RAIZES.filter(([x]) => x.test(p)); return r.length > 1 && r.every(([, v]) => v.test(t)); });
}
/** Já estavam no ar; a tarefa de 31/12/2026 não deixa mudar outros cartões. Pergunta sugerida em
 *  fabrica_saida/conteudo/flash-perguntas/leitura-traducao.json. Ao trocar, a linha sai daqui. */
const TRADUZ_OK: Record<string, string> = Object.fromEntries(
  ['bio-d001', 'bio-d036', 'qui-d066', 'mat-d062', 'fis-d071', 'fs-k006'].map((id) => [id, 'espera a coordenação']));

describe('critério dos flashcards: R6, R8 e R10 em todos', () => {
  it('são os 559 cartões e as 360 frases', () => { expect([cartoes.length >= 559, frases.length >= 360]).toEqual([true, true]); });

  it('R6: a pergunta não traduz a resposta parte por parte', () => {
    expect(traduzida('Fotólise', 'Como se chama a quebra da água pela luz, que libera O₂ na fotossíntese?')).toBe(true);
    const todos = [...cartoes.map((c) => ({ id: c.id, t: c.frente, r: c.verso })), ...frases.map((f) => ({ id: f.id, t: f.frase, r: f.resp }))];
    expect(falhas(todos, (x) => traduzida(x.r, x.t), (x) => `${x.t} → ${x.r}`, TRADUZ_OK)).toEqual([]);
  });

  const LIGA = /^(a|o|as|os|de|do|da|dos|das|e|em|no|na|que|à|ao)$/i;
  const conta = (t: string) => t.split(/\s+/).filter((w) => !LIGA.test(w)).length;
  const NOMES_LONGOS = { 'qui-d065': 'Le Chatelier é um nome só', 'fis-d033': 'nome da lei', 'fis-d056': 'nome da lei', 'fis-d057': 'nome da lei', 'fis-d015': 'nome da lei', 'his-d069': 'nome da lei' };
  it('R8: o verso do cartão é uma palavra ou palavra composta', () => {
    expect(falhas(cartoes, (c) => c.verso.split(/\s+/).length > 3, (c) => c.verso, NOMES_LONGOS)).toEqual([]);
  });
  it('R8: o verso não é número, fração, expressão nem palavra genérica', () => {
    expect(falhas(cartoes, (c) => /[\d/=+×÷<>²³√%]/.test(c.verso), (c) => c.verso,
      { 'bio-d042': 'CD4 faz parte do nome da célula', 'por-d048': 'Romance de 30 é o nome da geração' })).toEqual([]);
    const GENERICA = /^(a |o )?(direita|esquerda|aumenta|diminui|aumentar|diminuir|maior|menor|zero|nul[ao]|constante|quantidade|sim|n[aã]o|igual|iguais|diferentes?|alt[ao]|baix[ao]|positiv[ao]|negativ[ao])$/i;
    expect(falhas(cartoes, (c) => GENERICA.test(c.verso), (c) => c.verso)).toEqual([]);
  });
  it('R8: sigla só quando a prova usa a sigla', () => {
    const DA_PROVA = ['TSH', 'LH', 'MRU', 'MHS', 'IDH', 'OTAN', 'CLT', 'DIP'];
    expect(falhas(cartoes, (c) => /^[A-Z]{2,}$/.test(c.verso) && !DA_PROVA.includes(c.verso), (c) => c.verso)).toEqual([]);
  });
  it('R8, Inglês: verso em inglês só quando a pergunta pede a palavra inglesa ou o tempo verbal', () => {
    // palavra inglesa nova num verso entra aqui
    const EM_INGLES = ['most', 'seldom', 'few', 'twice', 'pretend', 'headline', 'excerpt', 'warn', 'advertisement', 'going to', 'unfortunately', 'bank', 'mean', 'must', 'simple past'];
    const ing = cartoes.filter((c) => c.id.startsWith('ing-') && EM_INGLES.includes(c.verso.toLowerCase()));
    expect(ing.length).toBe(EM_INGLES.length);
    expect(falhas(ing, (c) => !/ingl[eê]s|forma reduzida|tempo verbal/i.test(c.frente), (c) => c.frente)).toEqual([]);
  });
  it('R8: a frase de completar tem uma lacuna só e resposta de até três palavras', () => {
    expect(falhas(frases, (f) => (f.frase.match(/_{2,}/g) ?? []).length !== 1 || conta(f.resp) > 3, (f) => `${f.frase} → ${f.resp}`)).toEqual([]);
  });

  it('R10: a pergunta é curta, termina em "?" e não tem lacuna; a frase também é curta', () => {
    const teto = (c: Flashcard) => (c.id.startsWith('por-') ? 150 : 95);
    expect(falhas(cartoes, (c) => c.frente.length > teto(c) || !/\?["”’)]?$/.test(c.frente.trim()) || /__/.test(c.frente), (c) => `${c.frente.length} ${c.frente}`)).toEqual([]);
    expect(falhas(frases, (f) => f.frase.length > 130, (f) => `${f.frase.length} ${f.frase}`)).toEqual([]);
  });
});
