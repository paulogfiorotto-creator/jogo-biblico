// Áudio do jogo: narração pré-gravada, voz de reserva do aparelho,
// música suave gerada no próprio navegador e efeitos curtos.
import { registrarVozReserva } from './estado.js';

const BASE_AUDIO = './audio';

let ctx = null;
let ganhoMestre, ganhoVoz, ganhoMusica, ganhoEfeitos, ganhoDucking;
let manifesto = { falas: {} };
let vozAtual = null;
const cacheBuffers = new Map();     // fala -> Promise<AudioBuffer>
let ultimaFala = null;
let falando = false, carregando = false;   // carregando: a gravação ainda está chegando (ninguém ouve nada)
const ouvintes = new Set();
let preferencias = { volumeVoz: 1, volumeMusica: 0.35, volumeEfeitos: 0.7, legendas: false, musicaLigada: true };
let aoLegendar = () => {};
let usandoReserva = false;

export const normalizarTexto = t => t.replace(/\s+/g, ' ').trim();

export function configurar(prefs, { legenda } = {}) {
  preferencias = { ...preferencias, ...prefs };
  if (legenda) aoLegendar = legenda;
  aplicarVolumes();
}

function aplicarVolumes() {
  if (!ctx) return;
  const t = ctx.currentTime;
  ganhoVoz.gain.setTargetAtTime(preferencias.volumeVoz, t, 0.05);
  ganhoMusica.gain.setTargetAtTime(preferencias.musicaLigada ? preferencias.volumeMusica : 0, t, 0.2);
  ganhoEfeitos.gain.setTargetAtTime(preferencias.volumeEfeitos, t, 0.05);
}

// Saída de som: voz, música e efeitos, cada um com o seu volume
function montarSaida() {
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return false;
  // No iOS 16.4+, permite tocar mesmo com a chave de silencioso ligada.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* opcional */ }
  ctx = new Contexto({ latencyHint: 'interactive' });
  ganhoMestre = ctx.createGain();
  ganhoMestre.connect(ctx.destination);
  // Compressor leve: mantém o volume estável entre falas diferentes.
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18; compressor.ratio.value = 3; compressor.attack.value = 0.01; compressor.release.value = 0.25;
  compressor.connect(ganhoMestre);
  ganhoVoz = ctx.createGain(); ganhoVoz.connect(compressor);
  ganhoDucking = ctx.createGain(); ganhoDucking.connect(compressor);
  ganhoMusica = ctx.createGain(); ganhoMusica.connect(ganhoDucking);
  ganhoEfeitos = ctx.createGain(); ganhoEfeitos.connect(compressor);
  aplicarVolumes();
  return true;
}

// Precisa ser chamado dentro de um toque (exigência do iOS e do Android).
export async function desbloquear() {
  if (!ctx) {
    if (!montarSaida()) return false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { ctx.suspend(); parar(); } else ctx.resume();
    });
    // Ligação, alarme ou outro aplicativo podem calar o jogo: o próximo toque na tela religa o som
    for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(t, religar, { capture: true, passive: true });
    // Destrava também a voz do aparelho (o iPhone só libera depois de um toque)
    try { const vazia = new SpeechSynthesisUtterance(''); vazia.volume = 0; window.speechSynthesis.speak(vazia); } catch { /* opcional */ }
  }
  if (ctx.state !== 'running') {
    try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]); } catch { /* segue */ }
  }
  // Toca um silêncio curto: destrava o áudio no Safari antigo.
  const b = ctx.createBuffer(1, 1, 22050);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  return true;
}

function religar() { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => { /* tenta no próximo toque */ }); }

/** O aparelho travou a saída de som: abre outra no lugar. */
async function refazerSaida() {
  const antiga = ctx;
  if (!montarSaida()) return;
  try { antiga.close(); } catch { /* já fechada */ }
  proximoTempo = 0;
  try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]); } catch { /* o próximo toque religa */ }
}

// ---------- Pacotes de narração ----------
// Cada pacote junta num arquivo as falas de uma parte do jogo (uma matéria num nível, uma história…),
// na ordem em que são usadas. Uma fala fica pronta assim que o trecho dela chega: não é preciso
// esperar o arquivo inteiro. Em segundo plano desce um pacote de cada vez; o que a criança precisa
// agora começa na hora, sem esperar a fila. Se a fala pedida está longe do que já chegou (internet lenta),
// o jogo pede só o pedaço dela; onde isso não for possível, continua esperando o pacote.
const pacotes = new Map();              // "voz/pacote" -> Pacote
let pacotesDesejados = ['base', 'pomar'];
const CURTAS = '.curtas';
/** Tudo o que precisa estar carregado para um pacote tocar: as falas curtas regravadas (pacotinho leve, vem na frente)
 * e, nas matérias, o pacote com as falas que servem aos três níveis (fisica-2 → fisica-comum). */
const partesDe = nome => [nome + CURTAS, nome, nome.replace(/-\d$/, '-comum')];

