/**
 * Onde se faz a inscrição de cada prova (cartão da prova, no Início; Aaron, 23/12/2026). Abre em outra aba.
 * As provas desta tabela foram conferidas em 23/12/2026 e dizem quem faz a inscrição quando não é a própria instituição;
 * as outras usam o site oficial do catálogo (conteudo-fonte/catalogo-vestibulares.json, campo `site`).
 */
import { provaPorId } from './provas';

export interface Inscricao {
  /** o endereço curto que aparece no cartão ("vunesp.com.br") */
  site: string;
  url: string;
  /** quem faz a inscrição, quando não é a própria instituição ("pela Vunesp") */
  por?: string;
}

const CONFERIDAS: Record<string, Inscricao> = {
  enem: { site: 'enem.inep.gov.br', url: 'https://enem.inep.gov.br/participante' },
  fuvest: { site: 'fuvest.br', url: 'https://www.fuvest.br' },
  unesp: { site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' },
  unicamp: { site: 'comvest.unicamp.br', url: 'https://www.comvest.unicamp.br' },
  ufrgs: { site: 'vestibular.ufrgs.br', url: 'https://vestibular.ufrgs.br' },
  unb: { site: 'cebraspe.org.br', url: 'https://www.cebraspe.org.br', por: 'pelo Cebraspe' },
  uerj: { site: 'vestibular.uerj.br', url: 'https://www.vestibular.uerj.br' },
  ufpr: { site: 'nc.ufpr.br', url: 'https://www.nc.ufpr.br' },
  ufsc: { site: 'coperve.ufsc.br', url: 'https://coperve.ufsc.br' },
  uel: { site: 'cops.uel.br', url: 'https://www.cops.uel.br' },
  uece: { site: 'cev.uece.br', url: 'https://www.cev.uece.br' },
  ufrr: { site: 'cpv.ufrr.br', url: 'https://cpv.ufrr.br' },
  santacasa: { site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' },
  einstein: { site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' },
  famema: { site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' },
  saocamilo: { site: 'vunesp.com.br', url: 'https://www.vunesp.com.br', por: 'pela Vunesp' },
  ita: { site: 'vestibular.ita.br', url: 'https://vestibular.ita.br' },
  ime: { site: 'ime.eb.mil.br', url: 'https://www.ime.eb.mil.br' },
};

/** "https://www.comvest.unicamp.br/" -> "comvest.unicamp.br" */
export function siteCurto(url: string): string {
  try { return new URL(url).hostname.replace(/^www\d?\./, ''); } catch { return url.replace(/^https?:\/\//, '').replace(/\/.*$/, ''); }
}

/** O site de inscrição de uma prova do catálogo; null quando a prova não tem site registrado (o cartão fica sem o link). */
export function inscricaoDe(id: string): Inscricao | null {
  const c = CONFERIDAS[id];
  if (c) return c;
  const url = provaPorId(id)?.site;
  if (!url || !/^https?:\/\//.test(url)) return null;
  return { site: siteCurto(url), url };
}
