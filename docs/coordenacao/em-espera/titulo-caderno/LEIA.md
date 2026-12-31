# titulo-caderno: só o título da página cresce

Pedido do dono (`letras-fixas-2`, 31/12/2026, 21h04 UTC): "Eu pedi para mudar o tamanho da fonte apenas em REGRA SIMPLES DE TRES. Os outros NAO!"
**Quem põe na página é a coordenação. Não juntar ao site antes do Aprovo.**

Linha para o fim de `const P` (fotos `tcA-*` e `tcD-*` desta pasta, em `img/`):

```json
{"id": "titulo-caderno", "grupo": "Revisão de Matemática: caderno", "titulo": "Só o título da página ficou maior", "texto": "O título, como \"Regra de três simples\", cresceu. Nenhuma outra letra mudou de tamanho.", "antes": "tcA", "depois": "tcD", "rotA": "No ar hoje", "rotD": "Título maior", "telas": [["pc", "Caderno"], ["longo", "Título comprido"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

- **O que muda:** o título vai de 35 para 58 px da folha (28,2 para 46,7 na tela, em 1440 x 900). Onde sobra espaço, o texto da folha esquerda desce uma linha da pauta (com título em duas linhas, até três). Desenho nenhum encolhe.
- **Comprido:** diminui até 49; daí em diante, duas linhas: em 1440 x 900, G03-1, G05-1, G28-1, M11.5-3 e M16.2-2. Em M08.4-1 as duas linhas não cabem: fica em uma, com 47,5. Na janela baixa, sempre uma linha.
- **Prova:** `ferramentas/visual/compara_letras.cjs` compara, texto por texto, o site no ar e a proposta.

## Ainda têm letra maior que o título (não mexi)
Tamanho da letra em px, na tela, medido com `MEDIDA=corpo node ferramentas/visual/titulo_maior.cjs`.
- **1440 x 900 (22):** G04-3, G06-1, G06-3, G07-3, G21-1, G23-1, G23-2, G26-1, G33-1, M04.2-2, M06.3-1, M07.4-3, M08.1-2, M08.4-1, M08.5-2, M09.1-2, M10.2-2, M12.3-3, M13.1-3, M13.9-2, M14.1-1, M17.2-2. Em 19 é a resposta ou a regra à mão (43,5) contra um título comprido (38,3 a 43,1); em M06.3-1, M14.1-1 e M17.2-2 é o desenho (54,4, 50,6 e 48,6 contra 46,7).
- **1366 x 657 (5):** G03-1, G05-1, M06.3-1, M08.4-1, M16.2-2.
