#!/usr/bin/env python3
"""Ouve as falas gravadas com um transcritor e conserta as que não saíram claras.

Uso:
  python3 ferramentas/conferir_audios.py <pasta-do-modelo> <pasta-do-transcritor> <voz> [--curtas] [--falas lista.txt] [--processos 4] [--relatorio saida.json]

<pasta-do-modelo>       a mesma de ferramentas/gerar_audios.py
<pasta-do-transcritor>  small-encoder.int8.onnx, small-decoder.int8.onnx e small-tokens.txt, de sherpa-onnx-whisper-small
                        (https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models)
Dependências: as de gerar_audios.py e pip install sherpa-onnx. Tudo roda neste computador; nada é enviado para fora.

- Falas novas: ouve a gravação do cache. Se não ficou clara, grava de novo com uma frase de apoio antes e recorta.
- --curtas: também regrava as falas curtas (até 15 letras) que já estão publicadas.
- --falas: confere só as falas da lista (uma por linha), mesmo as que já estão no relatório.
- De cada fala fica a gravação mais clara. A publicada só é trocada por outra que não seja pior.
- Nome próprio e palavra rara o transcritor erra mesmo com a voz certa: a lista do fim é para conferir de ouvido.
"""
import difflib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np
from multiprocessing import Pool

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gerar_audios as G  # noqa: E402
from falas_faltando import falas_do_jogo, por_extenso  # noqa: E402

VELOCIDADES = (G.VELOCIDADE, 0.85)      # se a primeira gravação não fica clara, tenta um pouco mais devagar
CLARA, ACEITA = 0.95, 0.8              # entre as duas notas quase sempre é só grafia ("vê" ouvido como "V")
FRASE = 60            # letras: acima disto a frase de apoio não ajuda; a gravação fica como está e a nota aparece na lista
SUJO = 0.006          # volume na emenda: acima disto pode ter sobrado um pedaço da frase de apoio
# A fala curta é ouvida depois de uma destas frases: sozinha, o transcritor se perde. Se não entende com uma, tenta a outra.
CONTEXTOS = (('Agora repita comigo.', r'agora\W+repita\W+comigo'), ('A resposta certa é', r'a\W+resposta\W+certa\W+é'),
             ('Conte comigo: oito, nove,', r'conte\W+comigo\W+(8|oito)\W+(9|nove)'))
# O transcritor escreve "K" quando ouve "cá"
NOME_DA_LETRA = dict(b='bê', c='cê', d='dê', f='éfe', g='gê', h='agá', j='jota', k='cá', l='éle', m='ême', n='êne', p='pê', q='quê', r='érre', s='ésse', t='tê', v='vê', x='xis', z='zê')
_r, _contexto = None, {}


def _iniciar(modelo, transcritor):
    global _r
    import sherpa_onnx
    G._iniciar(modelo)
    parte = lambda n: os.path.join(transcritor, n)
    _r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=parte('small-encoder.int8.onnx'), decoder=parte('small-decoder.int8.onnx'),
                                                    tokens=parte('small-tokens.txt'), language='pt', task='transcribe', num_threads=1)


def letras(t):
    """Só as letras, sem acento, com os números e os nomes das letras por extenso: é o que dá para comparar."""
    t = re.sub(r'\d+', lambda m: por_extenso(int(m[0])) if int(m[0]) <= 100 else m[0], t.lower())
    t = re.sub(r'\b[b-df-hj-np-tvxz]\b', lambda m: NOME_DA_LETRA[m[0]], t).replace('+', ' mais ')
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn'))


def abrir(mp3):
    bruto = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', '-', '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], input=mp3, capture_output=True).stdout
    return np.frombuffer(bruto, dtype=np.int16).astype('float32') / 32768


def _transcrever(a):
    b = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / 24000)), np.arange(len(a)), a).astype('float32')
    s = _r.create_stream()
    s.accept_waveform(16000, np.concatenate([b, np.zeros(4000, dtype='float32')]))
    _r.decode_stream(s)
    return s.result.text.strip()


def ouvir(texto, a, voz):
    """(nota, o que foi ouvido)"""
    x, melhor = letras(texto), (0, '')
    nota = lambda ouvido: round(difflib.SequenceMatcher(None, x, letras(ouvido), autojunk=False).ratio(), 3)
    if len(a) >= 60000:                              # 2,5 s ou mais: já tem contexto
        ouvido = _transcrever(a)
        return nota(ouvido), ouvido
    for frase, comeco in CONTEXTOS:
        if (voz, frase) not in _contexto:
            _contexto[voz, frase] = np.concatenate([G._k.create(frase, voice=voz, speed=G.VELOCIDADE, lang='pt-br')[0], np.zeros(6000)]).astype('float32')
        tudo = _transcrever(np.concatenate([_contexto[voz, frase], a]))
        ouvido = re.sub(rf'^\W*{comeco}\W*', '', tudo, flags=re.I)
        if ouvido != tudo and nota(ouvido) > melhor[0]:
            melhor = nota(ouvido), ouvido
        if melhor[0] >= ACEITA:
            break
    return melhor


