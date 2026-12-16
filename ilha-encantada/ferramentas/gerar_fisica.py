#!/usr/bin/env python3
"""Gera conteudo/atividades/fisica.json (210 atividades: 3 níveis × 7 grupos × 10)
e acrescenta as figuras novas (Fluent Emoji Flat, MIT) em conteudo/figuras.json.

Uso:  python3 ferramentas/gerar_fisica.py <pasta-com-os-svg-fluent>

Conceitos iniciais de física para 4 a 6 anos, sempre com coisas do dia a dia:
nível 1 reconhece (o que rola, o que dá luz, o que é quente), nível 2 compara e
separa (pesado/leve, ímã puxa/não puxa, instrumentos de medir), nível 3 prevê e
explica (por que a pena cai devagar, por que a colher de metal esquenta).
Regra de conteúdo: só afirmações corretas e sem ambiguidade para a idade.
Itens duvidosos foram evitados de propósito (ex.: chave e moeda com ímã, porque
depende do metal; balão subindo, porque depende do gás).
"""
import json, os, re, sys, random

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------- figuras novas: chave -> (arquivo fluent, nome falado) ----------
NOVAS = {
    'bola': ('soccer_ball', 'bola'),
    'escorregador': ('playground_slide', 'escorregador'),
    'lanterna': ('flashlight', 'lanterna'),
    'espelho': ('mirror', 'espelho'),
    'termometro': ('thermometer', 'termômetro'),
    'floco_neve': ('snowflake', 'floco de neve'),
    'roda': ('wheel', 'roda'),
    'bolhas': ('bubbles', 'bolhas de sabão'),
    'bola_basquete': ('basketball', 'bola de basquete'),
    'pilha': ('battery', 'pilha'),
    'balanca': ('balance_scale', 'balança'),
    'patins': ('roller_skate', 'patins'),
    'treno': ('sled', 'trenó'),
    'ioio': ('yo-yo', 'ioiô'),
    'carrinho_compras': ('shopping_cart', 'carrinho de compras'),
    'veleiro': ('sailboat', 'barco a vela'),
    'lupa': ('magnifying_glass_tilted_left', 'lupa'),
    'patins_gelo': ('ice_skate', 'patins de gelo'),
    'roda_gigante': ('ferris_wheel', 'roda-gigante'),
    'boliche': ('bowling', 'boliche'),
    'bola_tenis': ('tennis', 'bola de tênis'),
    'ampulheta': ('hourglass_done', 'ampulheta'),
    'som_alto': ('speaker_high_volume', 'som alto'),
    'som_fraco': ('speaker_low_volume', 'som baixinho'),
    'nuvem_chuva': ('cloud_with_rain', 'nuvem de chuva'),
    'sino_vento': ('wind_chime', 'sino de vento'),
    'urso_pelucia': ('teddy_bear', 'ursinho de pelúcia'),
    'tomada': ('electric_plug', 'tomada'),
    'rocha': ('rock', 'pedra grande'),
    'copo_leite': ('glass_of_milk', 'copo de leite'),
    'folha_vento': ('leaf_fluttering_in_wind', 'folha voando'),
    'relogio_pulso': ('watch', 'relógio'),
    'manteiga': ('butter', 'manteiga'),
    'carretel': ('thread', 'carretel de linha'),
    'pacote': ('package', 'caixa'),
    'paraquedas': ('parachute', 'paraquedas'),
    'bebida_quente': ('hot_beverage', 'bebida quente'),
    'oculos_sol': ('sunglasses', 'óculos de sol'),
    'elevador': ('elevator', 'elevador'),
    'escada': ('ladder', 'escada'),
    'lapis_cor': ('pencil', 'lápis'),
}


def ler_svg(pasta, arq):
    bruto = open(os.path.join(pasta, arq + '.svg'), encoding='utf-8').read()
    vb = re.search(r'viewBox="([^"]+)"', bruto).group(1)
    corpo = re.sub(r'^.*?<svg[^>]*>', '', bruto, flags=re.S)
    corpo = re.sub(r'</svg>\s*$', '', corpo).strip()
    corpo = re.sub(r'>\s+<', '><', corpo)
    if 'id="' in corpo:
        raise SystemExit(f'{arq}: a figura usa ids internos; escolha outra.')
    return {'viewBox': vb, 'corpo': f'<g fill="none">{corpo}</g>'}


# ---------- utilidades de montagem ----------
NOMES = {}


def fig(k, rotulo=None):
    s = {'t': 'fig', 'k': k}
    if rotulo:
        s['rotulo'] = rotulo
    return s


def txt(v):
    return {'t': 'txt', 'v': v, 'c': 'curta'}


def escolher(titulo, instrucao, opcoes, resposta, acerto, pistas, alvo=None):
    """opcoes: chaves de figura (str) ou ('txt', 'PALAVRA'); resposta: índice."""
    specs, falas = [], []
    for o in opcoes:
        if isinstance(o, tuple):
            specs.append(txt(o[1])); falas.append(o[1].lower())
        else:
            specs.append(fig(o)); falas.append(NOMES[o])
    d = {'opcoes': specs, 'resposta': resposta, 'falas': falas}
    if alvo:
        d = {'alvo': [fig(a) for a in alvo] if isinstance(alvo, list) else fig(alvo), **d}
    return {'mecanica': 'escolher-cartao', 'titulo': titulo, 'dados': d, 'instrucao': instrucao, 'acerto': acerto, 'pistas': pistas}


def separar(titulo, instrucao, grupos, itens, acerto, pistas):
    """grupos: [(figura, RÓTULO, nome)], itens: [(figura, índice do grupo)]."""
    return {'mecanica': 'classificar', 'titulo': titulo,
            'dados': {'grupos': [{'rotulo': fig(f, r), 'nome': n} for f, r, n in grupos],
                      'itens': [{'s': fig(k), 'g': g} for k, g in itens]},
            'instrucao': instrucao, 'acerto': acerto, 'pistas': pistas}


def ordenar(titulo, instrucao, itens, mostrar, acerto, pistas):
    """itens: na ordem certa; mostrar: ordem em que os cartões aparecem embaralhados."""
    return {'mecanica': 'ordenar', 'titulo': titulo,
            'dados': {'itens': [fig(k) for k in itens], 'falas': [NOMES[k] for k in itens], 'ordem': mostrar},
            'instrucao': instrucao, 'acerto': acerto, 'pistas': pistas}


P_OUVIR = 'Toque nos cartões e pense em cada um.'

