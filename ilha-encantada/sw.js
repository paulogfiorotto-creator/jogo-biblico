// Service worker da Ilha Encantada: funcionamento offline e atualizações seguras.
// O progresso fica no localStorage e NÃO é afetado por atualizações do aplicativo.
const VERSAO = 'v0.8.0';
const CACHE_APP = `ilha-app-${VERSAO}`;
const CACHE_AUDIO = 'ilha-audio-v1';        // áudios: guardados ao ouvir ou ao baixar o pacote

const NUCLEO = [
  './', './index.html', './manifest.webmanifest', './teste-de-voz.html',
  './estilos/jogo.css', './estilos/visual.css',
  './fontes/andika-latin-400-normal.woff2', './fontes/andika-latin-700-normal.woff2',
  './fontes/fredoka-latin-500-normal.woff2', './fontes/fredoka-latin-600-normal.woff2',
  './icones/icone-192.png', './icones/icone-512.png', './icones/icone-mascara-512.png',
  './js/principal.js', './js/compatibilidade.js', './js/estado.js', './js/audio.js', './js/util.js',
  './js/cena.js', './js/brincadeiras.js', './js/mundo.js', './js/entrada.js', './js/telas.js', './js/mochila.js', './js/minimapa.js', './js/oficina.js', './js/historia.js', './js/perguntas.js',
  './js/arte/paleta.js', './js/arte/pintura.js', './js/arte/relevo.js', './js/arte/marcos.js', './js/arte/objetos.js', './js/arte/personagem.js', './js/arte/ilustracoes.js', './js/arte/cenas-biblicas.js', './js/arte/cenas-biblicas-2.js', './js/arte/cenas-biblicas-3.js', './js/arte/cenas-biblicas-4.js', './js/arte/retratos.js', './js/arte/missoes-arte.js', './js/arte/missoes-cenas.js', './js/arte/cenario-inicio.js',
  './js/atividades/motor.js', './js/atividades/comum.js', './js/atividades/pecas.js', './js/atividades/contar.js', './js/atividades/colocar.js',
  './js/atividades/repartir.js', './js/atividades/palmas.js', './js/atividades/montar.js', './js/atividades/escolher.js',
  './js/atividades/figuras.js', './js/atividades/cartoes.js', './js/atividades/grade.js', './js/atividades/loja.js', './js/atividades/atelie.js', './js/atividades/ritmo.js', './js/atividades/missoes.js',
  './conteudo/mapa-pomar.json', './conteudo/missoes-pomar.json', './conteudo/historias.json', './conteudo/biblia-acervo.json', './conteudo/falas-sistema.json', './conteudo/recursos-visuais.json',
  './conteudo/estacoes.json', './conteudo/figuras.json', './conteudo/mapas.json', './conteudo/mapa-mar.json',
  './conteudo/mapa-escola.json', './conteudo/mapa-horizontes.json', './conteudo/mapa-descobertas.json', './conteudo/mapa-artes.json',
  ...['matematica', 'leitura', 'tempo', 'formas', 'espaco', 'geografia', 'bandeiras', 'ciencias', 'financas', 'musica', 'desenho', 'fisica', 'astronomia', 'virtudes'].map(m => `./conteudo/atividades/${m}.json`),
  ...['br', 'ar', 'uy', 'cl', 'py', 'bo', 'pe', 'co', 'ec', 've', 'sr', 'pt', 'jp', 'fr', 'it', 'de', 'es', 'gb', 'se', 'no', 'fi', 'dk', 'ch', 'nl', 'be', 'ie', 'gr', 'at', 'pl', 'ua',
    'us', 'ca', 'mx', 'cn', 'in', 'kr', 'bd', 'vn', 'th', 'au', 'nz', 'eg', 'ng', 'za', 'ma', 'gh', 'cv'].map(c => `./conteudo/bandeiras/${c}.svg`),
  ...['pomar', 'escola', 'horizontes', 'descobertas', 'artes'].map(i => `./arte/mini-${i}.webp`),
  './audio/pf_dora/manifesto.json', './audio/pm_alex/manifesto.json',
  // Os pacotes de narração (por matéria e nível, ou por história, com nome versionado) são guardados quando baixados.
];

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(CACHE_APP).then(c => c.addAll(NUCLEO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', evento => {
  evento.waitUntil(caches.keys()
    .then(chaves => Promise.all(chaves.filter(k => k.startsWith('ilha-app-') && k !== CACHE_APP).map(k => caches.delete(k))))
    .then(limparNarracaoAntiga)
    .then(() => self.clients.claim()));
});

// Pacotes de narração de versões passadas só ocupariam espaço no aparelho
async function limparNarracaoAntiga() {
  try {
    const atuais = new Set();
    for (const voz of ['pf_dora', 'pm_alex']) {
      const manifesto = await (await caches.match(`./audio/${voz}/manifesto.json`)).json();
      for (const p of Object.values(manifesto.pacotes)) atuais.add(new URL(`./audio/${voz}/${p.arquivo}`, self.registration.scope).href);
    }
    const guardados = await caches.open(CACHE_AUDIO);
    for (const pedido of await guardados.keys()) if (!atuais.has(pedido.url)) await guardados.delete(pedido);
  } catch { /* sem os manifestos, não apaga nada */ }
}

self.addEventListener('fetch', evento => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.headers.has('range')) return;        // pedaço de um arquivo (uma fala só): vai direto, sem passar pela cópia guardada
  // Áudios e fontes: primeiro o que já está guardado (rápido e funciona sem internet)
  if (/\.(mp3|woff2|png|webp)$/.test(url.pathname)) {
    evento.respondWith(caches.match(req).then(salvo => salvo || fetch(req).then(resp => {
      if (resp.ok) { const copia = resp.clone(); caches.open(url.pathname.endsWith('.mp3') ? CACHE_AUDIO : CACHE_APP).then(c => c.put(req, copia)); }
      return resp;
    })));
    return;
  }
  // Código e conteúdo: tenta a rede (recebe atualizações) e, sem conexão, usa a cópia
  evento.respondWith(fetch(req).then(resp => {
    if (resp.ok) { const copia = resp.clone(); caches.open(CACHE_APP).then(c => c.put(req, copia)); }
    return resp;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(salvo => salvo || caches.match('./index.html'))));
});
