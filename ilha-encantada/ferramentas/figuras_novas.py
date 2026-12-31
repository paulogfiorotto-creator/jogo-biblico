#!/usr/bin/env python3
"""Acrescenta a conteudo/figuras.json os desenhos do céu (Astronomia) e os que
trocaram respostas escritas por figuras na Física e na Música.

Uso: python3 ferramentas/figuras_novas.py <pasta-com-os-svg-fluent>

Os desenhos são do próprio projeto, menos os listados em FLUENT (Fluent Emoji Flat, MIT).
As fases da Lua seguem o que se vê no hemisfério Sul: a crescente é iluminada à esquerda (C)
e a minguante à direita (D).
"""
import json, math, os, sys
from gerar_fisica import ler_svg, RAIZ

FLUENT = {'telescopio': ('telescope', 'telescópio'), 'satelite': ('satellite', 'satélite'), 'antena': ('satellite_antenna', 'antena'), 'cometa': ('comet', 'cometa'),
          'estrela_cadente': ('shooting_star', 'estrela cadente'), 'astronauta': ('astronaut', 'astronauta'), 'via_lactea': ('milky_way', 'Via Láctea'),
          'calendario': ('calendar', 'calendário')}

def faixa(cx, cy, r, y1, y2, cor):
    """Faixa horizontal que respeita a borda do planeta."""
    x = lambda y: math.sqrt(max(0, r * r - (y - cy) ** 2))
    a, b = x(y1), x(y2)
    return f'<path fill="{cor}" d="M{cx-a:.2f} {y1}L{cx+a:.2f} {y1}A{r} {r} 0 0 1 {cx+b:.2f} {y2}L{cx-b:.2f} {y2}A{r} {r} 0 0 1 {cx-a:.2f} {y1}Z"/>'

c = lambda x, y, r, cor, extra='': f'<circle cx="{x}" cy="{y}" r="{r}" fill="{cor}"{extra}/>'
e = lambda x, y, rx, ry, cor, extra='': f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{cor}"{extra}/>'
p = lambda d, cor='none', extra='': f'<path d="{d}" fill="{cor}"{extra}/>'
ret = lambda x, y, l, a, cor, rx=0, extra='': f'<rect x="{x}" y="{y}" width="{l}" height="{a}" rx="{rx}" fill="{cor}"{extra}/>'
traco = lambda cor, l: f' stroke="{cor}" stroke-width="{l}" stroke-linecap="round" stroke-linejoin="round"'
def estrela(x, y, r, cor='#ffd95a'):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; q = r if i % 2 == 0 else r * .42
        pts.append(f'{x + math.cos(a) * q:.2f} {y + math.sin(a) * q:.2f}')
    return p('M' + 'L'.join(pts) + 'Z', cor)
brilho = lambda x=11.5, y=10, rx=3.6, ry=2.2: e(x, y, rx, ry, '#fff', f' opacity=".28" transform="rotate(-35 {x} {y})"')
CEU = ret(1, 1, 30, 30, '#22306b', 7) + ret(1, 1, 30, 30, 'none', 7, ' stroke="#3d4f96" stroke-width="1"')
CHAO_LUA = p('M1 24.500Q9 22 16 23.500T31 24V24.500A6.500 6.500 0 0 1 24.500 31H7.500A6.500 6.500 0 0 1 1 24.500Z', '#c9ced8') + e(8, 27.500, 2.600, .9, '#a9b0be') + e(24, 28, 3, 1, '#a9b0be') + e(17, 25.700, 1.500, .55, '#a9b0be')

# ---------- fases da Lua ----------
LUZ, SOMBRA = '#f6e7a8', '#3b466b'
def lua(lado=None, meia=False):
    base = c(16, 16, 13, SOMBRA, ' stroke="#66739f" stroke-width="1"')
    if lado is None: return base + c(11, 12, 2.2, '#465282') + c(20, 19, 2.8, '#465282') + c(18, 10, 1.4, '#465282')
    d = 'M16 3A13 13 0 0 0 16 29' if lado == 'esq' else 'M16 3A13 13 0 0 1 16 29'
    volta = 'L16 3Z' if meia else ('A6.500 13 0 0 1 16 3Z' if lado == 'esq' else 'A6.500 13 0 0 0 16 3Z')
    crat = {('esq', False): c(6.6, 13.500, 1.1, '#dcc987') + c(7.200, 19.500, 1.4, '#dcc987'), ('dir', False): c(25.400, 13.500, 1.1, '#dcc987') + c(24.800, 19.500, 1.4, '#dcc987'),
            ('esq', True): c(9.500, 11.500, 1.800, '#dcc987') + c(11, 20, 2.300, '#dcc987') + c(6.500, 16, 1, '#dcc987')}[(lado, meia)]
    return base + p(d + volta, LUZ) + crat

