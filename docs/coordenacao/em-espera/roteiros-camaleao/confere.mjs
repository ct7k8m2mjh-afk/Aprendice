/**
 * Confere os roteiros da caixa e da média: os tempos saem do motor das cenas (tempo.mjs e conversa.mjs) e as contas são refeitas em fração exata.
 * Uso: node docs/coordenacao/em-espera/roteiros-camaleao/confere.mjs
 * As distâncias da língua são estimativas, em unidades do desenho; os tempos mudam um pouco quando o desenho existir.
 */
const F = '../../../revisao/mat/folhas/figuras/', { monta } = await import(F + 'tempo.mjs'), { voz, diz, dura, atua } = await import(F + 'conversa.mjs');
const mdc = (a, b) => (b ? mdc(b, a % b) : a), erros = [], exige = (ok, q) => { if (!ok) erros.push(q); };
const li = (f) => f.join(' '), depois = (nome, apos = 0) => ({ depois: nome, apos }), anda = (em, op = {}) => ({ ate: 1, em, reto: true, conta: 0.05, ...op });
/** a língua: distância até pegar, distância até entregar, de quem ela espera */
const lingua = (vai, volta, op) => anda(dura(vai, volta), op);
/** `fica`: a pausa da pergunta. Com o balão fechando (0,15) e a parada do fim do momento (0,8), dá 1,45 s de tela quieta depois da leitura.
 *  `junto`: a segunda linha da fala entra com a resposta na conta, como no "dá 2." dos carros, e a fala fica até o momento seguinte.
 *  a fala fecha e o que vem depois dela começa junto */
const fala = (f, moves = {}, { fica = 0, op = {}, junto = false } = {}) => ({ f, moves, fica, op, junto });

export const CAIXA = [
  fala(['Mesma cor é azul e azul', 'ou laranja e laranja.']),
  fala(['São 3 azuis', 'em 5 bolas.'], { f35: lingua(230, 300, depois('voz', -0.35)) }),
  fala(['Quantas azuis', 'sobraram na caixa?'], { tira: lingua(110, 40) }, { fica: 0.5, op: { depois: 'tira' } }),
  fala(['Sobraram 2 azuis', 'em 4.'], { f24: lingua(230, 340, depois('voz', -0.35)) }),
  fala(['Uma e depois a outra,', 'eu multiplico.'], { vezes: anda(0.7, { ...depois('voz', -0.35), conta: 0.5 }) }),
  fala(['Agora laranja', 'e laranja.'], { devolve: lingua(40, 110) }, { op: { depois: 'devolve' } }),
  fala(['São 2 laranja', 'em 5 bolas.'], { f25: lingua(230, 300, depois('voz', -0.35)) }),
  fala(['Sobrou 1 laranja', 'em 4.'], { tira2: lingua(150, 40), f14: lingua(230, 340, depois('voz')) }, { op: { depois: 'tira2' } }),
  fala(['Multiplico', 'de novo.'], { vezes2: anda(0.7, { ...depois('voz', -0.35), conta: 0.4 }) }),
  fala(['Um caso ou o outro,', 'eu somo.'], { soma: anda(0.8, depois('voz', -0.35)), oito: anda(0.4, { ...depois('soma'), conta: 0.4 }) }),
  fala(['8 e 20 divididos por 4', 'dão 2 em 5.'], { res: anda(0.4, { depois: 'voz', conta: 0.4 }) }, { junto: true }),
];
export const MEDIA = [
  fala(['Que números resumem', 'esta lista?']),
  fala(['Ponho em ordem,', 'do menor ao maior.'], { ordem: anda(2.8, { ...depois('voz', -0.35), conta: 0.3 }) }),
  fala(['O que mais se repete', 'é a moda.'], { moda: lingua(330, 200, { ...depois('voz', -0.35), conta: 0.8 }) }),
  fala(['O que fica no meio', 'é a mediana.'], { mediana: lingua(250, 180, { ...depois('voz', -0.35), conta: 0.8 }) }),
  fala(['Para a média, somo', 'todos os livros.'], { fila: lingua(410, 230, depois('voz', -0.35)), vinte: anda(0.5, { ...depois('fila'), conta: 0.8 }) }),
  fala(['Repartindo por igual,', 'quantos para cada um?'], {}, { fica: 0.5 }),
  fala(['20 livros para 5 amigos,', 'são 4 para cada um.'], { f20: anda(0.8), f5: lingua(40, 170, depois('f20')), res: anda(0.4, { depois: 'voz', conta: true }) }, { op: { depois: 'f5' }, junto: true }),
  fala(['Com pilhas iguais,', 'a média é 4 livros.'], { passa: anda(10.5), regua: anda(0.7, depois('passa')) }, { op: { depois: 'regua' } }),
];
const linha = (R) => { const momentos = R.map((r, k) => { const antes = !!R[k - 1]?.junto, v = r.junto ? [{ ate: 2 * k + 1, em: 0.7, conta: 0.7, ...r.op }] : voz(k, li(r.f), { antes, fica: r.fica, fecha: k < R.length - 1, ...r.op }); const M = Object.entries(r.moves), i = M.findIndex(([x]) => x === r.op.depois) + 1;
    return { fala: diz(...r.f, r.junto ? 'res' : 'voz'), move: Object.fromEntries([...M.slice(0, i), ['voz', v], ...M.slice(i)]) }; });
  const comeco = Object.assign({ voz: 0 }, ...R.map((r) => Object.fromEntries(Object.keys(r.moves).map((x) => [x, 0])))); return atua(monta({ comeco, momentos }, () => ({})), () => []); };
