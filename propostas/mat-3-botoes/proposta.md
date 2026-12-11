# mat-3-botoes

- **Grupo:** Matérias
- **Tipo:** Sim/Não
- **Título:** Um botão principal na correção
- **Texto:** Depois de responder, no computador, "Próxima questão" e o botão do painel tinham a mesma cor forte, lado a lado. Agora "Próxima questão" fica cinza e o painel guia o próximo passo.
- **Antes (no ar):** dois botões principais
- **Depois:** "Próxima questão" em cinza, o painel guia
- **Imagens:** 1440x900, deviceScaleFactor 2, logo depois de confirmar uma resposta errada (marcou B). Claro: Biologia (Pa7cb2b41). Escuro: Matemática (Ped0907b5).

## Conferência (por dentro, não vai ao dono)
- Só muda no computador com o painel ao lado, e só o botão (mesma altura, 54 px). 0 pixels em 1280, claro e escuro.
- Enter e seta continuam levando à próxima questão; foco continua no botão; contraste do botão cinza 11:1 a 13:1.
- Saiu no caminho: a opção "tirar o botão do cartão" (revisor: nas abas Teoria e Fonte não sobrava saída e o foco do teclado se perdia).
- Arquivos: `app/src/telas/Questao.tsx` e `app/src/estilo/correcao.css`. Patch na pasta.
