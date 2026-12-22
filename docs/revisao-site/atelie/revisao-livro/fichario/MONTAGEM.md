# Montagem das folhas organizadas no site (22/12/2026)

O desenho aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`; molde em `prototipo/organizado/`, porquê em `ORGANIZACAO.md`) substituiu o livro em passos. A primeira montagem do Fichário (passo a passo, folhas A, B e C, caixas de apoio, `fichario.css`) não foi ao ar e saiu do código; está no histórico do ramo até `a3b27ef82`.

## Como o código ficou
**Uma peça só monta qualquer assunto a partir dos dados.** A parada da lição e o tópico são a mesma página, com as mesmas partes.

| Arquivo | O que faz |
|---|---|
| `app/src/logica/folha.ts` | o formato da folha, as marcas do texto e a conferência dos dados |
| `app/src/logica/revisaoLivro.ts` | a lição (paradas, grupos, Confira), a busca e o progresso do aluno |
| `app/src/ui/revisao-livro/folha/` | `Caderno.tsx` (a mesa, as argolas, as abas, a figura, o exemplo), `Aula.tsx` (as partes da página), `html.ts` (o texto com fração, raiz, matriz e sinais desenhados), `figura.ts` (o ciclo e as figuras vivas) |
| `app/src/ui/revisao-livro/` | `Parada.tsx`, `Topico.tsx`, `Mapa.tsx`, `Confira.tsx`, `Vespera.tsx` |
| `app/src/estilo/folha.css` | o desenho das folhas (`livro.css` guarda o topo, o sumário e o tabuleiro) |
| `docs/revisao/mat/licoes/` e `folhas/` | o conteúdo; as figuras dos tópicos em `folhas/figuras/` |
| `app/scripts/figuras_folha.mjs`, `confere_folhas.cjs`, `confere_letras.py` | põem a figura no JSON; medem todas as páginas; acham letra que a fonte não tem |

## Decisões da montagem
- **O molde manda.** As 11 paradas, o mapa e os 4 tópicos do molde são iguais a ele, medidos nas três janelas.
- **O que se mexe:** no ciclo, o ponto P chega andando até o ângulo e o aluno pode arrastá-lo. Não muda nada do que se vê com a página parada.
- **Saiu da tela, e continua salvo:** o palpite escrito antes da explicação, o passo onde o aluno estava e o "marcado para rever" dos tópicos de Matemática. Nenhum dado do aluno é apagado.
- **Marca-texto:** vale nos parágrafos da página nova. Marca feita no texto antigo aparece no lugar se o trecho ainda existir; se não, aparece na Folha de véspera, na parada dela (`soltas`, 22/12/2026).
- **Lido:** a parada e o tópico ficam lidos quando o aluno segue adiante.
- **Confira e Folha de véspera** não estavam no molde: foram para a página de aprovação (`rev-confira-vespera`).
