#!/usr/bin/env python3
"""Banco de perguntas do final das histórias da Bíblia e a legenda de cada cena (para as perguntas de ordem).

Uso: python3 ferramentas/perguntas_historias.py      (a partir da pasta ilha-encantada)
     refaz só as perguntas e as legendas em conteudo/historias.json.

Por que existe: a mesma história pode ser ouvida muitas vezes, e as perguntas mudam a cada vez
(js/perguntas.js escolhe as que a criança ainda não viu). Cada pergunta tem:
  tipo     contar | quem | oque | onde | verdade | sentir   (a pergunta de ordem é montada pelo jogo com as legendas)
  quadro   posição na lista completa de quadros: a resposta aparece ali
  min      nível a partir do qual ela pode aparecer (contar usa o nível de Matemática; as outras, o de Leitura)
  opcoes   A PRIMEIRA É SEMPRE A CERTA; o jogo embaralha na tela. No nível 1 aparecem só as duas primeiras.
Regras: só pergunta o que foi narrado ou o que está no desenho (e então a pergunta diz "no desenho").
"""
import json, pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = RAIZ / 'conteudo' / 'historias.json'


# ---------- Figuras das respostas ----------
def R(nome, retrato): return {"nome": nome, "retrato": retrato}              # rosto do personagem (js/arte/retratos.js)
def F(nome, fig): return {"nome": nome, "fig": fig}                          # figura das atividades
def C(nome, cena, recorte): return {"nome": nome, "cena": cena, "recorte": recorte}   # pedaço de uma cena
def E(nome, rosto): return {"nome": nome, "rosto": rosto}                    # expressão do rosto


SIM, NAO = F('Sim', 'sim'), F('Não', 'nao')
ALEGRE, TRISTE, BRAVO, MEDO, SONO = E('Alegre', 'alegre'), E('Triste', 'triste'), E('Bravo', 'bravo'), E('Com medo', 'medo'), E('Com sono', 'sono')
DORMIR = 'dormindo'


def q(tipo, id, quadro, pergunta, opcoes, acerto, pista, min=1, **extras):
    return dict(id=id, tipo=tipo, quadro=quadro, min=min, pergunta=pergunta, opcoes=opcoes, acerto='Isso! ' + acerto, pista=pista, **extras)


def contar(id, quadro, pergunta, numeros, acerto, pista, min=1, **extras): return q('contar', id, quadro, pergunta, numeros, acerto, pista, min, **extras)
def quem(*a, **k): return q('quem', *a, **k)
def oque(*a, **k): return q('oque', *a, **k)
def onde(*a, **k): return q('onde', *a, **k)
def sentir(*a, **k): return q('sentir', *a, **k)
def sim(id, quadro, pergunta, acerto, pista, min=1, **extras): return q('verdade', id, quadro, pergunta, [SIM, NAO], acerto, pista, min, **extras)
def nao(id, quadro, pergunta, acerto, pista, min=1, **extras): return q('verdade', id, quadro, pergunta, [NAO, SIM], acerto, pista, min, **extras)


# semCena=True: a cena não ajuda (ou atrapalharia a contagem); a pista é só falada
SC = dict(semCena=True)

LEGENDAS, BANCO = {}, {}

# ===================== Histórias da Entrega 7 =====================
LEGENDAS['historia.daniel'] = {0: 'Daniel ajudava o rei.', 1: 'O rei fez uma lei.', 2: 'Daniel orou a Deus.', 3: 'Daniel foi colocado na cova.', 4: 'O anjo de Deus fechou a boca dos leões.', 5: 'O rei encontrou Daniel bem.'}
BANCO['historia.daniel'] = [
    contar('leoes', 4, 'Quantos leões aparecem no desenho?', [4, 2, 6], 'São quatro leões no desenho.', 'Olhe o desenho e conte os leões.'),
    contar('janelas', 2, 'Quantas janelas abertas aparecem no desenho?', [3, 1, 5], 'São três janelas abertas.', 'Olhe o quarto de Daniel e conte as janelas.'),
    contar('vezes', 2, 'Quantas vezes por dia Daniel orava a Deus?', [3, 1, 7], 'Daniel orava três vezes por dia.', 'É o mesmo número de janelas do desenho.', 2),
    quem('cova', 3, 'Quem foi colocado na cova dos leões?', [R('Daniel', 'daniel'), R('O rei', 'dario'), R('O anjo', 'anjo')], 'Foi Daniel.', 'Ele orava a Deus três vezes por dia.'),
    quem('boca', 4, 'Quem fechou a boca dos leões?', [R('O anjo de Deus', 'anjo'), R('O rei', 'dario'), R('Um guarda', 'soldado')], 'Deus enviou o seu anjo, e os leões não machucaram Daniel.', 'Olhe a luz no meio do desenho.'),
    quem('depressa', 5, 'Quem foi depressa até a cova de manhã?', [R('O rei', 'dario'), F('Um leão', 'leao'), R('Um guarda', 'soldado')], 'O rei foi bem cedo ver se Daniel estava bem.', 'Ele usa uma coroa.'),
    oque('animais', 4, 'Que animais estavam na cova?', [F('Leões', 'leao'), F('Ovelhas', 'ovelha'), F('Elefantes', 'elefante')], 'Eram leões.', 'Esse animal tem uma juba bem grande.'),
    oque('orando', 2, 'O que Daniel continuou fazendo depois da lei?', [C('Orando a Deus', 'dn6-oracao', '100 262 228 228'), F('Dormindo', DORMIR), F('Andando de barco', 'barco')], 'Daniel continuou orando a Deus.', 'Olhe o desenho: Daniel está de joelhos.'),
    oque('pedra', 3, 'Com o que fecharam a entrada da cova?', [C('Uma pedra', 'dn6-cova', '10 290 152 152'), F('Uma porta', 'porta'), F('Uma caixa', 'caixa')], 'Fecharam com uma pedra.', 'Olhe o que está ao lado da cova.'),
    nao('machucado', 4, 'Os leões machucaram Daniel?', 'Daniel saiu sem nenhum machucado.', 'Pense no que o anjo de Deus fez.'),
    nao('parou', 2, 'Daniel parou de orar por causa da lei?', 'Daniel continuou orando a Deus, como sempre.', 'Olhe o que Daniel está fazendo no quarto.'),
    sim('confiou', 5, 'Daniel confiou em Deus?', 'Daniel confiou em Deus, e Deus cuidou dele.', 'Pense em como Daniel saiu da cova.'),
    sentir('rei-triste', 3, 'Como o rei ficou quando Daniel foi para a cova?', [TRISTE, ALEGRE, BRAVO], 'O rei ficou muito triste e tentou salvar Daniel.', 'Olhe o rosto do rei no desenho.'),
    sentir('rei-alegre', 5, 'Como o rei ficou quando viu que Daniel estava bem?', [ALEGRE, TRISTE, BRAVO], 'O rei ficou muito alegre.', 'Olhe o rosto do rei no desenho.'),
]

LEGENDAS['historia.fornalha'] = {0: 'O rei fez uma estátua de ouro.', 1: 'Os três amigos não se ajoelharam.', 2: 'O rei ficou bravo.', 3: 'Os três amigos foram para a fornalha.', 4: 'O rei viu quatro homens no fogo.', 5: 'Os três amigos saíram do fogo.'}
BANCO['historia.fornalha'] = [
    contar('de-pe', 1, 'Quantos amigos ficaram de pé?', [3, 1, 6], 'Três amigos: Sadraque, Mesaque e Abednego.', 'Os músicos estão tocando. Conte os outros que estão de pé.'),
    contar('no-fogo', 4, 'Quantas pessoas o rei viu no meio do fogo?', [4, 2, 3], 'Quatro: os três amigos e o anjo que Deus enviou.', 'Olhe o fogo e conte todas as pessoas.'),
    contar('chamas', 3, 'Quantas chamas aparecem na fornalha?', [7, 4, 10], 'Sete chamas. O fogo ficou sete vezes mais quente.', 'Conte as chamas de cima e depois as de baixo.'),
    quem('fez', 0, 'Quem mandou fazer a estátua de ouro?', [R('O rei', 'nabuco'), C('Os três amigos', 'dn3-rei', '420 232 290 268'), R('Um anjo', 'anjo')], 'Foi o rei Nabucodonosor.', 'Ele usa uma coroa.'),
    quem('enviado', 4, 'Quem Deus enviou para cuidar dos três amigos?', [R('Um anjo', 'anjo'), R('Um soldado', 'soldado'), R('O rei', 'nabuco')], 'Deus enviou o seu anjo.', 'Olhe a pessoa de branco, toda brilhante.'),
    quem('amigos-de', 1, 'Sadraque, Mesaque e Abednego eram amigos de quem?', [R('De Daniel', 'daniel'), R('De Golias', 'golias'), R('De Noé', 'noe')], 'Eles eram amigos de Daniel.', 'É o mesmo homem que ficou na cova dos leões.', 2, **SC),
    oque('ouro', 0, 'De que era feita a estátua?', [C('De ouro', 'dn3-estatua', '441 40 250 250'), F('De madeira', 'madeira'), F('De gelo', 'gelo')], 'A estátua era de ouro.', 'Ela é amarela e brilha.'),
    oque('musica', 1, 'O que tocava para as pessoas se ajoelharem?', [C('Música', 'dn3-musica', '8 252 212 190'), F('Um sino', 'sino'), F('Um galo', 'galo')], 'Quando a música tocava, todos deviam se ajoelhar.', 'Olhe os músicos no canto do desenho.'),
    onde('levados', 3, 'Para onde levaram os três amigos?', [C('Para a fornalha', 'dn3-fornalha', '430 170 290 280'), F('Para um barco', 'barco'), F('Para uma montanha', 'montanha')], 'Para a fornalha, um forno cheio de fogo.', 'É um lugar muito, muito quente.'),
    nao('queimaram', 5, 'Os três amigos se queimaram?', 'Nem um fio de cabelo queimou.', 'Olhe como eles saíram do fogo.'),
    nao('adoraram', 2, 'Os três amigos adoraram a estátua?', 'Eles só adoravam a Deus.', 'Eles ficaram de pé quando a música tocou.'),
    sim('podia', 2, 'Os três amigos disseram que Deus podia livrá-los?', 'Eles confiavam em Deus.', 'Pense no que eles responderam ao rei.'),
    sentir('rei-bravo', 2, 'Como o rei ficou quando os três amigos não se ajoelharam?', [BRAVO, ALEGRE, MEDO], 'O rei ficou muito bravo.', 'Olhe o rosto do rei no trono.'),
    sentir('rei-espantado', 4, 'Como o rei ficou quando viu quatro homens no fogo?', [E('Espantado', 'admirado'), SONO, TRISTE], 'Ele ficou espantado, porque tinham colocado só três.', 'Olhe o rosto do rei no desenho.'),
]

