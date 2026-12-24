/* Laboratório do camaleão: o palco e as oito cenas.
 *
 * O palco tem 1440 x 900 px, o tamanho das fotos das telas do site, e encolhe para caber na largura da página.
 * Todas as medidas das cenas estão em px desse palco. Cada cena é um roteiro: põe a foto, põe o mascote no
 * lugar e encadeia os gestos do motor (mascote.js). Um roteiro novo cancela o anterior.
 */
import { Mascote, Cancelado, curva } from './mascote.js';

const LIMA = '#A6BD22';
/* Paleta oficial das matérias: cor principal (tema claro), cor no tema escuro e os fundos suaves do cabeçalho. */
const MATERIAS = [
  { id: 'mat', nome: 'Matemática', cor: '#1F3FA6', escuro: '#6B93F6', suave: '#EEF4FF', suaveEscuro: '#1D2C51' },
  { id: 'por', nome: 'Português', cor: '#8A3FD1', escuro: '#B679FC', suave: '#F6F0FF', suaveEscuro: '#35244A' },
  { id: 'qui', nome: 'Química', cor: '#D31A8D', escuro: '#F65BB0', suave: '#FFEEF5', suaveEscuro: '#471D33' },
  { id: 'bio', nome: 'Biologia', cor: '#3FA535', escuro: '#51A948', suave: '#E3FCE0', suaveEscuro: '#173613' },
  { id: 'fis', nome: 'Física', cor: '#F27700', escuro: '#F27700', suave: '#FFF0E8', suaveEscuro: '#482206' },
  { id: 'his', nome: 'História', cor: '#75451D', escuro: '#B77B4C', suave: '#FFF0E6', suaveEscuro: '#472302' },
  { id: 'geo', nome: 'Geografia', cor: '#0F6E7A', escuro: '#59A0AB', suave: '#DCFAFF', suaveEscuro: '#00353B' },
  { id: 'ing', nome: 'Inglês', cor: '#AC002A', escuro: '#FE3E3A', suave: '#FFEFEF', suaveEscuro: '#4B1D1F' },
  { id: 'fs', nome: 'Filosofia e Sociologia', cor: '#E8B616', escuro: '#E8B616', suave: '#FFF3D5', suaveEscuro: '#3B2B00' },
];
const materia = id => MATERIAS.find(x => x.id === id);

/* Os estados da pele (os mesmos números do estudo de cores). */
const CONTENTE = { clareia: 0.035, matiz: -7, croma: 1.04 };
const ALERTA = { relevo: 1.45, croma: 1.05 };
const PALIDO = { clareia: 0.085, relevo: 0.6, croma: 0.62 };

/** Mistura duas cores '#RRGGBB': t = 0 dá a primeira, t = 1 a segunda. */
function mistura(a, b, t) {
  const partes = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [partes(a), partes(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}

// ---------- a página ----------
const raiz = document.documentElement;
const palco = document.getElementById('palco');
const caixa = document.getElementById('palco-caixa');
const zonas = document.getElementById('zonas');
const aviso = document.getElementById('palco-aviso');
const filaCenas = document.getElementById('cenas');
const areaBotoes = document.getElementById('cena-botoes');
const fotos = [document.getElementById('tela-a'), document.getElementById('tela-b')];

const lab = {
  tema: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  movimento: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'discreto' : 'completo',
  tons: true,
  camera: 1,
  escala: 1,
  cena: null,
  ficha: 0,            // muda a cada cena aberta: o que sobrou da cena anterior desiste
  ponteiro: null,
};
const m = new Mascote(palco, { midia: 'midia/', largura: 320 });
const ouvintes = { move: [], clique: [] };
const relogios = new Map();

// ---------- as fotos das telas ----------
const guardadas = new Map();
/** Baixa uma foto uma vez só e guarda. Devolve a imagem pronta; `im.src` é o endereço a pôr no palco. */
function carregaFoto(url) {
  if (!guardadas.has(url)) {
    guardadas.set(url, (async () => {
      let fonte = url;
      try {                                   // endereço local (blob:): o navegador sempre deixa ler as cores dele
        const r = await fetch(url);
        if (!r.ok) throw new Error(String(r.status));
        fonte = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'image/webp' }));
      } catch (e) { fonte = url; }
      return new Promise((certo, erro) => {
        const im = new Image();
        im.onload = () => certo(im);
        im.onerror = () => erro(new Error('não abri ' + url));
        im.src = fonte;
      });
    })());
  }
  return guardadas.get(url);
}
const arquivoDaTela = nome => `telas/${nome}-${lab.tema === 'dark' ? 'escuro' : 'claro'}.webp`;
const amostra = document.createElement('canvas');
amostra.width = 1440; amostra.height = 900;
const pincel = amostra.getContext('2d', { willReadFrequently: true });
let amostraBoa = false;
let fotoViva = 0;
let pedidoDeTela = 0;

/** Troca a foto do palco (nome sem tema nem extensão). null deixa o palco só com o papel. */
async function poeTela(nome) {
  const pedido = ++pedidoDeTela;
  if (!nome) {
    palco.classList.add('sem-tela');
    for (const f of fotos) f.classList.remove('viva', 'embaixo');
    amostraBoa = false;
    return;
  }
  const url = arquivoDaTela(nome);
  const im = await carregaFoto(url);
  if (pedido !== pedidoDeTela) return;
  palco.classList.remove('sem-tela');
  const velha = fotos[fotoViva];
  if (velha.dataset.url !== url || !velha.classList.contains('viva')) {
    const nova = fotos[1 - fotoViva];
    nova.src = im.src; nova.dataset.url = url;
    try { await nova.decode(); } catch (e) { /* segue: a foto já está na memória */ }
    if (pedido !== pedidoDeTela) return;
    velha.classList.add('embaixo'); velha.classList.remove('viva');
    nova.classList.remove('embaixo'); nova.classList.add('viva');
    fotoViva = 1 - fotoViva;
    setTimeout(() => { if (!velha.classList.contains('viva')) velha.classList.remove('embaixo'); }, 240);
  }
  try {
    pincel.drawImage(im, 0, 0, 1440, 900);
    pincel.getImageData(0, 0, 1, 1);
    amostraBoa = true;
  } catch (e) { amostraBoa = false; }
}

/** A cor da foto em volta de um ponto do palco; `reserva` vale quando não dá para ler a foto. */
function corDaTela(x, y, reserva) {
  if (!amostraBoa) return reserva;
  try {
    const d = pincel.getImageData(Math.round(x) - 3, Math.round(y) - 3, 7, 7).data;
    const soma = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) { soma[0] += d[i]; soma[1] += d[i + 1]; soma[2] += d[i + 2]; }
    return '#' + soma.map(v => Math.round(v / 49).toString(16).padStart(2, '0')).join('').toUpperCase();
  } catch (e) { return reserva; }
}

// ---------- tamanho do palco ----------
function mede() {
  const largura = caixa.clientWidth;
  if (!largura) return;
  lab.escala = largura / 1440;
  caixa.style.height = Math.round(900 * lab.escala) + 'px';
  palco.style.transform = `scale(${lab.escala})`;
  m.defineNitidez(lab.escala * (window.devicePixelRatio || 1));
}
new ResizeObserver(mede).observe(caixa);

