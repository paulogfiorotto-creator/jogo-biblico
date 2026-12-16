// Objetos da ilha desenhados em código (árvores, casa, cais, placas…).
// Cada objeto é pintado uma vez numa tela própria (sprite) e reutilizado.
// Âncora = ponto da base no chão; usado para a ordenação de profundidade.
import { PALETA as P, comAlfa, tom } from './paleta.js';
import { criarAleatorio } from '../util.js';

let ESCALA = 2;
export function definirEscalaSprites(e) { ESCALA = e; cache.clear(); }
const cache = new Map();

// Imagens pintadas (PNG/WebP) podem substituir um objeto desenhado em código:
// basta listá-las em conteudo/recursos-visuais.json com "substitui": "tipo" ou "tipo:variante".
// A imagem ocupa a mesma caixa do objeto, com a mesma âncora (base no chão).
const substitutos = new Map();
export function registrarImagem(chave, imagem) { substitutos.set(chave, imagem); cache.clear(); }

// Tamanho (caixa local) de cada tipo: [esq, topo, largura, altura]
const CAIXAS = {
  laranjeira: [-86, -190, 172, 206], mangueira: [-100, -205, 200, 222], cajueiro: [-96, -190, 192, 206],
  arvore: [-96, -215, 192, 232], ipe: [-110, -230, 220, 250], bananeira: [-74, -170, 148, 184],
  coqueiro: [-110, -250, 220, 266], arbusto: [-46, -58, 92, 70], casa: [-118, -232, 280, 250],
  'banco-historias': [-78, -100, 156, 116], bancada: [-80, -104, 160, 118], cesta: [-28, -40, 56, 48],
  caixote: [-26, -36, 52, 44], ponte: [-80, -76, 160, 152], cavalete: [-46, -56, 92, 64],
  placa: [-44, -96, 88, 104], 'placa-direcao': [-52, -104, 104, 112], bola: [-14, -26, 28, 30], barco: [-60, -48, 120, 92],
  barraca: [-92, -176, 184, 192],
  banco: [-52, -48, 104, 54], fonte: [-64, -100, 128, 108], canteiro: [-52, -40, 104, 46], balanco: [-64, -116, 128, 122],
  lampiao: [-16, -122, 32, 126], horta: [-74, -48, 148, 54], catavento: [-26, -104, 52, 108], poco: [-38, -96, 76, 102],
  telescopio: [-32, -90, 64, 94], quadro: [-36, -108, 72, 112],
};

// Colisores e sombras por tipo (coordenadas relativas à âncora)
export function fisicaDoObjeto(tipo, escalaObj = 1) {
  const s = escalaObj;
  switch (tipo) {
    case 'laranjeira': case 'cajueiro': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 17 * s }, sombra: { dx: 22, dy: 2, rx: 70 * s, ry: 26 * s } };
    case 'mangueira': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 24, dy: 2, rx: 82 * s, ry: 30 * s } };
    case 'arvore': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 24, dy: 2, rx: 82 * s, ry: 30 * s } };
    case 'ipe': return { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 * s }, sombra: { dx: 26, dy: 4, rx: 92 * s, ry: 32 * s } };
    case 'bananeira': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 14 * s }, sombra: { dx: 18, dy: 2, rx: 50 * s, ry: 20 * s } };
    case 'coqueiro': return { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 12 * s }, sombra: { dx: 34, dy: 4, rx: 56 * s, ry: 18 * s } };
    case 'arbusto': return { colisor: { forma: 'circulo', dx: 0, dy: -8, r: 24 * s }, sombra: { dx: 10, dy: 2, rx: 46 * s, ry: 16 * s } };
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

export function desenharSprite(ctx, tipo, variante, x, y, opcoes = {}) {
  const s = sprite(tipo, variante);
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
  const g = ctx.createLinearGradient(x - lb, 0, x + lb, 0);
  g.addColorStop(0, tom(cor, 0.18)); g.addColorStop(0.55, cor); g.addColorStop(1, tom(cor, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - lb * 0.75, base);
  ctx.quadraticCurveTo(x - lb * 0.45, base - 6, x - lt / 2 + inclina * 0.6, base - altura * 0.55);
  ctx.lineTo(x - lt / 2 + inclina, base - altura);
  ctx.lineTo(x + lt / 2 + inclina, base - altura);
  ctx.lineTo(x + lt / 2 + inclina * 0.6, base - altura * 0.55);
  ctx.quadraticCurveTo(x + lb * 0.45, base - 6, x + lb * 0.8, base);
  ctx.quadraticCurveTo(x, base + 4, x - lb * 0.75, base);
  ctx.fill();
  ctx.strokeStyle = comAlfa('#5e3c25', 0.45); ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const yy = base - altura * (0.2 + i * 0.18);
    ctx.beginPath(); ctx.moveTo(x - lt * 0.2 + inclina * (1 - yy / base), yy); ctx.quadraticCurveTo(x + inclina * 0.5, yy - 8, x - lt * 0.05, yy - 16); ctx.stroke();
  }
}

