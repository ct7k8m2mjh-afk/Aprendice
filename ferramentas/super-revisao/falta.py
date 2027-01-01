#!/usr/bin/env python3
"""O que falta para a super revisão terminar, contado questão por questão (dono, 30/12/2026: "garante que todas terminem
todas as questões").

  python3 ferramentas/super-revisao/falta.py            resumo das 9 matérias
  python3 ferramentas/super-revisao/falta.py por his    só essas, com os ids do que falta (até 60 por linha)

Antes: `cd app && python3 scripts/converte.py` (lê o banco montado em app/public/conteudo, só leitura).
Uma matéria só está terminada quando as três contagens dão zero:
  sem revisão    questão que o aluno vê e que não está em docs/revisao-site/super-revisao/<m>-revisadas.json
  sem resolução  questão que o aluno vê e que não tem resolução (o `sr3.py lote` pula estas: escrever e revisar à parte)
  à espera       questão fora do ar por "gabarito do Aprendice em preparação" (dois especialistas, princípio 2 do CLAUDE.md)
Sai com código 1 se faltar alguma coisa.
"""
import collections
import glob
import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MATERIAS = 'por his fs geo ing bio qui mat fis'.split()


def conta(m):
    pasta = os.path.join(RAIZ, 'app/public/conteudo', m)
    with open(os.path.join(pasta, 'banco.json')) as f:
        banco = json.load(f)
    com_res = set()
    for arq in glob.glob(os.path.join(pasta, 'res', '*.json')):
        with open(arq) as f:
            com_res |= set(json.load(f))
    revisadas = set()
    arq = os.path.join(RAIZ, 'docs/revisao-site/super-revisao', m + '-revisadas.json')
    if os.path.exists(arq):
        with open(arq) as f:
            revisadas = {i for lista in json.load(f).values() for i in lista}
    ve = [q for q in banco if not any(q.get(k) for k in ('pendente', 'indisponivel', 'anuladaAprendice', 'retirada'))]
    return {
        'no ar': ve,
        'sem revisão': [q for q in ve if q['id'] not in revisadas],
        'sem resolução': [q for q in ve if q['id'] not in com_res],
        'à espera': [q for q in banco if str(q.get('pendente') or '').startswith('gabarito do Aprendice')],
    }


def main():
    pedidas = [m for m in sys.argv[1:] if m in MATERIAS]
    falta = 0
    print('matéria  no ar  sem revisão  sem resolução  à espera')
    for m in pedidas or MATERIAS:
        c = conta(m)
        n = {k: len(v) for k, v in c.items()}
        falta += n['sem revisão'] + n['sem resolução'] + n['à espera']
        print(f"{m:7} {n['no ar']:6} {n['sem revisão']:12} {n['sem resolução']:14} {n['à espera']:9}")
        if pedidas:
            por_sub = collections.OrderedDict()
            for q in sorted(c['sem revisão'], key=lambda q: q['sub']):
                por_sub.setdefault(q['sub'], []).append(q['id'])
            for sub, ids in por_sub.items():
                print(f"  sem revisão {sub} ({len(ids)}): {' '.join(ids[:60])}")
            for k in ('sem resolução', 'à espera'):
                if c[k]:
                    print(f"  {k}: " + ' '.join(f"{q['id']} ({q['sub']})" for q in c[k]))
    print('TERMINADO' if not falta else f'FALTAM {falta}')
    return 1 if falta else 0


if __name__ == '__main__':
    sys.exit(main())
