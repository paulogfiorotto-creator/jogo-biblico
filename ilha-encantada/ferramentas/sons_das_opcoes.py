#!/usr/bin/env python3
"""Completa as atividades para quem ainda não lê e equilibra a posição da resposta certa.

O que faz (pode ser rodado quantas vezes for preciso; o resultado não muda):
  1. dados.falas  - a fala de cada resposta (figura, palavra, letra, forma, relógio, país);
  2. dados.som    - quando o alto-falante das respostas aparece:
       (ausente)  sempre;
       'depois'   só quando a atividade volta depois de um erro, porque ouvir já daria a resposta
                  (ex.: "Toque na bandeira do Brasil");
       'leitura'  exercício de ler: sempre para quem ainda não lê, senão só depois de um erro;
  3. dados.falaAlvo - a fala do quadro, quando ele traz uma frase para ler;
  4. Física, Astronomia e Coragem e Bondade: distribui a resposta certa por todas as posições;
  5. dados.ler    - a voz explica a figura ("para ter ar e respirar"): o jogo lê todas depois da pergunta;
  6. respostas escritas da Física (5 anos) e da Música viram figura com legenda;
  7. pequenas correções de texto registradas aqui.
Rode depois de qualquer gerador de atividades (gerar_fisica.py, gerar_astronomia.py, gerar_virtudes.py).
"""
import glob, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, 'ferramentas'))
from falas_faltando import por_extenso  # noqa: E402
J = lambda p: json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))
NOMES = J('conteudo/figuras.json')['nomes']
FORMAS = {'circulo': 'círculo', 'quadrado': 'quadrado', 'triangulo': 'triângulo', 'retangulo': 'retângulo', 'estrela': 'estrela',
          'coracao': 'coração', 'losango': 'losango', 'oval': 'oval', 'hexagono': 'hexágono', 'pentagono': 'pentágono', 'cubo': 'cubo',
          'piramide': 'pirâmide', 'esfera': 'esfera', 'cilindro': 'cilindro', 'cone': 'cone'}
LETRAS = {'A': 'á', 'B': 'bê', 'C': 'cê', 'D': 'dê', 'E': 'é', 'F': 'éfe', 'G': 'gê', 'H': 'agá', 'I': 'í', 'J': 'jota', 'L': 'éle', 'M': 'ême', 'N': 'êne',
          'O': 'ó', 'P': 'pê', 'Q': 'quê', 'R': 'érre', 'S': 'ésse', 'T': 'tê', 'U': 'ú', 'V': 'vê', 'X': 'xis', 'Z': 'zê'}
HORAS = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze']
PAISES = {'BRASIL': 'Brasil', 'URUGUAI': 'Uruguai', 'ARGENTINA': 'Argentina', 'PARAGUAI': 'Paraguai', 'EQUADOR': 'Equador', 'PERU': 'Peru', 'CHILE': 'Chile',
          'BOLÍVIA': 'Bolívia', 'COLÔMBIA': 'Colômbia', 'VENEZUELA': 'Venezuela', 'GUIANA': 'Guiana', 'SURINAME': 'Suriname', 'TAILÂNDIA': 'Tailândia',
          'CABO VERDE': 'Cabo Verde', 'NOVA ZELÂNDIA': 'Nova Zelândia', 'ÁUSTRIA': 'Áustria', 'UCRÂNIA': 'Ucrânia', 'IRLANDA': 'Irlanda',
          'VIETNÃ': 'Vietnã', 'BANGLADESH': 'Bangladesh', 'NIGÉRIA': 'Nigéria', 'POLÔNIA': 'Polônia', 'FINLÂNDIA': 'Finlândia'}
