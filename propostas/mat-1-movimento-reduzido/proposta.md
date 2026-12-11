# mat-1-movimento-reduzido

- **Grupo:** Matérias
- **Urgente:** sim (aluno com "reduzir movimento" não vê a resolução inteira)
- **Título:** Resolução passo a passo para quem reduz movimento
- **Texto:** Com "reduzir movimento" ligado no aparelho, a resolução da correção mostrava só o último passo, sem como voltar. Agora ela abre no passo 1, com setas para avançar, sem animação.
- **Antes (no ar):** só o último passo aparece
- **Depois:** abre no passo 1, com setas
- **Imagens:** 1440x900, deviceScaleFactor 2, com "reduzir movimento". Claro: Biologia (Pa7cb2b41, marcou B). Escuro: Matemática (Ped0907b5, marcou B).

## Conferência (por dentro, não vai ao dono)
- Sem "reduzir movimento": 0 pixels de diferença em 1440 e 1280, claro e escuro (build antes x depois, relógio fixo).
- Com "reduzir movimento": 0 pixels em 1280; só muda o painel de 1440.
- Teclado (setas), botões, foco depois de "quadro final", sem rolagem lateral, sem erro no console, axe 0. Revisor independente: sem item pendente.
- Arquivo: `app/src/ui/ResolucaoAnimada.tsx`. Patch na pasta.
