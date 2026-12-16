# Acrescenta as histórias da Entrega 4 a conteudo/historias.json.
# Cada quadro é uma explicação em palavras simples (não é citação literal) e indica a "base" bíblica.
# Os fatos foram conferidos com o texto da Almeida Corrigida Fiel (ACF).
# Uso: python3 ferramentas/historias_novas.py   (a partir da pasta ilha-encantada)
import json, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = RAIZ / 'conteudo' / 'historias.json'

OBS = ("Recontagem em palavras simples, conferida em 16/12/2026 com o texto da ACF numa cópia digital pública "
       "(repositório thiagobodruk/biblia no GitHub; a Bíblia Online recusou o acesso automático). Não é citação literal; "
       "não há falas inventadas de Deus nem de Jesus. Quadros com 'minNivel' só aparecem a partir daquele nível de leitura. "
       "As perguntas de contar se referem ao desenho; quando o número vem da Bíblia, a base está indicada no quadro.")
REVISAO = {"estado": "rascunho-tecnico", "teologica": "pendente — revisão do responsável"}


def q(pergunta, opcoes, resposta, acerto, pista, quadro):
    return {"pergunta": pergunta, "opcoes": opcoes, "resposta": resposta, "acerto": acerto, "pista": pista, "quadro": quadro}


def historia(id, titulo, referencia, livro, quadros, perguntas, praticar, final, extra_revisao=None):
    rev = dict(REVISAO)
    if extra_revisao: rev.update(extra_revisao)
    return id, {
        "id": id, "versao": 1, "categoria": "biblia", "titulo": titulo, "referencia": referencia,
        "traducaoCitacoes": "ACF", "observacao": OBS, "revisao": rev,
        "abertura": f"História da Bíblia: {titulo[0].lower() + titulo[1:]}. Esta história está {livro}.",
        "quadros": [dict(ilustracao=a, base=b, explicacao=c, **({"minNivel": m} if m else {})) for a, b, c, m in quadros],
        "perguntas": perguntas, "praticar": praticar, "ilustracaoFinal": final,
    }


