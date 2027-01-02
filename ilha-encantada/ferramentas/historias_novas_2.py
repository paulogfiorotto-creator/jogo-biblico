# Acrescenta as 7 histórias da Entrega 7 a conteudo/historias.json: Daniel na cova dos leões, os três amigos na
# fornalha, os espias em Jericó, os muros de Jericó, Eliseu e o exército de fogo, a visão de Isaías e o cego de nascença.
# Cada quadro é uma explicação em palavras simples (não é citação literal) e indica a "base" bíblica.
# Os fatos foram conferidos, versículo por versículo, com o texto da Almeida Corrigida Fiel (ACF).
# As perguntas ficam em ferramentas/perguntas_historias.py, aplicado no final.
# Uso: python3 ferramentas/historias_novas_2.py   (a partir da pasta ilha-encantada)
import json, pathlib

from perguntas_historias import aplicar

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = RAIZ / 'conteudo' / 'historias.json'

OBS = ("Recontagem em palavras simples, conferida em 02/01/2027 com o texto da ACF numa cópia digital pública "
       "(repositório thiagobodruk/biblia no GitHub; a Bíblia Online recusou o acesso automático). Não é citação literal; "
       "não há falas inventadas de Deus nem de Jesus. Quadros com 'minNivel' só aparecem a partir daquele nível de leitura. "
       "As quantidades que só existem no desenho são chamadas assim nas perguntas ('no desenho').")
REVISAO = {"estado": "rascunho-tecnico", "teologica": "pendente — revisão do responsável"}
NOMES_PROPRIOS = {'Daniel', 'Eliseu', 'Isaías', 'Jesus'}


def historia(id, titulo, referencia, livro, quadros, praticar, final, suavizado=None, extra_revisao=None):
    rev = dict(REVISAO)
    if suavizado: rev['suavizadoParaCriancas'] = suavizado
    if extra_revisao: rev.update(extra_revisao)
    comeco = titulo if titulo.split()[0] in NOMES_PROPRIOS else titulo[0].lower() + titulo[1:]
    return id, {
        "id": id, "versao": 1, "categoria": "biblia", "titulo": titulo, "referencia": referencia,
        "traducaoCitacoes": "ACF", "observacao": OBS, "revisao": rev,
        "abertura": f"História da Bíblia: {comeco}. Esta história está {livro}.",
        "quadros": [dict(ilustracao=a, base=b, explicacao=c, **({"minNivel": m} if m else {})) for a, b, c, m in quadros],
        "perguntas": [], "praticar": praticar, "ilustracaoFinal": final,
    }


