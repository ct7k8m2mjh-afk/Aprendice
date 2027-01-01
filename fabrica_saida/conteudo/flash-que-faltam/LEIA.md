# Flashcards que faltam: primeiro lote (01/01/2027)

57 conteúdos com 30 questões ou mais e nenhum flashcard. Resultado: **48 ganharam cartão (56 cartões)** e **9 ficaram
sem cartão**, com o motivo. **Entraram no ramo do site em 01/01/2027**, com os 56 desenhos (ver `desenhos-51.md`) e os
`ajustes-ao-juntar.json` aplicados: daqui em diante, corrigir o cartão no arquivo da matéria, não aqui.

| Arquivo | O que é |
|---|---|
| `cartoes.txt` | onde se edita: um cartão por linha, com as duas questões e a cena do desenho |
| `cartoes.json` | o que `monta.py` gera, no formato do site; os campos com `_` são anotação e não vão ao ar |
| `fontes.json` | por cartão: a fonte do fato, a referência da pergunta (quem de fora pergunta aquilo, e como) e a da cena (a pergunta exata, onde se procurou, o que se tirou e o link) |
| `sem-cartao.json` | os 9 conteúdos sem cartão e o motivo |
| `ajustes-ao-juntar.json` | 11 cartões antigos em que sai um item de `quase`, porque ele vira a resposta de um cartão novo |
| `lentes/` | os 66 achados da coordenação (`coordenacao.json`), fatos, leitores às cegas e as 1.120 respostas de teste |
| `prova.sh`, `mede.ts` | somam os cartões aos do site numa cópia, rodam os testes e medem o corretor |

## Como foi posto no site (serve para o próximo lote)
1. Gerar o desenho de cada cartão pela `_cena` e conferir se não entrega a resposta nem contradiz o fato.
2. Somar a `flash` de cada matéria os cartões, sem os campos `_`: Biologia, Química, Matemática e Português em
   `app/conteudo-fonte/flash/`; Física, História e Geografia em `app/conteudo-fonte/materias/`.
3. Aplicar `ajustes-ao-juntar.json`. Nenhum cartão antigo muda de pergunta, resposta ou id.
4. No `.txt` de origem de cada desenho, pôr a linha `Referência:` com a cena de `fontes.json` (o `confere.sh` reprova sem ela).
5. Rodar `converte.py`, `confere_flash.ts` e os testes `flash*`.

## Conteúdos sem nenhum cartão, antes e depois (projetado)

| Matéria | Conteúdos | Sem cartão antes | Sem cartão depois | Questões nesses conteúdos, antes | Depois |
|---|---|---|---|---|---|
| bio | 75 | 27 | 17 | 968 (32%) | 311 (10%) |
| qui | 61 | 17 | 7 | 668 (21%) | 72 (2%) |
| mat | 84 | 31 | 21 | 1153 (29%) | 664 (16%) |
| fis | 74 | 19 | 18 | 304 (10%) | 269 (9%) |
| por | 57 | 27 | 15 | 1743 (33%) | 640 (12%) |
| his | 71 | 30 | 27 | 571 (22%) | 466 (18%) |
| geo | 74 | 21 | 19 | 383 (14%) | 318 (11%) |
| ing | 32 | 9 | 9 | 83 (3%) | 83 (3%) |
| fs | 90 | 44 | 44 | 354 (21%) | 354 (21%) |
| **Total** | **618** | **225** | **177** | **6227** | **3177** |
