// Início em cartões (Aaron, 24/12/2026): para onde cada botão leva e as contas que aparecem na tela.
// Plano de estudos (o que entra, o que conta como feito, o destino de cada item), o clique no ano do cartão da prova,
// "Sua preparação", "Meus resultados", a meta da semana, a linha dos flashcards e o plano na junção com a nuvem.
import { describe, expect, it } from 'vitest';
import {
  destinoDoAno, ondeParouLeve, preparacao, resultadosDaPista, ritmoDaMeta,
  FATIA_QUE_MAIS_CAI, MIN_QUESTOES_DA_PROVA, TREINADO_ACERTO, TREINADO_MIN,
} from '../logica/inicio';
import {
  alternaItem, buscaTemas, chaveTema, cumpriuSozinho, destinoDaRevisao, destinoDoItem, marcaCumpridos, marcaFeita,
  planoDoDia, planoVazio, proximaPorFazer, tarefaDoTema, temaDaChave, tiraItem, MAX_PLANO, QUESTOES_POR_TEMA, REV,
} from '../logica/planoEstudos';
import { inscricaoDe, siteCurto } from '../dados/inscricaoProvas';
import { linhaFlashcards } from '../ui/inicio/FlashcardsInicio';
import { mesclaEstados } from '../estado/mescla';
import { DIA, iniDia } from '../logica/revisao';
import { estadoMateriaVazio, estadoVazio, type Estado, type EstadoMateria } from '../estado/tipos';
import type { MateriaId } from '../dados/tipos';

const AGORA = new Date(2026, 11, 24, 10, 0, 0).getTime();
type Q = { id: string; sub: string; modulo: string; escola: string; dif: number; degrau: number; rg?: string };
const q = (id: string, sub: string, escola = 'Unesp'): Q => ({ id, sub, modulo: sub.split('.')[0], escola, dif: 3, degrau: 1 });
function materia(id: MateriaId, qs: Q[]) {
  const porSub = new Map<string, Q[]>();
  for (const x of qs) porSub.set(x.sub, [...(porSub.get(x.sub) || []), x]);
  return { id, banco: qs, porSub };
}
function responde(s: EstadoMateria, id: string, ok: boolean, ts = AGORA) {
  s.q[id] = { ...(s.q[id] || {}), tent: [...(s.q[id]?.tent || []), { letra: 'A', ok, ts, seg: 60 }] } as EstadoMateria['q'][string];
}

describe('clique no ano do cartão da prova', () => {
  const edicoes = [{ id: 'unesp-2026-1', ano: '2026' }, { id: 'unesp-2026-2', ano: '2026' }, { id: 'unesp-2025', ano: '2025' }];
  it('ano com uma prova abre a prova', () => expect(destinoDoAno('unesp', '2025', edicoes)).toBe('/simulados/prova/unesp-2025'));
  it('ano com mais de uma prova abre Simulados já na prova e no ano', () => expect(destinoDoAno('unesp', '2026', edicoes)).toBe('/simulados?prova=unesp&ano=2026'));
  it('ano sem prova cadastrada também cai em Simulados, nunca numa rota que não existe', () => expect(destinoDoAno('unesp', '2019', edicoes)).toBe('/simulados?prova=unesp&ano=2019'));
});

