/**
 * Qual destino da navegação fica ativo (menu lateral e abas do celular). Revisão de 19/11/2026, casca 23 e 31:
 * - o simulado em andamento e o resultado (/simulado/...) são de "Simulados";
 * - a sessão de revisão abre a questão dentro da matéria (/m/<m>/q/<id>?ctx=revisao), mas é de "Revisão".
 */
export type Destino = '/' | '/materias' | '/simulados' | '/revisao' | '/hoje' | '/desempenho' | '/provas' | '/config' | null;

export function destinoAtivo(pathname: string, search = ''): Destino {
  const ctx = new URLSearchParams(search).get('ctx');
  if (pathname === '/') return '/';
  // o catálogo de provas agora fica dentro de Simulados (dono, 02/12/2026)
  if (/^\/simulados?(\/|$)/.test(pathname) || pathname === '/provas' || pathname.startsWith('/provas/')) return '/simulados';
  if (pathname.startsWith('/revisao') || (pathname.startsWith('/m/') && ctx === 'revisao')) return '/revisao';
  if (pathname.startsWith('/m/') || pathname === '/materias' || pathname === '/treino-geral') return '/materias';
  for (const d of ['/hoje', '/desempenho', '/provas', '/config'] as const) if (pathname === d || pathname.startsWith(d + '/')) return d;
  return null;
}

/** Abas do celular (4 destinos: Início, Matérias, Simulados, Revisão). A aba "Perfil" saiu com a tela (dono, 12/12/2026:
 *  o perfil é o painel do nome, no topo); Configurações, Hoje, Desempenho e Provas não têm aba e nenhuma fica ativa. */
export function destinoAba(pathname: string, search = ''): Destino {
  return destinoAtivo(pathname, search);
}

/** Matéria marcada no menu lateral: só quando o destino ativo é a matéria (na sessão de revisão, que abre a questão
 *  dentro da matéria, o ativo é só "Revisão"; revisão de 20/11/2026, casca N4). */
export function materiaAtivaNoMenu(pathname: string, search: string, m: string): boolean {
  return destinoAtivo(pathname, search) === '/materias' && (pathname === `/m/${m}` || pathname.startsWith(`/m/${m}/`));
}
