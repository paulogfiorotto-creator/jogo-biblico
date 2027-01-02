#!/usr/bin/env python3
"""Desenha as ilhas: contorno da praia, relevo, praças, marcos, árvores e enfeites.

Uso:  python3 ferramentas/desenhar_ilhas.py [escola horizontes descobertas artes pomar mar]

Reescreve o desenho em conteudo/mapa-<ilha>.json e deixa como estão os textos, as brincadeiras e
as estações (na Ilha dos Horizontes, também põe a barraca da Astronomia). É repetível: rodar de
novo dá o mesmo resultado. O mapa do mar usa o contorno das ilhas em miniatura, por isso vem por
último. Depois de mudar algo aqui, rode `node testes/ilhas.js`: ele confere se dá para chegar a
cada barraca e brincadeira.
"""
import json
import math
import random
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / 'conteudo'

# Espaço que cada árvore ocupa na tela: meia largura da copa, altura, folga do tronco
ARVORES = {'arvore': (92, 205, 26), 'mangueira': (92, 190, 26), 'laranjeira': (84, 176, 26), 'cajueiro': (84, 176, 26),
           'ipe': (98, 210, 26), 'iperosa': (98, 224, 26), 'iperoxo': (98, 224, 26), 'coqueiro': (72, 214, 20),
           'bananeira': (62, 140, 20), 'arbusto': (42, 60, 30), 'girassol': (44, 100, 26)}


# ---------------------------------------------------------------------------
# Geometria

def curva(pontos, fechado=False, passo=12):
    """Mesma curva suave (Catmull-Rom) de js/mundo.js."""
    n, saida = len(pontos), []
    p = (lambda i: pontos[i % n]) if fechado else (lambda i: pontos[max(0, min(n - 1, i))])
    for i in range(n if fechado else n - 1):
        p0, p1, p2, p3 = p(i - 1), p(i), p(i + 1), p(i + 2)
        k = max(2, math.ceil(math.dist(p1, p2) / passo))
        for j in range(k):
            t = j / k
            saida.append(tuple(0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t
                                      + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3) for d in (0, 1)))
    if not fechado:
        saida.append(tuple(pontos[-1]))
    return saida