describe('plano de estudos: o que entra e o que sai', () => {
  it('a chave do tema vai e volta', () => {
    expect(temaDaChave(chaveTema('mat', 'M01'))).toEqual({ m: 'mat', mod: 'M01' });
    expect(temaDaChave(REV)).toBeNull();
    expect(temaDaChave('xx|M01')).toBeNull();
  });
  it('entra, sai e para de aceitar no limite', () => {
    let p = planoVazio(AGORA);
    for (let k = 0; k < MAX_PLANO; k++) {
      const r = alternaItem(p, chaveTema('mat', 'M0' + k), { t: AGORA, n: 10 });
      expect(r.r).toBe('entrou');
      p = r.plano;
    }
    expect(p.itens).toHaveLength(MAX_PLANO);
    const cheio = alternaItem(p, REV);
    expect(cheio.r).toBe('cheio');
    expect(cheio.plano.itens).toHaveLength(MAX_PLANO);
    const saiu = alternaItem(p, chaveTema('mat', 'M00'));
    expect(saiu.r).toBe('saiu');
    expect(saiu.plano.itens).not.toContain('mat|M00');
    expect(saiu.plano.marcos?.['mat|M00']).toBeUndefined();
  });
  it('tirar um item tira também a marcação de feito', () => {
    let p = alternaItem(planoVazio(AGORA), REV, { t: AGORA, n: 5 }).plano;
    p = marcaFeita(p, REV, true);
    expect(p.feitas).toEqual([REV]);
    p = tiraItem(p, REV);
    expect(p).toMatchObject({ itens: [], feitas: [] });
  });
  it('o plano é do dia: no dia seguinte começa vazio; o guardado estragado não quebra', () => {
    const p = alternaItem(planoVazio(AGORA), REV, { t: AGORA, n: 5 }).plano;
    expect(planoDoDia(p, AGORA + 60_000).itens).toEqual([REV]);
    expect(planoDoDia(p, AGORA + DIA).itens).toEqual([]);
    expect(planoDoDia(null, AGORA)).toEqual(planoVazio(AGORA));
    const torto = { dia: iniDia(AGORA), itens: [REV, REV, 7, 'mat|M01', 'a', 'b', 'c'], feitas: ['nao-esta', REV] } as unknown as Parameters<typeof planoDoDia>[0];
    const limpo = planoDoDia(torto, AGORA);
    expect(limpo.itens.length).toBeLessThanOrEqual(MAX_PLANO);
    expect(new Set(limpo.itens).size).toBe(limpo.itens.length);
    expect(limpo.feitas.every((k) => limpo.itens.includes(k))).toBe(true);
  });
  it('a próxima tarefa por fazer pula as feitas e dá a volta', () => {
    let p = planoVazio(AGORA);
    for (const k of ['mat|M01', REV, 'fis|F11']) p = alternaItem(p, k, { t: AGORA, n: 10 }).plano;
    p = marcaFeita(p, REV, true);
    expect(proximaPorFazer(p, 0)).toBe(2);
    expect(proximaPorFazer(p, 2)).toBe(0);
    p = marcaFeita(marcaFeita(p, 'mat|M01', true), 'fis|F11', true);
    expect(proximaPorFazer(p, 0)).toBe(-1);
  });
});

describe('plano de estudos: marca sozinho quando o aluno responde as questões do dia', () => {
  const base = () => alternaItem(alternaItem(planoVazio(AGORA), 'mat|M01', { t: AGORA, n: 10 }).plano, REV, { t: AGORA, n: 4 }).plano;
  it('tema: só com todas as questões da sessão respondidas depois de entrar no plano', () => {
    expect(cumpriuSozinho(base(), 'mat|M01', { respondidas: 9 })).toBe(false);
    expect(cumpriuSozinho(base(), 'mat|M01', { respondidas: 10 })).toBe(true);
  });
  it('revisão: quando a sessão de hoje zera', () => {
    expect(cumpriuSozinho(base(), REV, { restam: 1 })).toBe(false);
    expect(cumpriuSozinho(base(), REV, { restam: 0 })).toBe(true);
  });
  it('marca uma vez só: o aluno que desmarca à mão não é remarcado', () => {
    let p = marcaCumpridos(base(), ['mat|M01']);
    expect(p.feitas).toEqual(['mat|M01']);
    expect(cumpriuSozinho(p, 'mat|M01', { respondidas: 12 })).toBe(false);
    p = marcaFeita(p, 'mat|M01', false);
    expect(p.feitas).toEqual([]);
    expect(cumpriuSozinho(p, 'mat|M01', { respondidas: 12 })).toBe(false);
  });
  it('item sem sessão (revisão que entrou sem nada para hoje) não se marca sozinho', () => {
    const p = alternaItem(planoVazio(AGORA), REV, { t: AGORA, n: 0 }).plano;
    expect(cumpriuSozinho(p, REV, { restam: 0 })).toBe(false);
  });
});

