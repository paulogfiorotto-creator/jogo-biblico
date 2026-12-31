#!/usr/bin/env python3
"""Junta as gravações nos pacotes de narração (audio/<voz>/<pacote>-<hash>.mp3) e refaz o manifesto.

Uso: python3 ferramentas/empacotar_audios.py <pasta-do-modelo> [pf_dora pm_alex]

- Os trechos vêm dos pacotes atuais ou do cache de ferramentas/gerar_audios.py; nada é gravado nem
  convertido de novo, só colado na ordem dos pacotes de ferramentas/falas_faltando.py.
- Se alguma fala do jogo ainda não tem gravação, para sem mudar nada.
- Manifesto: falas[texto] = [pacote, início, tamanho, outro pacote, início, tamanho…]. A mesma fala pode
  estar em vários pacotes, para a criança não precisar baixar o de outra ilha.
"""
import datetime, hashlib, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
from falas_faltando import pacotes  # noqa: E402


def empacotar(pasta, voz):
    from gerar_audios import arquivo_da_fala
    destino = os.path.join(RAIZ, 'audio', voz)
    caminho = os.path.join(destino, 'manifesto.json')
    man = json.load(open(caminho, encoding='utf-8'))
    atuais = {n: open(os.path.join(destino, p['arquivo']), 'rb').read() for n, p in man['pacotes'].items()}

    def trecho(texto):
        if texto in man['falas']:
            nome, inicio, tamanho = man['falas'][texto][:3]
            return atuais[nome][inicio:inicio + tamanho]
        gravado = arquivo_da_fala(pasta, voz, texto)
        return open(gravado, 'rb').read() if os.path.exists(gravado) else None

    plano = pacotes()
    clipes = {t: trecho(t) for _, falas in plano for t in falas}
    ruins = [t for t, c in clipes.items() if not c or not (c[:3] == b'ID3' or (c[0] == 0xFF and c[1] & 0xE0 == 0xE0))]
    if ruins:
        raise SystemExit(f'{voz}: {len(ruins)} falas sem gravação; rode gerar_audios.py antes. Exemplos: {ruins[:5]}')

    falas, lista = {}, {}
    for nome, textos in plano:
        dados = bytearray()
        for t in textos:
            falas.setdefault(t, []).extend([nome, len(dados), len(clipes[t])])
            dados += clipes[t]
        arquivo = f'{nome}-{hashlib.sha1(dados).hexdigest()[:8]}.mp3'
        with open(os.path.join(destino, arquivo), 'wb') as f:
            f.write(dados)
        lista[nome] = {'arquivo': arquivo, 'bytes': len(dados)}
    man.update(falas=falas, pacotes=lista, atualizado=datetime.date.today().isoformat())
    with open(caminho + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(caminho + '.tmp', caminho)
    usados = {p['arquivo'] for p in lista.values()}
    for f in os.listdir(destino):
        if f.endswith('.mp3') and f not in usados:
            os.remove(os.path.join(destino, f))
    tamanhos = sorted(p['bytes'] for p in lista.values())
    print(f"{voz}: {len(falas)} falas em {len(lista)} pacotes, {sum(tamanhos) / 1e6:.1f} MB; frases gerais {lista['base']['bytes'] / 1e6:.2f} MB; maior pacote {tamanhos[-1] / 1e6:.2f} MB")


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    for v in args[1:] or ['pf_dora', 'pm_alex']:
        empacotar(args[0], v)