const s1 = (x) => x.toFixed(1).replace('.', ',');
for (const [nome, R] of [['CAIXA', CAIXA], ['MÉDIA', MEDIA]]) {
  const L = linha(R); console.log(`\n${nome}: ${s1(L.dur)} s`); exige(L.dur <= 60, `${nome} passa de 60 s`); exige(R.length <= 11, `${nome} tem mais de 11 falas`);
  R.forEach((r, k) => { const m = L.M[k], v = m.trilhas.find((x) => x.nome === 'voz' && x.para % 2 === 1), T = li(r.f), fecha = [m, L.M[k + 1]].map((q) => q?.trilhas.find((x) => x.nome === 'voz' && x.para === 2 * k + 2)).find(Boolean), dono = r.junto ? L.M[k + 1] : m;
    exige(r.f.every((x) => x.length <= 24), `mais de 24 letras: ${T}`); exige(T.split(/\s+/).length <= 10, `mais de 10 palavras: ${T}`); exige(/[.?]$/.test(T) && !T.includes(':'), `pontuação: ${T}`);
    const some = fecha ? dono.ini + fecha.a : m.fim; exige(some - m.ini - v.a >= T.length / 13 - 1e-6, `pouco tempo de leitura: ${T}`);
    if (!r.junto) for (const x of m.trilhas) if (!x.luz && x.nome !== 'voz' && x.a > v.a && x.a < some - m.ini + 0.15 - 1e-6) exige(false, `${x.nome} anda com o balão aberto: ${T}`);
    console.log(`${k + 1}. ${s1(m.ini)} a ${s1(m.fim)} | fala ${s1(m.ini + v.a)} a ${s1(some)} | ${r.f.join(' / ')} | ${Object.keys(r.moves).map((x) => { const q = m.trilhas.find((y) => y.nome === x); return `${x} ${s1(m.ini + q.a)} a ${s1(m.ini + q.b)}`; }).join(', ')}`); });
}
// contas da caixa: em fração exata e contando todas as saídas possíveis, uma por uma
{ const bolas = ['a', 'a', 'a', 'l', 'l']; let az = 0, la = 0, todas = 0; bolas.forEach((p, i) => bolas.forEach((q, j) => { if (i === j) return; todas++; if (p === 'a' && q === 'a') az++; if (p === 'l' && q === 'l') la++; }));
  exige(todas === 5 * 4 && az === 3 * 2 && la === 2 * 1, 'produtos da caixa'); const s = az + la, d = mdc(s, todas); exige(s === 8 && d === 4 && s / d === 2 && todas / d === 5, 'resposta da caixa');
  console.log(`\ncaixa: azul e azul ${az}/${todas}; laranja e laranja ${la}/${todas}; soma ${s}/${todas}; por ${d}: ${s / d}/${todas / d}`); }
{ const { LISTA, V, PASSA } = await import(F + 'M14.1.mjs'), o = [...LISTA].sort((a, b) => a - b), s = o.reduce((a, b) => a + b, 0), vezes = (x) => o.filter((y) => y === x).length, max = Math.max(...o.map(vezes)), moda = [...new Set(o.filter((x) => vezes(x) === max))];
  exige(String(o) === String(V), 'ordem'); exige(s === 20 && s / o.length === 4, 'média'); exige(o[2] === 3, 'mediana'); exige(String(moda) === '2', 'moda única'); const p = [...o]; PASSA.forEach(([c, , d]) => { p[c]--; p[d]++; }); exige(p.every((x) => x === 4), 'pilhas iguais');
  console.log(`média: ordem ${o}; moda ${moda} (${max} vezes); mediana ${o[2]}; soma ${s}; média ${s / o.length}; depois de repartir ${p}`); }
console.log(erros.length ? '\nERROS:\n' + erros.join('\n') : '\nTudo certo.'); process.exitCode = erros.length ? 1 : 0;
