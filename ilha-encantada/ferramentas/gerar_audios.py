#!/usr/bin/env python3
"""Grava (Kokoro-82M, ONNX int8) as falas do jogo que ainda não têm áudio e refaz os pacotes de narração.

Uso:
  python3 ferramentas/gerar_audios.py <pasta-do-modelo> [pf_dora pm_alex] [--so-gravar] [--curtas] [--refazer í,skate] [--processos 3]

<pasta-do-modelo> precisa ter kokoro-v1.0.int8.onnx e voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
Dependências: pip install kokoro-onnx soundfile onnx; ffmpeg no sistema.

- Cada fala é um MP3 próprio (24 kHz, mono, 48 kb/s), guardado em <pasta-do-modelo>/cache-<voz>/.
  Se a gravação for interrompida, é só rodar de novo: continua de onde parou.
- Depois de gravar, ferramentas/empacotar_audios.py junta as falas nos pacotes (sem gravar de novo as antigas).
- Falas curtas ("Não", "A lua", "Um leão") são gravadas depois de uma frase de apoio e recortadas. Sozinhas, a voz
  soltava um chiado antes do primeiro som, e a criança ouvia "tum leão". --curtas grava de novo todas elas.
- Palavra que a voz lê errado: ponha o som certo em PRONUNCIA ou SONS e rode com --refazer palavra,outra, que grava
  de novo todas as falas com ela, mesmo as já publicadas.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time
import numpy as np
from multiprocessing import Pool

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas_faltando import falas_do_jogo  # noqa: E402

VELOCIDADE = 0.92
# Palavras que a voz leria errado: aqui vai a escrita que produz o som certo (o texto da tela não muda).
# Sozinhas, "í", "ú", "ê" e "ô" eram lidas com o nome do acento: "i agudo", "e circunflexo".
PRONUNCIA = {'Dario': 'Darío', 'í': 'i', 'ú': 'u', 'ê': 'êh', 'ô': 'ôh', 'skate': 'isqueite',
             # vogal que a voz abria ou fechava errado (no jogo, todas aparecem só com este sentido)
             'pera': 'pêra', 'peras': 'pêras', 'torre': 'tôrre', 'troco': 'trôco', 'sopro': 'sôpro', 'controle': 'contrôle',
             'patinete': 'patinéte', 'solta': 'sólta', 'Toc': 'Tóc', 'toc': 'tóc'}
# A mesma palavra com dois sons: "folha seca" (sêca) e "o sol seca" (séca); "de olho" (ôlho) e "eu olho" (ólho)
EXPRESSOES = {'folha seca': 'folha sêca', 'terra seca': 'terra sêca', 'de olho': 'de ôlho', 'Eu gosto': 'Eu gósto'}
# Pedacinhos que só dá para escrever pelos sons. "ra", "ru" e "re" têm o r fraco do meio da palavra: pe-ra, pi-ru-li-to, ja-ca-ré
SONS = {'ra': 'ɾˈa', 'ru': 'ɾˈu', 're': 'ɾˈɛ', 'ês': 'ˈes'}
NOME_DO_ACENTO = re.compile('aɡˈudʊ|sirkũŋflˈɛks|aɡrˈav')
CURTA = 15          # letras: até este tamanho a fala é gravada com a frase de apoio
APOIO = 'Agora escute esta palavra com atenção.'
VOLUME = {'pf_dora': 0.100, 'pm_alex': 0.108}      # volume médio das falas inteiras de cada voz
MODELO, COM_DURACAO = 'kokoro-v1.0.int8.onnx', 'kokoro-v1.0.int8-duracao.onnx'
_k = None


def curta(texto):
    return len(texto) <= CURTA


def som_proprio(texto):
    """A fala tem alguma palavra de PRONUNCIA, SONS ou EXPRESSOES?"""
    return any(p in PRONUNCIA or p in SONS for p in re.findall(r'\w+', texto)) or any(re.search(rf'\b{e}\b', texto) for e in EXPRESSOES)


def sons(texto):
    """Os sons que a voz faz para dizer um texto."""
    dito = re.sub('|'.join(rf'\b{e}\b' for e in EXPRESSOES), lambda m: EXPRESSOES[m[0]], texto)
    dito = re.sub(r'\w+', lambda m: PRONUNCIA.get(m[0], m[0]), dito)
    saida = ''
    for i, parte in enumerate(re.split(rf'\b({"|".join(SONS)})\b', dito)):
        espaco = lambda c: ' ' if c.isspace() else ''
        saida += SONS[parte] if i % 2 else parte and espaco(parte[0]) + ' '.join(_k.tokenizer.phonemize(parte, 'pt-br').split()) + espaco(parte[-1])
    if NOME_DO_ACENTO.search(saida) and not re.search('agud|grav|circunflex', texto, re.I):
        print(f'  ATENÇÃO: "{texto}" seria lida com o nome do acento. Ponha o som certo em PRONUNCIA.', flush=True)
    return saida.strip()


def arquivo_da_fala(pasta, voz, texto):
    # As curtas têm outro nome no cache, para não se confundirem com as gravadas do jeito antigo
    chave = ('curta|' if curta(texto) else '') + texto
    return os.path.join(pasta, f'cache-{voz}', hashlib.sha1(chave.encode()).hexdigest()[:16] + '.mp3')


def preparar_modelo(pasta):
    """Cópia do modelo que também informa quanto dura cada som: é o que permite recortar no ponto certo."""
    destino = os.path.join(pasta, COM_DURACAO)
    if os.path.exists(destino):
        return
    import onnx
    m = onnx.load(os.path.join(pasta, MODELO))
    arredonda = next(n for n in m.graph.node if n.op_type == 'Round')
    limita = next(n for n in m.graph.node if arredonda.output[0] in n.input)
    m.graph.node.append(onnx.helper.make_node('Cast', [limita.output[0]], ['duration'], name='duracao', to=onnx.TensorProto.FLOAT))
    m.graph.output.append(onnx.helper.make_tensor_value_info('duration', onnx.TensorProto.FLOAT, None))
    onnx.save(m, destino)


def _iniciar(pasta):
    global _k
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    opcoes = rt.SessionOptions()
    opcoes.intra_op_num_threads = 1       # um núcleo por processo: rende mais do que dividir cada fala
    opcoes.inter_op_num_threads = 1
    sessao = rt.InferenceSession(os.path.join(pasta, COM_DURACAO), opcoes, providers=['CPUExecutionProvider'])
    _k = Kokoro.from_session(sessao, os.path.join(pasta, 'voices-v1.0.bin'))


def _volume(a, n=120):
    """Volume a cada 5 ms."""
    return np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)])


def falar_curta(texto, voz, apoio=APOIO, velocidade=VELOCIDADE):
    """Fala curta: grava "frase de apoio. fala." e recorta a fala no silêncio entre as duas."""
    antes, fala = sons(apoio) + ' ', sons(texto)          # os sons da fala são os mesmos de quando ela vem sozinha
    if fala[-1] not in '.!?…':
        fala += '.'
    a, taxa, tempos = _k.create_timed(antes + fala, voice=voz, speed=velocidade, lang='pt-br', is_phonemes=True, trim=False, sentence_pause=0, clause_pause=0)
    n, q = len(_k.tokenizer.known(antes)), 120
    inicio = int(tempos[n - 2].start * taxa)                # do ponto da frase de apoio até o primeiro som da fala
    v = _volume(a[inicio:int((tempos[n].start + 0.03) * taxa)])
    corte = inicio + (len(v) - 1 - int(np.argmin(v[::-1]))) * q
    a = a[corte:int((tempos[-1].end + 0.06) * taxa)]
    soa = np.flatnonzero(_volume(a) > 0.004)
    a = a[max(0, soa[0] - 4) * q:(soa[-1] + 7) * q].copy()  # 20 ms antes e 30 ms depois do que se ouve
    a[:192] *= np.linspace(0, 1, 192) ** 2
    a[-360:] *= np.linspace(1, 0, 360)
    # No fim de uma frase a voz baixa: aqui ela volta ao volume das falas inteiras
    a *= min(VOLUME[voz] / np.sqrt(np.mean(a[abs(a) > 0.01] ** 2)), 0.95 / abs(a).max())
    # Silêncio no fim, igual ao das outras falas: separa uma resposta da outra quando são lidas em seguida
    return np.concatenate([a, np.zeros(int(0.17 * taxa), dtype=a.dtype)]), taxa, float(v.min())


def salvar(amostras, taxa, destino):
    import soundfile as sf
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t:
        sf.write(t.name, amostras, taxa)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', t.name, '-ar', '24000', '-ac', '1', '-b:a', '48k', destino + '.tmp.mp3'], check=True)
    os.replace(destino + '.tmp.mp3', destino)
    os.unlink(t.name)


def _gravar(tarefa):
    texto, voz, destino = tarefa
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return destino
    if curta(texto):
        amostras, taxa, _ = falar_curta(texto, voz)
    else:
        amostras, taxa = _k.create(sons(texto), voice=voz, speed=VELOCIDADE, lang='pt-br', is_phonemes=True)
    salvar(amostras, taxa, destino)
    return destino


def main():
    args = sys.argv[1:]
    processos = 4
    if '--processos' in args:
        i = args.index('--processos'); processos = int(args[i + 1]); del args[i:i + 2]
    refazer = set()
    if '--refazer' in args:
        i = args.index('--refazer'); refazer = set(args[i + 1].split(',')); del args[i:i + 2]
    so_gravar, todas_as_curtas = '--so-gravar' in args, '--curtas' in args
    args = [a for a in args if not a.startswith('--')]
    if not args:
        raise SystemExit(__doc__)
    pasta, vozes = args[0], args[1:] or ['pf_dora', 'pm_alex']
    falas = falas_do_jogo()
    tarefas = []
    for voz in vozes:
        os.makedirs(os.path.join(pasta, f'cache-{voz}'), exist_ok=True)
        man = json.load(open(os.path.join(RAIZ, 'audio', voz, 'manifesto.json'), encoding='utf-8'))
        de_novo = {t for t in falas if refazer & set(re.findall(r'\w+', t))}
        for t in de_novo:
            if os.path.exists(arquivo_da_fala(pasta, voz, t)):
                os.remove(arquivo_da_fala(pasta, voz, t))
        faltam = [(t, voz, arquivo_da_fala(pasta, voz, t)) for t in falas if t not in man['falas'] or t in de_novo or (todas_as_curtas and curta(t))]
        faltam = [x for x in faltam if not os.path.exists(x[2])]
        print(f'{voz}: {len(faltam)} falas para gravar', flush=True)
        tarefas += faltam
    inicio = time.time()
    if tarefas:
        preparar_modelo(pasta)
        with Pool(processos, initializer=_iniciar, initargs=(pasta,)) as pool:
            for n, _ in enumerate(pool.imap_unordered(_gravar, tarefas, chunksize=2), 1):
                if n % 50 == 0 or n == len(tarefas):
                    print(f'  {n}/{len(tarefas)} em {(time.time() - inicio) / 60:.1f} min', flush=True)
    if not so_gravar:
        from empacotar_audios import empacotar
        for voz in vozes:
            empacotar(pasta, voz)


if __name__ == '__main__':
    main()
