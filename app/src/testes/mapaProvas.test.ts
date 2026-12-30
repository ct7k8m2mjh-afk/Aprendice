// A aba Simulados no mapa (pedido do Aaron, 24/12/2026). Aqui: cada instituição com prova no site tem lugar no mapa,
// os pontos se juntam e se separam ao chegar perto, a busca acha por prova, cidade e estado, e cada botão leva à tela
// certa do site. Roda contra o índice das provas e o catálogo de verdade.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IndiceProva } from '../dados/provasCompletas';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { CATALOGO } from '../dados/provas';
import { MAPA } from '../dados/mapaBrasil';
import { chaveAndamento } from '../logica/simuladosAndamento';
import {
  BRASIL, CIDADES, LINKS_DO_CATALOGO, MATERIA_DA_REGIAO, REGIAO_DA_UF, SEDE, agrupa, areaLivre, atalhosDoAluno, avisoSemProva, barrasDoResultado, camBrasil, camDoNivel, camUf, chaveGrupo, destinoDoCartao,
  dicaDoMapa, enderecoDaCorrecao, enderecoDaEscolhaDeConteudo, enderecoDaProva, enderecoDeRefazer, enderecoNoMapa, escolhaDe, falaDoCartao, ingressos, linhasDosSimulados, montaInstituicoes, naRegiao, naTela,
  nivelDaProva, nivelDeVolta, nivelDoToque, porEstado, projeta, sugestoes, tempoGasto, tipoDoSimulado, trilhaDoNivel, verboDoCartao, voltaPara, type Palco,
} from '../logica/mapaProvas';

const INDICE = JSON.parse(readFileSync(join(__dirname, '../../public/conteudo/provas/indice.json'), 'utf8')) as IndiceProva[];
const LISTA = montaInstituicoes(INDICE, CATALOGO, MAPA, ['unesp', 'fuvest']);
const DO_UF = porEstado(LISTA);
const de = (id: string) => LISTA.find((o) => o.id === id)!;
/** o palco nas duas larguras do computador: 1280 (cartão de 336) e 1440 (cartão de 352) */
const PALCOS: Palco[] = [{ W: 968, H: 680, cartao: 336 }, { W: 1128, H: 680, cartao: 352 }];
const P = PALCOS[1];
const feito = (sid: string, ts: number, acertos: number, total: number, extra: Partial<SimuladoFeito> = {}): SimuladoFeito => ({ sid, titulo: sid, modo: 'prova', ts, seg: 3600, acertos, total, porMateria: {}, itens: [], ...extra });
const sim = (sid: string, respondidas: number, total: number, titulo = sid): SimuladoAndamento => ({
  sid, titulo, modo: 'prova', itens: Array.from({ length: total }, (_, k) => ({ id: 'q' + k, p: sid })), resp: Object.fromEntries(Array.from({ length: respondidas }, (_, k) => ['q' + k, { letra: 'A', seg: 1 }])),
  marcadas: [], i: 0, limiteSeg: null, usadoSeg: 60, iniciadoEm: 1, pausado: true,
} as SimuladoAndamento);

