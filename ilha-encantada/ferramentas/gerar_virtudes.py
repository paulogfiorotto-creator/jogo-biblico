#!/usr/bin/env python3
"""Gera conteudo/atividades/virtudes.json (210 atividades: 3 níveis × 7 grupos × 10).

Uso: python3 ferramentas/gerar_virtudes.py && python3 ferramentas/sons_das_opcoes.py

Matéria "Coragem e Bondade": cavalheirismo, honra, coragem, verdade e boas maneiras.
Cada grupo tem um tema, o mesmo nos três níveis, e pelo menos uma missão de coragem:
  1 boas maneiras · 2 respeito aos mais velhos · 3 ajudar · 4 coragem · 5 verdade e honra
  6 cavalheirismo e proteção · 7 paciência e amor
Em cada grupo há 5 missões (a criança leva o próprio boneco para agir) e 5 atividades rápidas.

Regras de conteúdo:
  - textos servem para menino e menina; quem joga nunca é chamado por gênero;
  - coragem com cuidado: um adulto segura a escada, e pedir ajuda também é coragem;
  - proteger é com calma e com palavras, sem bater e sem jogar nada;
  - quem erra (o Bruno) aprende e pede desculpa; ninguém é "mau";
  - nenhuma história da Bíblia é contada aqui: ela fica em "História da Bíblia" e "Vamos praticar".
A resposta certa é escrita primeiro; sons_das_opcoes.py distribui as posições.
"""
import json, os, re
from gerar_fisica import RAIZ

FIG = json.load(open(os.path.join(RAIZ, 'conteudo', 'figuras.json'), encoding='utf-8'))
NOMES = FIG['nomes']
SO_NA_TELA = {'escudo', 'boneca', 'chapeu', 'aviaozinho', 'pano', 'bacia', 'cacos', 'bolsinha', 'lua_cheia_branca', 'sacolas', 'guarda-chuva-aberto', 'guarda-chuva-grande', 'lanterna-acesa'}

# O nome falado de cada cena dos cartões (js/arte/missoes-cenas.js)
CENA = {
    'bom-dia': 'dar bom dia', 'boa-tarde': 'dar boa tarde', 'boa-noite': 'dar boa noite', 'obrigado': 'agradecer o presente',
    'por-favor': 'pedir por favor', 'mandar': 'pedir gritando', 'pedir-licenca': 'pedir licença', 'empurrar': 'empurrar para passar',
    'desculpa': 'pedir desculpa', 'dar-as-costas': 'virar as costas', 'ouvir': 'ouvir com atenção', 'interromper': 'interromper a conversa',
    'comer-bem': 'comer de boca fechada', 'boca-cheia': 'falar de boca cheia', 'lavar-maos': 'lavar as mãos', 'bater-porta': 'bater na porta antes de entrar',
    'lixo-no-lixo': 'jogar o lixo no lixo', 'lixo-no-chao': 'jogar o lixo no chão', 'levantar-mao': 'levantar a mão e esperar', 'falar-com-calma': 'falar com calma',
    'dar-o-lugar': 'dar o lugar para a vovó', 'ficar-sentado': 'deixar a vovó de pé', 'dar-passagem': 'deixar o vovô passar primeiro', 'passar-correndo': 'passar correndo na frente',
    'levar-sacolas': 'ajudar com as sacolas', 'so-olhar': 'só olhar e não ajudar', 'dar-o-braco': 'andar junto, bem devagar', 'flor': 'dar uma flor', 'zombar-vovo': 'rir do vovô',
    'curativo': 'cuidar do machucado', 'passar-reto': 'ir embora sem ajudar', 'chamar-adulto': 'chamar um adulto', 'levar-agua': 'levar água', 'fazer-barulho': 'tocar tambor bem alto',
    'levantar': 'ajudar a levantar', 'rir-da-queda': 'rir de quem caiu', 'dividir': 'dividir o lanche', 'esconder-lanche': 'esconder o lanche',
    'emprestar': 'emprestar o brinquedo', 'tomar-brinquedo': 'tomar o brinquedo', 'convidar': 'chamar para brincar', 'deixar-de-fora': 'deixar alguém de fora',
    'abrir-caminho': 'abrir caminho para a cadeira de rodas', 'abraco': 'dar um abraço', 'ajudar-pequeno': 'ajudar a calçar o tênis', 'orar': 'fazer uma oração por quem está doente',
    'cuidar-do-bicho': 'cuidar do cachorrinho', 'guardar-brinquedos': 'guardar os brinquedos', 'deixar-baguncado': 'deixar tudo bagunçado',
    'com-adulto': 'subir com um adulto por perto', 'subir-sozinho': 'subir sem ninguém por perto', 'vacina': 'tomar a vacina com coragem', 'esconder': 'se esconder debaixo da mesa',
    'respirar-fundo': 'respirar fundo', 'pedir-ajuda': 'pedir ajuda a um adulto', 'lanterna': 'olhar com a lanterna', 'defender': 'defender sem brigar', 'zombar-junto': 'zombar junto',
    'chegar-na-escola': 'entrar na escola com um sorriso', 'fugir-correndo': 'sair correndo', 'bater-no-amigo': 'bater no colega',
    'contar-verdade': 'contar a verdade', 'culpar-o-gato': 'pôr a culpa no gato', 'esconder-cacos': 'esconder os cacos', 'devolver-bolsa': 'devolver a bolsa', 'ficar-com-bolsa': 'ficar com a bolsa',
    'guarda-chuva': 'dividir o guarda-chuva', 'so-para-mim': 'deixar a amiga na chuva', 'segurar-porta': 'segurar a porta', 'fechar-na-cara': 'entrar e largar a porta',
    'casaco': 'emprestar o casaco', 'puxar-cabelo': 'puxar o cabelo', 'esperar-na-fila': 'esperar na fila', 'furar-a-fila': 'furar a fila', 'birra': 'fazer birra', 'esperar-a-vez': 'esperar a vez',
}
CRIANCAS = {'nina', 'caio', 'duda', 'tito', 'malu', 'rafa', 'bel', 'gui', 'bruno', 'teo'}
ADULTOS = {'heroi', 'dona-amora', 'seu-lino', 'dona-cida', 'tio-beto', 'vovo-rosa', 'mestre-davi', 'capita-ines', 'seu-joao', 'lia', 'lia-bebe', 'doutora-ana', 'seu-chico', 'professor-leo', 'astronoma-estela', 'maestra-julia', 'seu-valentim', 'tia-bia'}

# ---------- Falas que se repetem (a mesma gravação serve para várias missões) ----------
SUBIR = 'O Seu Valentim segura a escada. Toque nos galhos para subir, um de cada vez.'
SECO = 'Este galho está seco e pode quebrar. Suba pelo outro.'
VENTO = 'Veio um vento forte! Segure firme e espere.'
VENTO_PASSOU = 'O vento passou. Continue subindo com calma.'
PULAR = 'Toque em cada pedra para pular. Vá com calma.'
PISAR = 'Toque nas tábuas para atravessar a ponte, uma de cada vez.'
BALANCOU = 'A ponte balançou! Pare e respire. Toque no balão.'
PAROU = 'Parou de balançar. Pode continuar.'
PROCURAR = 'Leve a luz com o dedo e procure no escuro.'
BALAO = 'Vamos respirar fundo. Toque no balão.'
PUXA, SOLTA = 'Puxe o ar pelo nariz.', 'Solte bem devagar.'
ENTREGUE = 'Agora entregue com carinho.'
CUIDAR2 = 'Primeiro a água, para lavar. Depois o curativo.'
CUIDAR3 = 'O que vem primeiro: lavar, secar ou pôr o curativo?'
AINDA_NAO = 'Ainda não. Pense no que vem antes.'
LEVANTAR = 'Agora estenda a mão e ajude a levantar.'
PASSO = 'Toque no tênis para dar um passo. Vá devagar, junto com ela.'
PASSO_M = 'Toque no tênis para dar um passo. Vá devagar, junto com ele.'
ESPERE = 'Espere um pouquinho.'
PRIMEIRO = 'Toque em quem chegou primeiro.'
CEDO, SUA_VEZ = 'Ainda não é a sua vez.', 'Agora é a sua vez!'
FRENTE = 'Toque no lugar entre os dois para proteger.'
FIRME = 'Fique firme e com calma. Toque no ganso para ele ir embora.'
LUGAR = 'Toque em quem está de pé para dar o seu lugar.'
O_QUE_FAZ = 'O que você faz?'

f = lambda k, rotulo=None, n=None: {'t': 'coisa' if k in SO_NA_TELA else 'fig', 'k': k, **({'n': n} if n else {}), **({'rotulo': rotulo} if rotulo else {})}
g = lambda quem, nome, **k: {'t': 'gente', 'k': quem, 'nome': nome, **k}
def cena(k, fala=None, h=True): return {'t': 'cena', 'k': k, **({'h': 1} if h else {}), 'nome': fala or CENA[k]}
def carta(o, h=True):
    """'cena' | ('cena', 'fala própria') | especificação com nome."""
    if isinstance(o, str): return cena(o, h=h) if o in CENA else f(o)
    if isinstance(o, tuple): return cena(o[0], o[1], h) if o[0] in CENA else {**f(o[0]), 'nome': o[1]}
    return o
def fala_da(c): return c.get('nome') or NOMES[c['k']]
AO_LADO = 'seu-valentim'   # na gruta, na mata e à noite, um adulto vai junto
def limpa(c):
    """O nome só viaja com o cartão quando ele é necessário na tela (separar em caixas)."""
    return {k: v for k, v in c.items() if k != 'nome'}

def C(titulo, pergunta, opcoes, acerto, h=True):
    """Pergunta rápida: a opção certa vem primeiro."""
    cs = [carta(o, h) for o in opcoes]
    return {'mecanica': 'escolher-cartao', 'titulo': titulo, 'dados': {'opcoes': [limpa(c) for c in cs], 'resposta': 0, 'falas': [fala_da(c) for c in cs]}, 'instrucao': pergunta, 'acerto': acerto, 'pistas': []}
def S(titulo, instrucao, sim, nao, acerto, sims, naos):
    """Separar: sims vão para a primeira caixa, naos para a segunda. Os cartões chegam misturados."""
    itens = [({'s': cena(k, h=False), 'g': 0}) for k in sims] + [({'s': cena(k, h=False), 'g': 1}) for k in naos]
    ordem = sorted(range(len(itens)), key=lambda i: (i * 5 + len(titulo)) % 7)
    return {'mecanica': 'classificar', 'titulo': titulo, 'dados': {'grupos': [{'rotulo': f(sim[0], sim[1]), 'nome': sim[2]}, {'rotulo': f(nao[0], nao[1]), 'nome': nao[2]}], 'itens': [itens[i] for i in ordem]}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}
def O(titulo, instrucao, itens, mostrar, acerto, contado=False):
    """Pôr em ordem. contado: a pergunta já disse a ordem (exercício de ouvir com atenção)."""
    cs = [carta(i) for i in itens]
    return {'mecanica': 'ordenar', 'titulo': titulo, 'dados': {'itens': [limpa(c) for c in cs], 'falas': [fala_da(c) for c in cs], 'ordem': mostrar, **({'contado': True} if contado else {})}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}
def R(instrucao, pratos, cada, acerto):
    return {'mecanica': 'repartir', 'titulo': 'Repartir com os amigos', 'dados': {'fruta': 'manga', 'pratos': pratos, 'porPrato': cada, 'total': pratos * cada, 'tipoPergunta': None, 'opcoes': []}, 'instrucao': instrucao,
            'demo': 'Veja: leve a fruta até o prato.', 'acerto': acerto, 'pratoDemais': 'Este prato tem fruta a mais.', 'pratoFalta': 'Este prato ainda precisa de fruta.', 'pistas': []}

# ---------- Missões ----------
def M(titulo, instrucao, acerto, tipo, passos, gente, coisas=(), larg=480, heroi=None, hora=None, chuva=False):
    fundo = {'tipo': tipo, **({'hora': hora} if hora else {}), **({'chuva': True} if chuva else {})}
    return {'mecanica': 'missao', 'titulo': titulo, 'dados': {'fundo': fundo, 'larg': larg, **({'heroi': heroi} if heroi else {}), 'gente': list(gente), 'coisas': list(coisas), 'passos': [p for p in passos if p]}, 'instrucao': instrucao, 'acerto': acerto, 'pistas': []}
def quem(q, x, **k): return {'quem': q, 'x': x, **k}
def coisa(id_, fig, x, y=-18, tam=46, **k): return {'k': 'fig', 'id': id_, 'fig': fig, 'x': x, 'y': y, 'tam': tam, **k}
def tocar(alvo, fala, **k): return {'t': 'tocar', 'alvo': alvo, 'fala': fala, **k}
FELIZ = {'humor': 'feliz', 'acao': None}
def escolha(fala, *opcoes, h=True, **k):
    cs = [carta(o, h) for o in opcoes]
    return {'t': 'escolher', 'fala': fala, 'opcoes': [limpa(c) for c in cs], 'certa': 0, 'falas': [fala_da(c) for c in cs], **k}
def auto(*faz, fala=None): return {'t': 'cena', **({'fala': fala} if fala else {}), 'faz': [list(x) for x in faz]}
def respirar(vezes, fala=BALAO): return {'t': 'respirar', 'fala': fala, 'falaPuxa': PUXA, 'falaSolta': SOLTA, 'vezes': vezes}