# =====================================================================
# NÍVEL 1 — reconhecer (sugerido aos 4 anos)
# =====================================================================
def nivel1():
    a = []
    # rolar
    a += [
        escolher('O que rola?', 'Qual destes rola no chão?', ['pacote', 'bola', 'livro'], 1, 'Isso! A bola é redonda e rola.', ['Coisas redondas rolam.', 'Procure a coisa redondinha.']),
        escolher('O que rola?', 'Qual destes rola ladeira abaixo?', ['tijolo', 'cadeira', 'tangerina'], 2, 'Isso! A tangerina é redonda e rola.', ['Coisas redondas rolam.', 'Procure a fruta redondinha.']),
        escolher('A roda', 'O que faz o carrinho rolar?', ['roda', 'janela', 'pena'], 0, 'Isso! A roda gira e o carrinho anda.', ['O carrinho tem uma parte redonda embaixo.', 'Ela gira e gira.']),
        escolher('O que rola?', 'Qual destes rola na quadra?', ['bola_basquete', 'caixa', 'livro'], 0, 'Isso! A bola de basquete rola.', ['Coisas redondas rolam.', 'Procure a bola.']),
        separar('Rola ou não rola?', 'Separe: o que rola de um lado, o que não rola do outro.',
                [('bola', 'ROLA', 'rola'), ('pacote', 'NÃO ROLA', 'não rola')],
                [('tangerina', 0), ('livro', 1), ('roda', 0), ('tijolo', 1)], 'Isso! As coisas redondas rolam.', ['Coisas redondas rolam.', 'Coisas com cantos ficam paradas.']),
    ]
    # cair
    a += [
        escolher('Cai devagar', 'O que cai devagarinho, balançando no ar?', ['pedra', 'pena', 'martelo'], 1, 'Isso! A pena é levinha e cai devagar.', ['Pense na coisa mais levinha.', 'Os passarinhos têm muitas.']),
        escolher('Cai depressa', 'O que cai mais depressa: a pena ou a pedra?', ['pena', 'pedra'], 1, 'Isso! A pedra cai depressa.', ['Uma delas é bem levinha.', 'A outra é dura e pesada.']),
        escolher('Descer devagar', 'O que ajuda a pessoa a descer devagar lá do céu?', ['paraquedas', 'tijolo', 'pedra'], 0, 'Isso! O paraquedas segura o ar e desce devagar.', ['É um pano bem grande.', 'Ele abre no céu.']),
        escolher('Tudo cai', 'O que cai da árvore quando fica madura?', ['maca', 'nuvem', 'sol'], 0, 'Isso! A maçã cai para o chão. Tudo que soltamos cai.', ['Pense numa fruta.', 'Ela é vermelha.']),
    ]
    # ímã
    a += [
        escolher('O ímã', 'O que o ímã puxa?', ['pena', 'prego', 'papel'], 1, 'Isso! O ímã puxa o prego de ferro.', ['O ímã gosta de ferro.', 'É pontudo e de metal.'], alvo='ima'),
        escolher('O ímã', 'O que o ímã puxa?', ['clipe', 'folha', 'madeira'], 0, 'Isso! O ímã puxa o clipe de metal.', ['O ímã gosta de ferro.', 'É pequeno e prende papéis.'], alvo='ima'),
        escolher('O ímã', 'O que o ímã puxa?', ['lapis', 'parafuso', 'pena'], 1, 'Isso! O ímã puxa o parafuso.', ['O ímã gosta de ferro.', 'Ele é de metal e tem rosca.'], alvo='ima'),
        separar('O ímã puxa?', 'Separe: o que o ímã puxa e o que ele não puxa.',
                [('ima', 'PUXA', 'puxa'), ('pena', 'NÃO PUXA', 'não puxa')],
                [('prego', 0), ('folha', 1), ('clipe', 0), ('madeira', 1)], 'Isso! O ímã puxa coisas de ferro.', ['O ímã gosta de ferro.', 'Madeira e folha ele não puxa.']),
    ]
    # luz
    a += [
        escolher('Luz no escuro', 'O que dá luz no escuro?', ['livro', 'lanterna', 'bola'], 1, 'Isso! A lanterna acende e ilumina.', ['Procure o que acende.', 'Ele tem uma lâmpada na ponta.']),
        escolher('Luz do dia', 'De dia, quem ilumina o céu?', ['sol', 'nuvem', 'chuva'], 0, 'Isso! O Sol nos dá luz de dia.', ['Ele é amarelo e brilhante.', 'Aparece de manhã.']),
        escolher('O que ilumina?', 'O que acende e ilumina o quarto?', ['lampada', 'cadeira', 'tenis'], 0, 'Isso! A lâmpada acesa ilumina.', ['Procure o que acende.', 'Fica no teto.']),
        escolher('Chama', 'O que tem uma chama que ilumina?', ['vela', 'pedra', 'copo'], 0, 'Isso! A vela acesa dá luz. Só adultos acendem velas.', ['Procure o que tem fogo.', 'Ela fica em cima do bolo.']),
        separar('Dá luz?', 'Separe: o que dá luz e o que não dá.',
                [('lanterna', 'DÁ LUZ', 'dá luz'), ('pedra', 'NÃO DÁ', 'não dá luz')],
                [('sol', 0), ('livro', 1), ('lampada', 0), ('cadeira', 1)], 'Isso! O Sol e a lâmpada dão luz.', ['O que acende ou brilha?', 'Livro e cadeira não brilham.']),
    ]
    # quente e frio
    a += [
        escolher('Gelado', 'O que é gelado?', ['fogo', 'sorvete', 'bebida_quente'], 1, 'Isso! O sorvete é gelado.', ['Pense no que a gente toma no calor.', 'Ele fica no congelador.']),
        escolher('Quente', 'O que é bem quente? Não podemos tocar!', ['neve', 'cubo_gelo', 'fogo'], 2, 'Isso! O fogo é quente. Fique longe dele.', ['Pense no que queima.', 'Ele tem chamas.']),
        escolher('Frio', 'O que é frio?', ['floco_neve', 'sol_quente', 'vela'], 0, 'Isso! A neve é bem fria.', ['Pense no inverno.', 'Ele cai do céu branquinho.']),
        separar('Quente ou frio?', 'Separe: o que é quente e o que é frio.',
                [('fogo', 'QUENTE', 'quente'), ('floco_neve', 'FRIO', 'frio')],
                [('sorvete', 1), ('bebida_quente', 0), ('cubo_gelo', 1), ('sol_quente', 0)], 'Isso! Você separou o quente do frio.', ['O que esquenta? O que gela?', 'Sorvete e gelo são frios.']),
    ]
    # derreter
    a += [
        escolher('Derrete', 'O que derrete no sol quente?', ['pedra', 'sorvete', 'livro'], 1, 'Isso! O sorvete derrete no calor.', ['Pense no que fica molhado no calor.', 'Ele é gelado e doce.']),
        escolher('Derrete', 'O que vira água quando esquenta?', ['cubo_gelo', 'madeira', 'tijolo'], 0, 'Isso! O gelo derrete e vira água.', ['Pense no que é gelado.', 'Ele fica no congelador.']),
        escolher('Derrete', 'O que derrete na mão quente?', ['chocolate', 'colher', 'pedra'], 0, 'Isso! O chocolate derrete no calor.', ['Pense num doce.', 'Ele é marrom.']),
    ]
    # som
    a += [
        escolher('Faz som', 'O que faz som quando batemos?', ['pena', 'tambor', 'folha'], 1, 'Isso! O tambor faz tum, tum!', ['Pense num instrumento.', 'A gente bate nele com as mãos.']),
        escolher('Faz som', 'O que faz plim, plim quando balança?', ['sino', 'pedra', 'livro'], 0, 'Isso! O sino toca quando balança.', ['Pense no que tem badalo.', 'Ele toca na igreja e no Natal.']),
        escolher('Barulho alto', 'O que faz um barulho bem alto?', ['borboleta', 'aviao', 'folha_seca'], 1, 'Isso! O avião faz um barulhão.', ['Pense em algo bem grande.', 'Ele voa com motor.']),
        escolher('Para ouvir', 'Com o que ouvimos os sons?', ['olhos', 'nariz', 'orelha'], 2, 'Isso! Ouvimos com as orelhas.', ['Pense numa parte da cabeça.', 'Fica dos dois lados.']),
    ]
    # rápido e devagar
    a += [
        escolher('Devagar', 'Quem anda bem devagar?', ['cavalo', 'caracol', 'carro'], 1, 'Isso! O caracol é bem lento.', ['Pense num bichinho com casinha nas costas.', 'Ele deixa um rastro.']),
        escolher('Rápido', 'Quem é o mais rápido?', ['tartaruga', 'caracol', 'foguete'], 2, 'Isso! O foguete é rapidíssimo.', ['Pense no que vai até o espaço.', 'Ele solta fogo embaixo.']),
        escolher('Rápido', 'Quem chega primeiro: a tartaruga ou o avião?', ['tartaruga', 'aviao'], 1, 'Isso! O avião é muito mais rápido.', ['Um deles voa com motor.', 'O outro anda devagarinho.']),
        ordenar('Do mais devagar ao mais rápido', 'Coloque em ordem: do mais devagar ao mais rápido.', ['caracol', 'bicicleta', 'aviao'], [2, 0, 1], 'Isso! Caracol, bicicleta e avião.', ['Comece pelo mais lento.', 'Comece pelo caracol.']),
    ]
    # pesado e leve
    a += [
        escolher('Leve', 'Qual é o mais leve?', ['tijolo', 'pena', 'melancia'], 1, 'Isso! A pena é levinha.', ['Pense no que voa com o vento.', 'Os passarinhos têm muitas.']),
        escolher('Pesado', 'Qual é o mais pesado?', ['formiga', 'passarinho', 'elefante'], 2, 'Isso! O elefante é pesadão.', ['Pense no maior bicho.', 'Ele tem uma tromba.']),
        escolher('Pesado', 'Qual é mais pesado: a melancia ou a uva?', ['uva', 'melancia'], 1, 'Isso! A melancia é bem mais pesada.', ['Qual é maior?', 'A fruta grande e verde.']),
        ordenar('Do mais leve ao mais pesado', 'Coloque em ordem: do mais leve ao mais pesado.', ['pena', 'maca', 'melancia'], [1, 2, 0], 'Isso! Pena, maçã e melancia.', ['Comece pelo mais levinho.', 'Comece pela pena.']),
    ]
    # vento e ar
    a += [
        escolher('O vento', 'O que o vento faz voar lá no alto?', ['pipa', 'tijolo', 'cadeira'], 0, 'Isso! O vento empurra a pipa para cima.', ['Pense num brinquedo de linha.', 'Ela voa no céu.']),
        escolher('O vento', 'O que o vento empurra no mar?', ['trem', 'veleiro', 'carro'], 1, 'Isso! O vento sopra na vela e o barco anda.', ['Pense no que anda na água.', 'Ele tem um pano grande.']),
        escolher('No ar', 'O que flutua no ar quando sopramos?', ['bolhas', 'pedra', 'martelo'], 0, 'Isso! As bolhas de sabão flutuam.', ['Pense em algo bem levinho.', 'A gente faz com água e sabão.']),
        escolher('O vento', 'O que o vento leva voando do chão?', ['rocha', 'folha_vento', 'tijolo'], 1, 'Isso! O vento leva as folhas.', ['Pense no que é levinho.', 'Caem das árvores.']),
    ]
    # empurrar e puxar
    a += [
        escolher('Empurrar', 'O que a gente empurra no mercado?', ['pipa', 'carrinho_compras', 'ioio'], 1, 'Isso! Empurramos o carrinho de compras.', ['Pense no que leva as compras.', 'Ele tem rodinhas.']),
        escolher('Puxar', 'O que a gente puxa pela linha?', ['bola', 'pipa', 'livro'], 1, 'Isso! Puxamos a pipa pela linha.', ['Pense no que voa.', 'Ela fica presa na linha.']),
        escolher('Escorregar', 'Onde a gente desce escorregando?', ['escorregador', 'cama', 'cadeira'], 0, 'Isso! No escorregador a gente desce rapidinho.', ['Pense num brinquedo do parque.', 'Ele é inclinado.']),
        escolher('Chutar', 'O que a gente chuta para fazer andar?', ['bola', 'cama', 'pacote'], 0, 'Isso! O chute empurra a bola e ela anda.', ['Pense no futebol.', 'Ela é redonda.']),
    ]
    # espelho e brilho
    a += [
        escolher('O espelho', 'Onde você pode ver o seu rosto?', ['tijolo', 'espelho', 'madeira'], 1, 'Isso! O espelho mostra a nossa imagem.', ['Pense no banheiro.', 'Ele brilha e reflete.']),
        escolher('Olhar de perto', 'O que deixa as coisas parecerem maiores?', ['lupa', 'pena', 'bola'], 0, 'Isso! A lupa aumenta o que olhamos.', ['Pense no que os cientistas usam.', 'Ela tem um vidro redondo.']),
    ]
    # água e balanço do dia a dia
    a += [
        escolher('Rodar', 'Qual brinquedo gira e gira bem alto?', ['roda_gigante', 'escorregador', 'treno'], 0, 'Isso! A roda-gigante gira em círculo.', ['Pense no parque de diversões.', 'Ela é uma roda bem grande.']),
        escolher('Sobe e desce', 'Qual brinquedo sobe e desce na linha?', ['ioio', 'bola', 'pipa'], 0, 'Isso! O ioiô sobe e desce.', ['Ele é pequeno e redondo.', 'Fica preso no dedo.']),
        escolher('Deslizar', 'O que desliza na neve?', ['treno', 'bicicleta', 'carro'], 0, 'Isso! O trenó desliza na neve.', ['Pense em lugar bem frio.', 'Ele não tem rodas.']),
        escolher('Rolar', 'O que tem rodinhas para deslizar no chão?', ['patins', 'livro', 'bolo'], 0, 'Isso! Os patins têm rodinhas.', ['Pense no que calçamos para brincar.', 'Tem rodinhas embaixo.']),
        escolher('Energia', 'O que faz a lanterna acender?', ['pilha', 'folha', 'pena'], 0, 'Isso! A pilha dá energia para a lanterna.', ['Pense no que vai dentro do brinquedo.', 'Ela é comprida e tem um lado + e outro -.'], alvo='lanterna'),
        escolher('Cuidado!', 'Onde nunca devemos colocar o dedo?', ['tomada', 'livro', 'bola'], 0, 'Isso! A tomada tem eletricidade. Só adultos mexem nela.', ['Pense no que fica na parede.', 'Tem eletricidade dentro.']),
        escolher('Quente', 'O que esquenta a água para o chá?', ['chaleira', 'cubo_gelo', 'floco_neve'], 0, 'Isso! A chaleira esquenta a água. Só adultos usam.', ['Pense no que vai ao fogão.', 'Ela apita quando a água ferve.']),
        escolher('Frio', 'O que esfria o suco?', ['cubo_gelo', 'vela', 'fogo'], 0, 'Isso! O gelo deixa o suco geladinho.', ['Pense no que é gelado.', 'É um cubinho transparente.']),
        escolher('Sombra', 'Em qual dia você vê bem a sua sombra no quintal?', ['sol', 'nuvem_chuva', 'noite'], 0, 'Isso! Com sol forte a sombra aparece bem.', ['A sombra precisa de luz.', 'Pense no dia ensolarado.']),
        escolher('Vento', 'O que toca quando o vento sopra?', ['sino_vento', 'tambor', 'violao'], 0, 'Isso! O vento balança o sino de vento.', ['Pense no que fica pendurado.', 'Ele toca sozinho com o vento.']),
        escolher('Macio', 'O que é macio e fofinho?', ['urso_pelucia', 'tijolo', 'rocha'], 0, 'Isso! O ursinho de pelúcia é macio.', ['Pense num brinquedo para abraçar.', 'Ele é fofinho.']),
        escolher('Duro', 'O que é bem duro?', ['rocha', 'urso_pelucia', 'pena'], 0, 'Isso! A pedra é dura.', ['Pense no que não amassa.', 'Fica no chão do jardim.']),
        escolher('Lento ou rápido', 'Quem corre mais: o cavalo ou o caracol?', ['caracol', 'cavalo'], 1, 'Isso! O cavalo corre muito.', ['Um deles galopa.', 'O outro é bem devagar.']),
        escolher('Barulhinho', 'O que faz um som bem baixinho?', ['folha_seca', 'trem', 'tambor'], 0, 'Isso! A folha seca faz um barulhinho bem fraco.', ['Pense no que é pequeno e leve.', 'Ela cai das árvores.']),
    ]
    # mais para completar 70
    a += [
        escolher('O que rola?', 'Qual destes rola?', ['roda', 'cadeira', 'pacote'], 0, 'Isso! A roda é redonda e rola.', ['Coisas redondas rolam.', 'Procure a coisa redondinha.']),
        escolher('Brilho da noite', 'O que brilha no céu à noite?', ['estrela', 'sol', 'arco_iris'], 0, 'Isso! As estrelas brilham à noite.', ['Pense na noite.', 'São muitas e pequeninas.']),
        escolher('Calor', 'Em qual lugar faz muito calor de dia?', ['deserto', 'montanha_neve', 'neve'], 0, 'Isso! No deserto faz muito calor de dia.', ['Pense num lugar com muita areia.', 'Lá quase não chove.']),
        escolher('Frio', 'Onde faz muito frio?', ['montanha_neve', 'deserto', 'praia'], 0, 'Isso! Na montanha com neve faz muito frio.', ['Pense na neve.', 'É lá no alto.']),
        escolher('Pesado', 'Qual é mais pesado: o caminhão ou a bicicleta?', ['bicicleta', 'caminhao'], 1, 'Isso! O caminhão é bem pesado.', ['Qual é maior?', 'Ele carrega muitas coisas.']),
        escolher('Leve', 'Qual é mais leve: o balão ou o tijolo?', ['tijolo', 'balao'], 1, 'Isso! O balão de festa é levinho.', ['Qual voa com um sopro?', 'Ele é cheio de ar.']),
        escolher('Rápido', 'Quem é mais rápido: o trem ou o caracol?', ['caracol', 'trem'], 1, 'Isso! O trem corre nos trilhos.', ['Um deles tem motor.', 'O outro é bem lentinho.']),
        escolher('Soprar', 'Qual instrumento a gente sopra para fazer som?', ['flauta', 'tambor', 'violao'], 0, 'Isso! Soprando a flauta, o ar faz som.', ['Pense no ar saindo da boca.', 'Ela tem furinhos.']),
        escolher('O ímã', 'Qual destes é o ímã?', ['ima', 'prego', 'pena'], 0, 'Isso! O ímã puxa as coisas de ferro.', ['Ele tem forma de U.', 'É vermelho com pontas cinza.']),
    ]
    return a


