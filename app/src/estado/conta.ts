/**
 * Entrar e sair da conta de demonstração (sem servidor; tudo fica neste aparelho). Revisão de 19/11/2026, casca 38:
 * "Sair da conta" não pode apagar o perfil. Ao sair, o perfil fica guardado (o progresso nunca é tocado);
 * ao entrar de novo, ele volta inteiro (nome, provas-alvo, datas das provas, meta) e o aluno não refaz as boas-vindas.
 *
 * Privacidade (revisão de 20/11/2026, casca N5): o perfil é guardado POR CONTA (e-mail) em `perfisSalvos` e só volta
 * para o mesmo e-mail. Outra pessoa que entra no mesmo aparelho com outro e-mail começa pelas boas-vindas, sem ver
 * nome, provas-alvo, datas nem meta de quem saiu.
 */
import { estadoVazio, type Estado, type Perfil, type ProgressoConta } from './tipos';

/** chave da conta: e-mail sem espaços e em minúsculas (Ana@X.com e ana@x.com são a mesma conta) */
export function chaveConta(email: string): string {
  return email.trim().toLowerCase();
}

/** perfis guardados por conta, juntando o `perfilSalvo` antigo (um só, de antes de 20/11) à chave do e-mail dele */
function guardados(e: Estado): Record<string, Perfil> {
  const m: Record<string, Perfil> = { ...(e.perfisSalvos || {}) };
  const antigo = e.perfilSalvo;
  if (antigo) {
    const k = chaveConta(antigo.email || '');
    if (k && !m[k]) m[k] = antigo;
  }
  return m;
}

/** o progresso do aluno (o que sai com ele da conta) */
function progressoDe(e: Estado): ProgressoConta {
  return { materias: e.materias, simulado: e.simulado, simuladosFeitos: e.simuladosFeitos, treino: e.treino, treinoMisto: e.treinoMisto,
    simuladosPendentes: e.simuladosPendentes, sessaoHoje: e.sessaoHoje, revisaoDesde: e.revisaoDesde, planoEstudos: e.planoEstudos };
}
export function progressoVazio(): ProgressoConta {
  const v = estadoVazio();
  return { materias: v.materias, simulado: null, simuladosFeitos: [], treino: {}, treinoMisto: null, simuladosPendentes: [], sessaoHoje: null, revisaoDesde: v.revisaoDesde, planoEstudos: null };
}
function temProgresso(e: Estado): boolean {
  return Object.values(e.materias || {}).some((m) => m && (Object.keys(m.q || {}).length || Object.keys(m.flash || {}).length))
    || !!e.simuladosFeitos?.length || !!e.simulado || !!e.simuladosPendentes?.length;
}

/** Sair: o perfil e o progresso ficam guardados com o e-mail (revisão funcional, 02/12/2026: antes o progresso ficava
 *  solto no aparelho e quem entrasse com outro e-mail via o de quem saiu). Nada se apaga (princípio 7). */
export function saiDaConta(e: Estado): Estado {
  if (!e.perfil) return e;
  const m = guardados(e);
  const k = chaveConta(e.perfil.email || '');
  if (!k) return { ...e, perfisSalvos: m, perfilSalvo: null, perfil: null };
  m[k] = e.perfil;
  const ps = { ...(e.progressosSalvos || {}), [k]: progressoDe(e) };
  return { ...e, ...progressoVazio(), perfisSalvos: m, progressosSalvos: ps, perfilSalvo: null, perfil: null };
}

/** Conta nova no aparelho: progresso solto de antes desta regra (um aluno que saiu antes de 02/12/2026) vai para a conta
 *  guardada a que ele pertence (a única sem progresso guardado, ou a mais recente) e a conta nova começa do zero. Sem conta
 *  guardada, o progresso é anterior às contas e fica com quem entrar (como no modo com nuvem). */
export function abreContaNova(e: Estado): Estado {
  if (!temProgresso(e)) return e;
  const m = guardados(e);
  const ps = e.progressosSalvos || {};
  const semDono = Object.entries(m).filter(([k]) => !ps[k]).sort((a, b) => (b[1].criadoEm || 0) - (a[1].criadoEm || 0));
  if (!semDono.length) return e;
  return { ...e, ...progressoVazio(), progressosSalvos: { ...ps, [semDono[0][0]]: progressoDe(e) } };
}

/** Entrar com o e-mail: devolve o estado com o perfil DESTA conta de volta, ou null quando é uma conta nova
 *  (segue as boas-vindas). O perfil de outra conta nunca é entregue. */
export function voltaAConta(e: Estado, email: string): Estado | null {
  const k = chaveConta(email);
  if (!k) return null;
  const m = guardados(e);
  const p = m[k];
  if (!p) return null;
  delete m[k];
  const ps = { ...(e.progressosSalvos || {}) };
  const prog = ps[k];
  delete ps[k];
  // com progresso guardado, ele volta; sem (estado de antes desta regra), o progresso do aparelho fica como está
  return { ...e, ...(prog || {}), perfil: { ...p, email: email.trim() }, perfisSalvos: m, progressosSalvos: ps, perfilSalvo: null };
}

/** O que é das OUTRAS contas deste aparelho (perfil, progresso e senha guardados por e-mail), sem a conta `email`.
 *  Excluir a conta ou zerar o progresso nunca apaga o que é de outra pessoa (revisão funcional de 15/12/2026). */
export function dasOutrasContas(e: Estado, email: string): Pick<Estado, 'perfisSalvos' | 'progressosSalvos' | 'senhasLocais'> {
  const k = chaveConta(email);
  const sem = <T,>(m: Record<string, T> | undefined) => { const c = { ...(m || {}) }; if (k) delete c[k]; return c; };
  return { perfisSalvos: sem(guardados(e)), progressosSalvos: sem(e.progressosSalvos), senhasLocais: sem(e.senhasLocais) };
}

/** Resumo da senha (SHA-256 de e-mail + senha) para conferir a senha no modo de demonstração; a senha nunca é guardada. */
export async function resumoSenha(email: string, senha: string): Promise<string> {
  const d = new TextEncoder().encode(chaveConta(email) + '\n' + senha);
  const h = await crypto.subtle.digest('SHA-256', d);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