LEGENDAS['historia.espias'] = {0: 'Josué mandou dois espias a Jericó.', 1: 'Os espias chegaram à casa de Raabe.', 2: 'Raabe escondeu os espias.', 3: 'Raabe falou sobre Deus.', 4: 'Os espias desceram pela corda.', 5: 'Os espias contaram tudo a Josué.'}
BANCO['historia.espias'] = [
    contar('espias', 0, 'Quantos espias Josué mandou?', [2, 5, 3], 'Josué mandou dois espias.', 'Olhe o desenho: quem está ouvindo Josué?'),
    contar('dias', 5, 'Quantos dias os espias ficaram escondidos no monte?', [3, 1, 7], 'Eles ficaram escondidos durante três dias.', 'Olhe o céu em cima do monte e conte os sóis.'),
    quem('escondeu', 2, 'Quem escondeu os espias?', [R('Raabe', 'raabe'), R('Josué', 'josue'), R('Um guarda', 'soldado')], 'Raabe escondeu os espias.', 'Ela morava em cima do muro da cidade.'),
    quem('mandou', 0, 'Quem mandou os espias para Jericó?', [R('Josué', 'josue'), R('Raabe', 'raabe'), R('Um rei', 'rei')], 'Foi Josué, o líder do povo.', 'Ele está apontando para a cidade.'),
    quem('contaram', 5, 'Para quem os espias contaram tudo?', [R('Para Josué', 'josue'), R('Para Raabe', 'raabe'), R('Para um guarda', 'soldado')], 'Eles voltaram e contaram tudo a Josué.', 'Foi ele quem mandou os espias.'),
    onde('linho', 2, 'Onde Raabe escondeu os espias?', [C('No meio do linho', 'js2-telhado', '150 296 290 200'), F('Debaixo da cama', 'cama'), F('Dentro de um barco', 'barco')], 'No terraço, no meio dos feixes de linho.', 'Olhe o terraço: há muitos feixes de uma planta.'),
    onde('casa', 1, 'Onde ficava a casa de Raabe?', [C('Em cima do muro', 'js2-casa', '420 36 272 272'), F('Na praia', 'praia'), F('Em cima de uma árvore', 'arvore')], 'A casa ficava em cima do muro da cidade.', 'Olhe para o alto do desenho.'),
    oque('corda', 4, 'O que os espias usaram para descer pela janela?', [C('Uma corda', 'js2-corda', '440 196 200 230'), F('Uma escada', 'escada'), F('Um balão', 'balao')], 'Eles desceram por uma corda.', 'Olhe o que está pendurado na janela.'),
    oque('cordao', 4, 'Que sinal Raabe combinou de colocar na janela?', [C('Um cordão vermelho', 'js2-corda', '446 108 170 170'), F('Um sino', 'sino'), F('Uma flor', 'flor')], 'Um cordão vermelho.', 'É comprido e vermelho. Olhe a janela de Raabe.'),
    oque('espia', 0, 'O que faz um espia?', [C('Vê um lugar e volta para contar', 'js2-josue', '392 130 340 340'), F('Faz bolo', 'bolo'), F('Dirige um trem', 'trem')], 'O espia vai ver como é um lugar e volta para contar.', 'Pense no trabalho que Josué deu aos dois homens.', 2),
    oque('mar', 3, 'O que Raabe sabia que Deus tinha aberto?', [C('O mar Vermelho', 'ex14-mar-aberto', '170 90 460 400'), F('Uma porta', 'porta'), F('Um presente', 'presente')], 'Ela sabia que Deus abriu o mar Vermelho.', 'Tinha muita água, e o povo passou no meio.', 2, **SC),
    nao('so-ela', 3, 'Raabe pediu proteção só para ela?', 'Ela pediu proteção para toda a família.', 'Pense no pai, na mãe e nos irmãos dela.'),
    sim('prometeram', 4, 'Os espias prometeram proteger a família de Raabe?', 'Eles prometeram e depois cumpriram.', 'Pense no combinado do cordão vermelho.'),
]

LEGENDAS['historia.jerico'] = {0: 'As portas de Jericó estavam fechadas.', 1: 'O povo andou em volta da cidade.', 3: 'No sétimo dia, o povo gritou.', 4: 'O muro caiu.', 5: 'A família de Raabe ficou em segurança.'}
BANCO['historia.jerico'] = [
    contar('sacerdotes', 1, 'Quantos sacerdotes estão tocando buzina?', [7, 3, 9], 'São sete sacerdotes.', 'Conte cada pessoa que está com uma buzina.'),
    contar('dias', 2, 'Durante quantos dias o povo deu uma volta por dia?', [6, 2, 4], 'Foram seis dias, uma volta em cada dia.', 'Olhe o céu e conte os sóis.'),
    contar('voltas', 3, 'Quantas voltas o povo deu no sétimo dia?', [7, 1, 3], 'No sétimo dia, foram sete voltas.', 'O número de voltas é igual ao número do dia: sétimo dia.', 2, **SC),
    quem('buscar', 5, 'Quem os espias foram buscar?', [C('Raabe e a família', 'js6-raabe', '196 246 360 250'), F('Os leões', 'leao'), R('Um rei', 'rei')], 'Eles cumpriram a promessa.', 'Os espias tinham feito uma promessa a ela.'),
    quem('mandou-gritar', 3, 'Quem mandou o povo gritar?', [R('Josué', 'josue'), R('Raabe', 'raabe'), R('Um sacerdote', 'sacerdote')], 'Josué mandou o povo gritar.', 'Ele era o líder do povo de Israel.'),
    oque('caiu', 4, 'O que caiu quando o povo gritou?', [C('O muro da cidade', 'js6-setimo', '516 78 164 164'), F('Uma árvore', 'arvore'), F('A chuva', 'nuvem_chuva')], 'O muro de Jericó caiu.', 'Olhe as pedras no chão.'),
    oque('buzina', 1, 'O que os sacerdotes tocavam?', [C('Buzinas de chifre', 'js6-setimo', '58 192 160 160'), F('Um tambor', 'tambor'), F('Um violão', 'violao')], 'Buzinas feitas de chifre de carneiro.', 'Olhe o que eles levam na boca.'),
    oque('arca', 1, 'O que era a arca da aliança?', [C('Uma caixa coberta de ouro', 'js6-marcha', '24 272 190 160'), F('Um barco', 'barco'), F('Uma casa', 'casa')], 'Era uma caixa especial, coberta de ouro.', 'Olhe o que os sacerdotes carregam.', 2),
    oque('gritou', 3, 'O que o povo fez na última volta?', [C('Gritou bem forte', 'js6-setimo', '560 268 234 200'), F('Dormiu', DORMIR), F('Foi pescar', 'peixe')], 'O povo gritou bem forte.', 'Olhe a boca das pessoas no desenho.'),
    onde('descanso', 2, 'Para onde o povo ia depois de cada volta?', [C('Para o acampamento', 'js6-seis', '6 392 108 108'), F('Para o mar', 'onda'), F('Para a escola', 'escola')], 'Eles iam descansar no acampamento.', 'Era um lugar cheio de tendas.'),
    nao('abertas', 0, 'As portas de Jericó estavam abertas?', 'Ninguém entrava e ninguém saía.', 'Olhe a porta no desenho.'),
    nao('conversando', 1, 'O povo ia conversando enquanto andava?', 'Todos iam em silêncio.', 'Só dava para ouvir as buzinas.'),
    sim('vitoria', 4, 'Foi Deus quem deu a vitória ao povo?', 'Deus deu Jericó ao povo.', 'O povo só andou, tocou e gritou, e o muro caiu.'),
]