NOVAS = dict([
    historia('historia.criacao', 'A criação do mundo', 'Gênesis 1:1 – 2:3', 'no livro de Gênesis', [
        ('gn1-luz', 'Gênesis 1:1-5', 'No princípio, Deus criou o céu e a terra. No primeiro dia, Deus criou a luz e separou a luz das trevas: o dia e a noite.', 0),
        ('gn1-terra', 'Gênesis 1:6-13', 'No segundo dia, Deus fez o céu. No terceiro dia, juntou as águas nos mares, fez aparecer a terra seca e fez nascer as plantas e as árvores com frutos.', 0),
        ('gn1-ceu', 'Gênesis 1:14-19', 'No quarto dia, Deus colocou no céu o sol para o dia, a lua para a noite, e também as estrelas.', 0),
        ('gn1-animais', 'Gênesis 1:20-25', 'No quinto dia, Deus criou os peixes do mar e as aves do céu. No sexto dia, criou os animais da terra.', 0),
        ('gn2-descanso', 'Gênesis 1:26-31; 2:2-3', 'Também no sexto dia, Deus criou o homem e a mulher. Deus viu tudo o que tinha feito, e era muito bom. No sétimo dia, Deus descansou.', 0),
        ('gn1-terra', 'Gênesis 1:10, 12, 31', 'Depois de cada coisa que criava, a Bíblia conta que Deus viu que era bom.', 2),
        ('gn2-descanso', 'Gênesis 1:28-29; 2:3', 'Deus abençoou as pessoas e deu a elas as plantas e os frutos como alimento. Ele também abençoou o sétimo dia.', 3),
    ], {
        "1": [q('Quantos sóis Deus colocou no céu?', [1, 3], 1, 'Isso! Um sol para iluminar o dia.', 'Olhe o desenho do céu e conte os sóis.', 2)],
        "2": [q('Quantos peixes estão nadando no mar?', [3, 4, 6], 4, 'Isso! São quatro peixes.', 'Olhe a água e conte os peixes.', 3),
              q('Quantas aves voam no céu?', [2, 3, 5], 3, 'Isso! São três aves.', 'Olhe lá em cima e conte as aves.', 3)],
        "3": [q('Quantos peixes estão nadando no mar?', [3, 4, 6], 4, 'Isso! São quatro peixes.', 'Olhe a água e conte os peixes.', 3),
              q('Em que dia Deus descansou?', [1, 6, 7], 7, 'Isso! No sétimo dia Deus descansou.', 'Foram seis dias criando. O descanso veio depois.', 4)],
    }, {
        "explicacao": "Deus criou o céu, a terra, as plantas, os animais e as pessoas. Tudo o que Deus fez era bom.",
        "conversa": "Converse com sua família: qual parte da criação você mais gosta de ver? Como podemos cuidar dela?",
        "gratidao": "Se quiser, agradeça a Deus com as suas palavras por uma coisa bonita que Ele criou.",
    }, 'gn2-descanso'),

    historia('historia.noe', 'Noé e a arca', 'Gênesis 6:9 – 9:17', 'no livro de Gênesis', [
        ('gn6-arca', 'Gênesis 6:9, 14, 22', 'Noé era um homem justo, que andava com Deus. Deus mandou Noé construir uma arca, um barco muito grande, e Noé fez tudo como Deus mandou.', 0),
        ('gn7-animais', 'Gênesis 7:7-9', 'Noé entrou na arca com a sua família. Os animais entraram de dois em dois, macho e fêmea, como Deus tinha ordenado.', 0),
        ('gn7-chuva', 'Gênesis 7:12, 17', 'Choveu sobre a terra quarenta dias e quarenta noites. As águas subiram, e a arca boiava em cima delas.', 0),
        ('gn8-pomba', 'Gênesis 8:8-11', 'Depois de muitos dias, Noé soltou uma pomba. Na segunda vez, ela voltou com uma folha de oliveira no bico. Era sinal de que as águas estavam baixando.', 0),
        ('gn9-arcoiris', 'Gênesis 8:18; 9:12-16', 'Noé e a família saíram da arca com os animais. Deus pôs o arco-íris nas nuvens como sinal da sua promessa.', 0),
        ('gn7-animais', 'Gênesis 7:13', 'Entraram na arca Noé, a sua mulher, os seus três filhos, Sem, Cão e Jafé, e as mulheres dos filhos.', 2),
        ('gn8-pomba', 'Gênesis 8:7, 12', 'Antes da pomba, Noé tinha soltado um corvo. Na terceira vez que soltou a pomba, ela não voltou mais, porque já tinha onde pousar.', 3),
    ], {
        "1": [q('Quantas girafas estão entrando na arca?', [2, 4], 2, 'Isso! Duas girafas, de dois em dois.', 'Olhe o desenho e conte as girafas.', 1)],
        "2": [q('Quantas girafas estão entrando na arca?', [1, 2, 3], 2, 'Isso! Duas girafas, de dois em dois.', 'Olhe o desenho e conte as girafas.', 1),
              q('Quantas folhas a pomba trouxe no bico?', [1, 2, 3], 1, 'Isso! Uma folha de oliveira.', 'Olhe o bico da pomba.', 3)],
        "3": [q('Quantas folhas a pomba trouxe no bico?', [1, 2, 3], 1, 'Isso! Uma folha de oliveira.', 'Olhe o bico da pomba.', 3),
              q('Quantos dias choveu sobre a terra?', [7, 40, 100], 40, 'Isso! Quarenta dias e quarenta noites.', 'A história diz: quarenta dias e quarenta noites.', 2)],
    }, {
        "explicacao": "Noé confiou em Deus e fez o que Deus mandou. Deus cuidou de Noé, da família e dos animais.",
        "conversa": "Converse com sua família: quando você vê um arco-íris, do que pode se lembrar?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele cuida de nós e cumpre o que promete.",
    }, 'gn9-arcoiris'),

    historia('historia.abraao', 'A promessa a Abraão', 'Gênesis 12:1-5; 15:5-6; 21:1-7', 'no livro de Gênesis', [
        ('gn12-viagem', 'Gênesis 12:1-5', 'Deus chamou Abrão para sair da sua terra e ir para um lugar que Deus ia mostrar. Abrão partiu como Deus tinha dito, com a sua mulher Sarai, o sobrinho Ló e tudo o que tinham.', 0),
        ('gn15-estrelas', 'Gênesis 15:5-6', 'Numa noite, Deus levou Abrão para fora e pediu que ele olhasse o céu e contasse as estrelas, se pudesse. A família dele seria assim, muito grande. Abrão creu em Deus.', 0),
        ('gn21-isaque', 'Gênesis 21:1-3', 'Abraão e Sara já eram bem velhinhos. Deus cumpriu a promessa: nasceu o filho deles, e Abraão deu a ele o nome de Isaque.', 0),
        ('gn12-viagem', 'Gênesis 12:4', 'Quando saiu de Harã, Abrão tinha setenta e cinco anos.', 2),
        ('gn21-isaque', 'Gênesis 17:5; 21:5', 'Deus mudou o nome de Abrão para Abraão, que lembra "pai de muitas nações". Quando Isaque nasceu, Abraão tinha cem anos.', 3),
    ], {
        "1": [q('Quantas ovelhas estão viajando com Abrão?', [2, 4], 4, 'Isso! São quatro ovelhas.', 'Olhe o caminho e conte as ovelhas.', 0)],
        "2": [q('Quantas ovelhas estão viajando com Abrão?', [3, 4, 5], 4, 'Isso! São quatro ovelhas.', 'Olhe o caminho e conte as ovelhas.', 0)],
        "3": [q('Quantas ovelhas estão viajando com Abrão?', [3, 4, 5], 4, 'Isso! São quatro ovelhas.', 'Olhe o caminho e conte as ovelhas.', 0),
              q('Quantos anos Abraão tinha quando Isaque nasceu?', [10, 50, 100], 100, 'Isso! Ele tinha cem anos.', 'Ele era bem velhinho: cem anos.', 2)],
    }, {
        "explicacao": "Abraão confiou em Deus mesmo sem saber para onde ia. Deus cumpriu o que tinha prometido.",
        "conversa": "Converse com sua família: o que quer dizer confiar em alguém?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele cumpre as suas promessas.",
    }, 'gn15-estrelas'),

    historia('historia.pragas', 'As dez pragas do Egito', 'Êxodo 7 – 12', 'no livro de Êxodo', [
        ('ex7-farao', 'Êxodo 5:1; 7:10', 'O povo de Israel era escravo no Egito. Moisés e o seu irmão Arão foram até o faraó, o rei do Egito, e pediram, em nome de Deus, que deixasse o povo sair. O faraó não quis.', 0),
        ('ex8-pragas', 'Êxodo 7 – 10', 'Então vieram as pragas: a água virou sangue, depois vieram rãs, piolhos, moscas, doença no gado, feridas nas pessoas, saraiva, que é chuva de pedras de gelo, gafanhotos e três dias de escuridão. Mesmo assim, o faraó não deixava o povo ir.', 0),
        ('ex8-pragas', 'Êxodo 11:5; 12:13, 29', 'A décima praga foi a mais triste: morreram os filhos mais velhos das famílias do Egito. As famílias de Israel marcaram as portas, como Deus tinha mandado, e foram protegidas.', 2),
        ('ex12-saida', 'Êxodo 12:31, 37-38', 'Depois da décima praga, o faraó chamou Moisés e Arão de noite e mandou que saíssem. O povo de Israel deixou o Egito, com os seus animais.', 0),
        ('ex12-saida', 'Êxodo 10:23', 'Durante a escuridão, as casas do povo de Israel tinham luz.', 3),
    ], {
        "1": [q('Quantas pragas aparecem nos quadrinhos?', [5, 10], 10, 'Isso! Foram dez pragas.', 'Conte os quadrinhos: cinco em cima e cinco embaixo.', 1)],
        "2": [q('Quantas pragas aparecem nos quadrinhos?', [5, 9, 10], 10, 'Isso! Foram dez pragas.', 'Conte os quadrinhos: cinco em cima e cinco embaixo.', 1)],
        "3": [q('Quantas pragas aparecem nos quadrinhos?', [5, 9, 10], 10, 'Isso! Foram dez pragas.', 'Conte os quadrinhos: cinco em cima e cinco embaixo.', 1),
              q('Quantos dias durou a escuridão?', [1, 3, 7], 3, 'Isso! Foram três dias de escuridão.', 'A história diz: três dias de escuridão.', 1)],
    }, {
        "explicacao": "Deus viu o sofrimento do seu povo e o libertou da escravidão no Egito.",
        "conversa": "Converse com sua família: o que é ser livre? Por que é importante tratar todas as pessoas com justiça?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele se importa com quem sofre.",
    }, 'ex12-saida', {"conteudoSensivel": "A décima praga (morte dos primogênitos, Êxodo 12:29) só aparece a partir do nível de leitura 2. Decisão pendente com o responsável."}),

    historia('historia.marvermelho', 'Deus abre o mar Vermelho', 'Êxodo 14:10 – 15:21', 'no livro de Êxodo', [
        ('ex14-margem', 'Êxodo 14:9-10', 'Depois que o povo de Israel saiu do Egito, o faraó mudou de ideia e foi atrás deles com o seu exército. O povo chegou à beira do mar e ficou com muito medo.', 0),
        ('ex14-mar-aberto', 'Êxodo 14:21-22', 'Moisés estendeu a mão sobre o mar, e Deus fez soprar um vento forte a noite inteira. As águas se abriram, e o povo passou pelo meio do mar em chão seco. A água ficou como um muro à direita e outro à esquerda.', 0),
        ('ex15-celebrar', 'Êxodo 14:29-31; 15:20', 'O povo chegou ao outro lado. Depois, as águas voltaram, e os egípcios não puderam mais alcançá-los. Miriã, irmã de Arão, pegou o tamboril, e as mulheres cantaram e dançaram para agradecer a Deus.', 0),
        ('ex14-margem', 'Êxodo 14:13-14', 'Moisés disse ao povo que não tivesse medo, porque o Senhor ia lutar por eles.', 2),
        ('ex15-celebrar', 'Êxodo 14:31', 'O povo viu o que Deus tinha feito e confiou no Senhor e em Moisés.', 3),
    ], {
        "1": [q('Quantos muros de água aparecem no desenho?', [1, 2], 2, 'Isso! Um à direita e outro à esquerda.', 'Olhe os dois lados do caminho.', 1)],
        "2": [q('Quantos muros de água aparecem no desenho?', [1, 2, 3], 2, 'Isso! Um à direita e outro à esquerda.', 'Olhe os dois lados do caminho.', 1)],
        "3": [q('Quantos muros de água aparecem no desenho?', [1, 2, 3], 2, 'Isso! Um à direita e outro à esquerda.', 'Olhe os dois lados do caminho.', 1),
              q('Quantas mulheres estão de braços para cima no desenho da festa?', [2, 3, 4], 3, 'Isso! Três mulheres agradecendo a Deus.', 'Olhe as pessoas grandes na frente.', 2)],
    }, {
        "explicacao": "O povo estava com medo, mas Deus abriu um caminho onde parecia não ter caminho.",
        "conversa": "Converse com sua família: o que podemos fazer quando sentimos medo?",
        "gratidao": "Se quiser, cante ou agradeça a Deus, como Miriã fez.",
    }, 'ex15-celebrar'),

    historia('historia.elias', 'Deus cuida de Elias', '1 Reis 17:1-16', 'no primeiro livro dos Reis', [
        ('rs17-corvos', '1 Reis 17:1-6', 'Elias era um profeta de Deus. Houve um tempo em que não chovia. Deus mandou Elias ficar perto do ribeiro de Querite. Os corvos traziam pão e carne de manhã e à noite, e Elias bebia água do ribeiro.', 0),
        ('rs17-viuva', '1 Reis 17:9-12', 'Depois, Deus mandou Elias para a cidade de Sarepta. Lá ele encontrou uma viúva apanhando lenha. Ela só tinha um punhado de farinha numa panela e um pouco de azeite numa botija.', 0),
        ('rs17-farinha', '1 Reis 17:13-16', 'A mulher fez como Elias pediu e preparou primeiro um bolo para ele. E, como Deus tinha dito, a farinha da panela não acabou e o azeite da botija não faltou. Ela, o filho e Elias comeram por muitos dias.', 0),
        ('rs17-viuva', '1 Reis 17:12', 'A viúva morava com o seu filho e achava que a comida ia acabar.', 2),
        ('rs17-farinha', '1 Reis 17:14', 'Deus prometeu que a farinha e o azeite durariam até o dia em que Ele mandasse chuva de novo.', 3),
    ], {
        "1": [q('Quantos corvos estão trazendo comida?', [2, 4], 2, 'Isso! São dois corvos.', 'Olhe o céu e conte os corvos.', 0)],
        "2": [q('Quantos corvos estão trazendo comida?', [1, 2, 3], 2, 'Isso! São dois corvos.', 'Olhe o céu e conte os corvos.', 0),
              q('Quantas vasilhas a viúva tinha: a de farinha e a de azeite?', [1, 2, 3], 2, 'Isso! A panela de farinha e a botija de azeite.', 'Olhe a mesa e conte as vasilhas.', 2)],
        "3": [q('Quantos corvos estão trazendo comida?', [1, 2, 3], 2, 'Isso! São dois corvos.', 'Olhe o céu e conte os corvos.', 0),
              q('Quantas vasilhas a viúva tinha: a de farinha e a de azeite?', [1, 2, 3], 2, 'Isso! A panela de farinha e a botija de azeite.', 'Olhe a mesa e conte as vasilhas.', 2)],
    }, {
        "explicacao": "Deus cuidou de Elias e também da viúva e do filho dela. A viúva repartiu o pouco que tinha.",
        "conversa": "Converse com sua família: como podemos repartir o que temos com quem precisa?",
        "gratidao": "Se quiser, agradeça a Deus pela comida de hoje.",
    }, 'rs17-farinha'),

    historia('historia.davi', 'Davi e Golias', '1 Samuel 17', 'no primeiro livro de Samuel', [
        ('sm17-pastor', '1 Samuel 17:14-15, 34-35', 'Davi era o filho mais novo da sua família. Ele cuidava das ovelhas do pai e protegia o rebanho.', 0),
        ('sm17-golias', '1 Samuel 17:4-11', 'O exército dos filisteus tinha um guerreiro gigante chamado Golias. Ele desafiava o povo de Israel, e todos tinham medo dele.', 0),
        ('sm17-pedras', '1 Samuel 17:38-40', 'O rei Saul deu a sua armadura para Davi, mas Davi não conseguia andar com ela e a tirou. Davi pegou o seu cajado, escolheu cinco pedras lisas do ribeiro e levou a sua funda.', 0),
        ('sm17-vitoria', '1 Samuel 17:45, 49-50', 'Davi disse que ia em nome do Senhor. Ele atirou uma pedra com a funda, a pedra acertou a testa de Golias, e o gigante caiu no chão. Deus deu a vitória a Davi.', 0),
        ('sm17-golias', '1 Samuel 17:17-18', 'Davi tinha ido ao acampamento levar comida para os seus irmãos, que eram soldados.', 2),
        ('sm17-vitoria', '1 Samuel 17:47', 'Davi ensinou que a vitória não vem da espada nem da lança, mas do Senhor.', 3),
    ], {
        "1": [q('Quantas pedras Davi escolheu no ribeiro?', [2, 5], 5, 'Isso! Cinco pedras lisas.', 'Olhe perto da água e conte as pedras.', 2)],
        "2": [q('Quantas pedras Davi escolheu no ribeiro?', [3, 5, 7], 5, 'Isso! Cinco pedras lisas.', 'Olhe perto da água e conte as pedras.', 2),
              q('Quantas ovelhas estão com Davi no campo?', [2, 4, 6], 4, 'Isso! São quatro ovelhas.', 'Olhe o campo e conte as ovelhas.', 0)],
        "3": [q('Quantas pedras Davi escolheu no ribeiro?', [3, 5, 7], 5, 'Isso! Cinco pedras lisas.', 'Olhe perto da água e conte as pedras.', 2),
              q('Quantas pedras Davi precisou atirar?', [1, 3, 5], 1, 'Isso! Uma pedra só.', 'A história conta que Davi atirou uma pedra.', 3)],
    }, {
        "explicacao": "Davi era jovem, mas confiou em Deus diante de um problema muito grande.",
        "conversa": "Converse com sua família: qual é um problema que parece grande para você? Quem pode ajudar?",
        "gratidao": "Se quiser, peça a Deus coragem com as suas palavras.",
    }, 'sm17-vitoria'),

    historia('historia.natal', 'O nascimento de Jesus', 'Lucas 2:1-20; Mateus 2:1-11', 'nos livros de Lucas e de Mateus', [
        ('lc2-viagem', 'Lucas 2:1-5', 'José e Maria moravam em Nazaré. Eles viajaram até Belém, a cidade de Davi, para se registrar, como o imperador tinha mandado. Maria esperava um bebê.', 0),
        ('lc2-manjedoura', 'Lucas 2:6-7', 'Em Belém, nasceu o bebê Jesus. Maria o envolveu em panos e o deitou numa manjedoura, porque não havia lugar para eles na estalagem.', 0),
        ('lc2-pastores', 'Lucas 2:8-14', 'Perto dali, pastores cuidavam das ovelhas à noite. Um anjo do Senhor apareceu e anunciou uma notícia de grande alegria: tinha nascido o Salvador. Depois, muitos anjos louvaram a Deus.', 0),
        ('lc2-manjedoura', 'Lucas 2:15-20', 'Os pastores foram depressa a Belém e encontraram Maria, José e o bebê deitado na manjedoura. Eles voltaram louvando a Deus.', 0),
        ('mt2-magos', 'Mateus 2:1-2, 9-11', 'Mais tarde, magos vieram do oriente seguindo uma estrela. Eles encontraram o menino com Maria, o adoraram e deram presentes: ouro, incenso e mirra.', 2),
    ], {
        "1": [q('Quantos pastores aparecem no desenho?', [3, 5], 3, 'Isso! Três pastores no desenho.', 'Olhe as pessoas no campo e conte.', 2)],
        "2": [q('Quantos pastores aparecem no desenho?', [2, 3, 4], 3, 'Isso! Três pastores no desenho.', 'Olhe as pessoas no campo e conte.', 2),
              q('Quantos presentes os magos deram?', [2, 3, 4], 3, 'Isso! Ouro, incenso e mirra.', 'Olhe o desenho dos presentes: ouro, incenso e mirra.', 4)],
        "3": [q('Quantos pastores aparecem no desenho?', [2, 3, 4], 3, 'Isso! Três pastores no desenho.', 'Olhe as pessoas no campo e conte.', 2),
              q('Quantos presentes os magos deram?', [2, 3, 4], 3, 'Isso! Ouro, incenso e mirra.', 'Olhe o desenho dos presentes: ouro, incenso e mirra.', 4)],
    }, {
        "explicacao": "O nascimento de Jesus foi uma notícia de grande alegria. Os pastores contaram a todos o que tinham visto.",
        "conversa": "Converse com sua família: como podemos compartilhar uma alegria com outras pessoas?",
        "gratidao": "Se quiser, agradeça a Deus pelo nascimento de Jesus.",
    }, 'lc2-manjedoura', {"imagemDeJesus": "Jesus bebê aparece pequeno, enrolado em panos, sem rosto detalhado (mesma decisão das outras histórias).",
                          "observacaoMagos": "A Bíblia não diz quantos magos eram; o desenho mostra só os três presentes (Mateus 2:11)."}),

    historia('historia.pentecostes', 'O dia de Pentecostes', 'Atos 2:1-41', 'no livro de Atos', [
        ('at2-reunidos', 'Atos 2:1-2', 'Depois que Jesus subiu ao céu, os seus discípulos estavam todos juntos num mesmo lugar. De repente, veio do céu um som, como de um vento forte, que encheu a casa.', 0),
        ('at2-fogo', 'Atos 2:3-4', 'Eles viram algo como línguas de fogo, que pousaram sobre cada um deles. Todos ficaram cheios do Espírito Santo e começaram a falar outras línguas.', 0),
        ('at2-povos', 'Atos 2:5-8', 'Em Jerusalém havia pessoas de muitas nações. Elas se ajuntaram e ficaram admiradas, porque cada uma ouvia os discípulos falando na sua própria língua.', 0),
        ('at2-povos', 'Atos 2:14, 41', 'Pedro ficou de pé com os outros onze e falou ao povo sobre Jesus. Naquele dia, quase três mil pessoas foram batizadas.', 2),
        ('at2-reunidos', 'Atos 1:8; 2:4', 'Jesus tinha prometido que os discípulos receberiam o Espírito Santo e falariam dele em muitos lugares.', 3),
    ], {
        "1": [q('Quantas chamas aparecem no desenho?', [6, 12], 12, 'Isso! Doze chamas, uma sobre cada pessoa.', 'Conte uma chama em cima de cada pessoa.', 1)],
        "2": [q('Quantas chamas aparecem no desenho?', [10, 12, 14], 12, 'Isso! Doze chamas, uma sobre cada pessoa.', 'Conte uma chama em cima de cada pessoa.', 1)],
        "3": [q('Quantas chamas aparecem no desenho?', [10, 12, 14], 12, 'Isso! Doze chamas, uma sobre cada pessoa.', 'Conte uma chama em cima de cada pessoa.', 1),
              q('Quantos amigos estavam com Pedro quando ele ficou de pé?', [3, 11, 20], 11, 'Isso! Pedro estava com os onze.', 'A história diz: Pedro ficou de pé com os outros onze.', 2)],
    }, {
        "explicacao": "No Pentecostes, pessoas de muitas nações ouviram falar de Deus na sua própria língua.",
        "conversa": "Converse com sua família: você conhece alguém que fala outra língua? Como podemos acolher essa pessoa?",
        "gratidao": "Se quiser, agradeça a Deus porque Ele ama pessoas de todas as nações.",
    }, 'at2-fogo', {"observacaoDesenho": "O desenho mostra doze pessoas (Pedro e os onze, Atos 2:14). Atos 1:15 fala em cerca de cento e vinte pessoas reunidas naqueles dias; a pergunta de contar se refere só ao desenho."}),
])

dados = json.loads(ARQ.read_text(encoding='utf-8'))
dados['historias'].update(NOVAS)
dados['versao'] = 2
ARQ.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('histórias:', len(dados['historias']))
