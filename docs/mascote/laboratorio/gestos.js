/* Mascote do Aprendice: o vocabulário de gestos.

   Cada gesto é uma lista de acontecimentos no tempo (em milésimos de segundo). O motor (mascote.js, gesto) toca
   a lista; o mesmo dado serve para mostrar a ficha do gesto no laboratório, então o que está escrito aqui é
   exatamente o que ele faz.

   faixas   o que o gesto SOMA a cada controle da marionete (ver CONTROLES em mascote.js), por cima do rosto de
            base. Cada ponto é [quando, quanto] ou [quando, quanto, rampa]. Sem rampa, o valor vira o alvo da mola
            do controle na hora: a mola chega rápido, passa um pouco e assenta (é o estalo). Com rampa, o alvo
            desliza até lá nesse tempo (para o que é lento de propósito: bocejar, respirar, pensar).
   corpo    o corpo inteiro: altura (1 = normal; menos achata, mais estica), inclina (graus; mais abaixa a cabeça),
            lado (px do quadro; mais balança para a frente, com os pés no lugar), pulo (força do pulinho).
   olho     para onde o olho de cá vira: 'aluno', 'frente', 'tras', 'cima', 'baixo', 'mao', 'livre', 'alvo' (fica
            no ponto que a cena mandou olhar), ou [lados, cima] de -1 a 1.
   pisca    quando ele pisca.     luz    quando passa um brilho pela pele.
   treme    um tremor direto, sem mola: { de, ms, ciclo, corpo, ctl }. As molas engolem um vai e vem mais curto
            que o tempo de resposta delas (cabeça e corpo 0,3 s, cauda 0,45 s, caracol 0,6 s), então tremer e
            sacudir passam por aqui. `corpo` é o vai e vem do corpo inteiro (px do quadro, e nunca menos de 2 px
            da tela); `ctl` é quanto cada controle vai e vem; `ciclo` é a duração de cada vai e vem.
   dura     quanto o gesto dura; no fim tudo volta sozinho para o rosto de base.
   fica     true: o gesto termina na pose e fica nela até o próximo gesto (aninhado para dormir).

   Ordem das partes: o olho sai primeiro (0 ms), a cabeça de 40 a 160 ms depois, o braço e a mão depois da
   cabeça, a cauda por último (no agachar do vibrar o braço sai junto com a cabeça). Quando o olho já está no aluno e não muda de direção, a cabeça pode sair em 0 ms. Um vai e vem pedido às molas respeita o ciclo mínimo de cada peça: boca 200 ms,
   mão 220; cabeça 210 a 250 nos acenos curtos (rir, anotar, sim, acertou, vibrar) e 300 nos demais; braço e corpo 300; cauda 450; caracol 600. Os alvos ficam abaixo do limite de cada controle
   com folga para a mola passar do ponto (cabeça e braço passam 8% a 10%; mão, cauda e caracol, cerca de 20%).
   O corpo nunca inclina mais de 2 graus: acima disso os pés saem do chão. Dois limites vêm do desenho, não do
   controle: de boca aberta, com o ombro acima de 20 a mão vai para trás do queixo; com o caracol apertado acima
   de uns 30, a ponta da cauda dobra num bico.

   Sinais: cabeca + abaixa o focinho; avanca + leva a cabeça para a frente; sobe + levanta; boca + abre e - fecha
   (a boca do vídeo, bem aberta, vale 1; o rosto de todo dia tem a boca entreaberta, 0,34); ombro + levanta o braço; cauda + levanta.

   calmo    pode tocar depois de um erro e em tela de estudo (nada de pulo nem de comemoração).
   sozinho  peso para ele fazer por conta própria enquanto espera (0 ou ausente: só quando chamado). Gesto
            social (aceno, sorriso, olhar para o aluno) nunca é sorteado: só vale como resposta ao aluno.
            No busto e no olho, o sorteio deixa de fora os que só mexem a cauda (ver gestoDeEspera).
   curto    true: trejeito de menos de 1 s, dos primeiros 30 s da tela e de depois de uma brincadeira; os
            outros gestos de espera são os maiores (1 a 2 s), que vêm a cada 15 a 30 s.
*/

// vai e vem: `vezes` idas e voltas entre a e b, cada meia volta com `meio` ms, e no fim volta para `fim`
const vaiEVem = (t0, vezes, meio, a, b, fim = 0) => {
  const lista = [];
  for (let i = 0; i < vezes; i++) lista.push([t0 + i * 2 * meio, a], [t0 + (i * 2 + 1) * meio, b]);
  lista.push([t0 + vezes * 2 * meio, fim]);
  return lista;
};
// o olho lendo linhas de texto: `linhas` linhas, cada uma com 4 paradas da esquerda para a direita
const lendo = (t0, linhas, parada) => {
  const lista = [];
  for (let l = 0; l < linhas; l++) for (let i = 0; i < 4; i++) lista.push([t0 + (l * 4 + i) * parada, [0.25 + 0.23 * i, 0.3 + 0.22 * l]]);
  return lista;
};

