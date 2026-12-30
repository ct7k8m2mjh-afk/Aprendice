/**
 * "A matéria inteira" (tabuleiro) da revisão em livro de Matemática (decisão do dono, 13/12/2026): agrupamento dos
 * capítulos do índice real em áreas, união dos nomes quase iguais, progresso por casa a partir do estado do aluno,
 * casa atual, busca sem acento e por palavra inteira, e a rota da tela.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { agrupaPorCapitulo, type Capitulo, type RevisaoGeral, type TopicoGeral } from '../logica/revisaoGeral';
import {
  agrupaEmAreas, anelTabuleiro, areasDe, buscaMateria, caminhoCurto, capitulosCurtos, casaDaArea, estadoCasa, linhaEstado, montaMateria, progressoTopico, rotaMateria, topicoParaAbrir,
  topicoParaContinuar, AREAS_MAT, type AreaDef,
} from '../logica/materiaInteira';
import { mesclaLivro, normalizaLivro, trocaCurto, type Licao, type ProgressoLivro } from '../logica/revisaoLivro';
import type { ProgressoGeral } from '../logica/revisaoGeral';

const RAIZ = resolve(__dirname, '../../..');
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8'));
const geralMat = ler<RevisaoGeral>(join(RAIZ, 'docs/revisao/mat/geral.json'));
const M104 = ler<Licao>(join(RAIZ, 'docs/revisao/mat/licoes/M10.4.json'));
const PARADAS = { 'M10.4': M104.blocos.map((b) => b.id) };
const caps = agrupaPorCapitulo(geralMat.topicos);
const ag = agrupaEmAreas(caps, AREAS_MAT);
const casaDe = (mi: ReturnType<typeof montaMateria>, nome: string) => mi.casas.find((c) => c.nome === nome)!;
const idsDe = (cap: string) => geralMat.topicos.filter((t) => t.capitulo === cap).map((t) => t.id);

describe('agrupamento dos capítulos do índice nas 6 áreas', () => {
  it('cobre todos os capítulos do índice real exatamente uma vez', () => {
    const usados = ag.areas.flatMap((a) => a.casas.flatMap((c) => c.capitulos.map((x) => x.capitulo)));
    expect(usados.length).toBe(caps.length);
    expect(new Set(usados).size).toBe(caps.length);
    expect([...usados].sort()).toEqual(caps.map((c) => c.capitulo).sort());
    expect(ag.semArea).toEqual([]);
    expect(ag.foraDoIndice).toEqual([]);
  });
  it('todos os tópicos do índice aparecem uma vez no tabuleiro, e as casas são 30 em 6 áreas', () => {
    const mi = montaMateria(ag, {});
    const ids = mi.casas.flatMap((c) => c.topicos.map((t) => t.t.id));
    expect(ids.length).toBe(geralMat.topicos.length);
    expect(new Set(ids).size).toBe(geralMat.topicos.length);
    expect(mi.areas.map((a) => a.nome)).toEqual(['Números e álgebra', 'Funções', 'Geometria plana e trigonometria', 'Geometria espacial e analítica', 'Contagem e estatística', 'Álgebra avançada']);
    expect(mi.casas.length).toBe(30);
    expect(mi.casas.map((c) => c.n)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(mi.total.topicos).toBe(geralMat.topicos.length);
  });
  it('o índice segue a mesma ordem do tabuleiro: o sumário e o "Próximo" do livro contam a mesma história', () => {
    expect(caps.map((c) => c.capitulo)).toEqual(ag.areas.flatMap((a) => a.casas.flatMap((c) => c.capitulos.map((x) => x.capitulo))));
  });
  it('o básico vem antes do que depende dele', () => {
    const pos = new Map(geralMat.topicos.map((t, i) => [t.id, i]));
    for (const [antes, depois] of [['M09.5', 'G14'], ['M09.1', 'G15'], ['M08.6', 'M08.1'], ['M04.2', 'G07'], ['M05.2', 'G07'], ['M05.2', 'G08'], ['G03', 'M04.1'], ['G04', 'M04.2'], ['G05', 'M05.1'], ['M11.6', 'M11.1'], ['G22', 'G21']]) {
      expect(pos.get(antes)!, `${antes} antes de ${depois}`).toBeLessThan(pos.get(depois)!);
    }
  });
  it('o arquivo publicado (o que o site carrega) tem os mesmos capítulos do índice', () => {
    let pub: RevisaoGeral | null = null;
    try { pub = ler<RevisaoGeral>(join(RAIZ, 'app/public/conteudo/mat/revisao/geral.json')); } catch { /* sem conversão: o teste acima já cobre o índice */ }
    if (pub) expect(agrupaPorCapitulo(pub.topicos).map((c) => c.capitulo)).toEqual(caps.map((c) => c.capitulo));
  });
  it('capítulo novo no índice, sem área na tabela: entra numa casa própria na área do capítulo anterior', () => {
    const t = (id: string, capitulo: string): TopicoGeral => ({ id, capitulo, titulo: id, subs: [], busca: [], pontos: [], pegadinha: '', imagem: { descricao: '' } });
    const cs: Capitulo[] = agrupaPorCapitulo([t('a1', 'A'), t('n1', 'Novo'), t('b1', 'B')]);
    const defs: AreaDef[] = [{ nome: 'X', casas: [{ nome: 'A' }] }, { nome: 'Y', casas: [{ nome: 'B' }, { nome: 'Sumiu' }] }];
    const g = agrupaEmAreas(cs, defs);
    expect(g.semArea).toEqual(['Novo']);
    expect(g.foraDoIndice).toEqual(['Sumiu']);
    expect(g.areas[0].casas.map((c) => c.nome)).toEqual(['A', 'Novo']);
    expect(g.areas[1].casas.map((c) => c.nome)).toEqual(['B']);
  });
  it('só Matemática tem a matéria inteira', () => {
    expect(areasDe('mat')).toBe(AREAS_MAT);
    expect(areasDe('bio')).toBeNull();
    expect(areasDe(null)).toBeNull();
  });
});