def dentro(x, y, pol):
    r, j = False, len(pol) - 1
    for i in range(len(pol)):
        (xi, yi), (xj, yj) = pol[i], pol[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            r = not r
        j = i
    return r


def dist_linha(x, y, pts):
    m = 1e9
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        dx, dy = bx - ax, by - ay
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy or 1)))
        m = min(m, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return m


def contorno(cx, cy, rx, ry, relevos, n=56, ondas=()):
    """Elipse com cabos (+) e enseadas (-): relevos = [(ângulo em graus, largura, quanto)].

    0° é o leste, 90° o sul (onde fica o cais), 180° o oeste e 270° o norte.
    """
    pts = []
    for i in range(n):
        g = i / n * 360
        a = math.radians(g)
        r = 1 / math.hypot(math.cos(a) / rx, math.sin(a) / ry)
        k = 1 + sum(q * math.exp(-(((g - c + 180) % 360 - 180) / l) ** 2) for c, l, q in relevos)
        k += sum(q * math.cos(f * a + fase) for f, q, fase in ondas) * (1 - math.exp(-((g - 90) / 16) ** 2))
        pts.append((cx + math.cos(a) * r * k, cy + math.sin(a) * r * k))
    return pts


def gramado(costa, cx, cy, praia, larguras):
    """Recuo do contorno em direção ao centro: a largura da areia muda de lugar para lugar."""
    pts, n = [], len(costa)
    for i, (x, y) in enumerate(costa):
        g, r = i / n * 360, math.hypot(x - cx, y - cy)
        b = praia + sum(q * math.exp(-(((g - c + 180) % 360 - 180) / l) ** 2) for c, l, q in larguras)
        pts.append((x + (cx - x) * b / r, y + (cy - y) * b / r))
    return pts


arred = lambda pts: [[round(x), round(y)] for x, y in pts]


# ---------------------------------------------------------------------------
# Plantio: árvores e enfeites que não tapam barracas, pontos de brincar nem caminhos

class Ilha:
    def __init__(self, nome):
        self.arq = PASTA / f'mapa-{nome}.json'
        self.m = json.loads(self.arq.read_text(encoding='utf8'))
        self.nome = nome
        self.rnd = random.Random(self.m['semente'])
        self.objetos, self.protegidos, self.plantas = [], [], []

    def ponto(self, id_):
        return next(p for p in self.m['pontos'] if p['id'] == id_)

    def por(self, tipo, x, y, v=0, **k):
        self.objetos.append({'tipo': tipo, 'x': round(x), 'y': round(y), **({'v': v} if v else {}), **k})
        return self

    def proteger(self, x0, y0, x1, y1):
        """Área que nenhuma copa de árvore pode cobrir."""
        self.protegidos.append((x0, y0, x1, y1))

    def preparar(self):
        m = self.m
        self.grama = curva(m['grama'], True, 20)
        self.costa = curva(m['costa'], True, 20)
        self.trilhas = [(curva(c['pontos'], False, 16), c['largura'] / 2) for c in m['caminhos']]
        self.trilhas += [(curva(c['pontos'], False, 16), 22) for c in m.get('chao', []) if c['tipo'] == 'trilha']
        self.degraus = [(curva(d['pontos'], False, 16), d['altura']) for d in m.get('degraus', [])]
        for p in m['pontos']:
            if p['tipo'] == 'npc':
                self.proteger(p['x'] - 148, p['y'] - 210, p['x'] + 66, p['y'] + 60)
            elif p['tipo'] == 'brincar':
                self.proteger(p['x'] - 135, p['y'] - 130, p['x'] + 135, p['y'] + 46)
            elif p['tipo'] == 'barco':
                self.proteger(p['x'] - 80, p['y'] - 200, p['x'] + 180, p['y'] + 60)
        for q in m['moradores']:
            for (ax, ay), (bx, by) in zip(q['rota'], q['rota'][1:]):
                for k in range(9):
                    x, y = ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8
                    self.proteger(x - 30, y - 96, x + 30, y + 8)
        for p in m.get('pracas', []):
            self.proteger(p['x'] - p['r'], p['y'] - p['r'] * 0.8, p['x'] + p['r'], p['y'] + p['r'] * 0.8)
        for c in m.get('chao', []):
            if c['tipo'] == 'trilha':
                continue
            l, a = c.get('rx', c.get('l', 100) / 2), c.get('ry', c.get('a', 280) / 2)
            self.proteger(c['x'] - l, c['y'] - a, c['x'] + l, c['y'] + (0 if c['tipo'] == 'arco-iris' else a))
        for d in m.get('degraus', []):
            for e in d['escadas']:
                y = next(q[1] for q in curva(d['pontos'], False, 6) if q[0] >= e['x'])
                self.proteger(e['x'] - e['l'] / 2 - 8, y - 20, e['x'] + e['l'] / 2 + 8, y + d['altura'] + 24)

    def cabe(self, tipo, x, y, areia=False, folga=0):
        meia, alto, tronco = ARVORES[tipo]
        chao = self.costa if areia else self.grama
        if not all(dentro(x + dx, y + dy, chao) for dx, dy in ((0, 0), (34, 0), (-34, 0), (0, 40), (0, -34))):
            return False
        if areia and dentro(x, y, self.grama):
            return False
        if any(dist_linha(x, y, t) < l + tronco + 12 + folga for t, l in self.trilhas):
            return False
        for linha, h in self.degraus:      # nem no paredão, nem com a raiz escondida por ele
            if linha[0][0] - 20 < x < linha[-1][0] + 20:
                yb = min(linha, key=lambda p: abs(p[0] - x))[1]
                if yb - 34 < y < yb + h + 34:
                    return False
        copa = (x - meia * 0.82, y - alto, x + meia * 0.82, y + 6)
        if any(copa[0] < x1 and copa[2] > x0 and copa[1] < y1 and copa[3] > y0 for x0, y0, x1, y1 in self.protegidos):
            return False
        if any(math.hypot((x - px) / (meia + pm), (y - py) / (60 + pm * 0.4)) < 0.92 for px, py, pm in self.plantas):
            return False
        if any(dentro(x, y, b) for b in self.m.get('bloqueios', [])):
            return False
        lago = self.m.get('lago')
        if lago and any(math.hypot(x - a, y - b) < 60 for a, b in curva(lago, True, 20)) or lago and dentro(x, y, lago):
            return False
        return True

    def plantar(self, tipos, n, area=None, areia=False, **k):
        """Sorteia lugares livres para n plantas dentro da área [x0, y0, x1, y1]."""
        m = self.m
        x0, y0, x1, y1 = area or (0, m.get('topo', 0), m['largura'], m['altura'])
        feitas = 0
        for _ in range(4000):
            if feitas >= n:
                break
            tipo = self.rnd.choice(tipos)
            x, y = self.rnd.uniform(x0, x1), self.rnd.uniform(y0, y1)
            if self.cabe(tipo, x, y, areia):
                self.por(tipo, x, y, self.rnd.randint(0, 5), **k)
                self.plantas.append((x, y, ARVORES[tipo][0]))
                feitas += 1
        return feitas

    def fila(self, tipo, x0, y0, x1, y1, passo, vs=(0,), **k):
        n = max(1, round(math.hypot(x1 - x0, y1 - y0) / passo))
        for i in range(n + 1):
            self.por(tipo, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, vs[i % len(vs)], **k)

    def gravar(self, **campos):
        m = self.m
        m.update(campos)
        m['objetos'] = sorted(self.objetos, key=lambda o: (o['y'], o['x']))
        m['descricao'] = f"{m['nome']}: desenho feito por ferramentas/desenhar_ilhas.py."
        m.pop('falaChegada', None)
        self.arq.write_text(json.dumps(m, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')
        print(f"{self.nome}: {len(m['objetos'])} objetos, {self.arq.stat().st_size // 1024} KB")


def caminho(id_, *pontos, l=56):
    return {'id': id_, 'largura': l, 'pontos': [list(p) for p in pontos]}


CENTRO = (1000, 850)      # praça de todas as ilhas pequenas


def base(ilha, cy, relevos, larguras, praia=92, rx=860, ondas=(), topo=-60, cores=None, tema=None):
    """Contorno, praça e trilha do cais: comum às quatro ilhas pequenas."""
    m = ilha.m
    sul = m['cais']['y'] + 48
    ry = sul - cy
    costa = contorno(1000, cy, rx, ry, relevos, ondas=ondas)
    # norte: encurta para caber no mapa, já que os morros escondem essa praia
    limite = topo
    costa = [(x, cy + (y - cy) * (cy - limite) / ry) if y < cy else (x, y) for x, y in costa]
    grama = gramado(costa, 1000, cy, praia, larguras)
    m.update(topo=-200, costa=arred(costa), grama=arred(grama), bloqueios=[], chao=[], degraus=[], bancos=[])
    m['pracas'] = [{'x': CENTRO[0], 'y': CENTRO[1], 'r': 112, 'tema': tema}]
    m['cores'] = cores or {}
    if not cores:
        m.pop('cores')
    m['regioes'][0]['area'] = [[0, -200], [2000, -200], [2000, 1640], [0, 1640]]
    m['caminhos'] = [caminho('principal', (1000, sul - 6), (1006, sul - 104), (992, 1010), CENTRO, l=66)]


def barraca(ilha, id_, v, x=None, y=None):
    p = ilha.ponto(id_)
    if x is not None:
        p['x'], p['y'] = x, y
    ilha.por('barraca', p['x'] - 40, p['y'] - 46, v)
    return p


def morros(ilha, lista):
    """Morros do norte: ficam no fundo pintado e fecham a passagem para trás deles."""
    for x, y, v in lista:
        ilha.por('morro', x, y, v, assar=True)


# ---------------------------------------------------------------------------

def escola():
    i = Ilha('escola'); m = i.m
    base(i, 700, [(20, 12, -.07), (46, 13, .06), (124, 13, -.05), (150, 13, .07), (182, 12, -.06), (212, 14, .05), (330, 12, .05), (352, 9, -.04)],
         [(124, 16, 46), (20, 16, 40), (182, 14, 34)], tema='escola')
    m['caminhos'] += [
        caminho('escola', CENTRO, (1000, 640), (985, 372), l=66),
        caminho('estacao0', CENTRO, (768, 845), (476, 780)),
        caminho('estacao1', CENTRO, (884, 760), (826, 690), (818, 596), (758, 523)),
        caminho('estacao2', CENTRO, (1112, 760), (1184, 690), (1204, 596), (1322, 523)),
        caminho('estacao3', CENTRO, (1272, 845), (1604, 780)),
    ]
    m['degraus'] = [{'altura': 46, 'pontos': [[560, 430], [620, 560], [712, 628], [824, 648], [1000, 652], [1190, 648], [1312, 624], [1412, 556], [1470, 430]],
                     'escadas': [{'x': 823, 'l': 82}, {'x': 1000, 'l': 98}, {'x': 1190, 'l': 82}]}]
    m['chao'] = [
        {'tipo': 'amarelinha', 'x': 1440, 'y': 1106},
        {'tipo': 'caixa-areia', 'x': 1240, 'y': 1212, 'rx': 104, 'ry': 48},
        {'tipo': 'trilha', 'pontos': [[1044, 1000], [1170, 1036], [1300, 1062], [1380, 1086]]},
        {'tipo': 'tapete', 'x': 640, 'y': 1130, 'rx': 120, 'ry': 54, 'cores': ['#ff7f7f', '#ffd84a', '#7cc4f2', '#ffffff']},
    ]
    m['bancos'] = [[250, 1360, 150, 60], [1790, 1150, 140, 60], [1740, 250, 120, 52]]
    m['bloqueios'] = [[[200, -200], [1800, -200], [1800, 214], [1560, 226], [1300, 196], [1000, 150], [700, 196], [440, 226], [200, 214]]]
    ilha_sinais(i, 'ESCOLA')
    barraca(i, 'est-matematica', 0); barraca(i, 'est-leitura', 1); barraca(i, 'est-tempo', 2); barraca(i, 'est-formas', 3)
    morros(i, [(470, 236, 0), (1530, 236, 1), (770, 196, 1), (1240, 196, 0), (1000, 150, 0)])
    i.por('escola', 985, 340); i.proteger(810, 40, 1190, 400)
    cores = [0, 1, 2, 3, 4, 5]
    for lado in (-1, 1):
        i.fila('lapis', 992 + lado * 66, 618, 985 + lado * 66, 420, 98, cores if lado > 0 else cores[::-1])
    i.por('blocos', 1168, 962, 0).por('blocos', 664, 936, 1)
    i.por('balanco', 1290, 1005).por('escorregador', 1580, 1000).por('lampiao', 868, 940).por('lampiao', 1140, 784).por('bandeirinhas', 1000, 1238)
    i.por('banco', 1330, 1150).por('canteiro', 700, 1010).por('canteiro', 1450, 920).por('catavento', 1500, 1230, 2)
    for x, y in ((1580, 1000), (1168, 962), (664, 936), (1330, 1150), (1450, 920)):
        i.proteger(x - 74, y - 110, x + 74, y + 14)
    rotas(i, {'morador-0': [[912, 848], [607, 809]], 'morador-1': [[1000, 600], [987, 424]], 'morador-2': [[1098, 848], [1430, 814]]})
    i.preparar()
    i.plantar(['mangueira', 'arvore'], 7, (300, 900, 900, 1330)); i.plantar(['arvore', 'ipe'], 4, (1250, 900, 1760, 1330))
    i.plantar(['laranjeira', 'iperosa'], 3, (330, 380, 700, 720)); i.plantar(['laranjeira', 'iperosa'], 3, (1300, 380, 1800, 720))
    i.plantar(['arbusto'], 13); i.plantar(['coqueiro'], 5, None, True)
    mar_em_volta(i, [(1830, 700, 0), (150, 1010, 6), (1500, 1450, 2)], [(1840, 1340, 1)], [(210, 330, 0)])
    i.gravar(flores=1.2)


def horizontes():
    i = Ilha('horizontes'); m = i.m
    base(i, 690, [(8, 13, .10), (34, 11, -.10), (58, 12, .04), (128, 14, .07), (158, 12, -.08), (186, 12, .04), (222, 13, -.03), (318, 12, -.04)],
         [(8, 14, 60), (34, 16, 66), (128, 16, 70), (158, 14, 40), (230, 16, 20)], praia=116, tema='horizontes',
         cores={'areia': '#fff0cd', 'areiaSombra': '#f0d8a4', 'grama': '#8fd06a', 'gramaClara': '#c0e98a', 'gramaSombra': '#68b75b', 'terra': '#f3dcae', 'terraClara': '#fceccb', 'terraBorda': '#cfa872'})
    p = m['pontos']
    if not any(q['id'] == 'est-astronomia' for q in p):
        k = next(j for j, q in enumerate(p) if q['id'] == 'est-bandeiras') + 1
        p.insert(k, {'id': 'est-astronomia', 'tipo': 'npc', 'personagem': 'astronoma-estela', 'x': 0, 'y': 0, 'raio': 125, 'estacao': 'astronomia', 'selo': 'aventura'})
    m['caminhos'] += [
        caminho('estacao0', CENTRO, (778, 830), (496, 741)),
        caminho('estacao1', CENTRO, (900, 762), (850, 690), (842, 590), (790, 476)),
        caminho('estacao2', CENTRO, (1262, 830), (1584, 741)),
        caminho('estacao3', CENTRO, (1112, 762), (1180, 690), (1204, 580), (1340, 466)),
        caminho('observatorio', CENTRO, (1012, 640), (1052, 362), l=60),
        caminho('farol', (1262, 830), (1470, 880), (1640, 940), (1768, 968), l=48),
    ]
    m['degraus'] = [{'altura': 46, 'pontos': [[596, 400], [650, 520], [738, 606], [850, 644], [1012, 652], [1184, 642], [1330, 596], [1410, 520], [1470, 400]],
                     'escadas': [{'x': 847, 'l': 82}, {'x': 1012, 'l': 92}, {'x': 1184, 'l': 82}]}]
    m['chao'] = [
        {'tipo': 'trilha', 'pontos': [[700, 850], [560, 930], [420, 1000]]},
        {'tipo': 'tapete', 'x': 700, 'y': 1130, 'rx': 104, 'ry': 48, 'cores': ['#ffffff', '#ffd84a', '#8fd0ff']},
        {'tipo': 'tapete', 'x': 1330, 'y': 1010, 'rx': 110, 'ry': 48, 'cores': ['#ffb3cf', '#ffffff', '#ffd84a']},
    ]
    m['bancos'] = [[1720, 1290, 190, 80], [230, 1230, 150, 60], [130, 420, 110, 50]]
    m['bloqueios'] = [[[200, -200], [1800, -200], [1800, 196], [1540, 206], [1290, 166], [1050, 120], [800, 166], [500, 206], [200, 196]]]
    ilha_sinais(i, m_texto(i))
    barraca(i, 'est-espaco', 4); barraca(i, 'est-geografia', 5, 790, 430); barraca(i, 'est-bandeiras', 6); barraca(i, 'est-astronomia', 12, 1340, 420)
    morros(i, [(500, 216, 1), (1560, 216, 0), (790, 176, 0), (1300, 176, 1), (1050, 130, 1)])
    i.por('observatorio', 1056, 332); i.proteger(930, 110, 1182, 380)
    i.por('farol', 1846, 968); i.proteger(1750, 640, 1940, 1000)
    i.por('balao', 372, 1016); i.proteger(280, 700, 470, 1040)
    i.por('mastros', 1738, 700); i.proteger(1660, 530, 1840, 720)
    i.por('globo', 660, 462, 0); i.proteger(600, 350, 720, 480)
    i.por('telescopio', 936, 430).por('telescopio', 1176, 430, 1).por('telescopio', 1480, 470, 2)
    i.por('lampiao', 868, 940).por('lampiao', 1140, 784).por('banco', 1180, 520).por('banco', 500, 890)
    for x, y in ((936, 430), (1176, 430), (1180, 520), (1480, 470), (500, 890)):
        i.proteger(x - 60, y - 90, x + 60, y + 14)
    i.por('guarda-sol', 1560, 1190, 0).por('guarda-sol', 1392, 1286, 1).por('guarda-sol', 516, 1240, 2).por('castelo', 1480, 1254).por('castelo', 640, 1306)
    for x, y in ((1560, 1190), (1392, 1286), (516, 1240)):
        i.proteger(x - 82, y - 130, x + 82, y + 24)
    rotas(i, {'morador-0': [[912, 846], [623, 786]], 'morador-1': [[1012, 600], [1040, 420]], 'morador-2': [[1092, 846], [1439, 786]], 'morador-3': [[1330, 850], [1650, 942]]})
    i.preparar()
    i.plantar(['coqueiro'], 9, None, True); i.plantar(['coqueiro', 'arvore'], 6, (300, 880, 900, 1240)); i.plantar(['ipe', 'coqueiro'], 4, (1200, 900, 1700, 1200))
    i.plantar(['arvore', 'ipe'], 3, (300, 330, 620, 640)); i.plantar(['arvore', 'coqueiro'], 3, (1480, 330, 1800, 640)); i.plantar(['arbusto'], 12)
    mar_em_volta(i, [(1900, 1100, 10), (1762, 1130, 13), (1936, 840, 12), (120, 900, 11), (300, 1420, 14)], [(200, 1500, 0), (1800, 330, 1)], [(1810, 1450, 1), (110, 640, 2)])
    next(q for q in m['moradores'] if q['id'] == 'morador-3')['nome'] = 'Malu'      # já existe uma Nina no Pomar
    i.gravar(flores=0.8)


def descobertas():
    i = Ilha('descobertas'); m = i.m
    base(i, 690, [(14, 12, -.05), (40, 13, .06), (118, 12, .02), (145, 14, .08), (176, 11, -.07), (206, 12, .04), (344, 13, .06)],
         [(176, 14, 30), (14, 14, 24), (112, 12, 30)], praia=80, tema='descobertas',
         cores={'areia': '#f7dca4', 'areiaSombra': '#e3bf7c', 'grama': '#7cc458', 'gramaClara': '#aadd74', 'gramaSombra': '#58a84c', 'gramaFunda': '#3c8544', 'terra': '#e2bd83', 'terraClara': '#efd3a0', 'terraBorda': '#b28350'})
    m['caminhos'] += [
        caminho('estacao0', CENTRO, (834, 800), (608, 655)),
        caminho('estacao1', CENTRO, (1206, 800), (1472, 655)),
        caminho('estacao2', (1206, 800), (1420, 856), (1620, 905)),
        caminho('moinho', (1590, 900), (1716, 840), (1724, 690), l=46),
        caminho('lago', CENTRO, (1004, 700), (1010, 596), l=60),
    ]
    m['degraus'] = [{'altura': 44, 'pontos': [[706, 430], [760, 540], [852, 612], [1006, 640], [1160, 616], [1262, 544], [1320, 430]],
                     'escadas': [{'x': 1006, 'l': 94}]}]
    m['lago'] = arred(contorno(1018, 470, 170, 92, [(20, 20, .05), (150, 24, .06), (235, 20, -.04)], n=20))
    m['chao'] = [
        {'tipo': 'lavoura', 'x': 566, 'y': 1000, 'l': 330, 'a': 200, 'linhas': ['milho', 'tomate', 'cenoura', 'alface', 'repolho']},
        {'tipo': 'trilha', 'pontos': [[934, 1010], [850, 1024], [778, 1020]]},
        {'tipo': 'trilha', 'pontos': [[1050, 1010], [1130, 1080], [1186, 1180]]},
        {'tipo': 'tapete', 'x': 1500, 'y': 1090, 'rx': 120, 'ry': 50, 'cores': ['#ffd84a', '#ff9a4d', '#ffffff']},
    ]
    m['bancos'] = [[260, 1290, 130, 56], [1800, 1210, 130, 54]]
    m['bloqueios'] = [[[380, -200], [1660, -200], [1560, 352], [1190, 366], [840, 366], [470, 352]], [[150, -200], [380, -200], [520, 300], [330, 330]], [[1660, -200], [1880, -200], [1700, 330], [1500, 300]]]
    ilha_sinais(i, m_texto(i))
    barraca(i, 'est-ciencias', 7); barraca(i, 'est-financas', 8); barraca(i, 'est-fisica', 11)
    i.por('montanha', 1018, 352, assar=True)
    i.por('moinho', 1716, 640); i.proteger(1600, 400, 1830, 680)
    # sítio: lavoura cercada, espantalho, girassóis e colmeias
    i.fila('cerca', 428, 880, 704, 880, 68); i.fila('cerca', 428, 1140, 704, 1140, 68)
    for y in (926, 972, 1018, 1064, 1110):
        i.por('cerca-v', 390, y)
    for y in (926, 1110):
        i.por('cerca-v', 742, y)
    i.por('espantalho', 566, 986); i.proteger(386, 850, 760, 1150)
    i.fila('girassol', 446, 862, 686, 862, 80, (0, 1)); i.por('colmeia', 442, 736).por('colmeia', 382, 770).por('carrinho', 830, 1108, 0)
    i.proteger(340, 660, 490, 790); i.proteger(766, 1040, 896, 1120)
    i.por('poco', 1206, 1236).por('horta', 1330, 1190, 1).por('banco', 1216, 566).por('banco', 806, 566).por('lampiao', 868, 940).por('lampiao', 1140, 790)
    i.por('rocha', 822, 470, 1).por('rocha', 1240, 452, 0).por('rocha', 1660, 1080, 2).por('rocha', 352, 640, 3)
    for x, y in ((1206, 1236), (1330, 1190), (1216, 566), (806, 566)):
        i.proteger(x - 70, y - 100, x + 70, y + 12)
    rotas(i, {'morador-0': [[912, 826], [690, 710]], 'morador-1': [[1100, 826], [1372, 710]], 'morador-2': [[1003, 1236], [994, 1010]]})
    i.preparar()
    i.plantar(['mangueira', 'cajueiro', 'bananeira'], 7, (560, 1080, 930, 1330)); i.plantar(['mangueira', 'cajueiro', 'arvore'], 7, (1150, 930, 1760, 1330))
    i.plantar(['arvore', 'cajueiro'], 3, (200, 380, 520, 860)); i.plantar(['arvore', 'mangueira'], 3, (1540, 360, 1800, 700)); i.plantar(['arbusto'], 14); i.plantar(['coqueiro'], 4, None, True)
    mar_em_volta(i, [(160, 560, 2), (1880, 980, 1), (330, 1330, 7), (1770, 1290, 5)], [(170, 1480, 1)], [(1850, 380, 0)])
    i.gravar(flores=1.3)


def artes():
    i = Ilha('artes'); m = i.m
    base(i, 700, [(330, 10, -.02), (210, 10, -.02)], [(60, 20, 26), (120, 20, 26)], praia=88, rx=850, ondas=[(7, .05, .6)], tema='artes',
         cores={'areia': '#ffe3d6', 'areiaSombra': '#f3c5b4', 'areiaMolhada': '#e8a99a', 'grama': '#86d17c', 'gramaClara': '#b9eb9c', 'gramaSombra': '#5fb768', 'gramaFunda': '#41955a', 'terra': '#f3d3df', 'terraClara': '#fde8ef', 'terraBorda': '#cd98b4'})
    p = m['pontos']
    if not any(q['id'] == 'est-virtudes' for q in p):
        k = next(j for j, q in enumerate(p) if q['id'] == 'est-desenho') + 1
        p.insert(k, {'id': 'est-virtudes', 'tipo': 'npc', 'personagem': 'seu-valentim', 'x': 0, 'y': 0, 'raio': 125, 'estacao': 'virtudes', 'selo': 'aventura'})
    m['caminhos'] += [
        caminho('estacao0', CENTRO, (834, 800), (608, 655)),
        caminho('estacao1', CENTRO, (1206, 800), (1472, 655)),
        caminho('estacao2', CENTRO, (1216, 936), (1520, 1040)),
        caminho('coreto', CENTRO, (1002, 690), (1010, 498), l=66),
    ]
    m['degraus'] = [{'altura': 42, 'pontos': [[690, 430], [752, 552], [856, 624], [1003, 646], [1150, 624], [1252, 552], [1322, 430]],
                     'escadas': [{'x': 1003, 'l': 100}]}]
    m['chao'] = [
        {'tipo': 'arco-iris', 'x': 1010, 'y': 392, 'rx': 372, 'ry': 236, 'larg': 21},
        {'tipo': 'trilha', 'pontos': [[950, 1140], [860, 1166], [786, 1200]]},
        {'tipo': 'tapete', 'x': 560, 'y': 980, 'rx': 128, 'ry': 56, 'cores': ['#ff8fb5', '#ffc2d6', '#ffffff']},
        {'tipo': 'tapete', 'x': 1668, 'y': 906, 'rx': 78, 'ry': 56, 'cores': ['#b275e0', '#d9b8f5', '#ffffff']},
        {'tipo': 'tapete', 'x': 1330, 'y': 1180, 'rx': 110, 'ry': 48, 'cores': ['#ffd84a', '#ff9a4d', '#ffffff']},
    ]
    m['bancos'] = [[250, 1290, 130, 56], [1770, 1270, 130, 56], [1790, 200, 100, 44]]
    m['bloqueios'] = [[[200, -200], [1800, -200], [1800, 160], [1400, 128], [1010, 66], [620, 128], [200, 160]]]
    ilha_sinais(i, m_texto(i))
    barraca(i, 'est-musica', 9); barraca(i, 'est-desenho', 10); barraca(i, 'est-virtudes', 13, 1520, 994)
    morros(i, [(560, 146, 0), (1470, 146, 1), (820, 96, 1), (1210, 96, 0)])
    i.por('coreto', 1010, 470); i.proteger(850, 190, 1170, 520)
    i.ponto('brincar-amoras').update(x=800, y=950)
    i.por('bandeirinhas', 1000, 1238, 2).por('fonte', 700, 1210).por('latas', 1620, 660, 0).por('latas', 1340, 800, 1).por('quadro', 1660, 780, 1).por('quadro', 1560, 800, 2)
    i.por('quadro', 760, 660, 0).por('quadro', 1250, 660, 2).por('banco', 806, 560).por('banco', 1206, 560).por('lampiao', 868, 940).por('lampiao', 1140, 784).por('canteiro', 480, 800, 1)
    for x, y in ((700, 1210), (1620, 660), (1340, 800), (1660, 780), (1560, 800), (760, 660), (1250, 660), (806, 560), (1206, 560)):
        i.proteger(x - 66, y - 110, x + 66, y + 14)
    rotas(i, {'morador-0': [[912, 826], [690, 710]], 'morador-1': [[1100, 826], [1372, 710]], 'morador-2': [[1003, 1210], [994, 1010]]})
    i.preparar()
    i.plantar(['ipe', 'iperosa', 'iperoxo'], 8, (260, 860, 930, 1330)); i.plantar(['ipe', 'iperosa', 'iperoxo'], 8, (1130, 860, 1780, 1330))
    i.plantar(['iperosa', 'iperoxo', 'ipe'], 3, (230, 250, 560, 700)); i.plantar(['iperosa', 'iperoxo', 'ipe'], 3, (1480, 250, 1800, 700)); i.plantar(['arbusto'], 14); i.plantar(['coqueiro'], 4, None, True)
    mar_em_volta(i, [(150, 1080, 8), (1860, 1090, 6)], [(1850, 1470, 0)], [(180, 340, 2), (1840, 560, 1)])
    i.gravar(flores=2)


def m_texto(ilha):
    return ilha.placa


def ilha_sinais(ilha, texto):
    antigos = ilha.m['objetos']
    barco = next(o for o in antigos if o['tipo'] == 'barco')
    placa = next(o for o in antigos if o['tipo'] == 'placa-direcao')
    ilha.por('barco', barco['x'], barco['y'])
    ilha.objetos.append({'tipo': 'placa-direcao', 'x': 1136, 'y': 924, 'texto': placa['texto']})
    ilha.proteger(1080, 830, 1200, 930)


Ilha.placa = property(lambda self: next(o for o in self.m['objetos'] if o['tipo'] == 'placa-direcao')['texto'])


def mar_em_volta(ilha, pedras, ilhotas, veleiros):
    """Pedras com espuma, ilhotas e veleiros: só enfeite, no fundo pintado."""
    for x, y, v in pedras:
        ilha.por('rocha', x, y, v, assar=True)
    for x, y, v in ilhotas:
        ilha.por('ilhota', x, y, v, assar=True)
    for x, y, v in veleiros:
        ilha.por('veleiro', x, y, v, assar=True)


def rotas(ilha, novas):
    for q in ilha.m['moradores']:
        if q['id'] in novas:
            q['rota'] = novas[q['id']]


# ---------------------------------------------------------------------------
# Pomar: a ilha original, desenhada à mão. Mantém tudo e ganha sítio, praça, pedras e praia equipada.

NOVOS_NO_POMAR = {'rocha', 'cerca', 'cerca-v', 'colmeia', 'carrinho', 'girassol', 'guarda-sol', 'castelo', 'espantalho', 'veleiro', 'ilhota', 'lampiao', 'bandeirinhas', 'iperosa'}


def pomar():
    i = Ilha('pomar'); m = i.m
    m['costa'] = [[-150, -150], [2120, -150], [2196, 110], [2276, 400], [2186, 700], [2300, 1010], [2236, 1268], [2050, 1436], [1812, 1500], [1640, 1604], [1420, 1652], [1180, 1640], [930, 1602], [740, 1664], [540, 1676], [360, 1580], [170, 1460], [-150, 1410]]
    m['grama'] = [[-150, -150], [2030, -150], [2080, 120], [2076, 420], [1976, 706], [1990, 990], [1960, 1200], [1840, 1340], [1652, 1452], [1420, 1534], [1180, 1540], [920, 1506], [720, 1550], [520, 1540], [360, 1462], [215, 1370], [-150, 1325]]
    m['pracas'] = [{'x': 1046, 'y': 886, 'r': 88, 'tema': 'pomar'}]
    m['chao'] = [
        {'tipo': 'lavoura', 'x': 448, 'y': 1176, 'l': 230, 'a': 132, 'linhas': ['tomate', 'cenoura', 'abobora']},
        {'tipo': 'tapete', 'x': 1690, 'y': 612, 'rx': 130, 'ry': 54, 'cores': ['#ff8fb5', '#ffffff', '#ffd84a']},
        {'tipo': 'tapete', 'x': 1700, 'y': 1190, 'rx': 120, 'ry': 40, 'cores': ['#8fd0ff', '#ffffff', '#c9a7ff']},
        {'tipo': 'trilha', 'pontos': [[1090, 700], [1200, 640], [1350, 610], [1500, 620]]},
    ]
    m['bancos'] = [[740, 1748, 170, 50], [2330, 700, 90, 60], [1930, 1620, 150, 60]]
    mudou = {(480, 1330): (612, 1408), (2095, 590): (2090, 540), (2125, 880): (2150, 930), (2075, 1160): (2060, 1236), (1915, 1395): (1900, 1430)}
    for o in m['objetos']:
        if o['tipo'] in NOVOS_NO_POMAR:
            continue
        o['x'], o['y'] = mudou.get((o['x'], o['y']), (o['x'], o['y']))
        i.objetos.append(o)
    i.por('espantalho', 448, 1160).por('carrinho', 1126, 612, 0).por('colmeia', 1392, 452).por('colmeia', 1656, 476)
    i.fila('cerca', 366, 1270, 536, 1270, 57); i.fila('cerca', 356, 700, 424, 700, 68); i.por('girassol', 640, 586, 0).por('girassol', 338, 640, 1)
    i.por('guarda-sol', 2126, 716, 0).por('guarda-sol', 2160, 1120, 1).por('castelo', 2068, 1030).por('castelo', 2104, 392)
    i.por('rocha', 742, 356, 3).por('rocha', 1420, 372, 0).por('rocha', 1886, 346, 1).por('rocha', 1960, 596, 13).por('rocha', 2196, 1290, 11)
    i.por('lampiao', 1138, 1150).por('lampiao', 1130, 800)
    mar_em_volta(i, [(2340, 1200, 10), (1700, 1690, 13), (2330, 420, 14), (400, 1690, 11)], [(2180, 1690, 1)], [(2350, 940, 0), (900, 1760, 1)])
    fechado = contorno(1130, 790, 1130, 850, [(20, 14, -.05), (50, 14, .05), (125, 14, -.05), (150, 14, .05), (182, 12, -.05), (330, 14, .05)])
    m['contornoMini'] = {'costa': arred(fechado), 'grama': arred(gramado(fechado, 1130, 790, 100, [(20, 16, 70), (125, 16, 30)])),
                         'escondido': [[340, -300, 1990, 130], [-70, 100, 300, 1290]]}      # a mata tapa a praia
    i.gravar()


# ---------------------------------------------------------------------------
# Mar: cada ilha em miniatura (imagem feita por ferramentas/miniaturas.mjs), com o mesmo contorno

def mar():
    i = Ilha('mar'); m = i.m
    m['costa'], m['grama'], m['escondido'], i.objetos = [], [], [], []
    for isl in m['ilhas']:
        o = json.loads((PASTA / f"mapa-{isl['id']}.json").read_text(encoding='utf8'))
        c = o.get('contornoMini', o)
        xs, ys = [p[0] for p in c['costa']], [p[1] for p in c['costa']]
        meio, sul = (o['cais']['x'] + 35), max(p[1] for p in c['costa'] if abs(p[0] - o['cais']['x'] - 35) < 130)
        e = isl['escala'] = round(2 * isl['rx'] / (max(xs) - min(xs)), 4)
        base_y = isl['y'] + isl['ry']
        leva = lambda pts: [[round(isl['x'] + (x - meio) * e, 1), round(base_y + (y - sul) * e, 1)] for x, y in pts]
        isl['origem'] = [meio, sul]
        m['costa'].append(leva(c['costa'])); m['grama'].append(leva(c['grama']))
        i.por(f"mini-{isl['id']}", isl['x'], base_y, assar=True)
        k = o['cais']
        tapados = c.get('escondido', []) + [[k['x'] - 12, k['y'], k['x'] + k['largura'] + 12, k['y'] + k['comprimento']]]
        for x0, y0, x1, y1 in tapados:
            (x0, y0), (x1, y1) = leva([(x0, y0), (x1, y1)])
            m['escondido'].append([round(x0), round(y0), round(x1), round(y1)])
        for q in o['objetos']:            # morros e montanha tapam a praia do norte: ali não há onda
            if q['tipo'] in ('morro', 'montanha'):
                l, a = (250, 180) if q['tipo'] == 'morro' else (330, 430)
                (x0, y0), (x1, y1) = leva([(q['x'] - l, q['y'] - a), (q['x'] + l, q['y'])])
                m['escondido'].append([round(x0), round(y0), round(x1), round(y1)])
    for x, y, v, esc in ((1010, 1700, 0, 1), (2210, 1620, 1, 1), (1700, 1000, 0, .9), (3130, 760, 1, 1), (330, 700, 0, 1), (3100, 2110, 0, 1)):
        i.por('ilhota', x, y, v, assar=True, escala=esc)
    for x, y, v in ((1290, 1520, 0), (2460, 1960, 1), (1960, 900, 6), (690, 760, 12), (3180, 1240, 13), (520, 2080, 14), (2760, 2240, 10), (2900, 420, 7), (240, 1720, 1), (1560, 250, 3)):
        i.por('rocha', x, y, v, assar=True)
    for x, y, v in ((560, 480, 0), (1180, 1180, 1), (2620, 1010, 2), (2540, 2290, 0), (360, 2300, 2), (3200, 1760, 1)):
        i.por('veleiro', x, y, v, assar=True)
    m['bancos'] = [[1000, 1480, 150, 60], [2020, 760, 150, 60], [2480, 1660, 160, 66], [1400, 2260, 150, 56]]
    i.gravar()


TODAS = {'escola': escola, 'horizontes': horizontes, 'descobertas': descobertas, 'artes': artes, 'pomar': pomar, 'mar': mar}
if __name__ == '__main__':
    for nome in sys.argv[1:] or TODAS:
        TODAS[nome]()
