# Cenas da Revisão de Matemática: por onde ler

A cena é a figura da página do livro em que a matemática acontece. Esta pasta guarda os pedidos, o guia, as peças e as referências. As palavras do dono vencem tudo; entre os arquivos, a regra de hoje vence o registro.

## Ordem de leitura
1. **A última resposta do dono sobre a cena:** `docs/pedidos-do-dono.md`, nas datas de 30 e 31/12/2026.
2. **A regra de hoje:** `docs/revisao/FORMATO-LICAO.md`, partes "A figura em que a matemática acontece (cena)" e "O desenho e a frase da cena". No `CLAUDE.md`, "Resolução animada": quem explica é o camaleão. Uma exceção, até ele ser acertado: a letra da frase ao lado do que muda é de 18 px na linha de cima e 21 px na de baixo (`DESIGN.md`, "A frase ao lado do que muda"); os 26 px escritos no `FORMATO-LICAO.md` valem só para o vaso.
3. **O pedido da vez:** `RODADA-7-CAMALEAO.md`, o camaleão que explica os carros. A versão mais nova está no ramo `revisao-cenas`, com a seção 0 ("Atuação") e a nota do corpo 3D. No mesmo ramo está o `CONFERENCIA-3D.md`, a lista de sim ou não para conferir o camaleão 3D.
4. **Como escrever a cena:** `GUIA.md` (arquivos, molde, roteiro, peças, fotos e testes). Onde ele discorda do `FORMATO-LICAO.md`, vale o `FORMATO-LICAO.md`.
5. **A referência de cada objeto:** `OBJETOS-2.md` e, depois, `OBJETOS.md`.
6. **As peças e as imagens de estudo:** `pecas/<cena>/pedidos.md` (o que foi pedido ao gerador de imagem e quanto custou; a pasta `pecas/carros/` está no ramo `revisao-cenas`) e `referencias/` (`estilo-2d-aprovado.jpg`, `mascote-oficial.jpg`, `prancha-espacos.jpg`, `prancha-tamanhos.jpg`, `camaleao-7/`, `letra/` e `letra-titulos/`).

Só nas cenas com o camaleão, o `RODADA-7-CAMALEAO.md` muda dois limites do `FORMATO-LICAO.md`: a fala pode ter duas linhas e até 10 palavras, e a cena, até 55 s (60 s na versão do ramo `revisao-cenas`).

## O que caiu no `RODADA-7-CAMALEAO.md` deste ramo
O dono, em 31/12/2026: "Eu quero que o camaleao tenha mais movimentos. Quero que o movimento da boca seja como se estivesse realmente falando cada palavra. E quero que ele olhe mais para o usuario e mexa mais a cabeca. Quero ele mais animado."
- Caíram três regras: "Ele nunca vira", "Com o balão aberto, corpo e cauda ficam quietos" e "Pisca só ao trocar de cor". Caiu junto o "Olha para um lado só", do molde das outras cenas.
- O corpo em 2D da seção 2 só marca o lugar: no caderno o camaleão é o 3D (ver o fim deste arquivo).

## O que é só registro (não é a regra de hoje)
| Arquivo | O que guarda | O que não vale mais |
|---|---|---|
| `DESENHO-DE-VERDADE.md` | Os pedidos das rodadas de 30 e 31/12/2026, em ordem, com as palavras do dono | O "quieto" entre as falas (rodadas 5 e 6); o corpo 2D simples do camaleão (Rodada 2, parte 4): no caderno ele é o 3D; e a ordem de pôr, trocar ou tirar proposta da página, que é só da coordenação geral |
| `PLANO.md` | O plano de 29/12/2026. A seção 7 ainda dá a ordem e a página das próximas cenas | Onde o `CONTRATO.md` discorda, vale o `CONTRATO.md` |
| `CONTRATO.md` | O contrato das três primeiras cenas (cubo, gráfico e cone) | A frase no pé da figura, o botão de pausar e o teto de 20 s. Cubo, cone e gráfico continuam como estão até proposta nova |
| `TAREFAS.md` | As tarefas de 30/12/2026 | A ordem de parar até o Aprovo do vaso, que veio em 30/12/2026, e a parte "Página de aprovação": só a coordenação geral põe proposta na página (coordenação geral, 31/12/2026); a sessão manda o pacote a ela |

Três regras das rodadas ainda não estão no `FORMATO-LICAO.md` e continuam valendo (`DESENHO-DE-VERDADE.md`): o movimento segue o mundo real (Rodada 2); objeto só entra quando o problema fala dele (Rodada 3); a frase diz o que se faz na conta, e a resolução aparece inteira (Rodada 3). As outras cenas só vêm depois do Aprovo do camaleão nos carros.

## Quem cuida do bicho e quem cuida da cena
O dono, em 31/12/2026, na sessão do mascote: "O camaleao no caderno precisa ser 3D igual o modelo original. Ele esta em 2D apenas para voce conseguir identificar onde ele entra no caderno e assim você o aprimora. Movimentos, traços, 2D para 3D, falas, posicoes, comportamento etc..."
- O bicho (corpo 3D, boca, olho, cabeça, comportamento) e a cena (roteiro, falas, tempos, cenário, conta) são de sessões diferentes. Quem cuida de cada um, em que ramo e o que está aberto: `docs/coordenacao/QUADRO.md`.
- O que o dono decidiu do camaleão: `docs/mascote/README.md`.