describe('plano de estudos: a tarefa de um tema e o destino de cada item', () => {
  const qs = Array.from({ length: 14 }, (_, i) => q('m' + i, i < 8 ? 'M01.1' : 'M01.2'));
  const mat = materia('mat', qs);
  const de = (sub: string) => mat.porSub.get(sub) || [];
  it('abre a primeira questão do tema que o aluno não fez; a sessão tem até 10', () => {
    const s = estadoMateriaVazio();
    responde(s, 'm0', true, AGORA - DIA);
    responde(s, 'm1', false, AGORA - DIA);
    const t = tarefaDoTema(['M01.1', 'M01.2'], de, s, null, 180);
    expect(t.destino).toBe('m2');
    expect(t.porFazer).toBe(12);
    expect(t.questoes).toBe(QUESTOES_POR_TEMA);
    expect(t.minutos).toBe(30);
  });
  it('com o tema no plano, mostra o que falta da sessão e conta o que foi respondido depois de entrar', () => {
    const s = estadoMateriaVazio();
    responde(s, 'm0', true, AGORA - DIA); // antes de entrar no plano: não conta
    for (const id of ['m1', 'm2', 'm3']) responde(s, id, true, AGORA + 1000);
    const t = tarefaDoTema(['M01.1', 'M01.2'], de, s, null, 180, { t: AGORA, n: 10 });
    expect(t.respondidas).toBe(3);
    expect(t.questoes).toBe(7);
    expect(t.destino).toBe('m4');
  });
  it('tema todo feito: reabre a primeira questão (nunca fica sem destino)', () => {
    const s = estadoMateriaVazio();
    for (const x of qs) responde(s, x.id, true, AGORA - DIA);
    const t = tarefaDoTema(['M01.1', 'M01.2'], de, s, null, 180);
    expect(t.porFazer).toBe(0);
    expect(t.destino).toBe('m0');
    // e o botão sabe quais respostas da visita esquecer, para nenhuma abrir já corrigida (31/12/2026)
    expect(t.refaz).toEqual(qs.map((x) => x.id));
  });
  it('destinos: tema abre a questão na escada; sem questão, a tela do tema; revisão segue o bloco do Início', () => {
    expect(destinoDoItem('mat|M01', { revisao: '/revisao', destinoTema: 'm2' })).toBe('/m/mat/q/m2?ctx=escada');
    expect(destinoDoItem('mat|M01', { revisao: '/revisao', destinoTema: null })).toBe('/m/mat/tema/M01');
    expect(destinoDoItem(REV, { revisao: '/inicio/revisar?seguir=', destinoTema: null })).toBe('/inicio/revisar?seguir=');
    expect(destinoDaRevisao(5, 12)).toBe('/inicio/revisar?seguir=&n=5');
    expect(destinoDaRevisao(5, 5)).toBe('/inicio/revisar?seguir=');
    expect(destinoDaRevisao(0, 7)).toBe('/inicio/revisar?seguir=');
    expect(destinoDaRevisao(0, 0)).toBe('/revisao');
  });
  it('busca de assunto acha tema e conteúdo, sem acento, e respeita o máximo', () => {
    const ms = [{ id: 'mat' as MateriaId, nome: 'Matemática', temas: [{ id: 'M01', nome: 'Fundamentos', subs: ['Porcentagem', 'Razão e proporção'] }, { id: 'M02', nome: 'Funções', subs: ['Função afim'] }] }];
    expect(buscaTemas('funcoes', ms).map((x) => x.k)).toContain('mat|M02');
    expect(buscaTemas('porcentagem', ms)[0]).toMatchObject({ k: 'mat|M01', materia: 'Matemática' });
    expect(buscaTemas('fu', ms, 1)).toHaveLength(1);
    expect(buscaTemas('f', ms)).toEqual([]); // com menos de 2 letras, nada
    expect(buscaTemas('   ', ms)).toEqual([]);
    expect(buscaTemas('zzzz', ms)).toEqual([]);
  });
});

