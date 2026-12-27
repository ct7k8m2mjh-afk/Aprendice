#!/usr/bin/env python3
"""Revisão em slides (comandos 24 e 26 do dono): leva docs/revisao/<matéria>/<TEMA>.json para public/conteudo/<m>/revisao/.

Basta soltar um JSON novo em docs/revisao/<m>/ (formato em docs/revisao/FORMATO.md) e rodar o converte.py: nada no
código do site muda. Este script:
- confere o formato mínimo de cada tema (id, nome, slides por conteúdo; fixe com 3 linhas) e pára com erro claro;
- grava public/conteudo/<m>/revisao/<TEMA>.json (o tema inteiro) e public/conteudo/<m>/revisao/indice.json
  (temas, conteúdos e quantos slides cada um tem);
- leva resumo/formulas/erro/cartoes para a "Teoria em cartões" do tema (materia.json), sem apagar o que já existe:
  campo vazio recebe o da revisão; cartão de conteúdo que ainda não tem cartão é acrescentado;
- fotos: só as de visual.foto (Wikimedia Commons, licença livre). A imagem é baixada UMA vez para
  app/conteudo-fonte/revisao/<m>/fotos/ (versionada) e servida pelo próprio site: o navegador do aluno não fala com
  terceiros (LGPD). O crédito (autor, licença, página) segue junto no JSON.

Uso: python3 scripts/revisao.py   (o converte.py chama no fim da conversão completa)
"""
import json, os, re, shutil, sys, time, urllib.parse, urllib.request
from io import BytesIO

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(AQUI)
RAIZ = os.path.dirname(APP)
FONTE = os.path.join(RAIZ, 'docs', 'revisao')
FOTOS = os.path.join(APP, 'conteudo-fonte', 'revisao')
DESTINO = os.path.join(APP, 'public', 'conteudo')
TIPOS = {'abertura', 'conceito', 'formula', 'grafico', 'exemplo', 'pegadinha', 'na_prova', 'fixe'}
# de onde vêm as fichas de cada matéria (as chaves de fonte "L1-F1-C02" são livro, frente e capítulo dessa obra)
OBRAS = {'fis': 'PV Física (Poliedro)', 'bio': 'PV Biologia (Poliedro)', 'qui': 'PV Química (Poliedro)'}  # qui: docs/revisao/qui/LEIA.md
# fs: a chave já diz a obra (FIL-..., SOC-...), ver dados/revisao.ts; S05 e S06 usam a chave sem prefixo ("L1-F1-C08"), e o
# crédito do livro sumia da tela (pedido do dono de 27/11/2026, "dar direito a tudo"): a obra vem pela letra do tema
# (L = PV Filosofia, S = PV Sociologia; docs/revisao/fs/LEIA.md). Chave com prefixo continua mandando (fonteLegivel).
OBRAS_TEMA = {'fs': {'L': 'PV Filosofia (Poliedro)', 'S': 'PV Sociologia (Poliedro)'}}


def obra_do_tema(m, tema):
    return OBRAS_TEMA.get(m, {}).get(tema[:1], OBRAS.get(m, ''))
LARGURA_FOTO = 1280
TEORIA_PROPRIA = {'bio', 'qui', 'mat', 'por'}
# fotos que só vão ao ar com o OK do dono (princípio 10): o slide fica com o roteiro animado, sem a imagem e sem o link
# (06/11/2026: o dono liberou o uso de imagens e referências na revisão, inclusive a pintura "Tiradentes esquartejado",
#  H03.9; a lista fica vazia e serve para uma próxima decisão)
FOTOS_AGUARDANDO_DONO: set = set()


class ErroRevisao(Exception):
    pass


