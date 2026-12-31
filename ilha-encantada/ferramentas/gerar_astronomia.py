#!/usr/bin/env python3
"""Gera conteudo/atividades/astronomia.json (210 atividades: 3 níveis × 7 grupos × 10).

Uso: python3 ferramentas/gerar_astronomia.py && python3 ferramentas/sons_das_opcoes.py
(antes, uma vez: python3 ferramentas/figuras_novas.py <pasta-dos-svg-fluent>)

Nível 1 (4 anos) reconhece: dia e noite, Sol, Lua, estrelas, foguete e astronauta.
Nível 2 (5 anos) compara: fases da Lua, planetas, giro da Terra, vida no espaço.
Nível 3 (6 anos) explica: ordem dos planetas, ano, eclipse, gravidade, luz.
Regras: as respostas são figuras com voz (ninguém precisa ler) e só entram afirmações
corretas. As fases da Lua são as vistas do hemisfério Sul. Fatos que a ciência ainda
discute ou que mudam com frequência (ex.: quantas luas tem Júpiter) ficaram de fora.
Em cada pergunta a resposta certa é escrita primeiro; sons_das_opcoes.py distribui as posições.
"""
import json, os
from gerar_fisica import RAIZ, distribuir

FIG = json.load(open(os.path.join(RAIZ, 'conteudo', 'figuras.json'), encoding='utf-8'))
NOMES = FIG['nomes']
NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze']
VERMELHO, AZUL, VERDE, ROXO, LARANJA, AMARELO, ROSA, PRETO, ESCURO = '#e2504a', '#3f7fd0', '#5fae57', '#8a5cc7', '#f08a3c', '#f2c230', '#f29ac0', '#2b2b33', '#20264d'

f = lambda k, n=None, rotulo=None: {'t': 'fig', 'k': k, **({'n': n} if n else {}), **({'rotulo': rotulo} if rotulo else {})}
num = lambda v: {'t': 'txt', 'v': str(v), 'c': 'numero'}
cor = lambda c: {'t': 'cor', 'c': c}
seq = lambda *itens: {'t': 'seq', 'itens': [f(i) if isinstance(i, str) else num(i) for i in itens], 'falta': True}
fila = lambda *itens: {'t': 'seq', 'itens': [f(i) for i in itens]}
conta = lambda k, a, op, b: {'t': 'conta', 'a': {'k': k, 'n': a}, 'b': {'k': k, 'n': b}, 'op': op}

def E(titulo, instrucao, opcoes, acerto, alvo=None, som=None):
    """opcoes: a certa primeiro. Cada uma: 'figura' | ('figura', 'fala') | ('figura', 'fala', 'RÓTULO') | número | (especificação, 'fala')."""
    specs, falas = [], []
    for o in opcoes:
        if isinstance(o, int): specs.append(num(o)); falas.append(NUM[o] if o < len(NUM) else FALA_NUM[o])
        elif isinstance(o, str): specs.append(f(o)); falas.append(NOMES[o])
        else: specs.append(f(o[0], rotulo=o[2] if len(o) > 2 else None) if isinstance(o[0], str) else o[0]); falas.append(o[1])
    d = {'opcoes': specs, 'resposta': 0, 'falas': falas}
    if alvo: d = {'alvo': f(alvo) if isinstance(alvo, str) else alvo, **d}
    if som: d['som'] = som
    return {'mecanica': 'escolher-cartao', 'titulo': titulo, 'dados': d, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}
FALA_NUM = {27: 'vinte e sete', 30: 'trinta', 100: 'cem', 365: 'trezentos e sessenta e cinco'}

def Q(plural, k, n, outros, genero='m', titulo='Contar no céu'):
    um = {'m': {1: 'um', 2: 'dois'}, 'f': {1: 'uma', 2: 'duas'}}[genero].get(n, NUM[n])
    return E(titulo, f"{'Quantas' if genero == 'f' else 'Quantos'} {plural} você vê? Toque no número.", [n, *outros], f"Isso! São {um} {plural}.", alvo=f(k, n))

def S(titulo, instrucao, grupos, itens, acerto):
    return {'mecanica': 'classificar', 'titulo': titulo, 'dados': {'grupos': [{'rotulo': f(k, rotulo=r), 'nome': n} for k, r, n in grupos], 'itens': [{'s': f(k), 'g': g} for k, g in itens]}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}

def O(titulo, instrucao, itens, mostrar, acerto, falas=None):
    """itens na ordem certa; mostrar: a ordem em que aparecem."""
    return {'mecanica': 'ordenar', 'titulo': titulo, 'dados': {'itens': [f(i) if isinstance(i, str) else num(i) if isinstance(i, int) else i for i in itens],
            'falas': falas or [NOMES[i] if isinstance(i, str) else NUM[i] for i in itens], 'ordem': mostrar}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}

def M(que, celulas, resposta, linhas, colunas, acerto='Isso! Boa memória!', fala=None):
    return {'mecanica': 'grade', 'titulo': 'Memória do céu', 'dados': {'modo': 'memoria', 'linhas': linhas, 'colunas': colunas, 'celulas': {k: f(v) for k, v in celulas.items()}, 'resposta': resposta},
            'instrucao': fala or f'Olhe onde está {que}. Toque em esconder e depois mostre onde estava.', 'acerto': acerto, 'pistas': []}

def P(instrucao, resto, alvo, onde, acerto):
    """Procurar uma figura no meio de outras, numa grade de 3 por 3."""
    cel = {f'{l},{c}': f(resto) for l in range(3) for c in range(3)}; cel[onde] = f(alvo)
    return {'mecanica': 'grade', 'titulo': 'Procurar no céu', 'dados': {'modo': 'tocar', 'linhas': 3, 'colunas': 3, 'celulas': cel, 'resposta': [onde]}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}

def V(quem, k, setas, inicio, linhas, colunas, acerto='Isso! Você seguiu todas as setas.'):
    """Viagem: seguir as setas, uma casinha por seta."""
    l, c = inicio
    for s in setas:
        l += {'cima': -1, 'baixo': 1}.get(s, 0); c += {'esquerda': -1, 'direita': 1}.get(s, 0)
        assert 0 <= l < linhas and 0 <= c < colunas, (quem, setas)
    return {'mecanica': 'grade', 'titulo': 'Viagem no espaço', 'dados': {'modo': 'caminho', 'linhas': linhas, 'colunas': colunas, 'celulas': {f'{inicio[0]},{inicio[1]}': f(k)}, 'setas': setas, 'resposta': [f'{l},{c}'], 'ajudaLados': True},
            'instrucao': f'{quem} vai seguir as setas, uma casinha por seta. Toque onde vai chegar.', 'acerto': acerto, 'pistas': []}

def K(instrucao, peca, celulas, resposta, linhas, colunas, acerto, titulo='Colocar no céu', lados=True):
    return {'mecanica': 'grade', 'titulo': titulo, 'dados': {'modo': 'colocar', 'linhas': linhas, 'colunas': colunas, 'celulas': {k: f(v) for k, v in celulas.items()}, 'peca': f(peca), 'resposta': [resposta], **({'ajudaLados': True} if lados else {})}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}

def L(desenho, pontos, acerto, fechado=True, rotulos='numeros', instrucao='Ligue as estrelas na ordem dos números. Comece no um. O que vai aparecer?'):
    return {'mecanica': 'ligar-pontos', 'titulo': 'Ligar as estrelas', 'dados': {'pontos': pontos, 'rotulos': rotulos, 'fechado': fechado, 'desenho': desenho, 'ceu': True}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}

IGUAL = 'Qual desenho é igual a este?'