describe('as instituições no mapa (índice e catálogo de verdade)', () => {
  it('toda prova do índice entra, uma instituição por id do catálogo', () => {
    expect(LISTA.length).toBe(new Set(INDICE.map((x) => x.catalogoId)).size);
    expect(LISTA.reduce((a, o) => a + o.eds.length, 0)).toBe(INDICE.length);
    expect(LISTA.length).toBeGreaterThanOrEqual(57);
  });
  it('só o ENEM é nacional; as outras têm estado, cidade com coordenada e ponto dentro do estado', () => {
    expect(LISTA.filter((o) => !o.uf).map((o) => o.id)).toEqual(['enem']);
    for (const o of LISTA.filter((x) => x.uf)) {
      expect(CIDADES[o.lugar!], `${o.id}: a cidade "${o.lugar}" precisa de coordenada em CIDADES (ou de uma sede em SEDE)`).toBeTruthy();
      const [x0, y0, x1, y1] = MAPA.uf[o.uf!].b;
      expect(o.xy![0], o.id).toBeGreaterThan(x0 - 6); expect(o.xy![0], o.id).toBeLessThan(x1 + 6);
      expect(o.xy![1], o.id).toBeGreaterThan(y0 - 6); expect(o.xy![1], o.id).toBeLessThan(y1 + 6);
    }
  });
  it('toda sede aponta para uma instituição do catálogo e para uma cidade conhecida', () => {
    for (const [id, cidade] of Object.entries(SEDE)) { expect(CATALOGO.some((c) => c.id === id), id).toBe(true); expect(CIDADES[cidade], cidade).toBeTruthy(); }
  });
  it('por estado: pelo menos 15 estados com prova, e São Paulo com a Fuvest, a Unesp e a Unicamp', () => {
    expect(Object.keys(DO_UF).length).toBeGreaterThanOrEqual(15);
    const sp = DO_UF.SP.map((o) => o.id);
    for (const id of ['fuvest', 'unesp', 'unicamp']) expect(sp).toContain(id);
    for (const [uf, l] of Object.entries(DO_UF)) { expect(MAPA.uf[uf], uf).toBeTruthy(); expect(l.every((o) => o.uf === uf)).toBe(true); }
  });
  it('os anos vão do mais novo ao mais antigo e as provas do mesmo ano ficam juntas', () => {
    for (const o of LISTA) {
      expect([...o.anos].sort((a, b) => b.localeCompare(a))).toEqual(o.anos);
      expect(o.eds.map((e) => e.ano).filter((a, i, l) => i === 0 || l[i - 1] !== a)).toEqual(o.anos);
    }
  });
  it('as 27 unidades do mapa têm região, cor de matéria, contorno e centro', () => {
    expect(Object.keys(MAPA.uf)).toHaveLength(27);
    for (const [uf, e] of Object.entries(MAPA.uf)) { expect(MATERIA_DA_REGIAO[REGIAO_DA_UF[uf]], uf).toBeTruthy(); expect(e.d.length).toBeGreaterThan(20); expect(e.c).toHaveLength(2); }
    const [x, y] = projeta(MAPA, CIDADES['São Paulo']);
    const [x0, y0, x1, y1] = MAPA.uf.SP.b;
    expect(x > x0 && x < x1 && y > y0 && y < y1).toBe(true);
  });
  it('atalhos: as provas-alvo do aluno, na ordem dele; sem nenhuma, o ENEM', () => {
    expect(atalhosDoAluno(LISTA)).toMatchObject({ suas: true, provas: [{ id: 'unesp' }, { id: 'fuvest' }] });
    const semAlvo = atalhosDoAluno(montaInstituicoes(INDICE, CATALOGO, MAPA, []));
    expect(semAlvo.suas).toBe(false);
    expect(semAlvo.provas.map((o) => o.id)).toEqual(['enem']);
    // prova-alvo que ainda não tem prova completa no site não vira atalho
    expect(atalhosDoAluno(montaInstituicoes(INDICE, CATALOGO, MAPA, ['nao-existe'])).suas).toBe(false);
  });
});