def corpo_de(figuras, k, transform): return f'<g transform="{transform}">{figuras[k]["corpo"]}</g>'

def foguete_em_pe(x, y, s, fogo=False):
    """Foguete vertical; (x, y) é o centro da base."""
    chama = p('M-2.600 0Q-3.600 4 0 8.500Q3.600 4 2.600 0Z', '#ff9f2e') + p('M-1.300 0Q-1.700 2.600 0 5Q1.700 2.600 1.300 0Z', '#ffe27a') if fogo else ''
    return (f'<g transform="translate({x} {y}) scale({s})">{chama}' + p('M-3.200 -3L-6 .8V2.200L-3 .6Z', '#d8433b') + p('M3.200 -3L6 .8V2.200L3 .6Z', '#d8433b')
            + p('M0 -17Q4.600 -12 4.200 -5L3.200 0H-3.200L-4.200 -5Q-4.600 -12 0 -17Z', '#f3f5fa') + p('M0 -17Q2.700 -14.200 3.700 -11H-3.700Q-2.700 -14.200 0 -17Z', '#d8433b')
            + c(0, -7.600, 1.900, '#3f7fd0', ' stroke="#aab4c6" stroke-width=".9"') + ret(-3.200, -1.200, 6.400, 1.400, '#aab4c6', .5) + '</g>')

NOTA = lambda x, y, cor, s=1: f'<g transform="translate({x} {y}) scale({s})">' + p('M2.600 -9V0', 'none', traco(cor, 1.500)) + p('M2.600 -9Q6.500 -8 6 -4', 'none', traco(cor, 1.500)) + e(.6, .6, 2.600, 2, cor, ' transform="rotate(-18 .6 .6)"') + '</g>'
SETA = lambda d, ponta, cor, l=2.6: p(d, 'none', traco(cor, l)) + p(ponta, cor)

def prego(claro, escuro):
    return '<g transform="rotate(-45 16 16)">' + ret(9.500, 2, 13, 4.200, claro, 1.600) + p('M13.500 6.200H18.500V24.500L16 30.500L13.500 24.500Z', claro) + p('M16.600 6.200H18.500V24.500L16 30.500Z', escuro) + ret(9.500, 4.600, 13, 1.600, escuro, .8) + '</g>'