def conferir(tarefa):
    texto, voz, destino, publicada = tarefa
    atual = abrir(open(destino, 'rb').read() if os.path.exists(destino) else publicada) if publicada or os.path.exists(destino) else None
    opcoes = []                                     # (nota, ouvido, como, amostras)
    if atual is not None and not (publicada and G.curta(texto)):
        opcoes.append((*ouvir(texto, atual, voz), 'atual', atual))
        if opcoes[0][0] >= CLARA or len(texto) > FRASE:
            return dict(texto=texto, nota=opcoes[0][0], ouvido=opcoes[0][1], como='atual', seg=round(len(atual) / 24000, 2))
    for velocidade in VELOCIDADES:
        a, _, emenda = G.falar_curta(texto, voz, velocidade=velocidade)
        nota, ouvido = ouvir(texto, a, voz)
        opcoes.append((nota - (0.2 if emenda > SUJO else 0), ouvido, f'apoio {velocidade}', a))
        if opcoes[-1][0] >= ACEITA:
            break
    if publicada and G.curta(texto) and max(o[0] for o in opcoes) < ACEITA:
        opcoes.append((*ouvir(texto, abrir(publicada), voz), 'atual', None))
        opcoes[-1] = (opcoes[-1][0] - 0.05, *opcoes[-1][1:])     # empate ou diferença mínima: fica a nova
    nota, ouvido, como, a = max(opcoes, key=lambda o: o[0])
    if como != 'atual':
        G.salvar(a, 24000, destino)
    elif publicada and os.path.exists(destino):
        os.remove(destino)
    return dict(texto=texto, nota=round(nota, 3), ouvido=ouvido, como=como, seg=round(len(a) / 24000, 2) if a is not None else None,
                outras=[(round(o[0], 3), o[1], o[2]) for o in opcoes])


def main():
    args = sys.argv[1:]
    valor = lambda nome, padrao: args[args.index(nome) + 1] if nome in args else padrao
    processos, relatorio, curtas = int(valor('--processos', 4)), valor('--relatorio', None), '--curtas' in args
    so_estas = {l.rstrip('\n') for l in open(valor('--falas', ''), encoding='utf-8')} if '--falas' in args else None
    livres = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in ('--processos', '--relatorio', '--falas'))]
    if len(livres) < 3:
        raise SystemExit(__doc__)
    modelo, transcritor, voz = livres[:3]
    G.preparar_modelo(modelo)
    pasta = os.path.join(G.RAIZ, 'audio', voz)
    man = json.load(open(os.path.join(pasta, 'manifesto.json'), encoding='utf-8'))
    pacotes = {n: open(os.path.join(pasta, p['arquivo']), 'rb').read() for n, p in man['pacotes'].items()}
    feitas = {r['texto']: r for r in json.load(open(relatorio, encoding='utf-8'))} if relatorio and os.path.exists(relatorio) else {}
    tarefas = []
    for t in falas_do_jogo():
        publicada = None
        if so_estas is not None and t not in so_estas:
            continue
        if t in man['falas'] and not (G.som_proprio(t) and os.path.exists(G.arquivo_da_fala(modelo, voz, t))):
            if not (so_estas or (curtas and G.curta(t))):
                continue
            n, i, k = man['falas'][t][:3]
            publicada = pacotes[n][i:i + k]
        if so_estas or t not in feitas:
            tarefas.append((t, voz, G.arquivo_da_fala(modelo, voz, t), publicada))
    tarefas.sort(key=lambda x: x[3] is not None)     # primeiro as novas
    print(f'{voz}: {len(tarefas)} falas para conferir', flush=True)
    inicio = time.time()
    with Pool(processos, initializer=_iniciar, initargs=(modelo, transcritor)) as pool:
        for n, r in enumerate(pool.imap(conferir, tarefas, chunksize=2), 1):
            feitas[r['texto']] = r
            if n % 50 == 0 or n == len(tarefas):
                if relatorio:
                    json.dump(list(feitas.values()), open(relatorio, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
                print(f'  {n}/{len(tarefas)} em {(time.time() - inicio) / 60:.1f} min', flush=True)
    duvidosas = sorted((r for r in feitas.values() if r['nota'] < 0.9), key=lambda r: r['nota'])
    print(f'{len(feitas)} conferidas; {len(duvidosas)} para conferir de ouvido:')
    for r in duvidosas:
        print(f"  {r['nota']:.2f} {r['texto']} | {r['ouvido']} | {r['como']}")


if __name__ == '__main__':
    main()