describe('os pontos de cada estado e a câmera', () => {
  it('em todo estado, todo vestibular está em um ponto, e só em um', () => {
    for (const p of PALCOS) for (const [uf, l] of Object.entries(DO_UF)) {
      const gs = agrupa(l, camUf(MAPA, uf, p).s);
      expect(gs.flatMap((g) => g.membros.map((o) => o.id)).sort(), uf).toEqual(l.map((o) => o.id).sort());
      expect(new Set(gs.map(chaveGrupo)).size).toBe(gs.length);
      for (const g of gs) { expect(g.rotulo.length).toBeGreaterThan(0); expect(['c', 'b', 'd', 'e']).toContain(g.pos); }
    }
  });
  it('a câmera do Brasil mostra o país inteiro e a de cada estado põe o centro dele na área livre', () => {
    for (const p of PALCOS) {
      const br = camBrasil(MAPA, p);
      for (const canto of [[0, 0], [MAPA.w, MAPA.h]] as [number, number][]) { const [x, y] = naTela(canto, br, p); expect(x).toBeGreaterThanOrEqual(-1); expect(x).toBeLessThanOrEqual(p.W - p.cartao + 1); expect(y).toBeGreaterThanOrEqual(-1); expect(y).toBeLessThanOrEqual(p.H + 1); }
      for (const uf of Object.keys(DO_UF)) {
        const c = camUf(MAPA, uf, p), l = areaLivre(p), [x0, y0, x1, y1] = MAPA.uf[uf].b;
        const [x, y] = naTela([(x0 + x1) / 2, (y0 + y1) / 2], c, p);
        expect(x, uf).toBeGreaterThan(l.x); expect(x, uf).toBeLessThan(l.x + l.w); expect(y, uf).toBeGreaterThan(l.y); expect(y, uf).toBeLessThan(l.y + l.h);
        expect(c.s).toBeGreaterThan(br.s);
      }
    }
  });
  it('toda prova tem um caminho do Brasil até o cartão dela, e a volta desfaz o caminho', () => {
    for (const p of PALCOS) for (const o of LISTA) {
      const n = nivelDaProva(o, o.uf ? DO_UF[o.uf] : [], MAPA, p);
      expect(n.prova).toBe(o.id);
      expect(n.uf).toBe(o.uf);
      if (n.lugar) expect(n.lugar.membros.some((x) => x.id === o.id)).toBe(true);
      const t = trilhaDoNivel(n, MAPA, LISTA);
      expect(t[0].t).toBe('Brasil');
      expect(t[t.length - 1].t).toBe(o.sigla);
      let k: typeof n | null = n, passos = 0;
      while (k && (k = nivelDeVolta(k))) passos++;
      expect(passos).toBe(1 + (n.lugar ? 1 : 0) + (n.zona ? 1 : 0) + (n.uf ? 1 : 0));
    }
  });
  it('toque no ponto: uma prova abre a prova; cidade com várias abre a lista; vizinhas chegam mais perto', () => {
    const noSp = { ...BRASIL, uf: 'SP' };
    const gs = agrupa(DO_UF.SP, camDoNivel(noSp, MAPA, P).s);
    for (const g of gs) {
      const n = nivelDoToque(noSp, g, DO_UF.SP, P);
      if (g.membros.length === 1) expect(n).toMatchObject({ prova: g.membros[0].id, lugar: null });
      else expect(!!n.zona !== !!n.lugar).toBe(true);
      expect(n.uf).toBe('SP');
    }
    // a capital tem várias provas: chega-se à lista dela
    const capital = nivelDaProva(de('unifesp'), DO_UF.SP, MAPA, P, true);
    expect(capital.prova).toBeNull();
    expect(capital.lugar!.membros.length).toBeGreaterThan(1);
    expect(capital.lugar!.membros.map((o) => o.id)).toContain('unifesp');
  });
  it('trilha, voltar e dicas', () => {
    const noSp = { ...BRASIL, uf: 'SP' };
    expect(trilhaDoNivel(BRASIL, MAPA, LISTA)).toHaveLength(1);
    expect(trilhaDoNivel(noSp, MAPA, LISTA).map((x) => x.t)).toEqual(['Brasil', 'São Paulo']);
    expect(voltaPara(BRASIL, '', MAPA, LISTA)).toBeNull();
    expect(voltaPara(noSp, '', MAPA, LISTA)).toBe('Brasil');
    const enem = nivelDaProva(de('enem'), [], MAPA, P);
    expect(enem).toEqual({ uf: null, zona: null, lugar: null, prova: 'enem' });
    expect(voltaPara(enem, '', MAPA, LISTA)).toBe('Brasil');
    expect(dicaDoMapa(BRASIL, false)).toBe('Toque num estado para chegar mais perto.');
    expect(dicaDoMapa(noSp, false)).toBe('Toque num ponto para ver a prova.');
    expect(dicaDoMapa(enem, true)).toBe('O ENEM vale no Brasil inteiro.');
    expect(avisoSemProva('AC', 'Acre')).toBe('Ainda não temos provas do Acre.');
    expect(avisoSemProva('RR', 'Roraima')).toBe('Ainda não temos provas de Roraima.');
    expect(naRegiao(noSp, '')).toBe(false);
  });
});

