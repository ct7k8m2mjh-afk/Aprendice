#!/usr/bin/env python3
"""Gera ou edita uma imagem com o Nano Banana 2 (Gemini 3.1 Flash Image) pela API do Gemini.

A chave NÃO fica aqui nem em variável de ambiente: ela é um segredo de rede do ambiente da nuvem, que o proxy
põe no cabeçalho x-goog-api-key das chamadas a generativelanguage.googleapis.com. O valor enviado abaixo é só
um marcador, que o proxy troca pela chave de verdade.

Uso:
  python3 gera_imagem.py --prompt "..." --saida caminho.png [--ref imagem1.png --ref imagem2.jpg]
                         [--proporcao 16:9] [--tamanho 1K|2K|4K] [--modelo gemini-3.1-flash-image-preview]
"""
import argparse, base64, json, mimetypes, os, sys, urllib.request, urllib.error

API = 'https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--prompt', required=True)
    ap.add_argument('--saida', required=True)
    ap.add_argument('--ref', action='append', default=[], help='imagem de referência (pode repetir, até 14)')
    ap.add_argument('--proporcao', default=None, help='ex.: 1:1, 16:9, 4:3, 9:16')
    ap.add_argument('--tamanho', default=None, help='1K, 2K ou 4K')
    ap.add_argument('--modelo', default='gemini-3.1-flash-image-preview')
    a = ap.parse_args()

    partes = [{'text': a.prompt}]
    for r in a.ref[:14]:
        tipo = mimetypes.guess_type(r)[0] or 'image/png'
        with open(r, 'rb') as f:
            partes.append({'inline_data': {'mime_type': tipo, 'data': base64.b64encode(f.read()).decode()}})
    corpo = {'contents': [{'parts': partes}], 'generationConfig': {'responseModalities': ['TEXT', 'IMAGE']}}
    img_cfg = {}
    if a.proporcao: img_cfg['aspectRatio'] = a.proporcao
    if a.tamanho: img_cfg['imageSize'] = a.tamanho
    if img_cfg: corpo['generationConfig']['imageConfig'] = img_cfg

    req = urllib.request.Request(API.format(modelo=a.modelo), data=json.dumps(corpo).encode(), method='POST',
                                 headers={'Content-Type': 'application/json', 'x-goog-api-key': 'chave-no-segredo-de-rede'})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            resp = json.load(r)
    except urllib.error.HTTPError as e:
        print(f'Erro {e.code} da API do Gemini: {e.read().decode()[:600]}', file=sys.stderr)
        if e.code in (401, 403):
            # 401/403 tem duas causas: chave não cadastrada ou cobrança na conta do Google (foi o caso em 21/12/2026)
            print('Leia o erro acima. Causas possíveis: a chave do Gemini não está cadastrada como segredo de rede do '
                  'ambiente (host generativelanguage.googleapis.com, cabeçalho x-goog-api-key), ou a conta do Google está '
                  'sem crédito ou com problema de cobrança. Avise o dono com a causa certa.', file=sys.stderr)
        sys.exit(1)

    salvou = False
    for c in resp.get('candidates', []):
        for p in c.get('content', {}).get('parts', []):
            dado = p.get('inline_data') or p.get('inlineData')
            if dado and not salvou:
                os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
                with open(a.saida, 'wb') as f:
                    f.write(base64.b64decode(dado['data']))
                salvou = True
            elif p.get('text'):
                print(p['text'])
    if not salvou:
        print('A API não devolveu imagem. Resposta: ' + json.dumps(resp)[:800], file=sys.stderr)
        sys.exit(1)
    print(f'Imagem salva em {a.saida}')


if __name__ == '__main__':
    main()
