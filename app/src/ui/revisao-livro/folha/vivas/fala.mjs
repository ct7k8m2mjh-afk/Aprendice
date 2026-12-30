/**
 * O CAMALEÃO EXPLICA (dono, 30/12/2026: "Eu quero que o camaleao explique"). A frase da cena vira a fala dele: um balão riscado à mão que nasce
 * na boca, as palavras entram uma a uma enquanto a boca mexe, e o braço de trás se solta do galho e aponta o número de que ele fala.
 * Tudo sai do roteiro: `comVoz` acrescenta à linha do tempo quando ele fala (v0, v1, …, em sílabas), quando olha para o aluno (`eu`) e quando
 * aponta (`mao`). Entre uma fala e outra a boca fica fechada e ele fica quieto.
 * Balão: a cauda mira a boca e para antes dela (https://blambot.com/articles_grammar.shtml). Apontar: o gesto que ajuda a aprender é o que
 * mostra a peça citada (Li, Wang e Mayer, https://escholarship.org/content/qt9rk0m1x3/qt9rk0m1x3.pdf).
 */
import { emLinhas, largura } from './nota.mjs';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), n1 = (v) => (Math.round(v * 10) / 10).toString(), r3 = (x) => Math.round(x * 1000) / 1000, suave = (p) => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p, RAD = Math.PI / 180;
/** letras por segundo da fala e letras por sílaba */
const LETRAS_S = 15, SILABA = 2.5;
/** o balão abre (ou muda de largura) antes da primeira palavra; a mão chega ao lugar antes de o número sair de lá */
const ABRE = 0.2, ANTES = 0.35;
/** quanto o fim do momento fica parado (tempo.mjs): nem a boca nem a mão se mexem ali */
const PARADA = 0.8;
/** `aponta` = as trilhas em que ele mostra um número; as do mesmo momento são um gesto só. A mão fica apontando enquanto o aluno lê e desce quando ele volta a falar */
export const comVoz = (L, aponta) => {
  const agora = { eu: 0, mao: 0, v0: 0, v1: 0, v2: 0 };
  for (const m of L.M) {
    const poe = (nome, para, a, b, reto = false) => { m.trilhas.push({ nome, de: agora[nome], para, a: r3(a), b: r3(b), reto, luz: true }); agora[nome] = para; }, cabe = m.dur - PARADA;
    m.antes = { ...m.antes, ...agora }; if (agora.mao) poe('mao', 0, 0, 0.36);
    let cala = 0, fim = ABRE;
    m.partes.forEach((p, i) => { const l = p.t.trim().length, a = Math.max(p.a, fim), b = fim = Math.min(a + l / LETRAS_S, cabe); poe(`v${i}`, agora[`v${i}`] + Math.max(1, Math.round(l / SILABA)), a, b, true); // uma parte de cada vez, na ordem
      if (!i || !aponta.includes(p.com)) cala = b; });
    poe('eu', 1, 0, 0.16); poe('eu', 0, Math.min(cala, cabe - 0.16), Math.min(cala + 0.16, cabe));
    const g = m.trilhas.filter((x) => aponta.includes(x.nome)); if (g.length) { const ini = Math.min(...g.map((x) => x.a)) - ANTES; poe('mao', 1, Math.max(0.36, ini), ini + ANTES); }
    m.depois = { ...m.depois, ...agora };
  }
  L.fim = { ...L.fim, ...agora };
  return L;
};
/** de 0 a 1, quanto de cada parte da fala do momento `m` já foi dito */
export const dito = (m, E) => m.partes.map((_, i) => lim(((E[`v${i}`] ?? m.depois[`v${i}`]) - m.antes[`v${i}`]) / (m.depois[`v${i}`] - m.antes[`v${i}`])));
/** quanto a boca está aberta: abre e fecha uma vez por sílaba, umas mais que as outras; em número inteiro está fechada */
export const falando = (E) => { let a = 0; for (let i = 0; i < 4; i++) { const v = E[`v${i}`] || 0, s = Math.sin(Math.PI * v) ** 2; if (s > 0.001) a = Math.max(a, s * [0.62, 0.42, 0.74, 0.5][Math.floor(v) % 4]); } return a; };