// Os pacotes que já desceram ficam guardados no aparelho: na próxima visita a narração sai na hora e não gasta internet.
// É a mesma cópia do sw.js; onde ele não é permitido (como no link publicado), a própria página guarda e limpa.
const COPIA = 'ilha-audio-v1';
const abrirCopia = async () => { try { return await window.caches.open(COPIA); } catch { return null; } };
const comPrazo = (promessa, ms) => Promise.race([promessa, new Promise(r => setTimeout(r, ms, null))]);     // a cópia ajuda, mas nunca pode atrasar o som
const temSW = () => { try { return !!navigator.serviceWorker.controller; } catch { return false; } };

class Pacote {
  constructor(url, tamanho) {
    this.url = url;
    this.tamanho = tamanho || 0;
    this.dados = new Uint8Array(this.tamanho);
    this.chegou = 0;
    this.situacao = 'na fila';          // na fila → baixando → completo | falhou
    this.esperando = [];
    this.apressadas = new Set();        // falas pedidas em pedaço
    this.soInteiro = false;             // este endereço não entrega pedaços
    this.controle = typeof AbortController !== 'undefined' ? new AbortController() : null;
  }

  iniciar() {
    if (this.situacao !== 'na fila') return;
    this.situacao = 'baixando';
    this.baixar().then(() => { this.situacao = 'completo'; }, () => { this.situacao = 'falhou'; }).then(() => {
      for (const e of this.esperando.splice(0)) e.falha(new Error('pacote incompleto'));
      andarFila();
    });
  }

  async baixar() {
    const copia = await comPrazo(abrirCopia(), 1000), guardado = copia && await comPrazo(this.lerCopia(copia), 3000);
    if (guardado) { this.receber(guardado); return; }
    const resp = await fetch(this.url, this.controle ? { signal: this.controle.signal } : {});
    if (!resp.ok) throw new Error(`${resp.status} em ${this.url}`);
    const leitor = resp.body && resp.body.getReader ? resp.body.getReader() : null;
    if (!leitor) this.receber(new Uint8Array(await resp.arrayBuffer()));
    else for (let parte = await leitor.read(); !parte.done; parte = await leitor.read()) this.receber(parte.value);
    // Arquivo cortado ou trocado (um aviso do Wi-Fi no lugar do som, por exemplo) não serve: a próxima fala pede de novo
    if (this.chegou !== this.tamanho) throw new Error(`pacote com ${this.chegou} de ${this.tamanho} bytes: ${this.url}`);
    if (copia && !temSW()) copia.put(this.url, new Response(this.dados, { headers: { 'Content-Type': 'audio/mpeg' } })).catch(() => { /* sem espaço: fica só na memória */ });
  }

  /** O pacote guardado no aparelho numa visita anterior. Se não estiver inteiro, é apagado e desce de novo. */
  async lerCopia(copia) {
    try {
      const resp = await copia.match(this.url), bytes = resp && new Uint8Array(await resp.arrayBuffer());
      if (!bytes || bytes.length === this.tamanho) return bytes;
      await copia.delete(this.url);
    } catch { /* desce de novo */ }
    return null;
  }

  receber(parte) {
    const total = this.chegou + parte.length;
    if (total > this.dados.length) { const maior = new Uint8Array(total); maior.set(this.dados.subarray(0, this.chegou)); this.dados = maior; }
    this.dados.set(parte, this.chegou);
    this.chegou = total;
    this.esperando = this.esperando.filter(e => { if (e.fim > total) return true; e.pronto(this.dados.slice(e.inicio, e.fim).buffer); return false; });
  }

  /** Os bytes de uma fala, assim que tiverem chegado. */
  trecho(inicio, tamanho) {
    const fim = inicio + tamanho;
    if (this.chegou >= fim) return Promise.resolve(this.dados.slice(inicio, fim).buffer);
    if (this.situacao === 'completo' || this.situacao === 'falhou') return Promise.reject(new Error('pacote incompleto'));
    return new Promise((pronto, falha) => this.esperando.push({ inicio, fim, pronto, falha }));
  }

  /** A criança está esperando esta fala: se ela ainda não chegou, pede só o pedaço dela, na frente de tudo. */
  async apressar(inicio, tamanho) {
    const fim = inicio + tamanho, esperada = e => e.inicio === inicio;
    if (this.soInteiro || this.apressadas.has(inicio) || !this.esperando.some(esperada)) return;
    this.apressadas.add(inicio);
    const controle = typeof AbortController !== 'undefined' ? new AbortController() : null;
    try {
      // no-store: com o pacote inteiro descendo do mesmo endereço, o navegador faria este pedido esperar por ele
      const resp = await fetch(this.url, { headers: { Range: `bytes=${inicio}-${fim - 1}` }, cache: 'no-store', ...(controle && { signal: controle.signal }) });
      if (resp.status !== 206) { this.soInteiro = true; if (controle) controle.abort(); return; }
      const pedaco = await resp.arrayBuffer();
      if (pedaco.byteLength !== tamanho) return;
      const vez = this.esperando.filter(esperada);
      this.esperando = this.esperando.filter(e => !esperada(e));
      for (const e of vez) e.pronto(pedaco.slice(0));
    } catch { /* continua esperando o pacote */ } finally { this.apressadas.delete(inicio); }
  }