describe('capítulos que viram uma casa só', () => {
  it('dois capítulos viram uma casa só com `une`, com os tópicos dos dois', () => {
    const g = agrupaEmAreas(caps, [{ nome: 'Z', casas: [{ nome: 'Probabilidade', une: ['Análise combinatória'] }] }]);
    expect(g.areas[0].casas[0].capitulos.map((c) => c.capitulo)).toEqual(['Probabilidade', 'Análise combinatória']);
  });
  it('o índice não tem mais capítulos de nome quase igual', () => {
    const chave = (n: string) => n.toLowerCase().replace(/\b(do|e|da|de)\b/g, '').replace(/ais?\b|al\b/g, '').replace(/s\b/g, '').replace(/\s+/g, ' ').trim();
    expect(new Set(caps.map((c) => chave(c.capitulo))).size).toBe(caps.length);
  });
  it('o nome repetido na tabela não entra duas vezes', () => {
    const g = agrupaEmAreas(caps, [{ nome: 'Z', casas: [{ nome: 'Radiciação', une: ['Radiciação'] }] }]);
    expect(g.areas[0].casas[0].capitulos).toHaveLength(1);
  });
});

describe('progresso por casa (estado do aluno, sem campo novo)', () => {
  const ts = 1_800_000_000_000;
  it('tópico estudado: lido no resumo, ou lição com todas as paradas lidas ("Entendi" e "Ainda não" de antes contam como lida)', () => {
    const geral: ProgressoGeral = { 'M01.1': { lido: ts, ts }, 'M01.2': { marc: true, ts } };
    expect(progressoTopico('M01.1', geral, undefined)).toEqual({ feito: true, comecado: true });
    expect(progressoTopico('M01.2', geral, undefined)).toEqual({ feito: false, comecado: false }); // marcado para rever não é estudado
    const todas: ProgressoLivro = { t: { 'M10.4': { est: Object.fromEntries(PARADAS['M10.4'].map((id) => [id, { e: 'ok' as const, ts }])) } } };
    expect(progressoTopico('M10.4', {}, todas, PARADAS['M10.4'])).toEqual({ feito: true, comecado: true });
    const parte: ProgressoLivro = { t: { 'M10.4': { est: { porque: { e: 'ok', ts }, radiano: { e: 'dep', ts } } } } };
    expect(progressoTopico('M10.4', {}, parte, PARADAS['M10.4'])).toEqual({ feito: false, comecado: true });
    // R9 (dono, 21/12/2026): o que estava salvo como "Ainda não" ('dep') é lido como parada lida
    const soDep: ProgressoLivro = { t: { 'M10.4': { est: { radiano: { e: 'dep', ts } } } } };
    expect(progressoTopico('M10.4', {}, soDep, PARADAS['M10.4'])).toEqual({ feito: false, comecado: true });
    const todasMisturadas: ProgressoLivro = { t: { 'M10.4': { est: Object.fromEntries(PARADAS['M10.4'].map((id, i) => [id, { e: i % 2 ? 'dep' as const : 'ok' as const, ts }])) } } };
    expect(progressoTopico('M10.4', {}, todasMisturadas, PARADAS['M10.4'])).toEqual({ feito: true, comecado: true });
    // paradas anteriores ao "Zerar o progresso" não contam
    const zerado: ProgressoLivro = { t: { 'M10.4': { est: { porque: { e: 'ok', ts } }, zerado: ts + 1 } } };
    expect(progressoTopico('M10.4', {}, zerado, PARADAS['M10.4'])).toEqual({ feito: false, comecado: false });
    // a lição lida no resumo também conta (o aluno pode ter marcado antes de a lição existir)
    expect(progressoTopico('M10.4', { 'M10.4': { lido: ts, ts } }, undefined, PARADAS['M10.4']).feito).toBe(true);
  });
  it('estado da casa: completo, começado ou por fazer', () => {
    expect(estadoCasa([{ feito: true, comecado: true }, { feito: true, comecado: true }])).toBe('ok');
    expect(estadoCasa([{ feito: true, comecado: true }, { feito: false, comecado: false }])).toBe('meio');
    expect(estadoCasa([{ feito: false, comecado: true }, { feito: false, comecado: false }])).toBe('meio');
    expect(estadoCasa([{ feito: false, comecado: false }])).toBe('novo');
    expect(estadoCasa([])).toBe('novo');
  });
  it('no tabuleiro real: casa completa, começada (inclusive só pela lição) e por fazer, com os totais', () => {
    const geral: ProgressoGeral = {};
    idsDe('Conjuntos numéricos').forEach((id) => { geral[id] = { lido: ts, ts }; });
    geral[idsDe('Matemática financeira')[0]] = { lido: ts, ts };
    idsDe('Equações e sistemas').slice(1).forEach((id) => { geral[id] = { lido: ts, ts }; });
    const livro: ProgressoLivro = { t: { 'M10.4': { est: { porque: { e: 'ok', ts } } } } };
    const mi = montaMateria(ag, { geral, livro, paradas: PARADAS });
    expect(casaDe(mi, 'Conjuntos numéricos').estado).toBe('ok');
    expect(casaDe(mi, 'Conjuntos numéricos').feitos).toBe(6);
    expect(casaDe(mi, 'Matemática financeira')).toMatchObject({ estado: 'meio', feitos: 1 });
    expect(casaDe(mi, 'Equações e sistemas')).toMatchObject({ estado: 'meio', feitos: 5, total: 6 });
    expect(casaDe(mi, 'Trigonometria')).toMatchObject({ estado: 'meio', feitos: 0 });
    expect(casaDe(mi, 'Estatística').estado).toBe('novo');
    expect(mi.total.completos).toBe(1);
    expect(mi.total.feitos).toBe(12);
  });
});

