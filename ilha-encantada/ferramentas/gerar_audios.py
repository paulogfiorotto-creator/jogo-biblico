#!/usr/bin/env python3
"""Grava (Kokoro-82M, ONNX int8) as falas do jogo que ainda não têm áudio e refaz os pacotes de narração.

Uso:
  python3 ferramentas/gerar_audios.py <pasta-do-modelo> [pf_dora pm_alex] [--so-gravar] [--processos 3]

<pasta-do-modelo> precisa ter kokoro-v1.0.int8.onnx e voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
Dependências: pip install kokoro-onnx soundfile; ffmpeg no sistema.

- Cada fala é um MP3 próprio (24 kHz, mono, 48 kb/s), guardado em <pasta-do-modelo>/cache-<voz>/.
  Se a gravação for interrompida, é só rodar de novo: continua de onde parou.
- Depois de gravar, ferramentas/empacotar_audios.py junta as falas nos pacotes (sem gravar de novo as antigas).
"""
import hashlib, json, os, subprocess, sys, tempfile, time
from multiprocessing import Pool

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas_faltando import falas_do_jogo  # noqa: E402

VELOCIDADE = 0.92
_k = None

arquivo_da_fala = lambda pasta, voz, texto: os.path.join(pasta, f'cache-{voz}', hashlib.sha1(texto.encode()).hexdigest()[:16] + '.mp3')


def _iniciar(pasta):
    global _k
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    opcoes = rt.SessionOptions()
    opcoes.intra_op_num_threads = 1       # um núcleo por processo: rende mais do que dividir cada fala
    opcoes.inter_op_num_threads = 1
    sessao = rt.InferenceSession(os.path.join(pasta, 'kokoro-v1.0.int8.onnx'), opcoes, providers=['CPUExecutionProvider'])
    _k = Kokoro.from_session(sessao, os.path.join(pasta, 'voices-v1.0.bin'))


def _gravar(tarefa):
    texto, voz, destino = tarefa
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return destino
    import soundfile as sf
    amostras, taxa = _k.create(texto, voice=voz, speed=VELOCIDADE, lang='pt-br')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t:
        sf.write(t.name, amostras, taxa)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', t.name, '-ar', '24000', '-ac', '1', '-b:a', '48k', destino + '.tmp.mp3'], check=True)
    os.replace(destino + '.tmp.mp3', destino)
    os.unlink(t.name)
    return destino


def main():
    args = sys.argv[1:]
    processos = 4
    if '--processos' in args:
        i = args.index('--processos'); processos = int(args[i + 1]); del args[i:i + 2]
    so_gravar = '--so-gravar' in args
    args = [a for a in args if not a.startswith('--')]
    if not args:
        raise SystemExit(__doc__)
    pasta, vozes = args[0], args[1:] or ['pf_dora', 'pm_alex']
    falas = falas_do_jogo()
    tarefas = []
    for voz in vozes:
        os.makedirs(os.path.join(pasta, f'cache-{voz}'), exist_ok=True)
        man = json.load(open(os.path.join(RAIZ, 'audio', voz, 'manifesto.json'), encoding='utf-8'))
        faltam = [(t, voz, arquivo_da_fala(pasta, voz, t)) for t in falas if t not in man['falas']]
        faltam = [x for x in faltam if not os.path.exists(x[2])]
        print(f'{voz}: {len(faltam)} falas para gravar', flush=True)
        tarefas += faltam
    inicio = time.time()
    if tarefas:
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
