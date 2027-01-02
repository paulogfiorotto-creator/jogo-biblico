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
# ===================== Histórias da Entrega 8 =====================
LEGENDAS['historia.jonas'] = {0: 'Jonas fugiu num navio.', 1: 'Veio uma tempestade.', 2: 'Jonas caiu no mar.', 3: 'Jonas orou dentro do peixe.', 4: 'Jonas foi para Nínive.', 5: 'O povo de Nínive se arrependeu.'}
BANCO['historia.jonas'] = [
    contar('no-navio', 2, 'Quantas pessoas aparecem dentro do navio?', [3, 1, 5], 'São três pessoas no navio.', 'Olhe o navio e conte as pessoas.'),
    contar('dias', 3, 'Quantos dias Jonas ficou dentro do peixe?', [3, 1, 7], 'Jonas ficou três dias e três noites lá dentro.', 'Conte os sóis no alto do desenho.'),
    contar('aboboras', 6, 'Quantas abóboras aparecem na planta?', [3, 1, 5], 'São três abóboras.', 'Conte as bolas cor de laranja.'),
    quem('fugiu', 0, 'Quem entrou no navio para fugir?', [R('Jonas', 'jonas'), R('O rei', 'rei'), R('Um anjo', 'anjo')], 'Foi Jonas.', 'Deus tinha mandado esse homem ir a Nínive.'),
    quem('dormia', 1, 'Quem dormia no fundo do navio?', [R('Jonas', 'jonas'), R('O capitão', 'capitao'), R('Um marinheiro', 'marinheiro')], 'Era Jonas. O capitão foi acordá-lo.', 'Olhe quem está deitado no desenho.'),
    oque('engoliu', 3, 'Que animal Deus preparou para engolir Jonas?', [C('Um grande peixe', 'jn2-peixe', '96 110 400 380'), F('Um leão', 'leao'), F('Um jacaré', 'jacare')], 'Foi um grande peixe.', 'Ele mora no mar.'),
    oque('orou', 3, 'O que Jonas fez dentro do peixe?', [C('Orou a Deus', 'jn2-peixe', '320 210 210 190'), F('Jogou bola', 'bola'), F('Andou de bicicleta', 'bicicleta')], 'Jonas orou e agradeceu a Deus.', 'Olhe as mãos de Jonas no desenho.'),
    onde('foi', 4, 'Aonde Deus mandou Jonas ir?', [C('À cidade de Nínive', 'jn3-ninive', '210 110 380 300'), F('À praia', 'praia'), F('À montanha', 'montanha')], 'Jonas foi à grande cidade de Nínive.', 'Era um lugar com muita gente.'),
    oque('sombra', 6, 'O que Deus fez crescer para dar sombra a Jonas?', [C('Uma planta', 'jn4-planta', '60 130 400 350'), F('Um guarda-chuva', 'guarda_chuva'), F('Uma casa', 'casa')], 'Deus fez crescer uma planta.', 'Ela tem folhas bem verdes.'),
    oque('bichinho', 6, 'O que estragou a planta?', [C('Um bichinho', 'jn4-planta', '84 196 96 76'), F('Uma vaca', 'vaca'), F('Um elefante', 'elefante')], 'Foi um bichinho.', 'Ele é pequeno e está em cima da folha.'),
    nao('logo', 0, 'Na primeira vez, Jonas foi logo para Nínive?', 'Jonas não obedeceu e fugiu num navio.', 'Olhe para onde Jonas está indo no desenho.'),
    sim('obedeceu', 4, 'Na segunda vez, Jonas obedeceu a Deus?', 'Jonas foi para Nínive e deu o aviso de Deus.', 'Olhe onde Jonas está no desenho.'),
    sim('mudou', 5, 'O povo de Nínive se arrependeu?', 'O povo se arrependeu, e até o rei.', 'Olhe o que as pessoas estão fazendo no desenho.'),
    nao('castigou', 5, 'Deus castigou a cidade de Nínive?', 'Deus viu que eles mudaram e não castigou a cidade.', 'O povo tinha se arrependido.'),
    sentir('medo', 1, 'Como os marinheiros ficaram na tempestade?', [MEDO, ALEGRE, SONO], 'Eles ficaram com medo do mar bravo.', 'Olhe o rosto dos marinheiros no desenho.'),
]

