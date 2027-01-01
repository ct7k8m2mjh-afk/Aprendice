import type { Conta } from '../estado/sessao';
import type { Perfil } from '../estado/tipos';

/**
 * Regras do painel "Meu perfil" (ui/MenuPerfil.tsx), separadas da tela para serem testadas
 * (testes/perfilPainel.test.ts). Nada aqui grava dados.
 */

export const SEMANA_TODA: readonly number[] = [0, 1, 2, 3, 4, 5, 6];
/** Dias em que o aluno estuda (0 = segunda ... 6 = domingo), escolhidos no cadastro e no painel do perfil. Sem a escolha, a semana inteira. */
export function diasDeEstudo(p: Pick<Perfil, 'dias'> | null | undefined): readonly number[] {
  const d = p?.dias?.d, l = Array.isArray(d) ? SEMANA_TODA.filter((x) => d.includes(x)) : [];
  return l.length ? l : SEMANA_TODA;
}
/** O dia da semana de um momento, com segunda = 0. */
export function diaDaSemana(agora: number): number { return (new Date(agora).getDay() + 6) % 7; }

/** Questões por dia que o aluno prometeu: a meta da semana dividida pelos dias em que ele estuda, arredondada para cima (dono, 03/12/2026).
 *  É o número do cadastro ("70: 10 por dia"), do painel do perfil e da Revisão do Início. */
export function metaDoDia(metaSemanal: number | undefined, quantosDias = 7): number { return Math.max(1, Math.ceil((metaSemanal || 150) / quantosDias)); }
/** A meta de hoje: 0 quando hoje não é dia de estudo. */
export function metaDeHoje(p: Pick<Perfil, 'meta' | 'dias'> | null | undefined, agora: number): number {
  const dias = diasDeEstudo(p);
  return dias.includes(diaDaSemana(agora)) ? metaDoDia(p?.meta, dias.length) : 0;
}
/** "30 por dia", com "cerca de" só quando a divisão não é exata. */
export function porDia(meta: number, quantosDias: number): string { return `${meta % quantosDias === 0 ? '' : 'cerca de '}${metaDoDia(meta, quantosDias)} por dia`; }

/** Frase do ritmo, abaixo das opções de meta. */
export function textoRitmo(meta: number | undefined, quantosDias = 7): string {
  const t = porDia(meta || 150, quantosDias) + (quantosDias < 7 ? ' de estudo' : '');
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}, o ritmo da Revisão do Início. Vale toda questão respondida.`;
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
      : { tipo: 'sem-internet', icone: 'info', texto: 'Sem internet. Seu progresso sobe quando a conexão voltar.', aviso: true, acao: null };
  }
  if (c.sinc === 'enviando' && enviandoDemorado) return { tipo: 'salvando', icone: 'repetir', texto: 'Salvando na sua conta…', aviso: false, acao: null };
  return { tipo: 'salvo', icone: 'check', texto: 'Progresso salvo na sua conta.', aviso: false, acao: null };
}

/** Sair da conta pede confirmação só quando há progresso que ainda não chegou à conta. */
export function pedeConfirmacaoAoSair(c: Pick<Conta, 'fase' | 'sinc'>, enviandoDemorado: boolean): boolean {
  if (c.fase !== 'dentro') return false;
  return c.sinc === 'pendente' || (c.sinc === 'enviando' && enviandoDemorado);
}
