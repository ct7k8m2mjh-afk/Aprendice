# ent-2-textos

- **Grupo:** Login e entrada
- **Título:** Textos da entrada sem repetição
- **Texto:** Hoje a entrada repete "questões reais de prova" três vezes e "cada erro" duas. Cada texto passa a dizer uma coisa só, mais curto.
- **Rótulos:** Antes (no ar) · Depois
- **O que muda:** selo "ENEM e vestibulares de todas as regiões"; apresentação "Questões de prova com a fonte, do básico ao avançado. O que você errou volta para revisão na data certa."; 1º cartão "Conforme o que mais cai nas suas provas."; 2º cartão "Resolução comentada / Começa pela letra que você marcou."; faixa do painel "Treine por nível, no seu ritmo.". O título e o 3º cartão não mudam.
- **Prints:** 1440×900 claro e escuro (`antes-claro.jpg`, `antes-escuro.jpg`, `depois-claro.jpg`, `depois-escuro.jpg`). Extras 1280×800 e 1366×768, claro e escuro. Com o texto mais curto, em 1440×900 tudo passa a caber sem rolar.
- **Código:** `mudanca.patch` (só textos de `app/src/telas/Login.tsx`). Independe da ent-1-dobra; as duas juntas também funcionam.