describe('Continue de onde parou (índice leve)', () => {
  const mat = materia('mat', [q('a', 'M01.1'), q('b', 'M01.1'), q('c', 'M01.1')]);
  const bio = materia('bio', [q('x', 'B02.3'), q('y', 'B02.3')]);
  it('sem nenhuma resposta não tem onde continuar', () => expect(ondeParouLeve([mat, bio], estadoVazio(), (l) => l)).toBeNull());
  it('vai para a próxima por fazer do conteúdo da última resposta', () => {
    const e = estadoVazio();
    e.materias.mat = estadoMateriaVazio(); e.materias.bio = estadoMateriaVazio();
    responde(e.materias.mat!, 'a', true, AGORA - 5000);
    responde(e.materias.bio!, 'x', false, AGORA);
    expect(ondeParouLeve([mat, bio], e, (l) => l)).toEqual({ m: 'bio', sub: 'B02.3', modulo: 'B02', prox: 'y', posicao: 2, total: 2 });
  });
  it('questão que saiu do site é pulada', () => {
    const e = estadoVazio();
    e.materias.mat = estadoMateriaVazio();
    responde(e.materias.mat!, 'a', true, AGORA - 5000);
    responde(e.materias.mat!, 'sumiu', true, AGORA);
    expect(ondeParouLeve([mat], e, (l) => l)).toMatchObject({ m: 'mat', prox: 'b' });
  });
  it('conteúdo todo feito: segue na ordem, sem reabrir a que acabou de ser respondida', () => {
    const e = estadoVazio();
    e.materias.bio = estadoMateriaVazio();
    responde(e.materias.bio!, 'x', true, AGORA - 5000);
    expect(ondeParouLeve([bio], e, (l) => l)!.refaz).toBeUndefined();
    responde(e.materias.bio!, 'y', false, AGORA);
    // a seguinte à última, sem esquecer nada; respondida nesta visita, ela não volta; com todas respondidas na visita, recomeça da primeira
    const x = ondeParouLeve([bio], e, (l) => l)!;
    expect([x.prox, x.posicao, x.refaz]).toEqual(['x', 1, undefined]);
    expect(ondeParouLeve([bio], e, (l) => l, (id) => id === 'x')).toMatchObject({ prox: 'y' });
    expect(ondeParouLeve([bio], e, (l) => l, () => true)).toMatchObject({ prox: 'x', refaz: ['x', 'y'] });
  });
});

