# Encomenda — flashcards de uma palavra (amostra, 16/12/2026)

Regra do dono (16/12/2026): "As perguntas dos flash cards devem ser feitas cuidadosamente visando ter como resposta
apenas UMA PALAVRA." Complementos do dono no mesmo dia: a resposta é uma palavra ou uma palavra composta
(ex.: Hemólise, Auxina, Bomba de sódio-potássio; ou um número/símbolo, com unidade quando houver); o objetivo do
flashcard é MEMORIZAR, por isso textos curtos.

## O que se faz com cada cartão
- O `id`, o `mod`, o `peso` NÃO mudam (o progresso do aluno está preso ao id). O `sub` só muda se o cartão for trocado
  por outro do mesmo tema e o conteúdo novo pedir.
- Reescreva `frente`, `verso`, `essencial`, `aceita`, `erro_comum` (e `tipo`, `exemplo`, `fonte` se preciso).
- `frente`: pergunta o mais curta possível (meta 60, teto 90 caracteres), direta, sem ambiguidade. Quem sabe o
  conteúdo tem certeza da resposta, e a resposta não serve para outra pergunta parecida. Pede o que a prova cobra
  (aplicar, reconhecer, explicar o efeito), no estilo das discursivas (docs/pesquisa/mapa_discursivas.md), nunca
  só "qual o nome do conceito X" de manual.
- `verso`: SÓ a resposta — uma palavra ou palavra composta, ou um número com unidade. Nada de explicação no verso.
- `essencial`: [a palavra-chave da resposta] (a correção do site procura esse termo).
- `aceita`: formas equivalentes certas (sinônimo, sigla, plural/singular, grafia com e sem acento, número escrito de
  outro jeito: "2,5 kWh", "2.5 kWh", "2,5"). Nunca aceitar algo errado.
- `erro_comum`: uma frase curta (até ~80 caracteres) com o erro típico.
- `exemplo`: opcional; só se ajudar a lembrar, até ~80 caracteres; senão omita.
- `fonte`: livro com edição, prova oficial com link, site institucional ou enciclopédia reconhecida. NUNCA site
  didático (Brasil Escola, Mundo Educação, Prepara Enem, InfoEscola, Toda Matéria, Só Física, Stoodi, Descomplica,
  Wikipedia). Pode manter a fonte atual se ela continua tratando do fato.
- Fração: evite; se indispensável, "a/b" (o site empilha). Sem emoji. Português do Brasil.
- Se o cartão não consegue ter resposta de uma palavra sem ficar fraco: troque por outro cartão do MESMO conteúdo
  (`sub`) que consiga (marque `troca: true`). Se nem assim, `remover: true` com o motivo.
- Não repetir a resposta de outro cartão da mesma matéria (lista dos 60 cartões atuais em
  app/conteudo-fonte/materias/<m>.json, campo `flash`).
