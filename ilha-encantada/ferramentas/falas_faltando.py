#!/usr/bin/env python3
"""Todas as falas do jogo e o pacote de narração de cada uma.

Uso: python3 ferramentas/falas_faltando.py [pf_dora] [--json saida.json]
     mostra as falas que ainda não têm gravação no manifesto da voz.

Pacotes (nome igual ao que js/principal.js e js/historia.js pedem):
  base               frases que podem ser ditas em qualquer lugar; as saudações vêm primeiro,
                     porque o jogo só abre depois que o começo deste pacote chega
  pomar              missões da Dona Amora e do Seu Lino
  <matéria>-<nível>  atividades na ordem dos grupos, depois a conclusão e "Vamos praticar"
  <matéria>-comum    o que é dito em mais de um nível da matéria; desce junto com qualquer nível dela
  <id da história>   uma história da Bíblia (historia.natal, historia.criacao…)

As pistas das atividades não entram: com uma chance só, elas nunca são ditas.
"""
import glob, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))
norm = lambda t: re.sub(r'\s+', ' ', t).strip()

UNIDADES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze',
            'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove']
DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']


def por_extenso(n, genero='m'):
    """Igual a porExtenso de js/util.js."""
    fem = {1: 'uma', 2: 'duas'} if genero == 'f' else {}
    if n < 20:
        return fem.get(n, UNIDADES[n])
    if n == 100:
        return 'cem'
    d, u = divmod(n, 10)
    return DEZENAS[d] + (f' e {fem.get(u, UNIDADES[u])}' if u else '')


NOMES = J('conteudo/figuras.json')['nomes']

# Campos falados de uma atividade, na ordem em que são usados
CAMPOS = ('instrucao', 'demo', 'falaPalavra', 'pergunta', 'falaDevagar', 'pronto', 'falta', 'excesso',
          'pratoFalta', 'pratoDemais', 'lugarErrado', 'acerto')


def falas_da_atividade(a):
    """Falas de uma atividade (ou de um nível de atividade do Pomar)."""
    d = a.get('dados') or {}
    saida = [a.get('instrucao')]
    saida += [d.get('falaAlvo')]
    saida += d.get('falas') or []
    saida += [g.get('nome') for g in d.get('grupos') or []]
    if a.get('mecanica') == 'classificar':       # tocar num cartão diz o nome da figura
        specs = [i['s'][0] if isinstance(i['s'], list) else i['s'] for i in d['itens']]
        saida += [s.get('nome') or NOMES.get(s['k'], s['k']) for s in specs if s['t'] in ('fig', 'cena')]
    for p in d.get('passos') or []:              # missões: igual a falasDoPasso de js/atividades/motor.js
        for k, v in p.items():
            if k.startswith('fala') or k in ('dica', 'depois'):
                saida += v if isinstance(v, list) else [v]
        if p['t'] == 'usar':
            saida += [f for i in p['itens'] for f in (i.get('fala'), i.get('depois'))]
    saida += [a.get(c) for c in CAMPOS[1:]]
    for item in a.get('itens') or []:
        saida += falas_da_atividade(item)
    saida += [*(a.get('falasSilabas') or {}).values(), *(a.get('falasPalavras') or {}).values()]
    return [f for f in saida if isinstance(f, str) and f.strip()]