def ler(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def gravar(p, obj):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    # mesmo motivo do converte.py: json.dumps é bem mais rápido e dá o mesmo texto
    texto = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    with open(p, 'w', encoding='utf-8') as f:
        f.write(texto)


def nome_foto(arquivo):
    """'File:Apollo 15 F&H.jpg' -> 'apollo-15-f-h.webp' (estável: o mesmo arquivo do Commons dá sempre o mesmo nome)."""
    base = re.sub(r'^(File|Arquivo):', '', arquivo).rsplit('.', 1)[0]
    base = re.sub(r'[^a-z0-9]+', '-', base.lower()).strip('-')
    return base[:80] + '.webp'


def baixa_foto(arquivo, alvo):
    """Baixa do Commons (Special:FilePath) já reduzida e grava em WebP. Tenta as larguras padrão de miniatura do
    Commons, da maior para a menor: imagem original menor que a largura pedida vem sem redução, e esse caminho o
    Commons limita para robôs (erro 429)."""
    from PIL import Image
    nome = re.sub(r'^(File|Arquivo):', '', arquivo)
    erro = None
    for larg in (LARGURA_FOTO, 960, 800, 640, 500):
        time.sleep(3)  # sem pressa com o Commons (limite de pedidos)
        url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(nome.replace(' ', '_')) + f'?width={larg}'
        req = urllib.request.Request(url, headers={'User-Agent': 'AprendiceRevisao/1.0 (site de estudos; contato pelo repositório)'})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                dados = r.read()
            break
        except Exception as e:  # noqa: PERF203
            erro = e
    else:
        raise erro
    im = Image.open(BytesIO(dados))
    im = im.convert('RGB')
    if im.width > LARGURA_FOTO:
        im = im.resize((LARGURA_FOTO, round(im.height * LARGURA_FOTO / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(alvo), exist_ok=True)
    im.save(alvo, 'WEBP', quality=80, method=6)
    return im.size


def confere_tema(m, d, arq):
    erros = []
    for k in ('id', 'nome'):
        if not d.get(k):
            erros.append(f'falta "{k}"')
    if not d.get('slides') and not d.get('essencial'):
        erros.append('falta "slides" ou "essencial"')
    e = d.get('essencial')
    if e:
        if not e.get('telas'):
            erros.append('essencial sem "telas"')
        for t in e.get('telas', []):
            if not str(t.get('sub', '')).startswith(d.get('id', '?') + '.'):
                erros.append(f'tela do essencial com conteúdo {t.get("sub")} fora do tema')
            if not t.get('titulo') or not t.get('pontos'):
                erros.append(f'tela {t.get("sub")} sem título ou tópicos')
        qr = e.get('questao_resolvida')
        if qr and (qr.get('gabarito') not in 'ABCDE' or len(qr.get('alternativas', [])) < 2):
            erros.append('questão resolvida sem gabarito ou alternativas')
    if erros:
        raise ErroRevisao(f'{arq}: ' + '; '.join(erros))
    if not re.fullmatch(r'[A-Z]\d{2}', d['id']):
        raise ErroRevisao(f'{arq}: id do tema "{d["id"]}" fora do padrão (ex.: F02)')
    for sub, lista in d['slides'].items():
        if not sub.startswith(d['id'] + '.'):
            erros.append(f'conteúdo {sub} não é do tema {d["id"]}')
        if not isinstance(lista, list) or not lista:
            erros.append(f'{sub}: sem slides')
            continue
        for i, s in enumerate(lista):
            if s.get('tipo') not in TIPOS:
                erros.append(f'{sub} #{i + 1}: tipo "{s.get("tipo")}" desconhecido')
            if not s.get('titulo'):
                erros.append(f'{sub} #{i + 1}: sem título')
            if s.get('tipo') == 'fixe':
                linhas = [x for x in (s.get('texto') or '').split('\n') if x.strip()]
                if len(linhas) != 3:
                    erros.append(f'{sub} #{i + 1}: o slide "fixe" precisa de 3 linhas (tem {len(linhas)})')
            for p in s.get('passos') or []:
                if not p.get('conta'):
                    erros.append(f'{sub} #{i + 1}: passo sem conta')
            foto = (s.get('visual') or {}).get('foto')
            if foto:
                for k in ('url', 'arquivo', 'autor', 'licenca'):
                    if not foto.get(k):
                        erros.append(f'{sub} #{i + 1}: foto sem "{k}" (crédito obrigatório)')
                # fora do Commons vale com crédito e acervo (decisão do dono, 06/11/2026, FORMATO.md): a imagem vem de
                # app/conteudo-fonte/revisao/<m>/fotos/ (posta à mão); o site não baixa de outros endereços
    if erros:
        raise ErroRevisao(f'{arq}:\n  ' + '\n  '.join(erros))


def prepara_fotos(m, d, saida):
    """Copia (ou baixa uma vez) cada foto do tema e põe no slide o caminho servido pelo site."""
    n = 0
    listas = list(d['slides'].values()) + [(d.get('essencial') or {}).get('telas', [])]
    for lista in listas:
        for s in lista:
            foto = (s.get('visual') or {}).get('foto')
            if not foto:
                continue
            if foto['arquivo'] in FOTOS_AGUARDANDO_DONO:
                del s['visual']['foto']
                print(f"  foto fora do ar até o OK do dono: {foto['arquivo']}")
                continue
            nome = nome_foto(foto['arquivo'])
            fonte = os.path.join(FOTOS, m, 'fotos', nome)
            if not os.path.exists(fonte) and 'commons.wikimedia.org' not in foto.get('url', ''):
                print(f'  AVISO: imagem fora do Commons sem arquivo em conteudo-fonte/revisao/{m}/fotos/{nome}')
                continue
            if not os.path.exists(fonte):
                try:
                    tam = baixa_foto(foto['arquivo'], fonte)
                    print(f'  foto baixada do Commons: {nome} {tam}')
                except Exception as e:  # sem rede: o slide mostra o visual em roteiro e o crédito, sem a imagem
                    print(f'  AVISO: não consegui baixar {foto["arquivo"]}: {e}')
                    continue
            alvo = os.path.join(saida, 'fotos', nome)
            os.makedirs(os.path.dirname(alvo), exist_ok=True)
            with open(fonte, 'rb') as a, open(alvo, 'wb') as b:
                b.write(a.read())
            foto['img'] = 'revisao/fotos/' + nome
            n += 1
    return n


def alimenta_teoria(m, temas):
    """Teoria em cartões do tema: o resumo, as fórmulas, o erro e os cartões da revisão entram no materia.json."""
    p = os.path.join(DESTINO, m, 'materia.json')
    # matérias com teoria própria no site (Bio, Quí, Mat, Por): a revisão complementa e não altera a teoria sem o dono
    # (comando 31); os cartões delas continuam só os do protótipo
    if m in TEORIA_PROPRIA or not os.path.exists(p):
        return 0
    mat = ler(p)
    n = 0
    for mod in mat.get('modulos', []):
        d = temas.get(mod['id'])
        if not d:
            continue
        for k in ('resumo', 'erro'):
            if not mod.get(k) and d.get(k):
                mod[k] = d[k]
        if not mod.get('formulas') and d.get('formulas'):
            mod['formulas'] = list(d['formulas'])
        tem = {c.get('sub') for c in mod.get('cartoes', [])}
        # só conteúdos que existem no site: conteúdo novo proposto em `pendencias` não vira id sem decisão do dono
        ids = {x['id'] for x in mod.get('subs', [])}
        novos = [c for c in d.get('cartoes', []) if c.get('sub') not in tem and c.get('sub') in ids]
        if novos:
            mod['cartoes'] = list(mod.get('cartoes', [])) + novos
            n += len(novos)
    gravar(p, mat)
    return n


# Correções pedidas pelo dono no conteúdo convertido de app-atual (que fica intacto, princípio 8): aplicadas no que o
# site lê (public/conteudo/<m>/materia.json, só na teoria). Questão de prova NUNCA muda (princípio 1): a Unesp 2024 dá
# R = 62,3 no enunciado e a resolução dela usa o valor dado.
CORRECOES_TEORIA = {
    # comando 34 (docs/revisao/qui/LEIA.md, 06/11/2026): R = 62,4 mmHg·L/(mol·K) (8,314 J/(mol·K) × 760 / 101 325)
    'qui': [('R = 62,3 mmHg', 'R = 62,4 mmHg')],
}


def corrige_teoria(m):
    p = os.path.join(DESTINO, m, 'materia.json')
    regras = CORRECOES_TEORIA.get(m)
    if not regras or not os.path.exists(p):
        return 0
    mat = ler(p)
    n = 0

    def troca(x):
        nonlocal n
        if isinstance(x, str):
            for a, b in regras:
                if a in x:
                    n += x.count(a)
                    x = x.replace(a, b)
            return x
        if isinstance(x, list):
            return [troca(y) for y in x]
        if isinstance(x, dict):
            return {k: troca(v) for k, v in x.items()}
        return x
    mat['modulos'] = troca(mat.get('modulos', []))
    gravar(p, mat)
    return n


IMAGENS = os.path.join(RAIZ, 'docs', 'imagens')


def resumos_materia(m, saida):
    """Comando 35: resumos curtos por subtema (docs/revisao/<m>/resumos.json) para public/conteudo/<m>/revisao/resumos.json,
    agrupados por subtema (Química tem mais de um por subtema). A imagem enviada pelo dono em docs/imagens/<m>/<sub>.png
    vira WebP leve em revisao/imagens/<sub>.webp e substitui a caixa tracejada; sem ela, o site mostra a descrição."""
    f = os.path.join(FONTE, m, 'resumos.json')
    if not os.path.exists(f):
        return 0, 0
    from PIL import Image
    dados = ler(f)
    out = {}
    imgs = 0
    for tema in dados.values():
        for r in tema.get('subtemas', []):
            sub = r.get('sub')
            if not sub or not r.get('titulo'):
                raise ErroRevisao(f'docs/revisao/{m}/resumos.json: subtema sem "sub" ou "titulo"')
            r = dict(r)
            png = os.path.join(IMAGENS, m, sub + '.png')
            if os.path.exists(png):
                alvo = os.path.join(saida, 'imagens', sub + '.webp')
                os.makedirs(os.path.dirname(alvo), exist_ok=True)
                im = Image.open(png)
                im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
                if im.width > 1200:
                    im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
                im.save(alvo, 'WEBP', quality=80, method=6)
                r['imagem'] = {**(r.get('imagem') or {}), 'img': 'revisao/imagens/' + sub + '.webp'}
                imgs += 1
            out.setdefault(sub, []).append(r)
    gravar(os.path.join(saida, 'resumos.json'), out)
    return len(out), imgs


# Comando 37: revisão geral da matéria inteira (docs/revisao/<m>/geral.json). Campos que o site usa; `lacunas`,
# `como_usar` e `base` são notas de trabalho e não vão ao ar (INTEGRACAO-SITE.md, seção 7).
CAMPOS_GERAL = ('id', 'capitulo', 'titulo', 'subs', 'busca', 'pontos', 'pegadinha')
# Filosofia e Sociologia no mesmo arquivo: o prefixo do id separa as duas telas (FK = Filosofia, SK = Sociologia)
PARTES_GERAL = {'fs': {'filosofia': 'FK', 'sociologia': 'SK'}}


def imagem_geral(m, tid):
    """PNG do dono para o tópico da revisão geral. Mesma convenção dos resumos (docs/imagens/<m>/<id>.png); em
    docs/imagens/<m>/geral/<id>.png fica a imagem só da revisão geral (vale primeiro), útil em Matemática e Inglês,
    onde o id do tópico é igual ao do subtema e a imagem do resumo serviria aos dois."""
    for p in (os.path.join(IMAGENS, m, 'geral', tid + '.png'), os.path.join(IMAGENS, m, tid + '.png')):
        if os.path.exists(p):
            return p
    return None


def paginas_do_topico(m, t):
    """Páginas duplas do tópico (folhas/<id>.json), em ordem, para a busca do livro achar a página e abrir nela: o título e,
    quando houver, os termos de busca só daquela página (busca_paginas do geral.json: {"3": ["custo e receita"]})."""
    onde, extras = f'docs/revisao/{m}/geral.json: {t["id"]}', dict(t.get('busca_paginas') or {})
    f = os.path.join(FONTE, m, 'folhas', t['id'] + '.json')
    fs = (ler(f).get('folhas') or []) if os.path.exists(f) else []
    fora = [k for k in extras if not (k.isdigit() and 1 <= int(k) <= len(fs))]
    if fora:
        raise ErroRevisao(f'{onde}: busca_paginas de página que não existe ({", ".join(fora)})')
    return [{'t': x.get('titulo', ''), **({'b': extras[str(i)]} if extras.get(str(i)) else {})} for i, x in enumerate(fs, 1)]


def geral_materia(m, saida):
    """docs/revisao/<m>/geral.json -> public/conteudo/<m>/revisao/geral.json (só os campos do site). Imagem do dono,
    quando existe, vira WebP em revisao/geral/<id>.webp e entra em imagem.img; sem ela, o site mostra o aviso
    "EM CONSTRUÇÃO — <descrição>". Os JSON de docs/revisao não são alterados."""
    f = os.path.join(FONTE, m, 'geral.json')
    if not os.path.exists(f):
        return None
    from PIL import Image
    d = ler(f)
    ids = set()
    topicos = []
    imgs = 0
    for t in d.get('topicos', []):
        falta = [k for k in ('id', 'titulo', 'pontos') if not t.get(k)]
        if falta:
            raise ErroRevisao(f'docs/revisao/{m}/geral.json: tópico {t.get("id", "?")} sem {", ".join(falta)}')
        if t['id'] in ids:
            raise ErroRevisao(f'docs/revisao/{m}/geral.json: id repetido {t["id"]}')
        ids.add(t['id'])
        x = {k: t.get(k) for k in CAMPOS_GERAL}
        x['capitulo'] = x['capitulo'] or ''
        x['subs'] = list(x['subs'] or [])
        x['busca'] = list(x['busca'] or [])
        x['pegadinha'] = x['pegadinha'] or ''
        pags = paginas_do_topico(m, t)
        if pags:
            x['pags'] = pags
        im = t.get('imagem') or {}
        img = {'descricao': im.get('descricao', '')}
        # Matemática e Inglês não têm falta_imagem: a ausência vale "imagem ainda não feita"
        img['falta_imagem'] = bool(im.get('falta_imagem', True))
        png = imagem_geral(m, t['id'])
        if png:
            alvo = os.path.join(saida, 'geral', t['id'] + '.webp')
            os.makedirs(os.path.dirname(alvo), exist_ok=True)
            pi = Image.open(png)
            pi = pi.convert('RGBA' if pi.mode in ('RGBA', 'LA', 'P') else 'RGB')
            if pi.width > 1200:
                pi = pi.resize((1200, round(pi.height * 1200 / pi.width)), Image.LANCZOS)
            pi.save(alvo, 'WEBP', quality=80, method=6)
            img['img'] = 'revisao/geral/' + t['id'] + '.webp'
            imgs += 1
        x['imagem'] = img
        topicos.append(x)
    gravar(os.path.join(saida, 'geral.json'), {'materia': m, 'topicos': topicos})
    info = {'n': len(topicos), 'imagens': imgs}
    partes = PARTES_GERAL.get(m)
    if partes:
        info['partes'] = {p: sum(1 for t in topicos if t['id'].startswith(pre)) for p, pre in partes.items()}
    return info


def ids_geral_de(m):
    """ids dos tópicos de docs/revisao/<m>/geral.json (None quando a matéria não tem revisão geral)"""
    f = os.path.join(FONTE, m, 'geral.json')
    if not os.path.exists(f):
        return None
    return {t.get('id') for t in ler(f).get('topicos', [])}


PARTES_FOLHA = ('titulo', 'ideia', 'regra', 'fig', 'exemplo', 'cuidado')


def confere_folha(f, onde):
    """O mínimo para não levar folha quebrada ao site (a conferência completa é o teste app/src/testes/folha.test.ts)."""
    falta = [k for k in PARTES_FOLHA if not f.get(k)]
    if falta:
        raise ErroRevisao(f'{onde}: falta {", ".join(falta)}')


def licoes_materia(m, saida, ids_geral=None):
    """Lições do livro de revisão: docs/revisao/<m>/licoes/<id>.json -> public/conteudo/<m>/revisao/licoes/<id>.json. O id é
    o do tópico em geral.json; cada parada é uma folha organizada (dono, 22/12/2026); formato em
    docs/revisao/FORMATO-LICAO.md. Devolve os ids, em ordem."""
    pasta = os.path.join(FONTE, m, 'licoes')
    if not os.path.isdir(pasta):
        return []
    ids = []
    for a in sorted(f for f in os.listdir(pasta) if f.endswith('.json')):
        onde = f'docs/revisao/{m}/licoes/{a}'
        d = ler(os.path.join(pasta, a))
        falta = [k for k in ('id', 'capitulo', 'titulo', 'resumo', 'grupos', 'blocos', 'confira') if not d.get(k)]
        if falta:
            raise ErroRevisao(f'{onde}: falta {", ".join(falta)}')
        if d['id'] != a[:-5]:
            raise ErroRevisao(f'{onde}: o id ({d["id"]}) tem de ser o nome do arquivo')
        if ids_geral is not None and d['id'] not in ids_geral:
            raise ErroRevisao(f'{onde}: {d["id"]} não é um tópico de docs/revisao/{m}/geral.json')
        blocos = set()
        for i, b in enumerate(d['blocos']):
            if not b.get('id') or not b.get('pergunta'):
                raise ErroRevisao(f'{onde}: parada {i + 1} sem id ou sem pergunta')
            confere_folha(b, f'{onde}: parada {i + 1}')
            if b['id'] in blocos:
                raise ErroRevisao(f'{onde}: id de parada repetido ({b["id"]})')
            blocos.add(b['id'])
        for i, q in enumerate(d['confira']):
            alts = q.get('alts') or []
            if not q.get('p') or not q.get('porque') or not (2 <= len(alts) <= 4) or not isinstance(q.get('certa'), int) \
                    or not (0 <= q['certa'] < len(alts)) or q.get('bloco') not in blocos:
                raise ErroRevisao(f'{onde}: pergunta {i + 1} do Confira incompleta (p, alts, certa, porque, bloco)')
        d['materia'] = m
        gravar(os.path.join(saida, 'licoes', d['id'] + '.json'), d)
        ids.append(d['id'])
    return ids


def folhas_materia(m, saida, ids_geral=None):
    """Folhas dos tópicos sem lição: docs/revisao/<m>/folhas/<id>.json -> public/conteudo/<m>/revisao/folhas/<id>.json.
    De uma a quatro páginas duplas por tópico, com as mesmas partes das paradas. Devolve os ids, em ordem."""
    pasta = os.path.join(FONTE, m, 'folhas')
    if not os.path.isdir(pasta):
        return []
    ids = []
    for a in sorted(f for f in os.listdir(pasta) if f.endswith('.json')):
        onde = f'docs/revisao/{m}/folhas/{a}'
        d = ler(os.path.join(pasta, a))
        if d.get('id') != a[:-5]:
            raise ErroRevisao(f'{onde}: o id ({d.get("id")}) tem de ser o nome do arquivo')
        if ids_geral is not None and d['id'] not in ids_geral:
            raise ErroRevisao(f'{onde}: {d["id"]} não é um tópico de docs/revisao/{m}/geral.json')
        if not 1 <= len(d.get('folhas') or []) <= 4:
            raise ErroRevisao(f'{onde}: de 1 a 4 páginas duplas')
        for i, f in enumerate(d['folhas']):
            confere_folha(f, f'{onde}: página {i + 1}')
        gravar(os.path.join(saida, 'folhas', d['id'] + '.json'), {'id': d['id'], 'folhas': d['folhas']})
        ids.append(d['id'])
    return ids


def converte(materias=None):
    rel = {}
    for m in CORRECOES_TEORIA:
        n = corrige_teoria(m)
        if n:
            rel.setdefault('correcoes', {})[m] = n
    if not os.path.isdir(FONTE):
        return rel
    for m in sorted(os.listdir(FONTE)):
        pasta = os.path.join(FONTE, m)
        if not os.path.isdir(pasta) or (materias and m not in materias):
            continue
        arqs = sorted(f for f in os.listdir(pasta) if re.fullmatch(r'[A-Z]\d{2}\.json', f))
        if not arqs and not os.path.exists(os.path.join(pasta, 'resumos.json')) and not os.path.exists(os.path.join(pasta, 'geral.json')):
            continue
        saida = os.path.join(DESTINO, m, 'revisao')
        # do zero a cada conversão: foto retirada (ou que aguarda o dono) não fica esquecida na pasta servida
        shutil.rmtree(saida, ignore_errors=True)
        os.makedirs(saida, exist_ok=True)
        indice = {'materia': m, 'obra': OBRAS.get(m, ''), 'temas': {}}
        n_res, n_img = resumos_materia(m, saida)
        indice['resumos'] = n_res > 0
        geral = geral_materia(m, saida)
        if geral:
            indice['geral'] = geral
        # revisão em livro: tópicos que já têm a lição completa (o site só busca a lição que existe)
        licoes = licoes_materia(m, saida, ids_geral_de(m))
        if licoes:
            indice['licoes'] = licoes
        folhas = folhas_materia(m, saida, ids_geral_de(m))
        if folhas:
            indice['folhas'] = folhas
        temas = {}
        fotos = 0
        for a in arqs:
            d = ler(os.path.join(pasta, a))
            # comando 33: tema só com a revisão essencial (slides vazio) também entra; o site mostra o essencial e, quando
            # houver slides, guarda-os como "Aprofundar este conteúdo"
            d.setdefault('slides', {})
            confere_tema(m, d, f'docs/revisao/{m}/{a}')
            fotos += prepara_fotos(m, d, saida)
            d['obra'] = obra_do_tema(m, d['id'])
            temas[d['id']] = d
            gravar(os.path.join(saida, d['id'] + '.json'), d)
            indice['temas'][d['id']] = {
                'nome': d['nome'],
                'subs': {sub: len(l) for sub, l in d['slides'].items()},
            }
            if d.get('essencial'):
                indice['temas'][d['id']]['essencial'] = len(d['essencial'].get('telas', []))
        # conteúdos que têm resolução comentada publicada (res/<conteúdo>.json): o site só busca a resolução que existe
        # (nada de 404 no console; sem resolução, diz "em preparação")
        pres = os.path.join(DESTINO, m, 'res')
        indice['res'] = sorted(f[:-5] for f in os.listdir(pres) if f.endswith('.json')) if os.path.isdir(pres) else []
        gravar(os.path.join(saida, 'indice.json'), indice)
        cartoes = alimenta_teoria(m, temas)
        rel[m] = {'temas': len(temas), 'slides': sum(sum(t['subs'].values()) for t in indice['temas'].values()),
                  'fotos': fotos, 'cartoes_teoria': cartoes, 'resumos': n_res, 'imagens_resumo': n_img,
                  'geral': (geral or {}).get('n', 0), 'imagens_geral': (geral or {}).get('imagens', 0), 'licoes': len(licoes), 'folhas': len(folhas)}
    return rel


if __name__ == '__main__':
    try:
        print('revisão em slides', converte(sys.argv[1:] or None))
    except ErroRevisao as e:
        print('ERRO na revisão:', e)
        sys.exit(1)