def nivel1():
    dn, ct, ig, sv, tm, od = 'Dia e noite', 'Contar no céu', 'Encontre o igual', 'Coisas do espaço', 'Olhar com atenção', 'Em ordem'
    return [
        # dia e noite
        E(dn, 'É de dia. O que brilha forte no céu?', ['sol', 'lua', 'estrela'], 'Isso! De dia, o Sol ilumina tudo.'),
        E(dn, 'É de noite. Qual destes aparece no céu escuro?', ['lua', 'sol', 'arco_iris'], 'Isso! A Lua aparece no céu da noite.'),
        E(dn, 'Qual figura mostra a noite?', ['noite', 'praia', 'sol_nascendo'], 'Isso! De noite o céu fica escuro e com estrelas.', som='depois'),
        E(dn, 'O Sol foi embora e ficou escuro. O que ajuda a enxergar?', ['lanterna', 'colher', 'meia'], 'Isso! A lanterna ilumina no escuro.'),
        E(dn, 'Quem canta de manhã, quando o Sol aparece?', ['galo', 'gato', 'peixe'], 'Isso! O galo canta cedinho.'),
        E(dn, 'A noite chegou e estamos com sono. O que vamos fazer?', [('dormindo', 'dormir'), ('bola', 'jogar bola'), ('escorregador', 'brincar no escorregador')], 'Isso! De noite o nosso corpo descansa.'),
        E(dn, 'Depois da noite, o que vem?', [('sol_nascendo', 'um novo dia'), ('lua', 'outra noite'), ('chuva', 'uma chuva')], 'Isso! O Sol nasce e começa um novo dia.'),
        E('O que vem depois?', 'Dia, noite, dia, noite. O que vem depois?', [('sol', 'dia'), ('lua', 'noite')], 'Isso! Depois da noite vem o dia.', alvo=seq('sol', 'lua', 'sol', 'lua')),
        E('O que vem depois?', 'Olhe a fila. Qual figura vem depois?', ['lua', 'estrela', 'foguete'], 'Isso! São duas estrelas e uma lua.', alvo=seq('estrela', 'estrela', 'lua', 'estrela', 'estrela')),
        S('Dia ou noite?', 'Separe: o que combina com o dia e o que combina com a noite.', [('sol', 'DIA', 'o dia'), ('lua', 'NOITE', 'a noite')], [('oculos_sol', 0), ('estrela', 1), ('sol_nuvem', 0), ('dormindo', 1)], 'Isso! De dia tem Sol. De noite tem estrelas e hora de dormir.'),
        # contar
        Q('estrelas', 'estrela', 3, [2, 4], 'f'), Q('foguetes', 'foguete', 2, [1, 3]), Q('cometas', 'cometa', 4, [3, 5]), Q('estrelas', 'estrela', 5, [4, 6], 'f'),
        Q('astronautas', 'astronauta', 3, [5, 2]), Q('planetas', 'planeta', 4, [2, 6]),
        E('Onde tem mais?', 'Em qual quadro tem mais estrelas? Toque nele.', [(f('estrela', 5), 'cinco estrelas'), (f('estrela', 2), 'duas estrelas')], 'Isso! Cinco é mais que dois.'),
        E('Onde tem menos?', 'Em qual quadro tem menos foguetes? Toque nele.', [(f('foguete'), 'um foguete'), (f('foguete', 4), 'quatro foguetes')], 'Isso! Um é menos que quatro.'),
        O('De pouco a muito', 'Toque primeiro no quadro com menos estrelas e, por último, no que tem mais.', [f('estrela'), f('estrela', 3), f('estrela', 5)], [1, 2, 0], 'Isso! Uma, três e cinco estrelas.', ['uma estrela', 'três estrelas', 'cinco estrelas']),
        # iguais
        E(ig, IGUAL, ['saturno', 'jupiter', 'terra'], 'Isso! É Saturno, um planeta com anel.', alvo='saturno'),
        E(ig, IGUAL, ['cometa', 'estrela', 'foguete'], 'Isso! É um cometa, com uma cauda comprida.', alvo='cometa'),
        E(ig, IGUAL, ['fase_crescente', 'fase_cheia', 'fase_nova'], 'Isso! A Lua muda de aparência no céu.', alvo='fase_crescente'),
        E(ig, IGUAL, ['satelite', 'telescopio', 'aviao'], 'Isso! É um satélite, que gira em volta da Terra.', alvo='satelite'),
        E(ig, IGUAL, ['estrela_cadente', 'estrela', 'sol'], 'Isso! É uma estrela cadente, que risca o céu.', alvo='estrela_cadente'),
        E(ig, IGUAL, ['marte', 'netuno', 'saturno'], 'Isso! É Marte, o planeta vermelho.', alvo='marte'),
        E(ig, IGUAL, ['cruzeiro_sul', 'tres_marias', 'noite'], 'Isso! São as estrelas do Cruzeiro do Sul.', alvo='cruzeiro_sul'),
        # coisas do espaço
        E(sv, 'O que leva as pessoas até o espaço?', ['foguete', 'onibus', 'barco'], 'Isso! O foguete é muito forte e vai até o espaço.'),
        E(sv, 'Quem trabalha no espaço?', ['astronauta', 'cozinheiro', 'medica'], 'Isso! O astronauta trabalha no espaço.'),
        E(sv, 'O que usamos para ver melhor a Lua e as estrelas?', ['telescopio', 'guarda_chuva', 'colher'], 'Isso! O telescópio mostra o que está muito longe.'),
        E(sv, 'O que o astronauta usa na cabeça?', [('capacete', 'capacete'), 'bone', 'cesto'], 'Isso! O capacete protege o astronauta e tem ar para ele respirar.'),
        E(sv, 'Nós moramos aqui. Toque no planeta Terra.', ['terra', 'marte', 'saturno'], 'Isso! A Terra é a nossa casa.'),
        E(sv, 'Qual planeta tem um anel em volta?', ['saturno', 'marte', 'terra'], 'Isso! Saturno tem um anel bem grande.'),
        E(sv, 'Qual destes fica lá no espaço?', ['satelite', 'trem', 'arvore'], 'Isso! O satélite gira em volta da Terra.'),
        E(sv, 'Qual destes voa mais alto?', ['foguete', 'passarinho', 'pipa'], 'Isso! O foguete sobe até o espaço.'),
        E(sv, 'Onde os astronautas já caminharam?', [('fase_cheia', 'na Lua'), ('sol', 'no Sol'), ('nuvem', 'na nuvem')], 'Isso! Astronautas já caminharam na Lua.'),
        E(sv, 'Toque no cometa. Ele tem uma cauda comprida.', ['cometa', 'bola', 'lua'], 'Isso! O cometa viaja pelo espaço.', som='depois'),
        E(sv, 'O Sol é quente ou gelado?', [('fogo', 'quente'), ('floco_neve', 'gelado')], 'Isso! O Sol é muito, muito quente.', alvo='sol'),
        E(sv, 'Para onde nunca devemos olhar direto?', [('sol', 'para o Sol'), ('flor', 'para a flor'), ('livro', 'para o livro')], 'Isso! Olhar direto para o Sol machuca os olhos.'),
        E(sv, 'O foguete vai subir! Três, dois, um... O que vem agora?', [0, 5, 10], 'Isso! Zero! O foguete subiu!'),
        E(sv, 'O que sai do foguete quando ele sobe?', [('fogo', 'fogo'), ('flor', 'flores'), ('bolhas', 'bolhas de sabão')], 'Isso! Sai muito fogo, e o foguete sobe.', alvo='foguete_subindo'),
        # olhar com atenção
        E(tm, 'De que cor é o planeta Marte?', [(cor(VERMELHO), 'vermelho'), (cor(AZUL), 'azul'), (cor(VERDE), 'verde')], 'Isso! Marte é o planeta vermelho.', alvo='marte'),
        E(tm, 'Olhando do espaço, de que cor é o mar da Terra?', [(cor(AZUL), 'azul'), (cor(ROXO), 'roxo'), (cor(LARANJA), 'laranja')], 'Isso! O mar parece azul.', alvo='terra'),
        E(tm, 'Como fica o céu no meio da noite?', [(cor(ESCURO), 'bem escuro'), (cor(AMARELO), 'amarelo'), (cor(ROSA), 'cor-de-rosa')], 'Isso! Sem a luz do Sol, o céu fica escuro.', alvo='lua'),
        E(tm, 'Qual é maior de verdade: a Terra ou uma casa?', [('terra', 'a Terra'), ('casa', 'uma casa')], 'Isso! A Terra é tão grande que cabem nela todas as casas.'),
        E(tm, 'Qual é maior de verdade: o foguete ou a bola?', [('foguete', 'o foguete'), ('bola', 'a bola')], 'Isso! Um foguete pode ser mais alto que um prédio.'),
        E(tm, 'Olhando daqui, o que parece maior: a Lua ou uma estrela?', [('fase_cheia', 'a Lua'), ('estrela', 'uma estrela')], 'Isso! A Lua parece maior porque está mais perto.'),
        S('Céu ou chão?', 'Separe: o que fica no céu e o que fica no chão.', [('nuvem', 'CÉU', 'no céu'), ('flor', 'CHÃO', 'no chão')], [('sol', 0), ('pedra', 1), ('lua', 0), ('casa', 1)], 'Isso! O Sol e a Lua ficam no céu.'),
        S('Redondo ou não?', 'Separe: o que é redondo como uma bola e o que não é.', [('bola', 'REDONDO', 'redondo'), ('livro', 'NÃO É', 'não é redondo')], [('fase_cheia', 0), ('foguete', 1), ('marte', 0), ('telescopio', 1)], 'Isso! A Lua e os planetas são redondos.'),
        E(tm, 'A Terra é redonda. Qual destes também é redondo?', ['bola', 'livro', 'escada'], 'Isso! A bola é redonda, como a Terra.', alvo='terra'),
        # em ordem
        O(od, 'Coloque em ordem: primeiro o Sol nasce, depois fica dia claro, por último vem a noite.', ['sol_nascendo', 'sol', 'noite'], [2, 0, 1], 'Isso! Assim é um dia inteiro.', ['o Sol nascendo', 'dia claro', 'noite']),
        O(od, 'Coloque em ordem a viagem: o foguete no chão, subindo e na Lua.', ['foguete_chao', 'foguete_subindo', 'foguete_lua'], [1, 2, 0], 'Isso! Que viagem comprida!'),
        O(od, 'Toque do menor para o maior: a bola, a casa e a Terra.', ['bola', 'casa', 'terra'], [2, 0, 1], 'Isso! A Terra é a maior de todas.'),
        O(od, 'A Lua está crescendo. Toque da mais fininha até a mais redonda.', ['fase_crescente', 'fase_meia', 'fase_cheia'], [1, 2, 0], 'Isso! A Lua ficou cheia.'),
        O(od, 'Contagem para o foguete subir! Toque nos números: três, dois, um.', [3, 2, 1], [1, 0, 2], 'Isso! Três, dois, um... já!'),
        O(od, 'O astronauta vai viajar. Primeiro ele põe o capacete, depois vai até o foguete e, por último, chega à Lua.', ['capacete', 'foguete_chao', 'foguete_lua'], [2, 1, 0], 'Isso! Boa viagem, astronauta!', ['capacete', 'foguete no chão', 'foguete na Lua']),
        # memória e procura
        M('a estrela', {'0,0': 'estrela', '1,1': 'lua'}, ['0,0'], 2, 2), M('o foguete', {'0,1': 'planeta', '1,0': 'foguete'}, ['1,0'], 2, 2), M('a Lua', {'0,0': 'sol', '0,2': 'fase_cheia', '1,1': 'estrela'}, ['0,2'], 2, 3),
        M('o cometa', {'0,1': 'foguete', '1,0': 'cometa', '1,2': 'saturno'}, ['1,0'], 2, 3), M('o astronauta', {'0,0': 'satelite', '0,2': 'terra', '1,1': 'astronauta'}, ['1,1'], 2, 3),
        P('Procure o foguete no meio das estrelas.', 'estrela', 'foguete', '1,2', 'Isso! Você achou o foguete.'), P('Procure Saturno, o planeta com anel, no meio das estrelas.', 'estrela', 'saturno', '2,0', 'Isso! Você achou Saturno.'),
        P('Procure a Lua no meio dos sóis.', 'sol', 'lua', '0,1', 'Isso! Você achou a Lua.'), P('Procure o cometa no meio dos satélites.', 'satelite', 'cometa', '2,2', 'Isso! Você achou o cometa.'), P('Procure o astronauta no meio dos foguetes.', 'foguete', 'astronauta', '1,0', 'Isso! Você achou o astronauta.'),
        # ligar as estrelas
        L('triângulo', [[50, 14], [86, 82], [14, 82]], 'Isso! Apareceu um triângulo no céu!'),
        L('Cruzeiro do Sul', [[45, 8], [74, 32], [53, 92], [16, 45]], 'Isso! Você ligou as estrelas do Cruzeiro do Sul.'),
        L('foguete', [[50, 4], [70, 34], [70, 66], [86, 90], [14, 90], [30, 66], [30, 34]], 'Isso! Apareceu um foguete!'),
        L('estrela', [[50, 6], [77, 90], [6, 38], [94, 38], [23, 90]], 'Isso! Apareceu uma estrela!'),
        L('pipa', [[50, 4], [84, 38], [50, 78], [16, 38]], 'Isso! Apareceu uma pipa no céu!'),
    ]

