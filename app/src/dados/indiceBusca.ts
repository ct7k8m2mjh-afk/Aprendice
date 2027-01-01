/**
 * O que a busca do topo acha (telas/Busca.tsx): as telas do site, as matérias, os temas, os conteúdos, os flashcards, as
 * provas completas e o catálogo de vestibulares. Separado da tela para o teste montar o índice inteiro do site.
 */
import type { MateriaId } from './tipos';
import type { MateriaCarregada } from './conteudo';
import { MATERIAS, ORDEM_MENU, nomeMateria } from './materias';
import { listaDe, palavraDeVerdade, toleraErro, type ListaPalavras } from './palavrasDeVerdade';
import { CATALOGO } from './provas';
import { existeNaBusca, ordenaBusca, type ItemBusca } from '../logica/busca';
import type { Vocabulario } from '../logica/parecidas';
import { deFiltro, filtraRegiao, type FiltroRegiao, type RegiaoId } from '../logica/regiao';
import type { Capitulo, TopicoGeral } from '../logica/revisaoGeral';
import { achaTopicos, tokens, tokensCertos, vocabularioDosCapitulos, type AchadoTopico } from '../logica/revisaoLivro';
import { linkFlash } from '../logica/sessaoFlash';
import { cap } from '../ui/comum';

export interface ResultadoBusca extends ItemBusca { ir: string; m?: MateriaId; ic?: string }

/** as telas do site; `nomes`: outros jeitos de procurar a mesma tela */
const PAGINAS: readonly [titulo: string, det: string, ir: string, nomes?: string[]][] = [
  ['Início', 'Suas provas, a revisão de hoje e o plano de estudos', '/', ['tela inicial', 'página inicial', 'home']],
  ['Flashcards', 'Cartões curtos de todas as matérias', '/flashcards', ['flash cards', 'cartões']],
  ['Treino geral', 'Questões reais de todas as matérias, misturadas', '/treino-geral', ['treinar', 'treino misto']],
  ['Simulados', 'Provas inteiras e simulado por conteúdo', '/simulados'],
  ['Revisão', 'A teoria de cada matéria, para revisar', '/revisao'],
  ['Configurações', 'Tema, cópia do progresso e créditos', '/config'],
  ['Provas e faculdades', 'Catálogo de vestibulares de todo o Brasil', '/provas'],
  ['Privacidade', 'Como seus dados são tratados', '/privacidade'],
];

/** Nomes que o aluno usa e que não estão no título do conteúdo nem nos termos da revisão geral. */
const OUTROS_NOMES: Record<string, string[]> = {
  'F02.1': ['MRU', 'MU', 'movimento retilíneo uniforme'],
  'F02.2': ['MRUV', 'MUV', 'movimento retilíneo uniformemente variado'],
  'H05.5': ['Getúlio Vargas', 'Era Vargas'],
  'H05.6': ['Getúlio Vargas', 'Era Vargas'],
  'H05.7': ['Getúlio Vargas'],
};

/** Os termos de busca da revisão geral (geral.json), por conteúdo: "Bhaskara" leva à equação do 2.º grau. Os do tópico que
 *  trata de menos conteúdos vêm antes. */
export function nomesPorConteudo(topicos: readonly TopicoGeral[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const t of [...topicos].sort((a, b) => a.subs.length - b.subs.length)) for (const s of t.subs) out.set(s, [...(out.get(s) || []), ...t.busca]);
  return out;
}

