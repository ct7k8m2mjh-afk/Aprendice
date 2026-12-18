/**
 * Chaves TEMPORÁRIAS de proposta visual (página de aprovação do dono): lidas da query do hash, por exemplo
 * "#/flashcards?m=mat&des=2d&prox=a&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   des=2d        o desenho do flashcard em 2D, desenhado no próprio cartão (ui/Desenho2D.tsx)
 *   prox=a|b|c    o botão "Próximo cartão" dentro do cartão (a círculo com seta, b seta que abre, c pílula com seta)
 *   cor=materia   o cartão na cor principal da matéria dele (ordem do dono, 17/12/2026), não no lima (logica/corCartao.ts)
 *   pilha=sem     sem as bordas da pilha embaixo do cartão; fica só a linha "Próximo: <matéria>" e "+N cartões"
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints da proposta)
 *   aviso=a|b     com "cor=materia", onde fica o aviso da grafia ("Faltou o acento."): a na faixa clara de baixo, no
 *                 vermelho do site (#B3261E); b no cartão, na cor do texto dele, e o vermelho só no sublinhado da letra
 *   menu=a|b      o seletor "Escolha sua matéria" (a: clique no nome escolhe só ela e já aplica, caixas para juntar;
 *                 b: grade de botões de matéria, um clique escolhe e aplica, Ctrl/Shift ou "Juntar várias" para várias)
 * Quando o dono escolher, a opção aprovada vira o padrão e este arquivo sai.
 */
export interface Proposta {
  des?: '2d';
  prox?: 'a' | 'b' | 'c';
  cor?: 'materia';
  pilha?: 'sem';
  carta?: string;
  menu?: 'a' | 'b';
  aviso?: 'a' | 'b';
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  if (p.get('des') === '2d') out.des = '2d';
  const prox = p.get('prox');
  if (prox === 'a' || prox === 'b' || prox === 'c') out.prox = prox;
  if (p.get('cor') === 'materia') out.cor = 'materia';
  if (p.get('pilha') === 'sem') out.pilha = 'sem';
  const menu = p.get('menu');
  if (menu === 'a' || menu === 'b') out.menu = menu;
  const aviso = p.get('aviso');
  if (aviso === 'a' || aviso === 'b') out.aviso = aviso;
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
