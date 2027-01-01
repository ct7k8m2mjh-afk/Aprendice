import { describe, expect, it } from 'vitest';
import { ehSiteDidatico, origemDoLink } from '../logica/origemLink';
import { avisoGabarito, origemGabarito } from '../dados/tipos';

// Revisão do site de 19/11/2026 (questao-correcao.md item 19): o rótulo diz de onde é o link
describe('origem do link da questão', () => {
  it('caderno no site da banca ou da instituição', () => {
    expect(origemDoLink('https://download.inep.gov.br/enem/provas/2023/cad.pdf').tipo).toBe('oficial');
    expect(origemDoLink('https://www.fuvest.br/wp-content/uploads/prova.pdf').rotulo).toBe('Caderno da prova oficial');
    expect(origemDoLink('https://storage.acafe.org.br/x.pdf').tipo).toBe('oficial');
  });
  it('PDF de cursinho e cópia em site de terceiros', () => {
    expect(origemDoLink('https://www.curso-objetivo.br/vestibular/resolucao-comentada/alberteinstein/2019/a.pdf')).toEqual({ tipo: 'cursinho', nome: 'Objetivo', rotulo: 'PDF de resolução publicada, com a prova' });
    expect(origemDoLink('https://vestibulares.estrategia.com/public/questoes/x/').nome).toBe('Estratégia');
    // revisão de 21/11 (dados N3): "PDF" só quando o link é PDF; página de questão ou post de cursinho não
    expect(origemDoLink('https://vestibulares.estrategia.com/public/questoes/x/').rotulo).toBe('Resolução publicada por cursinho');
    expect(origemDoLink('https://vestibulares.estrategia.com/portal/atualidades-e-dicas/questoes-sobre-virus/').rotulo).toBe('Resolução publicada por cursinho');
    expect(origemDoLink('https://www.quimicaparaovestibular.com.br/wp-content/uploads/a.PDF').rotulo).toBe('PDF de resolução publicada, com a prova');
    expect(origemDoLink('https://arquivos.qconcursos.com/prova/arquivo_prova/1/p.pdf').tipo).toBe('terceiros');
    expect(origemDoLink('https://storage.googleapis.com/b/p.pdf').tipo).toBe('hospedado');
  });
  it('cópia do próprio caderno: caderno, e não resolução (01/01/2027)', () => {
    const caderno = 'Caderno da prova, em arquivo hospedado na internet', p = 'https://www.curso-objetivo.br/vestibular/resolucao-comentada/';
    for (const u of ['unesp/2019/1fase/unesp2019_1fase_prova.pdf', 'alberteinstein/2027/alberteinstein2027_prova_I.pdf', 'siriolibanes/2026/siriolibanes2026_prova_II.pdf']) expect(origemDoLink(p + u), u).toEqual({ tipo: 'cursinho', nome: 'Objetivo', rotulo: caderno });
    expect(origemDoLink(p + 'unesp/2019/1fase/unesp2019_1fase.pdf').rotulo).toBe('PDF de resolução publicada, com a prova');
    // página oficial do vestibular da Fatec (Centro Paula Souza)
    expect(origemDoLink('https://multisitescps.blob.core.windows.net/blobmultisites/wp-content/uploads/2018/07/ProvaVestibular.pdf')).toEqual({ tipo: 'oficial', rotulo: 'Caderno da prova oficial' });
    expect(origemDoLink('https://bkpsitecpsnew.blob.core.windows.net/uploadsitecps/sites/1/2025/07/prova.pdf').tipo).toBe('oficial');
  });
  it('questão antiga com o print do caderno original tem a url do caderno, não a da resolução', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const d = JSON.parse(readFileSync('conteudo-fonte/cadernos-originais.json', 'utf8')) as { cadernos: Record<string, string>; questoes: Record<string, string> };
    for (const [n, u] of Object.entries(d.cadernos)) expect(origemDoLink(u).rotulo, n).toMatch(/^Caderno da prova/);
    if (!existsSync('public/conteudo/bio/banco.json')) return;
    const url = new Map<string, string>();
    for (const m of ['bio', 'qui', 'mat', 'por']) for (const q of JSON.parse(readFileSync(`public/conteudo/${m}/banco.json`, 'utf8')) as { id: string; url: string }[]) url.set(q.id, q.url);
    expect(Object.entries(d.questoes).filter(([id, n]) => url.get(id) !== d.cadernos[n]).map(([id]) => id)).toEqual([]);
  });
  // 01/01/2027: a cópia do cursinho traz a marca-d'água dele por cima do texto; só ficam as que não têm caderno achado
  it('imagem no ar tirada da resolução de um cursinho: só as da lista, com o motivo', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const d = JSON.parse(readFileSync('conteudo-fonte/copias-de-cursinho.json', 'utf8')) as { provas: Record<string, { porque: string; questoes: string[] }>; sem_marca: string[] };
    const lista = Object.values(d.provas).flatMap((p) => p.questoes);
    for (const [n, p] of Object.entries(d.provas)) expect(p.porque.length, n).toBeGreaterThan(40);
    expect(d.sem_marca.filter((id) => !lista.includes(id))).toEqual([]);
    if (!existsSync('public/conteudo/bio/banco.json')) return;
    type Q = { id: string; url?: string; origem: string; print?: string; transcricao?: unknown; pendente?: string };
    const noAr = ['bio', 'qui', 'mat', 'por'].flatMap((m) => JSON.parse(readFileSync(`public/conteudo/${m}/banco.json`, 'utf8')) as Q[])
      .filter((q) => q.origem === 'prova' && !q.print && !q.transcricao && !q.pendente && origemDoLink(q.url ?? '').rotulo === 'PDF de resolução publicada, com a prova');
    expect(noAr.map((q) => q.id).sort()).toEqual([...lista].sort());
  });
  // dono, 27/11/2026: só o crédito básico da banca; quem publicou a cópia fica no registro (`nome`), nunca no rótulo do aluno
  it('questão repetida: entre as que têm resolução, a que aparece é a do caderno oficial (P113600a, de um blog, escondia a da prova; 01/01/2027)', async () => {
    const { readFileSync, readdirSync, existsSync } = await import('node:fs'), { join } = await import('node:path');
    const dest = join(__dirname, '..', '..', 'public', 'conteudo'), erradas: string[] = [];
    for (const m of readdirSync(dest).filter((x) => existsSync(join(dest, x, 'banco.json')))) {
      const banco = JSON.parse(readFileSync(join(dest, m, 'banco.json'), 'utf8')) as { id: string; rep?: string; cr?: number; prova?: string; provaOficial?: string }[];
      const por = new Map(banco.map((q) => [q.id, q])), oficial = (q: { prova?: string; provaOficial?: string }) => !!(q.prova || q.provaOficial);
      for (const q of banco) { const d = q.rep && por.get(q.rep); if (d && q.cr && d.cr && oficial(q) && !oficial(d)) erradas.push(`${m}/${q.id} -> ${d.id}`); }
    }
    expect(erradas).toEqual([]);
  });
  it('guarda o nome do cursinho e do site de terceiros só no registro, sem mostrar no rótulo', () => {
    expect(origemDoLink('https://cdn.blog.estrategiavestibulares.com.br/x/prova.pdf')).toEqual({ tipo: 'cursinho', nome: 'Estratégia', rotulo: 'PDF de resolução publicada, com a prova' });
    expect(origemDoLink('https://arquivos.qconcursos.com/prova/arquivo_prova/1/p.pdf')).toEqual({ tipo: 'terceiros', nome: 'Qconcursos', rotulo: 'Cópia da prova em site de terceiros' });
    expect(origemDoLink('https://vestibular.brasilescola.uol.com.br/downloads/x.pdf').rotulo).toBe('Cópia da prova em site de terceiros');
    for (const u of ['https://www.curso-objetivo.br/a.pdf', 'https://vestibulares.estrategia.com/q/', 'https://www.quimicaparaovestibular.com.br/a.pdf', 'https://www.etapa.com.br/x', 'https://arquivos.qconcursos.com/p.pdf', 'https://www.pciconcursos.com.br/p.pdf']) {
      const o = origemDoLink(u);
      expect(o.nome, u).toBeTruthy();
      expect(o.rotulo, u).not.toContain(o.nome!);
      expect(o.rotulo, u).not.toMatch(/\(/);
    }
  });
  // os links que o aluno vê levam só ao site oficial da banca, nunca ao lugar exato da cópia (`q.url`)
  it('a tela não usa o link da cópia (q.url) e não nomeia a origem', async () => {
    const { readFileSync } = await import('node:fs');
    for (const f of ['src/ui/QuestaoCartao.tsx', 'src/ui/Resolucao.tsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/href=\{q\.url\}/);
      expect(src, f).not.toMatch(/Abrir a fonte original/);
    }
    // o link (site oficial da banca) fica só na linha da fonte embaixo da questão e na aba Fonte (dono, 02/12/2026)
    expect(readFileSync('src/ui/QuestaoCartao.tsx', 'utf8')).toMatch(/href=\{cred\.site\}/);
  });
  it('lista de exercícios e link quebrado não lançam erro', () => {
    expect(origemDoLink('https://x.y', 'site').tipo).toBe('lista');
    expect(origemDoLink('não é link').tipo).toBe('oficial');
    expect(origemDoLink(undefined).tipo).toBe('oficial');
  });
});