def nivel2():
    fl, pl, mv, ex, es, cc = 'Fases da Lua', 'Planetas', 'Dia e noite', 'Vida no espaço', 'Estrelas', 'Contas do céu'
    return [
        # fases da Lua
        E(fl, 'Qual Lua está toda redonda e iluminada?', ['fase_cheia', 'fase_nova', 'fase_minguante'], 'Isso! É a Lua cheia.'),
        E(fl, 'Qual Lua está tão escura que quase não aparece?', ['fase_nova', 'fase_cheia', 'fase_crescente'], 'Isso! É a Lua nova.'),
        E(fl, 'No Sul do Brasil, a Lua crescente parece a letra C. Toque nela.', ['fase_crescente', 'fase_minguante', 'fase_cheia'], 'Isso! C de crescente.', som='depois'),
        E(fl, 'No Sul do Brasil, a Lua minguante parece a barriga da letra D. Toque nela.', ['fase_minguante', 'fase_crescente', 'fase_nova'], 'Isso! D de diminuindo.', som='depois'),
        E(fl, 'A Lua está crescendo. O que vem depois?', ['fase_cheia', 'fase_nova', 'fase_minguante'], 'Isso! Ela cresce até ficar cheia.', alvo=seq('fase_nova', 'fase_crescente', 'fase_meia')),
        E(fl, 'A Lua está diminuindo. O que vem depois?', ['fase_nova', 'fase_cheia', 'fase_meia'], 'Isso! Ela diminui até quase sumir: é a Lua nova.', alvo=seq('fase_cheia', 'fase_minguante')),
        O(fl, 'Coloque as fases da Lua em ordem: nova, crescente, cheia e minguante.', ['fase_nova', 'fase_crescente', 'fase_cheia', 'fase_minguante'], [2, 0, 3, 1], 'Isso! Depois da minguante, começa tudo de novo.'),
        E(fl, 'A Lua cheia parece qual destas coisas?', [('bola', 'uma bola'), ('banana', 'uma banana'), ('caixa', 'uma caixa')], 'Isso! A Lua cheia parece uma bola.', alvo='fase_cheia'),
        E(fl, 'A Lua crescente parece qual destas coisas?', [('banana', 'uma banana'), ('bola', 'uma bola'), ('livro', 'um livro')], 'Isso! Ela é fina e curva, como uma banana.', alvo='fase_crescente'),
        E(fl, 'A Lua muda de tamanho de verdade?', [('nao', 'não, só muda a parte iluminada', 'NÃO'), ('sim', 'sim, ela encolhe e estica', 'SIM')], 'Isso! A Lua é sempre do mesmo tamanho.'),
        E(fl, 'De onde vem a luz da Lua?', [('sol', 'do Sol'), ('vela', 'de uma vela'), ('lampada', 'de uma lâmpada')], 'Isso! O Sol ilumina a Lua.', alvo='fase_cheia'),
        M('a Lua cheia', {'0,0': 'fase_nova', '0,2': 'fase_crescente', '1,1': 'fase_cheia'}, ['1,1'], 2, 3),
        # planetas
        E(pl, 'Qual planeta é vermelho?', ['marte', 'netuno', 'terra'], 'Isso! Marte é o planeta vermelho.'),
        E(pl, 'Júpiter é o maior planeta. Ele tem listras e uma mancha vermelha. Toque nele.', ['jupiter', 'netuno', 'mercurio'], 'Isso! Júpiter é o gigante dos planetas.', som='depois'),
        E(pl, 'Saturno tem um anel bem grande. Toque nele.', ['saturno', 'marte', 'venus'], 'Isso! O anel de Saturno tem muitas pedrinhas de gelo.', som='depois'),
        E(pl, 'Qual planeta tem mar, plantas e animais?', ['terra', 'marte', 'jupiter'], 'Isso! É a Terra, onde nós vivemos.'),
        E(pl, 'Netuno é azul e fica muito longe do Sol. Toque nele.', ['netuno', 'marte', 'saturno'], 'Isso! Netuno é azul e muito frio.', som='depois'),
        E(pl, 'Mercúrio é pequeno, cinza e cheio de buracos. Toque nele.', ['mercurio', 'jupiter', 'terra'], 'Isso! Mercúrio é o menor dos planetas.', som='depois'),
        S('Planeta ou não?', 'Separe: o que é planeta e o que não é.', [('saturno', 'PLANETA', 'é planeta'), ('nao', 'NÃO É', 'não é planeta')], [('terra', 0), ('foguete', 1), ('marte', 0), ('telescopio', 1), ('jupiter', 0), ('satelite', 1)], 'Isso! Terra, Marte e Júpiter são planetas.'),
        E(pl, 'Os planetas giram em volta de quem?', [('sol', 'do Sol'), ('lua', 'da Lua'), ('foguete', 'do foguete')], 'Isso! O Sol fica no meio, e os planetas giram em volta.', alvo='sistema_solar'),
        E(pl, 'Qual destes não é um planeta?', ['foguete', 'marte', 'saturno'], 'Isso! O foguete foi feito pelas pessoas.'),
        E(pl, 'De que cor é a mancha de Júpiter?', [(cor(VERMELHO), 'vermelha'), (cor(VERDE), 'verde'), (cor(PRETO), 'preta')], 'Isso! A mancha vermelha é uma tempestade gigante.', alvo='jupiter'),
        E(pl, 'Nesta fila, qual planeta está mais perto do Sol?', ['mercurio', 'terra', 'marte'], 'Isso! Mercúrio é o mais perto do Sol.', alvo=fila('sol', 'mercurio', 'terra', 'marte')),
        E(pl, 'Nesta fila, qual planeta está mais longe do Sol?', ['marte', 'venus', 'terra'], 'Isso! Marte está mais longe do que a Terra.', alvo=fila('sol', 'venus', 'terra', 'marte')),
        E(pl, 'Quem anda em Marte e manda fotos para a Terra?', [('jipe_marte', 'um robô com rodas'), ('cavalo', 'um cavalo'), ('onibus', 'um ônibus')], 'Isso! Robôs com rodas andam em Marte.', alvo='marte'),
        E('Encontre o igual', IGUAL, ['urano', 'netuno', 'venus'], 'Isso! É o planeta Urano.', alvo='urano'),
        # dia e noite
        E(mv, 'A Terra gira como um pião. No lado virado para o Sol é...', [('sol', 'dia'), ('lua', 'noite')], 'Isso! O lado iluminado está de dia.', alvo='terra_dia_noite'),
        E(mv, 'E no lado da Terra que está no escuro é...', [('lua', 'noite'), ('sol', 'dia')], 'Isso! Onde a luz do Sol não chega, é noite.', alvo='terra_dia_noite'),
        E(mv, 'O Japão fica do outro lado da Terra. Quando é dia no Brasil, no Japão é...', [('lua', 'noite'), ('sol', 'dia')], 'Isso! Enquanto a gente brinca, no Japão é noite.'),
        E(mv, 'Vamos brincar: a bola é a Terra. O que pode ser o Sol?', [('lanterna', 'a lanterna'), ('colher', 'a colher'), ('livro', 'o livro')], 'Isso! A lanterna ilumina a bola, como o Sol ilumina a Terra.', alvo='bola'),
        O(mv, 'Coloque o dia em ordem: o Sol nasce, fica alto, se põe, e vem a noite.', ['sol_nascendo', 'sol', 'sol_se_pondo', 'noite'], [3, 1, 0, 2], 'Isso! Amanhã começa tudo de novo.', ['o Sol nascendo', 'o Sol bem alto', 'o Sol se pondo', 'a noite']),
        E(mv, 'O Sol está se pondo. O que vem depois?', [('noite', 'a noite'), ('sol_nascendo', 'a manhã'), ('sol', 'o meio-dia')], 'Isso! Depois do pôr do sol vem a noite.', alvo='sol_se_pondo'),
        E(mv, 'Quem gira em volta da Terra?', [('fase_cheia', 'a Lua'), ('sol', 'o Sol'), ('marte', 'Marte')], 'Isso! A Lua gira em volta da Terra.', alvo='terra'),
        E(mv, 'Quando anoitece, para onde o Sol foi?', [('terra_dia_noite', 'está iluminando o outro lado da Terra'), ('onda', 'caiu no mar'), ('casa', 'entrou em casa')], 'Isso! A Terra girou, e o Sol ilumina o outro lado.'),
        # vida no espaço
        E(ex, 'Dentro da nave, lá no espaço, como o astronauta vai de um lado para o outro?', [('astronauta', 'flutuando'), ('bicicleta', 'de bicicleta'), ('patins', 'de patins')], 'Isso! No espaço, tudo flutua.'),
        E(ex, 'Por que o astronauta usa capacete?', [('pulmao', 'para ter ar e respirar'), ('chuva', 'para não molhar o cabelo'), ('bolo', 'para guardar o lanche')], 'Isso! No espaço não tem ar para respirar.', alvo='capacete'),
        E(ex, 'Como o astronauta bebe água sem ela sair flutuando?', [('agua_espaco', 'num pacotinho com canudo'), ('xicara', 'na xícara'), ('chuveiro', 'no chuveiro')], 'Isso! Num copo aberto, a água sairia flutuando.', alvo='astronauta'),
        E(ex, 'O que os astronautas deixaram marcado no chão da Lua?', [('pegada_lua', 'pegadas'), ('flor', 'flores'), ('casa', 'casas')], 'Isso! Na Lua não tem vento para apagar as pegadas.', alvo='fase_cheia'),
        E(ex, 'Onde os astronautas moram quando trabalham no espaço?', [('estacao_espacial', 'na estação espacial'), ('barraca', 'na barraca'), ('escola', 'na escola')], 'Isso! A estação espacial é uma casa que gira em volta da Terra.', alvo='astronauta'),
        O(ex, 'Coloque em ordem: o foguete no chão, subindo, na Lua e, por último, a pegada do astronauta.', ['foguete_chao', 'foguete_subindo', 'foguete_lua', 'pegada_lua'], [2, 0, 3, 1], 'Isso! O astronauta chegou e deixou a sua pegada.'),
        S('Quem fez?', 'Separe: o que as pessoas fizeram e o que já existia no céu.', [('martelo', 'PESSOAS', 'as pessoas fizeram'), ('estrela', 'NO CÉU', 'já existia no céu')], [('satelite', 0), ('fase_cheia', 1), ('foguete', 0), ('sol', 1), ('telescopio', 0), ('cometa', 1)], 'Isso! Pessoas fizeram o satélite, o foguete e o telescópio.'),
        E(ex, 'O que o astronauta leva para o espaço?', ['capacete', 'guarda_chuva', 'pipa'], 'Isso! No espaço não chove nem venta.', alvo='astronauta'),
        E(ex, 'Qual destes consegue ir até a Lua?', ['foguete', 'aviao', 'helicoptero'], 'Isso! O avião precisa do ar para voar. O foguete não.', alvo='fase_cheia'),
        E(ex, 'Quem tira fotos da Terra lá do alto do espaço?', ['satelite', 'galinha', 'barco'], 'Isso! O satélite tira fotos da Terra inteira.', alvo='terra'),
        E(ex, 'As fotos do satélite ajudam a saber se vai...', [('nuvem_chuva', 'chover'), ('presente', 'ganhar presente'), ('bolo', 'ter bolo')], 'Isso! Dá para ver as nuvens lá do alto.', alvo='satelite'),
        E(ex, 'O que as pessoas usam para receber os sinais do satélite?', ['antena', 'escada', 'vela'], 'Isso! A antena recebe os sinais que vêm do espaço.', alvo='satelite'),
        # estrelas
        E(es, 'Qual é a estrela que fica mais perto da Terra?', [('sol', 'o Sol'), ('cruzeiro_sul', 'o Cruzeiro do Sul'), ('tres_marias', 'as Três Marias')], 'Isso! O Sol também é uma estrela.'),
        E(es, 'Estrelas que, juntas, formam um desenho no céu são uma...', [('cruzeiro_sul', 'constelação'), ('nuvem', 'nuvem'), ('arco_iris', 'arco-íris')], 'Isso! O Cruzeiro do Sul é uma constelação.'),
        E(es, 'Quantas estrelas tem o Cruzeiro do Sul? Conte no desenho.', [5, 3, 8], 'Isso! São cinco estrelas, e uma delas é pequenininha.', alvo='cruzeiro_sul'),
        E(es, 'As Três Marias são três estrelas em fila. Toque nelas.', ['tres_marias', 'cruzeiro_sul', 'cometa'], 'Isso! Elas ficam bem juntinhas no céu.', som='depois'),
        E(es, 'Onde dá para ver mais estrelas de noite?', [('barraca', 'no campo, longe das luzes'), ('cidade', 'na cidade cheia de luzes')], 'Isso! Quanto mais escuro o lugar, mais estrelas a gente vê.'),
        E(es, 'A estrela cadente passa no céu bem...', [('foguete', 'rápido'), ('tartaruga', 'devagar')], 'Isso! Ela risca o céu e some num instante.', alvo='estrela_cadente'),
        E(es, 'Qual destes tem uma cauda brilhante?', ['cometa', 'fase_cheia', 'marte'], 'Isso! A cauda do cometa aparece quando ele chega perto do Sol.'),
        E(es, 'Quais estrelas do céu aparecem no meio da bandeira do Brasil?', [('cruzeiro_sul', 'o Cruzeiro do Sul'), ('tres_marias', 'as Três Marias')], 'Isso! O Cruzeiro do Sul está na nossa bandeira.', alvo={'t': 'bandeira', 'id': 'br'}),
        # contas
        E(cc, 'Duas estrelas e mais três estrelas. Quantas são?', [5, 4, 6], 'Isso! Dois mais três são cinco.', alvo=conta('estrela', 2, '+', 3)),
        E(cc, 'Eram cinco estrelas. Duas se esconderam atrás da nuvem. Quantas ficaram?', [3, 2, 4], 'Isso! Cinco menos dois são três.', alvo=conta('estrela', 5, '-', 2)),
        E(cc, 'Quatro foguetes e mais um foguete. Quantos são?', [5, 6, 3], 'Isso! Quatro mais um são cinco.', alvo=conta('foguete', 4, '+', 1)),
        E(cc, 'Eram seis astronautas. Três entraram na nave. Quantos ficaram fora?', [3, 4, 2], 'Isso! Seis menos três são três.', alvo=conta('astronauta', 6, '-', 3)),
        E('Contagem do foguete', 'O foguete vai subir! Cinco, quatro, três... Que número vem depois?', [2, 4, 6], 'Isso! Depois vem o dois.', alvo=seq(5, 4, 3)),
        O('Contagem do foguete', 'Contagem para o foguete subir! Toque nos números: quatro, três, dois, um.', [4, 3, 2, 1], [1, 3, 0, 2], 'Isso! O foguete subiu!'),
        # viagens, memória e estrelas para ligar
        V('O foguete', 'foguete', ['cima', 'direita'], (2, 0), 3, 3), V('O astronauta', 'astronauta', ['direita', 'baixo'], (0, 0), 3, 3), V('O jipe-robô', 'jipe_marte', ['direita', 'direita'], (1, 0), 3, 3),
        K('Coloque a estrela em cima da Lua. Toque no quadradinho certo.', 'estrela', {'1,1': 'fase_cheia'}, '0,1', 3, 3, 'Isso! A estrela ficou em cima da Lua.'),
        K('Coloque o satélite à direita da Terra. Toque no quadradinho certo.', 'satelite', {'1,1': 'terra'}, '1,2', 3, 3, 'Isso! O satélite ficou à direita da Terra.'),
        M('', {'0,0': 'estrela', '0,1': 'saturno', '1,2': 'estrela', '1,0': 'cometa'}, ['0,0', '1,2'], 2, 3, fala='Olhe onde estão as duas estrelas. Toque em esconder e depois mostre onde estavam.'),
        M('Saturno', {'0,2': 'saturno', '0,0': 'marte', '1,1': 'terra', '1,2': 'netuno'}, ['0,2'], 2, 3),
        L('foguete', [[50, 3], [66, 24], [66, 60], [86, 80], [86, 96], [50, 82], [14, 96], [14, 80], [34, 60], [34, 24]], 'Isso! Apareceu um foguete!'),
        L('estrela', [[50, 4], [61, 38], [96, 38], [68, 59], [79, 94], [50, 73], [21, 94], [32, 59], [4, 38], [39, 38]], 'Isso! Apareceu uma estrela!'),
        L('Lua', [[62, 4], [34, 12], [15, 36], [16, 64], [36, 88], [64, 95], [46, 72], [42, 30]], 'Isso! Apareceu uma Lua crescente!'),
    ]

