/**
 * Chave TEMPORÁRIA para os prints da página de aprovação do dono, lida da query do hash, por exemplo
 * "#/flashcards?m=mat&carta=mat-d001". Sem a chave, o site fica exatamente como está.
 *   carta=<id>    a sessão da aba Flashcards começa por esse cartão (só para tirar os prints de uma proposta)
 *   caixa=1       a caixa de resposta do modelo do dono ("Sua resposta", campo grande, "Enviar resposta", "Pedir pista" e
 *                 "Ver gabarito") numa folha clara embaixo da pergunta (proposta de 21/12/2026)
 *   fc=a          o cartão novo (pedido do dono em 22/12/2026: cor mais forte, proporção e o cartão inteiro como foco),
 *                 no estilo que ele escolheu pelo print ("gostei deste estilo"): o desenho num quadro à esquerda, na
 *                 altura toda; à direita a pergunta e, embaixo dela, a caixa de resposta; animação mais rápida
 *   leque=1       com fc=a: atrás do cartão, até 3 cartas inclinadas, cada uma na cor da matéria dos próximos cartões,
 *                 que trocam de lugar ao passar (pedido do dono em 22/12/2026, com a referência das fichas em leque)
 * As opções aprovadas viraram padrão e as chaves delas saíram: em 18/12/2026 o cartão na cor da matéria com o anel do
 * resultado, a pilha sem as bordas, o seletor de matérias em botões, o botão do próximo com a seta desenhada ("prox") e a
 * letra que faltou em tons da matéria ("letra"); em 20/12/2026 o desenho 2D sem fundo ("des=2d") na opção A do lugar
 * ("lay=a"): texto do cartão centralizado e o desenho embaixo da pergunta (as opções b e c saíram); em 21/12/2026 o aviso
 * de grafia em cima da letra que faltou, com setinha ("aviso=cima"; a opção "baixo" saiu) e mais espaço entre o título e o
 * cartão ("respiro=1"), o cartão num tom suave da matéria ("tom=claro") com o nome da matéria pequeno no canto ("nome=pp")
 * e, no tema escuro, o contorno claro e fino em volta do desenho ("contorno=1").
 */
export interface Proposta {
  carta?: string;
  caixa?: boolean;
  fc?: 'a';
  leque?: boolean;
}

/** Lê as chaves de proposta de um texto de busca ("?a=1&b=2", "a=1&b=2") ou de um hash inteiro ("#/rota?a=1"). */
export function lePropostaDe(texto: string | null | undefined): Proposta {
  const t = texto || '';
  const q = t.includes('?') ? t.slice(t.indexOf('?') + 1) : t.startsWith('#') ? '' : t;
  const p = new URLSearchParams(q);
  const out: Proposta = {};
  const carta = p.get('carta');
  if (carta && /^[a-z]{2,4}-[a-z0-9-]{1,40}$/.test(carta)) out.carta = carta;
  if (p.get('caixa') === '1') out.caixa = true;
  const fc = p.get('fc');
  if (fc === 'a') out.fc = fc;
  if (p.get('leque') === '1') out.leque = true;
  return out;
}

/** As chaves da página aberta agora (nada fora do navegador, como nos testes). */
export function propostaAtual(): Proposta {
  return typeof location === 'undefined' ? {} : lePropostaDe(location.hash);
}
