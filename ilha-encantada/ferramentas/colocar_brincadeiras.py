"""Coloca os pontos de brincadeira do boneco nos mapas (pode rodar de novo: substitui os anteriores)."""
import json, pathlib
RAIZ = pathlib.Path(__file__).resolve().parent.parent / 'conteudo'
PONTOS = {
    'pomar': [('galho', 1075, 1462), ('amoras', 925, 712), ('bola', 1180, 872)],
    'escola': [('balanco', 1290, 1005), ('amoras', 880, 1035), ('poca', 1120, 1085)],
    'horizontes': [('galho', 890, 1070), ('poca', 1110, 1075), ('bola', 880, 950)],
    'descobertas': [('amoras', 900, 960), ('poca', 1085, 1165), ('galho', 905, 1335)],
    'artes': [('amoras', 890, 925), ('galho', 1095, 1040), ('bola', 885, 1075)],
    'mar': [('pescar', 2060, 2190), ('pescar', 1180, 1960), ('pescar', 1580, 1330), ('pescar', 1800, 640), ('pescar', 2230, 1200)],
}
# Árvores que tapavam a vista das brincadeiras: (tipo, x, y) → novo lugar
MOVER = {'escola': {('mangueira', 1212, 1103): (560, 965)}, 'artes': {('arvore', 787, 986): (540, 880), ('arvore', 786, 1142): (560, 1060)}}
for mapa, lista in PONTOS.items():
    arq = RAIZ / f'mapa-{mapa}.json'
    texto = arq.read_text(encoding='utf8')
    dados = json.loads(texto)
    dados['pontos'] = [p for p in dados['pontos'] if p['tipo'] != 'brincar']
    if any(b == 'bola' for b, _, _ in lista):   # a bola que rola substitui a bola parada
        dados['objetos'] = [o for o in dados['objetos'] if o['tipo'] != 'bola']
    for o in dados['objetos']:
        novo = MOVER.get(mapa, {}).get((o['tipo'], o['x'], o['y']))
        if novo: o['x'], o['y'] = novo
    for i, (b, x, y) in enumerate(lista):
        dados['pontos'].append({'id': f'brincar-{b}' + (f'-{i + 1}' if b == 'pescar' else ''), 'tipo': 'brincar', 'brincadeira': b, 'x': x, 'y': y})
    recuo = 1 if '\n "' in texto[:40] else 2 if '\n  "' in texto[:40] else None
    arq.write_text(json.dumps(dados, ensure_ascii=False, indent=recuo, separators=None if recuo else (',', ':')), encoding='utf8')
    print(mapa, len(lista), 'indent', recuo)