describe('casa atual ("Você está aqui")', () => {
  it('é a do último tópico aberto no livro; o tópico leva "Você parou aqui"', () => {
    const mi = montaMateria(ag, { livro: { t: {}, ult: { id: 'M10.4', ts: 1 } }, paradas: PARADAS });
    expect(mi.atual?.nome).toBe('Trigonometria');
    expect(mi.atual?.n).toBe(15);
    expect(mi.casas.filter((c) => c.atual)).toHaveLength(1);
    expect(mi.atual?.topicos.filter((t) => t.aqui).map((t) => t.t.id)).toEqual(['M10.4']);
    expect(topicoParaContinuar(mi)?.id).toBe('M10.4');
    expect(linhaEstado(mi.atual!)).toBe('Você está aqui. 0 de 6 tópicos estudados.');
    expect(linhaEstado({ ...mi.atual!, total: 1 })).toBe('Você está aqui. 0 de 1 tópico estudado.');
  });
  it('sem histórico (ou com um tópico que não existe mais), a primeira casa', () => {
    expect(montaMateria(ag, {}).atual?.n).toBe(1);
    const mi = montaMateria(ag, { livro: { t: {}, ult: { id: 'X99', ts: 1 } } });
    expect(mi.atual?.n).toBe(1);
    expect(mi.atual?.topicos.some((t) => t.aqui)).toBe(false);
    expect(topicoParaContinuar(mi)?.id).toBe(caps[0].topicos[0].id);
  });
  it('só com leituras do resumo (sem livro aberto): a casa começada, e "Continuar" abre o primeiro tópico por estudar', () => {
    const lidos = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { lido: 5, ts: 5 }])) as ProgressoGeral;
    const c1 = idsDe('Conjuntos numéricos'), fun = idsDe('Funções');
    const dois = montaMateria(ag, { geral: lidos(c1.slice(0, 2)) });
    expect(dois.atual?.n).toBe(1); expect(topicoParaContinuar(dois)?.id).toBe(c1[2]);
    const cheia = montaMateria(ag, { geral: lidos(c1) });
    expect(cheia.atual?.n).toBe(2); expect(topicoParaContinuar(cheia)?.id).toBe(idsDe('Radiciação')[0]);
    const longe = montaMateria(ag, { geral: lidos(fun.slice(0, 2)) });
    expect(longe.atual?.nome).toBe('Funções'); expect(topicoParaContinuar(longe)?.id).toBe(fun[2]);
    const tudo = montaMateria(ag, { geral: lidos(ag.areas.flatMap((a) => a.casas.flatMap((c) => c.capitulos.flatMap((x) => x.topicos.map((t) => t.id))))) });
    expect(tudo.atual?.n).toBe(1);
  });
  it('"Continuar" depois de um tópico já estudado abre o próximo por estudar, sem voltar para o que acabou', () => {
    const lidos = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { lido: 5, ts: 5 }])) as ProgressoGeral;
    const ult = (id: string) => ({ livro: { t: {}, ult: { id, ts: 1 } } as ProgressoLivro });
    const c1 = idsDe('Conjuntos numéricos'), c30 = idsDe('Números complexos'), todos = geralMat.topicos.map((x) => x.id);
    const abre = (geral: string[], id: string) => topicoParaContinuar(montaMateria(ag, { geral: lidos(geral), ...ult(id) }))?.id;
    expect(abre([], c1[2])).toBe(c1[2]);
    expect(abre([c1[0]], c1[0])).toBe(c1[1]);
    expect(abre(c1, c1[5])).toBe(idsDe('Radiciação')[0]);
    expect(abre(c30, c30[c30.length - 1])).toBe(c1[0]);
    expect(abre(todos, 'M10.4')).toBe('M10.4');
  });
  it('"Abrir capítulo" abre o primeiro tópico ainda não estudado', () => {
    const [a, b] = idsDe('Conjuntos numéricos');
    const mi = montaMateria(ag, { geral: { [a]: { lido: 5, ts: 5 } } });
    expect(topicoParaAbrir(casaDe(mi, 'Conjuntos numéricos'))?.id).toBe(b);
    expect(topicoParaAbrir(casaDe(mi, 'Radiciação'))?.id).toBe(idsDe('Radiciação')[0]);
  });
  it('textos de estado', () => {
    const geral: ProgressoGeral = {};
    idsDe('Radiciação').forEach((id) => { geral[id] = { lido: 5, ts: 5 }; });
    geral[idsDe('Triângulos')[0]] = { lido: 5, ts: 5 };
    const mi = montaMateria(ag, { geral, livro: { t: {}, ult: { id: 'M10.4', ts: 1 } } });
    expect(linhaEstado(casaDe(mi, 'Radiciação'))).toBe('Completo: 1 tópico.');
    expect(linhaEstado(casaDe(mi, 'Triângulos'))).toBe('Começado: 1 de 3 tópicos.');
    expect(linhaEstado(casaDe(mi, 'Estatística'))).toBe('Por fazer: 7 tópicos.');
  });
});

