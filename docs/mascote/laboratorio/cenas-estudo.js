/* Laboratório do camaleão: as cenas de estudo.
 *
 * Cinco cenas que não são aparições, e sim o estudo de como ele se mexe, que rosto tem, de que tamanho cabe,
 * como brinca com os ícones de cada aba e como fala com o aluno. Recebem do palco (cenas.js) o mascote e as
 * ferramentas comuns, para não repetir nada. Os números (tempos, tamanhos, regras de fala) vêm das pesquisas
 * em docs/mascote/pesquisa/reports/ e das medidas feitas com o desenho de verdade.
 */
import { Cancelado, CONTROLES, EXPRESSOES, ENQUADRAMENTOS, L_QUADRO, curva } from './mascote.js';
import { GESTOS } from './gestos.js';

const novo = (tag, classe, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
};
const segundos = ms => (ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' s';

/* A ordem dos traços na cena dos gestos: primeiro os quatro que o dono pediu. */
const TRACOS = ['elétrico', 'brincalhão', 'estudioso', 'interativo', 'simpático', 'autêntico'];
const PARTE = {
  cabeca: 'cabeça', avanca: 'cabeça', sobe: 'cabeça', boca: 'boca', sorriso: 'boca', sobrancelha: 'olho', palpCima: 'olho',
  palpBaixo: 'olho', pupila: 'olho', iris: 'olho', brilho: 'olho', ombro: 'braço', pulso: 'mão', cauda: 'cauda', caracol: 'cauda',
};
const ORDEM_DAS_PARTES = ['corpo inteiro', 'cabeça', 'olhar', 'olho', 'boca', 'braço', 'mão', 'cauda', 'brilho na pele'];
/* O que cada parte faz no gesto, ao longo do tempo: os instantes em que o alvo muda e os trechos em rampa. */
function partitura(g) {
  const linhas = new Map();
  const poe = (parte, pontos) => {
    if (!linhas.has(parte)) linhas.set(parte, []);
    for (const p of pontos) linhas.get(parte).push(Array.isArray(p) ? { t: p[0], rampa: p[2] || 0 } : { t: p, rampa: 0 });
  };
  for (const [nome, pontos] of Object.entries(g.faixas || {})) poe(PARTE[nome], pontos);
  for (const pontos of Object.values(g.corpo || {})) poe('corpo inteiro', pontos);
  if (g.olho) poe('olhar', g.olho);
  if (g.pisca) poe('olho', g.pisca);
  if (g.luz) poe('brilho na pele', g.luz);
  for (const t of g.treme || []) poe('corpo inteiro', [[t.de, 0, t.ms]]);       // o tremor direto, sem mola
  return ORDEM_DAS_PARTES.filter(p => linhas.has(p)).map(p => [p, linhas.get(p)]);
}

const EXPRESSOES_DO_LAB = [
  ['simpatico', 'De todo dia', 'Sorriso leve, boca entreaberta e o olho sorrindo junto. É o rosto em que ele fica quase o tempo todo.'],
  ['alegre', 'Alegre', 'A boca aberta do vídeo com o sorriso largo. Só no acerto e na comemoração, por até 4 segundos.'],
  ['atento', 'Atento', 'Pupila grande e cabeça um pouco à frente. Quando o aluno começa a agir num campo ou passa o ponteiro por ele.'],
  ['explicando', 'Explicando', 'Boca meio aberta e cabeça nivelada. Enquanto o texto do balão entra ou ele aponta alguma coisa.'],
  ['pensando', 'Pensando', 'Boca fechada e cabeça inclinada. Só em espera de verdade: a correção ou a busca carregando.'],
  ['rindo', 'Rindo', 'Olho apertado pelo sorriso e boca bem aberta. Na brincadeira que o aluno começou, como clicar nele.'],
  ['surpreso', 'Surpreso', 'Olho arregalado e cabeça para trás, por um instante. Surpresa boa: um acerto difícil, um marco.'],
  ['acolhendo', 'Acolhendo', 'O sorriso baixa, a cabeça fica nivelada e chega um pouco à frente. Logo depois de um erro: ele olha o aluno, sem festa e sem cara triste.'],
  ['calmo', 'Calmo', 'Sorriso leve, pálpebras baixas, cabeça nivelada. É o rosto da imagem parada, ao lado de conteúdo de estudo como a correção e a teoria.'],
  ['orgulhoso', 'Orgulhoso', 'Cabeça e capacete altos, sorriso de boca quase fechada. Quando o aluno fecha um nível.'],
  ['sono', 'Com sono', 'Pálpebra de cima caída e pouco brilho. Na pausa longa, antes de se aninhar.'],
  ['naoOlho', 'Não olho', 'Pálpebra meio fechada, cabeça recuada e o olho virado para trás. Enquanto o aluno digita a senha; em seguida ele fecha o olho e se pinta com os tons da página (cena Entrada).'],
  ['video', 'Do vídeo', 'O rosto como veio do vídeo, sem ajuste: boca bem aberta o tempo todo. Fica aqui só para comparar.'],
];
const CONTROLES_DO_ROSTO = ['boca', 'sorriso', 'palpBaixo', 'palpCima', 'pupila', 'iris', 'brilho', 'sobrancelha', 'cabeca', 'avanca', 'sobe', 'ombro', 'pulso'];
const nomeDoControle = nome => CONTROLES[nome].rotulo.split(' (')[0];

/* Quanto do corpo inteiro cada janela mostra: um busto de 96 px tem a cabeça do tamanho de um corpo de 280 px. */
const corpoEquivalente = (qual, tamanho) => (qual === 'corpo' ? tamanho : L_QUADRO * tamanho / ENQUADRAMENTOS[qual].lado);
const NOME_DO_ENQUADRAMENTO = { corpo: 'Corpo inteiro', busto: 'Busto', olho: 'Só o olho' };

export function cenasDeEstudo(kit) {
  const { m, lab, palco, MATERIAS, materia, desliza, carregaFoto, arquivoDaTela, CONTENTE, paradoVivo, imovel } = kit;
  const corDaMateria = (id, escuro) => (escuro ? materia(id).escuro : materia(id).cor);
  const tenta = promessa => promessa.catch(e => { if (!(e instanceof Cancelado)) console.error(e); });

  /* O que se lê em cada tamanho nesta tela, medido nas fotos do desenho de verdade (em pontos do aparelho). */
  const leitura = (qual, tamanho) => {
    const pontos = window.devicePixelRatio || 1;
    if (qual === 'olho') return tamanho * pontos < 24 ? 'vira um ponto' : tamanho * pontos < 40 ? 'o olhar se lê' : 'íris e pupila';
    const d = corpoEquivalente(qual, tamanho) * pontos;
    return d < 90 ? 'só a silhueta' : d < 160 ? 'pose e cor, sem rosto' : d < 240 ? 'o rosto se lê no limite' : 'rosto e textura';
  };
  /* O que a pesquisa recomenda para cada tamanho (medidas da tela, iguais em 1280 e em 1440 px). */
  const paraQueServe = (qual, tamanho) => {
    if (qual === 'olho') return tamanho >= 24
      ? 'Presença e direção do olhar. Cabe ao lado de um título, de um campo ou de um item do menu.'
      : 'Piso do olho: abaixo de 24 px ele vira um ponto e só marca presença.';
    if (qual === 'busto') return tamanho >= 128
      ? 'Sorriso, piscada, fala e também as expressões mais finas, como dúvida e acolhimento.'
      : tamanho >= 76 ? 'Sorriso, piscada e boca que fala. É o tamanho para o poleiro do menu e para ficar ao lado de um balão.'
        : 'Piso do busto: o sorriso ainda se lê, a boca que fala já fica miúda.';
    return tamanho >= 420 ? 'Tudo se lê, até a pupila e a borda do olho que sorri. Para boas-vindas, página vazia e fim de bloco.'
      : tamanho >= 240 ? 'Tamanho de trabalho: gestos de corpo, braço e cauda, sorriso, piscada e fala.'
        : tamanho >= 160 ? 'No limite: em tela comum o rosto mal se lê; em tela de alta definição ele se lê. Abaixo de 240 px o busto mostra mais.'
          : tamanho >= 96 ? 'Pose, cauda e cor. Em tela comum o rosto não se lê: aqui entra o busto.'
            : 'Só a silhueta e a cor. Serve como marca parada; gesto e rosto não aparecem.';
  };

  /* Some pintado com os tons do lugar e reaparece em outro ponto: é assim que ele cruza a tela depressa. */
  const salta = async (c, x, y, lado, cor, vez) => {
    const tons = (px, py) => m.comoFundo(c.cor(px, py - 70, c.escuro ? '#1A1712' : '#F5F0E6'), { contraste: 0.22, sombra: 0.1 });
    await m.visual(tons(m.x, m.y), { onda: 'recolhe', ms: 190, vez });
    await desliza(1, 0, 100, curva.vai, v => { m.opacidade = v; }, vez);
    m.vira(lado); m.poe(x, y);
    await m.visual(tons(x, y), { onda: 'direto', ms: 0 });
    await desliza(0, 1, 110, curva.vai, v => { m.opacidade = v; }, vez);
    await m.visual(cor ? { cor } : {}, { onda: 'olho', ms: 300, vez });
    m.quica(0.4);
  };

  /* Clique nele: a resposta começa na hora e cada clique rende uma diferente da anterior. */
  const RESPOSTAS = ['piscadela', 'tocaAqui', 'esquiva', 'rir', 'cores', 'lingua'];
  let cliques = 0;
  /* A pele de antes da "volta pelas cores": se a brincadeira for interrompida no meio, quem vier depois a repõe. */
  let peleDeCasa = null;
  const repoePele = () => { if (peleDeCasa) { const pele = peleDeCasa; peleDeCasa = null; tenta(m.visual(pele, { onda: 'direto', ms: 0 })); } };
  const responde = async vez => {
    repoePele();
    m.olhaFrente();                                     // o olho vem para o aluno na hora
    m.brincou();                                        // por 30 s voltam os trejeitos curtos
    let qual = RESPOSTAS[cliques++ % RESPOSTAS.length];
    if (qual === 'lingua' && m.recorte) qual = 'piscadela';
    if (qual === 'cores' && (m.vy.fundo || m.vy.camuflado)) qual = 'piscadela';
    if (qual === 'cores') {                             // volta pelas cores: três matérias num instante, e a dele de novo
      const antes = { ...m.vy }, escuro = lab.tema === 'dark';
      peleDeCasa = antes;
      tenta(m.gesto('tremelique', { vez }));
      for (const id of ['qui', 'mat', 'fis']) await m.visual({ cor: corDaMateria(id, escuro) }, { onda: 'olho', ms: 230, vez });
      await m.visual(antes, { onda: 'olho', ms: 420, vez });
      peleDeCasa = null;
      return;
    }
    if (qual !== 'lingua') { await m.gesto(qual, { vez }); return; }
    const [bx, by] = m.ondeBoca();                      // mostra a língua: um bote curto para a frente, no ar
    await m.lingua(bx + m.lado * m.largura * 0.2, by + m.largura * 0.015, { vez, fica: 140 });
  };
  /* O ponteiro chegou perto: ele encontra o olhar do aluno e sorri. É resposta, não trejeito sorteado. */
  const aoChegarPerto = (folga = 50) => {
    let perto = false;
    return (x, y, livre = true) => {
      const agora = m.contem(x, y, folga);
      if (agora && !perto && livre && !m.gestoTocando && !m.falando && !m.discreto && !m.descansando) tenta(m.gesto('olhadinha', { vez: m.vez, calado: true }));
      perto = agora;
    };
  };

  // =====================================================================================================
  const gestos = {
    id: 'gestos',
    nome: 'Gestos',
    titulo: 'Os gestos, um por um',
    oque: 'Cada botão toca um gesto feito por programa em cima do vídeo: a cabeça, a boca, as pálpebras, o braço e a cauda se mexem como as peças de uma marionete. A ficha diz quando ele usa cada um, e a linha do tempo mostra que parte se mexe em que instante.',
    quando: 'Um gesto por vez, em resposta a algo que o aluno fez. Enquanto espera em tela leve, só os trejeitos; ao lado de conteúdo de estudo, nenhum.',
    regra: 'Elétrico é reagir depressa e parar numa pose viva, não se mexer o tempo todo: o olho chega primeiro, a cabeça logo depois, a cauda e o braço por último, e a troca de pose cabe em menos de 0,2 segundo. Aceno, sorriso e olhar para o aluno só valem como resposta; nunca são sorteados. Ficam fora do repertório boca escancarada parada, corpo achatado, cor escura e bocejo: no bicho de verdade são sinais de ameaça ou de doença.',
    aqui: 'Clique num gesto da lista. Clique nele: cada clique rende uma resposta diferente. Em "Espera", "Tela leve" mostra o parado vivo (respira, pisca, dá uma olhada e faz um trejeito de vez em quando) e "Ao lado de conteúdo" mostra a imagem parada. A câmera lenta, no topo, mostra cada passagem.',
    tela: null,
    botoesAoLado: true,
    async roda(c) {
      await c.tela(null);
      const nomes = Object.keys(GESTOS);
      const ficha = c.peca('painel ficha', { left: '60px', top: '56px', width: '400px' });
      const tempo = c.peca('tempo', { left: '60px', top: '684px', width: '1320px' });
      const barra = novo('i');
      let animacoes = [];
      const anima = (el, de, para, ms) => { animacoes.push(el.animate([de, para], { duration: ms * m.camera, easing: 'linear', fill: 'forwards' })); };
      const mostra = nome => {
        const g = GESTOS[nome];
        for (const a of animacoes) a.cancel();
        animacoes = [];
        ficha.replaceChildren(); tempo.replaceChildren();
        if (!g) {
          ficha.append(novo('span', 'miudo', 'Vocabulário'), novo('h3', '', nomes.length + ' gestos'));
          const marcas = novo('div', 'marcas');
          for (const t of TRACOS) marcas.append(novo('span', 'marca', nomes.filter(n => GESTOS[n].traco === t).length + ' de ' + t));
          ficha.append(marcas, novo('p', '', 'Todos são feitos por programa sobre o mesmo vídeo: nenhuma imagem nova foi gerada.'),
            novo('p', 'nota', nomes.filter(n => GESTOS[n].calmo).length + ' são calmos e podem tocar depois de um erro. ' + nomes.filter(n => GESTOS[n].sozinho).length
              + ' são trejeitos de espera, que ele faz por conta própria em tela leve: ' + nomes.filter(n => GESTOS[n].sozinho && GESTOS[n].curto).length + ' curtos e '
              + nomes.filter(n => GESTOS[n].sozinho && !GESTOS[n].curto).length + ' maiores.'));
          tempo.append(novo('span', 'miudo', 'Linha do tempo: escolha um gesto para ver que parte se mexe em que instante'));
          return;
        }
        const marcas = novo('div', 'marcas');
        marcas.append(novo('span', 'marca forte', g.traco), novo('span', 'marca', segundos(g.dura)));
        if (g.calmo) marcas.append(novo('span', 'marca', 'calmo'));
        if (g.sozinho) marcas.append(novo('span', 'marca', g.curto ? 'trejeito curto de espera' : 'trejeito de espera'));
        const trilho = novo('div', 'barra'); trilho.append(barra);
        const quando = novo('p'); quando.append(novo('span', 'miudo', 'Quando'), g.quando);
        ficha.append(novo('span', 'miudo', 'Gesto'), novo('h3', '', g.rotulo), marcas, trilho, quando,
          novo('p', 'nota', g.calmo ? 'Pode tocar depois de um erro e em tela de estudo.' : 'Só em momento alegre ou de brincadeira: nunca depois de um erro.'));
        anima(barra, { width: '0%' }, { width: '100%' }, g.dura);

        // a linha do tempo: uma faixa por parte do corpo; cada ponto é um instante em que a parte muda de alvo
        const cabeca = novo('div', 'tempo-linha');
        const regua = novo('div', 'tempo-regua');
        regua.append(novo('span', '', '0 s'), novo('span', '', segundos(g.dura)));
        cabeca.append(novo('span', 'miudo', 'Linha do tempo'), regua);
        tempo.append(cabeca);
        for (const [parte, pontos] of partitura(g)) {
          const linha = novo('div', 'tempo-linha');
          const faixa = novo('div', 'tempo-faixa');
          for (const p of pontos) {
            if (p.rampa) { const r = novo('b'); r.style.left = (100 * p.t / g.dura) + '%'; r.style.width = (100 * Math.min(p.rampa, g.dura - p.t) / g.dura) + '%'; faixa.append(r); }
            const ponto = novo('i'); ponto.style.left = (100 * Math.min(1, p.t / g.dura)) + '%'; faixa.append(ponto);
          }
          linha.append(novo('span', '', parte), faixa);
          tempo.append(linha);
        }
        const trilhos = novo('div', 'tempo-trilhos');
        const agulha = novo('div', 'tempo-agulha');
        trilhos.append(agulha); tempo.append(trilhos);
        anima(agulha, { left: '0%' }, { left: '100%' }, g.dura);
        for (const t of TRACOS) c.aperta(t, nome);
      };
      let espera = 'nada';                                  // 'nada' | 'leve' | 'estudo'
      /* Depois de um gesto: em tela leve volta ao olhar de espera; ao lado de conteúdo vira imagem parada de novo. */
      const repousa = () => { if (espera === 'estudo') imovel(); else m.olhaDeEspera(); };
      const toca = nome => c.seq(async vez => {
        repoePele();
        m.acorda();
        if (m.discreto) { mostra(nome); return; }
        await m.gesto(nome, { vez });
        if (GESTOS[nome].fica) { await m.espera(1200, vez); m.paraGesto(); }   // a pose que fica: segura um instante e solta
        repousa();
      });

      const AVISO_DA_ESPERA = {
        nada: '',
        leve: 'Tela leve: ele respira, pisca e dá uma olhada a cada 2 a 8 s. Nos primeiros 30 s, um trejeito curto a cada 5 a 10 s; depois, um maior a cada 15 a 30 s. Clicar nele reacende os curtos.',
        estudo: 'Ao lado de conteúdo de estudo ele reage uma vez e vira imagem parada: nada se mexe sozinho. Um clique nele ainda rende resposta.',
      };
      const poeEspera = qual => {
        espera = espera === qual ? 'nada' : qual;
        c.aperta('Espera', espera);
        c.aviso(AVISO_DA_ESPERA[espera]);
        m.paraGesto();
        if (espera === 'estudo') { m.olhaFrente(); imovel(); return; }
        m.acorda(); m.pisca = 0; m.piscaSozinho = true;
        m.defineVida(espera === 'leve');
        m.olharDeEspera = espera === 'leve' ? null : 'cursor';
        m.olhaDeEspera();
      };
      c.botoes([
        ...TRACOS.map(t => ({ grupo: t, mostra: true, itens: nomes.filter(n => GESTOS[n].traco === t).map(n => ({ rotulo: GESTOS[n].rotulo, leve: true, chave: n, apertado: false, acao: () => toca(n) })) })),
        { grupo: 'Espera', mostra: true, itens: [
          { rotulo: 'Tela leve', leve: true, chave: 'leve', apertado: false, acao: () => poeEspera('leve') },
          { rotulo: 'Ao lado de conteúdo', leve: true, chave: 'estudo', apertado: false, acao: () => poeEspera('estudo') },
        ] },
      ]);
      m.aoGesto = mostra;
      const chegou = aoChegarPerto(30);
      c.aoMover((x, y) => {
        if (espera === 'estudo') return;                    // imagem parada: o ponteiro não o acorda
        if (!m.gestoTocando && m.contem(x, y, 160)) m.olhaCursor(8);
        if (espera === 'nada') chegou(x, y);
      });
      c.aoClicar((x, y) => { if (m.contem(x, y, 0) && !m.discreto) c.seq(async vez => { m.acorda(); await responde(vez); repousa(); }); });

      m.tamanho(860); m.vira(1); m.poe(925, 660);
      await m.visual({}, { onda: 'direto', ms: 0 });
      m.pisca = 0; m.piscaSozinho = true; m.acorda();
      m.olharDeEspera = 'cursor'; m.defineCabecaNoPonteiro(true); m.olhaCursor(8);
      mostra(null);
      if (m.discreto) {
        c.aviso('No modo discreto ele não faz gestos nem trejeitos: ficam o rosto de todo dia e a cor. Os botões mostram a ficha de cada gesto.');
        for (const chave of ['leve', 'estudo']) c.habilita(chave, false, 'No modo discreto não há trejeito de espera.');
      } else c.seq(async vez => { await m.espera(500, vez); await m.gesto('oi', { vez }); repousa(); });
    },
  };

  // =====================================================================================================
  const rosto = {
    id: 'rosto',
    nome: 'Rosto',
    titulo: 'O rosto: simpático, feliz e pronto para conversar',
    oque: 'De perto. O rosto de todo dia tem a boca entreaberta num sorriso leve, o olho sorrindo junto, a pupila maior e um brilho. A boca bem aberta do vídeo ficou para o acerto, o riso e a fala: assim ela quer dizer alguma coisa.',
    quando: 'O rosto de todo dia vale o tempo todo. Os outros entram por até 4 segundos e voltam para ele.',
    regra: 'Sorriso largo parado o tempo todo é lido como falso e tira a cara de inteligente; sorriso leve com o olho junto passa simpatia e competência. O sorriso entra em cerca de meio segundo, nunca num estalo. A cabeça fica nivelada ou um pouco erguida: focinho baixo parece ameaça.',
    aqui: 'Troque a expressão, mexa nos controles à direita ou compare com o rosto do vídeo. "Falar" mostra a boca nas sílabas.',
    tela: null,
    async roda(c) {
      await c.tela(null);
      palco.classList.add('sem-chao');
      const painel = c.peca('painel controles', { left: '872px', top: '30px', width: '528px' });
      painel.append(novo('span', 'miudo', 'Controles da marionete'));
      const campos = {};
      const descricao = c.peca('painel', { left: '872px', top: '546px', width: '528px' });
      const descreve = nome => {
        const e = EXPRESSOES_DO_LAB.find(x => x[0] === nome);
        descricao.replaceChildren(novo('span', 'miudo', 'Expressão'), novo('h3', '', e ? e[1] : 'Ajustada à mão'),
          novo('p', '', e ? e[2] : 'Você mexeu nos controles. Escolha uma expressão para voltar a uma das prontas.'));
      };
      for (const nome of CONTROLES_DO_ROSTO) {
        const d = CONTROLES[nome];
        const linha = novo('label', 'controle');
        const entrada = novo('input');
        entrada.type = 'range'; entrada.min = d.de; entrada.max = d.ate; entrada.step = (d.ate - d.de) / 200;
        entrada.title = d.rotulo;
        const valor = novo('output');
        entrada.addEventListener('input', () => {
          m.rosto[nome] = Number(entrada.value);
          valor.textContent = Number(entrada.value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
          c.aperta('Expressão', 'nenhuma'); descreve(null);
          m.acorda(); m.redesenha();
        });
        linha.append(novo('span', '', nomeDoControle(nome)), entrada, valor);
        painel.append(linha);
        campos[nome] = { entrada, valor };
      }
      const leControles = () => {
        for (const nome of CONTROLES_DO_ROSTO) {
          campos[nome].entrada.value = m.rosto[nome];
          campos[nome].valor.textContent = m.rosto[nome].toLocaleString('pt-BR', { maximumFractionDigits: 2 });
        }
      };
      let olharPreso = false;                               // nestas duas o olhar faz parte da expressão
      const poe = nome => {
        m.expressao(nome); if (m.discreto) m.assenta(); c.aperta('Expressão', nome); leControles(); descreve(nome); m.acorda();
        olharPreso = nome === 'naoOlho' || nome === 'pensando';
        if (nome === 'naoOlho') m.olhaLado(-1, 0); else if (nome === 'pensando') m.olhaLado(-0.25, -1); else m.olhaFrente();
      };
      const fala = () => c.seq(async vez => { m.acorda(); await m.diz('Oi! Quando quiser uma dica, é só clicar em mim.', { vez }); });

      c.botoes([
        { grupo: 'Expressão', mostra: true, itens: EXPRESSOES_DO_LAB.filter(e => EXPRESSOES[e[0]]).map(e => ({ rotulo: e[1], leve: true, chave: e[0], apertado: e[0] === 'simpatico', acao: () => poe(e[0]) })) },
        { rotulo: 'Falar', acao: fala },
        { rotulo: 'Piscar', leve: true, chave: 'piscar', acao: () => { m.acorda(); tenta(m.piscada(m.vez)); } },
        // o riso parte do rosto de todo dia: por cima de uma boca já aberta ele não se lê
        { rotulo: 'Rir', leve: true, chave: 'rir', acao: () => { if (m.rosto.boca > 0.6) poe('simpatico'); m.acorda(); tenta(m.gesto('rir', { vez: m.vez })); } },
        { rotulo: 'Concordar', leve: true, chave: 'concordar', acao: () => { m.acorda(); tenta(m.gesto('sim', { vez: m.vez })); } },
      ]);
      if (m.discreto) {
        for (const chave of ['piscar', 'rir', 'concordar']) c.habilita(chave, false, 'No modo discreto ele não pisca nem faz gestos.');
        c.aviso('No modo discreto ele não pisca nem faz gestos: ficam as expressões, a cor e a fala, que aparece inteira de uma vez.');
      }
      c.aoMover(() => { if (!m.gestoTocando && !olharPreso) m.olhaCursor(8); });

      m.tamanho(1240); m.vira(1); m.poe(78, 806);
      await m.visual({}, { onda: 'direto', ms: 0 });
      m.pisca = 0; m.piscaSozinho = true; m.acorda();
      m.olharDeEspera = 'cursor'; m.defineCabecaNoPonteiro(true); m.olhaCursor(8);
      leControles(); descreve('simpatico');
    },
  };

  // =====================================================================================================
  const REGUA = [48, 64, 96, 120, 160, 200, 240];
  const BUSTOS = [200, 128, 96, 76, 64];
  const OLHOS = [48, 32, 24, 16];
  const LUGARES = [
    { id: 'inicio', rotulo: 'Início', tela: 'inicio', qual: 'corpo', tamanho: 320, x: 1000, y: 444, lado: 1, etiqueta: [906, 250],
      nota: 'Cartão da prova, no Início: corpo inteiro, 320 px. É o tamanho de trabalho: rosto, gestos e fala se leem.' },
    { id: 'materia', rotulo: 'Capa da matéria', tela: 'bio', qual: 'corpo', tamanho: 320, x: 900, y: 284, lado: -1, cor: 'bio', etiqueta: [622, 106],
      nota: 'Capa da matéria: corpo inteiro, 320 px, no vazio da capa e virado para o título. De 240 a 320 px é a faixa recomendada ao lado de um cartão.' },
    { id: 'correcao', rotulo: 'Correção', tela: 'certa', qual: 'busto', tamanho: 96, x: 1036, y: 650, lado: 1, cor: 'bio', etiqueta: [1100, 634], parado: true,
      nota: 'Correção da questão: busto de 96 px no espaço livre do painel, com lugar para o balão ao lado. Aqui ele é imagem parada: só responde a um clique. No pé do painel também cabe o corpo inteiro de 236 px, sem balão (cena 4): são as duas saídas para escolher.' },
    { id: 'menu', rotulo: 'Poleiro no menu', tela: 'inicio', qual: 'busto', tamanho: 96, x: 70, y: 784, lado: 1, etiqueta: [130, 768],
      nota: 'Poleiro no pé do menu: busto de 96 px. É o lugar em que ele mora: o menu não muda de uma tela para a outra, então ele não precisa reentrar a cada troca de aba.' },
    { id: 'topo', rotulo: 'Cabeçalho', tela: 'inicio', qual: 'olho', tamanho: 30, x: 548, y: 30, lado: 1, etiqueta: [388, 16],
      nota: 'Ao lado da busca: só o olho, 30 px. É um sinal de presença: acompanha o que o aluno digita e pisca.' },
    { id: 'vazia', rotulo: 'Página vazia', tela: null, qual: 'corpo', tamanho: 420, x: 720, y: 660, lado: 1, etiqueta: [640, 700],
      nota: 'Página vazia, de erro ou busca sem resultado: corpo inteiro, 420 px. Nas boas-vindas e no fim de um bloco ele pode chegar a 560 px, o maior tamanho que continua nítido em tela de alta definição.' },
  ];
  const tamanhos = {
    id: 'tamanhos',
    nome: 'Tamanhos',
    titulo: 'De que tamanho ele aparece',
    oque: 'A cabeça é um quarto do bicho. Por isso o corpo inteiro só mostra o rosto de certo tamanho para cima; abaixo disso entra o busto e, menor ainda, só o olho. São três recortes do mesmo vídeo, sem desenho novo. A régua mostra o desenho de verdade em cada tamanho, na medida exata da sua tela.',
    quando: 'Corpo inteiro em telas leves; busto no menu e ao lado de uma fala ou da correção; só o olho como sinal de presença.',
    regra: 'A troca segue a largura do lugar, não a da tela: sobra menos de 240 px, entra o busto; menos de 64 px de altura, só o olho. Cada lugar tem um tamanho só, igual em 1280 e em 1440 px. Dois lugares ainda têm duas saídas à mostra, para escolher: a correção (busto de 96 px aqui, corpo de 236 px na cena 4) e o canto do menu (busto de 96 px aqui; corpo de 196 px na cena 6, só para dormir). Se ele for clicável, a área de clique tem pelo menos 44 por 44 px.',
    aqui: 'Clique num tamanho da régua para vê-lo vivo embaixo. Os botões "No site" mostram cada enquadramento no lugar em que ele iria.',
    tela: null,
    async roda(c) {
      let modo = 'regua', escolha = { qual: 'corpo', tamanho: 240 }, parado = false;
      const some = classe => { for (const el of palco.querySelectorAll('.' + classe)) el.remove(); };
      const texto = (classe, x, y, conteudo) => { const el = c.peca(classe + ' da-cena', { left: x + 'px', top: y + 'px' }); el.textContent = conteudo; return el; };
      /* Em tela leve ele fica no parado vivo; ao lado de conteúdo de estudo (a correção) é imagem parada. */
      const vivo = (deEstudo = false) => {
        parado = deEstudo;
        m.pisca = 0; m.acorda();
        if (parado) { m.defineCabecaNoPonteiro(false); m.olhaPara(1180, 300); imovel(); return; }
        m.piscaSozinho = true;
        m.olharDeEspera = 'cursor'; m.olhaCursor(8);
        m.defineCabecaNoPonteiro(true);
        m.defineVida(!m.discreto);
      };
      /* A área de clique tem pelo menos 44 por 44 px da tela, mesmo quando ele é só o olho de 30 px. */
      const folgaDeClique = () => { const cx = m.caixa(); return Math.max(6, (44 / lab.escala - Math.min(cx.w, cx.h)) / 2 + 1); };

      /* A régua desenha na medida exata da tela. Em tela estreita o palco encolhe demais para caber: aí ela aparece reduzida. */
      const medida = () => Math.max(lab.escala, 0.82);
      const poeVivo = async () => {
        const e = medida(), { qual, tamanho } = escolha;
        some('do-vivo');
        m.enquadra(null);
        if (qual === 'corpo') { m.tamanho(tamanho / e); m.vira(1); m.poe(330, 868); }
        else { m.enquadra(qual, { tamanho: tamanho / e }); m.vira(1); m.poe(330, 868 - Math.max(tamanho / e / 2, 30)); }
        const painel = c.peca('painel do-vivo da-cena', { left: '700px', top: '668px', width: '680px' });
        const marcas = novo('div', 'marcas');
        marcas.append(novo('span', 'marca forte', tamanho + ' px'), novo('span', 'marca', 'nesta tela: ' + leitura(qual, tamanho)));
        if (qual !== 'corpo') marcas.append(novo('span', 'marca', 'como um corpo de ' + Math.round(corpoEquivalente(qual, tamanho)) + ' px'));
        painel.append(novo('span', 'miudo', 'Ao vivo'), novo('h3', '', NOME_DO_ENQUADRAMENTO[qual]), marcas, novo('p', '', paraQueServe(qual, tamanho)));
        vivo();
      };
      /* A régua: retratos tirados do desenho de verdade, cada um na medida exata da tela de quem olha. */
      const regua = async vez => {
        await c.tela(null);
        m.confere(vez);                                    // outro botão foi clicado enquanto a foto trocava: este desiste
        palco.classList.add('sem-chao');
        some('da-cena');
        m.enquadra(null);
        await m.visual({}, { onda: 'direto', ms: 0 });
        m.pisca = 0; m.olhaFrente(); m.assenta();
        const e = medida();
        c.aviso(lab.escala < 0.82 ? 'Nesta largura a régua aparece reduzida. Numa tela de 1280 px ou mais cada desenho fica na medida exata.' : '');
        const botao = (qual, tamanho, x, y) => {
          const b = novo('button', 'retrato da-cena extra' + (qual === 'corpo' ? '' : ' redondo'));
          b.type = 'button';
          b.setAttribute('aria-label', NOME_DO_ENQUADRAMENTO[qual] + ' com ' + tamanho + ' px');
          b.setAttribute('aria-pressed', String(escolha.qual === qual && escolha.tamanho === tamanho));
          Object.assign(b.style, { left: x + 'px', top: y + 'px' });
          b.append(m.retrato(tamanho / e, qual === 'corpo' ? null : qual));
          b.addEventListener('click', () => {
            escolha = { qual, tamanho };
            for (const o of palco.querySelectorAll('.retrato')) o.setAttribute('aria-pressed', String(o === b));
            tenta(poeVivo());
          });
          palco.appendChild(b);
        };
        const legenda = (x, y, largura, tamanho, qual) => {
          const el = c.peca('legenda da-cena', { left: (x - 44) + 'px', top: y + 'px', width: (largura + 88) + 'px' });
          el.append(novo('b', '', tamanho + ' px'), leitura(qual, tamanho));
        };
        texto('rotulo-palco', 64, 30, 'Corpo inteiro · recomendado de 240 a 560 px; abaixo disso, o busto mostra mais');
        let x = 64;
        const chao = 228;
        for (const s of REGUA) {
          const w = s / e, h = w * 632 / L_QUADRO;
          botao('corpo', s, x, chao - h * 0.9025);
          legenda(x, chao + 30, w, s, 'corpo');
          x += w + 34;
        }
        texto('rotulo-palco', 64, 318, 'Busto, a cabeça numa janela · de 64 a 200 px');
        x = 64;
        const meio = 452, pe = meio + BUSTOS[0] / e / 2 + 14;
        for (const s of BUSTOS) { const w = s / e; botao('busto', s, x, meio - w / 2); legenda(x, pe, w, s, 'busto'); x += w + 36; }
        x = Math.max(x + 44, 980);
        texto('rotulo-palco', x, 318, 'Só o olho · de 16 a 48 px');
        for (const s of OLHOS) { const w = s / e; botao('olho', s, x, meio - w / 2); legenda(x, pe, w, s, 'olho'); x += w + 66; }
        await poeVivo();
      };

      /* No site: cada enquadramento no lugar em que iria, sobre a foto da tela. */
      const noSite = async (lugar, vez) => {
        some('da-cena');
        palco.classList.remove('sem-chao');
        m.enquadra(null);
        await c.tela(lugar.tela);
        m.confere(vez);
        some('da-cena');
        if (lugar.qual === 'corpo') { m.tamanho(lugar.tamanho); m.vira(lugar.lado); m.poe(lugar.x, lugar.y); }
        else { m.enquadra(lugar.qual, { tamanho: lugar.tamanho }); m.vira(lugar.lado); m.poe(lugar.x, lugar.y); }
        await m.visual(lugar.cor ? { cor: corDaMateria(lugar.cor, c.escuro) } : {}, { onda: 'direto', ms: 0 });
        texto('etiqueta', lugar.etiqueta[0], lugar.etiqueta[1], NOME_DO_ENQUADRAMENTO[lugar.qual].toLowerCase() + ' · ' + lugar.tamanho + ' px');
        c.aviso(lugar.nota);
        vivo(!!lugar.parado);
      };
      const abreModo = id => c.seq(async vez => {
        modo = id;
        c.aperta('Régua', id); c.aperta('No site', id);
        c.aviso('');
        m.defineVida(false);
        if (id === 'regua') await regua(vez); else await noSite(LUGARES.find(l => l.id === id), vez);
      });

      c.botoes([
        { grupo: 'Régua', itens: [{ rotulo: 'Régua de tamanhos', leve: true, chave: 'regua', apertado: true, acao: () => abreModo('regua') }] },
        { grupo: 'No site', mostra: true, itens: LUGARES.map(l => ({ rotulo: l.rotulo, leve: true, chave: l.id, apertado: false, acao: () => abreModo(l.id) })) },
      ]);
      c.aoMover(() => { if (!parado && !m.gestoTocando) m.olhaCursor(8); });
      c.aoClicar((x, y) => {
        if (!m.contem(x, y, folgaDeClique()) || m.discreto) return;
        m.acorda();
        tenta(responde(m.vez).then(() => { if (parado) { m.olhaPara(1180, 300); imovel(); } }));
      });
      lab.aoMedir = () => { if (modo === 'regua' && c.viva()) tenta(regua(m.vez)); };
      for (const l of LUGARES) if (l.tela) carregaFoto(arquivoDaTela(l.tela)).catch(() => {});
      await regua(m.vez);
    },
  };

  // =====================================================================================================
  const TEMAS_DE_BIO = [
    { nome: 'Citologia', cor: '#E8791C' },
    { nome: 'Bioquímica celular', cor: '#D6246E' },
    { nome: 'Metabolismo energético', cor: '#E2571C' },
    { nome: 'Divisão celular e câncer', cor: '#6A35D6' },
    { nome: 'Genética molecular', cor: '#1C74D6' },
  ];
  /* As falas só dizem o que está escrito na foto da tela (o nome) e o próximo passo: nada de conteúdo de estudo. */
  const falaDoTema = t => t.nome + ': clique para ver os conteúdos.';
  const ITENS_DO_MENU = [{ id: 'inicio', nome: 'Início', tela: 'inicio', y: 86 }, ...MATERIAS.map((mt, i) => ({ id: mt.id, nome: mt.nome, tela: mt.id, y: 130 + 38 * i, materia: mt.id }))];
  const MODOS = [
    { id: 'abas', rotulo: 'Menu e abas', tela: 'inicio', poleiro: { x: 70, y: 784, tamanho: 96 } },
    {
      id: 'temas', rotulo: 'Ícones de tema', tela: 'bio', materia: 'bio',
      base: { tamanho: 320, x: 900, y: 284, lado: -1 },    // o mesmo lugar e tamanho das cenas 2 e 11: os pés dentro da faixa da capa
      faixa: [672, 1066],                   // por onde ele anda sem cobrir o título nem a arte da capa
      recomendado: 1,                       // o tema que ele mostra por conta própria ao abrir a matéria (aqui, um exemplo)
      pontos: [
        ...TEMAS_DE_BIO.map((t, i) => ({ id: 'tema' + i, x: 278 + 210 * i, y: 316, w: 196, h: 210, rotulo: 'Tema ' + t.nome, nome: t.nome, alvo: [376 + 210 * i, 393], anel: 62, cor: t.cor, fala: falaDoTema(t), vaiAte: true })),
        { id: 'treino', x: 305, y: 799, w: 380, h: 66, rotulo: 'Botão Começar treino', alvo: [495, 832], fala: 'Que tal o treino geral? São 15 itens por rodada.' },
      ],
    },
    {
      id: 'inicio', rotulo: 'Início', tela: 'inicio',
      base: { tamanho: 320, x: 1005, y: 444, lado: -1 }, balao: 'cima',   // a cauda e o balão ficam aquém do picote do bilhete
      pontos: [
        ...[2025, 2024, 2023, 2022, 2021, 2020].map((ano, i) => ({ id: 'ano' + ano, x: 319 + 86.4 * i, y: 372, w: 82, h: 42, rotulo: 'Simulado do ENEM ' + ano, alvo: [360 + 86.4 * i, 393], fala: 'ENEM ' + ano + ': a prova inteira, com todas as matérias.' })),
        { id: 'revisao', x: 542, y: 530, w: 58, h: 58, rotulo: 'Ver a revisão', alvo: [571, 559], anel: 36, fala: 'Nada para revisar hoje: está tudo em dia.' },
      ],
    },
  ];
  const icones = {
    id: 'icones',
    nome: 'Ícones e abas',
    titulo: 'Como ele se porta nas abas e com os ícones',
    oque: 'Os ícones do site não se mexem: quem age é ele. No menu ele tem um poleiro fixo; quando o aluno troca de aba, a pele vai para a cor da matéria e a cabeça se volta para a aba escolhida. Na tela da matéria ele vai até o tema, aponta, e um anel em volta do ícone toma a cor da pele dele.',
    quando: 'Em telas leves (início, matéria, revisão, flashcards), sempre em resposta ao ponteiro ou ao clique. Nunca durante a leitura de uma questão.',
    regra: 'Apontar para o elemento certo é o gesto que mais ajuda o aluno; só olhar não basta. Por conta própria ele mostra um só, o recomendado, uma vez ao abrir a matéria, sem sair do lugar. A língua para na borda do anel ou do cartão e só sai quando o caminho é curto e livre: nunca passa por cima de ícone, texto ou botão; se passaria, ele aponta com a mão. Para cruzar a tela, só quando o aluno provoca: some pintado com os tons do lugar e reaparece.',
    aqui: 'Em "Menu e abas", clique nas matérias do menu da foto; "Errar a cor" mostra a brincadeira em que ele se atrapalha e se corrige. Em "Ícones de tema", ele mostra sozinho o tema recomendado (um exemplo: no site, vem do que as provas do aluno mais cobram). Em "Ícones de tema" e "Início", passe o ponteiro pelos ícones e clique neles; escolha o que o clique faz.',
    tela: 'inicio',
    async roda(c) {
      /* `ocupado` guarda quem está agindo (a vez do roteiro): um roteiro cancelado não derruba a trava do seguinte. */
      let modo = MODOS[0], clique = 'apontar', ocupado = null, foco = null, corDeAgora = null, abaAtual = 'inicio', cutucadas = 0, tropecar = false, trocas = 0;
      const solta = dono => { if (ocupado === dono) ocupado = null; };
      const vizinha = id => { const i = MATERIAS.findIndex(mt => mt.id === id); return MATERIAS[(i + 1) % MATERIAS.length].id; };
      const corBase = () => (modo.id === 'abas' ? (abaAtual === 'inicio' ? null : corDaMateria(abaAtual, c.escuro)) : modo.materia ? corDaMateria(modo.materia, c.escuro) : null);
      /* Troca a cor da pele. Se o roteiro for trocado no meio, o cancelamento sobe: quem chamou para ali. */
      const pinta = (cor, como) => { if (cor === corDeAgora) return Promise.resolve(); corDeAgora = cor; return m.visual(cor ? { cor } : {}, como); };
      /* Um roteiro interrompido (um salto, uma troca de cor) não pode deixá-lo invisível nem pintado de fundo. */
      const recompoe = () => {
        repoePele();
        m.opacidade = 1;
        if (m.vy.fundo || m.vy.camuflado || corDeAgora !== corBase()) { corDeAgora = corBase(); tenta(m.visual(corDeAgora ? { cor: corDeAgora } : {}, { onda: 'direto', ms: 0 })); }
      };
      /* O anel fica em volta do ícone (ou a moldura em volta do botão) e toma a cor da pele dele; o ícone não muda.
         `tipo` diz de quem é: 'olhar' (o ponteiro passou pelo ícone) ou 'gesto' (ele está apontando). */
      const anel = (p, tipo = 'gesto') => {
        const cor = corDeAgora || (c.escuro ? '#8DBF3F' : '#4E9A2E');
        const r = p.anel;
        const el = r ? c.peca('anel-cor redondo', { left: (p.alvo[0] - r) + 'px', top: (p.alvo[1] - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', borderColor: cor })
          : c.peca('anel-cor', { left: (p.x - 4) + 'px', top: (p.y - 4) + 'px', width: (p.w + 8) + 'px', height: (p.h + 8) + 'px', borderColor: cor });
        el.dataset.de = p.id; el.dataset.tipo = tipo;
        return el;
      };
      const semAnel = (id, tipo) => { for (const el of palco.querySelectorAll('.anel-cor')) if ((!id || el.dataset.de === id) && (!tipo || el.dataset.tipo === tipo)) el.remove(); };
      /* O ponto em que a língua para: na borda do anel ou da moldura, do lado de onde ele está. Nunca em cima do ícone. */
      const borda = p => {
        const [bx, by] = m.ondeBoca();
        if (p.anel) { const d = Math.hypot(bx - p.alvo[0], by - p.alvo[1]) || 1; return [p.alvo[0] + (bx - p.alvo[0]) * p.anel / d, p.alvo[1] + (by - p.alvo[1]) * p.anel / d]; }
        return [Math.max(p.x - 4, Math.min(p.x + p.w + 4, bx)), Math.max(p.y - 4, Math.min(p.y + p.h + 4, by))];
      };
      /* A língua só sai se o caminho da boca até a borda do alvo for curto e não passar por cima do ícone, do texto
         nem do botão de outro ponto. Num cartão grande, a margem vazia da beirada não conta como obstáculo. */
      const caminhoLivre = p => {
        const [bx, by] = m.ondeBoca(), [tx, ty] = borda(p);
        if (Math.hypot(tx - bx, ty - by) > 0.95 * m.largura) return false;
        for (const q of modo.pontos) {
          if (q === p) continue;
          const f = Math.min(16, q.w * 0.08, q.h * 0.08);          // a margem vazia do cartão
          for (let i = 1; i <= 24; i++) {
            const x = bx + (tx - bx) * i / 24, y = by + (ty - by) * i / 24;
            if (x > q.x + f && x < q.x + q.w - f && y > q.y + f && y < q.y + q.h - f) return false;
          }
        }
        return true;
      };
      /* Onde ele para: em cima do ícone (para apontar com a mão) ou a um cartão de distância (para a língua sair na diagonal). */
      const lugarPara = (p, distancia) => {
        const [de, ate] = modo.faixa;
        let lado = 1, x = p.alvo[0] - distancia;
        if (x < de) { lado = -1; x = p.alvo[0] + distancia; }
        return { lado, x: Math.max(de, Math.min(ate, x)) };
      };

      // ---------- ícones de tema e Início ----------
      const olhaPara = p => {
        foco = p.id;
        c.relogio('olha', 350, () => {                       // só depois de o ponteiro parar um instante
          if (foco !== p.id || ocupado) return;
          m.acorda();
          semAnel(); anel(p, 'olhar');
          m.olhaPara(p.alvo[0], p.alvo[1]);
          const lado = p.alvo[0] < m.x ? -1 : 1;
          if (lado !== m.lado && Math.abs(p.alvo[0] - m.x) > 90) { const dono = {}; ocupado = dono; m.viraPara(lado, { vez: m.vez }).catch(() => {}).finally(() => solta(dono)); }
        });
      };
      const larga = p => {
        semAnel(p.id, 'olhar');                             // o anel do olhar sai sempre que o ponteiro vai embora
        if (foco !== p.id) return;
        foco = null;
        c.relogio('volta', 700, () => { if (!foco && !ocupado) m.olhaCursor(5); });
      };
      const age = p => c.seq(async vez => {
        ocupado = vez;
        try {
          recompoe();
          m.acorda(); m.fechaBalao(); semAnel();
          m.brincou();
          if (p.vaiAte) {
            const l = lugarPara(p, clique === 'lingua' ? 290 : 106);
            if (Math.abs(l.x - m.x) > 24 || l.lado !== m.lado) await salta(c, l.x, modo.base.y, l.lado, corBase(), vez);
          } else await m.viraPara(p.alvo[0] < m.x ? -1 : 1, { vez });
          const comLingua = clique === 'lingua' && caminhoLivre(p);
          c.aviso(clique === 'lingua' && !comLingua ? 'Daqui a língua passaria por cima de outro botão ou iria longe demais: ele aponta com a mão.' : '');
          if (!comLingua) {
            m.olhaFrente();                                   // primeiro olha para o aluno
            await m.espera(m.discreto ? 0 : 700, vez);
            m.olhaPara(p.alvo[0], p.alvo[1]);                 // depois para o alvo, e só então aponta
            tenta(m.gesto('apontar', { vez }));
            await m.espera(m.discreto ? 0 : 260, vez);
            anel(p);
            await m.diz(p.fala, { vez, onde: ladoDoBalao() });
          } else {
            anel(p);
            const [tx, ty] = borda(p);
            await m.lingua(tx, ty, { vez, fica: 600, aoTocar: () => c.marca(tx, ty) });
            if (p.cor) {                                      // brincadeira: provou a cor do tema e fica um instante com ela
              await pinta(p.cor, { onda: 'olho', ms: 380, vez });
              semAnel(); anel(p);
              tenta(m.gesto('tremelique', { vez }));          // um arrepio de gosto: é brincadeira, não comemoração
              await m.espera(1500, vez);
              await pinta(corBase(), { onda: 'recolhe', ms: 520, vez });
            } else {
              tenta(m.gesto('sim', { vez }));
              await m.espera(800, vez);
            }
          }
          semAnel();
          m.olhaDeEspera();
        } finally { solta(vez); }
      });
      /* Por conta própria, uma vez ao abrir a matéria: mostra o tema recomendado sem sair do lugar. Olha o aluno,
         mira o tema, a língua para na borda do anel (ou a mão aponta, se o caminho não estiver livre) e um balão
         diz por onde começar. O movimento cabe em menos de 5 segundos. */
      const recomenda = () => c.seq(async vez => {
        const p = modo.pontos[modo.recomendado];
        ocupado = vez;
        try {
          recompoe();
          m.fechaBalao(); semAnel();
          await m.espera(900, vez);
          m.acorda();
          m.olhaFrente();                                   // olha para o aluno
          await m.espera(m.discreto ? 0 : 900, vez);
          const lado = p.alvo[0] < m.x ? -1 : 1;
          if (lado !== m.lado) await m.viraPara(lado, { vez });
          m.olhaPara(p.alvo[0], p.alvo[1]);                 // o olho chega primeiro ao tema, a cabeça vai atrás
          if (!m.discreto) tenta(m.gesto('mirar', { vez, forca: 0.8 }));
          await m.espera(m.discreto ? 0 : 420, vez);
          anel(p);
          if (caminhoLivre(p)) { const [tx, ty] = borda(p); await m.lingua(tx, ty, { vez, fica: 260, aoTocar: () => c.marca(tx, ty) }); }
          else if (!m.discreto) { tenta(m.gesto('apontar', { vez })); await m.espera(700, vez); }
          await m.diz(p.nome + ': que tal começar por aqui?', { vez, onde: ladoDoBalao(), fica: 2400 });
          semAnel();
          m.olhaDeEspera();
        } finally { solta(vez); }
      });
      /* O balão abre para o lado livre da tela, para não cobrir o título, a arte da capa nem o picote do bilhete. */
      const ladoDoBalao = () => modo.balao || ((m.ondeTopo()[0] < 880) === (m.lado > 0) ? 'cima' : 'costas');

      // ---------- menu e abas ----------
      const olhaItem = item => {
        foco = item.id;
        c.relogio('olha', 350, () => { if (foco === item.id && !ocupado) { m.acorda(); m.olhaPara(120, item.y + 19); } });   // só a torre do olho gira
      };
      const largaItem = item => { if (foco === item.id) { foco = null; c.relogio('volta', 600, () => { if (!foco && !ocupado) m.olhaDeEspera(); }); } };
      const trocaDeAba = item => c.seq(async vez => {
        if (item.id === abaAtual) return;
        ocupado = vez;
        try {
          m.acorda(); m.fechaBalao();
          abaAtual = item.id;
          m.olhaPara(120, item.y + 19);                       // o olho chega primeiro à aba escolhida
          const mira = m.discreto ? Promise.resolve() : tenta(m.gesto('mirar', { vez, forca: 1.5 }));   // a cabeça vai atrás e fica um segundo
          const troca = c.tela(item.tela);
          const erra = item.materia && !m.discreto && (tropecar || ++trocas % 8 === 0);
          if (erra) {                                         // a piada é com ele: erra a cor por um instante e se corrige
            tropecar = false; c.aperta('Brincadeira', 'nenhuma');
            await pinta(corDaMateria(vizinha(item.id), c.escuro), { onda: 'olho', ms: 300, vez });
            await troca;
            m.olhaLado(-0.6, 0.6);                            // repara na própria pele
            await m.gesto('conferir', { vez, forca: 0.8 });   // olha duas vezes
            await pinta(corBase(), { onda: 'olho', ms: 1000, vez });
            m.olhaFrente();
            await m.diz('Opa, cor errada. Agora sim: ' + item.nome + '.', { vez, largura: 214, gesto: 'piscadela' });
            return;
          }
          await pinta(corBase(), { onda: corBase() ? 'olho' : 'recolhe', ms: 1000, vez });   // uma transição só
          await troca;
          await mira;
          m.confere(vez);
          m.olhaDeEspera();
        } finally { solta(vez); if (m.discreto) m.assenta(); }
      });
      const DICAS = ['Clique numa matéria: eu troco de cor com ela.', 'Fico por aqui. Uma dica? É só clicar.'];
      const cutuca = () => c.seq(async vez => {
        ocupado = vez;
        try {
          recompoe();
          m.acorda(); semAnel();
          m.olhaFrente();                                   // o olho vem para o aluno na hora
          m.brincou();
          if (modo.id === 'abas') await m.diz(DICAS[cutucadas++ % DICAS.length], { vez, largura: 214, gesto: 'atender' });
          else if (!m.discreto) await responde(vez);
          m.olhaDeEspera();
        } finally { solta(vez); }
      });

      const abreModo = (qual, mostraRecomendado = true) => c.seq(async vez => {
        modo = qual; ocupado = vez; foco = null; abaAtual = 'inicio';
        m.defineVida(false);
        c.aviso('');
        c.aperta('Modo', modo.id);
        c.semZonas(); m.fechaBalao(); semAnel();
        try {
          await c.tela(modo.tela);
          m.confere(vez);
          m.enquadra(null); m.expressao('simpatico');
          m.opacidade = 1; m.pisca = 0; m.piscaSozinho = true; m.acorda();
          corDeAgora = corBase();
          if (modo.id === 'abas') {
            m.enquadra('busto', { tamanho: modo.poleiro.tamanho }); m.vira(1); m.poe(modo.poleiro.x, modo.poleiro.y);
            await m.visual(corDeAgora ? { cor: corDeAgora } : {}, { onda: 'direto', ms: 0 });
            m.olharDeEspera = null; m.defineCabecaNoPonteiro(false);
            m.defineVida(!m.discreto);                       // o menu é tela leve: parado vivo
            m.olhaEspera();
            for (const item of ITENS_DO_MENU) {
              const z = c.zona({ x: 12, y: item.y, w: 219, h: 38, rotulo: item.nome + ', no menu', acao: () => trocaDeAba(item) });
              z.addEventListener('pointerenter', () => olhaItem(item)); z.addEventListener('pointerleave', () => largaItem(item));
              z.addEventListener('focus', () => olhaItem(item)); z.addEventListener('blur', () => largaItem(item));
            }
            c.aviso('O poleiro dele é o pé do menu. Clique numa matéria: a tela troca, a pele vai para a cor dela e a cabeça se volta para a aba.');
          } else {
            m.tamanho(modo.base.tamanho); m.vira(modo.base.lado); m.poe(modo.base.x, modo.base.y);
            await m.visual(corDeAgora ? { cor: corDeAgora } : {}, { onda: 'direto', ms: 0 });
            m.olharDeEspera = 'cursor'; m.defineCabecaNoPonteiro(true); m.olhaCursor(5);
            m.defineVida(!m.discreto);                       // Início e capa da matéria são telas leves: parado vivo
            for (const p of modo.pontos) {
              const z = c.zona({ x: p.x, y: p.y, w: p.w, h: p.h, rotulo: p.rotulo, acao: () => age(p) });
              z.addEventListener('pointerenter', () => olhaPara(p)); z.addEventListener('pointerleave', () => larga(p));
              z.addEventListener('focus', () => olhaPara(p)); z.addEventListener('blur', () => larga(p));
            }
          }
        } finally { solta(vez); }
        if (mostraRecomendado && modo.recomendado !== undefined) recomenda();
      });

      c.botoes([
        { grupo: 'Modo', itens: MODOS.map(a => ({ rotulo: a.rotulo, leve: true, chave: a.id, apertado: a.id === modo.id, acao: () => abreModo(a) })) },
        { grupo: 'O clique no ícone', mostra: true, itens: [
          { rotulo: 'Aponta com a mão e fala', leve: true, chave: 'apontar', apertado: true, acao: () => { clique = 'apontar'; c.aperta('O clique no ícone', 'apontar'); } },
          { rotulo: 'Aponta com a língua', leve: true, chave: 'lingua', apertado: false, acao: () => { clique = 'lingua'; c.aperta('O clique no ícone', 'lingua'); } },
        ] },
        { grupo: 'Brincadeira', mostra: true, itens: [
          { rotulo: 'Errar a cor na próxima troca', leve: true, chave: 'tropeco', apertado: false, acao: el => { tropecar = !tropecar; el.setAttribute('aria-pressed', String(tropecar)); } },
        ] },
        { grupo: 'Por conta dele', mostra: true, itens: [
          { rotulo: 'Mostrar o tema recomendado', leve: true, chave: 'recomendado', acao: () => { if (modo.recomendado !== undefined) recomenda(); else abreModo(MODOS.find(a => a.recomendado !== undefined)); } },
        ] },
      ]);
      const chegou = aoChegarPerto(40);
      c.aoMover((x, y) => { if (modo.id !== 'abas' && !ocupado && !foco && !m.gestoTocando) m.olhaCursor(5); chegou(x, y, !ocupado && !foco); });
      c.aoClicar((x, y) => { if (!ocupado && m.contem(x, y, 4)) cutuca(); });
      for (const a of MODOS) carregaFoto(arquivoDaTela(a.tela)).catch(() => {});
      await abreModo(modo);
    },
  };

  // =====================================================================================================
  const MOMENTOS = [
    { id: 'chegada', rotulo: 'Chegada', tela: 'inicio', leve: true, cliques: [['Faltam cerca de 46 semanas para o ENEM 2027.', 'sim'], ['Quando quiser uma dica, é só clicar em mim.', 'oi'], ['Ei, cócegas!', 'rir']] },
    { id: 'acerto', rotulo: 'Depois do acerto', tela: 'certa', cliques: [['A água entra, o vacúolo aumenta e o pigmento fica mais diluído.', 'sim']] },
    { id: 'erro', rotulo: 'Depois do erro', tela: 'errada', cliques: [['Errar aqui faz parte do treino. Essa questão volta na sua revisão.', 'encorajar']] },
    { id: 'treino', rotulo: 'Antes do treino', tela: 'bio', leve: true, cliques: [['Cada rodada tem 6 questões, 4 frases e 5 flashcards.', 'sim'], ['Um olho para cada lado: não perco nada.', 'olharEmVolta']] },
    { id: 'bloco', rotulo: 'Fim de bloco', tela: 'bio', leve: true, cliques: [['O próximo passo é a revisão: os erros de hoje voltam lá.', 'sim']] },
  ];
  const conversa = {
    id: 'conversa',
    nome: 'Conversa',
    titulo: 'Como ele fala com o aluno',
    oque: 'Ele fala pouco, em balões curtos que aparecem palavra por palavra enquanto a boca mexe. Fala da questão e do próximo passo, nunca dá nota ao aluno, e só toma a iniciativa nas fronteiras da tarefa: na chegada, depois da resposta, antes de um treino. Clicar nele sempre rende uma resposta.',
    quando: 'Uma fala por conta própria em cada fronteira; nunca duas seguidas sem uma ação do aluno no meio. Mudo durante a leitura da questão e durante o simulado.',
    regra: 'Balão de até 84 caracteres, uma ideia só. Fica na tela 1 segundo mais 0,08 segundo por letra, no mínimo 3 segundos, e o relógio para com o ponteiro em cima. A reação cresce em degraus: acerto comum, cerca de meio segundo; sequência de acertos, 1 segundo; fim de bloco, a festa de 3 segundos. Depois do erro ele fica calmo, olha para o aluno e só então lê a explicação; a pele não escurece e não há pulo. Ao lado da correção, terminada a fala, vira imagem parada de olho no conteúdo.',
    aqui: 'Escolha o momento. Clique nele para ele dizer outra coisa; clique no balão para ver o texto inteiro de uma vez. As falas usam só o que está escrito na foto da tela. A sequência de acertos e o fim de bloco são exemplos: o fim de bloco aparece na capa da matéria porque a tela de fim de sessão ainda não tem foto.',
    tela: 'inicio',
    async roda(c) {
      let momento = MOMENTOS[0], cutucadas = 0, ocupado = null, degrau = 'isolado';
      const solta = dono => { if (ocupado === dono) ocupado = null; };
      const peleDoMomento = () => (momento.tela === 'inicio' ? {} : { cor: corDaMateria('bio', c.escuro) });
      const prepara = async (m0, vez) => {
        await c.tela(m0.tela);
        m.confere(vez);
        m.fechaBalao(); m.enquadra(null); m.expressao('simpatico');
        m.opacidade = 1; m.pisca = 0; m.piscaSozinho = true; m.acorda();
        m.defineVida(false); m.defineCabecaNoPonteiro(false); m.olharDeEspera = null;
      };
      const ROTEIROS = {
        chegada: async vez => {
          m.tamanho(320); m.vira(-1); m.poe(1005, 444);      // aquém do picote do bilhete
          await m.visual({}, { onda: 'direto', ms: 0 });
          m.olhaFrente();                                     // olha para o aluno antes de falar
          await m.espera(600, vez);
          await m.diz('Oi! Sua revisão está em dia. Que tal um simulado do ENEM?', { vez, gesto: 'oi' });
          m.olhaPara(560, 393);                               // a fila dos anos do simulado
          await m.espera(1200, vez);
        },
        acerto: async vez => {
          m.enquadra('busto', { tamanho: 96 }); m.vira(1); m.poe(1036, 650);
          await m.visual({ cor: corDaMateria('bio', c.escuro), ...CONTENTE }, { onda: 'direto', ms: 0 });
          m.olhaFrente();
          if (degrau === 'isolado') {                         // acerto comum: o menor degrau, menos de meio segundo
            tenta(m.gesto('acertou', { vez }));
            await m.espera(480, vez);
            await m.diz('Isso. Você não caiu na troca de hipotônico por hipertônico.', { vez, onde: 'frente' });
          } else {                                            // sequência de acertos: gesto médio, de 1 segundo, com as listras acesas
            m.expressao('alegre');                            // a boca aberta do vídeo: só aqui, e por pouco tempo
            tenta(m.pulso({ ms: 700 }));
            tenta(m.gesto('eureca', { vez }));
            await m.espera(900, vez);
            await m.diz('Terceiro acerto seguido em Citologia. Que tal subir o nível?', { vez, onde: 'frente', fica: 2600 });
          }
          m.expressao('simpatico');
          await m.visual({ cor: corDaMateria('bio', c.escuro) }, { onda: 'direto', ms: 400, vez });
          m.olhaPara(1300, 836);                              // o próximo passo: "Ver a resolução"; é ali que o olho fica
          await m.espera(600, vez);
        },
        bloco: async vez => {                                 // o degrau mais alto: 3 segundos de festa, só no fim de um bloco
          m.tamanho(320); m.vira(-1); m.poe(900, 284);
          await m.visual({ cor: corDaMateria('bio', c.escuro), ...CONTENTE }, { onda: 'direto', ms: 0 });
          m.olhaFrente();
          await m.espera(400, vez);
          m.expressao('alegre');                              // a boca aberta do vídeo: só na festa
          tenta(m.pulso({ ms: 700, vez }));
          await m.gesto('comemorar', { vez });                // dois pulos com o braço no alto: 1,25 s
          await m.gesto('dancar', { vez });                   // e a dança: 1,75 s
          m.expressao('simpatico');
          await m.visual({ cor: corDaMateria('bio', c.escuro) }, { onda: 'direto', ms: 400, vez });
          await m.diz('Treino fechado: 15 itens. Os erros de hoje voltam na revisão.', { vez, onde: 'costas', fica: 2600 });
        },
        erro: async vez => {
          m.enquadra('busto', { tamanho: 96 }); m.vira(1); m.poe(1036, 740);
          await m.visual({ cor: corDaMateria('bio', c.escuro) }, { onda: 'direto', ms: 0 });
          m.expressao('acolhendo');                           // o sorriso baixa primeiro, antes de qualquer gesto
          m.olhaFrente();                                     // olha para o aluno
          await m.espera(900, vez);
          const fala = tenta(m.diz('Você marcou a A. Olha ali em cima o que faltou nesse raciocínio.', { vez, onde: 'frente', gesto: 'encorajar' }));
          await m.espera(1500, vez);
          m.olhaPara(1010, 272);                              // o título "Por que eu errei": o olho chega primeiro, a cabeça vai atrás
          if (!m.discreto) tenta(m.gesto('mirar', { vez, forca: 1.3 }));
          await m.espera(m.discreto ? 0 : 450, vez);
          await m.le(990, 302, 1370, { vez, paradas: 4, parada: 230 });   // e lê junto a primeira linha da explicação
          m.olhaPara(1180, 302);                              // termina de olho na explicação, não no aluno
          await fala;
          m.confere(vez);
          m.expressao('simpatico');
        },
        treino: async vez => {
          m.tamanho(320); m.vira(-1); m.poe(900, 284);       // o mesmo lugar e tamanho das cenas 2, 11 e 12
          await m.visual({ cor: corDaMateria('bio', c.escuro) }, { onda: 'direto', ms: 0 });
          m.olhaFrente();
          await m.espera(600, vez);
          m.olhaPara(495, 832);                               // o botão "Começar treino"
          await m.diz('Que tal o treino geral? São 15 itens por rodada.', { vez, gesto: 'apontar', onde: 'costas' });
          await m.espera(500, vez);
        },
      };
      /* Terminada a fala: em tela leve ele fica no parado vivo; ao lado da correção, imagem parada de olho no conteúdo. */
      const depois = () => { if (momento.leve) paradoVivo(); else imovel(); };
      const toca = m0 => c.seq(async vez => {
        momento = m0; ocupado = vez; cutucadas = 0;
        c.aperta('Momento', m0.id);
        if (m0.id !== 'acerto') c.aperta('Tamanho da comemoração', m0.id === 'bloco' ? 'bloco' : 'nenhum');
        else c.aperta('Tamanho da comemoração', degrau);
        try { await prepara(m0, vez); await ROTEIROS[m0.id](vez); depois(); }
        finally { solta(vez); }
      });
      const cutuca = () => c.seq(async vez => {
        ocupado = vez;
        try {
          m.acorda(); m.brincou();
          m.olhaFrente();                                   // o olho vem para o aluno na hora
          m.expressao('simpatico');                         // um roteiro interrompido não deixa a cara nem a pele da festa
          tenta(m.visual(peleDoMomento(), { onda: 'direto', ms: 160 }));
          const [fala, gesto] = momento.cliques[cutucadas++ % momento.cliques.length];
          await m.diz(fala, { vez, gesto, onde: m.recorte ? 'frente' : momento.tela === 'bio' ? 'costas' : 'cima' });
          if (!momento.leve) m.olhaPara(1180, 302);
          depois();
        } finally { solta(vez); }
      });

      c.botoes([
        { grupo: 'Momento', mostra: true, itens: MOMENTOS.filter(x => x.id !== 'bloco').map(x => ({ rotulo: x.rotulo, leve: true, chave: x.id, apertado: x.id === momento.id, acao: () => toca(x) })) },
        { grupo: 'Tamanho da comemoração', mostra: true, itens: [
          { rotulo: 'Acerto comum', leve: true, chave: 'isolado', apertado: true, acao: () => { degrau = 'isolado'; c.aperta('Tamanho da comemoração', 'isolado'); toca(MOMENTOS[1]); } },
          { rotulo: 'Sequência de acertos', leve: true, chave: 'sequencia', apertado: false, acao: () => { degrau = 'sequencia'; c.aperta('Tamanho da comemoração', 'sequencia'); toca(MOMENTOS[1]); } },
          { rotulo: 'Fim de bloco', leve: true, chave: 'bloco', apertado: false, acao: () => toca(MOMENTOS.find(x => x.id === 'bloco')) },
        ] },
        { rotulo: 'Falar de novo', acao: () => toca(momento) },
      ]);
      c.aoMover((x, y) => { if (!ocupado && momento.leve && m.contem(x, y, 140)) m.olhaCursor(4); });   // ao lado da correção o ponteiro não o acorda
      c.aoClicar((x, y) => { if (m.contem(x, y, 8)) cutuca(); });
      for (const x of MOMENTOS) carregaFoto(arquivoDaTela(x.tela)).catch(() => {});
      await toca(momento);
    },
  };

  return [gestos, rosto, tamanhos, icones, conversa];
}