export const GESTOS = {
  // ---------- cumprimentar e chamar ----------
  oi: {
    rotulo: 'Oi', traco: 'simpático', dura: 1050,
    quando: 'Na primeira vez em que o aluno chega e na volta depois de dias fora.',
    faixas: {
      cabeca: [[40, 2], [110, -4], [820, 0]],
      sobrancelha: [[40, 3], [820, 0]],
      sorriso: [[70, 0.4], [900, 0]],
      boca: [[110, 0.72], [820, 0]],
      ombro: [[70, -3], [150, 18], [820, 0]],                  // boca aberta: acima de 20 a mão encosta no queixo
      pulso: [[150, -12], ...vaiEVem(240, 2, 130, 22, -18)],
      cauda: [[190, 6], [820, 0]],
    },
    olho: [[0, 'aluno']],
  },
  tchau: {
    rotulo: 'Tchau', traco: 'simpático', dura: 1500, calmo: true,
    quando: 'Quando o aluno encerra a sessão de estudo.',
    faixas: {
      ombro: [[120, -3], [160, 26], [1150, 0]],                 // o braço sai depois da cabeça
      pulso: [[120, -10], ...vaiEVem(180, 2, 220, 15, -12)],
      cabeca: [[40, -3], [620, 4], [820, -2], [1150, 0]],
      sorriso: [[80, 0.45], [1250, 0]],
      palpBaixo: [[80, 0.25], [1250, 0]],
      boca: [[80, -0.3], [1150, 0]],
      caracol: [[200, 25, 500], [1000, 0, 300]],
    },
    olho: [[0, 'aluno']], pisca: [700],
  },
  chamar: {
    rotulo: 'Vem cá', traco: 'interativo', dura: 950,
    quando: 'Para convidar: começar a revisão do dia, abrir um treino.',
    faixas: {
      ombro: [[60, 17], [760, 0]],
      pulso: [[120, -18], [270, 21], [420, -17], [570, 21], [720, 0]],
      cabeca: [[0, -3], [150, 3], [300, -3], [450, 3], [600, 0]],
      avanca: [[0, 6], [150, -4], [300, 6], [450, -4], [600, 0]],
      sobrancelha: [[0, 3.5], [760, 0]],
      sorriso: [[0, 0.35], [820, 0]],
    },
    olho: [[0, 'aluno']],
  },
  tocaAqui: {
    rotulo: 'Toca aqui', traco: 'brincalhão', dura: 1300,
    quando: 'Segunda resposta ao clique nele: ergue a mão e espera o toque. Também depois de uma sequência de acertos.',
    faixas: {
      cabeca: [[60, -3], [880, 2], [1000, 0]],
      sobrancelha: [[60, 3], [1000, 0]],
      sorriso: [[80, 0.5], [1100, 0]],
      ombro: [[80, -3], [150, 27], [880, 20], [1000, 0]],
      pulso: [[170, -25], [880, 22], [1000, 0]],
      palpBaixo: [[880, 0.4], [1100, 0]],
    },
    corpo: { altura: [[880, 0.96], [980, 1]] },
    olho: [[0, 'mao'], [380, 'aluno']],
  },

  // ---------- conversar ----------
  atender: {
    rotulo: 'Atender', traco: 'interativo', dura: 460, calmo: true,
    quando: 'Em resposta a um clique ou toque nele: o olho vem na hora, a cabeça e o sorriso logo depois.',
    faixas: {
      cabeca: [[90, -5], [340, 0]],
      sobrancelha: [[90, 3], [360, 0]],
      sorriso: [[110, 0.35], [420, 0]],
      palpBaixo: [[110, 0.2], [420, 0]],
      cauda: [[170, 5], [400, 0]],
    },
    olho: [[0, 'aluno']],
  },
  acertou: {
    rotulo: 'Acertou', traco: 'elétrico', dura: 520,
    quando: 'No acerto de uma questão comum: um aceno só, firme, com o olho sorrindo e um toque de cauda. É o menor degrau da comemoração.',
    faixas: {
      cabeca: [[0, -3], [70, 7.5], [250, -1.5], [380, 0]],
      palpBaixo: [[0, 0.5], [420, 0]],
      sorriso: [[0, 0.45], [440, 0]],
      sobrancelha: [[0, 2], [300, 0]],
      cauda: [[110, 8], [340, 0]],
      caracol: [[150, -22], [380, 0]],
    },
    olho: [[0, 'aluno']],
  },
  convidar: {
    rotulo: 'Convidar', traco: 'brincalhão', dura: 900,
    quando: 'Logo antes de uma gracinha: baixa a frente do corpo, olha para cima e dá um abano de cauda. É o aviso de que é brincadeira.',
    faixas: {
      cabeca: [[40, -6], [620, 0]],
      avanca: [[40, 6], [620, 0]],
      sobrancelha: [[40, 3], [620, 0]],
      sorriso: [[60, 0.5], [760, 0]],
      cauda: [[100, 9], [325, 2], [550, 0]],
      caracol: [[100, -22, 300], [450, 0, 300]],
    },
    corpo: { altura: [[0, 0.93], [620, 1]], inclina: [[0, 1.8], [620, 0]] },
    olho: [[0, 'cima'], [420, 'aluno']],
  },
  entendi: {
    rotulo: 'Ah, entendi', traco: 'estudioso', dura: 1750,
    quando: 'Quando o aluno acerta o que vinha errando (no lugar da festa): a cabeça sobe devagar, desce num aceno longo com a piscada de quem pensa, e o olho abre brilhando.',
    faixas: {
      cabeca: [[60, -5, 250], [330, 7, 400], [900, -2], [1200, 0]],   // a cabeça sai 60 ms depois do olho
      sobe: [[60, 5, 250], [330, -2, 400], [900, 3], [1450, 0]],
      sobrancelha: [[60, 3, 250], [330, 0, 200], [900, 4], [1450, 0]],
      palpCima: [[330, 1, 120], [705, 0]],                // piscada longa: 375 ms de olho fechado
      palpBaixo: [[330, 0.6, 120], [705, 0.3], [1550, 0]],
      pupila: [[900, 0.15], [1550, 0]],
      brilho: [[705, 0.25], [1550, 0]],
      sorriso: [[705, 0.4], [1620, 0]],
    },
    olho: [[0, 'cima'], [705, 'aluno']],
  },
  assentirLongo: {
    rotulo: 'Assentir devagar', traco: 'simpático', dura: 1400,
    quando: 'Depois de um acerto que pediu esforço: três acenos lentos, com o corpo acompanhando. Diz "isso mesmo" sem festa.',
    faixas: {
      cabeca: [[0, -2], [80, 7, 220], [400, -1, 160], [560, 6, 220], [860, -1, 160], [1020, 5, 220], [1280, 0]],
      palpBaixo: [[80, 0.3], [1250, 0]],
      sorriso: [[80, 0.3], [1300, 0]],
    },
    corpo: { inclina: [[80, 1.8, 220], [400, 0, 160], [560, 1.5, 220], [860, 0, 160], [1020, 1.2, 220], [1280, 0]] },
    olho: [[0, 'aluno']],
  },
  sim: {
    rotulo: 'Sim', traco: 'interativo', dura: 650, calmo: true,
    quando: 'Para concordar: o aluno escolheu, confirmou, entendeu.',
    faixas: {
      cabeca: [[0, -2.5], [60, 7], [240, -1.5], [350, 6], [480, 0]],   // mais largo e mais rápido que o balanço do laço parado, para ler como resposta
      palpBaixo: [[70, 0.15], [450, 0]],
      sorriso: [[70, 0.2], [500, 0]],
    },
    olho: [[0, 'aluno']],
  },
  escutar: {
    rotulo: 'Escutar', traco: 'estudioso', dura: 1500, calmo: true,
    quando: 'Quando o aluno pede ajuda ou começa a escrever para ele: chega perto e fica atento. Não toca enquanto o aluno resolve a questão.',
    faixas: {
      cabeca: [[0, -3, 380], [640, 1, 140], [780, -3, 140], [1200, 0, 300]],
      avanca: [[0, 7, 380], [1200, 0, 300]],
      sobrancelha: [[0, 2.5, 380], [1200, 0, 300]],
      boca: [[0, -0.26, 380], [1200, 0, 300]],
      pupila: [[0, 0.1, 380], [1200, 0, 300]],
    },
    olho: [[0, 'aluno']],
  },
  duvida: {
    rotulo: 'Hã?', traco: 'interativo', dura: 1050, calmo: true,
    quando: 'Quando falta alguma coisa: campo vazio, nada escolhido.',
    faixas: {
      cabeca: [[0, -6], [800, 0]],
      sobrancelha: [[0, 4.5], [800, 0]],
      boca: [[0, -0.5], [800, 0]],
      pupila: [[0, 0.12], [800, 0]],
      caracol: [[0, 24, 400], [800, 0, 200]],
    },
    corpo: { inclina: [[0, -1.8], [800, 0]] },
    olho: [[0, 'aluno']],
  },
  piscadela: {
    rotulo: 'Piscadela', traco: 'brincalhão', dura: 650,
    quando: 'Cumplicidade: depois de uma dica, ou quando o aluno o encontra camuflado.',
    faixas: {
      palpCima: [[0, 1], [170, 0]],
      palpBaixo: [[0, 0.7], [170, 0]],
      sorriso: [[0, 0.55], [520, 0]],
      cabeca: [[0, -4], [520, 0]],
    },
    corpo: { inclina: [[0, -1.8], [520, 0]] },
    olho: [[0, 'aluno']],
  },
  mirar: {
    rotulo: 'Mirar', traco: 'estudioso', dura: 1830, calmo: true,
    quando: 'Quando o aluno escolhe uma aba ou um cartão, e antes de apontar: o olho chega primeiro, a cabeça vai atrás e fica um segundo no alvo.',
    faixas: {
      pupila: [[125, 0.14], [1410, 0, 420]],
      cabeca: [[160, -4, 250], [1410, 0, 420]],
      avanca: [[160, 7, 250], [1410, 0, 420]],
      sobrancelha: [[160, 2, 250], [1410, 0, 420]],
    },
    olho: [[0, 'alvo']],
  },
  desviar: {
    rotulo: 'Desviar o olhar', traco: 'interativo', dura: 1700, calmo: true,
    quando: 'Quando aparece na tela algo que não é para ele ver e ele está com o rosto de todo dia: o olho vira para trás, a cabeça recua e a pálpebra desce, e depois volta. No campo de senha vale o rosto "Não olho", que fica; os dois não se somam.',
    faixas: {
      avanca: [[60, -6, 280], [1000, 0, 600]],
      cabeca: [[60, -2, 280], [1000, 0, 600]],
      palpCima: [[60, 0.5, 280], [1000, 0, 500]],
      brilho: [[60, -0.3, 280], [1000, 0, 500]],
    },
    olho: [[0, 'tras'], [1000, 'aluno']],
  },
  apontar: {
    rotulo: 'Apontar', traco: 'estudioso', dura: 1250, calmo: true,
    quando: 'Para mostrar onde está uma coisa na tela, sem tocar nela: o olho vai primeiro ao alvo, a cabeça segue e só então o braço aponta.',
    faixas: {
      cabeca: [[80, 4], [1000, 0]],
      avanca: [[80, 9], [1000, 0]],
      ombro: [[130, -3], [190, 13], [1000, 0]],
      pulso: [[210, -25], [1000, 0]],
      sobrancelha: [[620, 3], [1000, 0]],
    },
    olho: [[0, 'alvo'], [620, 'aluno']],
  },
  encorajar: {
    rotulo: 'Encorajar', traco: 'simpático', dura: 1500, calmo: true,
    quando: 'Depois de um erro: um aceno lento de cabeça e um olhar. Sem pulo, sem risada e sem sorriso a mais.',
    faixas: {
      cabeca: [[0, 4, 320], [520, 0, 320]],
      palpBaixo: [[0, 0.2, 300], [1200, 0, 300]],
      boca: [[0, -0.12, 300], [1200, 0, 300]],
    },
    olho: [[0, 'aluno']], pisca: [420],
  },

  // ---------- estudar ----------
  curioso: {
    rotulo: 'Curioso', traco: 'estudioso', dura: 1250, calmo: true,
    quando: 'Quando aparece conteúdo novo: o olho vai primeiro, a cabeça chega perto para ver.',
    faixas: {
      cabeca: [[50, 2], [120, -6], [950, 0]],
      avanca: [[120, 14], [950, 0]],
      sobrancelha: [[120, 4], [950, 0]],
      pupila: [[60, 0.18], [950, 0]],
      boca: [[120, -0.26], [950, 0]],
      caracol: [[180, 22], [950, 0]],
    },
    corpo: { inclina: [[120, 1.8], [950, 0]] },
    olho: [[0, 'frente'], [950, 'aluno']],
  },
  ler: {
    rotulo: 'Ler junto', traco: 'estudioso', dura: 2550, calmo: true,
    quando: 'Só quando o aluno pede que ele leia junto um trecho curto: o olho percorre as linhas uma vez. Por conta própria ele não se mexe ao lado de teoria nem de resolução.',
    faixas: {
      cabeca: [[80, 3], [720, 4.5], [1440, 6], [2200, -1], [2350, 0]],   // o olho já está no texto quando a cabeça chega
      avanca: [[80, 8], [2200, 0]],
      sobrancelha: [[80, -1.5], [2200, 2], [2450, 0]],
      boca: [[0, -0.6], [2200, 0]],
      sorriso: [[2200, 0.35], [2500, 0]],
    },
    olho: [...lendo(0, 3, 180), [2200, 'aluno']],
  },
  pensar: {
    rotulo: 'Pensar', traco: 'estudioso', dura: 1700, calmo: true,
    quando: 'Enquanto a correção carrega, ou antes de dar uma dica.',
    faixas: {
      cabeca: [[70, -4, 240], [1400, 0, 200]],                        // olho primeiro, a cabeça 70 ms depois, o braço depois da cabeça
      boca: [[0, -0.75], [1400, 0]],
      palpCima: [[0, 0.14], [1400, 0]],
      sobrancelha: [[70, -2], [1400, 0]],
      ombro: [[140, 27], [1400, 0]],
      pulso: [[220, 22], [1400, 0]],
      caracol: [[0, 28, 900], [1300, 0, 300]],
    },
    olho: [[0, 'cima'], [1400, 'aluno']],
  },
  anotar: {
    rotulo: 'Anotado', traco: 'estudioso', dura: 850, calmo: true,
    quando: 'Quando o aluno marca um cartão, salva um erro para revisar, escolhe a prova-alvo.',
    faixas: {
      cabeca: [[60, 5], [170, -1], [290, 4], [410, 0]],        // os dois acenos inteiros, 60 ms depois do olho
      sobrancelha: [[60, 2], [750, 0]],
      sorriso: [[380, 0.4], [750, 0]],
    },
    olho: [[0, [0.3, -0.8]], [380, 'aluno']],
  },
  conferir: {
    rotulo: 'Olhar de novo', traco: 'estudioso', dura: 1200,
    quando: 'Quando algo muda na tela enquanto ele olhava para outro lado: olha, volta e olha de novo, de perto.',
    faixas: {
      cabeca: [[80, 2], [260, 0], [420, -5], [1000, 0]],
      avanca: [[420, 13], [1000, 0]],
      sobrancelha: [[420, 4.3], [1000, 0]],
      pupila: [[420, 0.2], [1000, 0]],
      boca: [[420, -0.26], [1000, 0]],
    },
    olho: [[0, 'frente'], [260, 'aluno'], [420, 'frente'], [1000, 'aluno']],
  },
  eureca: {
    rotulo: 'Eureca', traco: 'elétrico', dura: 950,
    quando: 'No terceiro acerto seguido ou no acerto de uma questão difícil: é o degrau do meio da comemoração.',
    faixas: {
      cabeca: [[0, 4], [110, -8], [620, 0]],
      palpCima: [[0, 0.3], [110, 0]],
      sobe: [[110, 10], [620, 0]],
      sobrancelha: [[110, 4.3], [620, 0]],
      pupila: [[110, 0.2], [620, 0]],
      brilho: [[110, 0.25], [620, 0]],
      boca: [[110, 1.0], [620, 0]],
      ombro: [[150, 20], [620, 0]],
      cauda: [[170, 9.5], [620, 0]],
      caracol: [[170, -36], [620, 0]],
    },
    corpo: { altura: [[0, 0.9], [110, 1.08], [300, 1]], pulo: [[110, 0.55]] },
    olho: [[0, 'aluno']], luz: [140],
  },

  // ---------- brincar ----------
  rir: {
    rotulo: 'Rir', traco: 'brincalhão', dura: 1000,
    quando: 'Quando o aluno brinca com ele: cutuca, acha onde ele se escondeu.',
    faixas: {
      boca: [[0, 1.0], ...vaiEVem(60, 3, 100, 1.08, 0.62)],
      palpBaixo: [[0, 0.5], [700, 0]],
      palpCima: [[0, 0.2], [700, 0]],
      cabeca: [[40, -5], ...vaiEVem(100, 2, 150, -3, -6)],
      sorriso: [[0, 0.6], [760, 0]],
      cauda: [[100, 8], [325, 2], [550, 0]],
    },
    corpo: { altura: vaiEVem(60, 2, 150, 0.97, 1.015, 1) },
    olho: [[0, 'aluno']],
  },
  esquiva: {
    rotulo: 'Esquiva', traco: 'brincalhão', dura: 780,
    quando: 'Quando o aluno tenta clicar nele depressa: escapa para trás e volta rindo.',
    faixas: {
      cabeca: [[0, 6], [330, -3], [560, 0]],
      cauda: [[0, 9.5], [400, 0]],
      boca: [[0, -0.26], [330, 0.75], [640, 0]],
      sorriso: [[330, 0.5], [700, 0]],
    },
    corpo: { lado: [[0, -16], [330, 0]], altura: [[0, 0.9], [200, 1.03], [420, 1]] },
    olho: [[0, 'aluno']],
  },
  espiar: {
    rotulo: 'Espiar', traco: 'brincalhão', dura: 880,
    quando: 'Saindo de trás de um cartão ou do menu: o olho procura, o pescoço estica, olha e recolhe.',
    faixas: {
      avanca: [[40, -4], [110, 14.5], [640, 0]],
      cabeca: [[110, -4], [640, 0]],
      sobe: [[110, 5], [640, 0]],
      sobrancelha: [[110, 4.3], [640, 0]],
      pupila: [[60, 0.2], [640, 0]],
      boca: [[110, -0.26], [640, 0]],
    },
    corpo: { inclina: [[110, 1.8], [640, 0]] },
    olho: [[0, 'frente'], [640, 'aluno']],
  },
  susto: {
    rotulo: 'Susto', traco: 'brincalhão', dura: 800,
    quando: 'Quando é achado camuflado, ou o ponteiro chega muito depressa.',
    faixas: {
      avanca: [[0, -11], [420, 0]],
      cabeca: [[0, -8], [420, 0]],
      sobe: [[0, 7], [420, 0]],
      sobrancelha: [[0, 4.3], [420, 0]],
      pupila: [[0, -0.4], [420, 0]],
      iris: [[0, 0.14], [420, 0]],
      boca: [[0, 0.9], [420, 0]],
      palpBaixo: [[0, -0.28], [420, 0]],
      cauda: [[0, 9.5], [420, 0]],
      caracol: [[0, -35], [420, 0]],
    },
    corpo: { altura: [[0, 1.07], [160, 1]], lado: [[0, -10], [420, 0]] },
    olho: [[0, 'aluno']],
  },
  tremelique: {
    rotulo: 'Tremelique', traco: 'elétrico', dura: 640,
    quando: 'Na brincadeira: quando o aluno clica nele várias vezes (a volta pelas cores) e depois de provar a cor de um tema com a língua.',
    faixas: {
      sorriso: [[0, 0.5], [520, 0]],
      palpBaixo: [[0, 0.3], [520, 0]],
      cauda: [[0, 6], [460, 0]],
      sobe: [[0, 3], [460, 0]],
    },
    treme: [{ de: 0, ms: 470, ciclo: 84, corpo: 5.5, ctl: { caracol: 9, cauda: 1.5 } }],   // 5 vai e vens de 84 ms
  },
  sacudir: {
    rotulo: 'Sacudir', traco: 'brincalhão', dura: 800,
    quando: 'Ao sair da camuflagem, como quem tira a tinta do corpo.',
    faixas: {
      palpCima: [[0, 1], [560, 0]],
      palpBaixo: [[0, 0.7], [560, 0]],
      boca: [[0, -0.26], [560, 0]],
      cauda: [[0, 4], [560, 0]],
    },
    corpo: { altura: [[0, 0.96], [560, 1]] },
    treme: [{ de: 0, ms: 600, ciclo: 110, corpo: 9, ctl: { cabeca: 2.5, cauda: 3, caracol: 14 } }],   // 5 vai e vens de 110 ms e assenta
  },
  dancar: {
    rotulo: 'Dançar', traco: 'brincalhão', dura: 1750,
    quando: 'Meta do dia cumprida, bloco de treino fechado. Nunca no meio de um simulado.',
    faixas: {
      cabeca: vaiEVem(0, 4, 190, 4, -3),
      cauda: vaiEVem(140, 3, 250, 7, 1),
      caracol: vaiEVem(180, 2, 380, 18, -18),
      ombro: [[60, 14], [1520, 0]],
      pulso: vaiEVem(100, 4, 190, 12, -12),
      sorriso: [[0, 0.5], [1520, 0]],
      palpBaixo: [[0, 0.3], [1520, 0]],
    },
    corpo: { lado: vaiEVem(0, 4, 190, 7.5, -7.5), inclina: vaiEVem(0, 4, 190, 1.6, -1.6) },
    olho: [[0, 'aluno']],
  },

  // ---------- comemorar ----------
  saltitar: {
    rotulo: 'Pulinho', traco: 'elétrico', dura: 600,
    quando: 'Do segundo acerto seguido em diante: um pulo só, curto. Nunca no acerto comum nem depois de um erro.',
    faixas: {
      cabeca: [[0, 3], [70, -5], [450, 0]],
      boca: [[70, 0.8], [450, 0]],
      cauda: [[70, 9], [450, 0]],
    },
    corpo: { altura: [[0, 0.9], [70, 1.05], [300, 1]], pulo: [[70, 0.65]] },
  },
  vibrar: {
    rotulo: 'Isso!', traco: 'elétrico', dura: 800,
    quando: 'Do segundo acerto seguido em diante, no lugar do pulinho: o braço sobe duas vezes, como um soquinho no ar.',
    faixas: {
      ombro: [[0, 4], [70, 18], [250, 11], [380, 18], [600, 0]],
      pulso: [[130, 24], [600, 0]],
      cabeca: [[0, 3], [70, -6], [250, -2], [380, -6], [600, 0]],
      boca: [[70, 0.85], [600, 0]],
      palpBaixo: [[70, 0.5], [600, 0]],
      cauda: [[190, 9], [600, 0]],
    },
    corpo: { altura: [[0, 0.91], [70, 1.04], [280, 1]], pulo: [[70, 0.4]] },
    olho: [[0, 'aluno']],
  },
  comemorar: {
    rotulo: 'Comemorar', traco: 'elétrico', dura: 1250,
    quando: 'Fim de um treino, tema concluído: dois pulos com o braço no alto. É o degrau mais alto da comemoração.',
    faixas: {
      cabeca: [[0, 3], [90, -7], [960, 0]],
      boca: [[90, 1.0], [960, 0]],
      palpBaixo: [[90, 0.45], [960, 0]],
      ombro: [[110, 18], [960, 0]],
      pulso: vaiEVem(150, 3, 130, 22, -18),
      cauda: vaiEVem(130, 2, 225, 9.5, 3),
      caracol: [[130, -30], [960, 0]],
    },
    corpo: { altura: [[0, 0.89], [90, 1.06], [300, 1], [440, 0.91], [520, 1.05], [760, 1]], pulo: [[90, 0.7], [520, 0.6]] },
    olho: [[0, 'aluno']], luz: [120],
  },
  orgulhoso: {
    rotulo: 'Orgulhoso', traco: 'simpático', dura: 1250,
    quando: 'Quando mostra o progresso do aluno: peito para cima, olho que sorri.',
    faixas: {
      sobe: [[0, -2], [90, 10], [900, 0]],
      cabeca: [[0, 2], [90, -7], [900, 0]],
      palpBaixo: [[90, 0.35], [900, 0]],
      palpCima: [[90, 0.15], [900, 0]],
      sorriso: [[90, 0.6], [900, 0]],
      boca: [[90, -0.25], [900, 0]],
      cauda: [[90, 9], [900, 0]],
      caracol: [[90, 20], [900, 0]],
    },
    corpo: { altura: [[0, 0.96], [90, 1.05], [900, 1]] },
    olho: [[0, 'aluno']],
  },

  // ---------- esperar (o que ele faz sozinho) ----------
  olhadinha: {
    rotulo: 'Olhadinha', traco: 'interativo', dura: 600, calmo: true,
    quando: 'Quando o ponteiro chega perto dele: encontra o olhar do aluno, sorri e volta ao que fazia.',
    faixas: {
      sobrancelha: [[0, 2.5], [420, 0]],
      sorriso: [[0, 0.3], [520, 0]],
      cabeca: [[0, -2], [420, 0]],
    },
    olho: [[0, 'aluno'], [520, 'livre']],
  },
  olharEmVolta: {
    rotulo: 'Olhar em volta', traco: 'autêntico', dura: 1400, calmo: true, sozinho: 2,
    quando: 'Camaleão de verdade varre o lugar com o olho: para trás, para cima, para a frente.',
    faixas: {
      cabeca: [[80, -3], [380, -5], [760, 3], [1150, 0]],
      avanca: [[760, 6], [1150, 0]],
      sobrancelha: [[380, 3], [1150, 0]],
    },
    olho: [[0, 'tras'], [380, 'cima'], [760, 'frente'], [1150, 'livre']],
  },
  folha: {
    rotulo: 'Balanço de folha', traco: 'autêntico', dura: 2000, calmo: true, sozinho: 1.5,
    quando: 'O vai e vem que o camaleão faz parado, como folha no vento. É a assinatura dele no descanso.',
    faixas: {
      cabeca: vaiEVem(0, 3, 300, -2, 2),
      cauda: vaiEVem(80, 3, 300, 2.2, -0.6),
      caracol: vaiEVem(140, 3, 300, 8, -8),
    },
    corpo: { lado: vaiEVem(0, 3, 300, 4, -4) },
  },
  abanarCauda: {
    rotulo: 'Abanar a cauda', traco: 'elétrico', dura: 950, sozinho: 2, curto: true,
    quando: 'Contente sem motivo especial. Dois abanos.',
    faixas: {
      cauda: vaiEVem(0, 2, 225, 9, 1),
      caracol: [[0, -16, 300], [320, 12, 300], [650, 0, 280]],
    },
  },
  enrolarCauda: {
    rotulo: 'Enrolar a cauda', traco: 'autêntico', dura: 1250, calmo: true, sozinho: 2,
    quando: 'O caracol da ponta aperta e solta devagar.',
    faixas: {
      caracol: [[0, 26, 380], [520, -26, 300], [900, 0, 300]],
      cauda: [[0, 3], [900, 0]],
    },
  },
  apertarCaracol: {
    rotulo: 'Apertar o caracol', traco: 'autêntico', dura: 800, calmo: true, sozinho: 2, curto: true,
    quando: 'Trejeito curto de quem espera: a ponta da cauda aperta num instante e solta.',
    faixas: {
      caracol: [[0, 24, 260], [400, 0, 340]],
      cauda: [[0, 2.5, 220], [400, 0, 320]],
    },
  },
  olhadaDeLado: {
    rotulo: 'Olhada de lado', traco: 'autêntico', dura: 800, calmo: true, sozinho: 2, curto: true,
    quando: 'Trejeito curto de quem espera: o olho vira para trás e para cima, a cabeça acompanha um pouco, e volta.',
    faixas: {
      cabeca: [[70, -2.5, 200], [520, 0, 240]],
      sobrancelha: [[70, 2, 200], [520, 0, 240]],
    },
    olho: [[0, [-0.8, -0.5]], [520, 'livre']],
  },
  espichar: {
    rotulo: 'Espichar o pescoço', traco: 'autêntico', dura: 900, calmo: true, sozinho: 2, curto: true,
    quando: 'Trejeito curto de quem espera: o olho vai para a frente e a cabeça avança um pouco, como o camaleão que espicha o pescoço para focar, e volta.',
    faixas: {
      avanca: [[80, 10, 220], [560, 0, 260]],
    },
    olho: [[0, 'frente'], [560, 'livre']],
  },
  olhadaParaBaixo: {
    rotulo: 'Olhada para baixo', traco: 'autêntico', dura: 850, calmo: true, sozinho: 2, curto: true,
    quando: 'Trejeito curto de quem espera: o olho desce e o focinho abaixa um pouco, como quem confere o galho onde pisa, e volta.',
    faixas: {
      cabeca: [[80, 4, 200], [540, 0, 240]],
    },
    olho: [[0, 'baixo'], [540, 'livre']],
  },
  espreguicar: {
    rotulo: 'Espreguiçar', traco: 'autêntico', dura: 1550, calmo: true, sozinho: 0.6,
    quando: 'Depois de muito tempo parado, ou ao acordar.',
    faixas: {
      avanca: [[260, 15, 300], [1100, 0, 250]],
      cabeca: [[0, 4], [260, -6, 300], [1100, 0, 250]],
      cauda: [[260, 10, 400], [1100, 0, 300]],
      caracol: [[260, -36, 500], [1100, 0, 400]],
      ombro: [[260, -2.7], [1100, 0]],
      pulso: [[260, -20], [1100, 0]],
      palpCima: [[260, 0.55], [1000, 0]],
      palpBaixo: [[260, 0.4], [1000, 0]],
      boca: [[260, -0.2], [1000, 0]],
    },
    corpo: { altura: [[0, 0.93], [260, 1.05], [1100, 1]], lado: [[0, -9], [260, 8], [1100, 0]] },
  },
  aninhar: {
    rotulo: 'Aninhar', traco: 'autêntico', dura: 1900, calmo: true, fica: true,
    quando: 'Quando o aluno pausa: ele se ajeita, abaixa a cabeça devagar, enrola a cauda e fica assim até acordar.',
    faixas: {
      cabeca: [[60, -2, 260], [500, 5, 900]],                         // o olho desce primeiro, a cabeça 60 ms depois
      sobe: [[500, -6, 900]],
      boca: [[0, -0.2, 400]],
      palpCima: [[400, 0.38, 900]],
      palpBaixo: [[400, 0.2, 900]],
      caracol: [[200, 24, 1100]],
      cauda: [[200, -1, 900]],
    },
    corpo: { altura: [[0, 1.02, 300], [500, 0.95, 900]], lado: [[0, 4, 300], [500, -5, 900]] },
    olho: [[0, 'baixo']],
  },
  respirar: {
    rotulo: 'Respirar fundo', traco: 'simpático', dura: 2400, calmo: true,
    quando: 'Antes de um simulado, ou depois de vários erros seguidos: ele respira e convida o aluno a respirar.',
    faixas: {
      sobe: [[0, 3, 900], [1150, 0, 1000]],
      palpCima: [[0, 0.45, 700], [1300, 0, 600]],
      cabeca: [[0, -3, 900], [1150, 1, 1000], [2200, 0, 200]],
      boca: [[0, -0.6, 500], [1150, -0.2, 300], [2200, 0, 200]],
    },
    corpo: { altura: [[0, 1.045, 900], [1150, 1, 1000]] },
  },
};

