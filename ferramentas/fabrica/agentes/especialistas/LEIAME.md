# Especialistas por matéria (decisão do dono, 03/11/2026)

Cada matéria tem a sua banca: professores doutores/mestres na área (um arquivo por matéria nesta pasta).
Toda questão é encaminhada pela `materia` ao especialista certo, em todas as etapas:

1. **Resolvedor** = especialista da matéria + `../BRIEF_RESOLVEDOR.md`.
2. **Corretor 1 (fatos)** = OUTRO especialista da mesma matéria (agente diferente, não vê o raciocínio do primeiro antes de resolver) + `../BRIEF_LENTE_FATOS.md`.
3. **Corretor 2 (didática)** = especialista da matéria com olhar de professor + `../BRIEF_LENTE_DIDATICA.md`.
4. **Corretor 1 volta** em tudo que mudou.

Na fábrica pela API valem as quatro etapas acima (`docs/fabrica-de-conteudo-api.md`). Nas sessões de resolução com agentes (dono, 11/11/2026): o resolvedor confere a si mesmo e um conferente por lote faz fatos e didática numa passada, reconferindo só o que foi corrigido; sem rodadas extras; na dúvida, a questão fica pendente.

Lote = questões de UMA matéria (nunca misturar matérias no mesmo agente).
Matérias do site: bio qui mat por fis geo his fs ing (fs = Filosofia e Sociologia, uma matéria só desde o comando 18). Especialistas: fil.md para os temas L* e soc.md para os temas S* de fs; o campo "materia" da questão é "fs".

## Questões Aprendice (decisão do dono, 05/11/2026)
O site pode ter questões criadas por ele, sempre identificadas como "Questão Aprendice" (nunca como questão de vestibular).
- Quem cria: o especialista da matéria, a partir do que as provas cobram (raio-x por instituição), no estilo e no nível das bancas.
- Gabarito: definido pelo especialista e confirmado por OUTRO especialista da mesma matéria, que resolve sem ver a resposta.
- Passa pelas mesmas etapas da banca (resolvedor, fatos, didática, fatos volta); nada vai ao ar sem todas.
- Nunca copiar nem "adaptar" questão de prova real.