  /** Ninguém mais precisa dele: para de baixar e libera a rede. */
  cancelar() {
    if (this.situacao === 'baixando' && this.controle) this.controle.abort();
    if (this.situacao === 'na fila') { this.situacao = 'falhou'; for (const e of this.esperando.splice(0)) e.falha(new Error('pacote dispensado')); }
  }
}

let daVez = [];                         // pacotes da matéria ou história que a criança abriu por último
/** Desce um pacote por vez. O que já tem fala da atividade esperando passa na frente e não aguarda o que vinha descendo;
 *  só não divide a internet com a fala que a criança está esperando naquele instante. Depois vem o resto da matéria aberta. */
function andarFila() {
  const nomeDe = chave => chave.slice(chave.indexOf('/') + 1), lista = [...pacotes], descendo = lista.filter(([, p]) => p.situacao === 'baixando').map(([, p]) => p);
  const fila = lista.filter(([, p]) => p.situacao === 'na fila'), pedido = fila.find(([, p]) => p.esperando.length);
  if (pedido ? carregando && descendo.includes(atual && atual.pacote) : descendo.length) return;
  const proximo = pedido || fila.find(([chave]) => daVez.includes(nomeDe(chave))) || fila[0];
  if (proximo) proximo[1].iniciar();
}

function pacoteDe(voz, nome) {
  const chave = `${voz}/${nome}`, anterior = pacotes.get(chave);
  if (anterior && anterior.situacao !== 'falhou') return anterior;
  const info = manifesto.pacotes[nome];
  const p = new Pacote(`${BASE_AUDIO}/${voz}/${info.arquivo}`, info.bytes);
  pacotes.set(chave, p);
  return p;
}

/** Pede um pacote de narração: entra na fila e desce em segundo plano. `ja`: começa agora, porque a criança vai precisar dele. */
export function prepararPacote(nome, { ja = false } = {}) {
  if (!pacotesDesejados.includes(nome)) pacotesDesejados.push(nome);
  if (!vozAtual) return;
  const tem = n => (manifesto.pacotes || {})[n];
  for (const n of partesDe(nome)) if (tem(n)) pacoteDe(vozAtual, n);
  if (ja) { daVez = partesDe(nome); if (tem(nome)) pacoteDe(vozAtual, nome).iniciar(); }
  andarFila();
}

/** Troca de ilha: ficam na memória só as frases gerais e os pacotes desta lista (os outros voltam quando precisar). */
export function manterPacotes(nomes) {
  pacotesDesejados = [...new Set(['base', ...nomes])];
  const ficam = new Set(pacotesDesejados.flatMap(partesDe));
  soltarPacotes(chave => ficam.has(chave.slice(chave.indexOf('/') + 1)));
  pacotesDesejados.forEach(n => prepararPacote(n));
}
function soltarPacotes(fica) { for (const [chave, p] of [...pacotes]) if (!fica(chave)) { p.cancelar(); pacotes.delete(chave); } }

export async function carregarNarrador(voz) {
  if (vozAtual !== voz) { cacheBuffers.clear(); soltarPacotes(chave => chave.startsWith(`${voz}/`)); }
  vozAtual = voz;
  try {
    const resp = await fetch(`${BASE_AUDIO}/${voz}/manifesto.json`, { cache: 'no-cache' });
    if (!resp.ok) throw new Error(resp.status);
    manifesto = await resp.json();
    // Só as frases gerais e o Pomar são baixados agora; os das outras ilhas, quando a criança chega lá.
    pacotesDesejados.forEach(n => prepararPacote(n));
    limparCopia(voz, manifesto.pacotes || {});
  } catch (erro) {
    console.warn('Manifesto de narração indisponível; usaremos a voz do aparelho.', erro);
    manifesto = { falas: {} };
  }
}

/** Pacotes desta voz que são de versões passadas só ocupariam espaço no aparelho. */
async function limparCopia(voz, atuais) {
  const copia = await abrirCopia(), nomes = new Set(Object.values(atuais).map(p => p.arquivo));
  if (!copia || !nomes.size) return;
  try {
    for (const pedido of await copia.keys()) if (pedido.url.includes(`/audio/${voz}/`) && !nomes.has(pedido.url.split('/').pop())) await copia.delete(pedido);
  } catch { /* fica para a próxima visita */ }
}