// Princípio 2 (revisão de 19/11/2026, itens 2 e 3): o aviso do gabarito do Aprendice aparece antes, depois e na aba Fonte
describe('aviso do gabarito do Aprendice', () => {
  it('só com gabarito do Aprendice, e nunca na indisponível', () => {
    expect(avisoGabarito({ gabFonte: 'aprendice' })).toBe('Gabarito do Aprendice: a banca não publicou gabarito oficial');
    expect(avisoGabarito({})).toBeNull();
    expect(avisoGabarito({ gabFonte: 'resolucao' })).toBeNull();
    expect(avisoGabarito({ gabFonte: 'aprendice', indisponivel: true })).toBeNull();
  });
  it('a aba Fonte usa o mesmo texto da correção (nunca "Publicado" para o gabarito do Aprendice)', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/ui/QuestaoCartao.tsx', 'utf8');
    expect(src).not.toMatch(/Publicado \(oficial ou resolução reconhecida\)/);
    expect(src).toMatch(/\['Gabarito', q\.indisponivel \? [^\]]*: origemGabarito\(q\)\]/);
    expect(origemGabarito({ gabFonte: 'aprendice' })).toBe(avisoGabarito({ gabFonte: 'aprendice' }));
  });
});

describe('site didático não aparece na tela (revisão 20/11, dados 3)', () => {
  it('Brasil Escola, Mundo Educação, Prepara Enem, InfoEscola e Toda Matéria', () => {
    for (const u of ['https://vestibular.brasilescola.uol.com.br/downloads/ime.htm', 'https://mundoeducacao.uol.com.br/x', 'https://www.preparaenem.com/a', 'https://www.infoescola.com/b', 'https://www.todamateria.com.br/c'])
      expect(ehSiteDidatico(u), u).toBe(true);
  });
  it('site oficial passa', () => {
    expect(ehSiteDidatico('https://www.ime.eb.mil.br/vestibular')).toBe(false);
    expect(ehSiteDidatico(undefined)).toBe(false);
  });
});
