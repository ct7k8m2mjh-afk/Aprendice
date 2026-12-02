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
type RespVisita = { letra: string; conf: string | null };
const CHAVE = 'ap-respostas-visita';
function le(): Record<string, RespVisita> { try { return JSON.parse(sessionStorage.getItem(CHAVE) || '{}'); } catch { return {}; } }
function grava(x: Record<string, RespVisita>) { try { sessionStorage.setItem(CHAVE, JSON.stringify(x)); } catch { /* sem armazenamento */ } }
export function marcaRespondida(id: string, letra: string, conf: string | null) { const x = le(); x[id] = { letra, conf }; grava(x); }
export function respostaDaVisita(id: string): RespVisita | null { return le()[id] || null; }
export function esqueceRespostas(ids: string[]) { const x = le(); for (const i of ids) delete x[i]; grava(x); }
