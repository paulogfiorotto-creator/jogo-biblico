// Áudio do jogo: narração pré-gravada, voz de reserva do aparelho,
// música suave gerada no próprio navegador e efeitos curtos.
import { registrarVozReserva } from './estado.js';

const BASE_AUDIO = './audio';

let ctx = null;
let ganhoMestre, ganhoVoz, ganhoMusica, ganhoEfeitos, ganhoDucking;
let manifesto = { falas: {} };
let vozAtual = null;
const cacheBuffers = new Map();     // url -> Promise<AudioBuffer>
let fonteAtual = null;
let resolverAtual = null;
let ultimaFala = null;
let falando = false;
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

// Precisa ser chamado dentro de um toque (exigência do iOS e do Android).
export async function desbloquear() {
  if (!ctx) {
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
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { ctx.suspend(); parar(); } else ctx.resume();
    });
    // Ligação, alarme ou outro aplicativo podem calar o jogo: o próximo toque na tela religa o som
    for (const t of ['pointerdown', 'pointerup']) document.addEventListener(t, religar, { capture: true, passive: true });
  }
  if (ctx.state !== 'running') {
    try { await ctx.resume(); } catch { /* segue */ }
  }
  // Toca um silêncio curto: destrava o áudio no Safari antigo.
  const b = ctx.createBuffer(1, 1, 22050);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  return true;
}

function religar() { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => { /* tenta no próximo toque */ }); }

// Pacotes de narração: um arquivo por região com todas as falas em sequência.
// É baixado uma vez (e guardado para uso offline); cada fala é um trecho dele.
const pacotes = new Map();   // "voz/pacote" -> Promise<ArrayBuffer>
const pacotesDesejados = new Set(['pomar']);

/** Pede o pacote de narração de uma ilha (baixa em segundo plano, se ainda não tiver). */
export function prepararPacote(nome) {
  pacotesDesejados.add(nome);
  if (vozAtual && manifesto.pacotes && manifesto.pacotes[nome]) return baixarPacote(vozAtual, nome).catch(() => {});
  return Promise.resolve();
}

export async function carregarNarrador(voz) {
  if (vozAtual !== voz) cacheBuffers.clear();
  vozAtual = voz;
  try {
    const resp = await fetch(`${BASE_AUDIO}/${voz}/manifesto.json`, { cache: 'no-cache' });
    if (!resp.ok) throw new Error(resp.status);
    manifesto = await resp.json();
    // Só o pacote da ilha inicial é baixado agora; os das outras ilhas, quando a criança chega lá.
    for (const nome of [...pacotesDesejados]) if ((manifesto.pacotes || {})[nome]) baixarPacote(voz, nome);
  } catch (erro) {
    console.warn('Manifesto de narração indisponível; usaremos a voz do aparelho.', erro);
    manifesto = { falas: {} };
  }
}