/** Guarda no aparelho todos os pacotes da voz. `aoAndar(feitos, total)` acompanha. Devolve { falas, bytes }. */
export async function guardarTudo(voz, aoAndar = () => {}) {
  const resposta = await fetch(`${BASE_AUDIO}/${voz}/manifesto.json`, { cache: 'no-cache' }), m = await resposta.json(), partes = Object.values(m.pacotes || {});
  const copia = await window.caches.open(COPIA);
  for (const [i, info] of partes.entries()) {
    aoAndar(i, partes.length);
    const url = `${BASE_AUDIO}/${voz}/${info.arquivo}`;
    if (await copia.match(url)) continue;
    const resp = await fetch(url), dados = resp.ok ? await resp.arrayBuffer() : null;
    if (!dados || dados.byteLength !== info.bytes) throw new Error(`não desceu inteiro: ${url}`);
    await copia.put(url, new Response(dados, { headers: { 'Content-Type': 'audio/mpeg' } }));
  }
  return { falas: Object.keys(m.falas).length, bytes: partes.reduce((s, p) => s + p.bytes, 0) };
}
/** O jogo abre sem internet neste endereço? E as falas podem ficar guardadas no aparelho? */
export const usoSemInternet = async () => ({ abre: temSW(), guarda: !!await abrirCopia() });

/** Espera (com limite de tempo) chegarem as primeiras frases gerais: o começo do pacote traz as saudações. */
export function aguardarPrimeirasFalas(limiteMs = 6000) {
  const base = pacotes.get(`${vozAtual}/base`);
  if (!base) return Promise.resolve();
  const pedaco = Math.min(base.dados.length, 160 * 1024);
  base.iniciar();
  return Promise.race([base.trecho(0, pedaco).catch(() => {}), new Promise(r => setTimeout(r, limiteMs))]);
}

export const narradorAtual = () => vozAtual;
export const temGravacao = texto => !!manifesto.falas[normalizarTexto(texto)];
export const infoNarrador = () => manifesto;
export const reservaEmUso = () => usandoReserva;

// Onde está a gravação: [pacote, início, tamanho, pacote2, início2, tamanho2…].
// A mesma fala pode estar em mais de um pacote; vale o que já chegou ou já está chegando.
function urlDe(texto) {
  const ref = manifesto.falas[normalizarTexto(texto)];
  if (!ref) return null;
  let melhor = null, nota = -1;
  for (let i = 0; i < ref.length; i += 3) {
    const p = pacotes.get(`${vozAtual}/${ref[i]}`);
    // 3: já chegou; 2: está chegando; 1: está na fila; 0: nem foi pedido
    const n = !p || p.situacao === 'falhou' ? 0 : p.chegou >= ref[i + 1] + ref[i + 2] ? 3 : p.situacao === 'baixando' ? 2 : 1;
    if (n > nota) { nota = n; melhor = { voz: vozAtual, pacote: ref[i], inicio: ref[i + 1], tamanho: ref[i + 2] }; }
  }
  return melhor;
}

const decodificar = dados => new Promise((ok, falha) => ctx.decodeAudioData(dados, ok, falha));

// Falas prontas para tocar. Uma fala aberta ocupa perto de 1 MB de memória: só as últimas ficam guardadas.
const LIMITE_BUFFERS = 32;
/** `ja`: a fala é para tocar agora, e o pacote dela começa a descer na hora; sem isso, ele espera a vez na fila. */
function buffer(ref, ja = true) {
  const chave = `${ref.voz}/${ref.pacote}@${ref.inicio}`, pacote = pacoteDe(ref.voz, ref.pacote);
  let p = cacheBuffers.get(chave);
  if (ja) pacote.iniciar();
  if (p) cacheBuffers.delete(chave);          // volta para o fim da fila (usada há pouco)
  else {
    p = pacote.trecho(ref.inicio, ref.tamanho).then(decodificar);
    p.catch(() => { if (cacheBuffers.get(chave) === p) cacheBuffers.delete(chave); });
  }
  cacheBuffers.set(chave, p);
  while (cacheBuffers.size > LIMITE_BUFFERS) cacheBuffers.delete(cacheBuffers.keys().next().value);
  return p;
}

// Carrega antecipadamente as falas de uma atividade (resposta rápida ao toque).
export function preCarregar(textos) {
  if (!ctx) return;
  for (const t of textos) {
    const url = t && urlDe(t);
    if (url) buffer(url, false).catch(() => {});
  }
  setTimeout(andarFila, 300);                 // a pergunta, que é falada em seguida, sai na frente
}

/** Avisa quando uma fala começa ou termina: fn(falando, carregando). */
export function aoMudarFala(fn) { ouvintes.add(fn); fn(falando, carregando); return () => ouvintes.delete(fn); }
function avisar() { for (const fn of ouvintes) fn(falando, carregando); }

function duck(ativo) {
  if (!ctx) return;
  ganhoDucking.gain.setTargetAtTime(ativo ? 0.22 : 1, ctx.currentTime, ativo ? 0.08 : 0.5);
}

// ---------- Falas ----------
// Só existe uma fala por vez. `atual` é a que está em andamento; quem começa outra encerra a anterior.
let atual = null;
let geracao = 0;             // muda a cada fala nova e a cada parada: serve para saber se "alguém falou no meio"
let espera = { texto: null, desde: 0 };

