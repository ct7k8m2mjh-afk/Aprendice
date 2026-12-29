#!/usr/bin/env python3
# Rodada 38: correções da moldura das duas páginas de artefato. Lê de fix-art/base/ e grava no lugar de verdade.
# Rodar duas vezes dá o mesmo resultado (a entrada é sempre a cópia de base/).
import re, sys, os, glob

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, 'base')
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))          # .../scratchpad/aaron
DEST = {'pagina': os.path.join(RAIZ, 'pagina'), 'sim': os.path.join(RAIZ, 'rev38', 'sim')}
if len(sys.argv) > 2 and sys.argv[1] == '--saida':               # para teste: grava em outra pasta
    DEST = {'pagina': os.path.join(sys.argv[2], 'pagina'), 'sim': os.path.join(sys.argv[2], 'sim')}

def le(p): return open(p, encoding='utf-8').read()
def grava(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='').write(s)
def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90])
    return s.replace(a, b)

JS = le(os.path.join(AQUI, 'r38.js'))
CSS = le(os.path.join(AQUI, 'r38.css'))
assert '</script' not in JS
BLOCO = '<style id="r38-css">\n' + CSS + '</style>\n<script id="r38-js">\n' + JS + '</script>\n'

def poe_bloco(s):
    # o estilo e o programa da correção entram logo antes do primeiro <script> da página
    i = s.index('<script>')
    return s[:i] + BLOCO + s[i:]

SO_AQUI = "'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.'"

