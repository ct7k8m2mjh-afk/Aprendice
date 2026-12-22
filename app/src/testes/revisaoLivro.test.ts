/**
 * Revisão em livro (Matemática; estrutura aprovada pelo dono em 13/12/2026): o formato da lição, o texto sem mudança em
 * relação ao que a lente de fatos conferiu, a busca por palavra inteira, o progresso do aluno (campo novo e opcional do
 * estado, sem mudar nada do que existia) e as outras matérias na tela de antes.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import vm from 'node:vm';
import {
  abreParada, abreTopico, achaParadas, achaTok, achaTopicos, apagaMarca, chaveFicha, chaveMarca, contaLidas, divideItens, divideResumo, fatiasDaConta, fichasVespera, folhasDaParada, guardaPalpite, levaVespera, marcaLida,
  marcaParada, marcaTrecho, mesclaLivro, normalizaLivro, palavrasInteiras, partesTexto, passosDaParada, proximaParada, realca, refazConfira,
  respondeConfira, restauraLicao, roteiroDaParada, rotaLivro, rotaSumario, spreadsDaLicao, temLivro, temProgresso, textoPuro, tokens, topicoInicial, totalMarcas,
  trechosMarcados, validaLicao, vistaDaLicao, zeraLicao, PALPITE_MAX, type Licao, type ProgressoLivro,
} from '../logica/revisaoLivro';
import { agrupaPorCapitulo, type RevisaoGeral } from '../logica/revisaoGeral';
import { cenasDaFigura, FIGURAS } from '../ui/revisao-livro/figuras/registro';
import { APOIO } from '../ui/revisao-livro/fichario/apoio';
import { CICLO, exato, emPi } from '../ui/revisao-livro/figuras/ciclo';
import { mesclaMateria, migraEstado, VERSAO_ATUAL } from '../estado/migracao';
import { estadoDaNuvem, mesclaEstados, paraNuvem } from '../estado/mescla';
import { estadoMateriaVazio, estadoVazio, type Estado } from '../estado/tipos';
import { MATERIAS } from '../dados/materias';
import type { MateriaId } from '../dados/tipos';

vi.mock('../telas/RevisaoGeral', () => ({ RevisaoGeralTela: () => 'TELA-DE-TOPICOS' }));

// desenhar a tela fora do navegador (renderToStaticMarkup) faz o React avisar do useLayoutEffect: não é erro da tela
beforeAll(() => {
  const orig = console.error;
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { if (!String(a[0]).includes('useLayoutEffect')) orig(...a); });
});

const RAIZ = resolve(__dirname, '../../..');
const REV = join(RAIZ, 'docs/revisao');
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8'));
const LICOES: { m: string; arq: string; l: Licao }[] = readdirSync(REV).flatMap((m) => {
  const pasta = join(REV, m, 'licoes');
  return existsSync(pasta) ? readdirSync(pasta).filter((a) => a.endsWith('.json')).map((arq) => ({ m, arq, l: ler<Licao>(join(pasta, arq)) })) : [];
});
const M104 = LICOES.find((x) => x.l.id === 'M10.4')!.l;
const geralMat = ler<RevisaoGeral>(join(REV, 'mat/geral.json'));

describe('formato da lição (docs/revisao/FORMATO-LICAO.md)', () => {
  it('há pelo menos a lição do ciclo trigonométrico (M10.4), com 10 paradas e 4 perguntas', () => {
    expect(M104).toBeTruthy();
    expect(M104.blocos).toHaveLength(10);
    expect(M104.confira).toHaveLength(4);
  });
  it('toda lição é válida: campos obrigatórios, cenas que existem na figura, Confira com uma certa só', () => {
    for (const { m, arq, l } of LICOES) {
      expect(validaLicao(l, cenasDaFigura), `${m}/${arq}`).toEqual([]);
      expect(l.id + '.json', `${m}/${arq}`).toBe(arq);
      expect(l.materia).toBe(m);
      // o id da lição é o de um tópico da revisão geral da matéria (é a chave do progresso)
      expect(ler<RevisaoGeral>(join(REV, m, 'geral.json')).topicos.some((t) => t.id === l.id), `${m}/${arq}`).toBe(true);
      for (const q of l.confira) {
        expect(q.alts.filter((_, j) => j === q.certa)).toHaveLength(1);
        expect(new Set(q.alts.map(textoPuro)).size).toBe(q.alts.length);
        expect(l.blocos.some((b) => b.id === q.bloco)).toBe(true);
      }
    }
  });
  it('a validação pega o que está errado', () => {
    const copia = (): Licao => JSON.parse(JSON.stringify(M104));
    const erros = (f: (l: Licao) => void) => { const l = copia(); f(l); return validaLicao(l, cenasDaFigura).join(' | '); };
    expect(erros((l) => { l.figura = 'nao-existe'; })).toContain('não está no registro de figuras');
    expect(erros((l) => { l.blocos[0].cena = 'cena-inventada'; })).toContain('cena "cena-inventada" não existe');
    expect(erros((l) => { (l.blocos[1] as unknown as Record<string, unknown>).guarde = ''; })).toContain('falta "guarde"');
    expect(erros((l) => { l.blocos[2].texto = []; })).toContain('pelo menos um parágrafo');
    expect(erros((l) => { l.blocos[1].id = l.blocos[0].id; })).toContain('id repetido');
    expect(erros((l) => { l.confira[0].certa = 9; })).toContain('"certa" tem de ser a posição de uma alternativa');
    expect(erros((l) => { l.confira[0].alts[0] = l.confira[0].alts[1]; })).toContain('alternativas repetidas');
    expect(erros((l) => { l.confira[0].bloco = 'outro'; })).toContain('não é o id de uma parada');
    expect(erros((l) => { l.blocos[1].exemplo!.passos[0].conta = '210 · 3/5'; })).toContain('fração em linha');
    expect(erros((l) => { l.blocos[1].tabela!.lin[0].pop(); })).toContain('toda linha da tabela');
    expect(erros((l) => { l.blocos[0].guarde_forte = ['trecho que não está lá']; })).toContain('guarde_forte');
    expect(validaLicao(null, cenasDaFigura)).toEqual(['a lição não é um objeto']);
  });
  it('fração sempre empilhada: nenhum "a/b" em linha, em nenhum texto de nenhuma lição', () => {
    const textos = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(textos) : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : []);
    for (const { l } of LICOES) for (const t of textos(l)) {
      expect(/\d\s*\/\s*\d/.test(t.replace(/\$[^$]*\$/g, '')), t).toBe(false);
      // o que vai entre $…$ é sempre fração ou raiz (o resto é texto)
      for (const p of partesTexto(t)) if (p.t === 'mat') expect(p.nos.some((n) => n.t === 'frac' || n.t === 'raiz'), t).toBe(true);
    }
  });
  it('o registro de figuras tem o ciclo, com as cenas que a lição usa e a cena livre', () => {
    expect(Object.keys(FIGURAS)).toContain('ciclo');
    expect(cenasDaFigura('nao-existe')).toBeNull();
    const cenas = cenasDaFigura('ciclo')!;
    for (const b of M104.blocos) expect(cenas).toContain(b.cena);
    expect(cenas).toContain(FIGURAS.ciclo.cenaLivre);
  });
  it('a figura do ciclo dá os valores exatos dos ângulos notáveis', () => {
    expect(exato(30)).toEqual(['√3/2', '1/2']);
    expect(exato(150)).toEqual(['−√3/2', '1/2']);
    expect(exato(210)).toEqual(['−√3/2', '−1/2']);
    expect(exato(300)).toEqual(['1/2', '−√3/2']);
    expect(exato(1110)).toEqual(['√3/2', '1/2']); // 3 voltas + 30°
    expect(exato(90)).toEqual(['0', '1']);
    expect(exato(37)).toBeNull();
    expect(emPi(210)).toBe('7π/6');
    expect(emPi(57)).toBeNull();
  });
});

describe('o conteúdo é o que a lente de fatos conferiu (protótipo aprovado, kit/conteudo.js)', () => {
  // lê o conteúdo do protótipo com a fração e a raiz por extenso ("a sobre b", "raiz de x") e compara palavra por palavra
  const src = readFileSync(join(RAIZ, 'docs/revisao-site/atelie/revisao-livro/prototipo/kit/conteudo.js'), 'utf-8')
    .replace(/const F = [^\n]+\n/, () => 'const F = (a, b) => a + " sobre " + b;\n')
    .replace(/const R = [^\n]+\n/, () => 'const R = (x) => "raiz de " + x;\n');
  const w: { LICAO?: Record<string, unknown> } = {};
  vm.runInNewContext(src, { window: w });
  const P = w.LICAO as unknown as { titulo: string; resumo: string; capitulo: string; blocos: Record<string, unknown>[]; confira: Record<string, unknown>[]; naProva: unknown; antes: unknown; depois: unknown };
  const limpo = (s: unknown) => String(s).replace(/<\/?b>/g, '');
  it('título, resumo, capítulo, "na prova" e capítulos vizinhos', () => {
    expect(M104.titulo).toBe(P.titulo);
    expect(M104.resumo).toBe(P.resumo);
    expect(M104.capitulo).toBe(P.capitulo);
    expect(M104.na_prova).toEqual(P.naProva);
    expect(M104.antes).toEqual(P.antes);
    expect(M104.depois).toEqual(P.depois);
  });
  it('as 10 paradas: título, pergunta, cada parágrafo, fórmula, tabela, exemplo, guarde e cuidado', () => {
    expect(M104.blocos.map((b) => b.id)).toEqual(P.blocos.map((b) => b.id));
    M104.blocos.forEach((b, i) => {
      const p = P.blocos[i] as { titulo: string; pergunta: string; texto: string[]; formula?: string; cena: string; guarde: string; cuidado?: string;
        tabela?: { cab: unknown[]; lin: unknown[][] }; exemplo?: { enunciado: string; passos: { faz: string; conta: string }[]; resposta: string } };
      expect(b.titulo).toBe(p.titulo);
      expect(b.pergunta).toBe(p.pergunta);
      expect(b.cena).toBe(p.cena);
      expect(b.texto.map(textoPuro)).toEqual(p.texto.map(limpo));
      expect(b.formula ? textoPuro(b.formula) : undefined).toBe(p.formula ? limpo(p.formula) : undefined);
      expect(textoPuro(b.guarde)).toBe(limpo(p.guarde));
      expect(b.cuidado ? textoPuro(b.cuidado) : undefined).toBe(p.cuidado ? limpo(p.cuidado) : undefined);
      expect(!!b.tabela).toBe(!!p.tabela);
      if (b.tabela && p.tabela) {
        expect(b.tabela.cab.map(textoPuro)).toEqual(p.tabela.cab.map(limpo));
        expect(b.tabela.lin.map((l) => l.map(textoPuro))).toEqual(p.tabela.lin.map((l) => l.map(limpo)));
      }
      expect(!!b.exemplo).toBe(!!p.exemplo);
      if (b.exemplo && p.exemplo) {
        expect(textoPuro(b.exemplo.enunciado)).toBe(limpo(p.exemplo.enunciado));
        expect(textoPuro(b.exemplo.resposta)).toBe(limpo(p.exemplo.resposta));
        expect(b.exemplo.passos.map((x) => [textoPuro(x.faz), textoPuro(x.conta)])).toEqual(p.exemplo.passos.map((x) => [limpo(x.faz), limpo(x.conta)]));
      }
    });
  });
  it('o negrito está nos mesmos trechos', () => {
    const fortes = (t: string) => partesTexto(t).filter((x) => x.forte).map((x) => (x.t === 'txt' ? x.v : '')).join('|');
    M104.blocos.forEach((b, i) => b.texto.forEach((t, j) => {
      const orig = [...String((P.blocos[i] as { texto: string[] }).texto[j]).matchAll(/<b>(.*?)<\/b>/g)].map((x) => x[1]).join('|');
      expect(fortes(t)).toBe(orig);
    }));
  });
  it('o Confira: perguntas, alternativas, a certa, o porquê e a parada de onde vem', () => {
    M104.confira.forEach((q, i) => {
      const p = P.confira[i] as { p: string; alts: unknown[]; certa: number; porque: string; bloco: string };
      expect(textoPuro(q.p)).toBe(limpo(p.p));
      expect(q.alts.map(textoPuro)).toEqual(p.alts.map(limpo));
      expect(q.certa).toBe(p.certa);
      expect(textoPuro(q.porque)).toBe(limpo(p.porque));
      expect(q.bloco).toBe(p.bloco);
    });
  });
});

describe('texto da lição e passos da parada', () => {
  it('separa texto, negrito e matemática; a fração e a raiz ficam por extenso para o leitor de tela', () => {
    const ps = partesTexto('Use **π rad = 180°** e multiplique por $\\frac{π}{180°}$.');
    expect(ps.map((p) => p.t)).toEqual(['txt', 'txt', 'txt', 'mat', 'txt']);
    expect(ps[1]).toMatchObject({ t: 'txt', v: 'π rad = 180°', forte: true });
    expect(ps[3].t === 'mat' && ps[3].nos[0].t).toBe('frac');
    expect(textoPuro('sen 60° = $\\frac{\\sqrt{3}}{2}$')).toBe('sen 60° = raiz de 3 sobre 2');
    expect(textoPuro('**giro**: um ponto')).toBe('giro: um ponto');
  });
  it('a conta é escrita um pedaço por igualdade', () => {
    expect(fatiasDaConta('$\\frac{210π}{180}$ = $\\frac{7π}{6}$')).toEqual(['$\\frac{210π}{180}$', '= $\\frac{7π}{6}$']);
    expect(fatiasDaConta('210° · $\\frac{π}{180°}$')).toHaveLength(1);
  });
  it('parada: pergunta, um parágrafo por vez, exemplo passo a passo, fecho', () => {
    const rad = M104.blocos[1]; // Grau e radiano: 3 parágrafos e exemplo de 2 passos
    const ps = passosDaParada(rad);
    expect(ps.map((p) => p.t).join(' ')).toBe('q p p p e e f');
    expect(passosDaParada(M104.blocos[0]).map((p) => p.t).join(' ')).toBe('q p p p f'); // sem exemplo
  });
  it('Fichário: cada passo tem a sua folha (A, o texto; C, a continuação; B, o exemplo) e o "Guarde" fecha a última', () => {
    const rad = M104.blocos[1], red = M104.blocos[7], ciclo = M104.blocos[3];
    // o texto cabe na folha A: a pergunta e o texto na A, o exemplo e o fecho na B
    expect(roteiroDaParada(rad).map((p) => p.f).join('')).toBe('AAAABBB');
    expect(folhasDaParada(rad)).toEqual(['A', 'B']);
    // parada 8 (5 parágrafos): só 2 cabem na folha A; os outros 3 vão para a C, antes do exemplo
    expect(red.texto).toHaveLength(5);
    expect(roteiroDaParada(red, 2).map((p) => p.t + p.f).join(' ')).toBe('qA pA pA pC pC pC eB eB eB fB');
    expect(folhasDaParada(red, 2)).toEqual(['A', 'C', 'B']);
    // sem exemplo: o fecho fica na última folha de texto
    expect(roteiroDaParada(ciclo).map((p) => p.f).join('')).toBe('AAAAA');
    expect(roteiroDaParada(ciclo, 2).map((p) => p.f).join('')).toBe('AAACC');
    expect(folhasDaParada(ciclo, 2)).toEqual(['A', 'C']);
    // corte fora do intervalo não deixa a folha A sem texto nem inventa folha
    expect(folhasDaParada(ciclo, 0)).toEqual(['A', 'C']);
    expect(folhasDaParada(ciclo, 99)).toEqual(['A']);
  });
  it('páginas duplas: mapa, uma por parada, Confira e Folha de véspera', () => {
    const s = spreadsDaLicao(M104);
    expect(s.map((x) => x.id)).toEqual(['mapa', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 'confira', 'vespera']);
    expect(s[2].bloco?.id).toBe('radiano');
    expect(s[11].titulo).toBe('Confira'); // o mesmo nome da aba e do botão (R8)
  });
  it('endereços', () => {
    expect(rotaLivro('mat', 'M10.4')).toBe('/m/mat/geral/M10.4');
    expect(rotaLivro('mat', 'M10.4', { p: 'mapa' })).toBe('/m/mat/geral/M10.4');
    expect(rotaLivro('mat', 'M10.4', { p: 's2', passo: 3 })).toBe('/m/mat/geral/M10.4?p=s2&passo=3');
    expect(rotaLivro('mat', 'M10.4', { p: 's3', passo: 'tudo' })).toBe('/m/mat/geral/M10.4?p=s3&passo=tudo');
    expect(rotaLivro('mat')).toBe('/m/mat/geral');
    expect(rotaSumario('mat')).toBe('/m/mat/geral/sumario');
  });
});

describe('busca do livro: palavra inteira ou começo de palavra', () => {
  const caps = agrupaPorCapitulo(geralMat.topicos);
  it('"seno" não casa "cosseno"; começo de palavra casa', () => {
    expect(achaTok('cosseno do angulo', 'seno')).toBe(-1);
    expect(achaTok('seno e cosseno', 'seno')).toBe(0);
    expect(achaTok('o seno', 'sen')).toBe(2);
    expect(achaTok('trigonometrico', 'metrico')).toBe(-1);
    expect(achaTok('sen 150°', '150')).toBe(4);
    expect(tokens('  Relação  FUNDAMENTAL ')).toEqual(['relacao', 'fundamental']);
  });
  it('dentro da lição: "seno" só acha paradas que têm a palavra seno; nunca por causa de "cosseno"', () => {
    const ach = achaParadas(M104, tokens('seno'));
    expect(ach.length).toBeGreaterThan(0);
    for (const a of ach) {
      const campos = [a.b.titulo, a.b.pergunta, ...a.b.texto, a.b.guarde, a.b.cuidado || '', a.b.formula || '', a.b.exemplo?.enunciado || '', ...(a.b.exemplo?.passos.map((p) => p.faz) || [])].map(textoPuro).join(' ');
      expect(/(^|[^a-zà-ú0-9])seno/i.test(campos), a.b.id).toBe(true);
    }
    // a parada "Grau e radiano" fala de radiano e não tem a palavra seno
    expect(ach.map((a) => a.b.id)).not.toContain('radiano');
    expect(achaParadas(M104, tokens('radiano')).map((a) => a.b.id)).toContain('radiano');
    expect(achaParadas(M104, [])).toEqual([]);
  });
  it('abre a parada já no passo onde a palavra aparece', () => {
    const a = achaParadas(M104, tokens('pêndulo'))[0];
    expect(a.b.id).toBe('arco');
    expect(a.onde).toEqual({ t: 'e', i: 0 });
    expect(a.trecho.toLowerCase()).toContain('pêndulo');
  });
  it('no livro inteiro (113 tópicos reais): título pesa mais; todas as palavras têm de aparecer', () => {
    expect(caps.flatMap((c) => c.topicos)).toHaveLength(geralMat.topicos.length);
    const r = achaTopicos(caps, tokens('radiano')).sort((a, b) => b.peso - a.peso);
    expect(r.map((x) => x.t.id)).toContain('M10.4');
    const log = achaTopicos(caps, tokens('logaritmo'));
    expect(log.length).toBeGreaterThan(0);
    expect(achaTopicos(caps, tokens('logaritmo xyzw'))).toEqual([]);
    expect(achaTopicos(caps, [])).toEqual([]);
    // "seno" no livro: nenhum tópico entra só por ter "cosseno"
    for (const x of achaTopicos(caps, tokens('seno'))) {
      const onde = [x.t.titulo, ...x.t.busca, x.c.capitulo].join(' | ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      expect(/(^|[^a-z0-9])seno/.test(onde), x.t.id).toBe(true);
    }
  });
  it('destaca a palavra inteira, com o acento do original', () => {
    expect(realca('Ciclo trigonométrico e arcos', tokens('trigono'))).toEqual([{ t: 'Ciclo ', marca: false }, { t: 'trigonométrico', marca: true }, { t: ' e arcos', marca: false }]);
    expect(realca('Seno e cosseno', tokens('seno'))).toEqual([{ t: 'Seno', marca: true }, { t: ' e cosseno', marca: false }]);
    expect(realca('Grau', [])).toEqual([{ t: 'Grau', marca: false }]);
  });
});

describe('progresso do aluno no livro (materias.<m>.livro)', () => {
  const T = 'M10.4';
  it('abrir uma parada põe a fita nela e lembra o tópico; sem mudança, devolve o mesmo objeto', () => {
    const a = abreParada(undefined, T, 'radiano', 100);
    expect(a).toEqual({ t: { [T]: { parei: { id: 'radiano', ts: 100 } } }, ult: { id: T, ts: 100 } });
    expect(abreParada(a, T, 'radiano', 200)).toBe(a);
    expect(abreTopico(a, T, 300)).toBe(a);
    expect(abreTopico(a, 'M01.1', 300).ult).toEqual({ id: 'M01.1', ts: 300 });
  });
  it('parada lida (R9): fica lida quando o aluno chega ao fim dela, e o mapa continua da primeira que falta', () => {
    let p: ProgressoLivro | undefined;
    const v0 = vistaDaLicao(p, M104);
    expect(temProgresso(v0)).toBe(false);
    expect(proximaParada(v0, M104)).toBe(0);
    p = marcaLida(p, T, 'porque', 10);
    expect(p.t[T].est).toEqual({ porque: { e: 'ok', ts: 10 } });
    p = abreParada(p, T, 'radiano', 11);
    const v = vistaDaLicao(p, M104);
    expect(v.lida).toEqual({ porque: true });
    expect(contaLidas(v, M104)).toBe(1);
    expect(temProgresso(v)).toBe(true);
    expect(proximaParada(v, M104)).toBe(1); // parou na 2 e ainda não chegou ao fim dela
    p = marcaLida(p, T, 'radiano', 13);
    expect(proximaParada(vistaDaLicao(p, M104), M104)).toBe(2);
    for (const b of M104.blocos) p = marcaLida(p, T, b.id, 20);
    expect(proximaParada(vistaDaLicao(p, M104), M104)).toBe(10); // tudo lido: a chegada
    expect(contaLidas(vistaDaLicao(p, M104), M104)).toBe(10);
    // chegar de novo ao fim de uma parada já lida não regrava nada
    expect(marcaLida(p, T, 'porque', 99)).toBe(p);
    expect(p.t[T].est!.porque).toEqual({ e: 'ok', ts: 10 });
  });
  it('o que estava salvo como "Entendi" ou "Ainda não" é lido como parada lida, e nada do que está salvo muda (princípio 7)', () => {
    // progresso de um aluno de antes de 22/12/2026: a 1 com "Entendi", a 2 com "Ainda não"
    const antigo: ProgressoLivro = { t: { [T]: { est: { porque: { e: 'ok', ts: 10 }, radiano: { e: 'dep', ts: 12 } }, parei: { id: 'radiano', ts: 11 } } }, ult: { id: T, ts: 11 } };
    const copia = JSON.parse(JSON.stringify(antigo));
    const v = vistaDaLicao(antigo, M104);
    expect(v.lida).toEqual({ porque: true, radiano: true });
    expect(v.est).toEqual({ porque: 'ok', radiano: 'dep' }); // o registro continua como foi gravado
    expect(contaLidas(v, M104)).toBe(2);
    expect(proximaParada(v, M104)).toBe(2); // a 2 já conta como lida: o mapa segue para a 3
    // ler de novo a parada que estava em "Ainda não" não troca o registro dela
    expect(marcaLida(antigo, T, 'radiano', 50)).toBe(antigo);
    expect(antigo).toEqual(copia);
    expect(normalizaLivro(antigo)).toEqual(copia);
    // depois de "zerar", o registro antigo não vale mais: a parada lida de novo ganha registro novo
    const z = zeraLicao(antigo, T, 60);
    expect(vistaDaLicao(z, M104).lida).toEqual({});
    expect(marcaLida(z, T, 'radiano', 70).t[T].est).toEqual({ radiano: { e: 'ok', ts: 70 } });
  });
  it('fichas da Folha de véspera: levar, tirar, ordem em que foram levadas e mescla entre aparelhos', () => {
    const k = chaveFicha(T, 'radiano');
    expect(k).toBe('M10.4:radiano');
    expect(chaveFicha('M01.1')).toBe('M01.1'); // a ficha "Cuidado" de um tópico sem lição
    expect(fichasVespera(undefined)).toEqual([]);
    let p = levaVespera(undefined, k, true, 10);
    p = levaVespera(p, 'M01.1', true, 12);
    p = levaVespera(p, chaveFicha(T, 'arco'), true, 11);
    expect(fichasVespera(p)).toEqual(['M10.4:radiano', 'M10.4:arco', 'M01.1']);
    expect(levaVespera(p, k, true, 20)).toBe(p); // já está lá: nada muda
    const q = levaVespera(p, k, false, 30);
    expect(fichasVespera(q)).toEqual(['M10.4:arco', 'M01.1']);
    // o campo é novo e opcional: quem não tem continua sem ele, e o resto do progresso não muda
    expect(normalizaLivro({ t: {} })).toEqual({ t: {} });
    expect(normalizaLivro(q)).toEqual(q);
    expect(normalizaLivro({ t: {}, vesp: { a: { on: 'sim', ts: 3 }, b: { on: true, ts: 0 }, c: { on: true, ts: 5 } } }).vesp).toEqual({ c: { on: true, ts: 5 } });
    // tirar num aparelho (30) vale sobre levar no outro (10); o mais recente de cada ficha fica
    expect(fichasVespera(mesclaLivro(p, q))).toEqual(['M10.4:arco', 'M01.1']);
    expect(fichasVespera(mesclaLivro(q, levaVespera(undefined, k, true, 40)))).toEqual(['M10.4:arco', 'M01.1', 'M10.4:radiano']);
    // zerar o progresso do capítulo não tira as fichas da véspera
    expect(fichasVespera(zeraLicao(marcaLida(p, T, 'porque', 50), T, 60))).toEqual(['M10.4:radiano', 'M10.4:arco', 'M01.1']);
  });
  it('Confira: resposta dada não muda; refazer limpa só as respostas', () => {
    let p = respondeConfira(undefined, T, 4, 0, 1, 10);
    p = respondeConfira(p, T, 4, 0, 3, 11);
    p = respondeConfira(p, T, 4, 2, 0, 12);
    p = marcaParada(p, T, 'porque', 'ok', 13);
    expect(vistaDaLicao(p, M104).quiz).toEqual([1, null, 0, null]);
    p = refazConfira(p, T, 4, 20);
    const v = vistaDaLicao(p, M104);
    expect(v.quiz).toEqual([null, null, null, null]);
    expect(v.est.porque).toBe('ok');
  });
  it('a vista ignora o que não existe mais na lição, sem apagar nada do que está salvo', () => {
    const p: ProgressoLivro = { t: { [T]: { est: { porque: { e: 'ok', ts: 1 }, 'parada-antiga': { e: 'ok', ts: 1 } }, parei: { id: 'parada-antiga', ts: 2 }, quiz: { r: [9, 1, null, 0, 2], ts: 3 } } } };
    const v = vistaDaLicao(p, M104);
    expect(v.est).toEqual({ porque: 'ok' });
    expect(v.parei).toBeNull();
    expect(v.quiz).toEqual([null, 1, null, 0]);
    expect(p.t[T].est!['parada-antiga']).toBeTruthy();
  });
  it('zerar o progresso do capítulo tem volta (Desfazer) e não apaga marca-texto nem palpite', () => {
    let p = marcaParada(undefined, T, 'porque', 'ok', 10);
    p = abreParada(p, T, 'radiano', 11);
    p = respondeConfira(p, T, 4, 0, 1, 12);
    p = guardaPalpite(p, T, 'porque', 'é um giro', 13);
    p = marcaTrecho(p, T, 'porque', 0, textoPuro(M104.blocos[0].texto[0]), 3, 12, 14);
    const antes = p.t[T];
    const z = zeraLicao(p, T, 50);
    const vz = vistaDaLicao(z, M104);
    expect(vz.est).toEqual({});
    expect(vz.parei).toBeNull();
    expect(vz.quiz).toEqual([null, null, null, null]);
    expect(vz.palpites).toEqual({ porque: 'é um giro' });
    expect(totalMarcas(vz)).toBe(1);
    const r = restauraLicao(z, T, antes, 60);
    const vr = vistaDaLicao(r, M104);
    expect(vr.est).toEqual({ porque: 'ok' });
    expect(vr.parei).toBe('radiano');
    expect(vr.quiz).toEqual([1, null, null, null]);
    // o que volta vale depois do zerar também quando os dois aparelhos se juntam
    expect(vistaDaLicao(mesclaLivro(r, z), M104).est).toEqual({ porque: 'ok' });
  });
  it('juntar dois aparelhos: por parada fica a mudança mais recente e nada some', () => {
    const a = marcaParada(marcaParada(undefined, T, 'porque', 'ok', 10), T, 'radiano', 'dep', 30);
    const b = respondeConfira(marcaParada(abreParada(undefined, T, 'arco', 40), T, 'radiano', 'ok', 20), T, 4, 1, 2, 41);
    const j = mesclaLivro(a, b);
    const v = vistaDaLicao(j, M104);
    expect(v.est).toEqual({ porque: 'ok', radiano: 'dep' }); // dep (30) é mais recente que ok (20)
    expect(v.parei).toBe('arco');
    expect(v.quiz).toEqual([null, 2, null, null]);
    expect(j.ult).toEqual({ id: T, ts: 40 });
    expect(mesclaLivro(j, undefined)).toEqual(j);
    expect(mesclaLivro(undefined, undefined)).toEqual({ t: {} });
    // zerar num aparelho vale no outro para o que é anterior; o que veio depois fica
    const z = zeraLicao(a, T, 35);
    const depois = marcaParada(undefined, T, 'ciclo', 'ok', 36);
    expect(vistaDaLicao(mesclaLivro(mesclaLivro(z, b), depois), M104).est).toEqual({ ciclo: 'ok' });
  });
  it('valor estranho salvo não derruba o resto', () => {
    const n = normalizaLivro({ t: { [T]: { est: { porque: { e: 'ok', ts: 5 }, x: { e: 'talvez', ts: 5 }, y: 3 }, parei: 'radiano', quiz: { r: ['a', 2, -1], ts: 7 } }, lixo: 4 }, ult: { id: 7 }, outro: 1 });
    expect(n).toEqual({ t: { [T]: { est: { porque: { e: 'ok', ts: 5 } }, quiz: { r: [null, 2, null], ts: 7 } } } });
    expect(normalizaLivro(null)).toEqual({ t: {} });
    expect(normalizaLivro('texto')).toEqual({ t: {} });
  });
  it('ao entrar no livro: o último tópico aberto, senão o primeiro com lição, senão o sumário', () => {
    const existe = (id: string) => geralMat.topicos.some((t) => t.id === id);
    expect(topicoInicial(undefined, existe, ['M10.4'])).toBe('M10.4');
    expect(topicoInicial({ t: {}, ult: { id: 'M01.2', ts: 1 } }, existe, ['M10.4'])).toBe('M01.2');
    expect(topicoInicial({ t: {}, ult: { id: 'apagado', ts: 1 } }, existe, ['M10.4'])).toBe('M10.4');
    expect(topicoInicial(undefined, existe, [])).toBeNull();
  });
});

describe('Confira no Fichário: o movimento da figura mostra a resposta de cada pergunta', () => {
  const c = APOIO['M10.4'].confira!, Q = M104.confira, fim = (i: number) => c.mov[i][c.mov[i].length - 1][0];
  const certa = (i: number) => textoPuro(Q[i].alts[Q[i].certa]);
  const pi = (g: number) => textoPuro('$' + emPi(g)!.replace(/^(.+)\/(.+)$/, '\\frac{$1}{$2}') + '$');
  it('um movimento por pergunta, e uma cena que não mostra valores antes da resposta', () => {
    expect(c.mov).toHaveLength(Q.length);
    expect(c.cena).toBe('giro');
    expect(CICLO.cenas).toContain(c.cena);
  });
  it('210° em radianos; sen 150°; 1 000°; cos x = −1/2 na primeira volta', () => {
    expect(textoPuro(Q[0].p)).toContain('210°'); expect(fim(0)).toBe(210); expect(pi(210)).toBe(certa(0));
    expect(textoPuro(Q[1].p)).toContain('sen 150°'); expect(fim(1)).toBe(150); expect(textoPuro('$\\frac{1}{2}$')).toBe(certa(1)); expect(exato(150)![1]).toBe('1/2');
    expect(Q[2].p.replace(/\s/g, ' ')).toContain('1 000°'); expect(fim(2)).toBe(1000); expect(`${1000 % 360}°`).toBe(certa(2));
    const paradas = c.mov[3].filter((m, i, a) => i > 0 && a[i - 1][0] === m[0]).map((m) => m[0]).concat(fim(3));
    expect(paradas).toEqual([120, 240]); expect(paradas.map((g) => exato(g)![0])).toEqual(['−1/2', '−1/2']);
    expect(paradas.map(pi).join(' e ')).toBe(certa(3));
  });
});

describe('marca-texto do aluno e palpite (extras aprovados em 13/12/2026)', () => {
  const T = 'M10.4', par = textoPuro(M104.blocos[1].texto[2]); // "Para converter, use sempre π rad = 180°. …"
  it('a marca pega palavras inteiras e ignora o espaço das pontas', () => {
    expect(palavrasInteiras('Para converter, use sempre', 6, 10)).toEqual([5, 14]); // "onve" -> "converter"
    expect(palavrasInteiras('Para converter, use sempre', 4, 15)).toEqual([5, 15]); // " converter," -> "converter,"
    expect(palavrasInteiras('sen 150° é positivo', 4, 6)).toEqual([4, 8]); // "15" -> "150°"
    expect(palavrasInteiras('a b', 1, 2)).toBeNull();
    expect(palavrasInteiras('abc', 2, 2)).toBeNull();
  });
  it('marcar, juntar marcas que se tocam e apagar uma', () => {
    let p = marcaTrecho(undefined, T, 'radiano', 2, par, 6, 10, 10);
    expect(p.t[T].marcas![chaveMarca('radiano', 2)].f).toEqual([[5, 14, 'converter']]);
    p = marcaTrecho(p, T, 'radiano', 2, par, 12, 22, 11); // toca a primeira: vira uma só
    const f = p.t[T].marcas!['radiano:2'].f;
    expect(f).toHaveLength(1);
    expect(f[0][2]).toBe(par.slice(f[0][0], f[0][1]));
    p = marcaTrecho(p, T, 'radiano', 2, par, par.length - 6, par.length, 12);
    expect(p.t[T].marcas!['radiano:2'].f).toHaveLength(2);
    const v = vistaDaLicao(p, M104);
    expect(totalMarcas(v)).toBe(2);
    expect(trechosMarcados(v, M104.blocos[1]).map((x) => x.pi)).toEqual([2, 2]);
    expect(trechosMarcados(v, M104.blocos[0])).toEqual([]);
    p = apagaMarca(p, T, 'radiano', 2, 0, 13);
    expect(totalMarcas(vistaDaLicao(p, M104))).toBe(1);
  });
  it('tópico sem lição: os pontos se dividem pelas duas páginas sem cortar nenhum', () => {
    const o = { cabeE: 200, cabeD: 180, vao: 22, altE: 600, altD: 600 };
    // cabe de qualquer jeito: metade e o resto (como a Folha de véspera)
    expect(divideResumo([80, 80, 80, 80, 80], o)).toEqual({ corte: 3, cabe: true });
    expect(divideResumo([80, 80, 80, 80], o)).toEqual({ corte: 2, cabe: true });
    // a metade não cabe na esquerda (cabeçalho alto): um ponto a menos nela
    expect(divideResumo([150, 150, 150, 60, 60, 60], o)).toEqual({ corte: 2, cabe: true });
    // a direita não comporta o resto ("Cuidado" comprido): mais pontos na esquerda
    expect(divideResumo([80, 80, 80, 80, 80, 80], { ...o, cabeD: 420 })).toEqual({ corte: 5, cabe: true });
    // tudo na esquerda quando só assim cabe; e, se nada cabe, avisa (a tela aperta o texto) com o corte que menos transborda
    expect(divideResumo([100, 100, 100], { ...o, cabeD: 590 })).toEqual({ corte: 3, cabe: true });
    const r = divideResumo([300, 300, 300, 300], o);
    expect(r.cabe).toBe(false);
    expect(r.corte).toBe(2);
    expect(divideResumo([], o)).toEqual({ corte: 0, cabe: true });
  });
  it('Fichário: a lista que não cabe numa folha continua na outra, sem cortar nenhum item', () => {
    // sem figura à direita: metade e o resto
    expect(divideItens([1, 1, 1, 1, 1], 15, 10)).toBe(3);
    expect(divideItens([2, 2, 2, 2], 15, 10)).toBe(2);
    // com figura à direita: a esquerda recebe tudo o que cabe
    expect(divideItens([2, 2, 2, 2, 2], 15, 4, true)).toBe(5);
    expect(divideItens([4, 4, 4, 4, 4], 15, 9, true)).toBe(3);
    // a metade não cabe na esquerda: um a menos nela; a direita não comporta o resto: mais na esquerda
    expect(divideItens([6, 6, 6, 2, 2, 2], 15, 12)).toBe(2);
    expect(divideItens([2, 2, 2, 2, 2, 2], 15, 3)).toBe(5);
    // nada cabe nas duas: a esquerda fica cheia e a direita leva o que sobra
    expect(divideItens([8, 8, 8, 8], 15, 5)).toBe(1);
    expect(divideItens([], 15, 10)).toBe(0);
  });
  it('a parada guarda o passo onde o aluno estava: voltar do mapa reabre ali, e o fim da parada (passo 0) recomeça', () => {
    let p = abreParada(undefined, T, 'radiano', 10);
    expect(vistaDaLicao(p, M104).pareiPasso).toBe(0);
    p = abreParada(p, T, 'radiano', 11, 3);
    expect(p.t[T].parei).toEqual({ id: 'radiano', ts: 11, p: 3 });
    expect(vistaDaLicao(p, M104)).toMatchObject({ parei: 'radiano', pareiPasso: 3 });
    // abrir a mesma parada de novo, sem dizer o passo (voltou do mapa), não perde o passo nem regrava nada
    expect(abreParada(p, T, 'radiano', 12)).toBe(p);
    expect(abreParada(p, T, 'radiano', 12, 3)).toBe(p);
    // o passo viaja na sincronização (vale o registro mais recente) e resiste a dado estragado
    expect(vistaDaLicao(mesclaLivro(p, abreParada(undefined, T, 'radiano', 5, 1))!, M104).pareiPasso).toBe(3);
    expect(normalizaLivro({ t: { [T]: { parei: { id: 'radiano', ts: 9, p: 'x' } } } })!.t[T].parei).toEqual({ id: 'radiano', ts: 9 });
    // seguir para a próxima guarda o passo 0; outra parada começa do início
    expect(vistaDaLicao(abreParada(p, T, 'radiano', 13, 0), M104).pareiPasso).toBe(0);
    const q = abreParada(p, T, 'arco', 14);
    expect(q.t[T].parei).toEqual({ id: 'arco', ts: 14 });
    // apagar o progresso e desfazer devolve a parada e o passo
    const z = restauraLicao(zeraLicao(p, T, 20), T, p.t[T], 21);
    expect(z.t[T].parei).toEqual({ id: 'radiano', ts: 21, p: 3 });
  });
  it('se o texto da lição mudar, a marca acompanha o trecho ou deixa de aparecer (o que está salvo fica)', () => {
    const p = marcaTrecho(undefined, T, 'radiano', 2, par, 6, 10, 10);
    const mudada: Licao = JSON.parse(JSON.stringify(M104));
    mudada.blocos[1].texto = ['Um texto novo.', 'Outro texto novo.', 'Atenção: ' + M104.blocos[1].texto[2]];
    expect(vistaDaLicao(p, mudada).marcas['radiano:2']).toEqual([[14, 23]]);
    mudada.blocos[1].texto[2] = 'Outro texto.';
    expect(vistaDaLicao(p, mudada).marcas).toEqual({});
    expect(p.t[T].marcas!['radiano:2'].f).toHaveLength(1);
  });
  describe('marca-texto quando a lição é reescrita (Fichário, 22/12/2026): o trecho é procurado na parada inteira', () => {
    // uma parada de 4 parágrafos, como a 8 era, com uma marca em cada um dos dois últimos
    const velha: Licao = JSON.parse(JSON.stringify(M104));
    velha.blocos[7].texto = ['Todo ponto fora dos eixos tem um espelho.', 'O ângulo espelho é o menor ângulo até o eixo horizontal.', 'Receita em dois passos: ache o espelho e ponha o sinal.', 'Caminho inverso: o sinal diz os quadrantes possíveis.'];
    const P = velha.blocos[7].texto.map(textoPuro);
    const marca = (pi: number, trecho: string, base?: ProgressoLivro, ts = 10) => { const i = P[pi].indexOf(trecho); return marcaTrecho(base, T, 'reducao', pi, P[pi], i, i + trecho.length, ts); };
    const nova = (texto: string[]): Licao => { const l: Licao = JSON.parse(JSON.stringify(velha)); l.blocos[7].texto = texto; return l; };

    it('o trecho que passou para outro parágrafo da mesma parada é marcado lá (quando aparece uma vez só)', () => {
      const p = marca(3, 'sinal diz os quadrantes');
      const salvo = JSON.stringify(p);
      // o parágrafo 4 virou dois: a regra ficou no 4.º (com outras palavras) e a frase marcada foi para o 5.º
      const l = nova([P[0], P[1], P[2], 'Caminho inverso, do valor para o ângulo.', 'Lembre: o sinal diz os quadrantes possíveis, e a tabela diz o ângulo.']);
      const v = vistaDaLicao(p, l);
      const i = textoPuro(l.blocos[7].texto[4]).indexOf('sinal diz os quadrantes');
      expect(v.marcas).toEqual({ 'reducao:4': [[i, i + 'sinal diz os quadrantes'.length]] });
      expect(v.origem['reducao:4']).toEqual([{ pi: 3, n: 0 }]);
      expect(trechosMarcados(v, l.blocos[7])).toEqual([{ pi: 4, s: i, e: i + 23 }]);
      expect(JSON.stringify(p)).toBe(salvo); // ler não regrava nada
    });
    it('o trecho que aparece duas vezes nos outros parágrafos não é marcado em nenhum (não dá para saber qual era)', () => {
      const p = marca(3, 'quadrantes possíveis');
      const l = nova(['Há quadrantes possíveis aqui.', P[1], P[2], 'Texto novo.', 'E quadrantes possíveis aqui também.']);
      expect(vistaDaLicao(p, l).marcas).toEqual({});
      expect(p.t[T].marcas!['reducao:3'].f).toEqual([[P[3].indexOf('quadrantes possíveis'), P[3].indexOf('quadrantes possíveis') + 20, 'quadrantes possíveis']]);
    });
    it('o parágrafo guardado manda: se o trecho ainda está nele, a marca não sai de lá', () => {
      const p = marca(2, 'ache o espelho');
      const l = nova([P[0], 'Primeiro, ache o espelho.', 'Receita nova: antes de tudo, ache o espelho e só depois ponha o sinal.', P[3], 'Fim.']);
      const j = textoPuro(l.blocos[7].texto[2]).indexOf('ache o espelho');
      expect(vistaDaLicao(p, l).marcas).toEqual({ 'reducao:2': [[j, j + 14]] });
      // duas vezes no próprio parágrafo: deixa de aparecer, mesmo que apareça uma vez em outro
      const l2 = nova([P[0], 'Primeiro, ache o espelho.', 'Para sen, ache o espelho; para cos, ache o espelho.', P[3]]);
      expect(vistaDaLicao(p, l2).marcas).toEqual({});
    });
    it('a marca sem lugar deixa de aparecer, mas continua salva; se o texto voltar, ela volta', () => {
      const p = marca(1, 'menor ângulo');
      expect(vistaDaLicao(p, nova(['a', 'b', 'c', 'd', 'e'])).marcas).toEqual({});
      expect(p.t[T].marcas!['reducao:1'].f).toHaveLength(1);
      expect(vistaDaLicao(p, velha).marcas).toEqual({ 'reducao:1': [[P[1].indexOf('menor ângulo'), P[1].indexOf('menor ângulo') + 12]] });
    });
    it('marca guardada num parágrafo que não existe mais (a parada encolheu) é procurada nos que ficaram', () => {
      const p = marca(3, 'sinal diz os quadrantes');
      const v = vistaDaLicao(p, nova([P[0], P[1], 'Receita. Depois, o sinal diz os quadrantes.']));
      expect(v.marcas).toEqual({ 'reducao:2': [[19, 42]] });
      expect(v.origem['reducao:2']).toEqual([{ pi: 3, n: 0 }]);
    });
    it('o trecho nunca é procurado em outra parada', () => {
      const p = marca(3, 'sinal diz os quadrantes');
      const l = nova(['a', 'b', 'c', 'd']);
      l.blocos[8].texto[0] = 'O sinal diz os quadrantes, em outra parada.';
      expect(vistaDaLicao(p, l).marcas).toEqual({});
    });
    it('apagar uma marca que mudou de parágrafo apaga a marca certa do que está salvo', () => {
      let p = marca(3, 'sinal diz os quadrantes');
      p = marca(3, 'Caminho inverso', p, 11);
      const l = nova([P[0], P[1], P[2], 'Caminho inverso, do valor para o ângulo.', 'Lembre: o sinal diz os quadrantes possíveis.']);
      const v = vistaDaLicao(p, l);
      expect(Object.keys(v.marcas).sort()).toEqual(['reducao:3', 'reducao:4']);
      const o = v.origem['reducao:4'][0]; // a marca mostrada no 5.º parágrafo está salva no 4.º
      expect(o.pi).toBe(3);
      const q = apagaMarca(p, T, 'reducao', o.pi, o.n, 20);
      expect(vistaDaLicao(q, l).marcas).toEqual({ 'reducao:3': [[0, 15]] });
      expect(q.t[T].marcas!['reducao:3'].f.map((x) => x[2])).toEqual(['Caminho inverso']);
    });
    it('marcar um trecho novo não regrava as marcas antigas que o texto de hoje não tem mais naquele lugar', () => {
      const p = marca(3, 'sinal diz os quadrantes');
      const l = nova([P[0], P[1], P[2], 'Caminho inverso, do valor para o ângulo. O sinal ajuda.', 'Lembre: o sinal diz os quadrantes possíveis.']);
      const t3 = textoPuro(l.blocos[7].texto[3]);
      const q = marcaTrecho(p, T, 'reducao', 3, t3, 0, 15, 30);
      // a antiga continua como foi gravada; a nova entra ao lado dela
      expect(q.t[T].marcas!['reducao:3'].f).toEqual([p.t[T].marcas!['reducao:3'].f[0], [0, 15, 'Caminho inverso']]);
      const v = vistaDaLicao(q, l);
      expect(v.marcas['reducao:3']).toEqual([[0, 15]]);
      expect(v.marcas['reducao:4']).toHaveLength(1);
    });
    it('um trecho curto não muda de lugar, e nenhum trecho é achado dentro de outra palavra', () => {
      // "o sinal" sai da frase marcada e aparece em outra: não dá para saber se é o mesmo, então a marca não aparece
      expect(vistaDaLicao(marca(3, 'o sinal'), nova([P[0], P[1], P[2], 'Procure o valor sem o sinal.', 'Fim.'])).marcas).toEqual({});
      // "quadrantes" não está dentro de "subquadrantes"
      expect(vistaDaLicao(marca(3, 'quadrantes'), nova([P[0], P[1], P[2], 'Os subquadrantes.', 'Fim.'])).marcas).toEqual({});
      // comprido para o próprio parágrafo, curto para mudar de parágrafo
      expect(vistaDaLicao(marca(3, 'Caminho inverso'), nova([P[0], P[1], P[2], 'Texto novo.', 'Caminho inverso.'])).marcas).toEqual({});
      expect(vistaDaLicao(marca(3, 'Caminho inverso'), nova([P[0], P[1], P[2], 'Agora, o Caminho inverso.', 'Fim.'])).marcas).toEqual({ 'reducao:3': [[9, 24]] });
    });
    it('marcas feitas no texto que estava no ar (parada 8 com 4 parágrafos) aparecem no lugar certo da lição de hoje, ou ficam guardadas', () => {
      const AR = ['Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante (nos livros: arco correspondente no 1.º quadrante), com as mesmas distâncias aos eixos. O valor é o do ângulo espelho; o sinal é o do quadrante onde o ponto está.',
        'O ângulo espelho α é o menor ângulo entre o raio e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180°; no 4.º, α = 360° − θ.',
        'Receita em dois passos: **1)** ache o ângulo espelho; **2)** ponha o sinal do quadrante. Ela vale também para a tangente.',
        'O caminho de volta usa as mesmas contas: se o espelho é α, o ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (próxima parte).'].map(textoPuro);
      const casos: [number, string, number | null][] = [
        [0, 'mesmas distâncias aos eixos', 0], [1, 'no 2.º quadrante, α = 180° − θ', 1], [2, 'ache o ângulo espelho', 2],
        [3, 'O caminho de volta', null], [3, 'troque 180° por π', null], [3, 'as mesmas', null], [3, 'primeiro', null], [0, 'arco correspondente no 1.º quadrante', null],
      ];
      const B = M104.blocos[7];
      for (const [pi, trecho, onde] of casos) {
        const i = AR[pi].indexOf(trecho), p = marcaTrecho(undefined, T, 'reducao', pi, AR[pi], i, i + trecho.length, 10), salvo = JSON.stringify(p);
        expect(p.t[T].marcas![`reducao:${pi}`].f[0][2]).toBe(trecho);
        const v = vistaDaLicao(p, M104);
        expect(trechosMarcados(v, B).map((x) => [x.pi, textoPuro(B.texto[x.pi]).slice(x.s, x.e)]), trecho).toEqual(onde == null ? [] : [[onde, trecho]]);
        expect(JSON.stringify(p)).toBe(salvo);
      }
    });
    it('a lição de hoje: a parada 8 tem 5 parágrafos, e uma marca feita em cada um aparece no seu', () => {
      const B = M104.blocos[7];
      expect(B.id).toBe('reducao');
      expect(B.texto).toHaveLength(5);
      let p: ProgressoLivro | undefined;
      B.texto.forEach((t, pi) => { const x = textoPuro(t); p = marcaTrecho(p, T, 'reducao', pi, x, 0, 12, 10 + pi); });
      const v = vistaDaLicao(p, M104);
      expect(Object.keys(v.marcas).sort()).toEqual(['reducao:0', 'reducao:1', 'reducao:2', 'reducao:3', 'reducao:4']);
      expect(trechosMarcados(v, B).map((x) => x.pi)).toEqual([0, 1, 2, 3, 4]);
    });
  });
  it('apagar num aparelho vale no outro (a mudança mais recente do parágrafo)', () => {
    const a = marcaTrecho(undefined, T, 'radiano', 2, par, 6, 10, 10);
    const b = apagaMarca(a, T, 'radiano', 2, 0, 20);
    expect(totalMarcas(vistaDaLicao(mesclaLivro(a, b), M104))).toBe(0);
    expect(totalMarcas(vistaDaLicao(mesclaLivro(b, a), M104))).toBe(0);
  });
  it('palpite: guardado como o aluno escreveu (sem espaços sobrando, com limite); vazio apaga', () => {
    let p = guardaPalpite(undefined, T, 'radiano', '  É o ângulo de um arco   do tamanho do raio ', 10);
    expect(vistaDaLicao(p, M104).palpites).toEqual({ radiano: 'É o ângulo de um arco do tamanho do raio' });
    expect(guardaPalpite(p, T, 'radiano', 'É o ângulo de um arco do tamanho do raio', 11)).toBe(p);
    p = guardaPalpite(p, T, 'radiano', 'x'.repeat(999), 12);
    expect(vistaDaLicao(p, M104).palpites.radiano).toHaveLength(PALPITE_MAX);
    p = guardaPalpite(p, T, 'radiano', '   ', 13);
    expect(vistaDaLicao(p, M104).palpites).toEqual({});
  });
});

describe('estado do aluno: campo novo e opcional, nada do que existia muda (princípio 7)', () => {
  const antigo = (): Estado => {
    const e = estadoVazio();
    const mat = estadoMateriaVazio();
    mat.q = { M1: { tent: [{ letra: 'A', ok: true, ts: 5, seg: 30 }] } };
    mat.geral = { 'M10.4': { lido: 9, ts: 9 }, 'M01.1': { marc: true, ts: 8 } };
    mat.sessoes = [{ ts: 1, seg: 60 }];
    return { ...e, perfil: { nome: 'Ana', email: 'a@b.c', provasAlvo: ['fuvest'], meta: 100, criadoEm: 1 }, materias: { mat } };
  };
  it('a versão do estado não mudou e o estado de antes passa pela migração igualzinho, sem ganhar o campo', () => {
    expect(VERSAO_ATUAL).toBe(8);
    const e = antigo();
    const m = migraEstado(JSON.parse(JSON.stringify(e)));
    expect(m).toEqual(e);
    expect('livro' in m.materias.mat!).toBe(false);
    expect('livro' in estadoMateriaVazio()).toBe(false);
  });
  it('juntar matéria: quem não tem o campo continua sem ele; quem tem não perde', () => {
    const a = antigo().materias.mat!;
    expect('livro' in mesclaMateria(a, {})).toBe(false);
    const livro = marcaParada(undefined, 'M10.4', 'porque', 'ok', 10);
    const comLivro = { ...a, livro };
    expect(mesclaMateria(comLivro, {}).livro).toEqual(livro);
    expect(mesclaMateria(a, { livro }).livro).toEqual(livro);
    const j = mesclaMateria(comLivro, { livro: marcaParada(undefined, 'M10.4', 'radiano', 'dep', 11) });
    expect(Object.keys(j.livro!.t['M10.4'].est!).sort()).toEqual(['porque', 'radiano']);
    // o resto da matéria fica como estava
    expect(j.q.M1.tent).toEqual(a.q.M1.tent);
    expect(j.geral).toEqual(a.geral);
    expect(j.sessoes).toEqual(a.sessoes);
  });
  it('vai à nuvem e volta com o resto do progresso', () => {
    const e = antigo();
    e.materias.mat = { ...e.materias.mat!, livro: guardaPalpite(marcaParada(undefined, 'M10.4', 'porque', 'ok', 10), 'M10.4', 'porque', 'um giro', 11) };
    const nuvem = JSON.parse(JSON.stringify(paraNuvem(e)));
    const volta = estadoDaNuvem(nuvem)!;
    expect(volta.materias.mat!.livro).toEqual(e.materias.mat!.livro);
    const junto = mesclaEstados(antigo(), volta);
    expect(junto.materias.mat!.livro).toEqual(e.materias.mat!.livro);
    expect(junto.materias.mat!.q.M1.tent).toEqual(e.materias.mat!.q.M1.tent);
    expect(junto.materias.mat!.geral).toEqual(e.materias.mat!.geral);
  });
});

describe('as outras matérias continuam na tela de tópicos', () => {
  it('só Matemática abre no livro', () => {
    expect(temLivro('mat')).toBe(true);
    for (const m of MATERIAS.map((x) => x.id).filter((id) => id !== 'mat')) expect(temLivro(m), m).toBe(false);
    expect(temLivro(undefined)).toBe(false);
  });
  it('a rota /m/<matéria>/geral desenha a tela de antes em todas as matérias, menos Matemática', async () => {
    const { RevisaoGeralRota } = await import('../telas/RevisaoLivro');
    const desenha = (rota: string) => renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [rota] },
      createElement(Routes, null,
        createElement(Route, { path: '/m/:m/geral', element: createElement(RevisaoGeralRota) }),
        createElement(Route, { path: '/m/:m/geral/:parte', element: createElement(RevisaoGeralRota) }))));
    const outras = MATERIAS.map((x) => x.id as MateriaId).filter((id) => id !== 'mat');
    expect(outras.length).toBe(8);
    for (const m of outras) expect(desenha(`/m/${m}/geral`), m).toBe('TELA-DE-TOPICOS');
    expect(desenha('/m/fs/geral/sociologia')).toBe('TELA-DE-TOPICOS');
    expect(desenha('/m/mat/geral')).not.toContain('TELA-DE-TOPICOS');
    // a matéria inteira (tabuleiro) só existe no livro de Matemática; nas outras, o endereço continua na tela de tópicos
    expect(desenha('/m/mat/geral/materia')).not.toContain('TELA-DE-TOPICOS');
    expect(desenha('/m/bio/geral/materia')).toBe('TELA-DE-TOPICOS');
  });
  it('o App usa essa rota nos dois endereços da revisão geral', () => {
    const app = readFileSync(join(RAIZ, 'app/src/App.tsx'), 'utf-8');
    expect(app).toContain('<Route path="/m/:m/geral" element={<RevisaoGeralRota />} />');
    expect(app).toContain('<Route path="/m/:m/geral/:parte" element={<RevisaoGeralRota />} />');
  });
});