LEGENDAS['historia.eliseu'] = {0: 'Eliseu avisou o rei de Israel.', 1: 'Os soldados cercaram a cidade.', 2: 'Eliseu orou a Deus.', 3: 'O ajudante viu os carros de fogo.', 4: 'Eliseu levou os soldados até Samaria.', 5: 'Os soldados comeram e voltaram para casa.'}
BANCO['historia.eliseu'] = [
    contar('fila', 4, 'Quantos soldados estão andando atrás de Eliseu?', [5, 2, 3], 'São cinco soldados.', 'Conte os capacetes.'),
    contar('pedra', 0, 'Quantos soldados estão escondidos atrás da pedra?', [4, 2, 6], 'Quatro soldados. Eliseu avisava o rei onde eles iam ficar.', 'Olhe atrás da pedra e conte os capacetes.'),
    contar('paes', 5, 'Quantos pães estão na mesa?', [6, 3, 8], 'São seis pães.', 'Olhe a mesa e conte os pães.'),
    quem('medo', 1, 'Quem ficou com muito medo?', [R('O ajudante de Eliseu', 'ajudante'), R('Eliseu', 'eliseu'), R('O rei', 'reiIsrael')], 'O ajudante ficou com medo quando viu os soldados.', 'Ele está com os braços para cima.'),
    quem('orou', 2, 'Quem orou a Deus?', [R('Eliseu', 'eliseu'), R('Um soldado', 'soldado'), R('O rei', 'reiIsrael')], 'Eliseu orou, e Deus respondeu.', 'Ele está de olhos fechados.'),
    oque('viu', 3, 'O que o ajudante viu no monte?', [C('Cavalos e carros de fogo', 'rs6-fogo', '40 60 300 230'), F('Ovelhas', 'ovelha'), F('Um arco-íris', 'arco_iris')], 'Deus estava cuidando deles.', 'Olhe o monte: tudo brilha como fogo.'),
    oque('dar', 5, 'O que Eliseu mandou dar aos soldados?', [C('Pão e água', 'rs6-banquete', '148 294 152 152'), F('Uma bola', 'bola'), F('Um presente', 'presente')], 'Eliseu foi bom até com quem queria fazer mal a ele.', 'Olhe o que está em cima da mesa.'),
    oque('profeta', 0, 'O que faz um profeta?', [C('Fala em nome de Deus', 'rs6-aviso', '30 232 240 240'), F('Dirige um trem', 'trem'), F('Faz bolo', 'bolo')], 'O profeta fala em nome de Deus.', 'Pense no trabalho de Eliseu.', 2),
    onde('samaria', 4, 'Para onde Eliseu levou os soldados?', [C('Para uma cidade', 'rs6-caminho', '540 40 222 222'), F('Para o mar', 'onda'), F('Para um barco', 'barco')], 'Para a cidade de Samaria.', 'Olhe o lugar no alto do morro.'),
    nao('sozinhos', 3, 'Eliseu e o ajudante estavam sozinhos?', 'Deus estava com eles e cuidava deles.', 'Olhe tudo o que apareceu no monte.'),
    nao('ferir', 5, 'Eliseu deixou ferir os soldados?', 'Ele mandou dar comida e água.', 'Olhe o que os soldados estão fazendo na mesa.'),
    sim('voltaram', 5, 'No fim, os soldados voltaram para casa?', 'Eles comeram, beberam e voltaram para casa.', 'Pense no que aconteceu depois do banquete.'),
    sentir('ajudante-medo', 1, 'Como o ajudante ficou quando viu os soldados?', [MEDO, ALEGRE, BRAVO], 'Ele ficou com muito medo.', 'Olhe o rosto dele no desenho.'),
]

LEGENDAS['historia.isaias'] = {0: 'Isaías viu o trono no templo.', 1: 'Os serafins diziam que Deus é santo.', 2: 'A casa se encheu de fumaça.', 3: 'Um serafim trouxe uma brasa do altar.', 4: 'Isaías disse que estava pronto para ir.'}
BANCO['historia.isaias'] = [
    contar('asas', 1, 'Quantas asas o serafim do meio tem?', [6, 2, 4], 'São seis asas.', 'Duas em cima, duas do lado e duas embaixo. Conte todas!'),
    contar('serafins', 1, 'Quantos serafins aparecem no desenho?', [3, 1, 5], 'São três serafins no desenho.', 'Olhe bem: tem serafim grande e serafim pequeno.'),
    quem('visao', 0, 'Quem teve essa visão?', [R('Isaías', 'isaias'), R('Davi', 'davi'), R('Noé', 'noe')], 'Foi Isaías.', 'O nome dele está no nome da história.'),
    oque('trono', 0, 'O que Isaías viu no templo?', [C('Um trono muito alto', 'is6-trono', '250 20 300 290'), F('Um barco', 'barco'), F('Uma pipa', 'pipa')], 'Ele viu o Senhor num trono muito alto.', 'Olhe para a luz no alto do desenho.'),
    oque('fumaca', 2, 'O que encheu a casa?', [C('Fumaça', 'is6-fumaca', '480 286 180 180'), F('Água', 'onda'), F('Balões', 'balao')], 'A casa se encheu de fumaça.', 'Parece uma nuvem.'),
    oque('brasa', 3, 'O que o serafim trouxe do altar?', [C('Uma brasa', 'is6-brasa', '436 190 146 146'), F('Uma flor', 'flor'), F('Um livro', 'livro')], 'Uma brasa do altar.', 'Ela brilha como fogo.'),
    oque('respondeu', 4, 'O que Isaías respondeu?', [C('Que estava pronto para ir', 'is6-envio', '142 176 280 280'), F('Que ia dormir', DORMIR), F('Que ia jogar bola', 'bola')], 'Isaías quis servir a Deus.', 'Olhe o braço dele levantado.'),
    oque('profeta', 5, 'O que faz um profeta?', [C('Fala em nome de Deus', 'is6-envio', '142 176 280 280'), F('Dirige um trem', 'trem'), F('Faz bolo', 'bolo')], 'O profeta fala em nome de Deus.', 'Pense no trabalho que Deus deu a Isaías.', 2),
    sim('santo', 1, 'Os serafins diziam que Deus é santo?', 'Santo quer dizer que em Deus não há nada de errado.', 'Pense no que eles diziam uns aos outros.'),
    sim('perdoou', 3, 'Deus perdoou Isaías?', 'Deus perdoou os pecados de Isaías.', 'A brasa era o sinal do perdão.'),
    nao('mexer', 3, 'Criança pode mexer com brasa e fogo em casa?', 'Brasa queima. Quem cuida do fogo é o adulto.', 'Brasa é muito quente.'),
    nao('duas-asas', 1, 'Cada serafim tinha só duas asas?', 'Cada serafim tinha seis asas.', 'Conte as asas do serafim do meio.'),
    sentir('isaias-medo', 2, 'Como Isaías ficou quando a casa se encheu de fumaça?', [MEDO, ALEGRE, BRAVO], 'Ele ficou com medo, porque viu como Deus é santo.', 'Olhe o rosto de Isaías.'),
]

LEGENDAS['historia.cego'] = {0: 'Jesus viu um homem que não enxergava.', 1: 'Jesus passou barro nos olhos do homem.', 2: 'O homem lavou os olhos no tanque.', 3: 'Os vizinhos ficaram admirados.', 5: 'O homem encontrou Jesus de novo.'}
BANCO['historia.cego'] = [
    contar('vizinhos', 3, 'Quantos vizinhos aparecem no desenho?', [4, 2, 6], 'São quatro vizinhos.', 'O homem está no meio. Conte as outras pessoas.'),
    contar('discipulos', 0, 'Quantos discípulos estão atrás de Jesus?', [3, 1, 5], 'São três discípulos no desenho.', 'Jesus está de costas, com a faixa vermelha. Conte quem está atrás dele.'),
    quem('curou', 1, 'Quem curou o homem?', [R('Jesus', 'jesus'), R('Um vizinho', 'vizinho'), F('Uma médica', 'medica')], 'Jesus curou o homem.', 'Ele passou barro nos olhos do homem.'),
    quem('pais', 4, 'Quem foi chamado para falar sobre o homem?', [R('O pai e a mãe dele', 'pais'), R('Um soldado', 'soldado'), F('Os leões', 'leao')], 'Chamaram o pai e a mãe dele.', 'Eles conheciam o homem desde bebê.', 2),
    oque('barro', 1, 'O que Jesus passou nos olhos do homem?', [C('Barro', 'jo9-barro', '66 360 190 130'), F('Mel', 'mel'), F('Leite', 'leite')], 'Jesus passou barro.', 'É terra molhada.'),
    oque('depois', 2, 'O que aconteceu depois que o homem se lavou?', [C('Ele começou a enxergar', 'jo9-siloe', '292 200 200 180'), F('Ele dormiu', DORMIR), F('Ele viajou de avião', 'aviao')], 'Pela primeira vez, ele enxergou.', 'Olhe os olhos dele no desenho.'),
    oque('adorou', 5, 'O que o homem fez quando encontrou Jesus de novo?', [C('Adorou Jesus', 'jo9-cre', '170 196 420 290'), F('Foi dormir', DORMIR), F('Foi pescar', 'peixe')], 'Ele creu em Jesus e o adorou.', 'Olhe o desenho: o homem está de joelhos.'),
    onde('siloe', 2, 'Onde o homem lavou os olhos?', [C('No tanque de Siloé', 'jo9-siloe', '200 190 400 300'), F('Na banheira', 'banheira'), F('Na chuva', 'nuvem_chuva')], 'No tanque de Siloé.', 'É um lugar cheio de água.'),
    nao('culpa', 0, 'O homem era cego porque fez alguma coisa errada?', 'Jesus disse que a culpa não era dele nem dos pais.', 'Pense no que Jesus respondeu aos discípulos.'),
    nao('antes', 0, 'Antes de encontrar Jesus, o homem enxergava?', 'Ele era cego desde que nasceu.', 'Olhe os olhos dele no desenho.'),
    sim('agora', 3, 'No fim da história, o homem enxergava?', 'Antes ele era cego, e agora ele via.', 'Pense no que aconteceu depois do tanque.'),
    sentir('homem-alegre', 2, 'Como o homem está no desenho?', [ALEGRE, TRISTE, BRAVO], 'Ele está alegre, porque agora enxerga.', 'Olhe o rosto dele no desenho.'),
    sentir('vizinhos-admirados', 3, 'Como os vizinhos ficaram?', [E('Admirados', 'admirado'), E('Com sono', 'sono'), E('Bravos', 'bravo')], 'Eles ficaram admirados com o que aconteceu.', 'Olhe o rosto dos vizinhos.'),
]