LEGENDAS['historia.jose'] = {0: 'José ganhou uma túnica de várias cores.', 1: 'Os irmãos colocaram José num poço.', 2: 'José ajudou os presos.', 3: 'José explicou o sonho do faraó.', 4: 'José guardou muito trigo.', 5: 'José perdoou os irmãos.'}
BANCO['historia.jose'] = [
    contar('camelos', 1, 'Quantos camelos aparecem no desenho?', [3, 1, 5], 'São três camelos.', 'Olhe lá longe e conte os camelos.'),
    contar('gordas', 3, 'Quantas vacas gordas o faraó viu no sonho?', [7, 4, 10], 'Sete vacas gordas e sete vacas magras.', 'Conte as vacas da fileira de cima.'),
    contar('presos', 2, 'Quantas pessoas estão sentadas na prisão?', [2, 1, 4], 'São duas pessoas. José levou pão para elas.', 'Olhe quem está sentado no chão.'),
    contar('celeiros', 4, 'Quantas casas de guardar trigo aparecem no desenho?', [3, 1, 5], 'São três. Elas se chamam celeiros.', 'Elas são redondas em cima. Conte uma por uma.'),
    quem('ganhou', 0, 'Quem ganhou a túnica de várias cores?', [R('José', 'joseMoco'), R('O faraó', 'farao'), R('Um soldado', 'soldado')], 'Foi José.', 'Olhe a roupa colorida no desenho.'),
    quem('deu', 0, 'Quem deu a túnica de várias cores a José?', [R('Jacó, o pai dele', 'jaco'), R('O faraó', 'farao'), R('Um soldado', 'soldado')], 'Foi Jacó, o pai de José.', 'Ele tem a barba branca.'),
    quem('sonhou', 3, 'Quem sonhou com as vacas?', [R('O faraó', 'farao'), R('Jacó', 'jaco'), R('Um soldado', 'soldado')], 'Foi o faraó, o rei do Egito.', 'Olhe quem está no trono.'),
    onde('poco', 1, 'Onde os irmãos colocaram José?', [C('Num poço vazio', 'gn37-poco', '190 300 280 190'), F('Num barco', 'barco'), F('Numa cama', 'cama')], 'Colocaram José num poço vazio.', 'É um buraco no chão, com pedras em volta.'),
    oque('guardou', 4, 'O que José guardou nos anos bons?', [C('Trigo', 'gn41-trigo', '490 324 230 120'), F('Flores', 'tulipa'), F('Bolas', 'bola')], 'José guardou muito trigo.', 'Com isso se faz pão.'),
    oque('abraco', 5, 'O que José fez com os irmãos no final?', [C('Abraçou os irmãos', 'gn45-perdao', '290 230 230 230'), F('Andou a cavalo', 'cavalo'), F('Foi dormir', DORMIR)], 'José abraçou e perdoou os irmãos.', 'Olhe os braços de José no desenho.'),
    sim('perdoou', 5, 'José perdoou os irmãos?', 'José perdoou todos eles.', 'Pense no abraço de José.'),
    sim('na-prisao', 2, 'Deus estava com José na prisão?', 'Deus continuava com José.', 'Pense em quem nunca deixou José sozinho.'),
    nao('certo', 1, 'Os irmãos fizeram uma coisa certa com José?', 'O que eles fizeram foi muito errado.', 'Eles tiraram a túnica e venderam o irmão.'),
    nao('conheceram', 5, 'Os irmãos reconheceram José logo que chegaram ao Egito?', 'Eles não sabiam quem era. José contou depois.', 'José precisou contar quem ele era.', 2),
    sentir('irmaos', 0, 'Como os irmãos ficaram por causa da túnica?', [BRAVO, ALEGRE, SONO], 'Eles ficaram bravos, com muita inveja.', 'Olhe o rosto dos irmãos no desenho.'),
]