# Grafias erradas que ninguém consegue falar trocadas por outras que se podem ler em voz alta
ESCRITA = {'CBAANA': 'CAPANA', 'ACVALO': 'CABALO', 'PIAP': 'PIBA', 'GIRAAF': 'GIFARA', 'CALO': 'DALO'}
# O quadro traz uma frase com lacuna; a voz faz a pergunta que a lacuna responde
LACUNA = {'O ___ LATE.': 'Quem é que late?', 'A ___ FAZ MEL.': 'Quem é que faz mel?', 'O ___ NADA NO MAR.': 'Quem é que nada no mar?', 'A ___ DÁ LEITE.': 'Quem é que dá leite?',
          'O ___ É QUENTE.': 'O que é quente?', 'EU COMO ___ NO CAFÉ.': 'O que eu como no café?', 'A ___ É DOCE.': 'O que é doce?', 'O ___ PULA NO LAGO.': 'Quem é que pula no lago?',
          'A ___ BRILHA À NOITE.': 'O que brilha à noite?', 'O ___ TOCA NA ESCOLA.': 'O que toca na escola?'}
# Frases corrigidas
TEXTOS = {'Toque na cor vermelho.': 'Toque na cor vermelha.', 'Toque na cor amarelo.': 'Toque na cor amarela.', 'Toque na cor roxo.': 'Toque na cor roxa.',
          'Toque na cor preto.': 'Toque na cor preta.', 'Toque na cor branco.': 'Toque na cor branca.',
          'Qual lugar é muito alta e fria?': 'Qual lugar é muito alto e frio?', 'Isso! O óculos.': 'Isso! Os óculos.', 'Isso! Na maracas a gente chacoalha.': 'Isso! Nas maracas a gente chacoalha.'}
# Falas próprias, quando o nome da figura não diz o que ela quer dizer na pergunta ({figura: fala}, por matéria e título ou por atividade)
LUGARES = {'onda': 'no mar', 'montanha': 'na montanha', 'trator': 'na fazenda', 'gelo': 'no gelo', 'arvore': 'na árvore', 'deserto': 'no deserto', 'palmeira': 'na floresta', 'pinheiro': 'na floresta fria', 'praia': 'na praia'}
IDADES = {'idosa': 'a vovó', 'idoso': 'o vovô', 'bebe': 'o bebê', 'menino': 'o menino', 'menina': 'a menina', 'crianca': 'a criança', 'adulto': 'o adulto'}
PROPRIAS = {('geografia', 'Onde vive?'): LUGARES, ('tempo', 'Quem é mais novo?'): IDADES, ('tempo', 'Quem é mais velho?'): IDADES, 'tem.1.30': IDADES, 'tem.1.35': IDADES,
            'tem.1.05': {'dormindo': 'dormir a noite toda', 'bocejo': 'dar um bocejo'}, 'tem.1.10': {'flor': 'uma flor', 'arvore': 'uma árvore grande'},
            'tem.1.15': {'bolo': 'fazer um bolo', 'biscoito': 'abrir um biscoito'}, 'tem.1.45': {'banheira': 'tomar banho', 'sabonete': 'pegar o sabonete'},
            'tem.1.50': {'livro': 'um livro inteiro', 'jornal': 'uma folha de jornal'}}