// ---------- ponteiro ----------
function pontoDoPalco(ev) {
  const r = palco.getBoundingClientRect();
  return [(ev.clientX - r.left) / lab.escala, (ev.clientY - r.top) / lab.escala];
}
caixa.addEventListener('pointermove', ev => {
  const [x, y] = pontoDoPalco(ev);
  lab.ponteiro = [x, y];
  m.ponteiro(x, y);
  for (const f of [...ouvintes.move]) f(x, y);
});
caixa.addEventListener('pointerleave', () => { lab.ponteiro = null; });
caixa.addEventListener('click', ev => {
  if (ev.target.closest('.zona')) return;
  const [x, y] = pontoDoPalco(ev);
  for (const f of [...ouvintes.clique]) f(x, y);
});

// ---------- o que cada cena recebe ----------
function botao(b) {
  if (b.texto) {
    const s = document.createElement('span');
    s.className = 'contagem';
    s.textContent = b.texto;
    if (b.chave) s.dataset.chave = b.chave;
    return s;
  }
  const el = document.createElement('button');
  el.type = 'button';
  if (b.pastilha) {
    el.className = 'pastilha';
    el.style.background = b.pastilha;
    el.setAttribute('aria-label', b.rotulo);
    el.title = b.rotulo;
  } else {
    el.className = 'botao' + (b.leve ? ' leve' : '');
    el.textContent = b.rotulo;
  }
  if (b.chave) el.dataset.chave = b.chave;
  if (b.apertado !== undefined) el.setAttribute('aria-pressed', String(!!b.apertado));
  el.addEventListener('click', () => b.acao(el));
  return el;
}

function contexto(ficha) {
  const c = {
    m,
    ficha,
    get escuro() { return lab.tema === 'dark'; },
    get ponteiro() { return lab.ponteiro; },
    viva: () => ficha === lab.ficha,
    async tela(nome) { await poeTela(nome); if (ficha !== lab.ficha) throw new Cancelado(); },
    cor: corDaTela,
    /** Começa um roteiro novo; o que estava em andamento desiste. */
    seq(roteiro) {
      if (ficha !== lab.ficha) return Promise.resolve();
      if (m.andando) m.paraDeAndar();
      const vez = m.novaVez();
      return Promise.resolve().then(() => roteiro(vez)).catch(e => { if (!(e instanceof Cancelado)) console.error(e); });
    },
    aoMover(f) { ouvintes.move.push(f); },
    aoClicar(f) { ouvintes.clique.push(f); },
    /** Um relógio com nome: marcar de novo com o mesmo nome troca o anterior. */
    relogio(nome, ms, f) {
      clearTimeout(relogios.get(nome));
      relogios.set(nome, setTimeout(() => { relogios.delete(nome); if (ficha === lab.ficha) f(); }, ms * m.camera));
    },
    semRelogio(nome) { clearTimeout(relogios.get(nome)); relogios.delete(nome); },
    /** Uma área clicável em cima de um elemento da foto. */
    zona({ x, y, w, h, rotulo, acao }) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'zona';
      el.setAttribute('aria-label', rotulo);
      el.title = rotulo;
      Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      el.addEventListener('click', acao);
      zonas.appendChild(el);
      return el;
    },
    semZonas() { zonas.replaceChildren(); },
    /** Os botões da cena. Cada item é um botão ou { grupo: 'nome', itens: [...] }. */
    botoes(lista) {
      areaBotoes.replaceChildren();
      for (const item of lista) {
        if (!item.grupo) { areaBotoes.appendChild(botao(item)); continue; }
        const g = document.createElement('div');
        g.className = 'grupo';
        g.setAttribute('role', 'group');
        g.setAttribute('aria-label', item.grupo);
        g.dataset.grupo = item.grupo;
        if (item.mostra) {
          const nome = document.createElement('span');
          nome.className = 'grupo-nome';
          nome.textContent = item.grupo;
          g.appendChild(nome);
        }
        for (const b of item.itens) g.appendChild(botao(b));
        areaBotoes.appendChild(g);
      }
    },
    /** Marca qual botão de um grupo está escolhido. */
    aperta(grupo, chave) {
      for (const el of areaBotoes.querySelectorAll(`[data-grupo="${grupo}"] [data-chave]`)) el.setAttribute('aria-pressed', String(el.dataset.chave === chave));
    },
    escreve(chave, texto) {
      const el = areaBotoes.querySelector(`.contagem[data-chave="${chave}"]`);
      if (el) el.textContent = texto;
    },
    /** O anel que marca onde a língua encostou. */
    marca(x, y) {
      const el = document.createElement('div');
      el.className = 'marca-toque extra';
      Object.assign(el.style, { left: x + 'px', top: y + 'px' });
      palco.appendChild(el);
      setTimeout(() => el.remove(), 700);
    },
    /** Uma peça solta em cima da foto (some quando a cena troca). */
    peca(classe, estilo) {
      const el = document.createElement('div');
      el.className = classe + ' extra';
      Object.assign(el.style, estilo);
      palco.appendChild(el);
      return el;
    },
    aviso(texto) { aviso.textContent = texto; aviso.hidden = !texto; },
  };
  return c;
}

/** Leva um valor do mascote de um número a outro (sem animação no modo discreto). */
function desliza(de, para, ms, forma, passo, vez) {
  if (m.discreto) { passo(para); m.redesenha(); return Promise.resolve(); }
  return m.anima(de, para, ms, forma, passo, vez);
}

