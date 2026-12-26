# Ícones das matérias novas (pranchas)

- `app/conteudo-fonte/materias/ic/pranchas/`: pranchas aprovadas pelo dono (História, Filosofia, Sociologia, Inglês, Física, Geografia). Delas sai só o ícone principal da MATÉRIA (História, Filosofia, Sociologia e Inglês); as de Física e Geografia ficam guardadas como registro.
- `extrai_pranchas.py`: recorta o ícone da matéria com remoção de fundo local (rembg; máscaras salvas em `masc/`), tira a sombra da prancha e desenha a sombra de contato.
- Saída: a pasta passada na linha de comando (`python3 extrai_pranchas.py <pasta de saída>`, rodado de dentro de `ferramentas/icones/`). Estes recortes não estão mais no site: desde o comando 32 do dono (06/11/2026) a arte de cada matéria (`capas/ic-<m>.webp`) é montada por `app/scripts/capas.py` a partir de `docs/capas/<matéria>/` e mostrada por `app/src/ui/IconeMateria.tsx`.
- Ícones de TEMA não saem mais das pranchas (comandos 19 e 23 do dono, 06/11/2026): a fonte oficial é `docs/icones/<matéria>/` (PNG original guardado), convertida por `app/scripts/icones_tema.py`. Os recortes de tema das pranchas foram excluídos do site e deste código. Lugares de uso: `docs/icones/ONDE-USAR.md`.