/** Fala um texto (interrompe a fala anterior). Resolve com 'fim' ou 'interrompido'. */
export function falar(texto, { legenda = texto, quem = null, guardar = true, balao = false } = {}) {
  if (!texto) return Promise.resolve('fim');
  if (window.__testeSemVoz) { geracao++; if (guardar) ultimaFala = { texto, legenda, quem, balao }; window.__falasTeste?.push(texto); return Promise.resolve('fim'); }
  parar();
  if (guardar) ultimaFala = { texto, legenda, quem, balao };
  if (preferencias.legendas) aoLegendar(legenda, quem);
  return new Promise(resolve => {
    const fala = {
      texto, desligar: () => {},
      encerrar(resultado) {
        if (atual !== fala) return;
        atual = null;
        fala.desligar();
        falando = carregando = false;
        duck(false); aoLegendar(null); avisar();
        resolve(resultado);
      },
    };
    atual = fala;
    falando = carregando = true; avisar();
    emitir(fala);
  });
}

// Nenhuma fala pode prender o jogo nem ficar muda: se a gravação demora a chegar, entra a voz do
// aparelho (quando ele tem uma em português); se o som para no meio, a fala termina pelo relógio.
const PACIENCIA = 4000, PACIENCIA_SEM_RESERVA = 15000, PRESSA = 150;
async function emitir(fala) {
  const ref = ctx ? urlDe(fala.texto) : null;
  if (ref) {
    // Apertar várias vezes não recomeça a contagem: a espera é medida desde o primeiro pedido
    if (espera.texto !== fala.texto) espera = { texto: fala.texto, desde: Date.now() };
    const resta = Math.max(200, (temReserva() ? PACIENCIA : PACIENCIA_SEM_RESERVA) - (Date.now() - espera.desde)), pacote = pacoteDe(ref.voz, ref.pacote);
    const pressa = setTimeout(() => { if (atual === fala) pacote.apressar(ref.inicio, ref.tamanho); }, PRESSA);
    fala.pacote = pacote;
    try {
      const buf = await Promise.race([buffer(ref), new Promise((_, falha) => setTimeout(() => falha(new Error('a gravação demorou')), resta))]);
      if (atual !== fala) return;
      espera = { texto: null, desde: 0 };
      usandoReserva = false;
      tocarBuffer(fala, buf);
      return;
    } catch { if (atual !== fala) return; } finally { clearTimeout(pressa); andarFila(); }
  }
  falarReserva(fala);
}

function tocarBuffer(fala, buf, refeito = false) {
  const fonte = ctx.createBufferSource(), inicio = ctx.currentTime;
  fonte.buffer = buf;
  fonte.connect(ganhoVoz);
  const limite = setTimeout(() => fala.encerrar('fim'), buf.duration * 1000 + 2500);
  // Relógio do som parado (depois de uma ligação, por exemplo): refaz a saída de som e toca de novo
  const vigia = refeito ? null : setTimeout(async () => {
    if (atual !== fala || ctx.currentTime > inicio) return;
    fala.desligar(); fala.desligar = () => {};
    await refazerSaida();
    if (atual === fala) tocarBuffer(fala, buf, true);
  }, 1300);
  fala.desligar = () => { clearTimeout(limite); clearTimeout(vigia); fonte.onended = null; try { fonte.stop(); } catch { /* não chegou a tocar */ } fonte.disconnect(); };
  fonte.onended = () => fala.encerrar('fim');
  carregando = false; avisar(); duck(true);
  religar();
  fonte.start();
}

// Voz do aparelho: só quando falta a gravação. Registrada para o responsável.
const vozesPt = () => { try { return window.speechSynthesis.getVoices().filter(v => v.lang && /^pt/i.test(v.lang)); } catch { return []; } };
function temReserva() {
  const s = window.speechSynthesis;
  if (!s) return false;
  try { return !s.getVoices().length || vozesPt().length > 0; } catch { return false; }   // lista vazia: o aparelho ainda está carregando as vozes
}

function falarReserva(fala) {
  const sintese = window.speechSynthesis, texto = fala.texto;
  carregando = false; avisar();
  if (!temReserva() || preferencias.volumeVoz === 0) {
    const t = setTimeout(() => fala.encerrar('fim'), Math.min(4000, 400 + texto.length * 55));
    fala.desligar = () => clearTimeout(t);
    return;
  }
  usandoReserva = true;
  registrarVozReserva();
  const dita = new SpeechSynthesisUtterance(texto), vozes = vozesPt();
  dita.lang = 'pt-BR';
  dita.voice = vozes.find(v => /^pt[-_]BR$/i.test(v.lang)) || vozes[0] || null;
  dita.rate = 0.95;
  dita.volume = preferencias.volumeVoz;
  duck(true);
  // Alguns aparelhos não avisam o fim da fala: um limite de tempo evita travar a atividade
  const limite = setTimeout(() => fala.encerrar('fim'), 2500 + texto.length * 120);
  dita.onend = dita.onerror = () => fala.encerrar('fim');
  // Logo depois de um cancelamento, alguns navegadores engolem a fala nova: por isso a pequena espera
  const comecar = setTimeout(() => { try { sintese.resume(); sintese.speak(dita); } catch { fala.encerrar('fim'); } }, sintese.speaking || sintese.pending ? 90 : 0);
  fala.desligar = () => { clearTimeout(limite); clearTimeout(comecar); dita.onend = dita.onerror = null; try { sintese.cancel(); } catch { /* segue */ } };
}