// ---------- as cenas ----------
const CENAS = [
  {
    id: 'olho',
    nome: 'Só o olho',
    titulo: 'Primeiro só o olho, depois ele',
    oque: 'Ele está sumido no cartão escuro do Início e só o olho se mexe. Depois o corpo surge pintado com os tons do cartão e a cor dele nasce a partir do olho.',
    quando: 'Na tela inicial, uma vez por visita.',
    regra: 'A camuflagem parada é o repouso e o olho em movimento é o começo da aparição. O que ele faz sozinho cabe em 5 segundos.',
    aqui: 'Passe o ponteiro perto do olho: ele te segue e o corpo aparece mais depressa. Clique nele para esconder de novo.',
    tela: 'inicio',
    async roda(c) {
      await c.tela('inicio');
      const fundo = c.cor(1000, 300, '#2B2722');
      const pintado = m.comoFundo(fundo, { tons: { faixa: mistura(fundo, '#FFFFFF', 0.1), luz: LIMA }, contraste: 0.36 });
      const sumido = { camuflado: true, sombra: 0 };
      let fase = 'sumido';                    // 'sumido' | 'mudando' | 'vista'
      m.tamanho(320); m.vira(1); m.poe(1000, 444);
      const pertoDoOlho = (x, y, raio) => { const [ex, ey] = m.ondeOlho(); return Math.hypot(x - ex, y - ey) < raio; };

      const aparece = depressa => c.seq(async vez => {
        fase = 'mudando';
        c.semRelogio('descanso');
        m.acorda();
        if (depressa && c.ponteiro) m.olhaPara(c.ponteiro[0], c.ponteiro[1]); else m.olhaFrente();
        await m.visual(pintado, { onda: 'olho', ms: depressa ? 380 : 520, vez });
        await m.espera(depressa ? 150 : 320, vez);
        if (depressa) m.quica(0.7);
        await m.visual({}, { onda: 'olho', ms: depressa ? 680 : 900, vez });
        m.relevoOlho = 0;
        await m.piscada(vez);
        m.olhaPara(470, 292);                 // aponta o convite "Faça um simulado"
        await m.espera(1300, vez);
        m.olhaFrente();
        await m.espera(450, vez);
        m.descansa();
        fase = 'vista';
      });
      const esconde = () => c.seq(async vez => {
        fase = 'mudando';
        c.semRelogio('descanso');
        m.acorda(); m.olhaFrente();
        await m.visual(pintado, { onda: 'recolhe', ms: 620, vez });
        m.relevoOlho = 1;
        await m.visual(sumido, { onda: 'recolhe', ms: 520, vez });
        m.descansa();
        fase = 'sumido';
        m.olhaLivre();
        await m.espera(2600, vez);
        m.olhaFrente();                       // sem ninguém por perto, o olho volta ao centro e para
      });

      c.botoes([
        { rotulo: 'Repetir do começo', acao: () => abre('olho') },
        { rotulo: 'Aparecer', leve: true, acao: () => { if (fase === 'sumido') aparece(true); } },
        { rotulo: 'Esconder', leve: true, acao: () => { if (fase === 'vista') esconde(); } },
      ]);
      c.aoMover((x, y) => {
        if (fase === 'sumido') {
          m.olhaCursor(3);
          if (pertoDoOlho(x, y, 95)) aparece(true);
        } else if (fase === 'vista' && m.contem(x, y, 120)) {
          m.acorda(); m.olhaCursor(4);
          c.relogio('descanso', 4300, () => { if (fase === 'vista') m.descansa(); });
        }
      });
      c.aoClicar((x, y) => {
        if (!m.contem(x, y, 14)) return;
        if (fase === 'vista') esconde(); else if (fase === 'sumido') aparece(true);
      });

      await m.visual(sumido, { onda: 'direto', ms: 0 });
      m.relevoOlho = 1; m.pisca = 1; m.descansa(); m.redesenha();
      c.seq(async vez => {
        await m.espera(450, vez);
        await m.abreOlho(220, vez);
        m.olhaLivre();
        await m.espera(2800, vez);
        if (fase === 'sumido') aparece(false);
      });
    },
  },

  {
    id: 'materia',
    nome: 'Cor da matéria',
    titulo: 'A pele pega a cor da matéria',
    oque: 'Ao entrar na matéria ele está pintado com os tons do cabeçalho. O olho se mexe e a cor da matéria se espalha pelo corpo, com faixas mais fundas e partes mais claras.',
    quando: 'Ao entrar numa matéria ou trocar de matéria.',
    regra: 'Troca de cor não conta como animação de movimento, e quem começou foi o aluno. Dura de 1 a 3 segundos.',
    aqui: 'Escolha a matéria nas bolinhas. Clique nele para voltar à camuflagem do cabeçalho e de novo para a cor.',
    tela: 'qui',
    async roda(c) {
      const corDe = mt => (c.escuro ? mt.escuro : mt.cor);
      /* A camuflagem pintada do cabeçalho: a base é o fundo suave, as faixas puxam para a cor da matéria. */
      const camuflagem = mt => {
        const fundo = c.cor(910, 200, c.escuro ? mt.suaveEscuro : mt.suave);
        return m.comoFundo(fundo, {
          tons: { faixa: mistura(fundo, corDe(mt), c.escuro ? 0.34 : 0.3), luz: mistura(fundo, c.escuro ? corDe(mt) : '#FFFFFF', c.escuro ? 0.14 : 0.55) },
          contraste: 0.36,
        });
      };
      let atual = materia('qui');
      let pintado = true;
      m.tamanho(400); m.vira(-1); m.poe(910, 283);

      const entra = (mt, primeira) => c.seq(async vez => {
        c.aperta('Matéria', mt.id);
        m.acorda(); m.olhaFrente();
        if (!primeira && !pintado) await m.visual(camuflagem(atual), { onda: 'recolhe', ms: 380, vez });
        atual = mt; pintado = true;
        await c.tela(mt.id);
        m.confere(vez);
        await m.visual(camuflagem(mt), { onda: 'direto', ms: primeira ? 0 : 200, vez });
        m.olhaLivre();
        await m.espera(primeira ? 1500 : 900, vez);
        m.olhaFrente();
        await m.visual({ cor: corDe(mt) }, { onda: 'olho', ms: 950, vez });
        pintado = false;
        await m.piscada(vez);
        m.olhaPara(380, 150);                 // o título da matéria
        await m.espera(1100, vez);
        m.olhaFrente();
        await m.espera(400, vez);
        m.descansa();
      });
      const alterna = () => c.seq(async vez => {
        m.acorda(); m.olhaFrente();
        if (pintado) { await m.visual({ cor: corDe(atual) }, { onda: 'olho', ms: 760, vez }); pintado = false; }
        else { await m.visual(camuflagem(atual), { onda: 'recolhe', ms: 700, vez }); pintado = true; }
        await m.espera(600, vez);
        m.descansa();
      });

      c.botoes([
        { grupo: 'Matéria', itens: MATERIAS.map(mt => ({ pastilha: corDe(mt), rotulo: mt.nome, chave: mt.id, apertado: mt.id === 'qui', acao: () => entra(mt, false) })) },
        { rotulo: 'Camuflar ou mostrar', leve: true, acao: alterna },
      ]);
      c.aoClicar((x, y) => { if (m.contem(x, y, 12)) alterna(); });
      for (const mt of MATERIAS) carregaFoto(arquivoDaTela(mt.id)).catch(() => {});
      m.pisca = 0;
      entra(atual, true);
    },
  },

  {
    id: 'cartoes',
    nome: 'Entre os cartões',
    titulo: 'Espia por trás do cartão e atravessa',
    oque: 'Na Revisão ele sobe por trás do cartão de Química, primeiro só a cabeça. Quando você escolhe Biologia, ele anda até lá e a cor muda no ponto em que o corpo cruza de um cartão para o outro.',
    quando: 'Em telas de escolha, como a Revisão, e em páginas vazias ou de carregamento.',
    regra: 'Viagem pela tela só quando o aluno provoca. O que ele faz sozinho aqui é espiar e subir.',
    aqui: 'Clique no cartão de Biologia para ele atravessar. Para voltar a Química ele some atrás de um cartão e reaparece atrás do outro. Clique nele para se esconder.',
    tela: 'revisao',
    async roda(c) {
      await c.tela('revisao');
      const LARGURA = 220, TOPO = 186, LINHA = 1128;
      m.tamanho(LARGURA);
      const ciclo = m.dados.andar.quadros * m.dados.avanco_por_quadro_px * (LARGURA / 1120);   // um ciclo do andar, em px do palco
      const lugar = { qui: 1048, bio: 1048 + 3 * ciclo };
      const corDe = id => (c.escuro ? materia(id).escuro : materia(id).cor);
      /* Ele só aparece acima da borda de cima dos cartões; as duas fitas adesivas ficam na frente dele. */
      m.corte([[830, 40], [1440, 40], [1440, 185], [1282.5, 185], [1282.5, 171], [1198.5, 174], [1198.5, 185],
        [1075.5, 185], [1075.5, 171], [990.5, 167.5], [990.5, 185], [830, 185]]);
      let onde = 'qui';
      let fase = 'escondido';                 // 'escondido' | 'espiando' | 'em cima' | 'mudando'
      const sobeAte = (y, ms, forma, vez) => desliza(m.y, y, ms, forma, v => m.poe(m.x, v), vez);
      const abaixa = async vez => {
        m.acorda(); m.olhaFrente();
        await m.encolhe(120, vez);
        await sobeAte(TOPO + 112, 300, curva.entra, vez);
      };
      const termina = async vez => {           // sobe de vez, pousa e sossega
        m.olhaFrente();
        await sobeAte(TOPO, 380, curva.sai, vez);
        m.quica(0.5);
        await m.piscada(vez);
        await m.espera(500, vez);
        m.descansa();
        fase = 'em cima';
      };

      const sobe = () => c.seq(async vez => { fase = 'mudando'; m.acorda(); await termina(vez); });
      const espia = () => c.seq(async vez => {
        fase = 'mudando';
        m.vira(1);
        m.poe(lugar[onde], TOPO + 112);
        await m.visual({ cor: corDe(onde), sombra: 0 }, { onda: 'direto', ms: 0 });
        m.pisca = 0; m.acorda();
        await m.espera(400, vez);
        await sobeAte(TOPO + 48, 360, curva.sai, vez);      // só a cabeça de fora
        fase = 'espiando';
        m.olhaLivre();
        await m.espera(1700, vez);
        if (fase === 'espiando') { fase = 'mudando'; await termina(vez); }
      });
      const desce = () => c.seq(async vez => {
        fase = 'mudando';
        await abaixa(vez);
        m.descansa();
        fase = 'escondido';
      });
      /* De Química para Biologia ele vai andando, e a cor muda no ponto do corpo que cruza a divisa. */
      const atravessa = () => c.seq(async vez => {
        fase = 'mudando';
        m.vira(1); m.acorda(); m.olhaFrente();
        m.poe(lugar.qui, TOPO);
        m.visualNaLinha({ cor: corDe('bio'), sombra: 0 }, LINHA, { sentido: 1 });
        await m.anda(3, { ritmo: 2.3, vez });
        onde = 'bio';
        m.poe(lugar.bio, TOPO);
        await m.piscada(vez);
        m.olhaPara(m.x + 30, 340);            // olha para o cartão em que chegou
        await m.espera(1000, vez);
        m.olhaFrente();
        await m.espera(300, vez);
        m.descansa();
        fase = 'em cima';
      });
      /* A volta é por trás: some atrás de um cartão e reaparece atrás do outro, já na cor dele.
         (Andando de volta, a cabeça passaria por cima do título da página.) */
      const volta = () => c.seq(async vez => {
        fase = 'mudando';
        await abaixa(vez);
        onde = 'qui';
        m.poe(lugar.qui, TOPO + 112);
        await m.visual({ cor: corDe('qui'), sombra: 0 }, { onda: 'direto', ms: 0 });
        await m.espera(260, vez);
        await sobeAte(TOPO + 48, 320, curva.sai, vez);
        m.olhaLivre();
        await m.espera(700, vez);
        await termina(vez);
      });
      const pede = id => {
        if (fase === 'mudando') return;
        if (fase === 'escondido') { if (id === onde) espia(); return; }
        if (fase === 'espiando') { sobe(); return; }
        if (id === onde) return;
        if (id === 'bio') atravessa(); else volta();
      };

      c.zona({ x: 855, y: 190, w: 260, h: 380, rotulo: 'Cartão de Química', acao: () => pede('qui') });
      c.zona({ x: 1145, y: 190, w: 262, h: 380, rotulo: 'Cartão de Biologia', acao: () => pede('bio') });
      c.botoes([
        { rotulo: 'Repetir do começo', acao: () => abre('cartoes') },
        { rotulo: 'Ir para o outro cartão', leve: true, acao: () => { if (fase === 'em cima') pede(onde === 'qui' ? 'bio' : 'qui'); else if (fase === 'espiando') sobe(); else if (fase === 'escondido') espia(); } },
        { rotulo: 'Esconder atrás do cartão', leve: true, acao: () => { if (fase === 'em cima') desce(); } },
      ]);
      c.aoMover(() => { if (fase === 'espiando') m.olhaCursor(2); });
      c.aoClicar((x, y) => { if (fase === 'em cima' && m.contem(x, y, 10)) desce(); else if (fase === 'espiando' && m.contem(x, y, 10)) sobe(); });
      espia();
    },
  },

  {
    id: 'resposta',
    nome: 'Depois da resposta',
    titulo: 'Reage quando a resposta é confirmada',
    oque: 'Durante a questão ele não existe. Confirmada a resposta: no acerto, clareia e dá um pulo curto; no erro, aparece calmo e olha para "Por que eu errei". Um clique nele e a língua marca o bloco da pegadinha.',
    quando: 'No instante depois de confirmar a resposta, por 1 a 2 segundos. Não em toda questão.',
    regra: 'Na fronteira da tarefa a interrupção custa menos. Depois do erro a pele nunca escurece e não há pulo: o que ensina é a explicação.',
    aqui: 'Clique na alternativa C (certa) ou na A (errada) da foto, ou use os botões.',
    tela: 'questao',
    async roda(c) {
      let resposta = null;                     // null | 'certa' | 'errada'
      let pronto = false;
      m.tamanho(236); m.vira(-1); m.poe(1276, 796);
      const some = async () => {
        m.opacidade = 0; m.pisca = 1;
        await m.visual({ camuflado: true, sombra: 0 }, { onda: 'direto', ms: 0 });
        m.descansa();
      };
      const zonasDaQuestao = () => {
        c.semZonas();
        c.zona({ x: 293, y: 440, w: 623, h: 50, rotulo: 'Marcar a alternativa A, que está errada', acao: () => responde(false) });
        c.zona({ x: 293, y: 560, w: 623, h: 50, rotulo: 'Marcar a alternativa C, que está certa', acao: () => responde(true) });
      };
      const questao = () => c.seq(async () => {
        resposta = null; pronto = false;
        await some();
        await c.tela('questao');
        zonasDaQuestao();
      });
      const responde = certa => c.seq(async vez => {
        resposta = certa ? 'certa' : 'errada'; pronto = false;
        c.semZonas();
        await some();
        await c.tela(resposta);
        m.confere(vez);
        const fundo = c.cor(1272, 740, c.escuro ? '#141B18' : '#FAFDF7');
        await m.visual(m.comoFundo(fundo, { contraste: 0.3 }), { onda: 'direto', ms: 0 });
        m.opacidade = 1; m.pisca = 0; m.acorda(); m.redesenha();
        if (certa) {
          await m.visual(CONTENTE, { onda: 'olho', ms: 420, vez });
          m.quica(1);
          m.pulso({ vez }).catch(() => {});
          m.olhaPara(1180, 300);              // o bloco "Resposta correta"
          await m.espera(1100, vez);
          await m.visual({}, { onda: 'direto', ms: 500, vez });
        } else {
          await m.visual({}, { onda: 'olho', ms: 700, vez });
          await m.piscada(vez);
          m.olhaPara(1180, 330);              // o bloco "Por que eu errei"
          await m.espera(1500, vez);
        }
        m.olhaPara(1300, 850);                // aponta o próximo passo: "Ver a resolução"
        await m.espera(900, vez);
        m.olhaFrente();
        await m.espera(300, vez);
        m.descansa();
        pronto = true;
      });
      const pegadinha = () => {
        if (!resposta || !pronto) return;
        c.seq(async vez => {
          pronto = false;
          const topo = resposta === 'certa' ? 357 : 522;                     // o bloco "A pegadinha" na foto
          const alvo = [1004, topo + 121];                                    // o canto do bloco: a língua não passa por cima do texto
          m.acorda();
          await m.lingua(alvo[0], alvo[1], { vez, aoTocar: () => {
            c.marca(alvo[0], alvo[1]);
            const realce = c.peca('realce', { left: '994px', top: topo + 'px', width: '373px', height: '131px' });
            setTimeout(() => realce.remove(), 2200);
          } });
          await m.espera(1100, vez);
          m.olhaFrente();
          await m.espera(300, vez);
          m.descansa();
          pronto = true;
        });
      };
      c.botoes([
        { rotulo: 'Acertar', acao: () => responde(true) },
        { rotulo: 'Errar', acao: () => responde(false) },
        { rotulo: 'Língua na pegadinha', leve: true, acao: pegadinha },
        { rotulo: 'Voltar à questão', leve: true, acao: questao },
      ]);
      c.aoClicar((x, y) => { if (m.contem(x, y, 10)) pegadinha(); });
      carregaFoto(arquivoDaTela('certa')).catch(() => {});
      carregaFoto(arquivoDaTela('errada')).catch(() => {});
      await some();
      await c.tela('questao');
      zonasDaQuestao();
    },
  },

  {
    id: 'entrada',
    nome: 'Entrada',
    titulo: 'Acompanha o e-mail e não olha a senha',
    oque: 'Em cima do cartão de entrada, o olho segue o que é digitado no e-mail. No campo da senha ele vira o olho, fecha e se pinta com os tons da página.',
    quando: 'Nas telas de entrar e de criar conta.',
    regra: 'É o padrão de personagem mais copiado em formulários, porque liga o bicho a um sentido da tela: a privacidade. Muito usado, sem medida de efeito.',
    aqui: 'Clique no campo de e-mail, depois no da senha e em Entrar. O botão do olho na senha faz ele espiar. A digitação é simulada: nada é enviado.',
    tela: 'entrada',
    async roda(c) {
      await c.tela('entrada');
      const fundo = c.cor(1010, 100, c.escuro ? '#231D16' : '#FFFBF7');
      const pintado = m.comoFundo(fundo, { contraste: 0.32 });
      const tinta = c.escuro ? '#F3EEE4' : '#17181C';
      const campo = (x, y, w, h) => {
        const el = c.peca('digitado parado', { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
          background: c.cor(x + w - 24, y + h / 2, c.escuro ? '#1E1A15' : '#FBF9F7'), color: tinta, visibility: 'hidden' });
        const texto = document.createElement('span');
        el.appendChild(texto);
        return { el, texto, x };
      };
      const email = campo(936, 333, 340, 38);
      const senha = campo(936, 431, 336, 38);
      const SENHA = 'prova2027';
      let digitos = 0, aVista = false, camuflado = true;
      const escreveSenha = () => { senha.texto.textContent = aVista ? SENHA.slice(0, digitos) : '\u2022'.repeat(digitos); };
      const foco = quem => { for (const f of [email, senha]) f.el.classList.toggle('parado', f !== quem); if (quem) quem.el.style.visibility = 'visible'; };
      const fimDoTexto = f => f.x + 3 + f.texto.offsetWidth;
      m.tamanho(270); m.vira(1); m.poe(1010, 164);

      const digitaEmail = () => c.seq(async vez => {
        foco(email);
        email.texto.textContent = '';
        m.acorda();
        await m.abreOlho(140, vez);
        if (camuflado) { m.visual({}, { onda: 'olho', ms: 520, vez }).catch(() => {}); camuflado = false; }
        for (const letra of 'aluna@exemplo.com') {
          email.texto.textContent += letra;
          m.olhaPara(fimDoTexto(email), 352);
          await m.espera(70 + Math.random() * 70, vez);
        }
        await m.espera(700, vez);
        m.olhaFrente();
        await m.espera(300, vez);
        m.descansa();
      });
      const digitaSenha = () => c.seq(async vez => {
        foco(senha);
        digitos = 0; aVista = false; escreveSenha();
        m.acorda();
        const [ex, ey] = m.ondeOlho();
        m.olhaPara(ex + 320, ey - 160);       // vira o olho para longe do campo
        await m.espera(190, vez);
        await m.fechaOlho(160, vez);
        m.visual(pintado, { onda: 'recolhe', ms: 520, vez }).catch(() => {});
        camuflado = true;
        for (let i = 0; i < SENHA.length; i++) {
          digitos = i + 1; escreveSenha();
          await m.espera(80 + Math.random() * 70, vez);
        }
        await m.espera(400, vez);
        m.descansa();
      });
      const espiaSenha = () => c.seq(async vez => {
        if (!digitos) return;
        aVista = !aVista; escreveSenha();
        m.acorda();
        if (aVista) {
          m.olhaPara(fimDoTexto(senha), 450);
          await desliza(m.pisca, 0.5, 200, curva.sai, v => { m.pisca = v; }, vez);      // meio olho aberto
        } else {
          await m.fechaOlho(140, vez);
        }
        await m.espera(400, vez);
        m.descansa();
      });
      const entrar = () => c.seq(async vez => {
        foco(null);
        m.acorda(); m.olhaFrente();
        await m.abreOlho(150, vez);
        await m.visual(CONTENTE, { onda: 'olho', ms: 450, vez });
        camuflado = false;
        m.quica(0.8);
        await m.espera(1000, vez);
        await m.visual({}, { onda: 'direto', ms: 450, vez });
        m.descansa();
      });

      c.zona({ x: 893, y: 325, w: 441, h: 53, rotulo: 'Campo de e-mail', acao: digitaEmail });
      c.zona({ x: 893, y: 423, w: 390, h: 53, rotulo: 'Campo de senha', acao: digitaSenha });
      c.zona({ x: 1286, y: 428, w: 42, h: 42, rotulo: 'Mostrar ou esconder a senha', acao: espiaSenha });
      c.zona({ x: 893, y: 539, w: 441, h: 58, rotulo: 'Entrar', acao: entrar });
      c.botoes([
        { rotulo: 'Digitar o e-mail', acao: digitaEmail },
        { rotulo: 'Digitar a senha', acao: digitaSenha },
        { rotulo: 'Mostrar a senha', leve: true, acao: espiaSenha },
        { rotulo: 'Entrar', leve: true, acao: entrar },
      ]);

      await m.visual(pintado, { onda: 'direto', ms: 0 });
      m.pisca = 1; m.redesenha();
      c.seq(async vez => {
        await m.espera(500, vez);
        await m.abreOlho(200, vez);
        m.olhaLivre();
        await m.espera(1800, vez);
        m.olhaPara(1113, 352);                // o campo de e-mail
        await m.espera(900, vez);
        m.olhaFrente();
        await m.espera(300, vez);
        m.descansa();
      });
    },
  },

  {
    id: 'dorme',
    nome: 'Dorme',
    titulo: 'Dorme quando o aluno para',
    oque: 'Sem ninguém mexendo, ele fecha o olho, empalidece devagar e fica imóvel no canto do menu. No primeiro movimento perto dele, o olho abre e a cor volta a partir do olho.',
    quando: 'Treino pausado ou tela parada há muito tempo.',
    regra: 'Camaleões ficam pálidos ao dormir. Mascote parado custa pouca atenção.',
    aqui: 'Chegue perto com o ponteiro ou clique nele para acordar. Se você se afasta, ele dorme de novo.',
    tela: 'inicio',
    async roda(c) {
      await c.tela('inicio');
      let fase = 'acordado';                  // 'acordado' | 'mudando' | 'dormindo'
      let ultimoToque = performance.now();
      m.tamanho(196); m.vira(1); m.poe(122, 828);

      const dorme = () => c.seq(async vez => {
        fase = 'mudando';
        m.olhaFrente();
        await m.espera(300, vez);
        await m.fechaOlho(520, vez);
        await m.visual(PALIDO, { onda: 'recolhe', ms: 2200, vez });
        m.descansa();
        fase = 'dormindo';
      });
      const acorda = () => c.seq(async vez => {
        fase = 'mudando';
        ultimoToque = performance.now();
        m.acorda();
        await m.abreOlho(150, vez);
        if (c.ponteiro) m.olhaPara(c.ponteiro[0], c.ponteiro[1]);
        await m.visual({}, { onda: 'olho', ms: 720, vez });
        m.quica(0.5);
        m.olhaCursor(4);
        fase = 'acordado';
        while (performance.now() - ultimoToque < 5000 * m.camera) await m.espera(400, vez);
        dorme();                               // ninguém mexeu por perto: volta a dormir
      });

      c.botoes([
        { rotulo: 'Simular a pausa', acao: () => { if (fase === 'acordado') dorme(); } },
        { rotulo: 'Acordar', leve: true, acao: () => { if (fase === 'dormindo') acorda(); } },
      ]);
      c.aoMover((x, y) => {
        if (!m.contem(x, y, 110)) return;
        if (fase === 'dormindo') acorda();
        else if (fase === 'acordado') { ultimoToque = performance.now(); m.olhaCursor(4); }
      });
      c.aoClicar((x, y) => { if (fase === 'dormindo' && m.contem(x, y, 20)) acorda(); });

      await m.visual({}, { onda: 'direto', ms: 0 });
      m.pisca = 0; m.redesenha();
      c.seq(async vez => {
        m.olhaLivre();
        await m.espera(1600, vez);
        dorme();
      });
    },
  },

  {
    id: 'achar',
    nome: 'Achar',
    titulo: 'Achar o camaleão',
    oque: 'Ele está pintado com os tons da tela, de olho fechado, em um de três lugares. Perto do ponteiro o olho abre e te segue; no clique ele se revela e depois se esconde em outro lugar.',
    quando: 'Em qualquer tela leve, num canto fixo.',
    regra: 'Quem provoca a aparição é o aluno, e a resposta começa em até 0,1 segundo.',
    aqui: 'Procure com o ponteiro pela tela dos Flashcards. O botão "Dar uma dica" faz o olho abrir onde ele está.',
    tela: 'flash',
    async roda(c) {
      await c.tela('flash');
      const LUGARES = [
        { x: 1255, y: 556, largura: 215, lado: -1, amostra: [1255, 500], reserva: ['#F1F7EE', '#17211B'] },
        { x: 1312, y: 776, largura: 180, lado: -1, amostra: [1310, 700], reserva: ['#FAFDF7', '#141B18'] },
        { x: 122, y: 828, largura: 196, lado: 1, amostra: [120, 740], reserva: ['#FAFDF7', '#131816'] },
      ];
      let qual = 0, achados = 0;
      let fase = 'escondido';                 // 'escondido' | 'de olho' | 'mudando'
      const pintura = () => {
        const l = LUGARES[qual];
        return m.comoFundo(c.cor(l.amostra[0], l.amostra[1], l.reserva[c.escuro ? 1 : 0]), { contraste: 0.24, sombra: 0.18 });
      };
      const poeNoLugar = async () => {
        const l = LUGARES[qual];
        m.tamanho(l.largura); m.vira(l.lado); m.poe(l.x, l.y);
        await m.visual(pintura(), { onda: 'direto', ms: 0 });
        m.pisca = 1; m.descansa(); m.redesenha();
      };
      const pertoDele = (x, y) => m.contem(x, y, 90);

      const abreOlho = () => c.seq(async vez => {
        fase = 'de olho';
        m.acorda();
        await m.abreOlho(140, vez);
        m.olhaCursor(4);
        await m.espera(4000, vez);
        await m.fechaOlho(300, vez);
        m.descansa();
        fase = 'escondido';
      });
      const achou = () => c.seq(async vez => {
        fase = 'mudando';
        m.acorda();
        await m.abreOlho(100, vez);
        if (c.ponteiro) m.olhaPara(c.ponteiro[0], c.ponteiro[1]);
        await m.visual({}, { onda: 'olho', ms: 560, vez });
        m.quica(0.9);
        m.pulso({ vez }).catch(() => {});
        achados += 1;
        c.escreve('achados', 'Achados: ' + achados);
        await m.espera(1500, vez);
        m.olhaFrente();
        await m.visual(pintura(), { onda: 'recolhe', ms: 520, vez });
        await desliza(1, 0, 220, curva.vai, v => { m.opacidade = v; }, vez);
        qual = (qual + 1) % LUGARES.length;
        await poeNoLugar();
        await desliza(0, 1, 320, curva.vai, v => { m.opacidade = v; }, vez);
        fase = 'escondido';
      });
      const dica = () => {
        if (fase !== 'escondido') return;
        c.seq(async vez => {
          fase = 'de olho';
          m.acorda();
          await m.abreOlho(140, vez);
          m.olhaLivre();
          await m.espera(1500, vez);
          m.olhaFrente();
          await m.fechaOlho(260, vez);
          m.descansa();
          fase = 'escondido';
        });
      };

      c.botoes([
        { texto: 'Achados: 0', chave: 'achados' },
        { rotulo: 'Dar uma dica', leve: true, acao: dica },
        { rotulo: 'Revelar', leve: true, acao: () => { if (fase !== 'mudando') achou(); } },
      ]);
      c.aoMover((x, y) => { if (fase === 'escondido' && pertoDele(x, y)) abreOlho(); });
      c.aoClicar((x, y) => { if (fase !== 'mudando' && m.contem(x, y, 12)) achou(); });
      await poeNoLugar();
    },
  },

  {
    id: 'bancada',
    nome: 'Bancada',
    titulo: 'Bancada livre',
    oque: 'Ele grande, sem tela por trás, para ver de perto as cores, a camuflagem, o olhar e os gestos.',
    quando: 'Só no laboratório.',
    regra: 'Rápido quando responde ao aluno, lento quando parte do site.',
    aqui: 'Clique na frente dele para o bote da língua. Aqui a respiração fica ligada o tempo todo; no site ela para depois de 5 segundos.',
    tela: null,
    async roda(c) {
      await c.tela(null);
      const papel = getComputedStyle(raiz).getPropertyValue('--papel').trim() || '#F5F0E6';
      const folha = getComputedStyle(raiz).getPropertyValue('--folha').trim() || '#FCFAF5';
      let cor = null, pele = {}, dormindo = false, ocupado = false;
      const corDe = mt => (c.escuro ? mt.escuro : mt.cor);
      const aVista = () => ({ cor, ...pele });
      const poe = (visual, como) => m.visual(visual, como).catch(() => {});
      const CAMUFLAGENS = {
        vista: () => { poe(aVista(), { onda: 'olho', ms: 900 }).then(() => { m.relevoOlho = 0; }); },
        pintada: () => { m.relevoOlho = 0; poe(m.comoFundo(papel, { tons: { faixa: mistura(papel, c.escuro ? '#FFFFFF' : '#17181C', 0.1), luz: folha }, contraste: 0.36 }), { onda: 'recolhe', ms: 900 }); },
        destaque: () => { m.relevoOlho = 0; poe(m.comoFundo(papel, { tons: { faixa: mistura(papel, c.escuro ? '#FFFFFF' : '#17181C', 0.1), luz: LIMA }, contraste: 0.36 }), { onda: 'recolhe', ms: 900 }); },
        sumida: () => { m.relevoOlho = 0; poe({ camuflado: true, relevoCamuflado: 0.55, sombra: 0.25 }, { onda: 'recolhe', ms: 900 }); },
        olho: () => { m.relevoOlho = 1; poe({ camuflado: true, sombra: 0 }, { onda: 'recolhe', ms: 900 }); },
      };
      const camufla = chave => { c.aperta('Camuflagem', chave); CAMUFLAGENS[chave](); };
      const pinta = (nova, chave) => { cor = nova; c.aperta('Cor', chave); c.aperta('Camuflagem', 'vista'); poe(aVista(), { onda: 'olho', ms: 900 }).then(() => { m.relevoOlho = 0; }); };
      const estado = (novo, chave) => { pele = novo; c.aperta('Pele', chave); c.aperta('Camuflagem', 'vista'); poe(aVista(), { onda: 'direto', ms: 420 }); };
      const anda = async () => {
        if (ocupado || dormindo) return;
        ocupado = true;
        try {
          m.vira(m.x > 690 ? -1 : 1);
          await m.anda(1, { ritmo: 1.6, vez: m.vez });
        } catch (e) { if (!(e instanceof Cancelado)) console.error(e); }
        ocupado = false;
      };
      const sono = async el => {
        if (ocupado) return;
        ocupado = true;
        const vez = m.vez;
        try {
          if (!dormindo) {
            m.piscaSozinho = false; m.olhaFrente();
            await m.fechaOlho(520, vez);
            await m.visual({ cor, ...PALIDO }, { onda: 'recolhe', ms: 2000, vez });
            m.descansa(); dormindo = true;
          } else {
            m.acorda();
            await m.abreOlho(150, vez);
            await m.visual(aVista(), { onda: 'olho', ms: 720, vez });
            m.piscaSozinho = true; dormindo = false;
          }
          el.textContent = dormindo ? 'Acordar' : 'Dormir';
        } catch (e) { if (!(e instanceof Cancelado)) console.error(e); }
        ocupado = false;
      };

      c.botoes([
        { grupo: 'Cor', mostra: true, itens: [
          { rotulo: 'Verde dele', leve: true, chave: 'verde', apertado: true, acao: () => pinta(null, 'verde') },
          ...MATERIAS.map(mt => ({ pastilha: corDe(mt), rotulo: mt.nome, chave: mt.id, apertado: false, acao: () => pinta(corDe(mt), mt.id) })),
        ] },
        { grupo: 'Pele', mostra: true, itens: [
          { rotulo: 'Normal', leve: true, chave: 'normal', apertado: true, acao: () => estado({}, 'normal') },
          { rotulo: 'Contente', leve: true, chave: 'contente', apertado: false, acao: () => estado(CONTENTE, 'contente') },
          { rotulo: 'Alerta', leve: true, chave: 'alerta', apertado: false, acao: () => estado(ALERTA, 'alerta') },
          { rotulo: 'Pálido', leve: true, chave: 'palido', apertado: false, acao: () => estado(PALIDO, 'palido') },
        ] },
        { grupo: 'Camuflagem', mostra: true, itens: [
          { rotulo: 'À vista', leve: true, chave: 'vista', apertado: true, acao: () => camufla('vista') },
          { rotulo: 'Pintada', leve: true, chave: 'pintada', apertado: false, acao: () => camufla('pintada') },
          { rotulo: 'Pintada com destaque', leve: true, chave: 'destaque', apertado: false, acao: () => camufla('destaque') },
          { rotulo: 'Em relevo', leve: true, chave: 'sumida', apertado: false, acao: () => camufla('sumida') },
          { rotulo: 'Só o olho', leve: true, chave: 'olho', apertado: false, acao: () => camufla('olho') },
        ] },
        { grupo: 'Gestos', mostra: true, itens: [
          { rotulo: 'Piscar', leve: true, acao: () => { m.piscada(m.vez).catch(() => {}); } },
          { rotulo: 'Pular', leve: true, acao: () => m.quica(1) },
          { rotulo: 'Clarão', leve: true, acao: () => { m.pulso().catch(() => {}); } },
          { rotulo: 'Andar', leve: true, acao: anda },
          { rotulo: 'Dormir', leve: true, acao: sono },
        ] },
      ]);
      c.aoMover(() => { if (!dormindo) m.olhaCursor(5); });
      c.aoClicar(async (x, y) => {
        if (ocupado || dormindo || m.contem(x, y, 0)) return;
        const [bx] = m.ondeBoca();
        if ((x - bx) * m.lado < 40) { m.olhaPara(x, y); return; }        // atrás dele: só olha
        ocupado = true;
        try { await m.lingua(x, y, { vez: m.vez, aoTocar: () => c.marca(x, y) }); } catch (e) { if (!(e instanceof Cancelado)) console.error(e); }
        ocupado = false;
        if (!dormindo) m.olhaCursor(5);
      });

      m.tamanho(1000); m.vira(1); m.poe(520, 660);
      await m.visual({}, { onda: 'direto', ms: 0 });
      m.pisca = 0; m.piscaSozinho = true; m.acorda(); m.olhaCursor(5);
    },
  },
];

