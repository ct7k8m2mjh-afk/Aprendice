import { useLayoutEffect, useRef, useState } from 'react';
import { urlRevisao, type VisualSlide } from '../../dados/revisao';
import type { MateriaId } from '../../dados/tipos';
import { animaEntrada } from '../motorAnima';
import { Icone } from '../Icone';

/**
 * Imagem do slide (só as de visual.foto, com autor, licença e origem sempre visíveis), servida pelo próprio site.
 * Entra pelo motor único (surge e assenta). O roteiro de produção (`visual.movimento`, `visual.descricao`) NUNCA aparece
 * para o aluno (auditoria A1): o que o motor ainda não desenha fica pedido em docs/revisao/PEDIDOS-MOTOR.md.
 * Imagem sensível (o roteiro pede um aviso antes): primeiro o aviso, a imagem só quando o aluno escolhe ver.
 */
export function FotoSlide({ m, v, anima = true, semAlt }: { m: MateriaId; v: VisualSlide; anima?: boolean; /** a descrição responde a pergunta do slide: calada enquanto o aluno escreve */ semAlt?: boolean }) {
  const foto = v.foto!;
  const aviso = avisoDe(v);
  const [ver, setVer] = useState(!aviso);
  const img = useRef<HTMLImageElement>(null);
  const menos = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useLayoutEffect(() => {
    if (!ver || menos || !anima || !img.current) return;
    const c = animaEntrada(img.current);
    return () => c.cancela();
  }, [ver, menos, anima]);
  return (
    <figure className={'rv-vis rv-foto' + (reduzida(v) ? ' reduzida' : '')}>
      {ver ? (
        <img ref={img} src={urlRevisao(m, foto.img!)} alt={(!semAlt && v.alt) || ''} loading="lazy" />
      ) : (
        <div className="rv-foto-aviso" role="note">
          <Icone nome="info" tam={20} />
          <p><b>Antes da imagem:</b> {aviso}</p>
          <button type="button" className="btn sec peq" onClick={() => setVer(true)}><Icone nome="olho" tam={16} />Ver a imagem</button>
        </div>
      )}
      <figcaption className="rv-credito">
        {rotuloImagem(v)}: {foto.autor} · {foto.licenca} · <a href={foto.url} target="_blank" rel="noreferrer noopener">{origem(foto.url)} <Icone nome="externo" tam={12} /></a>
      </figcaption>
    </figure>
  );
}

/**
 * "Foto", "Pintura", "Gravura", "Mapa"... pelo que a descrição diz que a imagem É: só o começo dela conta. Uma foto de gente com pintura corporal
 * é foto, e um retrato pintado não é (31/12/2026: 5 fotos saíam como "Pintura"; pinturas, desenhos e iluminuras, como "Foto"). Na dúvida, "Imagem".
 * A tabela traz as que a descrição não diz ou diz de um jeito em cada slide, olhadas uma a uma: a mesma imagem tem sempre o mesmo rótulo.
 */
const ROTULO_ARQUIVO: Record<string, string> = {
  'sanzio-01-plato-aristotle': 'Pintura', 'mona-lisa-by-leonardo-da-vinci-from-c2rmf-retouched': 'Pintura', 'portrait-of-niccol-machiavelli-by-santi-di-tito': 'Pintura',
  'jean-jacques-rousseau-painted-portrait': 'Pintura', 'frans-hals-portret-van-ren-descartes': 'Pintura', 'painting-of-david-hume': 'Pintura', 'immanuel-kant-gemaelde-1': 'Pintura',
  'louis-xiv-of-france': 'Pintura', 'a-brazilian-family-in-rio-de-janeiro-by-jean-baptiste-debret-1839': 'Pintura',
  'encyclopedie-frontispice-full': 'Gravura', panopticon: 'Gravura', 'duck-rabbit-illusion': 'Imagem',
  'max-weber-1918': 'Foto', 'getulio-vargas-1930': 'Foto', 'santos-dumont-voa-em-seu-14-bis-campo-de-bagatelle-1-13792-0000-0000-acervo-do-m': 'Foto',
};
export function rotuloImagem(v: VisualSlide): string {
  const arq = ROTULO_ARQUIVO[(v.foto?.img || '').replace(/^.*\//, '').replace(/\.\w+$/, '')];
  if (arq) return arq;
  const ini = [v.alt, v.descricao].map((x) => (x || '').toLowerCase().trim().replace(/^primeiro, /, '').split(/[.;:]|, (?:de|por|em|que) | em que /)[0]);
  const eh = (r: string) => ini.some((x) => new RegExp(`^(?:[oa]s? )?(?:(?:foto(?:grafia|rreprodução)?|reprodução|detalhe) d[aeo]s? (?:uma? )?)?(?:${r})(?![\\p{L}])`, 'u').test(x));
  if (eh('pintura|óleo|quadro|tela|aquarela|afresco|retrato pintado')) return 'Pintura';
  if (ini.some((x) => /(?<!\p{L})(?:(?:xilo)?gravura|litografia)(?!\p{L})/u.test(x))) return 'Gravura';
  if (eh('mapa|planisfério')) return 'Mapa';
  if (eh('desenhos?|ilustração|iluminura|miniatura|mosaico|charge|cartaz|esboço|planta|(?:primeira )?página|códice|frontispício|serpente|ouroboros')) return 'Imagem';
  const ditaFoto = ini.some((x) => /^(?:uma? )?foto/.test(x)) || /(?<!\p{L})foto(?:grafia)? (?:oficial|de época|real|d[eoa])|embaixo da foto/u.test(`${v.descricao || ''} ${v.foto?.autor || ''}`.toLowerCase());
  return !ditaFoto && eh('imagem|retrato|detalhe|reprodução') ? 'Imagem' : 'Foto';
}

/** O roteiro pede aviso antes da imagem? Devolve o texto do aviso (entre aspas no roteiro) ou um aviso geral. */
export function avisoDe(v: VisualSlide): string | null {
  const linhas = [...(v.movimento || []), v.descricao || ''];
  const l = linhas.find((x) => /\baviso\b/i.test(x));
  if (!l) return null;
  const q = /[‘'“"]([^’'”"]{4,120})[’'”"]/.exec(l.slice(l.search(/aviso/i)));
  const t = (q ? q[1] : 'imagem sensível').trim();
  return t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
}

function origem(url: string): string {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    return h === 'commons.wikimedia.org' ? 'Wikimedia Commons' : h;
  } catch { return 'origem'; }
}

/** o roteiro pede a imagem em tamanho reduzido (imagem sensível) */
function reduzida(v: VisualSlide): boolean {
  return [...(v.movimento || []), v.descricao || ''].some((x) => /tamanho reduzido/i.test(x));
}
