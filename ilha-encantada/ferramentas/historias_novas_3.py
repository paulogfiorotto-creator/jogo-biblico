# Acrescenta as 9 histórias da Entrega 8 a conteudo/historias.json: Jonas, José do Egito, Ester, Gideão, Zaqueu,
# Jesus acalma a tempestade, a ressurreição de Jesus, a parábola do semeador e Pedro na porta do templo.
# Cada quadro é uma explicação em palavras simples (não é citação literal) e indica a "base" bíblica.
# Os fatos foram conferidos, versículo por versículo, com o texto da Almeida Corrigida Fiel (ACF).
# As falas são curtas de propósito: a criança só passa de página quando a fala termina.
# As perguntas ficam em ferramentas/perguntas_historias.py, aplicado no final.
# Uso: python3 ferramentas/historias_novas_3.py   (a partir da pasta ilha-encantada)
import json, pathlib

from perguntas_historias import aplicar

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = RAIZ / 'conteudo' / 'historias.json'

OBS = ("Recontagem em palavras simples, conferida em 02/01/2027 com o texto da ACF numa cópia digital pública "
       "(repositório thiagobodruk/biblia no GitHub; a Bíblia Online recusou o acesso automático). Não é citação literal; "
       "não há falas inventadas de Deus nem de Jesus. Quadros com 'minNivel' só aparecem a partir daquele nível de leitura. "
       "As quantidades que só existem no desenho são chamadas assim nas perguntas ('no desenho').")
