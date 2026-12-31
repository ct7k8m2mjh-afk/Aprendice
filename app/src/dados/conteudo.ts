/**
 * Carregamento do conteúdo (somente leitura).
 * Site completo: arquivos de public/conteudo/<m>/ baixados do site sob demanda.
 * Prévia de arquivo único (VITE_PREVIA): amostra embutida no próprio HTML.
 */
import { useEffect, useState } from 'react';
import type { Figura, MateriaConteudo, MateriaId, Questao, Resolucao, TextoQuestao } from './tipos';
import { ordemEvolucao } from '../logica/nivel';
import { retiradasDe } from '../estado/migracao';
import { ehAdmin, inscreveAdmin, useAdmin } from './modoAdmin';

const PREVIA = import.meta.env.VITE_PREVIA === '1';
const BASE = import.meta.env.BASE_URL + 'conteudo/';

export const MATERIAS_COM_CONTEUDO: MateriaId[] = ['mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs']; // ordem do menu (dono, 27/11/2026)

interface PacotePrevia {
  materias: Record<string, {
    banco: Questao[]; materia: MateriaConteudo; res: Record<string, Record<string, Resolucao>>;
    prints: Record<string, string>; icones: Record<string, string>; figuras: Record<string, Figura[]>; amostra: string[];
  }>;
}
let previa: PacotePrevia | null = null;
async function pacote(): Promise<PacotePrevia> {
  if (!previa) {
    // glob: o arquivo só existe quando a prévia é gerada (npm run previa); no site completo fica vazio
    const mods = import.meta.glob('../previa/dados.json');
    const carrega = Object.values(mods)[0];
    previa = carrega ? ((await carrega()) as { default: PacotePrevia }).default : { materias: {} };
  }
  return previa;
}

export interface MateriaCarregada {
  id: MateriaId;
  banco: Questao[];
  porId: Map<string, Questao>;
  conteudo: MateriaConteudo;
  /** questões por conteúdo (sub), do mais fácil ao mais difícil (ordem do "Treine sua evolução") */
  porSub: Map<string, Questao[]>;
  amostra?: string[];
  /** questões de site retiradas sem questão de prova equivalente (comando 21): nunca aparecem; o histórico do aluno
   *  nelas continua contando no desempenho e na revisão do conteúdo (logica/estatisticas.ts) */
  retiradas?: Questao[];
  /** questões indisponíveis (dono, 19/11/2026): fora do banco (treinos, simulados, revisão, contagens); só aparecem na
   *  lista do conteúdo e pelo endereço direto, com o print e o selo "Questão indisponível" */
  indisponiveis?: Map<string, Questao>;
  indispPorSub?: Map<string, Questao[]>;
  /** modo administrador (dono, 20/11/2026): as questões escondidas do aluno (fora do ar, de outra matéria, anuladas pelo
   *  Aprendice) aparecem na lista do conteúdo e pelo endereço direto, com a etiqueta "oculto para o aluno"; continuam
   *  fora do banco (treinos, simulados, revisão e contagens). Vazio para o aluno. */
  ocultas?: Map<string, Questao>;
  ocultasPorSub?: Map<string, Questao[]>;
}

/** O que a revisão espaçada precisa de uma matéria (questoesVencidas, filaRetirada, filtro de região): o Início lê isto do
 *  índice leve (conteudo/indice-inicio.json), sem baixar o banco inteiro. MateriaCarregada também serve. */
export type MateriaRevisao = Pick<MateriaCarregada, 'id' | 'banco' | 'porSub' | 'retiradas'>;

/** Uma linha do índice leve, gerado por scripts/converte.py (gera_indice_inicio): [id, sub, dif, degrau, rg, escola?, rep?]. */
export type LinhaIndice = [string, string, number, number, string, string?, string?];

/** Monta a matéria leve a partir das linhas do índice, na mesma ordem e com as mesmas retiradas de `monta`. Só id, sub,
 *  dif, degrau, rg e escola existem nessas questões: use-as apenas na revisão (nunca para mostrar a questão). */
