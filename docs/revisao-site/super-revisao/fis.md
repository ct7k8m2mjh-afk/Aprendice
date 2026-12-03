# Super revisão — Física (sessão SR-4)

Roteiro: `PROTOCOLO.md` e `FLUXO-NOVO.md`; papéis dos agentes: `papeis-sr1.md` (seções PROFESSOR, ALUNO LEIGO,
CORRETOR, PROFESSOR NOVO, CRÍTICO DE TELA e "Fluxo novo"); ferramentas: `ferramentas/super-revisao/checa.py` (programa,
100% das questões), `ferramentas/super-revisao/sr.py` (`subs fis`, `lote fis <sub> <k>`, `leigo`, `leigo-confere`,
`aplica`).
Antes de começar: `cd app && python3 scripts/converte.py` (precisa de `scipy`).

Ciclo de cada lote (até 15 questões do mesmo conteúdo): programa → professor (modelo padrão) + aluno leigo (`haiku`) em
paralelo → segundo professor só com sinal de risco → corretor escreve `<lote>.patch.json` → `sr.py aplica` → professor
novo confere as mudanças → leigo novo refaz as que falharam (até 3 tentativas) → commit por conteúdo. Crítico de tela
(`sonnet`) por conteúdo.

## Andamento

| Conteúdo | Questões | Achados | Corrigidos | Questões corrigidas | Leigo: acertou de primeira | Gabarito checado |
|---|---|---|---|---|---|---|

## Para a coordenação

- **Avaliar anulação** P3ec4878b (UNIRG 2021, F01.3, robô; oficial D): o texto diz que o robô "girou 150° no sentido
  anti-horário"; ao pé da letra o ângulo entre os deslocamentos é 150° e o deslocamento dá cerca de 2,05 m, a IV fica
  falsa e nenhuma alternativa fecha. O dado √45 = 6,7 do próprio enunciado mostra que a banca usou 30° entre os
  vetores (cerca de 6,7 m), que dá a D. Dois professores, cada um sozinho, marcaram D e apontaram a mesma
  incoerência. Sem gabarito publicado à vista (unirg.edu.br bloqueado nesta sessão). A resolução ficou com o oficial e
  explica a leitura da banca.

## CONTINUAR DE: F01.1 (lotes 1 e 2 no professor e no aluno leigo)
Arquivos de trabalho em `trabalho/` (fora do git). Se sumirem, refaça desde o `sr.py lote`.
