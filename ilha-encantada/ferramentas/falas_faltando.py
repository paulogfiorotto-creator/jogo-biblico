#!/usr/bin/env python3
"""Lista as falas do jogo que ainda não têm gravação no manifesto de uma voz.
Uso: python3 ferramentas/falas_faltando.py [pf_dora] [--json saida.json]
Cada fala vem com o pacote onde deve ficar (pomar = geral; nome da matéria = estação)."""
import json, os, re, sys, glob
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(RAIZ, p), encoding='utf-8'))
norm = lambda t: re.sub(r'\s+', ' ', t).strip()

def falas_do_jogo():
    """{texto: pacote}"""
    saida = {}
    def add(t, pacote):
        if isinstance(t, str) and t.strip():
            saida.setdefault(norm(t), pacote)
    for k, t in J('conteudo/falas-sistema.json')['falas'].items():
        add(t, 'pomar')
    hist = J('conteudo/historias.json')['historias']
    for h in hist.values():
        add(h.get('abertura'), 'pomar')
        add(f"Quer ouvir a história: {h['titulo']}?", 'pomar')
        for q in h['quadros']:
            for c in ('explicacao', 'explicacaoDepois', 'falaVersiculo'):
                add(q.get(c), 'pomar')
        for lista in h['perguntas'].values():
            for q in lista:
                for c in ('pergunta', 'acerto', 'pista'):
                    add(q.get(c), 'pomar')
        for c in ('explicacao', 'conversa', 'gratidao'):
            add(h['praticar'].get(c), 'pomar')
    for m, e in J('conteudo/estacoes.json')['estacoes'].items():
        for c in ('saudacao', 'convite'):
            add(e.get(c), m)
        for f in e.get('falas', []):
            add(f, m)
        p = e['praticar']
        for c in ('falaVersiculo', 'ligacao', 'explicacao', 'conversa'):
            add(p.get(c), m)
        add(p['convite'].get('fala'), m)
    for arq in sorted(glob.glob(os.path.join(RAIZ, 'conteudo/atividades/*.json'))):
        d = json.load(open(arq, encoding='utf-8'))
        m = d['materia']
        for a in d['atividades']:
            add(a.get('instrucao'), m); add(a.get('acerto'), m)
            for p in a.get('pistas', []):
                add(p, m)
            for f in (a.get('dados') or {}).get('falas', []) or []:
                add(f, m)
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