/** Cala a voz e os sons das atividades. */
export function parar() {
  geracao++;
  pararSom();
  if (atual) atual.encerrar('interrompido');
}

/** Pausa entre duas falas. Resolve com 'interrompido' se alguém falou ou parou a voz no meio dela. */
let pausas = 0;
export function pausaEntreFalas(ms = 250) {
  if (window.__testeSemVoz) return Promise.resolve('fim');
  const g = geracao;
  pausas++;
  return new Promise(r => setTimeout(() => { pausas--; r(g === geracao ? 'fim' : 'interrompido'); }, ms));
}

/**
 * Toca uma lista, um item de cada vez. Cada item é um texto, { texto, legenda, quem } ou { som, botao }.
 * `durante` (opcional) é chamado quando o item começa e devolve o que fazer quando ele acaba (ex.: apagar o destaque).
 * Só o primeiro texto fica guardado para o "ouvir de novo" do mundo. Outra fala ou som encerra a lista.
 */
export async function falarEmSequencia(itens, { pausa = 250 } = {}) {
  const lista = itens.filter(Boolean).map(i => (typeof i === 'string' ? { texto: i } : i));
  for (const [i, item] of lista.entries()) {
    const desligar = item.durante && item.durante();
    const r = item.som ? await tocarSom(item.som, item.botao)
      : await falar(item.texto, { legenda: item.legenda || item.texto, quem: item.quem, guardar: i === 0 && item.guardar !== false });
    if (desligar) desligar();
    if (r === 'interrompido' || (i < lista.length - 1 && await pausaEntreFalas(item.pausa ?? pausa) === 'interrompido')) return 'interrompido';
  }
  return 'fim';
}

/** Há uma fala tocando, chegando ou no intervalo entre duas frases de uma lista. */
export const estaFalando = () => falando || pausas > 0;
/** Espera a fala atual terminar (no máximo `limite` ms), para não cortar uma frase com outra. */
export async function esperarSilencio(limite = 6000) { const fim = Date.now() + limite; while ((estaFalando() || somTocando) && Date.now() < fim) await new Promise(r => setTimeout(r, 120)); }
/** Fala de novo, desde o começo, a última frase guardada. */
export function repetirUltima() { return ultimaFala ? falar(ultimaFala.texto, { legenda: ultimaFala.legenda, quem: ultimaFala.quem }) : Promise.resolve('fim'); }
export const ultimaDita = () => ultimaFala;
export function definirUltima(texto) { ultimaFala = { texto, legenda: texto }; }

// ---------- Efeitos sonoros (sintetizados, curtos e suaves) ----------
function nota(freq, inicio, duracao, { tipo = 'sine', volume = 0.3, destino = ganhoEfeitos, ataque = 0.005, harmonicos = [] } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = tipo; osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(volume, inicio + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(g); g.connect(destino);
  osc.start(inicio); osc.stop(inicio + duracao + 0.05);
  for (const [mult, vol] of harmonicos) {
    nota(freq * mult, inicio, duracao * 0.6, { tipo: 'sine', volume: volume * vol, destino, ataque });
  }
}

const NOTAS = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5 };

