/**
 * Irmãs das questões de prova: conteudo/duplicatas-provas.json (scripts/converte.py, liga_provas) diz, para a questão da
 * prova completa que já existia no banco com outro id, qual é ela ("matéria/id"). O simulado da prova inteira usa a lista
 * para gravar a resposta na questão certa (logica/tentativasSimulado.ts).
 */
import { useEffect, useState } from 'react';
import type { Irmas } from '../logica/tentativasSimulado';

const PREVIA = import.meta.env.VITE_PREVIA === '1';

let irmas: Promise<Irmas | null> | null = null;
/** null: a lista não abriu agora (sem rede); a próxima chamada tenta de novo. */
export function carregaIrmas(): Promise<Irmas | null> {
  if (!irmas) {
    irmas = PREVIA ? Promise.resolve({}) : fetch(import.meta.env.BASE_URL + 'conteudo/duplicatas-provas.json')
      .then((r) => (r.ok ? (r.json() as Promise<Irmas>) : null)).catch(() => null);
    irmas.then((x) => { if (!x) irmas = null; });
  }
  return irmas;
}

/** undefined enquanto carrega; null se não abriu. */
export function useIrmas(): Irmas | null | undefined {
  const [d, setD] = useState<Irmas | null | undefined>(undefined);
  useEffect(() => { let vivo = true; carregaIrmas().then((x) => vivo && setD(x)); return () => { vivo = false; }; }, []);
  return d;
}