describe('Sua preparação', () => {
  // Matemática: 3 temas (M01 com 30 questões da prova, M02 com 15, M03 com 5); Biologia: 1 tema
  const mat = materia('mat', [
    ...Array.from({ length: 30 }, (_, i) => q('m1-' + i, 'M01.1')),
    ...Array.from({ length: 15 }, (_, i) => q('m2-' + i, 'M02.1')),
    ...Array.from({ length: 5 }, (_, i) => q('m3-' + i, 'M03.1')),
  ]);
  const bio = materia('bio', Array.from({ length: 25 }, (_, i) => q('b1-' + i, 'B01.1')));
  const daProva = (x: { escola: string }) => x.escola === 'Unesp';
  it('conta os temas que juntam a maior parte das questões da prova', () => {
    const p = preparacao([mat, bio], estadoVazio(), daProva, (l) => l);
    expect(p.daProva).toBe(true);
    const pm = p.materias.find((x) => x.m === 'mat')!;
    // 30 + 15 = 45 de 50 = 90% >= 80%: M01 e M02 entram, M03 fica de fora
    expect(FATIA_QUE_MAIS_CAI).toBe(0.8);
    expect(pm.temas).toBe(2);
    expect(p.temas).toBe(3);
    expect(p.treinados).toBe(0);
    expect(p.comProgresso).toBe(false);
    expect(p.faltas[0].m).toBe('mat'); // sem progresso: a matéria com mais temas vem primeiro
  });
  it('tema treinado: pelo menos 5 respondidas e 60% de acerto na última tentativa', () => {
    expect([TREINADO_MIN, TREINADO_ACERTO]).toEqual([5, 0.6]);
    const e = estadoVazio();
    e.materias.mat = estadoMateriaVazio();
    for (let i = 0; i < 5; i++) responde(e.materias.mat!, 'm1-' + i, i < 3); // 3 de 5 = 60%
    for (let i = 0; i < 5; i++) responde(e.materias.mat!, 'm2-' + i, i < 2); // 2 de 5 = 40%
    const p = preparacao([mat, bio], e, daProva, (l) => l);
    expect(p.materias.find((x) => x.m === 'mat')!.treinados).toBe(1);
    expect(p.treinados).toBe(1);
    expect(p.comProgresso).toBe(true);
    // 4 respondidas não bastam, mesmo com 100%
    const e2 = estadoVazio();
    e2.materias.mat = estadoMateriaVazio();
    for (let i = 0; i < 4; i++) responde(e2.materias.mat!, 'm1-' + i, true);
    expect(preparacao([mat, bio], e2, daProva, (l) => l).treinados).toBe(0);
  });
  it('prova com poucas questões no banco (ou nenhuma prova): vale o banco da região do aluno', () => {
    const pouca = (x: { id: string }) => x.id === 'm1-0';
    expect(MIN_QUESTOES_DA_PROVA).toBe(20);
    expect(preparacao([mat, bio], estadoVazio(), pouca, (l) => l).daProva).toBe(false);
    const sem = preparacao([mat, bio], estadoVazio(), null, (l) => l);
    expect(sem.daProva).toBe(false);
    expect(sem.temas).toBeGreaterThan(0);
  });
  it('nunca mostra mais de 3 matérias para treinar, e só as que têm tema faltando', () => {
    const p = preparacao([mat, bio], estadoVazio(), daProva, (l) => l);
    expect(p.faltas.length).toBeLessThanOrEqual(3);
    expect(p.faltas.every((f) => f.temas - f.treinados > 0)).toBe(true);
  });
});

describe('Meus resultados e Meta da semana', () => {
  const s = (ts: number, acertos: number, total = 100, titulo = 'Unesp 2025') => ({ ts, titulo, acertos, total });
  it('mostra os 3 últimos, do mais antigo ao mais novo, e marca a maior nota', () => {
    const r = resultadosDaPista([s(4, 68), s(1, 50), s(3, 75), s(2, 61)]);
    expect(r.bandeiras.map((b) => b.n)).toEqual([61, 75, 68]);
    expect(r.bandeiras.map((b) => b.melhor)).toEqual([false, true, false]);
    expect(r.total).toBe(4);
    expect(r.dif).toBe(18); // 68 agora, 50 no primeiro de todos
  });
  it('um resultado só não tem "melhor" nem comparação; simulado sem questões fica de fora', () => {
    const r = resultadosDaPista([s(1, 40), s(2, 0, 0)]);
    expect(r.bandeiras).toHaveLength(1);
    expect(r.bandeiras[0].melhor).toBe(false);
    expect(r.dif).toBe(0);
    expect(resultadosDaPista([])).toEqual({ bandeiras: [], dif: 0, total: 0 });
  });
  it('meta: o que falta dividido pelos dias que restam até domingo, hoje incluído', () => {
    expect(ritmoDaMeta(150, 0, 0)).toEqual({ falta: 150, porDia: 22, diasRestantes: 7 });
    expect(ritmoDaMeta(150, 0, 3)).toEqual({ falta: 150, porDia: 38, diasRestantes: 4 });
    expect(ritmoDaMeta(150, 140, 6)).toEqual({ falta: 10, porDia: 10, diasRestantes: 1 });
    expect(ritmoDaMeta(100, 130, 2).falta).toBe(0);
  });
  it('meta com dias de estudo escolhidos: só eles dividem o que falta', () => {
    const util = [0, 1, 2, 3, 4];
    expect(ritmoDaMeta(150, 0, 0, util)).toEqual({ falta: 150, porDia: 30, diasRestantes: 5 });
    expect(ritmoDaMeta(150, 60, 2, util)).toEqual({ falta: 90, porDia: 30, diasRestantes: 3 });
    expect(ritmoDaMeta(150, 100, 2, [1, 4])).toEqual({ falta: 50, porDia: 50, diasRestantes: 1 });
    expect(ritmoDaMeta(150, 140, 5, util)).toEqual({ falta: 10, porDia: 0, diasRestantes: 0 });   // acabaram os dias de estudo da semana
  });
});