export function efeito(nome) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + 0.01;
  const sino = [[2, 0.3], [3, 0.08]];
  switch (nome) {
    case 'toque': nota(NOTAS.G5, t, 0.08, { volume: 0.08 }); break;
    case 'pop': {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.frequency.setValueAtTime(420, t); osc.frequency.exponentialRampToValueAtTime(880, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g); g.connect(ganhoEfeitos); osc.start(t); osc.stop(t + 0.2);
      break;
    }
    case 'encaixe': nota(NOTAS.C5, t, 0.25, { volume: 0.22, harmonicos: sino }); nota(NOTAS.G5, t + 0.07, 0.3, { volume: 0.16, harmonicos: sino }); break;
    case 'acerto': nota(NOTAS.E5, t, 0.5, { volume: 0.22, harmonicos: sino }); nota(NOTAS.A5, t + 0.12, 0.7, { volume: 0.2, harmonicos: sino }); break;
    case 'brilho': [NOTAS.E5, NOTAS.G5, NOTAS.C6 || NOTAS.C5 * 2].forEach((f, i) => nota(f, t + i * 0.09, 0.45, { volume: 0.13, harmonicos: sino })); break;
    case 'tentar': nota(NOTAS.G4, t, 0.25, { tipo: 'triangle', volume: 0.12 }); nota(NOTAS.E4, t + 0.16, 0.35, { tipo: 'triangle', volume: 0.1 }); break;
    case 'celebrar':
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => nota(NOTAS[n], t + i * 0.11, 0.7, { volume: 0.16, harmonicos: sino }));
      break;
    case 'pagina': {
      const dur = 0.25; const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
      const g = ctx.createGain(); g.gain.value = 0.12;
      src.connect(f); f.connect(g); g.connect(ganhoEfeitos); src.start(t);
      break;
    }
    case 'palma': {
      const dur = 0.12; const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 1.2;
      const g = ctx.createGain(); g.gain.value = 0.5;
      src.connect(f); f.connect(g); g.connect(ganhoEfeitos); src.start(t);
      break;
    }
    case 'barco': nota(NOTAS.C4, t, 0.6, { tipo: 'triangle', volume: 0.08 }); break;
    // Sons das brincadeiras do boneco
    case 'pulo': deslizar(300, 720, t, 0.2, 0.13); break;
    case 'pouso': deslizar(190, 90, t, 0.12, 0.2, 'triangle'); break;
    case 'colher': deslizar(520, 880, t, 0.09, 0.14); nota(NOTAS.C6, t + 0.08, 0.3, { volume: 0.12, harmonicos: sino }); break;
    case 'splash': chiado(t, 0.5, 900, 260, 0.42); deslizar(420, 150, t, 0.18, 0.1); [0.12, 0.2, 0.27].forEach((d, i) => deslizar(700 + i * 160, 1100 + i * 160, t + d, 0.06, 0.05)); break;
    case 'boia': deslizar(360, 620, t, 0.12, 0.12); chiado(t, 0.18, 1200, 700, 0.12); break;
    case 'fisgou': [0, 0.13, 0.26].forEach(d => deslizar(560, 860, t + d, 0.09, 0.15)); break;
    case 'carretilha': for (let i = 0; i < 9; i++) nota(1250 + (i % 2) * 180, t + i * 0.07, 0.04, { tipo: 'square', volume: 0.025 }); break;
    case 'escapou': deslizar(620, 300, t, 0.24, 0.13, 'triangle'); deslizar(460, 230, t + 0.24, 0.3, 0.12, 'triangle'); chiado(t, 0.35, 1000, 350, 0.25); break;
    case 'chute': deslizar(240, 80, t, 0.14, 0.32, 'triangle'); chiado(t, 0.06, 1800, 900, 0.18); break;
    case 'quique': deslizar(300, 170, t, 0.09, 0.12, 'triangle'); break;
    case 'balanco': deslizar(330, 420, t, 0.4, 0.035); break;
    default: break;
  }
}

// Nota que escorrega de uma altura a outra (pulo, boia, escorregão)
function deslizar(de, ate, inicio, dur, volume, tipo = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(de, inicio); o.frequency.exponentialRampToValueAtTime(ate, inicio + dur);
  g.gain.setValueAtTime(0.0001, inicio); g.gain.exponentialRampToValueAtTime(volume, inicio + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur + 0.05);
  o.connect(g); g.connect(ganhoEfeitos); o.start(inicio); o.stop(inicio + dur + 0.08);
}
// Chiado filtrado (água, chute)
function chiado(inicio, dur, de, ate, volume) {
  const src = ruido(dur), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(de, inicio); f.frequency.exponentialRampToValueAtTime(ate, inicio + dur);
  g.gain.setValueAtTime(volume, inicio); g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
  src.connect(f); f.connect(g); g.connect(ganhoEfeitos); src.start(inicio);
}