REVISAO = {"estado": "rascunho-tecnico", "teologica": "pendente — revisão do responsável"}
NOMES_PROPRIOS = {'Jonas', 'José', 'Gideão', 'Zaqueu', 'Jesus', 'Pedro'}
SEM_ROSTO = "Jesus aparece de costas ou de lado, sem rosto detalhado (mesma decisão das outras histórias)."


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
    historia('historia.jonas', 'Jonas e o grande peixe', 'Jonas 1 a 4', 'no livro de Jonas', [
        ('jn1-fuga', 'Jonas 1:1-3', 'Deus mandou Jonas ir à grande cidade de Nínive e avisar o povo, que estava fazendo coisas más. Mas Jonas não obedeceu. Ele entrou num navio que ia para outro lugar, bem longe.', 0),
        ('jn1-tempestade', 'Jonas 1:4-6', 'Deus mandou um vento muito forte, e o mar ficou bravo. Os marinheiros ficaram com medo e jogaram a carga na água. Jonas estava dormindo no fundo do navio, e o capitão foi acordá-lo.', 0),
        ('jn1-mar', 'Jonas 1:10-15', 'Jonas contou que estava fugindo de Deus e pediu que o jogassem no mar. Os marinheiros ainda remaram com força, mas não conseguiram chegar à praia. Quando Jonas caiu na água, o mar ficou calmo.', 0),
        ('jn2-peixe', 'Jonas 1:17; 2:1-10', 'Deus preparou um grande peixe, que engoliu Jonas. Ele ficou três dias e três noites lá dentro. Jonas orou a Deus e agradeceu. Então Deus falou ao peixe, e o peixe deixou Jonas na terra seca.', 0),
        ('jn3-ninive', 'Jonas 3:1-4', 'Deus mandou Jonas ir a Nínive pela segunda vez. Desta vez, Jonas obedeceu! Ele andou pela cidade e deu o aviso de Deus ao povo.', 0),
        ('jn3-mudanca', 'Jonas 3:5-10', 'O povo de Nínive acreditou em Deus e se arrependeu das coisas más. Até o rei se levantou do trono e pediu que todos mudassem. Deus viu que eles mudaram e não castigou a cidade.', 0),
        ('jn4-planta', 'Jonas 4:1-7', 'Jonas ficou bravo, porque a cidade não foi castigada. Deus fez crescer uma planta que dava sombra, e Jonas ficou muito alegre. No outro dia, um bichinho estragou a planta, e ela secou.', 2),
        ('jn4-planta', 'Jonas 4:10-11', 'Deus ensinou uma coisa a Jonas. Ele teve pena da planta, e Deus tinha muito mais compaixão das pessoas de Nínive, que eram mais de cento e vinte mil, e também dos animais.', 3),
    ], {
        "explicacao": "Jonas fugiu, mas Deus o mandou outra vez, e ele obedeceu. Deus também teve compaixão do povo de Nínive.",
        "conversa": "Converse com sua família: quando é difícil obedecer? O que ajuda você?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele dá uma nova chance.",
    }, 'jn3-mudanca', "Não são contados: o pedido de Jonas para morrer (4:3 e 4:8) nem o aviso de que a cidade seria destruída em quarenta dias (3:4).",
       {"observacaoDesenho": "A Bíblia fala em 'grande peixe' e não diz qual era. A planta aparece como aboboreira (Jonas 4:6, ACF)."}),

    historia('historia.jose', 'José do Egito', 'Gênesis 37 a 50', 'no livro de Gênesis', [
        ('gn37-tunica', 'Gênesis 37:2-11', 'José cuidava das ovelhas com os irmãos. Jacó, o pai dele, deu a José uma túnica de várias cores. José também teve sonhos em que a família se inclinava diante dele. Os irmãos ficaram com muita inveja.', 0),
        ('gn37-poco', 'Gênesis 37:23-28', 'Um dia, os irmãos tiraram a túnica de José e o colocaram num poço vazio. Depois, venderam José para uns homens que iam de camelo para o Egito. Isso foi muito errado.', 0),
        ('gn39-prisao', 'Gênesis 39:1-6, 20-23; 40:4, 15', 'No Egito, José trabalhou bem, e Deus estava com ele. José não fez nada errado, mas foi parar na prisão. Lá, ele ajudava os outros presos. E Deus continuava com ele.', 0),
        ('gn41-sonho', 'Gênesis 41:14-36', 'O faraó, que era o rei do Egito, sonhou com sete vacas gordas e sete vacas magras. José disse que Deus daria a resposta: viriam sete anos com muita comida e depois sete anos de fome.', 0),
        ('gn41-trigo', 'Gênesis 41:38-49', 'O faraó colocou José para cuidar de todo o Egito. Nos anos bons, José guardou trigo, tanto trigo que nem dava para contar! Assim, ia ter comida nos anos difíceis.', 0),
        ('gn45-perdao', 'Gênesis 42:1-8; 45:1-15', 'Os irmãos foram ao Egito comprar comida e não reconheceram José. Tempos depois, José contou quem era. Ele chorou, abraçou os irmãos e perdoou todos eles.', 0),
        ('gn46-abraco', 'Gênesis 45:25-28; 46:5-7, 29-30; 48:11', 'Jacó pensava que nunca mais ia ver o filho. Ele foi ao Egito com toda a família. Quando se encontraram, José abraçou o pai e chorou por muito tempo.', 2),
        ('gn45-perdao', 'Gênesis 50:19-21', 'José disse aos irmãos que não tivessem medo. Eles tinham feito o mal, mas Deus transformou aquilo em bem, para salvar a vida de muita gente.', 3),
    ], {
        "explicacao": "Deus estava com José nos dias bons e nos dias difíceis. E José perdoou os irmãos.",
        "conversa": "Converse com sua família: como é pedir perdão? E como é perdoar?",
        "gratidao": "Se quiser, peça ajuda a Deus para perdoar alguém.",
    }, 'gn45-perdao', "Não são contados: o plano de matar José (37:18-20), a túnica manchada (37:31-33), o motivo da prisão (39:7-20) e o que aconteceu com o padeiro (40:22).",
       {"observacaoDesenho": "A Bíblia não diz quantos camelos havia nem quantos presos; os 3 camelos são do desenho. Dez irmãos foram comprar comida (42:3); depois Benjamim foi com eles (43:15)."}),

    historia('historia.ester', 'A coragem da rainha Ester', 'Ester 1 a 10', 'no livro de Ester', [
        ('et2-coroa', 'Ester 2:5-7, 16-18', 'Ester era uma moça judia. Ela não tinha pai nem mãe, e o primo Mardoqueu cuidou dela como filha. O rei Assuero gostou muito de Ester e colocou nela a coroa de rainha.', 0),
        ('et3-hama', 'Ester 3:1-13', 'Hamã era um homem muito importante. Todos se inclinavam diante dele, mas Mardoqueu não se inclinava. Hamã ficou furioso e fez uma lei para fazer muito mal a todos os judeus, o povo de Mardoqueu e de Ester.', 0),
        ('et4-recado', 'Ester 4:1-17', 'Mardoqueu pediu que Ester falasse com o rei. Era perigoso: ninguém podia chegar perto do rei sem ser chamado. Ester pediu que o povo ficasse três dias em jejum, sem comer, e decidiu ir.', 0),
        ('et5-cetro', 'Ester 5:1-8', 'Com coragem, Ester vestiu a roupa de rainha e foi até o rei. O rei gostou de ver Ester e estendeu para ela o cetro de ouro. Ela estava segura! Então, Ester convidou o rei e Hamã para um banquete.', 0),
        ('et6-cavalo', 'Ester 6:1-11', 'Numa noite, o rei não conseguia dormir. Ele descobriu que Mardoqueu tinha ajudado a salvar a sua vida. Então, mandou Hamã levar Mardoqueu pela cidade, no cavalo do rei e com roupa de rei.', 0),
        ('et7-banquete', 'Ester 7:1-6; 8:3-17', 'No segundo banquete, Ester contou ao rei o que Hamã queria fazer. O rei ficou muito bravo com Hamã. Depois, fez uma nova lei para o povo judeu poder se defender, e o povo fez uma grande festa!', 0),
        ('et9-festa', 'Ester 9:20-22, 26-28', 'Todos os anos, o povo judeu passou a lembrar esses dias numa festa chamada Purim. São dias de alegria, de dar presentes e de ajudar os pobres.', 2),
        ('et4-recado', 'Ester 4:14', 'Mardoqueu tinha mandado dizer a Ester que, talvez, ela fosse rainha justamente para ajudar o povo naquela hora.', 3),
    ], {
        "explicacao": "Ester teve coragem de falar a verdade para proteger o seu povo.",
        "conversa": "Converse com sua família: quando é preciso ter coragem para contar a verdade ou ajudar alguém?",
        "gratidao": "Se quiser, peça a Deus coragem para fazer o que é certo.",
    }, 'et9-festa', "Não são contados: a forca e o fim de Hamã (5:14; 7:9-10), as lutas (8:11; 9:1-16) e o modo como as moças foram levadas ao palácio (2:1-14).",
       {"observacaoTexto": "O livro de Ester não cita o nome de Deus; por isso a história não diz que Deus falou ou mandou.",
        "segurancaDomestica": "O jejum é contado como parte da história. Criança não deve ficar sem comer; se ela perguntar, um adulto explica."}),

    historia('historia.gideao', 'Gideão e os trezentos homens', 'Juízes 6 a 8', 'no livro de Juízes', [
        ('jz6-trigo', 'Juízes 6:1-12', 'Os midianitas vinham e estragavam as plantações de Israel. O povo ficou pobre e com fome. Gideão preparava o trigo escondido. Então, o anjo do Senhor apareceu e disse que Deus estava com ele, um homem valente.', 0),
        ('jz6-la', 'Juízes 6:14-16, 36-40', 'Deus mandou Gideão salvar o povo. Gideão achava que não conseguiria, porque era o menor da família. Deus prometeu estar com ele. Gideão pediu um sinal: a lã ficou cheia de orvalho, e o chão ficou seco.', 0),
        ('jz7-agua', 'Juízes 7:2-7', 'Muitos homens vieram ajudar, mas Deus disse que era gente demais. Quem estava com medo voltou para casa. Depois, perto da água, Deus escolheu só trezentos homens.', 0),
        ('jz7-sonho', 'Juízes 7:9-15', 'De noite, Gideão e o seu ajudante foram escutar os inimigos, bem escondidos. Um homem contava um sonho, e Gideão entendeu que Deus daria a vitória. Ele adorou a Deus e voltou com coragem.', 2),
        ('jz7-jarros', 'Juízes 7:16-18', 'Gideão dividiu os trezentos homens em três grupos. Cada homem recebeu uma buzina e um jarro vazio, com uma tocha acesa dentro.', 0),
        ('jz7-noite', 'Juízes 7:19-20', 'No meio da noite, eles chegaram perto do acampamento dos midianitas. Todos tocaram as buzinas, quebraram os jarros e levantaram as tochas. E gritaram bem alto!', 0),
        ('jz7-fuga', 'Juízes 7:21-22; 7:7', 'Os inimigos levaram um susto e fugiram correndo. Os homens de Gideão ficaram parados, cada um no seu lugar. Foi Deus quem deu a vitória, e o povo ficou livre.', 0),
        ('jz7-agua', 'Juízes 8:22-23', 'Depois, o povo pediu que Gideão mandasse em todos. Ele disse que não: quem ia governar o povo era o Senhor.', 3),
    ], {
        "explicacao": "Gideão se achava pequeno, mas Deus estava com ele.",
        "conversa": "Converse com sua família: o que você já fez mesmo sentindo medo? Quem ajudou você?",
        "gratidao": "Se quiser, peça a Deus coragem para uma coisa difícil.",
    }, 'jz7-fuga', "Não são contados: o altar de Baal (6:25-32), a luta entre os soldados (7:22) e a morte dos príncipes (7:25).",
       {"observacaoDesenho": "Trezentos homens não cabem no desenho: aparecem só alguns. Na segunda noite, a lã ficou seca e o chão molhado (6:39-40); a história conta só a primeira."}),

    historia('historia.zaqueu', 'Zaqueu sobe na árvore', 'Lucas 19:1-10', 'no livro de Lucas', [
        ('lc19-multidao', 'Lucas 19:1-3', 'Jesus estava passando pela cidade de Jericó. Zaqueu queria muito ver Jesus, mas não conseguia. Ele era baixinho, e havia muita gente na frente.', 0),
        ('lc19-arvore', 'Lucas 19:4', 'Zaqueu teve uma ideia: correu na frente e subiu numa árvore, uma figueira brava, porque Jesus ia passar por ali.', 0),
        ('lc19-chamado', 'Lucas 19:5', 'Quando Jesus chegou à árvore, olhou para cima e chamou Zaqueu pelo nome. Ele disse que Zaqueu descesse depressa, porque ia ficar na casa dele naquele dia.', 0),
        ('lc19-casa', 'Lucas 19:6', 'Zaqueu desceu bem depressa. Ele recebeu Jesus em casa com muita alegria!', 0),
        ('lc19-reclamam', 'Lucas 19:2, 7', 'As pessoas começaram a reclamar. Zaqueu era chefe dos cobradores de impostos e muito rico. Elas diziam que Jesus tinha entrado na casa de um pecador, alguém que fazia coisas erradas.', 0),
        ('lc19-mudanca', 'Lucas 19:8-9', 'Então Zaqueu se levantou e disse que ia dar metade dos seus bens aos pobres. E, se tinha enganado alguém, ia devolver quatro vezes mais. Jesus disse que a salvação tinha chegado àquela casa.', 0),
        ('lc19-mudanca', 'Lucas 19:8', 'Devolver quatro vezes mais é assim: para cada moeda que ele pegou errado, Zaqueu ia devolver quatro moedas.', 2),
        ('lc19-casa', 'Lucas 19:10', 'Jesus ensinou que ele veio buscar e salvar quem estava perdido.', 3),
    ], {
        "explicacao": "Jesus chamou Zaqueu pelo nome, e Zaqueu quis consertar o que tinha feito de errado.",
        "conversa": "Converse com sua família: você já pegou alguma coisa que não era sua? Como dá para consertar?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele ama você.",
    }, 'lc19-mudanca', None,
       {"imagemDeJesus": SEM_ROSTO}),

    historia('historia.tempestade', 'Jesus acalma a tempestade', 'Marcos 4:35-41', 'no livro de Marcos', [
        ('mc4-partida', 'Marcos 4:35-36', 'Era fim de tarde. Jesus e os discípulos entraram num barco para ir até o outro lado do mar. Outros barquinhos foram junto.', 0),
        ('mc4-dormindo', 'Marcos 4:38; Lucas 8:23', 'Enquanto o barco navegava, Jesus dormiu. Ele estava na parte de trás do barco, com uma almofada.', 0),
        ('mc4-tempestade', 'Marcos 4:37', 'De repente, veio uma tempestade de vento muito forte! As ondas subiam por cima do barco, e ele foi se enchendo de água.', 0),
        ('mc4-acordam', 'Marcos 4:38, 40', 'Os discípulos ficaram com muito medo. Eles acordaram Jesus e perguntaram se ele não se importava com o perigo.', 0),
        ('mc4-acordam', 'Mateus 8:25', 'O livro de Mateus também conta essa história. Nele, os discípulos pedem que Jesus salve todos eles.', 2),
        ('mc4-calma', 'Marcos 4:39', 'Jesus se levantou, deu uma ordem ao vento e mandou o mar ficar quieto. O vento parou, e tudo ficou bem calmo!', 0),
        ('mc4-admirados', 'Marcos 4:40-41', 'Jesus perguntou por que eles estavam com medo e se ainda não tinham fé. Os discípulos ficaram admirados: até o vento e o mar obedeciam a Jesus!', 0),
        ('mc4-calma', 'Salmos 107:29', 'No livro de Salmos está escrito que Deus faz a tempestade parar e as ondas ficarem calmas.', 3),
    ], {
        "explicacao": "Jesus estava no barco com os discípulos. Até o vento e o mar obedeceram a ele.",
        "conversa": "Converse com sua família: do que você tem medo? O que ajuda você a se acalmar?",
        "gratidao": "Se quiser, conte a Deus do que você tem medo.",
    }, 'mc4-calma', None,
       {"imagemDeJesus": SEM_ROSTO, "observacaoDesenho": "A Bíblia não diz quantos discípulos nem quantos barquinhos havia; as quantidades são do desenho."}),

    historia('historia.ressurreicao', 'A ressurreição de Jesus', 'Mateus 28; Marcos 16; Lucas 24; João 20', 'nos livros de Mateus, Marcos, Lucas e João', [
        ('mt27-cruz', 'Mateus 27:33-56; 1 Coríntios 15:3; Hebreus 4:15', 'Jesus nunca fez nada errado, mas foi preso e morreu numa cruz. A Bíblia ensina que Jesus morreu por nossos pecados. Os amigos dele ficaram muito tristes.', 0),
        ('mt27-sepulcro', 'Mateus 27:57-61', 'Um homem chamado José de Arimateia colocou o corpo de Jesus num sepulcro novo, um túmulo aberto na rocha. Depois, ele fechou a entrada com uma pedra muito grande.', 0),
        ('mt28-pedra', 'Mateus 28:1-3; Marcos 16:2-4', 'No domingo, bem cedinho, algumas mulheres foram até o sepulcro. A pedra não estava mais na entrada! Um anjo do Senhor tinha tirado a pedra e estava sentado em cima dela.', 0),
        ('mt28-anjo', 'Mateus 28:5-8', 'O anjo disse que elas não tivessem medo. Jesus não estava mais ali, porque tinha ressuscitado. Ressuscitar é voltar a viver! Elas correram para contar aos discípulos, com grande alegria.', 0),
        ('jo20-lencois', 'João 20:3-8; Lucas 24:12', 'Pedro e outro discípulo correram até o sepulcro para ver. Lá dentro, eles viram só os lençóis. Jesus não estava lá.', 2),
        ('jo20-maria', 'João 20:11-18', 'Maria Madalena estava chorando perto do sepulcro. Jesus apareceu e chamou Maria pelo nome. Então ela viu que era Jesus e foi contar aos discípulos.', 0),
        ('jo20-discipulos', 'João 20:19-20', 'Naquela tarde, os discípulos estavam numa casa com as portas fechadas. Jesus apareceu no meio deles e desejou paz. Eles ficaram muito alegres, porque Jesus está vivo!', 0),
        ('jo20-discipulos', '1 Coríntios 15:4-6; Atos 1:3', 'Jesus apareceu aos discípulos durante quarenta dias. Uma vez, mais de quinhentas pessoas viram Jesus.', 3),
    ], {
        "explicacao": "Jesus ressuscitou! Ele está vivo.",
        "conversa": "Converse com sua família: o que a Páscoa significa para vocês?",
        "gratidao": "Se quiser, agradeça a Deus porque Jesus está vivo.",
    }, 'jo20-discipulos', "A prisão, os maus-tratos e a morte são resumidos numa frase. O desenho mostra só três cruzes vazias, ao longe; o corpo de Jesus não é desenhado.",
       {"imagemDeJesus": SEM_ROSTO,
        "observacaoTexto": "Os quatro livros contam detalhes diferentes daquela manhã (quais mulheres foram, um ou dois anjos). A história segue Mateus 28 e João 20 e não diz quantas mulheres eram; as 3 mulheres do desenho são as de Marcos 16:1."}),

    historia('historia.semeador', 'A parábola do semeador', 'Mateus 13:1-23', 'no livro de Mateus', [
        ('mt13-barco', 'Mateus 13:1-3', 'Muita gente queria ouvir Jesus. Ele se sentou num barco, e o povo ficou na praia. Jesus contou uma parábola, que é uma história para ensinar: a história do semeador.', 0),
        ('mt13-caminho', 'Mateus 13:3-4', 'O semeador saiu para plantar. Algumas sementes caíram na beira do caminho, e os passarinhos comeram.', 0),
        ('mt13-pedras', 'Mateus 13:5-6', 'Outras sementes caíram no meio das pedras. As plantinhas nasceram logo, mas quase não tinham raiz. Quando o sol ficou forte, elas secaram.', 0),
        ('mt13-espinhos', 'Mateus 13:7; Marcos 4:7', 'Outras sementes caíram no meio dos espinhos. Os espinhos cresceram e sufocaram as plantinhas, e elas não deram fruto.', 0),
        ('mt13-boa-terra', 'Mateus 13:8', 'Mas outras sementes caíram na terra boa. Elas cresceram e deram muito fruto: uma deu trinta, outra sessenta e outra cem!', 0),
        ('mt13-ensino', 'Mateus 13:18-23; Lucas 8:11-15', 'Jesus explicou que a semente é a Palavra de Deus. A terra boa é quem ouve a Palavra, entende e guarda no coração. Essa pessoa dá bons frutos.', 0),
        ('mt13-pedras', 'Mateus 13:19-21', 'O caminho é como quem ouve e não entende. As pedras são como quem ouve com alegria, mas desiste quando fica difícil.', 2),
        ('mt13-espinhos', 'Mateus 13:22', 'Os espinhos são como as preocupações e a vontade de ser rico, que não deixam a Palavra crescer.', 3),
    ], {
        "explicacao": "A semente é a Palavra de Deus. Quem ouve, entende e guarda a Palavra dá bons frutos.",
        "conversa": "Converse com sua família: o que ajuda você a guardar a Palavra de Deus no coração?",
        "gratidao": "Se quiser, plante uma semente com um adulto e agradeça a Deus quando ela nascer.",
    }, 'mt13-boa-terra', None,
       {"imagemDeJesus": SEM_ROSTO}),

    historia('historia.porta', 'Pedro cura um homem na porta do templo', 'Atos 3:1-16', 'no livro de Atos', [
        ('at3-porta', 'Atos 3:2', 'Perto do templo havia um homem que nunca tinha andado, desde que nasceu. Todos os dias, ele era levado até uma porta chamada Formosa e pedia dinheiro a quem entrava.', 0),
        ('at3-porta', 'Atos 3:2', 'Formosa quer dizer muito bonita. Era o nome daquela porta do templo.', 2),
        ('at3-pedido', 'Atos 3:1, 3', 'Às três horas da tarde, na hora da oração, Pedro e João chegaram ao templo. O homem viu os dois e pediu ajuda.', 0),
        ('at3-nome', 'Atos 3:4-6', 'Pedro disse que não tinha prata nem ouro, mas ia dar o que tinha. Em nome de Jesus Cristo, ele mandou o homem se levantar e andar.', 0),
        ('at3-mao', 'Atos 3:7', 'Pedro segurou a mão direita do homem e o ajudou a se levantar. Na mesma hora, os pés dele ficaram firmes!', 0),
        ('at3-pulando', 'Atos 3:8', 'O homem deu um salto e começou a andar. Ele entrou no templo com Pedro e João, andando, pulando e louvando a Deus!', 0),
        ('at3-povo', 'Atos 3:9-12, 16', 'As pessoas ficaram admiradas, porque conheciam aquele homem. Pedro explicou que não foi pelo poder dele. Foi pela fé em Jesus que o homem ficou bom.', 0),
        ('at3-povo', 'Atos 3:19; 4:4', 'Pedro falou de Jesus ao povo e disse que as pessoas deviam se arrepender e voltar para Deus. Muitos ouviram e creram.', 3),
    ], {
        "explicacao": "Pedro não tinha dinheiro, mas ajudou com o que tinha, em nome de Jesus.",
        "conversa": "Converse com sua família: o que você pode fazer para ajudar alguém, mesmo sem dinheiro?",
        "gratidao": "Se quiser, ore por uma pessoa que está doente.",
    }, 'at3-pulando', None,
       {"observacaoTexto": "'A hora nona' (Atos 3:1) é contada como três horas da tarde, pelo modo de contar as horas naquele tempo."}),
])

if __name__ == '__main__':
    dados = json.loads(ARQ.read_text(encoding='utf-8'))
    dados['historias'].update(NOVAS)
    dados['versao'] = 4
    aplicar(dados)
    ARQ.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('histórias:', len(dados['historias']))
    for i, h in NOVAS.items():
        maior = max(len(q['explicacao'].split()) for q in h['quadros'])
        print(f"  {i}: {len(h['quadros'])} quadros, {len({q['ilustracao'] for q in h['quadros']})} cenas, maior fala {maior} palavras")
