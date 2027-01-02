#!/usr/bin/env python3
"""Servidor para os testes: o mesmo de `python3 -m http.server`, com fila de conexões maior.

Uso: python3 testes/servidor.py [porta]      (serve a pasta ilha-encantada; padrão 8123)

O http.server comum aceita só 5 conexões na fila. Com vários testes ao mesmo tempo ele recusa as outras, e o
navegador só tenta de novo depois de 1 segundo ou mais: tudo fica lento.
"""
import functools, http.server, os, sys


class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 512
    daemon_threads = True


class Calado(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


if __name__ == '__main__':
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    print(f'http://localhost:{porta}/', flush=True)
    Servidor(('', porta), functools.partial(Calado, directory=raiz)).serve_forever()