LEGENDAS['historia.ester'] = {0: 'Ester recebeu a coroa de rainha.', 1: 'Hamã ficou furioso com Mardoqueu.', 2: 'Mardoqueu mandou um recado para Ester.', 3: 'Ester foi até o rei.', 4: 'Mardoqueu andou no cavalo do rei.', 5: 'Ester contou tudo ao rei.'}
BANCO['historia.ester'] = [
    contar('inclinados', 1, 'Quantas pessoas estão inclinadas diante de Hamã?', [4, 2, 6], 'São quatro pessoas inclinadas.', 'Conte quem está abaixado no chão.'),
    contar('guardas', 3, 'Quantos guardas aparecem no desenho?', [2, 1, 4], 'São dois guardas.', 'Eles usam capacete.'),
    contar('jejum', 2, 'Quantos dias o povo ficou sem comer?', [3, 1, 7], 'O povo ficou três dias em jejum.', 'É o número que vem depois do dois.', 2, **SC),
    contar('presentes', 6, 'Quantos presentes aparecem na festa?', [5, 3, 8], 'São cinco presentes.', 'Eles estão no chão, com um laço em cima.'),
    quem('rainha', 0, 'Quem virou rainha?', [R('Ester', 'ester'), R('Mardoqueu', 'mardoqueu'), R('Hamã', 'hama')], 'Foi Ester.', 'Ela usa um véu cor-de-rosa.'),
    quem('cuidou', 0, 'Quem cuidou de Ester como filha?', [R('Mardoqueu', 'mardoqueu'), R('O rei', 'assuero'), R('Hamã', 'hama')], 'Foi Mardoqueu, o primo dela.', 'Ele olha da porta, com roupa azul.'),
    quem('mal', 1, 'Quem queria fazer mal ao povo judeu?', [R('Hamã', 'hama'), R('Ester', 'ester'), R('Mardoqueu', 'mardoqueu')], 'Era Hamã.', 'Ele está bravo no desenho.'),
    quem('cavalo', 4, 'Quem andou no cavalo do rei?', [R('Mardoqueu', 'mardoqueu'), R('Hamã', 'hama'), R('Ester', 'ester')], 'Foi Mardoqueu.', 'Olhe quem está em cima do cavalo.'),
    oque('cetro', 3, 'O que o rei estendeu para Ester?', [C('O cetro de ouro', 'et5-cetro', '264 204 174 174'), F('Uma flor', 'flor'), F('Um livro', 'livro')], 'O rei estendeu o cetro de ouro.', 'É comprido e brilha como ouro.'),
    oque('animal', 4, 'Em que animal Mardoqueu andou pela cidade?', [F('Num cavalo', 'cavalo'), F('Num elefante', 'elefante'), F('Num camelo', 'camelo')], 'Foi no cavalo do rei.', 'Olhe o animal do desenho.'),
    sim('coragem', 3, 'Ester teve coragem de ir até o rei?', 'Ester foi muito corajosa.', 'Era perigoso, mas ela foi.'),
    sim('perigoso', 2, 'Era perigoso ir até o rei sem ser chamado?', 'Era perigoso, e mesmo assim Ester decidiu ir.', 'Pense no que Mardoqueu pediu.', 2),
    nao('inclinou', 1, 'Mardoqueu se inclinava diante de Hamã?', 'Mardoqueu ficava de pé.', 'Olhe quem está de pé, do outro lado de Hamã.'),
    sentir('rei', 5, 'Como o rei ficou com Hamã?', [BRAVO, ALEGRE, SONO], 'O rei ficou muito bravo com Hamã.', 'Olhe o rosto do rei no desenho.'),
    sentir('povo', 6, 'Como o povo ficou na festa?', [ALEGRE, TRISTE, MEDO], 'O povo ficou muito alegre.', 'Olhe o rosto das pessoas no desenho.'),
]

