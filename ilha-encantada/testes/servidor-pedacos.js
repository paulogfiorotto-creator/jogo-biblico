// Servidor dos testes que entrega pedaços de arquivo (Range), como fazem os servidores de verdade. O `python3 -m http.server` só entrega o arquivo inteiro.
// Uso em outro teste:  const s = await require('./servidor-pedacos.js')();  →  s.url, s.inteiros (arquivos pedidos por inteiro), s.pedacos (pedidos de pedaço), s.fechar()
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
module.exports = () => new Promise(pronto => {
  const pedacos = [], inteiros = [];
  const servidor = http.createServer((req, res) => {
    const pedido = decodeURIComponent(new URL(req.url, 'http://x').pathname), arq = path.join(RAIZ, pedido === '/' ? 'index.html' : pedido);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || !fs.statSync(arq).isFile()) { res.writeHead(404).end(); return; }
    const total = fs.statSync(arq).size, tipo = { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (!m) { inteiros.push(path.basename(arq)); res.writeHead(200, { ...tipo, 'Content-Length': total }); fs.createReadStream(arq).pipe(res); return; }
    const de = Number(m[1]), ate = Math.min(m[2] ? Number(m[2]) : total - 1, total - 1);
    if (de > ate) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }).end(); return; }
    pedacos.push({ arquivo: path.basename(arq), de, tamanho: ate - de + 1 });
    res.writeHead(206, { ...tipo, 'Content-Range': `bytes ${de}-${ate}/${total}`, 'Content-Length': ate - de + 1 });
    fs.createReadStream(arq, { start: de, end: ate }).pipe(res);
  });
  servidor.listen(0, '127.0.0.1', () => pronto({ url: `http://localhost:${servidor.address().port}/index.html`, pedacos, inteiros, fechar: () => { servidor.closeAllConnections?.(); servidor.close(); } }));
});
