// Objetos da ilha desenhados em código (árvores, casa, cais, placas…).
// Cada objeto é pintado uma vez numa tela própria (sprite) e reutilizado.
// Âncora = ponto da base no chão; usado para a ordenação de profundidade.
import { PALETA as P, comAlfa, tom, mesclar } from './paleta.js';
import { criarAleatorio } from '../util.js';
import { CAIXAS_MARCOS, FISICA_MARCOS, DESENHOS_MARCOS } from './marcos.js';

let ESCALA = 2;
export function definirEscalaSprites(e) { ESCALA = e; cache.clear(); }
const cache = new Map();

// Imagens pintadas (PNG/WebP) podem substituir um objeto desenhado em código:
// basta listá-las em conteudo/recursos-visuais.json com "substitui": "tipo" ou "tipo:variante".
// A imagem ocupa a mesma caixa do objeto, com a mesma âncora (base no chão).
const substitutos = new Map();
export function registrarImagem(chave, imagem) { substitutos.set(chave, imagem); cache.clear(); }

// Tamanho (caixa local) de cada tipo: [esq, topo, largura, altura]
export const CAIXAS = {
  laranjeira: [-104, -212, 208, 228], mangueira: [-118, -232, 236, 248], cajueiro: [-112, -212, 236, 228],
  arvore: [-116, -252, 232, 268], ipe: [-128, -262, 256, 282], bananeira: [-92, -190, 184, 204],
  coqueiro: [-130, -276, 260, 292], arbusto: [-60, -76, 120, 88], casa: [-118, -232, 280, 250],
  'banco-historias': [-78, -106, 178, 122], bancada: [-80, -104, 160, 118], cesta: [-30, -46, 60, 54],
  caixote: [-28, -44, 56, 50], ponte: [-80, -76, 160, 152], cavalete: [-50, -56, 100, 64],
  placa: [-44, -96, 88, 104], 'placa-direcao': [-52, -104, 104, 112], bola: [-14, -26, 28, 30], barco: [-84, -84, 176, 116], 'barco-tras': [-84, -84, 176, 116], 'barco-frente': [-84, -84, 176, 116],
  galho: [-40, -66, 88, 76], amoreira: [-66, -84, 132, 96], cestinha: [-22, -34, 44, 42],
  barraca: [-98, -186, 196, 204],
  banco: [-52, -48, 104, 54], fonte: [-66, -106, 132, 124], canteiro: [-54, -60, 108, 66], balanco: [-72, -116, 144, 124],
  lampiao: [-22, -132, 44, 138], horta: [-74, -48, 148, 54], catavento: [-26, -104, 52, 108], poco: [-44, -102, 88, 110],
  telescopio: [-32, -90, 64, 94], quadro: [-40, -112, 80, 118],
  ...CAIXAS_MARCOS,
  // Ilhas vistas do mar: imagens feitas por ferramentas/miniaturas.mjs a partir das próprias ilhas
  ...Object.fromEntries(['pomar', 'escola', 'horizontes', 'descobertas', 'artes'].map(i => [`mini-${i}`, [-360, -620, 720, 710]])),
};

// Colisores e sombras por tipo (coordenadas relativas à âncora)
export function fisicaDoObjeto(tipo, escalaObj = 1) {
  const s = escalaObj;
  if (FISICA_MARCOS[tipo]) return FISICA_MARCOS[tipo];
  switch (tipo) {
    case 'laranjeira': case 'cajueiro': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 17 * s }, sombra: { dx: 22, dy: 2, rx: 70 * s, ry: 26 * s } };
    case 'mangueira': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 24, dy: 2, rx: 82 * s, ry: 30 * s } };
    case 'arvore': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 24, dy: 2, rx: 82 * s, ry: 30 * s } };
    case 'ipe': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 26, dy: 4, rx: 92 * s, ry: 32 * s } };
    case 'bananeira': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 14 * s }, sombra: { dx: 18, dy: 2, rx: 50 * s, ry: 20 * s } };
    case 'coqueiro': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 12 * s }, sombra: { dx: 34, dy: 4, rx: 56 * s, ry: 18 * s } };
    case 'arbusto': return { colisor: { forma: 'circulo', dx: 0, dy: -8, r: 24 * s }, sombra: { dx: 10, dy: 2, rx: 46 * s, ry: 16 * s } };
    case 'amoreira': return { colisor: { forma: 'circulo', dx: 0, dy: -10, r: 27 * s }, sombra: { dx: 10, dy: 2, rx: 54 * s, ry: 18 * s } };
    case 'galho': return { colisor: { forma: 'retangulo', dx: -14, dy: -36, l: 36, a: 34 }, sombra: { dx: 8, dy: -10, rx: 34, ry: 18 } };
    case 'casa': return { colisor: { forma: 'retangulo', dx: -100, dy: -78, l: 236, a: 76 }, sombra: { dx: 40, dy: -10, rx: 160, ry: 52 } };
    case 'banco-historias': return { colisor: { forma: 'retangulo', dx: -70, dy: -26, l: 140, a: 24 }, sombra: { dx: 10, dy: 0, rx: 80, ry: 20 } };
    case 'bancada': return { colisor: { forma: 'retangulo', dx: -72, dy: -30, l: 144, a: 28 }, sombra: { dx: 12, dy: 0, rx: 82, ry: 22 } };
    case 'cesta': return { colisor: { forma: 'circulo', dx: 0, dy: -6, r: 18 }, sombra: { dx: 4, dy: 0, rx: 28, ry: 9 } };
    case 'caixote': return { colisor: { forma: 'circulo', dx: 0, dy: -6, r: 18 }, sombra: { dx: 5, dy: 0, rx: 28, ry: 9 } };
    case 'cavalete': return { colisor: { forma: 'retangulo', dx: -50, dy: -16, l: 100, a: 16 }, sombra: { dx: 6, dy: 0, rx: 48, ry: 10 } };
    case 'placa': case 'placa-direcao': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 8 }, sombra: { dx: 12, dy: 0, rx: 30, ry: 8 } };
    case 'bola': return { colisor: null, sombra: { dx: 3, dy: 0, rx: 13, ry: 5 } };
    case 'banco': return { colisor: { forma: 'retangulo', dx: -44, dy: -16, l: 88, a: 14 }, sombra: { dx: 6, dy: 0, rx: 52, ry: 12 } };
    case 'fonte': return { colisor: { forma: 'circulo', dx: 0, dy: -14, r: 50 }, sombra: { dx: 8, dy: 2, rx: 66, ry: 20 } };
    case 'canteiro': return { colisor: { forma: 'retangulo', dx: -46, dy: -18, l: 92, a: 16 }, sombra: { dx: 6, dy: 0, rx: 52, ry: 12 } };
    case 'balanco': return { colisor: { forma: 'retangulo', dx: -58, dy: -14, l: 116, a: 12 }, sombra: { dx: 10, dy: 0, rx: 64, ry: 14 } };
    case 'lampiao': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 7 }, sombra: { dx: 14, dy: 0, rx: 16, ry: 5 } };
    case 'horta': return { colisor: { forma: 'retangulo', dx: -66, dy: -22, l: 132, a: 20 }, sombra: null };
    case 'catavento': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 6 }, sombra: { dx: 12, dy: 0, rx: 14, ry: 4 } };
    case 'poco': return { colisor: { forma: 'circulo', dx: 0, dy: -12, r: 30 }, sombra: { dx: 8, dy: 2, rx: 40, ry: 12 } };
    case 'telescopio': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 16 }, sombra: { dx: 8, dy: 0, rx: 26, ry: 7 } };
    case 'quadro': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 16 }, sombra: { dx: 8, dy: 0, rx: 24, ry: 7 } };
    case 'barraca': return { colisor: { forma: 'retangulo', dx: -80, dy: -34, l: 160, a: 32 }, sombra: { dx: 16, dy: 0, rx: 96, ry: 24 } };
    default: return { colisor: null, sombra: null };
  }
}