describe('linha do cartão de flashcards', () => {
  it('quem nunca respondeu um cartão é convidado a conhecer', () => expect(linhaFlashcards({ vencidos: 0, novos: 540, jaUsou: false })).toBe('Conhecer os cartões'));
  it('com cartão vencido, mostra quantos voltaram', () => expect(linhaFlashcards({ vencidos: 7, novos: 500, jaUsou: true })).toBe('7 para revisar hoje'));
  it('sem vencido, mostra a rodada de novos (até 20), nunca o total do banco', () => {
    expect(linhaFlashcards({ vencidos: 0, novos: 540, jaUsou: true })).toBe('20 cartões novos para hoje');
    expect(linhaFlashcards({ vencidos: 0, novos: 1, jaUsou: true })).toBe('1 cartão novo para hoje');
  });
  it('sem nada para hoje', () => expect(linhaFlashcards({ vencidos: 0, novos: 0, jaUsou: true })).toBe('Tudo em dia por hoje'));
});

describe('inscrição da prova', () => {
  it('prova conferida mostra o site e por onde é a inscrição', () => {
    expect(inscricaoDe('unesp')).toEqual({ site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' });
    expect(inscricaoDe('enem')!.url).toMatch(/^https:\/\//);
  });
  it('prova que não existe não tem link', () => expect(inscricaoDe('nao-existe')).toBeNull());
  it('o endereço curto tira o protocolo, o www e o caminho', () => expect(siteCurto('https://www.exemplo.br/vestibular/2026')).toBe('exemplo.br'));
});

describe('plano de estudos na junção do aparelho com a nuvem (princípio 7)', () => {
  const com = (plano: Estado['planoEstudos'], mexidoEm: number): Estado => ({ ...estadoVazio(), planoEstudos: plano, mexidoEm });
  const hoje = alternaItem(planoVazio(AGORA), 'mat|M01', { t: AGORA, n: 10 }).plano;
  const ontem = alternaItem(planoVazio(AGORA - DIA), REV, { t: AGORA - DIA, n: 3 }).plano;
  it('fica o plano do dia mais novo, de qualquer lado', () => {
    expect(mesclaEstados(com(ontem, 5), com(hoje, 1)).planoEstudos).toEqual(hoje);
    expect(mesclaEstados(com(hoje, 1), com(ontem, 5)).planoEstudos).toEqual(hoje);
  });
  it('plano só de um lado não se perde', () => {
    expect(mesclaEstados(com(undefined, 5), com(hoje, 1)).planoEstudos).toEqual(hoje);
    expect(mesclaEstados(com(hoje, 5), null).planoEstudos).toEqual(hoje);
  });
  it('sem plano dos dois lados o campo não é criado (estado antigo continua igual)', () => {
    expect('planoEstudos' in mesclaEstados(estadoVazio(), estadoVazio())).toBe(false);
  });
});