/* Gesto que só mexe a cauda: no busto e no olho a cauda fica fora da janela, e ele não apareceria. */
const soDeCauda = g => !g.olho && !g.corpo && Object.keys(g.faixas || {}).every(f => f === 'cauda' || f === 'caracol');

/**
 * Sorteia um dos gestos que ele faz sozinho, pelo peso de cada um: os curtos ou os maiores, e nunca o último que
 * fez (`menos`). `soCabeca` (busto ou só o olho na tela) tira do sorteio os que só mexem a cauda. Se tirar o
 * último deixar a lista vazia, ele pode repetir. `sorte` é um número de 0 a 1.
 */
export function gestoDeEspera(sorte, { curtos = false, menos = null, soCabeca = false } = {}) {
  const todos = Object.entries(GESTOS).filter(([, g]) => g.sozinho > 0 && !!g.curto === !!curtos && !(soCabeca && soDeCauda(g)));
  const semRepetir = todos.filter(([nome]) => nome !== menos);
  const lista = semRepetir.length ? semRepetir : todos;
  const total = lista.reduce((s, [, g]) => s + g.sozinho, 0);
  let alvo = sorte * total;
  for (const [nome, g] of lista) { alvo -= g.sozinho; if (alvo <= 0) return nome; }
  return lista.length ? lista[lista.length - 1][0] : null;
}
