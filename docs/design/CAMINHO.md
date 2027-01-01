# Caminho de uma mudança visual

Passo a passo de toda mudança no que o aluno vê, do pedido até o site. A regra está no `CLAUDE.md` ("Correção de erro", "O que importa é maior", "Referência antes de fazer", "Página de aprovação" e princípio 9). A rotina e o formato da ENTREGA estão em `docs/coordenacao/LEIA.md`. Quem é dona de cada tela e a fila da página: `docs/coordenacao/QUADRO.md`. Tudo aqui é só para o computador, claro e escuro.

## Os passos

1. **É correção de erro?** Erro é o que está cortado, escondido, ilegível, sobreposto, repetido, errado, quebrado ou que entrega a resposta (dono, 30/12/2026: "Correcoes de erros nao precisa da minha aprovacao apenas da sua."). Conserta a sessão dona da tela ou o Ateliê (dono, 05/12/2026), com o desenho que já existe; o Ateliê avisa a dona antes de mexer na tela dela; as outras sessões avisam a coordenação. O conserto vai direto à coordenação, como ENTREGA, com a foto do antes, a do depois e a medida (em quantas telas ou questões acontecia e em quantas ainda acontece). Não vai à página.
   - Melhoria de funcionamento que não muda a tela: faça, confira e conte na entrega (dono, 02/12/2026).
   - O resto segue os passos abaixo: desenho novo, função nova que muda o que o aluno vê ou faz, mudança de gosto (letra, cor ou tamanho sem defeito) e o que desfaz uma decisão do dono.
2. **Leia o que o dono já respondeu sobre a tela e busque referência.** O que ele já decidiu está no `DESIGN.md`, no fim de `docs/pedidos-do-dono.md` e nas respostas dele na página (`ferramentas/coordenacao/ja-decidiu.sh <palavra>` procura nos arquivos). A referência vem antes de fazer (dono, 30/12/2026: "Eu ja pedi para buscar referencias de tudo que for feito"): 21st, Nano Banana 2 e web, como manda o `CLAUDE.md`. Escreva antes a pergunta exata sobre a coisa de verdade (dono, 01/01/2027: "voce esta escrevendo e profuzindo um conteúdo em um caderno? Por que nao pesquisou como é organizada as linhas e escritas em um caderno profissional ou bonito e organizado?"), procure em três lugares ou mais, abra e olhe. No pacote vai a linha "Referência: <pergunta> · <lugares> · <o que tirou> <link>": sem link, o `confere.sh` reprova.
3. **Liste a prioridade e passe o borrão.** Escreva as informações da tela em ordem de prioridade para o aluno e rode `PRIMEIRO="<a primeira da lista>" node ferramentas/visual/borrao.cjs <endereço> <saida.png> <seletor>`, que reprova se houver texto maior que ela. Se na metade desfocada o que se destaca não é o primeiro da lista, refaça. No caderno da Revisão, nenhum texto é maior que o título da página. A prancha (três tamanhos ou espaços lado a lado) é prova da sessão e vai no pacote; ao dono vão opções só quando ele pediu para escolher ou depois de um "pode melhorar".
4. **Teste cego e revisor da sessão,** nas janelas do princípio 9, claro e escuro.
   - Teste cego: um agente que não fez o trabalho vê só o antes e o depois, sem texto, e diz o que mudou, o que o aluno ganha, que defeito vê e que regra a tela segue (quantas vezes, o que acontece depois). O que ele não entender, conserte antes: em 27/12/2026 ele achou 6 pontos que o autor não via.
   - Revisor da sessão: o agente `revisor-design` responde às cinco perguntas e fecha com PASSA ou NÃO PASSA; em cena animada, já com as três perguntas de vida. Depois de cada conserto ele olha de novo. Sem o PASSA depois do último conserto, a proposta não sai.
   - Um revisor por etapa: o teste cego pode ser feito pelo próprio revisor da sessão, desde que venha antes de ele ler o pedido.
5. **Monte o pacote** em `docs/coordenacao/em-espera/<id>/`, no seu ramo: as fotos; o vídeo, se algo se mexe; a linha do `const P`; a lista de prioridade com a imagem do borrão; a referência; a prancha, quando houver; e o parecer do revisor. Mande uma mensagem só: `PROPOSTA <id> · <ramo> · <commit>`. A coordenação de design, que é de outra conta, manda a `PROPOSTA` em `docs/coordenacao-design/para-geral.md`, como qualquer sessão.
6. **A coordenação geral confere e põe na página.** Só ela põe proposta na página (coordenação geral, 31/12/2026). Confere o pacote por lista de sim e não: é uma mudança só? o "antes" é igual ao que está no ar? o título e as 2 frases dizem o que muda e a regra para o aluno (quantas tentativas, o que vem depois)? o borrão mostra o primeiro da lista? o revisor da sessão fechou com PASSA? O revisor da coordenação entra em tela nova, em tela inteira ou em pacote sem veredito. Pacote com algum "não" volta à sessão, numa mensagem só, com a lista. Proposta publicada não muda.
7. **A resposta do dono.** Só o que teve Aprovo vai ao site.
   - **Aprovo:** tire do ramo a pasta do pacote e mande a ENTREGA, com o id da proposta na linha `permissão`. O Aprovo vale só para a mudança que está no título. Se veio com comentário, o pedido que vem junto entra antes de ir ao ar, como ele escreveu; se para atender for preciso criar algo que ele não viu, isso volta como proposta nova.
   - **Peço mudanças:** refaça seguindo o comentário e traga como proposta nova, com a lista de tudo o que ele já disse sobre o assunto, com a data. O que ele elogiou fica como estava. Se a resposta foi só "pode melhorar": `docs/coordenacao/LEIA.md`, seção 3.
   - **Recuso:** nada vai ao site; o porquê vira lição em `docs/coordenacao/APRENDIZADOS.md`.