def arvore(titulo, instrucao, dono, fig, n, acerto, vento=(), secos=(), antes=(), de_volta=True, heroi_leva=None, entrega=ENTREGUE, tam=54):
    """Subir na árvore para buscar (ou devolver) alguma coisa."""
    x = 268; lado = 1 if (n - 1) % 2 else -1
    alto = coisa('preso', fig, x + lado * 78, -132 - (n - 1) * 60 - 34, tam, sombra=False)
    subir = {'t': 'subir', 'arvore': 'arvore', 'objeto': 'preso', 'fala': SUBIR, **({'falaSeco': SECO} if secos else {}), **({'vento': list(vento), 'falaVento': VENTO, 'falaPassou': VENTO_PASSOU} if vento else {}), **({'deixa': True} if heroi_leva else {})}
    fim = [tocar(dono, entrega, da=fig, reage={'humor': 'feliz'})] if de_volta else [auto([dono, 'feliz', 'celebrar'])]
    return M(titulo, instrucao, acerto, 'praca', [*antes, subir, *fim],
             [quem('seu-valentim', 196, dir=1, acao='oferecer'), quem(dono, 420, humor='triste', acao='triste')],
             [{'k': 'arvore', 'id': 'arvore', 'x': x, 'n': n, 'secos': list(secos)}, alto], 540, {'item': heroi_leva, 'acao': 'oferecer'} if heroi_leva else None)

def travessia(titulo, instrucao, tipo, n, acerto, la, depois, balanca=(), faltam=(), leva=None, hora=None, bichos=(), larg_passo=None):
    """Atravessar o riacho (pedras) ou a ponte (tábuas). la(x): quem está do outro lado."""
    a = 168; b = a + n * (larg_passo or (74 if tipo == 'pedras' else 66)); longe = b + 150
    passo = {'t': 'travessia', 'vao': 'vao', 'fala': PULAR if tipo == 'pedras' else PISAR, **({'balanca': list(balanca), 'falaBalanca': BALANCOU, 'falaPassou': PAROU} if balanca else {})}
    return M(titulo, instrucao, acerto, 'mata', [passo, *depois], la(longe), [{'k': 'vao', 'id': 'vao', 'a': a, 'b': b, 'n': n, 'tipo': tipo, 'faltam': list(faltam)}, *[x(longe) for x in bichos]],
             b + 250, {'x': 84, **({'item': leva, 'acao': 'oferecer'} if leva else {})}, hora)

def escuro(titulo, instrucao, tipo, achar, larg, raio, acerto, depois=(), gente=(), hora=None, coisas=()):
    fora = tipo in ('gruta', 'mata')
    return M(titulo, instrucao, acerto, tipo, [{'t': 'lanterna', 'achar': 'alvo', 'raio': raio, 'fala': PROCURAR, **({'acompanha': AO_LADO} if fora else {})}, *depois], [*([quem(AO_LADO, 34, dir=1)] if fora else []), *gente], [*([achar] if achar else []), *coisas], larg, {'x': 116 if fora else 90}, hora)
def bicho(fig, x, tam=72, **k): return {'k': 'bicho', 'id': 'alvo', 'fig': fig, 'x': x, 'tam': tam, 'triste': True, **k}

AGUA, PANO, CURATIVO = ('bacia', 'água para lavar'), ('pano', 'pano limpo para secar'), ('curativo', 'curativo')
def cuidar(titulo, instrucao, ferido, acerto, tres=False, antes=(), extra=None, tipo='praca', coisas=(), outros=(), fala=None):
    """Lavar, secar e pôr o curativo; depois, ajudar a levantar."""
    itens = [{'fig': AGUA[0], 'fala': AGUA[1], 'efeito': {'machucado': 'limpo', 'lagrima': False, 'humor': 'normal'}}]
    if tres: itens.append({'fig': PANO[0], 'fala': PANO[1], 'efeito': {'humor': 'normal'}})
    itens.append({'fig': CURATIVO[0], 'fala': CURATIVO[1], 'efeito': {'machucado': 'curativo', 'humor': 'feliz'}})
    if extra: itens.append({'fig': extra[0], 'fala': extra[1]})
    ordem = {2: [1, 0], 3: [1, 2, 0], 4: [2, 3, 0, 1]}[len(itens)]
    return M(titulo, instrucao, acerto, tipo, [*antes, {'t': 'usar', 'em': ferido, 'itens': itens, 'ordem': ordem, 'fala': fala or (CUIDAR3 if tres else CUIDAR2), 'dica': AINDA_NAO}, tocar(ferido, LEVANTAR, faz='oferecer', reage=FELIZ)],
             [quem(ferido, 330, acao='sentarChao', machucado='sim', humor='triste', lagrima=True), *outros], coisas)

def recolher(titulo, instrucao, dono, fig, n, fala, acerto, genero='f', tipo='praca', figs=None):
    muitos = n > 4; fim = 130 if muitos else 0   # separados o bastante para o dedo não pegar o vizinho
    lugares = [(122, -4), (162, 40), (202, -4), (242, 40), (282, -4), (322, 40), (362, -4), (402, 40)] if muitos else [(112, 30), (184, -2), (252, 34), (300, -4)]
    return M(titulo, instrucao, acerto, tipo, [{'t': 'recolher', 'para': 'cesto', 'itens': [[(figs or [fig] * n)[i], *lugares[i]] for i in range(n)], 'fala': fala, 'genero': genero}, auto([dono, 'feliz'])],
             [quem(dono, 432 + fim, humor='triste', acao='triste')], [coisa('cesto', 'cesto', 362 + fim, -26, 70)], 480 + fim, {'x': 50})

def dar_lugar(titulo, instrucao, de_pe, acerto, tipo='barco', antes=(), outros=(), fala=LUGAR):
    com = {'com': ['bengala']} if de_pe in ('vovo-rosa', 'seu-joao') else {}
    return M(titulo, instrucao, acerto, tipo, [*antes, tocar(de_pe, fala, longe=True, parado=True), auto(['heroi', 'levantar'], ['heroi', '&andar', 236], [de_pe, 'espera', 260], [de_pe, 'muda', {'com': []}], [de_pe, 'sentar', 126], ['heroi', 'muda', {'dir': -1}], [de_pe, 'feliz', 'sentar'])],
             [quem(de_pe, 384, humor='triste', **com), *outros], [{'k': 'banco', 'id': 'banco', 'x': 92 if outros else 120, 'l': 210 if outros else 170}], heroi={'x': 126, 'vista': 'frente', 'acao': 'sentar', 'y': -13, 'fixo': True})

def junto(com, ate, passos, **k): return {'t': 'junto', 'com': com, 'ate': ate, 'passos': passos, 'fala': k.pop('fala', PASSO), 'falaEspere': ESPERE, **k}