// Copa com pinceladas: massa de sombra, tom médio, luz e brilhos.
function copa(ctx, rnd, cx, cy, rx, ry, c) {
  const bolhas = [];
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2 + rnd.entre(-0.15, 0.15);
    bolhas.push([cx + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.72, Math.min(rx, ry) * rnd.entre(0.34, 0.44)]);
  }
  for (let k = 0; k < 9; k++) {
    const a = rnd.entre(0, Math.PI * 2), d = Math.sqrt(rnd.proximo()) * 0.5;
    bolhas.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.min(rx, ry) * rnd.entre(0.42, 0.56)]);
  }
  const preencher = (cor, dx, dy, fr, filtro) => {
    ctx.fillStyle = cor; ctx.beginPath();
    for (const [x, y, r] of bolhas) if (!filtro || filtro(x, y)) { ctx.moveTo(x + dx + r * fr, y + dy); ctx.arc(x + dx, y + dy, r * fr, 0, Math.PI * 2); }
    ctx.fill();
  };
  ctx.save();
  ctx.shadowColor = 'rgba(30, 50, 30, 0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  preencher(c.funda, 3, 5, 1.02);
  ctx.restore();
  preencher(c.sombra, 1, 2, 0.98);
  preencher(c.media, -3, -4, 0.86, (x, y) => (x - cx) / rx + (y - cy) / ry < 0.75);
  ctx.globalAlpha = 0.9;
  preencher(c.clara, -8, -10, 0.55, (x, y) => (x - cx) / rx + (y - cy) / ry < 0.1);
  ctx.globalAlpha = 1;
  // pinceladas de folhas
  for (let i = 0; i < 70; i++) {
    const a = rnd.entre(0, Math.PI * 2), d = Math.sqrt(rnd.proximo()) * 0.92;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const luz = (x - cx) / rx + (y - cy) / ry;
    ctx.fillStyle = luz < -0.2 ? c.brilho : (luz > 0.55 ? c.funda : c.media);
    ctx.globalAlpha = luz < -0.2 ? 0.75 : 0.5;
    ctx.beginPath(); ctx.ellipse(x, y, rnd.entre(3, 7), rnd.entre(2, 3.5), rnd.entre(-0.8, 0.8), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return bolhas;
}

const CORES_COPA = {
  laranjeira: { funda: '#2f6a3c', sombra: '#3f7d45', media: '#559452', clara: '#76b05e', brilho: '#a6d47c' },
  mangueira: { funda: '#2b5f3a', sombra: '#376f43', media: '#4b8a4c', clara: '#6aa65a', brilho: '#9ccf77' },
  cajueiro: { funda: '#3a6a36', sombra: '#4b7d40', media: '#62984e', clara: '#86b562', brilho: '#b4d886' },
  arvore: { funda: '#2d6440', sombra: '#3b7647', media: '#50904f', clara: '#71ad5e', brilho: '#a3d27b' },
  ipe: { funda: '#c98d1f', sombra: '#dda22a', media: P.ipe, clara: '#f8d65c', brilho: '#fff1a8' },
  arbusto: { funda: '#346d3e', sombra: '#447e46', media: '#5d9853', clara: '#7fb462', brilho: '#b0d886' },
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
const DESENHOS = {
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
    g.addColorStop(0, '#a6b26a'); g.addColorStop(1, '#6f7d45');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-8, -50, -6, -92); ctx.lineTo(6, -92); ctx.quadraticCurveTo(9, -50, 12, 0); ctx.quadraticCurveTo(0, 4, -11, 0); ctx.fill();
    const folha = (ang, comp, cor) => {
      ctx.save(); ctx.translate(0, -92); ctx.rotate(ang);
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.5, -22, comp, -6); ctx.quadraticCurveTo(comp * 0.55, 16, 0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(40, 80, 40, 0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.5, -6, comp, -6); ctx.stroke();
      ctx.restore();
    };
    folha(-2.6, 70, '#4b8a4c'); folha(-0.5, 72, '#4b8a4c'); folha(-1.6, 76, '#5d9e55'); folha(-3.2, 62, '#6aa65a'); folha(0.2, 60, '#6aa65a'); folha(-1.1, 64, '#7fb862');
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
      ctx.fillStyle = i % 2 ? '#a77d52' : '#b88b5c';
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
    const angs = [2.75, -2.95, -2.25, -1.55, -0.85, -0.2, 0.45];
    angs.forEach((a, i) => fronde(a, 80 + (i % 3) * 9, i % 2 ? '#4b8a4c' : '#5f9e54', i % 2 ? '#78b25e' : '#8cc56e'));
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
  bola(ctx) {
    const g = ctx.createRadialGradient(-4, -16, 1, 0, -11, 12);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9e2d6');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -11, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef8a6f'; ctx.beginPath(); ctx.arc(0, -11, 11, -0.6, 0.9); ctx.lineTo(0, -11); ctx.fill();
    ctx.fillStyle = '#4a8fc1'; ctx.beginPath(); ctx.arc(0, -11, 11, 2.2, 3.4); ctx.lineTo(0, -11); ctx.fill();
    ctx.strokeStyle = 'rgba(59,58,74,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -11, 11, 0, Math.PI * 2); ctx.stroke();
  },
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
  balanco(ctx) {
    ctx.strokeStyle = '#c0504a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const x of [-52, 52]) { ctx.beginPath(); ctx.moveTo(x - 10, 0); ctx.lineTo(x, -104); ctx.lineTo(x + 10, 0); ctx.stroke(); }
    ctx.strokeStyle = '#8a5d35'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-56, -104); ctx.lineTo(56, -104); ctx.stroke();
    ctx.strokeStyle = '#6b5444'; ctx.lineWidth = 1.6;
    for (const x of [-24, 22]) { ctx.beginPath(); ctx.moveTo(x - 9, -104); ctx.lineTo(x - 9, -34); ctx.moveTo(x + 9, -104); ctx.lineTo(x + 9, -34); ctx.stroke(); }
    ctx.fillStyle = '#f2c230'; ctx.fillRect(-35, -36, 22, 6); ctx.fillStyle = '#3f7fd0'; ctx.fillRect(11, -36, 22, 6);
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
  barco(ctx) {
    ctx.fillStyle = 'rgba(20,60,80,0.28)'; ctx.beginPath(); ctx.ellipse(6, 8, 50, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2efe6';
    ctx.beginPath(); ctx.moveTo(-52, -6); ctx.quadraticCurveTo(-46, 18, 0, 22); ctx.quadraticCurveTo(46, 18, 54, -10); ctx.quadraticCurveTo(0, -2, -52, -6); ctx.fill();
    ctx.fillStyle = '#4a8fc1'; ctx.beginPath(); ctx.moveTo(-50, 2); ctx.quadraticCurveTo(0, 12, 52, -2); ctx.lineTo(50, 4); ctx.quadraticCurveTo(0, 18, -46, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.madeira; ctx.beginPath(); ctx.moveTo(-44, -10); ctx.quadraticCurveTo(0, -24, 48, -14); ctx.quadraticCurveTo(0, -2, -44, -10); ctx.fill();
    ctx.fillStyle = P.madeiraClara; ctx.fillRect(-10, -18, 8, 14); ctx.fillRect(18, -18, 8, 12);
    ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(-40, -36); ctx.moveTo(30, -14); ctx.lineTo(50, -38); ctx.stroke();
    ctx.strokeStyle = '#7e5232'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-52, -6); ctx.quadraticCurveTo(-46, 18, 0, 22); ctx.quadraticCurveTo(46, 18, 54, -10); ctx.stroke();
  },
};

// Barracas (variante = índice): cor do toldo e símbolo da matéria
export const BARRACAS = [['#e2504a', 'numeros'], ['#3f7fd0', 'letras'], ['#8a5cc4', 'relogio'], ['#f08a2e', 'formas'], ['#2f8a8a', 'setas'], ['#4fa65a', 'globo'],
  ['#e56a8a', 'bandeira'], ['#5f9e6e', 'lupa'], ['#d9a42a', 'moeda'], ['#4a8fc1', 'nota'], ['#ef8a6f', 'pincel'], ['#3d5a99', 'ima']];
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
