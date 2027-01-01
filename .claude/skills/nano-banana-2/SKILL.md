---
name: nano-banana-2
description: Gera e edita imagens com o Nano Banana 2 (Gemini 3.1 Flash Image, do Google) — ilustrações, ícones, capas, fundos e imagens de proposta para o Aprendice, a partir de um texto e, se quiser, de imagens de referência. Use quando o dono pedir imagem gerada, quando uma proposta visual precisar de ilustração própria, ou para variar uma imagem existente.
---

# Nano Banana 2 (Gemini 3.1 Flash Image)

Gera imagens pela API do Gemini com o script `scripts/gera_imagem.py` (sem dependências além do Python 3).

```bash
python3 .claude/skills/nano-banana-2/scripts/gera_imagem.py \
  --prompt "descrição detalhada da imagem" \
  --saida /caminho/da/imagem.png \
  [--ref referencia.png]      # até 14 imagens de referência (estilo, objeto, edição)
  [--proporcao 1:1|4:3|16:9|9:16] [--tamanho 1K|2K|4K]
```

## Por onde gerar
O modelo é sempre o Nano Banana 2. Os dois caminhos são permitidos:
- **Conector Higgsfield** (modelo `nano_banana_2`): é quem gera desde 22/12/2026, porque a conta do Google está sem crédito pré-pago (erro 402).
- **Este script** (API do Gemini): é o caminho preferido quando a conta do Google tem crédito.

Antes de gerar:
- **Teto de crédito.** Diga o teto de crédito do lote antes de começar e confira o saldo antes e depois (no Higgsfield, a ferramenta `balance`). Passar do teto é decisão do dono (`CLAUDE.md`, "Trabalho autônomo"). O gasto vai na entrega. Como gastar pouco: `docs/design/ferramentas-por-tarefa.md`.
- **Nada de nome, e-mail ou projeto no prompt.** O pedido vai a um serviço de fora (princípio 10): não escreva o nome do dono nem de outra pessoa, nenhum e-mail e nem o nome do projeto. Descreva só o desenho, as cores e o estilo.

Como chegou aqui: em 21/12/2026 a API do Gemini deu 403 por cobrança na conta do Google, e por isso o dono liberou o Higgsfield ("liberado O USO DE HIGGSFIELD PARA GERAR IMAGENS"), o que revoga a regra de 20/12/2026 ("só este plugin"). No mesmo dia a conta voltou e o dono mandou trocar para ela ("Troca para o Google").

## Chave
A chave do Gemini é um **segredo de rede** do ambiente (host `generativelanguage.googleapis.com`, cabeçalho
`x-goog-api-key`), cadastrado pelo dono nas configurações do ambiente. Nunca peça a chave no chat nem a grave em
arquivo ou variável. Se o script responder 401/403, leia a mensagem de erro que ele mostra: sem chave cadastrada, avise o dono; o 403 também pode ser cobrança na conta do Google (foi o caso em 21/12/2026). O 402 é falta de crédito pré-pago na conta do Google (é o caso desde 22/12/2026): gere pelo conector Higgsfield.

## Regras do Aprendice (CLAUDE.md)
- **Imagem gerada é proposta visual:** vai para a página de aprovação e só entra no site com o Aprovo do dono
  (decisão do dono, 11/11/2026; página de 02/12/2026).
- **Princípio 8:** nada de emoji nem visual "de IA" genérico; siga as cores do `DESIGN.md` e de
  `docs/cores/paleta.json` (cor de cada matéria; fundo no tom da superfície onde a imagem vai: véu da matéria dentro dela, creme fora, ou transparente; nunca branco nem preto).
  Desenho que ensina é ilustração 2D como a dos flashcards (dono, 30/12/2026: "Nao é realista. É 2D"); os ícones de `docs/icones/`
  são 3D e valem só para ícone de tema. O camaleão é à parte: no caderno ele é o 3D do modelo original (dono, 31/12/2026; `docs/mascote/README.md`). Escreva no prompt as cores em hexadecimal e o estilo exato.
- **Princípio 12:** nunca peça para copiar uma obra, marca ou personagem existente; use referências só para estilo.
- **Questão de prova nunca é gerada nem redesenhada** (princípio 1): o print da prova é sempre o original.
- Guarde o prompt usado junto da imagem (mesmo nome, `.txt`), para refazer ou variar depois.
- Confira a imagem antes de mostrar: texto escrito dentro da imagem costuma sair errado; prefira imagens sem texto
  e ponha o texto no HTML.
