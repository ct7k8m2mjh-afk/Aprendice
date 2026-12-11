// Índice leve do Início (07/12/2026): o Início lê conteudo/indice-inicio.json no lugar dos 9 bancos. A revisão tem de
// dar exatamente o mesmo resultado com o índice e com o banco completo: vencidas (e a ordem delas), fila do dia,
// próximos dias, filtro de região e a questão que entra no lugar de uma retirada.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { monta, montaLeve, type LinhaIndice, type MateriaRevisao } from '../dados/conteudo';
import type { MateriaId, Questao } from '../dados/tipos';
import { questoesVencidas } from '../logica/estatisticas';
import { soDaRegiao, type RegiaoId } from '../logica/regiao';
import { DIA, filaDe, iniDia, type Agenda } from '../logica/revisao';
import { retiradasDe } from '../estado/migracao';
import { estadoMateriaVazio, estadoVazio, type Estado, type EstadoMateria, type Tentativa } from '../estado/tipos';
import { semanaDeRevisao } from '../telas/Inicio';

const DEST = join(__dirname, '..', '..', 'public', 'conteudo');
const ARQ = join(DEST, 'indice-inicio.json');
const MATS: MateriaId[] = ['mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs'];
const temIndice = existsSync(ARQ) && MATS.every((m) => existsSync(join(DEST, m, 'banco.json')));

describe.skipIf(!temIndice)('índice leve do Início = banco completo', () => {
  const indice = temIndice ? (JSON.parse(readFileSync(ARQ, 'utf-8')) as { v: number; m: Record<string, LinhaIndice[]> }) : null;
  const ler = (m: MateriaId, f: string) => JSON.parse(readFileSync(join(DEST, m, f), 'utf-8'));
  const completas = temIndice ? MATS.map((m) => monta(m, ler(m, 'banco.json') as Questao[], ler(m, 'materia.json'), undefined, false)) : [];
  const leves = temIndice ? MATS.map((m) => montaLeve(m, indice!.m[m])) : [];

  it('mesmas questões, na mesma ordem, em cada conteúdo', () => {
    expect(indice!.v).toBe(1);
    MATS.forEach((m, k) => {
      const c = completas[k], l = leves[k];
      expect(l.banco.map((q) => q.id), m).toEqual(c.banco.map((q) => q.id));
      expect([...l.porSub.keys()].sort(), m).toEqual([...c.porSub.keys()].sort());
      for (const [sub, qs] of c.porSub) expect(l.porSub.get(sub)!.map((q) => q.id), `${m} ${sub}`).toEqual(qs.map((q) => q.id));
      expect(l.retiradas!.map((q) => q.id), m).toEqual(c.retiradas!.map((q) => q.id));
    });
  });

  // alunos sintéticos: erros, acertos espaçados e respostas em questões retiradas, espalhados por 40 dias
  const agora = new Date(2026, 11, 7, 15).getTime();
  let semente = 1;
  const sorte = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  function aluno(n: number): Estado {
    const e = estadoVazio();
    e.perfil = { nome: 'T', email: 't@t', provasAlvo: ['enem', 'fuvest'], meta: 150, criadoEm: agora - 60 * DIA };
    for (const c of completas) {
      const s: EstadoMateria = estadoMateriaVazio();
      const qs = [...c.banco.filter(() => sorte() < n / c.banco.length), ...retiradasDe(c.id).filter(() => sorte() < 0.05).map((r) => ({ id: r.id }))];
      for (const q of qs) {
        const t0 = agora - Math.floor(sorte() * 40) * DIA - 3600e3;
        const tent: Tentativa[] = [{ letra: 'A', ok: sorte() < 0.5, ts: t0, seg: 90 }];
        if (sorte() < 0.5) tent.push({ letra: 'B', ok: sorte() < 0.7, ts: t0 + Math.ceil(sorte() * 8) * DIA, seg: 90 });
        s.q[q.id] = { tent: tent.filter((t) => t.ts < agora) };
      }
      e.materias[c.id] = s;
    }
    return e;
  }

  const ag: Agenda = { prova: null, desde: 0 };
  const REGIOES: (Set<RegiaoId> | null)[] = [null, new Set<RegiaoId>(['sp', 'nac']), new Set<RegiaoId>(['sul', 'nac']), new Set<RegiaoId>(['ne'])];

  it('vencidas (com a substituta das retiradas), filtro de região e próximos dias iguais', () => {
    for (const n of [20, 120, 400]) {
      const e = aluno(n);
      MATS.forEach((m, k) => {
        const s = e.materias[m]!;
        const vc = questoesVencidas(completas[k], s, agora, ag).map((q) => q.id);
        const vl = questoesVencidas(leves[k] as MateriaRevisao, s, agora, ag).map((q) => q.id);
        expect(vl, `${m} n=${n}`).toEqual(vc);
        for (const conj of REGIOES) {
          expect(soDaRegiao(questoesVencidas(leves[k], s, agora, ag), conj).map((q) => q.id), `${m} região`)
            .toEqual(soDaRegiao(questoesVencidas(completas[k], s, agora, ag), conj).map((q) => q.id));
          const fut = (mc: MateriaRevisao) => soDaRegiao(mc.banco.filter((q) => { const f = filaDe(s.q[q.id], ag); return f && f.vence > agora && f.vence < iniDia(agora) + 7 * DIA; }), conj).map((q) => q.id);
          expect(fut(leves[k]), `${m} futuras`).toEqual(fut(completas[k]));
        }
      });
      for (const filtro of ['minha', 'todas'] as const) {
        e.pref.filtroRegiao = filtro;
        expect(semanaDeRevisao(leves, e, agora, ag), `semana n=${n} ${filtro}`).toEqual(semanaDeRevisao(completas, e, agora, ag));
      }
      expect(semanaDeRevisao(completas, e, agora, ag)[0].n, 'o teste precisa ter revisão vencida').toBeGreaterThan(0);
    }
  });
});
