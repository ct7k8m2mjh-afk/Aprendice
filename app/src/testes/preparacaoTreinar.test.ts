// "Treinar", em Sua preparação (Início): o texto ao lado fala dos temas que mais caem, e o botão só abria a página da matéria
// (defeito de 30/12/2026). Leva ao Treino geral daquela matéria, que existe nas nove.
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Preparacao } from '../ui/inicio/Preparacao';
import { MATERIAS_COM_CONTEUDO } from '../dados/conteudo';
import { nomeMateria } from '../dados/materias';
import type { Preparacao as Prep } from '../logica/inicio';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const DEST = join(__dirname, '..', '..', 'public', 'conteudo');

let raiz: Root | null = null;
let onde = '';
function Onde() { const l = useLocation(); onde = l.pathname + l.search; return null; }
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; });

describe('Treinar leva ao Treino geral da matéria', () => {
  for (const m of MATERIAS_COM_CONTEUDO) {
    it(nomeMateria(m), () => {
      const linha = { m, temas: 12, treinados: 0, peso: 10, acerto: null };
      const prep = { materias: [linha], temas: 12, treinados: 0, comProgresso: false, daProva: true, faltas: [linha] } as Prep;
      const el = document.createElement('div');
      document.body.appendChild(el);
      raiz = createRoot(el);
      act(() => raiz!.render(createElement(MemoryRouter, null, createElement(Onde), createElement(Preparacao, { prep, prova: 'enem', aoEscolherProva: () => {} }))));
      act(() => el.querySelector<HTMLButtonElement>(`[aria-label="Treinar ${nomeMateria(m)}"]`)!.click());
      expect(onde).toBe(`/m/${m}/treino`);
    });
    // sem questão, frase e cartão a rota do treino devolve o aluno à página da matéria (telas/Treino.tsx, semTreino)
    it.skipIf(!existsSync(join(DEST, m, 'materia.json')))(`${nomeMateria(m)}: o treino tem questões para sortear`, () => {
      const mat = JSON.parse(readFileSync(join(DEST, m, 'materia.json'), 'utf-8'));
      expect(mat.essencial.abc.length).toBeGreaterThan(0);
    });
  }
});