/** Retorna { tela, ex, ey } — a tela do sprite e o deslocamento da âncora. */
export function sprite(tipo, variante = 0) {
  const chave = `${tipo}:${variante}`;
  if (cache.has(chave)) return cache.get(chave);
  const caixa = CAIXAS[tipo];
  const tela = document.createElement('canvas');
  tela.width = Math.ceil(caixa[2] * ESCALA);
  tela.height = Math.ceil(caixa[3] * ESCALA);
  const ctx = tela.getContext('2d');
  ctx.scale(ESCALA, ESCALA);
  ctx.translate(-caixa[0], -caixa[1]);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rnd = criarAleatorio(1000 + variante * 97 + tipo.length * 13);
  const imagem = substitutos.get(`${tipo}:${variante}`) || substitutos.get(tipo);
  if (imagem) ctx.drawImage(imagem, caixa[0], caixa[1], caixa[2], caixa[3]);
  else DESENHOS[tipo](ctx, rnd, variante);
  const s = { tela, ex: caixa[0], ey: caixa[1], l: caixa[2], a: caixa[3] };
  cache.set(chave, s);
  return s;
}

// Cópia da figura já no tamanho exato da tela: desenhar sem redimensionar é mais leve e mais nítido
const copias = new Map();
let escalaDasCopias = 0;
function noTamanhoDaTela(tipo, variante, escala, tela) {
  if (escalaDasCopias !== tela) { copias.clear(); escalaDasCopias = tela; }
  const chave = `${tipo}:${variante}:${escala}`;
  if (copias.has(chave)) return copias.get(chave);
  const s = sprite(tipo, variante), k = escala * tela;
  if (k >= ESCALA) { copias.set(chave, s); return s; }
  const c = document.createElement('canvas');
  c.width = Math.ceil(s.l * k); c.height = Math.ceil(s.a * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.tela, 0, 0, s.l * k, s.a * k);
  const nova = { ...s, tela: c, l: c.width / k, a: c.height / k };
  copias.set(chave, nova);
  return nova;
}

export function desenharSprite(ctx, tipo, variante, x, y, opcoes = {}) {
  if (tipo.startsWith('mini-')) {
    const img = substitutos.get(tipo), [ex, ey, l, a] = CAIXAS[tipo];
    if (img) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, x + ex, y + ey, l, a); }
    return;
  }
  const s = opcoes.tela ? noTamanhoDaTela(tipo, variante, opcoes.escala || 1, opcoes.tela) : sprite(tipo, variante);
  const { escala = 1, balanco = 0 } = opcoes;
  if (balanco) {
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, 0, balanco, 1, 0, 0);
    ctx.drawImage(s.tela, s.ex * escala, s.ey * escala, s.l * escala, s.a * escala);
    ctx.restore();
  } else {
    ctx.drawImage(s.tela, x + s.ex * escala, y + s.ey * escala, s.l * escala, s.a * escala);
  }
}

// ---------------------------------------------------------------------------
// Elementos de pintura reutilizáveis

function tronco(ctx, x, base, altura, lb, lt, inclina = 0, cor = P.madeira) {
  const g = ctx.createLinearGradient(x - lb * 0.8, 0, x + lb * 0.8, 0);
  g.addColorStop(0, tom(cor, 0.3)); g.addColorStop(0.42, cor); g.addColorStop(1, tom(cor, -0.42));
  const contorno = () => {
    ctx.beginPath();
    ctx.moveTo(x - lb * 1.05, base + 2);
    ctx.quadraticCurveTo(x - lb * 0.5, base - 5, x - lt / 2 + inclina * 0.5, base - altura * 0.5);
    ctx.quadraticCurveTo(x - lt / 2 + inclina * 0.8, base - altura * 0.8, x - lt / 2 + inclina, base - altura);
    ctx.lineTo(x + lt / 2 + inclina, base - altura);
    ctx.quadraticCurveTo(x + lt / 2 + inclina * 0.8, base - altura * 0.8, x + lt / 2 + inclina * 0.5, base - altura * 0.5);
    ctx.quadraticCurveTo(x + lb * 0.5, base - 5, x + lb * 1.1, base + 2);
    ctx.quadraticCurveTo(x + lb * 0.5, base + 1, x + lb * 0.25, base + 5);
    ctx.quadraticCurveTo(x, base + 1, x - lb * 0.3, base + 5);
    ctx.quadraticCurveTo(x - lb * 0.5, base + 1, x - lb * 1.05, base + 2);
  };
  ctx.fillStyle = g; contorno(); ctx.fill();
  // casca: riscos escuros e um fio de luz à esquerda
  ctx.save(); contorno(); ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const yy = base - altura * (0.1 + i * 0.16), dx = (i % 2 ? 0.16 : -0.1) * lt;
    ctx.strokeStyle = 'rgba(74, 42, 20, 0.42)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + dx + inclina * 0.4, yy); ctx.quadraticCurveTo(x + dx + 3, yy - altura * 0.05, x + dx + 1 + inclina * 0.5, yy - altura * 0.11); ctx.stroke();
  }
  // sombra da copa sobre o tronco
  const gs = ctx.createLinearGradient(0, base - altura, 0, base - altura * 0.45);
  gs.addColorStop(0, 'rgba(50, 40, 20, .5)'); gs.addColorStop(1, 'rgba(50, 40, 20, 0)');
  ctx.fillStyle = gs; ctx.fillRect(x - lb * 2, base - altura - 2, lb * 4, altura);
  ctx.restore();
}

// Folhinha pontuda
function folhinha(ctx, x, y, c, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-c, 0); ctx.quadraticCurveTo(0, -c * 0.62, c, 0); ctx.quadraticCurveTo(0, c * 0.62, -c, 0); ctx.fill();
  ctx.restore();
}

// Copa em pompons: cada um tem luz própria (alto à esquerda) e sombra embaixo.
// Os de trás são pintados primeiro; a borda ganha folhas soltas para não parecer círculo.
function copa(ctx, rnd, cx, cy, rx, ry, c) {
  const m = Math.min(rx, ry), pompons = [];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2 + rnd.entre(-0.12, 0.12) + 0.2;
    pompons.push([cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.6, m * rnd.entre(0.44, 0.54)]);
  }
  for (const [dx, dy, r] of [[-0.24, -0.26, 0.56], [0.26, -0.16, 0.52], [-0.06, 0.2, 0.56], [0.04, -0.5, 0.42]]) pompons.push([cx + rx * dx + rnd.entre(-4, 4), cy + ry * dy + rnd.entre(-3, 3), m * r]);
  pompons.sort((p, q) => (p[1] + p[2] * 0.4) - (q[1] + q[2] * 0.4));
  // silhueta escura com folhas na borda
  ctx.fillStyle = c.funda;
  ctx.beginPath();
  for (const [x, y, r] of pompons) { ctx.moveTo(x + r * 1.04 + 1, y + 3); ctx.arc(x + 1, y + 3, r * 1.05, 0, Math.PI * 2); }
  ctx.fill();
  for (const [x, y, r] of pompons) for (let k = 0; k < 9; k++) {
    const a = rnd.entre(0, Math.PI * 2);
    ctx.fillStyle = k % 3 ? c.funda : c.sombra;
    folhinha(ctx, x + Math.cos(a) * r * 1.02, y + 2 + Math.sin(a) * r * 1.02, rnd.entre(5, 8.5), a + rnd.entre(-0.5, 0.5));
  }
  // pompons com volume
  for (const [x, y, r] of pompons) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.1, x - r * 0.08, y - r * 0.1, r * 1.12);
    g.addColorStop(0, c.clara); g.addColorStop(0.45, mesclar(c.clara, c.media, 0.6)); g.addColorStop(0.8, c.media); g.addColorStop(1, mesclar(c.media, c.sombra, 0.75));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    // franja de folhas na parte iluminada: quebra o contorno redondo do pompom
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI * (0.12 + 0.86 * k / 7) + rnd.entre(-0.1, 0.1);
      ctx.fillStyle = k > 3 ? mesclar(c.clara, c.brilho, 0.35) : c.clara;
      folhinha(ctx, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, rnd.entre(4.5, 7), a + 1.2 + rnd.entre(-0.4, 0.4));
    }
    for (let k = 0; k < 16; k++) {
      const a = rnd.entre(0, Math.PI * 2), d = Math.sqrt(rnd.proximo()) * 0.9, px = x + Math.cos(a) * r * d, py = y + Math.sin(a) * r * d;
      const luz = (px - x + py - y) / r;
      ctx.globalAlpha = 0.55; ctx.fillStyle = luz < -0.25 ? c.brilho : luz > 0.45 ? c.funda : (k % 2 ? c.clara : c.sombra);
      folhinha(ctx, px, py, rnd.entre(3.4, 6.2), rnd.entre(-1.2, 0.4));
    }
    ctx.globalAlpha = 1;
  }
  // luz geral da copa (alto à esquerda claro, base à direita na sombra): junta os pompons numa massa só
  ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  const gl = ctx.createLinearGradient(cx - rx * 0.7, cy - ry * 0.9, cx + rx * 0.6, cy + ry);
  gl.addColorStop(0, 'rgba(255, 250, 190, .30)'); gl.addColorStop(0.4, 'rgba(255, 250, 190, 0)'); gl.addColorStop(0.62, comAlfa(c.funda, 0)); gl.addColorStop(1, comAlfa(c.funda, 0.62));
  ctx.fillStyle = gl; ctx.fillRect(cx - rx * 1.3, cy - ry * 1.4, rx * 2.6, ry * 2.5);
  ctx.restore();
  return pompons;
}

