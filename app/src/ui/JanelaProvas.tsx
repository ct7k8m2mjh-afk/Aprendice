import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { atualiza } from '../estado/loja';
import type { Estado } from '../estado/tipos';
import { EscolhaProvas } from '../telas/EscolhaProvas';
import { Icone } from './Icone';

/** Janela (não ocupa a tela inteira) para o aluno marcar as provas que vai fazer; cada marca já vale no perfil.
 *  Usada no Início (o "+" das abas da prova em destaque) e em Meu perfil ("Escolher provas"). */
export function JanelaProvas({ e, aoFechar }: { e: Estado; aoFechar: () => void }) {
  const valor = e.perfil?.provasAlvo || [];
  const janela = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === 'Escape') aoFechar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aoFechar]);
  // o foco entra na janela ao abrir e volta para o botão que a abriu ao fechar
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    janela.current?.focus();
    return () => { antes?.focus?.(); };
  }, []);
  const muda = (v: string[]) => atualiza((x) => (x.perfil ? { ...x, perfil: { ...x.perfil, provasAlvo: v } } : x));
  // vai para o fim da página: dentro do Início, os blocos de cima cobririam a janela
  return createPortal(
    <div className="veu" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) aoFechar(); }}>
      <div ref={janela} tabIndex={-1} className="janela in2-janela" role="dialog" aria-modal="true" aria-labelledby="in2-jan-tit">
        <div className="cab">
          <h2 id="in2-jan-tit">Provas que você vai fazer</h2>
          <button className="btn-ic" onClick={aoFechar} aria-label="Fechar"><Icone nome="fechar" /></button>
        </div>
        <div className="corpo"><EscolhaProvas valor={valor} aoMudar={muda} /></div>
        <div className="in2-jan-pe"><button type="button" className="btn" onClick={aoFechar} disabled={!valor.length}>Pronto</button></div>
      </div>
    </div>,
    document.body,
  );
}
