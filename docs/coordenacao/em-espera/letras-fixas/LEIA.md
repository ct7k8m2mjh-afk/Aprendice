# letras-fixas (site inteiro)

Pedido do dono, 31/12/2026, 00h51: "Voce deve escolher e classificar as fontes que vao ser usadas no app e deixa las de modo fixos nos mesmo lugares sempre me traga opcoes".

Imagens `fx0` a `fx2`, cada uma com `mapa`, `caderno`, `correcao`, `materia`, `flash`, `note` e `escuro`. Linha para o fim de `const P`:

```json
{"id": "letras-fixas", "grupo": "Site inteiro: letras", "titulo": "Cada letra sempre no mesmo lugar", "texto": "Hoje a explicação aparece em três letras, conforme a tela. Aqui cada papel tem uma só, sempre no mesmo lugar; eu ficaria com a que deixa a questão com cara de prova impressa.", "opcoes": [["fx0", "Como está hoje"], ["fx1", "Explicação de livro"], ["fx2", "Explicação e questão de livro"]], "telas": [["mapa", "O mapa das letras"], ["correcao", "Questão corrigida"], ["caderno", "Caderno"], ["materia", "Matéria"], ["flash", "Flashcard"], ["note", "Janela de notebook"], ["escuro", "Escuro"]]}
```

- As telas são uma prova por cima do site; nada está no código. O que muda, medidas, provas e como aplicar: `docs/design/referencias/letras-fixas/LEIA.md`.
- Apagar esta pasta quando a proposta estiver na página.
