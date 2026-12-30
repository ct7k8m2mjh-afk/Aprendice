/**
 * Leva às matérias as respostas dos simulados de prova inteira que já estavam entregues (30/12/2026; regra em
 * logica/tentativasSimulado.ts). Roda sempre que chega um resultado ainda não levado: o que estava no aparelho, o que veio
 * da nuvem ou de um arquivo, ou o entregue sem rede. Não é uma mudança do aluno: não mexe no desempate entre aparelhos.
 */
import { useEffect } from 'react';
import { carregaIndiceRevisao } from '../dados/conteudo';
import { carregaIrmas } from '../dados/irmas';
import { casasDoBanco, porTrazer, trazSimulados } from '../logica/tentativasSimulado';
import { pegaEstado, substituiSemMarcar } from './loja';
import type { SimuladoFeito } from './tipos';

export function useTrazSimulados(feitos: SimuladoFeito[]) {
  useEffect(() => {
    if (!feitos.some(porTrazer)) return;
    let vivo = true;
    Promise.all([carregaIndiceRevisao(), carregaIrmas()]).then(([mats, irmas]) => {
      if (!vivo || !irmas) return;
      const antes = pegaEstado(), depois = trazSimulados(antes, casasDoBanco(mats), irmas);
      if (depois !== antes) substituiSemMarcar(depois);
    }).catch(() => { /* sem rede: tenta na próxima abertura */ });
    return () => { vivo = false; };
  }, [feitos]);
}
