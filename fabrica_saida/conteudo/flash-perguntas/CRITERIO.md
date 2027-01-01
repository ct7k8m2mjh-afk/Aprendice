# O que é uma pergunta de flashcard bem estruturada para vestibular

Pedido do dono (22/12/2026): "as perguntas precisam ser melhores estruturadas, é obrigado a saber que o site é
indicado para estudantes para vestibulares, então as perguntas precisam ser para estes usuários de acordo com o que
necessitam saber para ser aprovados nas universidades".

Este critério vale para os 559 flashcards das 9 matérias e para todo cartão novo. Ele não muda as regras que o dono já
deu (16 a 21/12): resposta de uma palavra ou palavra composta, sem ambiguidade, textos curtos, conteúdo teórico para
decorar, sem conta, sem fração, sem fonte no cartão.

## 1. Para quem é a pergunta

Um aluno de 16 a 19 anos (ou adulto que voltou a estudar) que vai prestar ENEM ou vestibular. Ele abre o flashcard
para fixar o que, se não lembrar na hora, perde ponto na prova. A pergunta certa é a que um professor de cursinho
faria na véspera: "isso cai, você precisa saber de cor".

## 2. De onde vem "o que a prova cobra"

1. **Mapa de 352 discursivas reais** (`docs/pesquisa/mapa_discursivas.md`: Santa Casa, Einstein, Unesp e Fuvest, em
   Bio, Quí, Mat e Por). O pedido mais comum das bancas é nomear ou identificar com um termo ("Qual/Que…?": 148 vezes
   só em Biologia; "Cite"; "Como é denominado"), seguido de uma frase de mecanismo ("Por que", "Como"). O flashcard
   treina a primeira metade: o termo exato que a banca espera.
2. **Banco de questões reais do site** (`app/conteudo-fonte/provas`, 416 provas de 2020 a 2026, cerca de 27 mil
   questões classificadas por matéria e conteúdo). A frequência de cada conteúdo no banco diz o que cai mais; o texto
   das questões mostra o vocabulário da banca. Índice para consulta: `ferramentas/fabrica/flash_perguntas_banco.py`.
3. **Padrão dos cartões** (`docs/pesquisa/padrao_cartoes.md`) e as decisões do dono de 16 a 21/12.

Física, História, Geografia, Filosofia/Sociologia e Inglês não têm discursivas no mapa: nelas a referência é o banco
(frequência por conteúdo e vocabulário das questões do ENEM e dos vestibulares).

## 3. As regras (todas obrigatórias)

**R1. Uma ideia por pergunta.** Um fato, um pedido. Nada de pergunta com duas partes ("…e por quê?") nem de dois
conceitos na mesma frase.

**R2. Frase completa, no registro de prova.** Pergunta inteira, com sujeito e verbo, como a banca escreve: "Que
hormônio…?", "Como se chama…?", "Em que fase…?", "Que lei…?". Não vale estilo telegráfico nem rótulo seguido de dois
pontos.
- Ruim: "Polias ligadas por correia: que grandeza é igual nas bordas das duas?"
- Bom: "Que grandeza é igual nas bordas de duas polias ligadas por uma correia?"
- Ruim: "Pais normais têm uma filha afetada: qual o tipo de herança?"
- Bom: "Que tipo de herança explica uma filha afetada nascida de pais normais?"

**R3. Termo técnico como a banca usa.** O nome que aparece nas provas e nos livros adotados (crossing-over ou
permutação; ligação de hidrogênio; quantidade de movimento; exclusivo metropolitano). Sem gíria de cursinho, sem
apelido que a prova não usa, sem palavra rara que a prova não usa. A pergunta dá a definição ou a situação com as palavras da prova, e a
resposta é o termo.

**R4. Pede o que a prova pede.** O cartão cobra um destes: nome do conceito, processo, estrutura, substância, lei,
teorema, função, causa ou consequência, autor ou obra de um conceito central, fato histórico estruturante. **Nunca
curiosidade** (detalhe pitoresco, apelido, quem disse a frase, nome de canção, data ou número de lei que a prova não
pede de cor), nunca dica de estudo ("onde costuma estar a ideia principal?") e nunca conhecimento geral que não é da
matéria (ex.: IMC num cartão de Matemática).
- Teste: "Consigo apontar uma questão real (do mapa ou do banco) em que saber este termo decide a resposta?" Se não,
  o fato sai (classe c).