# ---------------------------------------------------------------- INÍCIO
def inicio(s):
    # A10: os quadros de comparação deixam de carregar sozinhos; quem põe o endereço é o r38.js, quando chegam perto da tela
    n = 0; i = 0
    while True:
        i = s.find('<iframe', i)
        if i < 0: break
        j = s.index('>', i); tag = s[i:j + 1]
        m = re.search(r' id="((?:op\d+|novo|pro|ad)-quadro)"', tag)
        if m:
            assert tag.count(' src="') == 1, tag[:80]
            novo = tag.replace(' src="', ' data-r38-src="')
            s = s[:i] + novo + s[j + 1:]; j = i + len(novo) - 1; n += 1
        i = j
    assert n == 26, n
    # r38 A10: cópia de tela esvaziada por estar longe: o resumo e o "Gerar minha resposta" usam o que ela guardou antes de esvaziar
    s = troca(s, "const estadoCopia = (n) => { try { return quadroDe(n).contentWindow.estadoEditor(); } catch (e) { return null; } };",
              "const estadoCopia = (n) => { try { return quadroDe(n).contentWindow.estadoEditor(); } catch (e) { return quadroDe(n).__r38Estado || null; } };")

    # A13: o realce de passar o mouse só vale onde existe mouse (no toque ele ficava preso)
    s = troca(s, "  .pro-grupos button:hover { border-color: #b9b1a2; }", "  @media (hover: hover) { .pro-grupos button:hover { border-color: #b9b1a2; } }")
    s = troca(s, "      .tira-btn:hover, .tiradas button:hover { color: var(--texto); border-color: var(--texto2); }", "      @media (hover: hover) { .tira-btn:hover, .tiradas button:hover { color: var(--texto); border-color: var(--texto2); } }")

    # A8: depois de tirar uma proposta, toques em "Tirar da página" são ignorados por 700 ms (o toque duplo tirava duas)
    s = troca(s, "    itens.forEach((x) => x.botao.addEventListener('click', () => tira(x)));",
              "    let r38Tirou = -1e9;\n    itens.forEach((x) => x.botao.addEventListener('click', () => { if (performance.now() - r38Tirou < 700) return; r38Tirou = performance.now(); tira(x); }));")

    # A1 a A5 e A14: cada proposta passa a gravar e a repor pela rotina comum do r38.js
    prefixos = re.findall(r"\n  const (\w+)Salva = async \(\) => \{\n", s)
    assert len(prefixos) == 25, len(prefixos)
    for P in prefixos:
        a = s.index("\n  const %sSalva = async () => {\n" % P) + 1
        b = s.index("\n  };\n", a) + len("\n  };\n")
        bloco = s[a:b]
        assert bloco.count('\n') == 6, (P, bloco.count('\n'))
        chave = re.search(r"noNavegador\.gravar\('([^']+)', d\)", bloco).group(1)
        m = re.search(r"await db\.doc\('([^']+)'\)\.set\((\{.*?\})\); noArtefato = true;", bloco)
        doc, carga = m.group(1), m.group(2)
        assert carga.count('quando: Date.now()') == 1, P
        carga = carga.replace('quando: Date.now()', 'quando: q')
        falta = (P + 'Falta') if (P + 'Falta(d)') in bloco else 'null'
        for nome in (P + 'Le = ', P + 'Resumo = ', P + 'Estado = ', P + 'Obs = '):
            assert 0 <= s.find(nome) < a, (P, nome)
        novo = ("  // r38 A1-A5: grava pela rotina comum (comentário gravado ao digitar, porquê obrigatório, limite de 8 s)\n"
                "  const %(P)sCtl = window.__r38.cria({ le: %(P)sLe, resumo: %(P)sResumo, estado: %(P)sEstado, obs: %(P)sObs, falta: %(F)s, pegaDb, doc: '%(D)s', carga: (d, q) => (%(C)s), lerLocal: () => noNavegador.ler('%(K)s'), gravarLocal: (v) => noNavegador.gravar('%(K)s', v), avisaDoc: true });\n"
                "  const %(P)sSalva = () => %(P)sCtl.salva();\n") % dict(P=P, F=falta, D=doc, C=carga, K=chave)
        s = s[:a] + novo + s[b:]
        # a reposição: na hora, a partir deste navegador; o banco é conferido depois (A4, A14)
        ini = "  (async () => {\n    let d = null; const db = await pegaDb();\n"
        c = s.index(ini, a); fim = s.index("\n  })();\n", c)
        assert s.find("Salva = async () => {", a + len(novo), c) < 0 and s.find("Ctl = window.__r38.cria", a + len(novo), c) < 0, P
        L = s[c:fim].split('\n')
        assert L[2].startswith("    if (db) { try { const snap = await db.doc('%s').get();" % doc), (P, L[2][:80])
        assert L[3] == "    d = d || noNavegador.ler('%s');" % chave, (P, L[3])
        g = next(k for k, l in enumerate(L) if l.startswith("    if (document.querySelector(") and l.endswith("Obs.value) return;"))
        meio = L[4:g]; corpo = L[g + 1:]
        rod = [l for l in meio if 'd.rodada !==' in l]
        assert len(rod) == 1, (P, meio)
        rodada = int(re.search(r"d\.rodada !== (\d+)", rod[0]).group(1))
        antes = [l for l in meio if l is not rod[0] and l.strip() != 'if (!d) return;']
        txt = "  // r38 A4: repõe na hora o que está neste navegador e confere com o banco depois\n  %sCtl.repoe(%d, (d) => {\n%s\n  }" % (P, rodada, '\n'.join(corpo))
        if antes: txt += ", (d) => {\n%s\n  }" % '\n'.join(antes)
        txt += ");"
        s = s[:c] + txt + s[fim + len("\n  })();"):]

    # A6: "Gerar minha resposta" lista todas as propostas a partir do resumo do topo
    s = troca(s, "    const txt = `Aba Início mais profissional", "    const txt0 = `Aba Início mais profissional")
    s = troca(s, "    const s = document.getElementById('saida'); s.textContent = txt; s.hidden = false;\n    try { await navigator.clipboard.writeText(txt); document.getElementById('aviso').hidden = false; }",
              "    // r38 A6: primeiro o resumo de todas as propostas e os comentários; o texto antigo só entra se alguma proposta antiga foi mexida\n"
              "    const r38Antigas = ['ipro', 'icorr', 'iop', 'texto', 'design', 'dispo', 'senha', 'noticias', 'painel', 'mascote', 'titulo', 'estat'].some((n) => [...document.querySelectorAll('input[name=' + n + ']')].some((r) => r.checked !== r.defaultChecked)) || !!obs || ['login', 'inicio', 'inicio2', 'estat'].some((n) => { const e = estadoCopia(n); return !!e && (e.tirados.length > 0 || e.ordem.length > 0); });\n"
              "    const txt = window.__r38.gera(document.querySelector('.escolha-resumo'), txt0, r38Antigas);\n"
              "    const s = document.getElementById('saida'); s.textContent = txt; s.hidden = false;\n    try { await navigator.clipboard.writeText(txt); document.getElementById('aviso').hidden = false; }")
    return poe_bloco(s)