describe('a busca do cartão', () => {
  it('nada digitado não mostra lista', () => { expect(sugestoes('  ', LISTA, MAPA)).toBeNull(); });
  it('acha a prova pela sigla, sem acento e sem maiúscula, e pela sigla da universidade', () => {
    expect(sugestoes('FUV', LISTA, MAPA)!.linhas[0]).toMatchObject({ tipo: 'prova', id: 'fuvest' });
    expect(sugestoes('usp', LISTA, MAPA)!.linhas.some((x) => x.tipo === 'prova' && x.id === 'fuvest')).toBe(true);
    expect(sugestoes('enem', LISTA, MAPA)!.linhas[0]).toMatchObject({ tipo: 'prova', id: 'enem', s: 'Brasil inteiro' });
  });
  it('acha o estado e a cidade com mais de uma prova, antes das provas', () => {
    const sp = sugestoes('sao paulo', LISTA, MAPA)!;
    expect(sp.linhas[0]).toMatchObject({ tipo: 'uf', uf: 'SP', t: 'São Paulo' });
    expect(sp.linhas[1]).toMatchObject({ tipo: 'cidade', t: 'São Paulo' });
    expect(sp.linhas.length).toBeLessThanOrEqual(7);
    const todas = sugestoes('s', LISTA, MAPA)!;
    expect(todas.linhas).toHaveLength(7);
    expect(todas.mais).toBeGreaterThan(0);
  });
  it('a prova do aluno vem antes das outras provas', () => {
    const r = sugestoes('un', LISTA, MAPA)!.linhas.filter((x) => x.tipo === 'prova');
    expect(r[0]).toMatchObject({ id: 'unesp', sua: true });
  });
  it('o que não existe devolve a lista vazia ("Não achamos essa prova.")', () => {
    expect(sugestoes('zzzz', LISTA, MAPA)).toEqual({ linhas: [], mais: 0 });
  });
});

