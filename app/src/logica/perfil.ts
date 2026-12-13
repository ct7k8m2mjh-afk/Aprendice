import type { Conta } from '../estado/sessao';

/**
 * Regras do painel "Meu perfil" (ui/MenuPerfil.tsx), separadas da tela para serem testadas
 * (testes/perfilPainel.test.ts). Nada aqui grava dados.
 */

/** Questões por dia que o aluno prometeu: a meta semanal do cadastro (perfil.meta, trocável no painel do perfil, no topo) dividida pelos
 *  7 dias da semana, como o próprio cadastro diz ("70: 10 por dia"). Dono, 03/12/2026. A Revisão do Início usa este ritmo. */
export function metaDoDia(metaSemanal: number | undefined): number { return Math.max(1, Math.round((metaSemanal || 150) / 7)); }

/** Frase do ritmo, abaixo das opções de meta. "Cerca de" só quando a divisão por 7 não é exata. */
export function textoRitmo(meta: number | undefined): string {
  const m = meta || 150;
  const d = metaDoDia(m);
  return `${m % 7 === 0 ? `${d} por dia` : `Cerca de ${d} por dia`}, o ritmo da Revisão do Início. Vale toda questão respondida.`;
}

/** Nome digitado: sem espaços nas pontas e sem espaços repetidos. */
export function limpaNome(s: string): string { return s.trim().replace(/\s+/g, ' '); }

export interface Andamento { feitas: number; falta: number; batida: boolean; fracao: number; sufixo: 'desde segunda' | 'hoje'; }

/** Andamento da meta da semana (a semana começa na segunda, como em logica/estatisticas.ts semana()). */
export function andamentoMeta(semana: number, meta: number | undefined, segunda: boolean): Andamento {
  const m = meta || 150;
  const feitas = Math.max(0, semana);
  return { feitas, falta: Math.max(0, m - feitas), batida: feitas >= m, fracao: Math.min(1, feitas / m), sufixo: segunda ? 'hoje' : 'desde segunda' };
}

export type TipoEstado = 'local' | 'abrindo' | 'salvo' | 'salvando' | 'sem-internet' | 'sem-resposta';
export interface EstadoConta {
  tipo: TipoEstado;
  icone: 'navegador' | 'relogio' | 'check' | 'repetir' | 'info';
  texto: string;
  aviso: boolean;
  acao: 'baixar' | null;
}

/**
 * Onde o progresso do aluno está guardado, em uma frase. 'enviando' curto (até 3 s) conta como salvo, para a faixa
 * não piscar a cada resposta enviada. O papel (aluno ou admin) não muda nada aqui. Fora da conta: null.
 */
export function estadoDaConta(c: Pick<Conta, 'fase' | 'sinc'>, online: boolean, enviandoDemorado: boolean): EstadoConta | null {
  if (c.fase === 'fora') return null;
  if (c.fase === 'local') return { tipo: 'local', icone: 'navegador', texto: 'Seu progresso fica salvo só neste navegador.', aviso: false, acao: 'baixar' };
  if (c.fase === 'carregando' || c.fase === 'nova-senha') return { tipo: 'abrindo', icone: 'relogio', texto: 'Abrindo sua conta…', aviso: false, acao: null };
  if (c.sinc === 'pendente') {
    return online
      ? { tipo: 'sem-resposta', icone: 'info', texto: 'A conta não respondeu. Nova tentativa em instantes; nada se perde.', aviso: true, acao: null }
      : { tipo: 'sem-internet', icone: 'info', texto: 'Sem internet. O progresso fica neste navegador e vai para a sua conta quando a conexão voltar.', aviso: true, acao: null };
  }
  if (c.sinc === 'enviando' && enviandoDemorado) return { tipo: 'salvando', icone: 'repetir', texto: 'Salvando na sua conta…', aviso: false, acao: null };
  return { tipo: 'salvo', icone: 'check', texto: 'Progresso salvo na sua conta.', aviso: false, acao: null };
}

/** Sair da conta pede confirmação só quando há progresso que ainda não chegou à conta. */
export function pedeConfirmacaoAoSair(c: Pick<Conta, 'fase' | 'sinc'>, enviandoDemorado: boolean): boolean {
  if (c.fase !== 'dentro') return false;
  return c.sinc === 'pendente' || (c.sinc === 'enviando' && enviandoDemorado);
}
