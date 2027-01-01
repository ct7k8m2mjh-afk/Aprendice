// Lição completa de "Ciclo trigonométrico e arcos" (Matemática, M10.4), escrita pelo Aprendice.
// Fração SEMPRE empilhada: use F(numerador, denominador). Texto em HTML simples (<b>, <i>, <span class="fr">).
// Cada bloco: {id, titulo, pergunta (o que o aluno se pergunta), texto[] (parágrafos), formula?, exemplo? {enunciado, passos[{faz, conta}], resposta},
//   tabela? {cab[], lin[[]]} (primeira célula de cada linha é o rótulo),
//   cena (nome de cena da figura em ciclo.js), guarde (a frase para levar), cuidado? (pegadinha)}
(function () {
  const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const R = (x) => `<span class="rz"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span>${x}</span><span class="rz-l">raiz de ${x}</span></span>`;
  window.F = F; window.R = R;
  window.LICAO = {
    materia: 'Matemática', capitulo: 'Trigonometria', id: 'M10.4', titulo: 'Ciclo trigonométrico e arcos',
    resumo: 'O ciclo trigonométrico é uma circunferência de raio 1 que permite calcular seno e cosseno de qualquer ângulo (e a tangente, sempre que ela existir), e não só dos ângulos de um triângulo retângulo.',
    antes: [{ id: 'M10.1', titulo: 'Razões trigonométricas no triângulo retângulo' }, { id: 'M09.1', titulo: 'Teorema de Pitágoras' }, { id: 'M01.1', titulo: 'Frações e decimais' }, { id: 'M08.3', titulo: 'Circunferência e círculo' }, { id: 'M01.2', titulo: 'Potências e radicais' }, { id: 'M04.1', titulo: 'Equação do 1.º grau' }],
    depois: [{ id: 'M10.5', titulo: 'Funções trigonométricas e gráficos' }, { id: 'G28', titulo: 'Transformações trigonométricas' }],
    naProva: { total: 68, texto: '68 questões reais deste conteúdo no site, de provas de 2020 a 2027.', provas: ['Cederj', 'UEG', 'ITA', 'IME', 'UECE', 'URCA', 'Einstein', 'Unicamp', 'UERJ', 'Unesp'] },
    blocos: [
      { id: 'porque', titulo: 'Por que existe o ciclo', pergunta: 'No triângulo retângulo o ângulo vai só até 90°. Como existe sen 150°?',
        texto: [
          'No triângulo retângulo, seno e cosseno são divisões entre lados, e o ângulo fica sempre entre 0° e 90°.',
          'Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um <b>giro</b>: o quanto um ponto P anda sobre uma circunferência, saindo do ponto mais à direita (o sentido, na parada 4).',
          'Essa circunferência é o <b>ciclo trigonométrico</b>. Seno, cosseno e Pitágoras continuam valendo dentro dele, como mostram as paradas 5 e 10.'],
        cena: 'giro', guarde: 'Ângulo é giro. O ciclo calcula seno e cosseno de qualquer giro.' },
      { id: 'radiano', titulo: 'Grau e radiano', pergunta: 'O que é 1 radiano, e por que π rad vale 180°?',
        texto: [
          'O <b>grau</b> divide a volta em 360 partes. O <b>radiano</b> mede o ângulo pelo caminho andado: 1 radiano é o ângulo, no centro, que abre um arco (pedaço da circunferência) do mesmo comprimento do raio.',
          'A volta inteira mede 2π · r (r é o raio), isto é, 2π raios; cada raio de arco vale 1 rad, então a volta (360°) vale 2π rad, e meia volta (180°), π rad.',
          `Para converter, use sempre <b>π rad = 180°</b>. De grau para radiano, multiplique por ${F('π', '180°')} (o π vai em cima). De radiano para grau, troque π por 180° (3π vira 3 · 180°). Se a medida não tem π, como 1 rad, multiplique por ${F('180°', 'π')}, com π ≈ 3,14 (≈ é aproximadamente): 1 rad ≈ 57,3°.`],
        formula: `π rad = 180°`,
        tabela: { cab: ['graus', '30°', '45°', '60°', '90°', '180°', '270°', '360°'], lin: [['radianos', F('π', 6), F('π', 4), F('π', 3), F('π', 2), 'π', F('3π', 2), '2π']] },
        exemplo: { enunciado: 'Escreva 210° em radianos.', passos: [
          { faz: 'Multiplique por π sobre 180°. O símbolo de grau sai da conta, porque aparece em cima e embaixo.', conta: `210° · ${F('π', '180°')} = ${F('210π', 180)}` },
          { faz: 'Simplifique 210 e 180 por 30.', conta: `${F('210π', 180)} = ${F('7π', 6)}` }], resposta: `210° = ${F('7π', 6)} rad` },
        cena: 'radiano', guarde: 'π rad = 180°: toda conversão sai daí.',
        cuidado: `${F('π', 6)} é 30°, não 60°. Confira trocando π por 180°: ${F('180°', 6)} = 30°.` },
      { id: 'arco', titulo: 'Comprimento do arco', pergunta: 'Quanto mede o pedaço de circunferência que o ângulo "pega"?',
        texto: [
          'Se 1 radiano corresponde a um arco de 1 raio, então um ângulo de θ radianos (θ, lê-se teta, é a medida do ângulo) corresponde a um arco de θ raios, isto é, θ vezes o raio.',
          'Daí a fórmula <b>L = θ · r</b> (L é o comprimento do arco e r, o raio), com θ sempre em radianos.'],
        formula: 'L = θ · r',
        exemplo: { enunciado: 'Um pêndulo de 6 cm de comprimento gira 120°. Qual o comprimento do arco descrito pela ponta?', passos: [
          { faz: 'Passe o ângulo para radianos: multiplique por π sobre 180° e simplifique 120 e 180 por 60.', conta: `120° · ${F('π', '180°')} = ${F('120π', 180)} = ${F('2π', 3)} rad` },
          { faz: 'Multiplique pelo raio, que é o comprimento do pêndulo (6 cm), e simplifique 12 e 3 por 3.', conta: `L = ${F('2π', 3)} · 6 = ${F('12π', 3)} = 4π cm` },
          { faz: 'Se pedirem o valor aproximado, use π ≈ 3,14.', conta: 'L ≈ 4 · 3,14 = 12,56 cm' }], resposta: 'L = 4π cm ≈ 12,56 cm' },
        cena: 'arco', guarde: 'L = θ · r só funciona com θ em radianos.',
        cuidado: 'Colocar 120 direto na fórmula dá 120 · 6 = 720 cm: o ângulo tem de estar em radianos.' },
      { id: 'ciclo', titulo: 'Como o ciclo é montado', pergunta: 'Onde começa o arco e para que lado ele gira?',
        texto: [
          'O ciclo é uma circunferência de <b>raio 1</b> com centro na origem (0, 0) do plano cartesiano: o x é positivo à direita da origem e negativo à esquerda; o y é positivo acima e negativo abaixo.',
          'Todo arco começa no ponto <b>A(1, 0)</b>: 1 para a direita, 0 para cima. Girando no sentido <b>anti-horário</b> (o contrário do giro dos ponteiros do relógio), o arco é positivo; no sentido horário, negativo.',
          'Os eixos dividem o ciclo em quatro <b>quadrantes</b>; os pontos de 0° (o mesmo de 360°), 90°, 180° e 270° ficam sobre os eixos, fora dos quadrantes. No sentido anti-horário, começando pelo quadrante de cima, à direita: 1.º entre 0° e 90°, 2.º entre 90° e 180°, 3.º entre 180° e 270°, 4.º entre 270° e 360°.'],
        cena: 'quadrantes', guarde: 'Raio 1, saída em A(1, 0), anti-horário é positivo.' },
      { id: 'sencos', titulo: 'Seno e cosseno são coordenadas', pergunta: 'Onde eu leio o seno e o cosseno no ciclo?',
        texto: [
          'Marque o ponto P = (x, y) onde termina o arco de ângulo θ. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1 (o raio), com o cateto deitado medindo x e o cateto em pé medindo y.',
          `Nesse triângulo, com θ no centro, o cateto adjacente é o que encosta em θ (mede x), e o oposto é o que fica de frente para θ (mede y). Assim, cos θ = ${F('cateto adjacente', 'hipotenusa')} = ${F('x', 1)} = x, e sen θ = ${F('cateto oposto', 'hipotenusa')} = ${F('y', 1)} = y.`,
          'Então <b>P = (cos θ, sen θ)</b>: o cosseno vem primeiro e é lido no eixo horizontal, o deitado (é o x); o seno, no vertical, o em pé (é o y). Nos outros quadrantes também é assim, com o sinal da coordenada de P. Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre de −1 a 1.',
          `A tangente é o seno dividido pelo cosseno: tg θ = ${F('sen θ', 'cos θ')}. Ela não existe quando cos θ = 0 (não se divide por zero): em 90° e em 270°, P está no eixo vertical, onde x = 0.`],
        formula: 'P = (cos θ, sen θ)',
        cena: 'coordenadas', guarde: 'Cosseno no eixo deitado, seno no eixo em pé.' },
      { id: 'sinais', titulo: 'O sinal em cada quadrante', pergunta: 'Quando o seno é negativo? E o cosseno?',
        texto: [
          'O sinal é o da coordenada: o seno tem o sinal do y de P; o cosseno tem o sinal do x. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).',
          'À direita do eixo vertical o cosseno é positivo (1.º e 4.º quadrantes); à esquerda, negativo (2.º e 3.º). Nos eixos, uma coordenada é 0 e a outra, 1 ou −1.',
          'A tangente é positiva quando seno e cosseno têm o mesmo sinal (1.º e 3.º quadrantes) e negativa quando têm sinais diferentes (2.º e 4.º).'],
        tabela: { cab: ['quadrante', '1.º', '2.º', '3.º', '4.º'], lin: [['sen', '+', '+', '−', '−'], ['cos', '+', '−', '−', '+'], ['tg', '+', '−', '+', '−']] },
        cena: 'sinais', guarde: 'Seno: em cima é positivo. Cosseno: à direita é positivo.' },
      { id: 'notaveis', titulo: 'Os ângulos que você precisa saber de cor', pergunta: 'Quais valores a prova espera que eu saiba sem calcular?',
        texto: [
          `Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Na tabela, o seno aumenta quando o ângulo vai de 30° a 60°; o cosseno tem os mesmos valores, de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, ${F(1, 2)} dividido por ${F(R(3), 2)} dá ${F(1, 2)} · ${F(2, R(3))} = ${F(1, R(3))}, o mesmo que ${F(R(3), 3)} (multiplique em cima e embaixo por ${R(3)}).`,
          'Nos eixos, leia direto as coordenadas (cos, sen): 0° é (1, 0), 90° é (0, 1), 180° é (−1, 0) e 270° é (0, −1).'],
        tabela: { cab: ['', '30°', '45°', '60°'], lin: [['sen', F(1, 2), F(R(2), 2), F(R(3), 2)], ['cos', F(R(3), 2), F(R(2), 2), F(1, 2)], ['tg', F(R(3), 3), '1', R(3)]] },
        cena: 'notaveis', guarde: `Seno de 30°, 45° e 60°: ${F(1, 2)}, ${F(R(2), 2)}, ${F(R(3), 2)}. Cosseno: a mesma lista de trás para a frente.` },
      { id: 'reducao', titulo: 'Redução ao 1.º quadrante', pergunta: 'Como calcular sen 150° ou cos 210° sem decorar mais nada?',
        texto: [
          'Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante, com as mesmas distâncias aos eixos. Sem contar o sinal, os dois pontos têm o mesmo seno, o mesmo cosseno e a mesma tangente: para sen 150°, use sen 30°. Só o sinal pode mudar, conforme o quadrante de P (tabela da parada 6).',
          'Para um ângulo θ entre 0° e 360°, o ângulo espelho α (alfa) é o menor ângulo entre a linha do centro até P e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180° (aqui θ vem primeiro); no 4.º, α = 360° − θ.',
          'Receita: primeiro, ache o ângulo espelho; depois, ponha o sinal que o seno, o cosseno ou a tangente tem no quadrante de P.',
          `<b>Caminho inverso</b>, do valor para o ângulo. Exemplo: cos θ = −${F(R(2), 2)}. <b>1)</b> Sem o sinal, procure o valor na tabela da parada 7, na linha do que a prova deu (aqui, o cosseno): a coluna dá α = 45°. <b>2)</b> Pelo sinal, ache os quadrantes na tabela da parada 6: o cosseno é negativo no 2.º e no 3.º. <b>3)</b> Passe de α para θ: no 1.º quadrante, θ = α; no 2.º, θ = 180° − α; no 3.º, θ = 180° + α; no 4.º, θ = 360° − α. Aqui, entre 0° e 360°, θ = 180° − 45° = 135° ou θ = 180° + 45° = 225°.`,
          `Para radianos, converta no fim (parada 2): ${F('3π', 4)} e ${F('5π', 4)}. Se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°). Tangente 0 quer dizer seno 0.`],
        exemplo: { enunciado: 'Calcule sen 150°, cos 210° e sen 300°.', passos: [
          { faz: '150° está no 2.º quadrante: espelho 180° − 150° = 30°; seno positivo.', conta: `sen 150° = sen 30° = ${F(1, 2)}` },
          { faz: '210° está no 3.º quadrante: espelho 210° − 180° = 30°; cosseno negativo.', conta: `cos 210° = −cos 30° = −${F(R(3), 2)}` },
          { faz: '300° está no 4.º quadrante: espelho 360° − 300° = 60°; seno negativo.', conta: `sen 300° = −sen 60° = −${F(R(3), 2)}` }], resposta: `${F(1, 2)},  −${F(R(3), 2)}  e  −${F(R(3), 2)}` },
        cena: 'reducao', guarde: 'Valor do ângulo espelho, sinal do quadrante.',
        cuidado: 'O espelho é medido até o eixo horizontal (180° ou 360°), nunca até 90° ou 270°.' },
      { id: 'congruos', titulo: 'Arcos de mais de uma volta', pergunta: 'Como calcular sen 1 110°?',
        texto: [
          'Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são <b>côngruos</b> e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro (0, 1, 2, … ou −1, −2, …): k conta as voltas somadas (se negativo, as tiradas).',
          `O arco côngruo que fica entre 0° e 360° (o 0° conta; o 360°, não) se chama <b>1.ª determinação positiva</b>: é o <b>resto da divisão por 360°</b>, o que sobra ao tirar as voltas inteiras que cabem. Em radianos, escreva a volta com o mesmo denominador: em ${F('17π', 4)}, a volta é 2π = ${F('8π', 4)}; cabem 2 voltas (${F('16π', 4)}) e sobra ${F('π', 4)}.`,
          'Arco negativo: some 360° até ele deixar de ser negativo. Por exemplo, −45° + 360° = 315°: os dois terminam no mesmo ponto. Nos dois casos (arco grande ou negativo), se o arco achado estiver no 2.º, no 3.º ou no 4.º quadrante, use o ângulo espelho e o sinal do quadrante (parada 8).'],
        formula: 'θ + k · 360°  (k inteiro)',
        exemplo: { enunciado: 'Calcule sen 1 110°.', passos: [
          { faz: 'Veja quantas voltas inteiras cabem em 1 110°: 3 · 360° = 1 080° (4 · 360° = 1 440° já passa).', conta: '1 110° = 3 · 360° + 30°' },
          { faz: 'Fique com o resto: 1 110° − 1 080° = 30°.', conta: `sen 1 110° = sen 30° = ${F(1, 2)}` }], resposta: `sen 1 110° = ${F(1, 2)}` },
        cena: 'voltas', guarde: 'Tire as voltas inteiras e trabalhe com o resto.' },
      { id: 'fundamental', titulo: 'A relação fundamental', pergunta: 'Se eu sei o seno, como acho o cosseno?',
        texto: [
          'No triângulo de hipotenusa 1 dentro do ciclo, os catetos são o cosseno (o deitado) e o seno (o em pé), sem o sinal. Ao elevar ao quadrado, o sinal some; então Pitágoras (cateto² + cateto² = 1²) dá:',
          '<b>sen² θ + cos² θ = 1</b>, para qualquer ângulo; sen² θ é (sen θ)², o seno ao quadrado.',
          'Com ela, um valor entrega o outro. O sinal você decide pelo quadrante que o enunciado informa.'],
        formula: 'sen² θ + cos² θ = 1',
        exemplo: { enunciado: `Sabendo que sen x = ${F(3, 5)} e que x está no 2.º quadrante (aqui, x é o ângulo), calcule cos x e tg x.`, passos: [
          { faz: `Substitua o seno na relação fundamental: (${F(3, 5)})² = ${F('3²', '5²')} = ${F(9, 25)}.`, conta: `${F(9, 25)} + cos² x = 1` },
          { faz: 'Isole cos² x.', conta: `cos² x = 1 − ${F(9, 25)} = ${F(25, 25)} − ${F(9, 25)} = ${F(16, 25)}` },
          { faz: `Tire a raiz de cima e de baixo (${R(16)} = 4 e ${R(25)} = 5): cos x pode ser ${F(4, 5)} ou −${F(4, 5)}. No 2.º quadrante o cosseno é negativo.`, conta: `cos x = −${F(4, 5)}` },
          { faz: 'Divida seno por cosseno: multiplique pelo inverso.', conta: `tg x = ${F('sen x', 'cos x')} = ${F(3, 5)} · (−${F(5, 4)}) = −${F(3, 4)}` }], resposta: `cos x = −${F(4, 5)} e tg x = −${F(3, 4)}` },
        cena: 'pitagoras', guarde: 'sen² + cos² = 1, e o quadrante decide o sinal.',
        cuidado: `cos² x = ${F(16, 25)} tem duas soluções: ${F(4, 5)} e −${F(4, 5)}. Quem escolhe é o quadrante, não a conta.` },
    ],
    confira: [
      { p: 'Quanto vale 210° em radianos?', alts: [F('5π', 6), F('7π', 6), F('7π', 3), F('4π', 3)], certa: 1, porque: `210° · ${F('π', '180°')} = ${F('7π', 6)}.`, bloco: 'radiano' },
      { p: 'Qual o valor de sen 150°?', alts: [`−${F(1, 2)}`, F(R(3), 2), F(1, 2), `−${F(R(3), 2)}`], certa: 2, porque: `Espelho de 150° é 30°, e no 2.º quadrante o seno é positivo: ${F(1, 2)}.`, bloco: 'reducao' },
      { p: 'Qual é a 1.ª determinação positiva de 1 000°?', alts: ['80°', '100°', '280°', '320°'], certa: 2, porque: '1 000° = 2 · 360° + 280°.', bloco: 'congruos' },
      { p: `Se cos x = −${F(1, 2)} e o ângulo x está na primeira volta (0 ≤ x < 2π, isto é, de 0 até antes de 2π), quais são os valores de x?`, alts: [`${F('π', 3)} e ${F('5π', 3)}`, `${F('2π', 3)} e ${F('4π', 3)}`, `${F('2π', 3)} e ${F('5π', 3)}`, `${F('π', 3)} e ${F('2π', 3)}`], certa: 1, porque: `Cosseno negativo: 2.º e 3.º quadrantes. O espelho é 60°. No 2.º quadrante, 180° − 60° = 120° = ${F('2π', 3)}; no 3.º, 180° + 60° = 240° = ${F('4π', 3)}.`, bloco: 'reducao' },
    ],
  };
})();