/* As ideias de aparição: as doze da pesquisa e as que nasceram na montagem. `cena` leva à cena que mostra a ideia. */
const IDEIAS = [
  { nome: 'O olho acorda na tela inicial', texto: 'Parado na cor do fundo, um olho dá dois ou três saltos e só então a cor sobe.', estado: 'montada', cena: 'olho' },
  { nome: 'Achar o camaleão', texto: 'O aluno acha o olho num canto fixo, clica e ele se revela.', estado: 'montada', cena: 'achar' },
  { nome: 'Entrada: segue o e\u2011mail e desvia na senha', texto: 'O olho acompanha o que se digita e vira para o outro lado no campo da senha.', estado: 'montada', cena: 'entrada' },
  { nome: 'Reação curta depois da resposta', texto: 'No acerto clareia depressa; no erro fica calmo e olha para a explicação.', estado: 'montada', cena: 'resposta' },
  { nome: 'A língua marca a pegadinha', texto: 'O bote toca o trecho da pegadinha, que ganha destaque, e a língua volta.', estado: 'montada', cena: 'resposta' },
  { nome: 'Fim de sessão: ele se mostra inteiro', texto: 'As listras acendem, ele dá um ou dois passos e olha para o resumo.', estado: 'falta', nota: 'Falta a tela de fim de sessão' },
  { nome: 'Resultado do simulado', texto: 'Só no fim da prova, por troca de cor, olhando para o que revisar. Sem festa.', estado: 'falta', nota: 'Falta a tela de resultado' },
  { nome: 'Comemoração rara e grande', texto: 'O erro antigo que virou acerto: de lado, corpo achatado, listras acesas.', estado: 'video', nota: 'Pede vídeo novo' },
  { nome: 'Volta ao site e sequência de dias', texto: 'Boas-vindas calmas; se a sequência quebrou, aponta o caminho para retomar.', estado: 'falta', nota: 'Falta a tela da sequência' },
  { nome: 'Esconde-esconde atrás do cartão', texto: 'Em página vazia, de erro ou de carregamento, fica atrás de um elemento com o olho de fora.', estado: 'parte', nota: 'Montada em parte', cena: 'cartoes' },
  { nome: 'A pele acompanha a matéria', texto: 'Ao entrar numa matéria, a pele vai para a cor dela.', estado: 'montada', cena: 'materia' },
  { nome: 'Dorme na pausa', texto: 'Empalidece e fica imóvel; no primeiro toque o olho abre e a cor volta.', estado: 'montada', cena: 'dorme' },
  { nome: 'Atravessa e troca de cor no caminho', texto: 'Anda de um cartão ao outro e a cor muda no ponto do corpo que cruza a divisa.', estado: 'montada', cena: 'cartoes', nova: true },
  { nome: 'Camuflagem pintada com os tons da página', texto: 'Antes de aparecer, o corpo inteiro fica pintado com as cores da própria tela.', estado: 'montada', cena: 'materia', nova: true },
  { nome: 'Espia a senha quando o aluno manda mostrar', texto: 'Com a senha à vista, ele abre meio olho; escondida, fecha de novo.', estado: 'montada', cena: 'entrada', nova: true },
  { nome: 'Aponta o próximo passo com o olhar', texto: 'Depois de aparecer, olha para o botão que o aluno deve usar e para.', estado: 'montada', cena: 'olho', nova: true },
];