# =====================================================================
# NÍVEL 2 — comparar e separar (sugerido aos 5 anos)
# =====================================================================
def nivel2():
    a = []
    # medir
    a += [
        escolher('Medir o peso', 'O que usamos para medir o peso?', ['regua', 'balanca', 'relogio_pulso'], 1, 'Isso! A balança mede o peso.', ['Pense no mercado.', 'Ela tem dois pratinhos.']),
        escolher('Medir o tamanho', 'O que usamos para medir o tamanho do lápis?', ['regua', 'termometro', 'balanca'], 0, 'Isso! A régua mede o comprimento.', ['Pense no estojo da escola.', 'Ela tem números e risquinhos.']),
        escolher('Medir a febre', 'O que usamos para saber se temos febre?', ['relogio_pulso', 'termometro', 'regua'], 1, 'Isso! O termômetro mede se está quente.', ['Pense no que fica debaixo do braço.', 'Ele mede a temperatura.']),
        escolher('Medir o tempo', 'O que usamos para ver as horas?', ['relogio_pulso', 'balanca', 'regua'], 0, 'Isso! O relógio mede o tempo.', ['Pense no que fica no pulso.', 'Ele tem ponteiros.']),
        escolher('Areia que cai', 'O que mede o tempo com areia caindo?', ['ampulheta', 'termometro', 'balanca'], 0, 'Isso! Na ampulheta a areia cai devagar.', ['A areia cai de cima para baixo.', 'Ela parece dois potes juntos.']),
    ]
    # balança
    a += [
        escolher('A balança', 'Na balança, o lado mais pesado desce. Qual lado desce: melancia ou uva?', ['melancia', 'uva'], 0, 'Isso! A melancia é mais pesada e desce.', ['Qual é maior e mais pesada?', 'A fruta grande e verde.'], alvo='balanca'),
        escolher('A balança', 'Qual lado da balança desce: tijolo ou pena?', ['pena', 'tijolo'], 1, 'Isso! O tijolo é pesado e desce.', ['O mais pesado desce.', 'A pena é levinha.'], alvo='balanca'),
        escolher('A balança', 'Qual lado da balança sobe: pena ou pedra?', ['pedra', 'pena'], 1, 'Isso! A pena é leve e o lado dela sobe.', ['O mais leve sobe.', 'Pense no que voa com o vento.'], alvo='balanca'),
        separar('Pesado ou leve?', 'Separe: o que é pesado e o que é leve.',
                [('tijolo', 'PESADO', 'pesado'), ('pena', 'LEVE', 'leve')],
                [('elefante', 0), ('folha', 1), ('melancia', 0), ('papel', 1), ('rocha', 0), ('bolhas', 1)], 'Isso! Você separou o pesado do leve.', ['Pense se dá para levantar com um dedo.', 'Folha, papel e bolhas são leves.']),
        ordenar('Do mais leve ao mais pesado', 'Coloque em ordem: do mais leve ao mais pesado.', ['pena', 'maca', 'melancia', 'elefante'], [3, 1, 0, 2], 'Isso! Pena, maçã, melancia e elefante.', ['Comece pelo mais levinho.', 'Comece pela pena.']),
    ]
    # ímã
    a += [
        separar('O ímã puxa?', 'Separe: o que o ímã puxa e o que ele não puxa.',
                [('ima', 'PUXA', 'puxa'), ('papel', 'NÃO PUXA', 'não puxa')],
                [('prego', 0), ('pena', 1), ('clipe', 0), ('madeira', 1), ('parafuso', 0), ('lapis', 1)], 'Isso! O ímã puxa coisas de ferro.', ['O ímã gosta de ferro.', 'Madeira, pena e lápis ele não puxa.']),
        escolher('Que material?', 'O ímã puxa coisas feitas de…', [('txt', 'FERRO'), ('txt', 'MADEIRA'), ('txt', 'PAPEL')], 0, 'Isso! O ímã puxa o ferro.', ['Pense no prego.', 'É um metal.'], alvo='ima'),
        escolher('O ímã', 'O que o ímã NÃO puxa?', ['prego', 'clipe', 'folha'], 2, 'Isso! O ímã não puxa a folha.', ['Ele só puxa ferro.', 'Procure o que vem da árvore.'], alvo='ima'),
        escolher('O ímã', 'O que o ímã NÃO puxa?', ['parafuso', 'pena', 'prego'], 1, 'Isso! A pena não é de ferro.', ['Ele só puxa ferro.', 'Procure o que vem do passarinho.'], alvo='ima'),
    ]
    # deslizar e atrito
    a += [
        escolher('Escorregar', 'Onde é mais fácil escorregar?', ['gelo', 'praia', 'parque'], 0, 'Isso! O gelo é liso e escorregadio.', ['Pense no que é liso e gelado.', 'Os patins de gelo andam nele.']),
        escolher('Para o gelo', 'O que usamos para deslizar no gelo?', ['patins_gelo', 'guarda_chuva', 'oculos_sol'], 0, 'Isso! Os patins de gelo deslizam.', ['Pense num calçado especial.', 'Tem uma lâmina embaixo.']),
        escolher('Na neve', 'O trenó desliza bem na…', ['neve', 'deserto', 'rocha'], 0, 'Isso! A neve é lisinha e o trenó desliza.', ['Pense em lugar bem frio.', 'É branquinha.'], alvo='treno'),
        escolher('Rodas', 'Qual invenção ajuda as coisas a rolarem?', ['roda', 'pacote', 'escada'], 0, 'Isso! A roda ajuda a carregar coisas.', ['Ela é redonda.', 'Carros e bicicletas têm.']),
        escolher('Mais fácil', 'Para levar uma caixa pesada, é mais fácil usar…', ['carrinho_compras', 'pipa', 'bolhas'], 0, 'Isso! As rodinhas do carrinho ajudam.', ['Pense no que tem rodinhas.', 'Ele leva as compras.']),
    ]
    # luz
    a += [
        escolher('A luz passa', 'Por onde a luz do sol entra na casa?', ['janela', 'tijolo', 'madeira'], 0, 'Isso! A luz passa pelo vidro da janela.', ['Pense em algo de vidro.', 'Dá para ver lá fora.']),
        escolher('Ver através', 'Através de qual destes dá para ver?', ['xicara', 'copo_vidro', 'madeira'], 1, 'Isso! O copo de vidro é transparente.', ['Pense no que é transparente.', 'É de vidro.']),
        escolher('Proteger os olhos', 'O que protege os olhos da luz forte do sol?', ['oculos_sol', 'lupa', 'lanterna'], 0, 'Isso! Os óculos de sol protegem os olhos.', ['Pense no que usamos na praia.', 'Tem lentes escuras.']),
        escolher('Refletir', 'O que reflete a sua imagem?', ['espelho', 'tijolo', 'livro'], 0, 'Isso! O espelho reflete a luz e mostra você.', ['Pense no banheiro.', 'Ele é lisinho e brilhante.']),
        separar('Dá luz?', 'Separe: o que dá luz e o que não dá.',
                [('lampada', 'DÁ LUZ', 'dá luz'), ('livro', 'NÃO DÁ', 'não dá luz')],
                [('sol', 0), ('vela', 0), ('lanterna', 0), ('pedra', 1), ('cadeira', 1), ('bola', 1)], 'Isso! Sol, vela e lanterna dão luz.', ['O que acende ou brilha?', 'Pedra, cadeira e bola não brilham.']),
        escolher('Sombra', 'A sombra aparece quando algo tapa a…', [('txt', 'LUZ'), ('txt', 'ÁGUA')], 0, 'Isso! A sombra é onde a luz não chega.', ['Pense no sol.', 'A sombra é escurinha.']),
    ]
    # som
    a += [
        escolher('Mais alto', 'Qual faz um som mais alto?', ['som_alto', 'som_fraco'], 0, 'Isso! Esse alto-falante está com som alto.', ['Olhe as ondinhas de som.', 'O que tem mais ondinhas?']),
        escolher('Barulhinho', 'Qual faz o som mais baixinho?', ['trem', 'tambor', 'folha_seca'], 2, 'Isso! A folha seca faz um barulhinho fraco.', ['Pense no que é pequeno e leve.', 'Ela cai das árvores.']),
        escolher('Faz som', 'Quando a corda do violão vibra, ela faz…', ['som_alto', 'lampada', 'fogo'], 0, 'Isso! A corda vibra e faz som.', ['O violão é um instrumento.', 'Procure o alto-falante.'], alvo='violao'),
        separar('Faz barulho?', 'Separe: o que faz barulho alto e o que é silencioso.',
                [('som_alto', 'BARULHO', 'barulho'), ('som_fraco', 'SILÊNCIO', 'silêncio')],
                [('aviao', 0), ('trem', 0), ('tambor', 0), ('pena', 1), ('borboleta', 1), ('folha', 1)], 'Isso! Avião, trem e tambor fazem barulho.', ['Pense no barulho de cada um.', 'Pena, borboleta e folha são quietinhas.']),
    ]
    # água: gelo, água, vapor
    a += [
        ordenar('Gelo, água e vapor', 'Coloque em ordem: o gelo esquenta, vira água e depois vapor.', ['cubo_gelo', 'gota', 'chaleira'], [2, 0, 1], 'Isso! Gelo, água e vapor da chaleira.', ['Comece pelo mais gelado.', 'Comece pelo gelo.']),
        escolher('No congelador', 'A água no congelador vira…', ['cubo_gelo', 'fogo', 'chaleira'], 0, 'Isso! A água congela e vira gelo.', ['O congelador é bem frio.', 'Fica duro e gelado.']),
        escolher('Derreteu', 'O sorvete derreteu porque estava no…', ['sol_quente', 'floco_neve', 'cubo_gelo'], 0, 'Isso! O calor do sol derrete o sorvete.', ['O que esquenta?', 'Pense no dia quente.'], alvo='sorvete'),
        separar('Derrete no calor?', 'Separe: o que derrete no calor e o que não derrete.',
                [('sol_quente', 'DERRETE', 'derrete'), ('rocha', 'NÃO DERRETE', 'não derrete')],
                [('sorvete', 0), ('cubo_gelo', 0), ('manteiga', 0), ('tijolo', 1), ('livro', 1), ('colher', 1)], 'Isso! Sorvete, gelo e manteiga derretem.', ['Pense no que fica mole no calor.', 'Tijolo, livro e colher não derretem no sol.']),
    ]
    # quente e frio
    a += [
        escolher('Mãos quentes', 'O que ajuda a manter as mãos quentinhas no frio?', ['luva', 'cubo_gelo', 'sorvete'], 0, 'Isso! A luva guarda o calor das mãos.', ['Pense no que vestimos nas mãos.', 'Tem cinco dedinhos.']),
        escolher('Esquentar', 'O que esquenta o corpo num dia frio?', ['roupa', 'sorvete', 'cubo_gelo'], 0, 'Isso! A roupa de frio guarda o calor.', ['Pense no que vestimos.', 'É de lã ou de pano grosso.']),
        ordenar('Do mais frio ao mais quente', 'Coloque em ordem: do mais frio ao mais quente.', ['cubo_gelo', 'copo_leite', 'bebida_quente'], [1, 2, 0], 'Isso! Gelo, leite e bebida quente.', ['Comece pelo mais gelado.', 'Comece pelo gelo.']),
    ]
    # movimento e força
    a += [
        escolher('O vento', 'O que faz o barco a vela andar?', ['vento', 'fogo', 'gelo'], 0, 'Isso! O vento empurra a vela.', ['Pense no que sopra.', 'Não dá para ver, mas dá para sentir.'], alvo='veleiro'),
        escolher('Mais longe', 'Para a bola ir bem longe, o chute deve ser…', [('txt', 'FORTE'), ('txt', 'FRACO')], 0, 'Isso! Um empurrão forte leva a bola longe.', ['Quanto mais força, mais longe.', 'Pense num chute bem dado.'], alvo='bola'),
        escolher('Derrubar', 'Em qual jogo a bola rola para derrubar os pinos?', ['boliche', 'pipa', 'treno'], 0, 'Isso! No boliche a bola empurra os pinos.', ['Pense nos pinos brancos.', 'A bola rola no chão.']),
        escolher('Rebater', 'A raquete bate na bola e ela…', [('txt', 'VOLTA'), ('txt', 'SOME')], 0, 'Isso! A raquete empurra a bola de volta.', ['A bola muda de caminho.', 'Ela vai para o outro lado.'], alvo='bola_tenis'),
        escolher('Subir', 'O que leva a gente para cima no prédio sem subir degraus?', ['elevador', 'escada', 'escorregador'], 0, 'Isso! O elevador é uma máquina que levanta.', ['Pense numa caixinha com porta.', 'Tem botões com números.']),
        escolher('Subir', 'O que usamos para subir bem alto, degrau por degrau?', ['escada', 'bola', 'roda'], 0, 'Isso! A escada ajuda a subir.', ['Ela tem degraus.', 'É comprida e fica encostada.']),
        separar('Empurrar ou puxar?', 'Separe: o que a gente empurra e o que a gente puxa.',
                [('carrinho_compras', 'EMPURRA', 'empurra'), ('pipa', 'PUXA', 'puxa')],
                [('boliche', 0), ('carretel', 1), ('bola', 0), ('ioio', 1)], 'Isso! Empurramos a bola e puxamos a linha.', ['A bola a gente empurra com o pé ou a mão.', 'A linha a gente puxa.']),
    ]
    # queda e ar
    a += [
        escolher('Devagar', 'Qual cai mais devagar: a folha ou a pedra?', ['pedra', 'folha_vento'], 1, 'Isso! O ar segura a folha e ela cai devagar.', ['Pense no que balança no ar.', 'Ela cai da árvore.']),
        escolher('Paraquedas', 'Por que o paraquedas desce devagar?', [('txt', 'SEGURA O AR'), ('txt', 'É PESADO')], 0, 'Isso! O pano grande segura o ar.', ['Pense no pano bem aberto.', 'O ar empurra o pano para cima.'], alvo='paraquedas'),
        escolher('Para cima', 'Quando você joga a bola para cima, ela…', [('txt', 'VOLTA'), ('txt', 'FICA LÁ')], 0, 'Isso! A bola sempre volta para baixo.', ['Tudo que sobe…', '…desce de novo.'], alvo='bola'),
        escolher('No ar', 'O que fica voando no ar por um tempinho?', ['bolhas', 'tijolo', 'rocha'], 0, 'Isso! As bolhas flutuam e depois estouram.', ['Pense em algo bem leve.', 'A gente faz soprando.']),
    ]
    # energia
    a += [
        escolher('Energia', 'O que dá energia para o carrinho de controle remoto?', ['pilha', 'folha', 'agua_garrafa'], 0, 'Isso! A pilha guarda energia.', ['Pense no que vai dentro do brinquedo.', 'Tem um lado + e outro -.']),
        escolher('Cuidado!', 'Qual destes é perigoso tocar?', ['tomada', 'urso_pelucia', 'livro'], 0, 'Isso! Nunca mexa na tomada. Chame um adulto.', ['Pense na eletricidade.', 'Fica na parede.']),
        escolher('Energia do sol', 'O que nos dá luz e calor todos os dias?', ['sol', 'lua', 'nuvem'], 0, 'Isso! O Sol nos dá luz e calor.', ['Ele aparece de dia.', 'É uma estrela.']),
        escolher('Liga e desliga', 'O que precisa de pilha para funcionar?', ['lanterna', 'tambor', 'livro'], 0, 'Isso! A lanterna usa pilha.', ['Pense no que acende.', 'Ela ilumina no escuro.']),
    ]
    # extras para completar 70
    a += [
        escolher('Olhar de perto', 'A lupa deixa a formiga parecer…', [('txt', 'MAIOR'), ('txt', 'MENOR')], 0, 'Isso! A lupa aumenta o que olhamos.', ['Para que serve a lupa?', 'Ela ajuda a ver detalhes.'], alvo='lupa'),
        escolher('Gira', 'O que gira com o vento?', ['pipa', 'roda_gigante', 'folha_vento'], 2, 'Isso! O vento faz a folha girar e voar.', ['Pense no que o vento leva.', 'É levinha e vem da árvore.']),
        escolher('Rolar', 'Qual rola mais fácil: a bola ou a caixa?', ['pacote', 'bola'], 1, 'Isso! A bola é redonda e rola fácil.', ['Pense na forma.', 'O que é redondo?']),
        escolher('Rápido', 'Em qual dia o barco a vela anda mais rápido?', ['vento', 'sol'], 0, 'Isso! Com mais vento, o barco anda mais rápido.', ['O que empurra a vela?', 'Pense no vento.'], alvo='veleiro'),
        escolher('Duro e macio', 'Onde é mais macio para cair?', ['cama', 'rocha', 'tijolo'], 0, 'Isso! A cama é fofinha.', ['Pense no que é fofinho.', 'A gente dorme nela.']),
        escolher('Quente', 'O que é mais quente: o fogo ou o gelo?', ['cubo_gelo', 'fogo'], 1, 'Isso! O fogo é quente. Cuidado!', ['Um deles queima.', 'O outro é gelado.']),
        escolher('Sobe e desce', 'O que faz o ioiô descer?', [('txt', 'A TERRA PUXA'), ('txt', 'O VENTO')], 0, 'Isso! A Terra puxa tudo para baixo.', ['Tudo cai para baixo.', 'É a força que puxa para o chão.'], alvo='ioio'),
        escolher('Ver de longe', 'Na sala escura, o que ajuda a enxergar?', ['lanterna', 'oculos_sol', 'livro'], 0, 'Isso! A lanterna ilumina o escuro.', ['Precisa de luz.', 'Procure o que acende.']),
    ]
    # mais para completar 70
    a += [
        escolher('Ver de perto', 'Para ver os detalhes da joaninha, usamos a…', ['lupa', 'espelho', 'lanterna'], 0, 'Isso! A lupa aumenta a joaninha.', ['Pense no que aumenta.', 'Ela tem uma lente redonda.']),
        escolher('Esfriar', 'Para o leite quente esfriar mais rápido, colocamos…', ['cubo_gelo', 'vela', 'fogo'], 0, 'Isso! O gelo tira o calor do leite.', ['O que é gelado?', 'Um cubinho bem frio.']),
        escolher('Secar', 'O sol seca a roupa no varal porque…', [('txt', 'ESQUENTA'), ('txt', 'ESFRIA')], 0, 'Isso! O calor do sol seca a água da roupa.', ['O sol é quente.', 'O calor seca.'], alvo='sol'),
        escolher('Rola mais', 'Qual rola mais longe na grama: a bola ou o tijolo?', ['tijolo', 'bola'], 1, 'Isso! A bola rola; o tijolo fica parado.', ['Redondo rola.', 'Pense no futebol.']),
        separar('Tem rodas?', 'Separe: o que anda com rodas e o que anda sem rodas.',
                [('roda', 'COM RODAS', 'com rodas'), ('treno', 'SEM RODAS', 'sem rodas')],
                [('carro', 0), ('bicicleta', 0), ('patins', 0), ('barco', 1), ('canoa', 1), ('patins_gelo', 1)], 'Isso! Carro, bicicleta e patins têm rodas.', ['Olhe embaixo de cada um.', 'Barcos andam na água sem rodas.']),
        escolher('Sem vento', 'Num dia sem vento, a pipa…', [('txt', 'NÃO SOBE'), ('txt', 'SOBE MAIS')], 0, 'Isso! A pipa precisa do vento para subir.', ['O que empurra a pipa?', 'Sem vento, sem empurrão.'], alvo='pipa'),
        escolher('Eco', 'Na montanha, gritamos e o som volta. Isso é o…', [('txt', 'ECO'), ('txt', 'VENTO')], 0, 'Isso! O som bate na montanha e volta: é o eco.', ['O som volta para nós.', 'Começa com a letra E.'], alvo='montanha'),
        escolher('Sombra grande', 'Qual faz a sombra maior?', ['elefante', 'formiga'], 0, 'Isso! Coisas maiores fazem sombras maiores.', ['Qual é maior?', 'A sombra tem a forma da coisa.']),
        escolher('Girar', 'Quando pedalamos, as rodas da bicicleta…', [('txt', 'GIRAM'), ('txt', 'DERRETEM')], 0, 'Isso! As rodas giram e a bicicleta anda.', ['Pense em pedalar.', 'As rodas rodam.'], alvo='bicicleta'),
        escolher('Neve', 'O boneco de neve derrete quando…', [('txt', 'ESQUENTA'), ('txt', 'ESFRIA')], 0, 'Isso! Com calor a neve vira água.', ['Pense no sol forte.', 'O calor derrete.'], alvo='boneco_neve'),
        escolher('Mais leve', 'Qual é mais leve: a maçã ou a melancia?', ['melancia', 'maca'], 1, 'Isso! A maçã é bem mais leve.', ['Qual é menor?', 'Cabe na mão.']),
    ]
    return a