describe('o cartão da prova e para onde os botões levam', () => {
  it('abre no ano mais novo; prova nova começa pela tela de preparo', () => {
    const o = de('fuvest'), e = escolhaDe(o, undefined, [], []);
    expect(e.ano).toBe(o.anos[0]);
    expect(e.acao).toBe('comecar');
    expect(verboDoCartao(e.acao)).toBe('Começar');
    expect(e.q).toBe(e.ed.questoes);
    expect(destinoDoCartao(e)).toEqual({ tipo: 'rota', para: `/simulados/prova/${e.ed.id}` });
    expect(falaDoCartao(e)).toBe(`Começar Fuvest ${o.anos[0]}`);
  });
  it('ano e prova escolhidos valem; ano que não existe cai no mais novo', () => {
    const o = LISTA.find((x) => x.uf && x.anos.some((a) => x.eds.filter((e) => e.ano === a).length > 1))!;
    const ano = o.anos.find((a) => o.eds.filter((e) => e.ano === a).length > 1)!;
    const doAno = o.eds.filter((e) => e.ano === ano);
    const e = escolhaDe(o, { ano, ed: doAno[1].id }, [], []);
    expect(e.ed.id).toBe(doAno[1].id);
    expect(e.doAno).toHaveLength(doAno.length);
    expect(e.nomes).toHaveLength(doAno.length);
    expect(e.detalhe.length).toBeGreaterThan(0);
    expect(destinoDoCartao(e)).toEqual({ tipo: 'rota', para: `/simulados/prova/${doAno[1].id}` });
    expect(escolhaDe(o, { ano: '1900' }, [], []).ano).toBe(o.anos[0]);
  });
  it('ENEM: 1º dia, 2º dia e prova inteira, cada um com o endereço da sua parte', () => {
    const o = de('enem'), e = escolhaDe(o, undefined, [], []);
    expect(e.partes!.map((x) => x.id)).toEqual(['d1', 'd2', 'inteira']);
    expect(e.parte).toBe('d1');
    expect(destinoDoCartao(e)).toEqual({ tipo: 'rota', para: `/simulados/prova/${e.ed.id}?parte=d1` });
    const inteira = escolhaDe(o, { parte: 'inteira' }, [], []);
    expect(destinoDoCartao(inteira).para).toBe(`/simulados/prova/${e.ed.id}?parte=inteira`);
    expect(inteira.q).toBeGreaterThan(e.q);
    expect(falaDoCartao(e)).toBe(`Começar ENEM ${o.anos[0]}, 1º dia`);
  });
  it('simulado parado: o cartão abre na parte parada e Continuar retoma direto, sem passar pelo preparo', () => {
    const o = de('enem'), ed = o.eds[0], parado = sim(`prova:${ed.id}:d2`, 38, 90);
    const e = escolhaDe(o, undefined, [], [parado]);
    expect(e.parte).toBe('d2');
    expect(e.acao).toBe('continuar');
    expect(destinoDoCartao(e)).toEqual({ tipo: 'retoma', chave: chaveAndamento(parado), para: '/simulado/agora' });
    // outra parte da mesma prova continua começando do zero
    expect(destinoDoCartao(escolhaDe(o, { parte: 'd1' }, [], [parado]))).toEqual({ tipo: 'rota', para: `/simulados/prova/${ed.id}?parte=d1` });
  });
  it('prova já entregue: o botão diz Refazer e abre o preparo; no ENEM, o cartão abre no dia que falta', () => {
    const f = de('fuvest'), e = escolhaDe(f, undefined, [feito(`prova:${f.eds[0].id}`, 5, 40, 90)], []);
    expect(verboDoCartao(e.acao)).toBe('Refazer');
    expect(destinoDoCartao(e).tipo).toBe('rota');
    const o = de('enem'), meio = escolhaDe(o, undefined, [feito(`prova:${o.eds[0].id}:d1`, 5, 40, 90)], []);
    expect(meio.parte).toBe('d2');
    expect(meio.acao).toBe('comecar');
  });
  it('os outros endereços', () => {
    expect(enderecoDaProva('enem-2025', 'd2')).toBe('/simulados/prova/enem-2025?parte=d2');
    expect(enderecoNoMapa('unesp', '2026')).toBe('/simulados?prova=unesp&ano=2026');
    expect(enderecoNoMapa('unesp')).toBe('/simulados?prova=unesp');
    expect(enderecoDaEscolhaDeConteudo('mat', 30)).toBe('/simulados?aba=conteudo&m=mat&n=30');
    expect(enderecoDeRefazer(123)).toBe('/simulados/refazer/123');
    expect(enderecoDaCorrecao(123)).toBe('/simulado/resultado/123');
    expect(LINKS_DO_CATALOGO).toBe(true);
  });
});