# ---------------------------------------------------------------- QUADROS DE COMPARAÇÃO (inicio-pro*.html)
OBS = ("  // r38 A10: no lugar do relógio que rodava para sempre (a cada 1,2 s, mesmo fora da tela), um observador no conteúdo de cada tela de dentro\n"
       "  let r38Pede = 0;\n"
       "  const r38Vistos = new WeakSet();\n"
       "  const r38Ro = new ResizeObserver(() => { if (r38Pede) return; r38Pede = requestAnimationFrame(() => { r38Pede = 0; r38Olha(); ajusta(); }); });\n"
       "  const r38Olha = () => quadros.forEach((f) => { try { const d = f.contentDocument; if (!d || !d.body) return; [d.body, d.querySelector('.conteudo-wrap')].forEach((e) => { if (e && !r38Vistos.has(e)) { r38Vistos.add(e); r38Ro.observe(e); } }); } catch (e) { /* tela ainda abrindo */ } });\n"
       "  quadros.forEach((f) => f.addEventListener('load', () => { r38Olha(); setTimeout(() => { r38Olha(); ajusta(); }, 3000); }));\n"
       "  r38Olha();\n")

def quadro(nome, s):
    feito = []
    if "  setInterval(ajusta, 1200);\n" in s:
        s = troca(s, "  setInterval(ajusta, 1200);\n", OBS); feito.append('A10')
    a = "if (!aVista(f)) { if (!emBranco(f)) f.src = 'about:blank'; } else if"
    if a in s:
        # A11: a tela escondida continua carregada enquanto o quadro está na página (trocar de vista apagava o que o usuário tinha feito nela)
        s = troca(s, a, "if (!aVista(f)) { /* r38 A11: fica como está, só escondida */ } else if")
        s = troca(s, "  // a tela escondida é esvaziada: as duas dividem o mesmo processador, e uma rodando escondida atrapalharia a outra\n",
                  "  // r38 A11: a tela escondida não é mais esvaziada (perdia o estado); quem esvazia é a página de fora, quando o quadro inteiro fica longe\n")
        feito.append('A11')
    h = "  .vit-l button:hover { transform: translateY(-2px); }"
    if h in s:
        s = troca(s, h, "  @media (hover: hover) { .vit-l button:hover { transform: translateY(-2px); } }"); feito.append('A13')
    if nome == 'inicio-pro36.html':
        # A12: tocar num exemplo só rola a página se o cartão "Continue de onde parou" não estiver inteiro à vista
        s = troca(s, "  const vaiAoCartao = () => { try { const c = depois.contentDocument.querySelector('.nv-cont'); if (c) mostra(",
                  "  const r38CartaoAVista = (c) => { try { const s = depois.getBoundingClientRect().width / depois.offsetWidth, r = c.getBoundingClientRect(), fe = window.frameElement, W = fe ? parent : window, base = (fe ? fe.getBoundingClientRect().top : 0) + depois.getBoundingClientRect().top, b = W.document.querySelector('.barra'), barra = b && W.getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; return base + r.top * s >= barra && base + r.bottom * s <= W.innerHeight; } catch (e) { return false; } };\n"
                  "  const vaiAoCartao = () => { try { const c = depois.contentDocument.querySelector('.nv-cont'); if (c && !r38CartaoAVista(c)) mostra(")
        feito.append('A12')
    return s, feito