def celeste(estrelas, espelhar=1, virar=1):
    """Posições reais (ascensão reta em horas, declinação em graus) → quadro de 100 por 100."""
    import math
    dec0 = sum(d for _, d in estrelas) / len(estrelas)
    pts = [(-h * 15 * math.cos(math.radians(dec0)) * espelhar, -d * virar) for h, d in estrelas]
    x0, x1 = min(x for x, _ in pts), max(x for x, _ in pts); y0, y1 = min(y for _, y in pts), max(y for _, y in pts)
    k = 88 / max(x1 - x0, y1 - y0)
    return [[round(50 + (x - (x0 + x1) / 2) * k), round(50 + (y - (y0 + y1) / 2) * k)] for x, y in pts]

# Coordenadas J2000 arredondadas. Norte para cima; Órion como se vê do Brasil (de cabeça para baixo).
ESCORPIAO = celeste([(16.09, -19.8), (16.005, -22.6), (16.49, -26.4), (16.84, -34.3), (16.86, -38.0), (16.91, -42.4), (17.20, -43.2), (17.62, -43.0), (17.56, -37.1)])
BULE = celeste([(18.097, -30.4), (18.35, -29.8), (18.466, -25.4), (18.76, -27.0), (18.92, -26.3), (19.115, -27.7), (19.04, -29.9), (18.40, -34.4)])
ORION = celeste([(5.92, 7.4), (5.42, 6.35), (5.53, -0.3), (5.24, -8.2), (5.80, -9.7), (5.68, -1.9)], -1, -1)