export function montaLeve(id: MateriaId, linhas: LinhaIndice[]): MateriaRevisao {
  const banco = linhas.map(([qid, sub, dif, degrau, rg, escola, rep]) =>
    ({ id: qid, sub, dif, degrau, modulo: sub.split('.')[0], escola: escola || '', ...(rg ? { rg } : {}), ...(rep ? { rep } : {}) } as unknown as Questao));
  const porSub = new Map<string, Questao[]>();
  for (const q of banco) porSub.set(q.sub, [...(porSub.get(q.sub) || []), q]);
  for (const l of porSub.values()) l.sort(ordemEvolucao);
  const retiradas = retiradasDe(id).filter((r) => !r.para).map((r) => marcadorRetirada(r.id, r.sub, r.dif));
  return { id, banco, porSub, retiradas };
}

let indiceLeve: Promise<MateriaRevisao[]> | null = null;
/** As 9 matérias para a revisão do Início: o índice leve (cerca de 200 KB comprimido) no lugar dos 9 bancos (mais de 2 MB comprimidos). Sem o
 *  índice (prévia de arquivo único, ou conteúdo gerado antes dele), cai nas matérias completas. */
export function carregaIndiceRevisao(): Promise<MateriaRevisao[]> {
  if (!indiceLeve) {
    const completo = () => Promise.all(MATERIAS_COM_CONTEUDO.map(carregaMateria));
    indiceLeve = PREVIA ? completo() : fetch(BASE + 'indice-inicio.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((x: { v: number; m: Record<string, LinhaIndice[]> } | null) =>
        x && x.v === 1 && MATERIAS_COM_CONTEUDO.every((m) => Array.isArray(x.m[m])) ? MATERIAS_COM_CONTEUDO.map((m) => montaLeve(m, x.m[m])) : completo())
      .catch(() => completo());
    indiceLeve.catch(() => { indiceLeve = null; });
  }
  return indiceLeve;
}

export function useIndiceRevisao(ativo = true): MateriaRevisao[] | null {
  const [d, setD] = useState<MateriaRevisao[] | null>(null);
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    carregaIndiceRevisao().then((x) => vivo && setD(x));
    return () => { vivo = false; };
  }, [ativo]);
  return d;
}

/** Marcador de uma questão retirada: só conteúdo, tema e dificuldade (o texto e o print não existem no site). */
function marcadorRetirada(id: string, sub: string, dif: number): Questao {
  return { id, escola: '', ano: '', n: '', banca: '', fase: '', enun: '', alts: {}, gab: 'A', modulo: sub.split('.')[0], sub, dif,
    degrau: 0, conceito: '', pista: '', url: '', origem: 'site', figura: false, retirada: true };
}

const cache = new Map<MateriaId, Promise<MateriaCarregada>>();
/** as que já chegaram: quem passa de uma matéria a outra (revisão do dia) não vê "carregando" de novo */
const prontas = new Map<MateriaId, MateriaCarregada>();
// entrar ou sair do modo administrador monta as matérias de novo (com ou sem o que é oculto para o aluno)
inscreveAdmin(() => { cache.clear(); prontas.clear(); });
/** Print das questões que vieram das provas completas (id -> caminho dentro de conteudo/). */
const PRINTS_PROVA = new Map<string, string>();