# ---------------------------------------------------------------- SIMULADOS
def simulados(s):
    s = troca(s, "      .tira-btn:hover, .tiradas button:hover { color: var(--texto); border-color: var(--texto2); }", "      @media (hover: hover) { .tira-btn:hover, .tiradas button:hover { color: var(--texto); border-color: var(--texto2); } }")  # A13
    s = troca(s, "    itens.forEach((x) => x.botao.addEventListener('click', () => tira(x)));",
              "    let r38Tirou = -1e9;\n    itens.forEach((x) => x.botao.addEventListener('click', () => { if (performance.now() - r38Tirou < 700) return; r38Tirou = performance.now(); tira(x); }));")  # A8
    # A17: o resumo do topo mostra a resposta como ela é ("Aprovo"), igual à página do Início
    s = troca(s, "d.resposta ? d.resposta.toLowerCase() : 'sem resposta'", "d.resposta ? d.resposta : 'sem resposta'", 7)
    # A15: o grupo "r30-cartoes" não existe nesta proposta; o código que o procurava fica protegido
    s = troca(s, "    document.querySelectorAll('#r30-cartoes button').forEach(", "    if (document.getElementById('r30-cartoes')) document.querySelectorAll('#r30-cartoes button').forEach(")
    # A1 a A5 e A7: cada proposta grava e repõe pela rotina comum
    n = 0; i = 0
    while True:
        m = re.compile(r"    let (vez[A-Z]) = 0;\n    const grava = async \(\) => \{\n").search(s, i)
        if not m: break
        V = m.group(1); a = m.start(); b = s.index("\n    };\n", a) + len("\n    };\n")
        bloco = s[a:b]
        assert bloco.count('\n') == 10, (V, bloco.count('\n'))
        assert "const minha = ++%s, d = le(); pinta();" % V in bloco and "localStorage.setItem(CH, JSON.stringify(d))" in bloco and "(falta(d) ?" in bloco, V
        carga = re.search(r"await db\.doc\(DOC\)\.set\((\{.*?\})\); ok = true;", bloco).group(1)
        rodada = int(re.search(r"rodada: (\d+)", carga).group(1))
        carga = troca(carga, 'quando: Date.now()', 'quando: q')
        novo = ("    // r38 A1-A5, A7: grava pela rotina comum (comentário gravado ao digitar, porquê obrigatório, limite de 8 s, aviso do topo)\n"
                "    const ctl = window.__r38.cria({ le, resumo: pinta, marca: () => rs.forEach((x) => x.closest('.op').classList.toggle('marcada', x.checked)), estado: est, obs: ob, falta, pegaDb, doc: DOC, carga: (d, q) => (%s),\n"
                "      lerLocal: () => { try { return JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) { return null; } }, gravarLocal: (v) => { try { localStorage.setItem(CH, JSON.stringify(v)); } catch (e) { /* sem navegador */ } }, topo: estado });\n"
                "    const grava = () => ctl.salva();\n") % carga
        s = s[:a] + novo + s[b:]
        ini = "    (async () => {\n      let d = null; const db = await pegaDb();\n"
        c = s.index(ini, a); fim = s.index("\n    })();\n", c)
        assert s.find("const grava = async", a + len(novo), c) < 0, V
        L = s[c:fim].split('\n')
        assert len(L) == 6 and L[4] == "      if (!d || %s || ob.value) return;" % V, (V, L[4:])
        s = s[:c] + "    // r38 A4: repõe na hora o que está neste navegador e confere com o banco depois\n    ctl.repoe(%d, (d) => {\n%s\n    });" % (rodada, L[5]) + s[fim + len("\n    })();"):]
        n += 1; i = c
    assert n == 7, n
    # A6: "Gerar minha resposta" lista todas as propostas a partir do resumo do topo
    s = troca(s, "    const txt = `Aba Simulados, escolha de prova e ano: ", "    const txt0 = `Aba Simulados, escolha de prova e ano: ")
    s = troca(s, "    const s = document.getElementById('saida'); s.textContent = txt; s.hidden = false;",
              "    // r38 A6: primeiro o resumo de todas as propostas e os comentários; a linha antiga só entra se a escolha antiga foi feita\n"
              "    const txt = window.__r38.gera(document.querySelector('.barra > div'), txt0, !!(v.escolha || v.comentario));\n"
              "    const s = document.getElementById('saida'); s.textContent = txt; s.hidden = false;")
    return poe_bloco(s)

if __name__ == '__main__':
    rel = []
    grava(os.path.join(DEST['pagina'], 'index.html'), inicio(le(os.path.join(BASE, 'pagina', 'index.html'))))
    for p in sorted(glob.glob(os.path.join(BASE, 'pagina', 'inicio-pro*.html'))):
        nome = os.path.basename(p); s, feito = quadro(nome, le(p))
        grava(os.path.join(DEST['pagina'], nome), s); rel.append(nome + ': ' + (' '.join(feito) or 'sem mudança'))
    grava(os.path.join(DEST['sim'], 'index.html'), simulados(le(os.path.join(BASE, 'sim', 'index.html'))))
    print('\n'.join(rel)); print('ok')
