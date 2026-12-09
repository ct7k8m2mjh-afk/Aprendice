# simulados-4-folha-escuro

- **Grupo:** Simulados
- **Título:** Folha de respostas mais fácil de ler
- **Texto:** Na folha de respostas da prova, a questão respondida fica quase igual à que falta, sobretudo no escuro. A respondida passa a ser uma casa preenchida, como numa folha de gabarito.
- **Rótulos:** Antes (no ar) · Depois
- **Prints:** 1440×900, claro e escuro, ENEM 2025 1º dia com 14 respondidas, 2 marcadas para revisar e a questão 22 aberta (`antes-claro.jpg`, `antes-escuro.jpg`, `depois-claro.jpg`, `depois-escuro.jpg`). O botão "Próxima" roxo nos prints é o que está no ar hoje; a troca dele é a proposta simulados-3.
- **Código:** `mudanca.patch` (só `app/src/estilo/telas.css`, regras da folha `.fr-q` e da legenda). Contraste respondida × vazia: de 1,2:1 (claro) e 1,3:1 (escuro) para 17:1 e 14:1; letra 17:1 e 14:1, número 11:1 e 7,7:1. Casa atual respondida ganha anel afastado 2px (sombra, para o foco do teclado continuar visível); o ponto "para revisar" ganha contorno creme de 1px sobre a casa preenchida. O modo "Resolução após cada resposta" (verde e vermelho) e o resultado não mudam (0 pixel). No ar, se tiver Sim: atualizar a regra "Folha de respostas" do DESIGN.md (hoje "cinza neutro, tinta 9%").