function baixarPacote(voz, nome) {
  const chave = `${voz}/${nome}`;
  if (!pacotes.has(chave)) {
    const info = manifesto.pacotes[nome];
    const p = fetch(`${BASE_AUDIO}/${voz}/${info.arquivo}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    p.catch(() => pacotes.delete(chave));
    pacotes.set(chave, p);
  }
  return pacotes.get(chave);
}

// Aguarda (com limite de tempo) o pacote principal: a primeira fala sai com a voz certa
export function aguardarPacotes(limiteMs = 8000) {
  const lista = [...pacotes.values()];
  if (!lista.length) return Promise.resolve();
  return Promise.race([Promise.allSettled(lista), new Promise(r => setTimeout(r, limiteMs))]);
}

export const narradorAtual = () => vozAtual;
export const temGravacao = texto => !!manifesto.falas[normalizarTexto(texto)];
export const infoNarrador = () => manifesto;
export const reservaEmUso = () => usandoReserva;

// Referência da fala: arquivo próprio (texto) ou trecho de pacote ([pacote, início, tamanho])
function urlDe(texto) {
  const ref = manifesto.falas[normalizarTexto(texto)];
  if (!ref) return null;
  return Array.isArray(ref) ? { voz: vozAtual, pacote: ref[0], inicio: ref[1], tamanho: ref[2] } : `${BASE_AUDIO}/${vozAtual}/${ref}`;
}

const decodificar = dados => new Promise((ok, falha) => ctx.decodeAudioData(dados, ok, falha));

function buffer(ref) {
  const chave = typeof ref === 'string' ? ref : `${ref.voz}/${ref.pacote}@${ref.inicio}`;
  if (!cacheBuffers.has(chave)) {
    const p = typeof ref === 'string'
      ? fetch(ref).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decodificar)
      : baixarPacote(ref.voz, ref.pacote).then(ab => decodificar(ab.slice(ref.inicio, ref.inicio + ref.tamanho)));
    p.catch(() => cacheBuffers.delete(chave));
    cacheBuffers.set(chave, p);
  }
  return cacheBuffers.get(chave);
}

// Carrega antecipadamente as falas de uma atividade (resposta rápida ao toque).
export function preCarregar(textos) {
  if (!ctx) return;
  for (const t of textos) {
    const url = t && urlDe(t);
    if (url) buffer(url).catch(() => {});
  }
}

export function aoMudarFala(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); }
function avisar() { for (const fn of ouvintes) fn(falando); }

function duck(ativo) {
  if (!ctx) return;
  ganhoDucking.gain.setTargetAtTime(ativo ? 0.22 : 1, ctx.currentTime, ativo ? 0.08 : 0.5);
}

/**
 * Fala um texto. Interrompe a fala anterior (nunca há falas sobrepostas).
 * Resolve com 'fim' ou 'interrompido'. Cada fala recebe um número de geração:
 * se outra fala começar enquanto o áudio ainda carrega, a antiga é descartada.
 */
let geracao = 0;
export async function falar(texto, { legenda = texto, quem = null, guardar = true } = {}) {
  if (!texto) return 'fim';
  if (window.__testeSemVoz) { if (guardar) ultimaFala = { texto, legenda, quem }; window.__falasTeste?.push(texto); return 'fim'; }
  parar();
  const minha = ++geracao;
  if (guardar) ultimaFala = { texto, legenda, quem };
  if (preferencias.legendas) aoLegendar(legenda, quem);
  falando = true; avisar();
  const url = ctx ? urlDe(texto) : null;
  let resultado;
  if (url) {
    usandoReserva = false;
    resultado = await tocarGravacao(url, minha).catch(() => (minha === geracao ? falarReserva(texto, minha) : 'interrompido'));
  } else {
    resultado = await falarReserva(texto, minha);
  }
  if (minha === geracao && resultado !== 'interrompido') { falando = false; avisar(); if (preferencias.legendas) aoLegendar(null); }
  return resultado;
}

// Nenhuma fala pode prender o jogo: se a gravação demora a baixar, entra a voz do aparelho;
// se o som foi interrompido no meio, a fala termina pelo relógio.
const ESPERA_GRAVACAO = 7000;
const demorou = ms => new Promise((_, falha) => setTimeout(() => falha(new Error('a gravação demorou')), ms));

function tocarGravacao(url, minha) {
  return Promise.race([buffer(url), demorou(ESPERA_GRAVACAO)]).then(buf => new Promise(resolve => {
    if (minha !== geracao) return resolve('interrompido');
    const fonte = ctx.createBufferSource();
    fonte.buffer = buf;
    fonte.connect(ganhoVoz);
    duck(true);
    fonteAtual = fonte;
    resolverAtual = resolve;
    const limite = setTimeout(() => { fonte.onended = null; try { fonte.stop(); } catch { /* não chegou a tocar */ } terminar(); }, buf.duration * 1000 + 1500);
    const terminar = () => {
      clearTimeout(limite);
      if (fonteAtual === fonte) { fonteAtual = null; resolverAtual = null; duck(false); }
      resolve(minha === geracao ? 'fim' : 'interrompido');
    };
    fonte.onended = terminar;
    religar();
    fonte.start();
  }));
}

// Alternativa de emergência: voz do aparelho. Registrada para o responsável.
function falarReserva(texto, minha) {
  return new Promise(resolve => {
    if (minha !== geracao) return resolve('interrompido');
    const sintese = window.speechSynthesis;
    if (!sintese || preferencias.volumeVoz === 0) {
      setTimeout(() => resolve(minha === geracao ? 'fim' : 'interrompido'), Math.min(4000, 400 + texto.length * 55));
      return;
    }
    usandoReserva = true;
    registrarVozReserva();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = 'pt-BR';
    const vozes = sintese.getVoices();
    fala.voice = vozes.find(v => v.lang === 'pt-BR') || vozes.find(v => v.lang && v.lang.startsWith('pt')) || null;
    fala.rate = 0.95;
    fala.volume = preferencias.volumeVoz;
    resolverAtual = resolve;
    duck(true);
    // Alguns aparelhos não avisam o fim da fala: um limite de tempo evita travar a atividade
    const limite = setTimeout(() => terminar(), 2500 + texto.length * 120);
    const terminar = () => { clearTimeout(limite); if (resolverAtual === resolve) { resolverAtual = null; duck(false); } resolve(minha === geracao ? 'fim' : 'interrompido'); };
    fala.onend = fala.onerror = terminar;
    sintese.speak(fala);
  });
}

export function parar() {
  geracao++;
  if (fonteAtual) { try { fonteAtual.onended = null; fonteAtual.stop(); } catch { /* já parou */ } fonteAtual = null; }
  if (window.speechSynthesis && window.speechSynthesis.speaking) window.speechSynthesis.cancel();
  if (resolverAtual) { const r = resolverAtual; resolverAtual = null; r('interrompido'); }
  if (falando) { falando = false; avisar(); duck(false); aoLegendar(null); }
}

export const estaFalando = () => falando;
/** Espera a fala atual terminar (no máximo `limite` ms), para não cortar uma frase com outra. */
export async function esperarSilencio(limite = 6000) { const fim = Date.now() + limite; while (falando && Date.now() < fim) await new Promise(r => setTimeout(r, 120)); }
export function repetirUltima() { if (ultimaFala) return falar(ultimaFala.texto, { legenda: ultimaFala.legenda, quem: ultimaFala.quem }); return Promise.resolve('fim'); }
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
  if (!ctx || window.__testeSemVoz) return Promise.resolve();
  pararSom();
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
    const fim = () => { if (somTocando && somTocando.saida === saida) somTocando = null; if (botao) botao.classList.remove('tocando'); duck(false); resolve(); };
    const id = setTimeout(fim, (t - inicio) * 1000 + 450);
    somTocando = { saida, id, fim };
  });
}
export function pararSom() {
  if (!somTocando) return;
  const { saida, id, fim } = somTocando;
  clearTimeout(id);
  try { saida.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => saida.disconnect(), 200); } catch { /* já parado */ }
  fim();
}
/** Uma batida curta (usada quando a criança toca no tambor). */
export function batida(inst = 'tambor') { if (ctx) tocarNota(inst, 0, ctx.currentTime + 0.005, 0.2, 0.45, ganhoEfeitos); }