describe('seus simulados e meus resultados', () => {
  const feitos = [feito('prova:enem-2024:d1', 100, 54, 90), feito('prova:fuvest-2025', 300, 63, 90), feito('conteudo:mat:M01.1:20', 200, 12, 20), feito('prova:enem-2023', 50, 90, 180)];
  it('a lista: primeiro os parados (Continuar), depois os entregues, do mais novo ao mais antigo', () => {
    const parado = sim('prova:enem-2025:d1', 38, 90, 'ENEM 2025 · 1º dia');
    const l = linhasDosSimulados([parado], feitos);
    expect(l[0]).toMatchObject({ acao: 'continuar', andamento: chaveAndamento(parado), situacao: '38 de 90 respondidas' });
    expect(l.slice(1).map((x) => x.ts)).toEqual([300, 200, 100, 50]);
    expect(l[1]).toMatchObject({ acao: 'resultado', situacao: '70% de acertos' });
    expect(linhasDosSimulados([], [])).toEqual([]);
  });
  it('ingressos: os três mais novos, a maior nota é "a melhor", e quanto a nota subiu', () => {
    const r = ingressos(feitos);
    expect(r.lista.map((x) => x.ts)).toEqual([300, 200, 100]);
    expect(r.lista.map((x) => x.pct)).toEqual([70, 60, 60]);
    expect(r.lista.map((x) => x.melhor)).toEqual([true, false, false]);
    expect(r.subiu).toBe(20); // de 50% (o primeiro de todos) a 70% (o último): a mesma conta da pista do Início
    expect(r.lista.map((x) => x.tipo)).toEqual(['Prova inteira', 'Por conteúdo', '1º dia']);
    expect(ingressos([feitos[0]])).toMatchObject({ lista: [{ melhor: false }], subiu: 0 });
    expect(ingressos([]).lista).toEqual([]);
    expect(tipoDoSimulado('prova:enem-2024:d1|refazer:100')).toBe('Erradas refeitas');
    expect(tempoGasto(3600)).toBe('1\u00a0h');
    expect(tempoGasto(52 * 60)).toBe('52\u00a0min');
    expect(tempoGasto(4 * 3600 + 31 * 60)).toBe('4\u00a0h\u00a031\u00a0min');
  });
  it('barras da prova: por matéria, na ordem do menu, com as duas mais fracas', () => {
    const itens = [
      ...Array.from({ length: 10 }, (_, k) => ({ m: 'bio' as const, id: 'b' + k, letra: 'A' as const, ok: k < 3, p: 'x' })),
      ...Array.from({ length: 10 }, (_, k) => ({ m: 'mat' as const, id: 'm' + k, letra: 'A' as const, ok: k < 9, p: 'x' })),
      ...Array.from({ length: 10 }, (_, k) => ({ m: 'por' as const, id: 'p' + k, letra: 'A' as const, ok: k < 5, p: 'x' })),
      ...Array.from({ length: 2 }, (_, k) => ({ m: 'ing' as const, id: 'i' + k, letra: 'A' as const, ok: false, p: 'x' })),
    ];
    const r = barrasDoResultado(feito('prova:fuvest-2025', 1, 17, 32, { itens }));
    expect(r.barras.map((b) => b.m)).toEqual(['mat', 'por', 'bio', 'ing']);
    expect(r.barras.map((b) => `${b.certas}/${b.total}`)).toEqual(['9/10', '5/10', '3/10', '0/2']);
    // Inglês tem só 2 questões: não entra na frase das mais fracas
    expect(r.fracas.map((b) => b.m)).toEqual(['bio', 'por']);
    expect(r.barras.filter((b) => b.fraca).map((b) => b.m)).toEqual(['por', 'bio']);
    expect(r.porConteudo).toBe(false);
  });
  it('barras do simulado por conteúdo: por conteúdo, na cor da matéria', () => {
    const r = barrasDoResultado(feito('conteudo:qui:Q01.1,Q01.2:20', 1, 12, 20, { porArea: { 'Ligações químicas': { acertos: 4, total: 10 }, 'Estequiometria': { acertos: 8, total: 10 } } }));
    expect(r.porConteudo).toBe(true);
    expect(r.barras.map((b) => b.m)).toEqual(['qui', 'qui']);
    expect(r.fracas.map((b) => b.nome)).toEqual(['Ligações químicas']);
  });
  it('tudo certo ou uma barra só: sem frase de mais fracas', () => {
    const itens = Array.from({ length: 8 }, (_, k) => ({ m: 'bio' as const, id: 'b' + k, letra: 'A' as const, ok: k < 2, p: 'x' }));
    expect(barrasDoResultado(feito('prova:x', 1, 2, 8, { itens })).fracas).toEqual([]);
    expect(barrasDoResultado(feito('prova:x', 1, 8, 8, { itens: itens.map((x) => ({ ...x, ok: true })) })).fracas).toEqual([]);
  });
});
