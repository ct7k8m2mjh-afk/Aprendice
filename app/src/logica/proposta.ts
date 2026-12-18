/**
 * Chaves TEMPORÁRIAS de proposta visual (página de aprovação do dono): lidas da query do hash, por exemplo
 * "#/flashcards?m=mat&des=2d&prox=d&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   des=2d        o desenho do flashcard (WebP sem fundo) direto sobre a cor do cartão, revelado por uma caneta ao entrar
 *                 (ui/Desenho2D.tsx)
 *   prox=d        o botão "Próximo cartão" dentro do cartão, à direita da palavra certa: só o contorno do círculo e a seta,
 *                 na cor do texto do cartão, que se desenham ao aparecer e se redesenham com o mouse ou o foco (pedido do
 *                 dono, 18/12/2026, sobre a opção b: "sem o fundo preto e, em vez de abrir, a seta é desenhada"). As
 *                 opções a, b e c saíram.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints da proposta)
 * Aprovados em 18/12/2026 e já padrão (as chaves saíram): o cartão na cor da matéria com o anel do resultado, a pilha
 * sem as bordas e o seletor de matérias em botões. Padrão por ordem do dono (18/12/2026: "o cartão precisa ter uma única
 * cor completa"), sem chave: a faixa de baixo e a letra que faltou em tons da matéria (a chave "letra" saiu).
 * Quando o dono escolher, a opção aprovada vira o padrão e a chave sai.
 */
export interface Proposta {
  des?: '2d';
  prox?: 'd';
  carta?: string;
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  if (p.get('des') === '2d') out.des = '2d';
  if (p.get('prox') === 'd') out.prox = 'd';
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