describe('busca no tabuleiro: sem acento, palavra inteira ou começo de palavra', () => {
  const mi = montaMateria(ag, {});
  it('acha capítulo pelo nome sem acento e acende a casa', () => {
    const r = buscaMateria(mi, 'estatistica');
    expect(r.ativa).toBe(true);
    expect(r.casas.map((c) => c.nome)).toEqual(['Estatística']);
    expect(r.conj.has(casaDe(mi, 'Estatística').n)).toBe(true);
    expect(buscaMateria(mi, 'GEOMETRIA').casas.map((c) => c.nome)).toEqual(['Geometria espacial', 'Geometria posicional e poliedros', 'Geometria analítica']);
  });
  it('acha tópico pelo título e pelos termos de busca do índice (o termo achado vem junto)', () => {
    const r = buscaMateria(mi, 'radiano');
    expect(r.topicos.map((x) => x.top.t.id)).toContain('M10.4');
    const x = r.topicos.find((y) => y.top.t.id === 'M10.4')!;
    expect(x.casa.nome).toBe('Trigonometria');
    expect(x.termo && x.termo.toLowerCase()).toContain('radiano');
    // pelo título vem antes de pelo termo
    const j = buscaMateria(mi, 'juros');
    expect(j.topicos.length).toBeGreaterThan(0);
    const pesos = j.topicos.map((y) => y.peso);
    expect([...pesos].sort((a, b) => a - b)).toEqual(pesos);
    expect(j.topicos[0].peso).toBe(0);
    expect(j.topicos.every((y) => y.casa.nome === 'Matemática financeira')).toBe(true);
  });
  it('palavra inteira ou começo de palavra: "seno" não acha "cosseno"', () => {
    const r = buscaMateria(mi, 'seno');
    const titulos = r.topicos.map((x) => x.top.t.titulo.toLowerCase());
    expect(titulos.some((t) => t.includes('lei dos senos'))).toBe(true);
    expect(titulos.some((t) => t.includes('cosseno') && !/\bsen/.test(t))).toBe(false);
    expect(buscaMateria(mi, 'nometria').casas).toEqual([]); // meio de palavra não vale
    expect(buscaMateria(mi, 'trigono').casas.map((c) => c.nome)).toEqual(['Trigonometria']);
  });
  it('várias palavras: todas precisam aparecer; sem acento nas duas direções', () => {
    const r = buscaMateria(mi, 'funcao afim');
    expect(r.topicos.length).toBeGreaterThan(0);
    expect(r.topicos.every((x) => /fun[cç][aã]o/i.test(x.top.t.titulo + ' ' + x.top.t.busca.join(' ')))).toBe(true);
    expect(buscaMateria(mi, 'Função').casas.length).toBe(buscaMateria(mi, 'funcao').casas.length);
  });
  it('consulta curta ou vazia não filtra; consulta sem achado filtra (tudo apagado)', () => {
    expect(buscaMateria(mi, '').ativa).toBe(false);
    expect(buscaMateria(mi, ' a ').ativa).toBe(false);
    const nada = buscaMateria(mi, 'zzzzqq');
    expect(nada.ativa).toBe(true);
    expect(nada.conj.size + nada.casas.length + nada.topicos.length).toBe(0);
  });
});

