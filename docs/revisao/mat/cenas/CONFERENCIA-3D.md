# Conferência do camaleão 3D nas cenas da Revisão

Para rodar assim que o corpo 3D (remendo da sessão do mascote) entrar no `revisao-cenas`. Começa pelos carros (M04.5-3). Cada item é sim ou não; um "não" volta para conserto e a lista recomeça do passo 1.

## O que o corpo novo tem de respeitar

- Lê o roteiro de `atuacao` (exportada pela cena) e as funções de `figuras/atuacao.mjs`. Não muda falas, tempos, estrada, carros, relógio nem conta.
- `pose(H, E)` da cena continua devolvendo `forma` (qualquer valor que mude com a forma da boca), `vira` (0 de lado, 1 de frente), `olhar` ([0, 0] = no aluno) e `cabeca` (graus). Sem eles a medida sai como "sem dado" e vale só a folha de fotos.
- `bote` recebe a boca do 3D. Se ela ficar a mais de 15 px da boca antiga, medir de novo `VOO` na cena.
- `window.__cena.ir(segundo)` mostra sempre o mesmo quadro para o mesmo segundo: sem isso não há vídeo nem prova.

## 1. Por programa

1. Tipos e testes da cena (dentro de `app/`): `CENA=M04.5-3 npx vitest run src/testes/cenasLivro.test.ts cena-camaleao cena-carros-media motorCena folha.test`.
2. `node ferramentas/revisao-cenas/prova-camaleao.cjs <pasta>`, no claro e no escuro (`TEMA=escuro`). Limites:

| Medida | O 2D tinha | O 3D precisa de |
|---|---|---|
| tempo em que algo se mexe nele (pela imagem) | 100% | 99% ou mais |
| formas de boca por fala | 19 a 43 (12 a 23 sílabas) | uma por sílaba ou mais |
| tempo de fala olhando para o aluno | 97% a 100% | 90% ou mais em cada fala |
| movimentos de cabeça durante a fala | 3 a 8 | 1 ou mais em cada fala |

3. Duração até 60 s.
4. Conferência completa: `ferramentas/coordenacao/confere.sh`.
5. Lighthouse na página e registro de desempenho com a cena tocando: a animação não pode engasgar (quadro acima de 50 ms) no computador de teste.

## 2. No olho, em 1440 × 900, 1366 × 657 e 1280 × 720, claro e escuro, do começo ao fim

- `boca-*.png`: M de lábios fechados; A mais aberta; O e U redondas; F com o lábio de baixo no de cima (ele não tem dente); fechada entre palavras.
- `olhar.png`: no aluno nas falas; no número na hora da língua.
- Ele não cobre número, conta nem balão; os pés ficam na mureta; a sombra e o contorno são os mesmos no claro e no escuro.
- É o camaleão original do dono: comparar lado a lado com a folha do laboratório do mascote. Sem dente, sem branco do olho, sem dedo de gente, sem objeto na mão, sem garganta inflada; a cor nunca passa pelo cinza.
- Ele e o cenário parecem do mesmo desenho (luz, contorno, tamanho).
- Quem pede menos movimento vê o quadro final parado.
- Borrão (`ferramentas/visual/borrao.cjs`), claro e escuro: no fim, "2 horas" é o que mais aparece dentro do desenho.
- "2 horas" não é maior que o título da página, nas três janelas, medidos os dois **na tela** (a folha encolhe o título; o tamanho do CSS não serve). Em 01/01/2027: 39,9, 37,4 e 36,2 px em 1440 × 900, 1366 × 657 e 1280 × 720. O título da proposta `titulo-caderno` mede 47, 41 e 41: passa. O de hoje mede 28, 25 e 25, menor até que a conta (32 e 29): se a proposta for recusada, a conta também precisa diminuir.

## 3. Três pessoas que não viram nada

Três agentes novos, um por vez, sem ler código nem documento e sem saber do que se trata. Cada um recebe só os quadros da cena no tamanho real (10 por segundo, em ordem), numa janela diferente (1440 × 900 claro, 1366 × 657 escuro, 1280 × 720 claro), assiste uma vez e responde nesta ordem, sem voltar:

1. O que aconteceu? Qual é a resposta e como se chegou nela?
2. O personagem parece dizer as palavras do balão?
3. Para quem ele olha quando fala?
4. Ele está parado ou animado?
5. Que bicho é, e ele é um desenho plano ou tem volume?
6. Algo atrapalhou a leitura da conta?
7. Que cara ele faz?
8. O que você olhou primeiro?

Passa com 3 de 3 em: "2 horas" com o raciocínio (60t + 90t = 300, 150t = 300, 300 dividido por 150); "sim"; "para mim"; "animado"; "camaleão, com volume"; uma cara alegre; e, na pergunta 8, ele ou os carros, nunca um defeito. Sem isso o pacote não sai. O que qualquer um apontar na pergunta 6 é conserto.

## 4. Revisor separado e pacote

O agente `revisor-design` compara com o DESIGN.md e lista as diferenças; corrigir até não sobrar nenhuma. Depois, o pacote `docs/coordenacao/em-espera/rev-camaleao-carros-3/`: antes (o que está no ar) e depois, claro e escuro, vídeo inteiro, vídeo do rosto falando de perto, arquivo para mexer, fotos com o dobro de pontos, título e no máximo 2 frases. Uma proposta só, num remendo de um commit que entra sozinho na ponta do ramo do site. Vai à coordenação geral, que põe na página do dono.