def nivel3():
    pl, tp, lu, lz, es, ex, cc = 'Planetas', 'Dia, mês e ano', 'A Lua', 'Luz e sombra', 'Estrelas', 'Explorar o espaço', 'Contas do céu'
    return [
        # planetas
        E(pl, 'Mercúrio, Vênus, Terra... Qual planeta vem depois?', ['marte', 'jupiter', 'netuno'], 'Isso! Depois da Terra vem Marte.', alvo=seq('mercurio', 'venus', 'terra')),
        O(pl, 'Coloque em ordem, do mais perto ao mais longe do Sol: Mercúrio, Vênus, Terra e Marte.', ['mercurio', 'venus', 'terra', 'marte'], [2, 0, 3, 1], 'Isso! São os quatro planetas mais perto do Sol.'),
        O(pl, 'Continue a fila dos planetas: Júpiter, Saturno, Urano e Netuno.', ['jupiter', 'saturno', 'urano', 'netuno'], [1, 3, 0, 2], 'Isso! São os quatro planetas gigantes.'),
        E(pl, 'Qual é o planeta mais longe do Sol?', ['netuno', 'marte', 'venus'], 'Isso! Netuno é o último da fila.'),
        E(pl, 'Qual é o menor de todos os planetas?', ['mercurio', 'jupiter', 'saturno'], 'Isso! Mercúrio é o menor.'),
        S('Pedra ou gás?', 'Separe: os planetas de pedra e os gigantes de gás.', [('rocha', 'PEDRA', 'planeta de pedra'), ('nuvem', 'GÁS', 'gigante de gás')], [('terra', 0), ('jupiter', 1), ('marte', 0), ('saturno', 1), ('mercurio', 0)], 'Isso! Em Júpiter e Saturno não há chão firme para pisar.'),
        E(pl, 'Quais planetas ficam entre o Sol e a Terra?', [([f('mercurio'), f('venus')], 'Mercúrio e Vênus'), ([f('marte'), f('jupiter')], 'Marte e Júpiter')], 'Isso! Mercúrio e Vênus ficam mais perto do Sol do que a Terra.'),
        E(pl, 'Vênus é o planeta mais quente. Por quê?', [('nuvem', 'o ar dele guarda o calor', 'O AR'), ('fogo', 'tem muitas fogueiras', 'FOGUEIRAS')], 'Isso! O ar de Vênus é grosso e não deixa o calor sair.', alvo='venus'),
        E(pl, 'Por que Marte é vermelho?', [('prego_ferrugem', 'a poeira dele tem ferrugem', 'FERRUGEM'), ('tomate', 'tem muito tomate', 'TOMATE'), ('fogo', 'está pegando fogo', 'FOGO')], 'Isso! A poeira de Marte tem ferro enferrujado.', alvo='marte'),
        # dia, mês e ano
        E(tp, 'Quanto tempo a Terra leva para dar uma volta inteira em torno do Sol?', [('calendario', 'um ano', 'UM ANO'), ('sol', 'um dia', 'UM DIA'), ('ampulheta', 'uma hora', 'UMA HORA')], 'Isso! Uma volta em torno do Sol é um ano.', alvo='sistema_solar'),
        E(tp, 'A Terra também gira em torno dela mesma, como um pião. Quanto tempo leva uma volta?', [('sol', 'um dia', 'UM DIA'), ('calendario', 'um ano', 'UM ANO'), ('ampulheta', 'um minuto', 'UM MINUTO')], 'Isso! Uma volta é um dia inteiro, com manhã, tarde e noite.', alvo='terra'),
        E(tp, 'Quanto tempo a Lua leva para passar por todas as fases?', [('fase_meia', 'quase um mês', 'UM MÊS'), ('sol', 'um dia', 'UM DIA'), ('calendario', 'um ano', 'UM ANO')], 'Isso! São vinte e nove dias e meio.', alvo=fila('fase_nova', 'fase_crescente', 'fase_cheia', 'fase_minguante')),
        E(tp, 'O que acontece porque a Terra gira em torno dela mesma?', [('terra_dia_noite', 'o dia e a noite'), ('chuva', 'a chuva'), ('pipa', 'o voo da pipa')], 'Isso! Cada lado da Terra vai para a luz e depois para o escuro.'),
        E(tp, 'De um aniversário até o outro, quantas voltas a Terra dá em torno do Sol?', [(num(1), 'uma volta'), (num(10), 'dez voltas'), (num(100), 'cem voltas')], 'Isso! Cada aniversário é mais uma volta em torno do Sol.', alvo='bolo'),
        E(tp, 'De dia, as estrelas continuam no céu?', [('sim', 'sim, mas a luz do Sol esconde', 'SIM'), ('nao', 'não, elas vão embora', 'NÃO')], 'Isso! A luz do Sol é tão forte que não conseguimos ver as estrelas.'),
        E(tp, 'Perto de que horas o Sol fica mais alto no céu?', [({'t': 'relogio', 'h': 12, 'm': 0}, 'meio-dia'), ({'t': 'relogio', 'h': 6, 'm': 0}, 'seis horas')], 'Isso! Perto do meio-dia, o Sol está bem alto.', alvo='sol'),
        E(tp, 'Quantos dias tem um ano?', [365, 30, 7], 'Isso! São trezentos e sessenta e cinco dias, e alguns anos têm um dia a mais.', alvo='calendario'),
        # a Lua
        E(lu, 'A Lua tem luz própria?', [('nao', 'não, ela reflete a luz do Sol', 'NÃO'), ('sim', 'sim, como uma lâmpada', 'SIM')], 'Isso! A Lua reflete a luz do Sol, quase como um espelho.', alvo='fase_cheia'),
        E(lu, 'Na Lua, como é o pulo do astronauta?', [('seta_sobe', 'bem mais alto do que na Terra', 'MAIS ALTO'), ('formiga_pequena', 'bem baixinho, como o de uma formiga', 'BAIXINHO')], 'Isso! A Lua puxa a gente com menos força do que a Terra.', alvo='astronauta'),
        E(lu, 'Na Lua não tem ar. O que não dá para fazer lá?', [('pipa', 'empinar pipa'), ('pedra', 'juntar pedras'), ('pegada_lua', 'deixar pegadas')], 'Isso! Sem ar não existe vento, e a pipa não sobe.', alvo='fase_cheia'),
        E(lu, 'Por que as pegadas dos astronautas continuam na Lua?', [('vento', 'lá não tem vento nem chuva', 'SEM VENTO'), ('tijolo', 'elas são de tijolo', 'TIJOLO')], 'Isso! Nada apaga as pegadas na Lua.', alvo='pegada_lua'),
        E(lu, 'Quantas luas giram em volta da Terra?', [1, 2, 8], 'Isso! A Terra tem uma Lua só.', alvo='terra'),
        E(lu, 'Qual destes planetas não tem nenhuma lua?', ['mercurio', 'jupiter', 'terra'], 'Isso! Mercúrio e Vênus não têm lua.'),
        E(lu, 'O que fez os buracos redondos da Lua?', [('rocha', 'pedras do espaço que bateram nela'), ('minhoca', 'minhocas'), ('chuva', 'a chuva')], 'Isso! Esses buracos se chamam crateras.', alvo='fase_cheia'),
        E(lu, 'Hoje a Lua está cheia. Daqui a alguns dias, como ela vai estar?', [('fase_minguante', 'minguante'), ('fase_nova', 'nova'), ('fase_cheia', 'cheia ainda')], 'Isso! Depois da cheia, a Lua vai minguando.', alvo='fase_cheia'),
        E(lu, 'O que existe no chão da Lua?', [('pedra', 'pedras e poeira'), ('arvore', 'árvores'), ('peixe', 'peixes')], 'Isso! A Lua tem pedras, poeira e crateras.', alvo='fase_cheia'),
        # luz e sombra
        E(lz, 'No eclipse do Sol, quem passa na frente do Sol?', [('fase_nova', 'a Lua'), ('nuvem', 'uma nuvem'), ('aviao', 'um avião')], 'Isso! A Lua tampa o Sol por alguns minutos.', alvo='eclipse_sol'),
        E(lz, 'Como podemos ver um eclipse do Sol sem machucar os olhos?', [('oculos_eclipse', 'com óculos próprios para eclipse e um adulto'), ('olhos', 'olhando direto para o Sol'), ('lupa', 'com uma lupa')], 'Isso! Nunca olhamos direto para o Sol.', alvo='eclipse_sol'),
        E(lz, 'No eclipse da Lua, a Lua fica escura porque entra na sombra de quem?', [('terra', 'da Terra'), ('casa', 'de uma casa'), ('nuvem', 'de uma nuvem')], 'Isso! A Terra fica entre o Sol e a Lua.'),
        E(lz, 'A luz do Sol viaja até a Terra. Quanto tempo ela leva?', [('ampulheta', 'oito minutos', 'MINUTOS'), ('calendario', 'oito anos', 'ANOS')], 'Isso! A luz é muito rápida: leva cerca de oito minutos.', alvo=fila('sol', 'terra')),
        S('Luz própria', 'Separe: o que tem luz própria e o que só reflete a luz do Sol.', [('lampada', 'LUZ PRÓPRIA', 'tem luz própria'), ('espelho', 'REFLETE', 'só reflete a luz')], [('sol', 0), ('fase_cheia', 1), ('estrela', 0), ('marte', 1), ('terra', 1)], 'Isso! O Sol e as estrelas têm luz própria.'),
        E(lz, 'O que acontece de dia, quando a Lua tampa o Sol inteiro?', [('eclipse_sol', 'fica escuro por alguns minutos'), ('nuvem_chuva', 'começa a chover'), ('floco_neve', 'cai neve')], 'Isso! É o eclipse total do Sol.'),
        E(lz, 'O Sol é uma estrela. Por que ele parece maior do que as outras?', [('sol', 'porque está mais perto de nós', 'MAIS PERTO'), ('balao', 'porque é cheio de ar', 'CHEIO DE AR')], 'Isso! As outras estrelas estão muito, muito longe.'),
        # estrelas
        E(es, 'O que é uma estrela cadente de verdade?', [('pedra', 'uma pedrinha do espaço que brilha ao entrar no ar'), ('estrela', 'uma estrela que caiu do céu')], 'Isso! A pedrinha se queima no ar e risca o céu.', alvo='estrela_cadente'),
        E(es, 'O cometa é como uma bola de quê?', [('cubo_gelo', 'gelo e poeira'), ('chocolate', 'chocolate'), ('balao', 'ar')], 'Isso! Perto do Sol, o gelo vira gás e aparece a cauda.', alvo='cometa'),
        E(es, 'Moramos numa galáxia com bilhões de estrelas. Como ela se chama?', [('via_lactea', 'Via Láctea', 'VIA LÁCTEA'), ('arco_iris', 'Arco-íris', 'ARCO-ÍRIS'), ('cruzeiro_sul', 'Cruzeiro do Sul', 'CRUZEIRO')], 'Isso! A nossa galáxia é a Via Láctea.'),
        E(es, 'O Cruzeiro do Sul ajuda a achar qual direção?', [({'t': 'txt', 'v': 'SUL', 'c': 'curta'}, 'o sul'), ({'t': 'txt', 'v': 'NORTE', 'c': 'curta'}, 'o norte')], 'Isso! Os navegadores usavam o Cruzeiro do Sul para achar o sul.', alvo='cruzeiro_sul'),
        E(es, 'Quantas estrelas tem a bandeira do Brasil?', [27, 5, 100], 'Isso! São vinte e sete: uma para cada estado e uma para o Distrito Federal.', alvo={'t': 'bandeira', 'id': 'br'}),
        E(es, 'Por que as estrelas parecem tão pequenas?', [('estrela', 'porque estão muito longe', 'LONGE'), ('formiga', 'porque são do tamanho de uma formiga', 'PEQUENAS')], 'Isso! Muitas estrelas são até maiores que o Sol.', alvo='noite'),
        E(es, 'Existem estrelas azuis e estrelas vermelhas. Qual é a mais quente?', [(cor(AZUL), 'a azul'), (cor(VERMELHO), 'a vermelha')], 'Isso! As estrelas azuis são as mais quentes.', alvo='estrela'),
        E(es, 'Qual destes é o maior?', [('via_lactea', 'a galáxia'), ('sol', 'o Sol'), ('terra', 'a Terra')], 'Isso! A galáxia tem bilhões de estrelas como o Sol.'),
        O(es, 'Toque do menor para o maior: a Lua, a Terra, o Sol e a galáxia.', ['fase_cheia', 'terra', 'sol', 'via_lactea'], [3, 1, 0, 2], 'Isso! E a galáxia tem bilhões de estrelas.', ['a Lua', 'a Terra', 'o Sol', 'a galáxia']),
        # explorar
        E(ex, 'Qual destes gira em volta da Terra com astronautas dentro?', [('estacao_espacial', 'a estação espacial'), ('helicoptero', 'o helicóptero'), ('balao', 'o balão')], 'Isso! Lá os astronautas moram, trabalham e estudam.'),
        S('Quem gira onde?', 'Separe: o que gira em volta do Sol e o que gira em volta da Terra.', [('sol', 'DO SOL', 'em volta do Sol'), ('terra', 'DA TERRA', 'em volta da Terra')], [('marte', 0), ('fase_cheia', 1), ('jupiter', 0), ('satelite', 1), ('saturno', 0), ('estacao_espacial', 1)], 'Isso! Os planetas giram em volta do Sol. A Lua e os satélites, em volta da Terra.'),
        E(ex, 'Por que o avião não consegue voar até a Lua?', [('vento', 'no espaço não tem ar para as asas', 'FALTA AR'), ('dormindo', 'ele fica com sono', 'SONO')], 'Isso! As asas do avião precisam do ar.', alvo='aviao'),
        E(ex, 'No espaço não tem ar. Se um sino tocar lá fora, o som...', [('sem_som', 'não aparece', 'SEM SOM'), ('som_alto', 'fica bem mais alto', 'MAIS ALTO')], 'Isso! O som precisa do ar para chegar até a gente.', alvo='sino'),
        E(ex, 'Para que serve a roupa do astronauta?', [('astronauta', 'para dar ar e proteger do frio e do calor', 'PROTEGER'), ('presente', 'para ir a uma festa', 'FESTA')], 'Isso! Fora da nave, a roupa protege o astronauta.'),
        E(ex, 'Em qual planeta os robôs com rodas estudam as pedras?', ['marte', 'jupiter', 'saturno'], 'Isso! Eles andam em Marte.', alvo='jipe_marte'),
        E(ex, 'Quanto tempo os astronautas levaram para chegar até a Lua?', [('calendario', 'uns três dias', 'DIAS'), ('ampulheta', 'cinco minutos', 'MINUTOS')], 'Isso! A Lua é longe: foram uns três dias de viagem.', alvo='foguete'),
        E(ex, 'Para que serve um satélite?', [('mapa_mundi', 'para ajudar nos mapas e ver as nuvens'), ('pao', 'para fazer pão'), ('sabonete', 'para lavar a roupa')], 'Isso! Os satélites ajudam muito aqui na Terra.', alvo='satelite'),
        E(ex, 'Qual destes está mais perto da Terra?', [('fase_cheia', 'a Lua'), ('sol', 'o Sol'), ('saturno', 'Saturno')], 'Isso! A Lua é a nossa vizinha mais próxima.', alvo='terra'),
        E(ex, 'Por que os grandes telescópios ficam no alto das montanhas?', [('noite', 'lá o céu é mais escuro e limpo', 'CÉU LIMPO'), ('ovelha', 'para olhar as ovelhas', 'OVELHAS')], 'Isso! Longe das luzes e das nuvens, dá para ver melhor.', alvo='telescopio'),
        # contas
        E('Contagem do foguete', 'Dez, nove, oito... Que número vem depois?', [7, 6, 11], 'Isso! Depois vem o sete.', alvo=seq(10, 9, 8)),
        O('Contagem do foguete', 'Contagem para o foguete subir! Toque do maior para o menor.', [9, 8, 7, 6], [2, 0, 3, 1], 'Isso! Nove, oito, sete, seis.'),
        E(cc, 'Eram oito estrelas. Três sumiram atrás da nuvem. Quantas ficaram?', [5, 6, 4], 'Isso! Oito menos três são cinco.', alvo=conta('estrela', 8, '-', 3)),
        E(cc, 'Quatro planetas de pedra e mais quatro gigantes. Quantos planetas são?', [8, 7, 9], 'Isso! Oito planetas giram em volta do Sol.', alvo=conta('planeta', 4, '+', 4)),
        E(cc, 'O foguete leva três astronautas em cada viagem. Em duas viagens, quantos vão?', [6, 5, 3], 'Isso! Três mais três são seis.', alvo=conta('astronauta', 3, '+', 3)),
        E(cc, 'Marte tem duas luas. A Terra tem uma. Quantas luas são ao todo?', [3, 2, 4], 'Isso! Duas mais uma são três.', alvo=conta('fase_cheia', 2, '+', 1)),
        # viagens, memória, eclipse e constelações
        V('O foguete', 'foguete', ['cima', 'cima', 'direita'], (3, 0), 4, 4), V('O jipe-robô', 'jipe_marte', ['direita', 'baixo', 'direita'], (0, 0), 4, 4), V('O satélite', 'satelite', ['baixo', 'direita', 'direita', 'cima'], (1, 0), 4, 4), V('O astronauta', 'astronauta', ['direita', 'direita', 'baixo', 'esquerda'], (0, 0), 4, 4),
        M('', {'0,0': 'cometa', '0,2': 'saturno', '1,1': 'estrela', '2,0': 'terra', '2,2': 'cometa'}, ['0,0', '2,2'], 3, 3, fala='Olhe onde estão os dois cometas. Toque em esconder e depois mostre onde estavam.'),
        M('Júpiter', {'0,0': 'saturno', '0,1': 'marte', '1,0': 'netuno', '1,2': 'jupiter', '0,2': 'terra'}, ['1,2'], 2, 3),
        K('Coloque a Lua entre o Sol e a Terra. É assim que acontece o eclipse do Sol.', 'fase_nova', {'0,0': 'sol', '0,2': 'terra'}, '0,1', 1, 4, 'Isso! A Lua tampou a luz do Sol.', 'Fazer um eclipse', False),
        K('Coloque a Terra entre o Sol e a Lua. É assim que acontece o eclipse da Lua.', 'terra', {'0,0': 'sol', '0,2': 'fase_cheia'}, '0,1', 1, 4, 'Isso! A Lua ficou na sombra da Terra.', 'Fazer um eclipse', False),
        L('Órion', ORION, 'Isso! É a constelação de Órion. As Três Marias ficam bem no meio dela.'),
        L('bule', BULE, 'Isso! Essas estrelas existem no céu e parecem um bule!', rotulos='letras', instrucao='Ligue as estrelas na ordem das letras. Comece no A. O que vai aparecer?'),
        L('foguete', [[50, 3], [66, 24], [66, 60], [86, 80], [86, 96], [50, 82], [14, 96], [14, 80], [34, 60], [34, 24]], 'Isso! Contando de dois em dois, apareceu um foguete!', rotulos='pares', instrucao='Conte de dois em dois e ligue as estrelas. Comece no dois. O que vai aparecer?'),
        L('Escorpião', ESCORPIAO, 'Isso! É a constelação de Escorpião, com o rabo enrolado.', fechado=False, rotulos='letras', instrucao='Ligue as estrelas na ordem das letras. Comece no A. O que vai aparecer?'),
    ]

