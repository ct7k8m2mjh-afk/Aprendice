#!/usr/bin/env python3
"""Confere a transcrição das questões de prova e lista as suspeitas (não muda nada).

    python3 ferramentas/ingestao/confere_transcricao.py [prova ...]

Rodar depois de incluir prova nova. Nasceu da varredura de 22/12/2026, que achou, no texto que o aluno lê:
  buraco     fração, potência ou matriz que era imagem no PDF e sumiu ("a razão é . A diferença…", "igual a 2 ¶ 3");
             questão com fórmula aparece como print (princípio 1): tirar o campo `transcricao`;
  frase      frase do enunciado partida em dois parágrafos;
  referência primeira linha da referência à esquerda e o resto à direita;
  comando    comando da questão grudado no fim da referência;
  número     número de página ou da questão solto no texto;
  potência   "3·108 m/s" no lugar de 3·10⁸ m/s, "log2 x";
  marca      ** ou ~~ sem par no parágrafo (o negrito do comando ficou no fim da referência);
  código     algarismos colados num colchete ou repetidos ("200320032003[vivos"): código de espaço gravado como número.
As alternativas passam pelas regras de número, potência, marca e código.
"""
import glob
import json
import os
import re
import sys

PROVAS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'conteudo-fonte', 'provas')
FIM = re.compile(r'[.!?:;…”"’\')\]>]$')
LIGA = re.compile(r'(?:^|\s)(?:de|do|da|dos|das|a|o|as|os|e|em|na|no|nas|nos|para|por|pelo|pela|com|que|um|uma|à|às|ao|aos|ou|'
                  r'sobre|entre|sua|seu|são|é|foi|R\$|n\.|p\.|São|Rio)$')
ITEM = re.compile(r'^(?:[IVX]{1,4}\s*[.)–\-:]|\d{1,2}\s*[.)–\-]\s|[a-eA-E]\s*[.)]\s|[•●▪\-–—]\s|\(\s*\)|\(?[A-E1-5]\)|\[[.…]+\]|TEXT|Text)')


def limpo(t):
    return re.sub(r'~~|\*\*', '', t).strip()


def verso(t):
    linhas = sorted(len(x) for x in limpo(t).split('\n') if x.strip())
    return len(linhas) >= 2 and linhas[len(linhas) // 2] < 56


def do_trecho(onde, t, cru):
    """o que vale para qualquer pedaço de texto, do enunciado ou das alternativas"""
    saida = []
    if re.fullmatch(r'\d{1,3}\.?|\d{1,3} ?/ ?\d{1,3}', t) and onde.startswith('parágrafo') or re.search(r'(?:^|\n)\d{1,3} / \d{1,3}$', t):
        saida.append(('número', f'{onde}: {t[-40:]}'))
    if re.search(r'[·×]\s?10[–−-]?\d{1,2}(?![\d,.%])|\blog\d', t):
        saida.append(('potência', re.search(r'.{0,20}(?:[·×]\s?10[–−-]?\d{1,2}|\blog\d).{0,15}', t).group(0)))
    for m in ('**', '~~'):
        if cru.count(m) % 2:
            saida.append(('marca', f'{onde}: {cru[:30]} … {cru[-30:]}'))
    m = re.search(r'\d{3,}\[[^\d\]].{0,20}|(\d{4})\1{1,}(?!\d).{0,20}', t)
    if m and 'http' not in t[max(0, m.start() - 200):m.end()]:
        saida.append(('código', f'{onde}: {m.group(0)}'))
    return saida


def suspeitas(q):
    ps = [(p.get('a'), limpo(p['t']), p['t']) for p in q['transcricao']['enun']]
    saida = []
    for i, (a, t, cru) in enumerate(ps):
        if i and re.match(r'^[.,;:)](\s|$)', t):
            saida.append(('buraco', ps[i - 1][1][-40:] + ' ¶ ' + t[:30]))
        if re.search(r'(?<=[a-zà-ú]) \.(?=\s|$)|(?<=[a-zà-ú])  +(?=[a-zà-ú,])', t):
            saida.append(('buraco', re.search(r'.{0,40}(?: \.(?=\s|$)|  +(?=[a-zà-ú,])).{0,20}', t).group(0)))
        saida += do_trecho(f'parágrafo {i}', t, cru)
        m = re.search(r'(?:[Aa]daptad[oa]\.?\)?\.?|\d{4}\)?\.?)\s+((?:[A-ZÀ-Ú][a-zà-ú]*|É) [a-zà-ú][^\n]{28,})$', t.split('\n')[-1])
        if m and (a == 'd' or 'Disponível' in t or 'Acesso em' in t) and not re.search(r'Disponível|Acess|https?|São Paulo|Rio de|\bIn:|Editora|Tradu|\d{4}\.?\)?$', m.group(1)):
            saida.append(('comando', m.group(1)[:60]))
        if i + 1 == len(ps):
            continue
        b, u, _ = ps[i + 1]
        ult = t.split('\n')[-1]
        aberto = t.count('(') > t.count(')') or ult.count('“') > ult.count('”')
        if a == 'e' and b == 'e' and len(ult) >= 38 and not FIM.search(t) and not ITEM.match(u) and not verso(cru) and not verso(ps[i + 1][2]) \
                and (re.match(r'[a-zà-ú(]', u) or LIGA.search(t)):
            saida.append(('frase', ult[-40:] + ' ¶ ' + u[:30]))
        if a == 'e' and t.startswith('(') and t.count('(') > t.count(')') and len(t) > 12 or \
                a in 'ec' and b == 'd' and (aberto or not FIM.search(t) and re.match(r'[a-zà-ú]', u)):
            saida.append(('referência', ult[-40:] + ' ¶ ' + u[:30]))
        if a == 'd' and t.startswith('(') and t.count('(') > t.count(')'):
            saida.append(('referência', ult[-40:] + ' ¶ ' + u[:30]))
    for letra, cru in (q['transcricao'].get('alts') or {}).items():
        saida += do_trecho(f'alternativa {letra}', limpo(cru), cru)
    return saida


def main():
    quais = sys.argv[1:] or sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(os.path.join(PROVAS, '*', 'prova.json')))
    total = 0
    for prova in quais:
        with open(os.path.join(PROVAS, prova, 'prova.json'), encoding='utf-8') as arq:
            questoes = json.load(arq).get('questoes') or []
        for q in questoes:
            if not q.get('transcricao'):
                continue
            for tipo, trecho in suspeitas(q):
                total += 1
                print(f"{tipo:11}{prova} q{q.get('n')} {q.get('id')} {q.get('materia')}: {trecho}".replace('\n', ' / '))
    print(f'{total} suspeita(s). Conferir no print antes de mudar.')


if __name__ == '__main__':
    main()
