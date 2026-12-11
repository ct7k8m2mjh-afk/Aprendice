"""Conserta os acentos que a camada de texto do PDF entregou soltos (comando da coordenação, 03/12/2026).

Alguns cadernos (feitos em LaTeX) saem da extração com o acento separado da letra: "card´ıaca", "tradic¸˜ao",
"contˆem", "`a", "Ni˜no", "Schr¨odinger"; com as ligaduras "ﬁ", "ﬂ", "ﬀ"; e com o hífen invisível de fim de linha
("hormô\\xad\\nnios"). O site mostra esse texto quebrado nas questões só de texto, e o aluno leigo e os revisores leem
o mesmo texto. Aqui só se junta o acento à letra, como está no print da prova: nenhuma palavra muda.

Não mexe em:
- apóstrofo escrito como acento ("d´água", "doctor´s", "Nun´Álvares"): o acento antes de consoante ou de vogal já
  acentuada fica;
- vetor unitário da Física ("ˆi", "ˆj", "ˆk", "Bˆk"): o circunflexo só junta em a/e/o dentro de palavra;
- acentos combinantes Unicode (U+0300…): já aparecem certos.

Uso: python3 scripts/acentos_pdf.py [--confere]   (--confere só conta, sem gravar; sai com 1 se sobrar algo)
"""
import glob
import json
import os
import re
import sys
import unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))
PROVAS = os.path.join(AQUI, '..', 'conteudo-fonte', 'provas')

COMB = {'´': '́', '`': '̀', '˜': '̃', 'ˆ': '̂', '¨': '̈'}
LETRA = r'A-Za-zÀ-ÖØ-öø-ÿıçÇ'
LIGA = {'ﬀ': 'ff', 'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬃ': 'ffi', 'ﬄ': 'ffl', 'ﬅ': 'st', 'ﬆ': 'st'}


def _junta(marca, vogal):
    base = 'i' if vogal == 'ı' else vogal
    return unicodedata.normalize('NFC', base + COMB[marca])


AGUDO = re.compile(r'´([aeiouıAEIOU])')
GRAVE = re.compile(r'`([aA])')
TIL = re.compile(r'˜([aoAOnN])')
TREMA = re.compile(r'¨([aeiouAEIOU])')
# circunflexo: só dentro de palavra (letra antes, ou letra depois da vogal): "contˆem", "ˆangulo"; "ˆa" sozinho é vetor
CIRC = re.compile(r'(?:(?<=[' + LETRA + r'])ˆ([aeoAEO])|ˆ([aeoAEO])(?=[' + LETRA + r']))')
CEDILHA = re.compile(r'c¸|¸c')
CEDILHA_M = re.compile(r'C¸|¸C')
SHY = re.compile('\u00ad(?:[ \t]*(?:\n|\\\\n))?')   # hífen invisível de fim de linha; no arquivo a quebra é "\\n"


def conserta(s):
    if not isinstance(s, str) or not s:
        return s
    s = SHY.sub('', s)
    for k, v in LIGA.items():
        s = s.replace(k, v)
    s = CEDILHA.sub('ç', s)
    s = CEDILHA_M.sub('Ç', s)
    s = AGUDO.sub(lambda m: _junta('´', m.group(1)), s)
    s = GRAVE.sub(lambda m: _junta('`', m.group(1)), s)
    s = TIL.sub(lambda m: _junta('˜', m.group(1)), s)
    s = TREMA.sub(lambda m: _junta('¨', m.group(1)), s)
    s = CIRC.sub(lambda m: _junta('ˆ', m.group(1) or m.group(2)), s)
    return s


# resto do cabeçalho "(URCA/2027.1)" que ficou no começo da transcrição: "**/2027.1) Em 1974..." (o site já mostra a
# fonte entre parênteses antes do texto; o negrito é da prova)
CABECALHO = re.compile(r'("t": "(?:\*\*)?)/\d{4}\.\d\)\s*')


def anda(x):
    if isinstance(x, str):
        return conserta(x)
    if isinstance(x, list):
        return [anda(v) for v in x]
    if isinstance(x, dict):
        return {k: anda(v) for k, v in x.items()}
    return x


SOBRA = re.compile(r'´[aeiouıAEIOU]|`[aA]|˜[aoAOnN]|¨[aeiouAEIOU]|c¸|¸c|[ﬀ-ﬆ]|­')


def sobras(x):
    return len(SOBRA.findall(json.dumps(x, ensure_ascii=False)))


def main():
    confere = '--confere' in sys.argv
    mudou = 0
    resto = 0
    for f in sorted(glob.glob(os.path.join(PROVAS, '*', '*.json'))):
        with open(f, encoding='utf-8') as fh:
            bruto = fh.read()
        # conserta no texto do arquivo, para não mudar a formatação: as marcas só aparecem dentro dos textos
        novo = CABECALHO.sub(r'\1', conserta(bruto))
        d = json.loads(novo)   # continua JSON válido
        resto += sobras(d)
        if novo != bruto:
            mudou += 1
            if not confere:
                with open(f, 'w', encoding='utf-8') as fh:
                    fh.write(novo)
    print(f'arquivos {"a consertar" if confere else "consertados"}: {mudou}; sobras: {resto}')
    if confere and (mudou or resto):
        sys.exit(1)


if __name__ == '__main__':
    main()