// ---------- a casca da página ----------
function limpa() {
  lab.ficha += 1;
  m.novaVez();
  m.paraDeAndar();
  for (const id of relogios.values()) clearTimeout(id);
  relogios.clear();
  ouvintes.move.length = 0; ouvintes.clique.length = 0;
  zonas.replaceChildren();
  areaBotoes.replaceChildren();
  for (const el of palco.querySelectorAll('.extra')) el.remove();
  aviso.hidden = true;
  if (!m.pronto) return;
  m.corte(null);
  m.opacidade = 1; m.relevoOlho = 0; m.piscaSozinho = false; m.pisca = 0;
  m.molaAltura.alvo = 1; m.molaInclina.alvo = 0;
  m.vira(1); m.olhaFrente(); m.acorda();
}

async function abre(id) {
  const cena = CENAS.find(x => x.id === id) || CENAS[0];
  lab.cena = cena;
  for (const el of filaCenas.children) el.setAttribute('aria-current', String(el.dataset.cena === cena.id));
  document.getElementById('cena-titulo').textContent = cena.titulo;
  document.getElementById('cena-oque').textContent = cena.oque;
  document.getElementById('cena-quando').textContent = cena.quando;
  document.getElementById('cena-regra').textContent = cena.regra;
  document.getElementById('cena-aqui').textContent = cena.aqui;
  if (location.hash !== '#' + cena.id) {
    try { history.replaceState(null, '', '#' + cena.id); }      // o endereço acompanha a cena, sem encher o histórico
    catch (e) { /* página embutida que não deixa mexer no endereço: a cena abre do mesmo jeito */ }
  }
  limpa();
  palco.dataset.movimento = lab.movimento;
  if (lab.movimento === 'desligado' || !m.pronto) {
    await poeTela(cena.tela).catch(() => {});
    if (lab.movimento === 'desligado') {
      aviso.textContent = 'Mascote desligado: é assim que a tela fica para quem escolhe essa posição.';
      aviso.hidden = false;
    }
    return;
  }
  try { await cena.roda(contexto(lab.ficha)); }
  catch (e) { if (!(e instanceof Cancelado)) console.error(e); }
}