def novas(fig):
    terra = lambda t: corpo_de(fig, 'terra', t)
    return {
        # planetas
        'mercurio': (c(16, 16, 13, '#b3aca4') + c(11, 11, 2.6, '#958e86') + c(20.500, 13, 1.700, '#958e86') + c(18, 21.500, 3.100, '#958e86') + c(9.500, 19.500, 1.500, '#958e86') + c(24.500, 19.500, 1.200, '#958e86') + brilho(), 'Mercúrio'),
        'venus': (c(16, 16, 13, '#efc777') + p('M6 11.500Q11 8.800 16 11.500T26.300 10.800', 'none', traco('#fbe3ac', 2.200)) + p('M4.800 17.500Q10 14.800 16 17.500T27.200 17.200', 'none', traco('#d9a44e', 2)) + p('M7.300 23Q12 20.800 17 23T24.600 22.600', 'none', traco('#fbe3ac', 2)) + brilho(), 'Vênus'),
        'marte': (c(16, 16, 13, '#dd6b41') + p('M5 14Q9 11 13 13.500T20 12.500Q22 15 18.500 16.500T10 18Q6 18 5 14Z', '#bb4f2d') + p('M14 23Q19 20.500 25 22.500Q22 26.500 17.500 26.500Q14.500 26 14 23Z', '#bb4f2d') + e(16, 6, 5.200, 1.700, '#ffe9dc') + c(23.500, 10, 1.300, '#bb4f2d') + brilho(), 'Marte'),
        'jupiter': (c(16, 16, 13, '#f0d3a9') + faixa(16, 16, 13, 6.500, 9, '#c98a5b') + faixa(16, 16, 13, 11.500, 13, '#e2b27f') + faixa(16, 16, 13, 14.800, 18.200, '#b9734a') + faixa(16, 16, 13, 20.500, 22.200, '#d79c69') + faixa(16, 16, 13, 24.200, 25.800, '#c98a5b') + e(21, 19.300, 3.400, 2.200, '#cf4a34', ' stroke="#f6dcb8" stroke-width=".8"') + brilho(), 'Júpiter'),
        'saturno': ('<g transform="rotate(-18 16 16)">' + p('M2 16A14 4.600 0 0 1 30 16', 'none', traco('#c79a55', 2.600)) + c(16, 16, 8.600, '#efcd86') + faixa(16, 16, 8.600, 11, 12.600, '#d9ab5f') + faixa(16, 16, 8.600, 18.800, 20.400, '#d9ab5f') + p('M2 16A14 4.600 0 0 0 30 16', 'none', traco('#e8c98c', 2.600)) + p('M4.600 16.600A11.500 3.400 0 0 0 27.400 16.600', 'none', traco('#a97c3e', .7)) + brilho(12.800, 11.500, 2.400, 1.400) + '</g>', 'Saturno'),
        'urano': (p('M17.500 1.800A4 14.300 8 0 1 14.500 30.200', 'none', traco('#7fb9c2', 1.300)) + c(16, 16, 11.500, '#9de0e8') + faixa(16, 16, 11.500, 18, 21, '#86cfda') + p('M17.500 1.800A4 14.300 8 0 0 14.500 30.200', 'none', traco('#d8f3f6', 1.300)) + brilho(12, 11), 'Urano'),
        'netuno': (c(16, 16, 13, '#3d66dc') + p('M5.600 12Q11 9.700 17 12T26.700 11.700', 'none', traco('#6d92f2', 1.800)) + p('M7 22.500Q12 20.300 18 22.500T25.700 22', 'none', traco('#6d92f2', 1.500)) + e(12, 17, 3.200, 1.900, '#27459f') + brilho(), 'Netuno'),
        # Lua
        'fase_nova': (lua(), 'lua nova'), 'fase_crescente': (lua('esq'), 'lua crescente'), 'fase_meia': (lua('esq', True), 'meia-lua'),
        'fase_cheia': (c(16, 16, 13, LUZ, ' stroke="#dcc987" stroke-width="1"') + c(11, 11.500, 2.300, '#dcc987') + c(20.500, 19.500, 3, '#dcc987') + c(19, 9.500, 1.500, '#dcc987') + c(9.500, 20, 1.500, '#dcc987') + c(14.500, 24.500, 1.300, '#dcc987'), 'lua cheia'),
        'fase_minguante': (lua('dir'), 'lua minguante'),
        # céu
        'sol_nascendo': (ret(1, 1, 30, 30, '#a9ddf7', 7) + ret(1, 11, 30, 9, '#ffd9a8') + p('M6 20A8 8 0 0 1 22 20Z', '#ffd23f') + p('M1 20H31V24A7 7 0 0 1 24 31H8A7 7 0 0 1 1 24Z', '#8fce6b') + p('M14 9V6.500M6.500 12.500L4.700 10.800M21.500 12.500L23.300 10.800', 'none', traco('#ffb92e', 1.600)) + SETA('M26.500 17V11', 'M22.800 11.500L26.500 6.500L30.200 11.500Z', '#e8604c', 2.200), 'o Sol nascendo'),
        'sol_se_pondo': (ret(1, 1, 30, 30, '#6a5aa8', 7) + ret(1, 9, 30, 6, '#d0688f') + ret(1, 14, 30, 6, '#ff9a5a') + p('M6 20A8 8 0 0 1 22 20Z', '#ffb347') + p('M1 20H31V24A7 7 0 0 1 24 31H8A7 7 0 0 1 1 24Z', '#3f7d4a') + SETA('M26.500 6.500V12.500', 'M22.800 12L26.500 17L30.200 12Z', '#fff', 2.200), 'o Sol se pondo'),
        'terra_dia_noite': (CEU + c(4.500, 16, 6, '#ffcf4a') + p('M12.500 9.500L15 8M13.800 16H16.500M12.500 22.500L15 24', 'none', traco('#ffcf4a', 1.200)) + terra('translate(13.500 8) scale(.5)') + p('M21.500 8.900A7.100 7.100 0 0 1 21.500 23.100Z', '#101a40', ' opacity=".72"') + estrela(28.200, 5.500, 1.400) + estrela(28.400, 26.500, 1.100), 'a Terra com um lado claro e outro escuro'),
        'sistema_solar': (CEU + ''.join(e(16, 16, rx, ry, 'none', ' stroke="#6f80c4" stroke-width=".7"') for rx, ry in ((6.500, 4), (10, 6.800), (13.600, 10))) + c(16, 16, 3.400, '#ffcf4a') + c(21.800, 14.200, 1.200, '#efc777') + c(7, 13, 1.500, '#4b90e2') + c(13, 25.700, 1.900, '#d9986a') + c(27.500, 11, 1.300, '#dd6b41'), 'sistema solar'),
        'cruzeiro_sul': (CEU + p('M15 5.500L16.700 26.500M6.500 15.200L23.500 11.500', 'none', traco('#7f90d6', .7)) + estrela(15, 5.500, 2.600) + estrela(16.700, 26.500, 3) + estrela(6.500, 15.200, 2.800) + estrela(23.500, 11.500, 2.200) + estrela(20.300, 18, 1.500), 'Cruzeiro do Sul'),
        'tres_marias': (CEU + estrela(8, 21, 3) + estrela(16, 16, 3) + estrela(24, 11, 3) + c(6, 7, .6, '#cfd8ff') + c(26, 25, .6, '#cfd8ff') + c(13, 27, .5, '#cfd8ff') + c(20, 5, .5, '#cfd8ff'), 'Três Marias'),
        'eclipse_sol': (CEU + ''.join(p(f'M{16 + math.cos(a) * 10:.2f} {16 + math.sin(a) * 10:.2f}L{16 + math.cos(a) * r:.2f} {16 + math.sin(a) * r:.2f}', 'none', traco('#ffe9a8', 1.300)) for a, r in ((i * math.pi / 6, 13 if i % 2 else 14.200) for i in range(12))) + c(16, 16, 9.800, '#fff3c4') + c(16, 16, 8.600, '#11162f'), 'eclipse do Sol'),
        'oculos_eclipse': (p('M2 12.500H30L28.500 21.500Q28 23 26.500 23H20Q18.500 23 18 21.500L16.800 18.500H15.200L14 21.500Q13.500 23 12 23H5.500Q4 23 3.500 21.500Z', '#f2b63c') + ret(5, 14.500, 8, 6, '#1d1f2b', 1.500) + ret(19, 14.500, 8, 6, '#1d1f2b', 1.500) + p('M6.200 16.500L8.700 15.400M20.200 16.500L22.700 15.400', 'none', traco('#6b7190', .9)) + c(27.800, 6.200, 2.700, '#ffcf4a') + p('M27.800 1.800V2.600M23.400 6.200H24.200M24.700 3.100L25.300 3.700', 'none', traco('#ffcf4a', .9)), 'óculos para ver eclipse'),
        # espaço e pessoas
        'capacete': (e(16, 27.500, 11, 2.600, '#b9c2d2') + c(16, 15.500, 12.500, '#f4f6fb', ' stroke="#ccd4e2" stroke-width="1"') + ret(1.800, 12, 4, 8, '#d8433b', 1.800) + ret(26.200, 12, 4, 8, '#d8433b', 1.800) + ret(7, 8.500, 18, 13.500, '#2b4c8c', 6.500, ' stroke="#aab4c6" stroke-width="1.400"') + p('M10 14Q11 10.800 15 10.600', 'none', traco('#8fb4ef', 1.600)) + ret(9, 25.500, 14, 3, '#aab4c6', 1.400), 'capacete de astronauta'),
        'estacao_espacial': (p('M2 9.500H12V14H2ZM2 18H12V22.500H2ZM20 9.500H30V14H20ZM20 18H30V22.500H20Z', '#3f6fc4') + p('M5.300 9.500V14M8.700 9.500V14M5.300 18V22.500M8.700 18V22.500M23.300 9.500V14M26.700 9.500V14M23.300 18V22.500M26.700 18V22.500', 'none', traco('#9dbcf0', .7)) + ret(6, 14.900, 20, 2.200, '#aab4c6', .8) + ret(13, 6, 6, 20, '#eef1f7', 2.600, ' stroke="#c3cbd9" stroke-width=".8"') + c(16, 11, 1.700, '#4b90e2') + c(16, 21, 1.700, '#4b90e2') + p('M16 6V3.200', 'none', traco('#aab4c6', 1)) + c(16, 2.800, .9, '#d8433b'), 'estação espacial'),
        'jipe_marte': (p('M1 25Q9 22.500 17 24T31 23.500V26A5 5 0 0 1 26 31H6A5 5 0 0 1 1 26Z', '#d9764c') + ret(6, 13.500, 19, 6, '#eef1f7', 1.500, ' stroke="#b8c1d1" stroke-width=".8"') + ret(8, 11.800, 13, 2, '#3f6fc4', .6) + p('M22.500 13.500V6.500', 'none', traco('#9aa5b8', 1.400)) + ret(19.500, 3.500, 7, 4, '#5b6680', 1.200) + c(21.500, 5.500, 1, '#bfe3f2') + c(24.500, 5.500, 1, '#bfe3f2') + p('M9 19.500V22M15.500 19.500V22M22 19.500V22', 'none', traco('#9aa5b8', 1.300)) + c(9, 23.500, 3, '#454c5e') + c(15.500, 23.500, 3, '#454c5e') + c(22, 23.500, 3, '#454c5e') + c(9, 23.500, 1.200, '#aab4c6') + c(15.500, 23.500, 1.200, '#aab4c6') + c(22, 23.500, 1.200, '#aab4c6'), 'jipe-robô'),
        'pegada_lua': (ret(1, 1, 30, 30, '#c9ced8', 7) + c(6, 7, 1.800, '#b1b8c5') + c(26, 25, 2.200, '#b1b8c5') + c(25.500, 6.500, 1, '#b1b8c5') + '<g transform="rotate(12 16 16)">' + ret(10.500, 4, 11, 16, '#8b93a5', 5) + ret(11.500, 21.500, 9, 6.500, '#8b93a5', 2.800) + p('M12.500 9H19.500M12 12.300H20M12.300 15.600H19.700M13 24.700H19', 'none', traco('#c9ced8', 1.300)) + '</g>', 'pegada na Lua'),
        'foguete_chao': (ret(1, 1, 30, 30, '#bfe6f8', 7) + p('M1 24H31V24.500A6.500 6.500 0 0 1 24.500 31H7.500A6.500 6.500 0 0 1 1 24.500Z', '#8fce6b') + ret(9, 23, 14, 2.600, '#8b93a5', .8) + p('M23 23.500V8M23 10H19.500M23 15H19.500', 'none', traco('#d8833b', 1.300)) + foguete_em_pe(15.500, 22.500, .98), 'foguete no chão'),
        'foguete_subindo': (ret(1, 1, 30, 30, '#7fc4ee', 7) + c(5.500, 27, 3.200, '#fff') + c(11, 28.200, 3.200, '#fff') + c(21, 28, 3.400, '#fff') + c(26.500, 27, 3, '#fff') + foguete_em_pe(16, 19.500, .98, True) + e(6.500, 9, 3, 1.300, '#fff', ' opacity=".8"') + e(26, 13, 2.600, 1.100, '#fff', ' opacity=".8"'), 'foguete subindo'),
        'foguete_lua': (CEU + estrela(5.500, 6, 1.500) + estrela(26, 9, 1.300) + c(9.500, 12, .5, '#cfd8ff') + terra('translate(21 2.500) scale(.22)') + CHAO_LUA + foguete_em_pe(14, 25, .98), 'foguete na Lua'),
        'agua_espaco': (p('M8 9Q8 7 10 7H22Q24 7 24 9L25 26Q25 29 22 29H10Q7 29 7 26Z', '#dfe6f0', ' stroke="#b8c1d1" stroke-width="1"') + ret(9.500, 13, 13, 9.500, '#6db7ea', 2) + p('M16 14.500Q19.200 18 16 20.500Q12.800 18 16 14.500Z', '#fff') + p('M16 7V3.500L20.500 1.800', 'none', traco('#e8604c', 1.800)), 'água no pacotinho com canudo'),
        'sem_som': (p('M4 12H9L16 6V26L9 20H4Z', '#5b6680') + p('M20.500 12L28 20M28 12L20.500 20', 'none', traco('#e8604c', 2.600)), 'sem som'),
        # respostas de sim e não
        'sim': (c(16, 16, 13.500, '#4fae5c') + p('M9.500 16.500L14 21L22.800 11.500', 'none', traco('#fff', 3.400)), 'sim'),
        'nao': (c(16, 16, 13.500, '#e2574c') + p('M11 11L21 21M21 11L11 21', 'none', traco('#fff', 3.400)), 'não'),
        # Física: no lugar das palavras
        'terra_puxa': (terra('translate(6.400 12.500) scale(.6)') + c(16, 3.700, 2.700, '#e8604c') + SETA('M16 7.800V9.500', 'M12.800 9H19.200L16 13Z', '#ff9f2e', 1.800), 'a Terra puxa'),
        'seta_sobe': (SETA('M16 28V12', 'M8 13.500L16 3.500L24 13.500Z', '#3f9fdd', 5), 'sobe'),
        'nao_sobe': (SETA('M16 28V12', 'M8 13.500L16 3.500L24 13.500Z', '#b9c2d2', 5) + p('M5 27L27 6', 'none', traco('#e2574c', 3.400)), 'não sobe'),
        'forca_pouca': (c(8, 18, 5, '#fff', ' stroke="#5b6680" stroke-width="1.200"') + p('M8 15.800L10 17.300L9.200 19.700H6.800L6 17.300Z', '#5b6680') + SETA('M16 18H18.500', 'M18 14.800V21.200L22 18Z', '#ff9f2e', 1.800), 'fraco'),
        'forca_muita': (c(7, 18, 5, '#fff', ' stroke="#5b6680" stroke-width="1.200"') + p('M7 15.800L9 17.300L8.200 19.700H5.800L5 17.300Z', '#5b6680') + SETA('M14 18H22', 'M21 10.500V25.500L31 18Z', '#e8604c', 5) + p('M13.500 11.500H18M13.500 24.500H18', 'none', traco('#f5a99d', 1.600)), 'forte'),
        'formiga_grande': (corpo_de(fig, 'formiga', 'translate(0 0) scale(1)'), 'maior'),
        'formiga_pequena': (corpo_de(fig, 'formiga', 'translate(11 11) scale(.32)'), 'menor'),
        'eco': (p('M31 30V8L24 17L20.500 30Z', '#9b8a7c') + p('M31 8L24 17L27 17.500L29 14.500L31 16Z', '#fff') + c(5, 22, 3, '#f2c9a1') + p('M8.500 21L10.500 20V24Z', '#e8604c') + p('M12.500 18.500Q15 22 12.500 25.500M15.800 17Q19 22 15.800 27', 'none', traco('#3f9fdd', 1.500)) + SETA('M18 11Q11.500 6.500 7.500 13', 'M4.200 11.200L6 16.500L11 14.200Z', '#ff9f2e', 1.900), 'eco'),
        'bola_volta': (SETA('M7 26Q8 5 17 6Q25 7 25.200 18', 'M20.800 16.800H29.600L25.200 23.500Z', '#ff9f2e', 2.400) + c(25.200, 27, 3.400, '#fff', ' stroke="#5b6680" stroke-width="1.200"') + p('M25.200 25.400L26.700 26.500L26.100 28.300H24.300L23.700 26.500Z', '#5b6680'), 'volta'),
        'bola_no_ceu': (c(9, 21, 5, '#cfe6f5') + c(16, 19, 6.500, '#cfe6f5') + c(23, 21.500, 4.800, '#cfe6f5') + ret(7, 20.500, 18, 6, '#cfe6f5', 3) + c(16, 9.500, 4.600, '#fff', ' stroke="#5b6680" stroke-width="1.200"') + p('M16 7.400L18 8.900L17.200 11.300H14.800L14 8.900Z', '#5b6680'), 'fica lá'),
        'roda_girando': (corpo_de(fig, 'roda', 'translate(6 6) scale(.62)') + SETA('M4.500 12A12.500 12.500 0 0 1 24 5.800', 'M22 2.200L28.300 7.600L20.700 9.800Z', '#ff9f2e', 2) + SETA('M27.500 20A12.500 12.500 0 0 1 8 26.200', 'M10 29.800L3.700 24.400L11.300 22.200Z', '#ff9f2e', 2), 'giram'),
        'prego_ferro': (prego('#aeb7c6', '#8791a3'), 'prego de ferro'), 'prego_ferrugem': (prego('#c0673a', '#94431f') + c(9.500, 10, 1.300, '#e39a63') + c(16.500, 17.500, 1.400, '#e39a63') + c(21.500, 21.500, 1, '#e39a63'), 'prego enferrujado'),
        # Objetos cujo desenho não combinava com o nome que o jogo fala
        'garrafa_pet': (ret(12.800, 1.500, 6.400, 3.600, '#e8604c', 1) + p('M13.400 5.100H18.600V7.500Q22.800 9.500 23 13.500V27.500Q23 30.500 20 30.500H12Q9 30.500 9 27.500V13.500Q9.200 9.500 13.400 7.500Z', '#bfe6fa')
            + ret(9, 14.500, 14, 7, '#3f9fdd') + p('M12 18H20', 'none', traco('#fff', 1.600)) + p('M11.300 25H20.700M11.300 27.700H20.700', 'none', traco('#8fcbe9', 1)) + p('M11.700 13Q12 10.800 14 9.800', 'none', traco('#fff', 1.500)), 'garrafa de plástico'),
        'maca_mordida': (p('M9 10Q16 7.600 23 10C18.600 13.500 18.600 20.500 23 25Q16 27.600 9 25C13.400 20.500 13.400 13.500 9 10Z', '#fff0c4') + p('M8 11Q7.400 5.900 12.500 6.300Q14.700 6.400 16 7.300Q17.300 6.400 19.500 6.300Q24.600 5.900 24 11Q20 12.700 16 12.700T8 11Z', '#e2504a')
            + p('M8.200 24.200Q12 22.500 16 22.500T23.800 24.200Q23 29.600 18.700 29.400Q17.200 29.400 16 28.500Q14.800 29.400 13.300 29.400Q9 29.600 8.200 24.200Z', '#e2504a') + e(14.900, 16.500, .9, 1.500, '#6b3f22', ' transform="rotate(14 14.900 16.500)"') + e(17.200, 18.400, .9, 1.500, '#6b3f22', ' transform="rotate(-14 17.200 18.400)"')
            + p('M16 7.500Q15.800 4.500 17.300 2.500', 'none', traco('#7a4a28', 1.600)) + p('M17.500 5.500Q20 1.500 24 3.200Q21.500 6.800 17.500 5.500Z', '#57a84f'), 'resto de maçã'),
        'casca_banana': (p('M15 11C10 12 4.500 16.500 2.200 23.500C1.600 26 4 27 5.500 25C8 21.500 11.500 19.500 15.500 19Z', '#ffcf3a') + p('M17 11C22 12 27.500 16.500 29.800 23.500C30.400 26 28 27 26.500 25C24 21.500 20.500 19.500 16.500 19Z', '#ffcf3a') + p('M3.600 24.300C6.500 19.500 10.500 17 15.300 16.300', 'none', traco('#fff0b0', 1.900)) + p('M28.400 24.300C25.500 19.500 21.500 17 16.700 16.300', 'none', traco('#fff0b0', 1.900))
            + p('M12.300 11C10.800 17 10.600 23.500 13.300 28.700Q16 31.800 18.700 28.700C21.400 23.500 21.200 17 19.700 11Z', '#ffdd55') + p('M16 14V26', 'none', traco('#fff3bd', 2.600)) + p('M12.300 12Q12.500 8.300 14.300 7L14.600 2.500H17.400L17.700 7Q19.500 8.300 19.700 12Q16 14 12.300 12Z', '#f2bd25') + ret(14.300, 1.300, 3.400, 2.300, '#6b4a22', .800)
            + c(3.500, 25, 1.200, '#6b4a22') + c(28.500, 25, 1.200, '#6b4a22') + e(16, 29.900, 1.700, .9, '#6b4a22'), 'casca de banana'),
        'sacola_plastico': (p('M7 11V4.300A2.200 2.200 0 0 1 11.400 4.300V9.200Q16 11.600 20.600 9.200V4.300A2.200 2.200 0 0 1 25 4.300V11L27.500 27Q27.600 30.500 24.500 30.500H7.500Q4.400 30.500 4.500 27Z', '#dff2fc', ' stroke="#8fc4e0" stroke-width="1.100" stroke-linejoin="round"') + c(16, 20, 5, '#57b36a') + p('M13.600 20L15.500 22L18.700 18.300', 'none', traco('#fff', 1.700))
            + p('M8 13L7.200 18M24 13L24.800 18M9 27.500H12M20 27.500H23', 'none', traco('#aed6ea', 1.100)), 'sacola de plástico'),
        'saco_moedas': (ret(6.500, 7.500, 19, 23, '#d9f0fb', 4.500, ' stroke="#9ccbe2" stroke-width="1.100"') + ''.join(c(x, y, 3.300, '#ffcf3a', ' stroke="#d9971c" stroke-width="1"') for x, y in ((11, 26.300), (16.200, 26.600), (21.200, 26.200), (13.300, 21.600), (18.700, 21.800), (10.700, 17.200), (16, 16.900), (21.100, 17.300)))
            + ret(7.500, 3, 17, 5, '#b98149', 1.600) + p('M9.700 11.500V15', 'none', traco('#fff', 1.700)), 'pote de moedas'),
        'prato_comida': (p('M3.300 3V9.500M1.700 3V8Q1.700 10 3.300 10T4.900 8V3M3.300 10V29', 'none', traco('#9aa5b8', 1.300)) + p('M28.700 29V3Q26.300 6 26.300 13V17H28.700', '#9aa5b8', traco('#9aa5b8', 1.100)) + c(16, 16, 10.200, '#fff', ' stroke="#c6cfde" stroke-width="1.100"') + c(16, 16, 7.700, '#eef1f7')
            + e(12.900, 13.300, 4, 3.300, '#fffdf4', ' stroke="#d9cfae" stroke-width=".7"') + p('M11 12.500L12 13M13.600 11.900L14.400 12.600M12.300 14.700L13.500 14.500', 'none', traco('#d9cfae', .7)) + e(18.700, 13.800, 3.500, 3.100, '#7a4630') + ''.join(e(x, y, .9, .6, '#a5674a') for x, y in ((17.600, 12.900), (19.800, 12.700), (18.700, 14.500), (20.300, 14.800)))
            + p('M9.800 18Q11.500 16.200 13.200 17.300Q15 16.300 16 18Q16.300 21.300 12.700 21.700Q9.600 21 9.800 18Z', '#63b649') + c(18.800, 19.400, 2.500, '#e2504a') + c(18.800, 19.400, 1.500, '#f58a72'), 'prato de comida'),
        'violao': ('<g transform="rotate(38 16 16) translate(16 16) scale(.98) translate(-16 -16.300)">' + ret(14.300, -1.700, 3.400, 5, '#4a2a16', .900) + ''.join(c(x, y, .8, '#e8dcc4') for x, y in ((13.600, -.4), (13.600, 1.800), (18.400, -.4), (18.400, 1.800))) + p('M16 10.300C20.500 10.300 21.900 13 21.300 15.500C20.900 17.300 21.200 18 22.300 19.300C25.300 23.300 23.500 31.800 16 31.800S6.700 23.300 9.700 19.300C10.800 18 11.100 17.300 10.700 15.500C10.100 13 11.500 10.300 16 10.300Z', '#a85c1f')
            + p('M16 11.500C19.500 11.500 20.700 13.400 20.100 15.500C19.600 17.600 20.100 18.700 21.200 20.100C23.600 23.600 22 30.600 16 30.600S8.400 23.600 10.800 20.100C11.900 18.700 12.400 17.600 11.900 15.500C11.300 13.400 12.500 11.500 16 11.500Z', '#e59a45') + ret(15, 3, 2, 12.500, '#6b3f22') + c(16, 18.300, 2.900, '#ffd79a') + c(16, 18.300, 2.200, '#3d2212') + ret(12.800, 25.600, 6.400, 1.500, '#5a341c', .600)
            + p('M15.500 3V25.600M16.500 3V25.600', 'none', ' stroke="#fff3dc" stroke-width=".35"') + '</g>', 'violão'),
        # Música
        'sons_iguais': (NOTA(7, 22, '#3f7fd0', 1.250) + NOTA(20, 22, '#3f7fd0', 1.250) + p('M11 27H21M11 30H21', 'none', traco('#4fae5c', 1.600)), 'iguais'),
        'sons_diferentes': (NOTA(7, 22, '#3f7fd0', 1.250) + NOTA(20, 15, '#e8604c', 1.250) + p('M11 26H21M11 29H21M18.200 24L13.800 31', 'none', traco('#e2574c', 1.500)), 'diferentes'),
    }

def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    cf = os.path.join(RAIZ, 'conteudo', 'figuras.json')
    d = json.load(open(cf, encoding='utf-8'))
    for k, (arq, nome) in FLUENT.items():
        if k not in d['simbolos']: d['simbolos'][k] = ler_svg(sys.argv[1], arq)
        d['nomes'][k] = nome
    for k, (corpo, nome) in novas(d['simbolos']).items():
        d['simbolos'][k] = {'viewBox': '0 0 32 32', 'corpo': f'<g fill="none">{corpo}</g>'}
        d['nomes'][k] = nome
    d['fonte'] = 'Fluent Emoji Flat — Microsoft Corporation, licença MIT (https://github.com/microsoft/fluentui-emoji). As figuras copo_vidro, garrafa, planetas, fases da Lua, constelações e outras de ferramentas/figuras_novas.py foram desenhadas aqui no projeto.'
    json.dump(d, open(cf, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('figuras:', len(d['simbolos']), 'novas:', len(FLUENT) + len(novas(d['simbolos'])))

if __name__ == '__main__': main()