export function montaIndiceBusca({ todas, provas, regiao, gerais }: {
  todas: readonly MateriaCarregada[] | null;
  provas: readonly { id: string; titulo: string; questoes: number }[] | null;
  regiao: { conj: Set<RegiaoId> | null; filtro: FiltroRegiao; minhas: RegiaoId[] };
  /** os tópicos da revisão geral das matérias que já chegaram */
  gerais?: Partial<Record<MateriaId, readonly TopicoGeral[]>>;
}): ResultadoBusca[] {
  const r: ResultadoBusca[] = [];
  // as telas do site também aparecem na busca (antes "simulado", "revisão" ou "configurações" não achavam nada; revisão 02/12)
  for (const [titulo, det, ir, nomes] of PAGINAS) r.push({ grupo: 'Páginas', titulo, det, ir, nomes });
  // na ordem do menu e com o ícone de cada matéria, como no menu (varredura de 05/12/2026)
  for (const id of ORDEM_MENU) { const m = MATERIAS.find((x) => x.id === id); if (m) r.push({ grupo: 'Matérias', titulo: m.nome, det: m.ativa ? m.descricao : 'Em preparação', ir: `/m/${m.id}`, m: m.id, nomes: [`treino geral de ${m.nome}`] }); }
  if (!todas) return r;
  for (const mc of todas) {
    const nomes = nomesPorConteudo(gerais?.[mc.id] || []);
    for (const mod of mc.conteudo.modulos) {
      r.push({ grupo: 'Temas', titulo: mod.nome, det: nomeMateria(mc.id), ir: `/m/${mc.id}/tema/${mod.id}`, m: mc.id, ic: mod.id });
      for (const s of mod.subs) {
        const fr = filtraRegiao(mc.porSub.get(s.id) || [], regiao.conj), n = fr.l.length;
        // a contagem diz de onde são as questões quando segue o filtro de região (revisão de 20/11/2026, casca 29)
        const onde = regiao.conj ? ` ${fr.reserva ? 'de outras regiões' : deFiltro(regiao.filtro, regiao.minhas)}` : '';
        // cap: "pH, pOH" continua com o p minúsculo (30/12/2026: saía "PH, pOH")
        if (n) r.push({ grupo: 'Conteúdos', titulo: cap(s.nome), det: `${nomeMateria(mc.id)} · ${mod.nome} · ${n} ${n === 1 ? 'questão' : 'questões'}${onde}`, ir: `/m/${mc.id}/escada/${s.id}`, m: mc.id, ic: s.id, nomes: [...(OUTROS_NOMES[s.id] || []), ...(nomes.get(s.id) || [])] });
      }
    }
    for (const c of mc.conteudo.flash) r.push({ grupo: 'Flashcards', titulo: c.frente, det: `Flashcard · ${nomeMateria(mc.id)}`, ir: linkFlash(mc.id, c.id), m: mc.id });
  }
  for (const e of provas || []) r.push({ grupo: 'Simulados', titulo: e.titulo, det: `Prova completa · ${e.questoes} questões`, ir: `/simulados/prova/${encodeURIComponent(e.id)}` });
  for (const p of CATALOGO) r.push({ grupo: 'Provas e faculdades', titulo: `${p.prova} · ${p.sigla || p.instituicao}`, det: [p.cidade, p.uf].filter(Boolean).join(' · ') || p.regiao, ir: `/provas/${p.id}` });
  return r;
}

/** O livro de Matemática pronto para a busca do topo: os capítulos, as palavras deles e as raízes ("equações" = "equação"). */
export interface LivroBusca { caps: Capitulo[]; voc: Vocabulario; raizes: ListaPalavras }
export function livroDaBusca(caps: Capitulo[]): LivroBusca {
  const voc = vocabularioDosCapitulos(caps);
  return { caps, voc, raizes: listaDe(voc.ord) };
}

/** A busca do topo: o que o índice do site acha e as páginas do livro de Matemática, da melhor à pior. Cada um só tolera erro de
 *  grafia numa palavra que o outro também não conhece, para a palavra escrita certo nunca virar outra (30/12/2026: "trapézio", que
 *  só está no livro, abria "Pontuação: ... e travessão"). `palavras`: as palavras de verdade (dados/palavrasDeVerdade.ts), que só
 *  valem por outra forma delas mesmas ("filósofa" acha "Filosofia"). */
export function achaNoSite(consulta: string, { indice, livro, palavras }: {
  indice: readonly ResultadoBusca[]; livro: LivroBusca; palavras: readonly (ListaPalavras | null)[];
}): { site: ResultadoBusca[]; paginas: AchadoTopico[] } {
  const tolera = toleraErro(palavras);
  const site = ordenaBusca(indice, consulta, { tolera: (p, certa) => !palavraDeVerdade([livro.raizes], p) && tolera(p, certa) });
  const toks = tokensCertos(tokens(consulta), [livro.voc], (k, certa) => !existeNaBusca(indice, k) && tolera(k, certa));
  return { site, paginas: achaTopicos(livro.caps, toks).sort((a, b) => b.peso - a.peso || a.ci - b.ci) };
}
