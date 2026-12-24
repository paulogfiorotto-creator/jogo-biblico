#!/usr/bin/env python3
"""Grava (Kokoro-82M, ONNX int8) as falas do jogo que ainda não têm áudio e cria pacotes novos.

Uso:
  python3 ferramentas/gerar_audios.py <pasta-do-modelo> [pf_dora pm_alex]

<pasta-do-modelo> precisa ter kokoro-v1.0.int8.onnx e voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
Dependências: pip install kokoro-onnx soundfile; ffmpeg no sistema.

- Os pacotes já publicados NÃO são alterados (quem já baixou não baixa de novo).
- Falas novas da área geral (histórias, frases do sistema) vão para o pacote "historias";
  as de uma matéria vão para o pacote da matéria (ou "<matéria>2", "3"… se já existir).
- Cada fala é um MP3 próprio (24 kHz, mono, 48 kb/s); o pacote é a sequência deles e o
  manifesto guarda [pacote, início, tamanho]. O nome do pacote leva um hash do conteúdo.
- Há um cache em <pasta-do-modelo>/cache-<voz>/ para retomar se for interrompido.
"""
import hashlib, json, os, subprocess, sys, tempfile, datetime
from multiprocessing import Pool

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas_faltando import falas_do_jogo  # noqa: E402

VELOCIDADE = 0.92
_k = None


def _iniciar(pasta):
    global _k
    os.environ.setdefault('OMP_NUM_THREADS', '1')
    from kokoro_onnx import Kokoro
    _k = Kokoro(os.path.join(pasta, 'kokoro-v1.0.int8.onnx'), os.path.join(pasta, 'voices-v1.0.bin'))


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
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    pasta = sys.argv[1]
    vozes = sys.argv[2:] or ['pf_dora', 'pm_alex']
    falas = falas_do_jogo()
    for voz in vozes:
        dir_voz = os.path.join(RAIZ, 'audio', voz)
        caminho_man = os.path.join(dir_voz, 'manifesto.json')
        man = json.load(open(caminho_man, encoding='utf-8'))
        faltam = {t: p for t, p in falas.items() if t not in man['falas']}
        if not faltam:
            print(f'{voz}: nada a gravar'); continue
        cache = os.path.join(pasta, f'cache-{voz}'); os.makedirs(cache, exist_ok=True)
        tarefas = [(t, voz, os.path.join(cache, hashlib.sha1(t.encode()).hexdigest()[:16] + '.mp3')) for t in faltam]
        print(f'{voz}: gravando {len(tarefas)} falas…', flush=True)
        with Pool(4, initializer=_iniciar, initargs=(pasta,)) as pool:
            for n, _ in enumerate(pool.imap_unordered(_gravar, tarefas, chunksize=4), 1):
                if n % 50 == 0:
                    print(f'  {n}/{len(tarefas)}', flush=True)
        # agrupa por pacote
        destinos, existentes = {}, set(man['pacotes'])
        for (t, _, arq) in tarefas:
            p = faltam[t]
            nome = 'historias' if p == 'pomar' else p
            if nome in existentes:           # pacote publicado não muda: usa o próximo número livre
                n = 2
                while f'{nome}{n}' in existentes:
                    n += 1
                nome = f'{nome}{n}'
            destinos.setdefault(nome, []).append((t, arq))
        for nome, itens in destinos.items():
            dados, refs = bytearray(), {}
            for t, arq in sorted(itens):
                b = open(arq, 'rb').read()
                refs[t] = [nome, len(dados), len(b)]
                dados += b
            hash8 = hashlib.sha1(dados).hexdigest()[:8]
            arquivo = f'{nome}-{hash8}.mp3'
            if len(dados) > 15 * 1024 * 1024:
                raise SystemExit(f'{voz}/{arquivo}: {len(dados)} bytes passa de 15 MB; divida o pacote.')
            open(os.path.join(dir_voz, arquivo), 'wb').write(dados)
            man['pacotes'][nome] = {'arquivo': arquivo, 'bytes': len(dados)}
            man['falas'].update(refs)
            print(f'  pacote {arquivo}: {len(itens)} falas, {len(dados) / 1e6:.1f} MB')
        man['atualizado'] = datetime.date.today().isoformat()
        json.dump(man, open(caminho_man, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
