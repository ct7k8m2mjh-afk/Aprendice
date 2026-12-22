// Modelo 2: Fichário. Protótipo navegável do livro de revisão de Matemática (JS puro).
// Telas: ?t=topico | mapa | abre | licao | exemplo  (e &tema=escuro). Também: ?t=parada&p=5&passo=2  e  &tudo=1&f=B.
// Conteúdo: ../comum/conteudo.js (lição) e ../comum/dados-reais.js (tópico e números do banco). Nenhum texto ou número muda aqui.
// Correção 1 (revisão independente de 20/12/2026): itens A1 a A7, M1 a M10 e B1 a B11 de revisor/RELATORIO.md; o que mudou está em revisor/CORRECAO-1.md.
// Correção 2 (revisão de 20/12/2026, rodada 2): itens A8, M11 a M13 e B12 a B16 de revisor/RELATORIO-2.md; o que mudou está em revisor/CORRECAO-2.md.
// Correção 3 (rodada 3): B17 e B18 de revisor/RELATORIO-3.md, só no estilo (aqui, o "top" dos botões da ficha saiu do atributo style); ver revisor/CORRECAO-3.md.
// Ajuste de 21/12/2026 (o dono aprovou o Fichário e pediu: "informacao desnecessaria. voce nao deve pergunta se ele entendeu"):
// - R8: saem "Cai na prova", "Revisado em", "entendi em", "voltar depois", "4 perguntas", as linhas "Parada N de 10 · passo K de 5",
//   o número da página, o título corrido, "‹ Mapa" e os pontinhos do pé, o roteiro "Nesta parada" e os avisos com data ou contagem;
// - R9: saem "Entendi" e "Ainda não". O passo a passo anda com "Continuar"; no fim da parada, um botão só com a próxima; na
//   parada 10, "Confira". A parada fica "lida" quando o aluno chega ao fim dela; o que estava guardado como entendido conta como lido;
// - o espaço livre recebe "Antes você precisa saber" (resumo dos tópicos, com as fórmulas, de docs/revisao/mat/geral.json) e
//   "Da parada anterior" (o "Guarde" da parada de antes). O que mudou, tela por tela: AJUSTE.md.
// Rodada 2 (revisor/AJUSTE-RELATORIO-1.md e o teste de entendimento, entendimento/problemas-1.json):
// - M1: "Da parada anterior" e "Antes você precisa saber" vêm antes da explicação (entre a pergunta e o texto, ou entre a
//   pergunta e o palpite); o "Guarde" fecha a parada, e depois dele só vem o que é da própria parada (o Cuidado e o palpite);
// - M2: a parada lida é anunciada ao leitor de tela (", lida", sem data), no mapa e nas abas; B1: "Capítulo:" e "Tópico:"
//   escondidos, para o leitor de tela, no cabeçalho de uma pauta; B2: sai o link do próximo tópico no pé do tópico (a lista
//   "A seguir neste capítulo" já leva a ele); B3: no mapa da janela baixa, a tangente só entra com uma pauta em branco antes do
//   pé; B4: a fórmula da ficha não passa por baixo de "Levar para a véspera";
// - figura: o exemplo da parada 9 fica em 1 110° (L42), o da parada 10 em 143,13° (sen = 3/5: L52), e a folha do exemplo
//   avisa a figura (sem o arco de 1 rad: L13; com o arco do exemplo: L19). O que mudou: AJUSTE.md, "Rodada 2".
// Rodada 4 (revisor/AJUSTE-RELATORIO-3.md, o texto novo da lição e entendimento/problemas-2.json):
// - A1: a ficha da folha do exemplo traz junto a pauta em branco antes do Cuidado; M1 e B1: os blocos de apoio são escolhidos
//   pela parada (um bloco aparece numa folha só) e, no passo a passo, pelo passo mais cheio de cada folha (o texto não anda no
//   fim); M2: as duas pautas em branco da ficha do capítulo entram juntas; M3: na janela baixa, a figura sai da folha do exemplo
//   se a ficha encostaria nos botões; M5, R31 e B2: nenhuma conta parte no fim da linha (XP);
// - os pré-requisitos de cada parada, na folha onde ela os usa (ANTES_DE, R35 e R53); o risco das contas do exemplo (R32);
//   a parada 8 com 5 parágrafos; a dica da figura nas paradas 1 a 4 (R4). O que mudou: AJUSTE.md, "Rodada 4".
// Rodada 5 (revisor/AJUSTE-RELATORIO-4.md, o texto final da lição e a 3.ª rodada do teste com alunos):
// - M4: a parada 7 traz sempre "Dividir" (M01.1) e √a · √b (M01.2), na folha do texto (ANTES_OBRIG; se não couber, a explicação
//   se divide em A e C); B7: a função e o ângulo ("cos 210°") não se partem; B8: "Escrever de novo" refaz o risco também no
//   passo da vez; na folha do texto, o começo da explicação não anda (o crescimento pelo vazio vale só na folha do exemplo).
//   O que mudou: AJUSTE.md, "Rodada 5".
(() => {
  'use strict';
  const D = window.DADOS_REAIS, LI = window.LICAO, PA = 32;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dois = (n) => String(n).padStart(2, '0');
  const dataBR = (d) => `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`;
  const HOJE = new Date(), ONTEM = new Date(HOJE.getTime() - 864e5);
  const TOP_LICAO = LI.id, TOP_RESUMO = D.topico.id;

  /* ---------------- "Antes você precisa saber": resumo dos tópicos, palavra por palavra ---------------- */
  // Fonte: docs/revisao/mat/geral.json (campo "pontos" de cada tópico, pelo id), texto conferido. Não alterar.
  const ANTES = {
    'M10.1': { titulo: 'Razões trigonométricas no triângulo retângulo', pontos: [
      '$\\text{sen}=\\frac{\\text{cateto oposto}}{\\text{hipotenusa}}$',
      '$\\cos=\\frac{\\text{cateto adjacente}}{\\text{hipotenusa}}$'],
      // a tangente entra só onde sobrar lugar (a lição usa tg nas paradas 5, 6 e 7)
      mais: ['$\\text{tg}=\\frac{\\text{cateto oposto}}{\\text{cateto adjacente}}$'] },
    'M09.1': { titulo: 'Teorema de Pitágoras', pontos: [
      'Triângulo retângulo: $a^2=b^2+c^2$ ($a$ hipotenusa)'], lista: [
      'Triângulo retângulo: $a^2=b^2+c^2$ ($a$ hipotenusa)',
      'A hipotenusa é o lado oposto ao ângulo reto (o maior)',
      'Ternas: 3-4-5, 5-12-13, 8-15-17',
      'Diagonal do quadrado: $L\\sqrt2$; altura do equilátero: $\\frac{L\\sqrt3}{2}$'] },
    // rodada 3: a lição passou a pedir também Frações e decimais (M01.1). Os pontos são frases (um com a conta à mão na frente);
    // cada parada mostra só os que ela usa
    'M01.1': { titulo: 'Frações e decimais', lista: [
      '$\\frac{a}{b}+\\frac{c}{d}=\\frac{ad+bc}{bd}$: some com denominador comum (MMC)',
      'Multiplicar: numerador com numerador, denominador com denominador',
      'Dividir: repita a primeira e multiplique pelo inverso da segunda',
      'Dízima periódica é racional: $0{,}\\overline{3}=\\frac{1}{3}$',
      'Fração, decimal e porcentagem são o mesmo número: $\\frac{1}{4}=0{,}25=25\\%$'] },
    // rodada 4: a lição pede também M08.3, M01.2 e M04.1 (palavra por palavra de geral.json)
    'M08.3': { titulo: 'Circunferência e círculo', lista: [
      'Comprimento: $C=2\\pi r$',
      'Círculo: $S=\\pi r^2$; coroa: $S=\\pi(R^2-r^2)$',
      'Setor: $S=\\frac{\\theta\\,\\pi r^2}{360^\\circ}=\\frac{L\\,r}{2}$',
      'Segmento: setor − triângulo (arco $<180^\\circ$) ou setor + triângulo (arco $>180^\\circ$)',
      'Diâmetro = $2r$',
      'Relógio: o ponteiro dos minutos gira $6^\\circ$ por minuto; o das horas, $30^\\circ$ por hora, isto é, $0{,}5^\\circ$ por minuto'] },
    'M01.2': { titulo: 'Potências e radicais', lista: [
      '$a^m\\cdot a^n=a^{m+n}$ e $\\frac{a^m}{a^n}=a^{m-n}$',
      '$(a^m)^n=a^{mn}$ e $a^{-n}=\\frac{1}{a^n}$',
      '$a^{\\frac{m}{n}}=\\sqrt[n]{a^m}$',
      '$\\sqrt{a}\\cdot\\sqrt{b}=\\sqrt{ab}$ (com $a\\ge0$ e $b\\ge0$)',
      'Racionalizar: multiplique por $\\sqrt{a}$ ou pelo conjugado $\\sqrt{a}\\mp\\sqrt{b}$',
      'Número em base 2: escreva-o como soma de potências de 2 com coeficientes 0 ou 1: $13=1\\cdot2^3+1\\cdot2^2+0\\cdot2^1+1\\cdot2^0=(1101)_2$'] },
    'M04.1': { titulo: 'Equação do 1.º grau', lista: [
      'Forma: $ax+b=0$, com $a\\neq0$; raiz $x=-\\frac{b}{a}$',
      'Passe termos trocando o sinal; o que multiplica passa dividindo',
      'Teste a raiz substituindo no enunciado',
      'Equação com frações: multiplique tudo pelo MMC dos denominadores'] },
  };
  // em cada parada, os pontos de pré-requisito que ela usa, na folha onde ela os usa (rodada 4, R35 e R53): A, a folha do texto;
  // B, a folha do exemplo. Cada item: o id (os pontos de sempre) ou [id, pontos que entram com o bloco, pontos que entram se
  // sobrar lugar]. Na pergunta, nada que já seja a resposta (a parada 7 não mostra o ponto "Notáveis" de M10.1).
  // Parada 2: C = 2πr no texto (a volta mede 2π · r); multiplicar por π sobre 180° no exemplo. Parada 3: multiplicar 2π sobre 3
  // por 6, no exemplo. Parada 7: a soma com denominador comum e √a · √b (racionalizar 1 sobre √3). Parada 10: Pitágoras e as
  // ternas (√16 = 4 e √25 = 5) na folha do texto, onde cabem; no exemplo, passar termos trocando o sinal (isolar cos² x) e,
  // se couber, dividir (seno por cosseno)
  // rodada 5 (M4 e alunos): a parada 7 divide frações (1/2 dividido por √3/2) e racionaliza (1/√3 = √3/3): a caixa traz "Dividir"
  // (M01.1) e √a · √b (M01.2), sempre, na folha do texto (ANTES_OBRIG). Se não couber junto do texto, a explicação se divide
  // em folha A e folha C (corteDe)
  const ANTES_OBRIG = new Set(['notaveis']);
  const ANTES_DE = {
    porque: { A: ['M10.1'] },
    radiano: { A: [['M08.3', [0]]], B: [['M01.1', [1]]] },
    arco: { B: [['M01.1', [1]]] },
    sencos: { A: ['M10.1'] },
    notaveis: { A: [['M01.1', [2]], ['M01.2', [3]]] },
    fundamental: { A: [['M09.1', [0, 2]]], B: [['M04.1', [1]], { opc: true, e: ['M01.1', [2], [0]] }] },
  };

  /* ---------------- estado (fica só nesta aba) ---------------- */
  const CHAVE = 'aprendice.m2.estado';
  // semente de exemplo, no formato antigo (um aluno que já usava o livro): as 4 primeiras paradas marcadas com "Entendi" ontem
  // e a ficha "π rad = 180°" na véspera. O que estava como "Entendi" passa a contar como "lida" (R9; princípio 7: nada se apaga)
  const semente = () => ({ marcas: { sencos: ['o cosseno é lido no eixo horizontal e o seno no eixo vertical'] }, entendi: { porque: dataBR(ONTEM), radiano: dataBR(ONTEM), arco: dataBR(ONTEM), ciclo: dataBR(ONTEM) }, depois: {}, lido: {}, rever: {}, revisado: { [TOP_LICAO]: dataBR(ONTEM) }, vespera: [TOP_LICAO + ':radiano'], palpite: {} });
  let est; try { est = JSON.parse(sessionStorage.getItem(CHAVE)); } catch (e) {} if (!est || typeof est !== 'object') est = semente();
  for (const k of ['marcas', 'lida', 'lido', 'rever', 'revisado', 'palpite']) if (!est[k] || typeof est[k] !== 'object') est[k] = {};
  if (!Array.isArray(est.vespera)) est.vespera = [];
  if (est.entendi) for (const k in est.entendi) if (!est.lida[k]) est.lida[k] = est.entendi[k];
  const salva = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify(est)); } catch (e) {} };
  salva();

  /* ---------------- ícones (traço fino) ---------------- */
  const IC = {
    seta: '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5"/></svg>',
    volta: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M6 1 1 6l5 5"/></svg>',
    sep: '<svg class="sep" viewBox="0 0 7 12" aria-hidden="true"><path d="M1 1l5 5-5 5"/></svg>',
    lupa: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.6" cy="7.6" r="5.6"/><path d="M12 12l4.4 4.4"/></svg>',
    cuidado: '<svg viewBox="0 0 20 19" aria-hidden="true"><path d="M10 1.6 18.6 17H1.4L10 1.6Z"/><path d="M10 7.4v4.6M10 14.4v.2"/></svg>',
    levar: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12 11.5 2.5M5.2 2.2h6.6v6.6"/></svg>',
    certo: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.6 5.6 11 12 3.4"/></svg>',
    lapis: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 15.5l.9-3.6L12.6 2.7a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L6.1 14.6l-3.6.9Z"/><path d="M11.2 4.1l2.7 2.7"/></svg>',
    duvida: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.2"/><path d="M6.9 7.1a2.2 2.2 0 1 1 3.3 1.9c-.8.5-1.2 1-1.2 1.8M9 13.2v.2"/></svg>',
    baixo: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>',
    // "→" não existe nas fontes do site: a seta é desenhada (M6)
    tecla: '<svg class="seta-t" viewBox="0 0 14 10" role="img" aria-label="seta para a direita"><path d="M1.5 5h10.5M8.4 1.6 12 5 8.4 8.4"/></svg>',
    clipe: '<svg class="clipe" viewBox="0 0 22 50" aria-hidden="true"><path class="k0" d="M5.2 27V36.2A6 6 0 0 0 17.2 36.2V16.5"/><path class="k4" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15"/><path class="k2" d="M4 25V35A6 6 0 0 0 16 35V8.5A4 4 0 0 0 8 8.5V15"/><path class="k1" d="M3.5 26V35M15.5 34V9"/></svg>',
  };
  // sinais que a Caveat não tem, desenhados no traço da caneta (como ui/maoGlifos.tsx do site)
  const GL = {
    'θ': '<svg class="gl" viewBox="0 0 11 17" role="img" aria-label="teta"><path d="M5.9 1.3C3.2 1.3 1.5 4.9 1.5 8.8c0 3.8 1.4 6.8 3.7 6.8 2.8 0 4.6-3.8 4.6-7.7 0-3.8-1.3-6.6-3.9-6.6ZM1.9 8.9l7.6-.9"/></svg>',
    '≈': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="aproximadamente"><path d="M1.5 8.6c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6M1.5 13c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6"/></svg>',
    'α': '<svg class="gl" viewBox="0 0 16 17" role="img" aria-label="alfa"><path d="M14 4.2C12.6 9 10.2 14.4 6.2 14.4 3.7 14.4 2 12.5 2 9.8 2 7 4 4.8 6.6 4.8c4.2 0 4.2 8.8 7.6 9.4"/></svg>',
    '≠': '<svg class="gl" viewBox="0 0 13 17" role="img" aria-label="diferente de"><path d="M1.8 8h9.4M1.8 12.4h9.4M9.6 4.2 3.8 16"/></svg>',
  };
  const glifos = (h) => h.replace(/[θα≈≠]/g, (c) => GL[c]).replace(/π(?![^<]*>)/g, '<span class="pi">π</span>');
  // no texto corrido, "≈" (que nenhuma fonte do site tem) sai desenhado no traço da letra; o texto continua o mesmo (M6)
  const sinais = (h) => String(h).replace(/≈(?![^<]*>)/g, '<span class="aprox" role="img" aria-label="aproximadamente"></span>');
  // rodada 4 (R31, M5 e B2): nenhuma conta parte no fim da linha. Cada expressão inteira ("cos θ = 0", "α = θ − 180°",
  // "−4/5", "cateto² + cateto² = 1²") fica numa caixa que não quebra (.xp); o "e" ou o "ou" que vem logo antes dela vai junto,
  // para a linha não terminar num "e" que parece parte da conta. Uma conta mais larga que a linha (raro) quebra só antes de um
  // "=", nunca depois (.xp.longa, ver arremata). Frações e raízes entram na conta como um caractere só, para serem achadas
  const XP = (() => {
    const N = '(?:\\d+(?:,\\d+)?(?:\u202F\\d{3})*(?:°|π)?|\\d*kπ|π)', V = '(?:[a-zA-Zθαπ](?![a-zA-Zà-úθα]))', FN = '(?:sen|cos|tg)²?',
      AT = `[\\uE000-\\uE0FF]`, PAR = '\\((?:[^()\\uE100-\\uE8FF]){1,32}\\)²?', PAL = '(?:[a-zà-ú]+²)',
      UN = '(?: (?:rad|cm|raios?))?',
      ATOM = `(?:−?(?:${FN} (?:${N}|${V}|${AT})|${PAR}|${AT}|${N}|${V}|${PAL})²?${UN})`,
      OP = ' (?:=|\\+|−|·|≈|≠|<|≤|>|≥) ';
    const EXPR = new RegExp(`(?:(?:e|ou) )?${ATOM}(?:${OP}${ATOM})+|−${AT}`, 'g');
    // rodada 5 (B7): fora de uma conta, a função e o ângulo também ficam juntos ("cos 210°", "sen x")
    const FNA = new RegExp(`(?<![a-zà-ú])${FN} (?:${N}|${V}|${AT})`, 'g');
    return (h) => {
      // frações e raízes (spans aninhados) viram um caractere só; as outras marcas viram barreiras
      const at = [], bar = []; let t = '';
      for (let i = 0; i < h.length;) {
        if (h.startsWith('<span class="fr"', i) || h.startsWith('<span class="rz"', i)) {
          const re = /<\/?span\b[^>]*>/g; re.lastIndex = i; let d = 0, m, j = h.length;
          while ((m = re.exec(h))) { d += m[0][1] === '/' ? -1 : 1; if (!d) { j = re.lastIndex; break; } }
          at.push(h.slice(i, j)); t += String.fromCharCode(0xE000 + at.length - 1); i = j; continue; }
        if (h[i] === '<') { const j = h.indexOf('>', i) + 1; bar.push(h.slice(i, j)); t += String.fromCharCode(0xE100 + bar.length - 1); i = j; continue; }
        t += h[i++]; }
      // as barreiras primeiro (uma conta já protegida também vira barreira, e ela leva frações e raízes dentro)
      const volta = (x) => x.replace(/[\uE100-\uE8FF]/g, (c) => bar[c.charCodeAt(0) - 0xE100]).replace(/[\uE000-\uE0FF]/g, (c) => at[c.charCodeAt(0) - 0xE000]);
      t = t.replace(EXPR, (m) => { const pe = m.match(/^(?:e|ou) /), pre = pe ? pe[0] : '', corpo = m.slice(pre.length);
        const partes = corpo.split(' = ').map((x, k) => `<span class="xc">${k ? '= ' : ''}${x}</span>`);
        bar.push(`<span class="xp">${pre}${partes.join(' ')}</span>`); return String.fromCharCode(0xE100 + bar.length - 1); });
      t = t.replace(FNA, (m) => `<span class="nw">${m}</span>`);
      return volta(t);
    };
  })();
  // par de coordenadas, como (−1, 0) ou (cos θ, sen θ), também não se parte
  const semQuebraPar = (h) => String(h).replace(/\([^()<>]{1,16}, [^()<>]{1,16}\)(?![^<]*>)/g, (m) => `<span class="nw">${m}</span>`);
  // rodada 6: o número de um passo no meio do parágrafo ("1)") não fica sozinho no fim da linha: vai junto da primeira palavra
  const numPasso = (h) => String(h).replace(/<b>\d\)<\/b> [^\s<]+/g, (m) => `<span class="nw">${m}</span>`);
  const texto = (h) => sinais(semQuebraPar(XP(numPasso(h))));
  const mao = (h) => `<span class="mao">${glifos(h)}</span>`;
  // a conta do exemplo à mão em pedaços, um por igualdade (como no site: "a = b = c" vira "a", "= b", "= c"), para o risco achar
  // o número dentro do pedaço certo
  const maoConta = (h) => `<span class="mao">${String(h).split(' = ').map((x, k) => `<span class="sg">${k ? '= ' : ''}${glifos(x)}</span>`).join(' ')}</span>`;
  const l = (html, cls = '', attr = '') => `<div class="l ${cls}"${attr ? ' ' + attr : ''}>${html}</div>`;
  const s = (cls, html) => `<span class="${cls}">${html}</span>`;
  // texto só para o leitor de tela (fica na própria linha da pauta, escondido)
  const soLeitor = (t) => `<span class="so-leitor">${t}</span>`;
  // "$...$" dos pontos do tópico: a conta sai à mão, com a fração empilhada
  function tex(str) {
    return str.split('$').map((seg, i) => {
      if (i % 2 === 0) return seg;
      // \text{…}, \cos e o quadrado (dos pontos de "Antes você precisa saber") saem como letra comum à mão
      let h = seg.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\cos/g, 'cos').replace(/\^2/g, '<span class="sq">²</span>')
        .replace(/\\pi ?/g, 'π').replace(/\\theta/g, 'θ').replace(/\\,/g, '').replace(/\\cdot/g, ' · ').replace(/\\ge/g, ' ≥ ').replace(/\\mp/g, ' ∓ ')
        .replace(/\\sqrt\{([^{}]*)\}/g, (_, x) => window.R(x)).replace(/\\sqrt(\d)/g, (_, x) => window.R(x))
        .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => window.F(a, b)).replace(/\{,\}/g, ',').replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\\neq/g, '≠').replace(/\\%/g, '%');
      h = h.replace(/([=+≠])(?![^<]*>)/g, ' $1 ').replace(/ {2,}/g, ' ');
      return mao(h);
    }).join('');
  }
  // depois de montar: toda fração leva data-frac; a raiz perde o texto escondido e ganha rótulo
  // e o milhar da lição ("1 110°") vem com o espaço fino sem quebra (U+202F), que as fontes do site não têm (o navegador pegava
  // um espaço quase invisível de outra fonte). No lugar dele vai o espaço fino que elas têm (U+2009, em .mil), com o número
  // inteiro numa caixa que não quebra (.nw). As palavras do texto não mudam
  function milhar(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nos = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.includes('\u202F') && !n.parentNode.closest('svg')) nos.push(n);
    nos.forEach((n) => { const fr = document.createDocumentFragment();
      n.data.split(/(\d+\u202F\d{3})/).forEach((t, k) => { if (!t) return; if (!(k % 2)) { fr.append(t); return; }
        const [a, c] = t.split('\u202F'), cx = document.createElement('span'), m = document.createElement('span');
        cx.className = 'nw'; m.className = 'mil'; m.textContent = '\u2009'; cx.append(a, m, c); fr.append(cx); });
      n.replaceWith(fr); });
  }
  // rodada 4 (R32): o risco das contas do exemplo à mão, como no site (ui/revisao-livro/caderno.ts): o número riscado e o valor
  // novo em cima ou embaixo dele, na caneta de correção. Envolve a n-ésima ocorrência do trecho (fora do que já foi riscado)
  function envolve(raiz, t, n) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let no, k = 0;
    while ((no = w.nextNode())) { if (no.parentElement.closest('.rk,.rz-l,.so-leitor')) continue; let i = no.nodeValue.indexOf(t);
      while (i >= 0) { if (k === n) { const alvo = no.splitText(i); alvo.splitText(t.length); const e = document.createElement('span'); e.className = 'rk'; alvo.parentNode.replaceChild(e, alvo); e.appendChild(alvo); return e; }
        k++; i = no.nodeValue.indexOf(t, i + 1); } }
    return null;
  }
  function riscas(raiz) {
    $$('.ficha[data-risca]', raiz).forEach((fi) => {
      const sp = RISCA[fi.dataset.risca]; if (!sp) return; const nEx = +fi.dataset.nex;
      const linha = (k) => $(`.ex-l[data-exlinha="${k}"]`, fi), seg = (k, j) => { const li = linha(k); return li && $$('.conta .sg', li)[j]; };
      sp.forEach((r, k) => { if (!r) return;
        if (r.itens) { const alvo = seg(k, r.seg || 0); if (alvo) r.itens.forEach(([t, val, pos, n]) => { const e = envolve(alvo, t, n || 0); if (e && val) { const i = document.createElement('i'); i.className = 'rv' + (pos ? ' ' + pos : ''); i.setAttribute('aria-hidden', 'true'); i.textContent = val; e.appendChild(i); } }); }
        // o risco de um passo anterior ("3 · 360° +"): aparece quando este passo é escrito
        if (r.antes) { const alvo = seg(r.antes.passo, r.antes.seg), e = alvo && envolve(alvo, r.antes.t, 0); if (e) { e.classList.add('longo'); e.style.setProperty('--d1', k * .45 + 's'); if (k < nEx) e.classList.add('on'); const lk = linha(k); if (lk && lk.classList.contains('novo')) e.classList.add('novo'); } }
      });
    });
  }
  function arremata(raiz) {
    milhar(raiz); riscas(raiz);
    // R31: uma conta mais larga que a linha inteira quebra só antes de um "=" (nunca depois dele)
    $$('.xp', raiz).forEach((x) => { const pai = x.closest('p, .l'); if (pai && x.offsetWidth > pai.clientWidth + .5) x.classList.add('longa'); });
    $$('.fr', raiz).forEach((e) => e.setAttribute('data-frac', ''));
    $$('.rz', raiz).forEach((e) => { const r = $('.rz-l', e); if (r) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', r.textContent); r.remove(); } });
  }

  /* ---------------- rota ---------------- */
  const q = new URLSearchParams(location.search);
  let v = (() => {
    const t = q.get('t') || 'topico';
    if (t === 'mapa') return { tela: 'mapa' };
    if (t === 'abre') return { tela: 'parada', i: 0, passo: 0, tudo: false };
    if (t === 'licao8') return { tela: 'parada', i: 7, passo: 0, tudo: true, folha: 'A' };
    if (t === 'licao') return { tela: 'parada', i: 4, passo: 0, tudo: true, folha: 'A' };
    if (t === 'exemplo') return { tela: 'parada', i: 7, passo: 0, tudo: true, folha: 'B' };
    if (t === 'parada') { const i = Math.max(0, Math.min(LI.blocos.length - 1, (+q.get('p') || 1) - 1)); return { tela: 'parada', i, passo: +q.get('passo') || 0, tudo: q.get('tudo') === '1', folha: ['B', 'C'].includes(q.get('f')) ? q.get('f') : 'A' }; }
    return { tela: 'topico' };
  })();
  let primeira = true, fig = null, figChave = '', parNovo = false;
  function endereco() {
    const u = new URLSearchParams(); const esc = document.documentElement.dataset.theme === 'dark';
    if (v.tela === 'parada') { u.set('t', 'parada'); u.set('p', v.i + 1); if (v.tudo) { u.set('tudo', '1'); if (v.folha && v.folha !== 'A') u.set('f', v.folha); } else if (v.passo) u.set('passo', v.passo); } else u.set('t', v.tela);
    if (esc) u.set('tema', 'escuro'); /* molde: o endereço não muda */
  }
  // no passo a passo, quando o "Guarde" entra no fim da parada, um bloco de antes da explicação pode sair: o texto desliza para o
  // lugar novo, em vez de saltar (com "reduzir movimento", vai direto)
  const ancora = () => $('.folha.esq .txt, .folha.esq .ex-ini');
  function vai(novo, semTroca) {
    const mesma = semTroca && v.tela === 'parada' && novo.tela === 'parada' && novo.i === v.i && !novo.tudo && !v.tudo && !reduz(), a0 = mesma && ancora(), y0 = a0 ? a0.getBoundingClientRect().top : null;
    v = novo; if (fig) fig.para(); render(); endereco(); if (!semTroca && !reduz()) { const f = $('.fich'); f.classList.remove('troca'); void f.offsetWidth; f.classList.add('troca'); }
    const a1 = y0 != null && ancora(), dy = a1 ? y0 - a1.getBoundingClientRect().top : 0;
    if (a1 && Math.abs(dy) > 1) for (let e = a1; e; e = e.nextElementSibling) if (!e.classList.contains('enche')) e.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    $('#mesa').focus({ preventScroll: true }); }

  /* ---------------- medidas: a folha tem um número inteiro de linhas ---------------- */
  // janela baixa (até 720px de altura, como o livro do site): a 1.ª linha sobe 12px, a mesa encosta mais no topo e no pé,
  // o cabeçalho de folha fica numa pauta só e a página direita junta o passo às ações (A7)
  let M = {};
  function medidas() {
    const w = innerWidth, h = innerHeight, mainH = h - 56, baixa = h <= 720, y0 = baixa ? 36 : 48, base = y0 + 18;
    const K = Math.max(11, Math.floor((mainH - (baixa ? 32 : 54) - base) / PA)), H = base + PA * K;
    const Wf = Math.max(430, Math.floor((Math.min(w, 1500) - 44 - 58) / 2));
    return { K, H, Wf, y0, baixa, top: Math.max(baixa ? 14 : 22, Math.floor((mainH - H) / 2) - 2), estreito: Wf < 620 };
  }

  /* ---------------- topo ---------------- */
  function topo() {
    const esc = document.documentElement.dataset.theme === 'dark', fim = v.tela === 'topico' ? D.topico.titulo : LI.titulo;
    const nv = est.vespera.length;
    $('#topo').innerHTML = `
      <nav class="trilha" aria-label="Onde você está"><a class="volta" href="#" data-parado>${IC.volta}Revisão</a>${IC.sep}<a class="nome" href="#" data-parado>Matemática</a>${IC.sep}<span class="fim">${fim}</span></nav>
      <div class="busca">${IC.lupa}<input type="search" aria-label="Buscar no livro" placeholder="Buscar: radiano, logaritmo, sen 150°"><kbd>/</kbd></div>
      <div class="ferr">${v.tela !== 'parada' ? '<button class="bt" data-parado>A matéria inteira</button>' : ''}<button class="bt" data-parado>Sumário do livro</button><button class="bt bt-vesp" id="btVesp" aria-expanded="false" aria-label="Folha de véspera: ${nv} ${nv === 1 ? 'ficha' : 'fichas'}">Véspera <b class="${nv ? '' : 'zero'}">${nv}</b></button><button class="bt bt-tema" id="btTema" aria-label="Trocar entre dia e noite">${esc ? 'Dia' : 'Noite'}</button><div class="vesp-pop" id="vespPop" hidden></div></div>`;
  }
  function fichaInfo(chave) {
    if (chave === TOP_RESUMO) return { rot: D.topico.titulo + ' · cuidado', corpo: `<span class="v-g">Não some denominadores.</span>` };
    const b = LI.blocos.find((x) => TOP_LICAO + ':' + x.id === chave); if (!b) return null;
    const n = LI.blocos.indexOf(b) + 1;
    return { rot: `Parada ${n} · ${b.titulo}`, corpo: (b.formula ? `<span class="v-f">${glifos(b.formula)}</span>` : '') + `<span class="v-g">${b.guarde}</span>` };
  }
  function vespPop(abre) {
    const p = $('#vespPop'), bt = $('#btVesp'); if (abre === undefined) abre = p.hidden; p.hidden = !abre; bt.setAttribute('aria-expanded', String(abre)); if (!abre) return;
    const itens = est.vespera.map((c) => { const f = fichaInfo(c); return f ? `<li><small>${f.rot}</small>${f.corpo}<button data-tira="${c}">Tirar</button></li>` : ''; }).join('');
    p.innerHTML = `<h3>Folha de véspera</h3><p>As fichas que você escolheu para a última leitura antes da prova.</p>${itens ? `<ul>${itens}</ul>` : '<div class="vazio">Nenhuma ficha ainda. Use "Levar para a véspera" numa ficha.</div>'}`;
    arremata(p);
  }

  /* ---------------- peças da folha ---------------- */
  // cabeçalho de folha: Matemática, Capítulo e Tópico (sem data: R8). Duas pautas: na 1.ª, Matemática e o capítulo; na 2.ª, o
  // tópico, na largura toda. Na janela baixa, uma pauta só, os três lado a lado
  function cab(cap, top) {
    // (sem os rótulos "Capítulo" e "Tópico" à vista, que não caberiam inteiros: o capítulo fica em cinza, o tópico em tinta. O
    // leitor de tela ouve "Capítulo:" e "Tópico:", num texto escondido: B1)
    if (M.baixa) return `<header class="cab cab-1"><div class="cab-c">${l(s('t-nome', 'Matemática'))}</div><div class="cab-c">${l(soLeitor('Capítulo: ') + s('t-val cab-cap', cap), 'rel')}</div><div class="cab-c">${l(soLeitor('Tópico: ') + s('t-val', top), 'rel')}</div></header>`;
    return `<header class="cab"><div class="cab-c">${l(s('t-nome', 'Matemática'))}</div><div class="cab-c">${l(s('t-rot', 'Capítulo') + s('t-val', cap))}</div><div class="cab-c cab-larga">${l(s('t-rot', 'Tópico') + s('t-val', top))}</div></header>`;
  }
  const acaoVespera = (chave) => { const on = est.vespera.includes(chave); return `<button class="acao" data-livre data-vespera="${chave}" aria-pressed="${on}">${on ? IC.certo + 'Na véspera' : IC.levar + 'Levar para a véspera'}</button>`; };
  // "Antes você precisa saber": o título do tópico e os pontos dele com as fórmulas à mão (a fração ocupa duas pautas)
  // os pontos de um tópico; os de "mais" entram depois, só se couberem
  const antesPontos = (id, pri, resp, bloco) => `<div class="ant-fs">${ANTES[id].pontos.map((p) => l(tex(p), 'ant-f')).join('')}</div>`
    + (ANTES[id].mais || []).map((p) => `<div class="opc" data-pri="${pri}"${resp ? ` data-resp="${resp}"` : ''}${bloco ? ` data-bloco="${bloco}"` : ''}><div class="ant-fs">${l(tex(p), 'ant-f')}</div></div>`).join('');
  // um ponto em frase (M01.1): a conta à mão na frente, se tiver, e a frase ao lado (como os pontos do tópico)
  const pontoFrase = (p) => { const m = p.match(/^\$([^$]+)\$(.+)$/); return m ? `<div class="pt-mf ant-pm">${l(tex('$' + m[1] + '$'))}<p class="l">${tex(m[2])}</p></div>` : l(tex(p), 'ant-p'); };
  const antesLista = (id, so, mais, pri, resp, bloco) => so.map((k) => pontoFrase(ANTES[id].lista[k])).join('')
    + (mais || []).map((k) => `<div class="opc" data-pri="${pri}"${resp ? ` data-resp="${resp}"` : ''}${bloco ? ` data-bloco="${bloco}-${k}"` : ''}>${pontoFrase(ANTES[id].lista[k])}</div>`).join('');
  // um item: o id (os pontos de sempre), [id, pontos fixos, pontos se couber] ou { opc: true, e: item } (o tópico inteiro entra
  // só se couber, depois dos outros)
  const antesItem = (e, pri, nome) => { if (e && e.opc) { const id = Array.isArray(e.e) ? e.e[0] : e.e; return `<div class="opc" data-pri="${pri + 1}" data-bloco="${nome}-${id}">${antesItem(e.e, pri, nome)}</div>`; }
    const [id, so, mais] = Array.isArray(e) ? e : [e];
    return l(s('t-antt', ANTES[id].titulo), 'ant-t') + (so && ANTES[id].lista ? antesLista(id, so, mais, pri, 0, nome + '-' + id) : antesPontos(id, pri, 0, nome + '-' + id)); };
  // rodada 4: os pontos de cada folha da parada (A, a do texto; B, a do exemplo). Nomes diferentes nas duas folhas
  function blAntes(b, pri, folha) {
    const ids = (ANTES_DE[b.id] || {})[folha]; if (!ids || !ids.length) return ''; const nome = folha === 'B' ? 'antes-ex' : 'antes', obrig = folha === 'A' && ANTES_OBRIG.has(b.id);
    return `<div class="${obrig ? '' : 'opc '}pre ant"${obrig ? ' data-obrig' : ''} data-bloco="${nome}" data-pri="${pri}"><div class="v1" data-respiro></div>${l(s('t-rot', 'Antes você precisa saber'))}${ids.map((e) => antesItem(e, pri + 6, nome)).join('')}</div>`;
  }
  // ficha de fórmulas (ou de valores) de uma parada, presa pelo clipe, com "Levar para a véspera"
  function fichaForm(b) {
    const chave = TOP_LICAO + ':' + b.id, nome = b.formula ? 'Ficha de fórmulas' : 'Ficha de valores';
    return `<aside class="ficha${est.vespera.includes(chave) ? ' levada' : ''}" data-ficha="${chave}" aria-label="${nome}">${IC.clipe}${l(s('t-rot cor', nome) + acaoVespera(chave), 'rel')}`
      + (b.formula ? l(mao(b.formula), 'f-form') : '') + (b.tabela ? tabela(b.tabela) : '') + `</aside>`;
  }
  // "Da parada anterior": a frase para guardar da parada de antes, para ligar uma à outra, e a ficha dela, se tiver (a ficha
  // entra só junto com a frase: os dois blocos estão "em cadeia")
  function blAnterior(i, pri, priF) {
    if (!i) return ''; const a = LI.blocos[i - 1], cad = 'ant' + i;
    return `<div class="opc pre" data-bloco="anterior" data-pri="${pri}" data-cadeia="${cad}"><div class="v1" data-respiro></div>${l(s('t-rot', 'Da parada anterior'))}${l(s('t-ant', texto(a.guarde)))}</div>`
      + (a.formula || a.tabela ? `<div class="opc pre" data-bloco="ficha-anterior" data-pri="${priF}" data-cadeia="${cad}"><div class="v1"></div>${fichaForm(a)}</div>` : '');
  }
  const pagina = (lado, html) => `<section class="folha ${lado}"><div class="rola" data-pauta tabindex="-1"><div class="cont">${html}</div></div><button class="mais" data-livre aria-label="Rolar a folha">${IC.baixo}mais abaixo</button></section>`;

  /* ---------------- figura do tópico: barra de 1 inteiro em 12 partes (SVG na pauta) ---------------- */
  function barraFracoes(W) {
    const Y = (j) => 22 + PA * j, xb = 86, wr = 150, wb = Math.floor((W - xb - wr) / 12) * 12, cw = wb / 12, xr = xb + wb + 16, alt = 20;
    const linha = (j, cores) => cores.map((c, k) => `<rect class="fb-cel ${c || 'vz'}" x="${xb + k * cw + 1}" y="${Y(j) - alt}" width="${cw - 2}" height="${alt}" rx="2"/>` + (c === 'c2' ? `<path class="fb-ris" d="M${xb + k * cw + 5} ${Y(j) - 4} l${Math.min(cw - 10, 12)} -12"/>` : '')).join('');
    const fra = (x, j, a, b) => `<g data-frac><text class="fb-n" x="${x}" y="${Y(j) - 13}">${a}</text><path class="fb-bar" d="M${x - 8} ${Y(j) - 9.5}h16"/><text class="fb-n" x="${x}" y="${Y(j) + 2}">${b}</text></g>`;
    const enche = (n, c, de = 0) => Array.from({ length: 12 }, (_, k) => (k >= de && k < de + n ? c : ''));
    const soma = Array.from({ length: 12 }, (_, k) => (k < 6 ? 'c1' : k < 10 ? 'c2' : ''));
    const t = (x, j, h, cl = 'fb-t') => `<text class="${cl}" x="${x}" y="${Y(j)}">${h}</text>`;
    return `<svg width="${W}" height="${PA * 6}" viewBox="0 0 ${W} ${PA * 6}" role="img" aria-label="${D.topico.figura_descricao}">
      <style>.fb-ris{fill:none;stroke:var(--folha);stroke-width:1.6;stroke-linecap:round;opacity:.9}</style>
      <text class="fb-t" x="${xb - 14}" y="${Y(1)}" text-anchor="end">1 inteiro</text>${linha(1, enche(0))}${t(xr, 1, '12 partes iguais')}
      ${fra(xb - 34, 2, 1, 2)}${linha(2, enche(6, 'c1'))}${t(xr, 2, '<tspan class="fb-tb">6</tspan> partes')}
      ${fra(xb - 34, 3, 1, 3)}${linha(3, enche(4, 'c2'))}${t(xr, 3, '<tspan class="fb-tb">4</tspan> partes')}
      ${fra(xb - 34, 4, 1, 4)}${linha(4, enche(3, 'c3'))}${t(xr, 4, '<tspan class="fb-tb">3</tspan> partes')}
      ${fra(xb - 62, 5, 1, 2)}<g data-frac><text class="fb-sinal" x="${xb - 48}" y="${Y(5) - 4}">+</text></g>${fra(xb - 34, 5, 1, 3)}${linha(5, soma)}
      ${t(xr, 5, '<tspan class="fb-tb">10</tspan> partes, que é')}${fra(xr + 124, 5, 5, 6)}
    </svg>`;
  }

  /* ---------------- tela: tópico sem lição ---------------- */
  function telaTopico() {
    const T = D.topico, lido = est.lido[T.id], rever = est.rever[T.id];
    const ponto = (p) => { const m = p.match(/^\$([^$]+)\$(.+)$/); return m ? `<div class="pt-mf">${l(tex('$' + m[1] + '$'))}<p class="l">${tex(m[2])}</p></div>` : l(tex(p)); };
    const viz = (k) => (T.vizinhos[k] ? `<a class="vz" href="#" data-parado>${l(s('t-vzn', k + 1))}${l(s('t-vzt', T.vizinhos[k].titulo), 'sem-quebra')}</a>` : '');
    // sem pé na página esquerda (o fólio saiu: R8); os pontos ocupam a folha inteira
    const esq = cab(T.capitulo, T.titulo)
      + l(s('t-h1', T.titulo), 'tit')
      + `<div class="v1"></div><ol class="pts" data-folga="${T.pontos.length - 1}">${T.pontos.map((p, i) => `<li class="pt">${l(s('t-ptn', i + 1))}${ponto(p)}</li>`).join('')}</ol>`
      + `<div class="enche"></div>`;
    const dir = `<div class="opc" data-pri="0">${l(s('t-rot cor', 'Figura') + ' ' + s('t-peq', 'Barra de 1 inteiro dividida em 12 partes'))}</div>`
      + `<div class="figura" id="figBarra" style="height:${PA * 6}px;margin-top:-${PA}px"></div>`
      + `<div class="v1"></div>`
      + `<aside class="ficha justa${est.vespera.includes(T.id) ? ' levada' : ''}" data-ficha="${T.id}" aria-label="Ficha: cuidado">${IC.clipe}${l(s('t-rot err', 'Cuidado') + acaoVespera(T.id), 'rel')}${l(tex(T.pegadinha))}</aside>`
      + `<div class="v1"></div>`
      + `<div class="opc" data-resp="1" data-cadeia="viz">${l(s('t-rot', 'A seguir neste capítulo'))}${viz(1)}</div>` + [2, 3, 4, 5].map((k) => `<div class="opc" data-resp="1" data-cadeia="viz">${viz(k)}</div>`).join('')
      + `<div class="enche"></div><footer class="pe">`;
    const btLido = `<button class="bt-ir${lido ? ' feito' : ''}" data-lido>${lido ? IC.certo.replace('<svg', '<svg style="width:15px;height:15px;stroke-width:2.2"') + 'Lido' : 'Marcar como lido'}</button><button class="bt-2" data-rever aria-pressed="${!!rever}">${rever ? 'Marcado para rever' : 'Marcar para rever'}</button>`;
    // o pé fica só com os botões: o link do próximo tópico repetia o item 2 de "A seguir neste capítulo", logo acima (B2)
    const dir2 = dir + `<div class="acoes" data-livre>${btLido}</div></footer>`;
    return { esq, dir: dir2, area: 'a1', abas: T.vizinhos.map((x, i) => ({ rot: i + 1, dica: x.titulo, atual: x.id === T.id, parado: x.id !== T.id })) };
  }

  /* ---------------- tela: mapa do capítulo ---------------- */
  const proximaParada = () => { const k = LI.blocos.findIndex((b) => !est.lida[b.id]); return k < 0 ? LI.blocos.length - 1 : k; };
  function telaMapa() {
    const vez = proximaParada(), X = D.licao_extra, feitas = LI.blocos.some((b) => est.lida[b.id]);
    // a parada lida leva só a marca (a bola cheia); "você parou aqui" continua na próxima (R9). Sem data, sem contagem (R8)
    const nos = LI.blocos.map((b, i) => {
      const ok = !!est.lida[b.id], ev = i === vez && !ok;
      // M2: a parada lida também é anunciada ao leitor de tela (", lida", sem data), não só pela bola cheia
      return `<a class="no${ok ? ' ok' : ''}${ev ? ' vez' : ''}" href="#" data-ir="${i}" style="--bx:${i % 2 ? 30 : 0}px"><i class="bola"></i>${l(s('t-non', i + 1))}${l(s('t-nom', b.titulo) + (ok ? soLeitor(', lida') : ''), 'sem-quebra rel')}${l(s('t-est', ev ? 'você parou aqui' : ''))}</a>`;
    }).join('');
    const btCont = `<button class="bt-ir" data-ir="${vez}">${feitas ? `Continuar na parada ${vez + 1}` : 'Começar pelo começo'}${IC.seta}</button>`;
    // janela baixa: a pauta em branco depois do título é fixa (B16)
    const esq = cab(LI.capitulo, LI.titulo)
      + l(s('t-h1', LI.titulo), 'tit') + (M.baixa ? `<div class="v1"></div>` : '')
      + `<div class="opc" data-pri="0">${l(s('t-sub', X.resumo_curto))}</div>`
      + `<nav class="cam" aria-label="As paradas do capítulo"><svg class="cam-svg" id="camSvg" aria-hidden="true"></svg>${nos}<a class="no fim" href="#" data-parado style="--bx:${LI.blocos.length % 2 ? 30 : 0}px"><i class="bola"></i>${l('')}${l(s('t-nom', 'Confira'))}${l('')}</a></nav>`
      + `<div class="opc" data-resp="1"><div class="v1"></div>${l(s('t-rot cor', `Parada ${vez + 1}: a pergunta`))}${l(s('', LI.blocos[vez].pergunta), 'perg')}</div>`
      + `<div class="enche"></div><footer class="pe"><div class="acoes" data-livre>${btCont}</div></footer>`;
    // ficha do capítulo: em "Antes você precisa saber", cada tópico com as fórmulas que a lição usa (entram se couberem)
    const item = (x) => l(`<a href="#" data-parado>${x.titulo}</a>`, 'item');
    // janela baixa: a tangente só entra se ainda sobrar uma pauta em branco inteira entre a ficha e o pé (B3). Rodada 3: nas
    // outras, só se ainda sobrarem duas pautas, para as linhas em branco entre as partes da ficha não sumirem
    // rodada 3: o "antes" vem da lição, que ganhou Frações e decimais (M01.1); dele entram multiplicar e dividir, se couberem
    // rodada 4: o "antes" tem 6 tópicos. Os títulos ficam sempre; os pontos que a lição usa entram por ordem, cada um só se ainda
    // sobrarem as duas pautas em branco da ficha e a de antes do pé (M2: as duas pautas em branco entram juntas, ou nenhuma)
    const PTS_MAPA = { 'M01.1': [1, 2], 'M08.3': [0], 'M01.2': [3], 'M04.1': [1] };
    const itemAntes = (x, k) => !ANTES[x.id] ? item(x) : PTS_MAPA[x.id] ? `<div class="item-c">${item(x)}<div class="opc" data-pri="${k + 1}" data-resp="3">${antesLista(x.id, PTS_MAPA[x.id])}</div></div>`
      : `<div class="item-c">${item(x)}<div class="opc" data-pri="${k + 1}" data-resp="3">${antesPontos(x.id, 7, 3)}</div></div>`;
    const dir = `<aside class="ficha" aria-label="Ficha do capítulo">${IC.clipe}${l(s('t-rot cor', 'Ficha do capítulo'))}<p class="l">${X.resumo}</p><div class="v1 folga" data-par="ficha"></div>${l(s('t-rot', 'Antes você precisa saber'))}${LI.antes.map(itemAntes).join('')}<div class="v1 folga" data-par="ficha"></div>${l(s('t-rot', 'Depois vem'))}${X.depois.map(item).join('')}</aside>`
      + `<div class="v1" data-pe-inteiro></div>`
      + `<div class="enche"></div><footer class="pe">`;
    const expl = 'O mapa acende o caminho até a parada da sua dúvida.';
    // janela baixa: "Errei uma questão" e a explicação numa pauta só. Se a explicação não couber, ela sai da linha e fica como
    // dica do botão
    const dir2 = dir + (M.baixa
      ? `<div class="acoes errei-l"><div class="el-bt" data-livre><button class="bt-2" data-parado aria-describedby="expl">${IC.duvida}Errei uma questão</button></div>${l(s('t-peq', expl), 'el-ex', 'id="expl"')}</div>`
      : `<div class="acoes alto"><button class="bt-2" data-livre data-parado>${IC.duvida}Errei uma questão</button><p class="l" style="flex:1;min-width:0">${s('t-peq', expl)}</p></div>`) + `</footer>`;
    return { esq, dir: dir2, area: 'a3', abas: abasLicao('mapa') };
  }
  function abasLicao(atual) {
    return [{ rot: 'Mapa', txt: true, atual: atual === 'mapa', ir: 'mapa' }, { sep: true },
      ...LI.blocos.map((b, i) => ({ rot: i + 1, dica: b.titulo, atual: atual === i, ir: i, ok: !!est.lida[b.id] })),
      { sep: true }, { rot: 'Confira', txt: true, parado: true }, { rot: 'Véspera', txt: true, vesp: true }];
  }

  // marca-texto do aluno: o trecho marcado (texto simples, fora de etiquetas) ganha a faixa lima
  function comMarcas(html, lista) {
    for (const m of lista || []) { const i = html.indexOf(m); if (i < 0) continue; const antes = html.slice(0, i); if (antes.lastIndexOf('<') > antes.lastIndexOf('>')) continue; html = antes + `<mark class="mt" data-marca="${m.replace(/"/g, '&quot;')}">${m}</mark>` + html.slice(i + m.length); }
    return html;
  }

  /* ---------------- tela: parada ---------------- */
  // rodada 3: o texto novo é maior. Quando a explicação não cabe inteira na folha A, os últimos parágrafos vão para a folha C
  // (a continuação), e o fecho de uma parada sem exemplo vai junto com eles. O corte é medido em cada tamanho de janela (corteDe)
  function roteiro(b, k) { if (k == null) k = corteDe(LI.blocos.indexOf(b)); const n = b.texto.length, r = [{ t: 'pergunta', f: 'A' }];
    b.texto.forEach((_, j) => r.push({ t: 'texto', k: j, f: j < k ? 'A' : 'C' })); if (b.exemplo) b.exemplo.passos.forEach((_, j) => r.push({ t: 'ex', k: j, f: 'B' }));
    r.push({ t: 'fecho', f: b.exemplo ? 'B' : k < n ? 'C' : 'A' }); return r; }
  // as folhas da parada, na ordem da seção inteira
  const folhasDe = (b, k) => ['A', ...(k < b.texto.length ? ['C'] : []), ...(b.exemplo ? ['B'] : [])];
  // o movimento da figura em cada parágrafo, como no site (docs/revisao/mat/licoes/M10.4.json, campo "mov"; o kit do protótipo não
  // tem os mov). No passo a passo, cada parágrafo novo toca o seu. Rodada 3: parada 1, mov[2] para em 150°; parada 6, 315° virou
  // 300°; parada 9, mov[1] vai a 765° (2 voltas e mais 45°)
  const MOV = {
    porque: [[[0, 300], [90, 1200]], [[150, 900], [210, 800], [1110, 2600]], [[0, 0], [150, 900]]],
    radiano: [[[0, 300], [57.3, 1400]], [[0, 300], [360, 1800], [180, 1000]], [[0, 300], [180, 1300]]],
    arco: [[[0, 300], [57.3, 1200]], [[0, 300], [120, 1500]]],
    ciclo: [[[0, 700]], [[0, 300], [120, 1200], [0, 600], [-60, 900]], [[45, 600], [135, 700], [225, 700], [315, 700]]],
    sencos: [[[0, 300], [50, 1300]], [[35, 600], [50, 600]], [[130, 900], [230, 900], [320, 900]], [[60, 500], [90, 900], [270, 1400]]],
    sinais: [[[45, 500], [135, 900], [225, 900], [300, 900]], [[45, 500], [300, 900], [135, 1100], [225, 900]], [[45, 500], [225, 1200]]],
    notaveis: [[[30, 600], [45, 600], [60, 600]], [[0, 500], [90, 700], [180, 700], [270, 700]]],
    reducao: [[[30, 400], [150, 1200]], [[150, 500], [210, 900], [300, 1100]], [[150, 700]], [[135, 1100], [225, 1100]], [[180, 900]]],
    congruos: [[[30, 300], [390, 1800]], [[0, 300], [765, 3000]], [[0, 300], [-45, 900]]],
    fundamental: [[[0, 300], [36.87, 1100]], [[120, 900], [250, 900], [36.87, 900]], [[36.87, 500], [143.13, 1100]]],
  };
  const angsDe = (b) => (MOV[b.id] || []).flat().map((x) => x[0]);
  // rodada 4 (R32): o que se risca nas contas do exemplo, como no site (docs/revisao/mat/licoes/M10.4.json, campo "risca" dos
  // passos; o kit do protótipo não tem). itens: [trecho, o que fica no lugar, 'cima' | 'baixo' | '', ocorrência], dentro do
  // pedaço "seg" da conta (os pedaços são separados por " = "); antes: risca um trecho de um passo anterior quando este é escrito
  const RISCA = {
    radiano: [null, { seg: 0, itens: [['210', '7', 'cima'], ['180', '6', 'baixo']] }],
    arco: [{ seg: 1, itens: [['120', '2', 'cima'], ['180', '3', 'baixo']] }, { seg: 2, itens: [['12', '4', 'cima'], ['3', '1', 'baixo']] }, null],
    fundamental: [null, null, null, { seg: 2, itens: [['5', '', ''], ['5', '', '']] }],
  };
  // o ângulo de cada passo do exemplo. Parada 9: a figura fica em 1 110° até o fim, com "3 voltas inteiras + 30°" (L42).
  // Parada 10: 143,13°, o ângulo do 2.º quadrante com sen = 3/5 (a leitura mostra −0,80 = −4/5 e 0,60 = 3/5: L52)
  const ANG_EX = { reducao: [150, 210, 300], radiano: [210, 210], arco: [120, 120, 120], congruos: [1110, 1110], fundamental: [143.13, 143.13, 143.13, 143.13] };
  // parada 3: o raio do pêndulo do exemplo (6 cm), para a leitura da folha do exemplo mostrar o arco dele (L19)
  const RAIO_EX = { arco: { r: 6, un: 'cm' } };
  // a mesma folha pode ser montada para outro passo (ref), sem marcar nada: para saber quais blocos de antes cabem no passo mais
  // cheio da folha (folga, "fixa")
  const vEst = () => v, novoEst = () => parNovo;
  function telaParada(ref) {
    const v = ref || vEst(), parNovo = ref ? false : novoEst();
    const b = LI.blocos[v.i], corte = v.corte != null ? v.corte : corteDe(v.i), rot = roteiro(b, corte), n = v.i + 1; v.passo = Math.max(0, Math.min(rot.length - 1, v.passo));
    const ordem = folhasDe(b, corte), at = rot[v.passo], folha = v.tudo ? (ordem.includes(v.folha) ? v.folha : 'A') : at.f; v.folha = folha;
    const nTxt = v.tudo || folha === 'B' ? b.texto.length : rot.slice(0, v.passo + 1).filter((x) => x.t === 'texto').length;
    const nEx = !b.exemplo ? 0 : v.tudo ? b.exemplo.passos.length : rot.slice(0, v.passo + 1).filter((x) => x.t === 'ex').length;
    const ultimaFolha = folha === ordem[ordem.length - 1], noFecho = v.tudo ? ultimaFolha : at.t === 'fecho';
    const soPerg = !v.tudo && v.passo === 0;
    // R9: a parada fica lida quando o aluno chega ao fim dela (o fecho do passo a passo, ou a última folha da seção inteira)
    if (!ref && noFecho && ultimaFolha) marcaLida(b.id);
    const tit = `<div class="tit parada">${l(s('t-num', dois(n)))}${l(s('t-h2', b.titulo))}</div>`;
    // "Guarde": rótulo numa pauta e a frase na seguinte; se a folha não couber nem com o texto apertado, o rótulo entra na
    // linha da frase (a pauta em branco antes do Guarde continua: M4)
    const guarde = l(s('t-rot cor', 'Guarde'), 'gd-rot') + l(s('t-rot cor gd-in', 'Guarde') + s('t-guarde', texto(b.guarde)), 'gd');
    const cuidado = b.cuidado ? `<div class="cuid">${IC.cuidado}${l(s('t-rot err', 'Cuidado'))}<p class="l">${texto(b.cuidado)}</p></div>` : '';
    // o que preenche a folha onde sobrar lugar: a frase da parada anterior e o que é preciso saber antes, com a fórmula
    // (os dois entram pela prioridade; nenhum deles é a resposta da pergunta desta parada). M1: os dois vêm ANTES da explicação,
    // logo depois da pergunta (ou do título, na folha do exemplo); uma pauta em branco os separa do que vem depois (.sep-pre, que
    // só aparece quando algum deles entra)
    // rodada 4 (M1): na folha do exemplo, só entra o bloco que ainda não apareceu nesta parada (v.excluir, medido na folha A)
    // no passo a passo, o bloco que vai ficar em todos os passos do exemplo não aparece antes, na pergunta
    const excl = v.excluir || (ref ? [] : folha === 'B' ? vistosNaA(v.i, v.tudo) : !v.tudo && v.passo === 0 && b.exemplo ? fixosDe(v.i, 'B') : []);
    const preenche = (pAntes, pAnt, fl) => (excl.includes('anterior') ? '' : blAnterior(v.i, pAnt, pAnt + 1)) + blAntes(b, pAntes, fl || 'A');
    const sepPre = `<div class="v1 sep-pre" data-respiro></div>`;
    const palpite = (n0) => `<div class="palp-c">${IC.lapis}<textarea class="palp" id="palp" data-livre rows="${n0}" style="--n:${n0}" placeholder="Escreva o que você acha. Ninguém corrige.">${est.palpite[b.id] || ''}</textarea></div>`;
    let esq = cab(LI.capitulo, LI.titulo) + tit;
    if (folha !== 'B') {
      if (soPerg) {
        // a pergunta, o que é preciso saber antes (e a frase da parada anterior) e, por último, o palpite
        esq += `<div class="v1"></div>` + l(s('t-pergG', texto(b.pergunta)), 'perg-g') + l(s('t-sub', 'Pense um instante. A resposta vem em seguida.'), '', 'style="padding-left:20px"')
          + preenche(1, 2)
          + `<div class="v1" data-respiro></div>` + l(`<label class="t-rot" for="palp">Seu palpite (opcional)</label>`) + palpite(2);
      } else {
        // a pergunta, os blocos de antes, a explicação; no fim, o "Guarde" fecha a parada (depois dele, só o Cuidado e o palpite).
        // Na folha C (continuação), só os parágrafos que não couberam na folha A, sem a pergunta nem os blocos de antes
        const ini = folha === 'C' ? corte : 0, fim = folha === 'C' ? nTxt : Math.min(nTxt, corte);
        esq += (folha === 'A' ? l(s('', texto(b.pergunta)), 'perg') + (noFecho ? preenche(4, 5) : preenche(1, 2)) + sepPre : `<div class="v1 sep-c"></div>`)
          + `<div class="txt txt-rec" data-folga="${Math.max(1, fim - ini - 1)}">${b.texto.slice(ini, fim).map((t, k) => `<p class="l par${parNovo && at.t === 'texto' && ini + k === nTxt - 1 ? ' novo' : ''}">${texto(comMarcas(t, est.marcas[b.id]))}</p>`).join('')}</div>`;
        if (noFecho) esq += `<div class="v1" data-respiro></div>` + guarde + (cuidado ? `<div class="v1 folga" data-pri="3"></div>` + cuidado : '') + (est.palpite[b.id] ? l(s('t-peq', 'Você tinha escrito: ' + est.palpite[b.id].replace(/</g, '&lt;'))) : '');
        // nos passos do texto, o palpite continua à vista para o aluno completar, se sobrar folha (entra por último)
        if (!v.tudo && !noFecho) esq += `<div class="opc" data-resp="0" data-pri="9"><div class="v1" data-respiro></div>${l(`<label class="t-rot" for="palp">Seu palpite (opcional)</label>`)}${palpite(2)}</div>`;
      }
    } else {
      // folha do exemplo: os blocos de antes logo depois do título; o exemplo; a ficha de fórmulas desta parada (a página direita
      // está com o exemplo à mão); no fim, o Cuidado e o "Guarde", que fecha a parada (M1). Rodada 4: os pré-requisitos do exemplo
      // entram antes da ficha de fórmulas (que a página direita da folha do texto já mostrou), e a ficha só se sobrar lugar
      const ex = b.exemplo;
      esq += preenche(1, 5, 'B') + sepPre + l(s('t-rot cor', 'Exemplo resolvido'), 'ex-ini') + l(s('t-enun', texto(ex.enunciado)))
        // os passos que ainda vão ser explicados já ocupam o lugar deles, só com o número tracejado (como o exemplo à mão, na página
        // direita): a folha fica igual de um passo para o outro e nada do que já está escrito sobe ou desce (M1)
        + `<div class="v1 folga" data-pri="0" data-fixo="folga-ex"></div>` + ex.passos.map((p, k) => { const fut = k >= nEx; return `<div class="ex-passo${fut ? ' futuro' : ''}${parNovo && at.t === 'ex' && k === nEx - 1 ? ' novo' : ''}${!v.tudo && k === nEx - 1 && !noFecho ? ' vez' : ''}"${fut ? ' aria-hidden="true"' : ` data-expasso="${k}"`}>${l(s('t-exn', k + 1), 'exn')}<p class="l">${texto(p.faz)}</p></div>`; }).join('');
      // rodada 4 (A1): no fim da parada, a ficha traz junto a pauta em branco que a separa do Cuidado (ou do Guarde): ela nunca
      // termina colada no que vem depois
      if (b.formula || b.tabela) esq += `<div class="opc" data-bloco="ficha" data-pri="2"><div class="v1" data-respiro></div>${fichaForm(b)}${noFecho ? '<div class="v1 pos-ficha"></div>' : ''}</div>`;
      if (noFecho) esq += (cuidado ? `<div class="v1 folga" data-pri="3"></div>` + cuidado : '') + `<div class="v1" data-respiro></div>` + guarde;
    }
    // a página esquerda não tem pé: o número da página, "‹ Mapa" e os pontinhos saíram (R8); as abas mostram onde o aluno está
    esq += `<div class="enche"></div>`;

    // página direita: figura, ficha e ações. A 1.ª linha é a dica com "Tocar de novo" (nas duas folhas: o botão nunca fica
    // por cima da leitura da figura, A1); sem lugar para ela, a figura pequena sobe e o botão fica na 1.ª linha da leitura
    // R4: nas paradas 1 a 4 não há valor para testar; a dica diz o que ver
    let dir = `<div class="fig-c rel">${l(s('t-peq', v.i < 4 ? 'Arraste o ponto P e veja o giro.' : 'Arraste o ponto P para testar.'), 'dica-fig')}<button class="mini-bt" data-livre id="tocar">Tocar de novo</button><div id="fig"></div></div>`;
    if (folha !== 'B') {
      // a ficha de fórmulas só aparece depois da explicação inteira: na pergunta, ela seria a resposta
      const mostra = v.tudo || nTxt >= b.texto.length;
      if (mostra && (b.formula || b.tabela)) dir += `<div class="v1 folga"></div>` + fichaForm(b) + `<div class="v1"></div>`;
    } else {
      // exemplo à mão: as linhas que ainda vão ser escritas já mostram o número (tracejado) e "Resposta", como uma folha de exercício (M10)
      const ex = b.exemplo, tudoEx = nEx >= ex.passos.length;
      const comFr = /class="fr"/.test(ex.resposta), mostraResp = tudoEx && (noFecho || v.tudo);
      // a pauta em branco entre a figura e a ficha vem antes da que fica depois da ficha: o pé já reserva uma pauta em branco
      // logo abaixo dela (M12), e o "P" da figura não fica colado na borda da ficha
      dir += `<div class="v1 folga" data-pri="2"></div><aside class="ficha${comFr ? ' justa' : ''}" aria-label="Exemplo resolvido à mão" data-risca="${b.id}" data-nex="${nEx}">${IC.clipe}${l(s('t-rot cor', 'Exemplo, à mão') + (nEx ? `<button class="acao neutra" data-livre id="reescreve">Escrever de novo</button>` : ''), 'rel')}`
        + ex.passos.map((p, k) => { const rk = (RISCA[b.id] || [])[k], it = (rk && rk.itens) || [];
          // o valor novo escrito em cima ou embaixo do número riscado ocupa uma pauta a mais, acima ou abaixo da conta
          const pos = (it.some((x) => x[2] === 'cima') ? ' rv-cima' : '') + (it.some((x) => x[2] === 'baixo') ? ' rv-baixo' : '');
          return `<div class="ex-l${parNovo && k === nEx - 1 && !mostraResp ? ' novo' : ''}${k < nEx ? '' : ' futuro'}${pos}" data-exlinha="${k}">${l(s('t-exn', k + 1), 'exn')}${l(maoConta(p.conta), 'conta', k < nEx ? '' : 'aria-hidden="true"')}</div>`; }).join('')
        + l(s('t-rot', 'Resposta') + ' &nbsp;' + `<span class="resp-m"${mostraResp ? '' : ' aria-hidden="true"'}>${mao(ex.resposta)}</span>`, 'resp' + (parNovo && mostraResp ? ' novo' : '') + (mostraResp ? '' : ' futuro'))
        + `</aside><div class="v1${comFr ? ' folga" data-pri="6' : ''}"></div>`;
    }
    // um botão só para andar (R9): "Continuar" no passo a passo; no fim da parada, a próxima pelo nome; na parada 10, "Confira"
    let ac;
    if (noFecho && ultimaFolha) ac = v.i < LI.blocos.length - 1 ? `<button class="bt-ir" data-proxima>Próxima: ${n + 1}. ${LI.blocos[v.i + 1].titulo}${IC.seta}</button>` : `<button class="bt-ir" data-parado>Confira${IC.seta}</button>`;
    else if (v.tudo) ac = ordem[ordem.indexOf(folha) + 1] === 'B' ? `<button class="bt-ir" data-folha="B">Ver o exemplo${IC.seta}</button>` : `<button class="bt-ir" data-folha="C">Continuar${IC.seta}</button>`;
    else ac = `<button class="bt-ir" data-continuar>Continuar${IC.seta}</button>`;
    const link = v.tudo ? `<button class="lk" data-livre data-passoapasso>Voltar ao passo a passo</button>` : `<button class="lk" data-livre data-tudo>ver a seção inteira</button>`;
    // pé: o botão e, na pauta de baixo, o link. Junto (janela baixa, ou quando a ficha encostaria nos botões: A7, M12), o link
    // vai para o lado do botão, nas mesmas duas pautas, se couber inteiro; senão fica na pauta de baixo
    const peDir = (junto) => junto ? `<div class="acoes com-info"><div class="acoes-b" data-livre>${ac}</div><div class="ac-info">${l(link, 'rel')}</div></div>`
      : `<div class="acoes" data-livre>${ac}</div>` + l(link, 'lado-a-lado');
    dir += `<div class="enche"></div><footer class="pe">${peDir(M.baixa)}</footer>`;
    // na folha do exemplo, a figura mostra o ângulo do passo do exemplo (o último, na seção inteira: B9)
    const angEx = folha === 'B' && ANG_EX[b.id] ? ANG_EX[b.id][Math.max(0, (v.tudo ? ANG_EX[b.id].length : nEx) - 1)] : null;
    // na folha do exemplo, a figura sabe que é o exemplo (sem o arco de 1 rad: L13; o arco com o raio do exemplo: L19) e quais
    // ângulos o exemplo usa (a leitura reserva as linhas da mais comprida)
    // as folhas A e C mostram a mesma figura (a C continua a A); a leitura reserva também as linhas dos ângulos dos "mov"
    const opFig = folha === 'B' ? { exemplo: true, angs: ANG_EX[b.id] || [], raioEx: RAIO_EX[b.id] } : { angs: angsDe(b) };
    const mov = !v.tudo && at.t === 'texto' && MOV[b.id] ? MOV[b.id][at.k] : null;
    return { esq, dir, area: 'a3', abas: abasLicao(v.i), peDir, figura: { cena: b.cena, folhaB: folha === 'B', chave: v.i + (folha === 'B' ? 'B' : 'A'), angEx, op: opFig, mov } };
  }
  function tabela(t) {
    const cols = `minmax(72px,auto) repeat(${t.cab.length - 1},minmax(0,1fr))`;
    return `<div class="tab" style="--cols:${cols}"><div class="tab-lin cabz">${t.cab.map((c) => l(s('t-eti', c))).join('')}</div>${t.lin.map((r) => `<div class="tab-lin">${r.map((c, i) => (i ? l(mao(String(c))) : l(s('t-eti', c)))).join('')}</div>`).join('')}</div>`;
  }

  /* ================= MOLDE "RESPIRO" (22/12/2026): as telas do jeito novo (R11) ================= */
  const F_ = window.F, R_ = window.R;
  /* no tópico, uma linha só entre uma conta e outra (dono, 22/12/2026: "Diminua uma linha de distanciia em os numeros") */
  const V = (n = 1) => '<div class="r-v"></div>'.repeat(n), G = (c = '') => `<div class="r-v gap ${c}"></div>`;
  const K = (h, c = '') => l(s('r-k ' + c, texto(h))), A = (h, c = '') => `<p class="l r-a ${c}">${texto(h)}</p>`;
  const Mo = (h, c = '') => l(`<span class="mao r-m ${c}">${glifos(h.replace(/° /g, '°<i class="r-g"></i> ').replace(/−(?=<span class="fr)/g, '−<i class="r-g"></i>'))}</span>`, 'r-ml');
  // o nome e a conta na mesma linha, a conta sempre na mesma coluna
  const KM = (k, m, c = '') => l(`${s('r-k', k)}<span class="mao r-m ${c}">${glifos(m)}</span>`, 'r-km');
  const T_ = (h, c = '') => V() + l(s('r-t ' + c, h));
  // a caixa do mais importante; "Levar para a véspera" escrito, pequeno, no canto
  const cx = (h, lv, c = '') => `<div class="r-cx ${c}">${lv ? `<button class="r-lv" data-livre data-vespera="${lv}">${IC.levar}Levar para a véspera</button>` : ''}${V()}${h}</div>`;
  const pe = (ac) => `<div class="enche"></div><footer class="pe"><div class="acoes" data-livre>${ac}</div></footer>`;
  const fig_ = (c = '') => `<div class="fig-c rel ${c}"><button class="r-tocar" data-livre id="tocar">Tocar de novo</button><div id="fig"></div></div>`;
  const ir = (t) => `<button class="bt-ir" data-parado>${t}${IC.seta}</button>`;
  const figura = (i, cena, op, folhaB, angEx) => ({ cena, folhaB: !!folhaB, chave: 'm' + i + cena, angEx: angEx == null ? null : angEx, op: op || {}, mov: null });
  // a barra das frações, só com o que a conta usa: 1/2, 1/3 e a soma (o meio do texto no meio dos quadrinhos)
  function barraSoma(W) {
    const xb = 96, wr = 150, wb = Math.floor((W - xb - wr) / 12) * 12, cw = wb / 12, xr = xb + wb + 18, Y = (j) => 16 + 64 * j, alt = 30;
    const lin = (j, f) => Array.from({ length: 12 }, (_, k) => { const c = f(k); return `<rect class="fb-cel ${c || 'vz'}" x="${xb + k * cw + 1}" y="${Y(j)}" width="${cw - 2}" height="${alt}" rx="3"/>` + (c === 'c2' ? `<path class="fb-ris" d="M${xb + k * cw + 7} ${Y(j) + alt - 7} l${cw - 14} -${alt - 14}"/>` : ''); }).join('');
    const fra = (x, j, a, b) => { const m = Y(j) + alt / 2; return `<g data-frac><text class="fb-n g" x="${x}" y="${m - 6}">${a}</text><path class="fb-bar" d="M${x - 10} ${m}h20"/><text class="fb-n g" x="${x}" y="${m + 18}">${b}</text></g>`; };
    const mais = (x, j) => `<text class="fb-n g" x="${x}" y="${Y(j) + alt / 2 + 6}">+</text>`;
    const t = (j, h) => `<text class="fb-t" x="${xr}" y="${Y(j) + alt / 2 + 5}">${h}</text>`;
    return `<svg data-livre width="${W}" height="${PA * 6}" viewBox="0 0 ${W} ${PA * 6}" role="img" aria-label="Uma barra de 12 partes iguais: 1/2 são 6 partes, 1/3 são 4 partes e a soma são 10 partes, isto é, 5/6."><style>.fb-ris{fill:none;stroke:var(--folha);stroke-width:1.8;stroke-linecap:round;opacity:.9}.fb-n.g{font-size:17px}</style>
      ${fra(xb - 22, 0, 1, 2)}${lin(0, (k) => (k < 6 ? 'c1' : ''))}${t(0, '6 de 12 partes')}
      ${fra(xb - 22, 1, 1, 3)}${lin(1, (k) => (k < 4 ? 'c2' : ''))}${t(1, '4 de 12 partes')}
      ${fra(xb - 72, 2, 1, 2)}${mais(xb - 47, 2)}${fra(xb - 22, 2, 1, 3)}${lin(2, (k) => (k < 6 ? 'c1' : k < 10 ? 'c2' : ''))}${t(2, '10 de 12 partes')}</svg>`;
  }
  function molde() {
    const t = q.get('t') || 'topico', ch = (i) => TOP_LICAO + ':' + LI.blocos[i].id;
    if (t === 'licao') return { area: 'a3', abas: abasLicao(4), figura: figura(4, 'coordenadas', { angs: [50] }),
      esq: T_('Seno e cosseno são coordenadas') + G()
        + cx(Mo('P = (cos θ, sen θ)', 'g') + A('O cosseno vem primeiro.'), ch(4)) + G()
        + K('Cosseno: eixo deitado', 'cos') + A('É o x do ponto P.') + G()
        + K('Seno: eixo em pé', 'sen') + A('É o y do ponto P.') + '<div class="enche"></div>',
      dir: fig_() + V() + K('Por quê?') + A(`No 1.º quadrante, o raio é a hipotenusa e mede 1. O cosseno é o cateto encostado em θ dividido por ela: ${F_('x', 1)} = x. O seno é o cateto de frente para θ dividido por ela: ${F_('y', 1)} = y.`) + V() + pe(ir('Continuar')) };
    if (t === 'exemplo') { const p = (c, a) => Mo(c) + A(a);
      return { area: 'a3', abas: abasLicao(7), figura: figura(7, 'reducao', { exemplo: true, angs: [150, 210, 300], so: { 150: 'sen', 210: 'cos', 300: 'sen' } }, true, 300),
      esq: V() + l(s('r-q', 'Calcule sen 150°, cos 210° e sen 300°')) + G()
        + p(`sen 150° = sen 30° = ${F_(1, 2)}`, '2.º quadrante. Espelho: 180° − 150° = 30°. Seno positivo.') + G()
        + p(`cos 210° = −cos 30° = −${F_(R_(3), 2)}`, '3.º quadrante. Espelho: 210° − 180° = 30°. Cosseno negativo.') + G()
        + p(`sen 300° = −sen 60° = −${F_(R_(3), 2)}`, '4.º quadrante. Espelho: 360° − 300° = 60°. Seno negativo.') + '<div class="enche"></div>',
      dir: fig_('r-enx') + V() + cx(K('Cuidado: meça até o eixo deitado') + A('Até 180° ou 360°, nunca até 90° ou 270°.'), null, 'err') + V() + pe(ir('Próxima: Arcos de mais de uma volta')) }; }
    if (t === 'licao8') { const q3 = (a, b) => `${l(s('r-a', a))}${Mo(b, 'p')}`;
      return { area: 'a3', abas: abasLicao(7), figura: figura(7, 'reducao', { angs: [150, 210, 300], so: { 150: 'sen', 210: 'cos', 300: 'sen' } }),
      esq: T_('Redução ao 1.º quadrante') + G()
        + cx(l(s('r-q', 'Valor do ângulo espelho,')) + l(s('r-q', 'sinal do quadrante.')), ch(7)) + G()
        + K('1. Ache o ângulo espelho α') + A('O menor ângulo entre o raio de P e o eixo deitado, com θ de 0° a 360°.') + V() + `<div class="r-3">${q3('2.º quadrante', 'α = 180° − θ')}${q3('3.º quadrante', 'α = θ − 180°')}${q3('4.º quadrante', 'α = 360° − θ')}</div>` + G()
        + K('2. Ponha o sinal') + A('O que o seno, o cosseno ou a tangente tem no quadrante de P.') + '<div class="enche"></div>',
      dir: fig_('r-enx') + V() + K('Por que funciona') + A('P e o ponto espelho ficam às mesmas distâncias dos eixos. Só o sinal pode mudar.', 'bal') + V() + pe(ir('Continuar')) }; }
    if (t === 'abre') return { area: 'a3', abas: abasLicao(0), figura: figura(0, 'giro', { angs: [0, 150] }),
      esq: T_('Por que existe o ciclo') + G()
        + cx(l(s('r-q', 'No triângulo retângulo, o ângulo')) + l(s('r-q', 'vai só até 90°. Como existe')) + l(s('r-q', 'sen 150°?'))) + G()
        + l(`<label class="r-k" for="palp">O que você acha?</label>`) + `<div class="palp-c">${IC.lapis}<textarea class="palp" id="palp" data-livre rows="6" style="--n:6" placeholder="Escreva se quiser."></textarea></div>` + '<div class="enche"></div>',
      dir: V(3) + fig_() + V() + pe(ir('Ver a resposta')) };
    if (t === 'mapa') { const vez = 4, A2 = [0, 1, 2, 3, 4, 5].map((k) => LI.antes[k]);
      const nos = LI.blocos.map((b, i) => `${i === vez ? V() : ''}<a class="no${i < vez ? ' ok' : ''}${i === vez ? ' vez' : ''}" href="#" style="--bx:0px"><i class="bola"></i>${l(s('t-non', i + 1))}${l(s(i === vez ? 'r-k' : 't-nom', b.titulo), 'sem-quebra')}${l('')}</a>${i === vez ? A(b.pergunta, 'rec') + V() : ''}`).join('');
      return { area: 'a3', abas: abasLicao('mapa'), figura: figura(20, 'mapa', { angs: [50] }),
      esq: T_('Ciclo trigonométrico e arcos') + G() + `<nav class="cam r-cam" aria-label="As paradas do capítulo">${nos}</nav>` + pe(ir('Continuar na parada 5')),
      dir: `<div class="fig-c rel r-semleg"><div id="fig"></div></div>` + cx(l(s('r-q m', 'Seno e cosseno de qualquer ângulo,')) + l(s('r-q m', 'em uma circunferência de raio 1'))) + V()
        + l(s('r-s', 'Antes, você precisa saber')) + `<div class="r-2">${A2.map((x) => l(`<a href="#" class="r-lk" data-parado>${x.titulo}</a>`)).join('')}</div>` + V()
        + `<div class="enche"></div><footer class="pe"><div class="acoes" data-livre><button class="bt-2 r-op" data-parado>${IC.duvida}Errei uma questão: o que rever?</button></div></footer>` }; }
    const T = D.topico, X = window.LICAO_ICO;
    return { area: 'a1', abas: T.vizinhos.map((x, i) => ({ rot: i + 1, dica: x.titulo, atual: x.id === T.id, parado: x.id !== T.id })),
      esq: T_('Frações e decimais', 'mm') + G('um')
        + cx(V() + KM('Somar', `${F_('a', 'b')} + ${F_('c', 'd')} = ${F_('ad + bc', 'bd')}`, 'gg') + A('O denominador bd sempre serve. Com o MMC, ele pode ficar menor.'), T.id) + G('um')
        + KM('Multiplicar', `${F_('a', 'b')} · ${F_('c', 'd')} = ${F_('ac', 'bd')}`) + A('Numerador com numerador, denominador com denominador.') + V()
        + KM('Dividir', `${F_('a', 'b')} ÷ ${F_('c', 'd')} = ${F_('a', 'b')} · ${F_('d', 'c')}`) + A('Repita a primeira e multiplique pelo inverso da segunda.') + '<div class="enche"></div>',
      dir: `<div class="figura" id="figSoma" style="height:${PA * 6}px"></div>`
        + cx(K('Cuidado: não some denominadores') + V() + Mo(`${F_(1, 2)} + ${F_(1, 3)} ≠ ${F_(2, 5)}`) + A(`O certo é ${F_(5, 6)}, as 10 de 12 partes da figura.`), null, 'err') + G()
        + `<div class="r-22"><div>${K('Dízima vira fração')}${V()}${Mo(`0,<span class="sobre">3</span> = ${F_(1, 3)}`)}</div><div>${K('O mesmo número')}${V()}${Mo(`${F_(1, 4)} = 0,25 = 25%`)}</div></div>` + V()
        + pe(ir('Próximo: Potências e radicais')) };
  }

  /* ---------------- montagem ---------------- */
  function argolas(m) {
    const ys = [m.y0 + PA * 2 + 16.5, m.y0 + PA * ((m.K - 1) / 2) + 16.5, m.y0 + PA * (m.K - 3) + 16.5];
    return `<svg class="argolas" viewBox="0 0 72 ${m.H}" aria-hidden="true">${ys.map((y) => `<circle class="ag-furo" cx="12" cy="${y}" r="8.5"/><circle class="ag-furo" cx="60" cy="${y}" r="8.5"/>
      <path class="ag-c c4" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c2" d="M12 ${y + 1}Q36 ${y - 19} 60 ${y + 1}"/><path class="ag-c c3" d="M13 ${y + 3}Q36 ${y - 16.6} 59 ${y + 3}"/><path class="ag-c c1" d="M18 ${y - 4.2}Q36 ${y - 19.6} 54 ${y - 4.2}"/>`).join('')}</svg>`;
  }
  function render() {
    const m = medidas(); M = m; const t = molde();
    topo();
    const abas = t.abas.map((a) => a.sep ? '<span class="div-sep"></span>' : `<button class="div${a.txt ? ' txt' : ''}${a.ok ? ' ok' : ''}" ${a.atual ? 'aria-current="true"' : ''} ${a.ir !== undefined ? `data-ir="${a.ir}"` : a.vesp ? 'data-abrevesp' : 'data-parado'} aria-label="${a.dica ? a.rot + '. ' + a.dica : a.rot}${a.ok ? ', lida' : ''}"><span>${a.rot}</span>${a.dica ? `<span class="dica">${a.dica}</span>` : ''}</button>`).join('');
    $('#mesa').innerHTML = `<div class="fich${m.estreito ? ' estreito' : ''}${m.baixa ? ' baixa' : ''}" style="--H:${m.H}px;--Wf:${m.Wf}px;--top:${m.top}px;--y0:${m.y0}px"><div class="capa"></div><div class="pilha"></div>
      <nav class="divs ${t.area}" aria-label="${v.tela === 'topico' ? 'Tópicos do capítulo' : 'Paradas do capítulo'}">${abas}</nav>
      ${pagina('esq', t.esq)}<i class="fio"></i>${pagina('dir', t.dir)}${argolas(m)}</div>`;
    const raiz = $('.fich'); arremata(raiz);
    // pé "junto" (janela baixa): o link fica ao lado dos botões só se couber inteiro; senão desce para a pauta de baixo
    $$('.folha', raiz).forEach((f) => { const pe = $('.pe', f); if (!pe || !$('.acoes.com-info', pe)) return; if (cabeJunto(pe)) f.classList.add('pe-junto'); else if (t.peDir) { pe.innerHTML = t.peDir(false); f.classList.add('pe-separado'); } });
    // pontos do tópico: o que termina numa linha só de denominador já tem o seu respiro (M5)
    $$('.pts .pt', raiz).forEach((li) => { const r = li.getBoundingClientRect(); let fim = r.top; const tw = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); let no;
      while ((no = tw.nextNode())) { if (!no.nodeValue.trim() || no.parentElement.closest('[data-frac],.t-ptn')) continue; const rg = document.createRange(); rg.selectNodeContents(no); for (const q of rg.getClientRects()) if (q.width) fim = Math.max(fim, q.bottom); }
      li.classList.toggle('den', Math.ceil((fim - r.top - 1) / PA) < Math.round(r.height / PA)); });
    const pts = $('.pts', raiz); if (pts) { const ant = $$('.pt', pts).slice(0, -1), nd = ant.filter((li) => !li.classList.contains('den')).length; pts.dataset.folga1 = nd; pts.dataset.folga2 = 2 * nd + (ant.length - nd); }
    // figura do tópico
    const fb = $('#figBarra'); if (fb) { fb.innerHTML = barraFracoes(fb.clientWidth); const ts = $$('text.fb-t', fb), ult = ts[ts.length - 1], g = fb.querySelector('svg > g:last-of-type'); if (ult && g) { const dx = ult.getComputedTextLength() + 12 - 124; g.setAttribute('transform', `translate(${Math.round(dx)} 0)`); } }
    // passo a passo: os blocos de antes da explicação são os mesmos em todos os passos de uma folha (os que cabem no passo mais
    // cheio dela). Assim, quando um parágrafo novo entra, o texto que já estava na folha não pula para cima (M1)
    if (false) { const fx = fixosDe(v.i, v.folha); $('.folha.esq .cont', raiz).dataset.fixa = fx.join(','); }
    // folgas: usa as linhas que sobram, sempre em pautas inteiras
    const mostrados = new Set(); $$('.folha', raiz).forEach((f) => folga(f, t, mostrados));
    // B4: a fórmula da ficha não passa por baixo de "Levar para a véspera". Se a letra chega a menos de 12px do botão, ela se centra
    // no espaço à esquerda dele; se nem assim couber, encosta à esquerda (a fórmula continua na mesma pauta)
    $$('.ficha', raiz).forEach((fi) => { const bt = $('.acao', fi), ff = $('.f-form', fi), mm = ff && $('.mao', ff); if (!bt || !mm || !ff.offsetParent) return;
      const B = bt.getBoundingClientRect(), r = mm.getBoundingClientRect(); if (r.right < B.left - 12) return;
      const F = ff.getBoundingClientRect(); if (r.width <= B.left - 12 - F.left) ff.style.paddingRight = Math.ceil(F.right - B.left + 12) + 'px'; else ff.style.textAlign = 'left'; });
    // mapa na janela baixa: a explicação de "Errei uma questão" só fica na linha se couber inteira; senão vira dica do botão
    const ex = $('.errei-l .el-ex', raiz); if (ex && ex.scrollWidth > ex.clientWidth + 1) { ex.classList.add('fora'); $('.errei-l button', raiz).title = ex.textContent.trim(); }
    // o que sobra vira espaço entre as ideias, sempre igual em todas elas
    $$('.folha', raiz).forEach((f) => { const en = $('.enche', f), gs = $$('.gap', f); if (!en || !gs.length) return; const mx = $('.gap.um', f) ? 1 : 2; for (let v2 = 0; v2 < mx; v2++) { if (en.getBoundingClientRect().height < 32 * (gs.length + .5)) return; gs.forEach((g) => { g.style.height = g.offsetHeight + 32 + 'px'; }); } });
    const fs2 = $('#figSoma'); if (fs2) fs2.innerHTML = barraSoma(fs2.clientWidth);
    // caminho do mapa: uma linha em zigue-zague por trás das bolas; o trecho já feito vai na cor da matéria
    const cam = $('#camSvg'); if (cam) { const nos = $$('.cam .no'), c = nos.map((no) => [parseFloat(no.style.getPropertyValue('--bx')) + 15, no.offsetTop + 17]); let d = '';
      nos.forEach((no, i) => { if (i) d += `<path class="${nos[i - 1].classList.contains('ok') && (no.classList.contains('ok') || no.classList.contains('vez')) ? 'ok' : ''}" d="M${c[i - 1][0]} ${c[i - 1][1]}L${c[i][0]} ${c[i][1]}"/>`; }); cam.innerHTML = d; }
    $$('.rola', raiz).forEach((r) => { const f = r.parentElement, pe = $('.pe', r); f.classList.toggle('rolando', r.scrollHeight > r.clientHeight + 1); r.tabIndex = r.scrollHeight > r.clientHeight + 1 ? 0 : -1; if (pe) f.style.setProperty('--pe-h', pe.offsetHeight + 'px'); const ve = () => f.classList.toggle('tem-mais', r.scrollHeight - r.clientHeight - r.scrollTop > 6); let tp = 0; r.addEventListener('scroll', () => { ve(); clearTimeout(tp); tp = setTimeout(() => { const alvo = Math.min(r.scrollHeight - r.clientHeight, Math.round(r.scrollTop / PA) * PA); if (Math.abs(alvo - r.scrollTop) > .5) r.scrollTo({ top: alvo, behavior: reduz() ? 'auto' : 'smooth' }); }, 140); }, { passive: true }); ve(); });
    primeira = false; parNovo = false;
  }
  // rodada 4 (M1 e B1): os blocos de apoio ("Da parada anterior" e "Antes você precisa saber") são escolhidos pela parada, não pela
  // folha. Uma folha da parada é montada escondida, as linhas são distribuídas e ficam anotados os blocos que ficaram à vista.
  // Guardado por parada, passo, folha, tamanho da janela e palpite
  const cacheVistos = new Map();
  function vistos(i, ref) {
    const pp = est.palpite[LI.blocos[i].id] || '', chave = JSON.stringify([i, ref, innerWidth, innerHeight, Math.ceil(pp.length / 40)]);
    if (cacheVistos.has(chave)) return cacheVistos.get(chave);
    const m = M, caixa = document.createElement('div'); caixa.className = `fich${m.estreito ? ' estreito' : ''}${m.baixa ? ' baixa' : ''}`;
    caixa.style.cssText = `--H:${m.H}px;--Wf:${m.Wf}px;--top:${m.top}px;--y0:${m.y0}px;visibility:hidden`; caixa.setAttribute('aria-hidden', 'true'); $('#mesa').appendChild(caixa);
    const tr = telaParada({ tela: 'parada', i, ...ref }, true); caixa.innerHTML = pagina('esq', tr.esq);
    const f = caixa.firstElementChild; arremata(f); folga(f, tr, new Set());
    const vis = (x) => { for (let e = x; e && e !== f; e = e.parentElement) if (e.style && e.style.display === 'none') return false; return true; };
    const lista = [...$$('.opc[data-bloco]', f).filter(vis).map((x) => x.dataset.bloco), ...$$('.folga[data-fixo]', f).filter((x) => x.style.display !== 'none').map((x) => x.dataset.fixo)];
    caixa.remove(); cacheVistos.set(chave, lista); return lista;
  }
  // o último passo de uma folha, o mais cheio: o fim da parada, quando ele cai nesta folha (B1: no fim, o texto não anda)
  const ultPasso = (b, fol) => { let u = -1; roteiro(b).forEach((x, k) => { if (x.f === fol && k > 0) u = k; }); return u; };
  // no passo a passo, os blocos de uma folha são os mesmos em todos os passos dela: os que cabem no passo mais cheio. Na folha
  // do exemplo, só os que a parada ainda não mostrou (M1)
  function fixosDe(i, fol) {
    const b = LI.blocos[i], u = ultPasso(b, fol); if (u < 0) return [];
    return vistos(i, { passo: u, tudo: false, folha: fol, excluir: fol === 'B' ? vistosNaA(i, false) : [] });
  }
  // o que a parada já mostrou na folha A, e por isso não volta na folha do exemplo: na seção inteira, a folha A; no passo a passo,
  // os blocos dos passos do texto (o que fica na folha do exemplo sai da pergunta: ver telaParada)
  function vistosNaA(i, tudo) {
    return tudo ? vistos(i, { passo: 0, tudo: true, folha: 'A', excluir: [] }) : fixosDe(i, 'A');
  }
  // rodada 3: onde a explicação se divide entre a folha A e a folha C. Se a seção inteira cabe na folha A (com o texto apertado,
  // se preciso), não se divide. Senão, cada divisão possível é montada escondida e as duas folhas são medidas. Guardado por
  // parada, tamanho da janela e palpite
  const cacheCorte = new Map();
  function corteDe(i) {
    const b = LI.blocos[i], nT = b.texto.length, pp = est.palpite[b.id] || '', chave = [i, innerWidth, innerHeight, Math.ceil(pp.length / 40)].join('|');
    if (cacheCorte.has(chave)) return cacheCorte.get(chave);
    const m = M, caixa = document.createElement('div'); caixa.className = `fich${m.estreito ? ' estreito' : ''}${m.baixa ? ' baixa' : ''}`;
    caixa.style.cssText = `--H:${m.H}px;--Wf:${m.Wf}px;--top:${m.top}px;--y0:${m.y0}px;visibility:hidden`; caixa.setAttribute('aria-hidden', 'true'); $('#mesa').appendChild(caixa);
    const prova = (folha, k) => { const tr = telaParada({ tela: 'parada', i, passo: 0, tudo: true, folha, corte: k }, true); caixa.innerHTML = pagina('esq', tr.esq);
      const f = caixa.firstElementChild; arremata(f); folga(f, tr, new Set()); const rola = $('.rola', f), cont = $('.cont', f);
      return { cabe: rola.scrollHeight <= rola.clientHeight + 1, aperta: [1, 2, 3].filter((x) => cont.classList.contains('aperta' + x)).length + (cont.classList.contains('guarde-junto') ? 1 : 0), sobra: Math.floor(($('.enche', cont).getBoundingClientRect().height + .5) / PA), topo: $('.sep-c', cont) ? Math.round($('.sep-c', cont).offsetHeight / PA) : 0 }; };
    let k = nT;
    // o texto da lição tem prioridade sobre os blocos de apoio (os blocos de antes só enchem o que sobrar na folha A). Das divisões
    // em que as duas folhas cabem inteiras, fica a sem texto apertado, sem mais de 4 pautas vazias no fim e sem uma faixa em branco
    // entre o título e o texto da folha C (sinal de que a C ficou com pouco texto); no empate, a que deixa mais texto na folha A
    if (!prova('A', nT).cabe) { let melhor = null;
      for (let j = nT - 1; j >= 1; j--) { const a = prova('A', j), c = prova('C', j); if (!a.cabe || !c.cabe) continue;
        const nota = (a.aperta + c.aperta) * 100 + (Math.max(a.sobra, c.sobra) > 4 ? 50 : 0) + Math.max(0, c.topo - 1) * 5 + (nT - j); if (!melhor || nota < melhor.nota) melhor = { j, nota }; }
      if (melhor) k = melhor.j; }
    caixa.remove(); cacheCorte.set(chave, k); return k;
  }
  // o link cabe ao lado dos botões? (nada cortado: o botão e o link inteiros, na mesma linha)
  function cabeJunto(pe) { const i = $('.ac-info', pe), b = $('.acoes-b', pe), lk = i && i.firstElementChild; if (!lk) return true; return b.scrollWidth <= b.clientWidth + .5 && lk.scrollWidth <= i.clientWidth + .5 && i.clientWidth > 0; }
  // distribui as linhas que sobram, sempre em pautas inteiras. Ordem: a figura do ciclo cresce o que der; abre-se o espaço entre
  // parágrafos ou pontos ([data-folga]); entram os blocos opcionais (.opc) que couberem, pela prioridade (um bloco em cadeia que não
  // cabe leva junto os seguintes: A6); fica uma pauta em branco antes do pé; por fim, as linhas em branco (.folga), pela prioridade
  function folga(f, t, mostrados) {
    const cont = $('.cont', f), enche = $('.enche', cont), rola = cont.parentElement; if (!enche) return;
    const sobra = () => (rola.scrollHeight > rola.clientHeight + 1 ? -1 : Math.floor((enche.getBoundingClientRect().height + .5) / PA));
    const pri = (e) => +(e.dataset.pri || 5), porPri = (a, b) => pri(a) - pri(b);
    const figEl = $('#fig', cont);
    $$('.folga,.opc,.sep-pre', cont).forEach((e) => { e.style.display = 'none'; });
    // rodada 5: o bloco de antes que é obrigatório (parada 7) fica sempre, com a pauta em branco que o separa do texto
    if ($('.pre[data-obrig]', cont) && $('.sep-pre', cont)) $('.sep-pre', cont).style.display = '';
    // uma ficha nunca termina colada no pé (M12). Se a parte fixa da folha termina numa ficha, a figura e os blocos opcionais só
    // crescem ou entram se ainda sobrar a pauta em branco antes do pé
    const ehCaixa = (e) => !!e && (e.matches('.ficha') || (!!e.lastElementChild && e.lastElementChild.matches('.ficha')));
    let fixo = enche.previousElementSibling; while (fixo && fixo.matches('.opc,.folga')) fixo = fixo.previousElementSibling;
    const fimCaixa = ehCaixa(fixo), minimo = fimCaixa ? 1 : 0;
    if (figEl) {
      const info = t.figura, dica = $('.dica-fig', cont);
      if (fig) fig.para(); figEl.innerHTML = ''; figEl.className = ''; if (dica) dica.style.display = '';
      const nf = $$('.folga', cont).length;
      // da maior para a menor: grande com a leitura embaixo (n de 6 a 3); pequena com a leitura ao lado (n 3 ou 2); pequena sem a
      // dica (o botão vai para a 1.ª linha da leitura). Cada opção é montada e medida (a leitura pode quebrar em mais linhas)
      const ops = [6, 5, 4, 3].map((k) => ({ n: k, lado: false })).concat([3, 2].map((k) => ({ n: k, lado: true })), [3, 2].map((k) => ({ n: k, lado: true, semDica: true })));
      const mede = (o) => { if (dica) dica.style.display = o.semDica ? 'none' : ''; Ciclo.cria(figEl, { ...info.op, n: o.n, lado: o.lado, semDica: o.semDica, cena: info.cena, ang: 0, largura: figEl.clientWidth }); return sobra(); };
      // primeiro a maior que ainda deixa as linhas em branco (.folga) da folha; se nenhuma deixar, a maior que ainda deixa uma
      // pauta em branco antes dos botões (a ficha não encosta neles: M12); por fim, a maior que cabe
      let cabe = ops.find((o) => mede(o) >= Math.max(nf, minimo)) || ops.find((o) => mede(o) >= minimo);
      // nem a figura pequena deixa a pauta em branco entre a ficha e os botões: o pé fica junto (o link ao lado dos botões, como
      // na janela baixa, se couber inteiro) e a figura é escolhida de novo (parada 10, folha do exemplo, em 1280×800: M12)
      if (!cabe && t.peDir && !f.classList.contains('pe-junto') && !f.classList.contains('pe-separado')) { const pe = $('.pe', cont); pe.innerHTML = t.peDir(true);
        if (cabeJunto(pe)) { f.classList.add('pe-junto'); return folga(f, t, mostrados); } pe.innerHTML = t.peDir(false); f.classList.add('pe-separado'); }
      // janela baixa, folha do exemplo: se nem a figura pequena cabe junto com a ficha e a pauta em branco antes do pé (parada 10;
      // rodada 4, M3: também a parada 8, com o pé em duas linhas), a figura sai desta folha (ela está na folha do texto da mesma
      // parada) e o exemplo fica inteiro, com a resposta à vista, longe dos botões (M13)
      if (!cabe && M.baixa && info.folhaB && $('.ficha', cont)) {
        if (fig) fig.para(); fig = null; figChave = '';
        const fc = figEl.closest('.fig-c'), depois = fc.nextElementSibling; fc.remove();
        if (depois && depois.classList.contains('v1')) { depois.classList.remove('folga'); depois.style.display = ''; } // a linha do clipe
        return folga(f, { ...t, figura: null }, mostrados);
      }
      if (!cabe) cabe = ops.find((o) => mede(o) >= 0);
      let esc = cabe || ops[ops.length - 1];
      if (dica) dica.style.display = esc.semDica ? 'none' : '';
      const nova = figChave !== info.chave, velho = fig, ang0 = velho ? velho.valor() : null, pend = !nova && velho ? velho.pendente() : [];
      let ang = nova ? null : ang0; if (nova && info.angEx != null) ang = ang0 != null && !reduz() ? ang0 : info.angEx;
      fig = Ciclo.cria(figEl, { ...info.op, n: esc.n, lado: esc.lado, semDica: esc.semDica, cena: info.cena, ang: ang != null ? ang : undefined, largura: figEl.clientWidth });
      // figura nova: toca a cena (na folha do exemplo, vai ao ângulo do exemplo); figura refeita: continua o que faltava (M2)
      if (nova) { figChave = info.chave; if (info.angEx != null) { if (ang !== info.angEx) fig.angulo(info.angEx, 900); } else if (info.mov) fig.toca(info.mov); else if (!reduz()) fig.cena(info.cena); }
      else if (pend.length) fig.toca(pend);
    }
    for (let k = 1; k <= 3 && rola.scrollHeight > rola.clientHeight + 1; k++) { cont.classList.remove('aperta' + (k - 1)); cont.classList.add('aperta' + k); }
    if (rola.scrollHeight > rola.clientHeight + 1 && $('.gd-rot', cont)) cont.classList.add('guarde-junto');
    const lista = $$('.folga', cont).sort(porPri), grupo = $('[data-folga]', cont);
    // a pauta em branco antes do pé fica reservada, a não ser que o último ponto já termine numa linha só de denominador
    const respiroNatural = grupo && grupo.nextElementSibling === enche && grupo.lastElementChild && grupo.lastElementChild.classList.contains('den');
    if (grupo) { const tudo = +grupo.dataset.folga, parte = +(grupo.dataset.folga1 || 0), livre = sobra() - (respiroNatural ? 0 : 1);
      // pontos do tópico: uma pauta em branco depois de cada ponto que não termina em denominador (n1), para o ritmo ser
      // igual; parágrafos: uma pauta entre eles (txt-solto), ou o recuo de caderno quando falta folha
      // (com mais folha, duas pautas entre os pontos, contando a do denominador: n2)
      if (grupo.classList.contains('pts')) { if (livre >= +grupo.dataset.folga2) grupo.classList.add('n2'); else if (livre >= parte) grupo.classList.add('n1'); } }
    const caiu = new Set();
    // os blocos de antes da explicação (.pre) trazem junto a pauta em branco que os separa do texto (.sep-pre), uma só para todos
    const sep = $('.sep-pre', cont), algumPre = () => $$('.opc.pre, .pre[data-obrig]', cont).some((x) => x.style.display !== 'none');
    const fixa = cont.dataset.fixa != null ? cont.dataset.fixa.split(',') : null;
    for (const e of $$('.opc', cont).sort(porPri)) { if (e.dataset.cadeia && caiu.has(e.dataset.cadeia)) continue; if (fixa && e.closest('.pre') && e.dataset.bloco && !fixa.includes(e.dataset.bloco)) continue; e.style.display = '';
      const comSep = sep && e.classList.contains('pre') && sep.style.display === 'none'; if (comSep) sep.style.display = '';
      if (sobra() < Math.max(+(e.dataset.resp || 0), minimo)) { e.style.display = 'none'; if (comSep && !algumPre()) sep.style.display = 'none'; if (e.dataset.cadeia) caiu.add(e.dataset.cadeia); continue; } if (e.dataset.nome) mostrados.add(e.dataset.nome); }
    // rodada 4: a pauta em branco entre os parágrafos só depois dos blocos de apoio (os pré-requisitos da parada entram antes;
    // sem lugar, os parágrafos ficam com o recuo de caderno)
    if (grupo && !grupo.classList.contains('pts') && sobra() - 1 >= +grupo.dataset.folga) { grupo.classList.remove('txt-rec'); grupo.classList.add('txt-solto', 'n2'); }
    let antes = enche.previousElementSibling; while (antes && antes.style.display === 'none') antes = antes.previousElementSibling;
    // sem pauta livre, a pauta em branco que abre o último bloco passa para baixo da caixa; acima dela fica o texto, que a
    // etiqueta da caixa já afasta. Não vale se acima vier outra caixa
    if (ehCaixa(antes) && sobra() < 1 && antes.classList.contains('opc') && antes.firstElementChild && antes.firstElementChild.classList.contains('v1')) {
      let acima = antes.previousElementSibling; while (acima && acima.style.display === 'none') acima = acima.previousElementSibling;
      if (!ehCaixa(acima)) antes.appendChild(antes.firstElementChild);
    }
    const jaTemRespiro = antes && (antes.classList.contains('v1') || (antes.lastElementChild && antes.lastElementChild.classList.contains('v1')) || respiroNatural);
    // mapa: a borda de baixo da ficha entra 12px na pauta em branco que vem depois dela; fica mais uma pauta inteira em branco
    // antes do pé (B3: a ficha não chega perto de "Errei uma questão")
    let livre = sobra() - (jaTemRespiro ? 0 : 1) - (antes && antes.hasAttribute('data-pe-inteiro') ? 1 : 0);
    // as pautas em branco de um par (data-par: as duas da ficha do capítulo) entram juntas, ou nenhuma entra (M2)
    for (const e of [...lista.filter((x) => !x.closest('.ficha')), ...lista.filter((x) => x.closest('.ficha'))]) { if (livre <= 0) break;
      // no passo a passo, a pauta em branco acima do exemplo é a do passo mais cheio (o exemplo não sobe no fim: B1)
      if (fixa && e.dataset.fixo && !fixa.includes(e.dataset.fixo)) continue;
      if (e.dataset.par) { const par = lista.filter((x) => x.dataset.par === e.dataset.par); if (par[0] !== e || livre < par.length) continue; par.forEach((x) => { x.style.display = ''; }); livre -= par.length; continue; }
      e.style.display = ''; livre--; }
    // o palpite ganha linhas para escrever: 3 quando sobram duas pautas; na pergunta da parada, até 4
    const palp = $('.palp', cont); if (palp && livre >= 2 && palp.offsetParent) { const nl = livre >= 4 && !palp.closest('.opc') ? 4 : 3; palp.style.setProperty('--n', nl); palp.rows = nl; }
    // no passo a passo, os primeiros parágrafos deixam mais folha livre que o último (os blocos de antes são os mesmos em todos
    // os passos): o palpite, logo abaixo do texto, ganha mais linhas para escrever, até 6, antes de as pautas em branco crescerem
    if (fixa && palp && palp.offsetParent && palp.closest('.opc')) { let nl = palp.rows; while (sobra() > 4 && nl < 6) { nl++; palp.style.setProperty('--n', nl); palp.rows = nl; } }
    // página do texto (sem figura nem pé): o que ainda sobra não fica numa faixa vazia só, no fim da folha. As pautas em branco
    // entre os grupos (antes do palpite, do Guarde e de cada bloco que enche a folha: data-respiro) ganham mais uma, uma de cada
    // vez, a menor primeiro, até o fim da folha ter no máximo 4 pautas vazias (R3: nunca mais de 5 seguidas). Nenhuma passa
    // de 4 pautas; se todas chegarem lá, as outras pautas em branco também crescem
    if (!figEl && !$('.pe', cont)) {
      // no passo a passo (folha com blocos fixos), as pautas em branco acima da explicação não crescem: o texto começa sempre na
      // mesma linha, de um passo para o outro (M1)
      // rodada 4 (B1): nem as que ficam acima do começo do exemplo; a folha que sobra vai para baixo dele (a ficha da parada desce),
      // e no fim da parada o exemplo não sobe
      const inicio = $('.txt', cont) || $('.ex-passo', cont), acima = (e) => !!inicio && !!(inicio.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
      const vis = (e) => e.offsetParent && e.offsetHeight && !e.closest('.ficha') && !(fixa && (e.closest('.opc.pre, .sep-pre, .sep-c') || acima(e)));
      const grupos = [$$('.v1[data-respiro]', cont).filter(vis), $$('.v1', cont).filter((e) => vis(e) && !e.hasAttribute('data-respiro'))];
      // rodada 5: no passo a passo (o começo da explicação não anda), uma pauta em branco abaixo dele pode chegar a 5, para o fim da
      // folha não ficar com mais vazio que isso (folha C da parada 7, no fim, em 1280)
      const teto = fixa ? 5 : 4;
      for (let k = 0; sobra() > 4 && k < 60; k++) {
        const e = grupos.map((g) => g.filter((x) => x.offsetHeight < 4 * PA).sort((a, b) => a.offsetHeight - b.offsetHeight)[0]).find(Boolean)
          || (teto > 4 && grupos.map((g) => g.filter((x) => x.offsetHeight < teto * PA).sort((a, b) => a.offsetHeight - b.offsetHeight)[0]).find(Boolean));
        if (!e) break; e.style.height = (e.offsetHeight + PA) + 'px';
      }
      // a regra do vazio vale mais (nunca mais de 5 pautas vazias seguidas): nos passos do exemplo antes do fim da parada, que
      // ainda não têm o "Cuidado" nem o "Guarde", as pautas acima do começo crescem só o que falta para isso. No fim, o exemplo
      // sobe só essas pautas
      // o passo do exemplo que ainda vai ser explicado guarda o lugar do texto dele, escondido: se ele é o último da folha, as
      // linhas escondidas dele (todas menos a do número) somam ao vazio do fim
      const ocultoFim = () => {
        const u = $$('.ex-passo', cont).filter((x) => x.offsetParent).pop(); if (!u || !u.classList.contains('futuro')) return 0;
        const ub = u.getBoundingClientRect().bottom, tw = document.createTreeWalker(cont, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { const pai = n.parentElement; if (!n.nodeValue.trim() || !pai || u.contains(pai) || !pai.offsetParent || getComputedStyle(pai).visibility === 'hidden') continue;
          if (pai.getBoundingClientRect().top > ub - 2) return 0; }
        return Math.max(0, Math.round(u.getBoundingClientRect().height / PA) - 1);
      };
      // (rodada 5: só na folha do exemplo; na do texto, o começo da explicação não anda)
      if (fixa && $('.ex-passo', cont) && sobra() + ocultoFim() > 4) {
        // primeiro entra uma pauta em branco que tinha ficado de fora; depois as que estão à vista crescem, uma de cada vez
        for (const e of $$('.v1.folga', cont).filter((x) => x.style.display === 'none' && !x.dataset.par && !x.closest('.ficha') && acima(x) && (!x.parentElement.closest('.opc') || x.parentElement.closest('.opc').style.display !== 'none'))) {
          if (sobra() + ocultoFim() <= 4) break; e.style.display = ''; if (sobra() < 0) e.style.display = 'none';
        }
        const g2 = $$('.v1', cont).filter((e) => e.offsetParent && e.offsetHeight && !e.closest('.ficha') && acima(e));
        for (let k = 0; sobra() + ocultoFim() > 4 && k < 60; k++) {
          const e = g2.filter((x) => x.offsetHeight < 4 * PA).sort((a, b) => a.offsetHeight - b.offsetHeight)[0];
          if (!e) break; e.style.height = (e.offsetHeight + PA) + 'px';
        }
      }
    }
  }

  /* ---------------- ações ---------------- */
  let tTor = 0; function torrada(msg) { const e = $('#torrada'); e.textContent = msg; e.classList.add('on'); clearTimeout(tTor); tTor = setTimeout(() => e.classList.remove('on'), 2200); }
  function levar(bt) {
    const c = bt.dataset.vespera, i = est.vespera.indexOf(c), ficha = bt.closest('.ficha'), entra = i < 0;
    if (entra) est.vespera.push(c); else est.vespera.splice(i, 1); salva();
    bt.setAttribute('aria-pressed', String(entra)); bt.innerHTML = entra ? IC.certo + 'Na véspera' : IC.levar + 'Levar para a véspera'; ficha.classList.toggle('levada', entra);
    const cont = $('#btVesp b'), fim = () => { topo(); const b = $('#btVesp b'); b.classList.add('pula'); };
    if (entra && !reduz()) {
      ficha.classList.remove('vai'); void ficha.offsetWidth; ficha.classList.add('vai');
      const a = ficha.getBoundingClientRect(), z = cont.getBoundingClientRect(), g = document.createElement('div'); g.className = 'voa';
      g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;transform-origin:0 0`; document.body.appendChild(g);
      requestAnimationFrame(() => { g.style.transform = `translate(${z.left - a.left}px,${z.top - a.top}px) scale(${z.width / a.width},${z.height / a.height})`; g.style.opacity = '.2'; });
      setTimeout(() => { g.remove(); fim(); }, 620);
    } else fim();
    torrada(entra ? 'A ficha foi para a Folha de véspera.' : 'A ficha saiu da Folha de véspera.');
  }
  // a data da última leitura continua guardada (não aparece na folha: R8)
  function marcaRevisado(chave) { est.revisado[chave] = dataBR(HOJE); }
  // R9: a parada fica lida quando o aluno chega ao fim dela; nada se pergunta
  function marcaLida(id) { if (est.lida[id]) return; est.lida[id] = dataBR(HOJE); marcaRevisado(TOP_LICAO); salva(); }
  // no fim da parada, o botão leva à próxima; na parada 10, o Confira (parado neste protótipo)
  function proxima() { guardaPalpite(); if (v.i < LI.blocos.length - 1) vai({ tela: 'parada', i: v.i + 1, passo: 0, tudo: false }); else torrada('Esta parte fica parada neste exemplo.'); }
  function continuar() { if (v.tela !== 'parada' || v.tudo) return; const b = LI.blocos[v.i], r = roteiro(b); if (v.passo >= r.length - 1) return proxima(); guardaPalpite(); parNovo = true; vai({ ...v, passo: v.passo + 1 }, r[v.passo + 1].f === r[v.passo].f); const ex = r[v.passo]; if (ex.t === 'ex' && fig && ANG_EX[b.id]) fig.angulo(ANG_EX[b.id][ex.k], 700);
    else if (ex.t === 'texto' && fig && MOV[b.id] && MOV[b.id][ex.k]) fig.toca(MOV[b.id][ex.k]); }
  function voltar() { if (v.tela !== 'parada' || v.tudo || v.passo === 0) return; const r = roteiro(LI.blocos[v.i]); vai({ ...v, passo: v.passo - 1 }, r[v.passo - 1].f === r[v.passo].f); }
  function guardaPalpite() { const p = $('#palp'); if (p) { const b = LI.blocos[v.i]; if (p.value.trim()) est.palpite[b.id] = p.value.trim(); else delete est.palpite[b.id]; salva(); } }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ir],[data-parado],[data-vespera],[data-lido],[data-rever],[data-continuar],[data-proxima],[data-tudo],[data-passoapasso],[data-folha],[data-abrevesp],[data-tira],[data-expasso],#btTema,#btVesp,#tocar,#reescreve,.mais');
    const pop = $('#vespPop'); if (pop && !pop.hidden && !e.target.closest('#vespPop,#btVesp,[data-abrevesp]')) vespPop(false);
    if (!a) return; if (a.tagName === 'A') e.preventDefault();
    if (a.id === 'btTema') { const esc = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = esc ? 'dark' : 'light'; try { sessionStorage.setItem('aprendice.m2.tema', esc ? 'escuro' : 'claro'); } catch (_) {} a.textContent = esc ? 'Dia' : 'Noite'; endereco(); return; }
    if (a.id === 'btVesp' || a.hasAttribute('data-abrevesp')) return vespPop(a.id === 'btVesp' ? undefined : true);
    if (a.dataset.tira) { est.vespera = est.vespera.filter((c) => c !== a.dataset.tira); salva(); render(); vespPop(true); return; }
    if (a.id === 'tocar') { if (!fig) return; const b = LI.blocos[v.i];
      // na folha do exemplo, "Tocar de novo" passa pelos ângulos do exemplo, um por passo; na folha do texto, repete a cena
      if (v.tela === 'parada' && v.folha === 'B' && ANG_EX[b.id]) { const lista = [[Ciclo.ROT[b.cena][0][0], 0]]; ANG_EX[b.id].forEach((g) => { const ant = lista[lista.length - 1][0]; if (g !== ant) lista.push([g, Math.max(700, Math.min(4200, Math.abs(g - ant) * 8))]); }); fig.cena(b.cena, 'fica'); fig.toca(lista); }
      else { const st = !v.tudo && v.tela === 'parada' ? roteiro(b)[v.passo] : null; if (st && st.t === 'texto' && MOV[b.id] && MOV[b.id][st.k]) fig.toca(MOV[b.id][st.k]); else fig.cena(fig.cenaAtual()); } return; }
    if (a.id === 'reescreve') { const fi = a.closest('.ficha'); $$('.ficha .conta, .ficha .resp').forEach((el, k) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `escreve .7s ${k * .45}s steps(24,end) both`; const li = el.closest('.ex-l'); if (li) li.style.setProperty('--d0', k * .45 + 's'); });
      // o risco volta a ser feito depois de cada conta (R32)
      // rodada 5 (B8): a linha que acabou de ser escrita perde o "novo" (a animação do risco tem o mesmo nome e não recomeçava)
      if (fi) { $$('.novo', fi).forEach((x) => x.classList.remove('novo')); fi.classList.remove('reesc'); void fi.offsetWidth; fi.classList.add('reesc'); } return; }
    if (a.classList.contains('mais')) { const r = a.parentElement.querySelector('.rola'); r.scrollBy({ top: PA * 5, behavior: reduz() ? 'auto' : 'smooth' }); return; }
    if (a.dataset.ir !== undefined) { guardaPalpite(); return a.dataset.ir === 'mapa' ? vai({ tela: 'mapa' }) : vai({ tela: 'parada', i: +a.dataset.ir, passo: 0, tudo: false }); }
    if (a.dataset.vespera) return levar(a);
    if (a.hasAttribute('data-lido')) { const id = D.topico.id; if (est.lido[id]) delete est.lido[id]; else { est.lido[id] = true; marcaRevisado(id); } salva(); return vai(v, true); }
    if (a.hasAttribute('data-rever')) { const id = D.topico.id; est.rever[id] = !est.rever[id]; salva(); return vai(v, true); }
    if (a.hasAttribute('data-continuar')) return continuar();
    if (a.hasAttribute('data-proxima')) return proxima();
    if (a.hasAttribute('data-tudo')) { guardaPalpite(); return vai({ ...v, tudo: true, folha: 'A' }, true); }
    if (a.hasAttribute('data-passoapasso')) return vai({ ...v, tudo: false, passo: 0 }, true);
    if (a.dataset.folha) return vai({ ...v, folha: a.dataset.folha });
    if (a.dataset.expasso !== undefined) { const b = LI.blocos[v.i], k = +a.dataset.expasso; $$('.ex-passo,.ex-l').forEach((x) => x.classList.toggle('vez', (x.dataset.expasso || x.dataset.exlinha) === String(k))); if (fig && ANG_EX[b.id]) fig.angulo(ANG_EX[b.id][k], 700); return; }
    if (a.hasAttribute('data-parado')) return torrada('Esta parte fica parada neste exemplo.');
  });
  // balão do marca-texto: aparece ao selecionar um trecho de um parágrafo (ou ao clicar numa marca, para apagar)
  const balao = document.createElement('button'); balao.className = 'balao'; balao.hidden = true; document.body.appendChild(balao);
  let pend = null;
  const mostraBalao = (r, txt, acao) => { balao.innerHTML = `<i></i>${txt}`; balao.hidden = false; balao.style.left = Math.max(8, r.left + r.width / 2 - balao.offsetWidth / 2) + 'px'; balao.style.top = Math.max(60, r.top - 42) + 'px'; pend = acao; };
  document.addEventListener('mouseup', (e) => {
    if (e.target === balao) return; balao.hidden = true; pend = null; if (v.tela !== 'parada') return;
    const mk = e.target.closest && e.target.closest('mark.mt'); const b = LI.blocos[v.i];
    if (mk) return mostraBalao(mk.getBoundingClientRect(), 'Apagar a marca', () => { est.marcas[b.id] = (est.marcas[b.id] || []).filter((x) => x !== mk.dataset.marca); });
    const sel = getSelection(); if (!sel || sel.isCollapsed || sel.anchorNode !== sel.focusNode || sel.anchorNode.nodeType !== 3) return;
    const no = sel.anchorNode, par = no.parentElement && no.parentElement.closest('.par'); if (!par || no.parentElement.closest('mark,[data-frac]')) return;
    let a = Math.min(sel.anchorOffset, sel.focusOffset), z = Math.max(sel.anchorOffset, sel.focusOffset); const t = no.nodeValue;
    while (a > 0 && /\S/.test(t[a - 1])) a--; while (z < t.length && /\S/.test(t[z])) z++; const trecho = t.slice(a, z).trim(); if (trecho.length < 3) return;
    mostraBalao(sel.getRangeAt(0).getBoundingClientRect(), 'Passar marca-texto', () => { (est.marcas[b.id] = est.marcas[b.id] || []).push(trecho); });
  });
  balao.addEventListener('click', () => { if (pend) { pend(); salva(); getSelection().removeAllRanges(); balao.hidden = true; pend = null; vai(v, true); } });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === 'Escape') return vespPop(false);
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const b = $('.busca input'); if (b) b.focus(); return; } // "/" leva à busca (B7)
    if (v.tela !== 'parada') { if (e.key === 'Enter' && v.tela === 'mapa' && !e.target.closest('button,a')) vai({ tela: 'parada', i: proximaParada(), passo: 0, tudo: false }); return; }
    if ((e.key === 'Enter' && !e.target.closest('button,a')) || e.key === 'ArrowRight') { e.preventDefault(); if (v.tudo) { const b = LI.blocos[v.i], o = folhasDe(b, corteDe(v.i)), s2 = o[o.indexOf(v.folha) + 1]; if (s2) vai({ ...v, folha: s2 }); else proxima(); } else continuar(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); const o = v.tudo ? folhasDe(LI.blocos[v.i], corteDe(v.i)) : null, s0 = o && o[o.indexOf(v.folha) - 1]; if (s0) vai({ ...v, folha: s0 }); else voltar(); }
    else if (e.key.toLowerCase() === 'm') vai({ tela: 'mapa' });
    else if (e.key === 'PageDown' && v.i < LI.blocos.length - 1) vai({ tela: 'parada', i: v.i + 1, passo: 0, tudo: false });
    else if (e.key === 'PageUp' && v.i > 0) vai({ tela: 'parada', i: v.i - 1, passo: 0, tudo: false });
  });
  let tRes = 0; addEventListener('resize', () => { if (!montou) return; clearTimeout(tRes); tRes = setTimeout(() => { render(); endereco(); }, 80); }); // o endereço acompanha a folha que a janela nova mostra (a folha C pode deixar de existir)
  // rodada 3: o endereço fica com a folha que existe nesta janela (um "f=C" onde não há continuação vira a folha A)
  let montou = false; const monta = () => { if (montou) return; montou = true; render(); endereco(); };
  // as letras entram antes da primeira montagem: as medidas da pauta dependem delas
  const letras = document.fonts ? [...document.fonts].map((f) => f.load().catch(() => {})) : [];
  Promise.all(letras).then(monta); setTimeout(monta, 2500);
})();