function marcaAjuste(atributo, valor) {
  for (const el of document.querySelectorAll(`.ajustes [data-${atributo}]`)) el.setAttribute('aria-pressed', String(el.dataset[atributo] === String(valor)));
}

function montaPagina() {
  CENAS.forEach((cena, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.dataset.cena = cena.id;
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(i + 1);
    el.append(num, cena.nome);
    el.addEventListener('click', () => abre(cena.id));
    filaCenas.appendChild(el);
  });

  const lista = document.getElementById('ideias');
  IDEIAS.forEach((ideia, i) => {
    const li = document.createElement('li');
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(i + 1);
    const nome = document.createElement('h3');
    nome.textContent = ideia.nome;
    const texto = document.createElement('p');
    texto.textContent = ideia.texto;
    const cena = ideia.cena && CENAS.find(x => x.id === ideia.cena);
    const estado = document.createElement(cena ? 'button' : 'span');
    estado.className = 'estado ' + ideia.estado;
    estado.textContent = cena ? (ideia.nota || 'Montada') + ': cena ' + (CENAS.indexOf(cena) + 1) : ideia.nota;
    if (cena) {
      estado.type = 'button';
      estado.addEventListener('click', () => { abre(cena.id); filaCenas.scrollIntoView({ behavior: lab.movimento === 'completo' ? 'smooth' : 'auto', block: 'start' }); });
    }
    li.append(num, nome, texto, estado);
    lista.appendChild(li);
  });

  for (const el of document.querySelectorAll('.ajustes [data-tema]')) {
    el.addEventListener('click', () => { lab.tema = el.dataset.tema; raiz.dataset.theme = lab.tema; marcaAjuste('tema', lab.tema); abre(lab.cena.id); });
  }
  for (const el of document.querySelectorAll('.ajustes [data-movimento]')) {
    el.addEventListener('click', () => {
      lab.movimento = el.dataset.movimento;
      marcaAjuste('movimento', lab.movimento);
      m.defineDiscreto(lab.movimento === 'discreto');
      abre(lab.cena.id);
    });
  }
  for (const el of document.querySelectorAll('.ajustes [data-tons]')) {
    el.addEventListener('click', () => { lab.tons = el.dataset.tons === 'sim'; marcaAjuste('tons', el.dataset.tons); m.defineTons(lab.tons); });
  }
  for (const el of document.querySelectorAll('.ajustes [data-camera]')) {
    el.addEventListener('click', () => { lab.camera = Number(el.dataset.camera); marcaAjuste('camera', lab.camera); m.defineCamera(lab.camera); });
  }
  raiz.dataset.theme = lab.tema;
  marcaAjuste('tema', lab.tema);
  marcaAjuste('movimento', lab.movimento);
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (id && lab.cena && id !== lab.cena.id && CENAS.some(x => x.id === id)) abre(id);
  });
}

async function comeca() {
  montaPagina();
  mede();
  const primeira = CENAS.some(x => x.id === location.hash.slice(1)) ? location.hash.slice(1) : CENAS[0].id;
  const cena = CENAS.find(x => x.id === primeira);
  document.getElementById('cena-titulo').textContent = cena.titulo;
  poeTela(cena.tela).catch(() => {});
  try {
    await m.carrega();
  } catch (e) {
    console.error(e);
    aviso.textContent = 'Não consegui abrir os arquivos do mascote nesta página.';
    aviso.hidden = false;
    return;
  }
  m.defineDiscreto(lab.movimento === 'discreto');
  mede();
  await abre(primeira);
  if (m.semGl) {
    aviso.textContent = 'Este navegador não desenha a troca de cor: aqui ele aparece só como imagem.';
    aviso.hidden = false;
  }
}

window.laboratorio = { m, lab, abre, CENAS };
comeca();