describe('o anel de casas: todas do mesmo tamanho, em volta do centro', () => {
  it('30 casas: 11 em cima, 4 à direita, 11 embaixo e 4 à esquerda, sem vaga sobrando', () => {
    const a = anelTabuleiro(30);
    expect([a.cols, a.lins, a.vagas.length]).toEqual([11, 6, 30]);
    expect(a.vagas.filter((v) => v.lado === 'cima').map((v) => v.col)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(a.vagas.slice(11, 15)).toEqual([2, 3, 4, 5].map((lin) => ({ col: 11, lin, lado: 'dir' })));
    expect(a.vagas[15]).toEqual({ col: 11, lin: 6, lado: 'baixo' });
    expect(a.vagas[25]).toEqual({ col: 1, lin: 6, lado: 'baixo' });
    expect(a.vagas.slice(26)).toEqual([5, 4, 3, 2].map((lin) => ({ col: 1, lin, lado: 'esq' })));
  });
  it('as áreas de Matemática fecham os lados: as duas primeiras em cima, a última à esquerda', () => {
    const mi = montaMateria(ag, {}), a = anelTabuleiro(mi.casas.length);
    const lados = (n: number) => [...new Set(mi.areas[n].casas.map((c) => a.vagas[c.n - 1].lado))];
    expect([lados(0), lados(1), lados(2), lados(3), lados(4), lados(5)]).toEqual([['cima'], ['cima'], ['dir', 'baixo'], ['baixo'], ['baixo'], ['esq']]);
  });
  it('qualquer número de casas: cada casa numa vaga só, todas na borda, vizinhas no caminho', () => {
    for (let n = 1; n <= 80; n++) {
      const a = anelTabuleiro(n);
      expect(a.vagas.length, String(n)).toBeGreaterThanOrEqual(n);
      expect(a.vagas.length - n, String(n)).toBeLessThanOrEqual(n < 10 ? 9 : 1);
      expect(new Set(a.vagas.map((v) => v.col + ':' + v.lin)).size).toBe(a.vagas.length);
      a.vagas.forEach((v, i) => {
        expect(v.col === 1 || v.col === a.cols || v.lin === 1 || v.lin === a.lins).toBe(true);
        const p = a.vagas[(i + 1) % a.vagas.length];
        expect(Math.abs(p.col - v.col) + Math.abs(p.lin - v.lin)).toBe(1);
      });
      expect(a.lins).toBeGreaterThanOrEqual(3);
    }
  });
  it('escolher uma área leva à casa atual dela, ou à primeira ainda não completa', () => {
    const geral: ProgressoGeral = {};
    idsDe('Conjuntos numéricos').forEach((id) => { geral[id] = { lido: 5, ts: 5 }; });
    const mi = montaMateria(ag, { geral, livro: { t: {}, ult: { id: 'M10.4', ts: 1 } } });
    expect(casaDaArea(mi.areas[0])?.nome).toBe('Radiciação');
    expect(casaDaArea(mi.areas[2])?.nome).toBe('Trigonometria');
    expect(casaDaArea(mi.areas[5])?.nome).toBe('Álgebra linear');
  });
});

describe('rota', () => {
  it('a matéria inteira fica dentro do livro', () => {
    expect(rotaMateria('mat')).toBe('/m/mat/geral/materia');
    // nenhum tópico do índice se chama "materia" (o endereço não cobre um tópico)
    expect(geralMat.topicos.some((t) => t.id === 'materia')).toBe(false);
  });
});

describe('"Tenho pouco tempo" (Aprovo do dono, 28/12/2026)', () => {
  const caiu = { caps: ['A', 'B', 'C', 'D'], provas: { enem: [6, 3, 1, 0], x: [0, 0, 10, 10] } };
  it('os capítulos que mais caem, com cada prova-alvo pesando o mesmo; empate: a ordem de estudo', () => {
    expect([...capitulosCurtos(caiu, ['enem'], 2)!]).toEqual(['A', 'B']);
    // C: 0,1 + 0,5; A: 0,6; D: 0,5. A e C empatam em 0,6 e vence quem vem antes
    expect([...capitulosCurtos(caiu, ['enem', 'x'], 3)!]).toEqual(['A', 'C', 'D']);
    // o que nunca caiu não acende, mesmo sobrando lugar
    expect([...capitulosCurtos(caiu, ['enem'])!]).toEqual(['A', 'B', 'C']);
  });
  it('prova-alvo sem questões no banco (ou nenhuma prova escolhida): vale o Enem; sem contagem, não há caminho curto', () => {
    expect([...capitulosCurtos(caiu, ['nao-existe'], 2)!]).toEqual(['A', 'B']);
    expect([...capitulosCurtos(caiu, [], 2)!]).toEqual(['A', 'B']);
    expect(capitulosCurtos(undefined, ['enem'])).toBeNull();
    expect(capitulosCurtos({ caps: ['A'], provas: {} }, ['enem'])).toBeNull();
  });
  it('só vale com o botão ligado, e a escolha fica no progresso do livro (a mudança mais recente vence)', () => {
    const p0: ProgressoLivro = { t: { 'M10.4': { est: { porque: { e: 'ok', ts: 5 } } } }, ult: { id: 'M10.4', ts: 5 } };
    expect(caminhoCurto({ caiu }, p0, ['enem'])).toBeNull();
    const on = trocaCurto(p0, true, 10), off = trocaCurto(on, false, 20);
    expect(on.t).toEqual(p0.t); expect(on.ult).toEqual(p0.ult);
    expect(caminhoCurto({ caiu }, on, ['enem'])).toEqual(new Set(['A', 'B', 'C']));
    expect(caminhoCurto({ caiu }, off, ['enem'])).toBeNull();
    expect(normalizaLivro(JSON.parse(JSON.stringify(on))).curto).toEqual({ on: true, ts: 10 });
    expect(normalizaLivro({ t: {}, curto: { on: 'sim', ts: 1 } }).curto).toBeUndefined();
    expect(mesclaLivro(on, off).curto).toEqual({ on: false, ts: 20 });
    expect(mesclaLivro(off, on).curto).toEqual({ on: false, ts: 20 });
    expect(mesclaLivro(p0, on).curto).toEqual({ on: true, ts: 10 });
  });
  const curto = new Set(['Razão e proporção', 'Funções', 'Estatística']);
  it('o peão vai até a primeira casa acesa que falta; quem já está numa casa acesa fica nela', () => {
    expect(montaMateria(ag, { curto }).atual!.nome).toBe('Razão e proporção');
    expect(montaMateria(ag, { curto, livro: { t: {}, ult: { id: 'M10.4', ts: 1 } }, paradas: PARADAS }).atual!.nome).toBe('Razão e proporção');
    expect(montaMateria(ag, { curto, livro: { t: {}, ult: { id: 'M14.1', ts: 1 } } }).atual!.nome).toBe('Estatística');
    const geral: ProgressoGeral = {}; idsDe('Razão e proporção').forEach((id) => { geral[id] = { lido: 1, ts: 1 }; });
    const mi = montaMateria(ag, { curto, geral });
    expect(mi.atual!.nome).toBe('Funções');
    expect(topicoParaContinuar(mi, curto)!.capitulo).toBe('Funções');
  });
  it('acabou uma casa acesa: o próximo tópico é da próxima casa acesa, e não da vizinha', () => {
    const geral: ProgressoGeral = {}; idsDe('Funções').forEach((id) => { geral[id] = { lido: 1, ts: 1 }; });
    const ult = idsDe('Funções').at(-1)!, mi = montaMateria(ag, { curto, geral, livro: { t: {}, ult: { id: ult, ts: 1 } } });
    expect(mi.atual!.nome).toBe('Funções');
    expect(topicoParaContinuar(mi, curto)!.capitulo).toBe('Estatística');
    expect(topicoParaContinuar(mi)!.capitulo).toBe('Exponenciais e logaritmos');
  });
  it('no conteúdo publicado: dez casas para o Enem e para toda prova com contagem, sempre com nomes do índice', () => {
    let pub: RevisaoGeral | null = null;
    try { pub = ler<RevisaoGeral>(join(RAIZ, 'app/public/conteudo/mat/revisao/geral.json')); } catch { return; }
    if (!pub!.caiu) return;
    expect(pub!.caiu.caps).toEqual(caps.map((c) => c.capitulo));
    for (const [p, v] of Object.entries(pub!.caiu.provas)) { expect(v, p).toHaveLength(caps.length); expect(capitulosCurtos(pub!.caiu, [p])!.size, p).toBeLessThanOrEqual(10); }
    expect([...capitulosCurtos(pub!.caiu, ['enem'])!].sort()).toEqual(['Análise combinatória', 'Equações e sistemas', 'Estatística', 'Funções', 'Geometria espacial', 'Matemática financeira', 'Probabilidade', 'Razão e proporção', 'Sequências numéricas', 'Áreas e polígonos'].sort());
  });
});

describe('busca do tabuleiro: palavra escrita errada (30/12/2026)', () => {
  const mi = montaMateria(ag, {});
  const titulos = (q: string) => buscaMateria(mi, q).topicos.map((x) => x.top.t.titulo);
  it('acha o mesmo que a palavra certa, e a marca vai na palavra certa', () => {
    for (const [errada, certa] of [['pitagoraz', 'pitagoras'], ['logaritimo', 'logaritmo'], ['porcentajem', 'porcentagem'], ['trigonometira', 'trigonometria'], ['progressao aritimetica', 'progressao aritmetica']]) {
      expect(titulos(certa).length + buscaMateria(mi, certa).casas.length, certa).toBeGreaterThan(0);
      expect(titulos(errada), errada).toEqual(titulos(certa));
      expect(buscaMateria(mi, errada).toks.join(' '), errada).toBe(certa);
    }
  });
  it('"bascara" acha a equação do 2.º grau, como "bhaskara"', () => {
    for (const q of ['bascara', 'báscara', 'bhascara']) expect(buscaMateria(mi, q).topicos.map((x) => x.top.t.id), q).toContain('M04.2');
  });
  it('palavra que existe no livro não muda, e a que não tem parecida continua sem achar nada', () => {
    expect(buscaMateria(mi, 'seno').toks).toEqual(['seno']);
    expect(buscaMateria(mi, 'trigono').toks).toEqual(['trigono']);
    expect(buscaMateria(mi, 'fotossíntese').topicos).toEqual([]);
  });
});