const CORES_COPA = {
  laranjeira: { funda: '#2a7040', sombra: '#378a49', media: '#51a955', clara: '#7fcb60', brilho: '#bdec7e' },
  mangueira: { funda: '#22643d', sombra: '#2f7d49', media: '#449a52', clara: '#6dbd5c', brilho: '#aee276' },
  cajueiro: { funda: '#3b7436', sombra: '#4f9042', media: '#70b04e', clara: '#9bd05f', brilho: '#d0f088' },
  arvore: { funda: '#256b45', sombra: '#33854d', media: '#4aa356', clara: '#78c660', brilho: '#b8e97d' },
  ipe: { funda: '#cf8a1e', sombra: '#e6a42a', media: '#f8c437', clara: '#ffdc5c', brilho: '#fff4b0' },
  arbusto: { funda: '#2f7443', sombra: '#40904b', media: '#5fb055', clara: '#8dd165', brilho: '#c8f08a' },
};

function fruta(ctx, x, y, tipo, s = 1) {
  if (tipo === 'laranja') {
    const g = ctx.createRadialGradient(x - 2 * s, y - 2 * s, 0.5, x, y, 6 * s);
    g.addColorStop(0, P.laranjaClara); g.addColorStop(0.7, P.laranja); g.addColorStop(1, P.laranjaSombra);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 5.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f7d45'; ctx.beginPath(); ctx.ellipse(x + 2 * s, y - 5.5 * s, 3 * s, 1.4 * s, -0.5, 0, Math.PI * 2); ctx.fill();
  } else if (tipo === 'manga') {
    const g = ctx.createRadialGradient(x - 2 * s, y - 2 * s, 0.5, x, y, 8 * s);
    g.addColorStop(0, '#fbe08a'); g.addColorStop(0.55, P.manga); g.addColorStop(1, P.mangaRubor);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 5 * s, 7 * s, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5e3c25'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x - 1 * s, y - 6.5 * s); ctx.lineTo(x - 2 * s, y - 10 * s); ctx.stroke();
  } else if (tipo === 'caju') {
    ctx.fillStyle = P.caju; ctx.beginPath(); ctx.ellipse(x, y, 5 * s, 6.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.cajuClaro; ctx.beginPath(); ctx.ellipse(x - 1.6 * s, y - 2 * s, 2 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9a7a52'; ctx.beginPath(); ctx.ellipse(x + 0.5 * s, y + 7.5 * s, 3 * s, 2.2 * s, 0.4, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------------------
/** Bola colorida (gira ao rolar). */
export function desenharBola(ctx, x, y, r, giro = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.rotate(giro);
  ['#ff6f61', '#fff8ec', '#ffd257', '#fff8ec', '#3fa9e0', '#fff8ec'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * Math.PI / 3, (i + 1) * Math.PI / 3 + 0.02); ctx.closePath(); ctx.fill(); });
  ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, 7); ctx.fill();
  ctx.restore();
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,30,50,.34)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(70, 40, 50, .55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

/** Amora madura (gominhos roxos com cabinho). */
export function desenharAmora(ctx, x, y, e = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.fillStyle = '#3f1c4f'; ctx.beginPath(); ctx.ellipse(0, 0, 6.2, 7.4, 0, 0, 7); ctx.fill();
  for (const [a, b] of [[-3, -3.6], [1, -4.6], [3.8, -1.6], [-4, 0.4], [0, -0.6], [3, 2.6], [-2, 3.6], [0.8, 5.2]]) { ctx.fillStyle = '#7d3b98'; ctx.beginPath(); ctx.arc(a, b, 2.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,220,255,.75)'; ctx.beginPath(); ctx.arc(a - 0.8, b - 0.9, 0.8, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#6cc05a'; for (const a of [-0.9, 0, 0.9]) { ctx.save(); ctx.translate(0, -6.6); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -2, 1.7, 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
}

/** Peixe de perfil (nada para a direita). tipo 0 a 4; abanar de -1 a 1. */
export const CORES_PEIXE = [['#ff9a3d', '#fff1dc', '#e06a1c'], ['#3fa9e0', '#c9f0ff', '#1f6fb0'], ['#ffd23f', '#fff6cf', '#d99a18'], ['#ff7aa2', '#ffe1ea', '#cf4a78'], ['#62c36b', '#e2f7d6', '#33874a']];
export function desenharPeixe(ctx, tipo, e = 1, abanar = 0) {
  const [cor, barriga, escura] = CORES_PEIXE[tipo % CORES_PEIXE.length];
  ctx.save(); ctx.scale(e, e); ctx.lineJoin = 'round';
  ctx.fillStyle = escura; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-22, -3 + abanar * 5, -27, -11 + abanar * 5); ctx.quadraticCurveTo(-23, abanar * 4, -27, 11 + abanar * 5); ctx.quadraticCurveTo(-22, 3 + abanar * 5, -13, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -9); ctx.quadraticCurveTo(0, -19, 9, -14); ctx.lineTo(8, -8); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -11, 0, 11); g.addColorStop(0, cor); g.addColorStop(0.55, cor); g.addColorStop(1, barriga);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.bezierCurveTo(-8, -14, 14, -14, 20, 0); ctx.bezierCurveTo(14, 14, -8, 14, -16, 0); ctx.fill();
  ctx.strokeStyle = escura; ctx.lineWidth = 1; ctx.stroke();
  if (tipo % 2 === 0) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; for (const x of [-4, 5]) { ctx.beginPath(); ctx.moveTo(x, -8.6); ctx.quadraticCurveTo(x + 3, 0, x, 8.6); ctx.stroke(); } }
  else { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; for (const [x, y] of [[-6, -3], [0, 1], [-5, 4], [2, -5]]) { ctx.beginPath(); ctx.arc(x, y, 3, -1.2, 1.2); ctx.stroke(); } }
  ctx.fillStyle = escura; ctx.beginPath(); ctx.moveTo(1, 3); ctx.quadraticCurveTo(-5, 8 + abanar * 2, -7, 5 + abanar * 2); ctx.quadraticCurveTo(-4, 2, 1, 3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12.4, -2.8, 3.6, 0, 7); ctx.fill(); ctx.fillStyle = '#2c2030'; ctx.beginPath(); ctx.arc(13.2, -2.6, 2.1, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12.4, -3.6, 0.8, 0, 7); ctx.fill();
  ctx.strokeStyle = escura; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(17, 2.2, 2.4, 0.6, 2.4); ctx.stroke();
  ctx.restore();
}

const DESENHOS = {
  ...DESENHOS_MARCOS,
  laranjeira(ctx, rnd) {
    tronco(ctx, 0, 0, 78, 22, 12, rnd.entre(-4, 4));
    copa(ctx, rnd, 0, -112, 74, 62, CORES_COPA.laranjeira);
    for (let i = 0; i < 14; i++) {
      const a = rnd.entre(0, Math.PI * 2), d = rnd.entre(0.25, 0.85);
      fruta(ctx, Math.cos(a) * 64 * d, -112 + Math.sin(a) * 52 * d, 'laranja', 1);
    }
  },
  mangueira(ctx, rnd) {
    tronco(ctx, 0, 0, 80, 28, 15, rnd.entre(-5, 5));
    copa(ctx, rnd, 0, -122, 88, 70, CORES_COPA.mangueira);
    for (let i = 0; i < 10; i++) {
      const a = rnd.entre(0.2, Math.PI - 0.2), d = rnd.entre(0.35, 0.9);
      fruta(ctx, Math.cos(a) * 76 * d, -116 + Math.sin(a) * 56 * d, 'manga', 1);
    }
  },
  cajueiro(ctx, rnd) {
    tronco(ctx, 0, 0, 72, 24, 13, 8);
    copa(ctx, rnd, 6, -112, 84, 60, CORES_COPA.cajueiro);
    for (let i = 0; i < 9; i++) {
      const a = rnd.entre(0.1, Math.PI - 0.1), d = rnd.entre(0.4, 0.95);
      fruta(ctx, 6 + Math.cos(a) * 70 * d, -110 + Math.sin(a) * 48 * d, 'caju', 1);
    }
  },
  arvore(ctx, rnd) {
    tronco(ctx, 0, 0, 96, 28, 15, rnd.entre(-6, 6));
    copa(ctx, rnd, 0, -134, 86, 78, CORES_COPA.arvore);
  },
  ipe(ctx, rnd) {
    tronco(ctx, 0, 0, 104, 26, 13, 6, '#9a6a44');
    ctx.strokeStyle = '#8a5d3b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(4, -96); ctx.quadraticCurveTo(-30, -130, -54, -142); ctx.moveTo(6, -100); ctx.quadraticCurveTo(40, -132, 60, -146); ctx.stroke();
    copa(ctx, rnd, 0, -152, 98, 70, CORES_COPA.ipe);
    ctx.fillStyle = '#fbe07a';
    for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(rnd.entre(-70, 80), rnd.entre(-4, 12), 2.6, 1.6, rnd.entre(0, 3), 0, Math.PI * 2); ctx.fill(); }
  },
  bananeira(ctx) {
    const g = ctx.createLinearGradient(-10, 0, 10, 0);
    g.addColorStop(0, '#c4d07a'); g.addColorStop(1, '#6d8a45');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-8, -50, -6, -92); ctx.lineTo(6, -92); ctx.quadraticCurveTo(9, -50, 12, 0); ctx.quadraticCurveTo(0, 4, -11, 0); ctx.fill();
    const folha = (ang, comp, cor) => {
      ctx.save(); ctx.translate(0, -92); ctx.rotate(ang);
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.5, -30, comp, -4); ctx.quadraticCurveTo(comp * 0.55, 20, 0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(40, 80, 40, 0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.5, -6, comp, -6); ctx.stroke();
      ctx.restore();
    };
    folha(-2.6, 78, '#2f8449'); folha(-0.5, 80, '#2f8449'); folha(-2.1, 82, '#449f4f'); folha(-1.6, 84, '#4cab53'); folha(-3.2, 68, '#62ba58'); folha(0.2, 66, '#62ba58'); folha(-1.1, 74, '#86d063');
    // cacho de bananas e "coração"
    ctx.fillStyle = '#7a8a3e'; ctx.fillRect(10, -88, 4, 20);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      ctx.fillStyle = j % 2 ? P.banana : '#e9c84a';
      ctx.beginPath(); ctx.ellipse(8 + j * 4, -78 + i * 8, 2.6, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8e3e5e'; ctx.beginPath(); ctx.ellipse(13, -48, 5, 8, 0.1, 0, Math.PI * 2); ctx.fill();
  },
  coqueiro(ctx, rnd, v) {
    const curva = v % 2 ? -1 : 1;
    const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([curva * Math.sin(t * 1.4) * 34, -t * 170]); }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const w = 12 - i * 0.5;
      { const gt = ctx.createLinearGradient(x1 - w, 0, x1 + w, 0); gt.addColorStop(0, i % 2 ? '#d2a066' : '#e0b076'); gt.addColorStop(1, i % 2 ? '#7f5530' : '#8f633a'); ctx.fillStyle = gt; }
      ctx.beginPath(); ctx.moveTo(x1 - w, y1); ctx.lineTo(x2 - w + 1, y2); ctx.lineTo(x2 + w - 1, y2); ctx.lineTo(x1 + w, y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(94, 60, 37, 0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1 - w, y1); ctx.lineTo(x1 + w, y1); ctx.stroke();
    }
    const [tx, ty] = pts[pts.length - 1];
    // Folhas da palmeira: lâmina recortada ao longo de uma curva
    const fronde = (ang, comp, cor, nervura) => {
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang);
      const curva = t => [2 * (1 - t) * t * comp * 0.5 + t * t * comp, 2 * (1 - t) * t * -20 + t * t * 14];
      const cima = [], baixo = [];
      const N = 18;
      for (let k = 0; k <= N; k++) {
        const t = k / N, [x, y] = curva(t), [x2, y2] = curva(Math.min(1, t + 0.01));
        const d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d;
        const w = 13 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08)), 0.7) * (k % 2 ? 1 : 0.6);
        cima.push([x + nx * w, y + ny * w]); baixo.push([x - nx * w * 0.85, y - ny * w * 0.85]);
      }
      ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, 0);
      for (const [x, y] of cima) ctx.lineTo(x, y);
      for (let k = baixo.length - 1; k >= 0; k--) ctx.lineTo(baixo[k][0], baixo[k][1]);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = nervura; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.5, -20, comp, 14); ctx.stroke();
      ctx.restore();
    };
    const angs = [2.75, -2.95, 0.45, -0.2, -2.25, -0.85, -1.55];
    angs.forEach((a, i) => fronde(a, 80 + (i % 3) * 9, i % 2 ? '#3b9150' : '#5db653', i % 2 ? '#8fd268' : '#b9e87c'));
    ctx.fillStyle = '#7a5a3a';
    for (const [dx, dy] of [[-6, 6], [5, 7], [0, 12]]) { ctx.beginPath(); ctx.arc(tx + dx, ty + dy, 6, 0, Math.PI * 2); ctx.fill(); }
  },
  arbusto(ctx, rnd, v) {
    copa(ctx, rnd, 0, -26, 40, 26, CORES_COPA.arbusto);
    if (v % 2 === 0) {
      const cor = ['#f2a7c3', '#ffffff', '#f7d046', '#c7b3ec'][v % 4];
      for (let i = 0; i < 10; i++) {
        const x = rnd.entre(-30, 30), y = -26 + rnd.entre(-18, 14);
        ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f7d046'; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  },
  casa(ctx) {
    // Fundação de pedra
    ctx.fillStyle = P.pedraEscura; ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(96, 0); ctx.lineTo(136, -28); ctx.lineTo(136, -36); ctx.lineTo(96, -8); ctx.lineTo(-100, -8); ctx.closePath(); ctx.fill();
    // Parede lateral (na sombra)
    const gl = ctx.createLinearGradient(96, 0, 136, 0);
    gl.addColorStop(0, P.paredeSombra); gl.addColorStop(1, tom('#dcc6a2', -0.08));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(96, -8); ctx.lineTo(136, -36); ctx.lineTo(136, -132); ctx.lineTo(96, -112); ctx.closePath(); ctx.fill();
    // Parede da frente (iluminada)
    const gf = ctx.createLinearGradient(-100, -120, 96, 0);
    gf.addColorStop(0, '#fbf0dc'); gf.addColorStop(1, P.parede);
    ctx.fillStyle = gf; ctx.fillRect(-100, -112, 196, 104);
    // textura de reboco
    ctx.fillStyle = 'rgba(200, 170, 130, 0.18)';
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse(-90 + (i * 37) % 180, -100 + (i * 23) % 88, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    // Telhado: água da frente e lateral
    const telhado = (pontos, cor) => { ctx.fillStyle = cor; ctx.beginPath(); pontos.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
    telhado([[-116, -108], [104, -108], [120, -196], [-60, -196]], P.telha);
    telhado([[104, -108], [148, -136], [150, -214], [120, -196]], P.telhaSombra);
    telhado([[-60, -196], [120, -196], [150, -214], [-30, -214]], tom('#d9785a', -0.12));
    // fileiras de telhas
    ctx.strokeStyle = comAlfa('#9a4532', 0.55); ctx.lineWidth = 2;
    for (let f = 0; f < 5; f++) {
      const y = -112 - f * 17.5, x0 = -116 + f * 11.2, x1 = 104 + f * 3.2;
      ctx.beginPath();
      for (let x = x0; x < x1 - 4; x += 16) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y + 6, x + 16, y); }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 220, 190, 0.35)'; telhado([[-116, -108], [-80, -108], [-30, -196], [-60, -196]], 'rgba(255, 220, 190, 0.3)');
    // beiral
    ctx.fillStyle = '#9a4532'; ctx.fillRect(-118, -110, 222, 5);
    // chaminé
    ctx.fillStyle = '#c9b8a0'; ctx.fillRect(70, -232, 22, 34); ctx.fillStyle = '#a8977f'; ctx.fillRect(86, -232, 6, 34); ctx.fillStyle = '#8f887b'; ctx.fillRect(67, -236, 28, 7);
    // Porta arredondada
    ctx.fillStyle = P.madeiraEscura; ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(-22, -62); ctx.arc(0, -62, 22, Math.PI, 0); ctx.lineTo(22, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.madeira; ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-18, -62); ctx.arc(0, -62, 18, Math.PI, 0); ctx.lineTo(18, -8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = comAlfa('#5e3c25', 0.5); ctx.lineWidth = 1.6;
    for (const x of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, -76); ctx.stroke(); }
    ctx.fillStyle = P.sol || '#f5b841'; ctx.beginPath(); ctx.arc(11, -40, 2.6, 0, Math.PI * 2); ctx.fill();
    // degrau
    ctx.fillStyle = P.pedraClara; ctx.fillRect(-28, -8, 56, 8); ctx.fillStyle = P.pedra; ctx.fillRect(-28, -2, 56, 2);
    // Janelas com venezianas e floreira
    for (const jx of [-70, 54]) {
      ctx.fillStyle = '#7fb6d6'; ctx.fillRect(jx - 2, -86, 36, 34);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(jx + 2, -82, 12, 12);
      ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 3; ctx.strokeRect(jx - 2, -86, 36, 34);
      ctx.beginPath(); ctx.moveTo(jx + 16, -86); ctx.lineTo(jx + 16, -52); ctx.moveTo(jx - 2, -69); ctx.lineTo(jx + 34, -69); ctx.stroke();
      ctx.fillStyle = '#6a9bc0'; ctx.fillRect(jx - 14, -88, 11, 38); ctx.fillRect(jx + 35, -88, 11, 38);
      ctx.fillStyle = P.madeira; ctx.fillRect(jx - 6, -52, 44, 9);
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = '#4f8f4e'; ctx.beginPath(); ctx.arc(jx - 2 + i * 6, -54, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i % 2 ? '#e56a8a' : '#f7d046'; ctx.beginPath(); ctx.arc(jx - 2 + i * 6, -57, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // trepadeira na lateral
    ctx.strokeStyle = '#4f8f4e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(130, -30); ctx.bezierCurveTo(118, -60, 138, -80, 124, -112); ctx.stroke();
    ctx.fillStyle = '#5d9e55';
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(122 + (i % 3) * 6, -36 - i * 8, 5, 3, i, 0, Math.PI * 2); ctx.fill(); }
    // contorno suave
    ctx.strokeStyle = comAlfa('#7e5232', 0.35); ctx.lineWidth = 2; ctx.strokeRect(-100, -112, 196, 104);
  },
  'banco-historias'(ctx) {
    // banco
    ctx.fillStyle = P.madeiraEscura; for (const x of [-58, 50]) ctx.fillRect(x, -24, 8, 24);
    ctx.fillStyle = P.madeira; ctx.fillRect(-66, -34, 132, 12);
    ctx.fillStyle = P.madeiraClara; ctx.fillRect(-66, -34, 132, 4);
    ctx.fillStyle = P.madeiraEscura; for (const x of [-60, 52]) ctx.fillRect(x, -62, 6, 30);
    ctx.fillStyle = P.madeira; ctx.fillRect(-66, -66, 132, 10); ctx.fillRect(-66, -52, 132, 8);
    // atril com livro aberto
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(56, -64, 8, 64); ctx.fillRect(46, -4, 28, 5);
    ctx.save(); ctx.translate(60, -70); ctx.rotate(-0.12);
    ctx.fillStyle = '#7a3f4b'; ctx.beginPath(); ctx.roundRect(-30, -10, 60, 26, 4); ctx.fill();
    ctx.fillStyle = '#fbf3e2';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-14, -12, -27, -8); ctx.lineTo(-27, 12); ctx.quadraticCurveTo(-14, 8, 0, 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(14, -12, 27, -8); ctx.lineTo(27, 12); ctx.quadraticCurveTo(14, 8, 0, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 90, 80, 0.45)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22, -3 + i * 4); ctx.lineTo(-5, -1 + i * 4); ctx.moveTo(5, -1 + i * 4); ctx.lineTo(22, -3 + i * 4); ctx.stroke(); }
    ctx.fillStyle = '#e2b75a'; ctx.fillRect(-2, 10, 4, 14);
    ctx.restore();
  },
  bancada(ctx) {
    ctx.fillStyle = P.madeiraEscura; for (const x of [-64, 56]) ctx.fillRect(x, -40, 8, 40);
    ctx.fillStyle = P.madeira; ctx.fillRect(-72, -48, 144, 12); ctx.fillStyle = P.madeiraClara; ctx.fillRect(-72, -48, 144, 4);
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-64, -16, 128, 5);
    // tábuas e placas em branco encostadas
    for (const [x, a] of [[-58, -0.18], [-40, -0.1]]) {
      ctx.save(); ctx.translate(x, -50); ctx.rotate(a);
      ctx.fillStyle = '#e8c48e'; ctx.fillRect(-12, -46, 34, 46); ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 2; ctx.strokeRect(-12, -46, 34, 46);
      ctx.restore();
    }
    // martelo e serrote
    ctx.fillStyle = '#8a8f99'; ctx.fillRect(10, -56, 16, 7); ctx.fillStyle = P.madeiraEscura; ctx.fillRect(16, -56, 4, -18);
    ctx.fillStyle = '#c9cdd3'; ctx.beginPath(); ctx.moveTo(34, -50); ctx.lineTo(70, -54); ctx.lineTo(70, -48); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9784a'; ctx.fillRect(28, -54, 8, 7);
    // lata de tinta
    ctx.fillStyle = '#4a8fc1'; ctx.fillRect(44, -72, 16, 20); ctx.fillStyle = '#ffffff'; ctx.fillRect(44, -72, 16, 3);
  },
  cesta(ctx) {
    ctx.fillStyle = '#b8864f';
    ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.lineTo(17, 0); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5d35'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-21 + i, -20 + i * 6); ctx.lineTo(21 - i, -20 + i * 6); ctx.stroke(); }
    for (let x = -16; x <= 16; x += 6) { ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x * 0.8, 0); ctx.stroke(); }
    fruta(ctx, -9, -28, 'laranja', 1.2); fruta(ctx, 4, -30, 'manga', 1.1); fruta(ctx, 12, -26, 'laranja', 1.1);
    ctx.strokeStyle = '#8a5d35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -26, 20, 12, 0, Math.PI, 0); ctx.stroke();
  },
  caixote(ctx, rnd, v) {
    ctx.fillStyle = '#c99a62'; ctx.fillRect(-22, -26, 44, 26);
    ctx.fillStyle = '#b5844f'; ctx.fillRect(-22, -14, 44, 4); ctx.fillRect(-22, -4, 44, 4);
    ctx.strokeStyle = '#8a5d35'; ctx.lineWidth = 2; ctx.strokeRect(-22, -26, 44, 26);
    for (let i = 0; i < 4; i++) fruta(ctx, -14 + i * 9, -28 - (i % 2) * 3, v ? 'manga' : 'laranja', 0.95);
  },
  ponte(ctx) {
    // estacas na água
    for (const x of [-64, -30, 30, 64]) { ctx.fillStyle = P.madeiraFunda; ctx.fillRect(x - 5, -70, 10, 140); }
    // tábuas (com um vão: ponte ainda em construção)
    for (let i = 0; i < 9; i++) {
      if (i === 4 || i === 5) continue;
      const y = -66 + i * 15;
      ctx.fillStyle = i % 2 ? P.madeira : P.madeiraClara; ctx.fillRect(-58, y, 116, 12);
      ctx.fillStyle = 'rgba(94,60,37,0.4)'; ctx.fillRect(-58, y + 10, 116, 2);
    }
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-64, -72, 6, 64); ctx.fillRect(58, -72, 6, 64); ctx.fillRect(-64, 26, 6, 46); ctx.fillRect(58, 26, 6, 46);
    ctx.fillRect(-64, -74, 128, 5);
  },
  cavalete(ctx) {
    ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 5;
    for (const x of [-34, 34]) { ctx.beginPath(); ctx.moveTo(x - 10, 0); ctx.lineTo(x, -34); ctx.lineTo(x + 10, 0); ctx.stroke(); }
    for (const [y, c] of [[-42, '#f5b841'], [-26, '#fff8ec']]) {
      ctx.fillStyle = c; ctx.fillRect(-44, y, 88, 11);
      ctx.fillStyle = '#d99a22'; for (let x = -40; x < 44; x += 20) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x - 6, y + 11); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 1.5; ctx.strokeRect(-44, y, 88, 11);
    }
  },
  placa(ctx) {
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-4, -64, 8, 64);
    ctx.fillStyle = '#e8c48e'; ctx.beginPath(); ctx.roundRect(-40, -94, 80, 40, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-36, -90, 72, 8);
    ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-40, -94, 80, 40, 7); ctx.stroke();
  },
  'placa-direcao'(ctx) {
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-4, -70, 8, 70);
    ctx.fillStyle = '#e8c48e';
    ctx.beginPath(); ctx.moveTo(-46, -100); ctx.lineTo(30, -100); ctx.lineTo(48, -82); ctx.lineTo(30, -64); ctx.lineTo(-46, -64); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 3; ctx.stroke();
  },
  bola(ctx) { desenharBola(ctx, 0, -12, 12, 0.3); },
  banco(ctx) {
    ctx.fillStyle = P.madeiraEscura; for (const x of [-40, 34]) ctx.fillRect(x, -22, 6, 22);
    ctx.fillStyle = P.madeira; ctx.fillRect(-48, -26, 96, 8); ctx.fillStyle = P.madeiraClara; ctx.fillRect(-48, -26, 96, 3);
    ctx.fillStyle = P.madeiraEscura; for (const x of [-40, 34]) ctx.fillRect(x, -46, 6, 22);
    ctx.fillStyle = P.madeira; ctx.fillRect(-48, -46, 96, 7); ctx.fillRect(-48, -36, 96, 6);
  },
  fonte(ctx) {
    ctx.fillStyle = P.pedraEscura; ctx.beginPath(); ctx.ellipse(0, -12, 60, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.pedra; ctx.beginPath(); ctx.ellipse(0, -18, 60, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.aguaFunda; ctx.beginPath(); ctx.ellipse(0, -20, 48, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.agua; ctx.beginPath(); ctx.ellipse(-4, -22, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.pedraClara; ctx.fillRect(-7, -66, 14, 46);
    ctx.fillStyle = P.pedra; ctx.beginPath(); ctx.ellipse(0, -66, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.aguaClara; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -84); ctx.quadraticCurveTo(d * 18, -98, d * 26, -66); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(0, -86, 5, 0, Math.PI * 2); ctx.fill();
  },
  canteiro(ctx, rnd) {
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-48, -20, 96, 20); ctx.fillStyle = P.madeira; ctx.fillRect(-48, -20, 96, 5);
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-44, -22, 88, 6);
    const cores = ['#e2504a', '#f2c230', '#ef8fb8', '#8a5cc4', '#ffffff', '#f08a2e'];
    for (let i = 0; i < 9; i++) {
      const x = -38 + i * 9.5, h = 12 + rnd.entre(0, 12);
      ctx.strokeStyle = P.folhaSombra; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x, -20 - h); ctx.stroke();
      ctx.fillStyle = cores[i % cores.length];
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3.2, -20 - h + Math.sin(a) * 3.2, 2.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#f7d046'; ctx.beginPath(); ctx.arc(x, -20 - h, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  },
  // Só a armação: os assentos são desenhados pela cena, porque se mexem
  balanco(ctx) {
    ctx.lineCap = 'round';
    for (const x of [-52, 52]) {
      ctx.strokeStyle = '#a83c34'; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(x - 11, 0); ctx.lineTo(x, -104); ctx.lineTo(x + 11, 0); ctx.stroke();
      ctx.strokeStyle = '#ef6d5b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 11, 0); ctx.lineTo(x, -104); ctx.lineTo(x + 11, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 12, -4); ctx.lineTo(x - 2.4, -96); ctx.stroke();
      ctx.fillStyle = '#5cb052'; for (const d of [-14, -8, 9, 14]) folhinha(ctx, x + d, -2, 5, -1.3);
    }
    ctx.strokeStyle = '#7e4a28'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, -104); ctx.lineTo(60, -104); ctx.stroke();
    ctx.strokeStyle = '#d99a58'; ctx.lineWidth = 6.6; ctx.beginPath(); ctx.moveTo(-60, -105); ctx.lineTo(60, -105); ctx.stroke();
  },
  lampiao(ctx) {
    ctx.fillStyle = '#3b3a4a'; ctx.fillRect(-3, -96, 6, 96); ctx.fillRect(-8, -4, 16, 4);
    ctx.fillStyle = '#3b3a4a'; ctx.beginPath(); ctx.moveTo(-12, -100); ctx.lineTo(12, -100); ctx.lineTo(8, -118); ctx.lineTo(-8, -118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fbe9a8'; ctx.fillRect(-8, -114, 16, 12);
    ctx.fillStyle = 'rgba(251, 233, 168, .25)'; ctx.beginPath(); ctx.arc(0, -108, 16, 0, Math.PI * 2); ctx.fill();
  },
  horta(ctx, rnd) {
    ctx.fillStyle = '#8a6440'; ctx.beginPath(); ctx.roundRect(-70, -40, 140, 40, 8); ctx.fill();
    for (let fileira = 0; fileira < 3; fileira++) {
      const y = -32 + fileira * 12;
      ctx.fillStyle = '#6f4e30'; ctx.fillRect(-64, y + 3, 128, 3);
      for (let i = 0; i < 8; i++) {
        const x = -58 + i * 16 + (fileira % 2) * 6;
        if (fileira === 1) { ctx.fillStyle = '#f08a2e'; ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x + 3, y + 2); ctx.lineTo(x, y + 9); ctx.fill(); ctx.fillStyle = '#4fa65a'; ctx.fillRect(x - 3, y - 4, 2, 6); ctx.fillRect(x + 1, y - 5, 2, 7); }
        else { ctx.fillStyle = rnd.proximo() < 0.5 ? '#7fbf5a' : '#5fa04a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(x - 1.5, y - 1.5, 2, 0, Math.PI * 2); ctx.fill(); }
      }
    }
  },
  catavento(ctx) {
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-2, -78, 4, 78);
    const cores = ['#e2504a', '#f2c230', '#3f7fd0', '#4fa65a'];
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(0, -80); ctx.rotate(i * Math.PI / 2 + 0.3);
      ctx.fillStyle = cores[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, -4); ctx.lineTo(10, -20); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -80, 3, 0, Math.PI * 2); ctx.fill();
  },
  poco(ctx) {
    ctx.fillStyle = P.pedraEscura; ctx.beginPath(); ctx.ellipse(0, -10, 32, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.pedra; ctx.fillRect(-32, -36, 64, 26);
    ctx.strokeStyle = P.pedraEscura; ctx.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.strokeRect(-32 + c * 16 + (r % 2) * 8, -36 + r * 9, 16, 9);
    ctx.fillStyle = '#2f4f5f'; ctx.beginPath(); ctx.ellipse(0, -36, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-30, -78, 5, 42); ctx.fillRect(25, -78, 5, 42);
    ctx.fillStyle = P.telha; ctx.beginPath(); ctx.moveTo(-38, -74); ctx.lineTo(0, -96); ctx.lineTo(38, -74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.telhaSombra; ctx.fillRect(-38, -76, 76, 4);
    ctx.strokeStyle = '#6b5444'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(0, -50); ctx.stroke();
    ctx.fillStyle = '#8a8f99'; ctx.fillRect(-6, -50, 12, 10);
  },
  telescopio(ctx) {
    ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(dx, 0); ctx.stroke(); }
    ctx.save(); ctx.translate(0, -50); ctx.rotate(-0.55);
    ctx.fillStyle = '#3f6fb0'; ctx.beginPath(); ctx.roundRect(-20, -8, 52, 16, 4); ctx.fill();
    ctx.fillStyle = '#d9a42a'; ctx.fillRect(28, -9, 6, 18); ctx.fillRect(-22, -6, 4, 12);
    ctx.fillStyle = '#9ccbf0'; ctx.beginPath(); ctx.ellipse(34, 0, 3, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  quadro(ctx, rnd, v) {
    ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-4, -100); ctx.moveTo(24, 0); ctx.lineTo(4, -100); ctx.moveTo(0, -100); ctx.lineTo(0, -10); ctx.stroke();
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(-30, -92, 60, 48); ctx.strokeStyle = P.madeira; ctx.lineWidth = 3; ctx.strokeRect(-30, -92, 60, 48);
    // pintura: céu, sol e um morro (variante muda as cores)
    const ceu = ['#9ccbf0', '#f6d6a8', '#c7b3ec'][v % 3];
    ctx.fillStyle = ceu; ctx.fillRect(-28, -90, 56, 44);
    ctx.fillStyle = '#4fa65a'; ctx.beginPath(); ctx.moveTo(-28, -46); ctx.quadraticCurveTo(0, -72, 28, -52); ctx.lineTo(28, -46); ctx.fill();
    ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(14, -78, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.madeira; ctx.fillRect(-34, -44, 68, 5);
  },
  // Barraca de estação: toldo listrado (cor da matéria) e placa redonda com símbolo
  barraca(ctx, rnd, v) {
    const [cor, simbolo] = BARRACAS[v % BARRACAS.length];
    ctx.fillStyle = P.madeiraEscura; for (const x of [-78, 70]) ctx.fillRect(x, -120, 8, 120);
    // balcão
    ctx.fillStyle = P.madeira; ctx.fillRect(-82, -54, 164, 46);
    ctx.fillStyle = P.madeiraClara; ctx.fillRect(-82, -54, 164, 6);
    ctx.fillStyle = 'rgba(94,60,37,.35)'; for (let x = -74; x < 82; x += 22) ctx.fillRect(x, -48, 2, 40);
    ctx.fillStyle = tom(cor, -0.1); ctx.fillRect(-82, -40, 164, 10);
    // toldo listrado com babado
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#fff8ec' : cor;
      ctx.beginPath(); ctx.moveTo(-92 + i * 23, -112); ctx.lineTo(-92 + (i + 1) * 23, -112); ctx.lineTo(-86 + (i + 1) * 21.5, -136); ctx.lineTo(-86 + i * 21.5, -136); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(-80.5 + i * 23, -112, 11.5, 0, Math.PI); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,50,30,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-86, -136); ctx.lineTo(86, -136); ctx.stroke();
    // placa redonda
    ctx.fillStyle = P.madeiraEscura; ctx.fillRect(-3, -150, 6, 16);
    ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.arc(0, -154, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = cor; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.translate(0, -154); desenharSimbolo(ctx, simbolo, tom(cor, -0.25)); ctx.restore();
    // objetos no balcão
    ctx.fillStyle = tom(cor, 0.15); ctx.beginPath(); ctx.roundRect(-60, -70, 26, 16, 4); ctx.fill();
    ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.roundRect(34, -68, 30, 14, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,30,.4)'; ctx.lineWidth = 1.5; ctx.strokeRect(34, -68, 30, 14);
  },
  barco(ctx) { DESENHOS['barco-tras'](ctx); DESENHOS['barco-frente'](ctx); },
  // Barco em duas camadas: a criança fica sentada entre o fundo e o costado da frente
  'barco-tras'(ctx) {
    ctx.fillStyle = 'rgba(12, 66, 100, 0.30)'; ctx.beginPath(); ctx.ellipse(6, 14, 66, 13, 0, 0, Math.PI * 2); ctx.fill();
    // interior
    const g = ctx.createLinearGradient(0, -32, 0, 0); g.addColorStop(0, '#8a5a33'); g.addColorStop(1, '#5d381f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-62, -21); ctx.quadraticCurveTo(0, -36, 72, -31); ctx.quadraticCurveTo(40, 2, 0, 0); ctx.quadraticCurveTo(-44, 0, -62, -21); ctx.fill();
    ctx.strokeStyle = 'rgba(50, 28, 14, .5)'; ctx.lineWidth = 1.6; for (const x of [-34, -8, 18, 42]) { ctx.beginPath(); ctx.moveTo(x, -27); ctx.quadraticCurveTo(x + 3, -14, x + 1, -2); ctx.stroke(); }
    // bancos
    for (const [x, l] of [[-28, 34], [26, 20]]) { ctx.fillStyle = P.madeiraEscura; ctx.beginPath(); ctx.roundRect(x - l / 2, -17, l, 9, 3); ctx.fill(); ctx.fillStyle = P.madeiraClara; ctx.beginPath(); ctx.roundRect(x - l / 2, -20, l, 8, 3); ctx.fill(); }
    // borda de trás
    ctx.lineCap = 'round'; ctx.strokeStyle = '#7e4a28'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-62, -21); ctx.quadraticCurveTo(0, -36, 72, -31); ctx.stroke();
    ctx.strokeStyle = '#e0a766'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-61, -22.4); ctx.quadraticCurveTo(0, -37.4, 71, -32.4); ctx.stroke();
    // bandeirinha na popa
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-57, -20); ctx.lineTo(-60, -76); ctx.stroke();
    ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.moveTo(-59.5, -76); ctx.quadraticCurveTo(-72, -78, -82, -68); ctx.quadraticCurveTo(-70, -62, -58.8, -56); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ee6a55'; ctx.beginPath(); ctx.arc(-67, -67.5, 3.4, 0, 7); ctx.fill();
  },
  'barco-frente'(ctx) {
    const casco = () => { ctx.beginPath(); ctx.moveTo(-64, -21); ctx.quadraticCurveTo(-58, 12, -40, 16); ctx.quadraticCurveTo(0, 22, 42, 15); ctx.quadraticCurveTo(66, 6, 74, -32); ctx.quadraticCurveTo(44, -4, 0, -5); ctx.quadraticCurveTo(-44, -6, -64, -21); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#ff8b70'); g.addColorStop(0.55, '#ee6350'); g.addColorStop(1, '#b93f3a');
    ctx.fillStyle = g; casco(); ctx.fill();
    ctx.save(); casco(); ctx.clip();
    ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-66, -9); ctx.quadraticCurveTo(-40, 5, 0, 6); ctx.quadraticCurveTo(46, 6, 74, -20); ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 30, 30, .28)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-60, 2); ctx.quadraticCurveTo(-30, 13, 4, 13); ctx.quadraticCurveTo(46, 12, 70, -6); ctx.stroke();
    ctx.restore();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#7e4a28'; ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(-64, -21); ctx.quadraticCurveTo(-44, -6, 0, -5); ctx.quadraticCurveTo(44, -4, 74, -32); ctx.stroke();
    ctx.strokeStyle = '#eab574'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-63, -22.2); ctx.quadraticCurveTo(-44, -7.4, 0, -6.4); ctx.quadraticCurveTo(44, -5.4, 73, -33); ctx.stroke();
    // boia salva-vidas
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-34, 2, 8, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#3b8fd0'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-34, 2, 8, i * Math.PI / 2 + 0.2, i * Math.PI / 2 + 0.75); ctx.stroke(); }
    // linha d'água
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-52, 13); ctx.quadraticCurveTo(0, 25, 54, 12); ctx.stroke();
  },
  // Tronquinho caído, visto de ponta: a criança pula de um lado para o outro
  galho(ctx, rnd) {
    ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(-14, 0, 26, 0); g.addColorStop(0, '#c08a55'); g.addColorStop(0.5, '#9a6638'); g.addColorStop(1, '#6b4325');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-15, -13); ctx.lineTo(3, -45); ctx.quadraticCurveTo(13, -56, 24, -45); ctx.quadraticCurveTo(29, -38, 26, -33); ctx.lineTo(13, -4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70, 40, 20, .5)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (const [a, b, c, d] of [[2, -24, 12, -44], [12, -20, 20, -36], [-6, -28, 4, -44]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    // musgo
    ctx.fillStyle = '#6cb85a'; ctx.beginPath(); ctx.moveTo(-9, -24); ctx.quadraticCurveTo(-2, -36, 5, -47); ctx.quadraticCurveTo(13, -56, 21, -48); ctx.quadraticCurveTo(14, -46, 13, -40); ctx.quadraticCurveTo(7, -38, 6, -30); ctx.quadraticCurveTo(-1, -29, -1, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9dc72'; for (const [x, y] of [[-3, -30], [4, -39], [11, -48], [6, -46]]) { ctx.beginPath(); ctx.ellipse(x, y, 3, 1.8, -0.8, 0, 7); ctx.fill(); }
    // corte com anéis
    ctx.fillStyle = '#7a4c2a'; ctx.beginPath(); ctx.ellipse(-1, -12, 15.4, 13.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0c98d'; ctx.beginPath(); ctx.ellipse(-1.4, -12.4, 12.8, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c99355'; ctx.lineWidth = 1.6; for (const r of [9.4, 6, 2.6]) { ctx.beginPath(); ctx.ellipse(-1.4, -12.2, r, r * 0.86, 0, 0, 7); ctx.stroke(); }
    // galhinho com folhas
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, -32); ctx.quadraticCurveTo(30, -36, 35, -48); ctx.stroke();
    ctx.fillStyle = '#5cb052'; folhinha(ctx, 38, -54, 7, -0.9); folhinha(ctx, 30, -52, 6, -2.1); ctx.fillStyle = '#93d468'; folhinha(ctx, 41, -45, 6, 0.1);
    // capim na base e cogumelo
    ctx.strokeStyle = '#4b9a4b'; ctx.lineWidth = 2.2; for (let i = 0; i < 9; i++) { const x = -17 + i * 4 + rnd.entre(-1, 1); ctx.beginPath(); ctx.moveTo(x, 3); ctx.quadraticCurveTo(x, -3, x + rnd.entre(-3, 3), -7 - rnd.entre(0, 3)); ctx.stroke(); }
    ctx.fillStyle = '#fff3de'; ctx.beginPath(); ctx.roundRect(19, -9, 5, 9, 2); ctx.fill(); ctx.fillStyle = '#ee6a55'; ctx.beginPath(); ctx.moveTo(14, -8); ctx.quadraticCurveTo(15, -17, 21.5, -17); ctx.quadraticCurveTo(28, -17, 29, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(19, -12, 1.4, 0, 7); ctx.arc(24.5, -11, 1.2, 0, 7); ctx.fill();
  },
  amoreira(ctx, rnd) {
    copa(ctx, rnd, 0, -34, 48, 34, { funda: '#246a45', sombra: '#34884f', media: '#4fa658', clara: '#80c964', brilho: '#c0ec86' });
    ctx.fillStyle = '#ffffff';
    for (const [x, y] of [[-30, -50], [2, -60], [34, -42], [-38, -24], [14, -14]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2.8, y + Math.sin(a) * 2.8, 2, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; }
  },
  cestinha(ctx) {
    ctx.strokeStyle = '#9a6638'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -14, 13, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(24, 72, 52, .28)'; ctx.beginPath(); ctx.ellipse(3, 1, 18, 5, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#f0c182'); g.addColorStop(1, '#b77c43');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-16, -14); ctx.lineTo(16, -14); ctx.quadraticCurveTo(15, 0, 10, 3); ctx.lineTo(-10, 3); ctx.quadraticCurveTo(-15, 0, -16, -14); ctx.fill();
    ctx.strokeStyle = 'rgba(110, 66, 30, .5)'; ctx.lineWidth = 1.4; for (const y of [-9, -4]) { ctx.beginPath(); ctx.moveTo(-15, y); ctx.lineTo(15, y); ctx.stroke(); } for (const x of [-9, -3, 3, 9]) { ctx.beginPath(); ctx.moveTo(x, -13); ctx.lineTo(x * 0.8, 2); ctx.stroke(); }
    ctx.fillStyle = '#d99a58'; ctx.beginPath(); ctx.roundRect(-17.5, -17, 35, 5, 2.5); ctx.fill();
  },
};

// Barracas (variante = índice): cor do toldo e símbolo da matéria
export const BARRACAS = [['#e2504a', 'numeros'], ['#3f7fd0', 'letras'], ['#8a5cc4', 'relogio'], ['#f08a2e', 'formas'], ['#2f8a8a', 'setas'], ['#4fa65a', 'globo'],
  ['#e56a8a', 'bandeira'], ['#5f9e6e', 'lupa'], ['#d9a42a', 'moeda'], ['#4a8fc1', 'nota'], ['#ef8a6f', 'pincel'], ['#3d5a99', 'ima'], ['#4b45a8', 'estrelas'], ['#a83246', 'escudo']];
function desenharSimbolo(ctx, s, cor) {
  ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  switch (s) {
    case 'numeros': ctx.font = '700 15px Fredoka, sans-serif'; ctx.fillText('123', 0, 1); break;
    case 'letras': ctx.font = '700 15px Andika, sans-serif'; ctx.fillText('ABC', 0, 1); break;
    case 'relogio': ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9); ctx.moveTo(0, 0); ctx.lineTo(7, 3); ctx.stroke(); break;
    case 'formas': ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-6, -6); ctx.lineTo(2, 10); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(9, -4, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(4, 4, 11, 9); break;
    case 'setas': ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.moveTo(8, -4); ctx.lineTo(12, 0); ctx.lineTo(8, 4); ctx.moveTo(-4, -8); ctx.lineTo(0, -12); ctx.lineTo(4, -8); ctx.stroke(); break;
    case 'globo': ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke(); break;
    case 'bandeira': ctx.fillRect(-10, -13, 3, 27); ctx.beginPath(); ctx.moveTo(-7, -13); ctx.lineTo(13, -7); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); break;
    case 'ima': // ímã em forma de U, de cabeça para baixo, com as pontas claras
      ctx.lineWidth = 7; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(0, -3, 8, Math.PI, 0, false); ctx.lineTo(8, 11); ctx.moveTo(-8, -3); ctx.lineTo(-8, 11); ctx.stroke();
      ctx.fillStyle = '#d9dde3'; ctx.fillRect(-11.5, 6, 7, 6); ctx.fillRect(4.5, 6, 7, 6); break;
    case 'estrelas': { // lua crescente (a do hemisfério Sul) e uma estrela
      ctx.beginPath(); ctx.arc(-1, 0, 12.5, -Math.PI / 2, Math.PI / 2, true); ctx.bezierCurveTo(-8, 8, -8, -8, -1, -12.500); ctx.fill();
      ctx.fillStyle = '#e9a92b'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 7.6; ctx.lineTo(5.5 + Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); break;
    }
    case 'escudo': { // escudo com um coração: proteger com amor
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(6, -9, 13, -9.5); ctx.bezierCurveTo(14, 2, 9, 10, 0, 15); ctx.bezierCurveTo(-9, 10, -14, 2, -13, -9.5); ctx.quadraticCurveTo(-6, -9, 0, -14); ctx.fill();
      ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-12, -1, -6, -9, 0, -3.5); ctx.bezierCurveTo(6, -9, 12, -1, 0, 8); ctx.fill(); break;
    }
    case 'lupa': ctx.beginPath(); ctx.arc(-3, -3, 9, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(12, 12); ctx.stroke(); break;
    case 'moeda': ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke(); ctx.font = '700 15px Fredoka, sans-serif'; ctx.fillText('1', 0, 1); break;
    case 'nota': ctx.beginPath(); ctx.ellipse(-6, 8, 6, 4.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-1.5, -13, 3, 21); ctx.beginPath(); ctx.moveTo(1, -13); ctx.quadraticCurveTo(12, -8, 9, 0); ctx.stroke(); break;
    case 'pincel': ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(-4, 4); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-8, 8, 6, 4, -0.8, 0, Math.PI * 2); ctx.fill(); break;
  }
}

/** Texto pintado em placa (renderizado pelo sistema, não incorporado à imagem). */
export function escreverPlaca(ctx, x, y, texto, direcao = false) {
  ctx.save();
  ctx.fillStyle = '#5e3c25';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tamanho = texto.length > 5 ? 15 : 19;
  ctx.font = `700 ${tamanho}px Andika, sans-serif`;
  ctx.fillText(texto, x + (direcao ? -6 : 0), y + (direcao ? -82 : -74));
  ctx.restore();
}