GRAVE_AGUDO = 'Toque no alto-falante de cada cartão para ouvir. Depois toque nos cartões em ordem: do som mais grave para o mais agudo.'
TEXTOS.update({f'Quantos {n} você vê? Toque no número.': f'Quantas {n} você vê? Toque no número.' for n in ('tartarugas', 'borboletas', 'joaninhas')})
# Perguntas que não combinavam com a resposta
PERGUNTAS = {'ban.3.09': 'Em qual destes países as pessoas falam português?', 'cie.2.43': 'Quem leva o pólen de flor em flor, ajudando as plantas?'}
# Respostas que eram só palavras e viraram figura com legenda, para quem ainda não lê: {atividade: {fala: (figura, legenda, fala nova)}}
FIGURAS = {
    'fis.2.12': {'o vento': ('vento', 'O VENTO', 'o vento'), 'a terra puxa': ('terra_puxa', 'A TERRA PUXA', 'a Terra puxa')},
    'fis.2.14': {'não sobe': ('nao_sobe', 'NÃO SOBE', 'não sobe'), 'sobe mais': ('seta_sobe', 'SOBE MAIS', 'sobe mais')},
    'fis.2.21': {'fraco': ('forca_pouca', 'FRACO', 'fraco'), 'forte': ('forca_muita', 'FORTE', 'forte')},
    'fis.2.22': {'é pesado': ('pedra', 'É PESADO', 'porque é pesado'), 'segura o ar': ('vento', 'SEGURA O AR', 'porque ele segura o ar')},
    'fis.2.24': {'maior': ('formiga_grande', 'MAIOR', 'maior'), 'menor': ('formiga_pequena', 'MENOR', 'menor')},
    'fis.2.29': {'vento': ('vento', 'VENTO', 'vento'), 'eco': ('eco', 'ECO', 'eco')},
    'fis.2.34': {'volta': ('bola_volta', 'VOLTA', 'volta'), 'fica lá': ('bola_no_ceu', 'FICA LÁ', 'fica lá')},
    'fis.2.36': {'água': ('gota', 'ÁGUA', 'água'), 'luz': ('lampada', 'LUZ', 'luz')},
    'fis.2.41': {'volta': ('bola_volta', 'VOLTA', 'volta'), 'some': ('fumaca', 'SOME', 'some')},
    'fis.2.43': {'madeira': ('madeira', 'MADEIRA', 'madeira'), 'ferro': ('prego_ferro', 'FERRO', 'ferro'), 'papel': ('papel', 'PAPEL', 'papel')},
    'fis.2.47': {'derretem': ('gota', 'DERRETEM', 'derretem'), 'giram': ('roda_girando', 'GIRAM', 'giram')},
    'fis.2.58': {'esfria': ('floco_neve', 'ESFRIA', 'esfria'), 'esquenta': ('sol', 'ESQUENTA', 'esquenta')},
    'fis.2.60': {'esquenta': ('fogo', 'ESQUENTA', 'esquenta'), 'esfria': ('floco_neve', 'ESFRIA', 'esfria')}}
IGUAIS = {'iguais': ('sons_iguais', 'IGUAIS', 'iguais'), 'diferentes': ('sons_diferentes', 'DIFERENTES', 'diferentes')}
# Nomes dos grupos (caixas) que ficavam curtos demais para entender só de ouvir
GRUPOS = {('fisica', 'puxa', 'O ímã puxa?'): 'o ímã puxa', ('fisica', 'não puxa', 'O ímã puxa?'): 'o ímã não puxa',
          ('fisica', 'precisa', 'Precisa de energia elétrica?'): 'precisa de energia elétrica', ('fisica', 'não precisa', 'Precisa de energia elétrica?'): 'não precisa de energia elétrica',
          ('fisica', 'passa', 'A luz atravessa?'): 'a luz passa', ('fisica', 'não passa', 'A luz atravessa?'): 'a luz não passa',
          ('fisica', 'peso', 'Qual instrumento?'): 'mede o peso', ('fisica', 'tempo', 'Qual instrumento?'): 'mede o tempo',
          ('fisica', 'natureza', 'Luz da natureza ou feita pelas pessoas?'): 'luz da natureza', ('fisica', 'feita pelas pessoas', 'Luz da natureza ou feita pelas pessoas?'): 'luz feita pelas pessoas',
          ('fisica', 'vento', 'Vento ou motor?'): 'anda com o vento', ('fisica', 'motor', 'Vento ou motor?'): 'anda com motor',
          ('fisica', 'barulho', 'Faz barulho?'): 'faz barulho', ('fisica', 'silêncio', 'Faz barulho?'): 'faz silêncio'}

def hora(s):
    h, m = s['h'], s.get('m', 0)
    base = 'meio-dia' if h == 12 else f"{HORAS[h]} hora{'s' if h > 1 else ''}"
    if m == 0: return base
    if m == 30: return base + ' e meia'
    return None

