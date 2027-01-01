/**
 * Revisão em livro (Matemática; folhas organizadas aprovadas pelo dono em 22/12/2026): a lição (paradas, grupos e Confira), a
 * busca por palavra inteira, o progresso do aluno (campo opcional do estado, sem mudar nada do que existia) e as outras
 * matérias na tela de antes. O texto e os dados das folhas são conferidos em folha.test.ts.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  abreParada, abreTopico, achaParadas, achaTok, achaTopicos, apagaMarca, chaveFicha, chaveMarca, contaLidas, fichasVespera, levaVespera, marcaLida,
  marcaParada, marcaTrecho, mesclaLivro, normalizaLivro, palavrasInteiras, paradaDaPagina, PALPITE_MAX, proximaParada, realca, refazConfira,
  respondeConfira, paginaParada, restauraLicao, rotaLivro, rotaSumario, spreadsDaLicao, temLivro, temProgresso, tokens, tokensCertos, topicoInicial, totalMarcas,
  trechosMarcados, validaLicao, vistaDaLicao, vocabularioDaLicao, vocabularioDosCapitulos, zeraLicao, type BlocoLicao, type Licao, type ProgressoLivro,
} from '../logica/revisaoLivro';
import { camposDaFolha, paragrafosDaFolha, textoFolha } from '../logica/folha';
import { agrupaPorCapitulo, type RevisaoGeral } from '../logica/revisaoGeral';
import { FIGURAS_VIVAS } from '../ui/revisao-livro/folha/figura';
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
/** as páginas do tópico como a conversão as publica (títulos das folhas + termos só da página) */
const pagsDe = (id: string, extras: Record<string, string[]> = {}) => {
  const f = join(REV, 'mat/folhas', id + '.json');
  return existsSync(f) ? ler<{ folhas: { titulo: string }[] }>(f).folhas.map((x, i) => ({ t: x.titulo, ...(extras[i + 1] ? { b: extras[i + 1] } : {}) })) : undefined;
};

/** troca os parágrafos de uma parada (o último é o do "Cuidado") */
const poe = (b: BlocoLicao, ts: string[]) => { b.ideia = ts.slice(0, -1); delete b.porque; delete b.mais; b.cuidado = ts[ts.length - 1]; };

