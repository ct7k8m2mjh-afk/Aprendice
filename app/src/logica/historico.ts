import { iniDia } from './revisao';

/**
 * Última página visitada fora da tela da questão, com a posição dela no histórico do navegador (revisão de caminhos,
 * 02/12/2026). O "Voltar" da questão volta no histórico quando a página anterior é a do conteúdo, em vez de abrir o
 * conteúdo de novo por cima (antes o Voltar do navegador reabria a questão e o caminho se repetia).
 */
let ultimaFora: { caminho: string; idx: number } | null = null;

const idxAtual = (): number | null => {
  const st = typeof history !== 'undefined' ? (history.state as { idx?: number } | null) : null;
  return typeof st?.idx === 'number' ? st.idx : null;
};

/** chamado pela casca a cada mudança de página */
export function registraPagina(pathname: string) {
  if (/^\/m\/\w+\/q\//.test(pathname)) return;
  const idx = idxAtual();
  ultimaFora = idx == null ? null : { caminho: pathname, idx };
}

/** true quando a entrada logo antes desta no histórico é `caminho` (só o pathname) */
export function anteriorE(caminho: string): boolean {
  const idx = idxAtual();
  return !!ultimaFora && idx != null && ultimaFora.idx === idx - 1 && ultimaFora.caminho === caminho.split('?')[0];
}

/**
 * Respostas dadas nesta visita (aba do navegador): ao voltar a uma questão já respondida (Anterior, Voltar do navegador
 * ou F5), ela reabre com a correção, sem gravar outra tentativa (revisão de caminhos, 02/12/2026). "Refazer do início"
 * esquece as do conteúdo, e a questão abre em branco de novo.
 */
/** `chance`: errou e ganhou a última tentativa (logica/segundaChance.ts); `seg`: a letra que marcou nela */
type RespVisita = { letra: string; chance?: boolean; seg?: string };
const CHAVE = 'ap-respostas-visita';
function le<T = RespVisita>(chave = CHAVE): Record<string, T> { try { return JSON.parse(sessionStorage.getItem(chave) || '{}'); } catch { return {}; } }
function grava(x: Record<string, unknown>, chave = CHAVE) { try { sessionStorage.setItem(chave, JSON.stringify(x)); } catch { /* sem armazenamento */ } }
export function marcaRespondida(id: string, letra: string, mais?: Omit<RespVisita, 'letra'>) { const x = le(); x[id] = { letra, ...mais }; grava(x); }
export function respostaDaVisita(id: string): RespVisita | null { return le()[id] || null; }
export function esqueceRespostas(ids: string[]) { const x = le(); for (const i of ids) delete x[i]; grava(x); }

/**
 * Respostas dadas hoje na revisão da matéria ("Revise seus erros"). Ficavam só na memória da tela: com F5, a questão reabria em branco e a
 * segunda resposta era gravada por cima (31/12/2026). Valem só no dia: quando a questão volta à revisão, ela abre em branco.
 */
const CHAVE_REV = 'ap-respostas-revisao';
type RespRevisao = RespVisita & { dia: number };
export function marcaNaRevisao(m: string, id: string, r: RespVisita) {
  const hoje = iniDia(Date.now()), x = Object.fromEntries(Object.entries(le<RespRevisao>(CHAVE_REV)).filter(([, v]) => v.dia === hoje));
  x[`${m}/${id}`] = { ...r, dia: hoje }; grava(x, CHAVE_REV);
}
/** progresso zerado ou conta fechada: as respostas desta visita saem junto; senão a questão abria corrigida, dizendo que estava nos erros (01/01/2027) */
export function esqueceVisita() { for (const c of [CHAVE, CHAVE_REV]) try { sessionStorage.removeItem(c); } catch { /* sem armazenamento */ } }
export function respostaNaRevisao(m: string, id: string): RespVisita | null { const r = le<RespRevisao>(CHAVE_REV)[`${m}/${id}`]; return r?.dia === iniDia(Date.now()) ? r : null; }