## A proposta na página

A página de aprovação é o artefato `ff434726-e97d-4f61-b65e-c3283346f80d` (o link está no `CLAUDE.md`). Vale para toda proposta:

- uma mudança por proposta;
- antes (o que está no ar) e depois, lado a lado;
- só computador, claro e escuro, nunca celular nem tablet (dono, 07/12/2026);
- título e no máximo 2 frases;
- opções para escolher uma: todas na mesma proposta, lado a lado;
- as três respostas: Aprovo, Peço mudanças ou Recuso; nas duas últimas o porquê é obrigatório.

### A linha do `const P`

Cada proposta é um item de `const P = [...]`, e a nova vai sempre no fim. Campos:

| Campo | O que leva |
|---|---|
| `id` | nome curto e único; é o que vai na mensagem `PROPOSTA` e na linha `permissão` da ENTREGA |
| `grupo` | a tela e a decisão a que a proposta pertence (ex.: "Revisão de Matemática: páginas do livro") |
| `titulo` | a mudança, em poucas palavras |
| `texto` | no máximo 2 frases: o que muda e a regra para o aluno |
| `antes`, `depois` | o nome das fotos de cada lado, sem a tela: a página abre `img/<nome>-<chave da tela>.jpg`; `antes` é sempre o site no ar |
| `rotA`, `rotD` | o rótulo de cada lado (ex.: "No ar hoje" e "Proposta") |
| `telas` | as fotos de cada lado, cada uma com a chave e o rótulo: `pc` (1440×900, claro), `note` (1366×657, claro) e `escuro`; outras chaves entram quando ajudam (no exemplo abaixo, `passos`) |
| `opcoes` | opções para escolher uma: todas aqui, cada uma com o nome que o dono vai ler (ex.: `[["i6A", "Hoje"], ["i6B", "Só maior"]]`); a foto de cada opção é `img/<chave da opção>-<chave da tela>.jpg` |
| `perto` | vídeo (`.mp4`), gravado sem botões desenhados, porque eles parecem clicáveis |
| `abrir`, `rotAbrir` | exemplo para o dono mexer (arquivo em `proto/`) e o rótulo dele |
| `foco` | `[x, y, largura, altura]`: o pedaço da página de 1440×900 onde está o desenho do exemplo |

Exemplo de uma linha que já esteve na página:

```json
{"id": "rev-mexe-cubo", "grupo": "Revisão de Matemática: a figura se mexe · exemplo 1 de 3", "titulo": "Cubo que se abre",
 "texto": "O cubo gira, se abre e a área aparece face por face, com a explicação entrando junto. As diagonais, que estavam nesta página, passam para a página seguinte.",
 "antes": "mcuA", "depois": "mcuD", "rotA": "No ar hoje", "rotD": "Proposta",
 "telas": [["passos", "Quatro momentos"], ["pc", "Na página"], ["note", "Janela de notebook"], ["escuro", "Escuro"]],
 "perto": "img/mcuD-video.mp4", "abrir": "proto/mov-cubo.html",
 "rotAbrir": "Abrir a página para mexer no desenho (abre em outra aba)", "foco": [42, 444, 648, 402]}
```

### As fotos e o vídeo

- Fotos em tamanho dobrado, sem o mouse em cima de nada e sem nada aberto na frente. A miniatura da página corta em 16:10.
- Decisão sobre letra pequena, cor ou espaço leva foto de perto.
- Se algo se mexe, vai o vídeo, e ele mostra até o fim o que acontece com o aluno.
- Ferramentas para as provas, as fotos e o vídeo: tabela "Para conferir" de `docs/design/ferramentas-por-tarefa.md`.

### As respostas

Ficam na coleção `respostas` da própria página, uma por `id`. O `status` é `sim` (Aprovo), `mudar` (Peço mudanças) ou `nao` (Recuso); o porquê fica em `texto`; com opções, a escolhida fica em `escolha`. A resposta pode trazer imagem (dono, 22/12/2026: "quero poder ficar imagem aqui"): o documento traz `imgs` com os ids, e para ver basta ler o artefato com `path` igual ao id. Pode vir só imagem, sem texto. Se a resposta só apontar para a conversa, ache a mensagem dele antes de refazer.

### Publicar a página (só a coordenação geral)

- Ler a versão no ar, mudar só a linha `const P = [...]` e pôr a proposta nova no fim. Nunca republicar uma cópia antiga da página.
- Não passar `capabilities`: a página declara `db` e `assets`.
- A página mostra sozinha só as 3 decisões mais novas; propostas seguidas com o mesmo `grupo`, numeradas no fim ("· exemplo 1 de 3", "· exemplo 2 de 3"), aparecem juntas e contam como uma decisão. Por isso ficam no máximo 3 decisões sem resposta ao mesmo tempo: com 4, a mais antiga some para o dono. A quarta espera na fila do `QUADRO.md`. A ordem das vagas está em `docs/coordenacao/LEIA.md`, seção 4.
- Só ficam na página as propostas sem resposta. A cada publicação saem as já respondidas e registradas.
- A página guarda no máximo 512 arquivos (chegou ao limite em 22/12/2026). Ao tirar uma proposta, mande junto, com `null`, as imagens que só ela usava. Se a publicação falhar com "manifest exceeds 512 entries", mande com `null` imagens que nenhuma proposta da lista usa mais.
