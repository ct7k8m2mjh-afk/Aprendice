/**
 * Chave TEMPORÁRIA para os prints da página de aprovação do dono, lida da query do hash, por exemplo
 * "#/flashcards?m=mat&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints de uma proposta)
 * As opções aprovadas viraram padrão e as chaves delas saíram: em 18/12/2026 o cartão na cor da matéria com o anel do
 * resultado, a pilha sem as bordas, o seletor de matérias em botões, o botão do próximo com a seta desenhada ("prox") e a
 * letra que faltou em tons da matéria ("letra"); em 20/12/2026 o desenho 2D sem fundo ("des=2d") na opção A do lugar
 * ("lay=a"): texto do cartão centralizado e o desenho embaixo da pergunta (as opções b e c saíram); em 21/12/2026 o aviso
 * de grafia em cima da letra que faltou, com setinha ("aviso=cima"; a opção "baixo" saiu) e mais espaço entre o título e o
 * cartão ("respiro=1"), o cartão num tom suave da matéria ("tom=claro") com o nome da matéria pequeno no canto ("nome=pp")
 * e, no tema escuro, o contorno claro e fino em volta do desenho ("contorno=1"); em 22/12/2026 o cartão novo ("fc=a": tom
 * forte, quadro do desenho à esquerda, pergunta e caixa de resposta à direita, desenho também na correção), a caixa de
 * resposta ("caixa=1") e as cartas em leque atrás do cartão ("leque=1").
 */
export interface Proposta {
  carta?: string;
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}

/** aba=1 (proposta de 30/12/2026): os flashcards de cada matéria ficam na aba Flashcards, e na página da matéria há só o
 *  botão que leva para lá. Vale a visita toda, para dar para andar pelo site; aba=0 desliga. */
const CHAVE_ABA = 'ap-proposta-aba';
export function abaFlash(): boolean {
  if (typeof location === 'undefined' || typeof sessionStorage === 'undefined') return false;
  try {
    const v = /[?&]aba=([01])/.exec(location.hash)?.[1];
    if (v) sessionStorage.setItem(CHAVE_ABA, v);
    return sessionStorage.getItem(CHAVE_ABA) === '1';
  } catch { return false; }
}
/** para onde vai o botão Flashcards da matéria: a aba, já nela, ou (sem a chave) a tela de dentro da matéria */
export const linkFlash = (m: string): string => (abaFlash() ? `/flashcards?m=${m}` : `/m/${m}/flashcards`);