def nivel1():
    return [
        # 1. Boas maneiras
        [M('Bom dia, pessoal!', 'É de manhã. Vamos dar bom dia para as pessoas?', 'Isso! Um bom dia alegra as pessoas.', 'praca', [
            tocar('dona-cida', 'Toque na Dona Cida.', falaAcao='Bom dia, Dona Cida!', diz=['sol'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'}),
            tocar('seu-joao', 'Agora toque no Seu João.', falaAcao='Bom dia, Seu João!', diz=['sol'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'}),
            tocar('nina', 'Falta a Nina.', falaAcao='Bom dia, Nina!', diz=['sol'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'})],
            [quem('dona-cida', 240), quem('seu-joao', 420), quem('nina', 590)], larg=680),
         C('Encontrei o Seu João', 'Você encontrou o Seu João de manhã. O que você faz?', ['bom-dia', 'passar-correndo'], 'Isso! Dar bom dia é um carinho.'),
         M('Ganhei um presente!', 'O Seu João tem um presente para você.', 'Isso! Quem ganha um presente agradece.', 'praca', [
            tocar('seu-joao', 'Toque nele para receber.', recebe='presente'), escolha('Você ganhou um presente. O que você faz?', 'obrigado', 'dar-as-costas')],
            [quem('seu-joao', 320, item='presente', acao='oferecer', humor='contente')]),
         C('A palavra gentil', 'Você quer suco. Como é que se pede?', ['por-favor', 'mandar'], 'Isso! Por favor é uma palavra gentil.'),
         M('Com licença!', 'A Lia e o Tio Beto estão conversando no caminho.', 'Isso! Pedir licença é respeitar as pessoas.', 'rua', [
            tocar('lia', 'Toque neles para pedir licença.', falaAcao='Com licença!', faz='saudar', dist=86, reage={'humor': 'contente'}),
            auto(['lia', '&muda', {'x': 216, 'y': -22}], ['tio-beto', 'muda', {'x': 326, 'y': -22}]), {'t': 'ir', 'x': 440, 'fala': 'Agora pode passar.'}],
            [quem('lia', 236, dir=1, acao='oferecer'), quem('tio-beto', 312)], [coisa('bola', 'bola', 500, -12, 40)], 560),
         S('É gentil ou não é?', 'O que é gentil? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'GENTIL', 'é gentil'), ('nao', 'NÃO É', 'não é gentil'), 'Isso! Você sabe o que é gentil.', ['bom-dia', 'por-favor'], ['empurrar', 'mandar']),
         M('A vez de cada um', 'A Nina e o Rafa chegaram primeiro no escorregador.', 'Isso! Cada um teve a sua vez.', 'praca', [
            {'t': 'fila', 'modo': 'escorregar', 'destino': 'escorregador', 'amigos': ['nina', 'rafa'], 'fala': PRIMEIRO, 'falaCedo': CEDO, 'falaVez': SUA_VEZ}],
            [quem('nina', 240, dir=1), quem('rafa', 172, dir=1)], [{'k': 'sprite', 'id': 'escorregador', 'fig': 'escorregador', 'x': 392, 'y': 6, 'e': 1.5, 'meio': -70}], 640, {'x': 100}),
         C('A casca da banana', 'Você comeu a banana. Onde vai a casca?', ['lixo-no-lixo', 'lixo-no-chao'], 'Isso! Lugar de lixo é no lixo.'),
         arvore('A bola da Bel', 'A bola da Bel ficou presa na árvore. Vamos buscar?', 'bel', 'bola', 3, 'Isso! Você teve coragem e ajudou a Bel.'),
         O('Hora do almoço', 'Hora de comer! O que vem primeiro? Toque na ordem.', ['lavar-maos', 'comer-bem', 'lixo-no-lixo'], [1, 2, 0], 'Isso! Lavar as mãos, comer e jogar o lixo no lixo.')],
        # 2. Respeito aos mais velhos
        [dar_lugar('O lugar da vovó', 'O barco está cheio, e a Vovó Rosa ficou de pé.', 'vovo-rosa', 'Isso! Você deu o lugar para a Vovó Rosa.'),
         C('De pé no barco', 'A Vovó Rosa entrou no barco, e não tem lugar. O que você faz?', ['dar-o-lugar', 'ficar-sentado'], 'Isso! Os mais velhos primeiro.'),
         M('Junto com a vovó', 'A Vovó Rosa vai atravessar a rua. Vá com ela.', 'Isso! Quem ama anda no passo do outro.', 'rua', [junto('vovo-rosa', 470, 3)],
            [quem('vovo-rosa', 150, dir=1, com=['bengala'])], larg=560, heroi={'x': 60}),
         C('O caminho do Seu João', 'O Seu João anda devagar, com a bengala. O que você faz?', ['dar-passagem', 'zombar-vovo'], 'Isso! Deixe o Seu João passar com calma.'),
         M('Sacolas pesadas', 'A Dona Amora está carregando muito peso.', 'Isso! Ajudar com o peso é um jeito de cuidar.', 'rua', [
            tocar('dona-amora', 'Toque nela para ajudar com as sacolas.', recebe='sacolas'), {'t': 'ir', 'alvo': 'porta', 'dist': 60, 'fica': 'carregar', 'fala': 'Agora leve as sacolas até a porta.'}, auto(['porta', 'muda', {'aberta': 1}], ['dona-amora', 'andar', 420], ['dona-amora', 'feliz'])],
            [quem('dona-amora', 190, acao='carregar', item='sacolas', humor='triste')], [{'k': 'porta', 'id': 'porta', 'x': 520, 'placa': 'flor'}], 660),
         S('Respeitar os mais velhos', 'O que é respeitar os mais velhos? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'RESPEITA', 'respeita'), ('nao', 'NÃO', 'não respeita'), 'Isso! Respeitar os mais velhos é honra.', ['dar-o-lugar', 'levar-sacolas'], ['zombar-vovo', 'passar-correndo']),
         recolher('As maçãs da vovó', 'A sacola da Vovó Rosa rasgou, e as maçãs caíram.', 'vovo-rosa', 'maca', 3, 'Toque nas maçãs para pôr no cesto.', 'Isso! Você recolheu as maçãs para a vovó.'),
         C('Uma história do vovô', 'O Seu João está contando uma história. O que você faz?', ['ouvir', 'zombar-vovo'], 'Isso! Quem ouve aprende muito.'),
         travessia('Os óculos da vovó', 'A Vovó Rosa está do outro lado da ponte e esqueceu os óculos.', 'tabuas', 3, 'Isso! Você teve coragem para ajudar a vovó.', lambda x: [quem('vovo-rosa', x, humor='triste')], [tocar('vovo-rosa', ENTREGUE, da='oculos', reage={'humor': 'feliz'})], leva='oculos'),
         O('Escute e faça na ordem', 'Escute: primeiro leve as sacolas. Depois ande junto. No fim, dê uma flor.', ['levar-sacolas', 'dar-o-braco', 'flor'], [2, 0, 1], 'Isso! Você ouviu com atenção.', True)],
        # 3. Ajudar
        [cuidar('O joelho do Caio', 'O Caio caiu e machucou o joelho.', 'caio', 'Isso! Você parou para ajudar o Caio.'),
         C('O tombo do Tito', 'O Tito caiu do skate. O que você faz?', ['levantar', 'rir-da-queda'], 'Isso! Amigo ajuda a levantar.'),
         M('Água para o Seu Lino', 'O Seu Lino está doente, de cama.', 'Isso! Cuidar de quem está doente é amor.', 'posto', [
            tocar('copo', 'Pegue o copo de água.', pega='copo', dist=60), tocar('seu-lino', 'Agora leve para ele, bem devagar.', da='nada', dist=146, reage={'humor': 'feliz'}, muda={'copo2': {'some': False}})],
            [quem('seu-lino', 376, y=-44, deitado=-1, humor='triste', semSombra=True)], [{'k': 'mesa', 'id': 'mesa', 'x': 110, 'l': 100}, coisa('copo', 'copo_vidro', 110, -84, 44, sombra=False), {'k': 'cama', 'id': 'cama', 'x': 380}, coisa('copo2', 'copo_vidro', 250, -84, 40, sombra=False, some=True)], 520, {'x': 36}),
         C('O lanche do Rafa', 'O Rafa está com fome e esqueceu o lanche. O que você faz?', ['dividir', 'esconder-lanche'], 'Isso! Dividir deixa os dois felizes.'),
         recolher('As tangerinas do Seu João', 'As tangerinas do Seu João rolaram pelo chão.', 'seu-joao', 'tangerina', 4, 'Toque nas tangerinas para pôr no cesto.', 'Isso! Você recolheu quatro tangerinas.'),
         S('Ajuda ou não ajuda?', 'O que ajuda o amigo? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'AJUDA', 'ajuda'), ('nao', 'NÃO AJUDA', 'não ajuda'), 'Isso! Você sabe como ajudar.', ['curativo', 'dividir'], ['passar-reto', 'rir-da-queda']),
         M('Vem brincar!', 'O Teo está olhando a brincadeira de longe.', 'Isso! Com mais um amigo, a brincadeira fica melhor.', 'praca', [
            tocar('teo', 'Toque no Teo para chamar.', falaAcao='Vem brincar com a gente!', diz=['bola'], reage={'humor': 'feliz'}), auto(['bola', 'voar', [300, -46, 700, 60]], ['bola', 'voar', [176, -40, 800, 70]], ['bola', 'voar', [300, -46, 800, 70]])],
            [quem('teo', 330, humor='triste'), quem('duda', 110, dir=1)], [coisa('bola', 'bola', 150, -14, 36)], heroi={'x': 40}),
         C('O amigo menor', 'Um amigo menor quer brincar. O que você faz?', ['emprestar', 'tomar-brinquedo'], 'Isso! Emprestar faz o amigo sorrir.'),
         travessia('Do outro lado do riacho', 'A Duda está triste, do outro lado do riacho.', 'pedras', 3, 'Isso! Você foi com coragem para dar um abraço.', lambda x: [quem('duda', x, humor='triste', acao='triste', lagrima=True)], [tocar('duda', 'Dê um abraço nela.', faz='abracar', dist=44, reage={'humor': 'feliz', 'acao': 'abracar'})]),
         R('São quatro frutas para dois amigos. Reparta para os dois ganharem igual.', 2, 2, 'Isso! Duas para cada um.')],
        # 4. Coragem
        [arvore('A pipa do Caio', 'A pipa do Caio ficou presa lá no alto. Vamos buscar?', 'caio', 'pipa', 3, 'Isso! Você teve coragem e ajudou o Caio.'),
         C('Deu um medinho', 'Deu um medinho. O que ajuda?', ['respirar-fundo', 'esconder'], 'Isso! Respirar fundo ajuda o medo a diminuir.'),
         escuro('O cachorrinho na gruta', 'O cachorrinho do Gui entrou na gruta escura. O Seu Valentim vai com você.', 'gruta', bicho('cachorro', 500), 620, 175, 'Isso! Estava escuro, e você teve coragem.'),
         C('O quarto escuro', 'O quarto está escuro. O que você faz?', ['lanterna', 'fugir-correndo'], 'Isso! Com a luz, a gente vê que está tudo bem.'),
         M('O dia da vacina', 'Hoje é dia de vacina. Dá um medinho, mas ela protege você.', 'Isso! Você sentiu medo e foi mesmo assim. Isso é coragem.', 'posto', [
            respirar(2), tocar('doutora-ana', 'Agora vá até a Doutora Ana. É rapidinho.', faz='oferecer', muda={'heroi': {'item': 'curativo'}}, reage={'humor': 'feliz'})], [quem('doutora-ana', 360, humor='contente')], heroi={'x': 130}),
         S('É coragem ou não é?', 'O que é coragem? Leve cada cartão para o lugar certo.', ('escudo', 'CORAGEM', 'é coragem'), ('nao', 'NÃO É', 'não é coragem'), 'Isso! Coragem é fazer o bem com cuidado.', ['vacina', 'respirar-fundo'], ['bater-no-amigo', 'subir-sozinho']),
         M('Primeiro dia na escola', 'É o primeiro dia na escola. O coração bate forte!', 'Isso! Você entrou com coragem.', 'escola', [
            respirar(2), tocar('dona-cida', 'Agora dê bom dia para a professora.', falaAcao='Bom dia, Dona Cida!', diz=['sol'], faz='saudar', reage={'humor': 'feliz', 'acao': 'saudar'})], [quem('dona-cida', 360, humor='contente'), quem('malu', 440, humor='contente')], heroi={'x': 110}),
         C('O jeito certo de subir', 'O brinquedo ficou preso na árvore. Qual é o jeito certo?', ['com-adulto', 'subir-sozinho'], 'Isso! Coragem também é pedir ajuda.'),
         travessia('A ponte que balança', 'O Caio está do outro lado. A ponte balança um pouquinho. Vamos com coragem?', 'tabuas', 3, 'Isso! A ponte balançou, e você não desistiu.', lambda x: [quem('caio', x, humor='contente', acao='saudar')], [tocar('caio', 'Toque no Caio. Vocês conseguiram!', faz='abracar', dist=44, reage={'humor': 'feliz', 'acao': 'abracar'})], balanca=[1]),
         O('Antes de subir', 'Escute: primeiro respire fundo. Depois peça ajuda. No fim, suba com um adulto por perto.', ['respirar-fundo', 'pedir-ajuda', 'com-adulto'], [1, 2, 0], 'Isso! Respirar, pedir ajuda e subir com cuidado.', True)],
        # 5. Verdade e honra
        [M('O vaso quebrado', 'O vaso da Dona Amora caiu e quebrou sem querer.', 'Isso! Contar a verdade é ter coragem.', 'casa', [
            tocar('dona-amora', 'Vá até a Dona Amora e conte a verdade.', faz='maoNoPeito', falaAcao='Fui eu. Foi sem querer.', diz=['cacos'], reage={'humor': 'feliz', 'acao': 'oferecer'}), tocar('dona-amora', 'Ela ficou contente com a verdade. Dê um abraço nela.', faz='abracar', dist=46, reage={'humor': 'feliz', 'acao': 'abracar'})],
            [quem('dona-amora', 380, humor='surpresa')], [coisa('cacos', 'cacos', 190, 4, 76)]),
         C('O vaso caiu', 'Você derrubou o vaso sem querer. O que você faz?', ['contar-verdade', 'culpar-o-gato'], 'Isso! Falar a verdade é ter honra.'),
         M('De quem é a boneca?', 'Você achou uma boneca no chão.', 'Isso! O que é do outro a gente devolve.', 'praca', [
            tocar('boneca', 'Toque na boneca para pegar.', pega='boneca', dist=44), tocar('nina', 'A Nina está procurando a boneca. Devolva para ela.', da='boneca', reage={'humor': 'feliz'})], [quem('nina', 400, humor='triste', acao='triste')], [coisa('boneca', 'boneca', 190, -12, 56)]),
         C('A bolsa perdida', 'Você achou uma bolsa na rua. O que você faz?', ['devolver-bolsa', 'ficar-com-bolsa'], 'Isso! A bolsa tem dona.'),
         cuidar('Promessa é promessa', 'Você prometeu ajudar o Tito, e ele caiu do skate.', 'tito', 'Isso! Quem promete, cumpre.', coisas=[coisa('skate', 'skate', 420, -8, 52, giro=.4)]),
         S('É honesto ou não é?', 'O que é honesto? Leve cada cartão para o lugar certo.', ('sim', 'HONESTO', 'é honesto'), ('nao', 'NÃO É', 'não é honesto'), 'Isso! Quem é honesto fala a verdade.', ['contar-verdade', 'devolver-bolsa'], ['culpar-o-gato', 'esconder-cacos']),
         escuro('O ursinho da Bel', 'O ursinho da Bel sumiu no quarto escuro.', 'quarto', coisa('alvo', 'urso_pelucia', 470, -22, 54), 580, 170, 'Isso! Você achou o ursinho e devolveu para a Bel.', [tocar('bel', ENTREGUE, da='urso_pelucia', reage={'humor': 'feliz'})], [quem('bel', 200, humor='medo', acao='pedir')]),
         C('A brincadeira acabou', 'A brincadeira acabou. O que você faz?', ['guardar-brinquedos', 'deixar-baguncado'], 'Isso! Quem brincou também guarda.'),
         M('O biscoito sem pedir', 'Você pegou um biscoito sem pedir. Contar a verdade dá medo.', 'Isso! A verdade deixa o coração leve.', 'casa', [
            respirar(2), tocar('dona-amora', 'Agora conte para a Dona Amora.', faz='maoNoPeito', falaAcao='Eu peguei sem pedir. Desculpe.', diz=['biscoito'], reage={'humor': 'feliz'})], [quem('dona-amora', 360)], [{'k': 'mesa', 'id': 'mesa', 'x': 440, 'l': 90}, coisa('pote', 'biscoito', 440, -82, 38, sombra=False)], 500, {'x': 120, 'item': 'biscoito'}),
         O('Quebrou sem querer', 'Escute: primeiro conte a verdade. Depois peça desculpa. No fim, dê um abraço.', ['contar-verdade', 'desculpa', 'abraco'], [2, 0, 1], 'Isso! Verdade, desculpa e abraço.', True)],
        # 6. Cavalheirismo e proteção
        [M('Um guarda-chuva para dois', 'Está chovendo, e a Malu está se molhando.', 'Isso! Você cuidou da Malu na chuva.', 'praca', [
            {'t': 'ir', 'alvo': 'malu', 'dist': 52, 'fica': 'erguer', 'fala': 'Leve o guarda-chuva até ela.'}, junto('malu', 520, 3, acao='erguer', item='guarda-chuva-grande', fala=PASSO, vel=90, fica=True)],
            [quem('malu', 250, humor='triste', acao='triste')], larg=620, heroi={'x': 70, 'item': 'guarda-chuva-grande', 'acao': 'erguer'}, chuva=True),
         C('Começou a chover', 'Começou a chover. O que você faz?', ['guarda-chuva', 'so-para-mim'], 'Isso! No guarda-chuva cabem dois.'),
         M('A porta da padaria', 'A Lia está com as mãos ocupadas.', 'Isso! Segurar a porta é gentileza.', 'rua', [
            tocar('porta', 'Abra a porta para ela. Toque na porta.', dist=92, muda={'porta': {'aberta': 1}, 'heroi': {'dir': -1}}), auto(['lia-bebe', 'andar', 330], ['lia-bebe', 'feliz', 'carregar'], ['lia-bebe', 'muda', {'vista': 'costas', 'y': -6}], ['lia-bebe', 'some', 1], fala='Agora ela pode entrar.')],
            [quem('lia-bebe', 110, dir=1, acao='carregar', item='sacolas', humor='triste')], [{'k': 'porta', 'id': 'porta', 'x': 310, 'placa': 'bolo'}], 560, {'x': 480, 'dir': -1}),
         C('A Nina está com frio', 'A Nina está com frio. O que você faz?', ['casaco', 'dar-as-costas'], 'Isso! Você cuidou da Nina.'),
         M('O ganso bravo', 'Um ganso bravo não deixa a Bel passar. Ela está com medo.', 'Isso! Você protegeu a Bel com calma e coragem.', 'praca', [
            {'t': 'firme', 'contra': 'ganso', 'protege': 'bel', 'fala': FRENTE, 'falaFirme': FIRME, 'vezes': 3}], [quem('bel', 190, dir=1, humor='medo', acao='pedir')], [{'k': 'ganso', 'id': 'ganso', 'x': 330}], heroi={'x': 70}),
         S('Cuida ou machuca?', 'O que cuida do outro? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'CUIDA', 'cuida'), ('nao', 'MACHUCA', 'machuca'), 'Isso! Quem é forte usa a força para cuidar.', ['segurar-porta', 'casaco'], ['puxar-cabelo', 'empurrar']),
         M('Ao lado da Malu', 'O Bruno está rindo da Malu, e ela ficou triste.', 'Isso! Quem é valente protege com palavras.', 'praca', [
            {'t': 'ir', 'alvo': 'malu', 'x': 330, 'fala': 'Vá ficar ao lado da Malu.'}, tocar('bruno', 'Agora fale com o Bruno, com calma.', longe=True, faz='firme', falaAcao='Pare, por favor. Isso machuca.', reage={'humor': 'triste', 'acao': 'maoNoPeito'}), auto(['malu', '&feliz'], ['bruno', 'espera', 600], fala='O Bruno entendeu e pediu desculpa.')],
            [quem('bruno', 190, dir=1, acao='apontar', humor='feliz'), quem('malu', 400, humor='triste', acao='triste', lagrima=True)], larg=500),
         C('Alguém está zombando', 'Um menino está rindo da Malu. O que você faz?', ['defender', 'zombar-junto'], 'Isso! Proteger é ficar ao lado de quem está triste.'),
         dar_lugar('Um lugar para a Lia', 'A Lia espera um bebê e está de pé.', 'lia-bebe', 'Isso! Agora a Lia e o bebê podem descansar.'),
         O('Cuidar do começo ao fim', 'Escute: primeiro divida o guarda-chuva. Depois segure a porta. No fim, empreste o casaco.', ['guarda-chuva', 'segurar-porta', 'casaco'], [1, 2, 0], 'Isso! Você cuidou do começo ao fim.', True)],
        # 7. Paciência e amor
        [M('Água de coco', 'Tem água de coco, e a fila já começou.', 'Isso! Esperar com calma é ter paciência.', 'praia', [
            {'t': 'fila', 'destino': 'banca', 'amigos': ['caio', 'duda'], 'item': 'coco', 'fala': PRIMEIRO, 'falaCedo': CEDO, 'falaVez': SUA_VEZ}], [quem('caio', 250, dir=1), quem('duda', 180, dir=1), quem('seu-chico', 462)],
            [{'k': 'mesa', 'id': 'banca', 'x': 390, 'l': 110, 'meio': -76}, coisa('coco1', 'coco', 366, -84, 40, sombra=False), coisa('coco2', 'coco', 412, -84, 40, sombra=False)], 620, {'x': 106}),
         C('Tem gente na frente', 'Tem gente na sua frente. O que você faz?', ['esperar-na-fila', 'furar-a-fila'], 'Isso! Cada um tem a sua vez.'),
         cuidar('O machucado da Nina', 'A Nina machucou o joelho e está chorando.', 'nina', 'Isso! Carinho também ajuda a sarar.'),
         C('A vez da Nina', 'A Nina está no escorregador. O que você faz?', ['esperar-a-vez', 'empurrar'], 'Isso! Logo chega a sua vez.'),
         arvore('O ursinho do Gui', 'O ursinho do Gui ficou preso na árvore, e ele está triste.', 'gui', 'urso_pelucia', 3, 'Isso! Você teve coragem e ajudou o Gui.'),
         S('Com amor ou sem amor?', 'O que é feito com amor? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'COM AMOR', 'com amor'), ('nao', 'SEM AMOR', 'sem amor'), 'Isso! Quem ama cuida e espera.', ['abraco', 'esperar-a-vez'], ['bater-no-amigo', 'birra']),
         escuro('O gatinho na noite', 'O gatinho da Vovó Rosa não voltou, e já é noite. O Seu Valentim vai com você.', 'mata', bicho('gato', 500), 620, 175, 'Isso! Quem ama procura até achar.', hora='noite'),
         C('Hoje não tem sorvete', 'Hoje não vai ter sorvete. O que você faz?', ['respirar-fundo', 'birra'], 'Isso! Respirar com calma é melhor do que fazer birra.'),
         travessia('O cachorrinho do Tito', 'O cachorrinho do Tito ficou do outro lado do riacho.', 'pedras', 3, 'Isso! Você foi buscar com coragem e carinho.', lambda x: [], [tocar('alvo', 'Faça carinho nele.', faz='agachar', dist=62, muda={'alvo': {'triste': False, 'pulo': 12}})], bichos=[lambda x: bicho('cachorro', x, 74, dir=-1)]),
         O('A flor cresce devagar', 'A semente precisa de tempo. Toque na ordem, da semente até a flor.', ['semente', 'broto', 'girassol'], [1, 2, 0], 'Isso! Quem tem paciência vê a flor nascer.')],
    ]


def na_cama(titulo, instrucao, doente, acerto, passos, tipo='posto', outros=(), coisas=(), larg=520, heroi=None):
    """Alguém de cama; a mesa com o copo de água fica do lado de quem joga."""
    return M(titulo, instrucao, acerto, tipo, passos, [quem(doente, 376, y=-44, deitado=-1, humor='triste', semSombra=True), *outros],
             [{'k': 'mesa', 'id': 'mesa', 'x': 110, 'l': 100}, coisa('copo', 'copo_vidro', 110, -84, 44, sombra=False), {'k': 'cama', 'id': 'cama', 'x': 380}, coisa('copo2', 'copo_vidro', 250, -84, 40, sombra=False, some=True), *coisas], larg, heroi or {'x': 36})
def levar_agua(doente): return [tocar('copo', 'Pegue o copo de água.', pega='copo', dist=60), tocar(doente, 'Agora leve até a cama, bem devagar.', da='nada', dist=146, reage={'humor': 'feliz'}, muda={'copo2': {'some': False}})]
def escorregador(titulo, instrucao, acerto, amigos, antes=(), outros=(), lugares=None):
    lug = lugares or [(a, 240 - 62 * i) for i, a in enumerate(amigos)]
    return M(titulo, instrucao, acerto, 'praca', [*antes, {'t': 'fila', 'modo': 'escorregar', 'destino': 'escorregador', 'amigos': amigos, 'fala': PRIMEIRO, 'falaCedo': CEDO, 'falaVez': SUA_VEZ}], [*[quem(a, x, dir=1) for a, x in lug], *outros],
             [{'k': 'sprite', 'id': 'escorregador', 'fig': 'escorregador', 'x': 392, 'y': 6, 'e': 1.5, 'meio': -70}], 640, {'x': 240 - 62 * len(amigos) - 10})
def banca(titulo, instrucao, acerto, tipo, fig, dono, amigos, antes=(), heroi=None, lugares=None):
    lug = lugares or [(a, 262 - 64 * i) for i, a in enumerate(amigos)]
    return M(titulo, instrucao, acerto, tipo, [*antes, {'t': 'fila', 'destino': 'banca', 'amigos': amigos, 'item': fig, 'fala': PRIMEIRO, 'falaCedo': CEDO, 'falaVez': SUA_VEZ}], [*[quem(a, x, dir=1, **({'com': ['bengala']} if a == 'vovo-rosa' else {})) for a, x in lug], quem(dono, 472)],
             [{'k': 'mesa', 'id': 'banca', 'x': 400, 'l': 110, 'meio': -76}, coisa('pronto1', fig, 376, -84, 40, sombra=False), coisa('pronto2', fig, 422, -84, 40, sombra=False)], 640, {'x': heroi if heroi is not None else 262 - 64 * len(amigos) - 10})
def entrar(alguem, x=330):
    """Alguém passa pela porta aberta e some lá dentro."""
    return [[alguem, 'andar', x], [alguem, 'feliz'], [alguem, 'muda', {'vista': 'costas', 'y': -6}], [alguem, 'some', 1]]
def jogo_de_bola(*pontos): return [['bola', 'voar', [x, y, 800, alto]] for x, y, alto in pontos]

def nivel2():
    return [
        # 1. Boas maneiras
        [M('Boa noite!', 'Já é noite na praça. Vamos cumprimentar as pessoas?', 'Isso! De noite, a gente diz: boa noite.', 'praca', [
            escolha('A lua já apareceu. O que a gente diz agora?', 'boa-noite', 'bom-dia', 'boa-tarde'),
            tocar('dona-cida', 'Toque na Dona Cida.', falaAcao='Boa noite, Dona Cida!', diz=['lua'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'}),
            tocar('tio-beto', 'Agora toque no Tio Beto.', falaAcao='Boa noite, Tio Beto!', diz=['lua'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'})],
            [quem('dona-cida', 260), quem('tio-beto', 440)], larg=560, hora='noite'),
         C('Depois da ajuda', 'A Tia Bia ajudou você. O que você faz?', [('obrigado', 'agradecer'), 'dar-as-costas', 'interromper'], 'Isso! Agradecer mostra carinho.'),
         M('O suco da Dona Amora', 'Está calor, e a Dona Amora fez suco.', 'Isso! Você pediu com gentileza e agradeceu.', 'casa', [
            escolha('Você quer suco. Como você pede?', 'por-favor', 'mandar', 'birra'), tocar('dona-amora', 'Muito bem! Toque nela para receber.', recebe='suco'),
            tocar('dona-amora', 'Agora falta agradecer. Toque nela.', faz='saudar', falaAcao='Agradeço pelo suco, Dona Amora!', reage={'humor': 'feliz'})],
            [quem('dona-amora', 340, item='suco')], [{'k': 'mesa', 'id': 'mesa', 'x': 430, 'l': 90}, coisa('jarra', 'suco', 430, -84, 42, sombra=False)], 520),
         C('A conversa dos adultos', 'A Dona Cida está conversando, e você quer falar com ela. O que você faz?', [('ouvir', 'esperar e ouvir'), 'interromper', 'birra'], 'Isso! Espere a pausa e depois fale.'),
         M('Toc, toc, toc!', 'Você chegou na casa do Seu Chico.', 'Isso! Bater na porta antes de entrar é respeito.', 'rua', [
            tocar('porta', 'Bata na porta antes de entrar. Toque nela.', faz='oferecer', falaAcao='Toc, toc, toc. Posso entrar?', dist=70), auto(['porta', 'muda', {'aberta': 1}], ['seu-chico', 'aparece', 1], ['seu-chico', 'feliz']),
            tocar('seu-chico', 'Ele abriu a porta. Dê boa tarde.', falaAcao='Boa tarde, Seu Chico!', diz=['sol'], faz='saudar', dist=86, reage={'acao': 'saudar', 'humor': 'feliz'})],
            [quem('seu-chico', 330, y=-4, some=True)], [{'k': 'porta', 'id': 'porta', 'x': 330, 'placa': 'coco'}], 520),
         S('Boas maneiras', 'O que é gentil? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'GENTIL', 'é gentil'), ('nao', 'NÃO É', 'não é gentil'), 'Isso! Você conhece as boas maneiras.', ['bater-porta', 'pedir-licenca', 'levantar-mao'], ['interromper', 'empurrar', 'boca-cheia']),
         escorregador('Três na sua frente', 'A Nina, o Rafa e o Caio chegaram primeiro no escorregador.', 'Isso! Quem espera a vez é bom amigo.', ['nina', 'rafa', 'caio']),
         C('Esbarrei sem querer', 'Você esbarrou na Malu sem querer. O que você faz?', ['desculpa', 'dar-as-costas', 'empurrar'], 'Isso! Pedir desculpa faz bem para os dois.'),
         arvore('O chapéu da Vovó Rosa', 'O vento levou o chapéu da Vovó Rosa para o alto da árvore.', 'vovo-rosa', 'chapeu', 4, 'Isso! Você teve coragem e ajudou a Vovó Rosa.', vento=(1,)),
         O('Na casa do amigo', 'Você chegou na casa de um amigo. O que vem primeiro? Toque na ordem.', [('bater-porta', 'bater na porta'), ('bom-dia', 'dar bom dia'), ('ouvir', 'conversar com atenção')], [1, 2, 0], 'Isso! Bater, dar bom dia e conversar.')],
        # 2. Respeito aos mais velhos
        [dar_lugar('O lugar do Seu João', 'O Seu João entrou no barco com a bengala, e não tem lugar.', 'seu-joao', 'Isso! Dar o lugar é um jeito de honrar.'),
         C('O vovô na fila', 'O Seu João chegou na fila do almoço. O que você faz?', [('dar-passagem', 'deixar ele passar primeiro'), 'passar-correndo', 'furar-a-fila'], 'Isso! Honrar os mais velhos é bonito.'),
         M('Devagar com o vovô', 'O Seu João vai atravessar a rua. Vá com ele.', 'Isso! Você andou no passo do Seu João.', 'rua', [junto('seu-joao', 560, 4, fala=PASSO_M)], [quem('seu-joao', 150, dir=1, com=['bengala'])], larg=660, heroi={'x': 60}),
         C('Peso demais', 'A Vovó Rosa está cansada de carregar peso. O que você faz?', ['levar-sacolas', 'so-olhar', 'ficar-sentado'], 'Isso! Ofereça a sua ajuda.'),
         M('As compras do Seu Chico', 'O Seu Chico está levando muita coisa para casa.', 'Isso! Você usou a sua força para ajudar.', 'rua', [
            tocar('seu-chico', 'Toque nele para ajudar com as sacolas.', recebe='sacolas'), {'t': 'ir', 'alvo': 'porta', 'dist': 60, 'fica': 'carregar', 'fala': 'Agora leve as sacolas até a porta.'},
            auto(['seu-chico', 'andar', 430], ['porta', 'muda', {'aberta': 1}], ['seu-chico', 'feliz']), tocar('seu-chico', ENTREGUE, da='sacolas', reage={'humor': 'feliz', 'acao': 'carregar'})],
            [quem('seu-chico', 190, acao='carregar', item='sacolas', humor='triste')], [{'k': 'porta', 'id': 'porta', 'x': 540, 'placa': 'coco'}], 700),
         S('Honrar os mais velhos', 'O que é respeitar os mais velhos? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'RESPEITA', 'respeita'), ('nao', 'NÃO', 'não respeita'), 'Isso! Honrar é tratar com muito respeito.', ['dar-passagem', 'ouvir', 'dar-o-braco'], ['zombar-vovo', 'passar-correndo', 'ficar-sentado']),
         recolher('As peras da Dona Amora', 'O cesto da Dona Amora virou, e as peras rolaram.', 'dona-amora', 'pera', 5, 'Toque nas peras para pôr no cesto.', 'Isso! Você recolheu cinco peras.'),
         C('O vovô fala devagar', 'O Seu João fala bem devagar. O que você faz?', [('ouvir', 'ouvir com paciência'), 'interromper', 'dar-as-costas'], 'Isso! Ouvir com paciência é respeito.'),
         travessia('O livro do Seu João', 'O Seu João está do outro lado da ponte e esqueceu o livro.', 'tabuas', 4, 'Isso! A ponte balançou, e você continuou com calma.', lambda x: [quem('seu-joao', x, humor='triste')], [tocar('seu-joao', ENTREGUE, da='livro', reage={'humor': 'feliz'})], balanca=(2,), leva='livro'),
         O('Um dia com a vovó', 'Escute: primeiro dê bom dia. Depois leve as sacolas. No fim, dê o seu lugar para a vovó.', ['bom-dia', 'levar-sacolas', 'dar-o-lugar'], [2, 0, 1], 'Isso! Você ouviu com atenção.', True)],
        # 3. Ajudar
        [cuidar('O Tio Beto na estrada', 'O Tio Beto caiu na estrada e se machucou.', 'tio-beto', 'Isso! Você parou e cuidou de quem precisava.', True, tipo='mata', antes=[
            auto(['bruno', '&andar', 660], ['rafa', 'andar', 620], ['rafa', '&some', 1], ['bruno', 'some', 1], fala='Duas crianças passaram correndo e não pararam.'), escolha(O_QUE_FAZ, 'curativo', 'passar-reto', 'so-olhar', foco='tio-beto')],
            outros=[quem('bruno', 190, dir=1), quem('rafa', 130, dir=1)]),
         C('A Duda está com febre', 'A Duda está com febre. O que ajuda?', ['levar-agua', 'fazer-barulho', 'tomar-brinquedo'], 'Isso! Quem está doente precisa de carinho e descanso.'),
         na_cama('Visita para a Duda', 'A Duda está de cama. Leve um carinho para ela.', 'duda', 'Isso! A sua visita alegrou a Duda.', [
            {'t': 'usar', 'em': 'duda', 'livre': True, 'dist': 150, 'itens': [{'fig': 'copo_vidro', 'fala': 'água fresca', 'efeito': {'humor': 'normal'}}, {'fig': 'livro', 'fala': 'uma história', 'efeito': {'humor': 'contente'}}, {'fig': 'flor', 'fala': 'uma flor', 'efeito': {'humor': 'feliz'}}], 'ordem': [1, 0, 2], 'fala': 'Toque no que você quer levar. Vamos levar tudo!'}]),
         C('O tênis do Gui', 'O Gui não consegue calçar o tênis. O que você faz?', ['ajudar-pequeno', 'rir-da-queda', 'so-olhar'], 'Isso! Quem é maior ajuda quem é menor.'),
         recolher('Os lápis da Dona Cida', 'A caixa de lápis da Dona Cida caiu no chão.', 'dona-cida', 'lapis_cor', 6, 'Toque nos lápis para pôr no cesto.', 'Isso! Você recolheu seis lápis.', 'm', 'escola'),
         S('O que ajuda o amigo?', 'O que ajuda o amigo? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'AJUDA', 'ajuda'), ('nao', 'NÃO AJUDA', 'não ajuda'), 'Isso! Ajudar é um jeito de amar.', ['levantar', 'levar-agua', 'emprestar'], ['rir-da-queda', 'fazer-barulho', 'esconder-lanche']),
         M('O lanche do Rafa', 'O Rafa esqueceu o lanche em casa.', 'Isso! Dividido, o lanche fica mais gostoso.', 'escola', [
            tocar('rafa', 'Toque nele para dividir o seu lanche.', da='sanduiche', muda={'heroi': {'item': 'sanduiche', 'acao': 'oferecer'}}, reage={'humor': 'feliz'}), auto(['rafa', '&gesto', 'boca'], ['heroi', 'gesto', 'boca'])], [quem('rafa', 320, humor='triste', acao='triste')], heroi={'x': 90, 'item': 'sanduiche', 'acao': 'oferecer'}),
         C('O Teo quer passar', 'O Teo vem na cadeira de rodas. O que você faz?', ['abrir-caminho', 'so-olhar', 'passar-correndo'], 'Isso! Abrir caminho é cuidar.'),
         travessia('A Malu caiu', 'A Malu caiu do outro lado do riacho.', 'pedras', 4, 'Isso! Você foi até lá para ajudar a Malu.', lambda x: [quem('malu', x, humor='triste', acao='sentarChao', lagrima=True)], [tocar('malu', LEVANTAR, faz='oferecer', dist=64, reage=FELIZ)]),
         R('São seis frutas para três amigos. Reparta para todos ganharem igual.', 3, 2, 'Isso! Duas para cada amigo.')],
        # 4. Coragem
        [arvore('O aviãozinho do Tito', 'O aviãozinho do Tito ficou preso no alto, e hoje tem vento.', 'tito', 'aviaozinho', 4, 'Isso! Você segurou firme e não desistiu.', vento=(0, 2), antes=[respirar(2)]),
         C('Na frente da turma', 'Você vai falar na frente da turma, e dá um medinho. O que ajuda?', ['respirar-fundo', 'fugir-correndo', 'esconder'], 'Isso! Respire, olhe para os amigos e fale.'),
         escuro('O barulho no quarto', 'Tem um barulho no quarto escuro. O que será?', 'quarto', bicho('gato', 560), 680, 155, 'Isso! Era só um gatinho. Você olhou com coragem.'),
         C('O medo da Bel', 'O trovão fez barulho, e a Bel está com medo. O que você faz?', [('abraco', 'dar um abraço nela'), 'zombar-junto', 'fugir-correndo'], 'Isso! Quem tem coragem cuida de quem tem medo.'),
         M('O trovão', 'O trovão fez um barulhão lá fora. Deu medo!', 'Isso! Respirar e buscar um abraço também é coragem.', 'casa', [respirar(3), tocar('tia-bia', 'Agora vá para perto da Tia Bia.', faz='abracar', dist=46, reage={'humor': 'feliz', 'acao': 'abracar'})], [quem('tia-bia', 360, humor='contente')], heroi={'x': 130}, hora='noite'),
         S('Coragem de verdade', 'O que é coragem? Leve cada cartão para o lugar certo.', ('escudo', 'CORAGEM', 'é coragem'), ('nao', 'NÃO É', 'não é coragem'), 'Isso! Coragem é fazer o bem com cuidado.', ['chegar-na-escola', 'pedir-ajuda', 'defender'], ['bater-no-amigo', 'subir-sozinho', 'fugir-correndo']),
         M('A música na praça', 'Hoje você vai cantar para todo mundo. Dá um frio na barriga!', 'Isso! O medo veio, e você cantou mesmo assim.', 'praca', [
            respirar(2), tocar('microfone', 'Agora pegue o microfone e cante.', pega='microfone', dist=46), auto(['heroi', 'muda', {'vista': 'frente'}], ['maestra-julia', '&feliz', 'celebrar'], ['nina', '&feliz', 'celebrar'], ['caio', 'feliz', 'celebrar'], ['heroi', 'espera', 700], fala='Todos gostaram da sua música!')],
            [quem('maestra-julia', 330, humor='contente'), quem('nina', 410, humor='contente'), quem('caio', 474, humor='contente')], [coisa('microfone', 'microfone', 220, -40, 44, sombra=False)], 540, {'x': 110}),
         C('A fumaça na cozinha', 'Você viu fumaça na cozinha. O que você faz?', [('chamar-adulto', 'chamar um adulto bem depressa'), ('so-olhar', 'ficar olhando'), 'esconder'], 'Isso! No perigo, chame um adulto bem depressa.'),
         travessia('A Nina do outro lado', 'A Nina espera você do outro lado da ponte que balança.', 'tabuas', 5, 'Isso! Você parou, respirou e chegou.', lambda x: [quem('nina', x, humor='contente', acao='saudar')], [tocar('nina', 'Toque na Nina. Vocês conseguiram!', faz='abracar', dist=44, reage={'humor': 'feliz', 'acao': 'abracar'})], balanca=(1, 3)),
         O('O dia da vacina', 'Escute: primeiro respire fundo. Depois tome a vacina. No fim, ganhe um abraço.', ['respirar-fundo', 'vacina', ('abraco', 'ganhar um abraço')], [2, 0, 1], 'Isso! Foi rapidinho, e você teve coragem.', True)],
        # 5. Verdade e honra
        [M('Quem quebrou o vaso?', 'O vaso da Dona Amora quebrou, e ela quer saber quem foi.', 'Isso! A verdade vale mais do que o vaso.', 'casa', [
            escolha('Foi você, sem querer. O que você faz?', 'contar-verdade', 'culpar-o-gato', 'esconder-cacos'), tocar('dona-amora', 'Vá até a Dona Amora e conte a verdade.', faz='maoNoPeito', falaAcao='Fui eu. Foi sem querer.', diz=['cacos'], reage={'humor': 'feliz', 'acao': 'oferecer'}),
            tocar('dona-amora', 'Ela ficou contente com a verdade. Dê um abraço nela.', faz='abracar', dist=46, reage={'humor': 'feliz', 'acao': 'abracar'})],
            [quem('dona-amora', 380, humor='surpresa')], [coisa('cacos', 'cacos', 190, 4, 76), {'k': 'bicho', 'id': 'gato', 'fig': 'gato', 'x': 268, 'tam': 54}]),
         C('O gato levou a culpa', 'Você quebrou o vaso, e o gato levou a culpa. O que você faz?', ['contar-verdade', 'fugir-correndo', 'esconder'], 'Isso! Ninguém deve levar a culpa no seu lugar.'),
         M('De quem é a bolsa?', 'Você achou uma bolsa na praça.', 'Isso! A Lia recebeu a bolsa de volta.', 'praca', [
            tocar('bolsa', 'Toque na bolsa para pegar.', pega='bolsa', dist=44), tocar('caio', 'Pergunte ao Caio.', falaAcao='Esta bolsa é sua?'), auto(['caio', 'espera', 500], fala='Não é do Caio. Continue procurando.'),
            tocar('lia', 'Agora pergunte à Lia.', falaAcao='Esta bolsa é sua?', da='bolsinha', reage={'humor': 'feliz'})], [quem('caio', 320), quem('lia', 500, humor='triste')], [coisa('bolsa', 'bolsinha', 180, -12, 54)], 620),
         C('Jogar com honra', 'O Caio ganhou o jogo, e você perdeu. O que é jogar com honra?', [('abraco', 'dar os parabéns ao Caio'), 'birra', 'bater-no-amigo'], 'Isso! Quem tem honra sabe ganhar e sabe perder.'),
         cuidar('O tombo do Bruno', 'Ontem o Bruno empurrou você. Hoje ele caiu e se machucou.', 'bruno', 'Isso! Fazer o bem a todos é ter honra.', True),
         S('Honesto ou não?', 'O que é honesto? Leve cada cartão para o lugar certo.', ('sim', 'HONESTO', 'é honesto'), ('nao', 'NÃO É', 'não é honesto'), 'Isso! Quem é honesto fala a verdade.', ['contar-verdade', 'devolver-bolsa', 'desculpa'], ['culpar-o-gato', 'ficar-com-bolsa', 'furar-a-fila']),
         escuro('A chave do Tito', 'O Tito perdeu a chave na gruta, e você prometeu procurar. O Seu Valentim vai com você.', 'gruta', coisa('alvo', 'chave', 600, -14, 46), 760, 155, 'Isso! Quem promete, cumpre.', [tocar('tito', ENTREGUE, da='chave', reage={'humor': 'feliz'})], [quem('tito', 210, humor='triste')]),
         C('A promessa', 'Você prometeu guardar os brinquedos. O que você faz?', ['guardar-brinquedos', 'deixar-baguncado', 'fugir-correndo'], 'Isso! Quem tem palavra faz o que prometeu.'),
         M('O ursinho da Bel', 'Você pegou o ursinho da Bel sem pedir, e ela ficou triste.', 'Isso! Devolver e pedir desculpa conserta a amizade.', 'praca', [
            tocar('bel', 'Devolva o ursinho para a Bel.', da='urso_pelucia', reage={'humor': 'contente'}), tocar('bel', 'Agora peça desculpa.', faz='maoNoPeito', falaAcao='Desculpe, Bel.', reage={'humor': 'feliz'})], [quem('bel', 340, humor='triste', acao='triste', lagrima=True)], heroi={'x': 90, 'item': 'urso_pelucia', 'acao': 'oferecer'}),
         O('Depois que o vaso quebrou', 'O vaso quebrou. O que vem depois? Toque na ordem.', [('cacos', 'o vaso quebrado'), 'contar-verdade', 'desculpa', 'abraco'], [2, 0, 3, 1], 'Isso! Contar a verdade, pedir desculpa e abraçar.')],
        # 6. Cavalheirismo e proteção
        [M('A Nina na chuva', 'Está chovendo, e a Nina vai para a escola sem guarda-chuva.', 'Isso! A Nina chegou sequinha.', 'rua', [
            {'t': 'ir', 'alvo': 'nina', 'dist': 52, 'fica': 'erguer', 'fala': 'Leve o guarda-chuva até ela.'}, junto('nina', 470, 3, acao='erguer', item='guarda-chuva-grande', vel=90, fica=True), tocar('porta', 'Abra a porta para ela. Toque na porta.', longe=True, parado=True, muda={'porta': {'aberta': 1}}), auto(*entrar('nina', 560))],
            [quem('nina', 230, humor='triste', acao='triste')], [{'k': 'porta', 'id': 'porta', 'x': 560, 'placa': 'livro'}], 720, {'x': 60, 'item': 'guarda-chuva-grande', 'acao': 'erguer'}, chuva=True),
         C('Os dois na porta', 'A Lia chegou na porta junto com você. O que você faz?', ['segurar-porta', 'fechar-na-cara', 'empurrar'], 'Isso! Primeiro ela, depois você.'),
         M('Primeiro elas', 'A Vovó Rosa e a Lia vão entrar na padaria.', 'Isso! Primeiro elas, depois você.', 'rua', [
            tocar('porta', 'Abra a porta e segure. Toque na porta.', dist=92, muda={'porta': {'aberta': 1}, 'heroi': {'dir': -1}}), auto(*entrar('vovo-rosa'), *entrar('lia'), fala='Agora elas podem entrar.'), {'t': 'ir', 'x': 352, 'fala': 'Agora é a sua vez de entrar.'}],
            [quem('vovo-rosa', 170, dir=1, com=['bengala']), quem('lia', 90, dir=1, acao='carregar', item='sacolas')], [{'k': 'porta', 'id': 'porta', 'x': 330, 'placa': 'bolo'}], 580, {'x': 490, 'dir': -1}),
         C('O Bruno puxou o cabelo', 'O Bruno puxou o cabelo da Nina. O que você faz?', ['defender', 'bater-no-amigo', 'zombar-junto'], 'Isso! Defenda com palavras e chame um adulto.'),
         M('O ganso voltou', 'O ganso bravo voltou, e a Nina não consegue passar.', 'Isso! Você protegeu a Nina com calma e coragem.', 'praca', [{'t': 'firme', 'contra': 'ganso', 'protege': 'nina', 'fala': FRENTE, 'falaFirme': FIRME, 'vezes': 4}], [quem('nina', 190, dir=1, humor='medo', acao='pedir')], [{'k': 'ganso', 'id': 'ganso', 'x': 340}], 520, {'x': 70}),
         S('Protege ou machuca?', 'O que cuida do outro? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'CUIDA', 'cuida'), ('nao', 'MACHUCA', 'machuca'), 'Isso! Proteger é um jeito de amar.', ['guarda-chuva', 'defender', 'casaco'], ['puxar-cabelo', 'zombar-junto', 'fechar-na-cara']),
         M('A boneca da Nina', 'O Bruno tomou a boneca da Nina, e ela está chorando.', 'Isso! Você defendeu a Nina sem brigar.', 'praca', [
            tocar('bruno', 'Fale com o Bruno, com calma.', faz='firme', falaAcao='Devolva, por favor. A boneca é dela.', reage={'humor': 'triste'}), tocar('bruno', 'Ele entendeu. Toque nele para receber a boneca.', recebe='boneca', reage={'humor': 'normal', 'acao': 'maoNoPeito'}), tocar('nina', ENTREGUE, da='boneca', reage={'humor': 'feliz'})],
            [quem('bruno', 250, item='boneca', acao='oferecer', humor='bravo'), quem('nina', 430, humor='triste', acao='triste', lagrima=True)], larg=540),
         C('A Malu quer jogar', 'A Malu quer jogar bola com os meninos. O que você faz?', ['convidar', 'deixar-de-fora', 'zombar-junto'], 'Isso! Meninas e meninos jogam juntos.'),
         dar_lugar('No posto de saúde', 'A Lia espera um bebê e ficou sem cadeira.', 'lia-bebe', 'Isso! Agora a Lia e o bebê podem descansar.', 'posto'),
         O('Três gentilezas', 'Escute: primeiro segure a porta. Depois leve as sacolas. No fim, dê o seu lugar.', ['segurar-porta', 'levar-sacolas', ('dar-o-lugar', 'dar o seu lugar')], [1, 2, 0], 'Isso! Três gentilezas de uma vez.', True)],
        # 7. Paciência e amor
        [banca('A vez da vovó', 'Tem suco na praça. A Vovó Rosa chegou por último.', 'Isso! Dar a sua vez é um presente.', 'praca', 'suco', 'dona-amora', ['duda', 'vovo-rosa'], antes=[
            tocar('vovo-rosa', 'Toque na vovó para dar o seu lugar na fila.', longe=True, faz='oferecer', reage={'humor': 'feliz'}), auto(['heroi', '&andar', 96], ['vovo-rosa', 'andar', 198], ['heroi', 'muda', {'dir': 1}], ['vovo-rosa', 'muda', {'dir': 1}])], heroi=198, lugares=[('duda', 262), ('vovo-rosa', 96)]),
         C('O mesmo brinquedo', 'O Gui quer brincar com o seu brinquedo. O que você faz?', ['emprestar', 'tomar-brinquedo', 'birra'], 'Isso! Dividir é um jeito de amar.'),
         cuidar('O joelho do Seu João', 'O Seu João tropeçou e machucou o joelho.', 'seu-joao', 'Isso! Você cuidou do Seu João com carinho.', True),
         C('A Bel perdeu o jogo', 'A Bel perdeu o jogo e está chorando. O que você faz?', ['abraco', 'zombar-junto', 'dar-as-costas'], 'Isso! O abraço diz: eu estou aqui.'),
         arvore('A boneca lá no alto', 'A boneca da Nina ficou presa, e um galho está seco.', 'nina', 'boneca', 5, 'Isso! Você subiu com cuidado e ajudou a Nina.', secos=(2,)),
         S('Feito com amor', 'O que é feito com amor? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'COM AMOR', 'com amor'), ('nao', 'SEM AMOR', 'sem amor'), 'Isso! O amor aparece no que a gente faz.', ['cuidar-do-bicho', 'orar', 'dividir'], ['birra', 'tomar-brinquedo', 'mandar']),
         escuro('O pintinho perdido', 'O pintinho se perdeu da mamãe na mata. O Seu Valentim vai com você.', 'mata', coisa('alvo', 'pintinho', 620, -16, 44), 780, 155, 'Isso! Agora o pintinho está com a mamãe.', [
            tocar('galinha', 'Agora leve o pintinho para a mamãe.', da='nada', muda={'filhote': {'some': False}})], coisas=[{'k': 'bicho', 'id': 'galinha', 'fig': 'galinha', 'x': 230, 'tam': 70}, coisa('filhote', 'pintinho', 284, -14, 40, some=True)], hora='noite'),
         C('A torre caiu', 'A torre de blocos caiu outra vez. O que você faz?', [('respirar-fundo', 'respirar e tentar de novo'), 'birra', 'bater-no-amigo'], 'Isso! Quem tem paciência tenta outra vez.'),
         travessia('O curativo do Caio', 'O Caio machucou o joelho do outro lado do riacho.', 'pedras', 4, 'Isso! Você foi com coragem para cuidar do Caio.', lambda x: [quem('caio', x, humor='triste', acao='sentarChao', machucado='limpo', lagrima=True)], [tocar('caio', 'Agora ponha o curativo no joelho dele.', da='nada', dist=64, muda={'caio': {'machucado': 'curativo'}}, reage={'humor': 'feliz'})], leva='curativo'),
         O('A maçã leva tempo', 'Da semente até a maçã leva tempo. Toque na ordem.', ['semente', 'broto', 'arvore', 'maca'], [2, 0, 3, 1], 'Isso! Quem tem paciência colhe o fruto.')],
    ]

def nivel3():
    return [
        # 1. Boas maneiras
        [M('A visita da Capitã Inês', 'A Capitã Inês veio de longe visitar você.', 'Isso! Quem chega de longe gosta de ser bem recebido.', 'casa', [
            tocar('capita-ines', 'Primeiro dê boa tarde. Toque nela.', falaAcao='Boa tarde, Capitã Inês!', diz=['sol'], faz='saudar', reage={'acao': 'saudar', 'humor': 'feliz'}), tocar('banco', 'Agora ofereça um lugar. Toque no banco.', faz='oferecer', dist=110),
            auto(['heroi', '&andar', 110], ['capita-ines', 'sentar', 250], ['heroi', 'muda', {'dir': 1}]), tocar('copo', 'Ela está com sede. Pegue o copo de água.', pega='copo', dist=56), tocar('capita-ines', ENTREGUE, da='copo_vidro', dist=72, reage={'humor': 'feliz'})],
            [quem('capita-ines', 450, humor='contente')], [{'k': 'banco', 'id': 'banco', 'x': 250, 'l': 130, 'meio': -30}, {'k': 'mesa', 'id': 'mesa', 'x': 50, 'l': 80}, coisa('copo', 'copo_vidro', 50, -84, 44, sombra=False)], 560, {'x': 130}),
         C('A palavra por favor', 'Você pediu água dizendo por favor. Como a Dona Amora se sente?', [g('dona-amora', 'feliz e respeitada', humor='feliz', rosto=True), g('dona-amora', 'muito brava', humor='bravo', rosto=True), g('dona-amora', 'triste e com saudade', humor='triste', rosto=True)], 'Isso! Pedir por favor mostra respeito.'),
         M('A pergunta do professor', 'O professor Léo fez uma pergunta, e você sabe a resposta.', 'Isso! Levantar a mão dá a vez para todos.', 'escola', [
            escolha('Como você pede a palavra?', 'levantar-mao', 'interromper', 'mandar'), auto(['heroi', 'gesto', 'erguer'], ['professor-leo', 'feliz', 'oferecer'], fala='O professor chamou você.'), tocar('professor-leo', 'Agora toque nele para responder.', falaAcao='O Sol é uma estrela!', diz=['sol'], reage={'humor': 'feliz'})],
            [quem('professor-leo', 380, humor='contente'), quem('duda', 210, dir=1)], heroi={'x': 120}),
         C('A notícia na mesa', 'Você quer contar uma novidade, mas a boca está cheia. O que você faz?', [('comer-bem', 'mastigar primeiro e falar depois'), 'boca-cheia', 'interromper'], 'Isso! Primeiro mastigue, depois fale.'),
         M('A hora certa de falar', 'A Dona Cida está conversando com o Seu João, e você precisa falar com ela.', 'Isso! Você esperou a hora certa.', 'praca', [
            {'t': 'ir', 'alvo': 'dona-cida', 'dist': 92, 'fala': 'Chegue perto e espere a pausa.'}, auto(['seu-joao', 'falar', ['flor']], ['dona-cida', 'falar', ['sol']], ['dona-cida', 'muda', {'dir': -1}]), tocar('dona-cida', 'Agora ela olhou para você. Pode falar.', falaAcao='Com licença, Dona Cida.', faz='oferecer', dist=92, reage={'humor': 'feliz'})],
            [quem('dona-cida', 320, dir=1), quem('seu-joao', 410, com=['bengala'])], larg=520),
         S('Gentil ou sem educação?', 'O que é gentil? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'GENTIL', 'é gentil'), ('nao', 'NÃO É', 'não é gentil'), 'Isso! Gentileza se aprende todo dia.', ['levantar-mao', 'comer-bem', 'falar-com-calma'], ['interromper', 'mandar', 'lixo-no-chao']),
         escorregador('O Bruno passou na frente', 'O Bruno passou na frente de todos no escorregador.', 'Isso! Falar com calma resolve melhor do que brigar.', ['nina'], antes=[
            escolha(O_QUE_FAZ, 'falar-com-calma', 'empurrar', 'bater-no-amigo'), tocar('bruno', 'Fale com o Bruno, com calma.', longe=True, faz='oferecer', falaAcao='A fila começa ali atrás, Bruno.', reage={'humor': 'normal', 'acao': 'maoNoPeito'}), auto(['bruno', 'andar', 90], ['bruno', 'muda', {'dir': 1}], fala='Ele entendeu e foi para o fim da fila.')],
            lugares=[('bruno', 296), ('nina', 232)]),
         C('O apelido', 'Um apelido deixou a Duda triste. O que você faz?', [('desculpa', 'parar e pedir desculpa'), 'zombar-junto', 'dar-as-costas'], 'Isso! Brincadeira boa não machuca ninguém.'),
         arvore('O gatinho da Malu', 'O gatinho da Malu subiu na árvore e não sabe descer.', 'malu', 'gato', 5, 'Isso! Você pediu ajuda e salvou o gatinho.', vento=(2,), antes=[escolha('Ele está bem no alto. O que você faz?', 'com-adulto', 'subir-sozinho', 'so-olhar')]),
         O('Do sol até a lua', 'O que a gente diz durante o dia? Comece pela manhã.', ['bom-dia', 'boa-tarde', 'boa-noite'], [2, 0, 1], 'Isso! Bom dia, boa tarde e boa noite.')],
        # 2. Respeito aos mais velhos
        [dar_lugar('Quem precisa do lugar?', 'O barco está cheio, e só o seu lugar pode ficar livre.', 'vovo-rosa', 'Isso! Você percebeu quem mais precisava.', antes=[escolha('Quem precisa mais do seu lugar?', g('vovo-rosa', 'a Vovó Rosa', com=['bengala']), g('caio', 'o Caio'), g('tito', 'o Tito'))], outros=[quem('caio', 452), quem('tito', 510)], fala='Toque na vovó para dar o seu lugar.'),
         C('O melhor jeito de ajudar', 'A Vovó Rosa vai atravessar a rua. Qual é o melhor jeito de ajudar?', [('dar-o-braco', 'perguntar e ir junto, devagar'), 'passar-correndo', 'so-olhar'], 'Isso! Primeiro pergunte. Depois vá no passo dela.'),
         M('Duas ajudas', 'O Seu João e a Vovó Rosa precisam de ajuda.', 'Isso! Você ajudou um de cada vez, com calma.', 'rua', [
            tocar('seu-joao', 'Comece pelo Seu João. Toque nele para ajudar com as sacolas.', recebe='sacolas'), {'t': 'ir', 'alvo': 'porta', 'dist': 60, 'fica': 'carregar', 'fala': 'Agora leve as sacolas até a porta.'}, auto(['seu-joao', 'andar', 440], ['porta', 'muda', {'aberta': 1}]), tocar('seu-joao', ENTREGUE, da='sacolas', reage={'humor': 'feliz', 'acao': 'carregar'}),
            junto('vovo-rosa', 620, 3, fala='Agora vá com a vovó. Toque no tênis para dar um passo.')],
            [quem('seu-joao', 190, acao='carregar', item='sacolas', humor='triste'), quem('vovo-rosa', 330, dir=1, com=['bengala'])], [{'k': 'porta', 'id': 'porta', 'x': 560, 'placa': 'flor'}], 760),
         C('A mesma história', 'A Vovó Rosa contou a mesma história de novo. O que você faz?', [('ouvir', 'ouvir com carinho outra vez'), 'zombar-vovo', 'interromper'], 'Isso! Ouvir de novo também é amor.'),
         recolher('Os tomates da Dona Amora', 'A caixa de tomates da Dona Amora virou.', 'dona-amora', 'tomate', 7, 'Toque nos tomates para pôr no cesto.', 'Isso! Você recolheu sete tomates.', 'm'),
         S('Honra para os mais velhos', 'O que é respeitar os mais velhos? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'RESPEITA', 'respeita'), ('nao', 'NÃO', 'não respeita'), 'Isso! Quem honra escuta, ajuda e espera.', ['dar-o-lugar', 'ouvir', 'levar-sacolas'], ['zombar-vovo', 'interromper', 'passar-reto']),
         M('Ver o mar com o Seu João', 'O Seu João quer ver o mar, mas ele anda bem devagar.', 'Isso! Andar devagar, junto, é um presente.', 'praia', [junto('seu-joao', 480, 5, fala=PASSO_M), auto(['heroi', '&andar', 400], ['seu-joao', 'muda', {'com': []}], ['seu-joao', 'sentar', 540], ['heroi', 'muda', {'dir': 1}], ['seu-joao', 'feliz', 'sentar'])], [quem('seu-joao', 150, dir=1, com=['bengala'])], [{'k': 'banco', 'id': 'banco', 'x': 540, 'l': 130}], 700, {'x': 60}, hora='tarde'),
         C('Histórias de antigamente', 'Quem sabe muitas histórias de antigamente?', [g('vovo-rosa', 'a Vovó Rosa'), g('bel', 'a Bel'), g('gui', 'o Gui')], 'Isso! Os mais velhos têm muito para ensinar.'),
         travessia('Luz para o Seu João', 'Está escurecendo, e o Seu João ficou sem luz do outro lado da ponte.', 'tabuas', 6, 'Isso! Você levou a luz para o Seu João.', lambda x: [quem('seu-joao', x, humor='triste')], [tocar('seu-joao', ENTREGUE, da='lanterna-acesa', reage={'humor': 'feliz'})], balanca=(1, 4), leva='lanterna-acesa', hora='tarde'),
         O('A visita à noite', 'Escute: bata na porta, dê boa noite, leve as sacolas e dê um abraço.', [('bater-porta', 'bater na porta'), 'boa-noite', 'levar-sacolas', 'abraco'], [3, 1, 0, 2], 'Isso! Você lembrou das quatro coisas.', True)],
        # 3. Ajudar
        [cuidar('A queda de bicicleta', 'O Caio caiu da bicicleta e machucou o joelho.', 'caio', 'Isso! Você chamou ajuda e cuidou do Caio.', True, antes=[escolha('O que vem primeiro?', 'chamar-adulto', 'rir-da-queda', 'passar-reto', foco='caio'), auto(['tio-beto', 'andar', 440], ['tio-beto', 'muda', {'dir': -1}], fala='O Tio Beto veio ajudar.')],
            extra=('biscoito', 'biscoito'), coisas=[coisa('bicicleta', 'bicicleta', 420, -20, 84, giro=.3)], outros=[quem('tio-beto', 640)]),
         C('O Tio Beto está com dor', 'O Tio Beto está com dor de cabeça. O que não ajuda?', ['fazer-barulho', 'levar-agua', ('orar', 'fazer uma oração por ele')], 'Isso! Quem está com dor precisa de silêncio.'),
         na_cama('Silêncio, por favor', 'O Tio Beto está com dor de cabeça, e o Bruno está tocando tambor.', 'tio-beto', 'Isso! Fazer silêncio também é cuidar.', [
            tocar('bruno', 'Fale com o Bruno, bem baixinho.', faz='oferecer', falaAcao='Vamos tocar mais tarde?', reage={'humor': 'contente', 'acao': None}, muda={'bruno': {'item': None}}), auto(['bruno', 'andar', 620], ['bruno', 'some', 1], fala='O Bruno entendeu e guardou o tambor.'), *levar_agua('tio-beto')],
            'quarto', [quem('bruno', 190, acao='oferecer', item='tambor')], larg=520, heroi={'x': 40}),
         C('O caminho do Teo', 'Tem brinquedos no chão, e o Teo precisa passar com a cadeira de rodas. O que você faz?', [('guardar-brinquedos', 'tirar os brinquedos do caminho'), 'deixar-baguncado', 'so-olhar'], 'Isso! Agora o Teo passa com facilidade.'),
         recolher('Oito brinquedos', 'Os brinquedos da escola estão espalhados pelo chão.', 'dona-cida', 'bola', 8, 'Toque nos brinquedos para pôr no cesto.', 'Isso! Você guardou oito brinquedos.', 'm', 'escola', ['bola', 'urso_pelucia', 'carro', 'ioio', 'pipa', 'boneca', 'tambor', 'aviaozinho']),
         S('Ajuda de verdade', 'O que ajuda o outro? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'AJUDA', 'ajuda'), ('nao', 'NÃO AJUDA', 'não ajuda'), 'Isso! Quem ajuda presta atenção no outro.', ['ajudar-pequeno', 'abrir-caminho', 'chamar-adulto'], ['so-olhar', 'tomar-brinquedo', 'fazer-barulho']),
         M('Ninguém chamou o Teo', 'A turma vai jogar bola, e ninguém chamou o Teo.', 'Isso! Na brincadeira boa cabe todo mundo.', 'praca', [
            tocar('duda', 'Primeiro fale com a Duda.', falaAcao='O Teo pode jogar com a gente?', reage={'humor': 'feliz'}), tocar('teo', 'Agora chame o Teo.', falaAcao='Vem brincar com a gente!', diz=['bola'], reage={'humor': 'feliz'}), auto(*jogo_de_bola((450, -46, 70), (190, -40, 80), (450, -46, 80)))],
            [quem('duda', 210), quem('teo', 480, humor='triste')], [coisa('bola', 'bola', 160, -14, 36)], 580, {'x': 70}),
         C('Quem precisa de um abraço?', 'Olhe para o rosto de cada um. Quem precisa de um abraço?', [g('malu', 'a Malu', humor='triste', lagrima=True, rosto=True), g('caio', 'o Caio', humor='feliz', rosto=True), g('nina', 'a Nina', humor='contente', rosto=True)], 'Isso! Você percebeu que a Malu estava triste.'),
         travessia('Falta uma pedra', 'A Duda está triste do outro lado do riacho. Leve o ursinho para ela.', 'pedras', 6, 'Isso! Faltava uma pedra, e você não desistiu.', lambda x: [quem('duda', x, humor='triste', acao='triste', lagrima=True)], [tocar('duda', ENTREGUE, da='urso_pelucia', reage={'humor': 'feliz'})], faltam=(3,), leva='urso_pelucia', larg_passo=58),
         R('São oito frutas para quatro amigos. Reparta para todos ganharem igual.', 4, 2, 'Isso! Duas para cada um dos quatro.')],
        # 4. Coragem
        [arvore('O filhote e o ninho', 'O filhote de passarinho caiu. Vamos levar de volta para o ninho?', 'nina', 'ovos_ninho', 5, 'Isso! O filhote voltou para casa.', vento=(1, 3), de_volta=False, heroi_leva='passarinho'),
         C('O que é coragem?', 'O que é coragem?', [('vacina', 'fazer o que é certo, mesmo com medo'), ('subir-sozinho', 'fazer coisas perigosas'), ('bater-no-amigo', 'brigar com os outros')], 'Isso! Ter medo é normal. Coragem é fazer o bem mesmo assim.'),
         escuro('A ovelha na mata', 'Uma ovelha se perdeu na mata, e já é noite. O Seu Valentim vai com você.', 'mata', bicho('ovelha', 800, 84), 940, 135, 'Isso! Você procurou até encontrar.', hora='noite'),
         C('Um cachorro que você não conhece', 'Você quer fazer carinho em um cachorro que não conhece. O que vem primeiro?', [('pedir-ajuda', 'perguntar ao dono'), ('cuidar-do-bicho', 'passar logo a mão nele'), 'fugir-correndo'], 'Isso! Pergunte ao dono antes de chegar perto.'),
         M('O cachorro do Tio Beto', 'O cachorro do Tio Beto é bem grande. Dá um pouco de medo.', 'Isso! Você foi com calma, e ele gostou de você.', 'praca', [
            tocar('tio-beto', 'Primeiro pergunte ao Tio Beto.', longe=True, falaAcao='Posso fazer carinho nele?', diz=['cachorro'], reage={'humor': 'feliz'}), respirar(1), tocar('cachorro', 'Ele deixou. Agora faça carinho, bem devagar.', faz='agachar', dist=84, muda={'cachorro': {'pulo': 10}})],
            [quem('tio-beto', 430, humor='contente')], [{'k': 'bicho', 'id': 'cachorro', 'fig': 'cachorro', 'x': 340, 'tam': 104, 'dir': -1}], 520, {'x': 90}),
         S('É coragem?', 'O que é coragem? Leve cada cartão para o lugar certo.', ('escudo', 'CORAGEM', 'é coragem'), ('nao', 'NÃO É', 'não é coragem'), 'Isso! Quem tem coragem pensa antes de agir.', ['defender', 'contar-verdade', 'com-adulto'], ['subir-sozinho', 'bater-no-amigo', 'zombar-junto']),
         M('Dormir com a luz apagada', 'Hoje você vai dormir com a luz apagada.', 'Isso! Deu medo, e você conseguiu. Boa noite!', 'quarto', [
            respirar(3), tocar('ursinho', 'Pegue o seu ursinho.', pega='ursinho', dist=46), tocar('cama', 'Agora deite na cama e durma bem.', dist=120, da='nada', muda={'deitado': {'some': False}, 'heroi': {'some': True}})],
            [quem('heroi', 376, id='deitado', y=-44, deitado=-1, humor='dormindo', semSombra=True, some=True)], [coisa('ursinho', 'urso_pelucia', 220, -20, 50), {'k': 'cama', 'id': 'cama', 'x': 380, 'meio': -50}], 540, {'x': 110}, hora='noite'),
         C('A conta errada', 'Você errou a conta na frente da turma. O que você faz?', [('levantar-mao', 'tentar de novo'), 'esconder', 'birra'], 'Isso! Errar faz parte. Coragem é tentar de novo.'),
         travessia('O mapa da Capitã', 'A Capitã Inês precisa do mapa, e a ponte balança bastante.', 'tabuas', 6, 'Isso! A ponte balançou três vezes, e você chegou.', lambda x: [quem('capita-ines', x)], [tocar('capita-ines', ENTREGUE, da='mapa_mundi', reage={'humor': 'feliz'})], balanca=(1, 3, 4), leva='mapa_mundi'),
         O('Coragem passo a passo', 'Escute: respire fundo, peça ajuda, suba com um adulto e comemore com um abraço.', ['respirar-fundo', 'pedir-ajuda', 'com-adulto', 'abraco'], [1, 3, 0, 2], 'Isso! Coragem também tem passo a passo.', True)],
        # 5. Verdade e honra
        [M('Só você viu', 'Na corrida, você pisou antes da linha. Só você viu.', 'Isso! Honra é fazer o certo mesmo quando ninguém vê.', 'praca', [
            tocar('nina', 'Vá até a Nina e conte a verdade.', faz='maoNoPeito', falaAcao='Eu pisei antes da linha. Vamos correr de novo?', reage={'humor': 'feliz'}), auto(['heroi', '&andar', 90], ['nina', 'andar', 150], ['nina', '&muda', {'dir': 1}], ['heroi', 'muda', {'dir': 1}], ['nina', '&andar', 470], ['heroi', 'andar', 420], fala='Agora a corrida vai ser justa.')],
            [quem('nina', 360)], larg=560, heroi={'x': 200}),
         C('O troco a mais', 'O Seu Chico deu dinheiro a mais no troco. O que você faz?', [('moeda', 'devolver o que veio a mais'), ('cofre', 'guardar sem contar'), ('biscoito', 'comprar biscoito')], 'Isso! O que não é seu, você devolve.'),
         M('O pote de moedas', 'Você achou um pote de moedas no chão.', 'Isso! Ser honesto vale mais do que moedas.', 'rua', [
            tocar('pote', 'Toque no pote para pegar.', pega='pote', dist=44), tocar('tio-beto', 'Pergunte ao Tio Beto.', falaAcao='Este pote é seu?'), auto(['tio-beto', 'espera', 500], fala='Não é do Tio Beto. Continue procurando.'), tocar('seu-chico', 'Agora pergunte ao Seu Chico.', falaAcao='Este pote é seu?', da='saco_moedas', reage={'humor': 'feliz'})],
            [quem('tio-beto', 330), quem('seu-chico', 520, humor='triste')], [coisa('pote', 'saco_moedas', 180, -14, 50)], 640),
         C('O que é honra?', 'O que é ter honra?', [('devolver-bolsa', 'fazer o certo, mesmo quando ninguém vê'), ('furar-a-fila', 'ganhar de qualquer jeito'), ('culpar-o-gato', 'pôr a culpa em outro')], 'Isso! Quem tem honra faz o certo sempre.'),
         M('Todos riram do Bruno', 'O Bruno caiu, e a turma riu dele.', 'Isso! Você fez o certo, e a turma aprendeu com você.', 'escola', [
            escolha(O_QUE_FAZ, 'levantar', 'rir-da-queda', 'dar-as-costas'), tocar('bruno', LEVANTAR, faz='oferecer', dist=64, reage=FELIZ), auto(['nina', '&muda', {'acao': 'maoNoPeito', 'humor': 'normal'}], ['rafa', 'muda', {'acao': 'maoNoPeito', 'humor': 'normal'}], ['rafa', 'espera', 500], fala='A Nina e o Rafa pararam de rir e pediram desculpa.')],
            [quem('bruno', 290, acao='sentarChao', humor='triste', lagrima=True), quem('nina', 410, humor='feliz'), quem('rafa', 474, humor='feliz')], larg=540),
         S('Honesto de verdade', 'O que é honesto? Leve cada cartão para o lugar certo.', ('sim', 'HONESTO', 'é honesto'), ('nao', 'NÃO É', 'não é honesto'), 'Isso! Todo mundo confia em quem é honesto.', ['contar-verdade', 'devolver-bolsa', 'guardar-brinquedos'], ['ficar-com-bolsa', 'esconder-cacos', 'culpar-o-gato']),
         escuro('A Malu na gruta', 'A Malu se perdeu na gruta. Você prometeu buscar a sua amiga. O Seu Valentim vai com você.', 'gruta', None, 940, 135, 'Isso! Você cumpriu a promessa.', [junto('alvo', 860, 2, fala='Agora saiam juntos. Toque no tênis.', vel=90)], [quem('malu', 660, id='alvo', humor='medo', acao='pedir')]),
         C('Não foi o Rafa', 'Todos dizem que foi o Rafa, mas você viu que não foi. O que você faz?', [('falar-com-calma', 'contar o que você viu'), 'zombar-junto', 'so-olhar'], 'Isso! A verdade também protege os outros.'),
         M('O desenho da Duda', 'A Dona Cida elogiou o seu desenho. Mas quem fez foi a Duda.', 'Isso! Dizer quem fez é ter honra.', 'escola', [
            tocar('dona-cida', 'Conte a verdade para a Dona Cida.', faz='apontar', falaAcao='Quem fez foi a Duda.', reage={'humor': 'feliz'}), auto(['duda', 'feliz', 'celebrar'], ['dona-cida', 'muda', {'dir': -1}], fala='A Duda ficou muito contente.')], [quem('dona-cida', 400, humor='contente'), quem('duda', 230, dir=1)], heroi={'x': 110}),
         O('A promessa da noite', 'Escute a promessa: guardar os brinquedos, lavar as mãos, comer bem e dar boa noite.', ['guardar-brinquedos', 'lavar-maos', ('comer-bem', 'comer bem'), 'boa-noite'], [2, 0, 3, 1], 'Isso! Você cumpriu tudo o que prometeu.', True)],
        # 6. Cavalheirismo e proteção
        [M('Só um guarda-chuva', 'A Lia espera um bebê e está sem guarda-chuva na chuva.', 'Isso! Você cuidou da Lia e do bebê.', 'rua', [
            {'t': 'ir', 'alvo': 'lia-bebe', 'dist': 52, 'fica': 'erguer', 'fala': 'Leve o guarda-chuva até ela.'}, junto('lia-bebe', 500, 4, acao='erguer', item='guarda-chuva-grande', vel=70, fica=True), tocar('porta', 'Abra a porta para ela. Toque na porta.', longe=True, parado=True, muda={'porta': {'aberta': 1}}), auto(*entrar('lia-bebe', 590))],
            [quem('lia-bebe', 230, humor='triste')], [{'k': 'porta', 'id': 'porta', 'x': 590, 'placa': 'coracao_vermelho'}], 750, {'x': 60, 'item': 'guarda-chuva-grande', 'acao': 'erguer'}, chuva=True),
         C('Ser forte', 'Para que serve ser forte?', [('levar-sacolas', 'para ajudar e proteger'), ('bater-no-amigo', 'para bater'), ('tomar-brinquedo', 'para tomar as coisas dos outros')], 'Isso! A força serve para cuidar.'),
         M('A porta para três', 'A Dona Amora, a Lia e a Bel vão entrar na padaria.', 'Isso! Você segurou a porta até a última pessoa.', 'rua', [
            tocar('porta', 'Abra a porta e segure. Toque na porta.', dist=92, muda={'porta': {'aberta': 1}, 'heroi': {'dir': -1}}), auto(*entrar('dona-amora'), *entrar('lia'), *entrar('bel'), fala='Agora elas podem entrar.'), {'t': 'ir', 'x': 352, 'fala': 'Agora é a sua vez de entrar.'}],
            [quem('dona-amora', 200, dir=1, acao='carregar', item='sacolas'), quem('lia', 130, dir=1), quem('bel', 66, dir=1)], [{'k': 'porta', 'id': 'porta', 'x': 330, 'placa': 'bolo'}], 580, {'x': 490, 'dir': -1}),
         C('Ela disse não', 'A Nina disse: não quero brincar de luta. O que você faz?', [('convidar', 'parar e escolher outra brincadeira'), ('empurrar', 'continuar a luta'), ('zombar-junto', 'rir dela')], 'Isso! Quando alguém diz não, a gente para.'),
         M('O ganso e a vovó', 'Um ganso bravo não deixa a Vovó Rosa passar.', 'Isso! Valente é quem protege sem machucar.', 'praca', [{'t': 'firme', 'contra': 'ganso', 'protege': 'vovo-rosa', 'fala': FRENTE, 'falaFirme': FIRME, 'vezes': 5}], [quem('vovo-rosa', 180, dir=1, humor='medo', com=['bengala'])], [{'k': 'ganso', 'id': 'ganso', 'x': 350}], 540, {'x': 60}),
         S('Quem é forte cuida', 'O que cuida do outro? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'CUIDA', 'cuida'), ('nao', 'MACHUCA', 'machuca'), 'Isso! Quem é forte usa a força para cuidar.', ['defender', 'guarda-chuva', 'dar-o-braco'], ['puxar-cabelo', 'bater-no-amigo', 'zombar-junto']),
         M('O gol da Malu', 'O Bruno disse que menina não joga bola, e a Malu ficou triste.', 'Isso! Meninas e meninos merecem o mesmo respeito.', 'praca', [
            tocar('bruno', 'Fale com o Bruno, com calma.', falaAcao='Joga, sim! Olhe só.', faz='oferecer', reage={'humor': 'surpresa'}), tocar('malu', 'Agora passe a bola para a Malu.', longe=True, reage={'humor': 'feliz'}), auto(*jogo_de_bola((380, -14, 30)), ['malu', '&gesto', 'chutar'], *jogo_de_bola((600, -60, 70)), ['malu', '&feliz', 'celebrar'], ['bruno', 'feliz', 'celebrar'], fala='Gol da Malu! O Bruno pediu desculpa.')],
            [quem('bruno', 190, dir=1, humor='normal'), quem('malu', 420, humor='triste', acao='triste')], [coisa('bola', 'bola', 120, -14, 36)], 660, {'x': 70}),
         C('Uma cadeira só', 'Só tem uma cadeira. Quem precisa mais dela?', [g('lia-bebe', 'a Lia, que espera um bebê'), g('tito', 'o Tito'), g('duda', 'a Duda')], 'Isso! A Lia e o bebê precisam descansar.'),
         dar_lugar('O cansaço da Dona Amora', 'A Dona Amora trabalhou o dia todo e ficou de pé no barco.', 'dona-amora', 'Isso! Você percebeu o cansaço dela.'),
         O('Proteger passo a passo', 'Escute: respire fundo, defenda com calma, chame um adulto e dê um abraço.', ['respirar-fundo', ('defender', 'defender com calma'), 'chamar-adulto', 'abraco'], [3, 1, 0, 2], 'Isso! É assim que a gente protege.', True)],
        # 7. Paciência e amor
        [banca('A fila grande', 'Tem água de coco, e a fila está grande.', 'Isso! Você esperou três pessoas com calma.', 'praia', 'coco', 'seu-chico', ['caio', 'rafa', 'vovo-rosa']),
         C('O Gui demora', 'O Gui demora para calçar o tênis, e você está com pressa. O que você faz?', [('ajudar-pequeno', 'ajudar com paciência'), 'fugir-correndo', 'mandar'], 'Isso! Paciência é um jeito de amar.'),
         cuidar('O tombo do professor', 'O professor Léo escorregou e machucou o joelho.', 'professor-leo', 'Isso! Você cuidou de quem sempre ensina você.', True, extra=('lapis_cor', 'lápis'), tipo='escola'),
         C('O que é paciência?', 'O que é ter paciência?', [('esperar-na-fila', 'esperar com calma'), ('birra', 'gritar até conseguir'), ('furar-a-fila', 'passar na frente')], 'Isso! Paciência é esperar sem perder a alegria.'),
         arvore('A pipa do Rafa', 'A pipa do Rafa está no galho mais alto, e um galho está seco.', 'rafa', 'pipa', 6, 'Isso! Você subiu com calma e coragem.', vento=(1, 4), secos=(3,)),
         S('O amor aparece', 'O que é feito com amor? Leve cada cartão para o lugar certo.', ('coracao_vermelho', 'COM AMOR', 'com amor'), ('nao', 'SEM AMOR', 'sem amor'), 'Isso! Quem ama cuida, espera e inclui.', ['abraco', 'orar', 'ajudar-pequeno'], ['birra', 'mandar', 'deixar-de-fora']),
         escuro('O Gui na mata', 'O Gui se perdeu na mata, e já é noite. O Seu Valentim vai com você.', 'mata', None, 940, 135, 'Isso! O amor não deixa ninguém para trás.', [tocar('alvo', 'Dê um abraço no Gui.', faz='abracar', dist=44, reage={'humor': 'feliz', 'acao': 'abracar'})], [quem('gui', 790, id='alvo', humor='medo', acao='pedir')], hora='noite'),
         C('O Bruno pediu desculpa', 'O Bruno pediu desculpa para você. O que você faz?', [('abraco', 'perdoar e dar um abraço'), 'dar-as-costas', 'zombar-junto'], 'Isso! Perdoar deixa o coração leve.'),
         travessia('A caixa do Seu João', 'O Seu João está esperando a caixa do outro lado do riacho, e falta uma pedra.', 'pedras', 6, 'Isso! Você atravessou com calma e entregou a caixa.', lambda x: [quem('seu-joao', x, com=['bengala'])], [tocar('seu-joao', ENTREGUE, da='pacote', reage={'humor': 'feliz'})], faltam=(2,), leva='pacote', larg_passo=58),
         O('O pintinho vai nascer', 'O pintinho leva tempo para nascer e crescer. Toque na ordem.', ['ovos_ninho', 'pintinho_ovo', 'pintinho', 'galinha'], [2, 0, 3, 1], 'Isso! Tudo tem o seu tempo.')],
    ]


# ---------- Conferência ----------
PASSOS = {'ir', 'tocar', 'subir', 'travessia', 'lanterna', 'respirar', 'escolher', 'recolher', 'usar', 'firme', 'junto', 'fila', 'cena'}
def existe(k, onde): assert k in FIG['simbolos'] or k in SO_NA_TELA, f'{onde}: figura {k} não existe'
def conferir_missao(a):
    d, i = a['dados'], a['id']; ids = {'heroi'}
    for p in d['gente']:
        assert p['quem'] in CRIANCAS | ADULTOS, f"{i}: {p['quem']} não existe"; ids.add(p.get('id', p['quem']))
        if p.get('item'): existe(p['item'], i)
    for k in d['coisas']:
        if k.get('id'): assert k['id'] not in ids, f"{i}: {k['id']} repetido"; ids.add(k['id'])
        if k['k'] in ('fig', 'bicho'): existe(k['fig'], i)
    for p in d['passos']:
        assert p['t'] in PASSOS, f"{i}: passo {p['t']}"
        for c in ('alvo', 'em', 'contra', 'protege', 'com', 'destino', 'vao', 'arvore', 'objeto', 'achar', 'para', 'pega', 'foco'):
            if p['t'] == 'ir' and c == 'alvo' and 'alvo' not in p: continue
            if isinstance(p.get(c), str): assert p[c] in ids, f"{i}: {c}={p[c]} não está na cena"
        for x in p.get('amigos', []): assert x in ids, f'{i}: {x}'
        for x in p.get('muda', {}): assert x in ids, f'{i}: muda {x}'
        for x in p.get('faz', []) if p['t'] == 'cena' else []: assert x[0] in ids and x[1].replace('&', '') in {'andar', 'sentar', 'levantar', 'falar', 'gesto', 'espera', 'cair', 'some', 'aparece', 'feliz', 'voar', 'muda'}, f'{i}: {x}'
        for x in ('da', 'recebe', 'segura'):
            if p.get(x) and p[x] != 'nada': existe(p[x], i)
        for x in p.get('diz', []): existe(x, i)
        if p['t'] == 'usar':
            assert sorted(p['ordem']) == list(range(len(p['itens']))), i
            for it in p['itens']: existe(it['fig'], i)
        if p['t'] == 'escolher': assert len(p['falas']) == len(set(p['falas'])) == len(p['opcoes']), i
        if p['t'] != 'cena': assert p.get('fala'), f"{i}: {p['t']} sem fala"

def textos(x):
    if isinstance(x, dict): return [t for k, v in x.items() if k not in ('t', 'k', 'quem', 'id', 'fig', 'tipo', 'acao', 'humor', 'hora', 'rotulo') for t in textos(v)]
    if isinstance(x, list): return [t for v in x for t in textos(v)]
    return [x] if isinstance(x, str) and ' ' in x else []

def validar(lista):
    vistas = {}
    for a in lista:
        d, i = a['dados'], a['id']
        assert a['instrucao'][-1] in '.?!' and a['acerto'].startswith('Isso!') and a['acerto'][-1] in '.!', i
        if a['mecanica'] == 'missao': conferir_missao(a)
        else:
            specs = d['opcoes'] if a['mecanica'] == 'escolher-cartao' else [x['s'] for x in d['itens']] + [x['rotulo'] for x in d['grupos']] if a['mecanica'] == 'classificar' else d['itens'] if a['mecanica'] == 'ordenar' else []
            if a['mecanica'] == 'escolher-cartao': assert len(d['falas']) == len(d['opcoes']) == len(set(d['falas'])), i
            if a['mecanica'] == 'ordenar': assert sorted(d['ordem']) == list(range(len(d['itens']))) != d['ordem'], i
            if a['mecanica'] == 'escolher-cartao': assert len({bool(x.get('h')) for x in specs if x['t'] == 'cena'}) <= 1, f'{i}: só uma das respostas mostra a criança'
            for x in specs:
                if x['t'] == 'fig': existe(x['k'], i)
                if x['t'] == 'cena': assert x['k'] in CENA, i
        for t in textos(a):   # quem joga pode ser menino ou menina
            assert not re.search(r'\b(sozinho|sozinha|corajoso|corajosa|obrigado|obrigada|campeão|campeã|amiguinho|mocinho|cavalheiro)\b', t, re.I), f'{i}: texto com gênero: {t}'
        chave = (a['instrucao'], json.dumps(d, sort_keys=True)); assert chave not in vistas, f'{i} repete {vistas.get(chave)}'; vistas[chave] = i

def equilibrar_escolhas(lista):
    """Nas missões, a resposta certa passa por todas as posições."""
    conta = {}
    for a in lista:
        for p in a['dados'].get('passos', []):
            if p['t'] != 'escolher': continue
            n = len(p['opcoes']); k = conta.get((a['nivel'], n), 0); conta[(a['nivel'], n)] = k + 1
            novo = [1, 0] if n == 2 else [1, 2, 0]; novo = novo[k % n]
            for c in ('opcoes', 'falas'): p[c][0], p[c][novo] = p[c][novo], p[c][0]
            p['certa'] = novo

def main():
    todas = []
    for nivel, fazer in enumerate((nivel1, nivel2, nivel3), 1):
        n = 0
        for grupo, lista in enumerate(fazer(), 1):
            assert len(lista) == 10, f'nível {nivel}, grupo {grupo}: {len(lista)}'
            assert sum(a['mecanica'] == 'missao' for a in lista) == 5, f'nível {nivel}, grupo {grupo}: missões'
            for a in lista: n += 1; todas.append({'id': f'vir.{nivel}.{n:02d}', 'materia': 'virtudes', 'nivel': nivel, 'grupo': grupo, **a})
    validar(todas); equilibrar_escolhas(todas)
    json.dump({'materia': 'virtudes', 'versao': 1, 'atividades': todas}, open(os.path.join(RAIZ, 'conteudo', 'atividades', 'virtudes.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f"virtudes: {len(todas)} atividades, {sum(a['mecanica'] == 'missao' for a in todas)} missões")

if __name__ == '__main__': main()
