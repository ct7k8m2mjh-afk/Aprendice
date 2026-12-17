# Lote dos flashcards de uma palavra (16/12/2026)

Proposta "flash-cartao-liso" aprovada pelo dono em 16/12/2026; método em `../flash-1palavra-amostra/METODO.md`.

## Como rodou
A chave da API deste ambiente (APRENDICE_API_KEY) foi recusada (401 "invalid x-api-key"): nada foi enviado nem gasto.
O lote rodou como a amostra, com agentes separados do Claude Code em cada lente (gasto de créditos do Console: US$ 0,00;
registrado em `fabrica_saida/gastos.csv`). O programa para Batches (`ferramentas/fabrica/flash_refaz_api.py`) fica
pronto para quando a chave for trocada; os passos locais estão em `ferramentas/fabrica/flash_refaz_passos.py`.

Etapas por matéria, cada uma com um agente que não fez a anterior (pastas `s1`…`s6`):
1. escritor (`s1-escritor`): refaz cada cartão com o mesmo id e conteúdo (refazer, trocar ou remover);
2. leitor cego (`s2-cego`): só as perguntas, sem as respostas; caça a segunda resposta certa e as colisões;
3. lente de fatos (`s3-fatos`): com o relatório do leitor cego; fatos, contas (python3), fontes (nunca site didático), `aceita`, `quase`;
4. lente didática (`s4-didatica`): memorizar, pergunta curta, "Foi quase" justo; dúvida de fato vira alerta;
5. lente de fatos de novo (`s5-fatos2`): no que mudou depois da 3 e nos alertas, de novo como leitor cego;
6. dicionário de Fís, His, Geo, Ing e Fil/Soc (`s6-dic`): escritor das formas de cada resposta → lente de fatos.
Depois, no corretor do site (`app/scripts/confere_flash.ts`): verso e cada `aceita` dão "certo", cada `quase` dá "Foi quase",
nenhuma resposta repetida. Todas as 9 matérias passaram.

Os ids não mudaram (princípio 7). Os 20 cartões de Fís e His da amostra foram mantidos (sem os campos `exemplo`).

## Resultado
| matéria | cartões | refeitos | trocados | da amostra | removidos |
|---|---|---|---|---|---|
| bio | 73 | 68 | 5 | 0 | 0  |
| qui | 67 | 56 | 11 | 0 | 0  |
| mat | 67 | 65 | 2 | 0 | 0  |
| por | 60 | 56 | 4 | 0 | 0  |
| fis | 60 | 49 | 1 | 10 | 0  |
| his | 59 | 44 | 5 | 10 | 1 (his-d011) |
| geo | 59 | 53 | 6 | 0 | 1 (geo-d034) |
| ing | 56 | 28 | 28 | 0 | 4 (ing-d003, ing-d007, ing-d016, ing-d062) |
| fs | 58 | 50 | 8 | 0 | 2 (fs-d030, fs-d045) |
| total | 559 | 469 | 70 | 20 | 8 |

Dicionário novo (verbetes com termo e formas): fis 23, his 59, geo 56, ing 55, fs 56.

## Onde ficou
- Bio, Quí, Mat, Por: `app/conteudo-fonte/flash/<m>.json` (`flash` e `flash_img`; o converte lê esse arquivo no lugar
  do `app-atual/<m>/dados.json`, que não se altera).
- Fís, His, Geo, Ing, Fil/Soc: `flash` e `dic` em `app/conteudo-fonte/materias/<m>.json`.

## Correção (qui-p15 e qui-p17)
A unidade citada na pergunta não vale mais de graça na resposta: "10 mg/L" para "10 g/L" e "4 mol/L" para pH 4 não
saem "certo" (`app/src/logica/correcao.ts`, teste `app/src/testes/flashUnidade.test.ts`).
