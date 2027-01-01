/** Confere flashcards no corretor do site (fábrica, 16/12/2026; ampliado em 22/12/2026).
 *  Uso: npx vite-node scripts/confere_flash.ts <arquivo.json> [ids-trocados.json]
 *  O arquivo é {<matéria>: [cartões]} (o dic de cada matéria, se houver, vai em {<m>_dic: [...]}). O segundo, opcional, traz
 *  os ids aposentados: uma lista de ids, ou objetos com o campo `de` (ou `antigo`), por matéria ou não.
 *  Na saída (JSON), por matéria, os problemas a corrigir:
 *  - o verso e cada `aceita` dão "certo"; cada `quase` dá "quase"; "é <verso>" também dá "certo" (menos em Português);
 *  - nenhuma resposta repetida na matéria, nem `quase` que seja a resposta de outro cartão;
 *  - `essencial` com no máximo um item, e cada palavra dele, sozinha, só dá "certo" se for o verso ou estiver em `aceita`;
 *  - pedaço de fórmula aceita, "não", "menos" e "mais" não dão "certo";
 *  - id repetido (em qualquer matéria) ou aposentado.
 *  No canal de avisos (stderr), o que é para olhar: palavra solta de uma forma aceita que dá "certo" e
 *  pergunta que, copiada, dá "certo" (ela traz a resposta). Em Português (30/12/2026), no cartão que cobra a forma da
 *  palavra ("Que forma corrige...", "como fica..."): a outra flexão da resposta que dá "certo" ("vendi" por "Vendia") e
 *  a outra forma que não aparece na pergunta nem em `quase`. É ela que protege o cartão do erro de digitação que fica
 *  entre as duas (formaDaPergunta, grafia.ts). */
import fs from 'node:fs';
import { criaCorretor, ehFormula, norm } from '../src/logica/correcao';
import type { Flashcard } from '../src/dados/tipos';

const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) as Record<string, Flashcard[]>;
/** ids aposentados, em qualquer dos formatos aceitos */
function idsDe(x: unknown): string[] {
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap(idsDe);
  if (x && typeof x === 'object') { const o = x as Record<string, unknown>; const de = o.de ?? o.antigo; return de !== undefined ? idsDe(de) : Object.values(o).filter((v) => typeof v === 'object').flatMap(idsDe); }
  return [];
}
const aposentados = new Set(process.argv[3] ? idsDe(JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))).filter((x) => /^[a-z]+-[a-z]?\d+$/.test(x)) : []);
const VAZIAS = /^(de|do|da|dos|das|o|a|os|as|e|em|no|na|nos|nas|por|para|com|que|ao|the|to|of)$/;
const palavras = (s: string) => String(s || '').split(/[\s,;()/]+/).filter((w) => w && !VAZIAS.test(norm(w)));
/** Português: a pergunta cobra a forma da palavra, e não o nome de um conceito */
const COBRA_FORMA = /que forma|como fica|que (pronome|verbo|artigo|adjetivo)\b|que palavra (entra|corrige|completa|substitui)|no (plural|singular|feminino|masculino)\b/i;
/** outras flexões prováveis de uma palavra (gênero, número, pessoa e tempo), sem garantia de que todas existam: servem
 *  só para procurar a que o corretor deixaria passar por erro de digitação */