# ===================== Histórias que já existiam =====================
LEGENDAS['historia.jo6'] = {0: 'Muita gente seguia Jesus.', 1: 'Jesus subiu ao monte.', 2: 'Um rapaz tinha pães e peixinhos.', 3: 'Jesus deu graças pelos pães.', 4: 'Sobraram doze cestos cheios.'}
BANCO['historia.jo6'] = [
    contar('peixinhos', 2, 'Quantos peixinhos o rapaz tinha?', [2, 5, 12], 'Eram dois peixinhos.', 'Olhe o desenho e conte os peixinhos.'),
    contar('paes', 2, 'Quantos pães o rapaz tinha?', [5, 2, 12], 'Eram cinco pães.', 'Olhe o desenho e conte os pães.'),
    contar('cestos', 4, 'Quantos cestos ficaram cheios de pedaços?', [12, 5, 10], 'Foram doze cestos.', 'Olhe o desenho e conte os cestos.', 2),
    quem('rapaz', 2, 'Quem tinha os pães e os peixinhos?', [R('Um rapaz', 'rapaz'), R('André', 'andre'), R('Filipe', 'filipe')], 'Eram de um rapaz.', 'Olhe quem está segurando um cesto.'),
    quem('milagre', 3, 'Quem fez o milagre dos pães?', [R('Jesus', 'jesus'), R('André', 'andre'), R('Filipe', 'filipe')], 'Jesus alimentou a multidão.', 'Ele está de costas, com a faixa vermelha.'),
    oque('comida', 2, 'O que o rapaz tinha para comer?', [C('Pães e peixinhos', 'jo6-menino', '262 336 164 164'), F('Bolo', 'bolo'), F('Pizza', 'pizza')], 'Cinco pães e dois peixinhos.', 'Olhe a toalha no chão.'),
    oque('gracas', 3, 'O que Jesus fez antes de repartir os pães?', [C('Agradeceu a Deus', 'jo6-gracas', '290 196 220 220'), F('Foi dormir', DORMIR), F('Foi pescar', 'peixe')], 'Jesus agradeceu a Deus.', 'Olhe os braços dele no desenho.'),
    oque('sobras', 4, 'O que Jesus mandou fazer com os pedaços que sobraram?', [C('Recolher nos cestos', 'jo6-cestos', '106 284 206 206'), F('Jogar no mar', 'onda'), F('Dar aos passarinhos', 'passarinho')], 'Para que nada se perdesse.', 'Olhe onde estão os pedaços de pão.'),
    onde('grama', 3, 'Onde o povo se sentou?', [C('Na grama', 'jo6-gracas', '20 204 210 200'), F('Na praia', 'praia'), F('Em cadeiras', 'cadeira')], 'Jesus mandou que todos se sentassem na grama.', 'Olhe o chão do desenho: é verde.'),
    onde('monte', 1, 'Onde Jesus se sentou com os discípulos?', [C('Num monte', 'jo6-monte', '420 210 360 230'), F('Num barco', 'barco'), F('Numa casa', 'casa')], 'Jesus subiu a um monte.', 'Era um lugar alto.'),
    sim('satisfeitos', 4, 'Todo mundo comeu e ficou satisfeito?', 'Todos ficaram satisfeitos, e ainda sobrou pão.', 'Olhe quanto pão sobrou.'),
    nao('facil', 1, 'Filipe achou fácil comprar pão para toda aquela gente?', 'Ele disse que nem com muito dinheiro daria.', 'Era gente demais!', 2),
]

LEGENDAS['historia.criancas'] = {0: 'As crianças foram levadas até Jesus.', 1: 'Os discípulos tentaram impedir.', 2: 'Jesus abençoou as crianças.'}
BANCO['historia.criancas'] = [
    contar('perto', 2, 'Quantas crianças estão perto de Jesus?', [4, 2, 5], 'São quatro crianças.', 'Olhe o desenho e conte as crianças.'),
    contar('levou', 0, 'Quantas crianças a família está levando no desenho?', [3, 1, 5], 'São três crianças no desenho.', 'Olhe o desenho e conte as crianças.'),
    quem('abencoou', 2, 'Quem abençoou as crianças?', [R('Jesus', 'jesus'), R('Um soldado', 'soldado'), R('Um rei', 'rei')], 'Jesus abençoou as crianças.', 'Olhe quem está no meio delas.'),
    quem('impedir', 1, 'Quem tentou impedir as crianças de chegar perto?', [C('Os discípulos', 'mc10-discipulos', '395 214 240 230'), R('A mãe das crianças', 'mae'), R('Um soldado', 'soldado')], 'Mas Jesus não concordou com eles.', 'Olhe quem está com o braço esticado.'),
    quem('levados', 0, 'Quem foi levado até Jesus?', [C('As crianças', 'mc10-chegada', '214 318 220 150'), F('As ovelhas', 'ovelha'), F('Os camelos', 'camelo')], 'As crianças foram levadas até Jesus.', 'Elas são pequenas.'),
    quem('como-quem', 3, 'Jesus disse que é preciso receber o reino de Deus como quem?', [C('Como uma criança', 'mc10-bencao', '222 300 96 112'), R('Como um rei', 'rei'), R('Como um soldado', 'soldado')], 'Como uma criança.', 'Olhe quem está perto de Jesus.', 2),
    oque('fez', 2, 'O que Jesus fez com as crianças?', [C('Pegou nos braços e abençoou', 'mc10-bencao', '230 226 340 250'), F('Fechou a porta', 'porta'), F('Deu uma bola', 'bola')], 'Jesus pegou as crianças nos braços e as abençoou.', 'Olhe as mãos de Jesus.'),
    sim('podiam', 1, 'As crianças podiam chegar perto de Jesus?', 'Jesus mostrou que as crianças podiam vir até ele.', 'Pense no que Jesus fez com as crianças.'),
    nao('gostou', 1, 'Jesus gostou quando tentaram impedir as crianças?', 'Jesus não concordou.', 'Ele queria as crianças perto dele.'),
    nao('premio', 4, 'As crianças precisavam ganhar um prêmio para chegar perto de Jesus?', 'Jesus recebeu as crianças sem pedir nada.', 'Pense em como Jesus acolheu todas elas.', 3),
    sentir('alegres', 2, 'Como as crianças estão no desenho?', [E('Alegres', 'alegre'), E('Tristes', 'triste'), E('Bravas', 'bravo')], 'Elas estão alegres perto de Jesus.', 'Olhe o rosto das crianças.'),
]

LEGENDAS['historia.aves'] = {}        # é um ensino, não uma sequência de acontecimentos: sem pergunta de ordem
BANCO['historia.aves'] = [
    contar('aves', 0, 'Quantas aves voam no céu?', [5, 3, 7], 'São cinco aves.', 'Olhe o céu e conte as aves.'),
    contar('familia', 2, 'Quantas pessoas tem a família do desenho?', [3, 1, 5], 'São três pessoas.', 'Conte a mãe, o pai e a criança.'),
    quem('ensinou', 0, 'Quem ensinou sobre as aves e os lírios?', [R('Jesus', 'jesus'), R('Um rei', 'rei'), R('Noé', 'noe')], 'Foi Jesus.', 'Ele está de branco, com uma faixa vermelha.'),
    oque('olhar', 0, 'O que Jesus mandou olhar no céu?', [F('As aves', 'passarinho'), F('Os aviões', 'aviao'), F('Os balões', 'balao')], 'Jesus falou das aves do céu.', 'Elas têm asas e cantam.'),
    oque('crescia', 1, 'O que crescia no campo?', [C('Lírios', 'mt6-lirios', '120 270 190 190'), F('Cogumelos', 'cogumelo'), F('Abacaxis', 'abacaxi')], 'Jesus falou dos lírios do campo.', 'São brancos no desenho.'),
    oque('lirio', 1, 'O que é um lírio?', [C('Uma flor', 'mt6-lirios', '90 360 120 110'), F('Um peixe', 'peixe'), F('Um pão', 'pao')], 'O lírio é uma flor.', 'Olhe o desenho do campo.'),
    oque('buscar', 3, 'O que Jesus ensinou a buscar primeiro?', [C('O reino de Deus', 'mt6-aves', '560 200 200 200'), F('Muito dinheiro', 'saco_moedas'), F('Muitos brinquedos', 'ursinho')], 'Primeiro, o reino de Deus.', 'Não é uma coisa que se compra.', 2, **SC),
    onde('voam', 0, 'Onde as aves voam?', [C('No céu', 'mt6-aves', '150 20 220 220'), F('No mar', 'onda'), F('Debaixo da terra', 'minhoca')], 'Elas voam no céu.', 'Olhe para o alto do desenho.'),
    sim('cuida', 0, 'Deus cuida das aves?', 'Deus cuida das aves e cuida de você.', 'Pense no que Jesus ensinou sobre as aves.'),
    nao('esquece', 2, 'Deus se esquece das pessoas?', 'As pessoas têm muito valor para Deus.', 'O Pai conhece as nossas necessidades.'),
    nao('amanha', 4, 'Jesus ensinou a viver preocupado com o amanhã?', 'Jesus ensinou a não viver preocupado.', 'Pense no cuidado de Deus com as aves.', 3),
]