def fala_da_opcao(s):
    """Nome falado de uma resposta desenhada; None quando não há um nome que ajude."""
    if isinstance(s, list): return None
    t = s['t']
    if t == 'fig': return NOMES.get(s['k']) if s.get('n', 1) == 1 else None
    if t == 'forma': return FORMAS.get(s['f'])
    if t == 'relogio': return hora(s)
    if t == 'mapa' and s.get('rotulo'): return PAISES[s['rotulo']]
    if t == 'preco': return f"{NOMES[s['k']]} por {por_extenso(s['v'], 'f')} moeda{'s' if s['v'] > 1 else ''}"
    if t == 'seq' and all(i['t'] == 'preco' for i in s['itens']): return ' e '.join(fala_da_opcao(i) for i in s['itens'])
    if t == 'txt':
        v = s['v']
        if s.get('c') == 'letra' and v.upper() in LETRAS: return 'letra ' + LETRAS[v.upper()]
        if v in PAISES: return PAISES[v]
        if s.get('c') == 'palavra': return v.lower()
        return {'PRIMEIRO': 'o primeiro', 'SEGUNDO': 'o segundo', 'PRIMEIRA': 'a primeira', 'SEGUNDA': 'a segunda'}.get(v)
    return None

def mesma_coisa(fala, nome):
    """A fala é o nome da figura, com ou sem artigo e complemento ("na barraca", "a Terra")?"""
    palavras = lambda t: {p for p in re.findall(r'\w+', t.lower()) if p not in ('o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'num', 'numa', 'para', 'com')}
    return bool(palavras(fala) & palavras(nome))

def completar(materia, a):
    d = a.get('dados')
    if not d: return
    d.pop('ouvirDepois', None)
    for c in ('instrucao', 'acerto'): a[c] = TEXTOS.get(a[c], a[c])
    a['instrucao'] = PERGUNTAS.get(a['id'], a['instrucao'])
    trocas = FIGURAS.get(a['id']) or (IGUAIS if materia == 'musica' and set(d.get('falas') or []) == set(IGUAIS) else None)
    if trocas and all(isinstance(o, dict) and o['t'] == 'txt' for o in d['opcoes']):
        novas = [trocas[f] for f in d['falas']]
        d['opcoes'] = [{'t': 'fig', 'k': k, 'rotulo': r} for k, r, _ in novas]
        d['falas'] = [f for *_, f in novas]
    if a['id'] == 'geo.1.40':   # a foca também vive no mar: a opção deixava duas respostas certas
        for o in d['opcoes']:
            if o['k'] == 'onda': o['k'] = 'deserto'
    if a['mecanica'] == 'ordenar' and a['titulo'] == 'Do grave ao agudo': a['instrucao'] = GRAVE_AGUDO
    if a['mecanica'] == 'classificar':
        for g in d['grupos']: g['nome'] = GRUPOS.get((materia, g['nome'], a['titulo']), g['nome'])
    if a['mecanica'] == 'escolher': d.pop('som', None); return
    if a['mecanica'] != 'escolher-cartao': return
    if a['titulo'] == 'Escrita certinha':
        for o in d['opcoes']: o['v'] = ESCRITA.get(o['v'], o['v'])
        d['falas'] = [o['v'].lower() for o in d['opcoes']]
    proprias = PROPRIAS.get(a['id']) or PROPRIAS.get((materia, a['titulo']))
    if proprias: d['falas'] = [proprias[o['k']] for o in d['opcoes']]
    if not d.get('falas'):
        falas = [fala_da_opcao(o) for o in d['opcoes']]
        if all(falas) and len(set(falas)) == len(falas): d['falas'] = falas
        elif any(isinstance(o, dict) and (o['t'] in ('txt', 'preco') or not (o.get('rotulo') or '0').isdigit()) for o in d['opcoes']):
            raise SystemExit(f"{a['id']}: resposta escrita sem fala ({[o.get('v') for o, f in zip(d['opcoes'], falas) if not f]}). Complete PAISES ou fala_da_opcao.")
    # a frase do quadro
    alvo = d.get('alvo')
    if materia == 'leitura' and isinstance(alvo, dict) and alvo.get('c') == 'frase':
        v = alvo['v']
        d['falaAlvo'] = LACUNA[v] if '___' in v else v[0] + v[1:].lower()
    # quando o alto-falante aparece
    declarado = d.pop('som', None)
    if not d.get('falas'): return
    certa = d['falas'][d['resposta']]
    pede_pelo_nome = re.search(r'^(escute e )?toque n', a['instrucao'].split('. ')[-1], re.I) and re.search(r'(?<!\w)' + re.escape(certa) + r'(?!\w)', a['instrucao'], re.I)
    if (materia == 'astronomia' and declarado == 'depois' or pede_pelo_nome or a['titulo'] in ('Bandeiras do mundo', 'Olhar de detetive', 'Novas formas', 'Qual é a forma?', 'Achar a letra', 'Escutar e achar', 'Relógio de ponteiros', 'Achar o relógio')
            or (materia == 'desenho' and a['titulo'] == 'Cores') or a['instrucao'] in ('Qual destes é o ímã?', 'Qual destas figuras é um mapa?', 'Qual figura mostra um globo, que é a Terra em forma de bola?')):
        d['som'] = 'depois'
    elif materia == 'leitura' and a['nivel'] == 3:
        d['som'] = 'leitura'
    # A voz diz algo que a figura sozinha não mostra ("para ter ar e respirar"): o jogo lê todas depois da pergunta
    d.pop('ler', None)
    if 'som' not in d and any(isinstance(o, dict) and (o['t'] in ('cena', 'gente') or o['t'] == 'fig' and o.get('n', 1) == 1 and not mesma_coisa(fala, NOMES.get(o['k'], ''))) for o, fala in zip(d['opcoes'], d['falas'])):
        d['ler'] = True

def equilibrar(atividades):
    """A resposta certa passa por todas as posições, sem uma ordem que a criança decore."""
    conta = {}
    for a in atividades:
        if a['mecanica'] != 'escolher-cartao': continue
        d = a['dados']; n = len(d['opcoes']); k = conta.get((a['nivel'], n), 0); conta[(a['nivel'], n)] = k + 1
        rodada = k // n
        giro = [(i * (2 if n % 2 and rodada % 2 else 1) + rodada * 2 + (rodada // 3)) % n for i in range(n)]   # muda a ordem a cada rodada
        novo, velho = giro[k % n], d['resposta']
        if novo == velho: continue
        for lista in (d['opcoes'], d.get('falas')):
            if lista: lista[novo], lista[velho] = lista[velho], lista[novo]
        d['resposta'] = novo

def variar_no_titulo(atividades):
    """Título com 4 ou mais perguntas em que a certa caiu sempre no mesmo lugar: muda o lugar de uma para outra (só trocas, para poder rodar de novo)."""
    titulos = {}
    for a in atividades:
        if a['mecanica'] == 'escolher-cartao': titulos.setdefault((a['nivel'], a['titulo']), []).append(a['dados'])
    for ds in titulos.values():
        if len(ds) < 4 or len({d['resposta'] for d in ds}) > 1: continue
        for i, d in enumerate(ds):
            velho = d['resposta']; novo = (velho + i) % len(d['opcoes'])
            for lista in (d['opcoes'], d.get('falas')):
                if lista: lista[novo], lista[velho] = lista[velho], lista[novo]
            d['resposta'] = novo

def gravar_atividades(caminho, d):
    """Uma atividade por linha: arquivo pequeno e mudanças fáceis de conferir."""
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    cabeca = j({k: v for k, v in d.items() if k != 'atividades'})[:-1]
    with open(caminho, 'w', encoding='utf-8') as f:
        f.write(cabeca + ',"atividades":[\n' + ',\n'.join(j(a) for a in d['atividades']) + '\n]}\n')

def main():
    for arq in sorted(glob.glob(os.path.join(RAIZ, 'conteudo/atividades/*.json'))):
        d = J(arq)
        for a in d['atividades']: completar(d['materia'], a)
        if d['materia'] in ('fisica', 'astronomia', 'virtudes'): equilibrar(d['atividades']); variar_no_titulo(d['atividades'])
        gravar_atividades(arq, d)
        com = [a for a in d['atividades'] if a['mecanica'] == 'escolher-cartao']
        soma = lambda f: sum(1 for a in com if f(a['dados']))
        print(f"{d['materia']:12} escolher: {len(com):3}  com som: {soma(lambda x: bool(x.get('falas'))):3}  depois: {soma(lambda x: x.get('som') == 'depois'):3}  leitura: {soma(lambda x: x.get('som') == 'leitura'):3}  sem som: {soma(lambda x: not x.get('falas')):3}")

if __name__ == '__main__':
    main()
