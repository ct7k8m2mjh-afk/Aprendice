/**
 * Qual destino da navegação fica ativo (menu lateral e abas do celular). Revisão de 19/11/2026, casca 23 e 31:
 * - o simulado em andamento e o resultado (/simulado/...) são de "Simulados";
 * - a questão para refazer (/m/<m>/q/<id>?ctx=revisao, do "Revise seus erros" da matéria ou da Revisão de hoje do Início) é
 *   da matéria. Decisão do dono de 07/12/2026: a aba Revisão é só conteúdo teórico e flashcards, "e não refazer questões
 *   erradas"; até 30/12 o menu ainda marcava "Revisão" ali, pela regra de 19/11.
 */
export type Destino = '/' | '/materias' | '/simulados' | '/revisao' | '/hoje' | '/desempenho' | '/provas' | '/config' | null;

export function destinoAtivo(pathname: string): Destino {
  if (pathname === '/') return '/';
  // o catálogo de provas agora fica dentro de Simulados (dono, 02/12/2026)
  if (/^\/simulados?(\/|$)/.test(pathname) || pathname === '/provas' || pathname.startsWith('/provas/')) return '/simulados';
  if (pathname.startsWith('/revisao')) return '/revisao';
  if (pathname.startsWith('/m/') || pathname === '/materias' || pathname === '/treino-geral') return '/materias';
  for (const d of ['/hoje', '/desempenho', '/provas', '/config'] as const) if (pathname === d || pathname.startsWith(d + '/')) return d;
  return null;
}

/** Abas do celular (4 destinos: Início, Matérias, Simulados, Revisão). A aba "Perfil" saiu com a tela (dono, 12/12/2026:
 *  o perfil é o painel do nome, no topo); Configurações, Hoje, Desempenho e Provas não têm aba e nenhuma fica ativa. */
export function destinoAba(pathname: string): Destino {
  return destinoAtivo(pathname);
}

/** Matéria marcada no menu lateral: só quando o destino ativo é a matéria (um destino ativo só; revisão de 20/11/2026,
 *  casca N4), também na questão para refazer (dono, 07/12/2026). */
export function materiaAtivaNoMenu(pathname: string, m: string): boolean {
  return destinoAtivo(pathname) === '/materias' && (pathname === `/m/${m}` || pathname.startsWith(`/m/${m}/`));
}
