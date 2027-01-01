# Ícones de tema — onde entram no site (comandos 19 e 23, dono, 06/11/2026)

> **Aviso de 31/12/2026.** Guia em uso (`CLAUDE.md`, princípio 8), com três ressalvas. A medida "74 px no celular" está parada: só computador desde 13/12/2026. O "Filtro de temas nos flashcards" não existe mais no site: a tela `telas/Flashcards.tsx` saiu em 30/12/2026. A coluna "O que fazer" da tabela dos subtemas é trabalho já feito, e o resultado continua valendo: o ponto está no tema, na questão, no treino e na busca, o título da escada não tem ícone e o cartão de flashcard não tem subtema.

Arquivos: `docs/icones/<matéria>/<id do tema>-<nome>.png`. O id no nome é o `mod.id` do site.

**Todas as matérias já têm ícones novos de tema** (aprovados pelo dono; Biologia e Química em 06/11, as outras sete em 06/11/2026, comando 23):
| Matéria | Pasta | Temas |
|---|---|---|
| Biologia | `docs/icones/biologia/` | B01 a B12 (12) |
| Química | `docs/icones/quimica/` | Q01 a Q12 (12) |
| Matemática | `docs/icones/matematica/` | M01 a M17 (17) |
| Português | `docs/icones/portugues/` | P01 a P12 (12) |
| Física | `docs/icones/fisica/` | F01 a F12 (12) |
| Geografia | `docs/icones/geografia/` | G01 a G13 (13; G13 Pensamento geográfico, 11/11/2026) |
| História | `docs/icones/historia/` | H01 a H08 (8) |
| Inglês | `docs/icones/ingles/` | I01 a I04 (4) |
| Filosofia e Sociologia | `docs/icones/filosofia-sociologia/` | L01 a L08 e S01 a S08 (16) |

Ícones com ressalva (usar o atual até o dono mandar nova versão): ver comando 23 em `docs/comandos-do-dono.md`.

**No site (comando 23 feito):** as nove matérias usam só estes ícones de tema (`app/scripts/icones_tema.py` gera `public/conteudo/<m>/ic/<id>.webp` e `app/src/dados/iconesTema.ts`; Filosofia e Sociologia é a matéria `fs`, pasta `filosofia-sociologia/`). G03-clima: o véu quase transparente do quadro (alfa até 29) é apagado no WebP (alfa até 32 vira 0). H07: o capacete sozinho. Os recortes antigos de tema das pranchas (`app/conteudo-fonte/materias/ic/<m>/`) e o código que os gerava foram excluídos; as pranchas ficam guardadas em `app/conteudo-fonte/materias/ic/pranchas/`, sem uso no site (o ícone da matéria vem das peças das capas, comando 32).
Visual (ver `exemplo-faixa-de-temas.png`, só o visual, não a ordem): o objeto fica INTEIRO DENTRO de um círculo claro; sem sombra; ao passar o mouse ou focar pelo teclado, o círculo com o ícone salta 10 px para cima e fica no alto enquanto o mouse estiver em cima (dono, 09/11/2026; com "reduzir movimento", não se move). No toque não há efeito: abre o tema.

## Recebem o ícone do tema (círculo)
| Onde | Código | Tamanho atual |
|---|---|---|
| Faixa de temas no topo da matéria (rolagem lateral) — lugar principal | `telas/Materia.tsx` `FaixaTemas`, `.ft-ic` | 112 px |
| Faixa compacta dentro do tema e da escada | `FaixaTemas compacta` em `Tema.tsx` e `Escada.tsx` | 76 px |
| Cabeçalho da página do tema | `telas/Tema.tsx` `.tp-ic` | 100 px; 74 px no celular até 420 px (decisão do dono, 20/11/2026) |
| Filtro de temas nos flashcards | `telas/Flashcards.tsx` `.fl-tema` | 36 px |

## Subtemas: ponto na cor da matéria, nunca ícone (decisão do dono, 06/11)
Onde aparece um subtema, no lugar do ícone vai um **pontinho na cor principal da matéria** (`docs/cores/paleta.json`), igual ao do protótipo: o ponto de 6 a 8 px antes do nome nos grupos e itens do menu (`app-atual/design/shell.html`, `.grupo::before` e `.legenda span::before`). Mesmo tamanho e alinhamento em todo o site.
| Onde | Código | O que fazer |
|---|---|---|
| Lista de conteúdos dentro do tema | `telas/Tema.tsx` `.tp-enc` (64 px) | trocar o ícone pelo ponto; ficam ponto, nome, frase, progresso |
| Título da escada | `telas/Escada.tsx` h1 (44 px) | tirar o ícone (o título já tem a cor da matéria) |
| "Teoria desta questão" e conteúdos relacionados | `telas/Questao.tsx`, `telas/Treino.tsx` (34 px) | ponto |
| Cartão de flashcard | `ui/Cartoes.tsx` | sem faixa de subtema: cartão liso (dono, 16/12/2026), só com o nome da matéria pequeno no canto (21/12/2026) |
| Resultados da busca (conteúdos) | `telas/Busca.tsx` (32 px) | ponto |
| "Continue de onde parou" no Início | `telas/Inicio.tsx` | não existe mais: o Início foi redesenhado em 01–02/12/2026 |

O ícone da MATÉRIA (lista de matérias e boas-vindas: `IluMateria`/`CirculoMateria`; os cartões "Suas matérias", "Hora de revisar" e "Continue de onde parou" do Início não existem mais desde o redesenho de 01–02/12/2026, e a aba Desempenho saiu em 02/12/2026) vem, desde o comando 32 (06/11/2026), das peças das capas do dono (`docs/capas/<matéria>/`, ver `docs/capas/LEIA.md`); os ícones de traço do menu continuam. Comando 32: não há ícones de tema novos além dos que já estão em `docs/icones/` (sem acesso ao Drive na sessão; considerado completo).
## Salvar os novos e excluir os antigos (dono, 06/11/2026)
- Os PNG de `docs/icones/<matéria>/` são a fonte oficial: o conversor (`app/scripts/converte.py`) passa a gerar os ícones de tema dessa matéria SÓ a partir deles (`<id>.webp`).
- Excluir do site os ícones antigos dessa matéria: os de tema e todos os de subtema que vinham do protótipo (`app-atual/.../ic.json`) ou das pranchas (`app/conteudo-fonte/materias/ic/`), e o código que só servia a eles. Autorização expressa do dono, sem perguntar.
- NÃO apagar nada em `app-atual/`: o protótipo continua intacto.
- Hoje todas as matérias têm ícones novos (tabela no topo): a regra vale para as nove. Se o dono mandar nova versão de algum ícone, ela substitui a anterior pelo mesmo nome de arquivo.
- Ao gerar o WebP, apagar restos de fundo (alfa abaixo de ~30 vira 0) só no WebP; o PNG original em `docs/icones/` nunca é alterado.
