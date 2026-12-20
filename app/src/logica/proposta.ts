/**
 * Chaves TEMPORÁRIAS de proposta visual (página de aprovação do dono): lidas da query do hash, por exemplo
 * "#/flashcards?m=mat&des=2d&lay=a&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   des=2d        o desenho do flashcard (WebP sem fundo) direto sobre a cor do cartão, revelado por uma caneta ao entrar
 *                 (ui/Desenho2D.tsx)
 *   lay=a|b|c     (só junto com des=2d) o lugar do desenho no cartão e o texto do cartão CENTRALIZADO (pergunta, resultado,
 *                 palavra certa e aviso), pedido do dono em 20/12/2026 sobre a proposta des=2d ("o texto deve ser
 *                 centralizado. o lugar do desenho não está bom, porém, o desenho está"):
 *                   a  o desenho embaixo da pergunta, centralizado e menor; na correção ele sai
 *                   b  duas colunas: a pergunta centralizada na dela (dois terços, não no eixo do cartão) e o desenho ao
 *                      lado (um terço, na altura aprovada); na correção ele vira a miniatura ao lado do resultado
 *                   c  a pergunta sozinha no centro do cartão e o desenho pequeno no canto de cima, à direita, onde fica
 *                      também na correção
 *                 Sem lay, o des=2d fica como estava; sem des=2d, lay não é lida e nada muda.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints da proposta)
 * Aprovados em 18/12/2026 e já padrão (as chaves saíram): o cartão na cor da matéria com o anel do resultado, a pilha
 * sem as bordas e o seletor de matérias em botões; e o botão do próximo cartão dentro do cartão, à direita da palavra
 * certa, com a seta desenhada (a chave "prox=d" saiu). Padrão por ordem do dono (18/12/2026: "o cartão precisa ter uma única
 * cor completa"), sem chave: a faixa de baixo e a letra que faltou em tons da matéria (a chave "letra" saiu).
 * Quando o dono escolher, a opção aprovada vira o padrão e a chave sai.
 */
export type LugarDesenho = 'a' | 'b' | 'c';
export interface Proposta {
  des?: '2d';
  lay?: LugarDesenho;
  carta?: string;
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  if (p.get('des') === '2d') {
    out.des = '2d';
    const lay = p.get('lay');
    if (lay === 'a' || lay === 'b' || lay === 'c') out.lay = lay;
  }
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
