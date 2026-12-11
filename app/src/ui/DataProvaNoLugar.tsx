import { useEffect, useRef, useState } from 'react';
import { atualiza } from '../estado/loja';
import { diaDaData, iniDia } from '../logica/revisao';

/** Grava (ou apaga, com valor vazio) a data de uma prova-alvo no perfil. A mesma regra de Meu perfil. */
export function salvaDataProva(id: string, valor: string) {
  atualiza((x) => {
    if (!x.perfil) return x;
    const d = { ...(x.perfil.datasProva || {}) };
    if (valor) d[id] = valor; else delete d[id];
    return { ...x, perfil: { ...x.perfil, datasProva: d } };
  });
}

/** Data de hoje no formato do campo de data ("2026-12-03"), no fuso do aparelho. */
function hojeIso(agora = Date.now()): string {
  const d = new Date(agora);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * "Informar a data" preenchido ali mesmo (pedido do dono, 03/12/2026: não leva para outra aba, por praticidade).
 * O botão vira um campo de data no mesmo lugar e abre o calendário do navegador; ao escolher, a data vale no perfil.
 * Esc ou sair do campo sem escolher volta ao botão. Data antes de hoje não vale.
 */
export function DataProvaNoLugar({ id, valor, rotulo, className, rotuloAcessivel }: {
  id: string; valor?: string; rotulo: React.ReactNode; className?: string; rotuloAcessivel?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const c = campo.current;
    if (!c) return;
    c.focus();
    try { (c as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); } catch { /* sem calendário nativo: o aluno digita */ }
  }, [aberto]);
  const min = hojeIso();
  const escolhe = (v: string) => {
    if (!v) return;
    const dia = diaDaData(v);
    if (dia == null) return;
    if (dia < iniDia(Date.now())) { setAviso('Escolha uma data a partir de hoje.'); return; }
    setAviso('');
    salvaDataProva(id, v);
    setAberto(false);
  };
  if (!aberto) {
    return (
      <button type="button" className={className} onClick={() => setAberto(true)} aria-label={rotuloAcessivel}>{rotulo}</button>
    );
  }
  return (
    <span className="dp-lugar">
      <input ref={campo} type="date" className={(className || '') + ' dp-campo'} min={min} defaultValue={valor || ''}
        aria-label={rotuloAcessivel || 'Data da prova'}
        onChange={(ev) => { if (ev.target.value.length === 10) escolhe(ev.target.value); }}
        onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); setAviso(''); setAberto(false); } if (ev.key === 'Enter') escolhe((ev.target as HTMLInputElement).value); }}
        onBlur={() => { setTimeout(() => setAberto(false), 150); }} />
      {aviso && <small className="dp-aviso" role="alert">{aviso}</small>}
    </span>
  );
}