NOVAS = dict([
    historia('historia.daniel', 'Daniel na cova dos leões', 'Daniel 6:1-27', 'no livro de Daniel', [
        ('dn6-palacio', 'Daniel 6:1-4', 'Daniel ajudava o rei Dario a cuidar do reino. Ele era fiel, e ninguém achava erro no seu trabalho. O rei queria que Daniel cuidasse do reino inteiro.', 0),
        ('dn6-lei', 'Daniel 6:4-9', 'Outros homens importantes queriam prejudicar Daniel. Eles pediram ao rei uma lei: durante trinta dias, ninguém podia pedir nada a nenhum deus nem a nenhuma pessoa, só ao rei. Quem desobedecesse iria para a cova dos leões.', 0),
        ('dn6-oracao', 'Daniel 6:10', 'Daniel soube da lei e continuou orando a Deus, como sempre fazia. Três vezes por dia, ele se ajoelhava no seu quarto, com as janelas abertas, e agradecia a Deus.', 0),
        ('dn6-cova', 'Daniel 6:11-17', 'O rei ficou muito triste e tentou salvar Daniel até o sol se pôr, mas a lei não podia ser mudada. Daniel foi colocado na cova dos leões, e fecharam a entrada com uma pedra.', 0),
        ('dn6-leoes', 'Daniel 6:18, 22', 'Naquela noite, o rei não comeu nem conseguiu dormir. Mas Deus enviou o seu anjo e fechou a boca dos leões. Nenhum leão machucou Daniel.', 0),
        ('dn6-manha', 'Daniel 6:19-23', 'De manhã bem cedo, o rei foi depressa até a cova e chamou Daniel. Daniel respondeu: ele estava bem! O rei ficou muito alegre e mandou tirar Daniel dali. Daniel tinha confiado em Deus.', 0),
        ('dn6-palacio', 'Daniel 6:25-27', 'Depois disso, o rei Dario escreveu a todos os povos que o Deus de Daniel é o Deus vivo, que salva e livra.', 2),
        ('dn6-cova', 'Daniel 6:16', 'Antes de fecharem a cova, o próprio rei disse a Daniel que o Deus a quem ele servia o livraria.', 3),
    ], {
        "explicacao": "Daniel continuou orando a Deus mesmo quando ficou difícil. Deus estava com ele.",
        "conversa": "Converse com sua família: em que horas do dia vocês podem orar juntos?",
        "gratidao": "Se quiser, fale com Deus com as suas palavras, como Daniel fazia.",
    }, 'dn6-manha', "O fim dos acusadores (Daniel 6:24) não é contado.",
       {"observacaoDesenho": "A Bíblia não diz quantos leões nem quantas janelas havia; 4 leões e 3 janelas são do desenho. Daniel aparece idoso por cálculo de tempo entre Daniel 1:1-6 e 5:31."}),

    historia('historia.fornalha', 'Os três amigos na fornalha', 'Daniel 3', 'no livro de Daniel', [
        ('dn3-estatua', 'Daniel 3:1-6', 'O rei Nabucodonosor fez uma estátua de ouro muito alta. Ele mandou que, quando a música tocasse, todas as pessoas se ajoelhassem e adorassem a estátua.', 0),
        ('dn3-musica', 'Daniel 2:17; 3:7-12', 'A música tocou, e as pessoas se ajoelharam. Mas Sadraque, Mesaque e Abednego, amigos de Daniel, não se ajoelharam. Eles só adoravam a Deus.', 0),
        ('dn3-rei', 'Daniel 3:13-18', 'O rei ficou muito bravo e disse que eles seriam jogados na fornalha, um forno enorme, cheio de fogo. Os três responderam que Deus podia livrá-los e que, mesmo se Deus não livrasse, eles não adorariam a estátua.', 0),
        ('dn3-fornalha', 'Daniel 3:19-23', 'O rei mandou esquentar a fornalha sete vezes mais do que o costume. Amarraram os três amigos e os colocaram dentro do fogo.', 0),
        ('dn3-quatro', 'Daniel 3:24-25, 28', 'De repente, o rei se levantou, espantado. Tinham colocado três homens no fogo, mas ele via quatro! Estavam soltos, andando no meio do fogo, e nada queimava. Deus tinha enviado o seu anjo para cuidar deles.', 0),
        ('dn3-saida', 'Daniel 3:26-28', 'O rei chamou os três amigos, e eles saíram do fogo. Nem um fio de cabelo estava queimado, e as roupas nem tinham cheiro de fogo. Então o rei louvou o Deus deles.', 0),
        ('dn3-saida', 'Daniel 3:29', 'O rei disse que não há outro Deus que possa livrar como o Deus dos três amigos.', 2),
        ('dn3-rei', 'Daniel 1:6-7; 2:49', 'Os três amigos tinham vindo de Judá, como Daniel. Eles trabalhavam para o rei na província da Babilônia.', 3),
    ], {
        "explicacao": "Sadraque, Mesaque e Abednego confiaram em Deus e fizeram o que era certo, mesmo quando todos faziam diferente.",
        "conversa": "Converse com sua família: quando é difícil fazer o que é certo? Quem pode ajudar?",
        "gratidao": "Se quiser, peça a Deus coragem para fazer o que é certo.",
    }, 'dn3-saida', "A morte dos soldados (Daniel 3:22) e a ameaça do rei no decreto (Daniel 3:29) não são contadas.",
       {"observacaoAnjo": "O quarto homem é chamado de 'anjo', como em Daniel 3:28; o versículo 25 traz outra expressão, que fica para a família explicar."}),

    historia('historia.espias', 'Os espias em Jericó', 'Josué 2', 'no livro de Josué', [
        ('js2-josue', 'Josué 2:1', 'Josué era o líder do povo de Israel. Ele mandou dois homens, em segredo, conhecerem a terra e a cidade de Jericó. Eles eram espias: gente que vai ver como é um lugar e depois volta para contar.', 0),
        ('js2-casa', 'Josué 2:1-3, 15', 'Em Jericó, os espias entraram na casa de uma mulher chamada Raabe. A casa dela ficava em cima do muro da cidade. O rei de Jericó soube disso e mandou procurar os dois.', 0),
        ('js2-telhado', 'Josué 2:4-7', 'Raabe escondeu os espias no terraço da casa, no meio de feixes de linho, uma planta que serve para fazer tecido. Os homens do rei foram procurar longe dali.', 0),
        ('js2-fe', 'Josué 2:8-14', 'Raabe contou aos espias que tinha ouvido falar do que Deus fez por Israel: ele abriu o mar Vermelho! Ela sabia que Deus é Deus no céu e na terra. Então pediu proteção para toda a sua família, e os espias prometeram.', 0),
        ('js2-corda', 'Josué 2:15-21', 'Raabe ajudou os dois a descer pela janela com uma corda. Eles combinaram um sinal: ela ia amarrar um cordão vermelho na janela e juntar a família dentro de casa. Assim, todos ficariam seguros.', 0),
        ('js2-volta', 'Josué 2:16, 22-24', 'Os espias ficaram escondidos no monte durante três dias. Depois voltaram e contaram tudo a Josué. Eles tinham certeza de que Deus daria aquela terra ao povo.', 0),
        ('js2-corda', 'Josué 2:18, 21', 'Raabe fez como combinou: amarrou o cordão vermelho na janela.', 2),
        ('js2-fe', 'Hebreus 11:31', 'O livro de Hebreus conta que Raabe acolheu os espias em paz, porque tinha fé.', 3),
    ], {
        "explicacao": "Raabe teve coragem e ajudou os espias. Os espias cumpriram o que prometeram a ela.",
        "conversa": "Converse com sua família: por que é importante cumprir o que prometemos?",
        "gratidao": "Se quiser, agradeça a Deus pelas pessoas que cuidam de você e protegem a sua família.",
    }, 'js2-volta', "A profissão de Raabe (Josué 2:1) e a resposta dela aos homens do rei (Josué 2:4-5) não são contadas; ficam para a família, no tempo certo."),

    historia('historia.jerico', 'Os muros de Jericó', 'Josué 6', 'no livro de Josué', [
        ('js6-muro', 'Josué 6:1-5', 'A cidade de Jericó tinha um muro em volta, e as portas estavam bem fechadas. Ninguém entrava e ninguém saía. Deus disse a Josué o que o povo devia fazer.', 0),
        ('js6-marcha', 'Josué 6:6-10; Êxodo 25:10-22', 'O povo andou em volta da cidade. Sete sacerdotes tocavam buzinas feitas de chifre de carneiro. Atrás deles ia a arca da aliança, uma caixa especial coberta de ouro, que lembrava que Deus estava com o povo. Ninguém falava nada.', 0),
        ('js6-seis', 'Josué 6:11-14', 'Eles deram uma volta e foram descansar no acampamento. No outro dia, deram mais uma volta. Fizeram isso durante seis dias.', 0),
        ('js6-setimo', 'Josué 6:15-16', 'No sétimo dia, eles acordaram bem cedo e deram sete voltas em redor da cidade. Na última volta, as buzinas tocaram, e Josué mandou o povo gritar.', 0),
        ('js6-queda', 'Josué 6:16, 20', 'O povo gritou bem forte, e o muro caiu! O povo entrou na cidade, porque Deus tinha dado Jericó a eles.', 0),
        ('js6-raabe', 'Josué 6:17, 22-25', 'Os dois espias foram buscar Raabe, como tinham prometido. Ela, o pai, a mãe, os irmãos e todos os seus parentes ficaram em segurança e passaram a viver com o povo de Israel.', 0),
        ('js6-queda', 'Hebreus 11:30', 'O livro de Hebreus conta que os muros de Jericó caíram pela fé, depois de sete dias.', 2),
        ('js6-marcha', 'Josué 6:9', 'A ordem da marcha era assim: primeiro os homens armados, depois os sacerdotes com as buzinas, depois a arca da aliança e, no fim, a retaguarda, que é o grupo de trás.', 3),
    ], {
        "explicacao": "O povo obedeceu a Deus, um dia depois do outro, sem desistir. Foi Deus quem deu a vitória.",
        "conversa": "Converse com sua família: que coisas precisam de paciência, um pouquinho por dia?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele cumpre o que promete.",
    }, 'js6-raabe', "A destruição da cidade (Josué 6:21, 24) não é contada."),

    historia('historia.eliseu', 'Eliseu e o exército de fogo', '2 Reis 6:8-23', 'no segundo livro dos Reis', [
        ('rs6-aviso', '2 Reis 6:8-12', 'O rei da Síria fazia guerra contra Israel. Mas o profeta Eliseu sempre avisava o rei de Israel onde os soldados da Síria iam ficar. Profeta é alguém que fala em nome de Deus.', 0),
        ('rs6-cerco', '2 Reis 6:13-15', 'O rei da Síria mandou cavalos, carros e muitos soldados para pegar Eliseu. Eles chegaram de noite e cercaram a cidade. De manhã cedo, o ajudante de Eliseu viu os soldados e ficou com muito medo.', 0),
        ('rs6-oracao', '2 Reis 6:16-17', 'Eliseu disse ao ajudante que não tivesse medo, porque os que estavam com eles dois eram mais do que os soldados. Então Eliseu orou e pediu a Deus que o ajudante pudesse ver.', 0),
        ('rs6-fogo', '2 Reis 6:17', 'Deus abriu os olhos do ajudante, e ele viu: o monte estava cheio de cavalos e carros de fogo em volta de Eliseu! Deus estava cuidando deles.', 0),
        ('rs6-caminho', '2 Reis 6:18-20', 'Eliseu orou de novo, e os soldados ficaram sem enxergar. Eliseu levou todos eles até a cidade de Samaria. Lá, ele orou, e Deus abriu os olhos dos soldados.', 0),
        ('rs6-banquete', '2 Reis 6:21-23', 'O rei de Israel perguntou se devia ferir os soldados. Eliseu disse que não: era para dar pão e água a eles. O rei preparou um grande banquete. Os soldados comeram, beberam e voltaram para casa.', 0),
        ('rs6-banquete', '2 Reis 6:23', 'Depois disso, os soldados da Síria pararam de invadir a terra de Israel.', 2),
        ('rs6-aviso', '2 Reis 6:11-12', 'O rei da Síria achou que um dos seus soldados estava contando os segredos. Mas um servo explicou que era Eliseu quem avisava o rei de Israel.', 3),
    ], {
        "explicacao": "Deus cuidava de Eliseu mesmo quando ninguém via. E Eliseu tratou bem até quem queria fazer mal a ele.",
        "conversa": "Converse com sua família: como podemos ser bons com quem foi ruim com a gente?",
        "gratidao": "Se quiser, conte a Deus do que você tem medo e agradeça porque Ele cuida de você.",
    }, 'rs6-fogo', None,
       {"observacaoDesenho": "Eliseu aparece calvo por causa de 2 Reis 2:23. O número de soldados, cavalos e pães é do desenho."}),

    historia('historia.isaias', 'Isaías vê a glória de Deus', 'Isaías 6:1-9', 'no livro de Isaías', [
        ('is6-trono', 'Isaías 6:1', 'No ano em que o rei Uzias morreu, Isaías teve uma visão. Numa visão, Deus mostra algo especial a uma pessoa. Isaías viu o Senhor num trono muito alto, e a barra do seu manto enchia o templo.', 0),
        ('is6-serafins', 'Isaías 6:2-3', 'Acima do trono havia serafins. Cada serafim tinha seis asas: com duas cobria o rosto, com duas cobria os pés e com duas voava. Eles diziam uns aos outros que o Senhor é santo e que a terra está cheia da sua glória.', 0),
        ('is6-fumaca', 'Isaías 6:4-5', 'As portas tremeram, e a casa se encheu de fumaça. Isaías ficou com medo. Ele percebeu como Deus é santo e lembrou que falava coisas erradas.', 0),
        ('is6-brasa', 'Isaías 6:6-7', 'Um serafim voou até Isaías com uma brasa do altar. A brasa tocou os lábios de Isaías: era o sinal de que Deus tinha perdoado os seus pecados. Isso foi numa visão. Em casa, brasa queima, e criança não mexe com fogo.', 0),
        ('is6-envio', 'Isaías 6:8', 'Depois, Isaías ouviu a voz do Senhor, que perguntava quem ele ia enviar. Isaías respondeu que estava pronto para ir.', 0),
        ('is6-envio', 'Isaías 6:9', 'Deus mandou Isaías falar ao povo. Isaías foi um profeta: alguém que fala em nome de Deus.', 2),
        ('is6-serafins', 'Isaías 6:3', 'Os serafins repetiam três vezes que o Senhor é santo. Santo quer dizer que Deus é diferente de todos, e nele não há nada de errado.', 3),
    ], {
        "explicacao": "Deus é santo e cheio de glória. Ele perdoou Isaías, e Isaías quis servir a Deus.",
        "conversa": "Converse com sua família: de que jeito uma criança também pode ajudar e servir a Deus?",
        "gratidao": "Se quiser, peça perdão a Deus por alguma coisa errada e agradeça porque Ele perdoa.",
    }, 'is6-trono', None,
       {"imagemDeDeus": "Deus não é desenhado: o trono aparece vazio, só com luz, e a barra do manto enche o templo (Isaías 6:1).",
        "segurancaDomestica": "A frase sobre a brasa em casa é um aviso de segurança do jogo, não faz parte do texto bíblico."}),

    historia('historia.cego', 'Jesus cura um homem cego', 'João 9', 'no livro de João', [
        ('jo9-caminho', 'João 9:1-3', 'Jesus passava por um caminho e viu um homem que era cego desde que nasceu. Os discípulos perguntaram se a culpa era dele ou dos pais. Jesus respondeu que a culpa não era dele nem dos pais, e que as obras de Deus iam aparecer na vida dele.', 0),
        ('jo9-barro', 'João 9:6-7', 'Jesus fez um pouco de barro, passou nos olhos do homem e mandou que ele fosse se lavar no tanque de Siloé.', 0),
        ('jo9-siloe', 'João 9:7', 'O homem foi até o tanque e lavou os olhos. Quando voltou, ele estava enxergando! Pela primeira vez, ele viu a luz, as cores e as pessoas.', 0),
        ('jo9-vizinhos', 'João 9:8-11', 'Os vizinhos ficaram admirados e perguntaram como aquilo tinha acontecido. O homem contou que Jesus passou barro nos seus olhos, que ele se lavou e que agora via.', 0),
        ('jo9-pais', 'João 9:13-25', 'Algumas pessoas não acreditaram e chamaram até os pais dele. O homem disse que uma coisa ele sabia: antes era cego, e agora via.', 2),
        ('jo9-cre', 'João 9:35-38', 'Depois, Jesus encontrou o homem de novo e se apresentou a ele. O homem creu em Jesus e o adorou.', 0),
        ('jo9-caminho', 'João 9:5', 'Nesse dia, Jesus ensinou que ele é a luz do mundo.', 3),
    ], {
        "explicacao": "Jesus viu o homem no caminho, cuidou dele e abriu os seus olhos.",
        "conversa": "Converse com sua família: como podemos tratar com respeito e ajudar uma pessoa que não enxerga?",
        "gratidao": "Se quiser, agradeça a Deus por tudo o que você pode ver, ouvir e sentir.",
    }, 'jo9-cre', "O texto diz como o barro foi feito (João 9:6); a história conta só que Jesus fez um pouco de barro.",
       {"imagemDeJesus": "Jesus aparece de costas ou de lado, sem rosto detalhado (mesma decisão das outras histórias)."}),
])

if __name__ == '__main__':
    dados = json.loads(ARQ.read_text(encoding='utf-8'))
    dados['historias'].update(NOVAS)
    dados['versao'] = 3
    aplicar(dados)
    ARQ.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('histórias:', len(dados['historias']))