LEGENDAS['historia.gideao'] = {0: 'O anjo do Senhor falou com Gideão.', 1: 'A lã ficou cheia de orvalho.', 2: 'Deus escolheu trezentos homens.', 4: 'Gideão dividiu os homens em três grupos.', 5: 'Todos tocaram as buzinas.', 6: 'Os inimigos fugiram.'}
BANCO['historia.gideao'] = [
    contar('bebem', 2, 'Quantos homens estão bebendo água no desenho?', [4, 2, 6], 'São quatro homens bebendo água.', 'Eles estão de joelhos, com a mão na boca.'),
    contar('grupos', 4, 'Em quantos grupos Gideão dividiu os homens?', [3, 1, 5], 'Gideão fez três grupos.', 'Olhe os círculos de luz no chão.'),
    contar('tochas', 5, 'Quantas tochas aparecem no desenho?', [5, 3, 8], 'São cinco tochas acesas.', 'Conte os foguinhos no alto.'),
    quem('apareceu', 0, 'Quem apareceu para Gideão?', [R('O anjo do Senhor', 'anjo'), R('Um rei', 'rei'), R('Um soldado', 'soldado')], 'Foi o anjo do Senhor.', 'Olhe a luz embaixo da árvore.'),
    quem('valente', 0, 'Quem o anjo chamou de valente?', [R('Gideão', 'gideao'), R('Um midianita', 'midianita'), R('Um rei', 'rei')], 'O anjo chamou Gideão de valente.', 'Ele preparava o trigo escondido.'),
    oque('la', 1, 'O que ficou molhado de orvalho?', [C('A lã', 'jz6-la', '356 290 136 136'), F('A bola', 'bola'), F('O livro', 'livro')], 'A lã ficou molhada, e o chão ficou seco.', 'Ela é branca e bem macia.'),
    oque('preparava', 0, 'O que Gideão preparava escondido?', [C('Trigo', 'jz6-trigo', '262 322 116 106'), F('Um bolo', 'bolo'), F('Um suco', 'suco')], 'Gideão preparava o trigo.', 'É amarelo e serve para fazer pão.'),
    oque('tocaram', 5, 'O que os homens tocaram no meio da noite?', [C('Buzinas', 'jz7-jarros', '304 410 90 90'), F('Um violão', 'violao'), F('Um piano', 'teclado')], 'Todos tocaram as buzinas.', 'É feita de chifre e faz um som bem forte.'),
    oque('dentro', 4, 'O que havia dentro de cada jarro?', [C('Uma tocha acesa', 'jz7-noite', '282 160 126 126'), F('Um peixe', 'peixe'), F('Uma flor', 'flor')], 'Dentro do jarro havia uma tocha acesa.', 'Olhe a luz que sai do jarro.'),
    sim('voltou', 2, 'Quem estava com medo voltou para casa?', 'Quem estava com medo voltou para casa.', 'Olhe os homens lá longe, no caminho.'),
    nao('muitos', 2, 'Deus escolheu um grupo muito grande de homens?', 'Deus escolheu só trezentos homens.', 'Deus disse que era gente demais.', 2),
    sim('deu-vitoria', 6, 'Foi Deus quem deu a vitória?', 'Foi Deus quem deu a vitória a Gideão.', 'Os homens de Gideão ficaram parados no lugar.'),
    nao('correram', 6, 'Os homens de Gideão saíram correndo?', 'Eles ficaram parados, cada um no seu lugar.', 'Olhe os homens com as tochas.'),
    sentir('inimigos', 6, 'Como os inimigos ficaram com o barulho e as luzes?', [MEDO, ALEGRE, SONO], 'Eles levaram um susto e fugiram.', 'Olhe o rosto de quem está correndo.'),
]

LEGENDAS['historia.zaqueu'] = {0: 'Zaqueu não conseguia ver Jesus.', 1: 'Zaqueu subiu na árvore.', 2: 'Jesus chamou Zaqueu.', 3: 'Zaqueu recebeu Jesus em casa.', 4: 'As pessoas reclamaram.', 5: 'Zaqueu quis consertar o que fez de errado.'}
BANCO['historia.zaqueu'] = [
    contar('de-costas', 0, 'Quantas pessoas altas aparecem de costas no desenho?', [5, 3, 8], 'São cinco pessoas na frente de Zaqueu.', 'Conte as pessoas grandes, uma por uma.'),
    contar('reclamando', 4, 'Quantas pessoas estão reclamando no desenho?', [4, 2, 6], 'São quatro pessoas reclamando.', 'Conte quem está do lado de fora da casa.'),
    contar('moedas', 6, 'Para cada moeda errada, quantas moedas Zaqueu ia devolver?', [4, 1, 2], 'Zaqueu ia devolver quatro moedas.', 'Conte as moedas que estão juntas na mesa.'),
    quem('baixinho', 0, 'Quem era baixinho e queria ver Jesus?', [R('Zaqueu', 'zaqueu'), R('Golias', 'golias'), R('Pedro', 'pedro')], 'Era Zaqueu.', 'Ele tem roupa amarela e roxa.'),
    quem('chamou', 2, 'Quem chamou Zaqueu pelo nome?', [R('Jesus', 'jesus'), R('Um soldado', 'soldado'), R('Um rei', 'rei')], 'Foi Jesus.', 'Olhe quem está perto da árvore.'),
    onde('subiu', 1, 'Onde Zaqueu subiu para ver Jesus?', [C('Numa árvore', 'lc19-arvore', '350 30 430 430'), F('Numa escada', 'escada'), F('Num cavalo', 'cavalo')], 'Zaqueu subiu numa árvore.', 'Ela tem muitas folhas verdes.'),
    onde('recebeu', 3, 'Onde Zaqueu recebeu Jesus?', [C('Em casa', 'lc19-casa', '320 120 340 340'), F('Num barco', 'barco'), F('Na escola', 'escola')], 'Zaqueu recebeu Jesus em casa.', 'Olhe a porta aberta no desenho.'),
    oque('repartiu', 5, 'O que Zaqueu quis dar aos pobres?', [C('Metade do que tinha', 'lc19-mudanca', '384 262 158 158'), F('Uma pedra', 'pedra'), F('Um peixe', 'peixe')], 'Zaqueu quis dar metade dos seus bens.', 'Olhe o que está em cima da mesa.'),
    sim('correu', 1, 'Zaqueu correu na frente para ver Jesus?', 'Zaqueu correu e subiu na árvore.', 'Ele queria muito ver Jesus.'),
    nao('demorou', 3, 'Zaqueu demorou para descer da árvore?', 'Zaqueu desceu bem depressa.', 'Ele estava muito alegre.'),
    sim('consertar', 5, 'Zaqueu quis consertar o que fez de errado?', 'Zaqueu quis repartir e devolver o dinheiro.', 'Pense no que ele ia fazer com as moedas.'),
    nao('gostaram', 4, 'As pessoas gostaram de ver Jesus na casa de Zaqueu?', 'Elas ficaram reclamando.', 'Olhe o rosto das pessoas no desenho.'),
    sentir('zaqueu', 3, 'Como Zaqueu ficou ao receber Jesus?', [ALEGRE, TRISTE, BRAVO], 'Zaqueu ficou muito alegre.', 'Olhe o rosto de Zaqueu no desenho.'),
    sentir('pessoas', 4, 'Como ficaram as pessoas do lado de fora?', [BRAVO, ALEGRE, SONO], 'Elas ficaram bravas e reclamaram.', 'Olhe o rosto delas no desenho.'),
]