LEGENDAS['historia.samaritano'] = {0: 'Um homem ficou ferido no caminho.', 1: 'O samaritano cuidou das feridas.', 2: 'O samaritano levou o homem para a hospedaria.'}
FOI_EMBORA = ('lc10-estrada', '586 214 190 136')
AJUDOU = ('lc10-samaritano', '178 196 304 304')
BURRINHO = ('lc10-samaritano', '550 262 186 186')
BANCO['historia.samaritano'] = [
    contar('passaram', 0, 'Quantas pessoas passaram sem ajudar?', [2, 4, 1], 'Duas pessoas: um sacerdote e um levita.', 'Olhe quem vai embora pela estrada.'),
    contar('moedas', 2, 'Quantas moedas aparecem no desenho?', [2, 5, 3], 'Duas moedas.', 'Olhe a mão do samaritano.'),
    quem('ajudou', 1, 'Quem ajudou o homem ferido?', [R('O samaritano', 'samaritano'), C('O sacerdote', 'lc10-estrada', '592 228 96 110'), C('O levita', 'lc10-estrada', '684 226 92 104')], 'O samaritano teve compaixão.', 'Ele parou perto do homem.'),
    quem('ferido', 0, 'Quem precisava de ajuda?', [C('O homem ferido', 'lc10-estrada', '142 322 174 174'), C('O burrinho', *BURRINHO), C('O levita', 'lc10-estrada', '684 226 92 104')], 'Ele ficou ferido no caminho.', 'Olhe quem está deitado no chão.'),
    quem('contou', 0, 'Quem contou essa história?', [R('Jesus', 'jesus'), R('Davi', 'davi'), R('Moisés', 'moises')], 'Jesus contou essa história.', 'Ele nasceu em Belém.', **SC),
    oque('fez', 1, 'O que o samaritano fez quando viu o homem ferido?', [C('Cuidou das feridas', *AJUDOU), C('Foi embora', *FOI_EMBORA), F('Dormiu', DORMIR)], 'Ele chegou perto e cuidou das feridas.', 'Olhe a mão dele no desenho.'),
    oque('animal', 1, 'Que animal aparece no desenho com o samaritano?', [C('Um burrinho', *BURRINHO), F('Um leão', 'leao'), F('Uma girafa', 'girafa')], 'É um burrinho.', 'Ele tem orelhas compridas.'),
    oque('ensina', 2, 'O que essa história ensina?', [C('Ajudar quem precisa', *AJUDOU), C('Ir embora', *FOI_EMBORA), F('Dormir', DORMIR)], 'Jesus ensinou a ajudar quem precisa.', 'Pense no que o samaritano fez.'),
    onde('hospedaria', 2, 'Para onde o samaritano levou o homem?', [C('Para uma hospedaria', 'lc10-hospedaria', '522 128 222 222'), F('Para um barco', 'barco'), F('Para a escola', 'escola')], 'Lá continuaram cuidando dele.', 'É uma casa para quem está viajando.'),
    nao('pararam', 0, 'O sacerdote e o levita pararam para ajudar?', 'Eles passaram e não ajudaram.', 'Olhe para onde eles estão indo.'),
    sim('pagou', 2, 'O samaritano pagou para cuidarem do homem?', 'Ele pagou para continuarem cuidando dele.', 'Olhe as moedas no desenho.'),
]

LEGENDAS['historia.casas'] = {}       # é uma comparação, não uma sequência de acontecimentos: sem pergunta de ordem
NA_ROCHA, CAIDA = ('mt7-rocha', '284 186 270 236'), ('mt7-areia', '290 296 220 130')
BANCO['historia.casas'] = [
    contar('casas', 0, 'Quantas casas Jesus comparou nessa história?', [2, 1, 4], 'Duas casas: uma na rocha e outra na areia.', 'Uma casa ficou firme e a outra caiu.', **SC),
    quem('contou', 0, 'Quem contou sobre as duas casas?', [R('Jesus', 'jesus'), R('Noé', 'noe'), R('Um rei', 'rei')], 'Foi Jesus.', 'Ele nasceu em Belém.', **SC),
    oque('veio', 1, 'O que veio contra as casas?', [F('Chuva e vento', 'nuvem_chuva'), F('Neve', 'neve'), F('Um leão', 'leao')], 'Vieram chuva, rios e ventos.', 'Olhe o céu do desenho.'),
    oque('firme', 1, 'O que aconteceu com a casa na rocha?', [C('Ficou firme', *NA_ROCHA), C('Caiu', *CAIDA), F('Saiu voando', 'vento')], 'Ela ficou firme.', 'Olhe a casa no desenho.'),
    oque('praticar', 4, 'O que é praticar o que Jesus ensinou?', [C('Ajudar e perdoar', *AJUDOU), E('Brigar', 'bravo'), F('Dormir o dia todo', DORMIR)], 'É amar, perdoar e cuidar dos outros.', 'Pense em coisas boas para o próximo.', 3, **SC),
    onde('nao-caiu', 1, 'Onde ficava a casa que não caiu?', [C('Em cima da rocha', *NA_ROCHA), F('Em cima da areia', 'praia'), F('Em cima de uma árvore', 'arvore')], 'A rocha é firme.', 'É um lugar duro e forte.'),
    onde('caiu', 2, 'Onde ficava a casa que caiu?', [F('Em cima da areia', 'praia'), C('Em cima da rocha', *NA_ROCHA), F('Em cima de uma árvore', 'arvore')], 'A areia não é firme.', 'É um lugar fofo, como a praia.'),
    sim('rocha', 1, 'A casa na rocha ficou firme na chuva?', 'Ela estava em cima da rocha.', 'Olhe a casa no desenho.'),
    nao('areia', 2, 'A casa na areia ficou de pé?', 'Ela caiu na tempestade.', 'Olhe o que sobrou da casa.'),
    nao('basta', 2, 'É só ouvir o que Jesus ensinou?', 'É preciso ouvir e praticar.', 'Pense na casa em cima da rocha.', 2, **SC),
]

LEGENDAS['historia.criacao'] = {0: 'Deus criou a luz.', 1: 'Deus fez a terra, as plantas e as árvores.', 2: 'Deus colocou o sol, a lua e as estrelas no céu.', 3: 'Deus criou os peixes, as aves e os animais.', 4: 'Deus criou o homem e a mulher, e depois descansou.'}
BANCO['historia.criacao'] = [
    contar('sois', 2, 'Quantos sóis Deus colocou no céu?', [1, 3, 2], 'Um sol para iluminar o dia.', 'Olhe o desenho do céu e conte os sóis.'),
    contar('peixes', 3, 'Quantos peixes estão nadando no mar?', [4, 2, 6], 'São quatro peixes.', 'Olhe a água e conte os peixes.'),
    contar('aves', 3, 'Quantas aves voam no céu?', [3, 5, 2], 'São três aves.', 'Olhe lá em cima e conte as aves.'),
    contar('descanso', 4, 'Em que dia Deus descansou?', [7, 1, 6], 'No sétimo dia Deus descansou.', 'Foram seis dias criando. O descanso veio depois.', 2, **SC),
    quem('sexto', 4, 'Quem Deus criou também no sexto dia?', [C('O homem e a mulher', 'gn2-descanso', '314 284 172 172'), F('A lua', 'lua'), F('O sol', 'sol')], 'Deus criou o homem e a mulher.', 'São duas pessoas.'),
    oque('primeiro-dia', 0, 'O que Deus criou no primeiro dia?', [C('A luz', 'gn1-luz', '340 20 420 400'), F('Os peixes', 'peixe'), F('As árvores', 'arvore')], 'Deus criou a luz.', 'Ela brilha no desenho.'),
    oque('noite', 2, 'O que Deus colocou no céu para a noite?', [C('A lua e as estrelas', 'gn1-ceu', '440 50 330 330'), F('O sol', 'sol'), F('Uma nuvem', 'nuvem')], 'A lua e as estrelas.', 'Olhe o lado escuro do desenho.'),
    oque('plantas', 1, 'O que nasceu da terra no terceiro dia?', [C('Plantas e árvores', 'gn1-terra', '400 200 370 290'), F('Carros', 'carro'), F('Peixes', 'peixe')], 'Nasceram plantas e árvores com frutos.', 'Olhe o que está em cima da terra.'),
    oque('voar', 3, 'Que bichos Deus criou para voar?', [F('As aves', 'passarinho'), F('Os peixes', 'peixe'), F('As ovelhas', 'ovelha')], 'As aves voam no céu.', 'Eles têm asas.'),
    oque('alimento', 6, 'O que Deus deu às pessoas como alimento?', [C('Plantas e frutos', 'gn1-terra', '530 200 150 150'), F('Pedras', 'rocha'), F('Brinquedos', 'ursinho')], 'Plantas e frutos.', 'Nascem da terra.', 3),
    onde('mar', 3, 'Onde Deus colocou os peixes?', [C('No mar', 'gn1-animais', '30 270 340 210'), F('Nas nuvens', 'nuvem'), F('Nas árvores', 'arvore')], 'Os peixes vivem no mar.', 'Olhe onde eles estão nadando.'),
    sim('muito-bom', 4, 'Tudo o que Deus fez era muito bom?', 'Deus viu tudo, e era muito bom.', 'Pense no que Deus viu depois de criar tudo.'),
    nao('setimo', 4, 'No sétimo dia, Deus criou mais animais?', 'No sétimo dia, Deus descansou.', 'Pense no que Deus fez no último dia.'),
]

LEGENDAS['historia.noe'] = {0: 'Noé construiu a arca.', 1: 'Os animais entraram na arca.', 2: 'Choveu muito.', 3: 'A pomba trouxe uma folha.', 4: 'O arco-íris apareceu no céu.'}
BANCO['historia.noe'] = [
    contar('girafas', 1, 'Quantas girafas estão entrando na arca?', [2, 4, 1], 'Duas girafas, de dois em dois.', 'Olhe o desenho e conte as girafas.'),
    contar('elefantes', 1, 'Quantos elefantes estão entrando na arca?', [2, 3, 5], 'Dois elefantes, de dois em dois.', 'Olhe o desenho e conte os elefantes.'),
    contar('folhas', 3, 'Quantas folhas a pomba trouxe no bico?', [1, 3, 2], 'Uma folha de oliveira.', 'Olhe o bico da pomba.'),
    contar('dias', 2, 'Quantos dias choveu sobre a terra?', [40, 7, 100], 'Quarenta dias e quarenta noites.', 'A história diz: quarenta dias e quarenta noites.', 3, **SC),
    quem('construiu', 0, 'Quem construiu a arca?', [R('Noé', 'noe'), R('Davi', 'davi'), R('Moisés', 'moises')], 'Noé construiu a arca.', 'O nome dele está no nome da história.'),
    quem('entrou', 1, 'Quem entrou na arca com Noé?', [C('A família e os animais', 'gn7-animais', '380 232 268 268'), R('O faraó', 'farao'), R('Um soldado', 'soldado')], 'A família de Noé e os animais.', 'Olhe quem está perto da arca.'),
    oque('arca', 0, 'O que era a arca de Noé?', [C('Um barco muito grande', 'gn7-chuva', '250 166 300 300'), F('Um carro', 'carro'), F('Um avião', 'aviao')], 'A arca era um barco muito grande.', 'Ela ficava em cima da água.'),
    oque('ave', 3, 'Que ave trouxe a folha?', [C('Uma pomba', 'gn8-pomba', '440 36 214 214'), F('Uma coruja', 'coruja'), F('Um pinguim', 'pinguim')], 'Foi a pomba.', 'Ela é branca no desenho.'),
    oque('bico', 3, 'O que a pomba trouxe no bico?', [F('Uma folha', 'folha'), F('Um peixe', 'peixe'), F('Uma flor', 'flor')], 'Uma folha de oliveira.', 'Olhe o bico da pomba.'),
    oque('sinal', 4, 'O que Deus pôs nas nuvens como sinal da promessa?', [F('O arco-íris', 'arco_iris'), F('Uma estrela', 'estrela'), F('Uma pipa', 'pipa')], 'O arco-íris.', 'Tem muitas cores.'),
    sim('tudo', 0, 'Noé fez tudo como Deus mandou?', 'Noé obedeceu a Deus.', 'Olhe a arca no desenho.'),
    nao('afundou', 2, 'A arca afundou?', 'A arca boiava em cima das águas.', 'Olhe a arca no desenho.'),
    sim('corvo', 6, 'Antes da pomba, Noé soltou um corvo?', 'Primeiro o corvo, depois a pomba.', 'Era uma ave preta.', 3, **SC),
]