# =====================================================================
# NÍVEL 3 — prever e explicar (sugerido aos 6 anos)
# =====================================================================
def nivel3():
    a = []
    # medir com o instrumento certo
    a += [
        separar('Qual instrumento?', 'Separe: o que mede o tempo e o que mede o peso.',
                [('relogio_pulso', 'TEMPO', 'tempo'), ('balanca', 'PESO', 'peso')],
                [('ampulheta', 0), ('despertador', 0), ('melancia', 1), ('pacote', 1)], 'Isso! Relógios medem o tempo; a balança pesa.', ['O que tem ponteiros ou areia?', 'O que a gente coloca na balança?']),
        escolher('Medir', 'Para saber se a água do banho está quente demais, usamos o…', ['termometro', 'regua', 'relogio_pulso'], 0, 'Isso! O termômetro mede a temperatura.', ['Temperatura é quente ou frio.', 'Ele também mede febre.']),
        escolher('Medir', 'Para saber quanto você cresceu, usamos a…', ['regua', 'balanca', 'ampulheta'], 0, 'Isso! A régua (ou a fita) mede a altura.', ['Altura é tamanho.', 'Ela tem números em fila.']),
        escolher('Medir', 'Para saber quantos quilos você pesa, usamos a…', ['regua', 'balanca', 'termometro'], 1, 'Isso! A balança mede o peso.', ['Peso é quanto pesa.', 'A gente sobe nela.']),
    ]
    # ordenar 4
    a += [
        ordenar('Do mais devagar ao mais rápido', 'Coloque em ordem: do mais devagar ao mais rápido.', ['caracol', 'tartaruga', 'bicicleta', 'aviao'], [2, 0, 3, 1], 'Isso! Caracol, tartaruga, bicicleta e avião.', ['Comece pelo mais lento de todos.', 'O caracol é o mais lento.']),
        ordenar('Do mais frio ao mais quente', 'Coloque em ordem: do mais frio ao mais quente.', ['floco_neve', 'copo_leite', 'bebida_quente', 'fogo'], [3, 1, 0, 2], 'Isso! Neve, leite, bebida quente e fogo.', ['Comece pelo mais gelado.', 'A neve é a mais fria.']),
        ordenar('Do mais leve ao mais pesado', 'Coloque em ordem: do mais leve ao mais pesado.', ['pena', 'lapis', 'melancia', 'elefante'], [2, 3, 0, 1], 'Isso! Pena, lápis, melancia e elefante.', ['Comece pelo mais levinho.', 'A pena é a mais leve.']),
        ordenar('Gelo, água e vapor', 'Coloque em ordem o que acontece quando esquentamos o gelo.', ['cubo_gelo', 'gota', 'chaleira'], [1, 2, 0], 'Isso! O gelo derrete em água e a água ferve e vira vapor.', ['O gelo é sólido. Ele derrete primeiro.', 'Comece pelo gelo.']),
        ordenar('Do som mais baixo ao mais alto', 'Coloque em ordem: do som mais baixinho ao mais alto.', ['folha_seca', 'violao', 'aviao'], [2, 0, 1], 'Isso! Folha, violão e avião.', ['Comece pelo mais quietinho.', 'A folha seca é a mais quieta.']),
    ]
    # luz: natural e feita pelas pessoas; transparente
    a += [
        separar('Luz da natureza ou feita pelas pessoas?', 'Separe: luz da natureza e luz feita pelas pessoas.',
                [('sol', 'NATUREZA', 'natureza'), ('lampada', 'PESSOAS', 'feita pelas pessoas')],
                [('estrela', 0), ('lanterna', 1), ('vela', 1), ('lampada', 1)], 'Isso! Sol e estrelas são da natureza; lâmpada, lanterna e vela foram feitas por pessoas.', ['Quem fez a lanterna?', 'O Sol e as estrelas ninguém fabricou.']),
        separar('A luz atravessa?', 'Separe: por onde a luz passa e por onde não passa.',
                [('janela', 'PASSA', 'passa'), ('tijolo', 'NÃO PASSA', 'não passa')],
                [('copo_vidro', 0), ('pote_vidro', 0), ('madeira', 1), ('livro', 1), ('porta', 1)], 'Isso! A luz passa pelo vidro; madeira e livro bloqueiam a luz.', ['O vidro é transparente.', 'Madeira, livro e porta fazem sombra.']),
        escolher('A Lua', 'A Lua brilha porque reflete a luz do…', ['sol', 'lampada', 'vela'], 0, 'Isso! A Lua não tem luz própria: ela reflete a luz do Sol.', ['A Lua é como um espelho no céu.', 'Pense na maior luz do dia.'], alvo='lua_cheia'),
        escolher('Arco-íris', 'O arco-íris aparece quando a luz do sol passa pelas…', ['gota', 'folha', 'pedra'], 0, 'Isso! As gotinhas de chuva separam as cores da luz.', ['Pense no dia de sol com chuva.', 'É algo bem molhado.'], alvo='arco_iris'),
        escolher('A sombra', 'Ao meio-dia, com sol forte, a sombra fica…', [('txt', 'BEM ESCURA'), ('txt', 'SUMIDA')], 0, 'Isso! Com luz forte, a sombra fica bem marcada.', ['Luz forte, sombra forte.', 'Pense no sol do meio-dia.']),
        escolher('Na sombra', 'Por que a sombra fica mais fresquinha?', [('txt', 'A LUZ NÃO CHEGA'), ('txt', 'TEM VENTO')], 0, 'Isso! Na sombra o sol não esquenta o chão.', ['A sombra é onde a luz não chega.', 'O sol é o que esquenta.']),
        escolher('Espelho', 'Quando você levanta a mão direita no espelho, a imagem levanta a…', [('txt', 'ESQUERDA'), ('txt', 'DIREITA')], 0, 'Isso! No espelho os lados aparecem trocados.', ['O espelho troca os lados.', 'Experimente em casa!'], alvo='espelho'),
    ]
    # calor
    a += [
        escolher('Esquenta mais', 'Numa sopa quente, qual colher esquenta mais rápido?', [('txt', 'METAL'), ('txt', 'MADEIRA')], 0, 'Isso! O metal leva o calor muito rápido. Cuidado ao pegar!', ['Um material leva o calor depressa.', 'É o mesmo material da panela.'], alvo='panela'),
        escolher('Guardar o calor', 'Por que usamos casaco no frio?', [('txt', 'GUARDA O CALOR'), ('txt', 'DÁ FRIO')], 0, 'Isso! O casaco guarda o calor do nosso corpo.', ['O corpo é quentinho.', 'O casaco não deixa o calor sair.'], alvo='roupa'),
        escolher('Derreter', 'O que derrete mais rápido no sol: gelo ou pedra?', ['rocha', 'cubo_gelo'], 1, 'Isso! O gelo derrete com o calor; a pedra não.', ['Qual vira água?', 'Pense no que é gelado.'], alvo='sol_quente'),
        separar('Sólido ou líquido?', 'Separe: o que é duro (sólido) e o que escorre (líquido).',
                [('cubo_gelo', 'SÓLIDO', 'sólido'), ('gota', 'LÍQUIDO', 'líquido')],
                [('pedra', 0), ('copo_leite', 1), ('madeira', 0), ('suco', 1), ('agua_garrafa', 1), ('tijolo', 0)], 'Isso! Pedra, madeira e tijolo são sólidos; leite, suco e água são líquidos.', ['Líquido escorre e toma a forma do copo.', 'Sólido tem forma firme.']),
        escolher('Vapor', 'Quando a água ferve na chaleira, ela vira…', [('txt', 'VAPOR'), ('txt', 'GELO')], 0, 'Isso! A água quente vira vapor e sobe.', ['O vapor parece fumacinha branca.', 'Gelo é quando esfria.'], alvo='chaleira'),
        escolher('Congelar', 'Para fazer picolé, colocamos o suco no…', [('txt', 'CONGELADOR'), ('txt', 'FORNO')], 0, 'Isso! No frio o suco congela e fica sólido.', ['Picolé é gelado.', 'Precisa de frio.'], alvo='sorvete'),
        escolher('Calor do atrito', 'Esfregue as mãos rapidinho. Elas ficam…', [('txt', 'QUENTES'), ('txt', 'GELADAS')], 0, 'Isso! Esfregar faz calor. Isso se chama atrito.', ['Experimente agora!', 'Esfregar esquenta.'], alvo='mao'),
    ]
    # forças: empurrar, puxar, gravidade, atrito
    a += [
        escolher('A Terra puxa', 'Por que a maçã cai da árvore?', [('txt', 'A TERRA PUXA'), ('txt', 'O VENTO EMPURRA')], 0, 'Isso! A Terra puxa tudo para baixo. Isso se chama gravidade.', ['Tudo cai para o chão, até sem vento.', 'É a força da Terra.'], alvo='maca'),
        escolher('Cai devagar', 'A pena e a pedra caem juntas. Por que a pena chega depois?', [('txt', 'O AR SEGURA'), ('txt', 'ELA É FORTE')], 0, 'Isso! O ar segura a pena e ela cai devagar.', ['A pena é larga e leve.', 'O ar freia a pena.'], alvo='pena'),
        escolher('Rampa', 'Em qual escorregador você desce mais rápido?', [('txt', 'O MAIS INCLINADO'), ('txt', 'O MAIS DEITADO')], 0, 'Isso! Quanto mais inclinado, mais rápido descemos.', ['Pense num escorregador bem em pé.', 'Inclinado é mais em pé.'], alvo='escorregador'),
        escolher('Atrito', 'Por que é difícil parar no gelo?', [('txt', 'É LISO'), ('txt', 'É QUENTE')], 0, 'Isso! O gelo é liso e quase não segura os pés.', ['Pense no chão lisinho.', 'O gelo escorrega.'], alvo='patins_gelo'),
        escolher('Atrito', 'Onde a bola rola mais longe?', [('txt', 'CHÃO LISO'), ('txt', 'GRAMA ALTA')], 0, 'Isso! No chão liso a bola quase não é freada.', ['A grama alta segura a bola.', 'Liso deixa rolar.'], alvo='bola'),
        escolher('Força', 'Para a bicicleta andar, os pés…', [('txt', 'EMPURRAM OS PEDAIS'), ('txt', 'FICAM PARADOS')], 0, 'Isso! Os pés empurram os pedais e as rodas giram.', ['Pense em pedalar.', 'Sem empurrar, ela para.'], alvo='bicicleta'),
        escolher('Força', 'Quem precisa de mais força para empurrar?', ['carrinho', 'caminhao'], 1, 'Isso! Coisas mais pesadas precisam de mais força.', ['Qual é mais pesado?', 'O maior precisa de mais força.']),
        escolher('Força', 'Um carrinho parado começa a andar quando…', [('txt', 'ALGUÉM EMPURRA'), ('txt', 'ESPERAMOS')], 0, 'Isso! As coisas paradas só andam se alguém empurra ou puxa.', ['Coisas paradas ficam paradas…', '…até uma força agir.'], alvo='carrinho'),
        separar('Desliza ou rola?', 'Separe: o que rola e o que desliza.',
                [('bola', 'ROLA', 'rola'), ('treno', 'DESLIZA', 'desliza')],
                [('roda', 0), ('patins_gelo', 1), ('tangerina', 0), ('bola_basquete', 0)], 'Isso! O que é redondo rola; o trenó e os patins de gelo deslizam.', ['Redondo rola.', 'Lâmina e esqui deslizam.']),
    ]
    # ímã
    a += [
        escolher('Através do papel', 'O ímã consegue puxar um clipe por baixo de uma folha de papel?', [('txt', 'SIM'), ('txt', 'NÃO')], 0, 'Isso! A força do ímã atravessa o papel fino.', ['A força do ímã é invisível.', 'Papel fininho não atrapalha.'], alvo='ima'),
        escolher('Perto ou longe', 'O ímã puxa mais forte quando está…', [('txt', 'PERTO'), ('txt', 'LONGE')], 0, 'Isso! Quanto mais perto, mais forte o ímã puxa.', ['Experimente aproximar devagar.', 'Longe, ele quase não puxa.'], alvo='ima'),
        separar('O ímã puxa?', 'Separe: o que o ímã puxa e o que ele não puxa.',
                [('ima', 'PUXA', 'puxa'), ('madeira', 'NÃO PUXA', 'não puxa')],
                [('prego', 0), ('parafuso', 0), ('clipe', 0), ('copo_vidro', 1), ('folha', 1), ('urso_pelucia', 1)], 'Isso! O ímã só puxa ferro.', ['Prego, parafuso e clipe são de ferro.', 'Vidro, folha e pelúcia não.']),
    ]
    # som
    a += [
        escolher('Vibrar', 'O som acontece quando alguma coisa…', [('txt', 'VIBRA'), ('txt', 'DORME')], 0, 'Isso! Tudo que faz som está vibrando, tremendo bem rápido.', ['Encoste a mão na garganta e fale.', 'Sentiu tremer?'], alvo='tambor'),
        escolher('Longe e perto', 'Quem escuta o sino mais alto: quem está perto ou longe?', [('txt', 'PERTO'), ('txt', 'LONGE')], 0, 'Isso! Perto da coisa, o som é mais forte.', ['O som enfraquece com a distância.', 'Pense em alguém chamando de longe.'], alvo='sino'),
        escolher('Tapar', 'Para ouvir menos barulho, tapamos as…', ['orelha', 'olhos', 'nariz'], 0, 'Isso! As orelhas recebem o som.', ['Ouvimos com elas.', 'Fica dos lados da cabeça.']),
        escolher('Na trovoada', 'Primeiro vemos o raio e só depois ouvimos o trovão. A luz é…', [('txt', 'MAIS RÁPIDA'), ('txt', 'MAIS LENTA')], 0, 'Isso! A luz viaja muito mais rápido que o som.', ['O que chega primeiro?', 'O clarão chega antes do barulho.'], alvo='nuvem_chuva'),
    ]
    # ar e vento
    a += [
        escolher('O ar existe', 'Não vemos o ar. Como sabemos que ele existe?', [('txt', 'O VENTO MEXE AS FOLHAS'), ('txt', 'ELE É AZUL')], 0, 'Isso! O vento é ar em movimento, e ele mexe as coisas.', ['Pense no vento.', 'O que se mexe quando venta?'], alvo='folha_vento'),
        escolher('Bolha', 'O que tem dentro de uma bolha de sabão?', [('txt', 'AR'), ('txt', 'PEDRA')], 0, 'Isso! A bolha guarda o ar que sopramos.', ['A bolha é bem leve.', 'A gente enche soprando.'], alvo='bolhas'),
        escolher('Pipa', 'A pipa sobe quando…', [('txt', 'VENTA'), ('txt', 'CHOVE')], 0, 'Isso! O vento empurra a pipa para o alto.', ['O que empurra a pipa?', 'Pense num dia de vento.'], alvo='pipa'),
    ]
    # eletricidade e energia
    a += [
        separar('Precisa de energia elétrica?', 'Separe: o que precisa de pilha ou tomada e o que não precisa.',
                [('pilha', 'PRECISA', 'precisa'), ('livro', 'NÃO PRECISA', 'não precisa')],
                [('lanterna', 0), ('radio', 0), ('tambor', 1), ('bola', 1), ('telefone', 0), ('violao', 1)], 'Isso! Lanterna, rádio e telefone usam eletricidade.', ['O que liga e desliga?', 'Tambor, bola e violão não precisam.']),
        escolher('Segurança', 'Se um fio estiver solto, o certo é…', [('txt', 'CHAMAR UM ADULTO'), ('txt', 'PEGAR NO FIO')], 0, 'Isso! Eletricidade é perigosa. Sempre chame um adulto.', ['Nunca toque em fios.', 'Quem pode ajudar?'], alvo='tomada'),
        escolher('Energia', 'O que a lâmpada faz com a eletricidade?', [('txt', 'LUZ'), ('txt', 'FRIO')], 0, 'Isso! A lâmpada transforma eletricidade em luz.', ['Para que serve a lâmpada?', 'Ela ilumina.'], alvo='lampada'),
        escolher('Movimento', 'O que faz a roda-gigante girar?', [('txt', 'UM MOTOR'), ('txt', 'A CHUVA')], 0, 'Isso! Um motor elétrico gira a roda-gigante.', ['Ela é muito pesada.', 'Precisa de uma máquina.'], alvo='roda_gigante'),
    ]
    # flutuar no ar e na água — sem repetir Ciências
    a += [
        escolher('Barco pesado', 'O navio é pesado e mesmo assim boia. A água…', [('txt', 'EMPURRA PARA CIMA'), ('txt', 'PUXA PARA BAIXO')], 0, 'Isso! A água empurra o navio para cima.', ['Entre na piscina e sinta.', 'A água ajuda a boiar.'], alvo='navio'),
        escolher('Sobe e desce', 'O foguete sobe porque solta fogo e gás para…', [('txt', 'BAIXO'), ('txt', 'CIMA')], 0, 'Isso! O foguete empurra o gás para baixo e vai para cima.', ['Ele empurra uma coisa para um lado…', '…e vai para o outro.'], alvo='foguete'),
    ]
    # extras
    a += [
        escolher('Rolar', 'Por que a roda ajuda a carregar coisas?', [('txt', 'ELA GIRA'), ('txt', 'ELA É PESADA')], 0, 'Isso! A roda gira e as coisas andam com menos força.', ['Pense no carrinho.', 'Redondo gira fácil.'], alvo='roda'),
        escolher('O ioiô', 'Quando você solta o ioiô, ele desce porque…', [('txt', 'A TERRA PUXA'), ('txt', 'O AR PUXA')], 0, 'Isso! A gravidade puxa o ioiô para baixo.', ['É a mesma força que faz a maçã cair.', 'Gravidade.'], alvo='ioio'),
        escolher('Elevador', 'O elevador sobe puxado por um…', [('txt', 'CABO E MOTOR'), ('txt', 'BALÃO')], 0, 'Isso! Um motor puxa o elevador com um cabo bem forte.', ['Ele é uma máquina.', 'Precisa de força para subir.'], alvo='elevador'),
        escolher('Paraquedas', 'O paraquedas fechado ou aberto: qual desce mais devagar?', [('txt', 'ABERTO'), ('txt', 'FECHADO')], 0, 'Isso! Aberto, ele segura muito mais ar.', ['Quanto mais pano aberto…', '…mais ar segura.'], alvo='paraquedas'),
        escolher('Óculos escuros', 'Os óculos de sol deixam passar…', [('txt', 'MENOS LUZ'), ('txt', 'MAIS LUZ')], 0, 'Isso! As lentes escuras deixam passar menos luz.', ['Por que eles são escuros?', 'Protegem da luz forte.'], alvo='oculos_sol'),
    ]
    # mais para completar 70
    a += [
        escolher('Lado da sombra', 'A sombra sempre fica do lado…', [('txt', 'CONTRÁRIO DA LUZ'), ('txt', 'DA LUZ')], 0, 'Isso! A luz vem de um lado e a sombra vai para o outro.', ['A sombra é onde a luz não chega.', 'Experimente com a lanterna.'], alvo='lanterna'),
        escolher('Sombra comprida', 'De manhã cedinho, as sombras ficam…', [('txt', 'COMPRIDAS'), ('txt', 'SUMIDAS')], 0, 'Isso! Com o sol baixinho, as sombras ficam compridas.', ['O sol ainda está baixo.', 'Olhe sua sombra de manhã.'], alvo='nascer_sol'),
        escolher('Dia', 'É dia quando o nosso lado da Terra está virado para o…', ['sol', 'lua', 'estrela'], 0, 'Isso! O lado virado para o Sol fica claro.', ['Quem ilumina o dia?', 'Ele é amarelo e brilhante.'], alvo='terra'),
        escolher('A Terra gira', 'A Terra gira sem parar. Por isso temos…', [('txt', 'DIA E NOITE'), ('txt', 'CHUVA E VENTO')], 0, 'Isso! A Terra gira e cada lado recebe a luz do Sol de cada vez.', ['Um lado fica claro…', '…e o outro fica escuro.'], alvo='terra'),
        escolher('A lente', 'A lupa tem uma lente que…', [('txt', 'AUMENTA'), ('txt', 'APAGA')], 0, 'Isso! A lente da lupa deixa tudo maior.', ['Para que serve a lupa?', 'Para ver detalhes.'], alvo='lupa'),
        escolher('Dois ímãs', 'Dois ímãs às vezes se grudam e às vezes se…', [('txt', 'EMPURRAM'), ('txt', 'MOLHAM')], 0, 'Isso! Virados de um jeito, os ímãs se empurram.', ['Ímãs puxam ou…', '…empurram.'], alvo=['ima', 'ima']),
        escolher('Gangorra', 'Na gangorra, a criança mais pesada…', [('txt', 'DESCE'), ('txt', 'SOBE')], 0, 'Isso! O lado mais pesado desce, como na balança.', ['Pense na balança.', 'O pesado desce.'], alvo='parque'),
        escolher('Rampa', 'Para subir com o carrinho de mão, é mais fácil usar uma…', [('txt', 'RAMPA'), ('txt', 'PAREDE')], 0, 'Isso! A rampa ajuda a subir com menos força.', ['Pense num caminho inclinado.', 'Degrau a degrau é mais difícil.'], alvo='carrinho'),
        escolher('A vela', 'Por que a vela derrete?', [('txt', 'O FOGO ESQUENTA A CERA'), ('txt', 'O VENTO SOPRA')], 0, 'Isso! O calor da chama derrete a cera.', ['A cera fica mole no calor.', 'O fogo é quente.'], alvo='vela'),
        escolher('Cor e calor', 'No sol, qual camiseta esquenta mais?', [('txt', 'PRETA'), ('txt', 'BRANCA')], 0, 'Isso! Cores escuras guardam mais o calor do sol.', ['Cor escura esquenta mais.', 'Por isso usamos roupa clara no verão.'], alvo='camiseta'),
        escolher('A poça', 'A poça de água some no sol porque a água…', [('txt', 'VIRA VAPOR'), ('txt', 'VIRA PEDRA')], 0, 'Isso! Com o calor, a água vira vapor e sobe para o ar.', ['O calor faz a água subir…', '…invisível, como vapor.'], alvo='sol_quente'),
        escolher('A chuva', 'A chuva cai da nuvem porque a Terra…', [('txt', 'PUXA AS GOTAS'), ('txt', 'EMPURRA AS GOTAS')], 0, 'Isso! A gravidade puxa as gotas para o chão.', ['É a mesma força que faz a maçã cair.', 'Gravidade puxa.'], alvo='nuvem_chuva'),
        escolher('Som na água', 'A baleia consegue ouvir sons debaixo da água?', [('txt', 'SIM'), ('txt', 'NÃO')], 0, 'Isso! O som também viaja dentro da água.', ['Mergulhe e escute na piscina.', 'O som atravessa a água.'], alvo='baleia'),
        escolher('Mais alto', 'Para o tambor tocar mais alto, batemos…', [('txt', 'MAIS FORTE'), ('txt', 'MAIS FRACO')], 0, 'Isso! Batida forte faz o tambor vibrar mais e soar mais alto.', ['Mais força, mais som.', 'Experimente bater de leve e forte.'], alvo='tambor'),
        escolher('Energia', 'O que o carro precisa para andar?', [('txt', 'ENERGIA'), ('txt', 'SOMBRA')], 0, 'Isso! O carro usa energia do combustível ou da eletricidade.', ['O motor precisa de algo.', 'Sem energia, nada se move.'], alvo='carro'),
        separar('Vento ou motor?', 'Separe: o que o vento move e o que anda com motor.',
                [('vento', 'VENTO', 'vento'), ('carro', 'MOTOR', 'motor')],
                [('veleiro', 0), ('pipa', 0), ('folha_vento', 0), ('aviao', 1), ('trem', 1), ('moto', 1)], 'Isso! Barco a vela, pipa e folha vão com o vento; avião, trem e moto usam motor.', ['Quem tem motor?', 'A pipa não tem motor.']),
        escolher('Ar quente', 'A fumacinha da bebida quente sobe porque o ar quente…', [('txt', 'SOBE'), ('txt', 'DESCE')], 0, 'Isso! O ar quente é mais leve e sobe.', ['Olhe para onde vai a fumacinha.', 'Ela vai para cima.'], alvo='bebida_quente'),
    ]
    return a


