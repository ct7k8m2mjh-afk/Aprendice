# Tarefa: nenhuma dica entrega a resposta (Fábrica)

Da coordenação geral, 01/01/2027, 04h40. Correção de erro (regra do dono, 30/12: erro achado se procura em todas as questões publicadas).

**O que o aluno precisa:** quem erra ganha a dica e uma última tentativa (aprovado em 01/01/2027). A dica tem de dar o primeiro passo, e não a resposta.

**O tamanho do problema:** 1.568 dicas suspeitas já foram lidas; 628 entregavam e foram refeitas. Nas outras, um sorteio de 450 mostrou que cerca de uma em cada quatro ainda entrega:

| matéria | por ler | entregam, na amostra | estimativa |
|---|---|---|---|
| Português | 4.720 | 30% | 1.400 |
| História | 2.420 | 34% | 820 |
| Inglês | 2.350 | 34% | 800 |
| Geografia | 2.530 | 28% | 710 |
| Filosofia e Sociologia | 1.570 | 42% | 650 |
| Biologia | 2.830 | 16% | 450 |
| Física | 2.580 | 16% | 410 |
| Química | 2.720 | 14% | 380 |
| Matemática | 3.370 | 2% | 60 |

**A regra** está em `.claude/skills/resolucao-exercicios/SKILL.md`, seção `pista`. O teste: quem não sabe a matéria e só lê a dica, com a pergunta e as alternativas na frente, acerta a letra ou fica com duas? Então entrega. Seis jeitos de entregar:
- a) manda achar a palavra que é a certa ("Ache a palavra 'older'", e a certa é "older");
- b) diz o conteúdo, o número, a conclusão ou a regra final;
- c) descreve a certa ("procure a alternativa que liga...") ou diz o que as erradas têm em comum;
- d) manda começar por ela;
- e) pergunta de resposta óbvia, ou de duas opções em que uma é a certa;
- f) põe item ou palavra sob suspeita.

Não entrega, e fica como está: citar dado do enunciado que todo aluno usa, o conceito a lembrar, a conta por onde começar, onde olhar, quando isso ainda exige saber a matéria. Não reescreva por gosto.

**A dica nova:** uma ou duas frases, até 160 letras, com o primeiro movimento de verdade. Modelos do lote já feito:
- "Que unidade se usa para medir distâncias no terreno? E no papel?" virou "Pense em como um terreno vira mapa: o que se mede lá fora, o que se desenha no papel e como se localiza cada ponto. Julgue uma afirmação por vez."
- "Classifique os carbonos do 2-metilbutano e procure o único H terciário." virou "Essa reação passa por um radical. Classifique cada carbono do 2-metilbutano e lembre como o tipo de carbono muda a estabilidade do radical."

**Como fazer**
1. `python3 ferramentas/fabrica/dicas_lote.py pacotes <matéria> <pasta>`: pacotes de 120, uma questão por linha.
2. Professor da matéria lê o pacote inteiro e devolve só as que entregam, com a dica nova. Outro professor, que não viu, confere cada nova: a antiga entregava mesmo? A nova passa no teste, é verdadeira e ajuda?
3. `python3 ferramentas/fabrica/dicas_lote.py grava <matéria> <lidas.json> <novas.json>`: troca só a `pista` e anota as lidas em `docs/revisao-site/super-revisao/dicas-lidas.json`. Recusa letra solta, fração na linha e dica comprida.
4. Poucos agentes por vez (até 4) e um pacote por leitura.

**Ordem:** Português, História, Inglês, Geografia, Filosofia e Sociologia, Biologia, Física, Química, Matemática. **Uma entrega por matéria**, no ramo `dicas-sem-resposta`, trazendo o ramo do site antes: as super revisões gravam nos mesmos arquivos. Na entrega: lidas, refeitas, quantas o segundo professor mudou e 10 exemplos, antes e depois.

**Dica falsa (coordenação, 01/01/2027, 06h):** numa amostra cega de 360 de Português, as refeitas passaram (2 de 240 ainda entregavam com clareza), mas **3 das 120 que ninguém refez diziam algo errado**: o verso que não é aquele ("há um só verso sem verbo", e há dois), a palavra antes do travessão que não é a retomada, o primeiro verso no lugar do segundo. Quem segue uma dica dessas perde a última tentativa. Então a leitura passa a ter duas perguntas: *entrega?* e *é verdade nesta questão?* (o trecho, o verso, a palavra, o número e a conta que a dica cita existem e levam ao caminho certo). Vale já nas próximas matérias. Em Português, ler só por essa pergunta as que ficaram como eram (cerca de 3.250), depois de Inglês. As 27 da amostra já foram trocadas pela coordenação.

**Reler 939 da primeira leitura (coordenação, 01/01/2027, 07h):** na amostra cega de Inglês, 6 de 12 dicas que a coordenação tinha lido e mantido ainda entregavam com clareza, contra 3 de 42 das lidas pela Fábrica. As 939 estão em `docs/revisao-site/super-revisao/dicas-reler.json`, por matéria, e valem como não lidas: leia junto com a matéria da vez (Geografia, Filosofia e Sociologia, Biologia, Física, Química, Matemática) e, em Português, História e Inglês, junto com a segunda pergunta. Ao gravar, tire da lista as lidas.

**O padrão é não mexer.** A dica que só é simples, mas dá um passo e é verdadeira, fica. A que só repete a pergunta do enunciado pode ser trocada.

**Dicas que faltam:** 327 questões antigas de Matemática, com resolução, não têm dica: o botão nem aparece, e quem erra não ganha a última tentativa. Com a leitura de Matemática, escreva a dica de cada uma pela regra acima; elas entram em `correcoes-res/mat.json`, no campo `pista`. Lista em `docs/revisao-site/super-revisao/mat-sem-dica.json`.

**Não muda:** gabarito, resolução, enunciado, nem outro campo.
**Pronto quando:** `dicas-lidas.json` tem todas as questões no ar das nove matérias. A varredura em `VARREDURAS.md` fecha aí.

## Ordem até 07/01/2027

O limite de uso da semana da conta está no aviso e renova em 07/01, 01h de Brasília. Até lá, em Física, Química e Matemática lê-se só o mais suspeito: as dicas que terminam em pergunta (Física 1.092, Matemática 1.097, Química 847), as que `dicas_palavra.py` acusa e as 327 de Matemática sem dica. As outras, cerca de 5.400, ficam para depois. Em `dicas-lidas.json` entra só o que foi lido de verdade.
