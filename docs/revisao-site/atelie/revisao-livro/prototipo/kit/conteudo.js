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
    antes: [{ id: 'M10.1', titulo: 'Razões trigonométricas no triângulo retângulo' }, { id: 'M09.1', titulo: 'Teorema de Pitágoras' }],
    depois: [{ id: 'M10.5', titulo: 'Funções trigonométricas e gráficos' }, { id: 'G28', titulo: 'Transformações trigonométricas' }],
    naProva: { total: 68, texto: '68 questões reais deste conteúdo no site, de provas de 2020 a 2027.', provas: ['Cederj', 'UEG', 'ITA', 'IME', 'UECE', 'URCA', 'Einstein', 'Unicamp', 'UERJ', 'Unesp'] },
    blocos: [
      { id: 'porque', titulo: 'Por que existe o ciclo', pergunta: 'No triângulo retângulo o ângulo vai só até 90°. Como existe sen 150°?',
        texto: [
          'No triângulo retângulo, seno e cosseno são divisões entre lados, e o ângulo fica sempre entre 0° e 90°.',
          'Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um <b>giro</b>: um ponto que anda sobre uma circunferência.',
          'Essa circunferência é o <b>ciclo trigonométrico</b>. Tudo o que você sabe do triângulo continua valendo dentro dele.'],
        cena: 'giro', guarde: 'Ângulo é giro. O ciclo calcula seno e cosseno de qualquer giro.' },
      { id: 'radiano', titulo: 'Grau e radiano', pergunta: 'O que é 1 radiano, e por que π rad vale 180°?',
        texto: [
          'O <b>grau</b> divide a volta em 360 partes. O <b>radiano</b> mede o ângulo pelo caminho andado: 1 radiano é o ângulo central cujo arco tem o mesmo comprimento do raio.',
          `A volta inteira mede 2π raios (o comprimento da circunferência é 2πr). Por isso a volta vale 2π rad, e meia volta vale π rad.`,
          `Para converter, use sempre <b>π rad = 180°</b>. De grau para radiano, multiplique por ${F('π', '180°')}. De radiano para grau, troque π por 180°; se a medida não tiver π, multiplique por ${F('180°', 'π')}.`],
        formula: `π rad = 180°`,
        tabela: { cab: ['graus', '30°', '45°', '60°', '90°', '180°', '270°', '360°'], lin: [['radianos', F('π', 6), F('π', 4), F('π', 3), F('π', 2), 'π', F('3π', 2), '2π']] },
        exemplo: { enunciado: 'Escreva 210° em radianos.', passos: [
          { faz: 'Multiplique por π sobre 180°.', conta: `210° · ${F('π', '180°')}` },
          { faz: 'Simplifique 210 e 180 por 30.', conta: `${F('210π', 180)} = ${F('7π', 6)}` }], resposta: `210° = ${F('7π', 6)} rad` },
        cena: 'radiano', guarde: 'π rad = 180°. O resto sai por regra de três.',
        cuidado: `${F('π', 6)} é 30°, não 60°. Confira trocando π por 180°: ${F('180°', 6)} = 30°.` },
      { id: 'arco', titulo: 'Comprimento do arco', pergunta: 'Quanto mede o pedaço de circunferência que o ângulo "pega"?',
        texto: [
          'Se 1 radiano corresponde a um arco de 1 raio, então θ radianos correspondem a um arco de θ raios.',
          'Daí a fórmula <b>L = θ · r</b>, com o ângulo θ obrigatoriamente em radianos.'],
        formula: 'L = θ · r',
        exemplo: { enunciado: 'Um pêndulo de 6 cm de comprimento varre um ângulo de 120°. Qual o comprimento do arco descrito pela ponta?', passos: [
          { faz: 'Passe o ângulo para radianos.', conta: `120° = ${F('2π', 3)} rad` },
          { faz: 'Multiplique pelo raio.', conta: `L = ${F('2π', 3)} · 6 = 4π cm` },
          { faz: 'Se pedirem o valor aproximado, use π ≈ 3,14.', conta: 'L ≈ 4 · 3,14 = 12,56 cm' }], resposta: 'L = 4π cm ≈ 12,56 cm' },
        cena: 'arco', guarde: 'L = θ · r só funciona com θ em radianos.',
        cuidado: 'Colocar 120 direto na fórmula dá 720 cm: o ângulo tem de estar em radianos.' },
      { id: 'ciclo', titulo: 'Como o ciclo é montado', pergunta: 'Onde começa o arco e para que lado ele gira?',
        texto: [
          'O ciclo é uma circunferência de <b>raio 1</b> com centro na origem do plano cartesiano.',
          'Todo arco começa no ponto <b>A(1, 0)</b>. Girando no sentido <b>anti-horário</b> o arco é positivo; no sentido horário, negativo.',
          'Os eixos dividem o ciclo em quatro <b>quadrantes</b>, contados no sentido anti-horário: 1.º de 0° a 90°, 2.º de 90° a 180°, 3.º de 180° a 270°, 4.º de 270° a 360°. Os pontos de 0°, 90°, 180° e 270° ficam em cima dos eixos.'],
        cena: 'quadrantes', guarde: 'Raio 1, saída em A(1, 0), anti-horário é positivo.' },
      { id: 'sencos', titulo: 'Seno e cosseno são coordenadas', pergunta: 'Onde eu leio o seno e o cosseno no ciclo?',
        texto: [
          'Marque o ponto P onde o arco termina. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1.',
          `Nesse triângulo, cos θ = ${F('cateto adjacente', 'hipotenusa')} = ${F('x', 1)} = x, e sen θ = ${F('cateto oposto', 'hipotenusa')} = ${F('y', 1)} = y.`,
          'Então <b>P = (cos θ, sen θ)</b>: o cosseno é lido no eixo horizontal e o seno no eixo vertical. Nos outros quadrantes a regra é a mesma, agora com o sinal da coordenada. Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre entre −1 e 1.',
          `A tangente é a divisão das duas: tg θ = ${F('sen θ', 'cos θ')}, e não existe quando cos θ = 0 (em 90°, em 270° e nos arcos que terminam nesses pontos).`],
        formula: 'P = (cos θ, sen θ)',
        cena: 'coordenadas', guarde: 'Cosseno no eixo deitado, seno no eixo em pé.' },
      { id: 'sinais', titulo: 'O sinal em cada quadrante', pergunta: 'Quando o seno é negativo? E o cosseno?',
        texto: [
          'O sinal é o da coordenada. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).',
          'À direita do eixo vertical o cosseno é positivo (1.º e 4.º quadrantes); à esquerda, negativo (2.º e 3.º).',
          'A tangente é positiva quando seno e cosseno têm o mesmo sinal: 1.º e 3.º quadrantes.'],
        tabela: { cab: ['', '1.º Q', '2.º Q', '3.º Q', '4.º Q'], lin: [['sen', '+', '+', '−', '−'], ['cos', '+', '−', '−', '+'], ['tg', '+', '−', '+', '−']] },
        cena: 'sinais', guarde: 'Seno: em cima é positivo. Cosseno: à direita é positivo.' },
      { id: 'notaveis', titulo: 'Os ângulos que você precisa saber de cor', pergunta: 'Quais valores a prova espera que eu saiba sem calcular?',
        texto: [
          'Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Os valores de seno sobem de 30° para 60°; os de cosseno são os mesmos, na ordem contrária.',
          'Nos eixos, leia direto as coordenadas: 0° é (1, 0), 90° é (0, 1), 180° é (−1, 0) e 270° é (0, −1).'],
        tabela: { cab: ['', '30°', '45°', '60°'], lin: [['sen', F(1, 2), F(R(2), 2), F(R(3), 2)], ['cos', F(R(3), 2), F(R(2), 2), F(1, 2)], ['tg', F(R(3), 3), '1', R(3)]] },
        cena: 'notaveis', guarde: `Seno: ${F(1, 2)}, ${F(R(2), 2)}, ${F(R(3), 2)}. Cosseno: a mesma lista de trás para a frente.` },
      { id: 'reducao', titulo: 'Redução ao 1.º quadrante', pergunta: 'Como calcular sen 150° ou cos 210° sem decorar mais nada?',
        texto: [
          'Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante (nos livros: arco correspondente no 1.º quadrante), com as mesmas distâncias aos eixos. O valor é o do ângulo espelho; o sinal é o do quadrante onde o ponto está.',
          'O ângulo espelho α é o menor ângulo entre o raio e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180°; no 4.º, α = 360° − θ.',
          'Receita em dois passos: <b>1)</b> ache o ângulo espelho; <b>2)</b> ponha o sinal do quadrante. Ela vale também para a tangente.',
          'O caminho de volta usa as mesmas contas: se o espelho é α, o ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (próxima parte).'],
        exemplo: { enunciado: 'Calcule sen 150°, cos 210° e sen 300°.', passos: [
          { faz: '150° está no 2.º quadrante: espelho 180° − 150° = 30°; seno positivo.', conta: `sen 150° = sen 30° = ${F(1, 2)}` },
          { faz: '210° está no 3.º quadrante: espelho 210° − 180° = 30°; cosseno negativo.', conta: `cos 210° = −cos 30° = −${F(R(3), 2)}` },
          { faz: '300° está no 4.º quadrante: espelho 360° − 300° = 60°; seno negativo.', conta: `sen 300° = −sen 60° = −${F(R(3), 2)}` }], resposta: `${F(1, 2)},  −${F(R(3), 2)}  e  −${F(R(3), 2)}` },
        cena: 'reducao', guarde: 'Valor do ângulo espelho, sinal do quadrante.',
        cuidado: 'O espelho é medido até o eixo horizontal (180° ou 360°), nunca até 90° ou 270°.' },
      { id: 'congruos', titulo: 'Arcos de mais de uma volta', pergunta: 'Como calcular sen 1 110°?',
        texto: [
          'Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são <b>côngruos</b> e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro.',
          'Para achar o arco equivalente de 0° até antes de 360° (a 1.ª determinação positiva), tire as voltas inteiras: fique com o <b>resto da divisão por 360°</b>. Em radianos, tire múltiplos de 2π.',
          'Arco negativo: some 360° até ficar positivo. Por exemplo, −45° termina no mesmo ponto que 315°.'],
        formula: 'θ + k · 360°  (k inteiro)',
        exemplo: { enunciado: 'Calcule sen 1 110°.', passos: [
          { faz: 'Divida por 360°: cabem 3 voltas.', conta: '1 110° = 3 · 360° + 30°' },
          { faz: 'Fique com o resto.', conta: `sen 1 110° = sen 30° = ${F(1, 2)}` }], resposta: `sen 1 110° = ${F(1, 2)}` },
        cena: 'voltas', guarde: 'Tire as voltas inteiras e trabalhe com o resto.' },
      { id: 'fundamental', titulo: 'A relação fundamental', pergunta: 'Se eu sei o seno, como acho o cosseno?',
        texto: [
          'No triângulo de hipotenusa 1 dentro do ciclo, os catetos medem as distâncias de P aos eixos. Ao elevar ao quadrado o sinal some; então, pelo teorema de Pitágoras:',
          '<b>sen² θ + cos² θ = 1</b>, para qualquer ângulo.',
          'Com ela, um valor entrega o outro. O sinal você decide pelo quadrante que o enunciado informa.'],
        formula: 'sen² θ + cos² θ = 1',
        exemplo: { enunciado: `Sabendo que sen x = ${F(3, 5)} e que x está no 2.º quadrante, calcule cos x e tg x.`, passos: [
          { faz: 'Substitua o seno na relação fundamental.', conta: `${F(9, 25)} + cos² x = 1` },
          { faz: 'Isole cos² x.', conta: `cos² x = 1 − ${F(9, 25)} = ${F(16, 25)}` },
          { faz: `cos x pode ser ${F(4, 5)} ou −${F(4, 5)}. No 2.º quadrante o cosseno é negativo.`, conta: `cos x = −${F(4, 5)}` },
          { faz: 'Divida seno por cosseno: multiplique pelo inverso.', conta: `tg x = ${F(3, 5)} · (−${F(5, 4)}) = −${F(3, 4)}` }], resposta: `cos x = −${F(4, 5)} e tg x = −${F(3, 4)}` },
        cena: 'pitagoras', guarde: 'sen² + cos² = 1, e o quadrante decide o sinal.',
        cuidado: `cos² x = ${F(16, 25)} tem duas soluções: ${F(4, 5)} e −${F(4, 5)}. Quem escolhe é o quadrante, não a conta.` },
    ],
    confira: [
      { p: 'Quanto vale 210° em radianos?', alts: [F('5π', 6), F('7π', 6), F('7π', 3), F('4π', 3)], certa: 1, porque: `210° · ${F('π', '180°')} = ${F('7π', 6)}.`, bloco: 'radiano' },
      { p: 'Qual o valor de sen 150°?', alts: [`−${F(1, 2)}`, F(R(3), 2), F(1, 2), `−${F(R(3), 2)}`], certa: 2, porque: `Espelho de 150° é 30°, e no 2.º quadrante o seno é positivo: ${F(1, 2)}.`, bloco: 'reducao' },
      { p: 'Qual é a 1.ª determinação positiva de 1 000°?', alts: ['80°', '100°', '280°', '320°'], certa: 2, porque: '1 000° = 2 · 360° + 280°.', bloco: 'congruos' },
      { p: `Se cos x = −${F(1, 2)} e 0 ≤ x < 2π, quais são os valores de x?`, alts: [`${F('π', 3)} e ${F('5π', 3)}`, `${F('2π', 3)} e ${F('4π', 3)}`, `${F('2π', 3)} e ${F('5π', 3)}`, `${F('π', 3)} e ${F('2π', 3)}`], certa: 1, porque: `Cosseno negativo: 2.º e 3.º quadrantes. O espelho é 60°. No 2.º quadrante, 180° − 60° = 120° = ${F('2π', 3)}; no 3.º, 180° + 60° = 240° = ${F('4π', 3)}.`, bloco: 'reducao' },
    ],
  };
})();
