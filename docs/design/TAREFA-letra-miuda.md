# Tarefa: letra miúda no caderno de Matemática

Pedido da coordenação, 31/12/2026, 01h56. Para a sessão "Designer — revisão". É conserto de letra ilegível, dentro da regra do dono
"Correcoes de erros nao precisa da minha aprovacao apenas da sua." (30/12) e de "O que importa é maior". Não muda o desenho, a letra nem a cor.

## O que está errado
Expoente e índice têm 62% do texto em volta. Isso está certo: o dono decidiu em 27/11/2026 que ficam a cerca de 60% da letra
(DESIGN.md, "Índice e expoente menores que a letra"). O defeito é onde o texto em volta já é pequeno, ou onde encolhem duas vezes:
no texto normal o expoente tem 10,5 px (1440x900) e 9,2 px (1366x657), mas em tabela, figura e fração cai para 9,5, 8,3, 8,1 e 7,3 px.
Em Matemática esse número é a resposta: na tabela de prefixos (M01.3-2), o "−12" de 10⁻¹² é o que o aluno tem de guardar.

## O que fazer
1. **A proporção não muda.** Onde o expoente ou o índice fica abaixo do texto normal da página (10,5 px em 1440x900; 9,2 px em
   1366x657), aumente o número inteiro, base e expoente juntos, até chegar lá. Na tabela de prefixos (M01.3-2) a potência é o que se
   decora: pode ganhar o destaque das outras tabelas de regra.
2. Numerador e denominador dentro do texto: piso de 12 px em 1440x900 e 11 px em 1366x657. Fração dentro de fração ou de expoente segue o item 1.
3. Rótulo de figura: piso de 12 px em 1440x900 e 11 px em 1366x657. Expoente dentro do rótulo segue o item 1.
   Páginas: G01-2, G02-2, G09, G10, G21-2, G23, G25-2, G29-3, M01.2, M01.2-2, M01.3, M01.3-2, M06.3-3, M06.4, M07.2, M12.4, M14.2-2, M15.1, M17.2.
4. Tabela e texto abaixo de 9,5 px: G06-2, G07-3, G11-2, G18, G23, G30, G30-2, M01.2, M01.2-2, M05.4-2, M06.3-2, M06.3-3, M08.1-2, M09.1-2, M14.3, M16.2-3.
5. Se um número não couber no tamanho novo, encurte o texto em volta ou dê mais espaço à coluna. Nunca encolha de volta.

## Não mudar
A proporção do expoente (decisão de 27/11). Letra, cor, posição, conteúdo da conta, passos, páginas sem problema. Não juntar com a proposta `letras-fixas`, que espera a resposta do dono.

## Pronto quando (sim ou não)
- `SITE=<seu site> node ferramentas/visual/letra_miuda.cjs 1440x900` e `1366x657`: nada abaixo dos pisos acima.
- `node app/scripts/confere_folhas.cjs todas`: tudo certo nas 7 telas, claro e escuro. Rode em partes, ao mesmo tempo.
- Expoente não encosta na linha de cima nem na barra da fração (olhe M01.3-2, M08.1-2, M12.4, G06-2, G18 e G30-2 de perto).
- As falas do "Assistir" destas páginas continuam a andar com a conta.

## Entrega
Ramo `letra-miuda`, saído do ramo do site de agora, sem pull request. Uma imagem com 6 páginas antes e depois. Mensagem curta com o commit.