LEGENDAS['historia.tempestade'] = {0: 'Jesus e os discípulos entraram no barco.', 1: 'Jesus dormiu no barco.', 2: 'Veio uma tempestade.', 3: 'Os discípulos acordaram Jesus.', 5: 'O mar ficou calmo.', 6: 'Os discípulos ficaram admirados.'}
BANCO['historia.tempestade'] = [
    contar('barquinhos', 0, 'Quantos barquinhos foram junto, no desenho?', [3, 1, 5], 'São três barquinhos.', 'Olhe lá longe e conte os barquinhos com vela.'),
    contar('com-medo', 2, 'Quantos discípulos estão com medo no desenho?', [4, 2, 6], 'São quatro discípulos com medo.', 'Conte quem está de pé no barco.'),
    contar('acordando', 3, 'Quantos discípulos estão acordando Jesus no desenho?', [2, 1, 4], 'São dois discípulos.', 'Tem um de cada lado.'),
    contar('admirados', 6, 'Quantos discípulos admirados aparecem no desenho?', [5, 3, 8], 'São cinco discípulos.', 'Conte quem está olhando para Jesus.'),
    quem('dormia', 1, 'Quem estava dormindo no barco?', [R('Jesus', 'jesus'), R('Pedro', 'pedro'), R('João', 'joao')], 'Era Jesus.', 'Olhe quem está deitado na almofada.'),
    quem('mandou', 5, 'Quem mandou o mar ficar quieto?', [R('Jesus', 'jesus'), R('Pedro', 'pedro'), R('João', 'joao')], 'Foi Jesus.', 'Olhe quem está de pé, no meio do barco.'),
    onde('cabeca', 1, 'Onde Jesus encostou a cabeça para dormir?', [C('Numa almofada', 'mc4-dormindo', '106 166 150 130'), F('Numa pedra', 'pedra'), F('Num cesto', 'cesto')], 'Jesus dormiu com uma almofada.', 'É macia e fica embaixo da cabeça.'),
    oque('viagem', 0, 'Em que Jesus e os discípulos viajaram?', [C('Num barco', 'mc4-partida', '180 90 520 350'), F('Num cavalo', 'cavalo'), F('Num carro', 'carro')], 'Eles viajaram num barco.', 'Ele anda em cima da água.'),
    oque('veio', 2, 'O que aconteceu no meio da viagem?', [C('Veio uma tempestade', 'mc4-tempestade', '120 60 420 380'), F('Caiu neve', 'neve'), F('Nasceu uma flor', 'flor')], 'Veio uma tempestade muito forte.', 'Tinha vento forte e ondas bem altas.'),
    sim('calmo', 5, 'O mar ficou calmo quando Jesus mandou?', 'O vento parou, e o mar ficou bem calmo.', 'Olhe a água no desenho.'),
    nao('com-medo-jesus', 2, 'Jesus ficou com medo da tempestade?', 'Jesus não ficou com medo. Ele estava dormindo.', 'Olhe onde Jesus está no desenho.'),
    sim('obedeceram', 6, 'O vento e o mar obedeceram a Jesus?', 'Até o vento e o mar obedeciam a Jesus.', 'Pense em como o mar ficou.'),
    nao('manha', 0, 'A viagem começou de manhã?', 'Era fim de tarde.', 'Olhe a cor do céu no desenho.', 2),
    sentir('medo', 3, 'Como os discípulos ficaram na tempestade?', [MEDO, ALEGRE, SONO], 'Eles ficaram com muito medo.', 'O barco estava se enchendo de água.'),
    sentir('admirados-rosto', 6, 'Como os discípulos ficaram quando o mar se acalmou?', [E('Admirados', 'admirado'), BRAVO, SONO], 'Eles ficaram admirados com Jesus.', 'Olhe a boca dos discípulos no desenho.'),
]

