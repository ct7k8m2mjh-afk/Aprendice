// Linhas do quadro que o motor acrescenta à animação porque não casam com nenhuma conta dos passos (questões já
// revisadas de Matemática, ids de mat-achados.jsonl). Uso: cd app && npx vite-node ../ferramentas/super-revisao/quadro-sobra.ts
// Saída: trabalho/quadro-sobra.json; imprime: questões com sobra, ids revisados, arquivos, questões com quadro e conta.
import { montaRoteiro } from '../../app/src/logica/motorConta';
import * as fs from 'fs';
import * as path from 'path';
const repo = path.resolve(__dirname, '../..'); // raiz do repositório, calculada a partir deste arquivo
const raiz = repo + '/app/conteudo-fonte';
const sr = repo + '/docs/revisao-site/super-revisao/';
const achados = ['mat-achados.jsonl', 'mat-b-achados.jsonl'].map((n) => sr + n).filter((f) => fs.existsSync(f));
const ids = new Set(achados.map((f) => fs.readFileSync(f, 'utf8')).join('\n').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l).id; } catch { return null; } }));
const arqs = fs.readdirSync(raiz + '/provas').filter((p) => fs.statSync(raiz + '/provas/' + p).isDirectory()).flatMap((p) => fs.readdirSync(raiz + '/provas/' + p).filter((f) => /^resolucoes(-mat)?\.json$/.test(f)).map((f) => path.join(raiz, 'provas', p, f)));
arqs.push(raiz + '/correcoes-res/mat.json');
const out: any[] = []; let cont = 0;
for (const f of arqs) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const [k, v] of Object.entries<any>(d)) {
    if (!ids.has(k) || !v || typeof v !== 'object') continue;
    const r = { ...(v.resolucao || v), quadro: v.quadro || (v.resolucao || v).quadro };
    if (!r.quadro || !r.quadro.length || !(r.passos || []).some((p: any) => p.conta)) continue;
    try {
      const rt: any = montaRoteiro(r, 'mat');
      cont++; const ex = rt.linhas.filter((l: any) => l.doQuadro).map((l: any) => l.texto);
      if (ex.length) out.push({ id: k, arq: f.replace(raiz + '/', ''), extras: ex });
    } catch (e) { out.push({ id: k, erro: String(e) }); }
  }
}
fs.writeFileSync(sr + 'trabalho/quadro-sobra.json', JSON.stringify(out, null, 1));
console.log(out.length, ids.size, arqs.length, cont);
