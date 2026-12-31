# ideia-segunda-chance (refeita em cima da tela nova da questão)

**Título:** Errou? Tente mais uma vez
**Texto:** Quem erra ganha uma dica e só mais uma tentativa antes de ver a resposta; isso muda a ordem da correção que você definiu em 05/11. Em algumas questões de Matemática, uma folha mostra também onde costuma estar o erro.

Linha pronta do `const P`:

```json
{"id":"ideia-segunda-chance","grupo":"Tela da questão","titulo":"Errou? Tente mais uma vez","texto":"Quem erra ganha uma dica e só mais uma tentativa antes de ver a resposta; isso muda a ordem da correção que você definiu em 05/11. Em algumas questões de Matemática, uma folha mostra também onde costuma estar o erro.","antes":"scA","depois":"scD","rotA":"No ar hoje","rotD":"Proposta","perto":"img/scD-video.mp4","telas":[["pc","Tela maior"],["note","Notebook"],["escuro","Tela maior, escuro"],["texto","Questão em texto"],["texton","Questão em texto, notebook"],["bio","Biologia, sem folha"]]}
```

- Imagens: `scA-*.jpg` (antes: o site com os seis consertos, no mesmo instante, logo depois do erro) e `scD-*.jpg` (depois). `scD-pc-acertou.jpg` e `scD-texto-acertou.jpg`: a correção de quem acerta na segunda ("Agora sim: é a C."), com a resposta grande. `scD-video.mp4`: 10 s. `borrao.jpg`: saltam o título e a folha.
- Prioridade da tela: 1. "Não é a A. Tente mais uma vez."; 2. a folha com a marca no erro; 3. a dica; 4. o rótulo da folha.
- **Na folha**, a conta está certa e fica inteira, a lápis azul, com os dois 11 circulados pelo aluno. O vermelho aparece uma vez só: a onda da caneta embaixo da fila fora de ordem, que é o erro.
- **Questão em texto:** título e dica no alto do painel, sem rolar; as alternativas embaixo, com a que ele errou riscada. **Com imagem:** título, folha e dica no painel; as letras continuam embaixo da imagem.
- O conteúdo da questão continua escondido na segunda tentativa. Só a primeira resposta é guardada; o erro volta na revisão mesmo quando a segunda acerta. Nada muda no simulado, no treino nem no formato do progresso.
- Alcance: 26.312 das 27.537 questões com gabarito têm dica que serve. Nas outras (377 sem dica, 848 com dica que traz uma letra de A a E solta) a correção abre direto, como hoje: a dica não pode entregar nem descartar resposta.
- Folha: só a da questão 148 do ENEM 2021, letra A. Dez roteiros conferidos por dois professores esperam o Aprovo em `ROTEIROS-FOLHAS.md` (nada desenhado).
- Revisor independente: pode ir ao dono. Acertado depois dele: a dica com letra solta; em tela de 1280 × 720, o painel de baixo não repete “peça uma dica” e a tela desce o mínimo, com a folha, a dica e as letras à vista; a entrada não toca de novo na volta da Teoria, da Fonte ou da pausa. Nenhuma imagem deste pacote mudou com isso.
- Referências: a prova devolvida com a marca do professor (Edutopia) e a pesquisa de Attali (2015), nos links do roteiro. No 21st não havia nada de "tente de novo" em questão.
- Código: ramo `atelie-segunda-chance`, com teste. Só vai ao site com o Aprovo; aí atualizo "A correção da questão" no DESIGN.md, e o CLAUDE.md precisa da frase dele.