describe('formato da lição (docs/revisao/FORMATO-LICAO.md)', () => {
  it('a lição do ciclo trigonométrico: 11 paradas em 3 grupos e 6 perguntas; os ids e os lugares de antes não mudaram', () => {
    expect(M104.blocos.map((b) => b.id)).toEqual(['porque', 'radiano', 'arco', 'ciclo', 'sencos', 'sinais', 'notaveis', 'reducao', 'inverso', 'congruos', 'fundamental']);
    expect(M104.grupos.map((g) => g.paradas.length)).toEqual([3, 4, 4]);
    expect(M104.confira).toHaveLength(6);
    // 1 000° (2) e cos x = −1/2 (3) já estavam no site; 0 e 1 eram de perguntas que saíram e não voltam a ser usados
    expect(M104.confira.map((q) => [q.bloco, q.lugar])).toEqual([['radiano', 4], ['reducao', 5], ['inverso', 3], ['congruos', 2], ['arco', 6], ['fundamental', 7]]);
  });
  it('toda lição é válida: as partes de cada folha, os grupos e o Confira com uma certa só', () => {
    for (const { m, arq, l } of LICOES) {
      expect(validaLicao(l, FIGURAS_VIVAS), `${m}/${arq}`).toEqual([]);
      expect(l.id + '.json', `${m}/${arq}`).toBe(arq);
      expect(l.materia).toBe(m);
      // o id da lição é o de um tópico da revisão geral da matéria (é a chave do progresso), e os vizinhos existem
      const ids = ler<RevisaoGeral>(join(REV, m, 'geral.json')).topicos.map((t) => t.id);
      expect(ids, `${m}/${arq}`).toContain(l.id);
      for (const x of [...(l.antes || []), ...(l.depois || [])]) expect(ids, x.id).toContain(x.id);
    }
  });
  it('a validação pega o que está errado', () => {
    const muda = (f: (l: Licao) => void) => { const l: Licao = JSON.parse(JSON.stringify(M104)); f(l); return validaLicao(l, FIGURAS_VIVAS).join(' | '); };
    expect(muda((l) => { l.blocos[1].id = 'porque'; })).toContain('id repetido');
    expect(muda((l) => { l.blocos[2].ideia = []; })).toContain('"ideia"');
    expect(muda((l) => { l.blocos[0].fig = { tipo: 'foto' }; })).toContain('não existe');
    expect(muda((l) => { l.grupos[0].paradas.reverse(); })).toContain('grupos');
    expect(muda((l) => { l.confira[0].certa = 9; })).toContain('"certa"');
    expect(muda((l) => { l.confira[0].alts[0] = l.confira[0].alts[1]; })).toContain('repetidas');
    expect(muda((l) => { l.confira[0].bloco = 'x'; })).toContain('não é o id de uma parada');
    expect(muda((l) => { l.confira[0].lugar = 2; })).toContain('"lugar" repetido');
  });
  it('páginas duplas e endereços', () => {
    expect(spreadsDaLicao(M104).map((x) => x.id)).toEqual(['mapa', ...M104.blocos.map((_, i) => 's' + (i + 1)), 'confira', 'vespera']);
    expect(rotaLivro('mat', 'M10.4', { p: 'mapa' })).toBe('/m/mat/geral/M10.4');
    expect(rotaLivro('mat', 'M10.4', { p: 's2' })).toBe('/m/mat/geral/M10.4?p=s2');
    expect(rotaLivro('mat', 'M10.4', { duvida: true })).toBe('/m/mat/geral/M10.4?duvida=1');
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
      const campos = [a.b.pergunta, ...camposDaFolha(a.b)].map(textoFolha).join(' ');
      expect(/(^|[^a-zà-ú0-9])seno/i.test(campos), a.b.id).toBe(true);
    }
    // a parada "Grau e radiano" fala de radiano e não tem a palavra seno
    expect(ach.map((a) => a.b.id)).not.toContain('radiano');
    expect(achaParadas(M104, tokens('radiano')).map((a) => a.b.id)).toContain('radiano');
    expect(achaParadas(M104, [])).toEqual([]);
  });
  it('palavra escrita errada vale pela mais parecida do livro ou da lição aberta (30/12/2026: "bascara" não achava nada)', () => {
    const vocs = [vocabularioDosCapitulos(caps), vocabularioDaLicao(M104)];
    const certos = (q: string) => tokensCertos(tokens(q), vocs);
    expect(achaTopicos(caps, tokens('bascara'))).toEqual([]);
    expect(achaTopicos(caps, certos('bascara')).map((x) => x.t.id)).toContain('M04.2');
    expect(certos('Teorema de Pitagoraz')).toEqual(['teorema', 'de', 'pitagoras']);
    // só da lição: "pêndulo" não está em título nenhum
    expect(achaParadas(M104, certos('pêmdulo')).map((a) => a.b.id)).toContain('arco');
    // a que existe não muda, nem a que existe em outro lugar do site (busca do topo)
    expect(certos('seno radiano 150')).toEqual(['seno', 'radiano', '150']);
    expect(tokensCertos(['bascara'], vocs, () => false)).toEqual(['bascara']);
  });
  it('mostra o trecho onde a palavra está', () => {
    const a = achaParadas(M104, tokens('pêndulo'))[0];
    expect(a.b.id).toBe('arco');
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
  it('acha a página do assunto e abre nela; o nome do tópico (ou outro nome dele) abre do começo', () => {
    const topicos = geralMat.topicos.map((t) => ({ ...t, pags: pagsDe(t.id, (t as { busca_paginas?: Record<string, string[]> }).busca_paginas) }));
    const comPags = agrupaPorCapitulo(topicos);
    const primeiro = (q: string) => { const r = achaTopicos(comPags, tokens(q)).sort((a, b) => b.peso - a.peso)[0]; return r && `${r.t.id}${r.pag ? '#' + (r.pag + 1) : ''}`; };
    // o título inteiro de cada página, escrito na busca, traz em primeiro lugar uma página com esse título (ou o tópico que
    // tem esse nome, do começo): 32 dos 279 títulos abriam outra página até 27/12/2026
    const q = (s: string) => tokens(s).join(' '), errados: string[] = [];
    for (const t of topicos) t.pags?.forEach((p, i) => {
      const r = achaTopicos(comPags, tokens(p.t)).sort((a, b) => b.peso - a.peso || a.ci - b.ci)[0];
      if (!r || !(q(r.t.titulo) === q(p.t) || q((r.t as typeof t).pags?.[r.pag]?.t || r.t.titulo) === q(p.t))) errados.push(`${t.id} p.${i + 1} ${p.t} => ${r?.t.id} p.${(r?.pag ?? 0) + 1}`);
      p.b?.forEach((b) => expect(achaTopicos(comPags, tokens(b)).some((x) => x.t.id === t.id && x.pag === i), `${t.id} página ${i + 1}: ${b}`).toBe(true));
    });
    expect(errados).toEqual([]);
    expect(['chuva', 'custo e receita', 'sombra', 'algarismos romanos', 'engrenagens'].map(primeiro)).toEqual(['M11.6#3', 'M05.3#4', 'M09.3', 'M17.2#2', 'M02.4#3']);
    expect(['PA', 'PG', 'reta', 'log', 'inequação', 'equação do 1º grau', 'equação do 2.º grau'].map(primeiro)).toEqual(['M07.1', 'M07.2', 'M12.2', 'M06.3', 'M04.4', 'M04.1', 'M04.2']);
    expect([paradaDaPagina(0), paradaDaPagina(2)]).toEqual([{}, { p: '3' }]);
    expect(rotaLivro('mat', 'M11.6', paradaDaPagina(2))).toBe('/m/mat/geral/M11.6?p=3');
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
    expect(proximaParada(vistaDaLicao(p, M104), M104)).toBe(11); // tudo lido: a chegada
    expect(contaLidas(vistaDaLicao(p, M104), M104)).toBe(11);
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
    let p = respondeConfira(undefined, T, 8, 4, 1, 10);
    p = respondeConfira(p, T, 8, 4, 3, 11);
    p = respondeConfira(p, T, 8, 3, 0, 12);
    p = marcaParada(p, T, 'porque', 'ok', 13);
    expect(vistaDaLicao(p, M104).quiz).toEqual([1, null, 0, null, null, null]);
    p = refazConfira(p, T, 8, 20);
    const v = vistaDaLicao(p, M104);
    expect(v.quiz).toEqual([null, null, null, null, null, null]);
    expect(v.est.porque).toBe('ok');
  });
  it('a vista ignora o que não existe mais na lição, sem apagar nada do que está salvo', () => {
    const p: ProgressoLivro = { t: { [T]: { est: { porque: { e: 'ok', ts: 1 }, 'parada-antiga': { e: 'ok', ts: 1 } }, parei: { id: 'parada-antiga', ts: 2 }, quiz: { r: [2, 1, 3, 9, null, 0], ts: 3 } } } };
    const v = vistaDaLicao(p, M104);
    expect(v.est).toEqual({ porque: 'ok' });
    expect(v.parei).toBeNull();
    // 2 e 1 são respostas de perguntas que saíram; 9 não é alternativa; 3 (a D de 1 000°) e 0 (a A de cos 330°) aparecem no lugar certo
    expect(v.quiz).toEqual([null, 0, null, 3, null, null]);
    expect(p.t[T].est!['parada-antiga']).toBeTruthy();
    // responder outra pergunta não apaga as respostas antigas
    expect(respondeConfira(p, T, 8, 6, 1, 4).t[T].quiz!.r).toEqual([2, 1, 3, 9, null, 0, 1, null]);
  });
  it('zerar o progresso do capítulo tem volta (Desfazer) e não apaga marca-texto nem palpite', () => {
    let p = marcaParada(undefined, T, 'porque', 'ok', 10);
    p = abreParada(p, T, 'radiano', 11);
    p = respondeConfira(p, T, 8, 4, 1, 12);
    p = { ...p, t: { ...p.t, [T]: { ...p.t[T], palpites: { porque: { t: 'é um giro', ts: 13 } } } } };
    p = marcaTrecho(p, T, 'porque', 0, textoFolha(paragrafosDaFolha(M104.blocos[0])[0]), 3, 12, 14);
    const antes = p.t[T];
    const z = zeraLicao(p, T, 50);
    const vz = vistaDaLicao(z, M104);
    expect(vz.est).toEqual({});
    expect(vz.parei).toBeNull();
    expect(vz.quiz).toEqual([null, null, null, null, null, null]);
    expect(z.t[T].palpites).toEqual({ porque: { t: 'é um giro', ts: 13 } });
    expect(totalMarcas(vz)).toBe(1);
    const r = restauraLicao(z, T, antes, 60);
    const vr = vistaDaLicao(r, M104);
    expect(vr.est).toEqual({ porque: 'ok' });
    expect(vr.parei).toBe('radiano');
    expect(vr.quiz).toEqual([1, null, null, null, null, null]);
    // o que volta vale depois do zerar também quando os dois aparelhos se juntam
    expect(vistaDaLicao(mesclaLivro(r, z), M104).est).toEqual({ porque: 'ok' });
  });
  it('juntar dois aparelhos: por parada fica a mudança mais recente e nada some', () => {
    const a = marcaParada(marcaParada(undefined, T, 'porque', 'ok', 10), T, 'radiano', 'dep', 30);
    const b = respondeConfira(marcaParada(abreParada(undefined, T, 'arco', 40), T, 'radiano', 'ok', 20), T, 8, 5, 2, 41);
    const j = mesclaLivro(a, b);
    const v = vistaDaLicao(j, M104);
    expect(v.est).toEqual({ porque: 'ok', radiano: 'dep' }); // dep (30) é mais recente que ok (20)
    expect(v.parei).toBe('arco');
    expect(v.quiz).toEqual([null, 2, null, null, null, null]);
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
  it('ao entrar no livro: o último tópico aberto, senão o primeiro na ordem de estudo, senão o sumário', () => {
    const ids = geralMat.topicos.map((t) => t.id);
    expect(topicoInicial(undefined, ids)).toBe('M01.1');
    expect(topicoInicial({ t: {}, ult: { id: 'M10.4', ts: 1 } }, ids)).toBe('M10.4');
    expect(topicoInicial({ t: {}, ult: { id: 'apagado', ts: 1 } }, ids)).toBe('M01.1');
    expect(topicoInicial(undefined, [])).toBeNull();
  });
  it('"Continuar" abre na página dupla (ou na parada da lição) em que o aluno parou', () => {
    const p2 = abreParada(undefined, 'M07.2', 'p2');
    expect(rotaLivro('mat', 'M07.2', paginaParada(p2, 'M07.2'))).toBe('/m/mat/geral/M07.2?p=2');
    expect(paginaParada(abreParada(p2, 'M07.2', 'p1'), 'M07.2')).toEqual({});
    expect(paginaParada(p2, 'M07.1')).toEqual({});
    expect(paginaParada(undefined, 'M07.2')).toEqual({});
    expect(paginaParada(abreParada(undefined, 'M10.4', 'b5'), 'M10.4', ['b1', 'b5'])).toEqual({ p: 's2' });
  });
});

describe('marca-texto do aluno e palpite (extras aprovados em 13/12/2026)', () => {
  const T = 'M10.4', par = textoFolha(paragrafosDaFolha(M104.blocos[1])[1]); // "1 radiano é o ângulo que pega um arco …"
  it('a marca pega palavras inteiras e ignora o espaço das pontas', () => {
    expect(palavrasInteiras('Para converter, use sempre', 6, 10)).toEqual([5, 14]); // "onve" -> "converter"
    expect(palavrasInteiras('Para converter, use sempre', 4, 15)).toEqual([5, 15]); // " converter," -> "converter,"
    expect(palavrasInteiras('sen 150° é positivo', 4, 6)).toEqual([4, 8]); // "15" -> "150°"
    expect(palavrasInteiras('a b', 1, 2)).toBeNull();
    expect(palavrasInteiras('abc', 2, 2)).toBeNull();
  });
  it('marcar, juntar marcas que se tocam e apagar uma', () => {
    let p = marcaTrecho(undefined, T, 'radiano', 1, par, 3, 8, 10);
    expect(p.t[T].marcas![chaveMarca('radiano', 1)].f).toEqual([[2, 9, 'radiano']]);
    p = marcaTrecho(p, T, 'radiano', 1, par, 7, 22, 11); // toca a primeira: vira uma só
    const f = p.t[T].marcas!['radiano:1'].f;
    expect(f).toHaveLength(1);
    expect(f[0][2]).toBe(par.slice(f[0][0], f[0][1]));
    p = marcaTrecho(p, T, 'radiano', 1, par, par.length - 6, par.length, 12);
    expect(p.t[T].marcas!['radiano:1'].f).toHaveLength(2);
    const v = vistaDaLicao(p, M104);
    expect(totalMarcas(v)).toBe(2);
    expect(trechosMarcados(v, M104.blocos[1]).map((x) => x.pi)).toEqual([1, 1]);
    expect(trechosMarcados(v, M104.blocos[0])).toEqual([]);
    p = apagaMarca(p, T, 'radiano', 1, 0, 13);
    expect(totalMarcas(vistaDaLicao(p, M104))).toBe(1);
  });
  it('o passo que estava salvo na parada (até 22/12/2026) continua guardado', () => {
    const p: ProgressoLivro = { t: { [T]: { parei: { id: 'radiano', ts: 11, p: 3 } } } };
    expect(normalizaLivro(p)).toEqual(p);
    expect(vistaDaLicao(p, M104).parei).toBe('radiano');
  });
  it('se o texto da lição mudar, a marca acompanha o trecho ou deixa de aparecer (o que está salvo fica)', () => {
    const p = marcaTrecho(undefined, T, 'radiano', 1, par, 2, 20, 10);
    const mudada: Licao = JSON.parse(JSON.stringify(M104));
    poe(mudada.blocos[1], ['Um texto novo.', 'Atenção: ' + paragrafosDaFolha(M104.blocos[1])[1], 'Fim.']);
    expect(vistaDaLicao(p, mudada).marcas['radiano:1']).toEqual([[11, 29]]);
    mudada.blocos[1].ideia[1] = 'Outro texto.';
    expect(vistaDaLicao(p, mudada).marcas).toEqual({});
    expect(p.t[T].marcas!['radiano:1'].f).toHaveLength(1);
  });
  describe('marca-texto quando a lição é reescrita (Fichário, 22/12/2026): o trecho é procurado na parada inteira', () => {
    // uma parada de 4 parágrafos, como a 8 era, com uma marca em cada um dos dois últimos
    const velha: Licao = JSON.parse(JSON.stringify(M104));
    poe(velha.blocos[7], ['Todo ponto fora dos eixos tem um espelho.', 'O ângulo espelho é o menor ângulo até o eixo horizontal.', 'Receita em dois passos: ache o espelho e ponha o sinal.', 'Caminho inverso: o sinal diz os quadrantes possíveis.']);
    const P = paragrafosDaFolha(velha.blocos[7]).map(textoFolha);
    const marca = (pi: number, trecho: string, base?: ProgressoLivro, ts = 10) => { const i = P[pi].indexOf(trecho); return marcaTrecho(base, T, 'reducao', pi, P[pi], i, i + trecho.length, ts); };
    const nova = (texto: string[]): Licao => { const l: Licao = JSON.parse(JSON.stringify(velha)); poe(l.blocos[7], texto); return l; };

    it('o trecho que passou para outro parágrafo da mesma parada é marcado lá (quando aparece uma vez só)', () => {
      const p = marca(3, 'sinal diz os quadrantes');
      const salvo = JSON.stringify(p);
      // o parágrafo 4 virou dois: a regra ficou no 4.º (com outras palavras) e a frase marcada foi para o 5.º
      const l = nova([P[0], P[1], P[2], 'Caminho inverso, do valor para o ângulo.', 'Lembre: o sinal diz os quadrantes possíveis, e a tabela diz o ângulo.']);
      const v = vistaDaLicao(p, l);
      const i = textoFolha(paragrafosDaFolha(l.blocos[7])[4]).indexOf('sinal diz os quadrantes');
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
      const j = textoFolha(paragrafosDaFolha(l.blocos[7])[2]).indexOf('ache o espelho');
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
      l.blocos[8].ideia[0] = 'O sinal diz os quadrantes, em outra parada.';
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
      const t3 = textoFolha(paragrafosDaFolha(l.blocos[7])[3]);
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
    it('marcas feitas no texto de antes das folhas organizadas não caem no lugar errado e continuam salvas', () => {
      const AR = 'Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante, com as mesmas distâncias aos eixos. O valor é o do ângulo espelho.';
      for (const trecho of ['mesmas distâncias aos eixos', 'O valor', 'ponto fora dos eixos tem um "espelho"']) {
        const i = AR.indexOf(trecho), p = marcaTrecho(undefined, T, 'reducao', 0, AR, i, i + trecho.length, 10), salvo = JSON.stringify(p);
        expect(vistaDaLicao(p, M104).marcas, trecho).toEqual({});
        expect(JSON.stringify(p)).toBe(salvo);
      }
    });
    it('uma marca feita em cada parágrafo de cada parada aparece no seu', () => {
      for (const B of M104.blocos) {
        let p: ProgressoLivro | undefined;
        const ps = paragrafosDaFolha(B).map(textoFolha);
        ps.forEach((x, pi) => { p = marcaTrecho(p, T, B.id, pi, x, 0, 12, 10 + pi); });
        expect(trechosMarcados(vistaDaLicao(p, M104), B).map((x) => x.pi), B.id).toEqual(ps.map((_, i) => i));
      }
    });
  });
  it('apagar num aparelho vale no outro (a mudança mais recente do parágrafo)', () => {
    const a = marcaTrecho(undefined, T, 'radiano', 1, par, 6, 10, 10);
    const b = apagaMarca(a, T, 'radiano', 1, 0, 20);
    expect(totalMarcas(vistaDaLicao(mesclaLivro(a, b), M104))).toBe(0);
    expect(totalMarcas(vistaDaLicao(mesclaLivro(b, a), M104))).toBe(0);
  });
  it('o palpite escrito até 22/12/2026 continua salvo e viaja entre os aparelhos', () => {
    const a: ProgressoLivro = { t: { [T]: { palpites: { radiano: { t: 'é o ângulo do raio', ts: 10 } } } } };
    expect(normalizaLivro(a)).toEqual(a);
    expect(mesclaLivro(a, marcaLida(undefined, T, 'porque', 5)).t[T].palpites).toEqual(a.t[T].palpites);
    expect(normalizaLivro({ t: { [T]: { palpites: { radiano: { t: 'x'.repeat(999), ts: 12 } } } } }).t[T].palpites!.radiano.t).toHaveLength(PALPITE_MAX);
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
    e.materias.mat = { ...e.materias.mat!, livro: { t: { 'M10.4': { est: { porque: { e: 'ok', ts: 10 } }, palpites: { porque: { t: 'um giro', ts: 11 } } } } } };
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
