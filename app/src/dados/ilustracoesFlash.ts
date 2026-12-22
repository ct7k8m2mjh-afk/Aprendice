/**
 * Desenhos dos flashcards (opção A da proposta "Onde fica o desenho no cartão", aprovada pelo dono em 20/12/2026): um
 * WebP com transparência por cartão em public/ilustracoes/flash2d/<id do cartão>.webp, desenhado direto sobre a cor do
 * cartão, embaixo da pergunta, e revelado por uma caneta ao entrar (ui/Desenho2D.tsx). Recortado no conteúdo, sem fundo,
 * sem texto, letra ou número, e sem entregar a resposta.
 *
 * O mapa id do cartão → texto alternativo fica em dados/desenhos2d.json ({"<id>": {"alt": "..."}}): um desenho novo
 * entra só com o WebP e uma linha no JSON, sem mexer em código. O texto alternativo descreve o desenho sem dizer a
 * resposta. Cartão fora do mapa: sem desenho (só a pergunta).
 *
 * Origem: ilustrações do Aprendice, nenhuma de terceiros (prompt, modelo, job e remoção de fundo de cada uma em
 * conteudo-fonte/desenhos-flash/<id>.txt; a grade do mat-d001 é desenhada por código). Os 4 primeiros (bio-d004,
 * mat-d001, fis-d001 e qui-d018) são de 18/12/2026; os de todos os outros cartões foram feitos no Nano Banana 2 em
 * 21/12/2026, pelo Higgsfield (liberado pelo dono nesse dia) e pelo plugin do Google, com as 3 referências de estilo do
 * dono, conferidos um a um e aprovados pelo dono na página de aprovação em 21/12/2026 ("Desenho em cada cartão, nas 9
 * matérias"). Em 22/12/2026, 80 cartões trocaram de pergunta e de id: 53 ganharam desenho novo (aprovados pelo dono em
 * 22/12, "Desenhos das 53 perguntas novas") e 27 ficaram com o desenho de um cartão que saiu. No mesmo dia, os 8 que
 * faltavam ganharam ilustração ("Os 8 desenhos que faltavam, em ilustração", aprovada pelo dono em 22/12): todo cartão
 * tem desenho.
 */
import desenhos2d from './desenhos2d.json';

export const DESENHOS_2D: Readonly<Record<string, { alt: string }>> = desenhos2d;

export function urlDesenho2D(id: string): string {
  return import.meta.env.BASE_URL + 'ilustracoes/flash2d/' + id + '.webp';
}