LEGENDAS['historia.abraao'] = {0: 'Abrão saiu da sua terra.', 1: 'Abrão olhou as estrelas.', 2: 'Nasceu o bebê Isaque.'}
ESTRELAS = ('gn15-estrelas', '470 20 300 260')
BANCO['historia.abraao'] = [
    contar('ovelhas', 0, 'Quantas ovelhas estão viajando com Abrão?', [4, 2, 5], 'São quatro ovelhas.', 'Olhe o caminho e conte as ovelhas.'),
    contar('anos', 4, 'Quantos anos Abraão tinha quando Isaque nasceu?', [100, 10, 50], 'Ele tinha cem anos.', 'Ele era bem velhinho: cem anos.', 3, **SC),
    quem('nasceu', 2, 'Quem nasceu na família de Abraão e Sara?', [C('O bebê Isaque', 'gn21-isaque', '226 236 168 168'), F('Uma ovelha', 'ovelha'), R('Um rei', 'rei')], 'Nasceu Isaque.', 'Olhe o que Sara tem nos braços.'),
    quem('mae', 2, 'Quem era a mãe de Isaque?', [R('Sara', 'sara'), R('Maria', 'maria'), R('Raabe', 'raabe')], 'Sara era a mãe de Isaque.', 'Ela está com o bebê no colo.'),
    oque('olhou', 1, 'O que Abrão olhou no céu?', [C('As estrelas', *ESTRELAS), F('Os aviões', 'aviao'), F('O arco-íris', 'arco_iris')], 'Abrão olhou as estrelas.', 'Elas brilham à noite.'),
    oque('animais', 0, 'Que animais aparecem no desenho com Abrão?', [F('Ovelhas', 'ovelha'), F('Leões', 'leao'), F('Pinguins', 'pinguim')], 'São ovelhas.', 'Eles têm lã branquinha.'),
    oque('partiu', 0, 'O que Abrão fez quando Deus o chamou?', [C('Partiu com a família', 'gn12-viagem', '480 196 300 220'), F('Ficou dormindo', DORMIR), F('Foi pescar', 'peixe')], 'Abrão partiu, como Deus tinha dito.', 'Olhe o caminho no desenho.'),
    oque('grande', 1, 'A família de Abrão ia ser grande como o quê?', [C('As estrelas do céu', *ESTRELAS), F('Uma casa', 'casa'), F('Uma bola', 'bola')], 'Ninguém consegue contar todas as estrelas.', 'Abrão olhou para elas numa noite.'),
    nao('novinhos', 2, 'Abraão e Sara eram bem novinhos quando Isaque nasceu?', 'Eles já eram bem velhinhos.', 'Eles esperaram muitos e muitos anos.', **SC),
    sim('cumpriu', 2, 'Deus cumpriu a promessa que fez a Abraão?', 'Deus cumpre o que promete.', 'Pense no bebê que nasceu.'),
    sim('creu', 1, 'Abrão creu em Deus?', 'Abrão confiou no que Deus disse.', 'Pense no que Abrão fez quando olhou as estrelas.'),
    sentir('alegres', 2, 'Como Abraão e Sara estão no desenho com o bebê?', [E('Alegres', 'alegre'), E('Tristes', 'triste'), E('Bravos', 'bravo')], 'Eles estão alegres com o filho.', 'Olhe o rosto deles.'),
]

LEGENDAS['historia.pragas'] = {0: 'Moisés e Arão falaram com o faraó.', 1: 'Vieram as pragas.', 3: 'O povo saiu do Egito.'}
quadrinho = lambda col, lin: f'{100 + col * 155 - 70} {135 + lin * 230 - 62} 124 124'
BANCO['historia.pragas'] = [
    contar('pragas', 1, 'Quantas pragas aparecem nos quadrinhos?', [10, 5, 9], 'Foram dez pragas.', 'Conte os quadrinhos: cinco em cima e cinco embaixo.'),
    contar('escuridao', 1, 'Quantos dias durou a escuridão?', [3, 1, 7], 'Foram três dias de escuridão.', 'A história diz: três dias de escuridão.', 2, **SC),
    quem('rei', 0, 'Quem era o rei do Egito?', [R('O faraó', 'farao'), R('Moisés', 'moises'), R('Davi', 'davi')], 'O faraó era o rei do Egito.', 'Ele está sentado no trono.'),
    quem('pediu', 0, 'Quem pediu para o povo sair do Egito?', [C('Moisés e Arão', 'ex7-farao', '84 220 270 230'), R('Davi', 'davi'), R('Noé', 'noe')], 'Moisés e o seu irmão Arão.', 'Eles eram dois irmãos.'),
    quem('frente', 3, 'Quem está na frente do povo, com um cajado?', [R('Moisés', 'moises'), R('O faraó', 'farao'), R('Golias', 'golias')], 'É Moisés.', 'Ele pediu ao faraó para o povo sair.'),
    oque('ras', 1, 'Que bicho apareceu em muitos lugares do Egito?', [C('Rãs', 'ex8-pragas', quadrinho(1, 0)), F('Elefantes', 'elefante'), F('Coelhos', 'coelho')], 'Vieram muitas rãs.', 'É verde e pula.'),
    oque('gafanhotos', 1, 'Qual destes bichos veio numa das pragas?', [C('Gafanhotos', 'ex8-pragas', quadrinho(2, 1)), F('Girafas', 'girafa'), F('Pinguins', 'pinguim')], 'Vieram muitos gafanhotos.', 'É pequeno, verde e pula.'),
    oque('saraiva', 1, 'O que é saraiva?', [C('Chuva de pedras de gelo', 'ex8-pragas', quadrinho(1, 1)), F('Um passarinho', 'passarinho'), F('Um bolo', 'bolo')], 'São pedrinhas de gelo que caem do céu.', 'Cai do céu e é muito gelada.'),
    oque('cobriu', 1, 'O que cobriu o Egito durante três dias?', [C('A escuridão', 'ex8-pragas', quadrinho(3, 1)), F('A neve', 'neve'), F('As flores', 'flor')], 'Ficou tudo escuro.', 'Parecia noite o tempo todo.'),
    oque('luz', 4, 'O que havia nas casas do povo de Israel durante a escuridão?', [F('Luz', 'vela'), F('Neve', 'neve'), F('Flores', 'flor')], 'As casas do povo de Israel tinham luz.', 'É o contrário de escuridão.', 3, **SC),
    nao('logo', 0, 'O faraó deixou o povo sair logo no começo?', 'No começo, o faraó não quis.', 'Pense no que o faraó respondeu a Moisés.'),
    nao('livre', 0, 'No começo, o povo de Israel era livre?', 'O povo era escravo no Egito.', 'O povo não podia ir embora.'),
    sim('saiu', 3, 'No fim, o povo de Israel saiu do Egito?', 'Deus libertou o povo.', 'Olhe o povo andando no desenho.'),
]

LEGENDAS['historia.marvermelho'] = {0: 'O povo chegou à beira do mar.', 1: 'O povo passou pelo meio do mar.', 2: 'O povo cantou para agradecer a Deus.'}
BANCO['historia.marvermelho'] = [
    contar('muros', 1, 'Quantos muros de água aparecem no desenho?', [2, 1, 3], 'Um à direita e outro à esquerda.', 'Olhe os dois lados do caminho.'),
    contar('mulheres', 2, 'Quantas mulheres estão de braços para cima no desenho da festa?', [3, 1, 5], 'Três mulheres agradecendo a Deus.', 'Olhe as pessoas grandes na frente.'),
    quem('mao', 1, 'Quem estendeu a mão sobre o mar?', [R('Moisés', 'moises'), R('O faraó', 'farao'), R('Miriã', 'miria')], 'Moisés estendeu a mão, e Deus abriu o mar.', 'Ele está com os braços levantados.'),
    quem('atras', 0, 'Quem foi atrás do povo?', [R('O faraó e o exército', 'farao'), F('Os leões', 'leao'), F('As ovelhas', 'ovelha')], 'O faraó tinha mudado de ideia.', 'Ele era o rei do Egito.', **SC),
    oque('caminho', 1, 'O que Deus fez com o mar?', [C('Abriu um caminho', 'ex14-mar-aberto', '170 90 460 400'), F('Fez virar gelo', 'gelo'), F('Fez virar uma montanha', 'montanha')], 'Deus abriu um caminho no meio do mar.', 'Olhe o meio do desenho: está seco.'),
    oque('vento', 1, 'O que Deus fez soprar a noite inteira?', [F('Um vento forte', 'vento'), F('Bolhas de sabão', 'bolhas'), F('Uma flauta', 'flauta')], 'Um vento forte.', 'A gente sente, mas não vê.', **SC),
    oque('tamboril', 2, 'O que Miriã tocou na festa?', [C('Um tamboril', 'ex15-celebrar', '428 228 84 84'), F('Um teclado', 'teclado'), F('Um violão', 'violao')], 'Miriã tocou um tamboril.', 'É redondo, como um pandeiro.'),
    nao('nadando', 1, 'O povo passou pelo mar nadando?', 'Eles passaram a pé, em chão seco.', 'Olhe o chão no meio do mar.'),
    sim('cantaram', 2, 'As mulheres cantaram para agradecer a Deus?', 'Elas cantaram e dançaram.', 'Olhe a festa no desenho.'),
    nao('sozinho', 3, 'Moisés disse que o povo ia lutar sozinho?', 'Moisés disse que o Senhor ia lutar por eles.', 'Pense em quem cuidava do povo.', 2, **SC),
    sim('confiou', 4, 'Depois disso, o povo confiou no Senhor?', 'O povo confiou no Senhor e em Moisés.', 'Pense no que eles viram Deus fazer.', 3),
    sentir('medo', 0, 'Como o povo ficou na beira do mar?', [MEDO, ALEGRE, SONO], 'O povo ficou com muito medo.', 'O exército do faraó estava chegando.', **SC),
    sentir('alegre', 2, 'Como o povo ficou do outro lado do mar?', [ALEGRE, TRISTE, BRAVO], 'Eles cantaram e agradeceram a Deus.', 'Olhe o rosto das mulheres.'),
]