function flexoes(w: string): string[] {
  const r = new Set<string>(), troca = (fim: RegExp, por: string[]) => { if (fim.test(w)) for (const x of por) r.add(w.replace(fim, x)); };
  troca(/([^aeiou])[aeo]$/, ['a', 'e', 'o', 'as', 'es', 'os', 'am', 'em', 'ou', 'ei', 'ar', 'er', 'ava'].map((x) => '$1' + x));
  troca(/([^aeiou])[aeo]s$/, ['a', 'e', 'o', 'as', 'es', 'os'].map((x) => '$1' + x));
  troca(/ia$/, ['i', 'iam', 'ias', 'eu', 'iu', 'e', 'em']);
  troca(/ou$/, ['o', 'ei', 'a', 'aram', 'ava']);
  troca(/ei$/, ['e', 'o', 'ou', 'a']);
  troca(/i$/, ['ia', 'iu', 'o', 'a', 'e', 'eu']);
  troca(/iu$/, ['i', 'ia', 'e', 'iram']);
  troca(/m$/, ['', 'ns']);
  troca(/ns$/, ['m']);
  troca(/is$/, ['l']);
  troca(/l$/, ['is']);
  troca(/r$/, ['ra', 'res', 'ras']);
  r.delete(w);
  return [...r];
}
/** w é outra forma de k: o mesmo começo, com o fim diferente */
function outraForma(w: string, k: string): boolean {
  let n = 0;
  while (n < w.length && n < k.length && w[n] === k[n]) n++;
  return w !== k && Math.abs(w.length - k.length) <= 3 && n >= Math.max(3, Math.min(w.length, k.length) - 2);
}
const out: Record<string, string[]> = {}, avisos: Record<string, string[]> = {};
const vistos = new Map<string, string>();
for (const m of Object.keys(d).filter((k) => !k.endsWith('_dic') && !k.startsWith('_'))) {
  const cartoes = d[m];
  const corr = criaCorretor(cartoes, (d[m + '_dic'] as unknown as { termo: string; formas: string[] }[]) || [], m);
  const prob: string[] = [], av: string[] = [];
  const versos = new Map<string, string>();
  for (const c of cartoes) {
    const v = (r: string) => corr(c, r).veredito, aceita = c.aceita || [], ess = c.essencial || [];
    for (const r of [c.verso, ...aceita]) { const x = v(r); if (x !== 'certo') prob.push(`${c.id}: aceita "${r}" dá ${x}`); }
    if (m !== 'por') { const x = v('é ' + c.verso); if (x !== 'certo') prob.push(`${c.id}: "é ${c.verso}" dá ${x}`); }
    for (const r of c.quase || []) { const x = v(r); if (x !== 'quase') prob.push(`${c.id}: quase "${r}" dá ${x}`); }
    const k = norm(c.verso);
    if (versos.has(k)) prob.push(`${c.id}: mesma resposta que ${versos.get(k)} ("${c.verso}")`);
    versos.set(k, c.id);

    if (ess.length > 1) prob.push(`${c.id}: essencial com ${ess.length} itens (cabe um só)`);
    const formas = new Set([c.verso, ...aceita].map(norm)), jaDita = new Set<string>();
    const solta = (r: string) => { const n = norm(r); if (!n || formas.has(n) || jaDita.has(n)) return false; jaDita.add(n); return v(r) === 'certo'; };
    for (const w of ess.flatMap(palavras)) if (solta(w)) prob.push(`${c.id}: "${w}", palavra solta do essencial, dá certo e não é o verso nem está em aceita`);
    for (const f of [c.verso, ...aceita].filter(ehFormula)) {
      for (const w of f.split(/[=≡\-–−]|(?<=[\d₀-₉])(?=[A-Z(])/).filter((x) => x && x !== f)) if (solta(w)) prob.push(`${c.id}: "${w}", pedaço da fórmula "${f}", dá certo`);
    }
    for (const w of ['não', 'menos', 'mais', 'ou não']) if (solta(w)) prob.push(`${c.id}: "${w}" sozinho dá certo`);
    if (solta(c.frente)) av.push(`${c.id}: a pergunta copiada dá certo (ela traz a resposta?)`);
    for (const w of [c.verso, ...aceita].flatMap(palavras)) if (solta(w)) av.push(`${c.id}: "${w}", palavra solta de uma forma aceita, dá certo (${c.verso})`);
    // a palavra de até 4 letras não tem tolerância no fim: não precisa da proteção
    if (m === 'por' && COBRA_FORMA.test(c.frente) && !/\s/.test(c.verso.trim())) {
      const alvo = c.verso.trim().toLowerCase(), base = norm(alvo.split('-')[0]), resto = alvo.includes('-') ? alvo.slice(alvo.indexOf('-')) : '';
      if (base.length >= 5) {
        for (const f of flexoes(base)) if (solta(f + resto)) av.push(`${c.id}: "${f + resto}", outra flexão de "${c.verso}", dá certo`);
        const ditas = [c.frente, ...(c.quase || [])].flatMap((t) => norm(t).split(/[^\p{L}]+/u)).filter(Boolean);
        if (!ditas.some((w) => outraForma(w, base))) av.push(`${c.id}: a pergunta cobra a forma "${c.verso}", mas a outra forma não está nela nem em quase (pôr em quase)`);
      }
    }

    if (vistos.has(c.id)) prob.push(`${c.id}: id repetido (também em ${vistos.get(c.id)})`);
    vistos.set(c.id, m);
    if (aposentados.has(c.id)) prob.push(`${c.id}: id aposentado (o cartão que trocou de assunto leva id novo)`);
  }
  for (const c of cartoes) for (const q of c.quase || []) { const o = versos.get(norm(q)); if (o && o !== c.id) prob.push(`${c.id}: quase "${q}" é a resposta de ${o}`); }
  out[m] = prob;
  if (av.length) avisos[m] = av;
}
console.log(JSON.stringify(out, null, 1));
if (Object.keys(avisos).length) console.error('AVISOS (para olhar, não é erro):\n' + JSON.stringify(avisos, null, 1));
