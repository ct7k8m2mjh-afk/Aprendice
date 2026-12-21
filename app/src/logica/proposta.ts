/**
 * Chave TEMPORÁRIA para os prints da página de aprovação do dono, lida da query do hash, por exemplo
 * "#/flashcards?m=mat&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints de uma proposta)
 *   tom=claro|medio  o cartão do flashcard num tom suave da matéria (proposta de 21/12/2026, logica/corCartao.ts,
 *                 corSuave): claro (tom claro no tema claro, tom fundo no escuro) ou medio
 *   nome=1        o nome da matéria grande e apagado no alto do cartão, na cor da matéria (proposta de 21/12/2026)
 *   aviso=cima|baixo  o aviso de grafia ("Faltou a cedilha.") junto da letra que faltou, em cima ou embaixo dela, com
 *                 uma setinha (proposta de 21/12/2026); sem a chave, centralizado embaixo da palavra, como hoje
 * As opções aprovadas viraram padrão e as chaves delas saíram: em 18/12/2026 o cartão na cor da matéria com o anel do
 * resultado, a pilha sem as bordas, o seletor de matérias em botões, o botão do próximo com a seta desenhada ("prox") e a
 * letra que faltou em tons da matéria ("letra"); em 20/12/2026 o desenho 2D sem fundo ("des=2d") na opção A do lugar
 * ("lay=a"): texto do cartão centralizado e o desenho embaixo da pergunta (as opções b e c saíram).
 */
export interface Proposta {
  carta?: string;
  tom?: 'claro' | 'medio';
  nome?: boolean;
  aviso?: 'cima' | 'baixo';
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
  if (p.get('nome') === '1') out.nome = true;
  const aviso = p.get('aviso');
  if (aviso === 'cima' || aviso === 'baixo') out.aviso = aviso;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