LEGENDAS['historia.elias'] = {0: 'Os corvos levaram comida para Elias.', 1: 'Elias encontrou uma viúva.', 2: 'A farinha e o azeite não acabaram.'}
BANCO['historia.elias'] = [
    contar('corvos', 0, 'Quantos corvos estão trazendo comida?', [2, 4, 1], 'São dois corvos.', 'Olhe o céu e conte os corvos.'),
    contar('vasilhas', 2, 'Quantas vasilhas a viúva tinha: a de farinha e a de azeite?', [2, 1, 3], 'A panela de farinha e a botija de azeite.', 'Olhe a mesa e conte as vasilhas.'),
    quem('levava', 0, 'Quem levava comida para Elias?', [C('Os corvos', 'rs17-corvos', '146 62 150 150'), F('Os leões', 'leao'), F('Os peixes', 'peixe')], 'Os corvos levavam pão e carne.', 'São pretos e voam.'),
    quem('viuva', 1, 'Quem Elias encontrou na cidade de Sarepta?', [R('Uma viúva', 'viuva'), R('Um gigante', 'golias'), R('Um rei', 'rei')], 'Uma viúva que apanhava lenha.', 'Ela está com um véu na cabeça.'),
    quem('morava', 3, 'Quem morava com a viúva?', [C('O filho dela', 'rs17-viuva', '440 328 120 124'), F('Um leão', 'leao'), R('Um soldado', 'soldado')], 'Ela morava com o seu filho.', 'Olhe quem está ao lado dela.', 2),
    oque('traziam', 0, 'O que os corvos traziam para Elias?', [C('Pão e carne', 'rs17-corvos', '470 74 90 80'), F('Brinquedos', 'ursinho'), F('Flores', 'flor')], 'Pão e carne, de manhã e à noite.', 'Olhe o bico dos corvos.'),
    oque('lenha', 1, 'O que a viúva estava apanhando?', [C('Lenha', 'rs17-viuva', '356 352 96 76'), F('Flores', 'flor'), F('Peixes', 'peixe')], 'Ela apanhava lenha.', 'Serve para fazer fogo.'),
    oque('nao-acabou', 2, 'O que não acabou na casa da viúva?', [C('A farinha e o azeite', 'rs17-farinha', '246 110 320 320'), F('Os brinquedos', 'ursinho'), F('O sorvete', 'sorvete')], 'Deus cuidou deles por muitos dias.', 'Olhe a panela e a botija.'),
    onde('agua', 0, 'De onde Elias bebia água?', [C('Do ribeiro', 'rs17-corvos', '180 260 300 220'), F('De uma garrafa', 'garrafa'), F('Do mar', 'onda')], 'Elias bebia água do ribeiro.', 'É um rio pequeno. Olhe o desenho.'),
    nao('chovendo', 0, 'Estava chovendo muito naquele tempo?', 'Era um tempo sem chuva.', 'Olhe o céu do desenho.'),
    nao('muita-comida', 1, 'A viúva tinha muita comida em casa?', 'Ela só tinha um pouco de farinha e de azeite.', 'Pense no que havia na panela.'),
    sim('cuidou', 2, 'Deus cuidou de Elias, da viúva e do filho?', 'Todos tiveram o que comer.', 'Eles comeram por muitos dias.'),
]

LEGENDAS['historia.davi'] = {0: 'Davi cuidava das ovelhas.', 1: 'Golias desafiou o povo de Israel.', 2: 'Davi escolheu cinco pedras.', 3: 'Davi venceu Golias.'}
BANCO['historia.davi'] = [
    contar('pedras', 2, 'Quantas pedras Davi escolheu no ribeiro?', [5, 2, 7], 'Cinco pedras lisas.', 'Olhe perto da água e conte as pedras.'),
    contar('ovelhas', 0, 'Quantas ovelhas estão com Davi no campo?', [4, 2, 6], 'São quatro ovelhas.', 'Olhe o campo e conte as ovelhas.'),
    contar('atirou', 3, 'Quantas pedras Davi precisou atirar?', [1, 3, 5], 'Uma pedra só.', 'A história conta que Davi atirou uma pedra.', 2, **SC),
    quem('gigante', 1, 'Quem era o gigante?', [R('Golias', 'golias'), R('Davi', 'davi'), R('Noé', 'noe')], 'O gigante era Golias.', 'Ele é o maior do desenho.'),
    quem('caiu', 3, 'Quem caiu no chão?', [R('Golias', 'golias'), R('Davi', 'davi'), R('O rei Saul', 'rei')], 'O gigante Golias caiu.', 'Ele era muito grande.', **SC),
    oque('cuidava', 0, 'De que animais Davi cuidava?', [F('De ovelhas', 'ovelha'), F('De galinhas', 'galinha'), F('De cavalos', 'cavalo')], 'Davi cuidava das ovelhas do pai.', 'Eles têm lã branquinha.'),
    oque('funda', 3, 'O que Davi usou para derrubar Golias?', [R('Uma funda e uma pedra', 'funda'), F('Um martelo', 'martelo'), F('Uma bola', 'bola')], 'Ele atirou uma pedra com a funda.', 'Davi pegou no ribeiro o que precisava.', **SC),
    oque('levar', 4, 'O que Davi foi levar para os irmãos?', [F('Comida', 'pao'), F('Flores', 'flor'), F('Um barco', 'barco')], 'Davi foi levar comida.', 'Serve para matar a fome.', 2, **SC),
    onde('ribeiro', 2, 'Onde Davi pegou as pedras?', [C('No ribeiro', 'sm17-pedras', '180 290 440 200'), F('Na montanha', 'montanha'), F('Numa caixa', 'caixa')], 'Ele escolheu pedras lisas do ribeiro.', 'É um rio pequeno. Olhe o desenho.'),
    nao('armadura', 2, 'Davi usou a armadura do rei Saul?', 'Davi não conseguia andar com ela.', 'Olhe a roupa de Davi no desenho.'),
    nao('espada', 5, 'Davi ensinou que a vitória vem da espada?', 'A vitória vem do Senhor.', 'Davi confiava em Deus.', 3),
    sim('vitoria', 3, 'Deus deu a vitória a Davi?', 'Davi foi em nome do Senhor.', 'Pense no que Davi disse a Golias.'),
    sentir('medo', 1, 'Como o povo ficou quando viu Golias?', [MEDO, ALEGRE, SONO], 'Todos tinham medo dele.', 'Golias era muito grande.'),
]

LEGENDAS['historia.natal'] = {0: 'José e Maria viajaram até Belém.', 1: 'Nasceu o bebê Jesus.', 2: 'O anjo deu a notícia aos pastores.', 4: 'Os magos deram presentes.'}
BANCO['historia.natal'] = [
    contar('pastores', 2, 'Quantos pastores aparecem no desenho?', [3, 5, 4], 'Três pastores no desenho.', 'Olhe as pessoas no campo e conte.'),
    contar('presentes', 4, 'Quantos presentes os magos deram?', [3, 2, 4], 'Ouro, incenso e mirra.', 'Olhe o desenho dos presentes: ouro, incenso e mirra.'),
    quem('mae', 1, 'Quem era a mãe de Jesus?', [R('Maria', 'maria'), R('Sara', 'sara'), R('Raabe', 'raabe')], 'Maria era a mãe de Jesus.', 'Ela está com um véu azul.'),
    quem('viajou', 0, 'Quem viajou com Maria até Belém?', [R('José', 'jose'), R('Moisés', 'moises'), R('Davi', 'davi')], 'José foi com Maria.', 'Olhe quem está na frente, no caminho.'),
    quem('noticia', 2, 'Quem deu a notícia aos pastores?', [R('Um anjo', 'anjo'), R('Um rei', 'rei'), C('Um burrinho', *BURRINHO)], 'Foi um anjo do Senhor.', 'Olhe a luz no céu.'),
    quem('nasceu', 1, 'Quem nasceu em Belém?', [C('O bebê Jesus', 'lc2-manjedoura', '300 300 200 130'), F('Uma ovelhinha', 'ovelha'), F('Um pintinho', 'pintinho')], 'Nasceu Jesus, o Salvador.', 'O nome dele está no nome da história.'),
    quem('depressa', 3, 'Quem foi depressa ver o bebê?', [C('Os pastores', 'lc2-pastores', '150 262 236 236'), R('Um soldado', 'soldado'), F('Os leões', 'leao')], 'Os pastores foram depressa a Belém.', 'Eles ouviram a notícia do anjo.', **SC),
    oque('seguiram', 4, 'O que os magos seguiram?', [C('Uma estrela', 'mt2-magos', '490 20 140 130'), F('Um avião', 'aviao'), F('Um passarinho', 'passarinho')], 'Eles seguiram uma estrela.', 'Ela brilha no céu.'),
    oque('cuidavam', 2, 'Do que os pastores cuidavam?', [F('Das ovelhas', 'ovelha'), F('Dos peixes', 'peixe'), F('Dos cavalos', 'cavalo')], 'Eles cuidavam das ovelhas à noite.', 'Eles têm lã branquinha.'),
    onde('manjedoura', 1, 'Onde Maria deitou o bebê Jesus?', [C('Numa manjedoura', 'lc2-manjedoura', '290 300 220 146'), F('Numa cama', 'cama'), F('Num barco', 'barco')], 'É o lugar onde os animais comem.', 'Olhe onde o bebê está no desenho.'),
    nao('lugar', 1, 'Havia lugar para eles na estalagem?', 'Por isso, o bebê ficou na manjedoura.', 'Pense em onde o bebê foi deitado.'),
    nao('triste', 2, 'A notícia do anjo era triste?', 'Era uma notícia de grande alegria.', 'Tinha nascido o Salvador.'),
    sim('louvando', 3, 'Os pastores voltaram louvando a Deus?', 'Eles louvaram a Deus pelo que viram e ouviram.', 'Pense em como foi bom ver o bebê.'),
]

