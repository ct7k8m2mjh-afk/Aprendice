# mat-2-progresso

- **Grupo:** Matérias
- **Título:** Gráfico do progresso dentro do cartão
- **Texto:** Em telas de notebook (cerca de 1100 a 1300 px), o gráfico dos últimos 14 dias passava da borda do cartão "Meu progresso". Agora o nome do dia aparece de dois em dois dias, sempre com o de hoje, e tudo cabe.
- **Antes (no ar):** gráfico encosta na borda
- **Depois:** dias de dois em dois, dentro do cartão
- **Imagens:** 1280x800, deviceScaleFactor 2, rolado até o cartão. Claro: Matemática. Escuro: História. Relógio fixo em 09/12/2026.

## Conferência (por dentro, não vai ao dono)
- Muda só onde vazava no computador: de 1101 a ~1300 px. Só computador (regra de 11/12): o container só existe acima de 1100 px; celular e tablet ficam como estão. 0 pixels em 1920, 1440 e 1366, claro e escuro.
- Nada passa da borda interna do cartão em 1280, 1200 e 1101; rótulos continuam "dom seg ter" (iniciais "S S D" foram recusadas como ambíguas em 20/11). Revisor independente: sem item.
- Arquivo: `app/src/estilo/telas.css` (bloco `@container mp`). Com Sim, o DESIGN.md (Matéria > Meu progresso) ganha a linha: "cartão estreito: rótulo de dois em dois dias, sempre o de hoje".