/** Monta a matéria a partir do banco gravado (exportada para os testes). */
export function monta(id: MateriaId, bancoTodo: Questao[], conteudo: MateriaConteudo, amostra?: string[], admin = ehAdmin()): MateriaCarregada {
  // a banca do ENEM tem uma grafia só no site, "Inep" (revisão de 20/11/2026, casca N13; parte do banco ainda traz "INEP")
  for (const q of bancoTodo) if (q.banca === 'INEP') q.banca = 'Inep';
  // fora do ar (pendente), de outra matéria fora das 9 (decisão do dono, 13/11/2026: só no simulado da prova inteira)
  // e anulada pelo Aprendice (dono, 13/11/2026: vale como anulada pela banca)
  const visivel = (q: Questao) => !q.pendente && !q.outraMateria && !q.anuladaAprendice;
  const banco = bancoTodo.filter((q) => visivel(q) && !q.indisponivel);
  // indisponível (dono, 19/11/2026): continua na lista do conteúdo, com o print, sem responder nem contar
  const indisp = bancoTodo.filter((q) => visivel(q) && q.indisponivel);
  const indispPorSub = new Map<string, Questao[]>();
  for (const q of indisp) indispPorSub.set(q.sub, [...(indispPorSub.get(q.sub) || []), q]);
  for (const l of indispPorSub.values()) l.sort(ordemEvolucao);
  const porSub = new Map<string, Questao[]>();
  for (const q of banco) {
    const l = porSub.get(q.sub) || [];
    l.push(q);
    porSub.set(q.sub, l);
  }
  for (const l of porSub.values()) l.sort(ordemEvolucao);
  for (const q of [...banco, ...indisp]) if (q.print) PRINTS_PROVA.set(q.id, q.print);
  const retiradas = retiradasDe(id).filter((r) => !r.para).map((r) => marcadorRetirada(r.id, r.sub, r.dif));
  // modo administrador: o que o aluno não vê, à parte (só exibição)
  const ocult = admin ? bancoTodo.filter((q) => !visivel(q)) : [];
  const ocultasPorSub = new Map<string, Questao[]>();
  for (const q of ocult) ocultasPorSub.set(q.sub, [...(ocultasPorSub.get(q.sub) || []), q]);
  for (const l of ocultasPorSub.values()) l.sort(ordemEvolucao);
  for (const q of ocult) if (q.print) PRINTS_PROVA.set(q.id, q.print);
  return { id, banco, porId: new Map(banco.map((q) => [q.id, q])), conteudo, porSub, amostra, retiradas,
    indisponiveis: new Map(indisp.map((q) => [q.id, q])), indispPorSub, ocultas: new Map(ocult.map((q) => [q.id, q])), ocultasPorSub };
}

export function carregaMateria(id: MateriaId): Promise<MateriaCarregada> {
  let p = cache.get(id);
  if (!p) {
    p = (async () => {
      if (PREVIA) {
        const pk = (await pacote()).materias[id];
        return monta(id, pk.banco, pk.materia, pk.amostra);
      }
      const [banco, conteudo] = await Promise.all([
        fetch(BASE + id + '/banco.json').then((r) => r.json()),
        carregaConteudoMateria(id),
      ]);
      return monta(id, banco, conteudo);
    })();
    const esta = p;
    cache.set(id, esta);
    esta.then((x) => { if (cache.get(id) === esta) prontas.set(id, x); }, () => cache.delete(id));
  }
  return p;
}

const cacheConteudo = new Map<MateriaId, Promise<MateriaConteudo>>();
/** o que já chegou, para a tela abrir pronta (sem um quadro de "Carregando") quando o arquivo já foi baixado na visita */
const conteudoPronto = new Map<MateriaId, MateriaConteudo>();
/** Só o materia.json (temas, flashcards, dicionário), sem o banco de questões: a aba Flashcards junta os cartões das
 *  nove matérias sem baixar os nove bancos. A matéria completa (carregaMateria) usa o mesmo arquivo já baixado. */
export function carregaConteudoMateria(id: MateriaId): Promise<MateriaConteudo> {
  let p = cacheConteudo.get(id);
  if (!p) {
    p = (PREVIA ? pacote().then((pk) => pk.materias[id].materia) : fetch(BASE + id + '/materia.json').then((r) => r.json() as Promise<MateriaConteudo>));
    cacheConteudo.set(id, p);
    p.then((c) => conteudoPronto.set(id, c), () => cacheConteudo.delete(id));
  }
  return p;
}