LEGENDAS['historia.pentecostes'] = {0: 'Os discípulos estavam juntos.', 1: 'Apareceram línguas como de fogo.', 2: 'Pessoas de muitas nações ouviram.'}
BANCO['historia.pentecostes'] = [
    contar('chamas', 1, 'Quantas chamas aparecem no desenho?', [12, 6, 14], 'Doze chamas, uma sobre cada pessoa.', 'Conte uma chama em cima de cada pessoa.'),
    contar('onze', 3, 'Quantos amigos estavam com Pedro quando ele ficou de pé?', [11, 3, 20], 'Pedro estava com os onze.', 'A história diz: Pedro ficou de pé com os outros onze.', 3, **SC),
    quem('juntos', 0, 'Quem estava junto na casa?', [C('Os discípulos de Jesus', 'at2-reunidos', '170 300 320 160'), R('Os soldados', 'soldado'), F('Os leões', 'leao')], 'Os discípulos estavam todos juntos.', 'Eles eram amigos de Jesus.'),
    quem('pedro', 3, 'Quem ficou de pé e falou ao povo sobre Jesus?', [R('Pedro', 'pedro'), R('Davi', 'davi'), R('Noé', 'noe')], 'Foi Pedro.', 'Ele era discípulo de Jesus.', 2),
    oque('som', 0, 'O som que encheu a casa parecia com o quê?', [F('Um vento forte', 'vento'), F('Um sino', 'sino'), F('Um trem', 'trem')], 'Um som como de um vento forte.', 'Ele balança as folhas das árvores.'),
    oque('fogo', 1, 'O que eles viram sobre cada pessoa?', [C('Algo como fogo', 'at2-fogo', '30 264 190 150'), F('Bonés', 'bone'), F('Flores', 'flor')], 'Algo como línguas de fogo.', 'Olhe em cima da cabeça de cada um.'),
    oque('comecaram', 1, 'O que os discípulos começaram a fazer?', [C('Falar outras línguas', 'at2-povos', '320 190 170 170'), F('Dormir', DORMIR), F('Pescar', 'peixe')], 'Ficaram cheios do Espírito Santo e falaram outras línguas.', 'As pessoas de longe entendiam tudo.'),
    nao('separados', 0, 'Os discípulos estavam cada um num lugar?', 'Estavam todos juntos.', 'Olhe o desenho da casa.'),
    nao('mesmo-lugar', 2, 'As pessoas eram todas do mesmo lugar?', 'Elas vieram de muitas nações.', 'Cada uma falava uma língua.', **SC),
    sim('entendiam', 2, 'As pessoas entendiam o que os discípulos falavam?', 'Cada uma ouvia na sua própria língua.', 'Pense em por que elas ficaram admiradas.', **SC),
    sim('prometido', 4, 'Jesus tinha prometido que eles receberiam o Espírito Santo?', 'E a promessa se cumpriu.', 'Pense no que aconteceu naquele dia.', 3, **SC),
    sentir('admiradas', 2, 'Como as pessoas ficaram quando ouviram?', [E('Admiradas', 'admirado'), E('Com sono', 'sono'), E('Bravas', 'bravo')], 'Elas ficaram admiradas.', 'Elas ouviam a sua própria língua.', **SC),
]

# O quadro 2 e o 3 de "Cinco pães e dois peixinhos" terminam em dois-pontos e chamam o versículo. Se o versículo ainda não
# foi aprovado na Oficina, a criança ouve estas frases no lugar (explicação em palavras simples, não é citação).
SEM_VERSICULO = {'historia.jo6': {
    2: 'Então André, outro discípulo, contou a Jesus que um rapaz tinha cinco pães e dois peixinhos. Era muito pouco para tanta gente!',
    3: 'Jesus mandou que todos se sentassem na grama. Era muita gente: só os homens eram quase cinco mil! Jesus agradeceu a Deus pelos pães e repartiu com todos. Cada um comeu quanto quis.',
}}


def _conferir(historias):
    """Para se algo estiver errado: figura que não existe, opção repetida, pergunta sobre quadro que o nível não ouviu…"""
    figuras = json.loads((RAIZ / 'conteudo' / 'figuras.json').read_text(encoding='utf-8'))['nomes']
    arte = ''.join((RAIZ / 'js' / 'arte' / a).read_text(encoding='utf-8') for a in ('cenas-biblicas.js', 'cenas-biblicas-2.js'))
    cenas = set(re.findall(r"^\s*'([a-z]+\d+-[a-z-]+)'(?:\(\)|:)", arte, flags=re.M))
    arq = RAIZ / 'js' / 'arte' / 'retratos.js'
    retratos = set(re.findall(r'^  (\w+):', arq.read_text(encoding='utf-8'), flags=re.M)) if arq.exists() else None
    rostos = {'alegre', 'triste', 'bravo', 'medo', 'sono', 'admirado'}
    for i, h in historias.items():
        quadros, vistos = h['quadros'], set()
        assert i in BANCO and i in LEGENDAS, f'{i}: sem perguntas ou sem legendas'
        for n, texto in LEGENDAS[i].items():
            assert n < len(quadros) and texto.endswith('.'), (i, n, texto)
        for p in BANCO[i]:
            onde_ = f"{i}/{p['id']}"
            assert p['id'] not in vistos and not p['id'].startswith('ordem'), f'{onde_}: id repetido'
            vistos.add(p['id'])
            assert p['quadro'] < len(quadros), f'{onde_}: quadro não existe'
            nivel = quadros[p['quadro']].get('minNivel', 1)
            p['minQuadro'] = nivel
            if p['tipo'] != 'contar': p['min'] = max(p['min'], nivel)
            assert p['pergunta'].endswith('?'), onde_
            assert p['acerto'].endswith(('.', '!')) and p['pista'].endswith(('.', '!', '?')), onde_
            nomes = [o if isinstance(o, int) else o['nome'] for o in p['opcoes']]
            assert len(set(nomes)) == len(nomes) == (2 if p['tipo'] == 'verdade' else 3), f'{onde_}: opções {nomes}'
            for o in p['opcoes']:
                if isinstance(o, int): assert p['tipo'] == 'contar', onde_
                elif 'fig' in o: assert o['fig'] in figuras, f"{onde_}: figura {o['fig']}"
                elif 'cena' in o:
                    assert o['cena'] in cenas, f"{onde_}: cena {o['cena']}"
                    x, y, l, a = map(float, o['recorte'].split())
                    assert x >= 0 and y >= 0 and x + l <= 800 and y + a <= 500, f"{onde_}: recorte fora da cena {o['recorte']}"
                elif 'rosto' in o: assert o['rosto'] in rostos, onde_
                elif 'retrato' in o: assert retratos is None or o['retrato'] in retratos, f"{onde_}: retrato {o['retrato']}"
                else: raise AssertionError(onde_)
        nivel1 = [p for p in BANCO[i] if p['min'] == 1 and p['minQuadro'] == 1]
        assert len(nivel1) >= 7, f'{i}: só {len(nivel1)} perguntas para o nível 1'
        assert {o['nome'] for p in BANCO[i] if p['tipo'] == 'verdade' for o in p['opcoes'][:1]} == {'Sim', 'Não'}, f'{i}: as de sim ou não têm sempre a mesma resposta'


def aplicar(dados):
    """Coloca no conteúdo as perguntas, as legendas e as frases para quando o versículo não está aprovado."""
    historias = dados['historias']
    _conferir(historias)
    for i, h in historias.items():
        for n, quadro in enumerate(h['quadros']):
            quadro.pop('legenda', None)
            if n in LEGENDAS[i]: quadro['legenda'] = LEGENDAS[i][n]
            if n in SEM_VERSICULO.get(i, {}): quadro['explicacaoSemVersiculo'] = SEM_VERSICULO[i][n]
        h['perguntas'] = BANCO[i]
    return dados


if __name__ == '__main__':
    dados = json.loads(ARQ.read_text(encoding='utf-8'))
    aplicar(dados)
    ARQ.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    total = sum(len(l) for l in BANCO.values())
    print(f'{len(BANCO)} histórias, {total} perguntas + {2 * sum(len(l) > 1 for l in LEGENDAS.values())} de ordem')
    for i, l in BANCO.items():
        print(f"  {i}: {len(l)} perguntas ({sum(p['min'] == 1 and p['minQuadro'] == 1 for p in l)} no nível 1), {len(LEGENDAS[i])} legendas")