LEGENDAS['historia.ressurreicao'] = {0: 'Os amigos de Jesus ficaram tristes.', 1: 'O sepulcro foi fechado com uma pedra.', 2: 'As mulheres viram a pedra fora do lugar.', 3: 'O anjo contou que Jesus ressuscitou.', 5: 'Jesus chamou Maria pelo nome.', 6: 'Jesus apareceu aos discípulos.'}
BANCO['historia.ressurreicao'] = [
    contar('mulheres', 2, 'Quantas mulheres aparecem no desenho?', [3, 1, 5], 'São três mulheres.', 'Elas estão chegando perto do sepulcro.'),
    contar('discipulos', 6, 'Quantos discípulos estão em volta de Jesus no desenho?', [6, 4, 8], 'São seis discípulos.', 'Conte os de um lado e depois os do outro.'),
    quem('tirou', 2, 'Quem tirou a pedra da entrada?', [R('O anjo do Senhor', 'anjo'), R('Pedro', 'pedro'), R('Um soldado', 'soldado')], 'Foi o anjo do Senhor.', 'Ele está sentado em cima da pedra.'),
    quem('cedo', 2, 'Quem foi bem cedinho até o sepulcro?', [R('As mulheres', 'mulheres'), R('Um rei', 'rei'), R('Um soldado', 'soldado')], 'Foram as mulheres.', 'Olhe quem está chegando no desenho.'),
    quem('chorava', 5, 'Quem estava chorando perto do sepulcro?', [R('Maria Madalena', 'madalena'), R('Pedro', 'pedro'), R('Um soldado', 'soldado')], 'Era Maria Madalena. Jesus chamou Maria pelo nome.', 'Ela usa um véu vermelho.'),
    quem('colocou', 1, 'Quem colocou o corpo de Jesus no sepulcro?', [R('José de Arimateia', 'arimateia'), R('Pedro', 'pedro'), R('Um rei', 'rei')], 'Foi José de Arimateia.', 'Ele está empurrando a pedra no desenho.', 2),
    oque('fechou', 1, 'Com o que fecharam a entrada do sepulcro?', [C('Com uma pedra', 'mt27-sepulcro', '366 232 190 190'), F('Com uma porta', 'porta'), F('Com uma caixa', 'caixa')], 'Foi com uma pedra muito grande.', 'Ela é redonda e pesada.'),
    oque('viram', 4, 'O que Pedro viu dentro do sepulcro?', [C('Só os lençóis', 'jo20-lencois', '450 214 222 222'), F('Uma cadeira', 'cadeira'), F('Um livro', 'livro')], 'Pedro viu só os lençóis. Jesus não estava lá.', 'São panos brancos.'),
    oque('quando', 2, 'Quando as mulheres foram até o sepulcro?', [F('De manhã bem cedo', 'nascer_sol'), F('De noite', 'noite'), F('Num dia de chuva', 'chuva')], 'Foi no domingo, bem cedinho.', 'O sol estava nascendo.'),
    sim('vivo', 6, 'Jesus está vivo?', 'Jesus ressuscitou. Ele está vivo!', 'Pense no que o anjo contou às mulheres.'),
    nao('errado', 0, 'Jesus fez alguma coisa errada?', 'Jesus nunca fez nada errado.', 'Pense em como Jesus tratava as pessoas.'),
    nao('ainda', 3, 'Jesus ainda estava no sepulcro?', 'Jesus não estava mais ali, porque ressuscitou.', 'O anjo mostrou que o sepulcro estava vazio.'),
    sim('contar', 3, 'As mulheres correram para contar aos discípulos?', 'Elas correram com grande alegria.', 'Olhe o que elas estão fazendo no desenho.'),
    sentir('triste', 0, 'Como os amigos ficaram quando Jesus morreu?', [TRISTE, ALEGRE, SONO], 'Os amigos ficaram muito tristes.', 'Eles amavam muito Jesus.'),
    sentir('alegres', 6, 'Como os discípulos ficaram quando viram Jesus?', [ALEGRE, BRAVO, SONO], 'Eles ficaram muito alegres.', 'Olhe o rosto dos discípulos no desenho.'),
]