/** Os flashcards (e o dicionário) das matérias pedidas; matéria que não abriu fica de fora. */
export function useConteudoMaterias(ids: MateriaId[] = MATERIAS_COM_CONTEUDO): Partial<Record<MateriaId, MateriaConteudo>> | null {
  const [d, setD] = useState<Partial<Record<MateriaId, MateriaConteudo>> | null>(() => (ids.every((id) => conteudoPronto.has(id)) ? Object.fromEntries(ids.map((id) => [id, conteudoPronto.get(id)!])) : null));
  const chave = ids.join(',');
  useEffect(() => {
    let vivo = true;
    Promise.all(ids.map((id) => carregaConteudoMateria(id).then((x) => [id, x] as const, () => null)))
      .then((l) => { if (vivo) setD(Object.fromEntries(l.filter((x): x is readonly [MateriaId, MateriaConteudo] => !!x))); });
    return () => { vivo = false; };
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  return d;
}

const cacheRes = new Map<string, Promise<Record<string, Resolucao>>>();
export function carregaResolucoes(m: MateriaId, sub: string): Promise<Record<string, Resolucao>> {
  const k = m + '/' + sub;
  let p = cacheRes.get(k);
  if (!p) {
    p = PREVIA
      ? pacote().then((pk) => pk.materias[m].res[sub] || {})
      : fetch(BASE + m + '/res/' + sub + '.json').then((r) => (r.ok ? r.json() : {}));
    cacheRes.set(k, p);
    p.catch(() => cacheRes.delete(k));
  }
  return p;
}

const cacheTxt = new Map<string, Promise<Record<string, TextoQuestao>>>();
const txtPronto = new Map<string, Record<string, TextoQuestao>>();
function carregaTextos(m: MateriaId, sub: string): Promise<Record<string, TextoQuestao>> {
  const k = m + '/' + sub;
  let p = cacheTxt.get(k);
  if (!p) {
    p = fetch(BASE + m + '/txt/' + sub + '.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
      .then((x: Record<string, TextoQuestao>) => { txtPronto.set(k, x); return x; });
    cacheTxt.set(k, p);
  }
  return p;
}

function comTexto(q: Questao, t: TextoQuestao | undefined): Questao {
  if (!t) return q;
  const tr = t.transcricao;
  return { ...q, enun: t.enun, transcricao: tr, alts: tr ? { ...q.alts, ...tr.alts } : q.alts };
}

/** A questão com o texto e a transcrição (questões das provas guardam o texto à parte, em txt/<conteúdo>.json).
 *  Enquanto o texto carrega devolve null, para a questão só de texto não aparecer primeiro como print. */
export function useQuestaoComTexto(m: MateriaId, q: Questao | undefined): Questao | null | undefined {
  const precisa = !!q?.txt && !PREVIA;
  const k = q ? m + '/' + q.sub : '';
  const [, setPronto] = useState('');
  useEffect(() => {
    let vivo = true;
    if (precisa && !txtPronto.has(k)) carregaTextos(m, k.slice(m.length + 1)).then(() => vivo && setPronto(k));
    return () => { vivo = false; };
  }, [m, k, precisa]);
  if (!q || !precisa) return q;
  const mapa = txtPronto.get(k);
  return mapa ? comTexto(q, mapa[q.id]) : null;
}

/** Traz antes da hora a questão que vem a seguir (matéria, texto e print), para ela abrir sem espera. */
export function adiantaQuestao(m: MateriaId, id: string): void {
  if (!MATERIAS_COM_CONTEUDO.includes(m)) return;
  carregaMateria(m).then((mc) => {
    const q = mc.porId.get(id);
    if (!q) return;
    if (q.txt && !PREVIA) void carregaTextos(m, q.sub);
    adiantaPrint(urlPrint(m, id));
  }).catch(() => { /* sem rede: a questão carrega quando abrir */ });
}

/** Baixa um print sem mostrar. */
export function adiantaPrint(url: string | null | undefined): void { if (url && typeof Image !== 'undefined') new Image().src = url; }

const cacheFig = new Map<MateriaId, Promise<Record<string, Figura[]>>>();
export function carregaFiguras(m: MateriaId): Promise<Record<string, Figura[]>> {
  let p = cacheFig.get(m);
  if (!p) {
    p = PREVIA ? pacote().then((pk) => pk.materias[m].figuras || {}) : fetch(BASE + m + '/figuras.json').then((r) => (r.ok ? r.json() : {}));
    cacheFig.set(m, p);
  }
  return p;
}

/** Endereço do print da questão original (null quando a prévia não traz o print). */
export function urlPrint(m: MateriaId, id: string): string | null {
  if (PREVIA) return previa?.materias[m]?.prints[id] || null;
  const p = PRINTS_PROVA.get(id);
  return BASE + (p || m + '/prints/' + id + '.webp');
}

export function urlIcone(m: MateriaId, chave: string): string | null {
  if (PREVIA) {
    const b = previa?.materias[m]?.icones[chave];
    return b ? 'data:image/webp;base64,' + b : null;
  }
  return BASE + m + '/ic/' + chave + '.webp';
}

export function urlFlashImg(m: MateriaId, arquivo: string): string {
  return BASE + m + '/flash_img/' + arquivo;
}

export function urlLogo(arquivo: string): string { return BASE + 'logos/' + arquivo; }

/* Capas e arte da matéria (comando 32): geradas por scripts/capas.py a partir de docs/capas/ (fora da prévia de arquivo único). */
export function urlCapa(m: MateriaId): string | null { return PREVIA ? null : BASE + 'capas/' + m + '.webp'; }
export function urlArteMateria(m: MateriaId): string | null { return PREVIA ? null : BASE + 'capas/ic-' + m + '.webp'; }
export function urlArteTreinoGeral(): string | null { return PREVIA ? null : BASE + 'capas/treino-geral.webp'; }
/** Arte do cartão "Treino geral de <matéria>" (dono, 10/11/2026): uma por matéria e por tema (claro/escuro). */
export function urlArteTreinoMateria(m: MateriaId, tema: 'claro' | 'escuro'): string | null { return PREVIA ? null : BASE + 'capas/tg-' + m + '-' + tema + '.webp'; }

export const EH_PREVIA = PREVIA;

/** Garante que o pacote da prévia está carregado antes do primeiro desenho (urlPrint/urlIcone são síncronos). */
export async function preparaConteudo(): Promise<void> { if (PREVIA) await pacote(); }

export function useMateria(id: MateriaId | null | undefined): MateriaCarregada | null {
  const [d, setD] = useState<MateriaCarregada | null>(null);
  const admin = useAdmin();
  useEffect(() => {
    let vivo = true;
    setD(null);
    if (id && MATERIAS_COM_CONTEUDO.includes(id)) carregaMateria(id).then((x) => vivo && setD(x));
    return () => { vivo = false; };
  }, [id, admin]);
  // ao trocar de matéria na mesma tela, a anterior nunca vale para a nova
  return (d && d.id === id ? d : id && prontas.get(id)) || null;
}

export function useTodasMaterias(): MateriaCarregada[] | null {
  const [d, setD] = useState<MateriaCarregada[] | null>(null);
  useEffect(() => {
    let vivo = true;
    Promise.all(MATERIAS_COM_CONTEUDO.map(carregaMateria)).then((x) => vivo && setD(x));
    return () => { vivo = false; };
  }, []);
  return d;
}

export function useResolucoes(m: MateriaId, sub: string | undefined): Record<string, Resolucao> | null {
  const [d, setD] = useState<Record<string, Resolucao> | null>(null);
  useEffect(() => {
    let vivo = true;
    setD(null);
    // falha na leitura (rede, ou servidor que responde a página no lugar do arquivo): sem resolução, e o cache tenta de novo depois
    if (sub) carregaResolucoes(m, sub).then((x) => vivo && setD(x), () => vivo && setD({}));
    return () => { vivo = false; };
  }, [m, sub]);
  return d;
}
