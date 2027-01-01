# titulo-caderno: só o título da página cresce

Pedido do dono (`letras-fixas-2`, 31/12/2026, 21h04 UTC): "Eu pedi para mudar o tamanho da fonte apenas em REGRA SIMPLES DE TRES. Os outros NAO!"
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.**

Linha para o fim de `const P` (fotos `tcA-*` e `tcD-*` desta pasta, em `img/`):

```json
{"id": "titulo-caderno", "grupo": "Revisão de Matemática: caderno", "titulo": "Só o título da página ficou maior", "texto": "O título, como \"Regra de três simples\", cresceu. Nenhuma outra letra mudou de tamanho.", "antes": "tcA", "depois": "tcD", "rotA": "No ar hoje", "rotD": "Título maior", "telas": [["pc", "Caderno"], ["longo", "Título comprido"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

- **O que muda:** o título vai de 35 para 58 px da folha (28,2 para 46,7 na tela, em 1440 x 900). Onde sobra espaço, o texto da folha esquerda desce uma linha da pauta (com título em duas linhas, até três). Desenho nenhum encolhe.
- **Comprido** (melhoria depois das fotos, a pedido da coordenação; as fotos da página são do commit 7fca05a48): vai para duas linhas no tamanho cheio e só diminui se elas não couberem. Em 1440 x 900, 30 títulos em duas linhas e 7 menores (47,5 a 55,5 px da folha: G15-1, G23-1, G26-1, M03.3-2, M08.2-3, M08.4-1, M14.2-1). Preposição e última palavra não ficam sozinhas. Na janela baixa, sempre uma linha.
- **Prova:** `ferramentas/visual/compara_letras.cjs` compara, texto por texto, o site no ar e a proposta.

## Ainda têm letra maior que o título (não mexi)
Tamanho da letra em px, na tela, medido com `MEDIDA=corpo node ferramentas/visual/titulo_maior.cjs`.
- **1440 x 900 (6; eram 22):** G23-1, G26-1 e M08.4-1 (título de 38,3 a 41,5 contra 43,5: duas linhas não cabem sem encolher o desenho); M06.3-1, M14.1-1 e M17.2-2 (o desenho: 54,4, 50,6 e 48,6 contra 46,7).
- **1366 x 657 (5, as mesmas de antes):** G03-1, G05-1, M06.3-1, M08.4-1, M16.2-2.
