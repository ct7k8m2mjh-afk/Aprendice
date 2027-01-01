/**
 * UMA AULA NA FOLHA ORGANIZADA: as mesmas partes, na mesma ordem, em toda página (dono, 22/12/2026). À esquerda, o que é
 * preciso entender: título, ideia, regra (a única caixa azul) e figura. À direita, o que é preciso usar: por quê ou tabela,
 * exemplo em passos, um caso a mais e o cuidado. Vale para a parada de uma lição e para o tópico sem lição.
 */
import type { ReactNode } from 'react';
import { minuscula, type Folha, type RegraFolha, type TabFolha } from '../../../logica/folha';
import { Exemplo, Figura, IcSeta, kf, T, type Mesa } from './Caderno';

/** célula que explica com palavras ("base vezes altura") ao lado de uma conta: a letra dela é a do apoio. Na regra, quando a linha não tem conta
 *  ("base · altura", "k vezes"), as palavras são o que se guarda e ficam grandes, à mão */
const eFala = (x: string) => { const t = x.replace(/\$[^$]*\$/g, ' ').replace(/\[(?:sen|cos|r|n):/g, ' '); return !/=/.test(t) && (t.match(/\p{L}{3,}/gu) || []).some((p) => !/^(sen|cos|tg|log|sec|cotg|cossec|arc|det)$/i.test(p)); };
const comFracao = (x: string) => /\\frac|\[[mdb]:/.test(x);
export function Tabela({ t, toks, regra }: { t: TabFolha; toks?: string[]; regra?: boolean }) {
  const mao = !t.txt, temConta = (l: string[]) => l.some((x, i) => (i > 0 || !!t.sem1) && !eFala(x));
  return (
    <table className={t.sem1 ? 'fo-sem1' : undefined}>
      {t.cab && t.cab.length > 0 && <thead><tr>{t.cab.map((x, i) => <th key={i} scope="col"><T c="cel" t={x} /></th>)}</tr></thead>}
      <tbody>
        {t.lin.map((l, j) => (
          <tr key={j} className={l.some(comFracao) ? 'fo-alta' : undefined}>
            {l.map((x, i) => (i || t.sem1 ? <td key={i} className={kf(/^(\[(sen|cos):)?[+−]\]?$/.test(x) ? 'sinal' : mao && eFala(x) && (!regra || temConta(l)) && 'fala') || undefined}><T c="cel" t={x} mao={mao} toks={toks} /></td> : <th key={i} scope="row"><T c="cel" t={x} toks={toks} /></th>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
/** tabela de frases em que a 1ª coluna é um nome curto ("Direta", "f(x) + k"): é ele que se guarda. Com nome comprido, o que se guarda é a outra coluna */
const nomeCurto = (t?: TabFolha) => !!t?.txt && !t.sem1 && t.lin.every((l) => l[0].replace(/\$|\[(?:sen|cos|r|n):|\]|\*\*/g, '').length <= 14);
/** a regra: a conta à mão, a frase para guardar ou a tabela para decorar */
export function Regra({ r, toks }: { r: RegraFolha; toks?: string[] }) {
  return (
    <div className={kf('regra', r.tabela ? 'quadro' : r.conta ? 'mao' : '', r.tabela?.larga && 'larga', r.tabela?.txt && 'txt', nomeCurto(r.tabela) && 'nome', !!r.tabela && r.tabela.lin.length <= 4 && 'dobro', r.alta && 'alta')}>
      {r.conta && <T tag="div" c="g" t={r.conta} mao />}
      {r.txt && <T tag="div" c="t" t={r.txt} toks={toks} />}
      {r.tabela && <Tabela t={r.tabela} toks={toks} regra />}
      {r.nota && <T tag="div" c="n" t={r.nota} toks={toks} />}
    </div>
  );
}

/** qual dos quatro riscos de giz vai embaixo do título (folha.css): sai das letras dele, sempre o mesmo na página */
const gizDaPagina = (t: string) => ([...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 4) + 1;

export interface PropsAula {
  f: Folha; M: Mesa; toks?: string[];
  /** marca-texto do aluno, por parágrafo (na ordem de `paragrafosDaFolha`) */ faixas?: (i: number) => [number, number][] | undefined;
  /** botões do pé */ pe: ReactNode;
}
/** as duas folhas de uma aula */
export function aula({ f, M, toks, faixas, pe }: PropsAula): { esq: ReactNode; dir: ReactNode } {
  const nPq = f.porque?.txt.length || 0, i0 = f.ideia.length, iMais = i0 + nPq, iCuid = iMais + (f.mais?.length || 0);
  const par = (t: string, i: number) => <T key={i} tag="p" t={t} toks={toks} faixas={faixas?.(i)} data-i={i} />;
  const esq = (
    <>
      <h1 className={kf(`gz${gizDaPagina(f.titulo)}`)}><T t={f.titulo} toks={toks} /></h1>
      <div className="fo-ideia">{f.ideia.map((x, i) => par(x, i))}</div>
      <Regra r={f.regra} toks={toks} />
      <Figura f={f.fig} M={M} />
    </>
  );
  const dir = (
    <>
      {f.porque && (
        <section className="fo-sec"><T tag="h2" t={f.porque.tit} />{f.porque.txt.map((x, i) => par(x, i0 + i))}
          {f.porque.conta && <div className="fo-tab"><T tag="div" c="conta linha-conta" t={f.porque.conta} mao /></div>}
        </section>
      )}
      {f.tabela && <section className="fo-sec">{f.tabela.tit && <T tag="h2" t={f.tabela.tit} />}<div className={kf('tab', f.tabela.txt && 'txt')}><Tabela t={f.tabela} toks={toks} /></div></section>}
      <section className="fo-sec"><Exemplo e={f.exemplo} toks={toks} M={M} /></section>
      {(f.mais || []).map((m, i) => <section className="fo-sec" key={i}><T tag="h2" t={m.tit} />{par(m.txt, iMais + i)}</section>)}
      <div className="fo-cuid"><b>Cuidado:</b> <T t={minuscula(f.cuidado)} toks={toks} faixas={faixas?.(iCuid)} data-i={iCuid} /></div>
      <div className="fo-pe">{pe}</div>
    </>
  );
  return { esq, dir };
}

/** o botão que leva adiante e "Levar para a véspera" */
export function PeAula({ rotulo, ir, naVespera, levar }: { rotulo: string; ir: () => void; naVespera: boolean; levar: () => void }) {
  return (
    <>
      <button className="fo-bt-ir" type="button" onClick={ir}>{rotulo}<IcSeta /></button>
      <button className="fo-bt-2" type="button" aria-pressed={naVespera} onClick={levar}>{naVespera ? 'Está na véspera' : 'Levar para a véspera'}</button>
    </>
  );
}