- Duas provas valem, iguais para tirar e para pôr um cartão: (1) o termo aparece em questão real; ou (2) é o nome da
  lei, da fórmula, do teorema ou do conceito necessário para resolver um tipo de questão frequente (citar o conteúdo e
  a contagem). Em Mat, Fís e Quí, zero ocorrência do nome no banco não basta para tirar o cartão.

**R5. Nível de quem vai prestar a prova.** Nem óbvio (o aluno acerta sem estudar: "Que astro fica entre o Sol e a
Terra no eclipse solar?"; "O que significa funny?") nem de faculdade (detalhe que só aparece em curso superior).
O alvo é o conteúdo do ensino médio que derruba candidato.

**R6. A pergunta não entrega a resposta.** A resposta, o radical dela ou uma palavra da mesma família não aparece na
pergunta ("Que ligação une átomos…? Ligação covalente" é aceitável porque "ligação" é a categoria pedida, não a
resposta; "Como se chama a equação exponencial com incógnita no expoente?" não). Também não entrega por eliminação
óbvia nem por pista gramatical que só serve a uma palavra.

A regra vale para todas as formas de `aceita`, não só para o verso, e para tudo o que o aluno lê antes de responder: a
pergunta do cartão, a frase de completar e a descrição do desenho (`alt`, lida pelo leitor de tela).

Traduzir a palavra inteira também entrega: quem conhece as raízes monta a resposta sem ter estudado.
- Ruim: "Como se chama a quebra da água pela luz, que libera O₂ na fotossíntese?" (foto = luz, lise = quebra)
- Bom: "Que reação da fase clara libera o O₂ e repõe os elétrons da clorofila?"
Definir o termo traduzindo só uma das partes é aceitável; a pergunta dá, de preferência, o papel, o lugar ou a
consequência.

**R7. Uma só resposta possível.** Quem sabe tem certeza. A pergunta fecha a categoria ("Que hormônio…", "Que
organela…", "Que lei…") e traz o detalhe que exclui o vizinho (outro nível de detalhe, outro exemplo, outro termo
aparentado). Teste do leitor cego: um professor que lê só a pergunta dá a mesma resposta, sem "depende".
A mesma resposta não serve a dois cartões da matéria.

**R8. Resposta de uma palavra ou palavra composta**, digitável no teclado: sem fração, sem expressão, sem número de
conta. Sigla só quando a prova usa a sigla (TSH, IDH, CLT). Resposta genérica ou de duas opções (direita/esquerda,
aumenta/diminui, zero, constante, quantidade) não é resposta de cartão.
- **Exceção de Inglês:** a resposta é em português, salvo quando a palavra inglesa é o que se decora (must, going to,
  simple past, most, headline). Nesse caso a pergunta diz que quer a palavra em inglês ou o nome do tempo verbal.
- **Frase de completar:** resposta de até três palavras, uma lacuna só. Ela treina também a conta curta e a comparação,
  por isso pode ter número, fração, "zero" ou "maior"; cartão não pode.

**R9. Teórico, para decorar.** Nada que exija conta, montar cruzamento, resolver problema ou raciocínio em etapas.
Em Mat, Fís e Quí: o nome do conceito, da lei, da fórmula, da propriedade, da grandeza, da unidade. Pergunta que pede
o resultado de um caso particular ("chance de filha daltônica?", "que posição têm as retas y = 3x + 1 e y = 3x − 5?")
vira pergunta sobre o conceito geral, ou o fato é trocado; caso particular só fica quando a resposta é um termo que
vale fora dele. Em Português vale a forma que a norma fixa (este → aquele, haver impessoal, embora + subjuntivo,
assistir a, é proibida a); transformar uma frase (voz, discurso) é exercício: o cartão pede o nome da voz ou do
discurso.

**R10. Curta.** Frente até cerca de 90 caracteres (Português pode chegar a 150 quando cita uma frase de exemplo).
Sem oração intercalada que não ajuda a decidir a resposta. Cada palavra da pergunta ou fecha a resposta ou sai.
90 é teto, não alvo: a pergunta reescrita não fica mais longa que a original, salvo quando o acréscimo elimina uma
segunda resposta ou uma entrega. O R10 vence o R11. Flashcard não tem lacuna "___".
O teste para em 95 caracteres (150 em Português) e, na frase de completar, em 130.

**R11. Contexto de prova quando ajuda a fixar.** A banca quase sempre parte de uma situação (hemácia em água
destilada, barbitúricos e fígado, anel de Malpighi, naftalina no armário). A situação clássica das provas na pergunta
é boa, desde que continue uma frase só e não crie segunda resposta.

**R12. Português do Brasil correto e simples.** Voz ativa, sem emoji, sem aspas desnecessárias, símbolos e fórmulas
escritos como a prova escreve (H₂SO₄, Na⁺, ΔH). Nada de enunciado de prova copiado ou parafraseado de perto.

**Cartão de imagem.** A pergunta confere com a figura e não a torna dispensável.

## 4. O que cobrar em cada matéria (prioridade)

- **Biologia** (mapa): ecologia, genética clássica, fisiologia humana e citologia caem todo ano; depois botânica,
  evolução, microbiologia/parasitoses, bioquímica e biologia molecular. Cartão: organela, hormônio, processo, tipo de
  herança, relação ecológica, vetor ou agente, tecido, estrutura.
- **Química** (mapa): pH e ionização, gases, estequiometria e soluções, funções e reações orgânicas, isomeria,
  eletroquímica, termoquímica, equilíbrio, ligações e geometria. Cartão: função orgânica, tipo de reação, nome do
  composto ou do produto, lei, tipo de ligação ou de força, geometria, vidraria.
- **Matemática** (mapa e banco): geometria plana e espacial, porcentagem e proporção, funções, probabilidade e
  contagem, estatística, PA/PG, log/exponencial. Cartão: nome do teorema, da relação, do elemento da figura, do tipo
  de função, de agrupamento ou de medida estatística que o aluno precisa reconhecer para escolher a fórmula.
- **Português** (mapa): figuras de linguagem em frase dada, valor semântico de conectores, sintaxe (sujeito, termos,
  orações), norma-padrão (concordância, regência, crase, colocação), vozes e discursos, movimentos literários por um
  traço concreto e obras de leitura obrigatória. Nunca metalinguagem de manual que a prova não pede.
- **Física** (banco): mecânica, eletricidade, termologia, ondas e óptica. Cartão: grandeza, lei, princípio, fenômeno,
  unidade, tipo de lente ou espelho, processo de transmissão de calor.
- **História** (banco): Brasil colônia, Império e República; Idade Moderna; revoluções; século XX. Cartão: conceito
  histórico (mercantilismo, coronelismo), instituição, processo, movimento, lei ou plano estruturante. Nome de pessoa
  só quando a prova cobra o personagem como conceito (Antônio Conselheiro em Canudos, sim; arquiduque de Sarajevo, não).
- **Geografia** (banco): cartografia, clima, relevo e hidrografia, biomas, população, urbanização, agropecuária,
  indústria e energia, globalização e geopolítica, questões ambientais. Cartão: conceito, processo, fenômeno,
  classificação.
- **Filosofia e Sociologia** (banco, ENEM): conceito central de cada autor que a prova cita (Platão, Aristóteles,
  Descartes, Kant, Hobbes, Locke, Rousseau, Marx, Durkheim, Weber, Foucault…) e conceitos de cultura, trabalho,
  desigualdade, cidadania. Número de lei não é resposta de cartão; autor contemporâneo só se aparece nas provas.
- **Inglês** (banco, ENEM e vestibulares): a prova é de leitura. O que vale decorar: falsos cognatos, conectores e a
  relação que indicam, verbos modais, phrasal verbs frequentes, prefixos e sufixos, palavras de quantidade e de
  frequência, pronomes e referência, marcas de tempo verbal. Não vale vocabulário elementar (funny, weak), nome de
  gênero textual em português nem dica de leitura.

## 5. Classificação de cada cartão

- **(a) Fica como está.** Cumpre R1 a R12.
- **(b) Reescrever só a pergunta.** O fato e a resposta são o que a prova cobra, mas a redação falha em alguma regra
  (R1, R2, R3, R6, R7, R9, R10, R11, R12). Mesmo fato, mesma resposta: o desenho do cartão continua valendo.
- **(c) Trocar o fato.** O que o cartão pergunta não é o que a prova cobra (R4, R5), ou exige conta (R9), ou não há
  como chegar a uma só resposta de uma palavra (R7, R8). Entra no lugar outro conteúdo do mesmo tema, com a indicação
  das provas em que aparece. **Resposta nova leva id novo**, nunca reaproveitando número já usado; o antigo sai do
  conteúdo e a troca vai para `ids-trocados.json`. Se o desenho não servir, entra em `desenhos-a-refazer.json`.

**A regra do id:** só virou a pergunta, mesmo fato e mesma resposta: mesmo id. Trocou o fato: id novo. O histórico do
aluno está preso ao id, e ele não pode valer para um fato que o aluno nunca viu.
Troca que tira do baralho um fato que cai na prova não se decide sozinho: vai em "falta decidir", na entrega.

Na dúvida entre (a) e (b): se a pergunta nova não for claramente melhor para o aluno, fica (a). Na dúvida entre (b) e
(c): (b) só quando o fato e a resposta são o que a prova cobra e cumprem R8 e R9. O desenho não decide. Mudar por mudar não é melhoria.
O (b) também passa pela lente de fatos. Peso do cartão novo = frequência do conteúdo no banco; conteúdo com muitas
questões e nenhum cartão tem prioridade nas trocas.

## 6. Campos `aceita` e `quase`

- `aceita`: toda forma **certa e completa** da resposta: sinônimo, sigla e nome por extenso, plural, **nome e fórmula
  inteira** (ácido sulfúrico e H₂SO₄; gás carbônico, dióxido de carbono e CO₂). Fórmula também sem índice subscrito
  (H2SO4), porque o aluno digita no teclado.
- `quase`: resposta aparentada e **errada ou incompleta**: o íon no lugar do composto (SO₄ ou sulfato para ácido
  sulfúrico), a fórmula pela metade, o termo vizinho (isóbaros para isótopos), o grupo no lugar do exemplo.
- Nunca uma resposta certa em `quase`; nunca o erro grosseiro ou o oposto em `quase`.
- `essencial`: um item só, e palavra solta só quando ela sozinha já é a resposta completa ("Que lei…?" → cossenos).
  Se não é ("liso", "eixo", "angular"), o essencial é o verso inteiro. Palavra solta que responde vai também em `aceita`.
- Depois de mexer, teste no corretor também o erro que o cartão quer pegar: ele não pode dar "certo".
- Toda resposta com fórmula ou símbolo é conferida no corretor do site (`app/scripts/confere_flash.ts`).

## 7. Lentes (princípio 3)

1. Escritor da matéria classifica e reescreve.
2. Lente de fatos (outro agente, com web, só fontes permitidas do `CONFERE-FLASH.md`): confere fato, resposta,
   `aceita`, `quase`; grava a fonte nos dados.
3. Lente didática e de ambiguidade (outro agente, às cegas): lê só a pergunta, responde, procura a segunda resposta
   certa e confere R1 a R12. Em pergunta ou resposta nova, abre também o desenho (`app/public/ilustracoes/flash2d/<id>.webp`)
   ao lado das duas: ele não pode entregar a resposta a quem não estudou nem contradizer a resposta. Falhou: entra em
   `desenhos-a-refazer.json`, e a troca espera o desenho.
4. A lente de fatos volta em tudo que mudou depois dela.
5. Na dúvida, o cartão fica pendente (continua no ar como estava e entra na lista de pendentes).

## 8. O que o teste confere e o que só a leitura pega

- **Por programa, em todos os cartões e frases:** R6, palavra repetida na pergunta, na frase ou na descrição do desenho
  (`app/src/testes/flashSemEntrega.test.ts`); R6, palavra traduzida parte por parte, R8 e R10
  (`app/src/testes/flashCriterio.test.ts`). Exceção nova entra na lista do teste com o porquê.
- **Por leitor às cegas:** sinônimo evidente, eliminação, segunda resposta, nível, e o desenho ao lado da pergunta.
- Erro apontado em um cartão é procurado em todos antes da entrega (princípio 3 do `CLAUDE.md`).
- **Nas frases dos slides, o que se confere é o texto que o aluno lê**, nunca o roteiro da animação: o texto do slide ou, no
  "Para levar", os textos do conteúdo (coordenação, 01/01/2027).
- **Nas respostas de teste, todo cartão leva a resposta certa com um complemento natural** ("X da Y", "X nas CNTP"), escrita por
  quem não viu o corretor; o teste `flashComplemento.test.ts` cobre o complemento tirado da pergunta (coordenação, 01/01/2027).
- **A cena do desenho tem lente própria**, de quem procura só duas coisas: dá para responder sem estudar? puxa para o erro comum?
  Cena com contagem ou posição exata, que o gerador erra, também volta (20 de 56 cenas mudaram por isso; coordenação, 01/01/2027).
- **Referência antes de escrever** (dono, 01/01/2027: "Voce precisa ser especifico atras da busca de referencias"): cada pergunta nova
  leva o link de um lugar de fora em que um bom professor, livro ou prova pergunta aquilo, e cada cena, o da coisa de verdade.
