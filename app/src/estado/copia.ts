import { pegaEstado } from './loja';

/** Baixa uma cópia do progresso (Configurações > Meus dados e o painel Meu perfil): aprendice-progresso-AAAA-MM-DD.json. */
export function baixaProgresso(): void {
  const blob = new Blob([JSON.stringify(pegaEstado(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `aprendice-progresso-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