// ---------- Música de fundo gerada (calimba suave, pentatônica) ----------
let musicaTimer = null;
let proximoTempo = 0;
let passo = 0;
const ACORDES = [
  ['C4', 'E4', 'G4'], ['A4', 'C5', 'E5'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'],
];
const ESCALA = ['C5', 'D5', 'E5', 'G5', 'A5'];
let semente = 7;
const aleatorioMusica = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

function calimba(freq, t, vol) {
  nota(freq, t, 1.4, { volume: vol, destino: ganhoMusica, harmonicos: [[2.01, 0.22], [4.2, 0.05]] });
}

export function iniciarMusica() {
  if (!ctx || musicaTimer) return;
  proximoTempo = ctx.currentTime + 0.2;
  const colcheia = 60 / 76 / 2;
  musicaTimer = setInterval(() => {
    if (proximoTempo < ctx.currentTime - 1) proximoTempo = ctx.currentTime + 0.2;   // voltou de uma pausa: não toca tudo de uma vez
    while (proximoTempo < ctx.currentTime + 0.4) {
      const compasso = Math.floor(passo / 8) % 8;
      const acorde = ACORDES[Math.floor(compasso / 2)];
      const posicao = passo % 8;
      if (posicao === 0) nota(NOTAS[acorde[0]] / 2, proximoTempo, 2.2, { tipo: 'triangle', volume: 0.09, destino: ganhoMusica });
      if (posicao % 2 === 0 && aleatorioMusica() > 0.25) {
        const n = posicao === 0 ? acorde[2] : ESCALA[Math.floor(aleatorioMusica() * ESCALA.length)];
        calimba(NOTAS[n], proximoTempo, posicao === 0 ? 0.11 : 0.08);
      } else if (aleatorioMusica() > 0.8) {
        calimba(NOTAS[acorde[1]], proximoTempo, 0.05);
      }
      proximoTempo += colcheia;
      passo++;
    }
  }, 100);
}

export function pararMusica() {
  clearInterval(musicaTimer);
  musicaTimer = null;
}

// ---------- Sons das atividades de música (sintetizados no aparelho) ----------
const SEMITOM = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 };
const frequencia = nome => { const m = nome.match(/^([A-G]#?)(\d)$/); return 440 * Math.pow(2, (SEMITOM[m[1]] + (m[2] - 4) * 12) / 12); };
let somTocando = null;

function ruido(dur) {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  return src;
}

function tocarNota(inst, f, t, dur, vol, saida) {
  const g = ctx.createGain(); g.connect(saida);
  const env = (ataque, sustenta, solta) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.setValueAtTime(vol, t + Math.max(ataque, sustenta));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sustenta + solta);
  };
  if (inst === 'tambor' || inst === 'atabaque') {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(inst === 'tambor' ? 150 : 220, t); o.frequency.exponentialRampToValueAtTime(inst === 'tambor' ? 55 : 110, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g); o.start(t); o.stop(t + 0.45);
    const r = ruido(0.08); const fr = ctx.createBiquadFilter(); fr.type = 'lowpass'; fr.frequency.value = 1200; const gr = ctx.createGain(); gr.gain.value = vol * 0.4;
    r.connect(fr); fr.connect(gr); gr.connect(saida); r.start(t);
    return;
  }
  if (inst === 'palma') {
    const r = ruido(0.15); const fr = ctx.createBiquadFilter(); fr.type = 'bandpass'; fr.frequency.value = 1500; fr.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    r.connect(fr); fr.connect(g); r.start(t);
    return;
  }
  const harm = { piano: [[1, 1], [2, 0.35], [3, 0.12]], flauta: [[1, 1], [2, 0.08]], sino: [[1, 1], [2.76, 0.3], [5.4, 0.1]], violino: [[1, 1], [2, 0.5], [3, 0.33], [4, 0.2]] }[inst] || [[1, 1], [2, 0.3]];
  if (inst === 'sino') env(0.005, 0.01, Math.max(1.2, dur));
  else if (inst === 'flauta' || inst === 'violino') env(0.06, dur * 0.85, 0.15);
  else env(0.01, dur * 0.4, Math.max(0.3, dur * 0.8));
  for (const [mult, a] of harm) {
    const o = ctx.createOscillator(); o.type = inst === 'violino' ? 'sawtooth' : 'sine';
    o.frequency.value = f * mult;
    const ga = ctx.createGain(); ga.gain.value = a / harm.length;
    if (inst === 'flauta') { const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.4); }
    o.connect(ga); ga.connect(g); o.start(t); o.stop(t + dur + 1.6);
  }
}

/** Toca um som de atividade: { notas: [[nota|null, tempos]], inst, bpm, vol }. */
export function tocarSom(s, botao = null) {
  if (!ctx || window.__testeSemVoz) { geracao++; return Promise.resolve('fim'); }
  parar();
  const saida = ctx.createGain(); saida.gain.value = 1; saida.connect(ganhoEfeitos);
  const seg = 60 / (s.bpm || 100);
  let t = ctx.currentTime + 0.08;
  const inicio = t;
  for (const [nota, tempos] of s.notas) {
    const dur = tempos * seg;
    if (nota) tocarNota(s.inst || 'piano', frequencia(nota), t, dur, (s.vol ?? 0.8) * 0.5, saida);
    t += dur;
  }
  duck(true);
  if (botao) botao.classList.add('tocando');
  return new Promise(resolve => {
    const fim = resultado => { if (somTocando && somTocando.saida === saida) somTocando = null; if (botao) botao.classList.remove('tocando'); duck(false); resolve(resultado); };
    const id = setTimeout(() => fim('fim'), (t - inicio) * 1000 + 450);
    somTocando = { saida, id, fim };
  });
}
export function pararSom() {
  if (!somTocando) return;
  const { saida, id, fim } = somTocando;
  clearTimeout(id);
  try { saida.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => saida.disconnect(), 200); } catch { /* já parado */ }
  fim('interrompido');
}
/** Uma batida curta (usada quando a criança toca no tambor). */
export function batida(inst = 'tambor') { if (ctx) tocarNota(inst, 0, ctx.currentTime + 0.005, 0.2, 0.45, ganhoEfeitos); }
