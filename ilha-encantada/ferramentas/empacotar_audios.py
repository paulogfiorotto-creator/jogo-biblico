#!/usr/bin/env python3
"""Junta as gravações nos pacotes de narração (audio/<voz>/<pacote>-<hash>.mp3) e refaz o manifesto.

Uso: python3 ferramentas/empacotar_audios.py <pasta-do-modelo> [pf_dora pm_alex] [--inteiros]

- Os trechos vêm dos pacotes atuais ou do cache de ferramentas/gerar_audios.py; nada é gravado nem
  convertido de novo, só colado na ordem dos pacotes de ferramentas/falas_faltando.py.
- Pacote em que só entraram falas curtas continua com o mesmo arquivo, para ninguém baixar tudo de novo: as
  curtas vão num pacotinho ao lado (<pacote>.curtas), que js/audio.js pede junto com o principal.
- --inteiros: refaz todos os pacotes sem pacotinhos e sem as gravações que já foram trocadas. Libera espaço, mas quem
  já jogou baixa de novo os pacotes que mudaram.
- Se alguma fala do jogo ainda não tem gravação, para sem mudar nada.
- Manifesto: falas[texto] = [pacote, início, tamanho, outro pacote, início, tamanho…]. A mesma fala pode
  estar em vários pacotes, para a criança não precisar baixar o de outra ilha.
"""
import datetime, hashlib, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
from falas_faltando import pacotes  # noqa: E402


def empacotar(pasta, voz, inteiros=False):
    from gerar_audios import arquivo_da_fala, curta, som_proprio
    destino = os.path.join(RAIZ, 'audio', voz)
    caminho = os.path.join(destino, 'manifesto.json')
    man = json.load(open(caminho, encoding='utf-8'))
    atuais = {n: open(os.path.join(destino, p['arquivo']), 'rb').read() for n, p in man['pacotes'].items()}

    def trecho(texto):
        """A gravação do cache vale mais do que a antiga; sem ela, serve a que já está num pacote."""
        gravado = arquivo_da_fala(pasta, voz, texto)
        if (curta(texto) or som_proprio(texto) or texto not in man['falas']) and os.path.exists(gravado):
            return open(gravado, 'rb').read()
        if texto in man['falas']:
            nome, inicio, tamanho = man['falas'][texto][:3]
            return atuais[nome][inicio:inicio + tamanho]
        return None

    plano = pacotes()
    clipes = {t: trecho(t) for _, falas in plano for t in falas}
    ruins = [t for t, c in clipes.items() if not c or not (c[:3] == b'ID3' or (c[0] == 0xFF and c[1] & 0xE0 == 0xE0))]
    if ruins:
        raise SystemExit(f'{voz}: {len(ruins)} falas sem gravação; rode gerar_audios.py antes. Exemplos: {ruins[:5]}')

    falas, lista = {}, {}

    def juntar(nome, textos):
        dados = bytearray()
        for t in textos:
            falas.setdefault(t, []).extend([nome, len(dados), len(clipes[t])])
            dados += clipes[t]
        arquivo = f'{nome}-{hashlib.sha1(dados).hexdigest()[:8]}.mp3'
        with open(os.path.join(destino, arquivo), 'wb') as f:
            f.write(dados)
        lista[nome] = {'arquivo': arquivo, 'bytes': len(dados)}

    for nome, textos in plano:
        # Onde cada fala está hoje no arquivo deste pacote (se a gravação de lá ainda é a que vale)
        onde = {}
        for t in textos:
            ref = man['falas'].get(t, [])
            for n, i, k in zip(ref[::3], ref[1::3], ref[2::3]):
                if n == nome and atuais[n][i:i + k] == clipes[t]:
                    onde[t] = [nome, i, k]
        faltam = [t for t in textos if t not in onde]
        if nome in atuais and not inteiros and all(curta(t) for t in faltam):
            lista[nome] = man['pacotes'][nome]
            for t, lugar in onde.items():
                falas.setdefault(t, []).extend(lugar)
            if faltam:
                juntar(nome + '.curtas', faltam)
        else:
            juntar(nome, textos)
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
    args = [a for a in sys.argv[1:] if a != '--inteiros']
    if not args:
        raise SystemExit(__doc__)
    for v in args[1:] or ['pf_dora', 'pm_alex']:
        empacotar(args[0], v, inteiros='--inteiros' in sys.argv)