LEGENDAS['historia.semeador'] = {1: 'Os passarinhos comeram as sementes.', 2: 'As plantinhas secaram no meio das pedras.', 3: 'Os espinhos sufocaram as plantinhas.', 4: 'A terra boa deu muito fruto.', 5: 'Jesus explicou a parábola.'}
BANCO['historia.semeador'] = [
    contar('passarinhos', 1, 'Quantos passarinhos estão comendo as sementes?', [5, 3, 8], 'São cinco passarinhos.', 'Conte os passarinhos do caminho.'),
    contar('secas', 2, 'Quantas plantinhas secaram no meio das pedras?', [4, 2, 6], 'São quatro plantinhas secas.', 'Elas estão amarelas e caídas.'),
    contar('nos-espinhos', 3, 'Quantas plantinhas estão no meio dos espinhos?', [3, 1, 5], 'São três plantinhas.', 'Elas estão bem na frente, amarelinhas.'),
    quem('plantou', 1, 'Quem saiu para plantar?', [R('O semeador', 'semeador'), R('Um rei', 'rei'), R('Um soldado', 'soldado')], 'Foi o semeador.', 'Ele leva uma cesta cheia de sementes.'),
    quem('contou', 0, 'Quem contou essa história ao povo?', [R('Jesus', 'jesus'), R('Um rei', 'rei'), R('O semeador', 'semeador')], 'Foi Jesus.', 'Olhe quem está sentado no barco.'),
    quem('comeu', 1, 'Quem comeu as sementes do caminho?', [C('Os passarinhos', 'mt13-caminho', '340 290 212 210'), F('Uma vaca', 'vaca'), F('Um leão', 'leao')], 'Foram os passarinhos.', 'Eles têm asas e bico.'),
    onde('sentou', 0, 'Onde Jesus se sentou para ensinar?', [C('Num barco', 'mt13-barco', '320 120 470 270'), F('Numa cadeira', 'cadeira'), F('Num cavalo', 'cavalo')], 'Jesus se sentou num barco.', 'O povo ficou na praia.'),
    onde('fruto', 4, 'Onde as sementes deram muito fruto?', [C('Na terra boa', 'mt13-boa-terra', '446 200 290 290'), C('Nas pedras', 'mt13-pedras', '252 220 280 280'), C('Nos espinhos', 'mt13-espinhos', '230 180 340 300')], 'Foi na terra boa.', 'Lá o trigo cresceu bem alto.'),
    oque('sol', 2, 'O que fez as plantinhas das pedras secarem?', [F('O sol forte', 'sol_quente'), F('A neve', 'neve'), F('A chuva', 'chuva')], 'Foi o sol forte. Elas quase não tinham raiz.', 'Olhe o que brilha no céu do desenho.'),
    oque('semente', 5, 'Na história, a semente é o quê?', [F('A Palavra de Deus', 'livro'), F('Uma moeda', 'moeda'), F('Um doce', 'doce')], 'A semente é a Palavra de Deus.', 'Nós lemos e ouvimos na Bíblia.'),
    sim('boa', 4, 'A terra boa deu muito fruto?', 'Uma semente deu trinta, outra sessenta e outra cem!', 'Olhe o tamanho do trigo no desenho.'),
    nao('espinhos', 3, 'As plantinhas do meio dos espinhos deram fruto?', 'Os espinhos sufocaram as plantinhas.', 'Olhe como elas ficaram no desenho.'),
    sim('guarda', 5, 'A terra boa é quem ouve e guarda a Palavra de Deus?', 'Essa pessoa dá bons frutos.', 'Pense no coração do desenho.'),
    nao('raiz', 2, 'As plantinhas das pedras tinham raiz grande?', 'Elas quase não tinham raiz.', 'Olhe embaixo da terra, no desenho.', 2),
    sentir('semeador', 4, 'Como o semeador está no desenho?', [ALEGRE, TRISTE, BRAVO], 'O semeador está alegre com o trigo grande.', 'Olhe o rosto e os braços dele.'),
]