def distribuir(atividades, prefixo, nivel, semente):
    """Espalha as 70 atividades em 7 grupos de 10, misturando os temas em cada grupo."""
    if len(atividades) != 70:
        raise SystemExit(f'nível {nivel}: {len(atividades)} atividades (precisa de 70)')
    ordem = list(range(70))
    # intercala: grupo g recebe as posições g, g+7, g+14... (temas diferentes em cada grupo)
    grupos = [[ordem[i] for i in range(g, 70, 7)] for g in range(7)]
    rnd = random.Random(semente)
    saida, n = [], 0
    for g, idxs in enumerate(grupos, start=1):
        rnd.shuffle(idxs)
        for i in idxs:
            n += 1
            at = dict(atividades[i])
            saida.append({'id': f'{prefixo}.{nivel}.{n:02d}', 'materia': 'fisica', 'nivel': nivel, 'grupo': g, **at})
    return saida


def validar(lista, simbolos):
    titulos = {}
    for a in lista:
        d = a['dados']
        specs = []
        if a['mecanica'] == 'escolher-cartao':
            assert 0 <= d['resposta'] < len(d['opcoes']), a['id']
            assert len(d['falas']) == len(d['opcoes']), a['id']
            specs = d['opcoes'] + (d['alvo'] if isinstance(d.get('alvo'), list) else [d['alvo']] if d.get('alvo') else [])
        elif a['mecanica'] == 'classificar':
            specs = [g['rotulo'] for g in d['grupos']] + [i['s'] for i in d['itens']]
            assert all(0 <= i['g'] < len(d['grupos']) for i in d['itens']), a['id']
            ks = [i['s']['k'] for i in d['itens']]
            assert len(ks) == len(set(ks)), a['id']
        elif a['mecanica'] == 'ordenar':
            specs = d['itens']
            assert sorted(d['ordem']) == list(range(len(d['itens']))), a['id']
            assert d['ordem'] != list(range(len(d['itens']))), a['id'] + ': ordem já resolvida'
        for s in specs:
            if s['t'] == 'fig':
                assert s['k'] in simbolos, f"{a['id']}: figura {s['k']} não existe"
        titulos.setdefault((a['instrucao'], json.dumps(d, sort_keys=True)), []).append(a['id'])
    rep = [v for v in titulos.values() if len(v) > 1]
    assert not rep, f'atividades repetidas: {rep}'


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    pasta = sys.argv[1]
    cf = os.path.join(RAIZ, 'conteudo', 'figuras.json')
    figuras = json.load(open(cf, encoding='utf-8'))
    for k, (arq, nome) in NOVAS.items():
        if k in figuras['simbolos']:
            continue
        figuras['simbolos'][k] = ler_svg(pasta, arq)
        figuras['nomes'][k] = nome
    NOMES.update({k: figuras['nomes'].get(k, k.replace('_', ' ')) for k in figuras['simbolos']})
    todas = distribuir(nivel1(), 'fis', 1, 11) + distribuir(nivel2(), 'fis', 2, 22) + distribuir(nivel3(), 'fis', 3, 33)
    validar(todas, figuras['simbolos'])
    json.dump(figuras, open(cf, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    destino = os.path.join(RAIZ, 'conteudo', 'atividades', 'fisica.json')
    json.dump({'materia': 'fisica', 'versao': 1, 'atividades': todas}, open(destino, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'física: {len(todas)} atividades; figuras: {len(figuras["simbolos"])}')


if __name__ == '__main__':
    main()