def validar(lista):
    vistas = {}
    for a in lista:
        d = a['dados']; specs = []
        if a['mecanica'] == 'escolher-cartao':
            assert len(d['falas']) == len(d['opcoes']) == len(set(d['falas'])), a['id']
            specs = d['opcoes'] + [d['alvo']] if d.get('alvo') else d['opcoes']
        elif a['mecanica'] == 'classificar':
            specs = [g['rotulo'] for g in d['grupos']] + [i['s'] for i in d['itens']]
            assert {i['g'] for i in d['itens']} == set(range(len(d['grupos']))), a['id']
        elif a['mecanica'] == 'ordenar':
            specs = d['itens']; assert sorted(d['ordem']) == list(range(len(d['itens']))) != d['ordem'] and len(d['falas']) == len(d['itens']), a['id']
        elif a['mecanica'] == 'grade':
            specs = list(d['celulas'].values()) + ([d['peca']] if 'peca' in d else [])
            if d['modo'] in ('memoria', 'tocar'): assert all(r in d['celulas'] for r in d['resposta']), a['id']
            if d['modo'] == 'colocar': assert d['resposta'][0] not in d['celulas'], a['id']
        elif a['mecanica'] == 'ligar-pontos':
            pts = d['pontos']; perto = min(((x1 - x2) ** 2 + (y1 - y2) ** 2) ** .5 for i, (x1, y1) in enumerate(pts) for x2, y2 in pts[i + 1:])
            assert perto >= 11, f"{a['id']} pontos muito juntos: {perto:.1f}"
        def ks(s):
            if isinstance(s, list): return [k for x in s for k in ks(x)]
            if s.get('t') == 'seq': return ks(s['itens'])
            if s.get('t') == 'conta': return [s['a']['k'], s['b']['k']]
            return [s['k']] if s.get('t') == 'fig' else []
        for k in ks(specs): assert k in NOMES, f"{a['id']}: figura {k} não existe"
        chave = (a['instrucao'], json.dumps(d, sort_keys=True)); assert chave not in vistas, f"{a['id']} repete {vistas.get(chave)}"; vistas[chave] = a['id']

def main():
    todas = distribuir(nivel1(), 'ast', 1, 41) + distribuir(nivel2(), 'ast', 2, 52) + distribuir(nivel3(), 'ast', 3, 63)
    for a in todas: a['materia'] = 'astronomia'
    validar(todas)
    json.dump({'materia': 'astronomia', 'versao': 1, 'atividades': todas}, open(os.path.join(RAIZ, 'conteudo', 'atividades', 'astronomia.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'astronomia: {len(todas)} atividades')

if __name__ == '__main__': main()