def pacotes():
    """[(pacote, [falas na ordem])], sem repetir a fala dentro do mesmo pacote."""
    saida = {}

    def add(nome, *falas):
        lista = saida.setdefault(nome, {})
        for f in falas:
            if isinstance(f, str) and f.strip():
                lista.setdefault(norm(f), True)

    sistema = J('conteudo/falas-sistema.json')['falas']
    estacoes = J('conteudo/estacoes.json')['estacoes']
    historias = J('conteudo/historias.json')['historias']
    missoes = J('conteudo/missoes-pomar.json')
    mapas = {os.path.basename(f)[5:-5]: json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(RAIZ, 'conteudo/mapa-*.json')))}
    materias = {}
    for f in sorted(glob.glob(os.path.join(RAIZ, 'conteudo/atividades/*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        materias[d['materia']] = d['atividades']

    # Frases gerais: primeiro o que a criança ouve logo que o jogo abre
    primeiras = ['chegada', 'voltou', 'tutorialJoystick', 'tutorialTocar', 'irDonaAmora', 'explorar', 'irSeuLino', 'irHistoria', 'irBarco', 'marDeNovo', 'marPrimeiraVez']
    add('base', *(sistema[k] for k in primeiras))
    for m in missoes['missoes'].values() if isinstance(missoes['missoes'], dict) else missoes['missoes']:
        add('base', m.get('convite'), m.get('convite-repetir'))
    add('base', *(f for e in estacoes.values() for f in (e['convite'], e['saudacao'])))   # na porta e na entrada da barraca
    add('base', *(por_extenso(n, g) for n in range(0, 21) for g in 'mf'))   # contagem em voz alta: vai no máximo até doze
    add('base', *(t for k, t in sistema.items() if k not in primeiras))
    for mapa in mapas.values():
        add('base', *(m.get('fala') for m in mapa.get('moradores') or []), *(p.get('fala') for p in mapa['pontos']))
    add('base', *(f"Quer ouvir a história: {h['titulo']}?" for h in historias.values()))

    # Missões do Pomar
    defs = missoes['atividades'] if isinstance(missoes['atividades'], list) else list(missoes['atividades'].values())
    for a in defs:
        for n in (a.get('niveis') or {}).values():
            add('pomar', *falas_da_atividade(n))
        add('pomar', *falas_da_atividade(a))
    for m in missoes['missoes'].values() if isinstance(missoes['missoes'], dict) else missoes['missoes']:
        c = m.get('conclusao') or {}
        add('pomar', c.get('fala'))
        p = m.get('praticar') or c.get('praticar') or {}
        add('pomar', p.get('ligacao'), p.get('falaVersiculo'), p.get('explicacao'), p.get('conversa'), (p.get('convite') or {}).get('fala'))

    # Matérias: um pacote por nível, na ordem dos grupos
    for m, atividades in materias.items():
        e = estacoes.get(m)
        for nivel in (1, 2, 3):
            nome = f'{m}-{nivel}'
            do_nivel = sorted((a for a in atividades if a['nivel'] == nivel), key=lambda a: a['id'])
            for a in sorted(do_nivel, key=lambda a: a.get('grupo', 0)):
                add(nome, *falas_da_atividade(a))
            if e:
                p = e['praticar']
                add(nome, *e.get('falas', []), p.get('ligacao'), p.get('falaVersiculo'), p.get('explicacao'), p.get('conversa'), p['convite'].get('fala'))

    # Histórias da Bíblia
    for i, h in historias.items():
        add(i, h.get('abertura'))
        for q in h['quadros']:
            add(i, q.get('explicacao'), q.get('falaVersiculo'), q.get('explicacaoDepois'), q.get('explicacaoSemVersiculo'))
        p = h['praticar']
        add(i, p.get('explicacao'), p.get('conversa'), p.get('gratidao'))
        add(i, *(q.get('legenda') for q in h['quadros']))          # respostas da pergunta de ordem
        for q in h['perguntas']:
            respostas = [(por_extenso(o) if o > 20 else None) if isinstance(o, int) else o['nome'] for o in q['opcoes']]   # até vinte estão no pacote base
            add(i, q['pergunta'], *respostas, q['acerto'], q['pista'])
    # Cada fala das matérias fica gravada uma vez só: a que já está em "base" (sempre carregado) não se repete,
    # e a que serve a mais de um nível vai para <matéria>-comum, na ordem em que aparece
    for m in materias:
        niveis = [saida[f'{m}-{n}'] for n in (1, 2, 3)]
        for lista in niveis:
            for f in [f for f in lista if f in saida['base']]:
                del lista[f]
        comuns = [f for f in dict.fromkeys(f for lista in niveis for f in lista) if sum(f in lista for lista in niveis) > 1]
        for lista in niveis:
            for f in comuns:
                lista.pop(f, None)
        add(f'{m}-comum', *comuns)
    return [(nome, list(lista)) for nome, lista in saida.items()]


def falas_do_jogo():
    """{texto: primeiro pacote onde aparece}"""
    saida = {}
    for nome, lista in pacotes():
        for f in lista:
            saida.setdefault(f, nome)
    return saida


if __name__ == '__main__':
    voz = next((x for x in sys.argv[1:] if not x.startswith('--') and not x.endswith('.json')), 'pf_dora')
    man = J(f'audio/{voz}/manifesto.json')['falas']
    faltam = {t: p for t, p in falas_do_jogo().items() if t not in man}
    por = {}
    for t, p in faltam.items():
        por.setdefault(p, []).append(t)
    for p, l in sorted(por.items()):
        print(f'{p}: {len(l)}')
    print('total:', len(faltam))
    if '--json' in sys.argv:
        json.dump(faltam, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
