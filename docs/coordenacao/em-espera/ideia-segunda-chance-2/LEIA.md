# ideia-segunda-chance-2 (refeita com o pedido do dono)

**O que o dono pediu** (página de aprovação, `respostas/ideia-segunda-chance`, 31/12/2026 às 20h30 UTC, "Peço mudanças"): "A pessoa pode tentar mais uma vez apenas UMA vez, depois a questao entra como errada e fica salva como erros para o usuario rever"

**Título:** Errou? Uma última tentativa
**Texto:** Quem erra ganha uma dica e só mais uma tentativa. Depois, acertando ou não, a questão conta como errada e fica nos erros para rever.

Linha pronta do `const P`:

```json
{"id":"ideia-segunda-chance-2","grupo":"Tela da questão","titulo":"Errou? Uma última tentativa","texto":"Quem erra ganha uma dica e só mais uma tentativa. Depois, acertando ou não, a questão conta como errada e fica nos erros para rever.","antes":"sc2A","depois":"sc2D","rotA":"No ar hoje","rotD":"Proposta","perto":"img/sc2D-video.mp4","telas":[["pc","Depois do 1º erro"],["erro","Errou a segunda"],["certo","Acertou a segunda"],["note","Notebook"],["escuro","Escuro"],["texto","Questão em texto"],["bio","Biologia, sem folha"]]}
```

- **O que mudou desde a primeira versão:** (1) o título avisa que é a única: "Não é a A. Última tentativa."; (2) a correção diz, nos dois casos, "Conta como errada e fica em Revise seus erros", e o nome leva até lá, com o bloco já à vista; (3) quem erra duas vezes lê "Você marcou A e depois B."; (4) um furo fechado: na revisão da matéria, recarregar a página dava outra tentativa e gravava dois erros. O conserto (4) também vale para o site de hoje e vai separado, em `atelie-entrega-4`.
- **A regra, provada** (`segundaChanceTela.test.ts`, 16 casos, e no navegador): uma tentativa a mais e só uma. Recarregar, voltar, trocar de aba (Teoria, Fonte), pausar, segurar o Enter ou "Ver a resposta" não dão outra, no conteúdo, na revisão da matéria e na Revisão de hoje. Reabrindo, a correção é a mesma. Só o primeiro erro é guardado, uma vez.
- **Conta como errada uma vez em todo lugar:** acerto por nível, "onde você mais erra", números da matéria e do Início, meta da semana, "Revise seus erros" e revisão espaçada (volta no dia seguinte). Há teste para cada um, acertando e errando a segunda. Nada precisou mudar aí: tudo lê a primeira resposta.
- **Ponto que o dono pode querer mudar:** quem acerta a segunda também fica com a questão nos erros. Foi como lemos o "depois a questao entra como errada". Está escrito no texto da proposta.
- **Feita em cima do site que está no ar** (8a8a3b2db, com a `print-responder-ao-lado`): as letras ficam no painel, e a última tentativa entra em cima delas, no mesmo lugar. No notebook (janela com menos de 780 px de altura), a folha encolhe um pouco para o "Confirmar" ficar à vista sem rolar.
- Imagens (deviceScaleFactor 2), refeitas em 01/01/2027: `sc2A-*.jpg` sai do 8a8a3b2db, o que está no ar (a correção abre logo no primeiro erro); `sc2D-*.jpg`, deste ramo já com ele junto. `sc2A-erro` e `sc2A-certo` repetem a `sc2A-pc`, porque hoje não há segunda tentativa. `texton`: questão em texto no notebook. `sc2D-video.mp4`, 15 s: erra, tenta de novo, vê a correção e chega em "Revise seus erros" com a questão lá. `borrao.jpg`: saltam o título e a folha; `BORRÃO: PASSOU`.
- Prioridade da tela: 1. "Não é a A. Última tentativa."; 2. a folha com a marca no erro; 3. a dica; 4. o rótulo da folha.
- **Na folha**, a conta está certa e fica inteira, a lápis azul, com os dois 11 circulados pelo aluno. O vermelho aparece uma vez só: a onda da caneta embaixo da fila fora de ordem, que é o erro.
- **Questão em texto:** título e dica no alto do painel, sem rolar; as alternativas embaixo, com a que ele errou riscada. **Com imagem:** título, folha, dica, letras e "Confirmar" no painel, e a questão inteira ao lado. Em uma coluna (1280 px com o menu aberto), entre a imagem e as letras.
- Onde vale: na tela da questão, na revisão da matéria e na Revisão de hoje. No Treino geral e no simulado a correção abre direto, como hoje.
- Alcance: 26.377 das 27.537 questões com gabarito têm dica que serve. Nas outras (377 sem dica, 783 com dica que traz uma letra de A a E solta) a correção abre direto, como hoje: a dica não pode entregar nem descartar resposta.
- Folha: só a da questão 148 do ENEM 2021, letra A. Dez roteiros conferidos por dois professores esperam o Aprovo em `ROTEIROS-FOLHAS.md` (nada desenhado).
- **Revisor:** PASSA (01/01/2027, na terceira leitura, depois do último conserto), com teste cego antes de ler o pedido: pelas fotos e pelo vídeo ele entendeu a regra inteira (uma tentativa a mais; acertando ou não, conta como errada e fica nos erros). Nas duas primeiras leituras não passou: o clique duplo em "Confirmar" marcava outra letra sozinho quando a dica tem uma linha, quem confirmava pelo teclado no botão perdia o lugar, e a dica muito longa não rolava pelo teclado. Os três estão consertados, com teste.
- Antes, na versão de 31/12, outro revisor achou em três passadas o furo do recarregar, a dica cortada em 1280 e, em cerca de 12 questões com dica muito longa, o "Confirmar" cortado no notebook; todos acertados (a dica longa agora rola). Detalhes que ficam: com "Gabarito do Aprendice", a correção mostra duas etiquetas âmbar; quem acerta a segunda só vê por que a primeira letra estava errada em "Por que as outras estão erradas"; em outra aba do navegador a questão abre em branco, como hoje em todo o site.
- Referências: a prova devolvida com a marca do professor (Edutopia) e a pesquisa de Attali (2015), nos links do roteiro. No 21st não havia nada de "tente de novo" em questão.
- Código: ramo `atelie-segunda-chance`, com teste. Só vai ao site com o Aprovo; aí atualizo "A correção da questão" no DESIGN.md, e o CLAUDE.md precisa da frase dele.
