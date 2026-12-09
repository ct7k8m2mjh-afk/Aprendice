# simulados-3-proxima-neutro

- **Grupo:** Simulados
- **Título:** Botão "Próxima" sem trocar de cor
- **Texto:** Na prova inteira, o botão "Próxima" (e "Entregar simulado" na última) muda de cor a cada questão, conforme a matéria. Ele passa a ficar sempre na cor do "Entregar" da barra.
- **Rótulos:** Antes (no ar) · Depois
- **Prints:** 1440×900, claro e escuro, ENEM 2025 1º dia, em duas matérias de cores diferentes: questão 20, Português (`antes-q20-claro.jpg`, `antes-q20-escuro.jpg`, `depois-q20-claro.jpg`, `depois-q20-escuro.jpg`) e questão 90, História, a última, com "Entregar simulado" (`antes-q90-*`, `depois-q90-*`). Se a página aceitar só um par, usar o da questão 90.
- **Código:** `mudanca.patch` (`app/src/telas/SimuladoExec.tsx` e `app/src/estilo/sistema.css`). Vale também para "Confirmar e ver resolução" no modo com resolução. O simulado por conteúdo não muda (0 pixel em 1440 e 1280, claro e escuro); o nome da matéria no topo da questão continua na cor dela. O anel de foco do teclado no botão também fica neutro. Revisor independente: nada bloqueia; testes iguais à base.