LEGENDAS['historia.porta'] = {0: 'O homem pedia ajuda na porta do templo.', 2: 'Pedro e João chegaram ao templo.', 3: 'Pedro falou em nome de Jesus.', 4: 'Pedro ajudou o homem a se levantar.', 5: 'O homem pulou e louvou a Deus.', 6: 'As pessoas ficaram admiradas.'}
BANCO['historia.porta'] = [
    contar('moedas', 0, 'Quantas moedas estão na tigela do homem?', [2, 1, 4], 'São duas moedas.', 'Olhe a tigela perto da mão dele.'),
    contar('dois', 2, 'Quantos discípulos chegaram ao templo?', [2, 1, 4], 'Eram dois: Pedro e João.', 'Conte quem está de pé no desenho.'),
    contar('admiradas', 6, 'Quantas pessoas admiradas aparecem no desenho?', [4, 2, 6], 'São quatro pessoas admiradas.', 'Conte quem está do outro lado da coluna.'),
    quem('chegaram', 2, 'Quem chegou ao templo na hora da oração?', [R('Pedro e João', 'pedroJoao'), R('Um rei', 'rei'), R('Um soldado', 'soldado')], 'Foram Pedro e João.', 'Eram dois discípulos de Jesus.'),
    quem('mao', 4, 'Quem segurou a mão do homem?', [R('Pedro', 'pedro'), R('Um soldado', 'soldado'), R('Um rei', 'rei')], 'Foi Pedro.', 'Ele tem a barba cinza.'),
    quem('nome', 3, 'Em nome de quem o homem foi curado?', [R('De Jesus', 'jesus'), R('De Pedro', 'pedro'), R('De um rei', 'rei')], 'Foi em nome de Jesus.', 'Pedro falou o nome dele.'),
    onde('porta', 0, 'Onde o homem pedia ajuda?', [C('Na porta do templo', 'at3-porta', '250 60 300 330'), F('Na praia', 'praia'), F('Na escola', 'escola')], 'Ele ficava na porta do templo.', 'No desenho, ela é dourada e tem flores.'),
    oque('pedia', 0, 'O que o homem pedia às pessoas?', [F('Dinheiro', 'moeda'), F('Uma bola', 'bola'), F('Um livro', 'livro')], 'Ele pedia dinheiro.', 'Olhe o que está na tigela.'),
    oque('pulou', 5, 'O que o homem fez quando ficou bom?', [C('Pulou de alegria', 'at3-pulando', '240 142 330 330'), F('Foi dormir', DORMIR), F('Andou de carro', 'carro')], 'Ele andou, pulou e louvou a Deus.', 'Olhe os pés dele no desenho.'),
    sim('andou', 5, 'O homem conseguiu andar?', 'Ele andou e entrou no templo.', 'Olhe o homem no meio do desenho.'),
    nao('ouro', 3, 'Pedro deu ouro para o homem?', 'Pedro não tinha prata nem ouro.', 'Ele deu uma coisa muito melhor.'),
    nao('poder', 6, 'Pedro disse que curou o homem com o seu próprio poder?', 'Pedro disse que foi pela fé em Jesus.', 'Pense no nome que Pedro falou.'),
    sim('louvou', 5, 'O homem louvou a Deus?', 'Ele entrou no templo louvando a Deus.', 'Ele estava muito feliz e agradecido.'),
    sentir('homem', 5, 'Como o homem ficou quando conseguiu andar?', [ALEGRE, TRISTE, BRAVO], 'Ele ficou muito alegre.', 'Olhe o rosto dele no desenho.'),
    sentir('povo', 6, 'Como as pessoas ficaram quando viram o homem andando?', [E('Admiradas', 'admirado'), BRAVO, SONO], 'Elas ficaram admiradas.', 'Olhe a boca das pessoas no desenho.'),
]

# foi aprovado na Oficina, a criança ouve estas frases no lugar (explicação em palavras simples, não é citação).
SEM_VERSICULO = {'historia.jo6': {
    2: 'Então André, outro discípulo, contou a Jesus que um rapaz tinha cinco pães e dois peixinhos. Era muito pouco para tanta gente!',
    3: 'Jesus mandou que todos se sentassem na grama. Era muita gente: só os homens eram quase cinco mil! Jesus agradeceu a Deus pelos pães e repartiu com todos. Cada um comeu quanto quis.',
}}


def _conferir(historias):
    """Para se algo estiver errado: figura que não existe, opção repetida, pergunta sobre quadro que o nível não ouviu…"""
    figuras = json.loads((RAIZ / 'conteudo' / 'figuras.json').read_text(encoding='utf-8'))['nomes']
    arte = ''.join((RAIZ / 'js' / 'arte' / a).read_text(encoding='utf-8') for a in ('cenas-biblicas.js', 'cenas-biblicas-2.js', 'cenas-biblicas-3.js', 'cenas-biblicas-4.js'))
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
