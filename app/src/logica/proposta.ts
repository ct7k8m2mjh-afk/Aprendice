/**
 * Chave TEMPORÁRIA para os prints da página de aprovação do dono, lida da query do hash, por exemplo
 * "#/flashcards?m=mat&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints de uma proposta)
 *   tom=claro|medio  o cartão do flashcard num tom suave da matéria (proposta de 21/12/2026, logica/corCartao.ts,
 *                 corSuave): claro (tom claro no tema claro, tom fundo no escuro) ou medio
 *   nome=p|pp|m   o nome da matéria apagado no canto de cima do cartão, na cor da matéria, pequeno (p), menor ainda
 *                 (pp, refeito depois do "Peço mudanças" do dono na opção A: "o A porém menor ainda") ou médio (m),
 *                 sem nunca ficar atrás do texto (refeito em 21/12/2026 depois do "Peço mudanças" do dono: "ESTA MUITO
 *                 GRANDE E ATRAPALHANDO A LEITURA DA ESCRITA")
 *   caixa=1       a caixa de resposta do modelo do dono ("Sua resposta", campo grande, "Enviar resposta", "Pedir pista" e
 *                 "Ver gabarito") numa folha clara embaixo da pergunta (proposta de 21/12/2026)
 *   respiro=1     mais espaço entre o título "Flashcards" e o cartão (proposta de 21/12/2026)
 * As opções aprovadas viraram padrão e as chaves delas saíram: em 18/12/2026 o cartão na cor da matéria com o anel do
 * resultado, a pilha sem as bordas, o seletor de matérias em botões, o botão do próximo com a seta desenhada ("prox") e a
 * letra que faltou em tons da matéria ("letra"); em 20/12/2026 o desenho 2D sem fundo ("des=2d") na opção A do lugar
 * ("lay=a"): texto do cartão centralizado e o desenho embaixo da pergunta (as opções b e c saíram); em 21/12/2026 o aviso
 * de grafia em cima da letra que faltou, com setinha ("aviso=cima"; a opção "baixo" saiu).
 */
export interface Proposta {
  carta?: string;
  tom?: 'claro' | 'medio';
  nome?: 'p' | 'pp' | 'm';
  caixa?: boolean;
  respiro?: boolean;
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  const tom = p.get('tom');
  if (tom === 'claro' || tom === 'medio') out.tom = tom;
  const nome = p.get('nome');
  if (nome === 'p' || nome === 'pp' || nome === 'm') out.nome = nome;
  if (p.get('caixa') === '1') out.caixa = true;
  if (p.get('respiro') === '1') out.respiro = true;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