/** O BRAÇO DE TRÁS. (x, y) = o meio do bicho e a linha do galho; `k` = 0 (a mão no galho) a 1 (esticado); `alvo` = para onde aponta */
const TINTA = '#301c16', PELE = '#5a9c4c', FIO = 'rgba(252,250,245,.62)', OMBRO = [[21, -30], [30, -27]], PULSO = [38.9, -7.8], ALCANCE = 38;
export const braco = ({ x, y }, alvo, k = 0) => {
  const q = suave(lim(k)), S = [mix(OMBRO[0][0], OMBRO[1][0], q), mix(OMBRO[0][1], OMBRO[1][1], q)], g = lim(Math.atan2(alvo[1] - y - OMBRO[1][1], alvo[0] - x - OMBRO[1][0]) / RAD, -12, 56);
  const W = [mix(PULSO[0], OMBRO[1][0] + ALCANCE * Math.cos(g * RAD), q), mix(PULSO[1], OMBRO[1][1] + ALCANCE * Math.sin(g * RAD), q) - 5 * Math.sin(Math.PI * q)], gira = mix(66, g, q), dobra = mix(1.5, -2.4, q);
  const D = Math.hypot(W[0] - S[0], W[1] - S[1]), m = [(S[0] + W[0]) / 2 - (W[1] - S[1]) / D * dobra, (S[1] + W[1]) / 2 + (W[0] - S[0]) / D * dobra], P = ([a, b]) => `${n1(x + a)} ${n1(y + b)}`, linha = `M${P(S)}Q${P(m)} ${P(W)}`;
  // a mão em pinça do camaleão: dois feixes de dedos, o de cima estica e mostra
  const mao = `transform="translate(${P(W)})rotate(${n1(gira)})scale(${n1(10 * mix(1.05, 1.18, q)) / 10})" d="M-1.5-3.1C2.4-5 8-4.3 13.8-1.3C15.3-.5 15 1.5 13.3 1.3C10.4.9 8 .9 6.6 1.7C7.9 3.4 8.2 5.8 6.9 7.4C6 8.4 4.7 7.9 4.5 6.6C4 4.7 1.6 4 -1.5 3.1Z"`, T = (cor, w) => `style="fill:none;stroke:${cor};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
  return { fio: `<path d="${linha}" ${T(FIO, 10.6)}/><path ${mao} ${T(FIO, 3.6)}/>`, svg: `<path d="${linha}" ${T(TINTA, 8.6)}/><path ${mao} style="fill:${PELE};stroke:${TINTA};stroke-width:1.4;stroke-linejoin:round"/><path d="${linha}" ${T(PELE, 5.8)}/>` };
};

/**
 * O BALÃO com a fala. `pedacos` = os do estado do tempo; `ditas` = quanto de cada um já foi dito; `boca` = de onde ela sai; (x, y) = o canto de cima, do lado dele (`lado`: 1 = ele olha para a direita, -1 = para a esquerda). A 1ª parte é a 1ª linha; o
 * resto, a 2ª. Na primeira fala (sem `antes`) o balão cresce
 * a partir da boca; nas outras ele continua aberto e só muda de largura, antes da primeira palavra. Enquanto ele fala, o balão não muda.
 * `linha2`, de 0 a 1 = quanto já se abriu para a 2ª linha, quando ela demora a chegar (sem isso o balão fica meio vazio).
 */
export const balao = (pedacos, ditas, { x: xx, y, boca: bc, antes, cor = '', t1, t2, salta, lado = 1, ar = 9, folga = 0, linha2 = 1 }) => {
  const limpa = (l) => l.map((p) => p.t.trim().replace(/\.$/, '')), limpo = limpa(pedacos), cabe = (l) => Math.max(largura(l[0], t1), largura(l.slice(1).join(' '), t2)), abre = suave(lim(pedacos[0].op * 1.25)), w = antes ? mix(cabe(limpa(antes)), cabe(limpo), abre) : cabe(limpo), px = 13, cima = 0.74 * t1 + ar, W = w + 2 * px + folga, H = cima + mix(0.24 * t1, salta + 0.24 * t2, Math.max(linha2, antes ? 1 - abre : 0)) + ar;
  // `lado` = -1: ele está virado para a esquerda, e `x` é o canto da direita. O balão é o mesmo, virado
  const x = lado > 0 ? xx : xx - W, boca = lado > 0 ? bc : [2 * x + W - bc[0], bc[1]], vira = (d) => (lado > 0 ? d : d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n1(2 * x + W - a)} ${b}`));
  const c = antes ? 1 : abre, X = (v) => n1(x + v), Y = (v) => n1(y + v), R = H * 0.44;
  // a ponta: 60% do caminho entre o balão e a boca
  const base = [x + 9, y + H * 0.78], ponta = [mix(base[0], boca[0], 0.62), mix(base[1], boca[1], 0.62)];
  const d = `M${X(24)} ${Y(H - 0.4)}C${X(W * 0.45)} ${Y(H + 1.4)} ${X(W * 0.7)} ${Y(H + 0.6)} ${X(W - R)} ${Y(H - 0.8)}C${X(W - R * 0.25)} ${Y(H - 1.6)} ${X(W + 0.6)} ${Y(H * 0.82)} ${X(W + 0.4)} ${Y(H * 0.5)}C${X(W + 0.8)} ${Y(H * 0.16)} ${X(W - R * 0.3)} ${Y(1.2)} ${X(W - R)} ${Y(0.6)}C${X(W * 0.66)} ${Y(-1.2)} ${X(W * 0.34)} ${Y(-0.6)} ${X(R)} ${Y(0.8)}C${X(R * 0.3)} ${Y(1.4)} ${X(-0.4)} ${Y(H * 0.2)} ${X(0)} ${Y(H * 0.52)}C${X(0.2)} ${Y(H * 0.68)} ${X(3)} ${Y(H * 0.76)} ${X(8.5)} ${Y(H * 0.85)}Q${n1(mix(x + 6, ponta[0], 0.5) + 2)} ${n1(ponta[1] - 1)} ${ponta.map(n1).join(' ')}Q${n1(mix(x + 20, ponta[0], 0.45))} ${n1(ponta[1] + 3)} ${X(24)} ${Y(H - 0.4)}Z`;
  const e = 0.3 + 0.7 * c, risco = c >= 1 ? d : d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n1(mix(boca[0], +a, e))} ${n1(mix(boca[1], +b, e))}`); // cresce a partir da boca
  // cada palavra entra quando ele a diz
  const linhas = [[], []]; pedacos.forEach((p, i) => { const s = limpo[i].split(' '), v = ditas[i]; let ja = 0; const letras = limpo[i].length; s.forEach((k, j) => { const em = ja / letras; ja += k.length + 1; linhas[i ? 1 : 0].push({ t: (j || i > 1 ? ' ' : '') + k, op: v >= 1 || (v > 0 && v >= em) ? 1 : 0 }); }); });
  return `<path d="${vira(risco)}" style="fill:var(--folha);stroke:var(--tinta);stroke-width:1.7;stroke-linejoin:round${c < 1 ? `;opacity:${c.toFixed(2)}` : ''}"/>` + emLinhas(linhas, { x: x + px, y: y + cima, cor, t1, t2, salta }).replaceAll('style="font-size', 'style="stroke:none;font-size'); // o balão já é papel limpo: sem o halo, uma palavra não come a outra
};
