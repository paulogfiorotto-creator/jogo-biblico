// Marcos e enfeites que dão identidade a cada ilha: escola, farol, observatório, montanha com
// cachoeira, moinho, coreto, balão, pedras, cercas, brinquedos… Mesmas regras de objetos.js:
// cada desenho é pintado uma vez, com a âncora (0,0) na base, no chão. Luz do alto à esquerda.
import { PALETA as P, comAlfa, tom, mesclar } from './paleta.js';

// Tamanho (caixa local) de cada tipo: [esq, topo, largura, altura]
export const CAIXAS_MARCOS = {
  escola: [-190, -322, 392, 342], farol: [-92, -334, 184, 356], observatorio: [-126, -236, 252, 256],
  moinho: [-92, -262, 184, 282], 'moinho-pas': [-112, -112, 224, 224], coreto: [-148, -276, 296, 300],
  balao: [-92, -338, 184, 348], montanha: [-520, -452, 1040, 480], morro: [-270, -196, 540, 216],
  rocha: [-62, -72, 124, 90], cerca: [-34, -44, 68, 50], 'cerca-v': [-8, -78, 16, 84],
  colmeia: [-32, -66, 64, 74], carrinho: [-62, -62, 124, 72], espantalho: [-58, -132, 116, 140],
  girassol: [-46, -104, 92, 112], 'guarda-sol': [-78, -128, 156, 146], castelo: [-46, -62, 92, 72],
  escorregador: [-78, -124, 156, 134], blocos: [-52, -78, 104, 88], lapis: [-14, -92, 28, 98],
  latas: [-62, -76, 124, 86], iperosa: [-128, -262, 256, 282], iperoxo: [-128, -262, 256, 282],
  veleiro: [-66, -142, 132, 160], globo: [-52, -116, 104, 126], mastros: [-78, -176, 180, 184],
  bandeirinhas: [-136, -132, 272, 140], ilhota: [-150, -190, 300, 250],
};

// Colisores e sombras (relativos à âncora). Quem não tem colisor é só enfeite de chão ou de mar.
export const FISICA_MARCOS = {
  escola: { colisor: { forma: 'retangulo', dx: -156, dy: -60, l: 344, a: 58 }, sombra: { dx: 44, dy: -8, rx: 214, ry: 52 }, livre: 190 },
  farol: { colisor: { forma: 'circulo', dx: 0, dy: -20, r: 48 }, sombra: { dx: 34, dy: 0, rx: 92, ry: 30 }, livre: 90 },
  observatorio: { colisor: { forma: 'elipse', dx: 0, dy: -30, rx: 98, ry: 36 }, sombra: { dx: 26, dy: -6, rx: 122, ry: 36 }, livre: 120 },
  moinho: { colisor: { forma: 'elipse', dx: 0, dy: -18, rx: 56, ry: 24 }, sombra: { dx: 30, dy: 0, rx: 88, ry: 26 }, livre: 80 },
  coreto: { colisor: { forma: 'elipse', dx: 0, dy: -26, rx: 126, ry: 40 }, sombra: { dx: 26, dy: 0, rx: 148, ry: 40 }, livre: 150 },
  balao: { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 14 }, sombra: { dx: 16, dy: 6, rx: 58, ry: 18 }, livre: 60 },
  montanha: { colisor: null, sombra: null, livre: 0 },
  morro: { colisor: { forma: 'elipse', dx: 0, dy: -44, rx: 236, ry: 48 }, sombra: { dx: 34, dy: -14, rx: 250, ry: 40 }, livre: 0 },
  rocha: { colisor: { forma: 'elipse', dx: 0, dy: -12, rx: 42, ry: 18 }, sombra: { dx: 12, dy: 2, rx: 54, ry: 16 }, livre: 60 },
  cerca: { colisor: { forma: 'retangulo', dx: -34, dy: -10, l: 68, a: 9 }, sombra: { dx: 6, dy: 1, rx: 38, ry: 6 }, livre: 40 },
  'cerca-v': { colisor: { forma: 'retangulo', dx: -6, dy: -46, l: 12, a: 46 }, sombra: null, livre: 30 },
  colmeia: { colisor: { forma: 'circulo', dx: 0, dy: -8, r: 17 }, sombra: { dx: 10, dy: 0, rx: 30, ry: 9 }, livre: 40 },
  carrinho: { colisor: { forma: 'retangulo', dx: -46, dy: -18, l: 92, a: 16 }, sombra: { dx: 8, dy: 0, rx: 56, ry: 12 }, livre: 60 },
  espantalho: { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 10 }, sombra: { dx: 16, dy: 0, rx: 34, ry: 9 }, livre: 50 },
  girassol: { colisor: { forma: 'circulo', dx: 0, dy: -6, r: 20 }, sombra: { dx: 10, dy: 1, rx: 36, ry: 10 }, livre: 44 },
  'guarda-sol': { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 10 }, sombra: { dx: 18, dy: 2, rx: 62, ry: 20 }, livre: 70 },
  castelo: { colisor: { forma: 'circulo', dx: 0, dy: -8, r: 24 }, sombra: { dx: 8, dy: 0, rx: 40, ry: 10 }, livre: 50 },
  escorregador: { colisor: { forma: 'retangulo', dx: -58, dy: -22, l: 116, a: 20 }, sombra: { dx: 12, dy: 0, rx: 70, ry: 16 }, livre: 80 },
  blocos: { colisor: { forma: 'retangulo', dx: -40, dy: -20, l: 80, a: 18 }, sombra: { dx: 10, dy: 0, rx: 50, ry: 12 }, livre: 60 },
  lapis: { colisor: { forma: 'circulo', dx: 0, dy: -3, r: 9 }, sombra: { dx: 10, dy: 0, rx: 16, ry: 5 }, livre: 26 },
  latas: { colisor: { forma: 'retangulo', dx: -46, dy: -18, l: 92, a: 16 }, sombra: { dx: 8, dy: 0, rx: 56, ry: 12 }, livre: 60 },
  iperosa: { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 }, sombra: { dx: 26, dy: 4, rx: 92, ry: 32 }, livre: 46 },
  iperoxo: { colisor: { forma: 'circulo', dx: 0, dy: -4, r: 19 }, sombra: { dx: 26, dy: 4, rx: 92, ry: 32 }, livre: 46 },
  globo: { colisor: { forma: 'circulo', dx: 0, dy: -8, r: 24 }, sombra: { dx: 14, dy: 0, rx: 44, ry: 12 }, livre: 60 },
  mastros: { colisor: { forma: 'retangulo', dx: -58, dy: -8, l: 116, a: 7 }, sombra: { dx: 14, dy: 0, rx: 66, ry: 8 }, livre: 70 },
  bandeirinhas: { colisor: null, sombra: null, livre: 0 },
  veleiro: { colisor: null, sombra: null, livre: 0 }, ilhota: { colisor: null, sombra: null, livre: 0 }, 'moinho-pas': { colisor: null, sombra: null, livre: 0 },
};

// Marcos altos: ficam translúcidos quando a criança passa por trás. [meia largura, altura]
export const ALTOS = { casa: [130, 250], escola: [178, 296], farol: [58, 316], observatorio: [112, 214], moinho: [66, 240], coreto: [132, 250], balao: [80, 330], iperosa: [96, 235], iperoxo: [96, 235] };

// ---------- Pincéis curtos ----------
const g2 = (ctx, x0, y0, x1, y1, ...cores) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); cores.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (cores.length - 1), Array.isArray(c) ? c[1] : c)); return g; };
const gr = (ctx, x, y, r, ...cores) => { const g = ctx.createRadialGradient(x, y, r * 0.06, x, y, r); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); return g; };
const poli = (ctx, pts, cor) => { ctx.fillStyle = cor; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const elip = (ctx, x, y, rx, ry, cor, a = 0) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); ctx.fill(); };
const caixa = (ctx, x, y, l, a, r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(x, y, l, a, r); ctx.fill(); };
const linha = (ctx, pts, cor, l) => { ctx.strokeStyle = cor; ctx.lineWidth = l; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const texto = (ctx, t, x, y, tam, cor, fonte = 'Fredoka, Andika') => { ctx.fillStyle = cor; ctx.font = `700 ${tam}px ${fonte}, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
function tufo(ctx, x, y, s = 1, cor = '#5cb052') { ctx.strokeStyle = cor; ctx.lineWidth = 2 * s; ctx.beginPath(); for (const [dx, h] of [[-5, 7], [-2, 10], [2, 10], [5, 7]]) { ctx.moveTo(x + dx * 0.4 * s, y); ctx.quadraticCurveTo(x + dx * 0.6 * s, y - h * 0.6 * s, x + dx * s, y - h * s); } ctx.stroke(); }
function flor(ctx, x, y, r, cor, miolo = '#ffd34d') { ctx.fillStyle = cor; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - 0.3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, 0, 7); ctx.fill(); } ctx.fillStyle = miolo; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, 7); ctx.fill(); }
function moita(ctx, x, y, r, cor = '#58ab52') { for (const [dx, dy, k] of [[-0.8, 0, 0.7], [0.8, 0, 0.7], [0, -0.35, 1]]) { ctx.fillStyle = gr(ctx, x + dx * r - r * 0.25 * k, y + dy * r - r * 0.35 * k, r * k * 1.3, tom(cor, 0.38), cor, tom(cor, -0.28)); ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * k, 0, 7); ctx.fill(); } }
const bandeira = (ctx, x, y, l, a, cor, onda = 4) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.3, y - onda, x + l * 0.55, y + onda * 0.4); ctx.quadraticCurveTo(x + l * 0.8, y + onda * 1.6, x + l, y); ctx.lineTo(x + l, y + a); ctx.quadraticCurveTo(x + l * 0.8, y + a + onda * 1.6, x + l * 0.55, y + a + onda * 0.4); ctx.quadraticCurveTo(x + l * 0.3, y + a - onda, x, y + a); ctx.closePath(); ctx.fill(); };

// Pedra facetada com luz do alto à esquerda e musgo na base
const PEDRAS = [['#d9d0c2', '#b4aa9b', '#8c8276', '#6b6259'], ['#e3cfae', '#c2a988', '#9a8167', '#76614d'], ['#cfd6d6', '#a7b1b3', '#7f8b8f', '#5f6a6e']];
export function pedra(ctx, x, y, l, a, rnd, paleta = 0, musgo = true) {
  const [luz, base, meia, funda] = PEDRAS[paleta % PEDRAS.length], k = n => 1 + rnd.entre(-n, n);
  const p = [[-0.5, 0], [-0.52 * k(0.08), -0.36 * k(0.2)], [-0.3 * k(0.15), -0.82 * k(0.08)], [0.02, -1 * k(0.05)], [0.3 * k(0.12), -0.78 * k(0.1)], [0.5 * k(0.06), -0.34 * k(0.2)], [0.49, 0]].map(([px, py]) => [x + px * l, y + py * a]);
  const meio = [x + 0.06 * l * k(0.4), y - 0.5 * a], topo = p[3];
  ctx.lineJoin = 'round';
  ctx.fillStyle = base; ctx.strokeStyle = base; ctx.lineWidth = Math.min(8, l * 0.12);
  ctx.beginPath(); p.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); ctx.stroke();
  poli(ctx, [p[1], p[2], topo, meio, [x - 0.18 * l, y - 0.12 * a], p[0]], g2(ctx, x - l / 2, y - a, x, y, luz, base));
  poli(ctx, [topo, p[4], p[5], p[6], [x + 0.12 * l, y], meio], g2(ctx, x, y - a, x + l / 2, y, meia, funda));
  poli(ctx, [p[2], topo, meio], comAlfa('#fffaf0', 0.42));
  linha(ctx, [topo, meio, [x + 0.1 * l, y - 0.06 * a]], comAlfa(funda, 0.45), 1.6);
  if (musgo) { ctx.fillStyle = comAlfa('#6fb457', 0.85); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x - l * 0.38 + i * l * 0.25 + rnd.entre(-3, 3), y - 1, l * 0.1, a * 0.07 + 1.6, 0, 0, 7); ctx.fill(); } }
}

/** Parede de tijolinhos/reboco com brilho à esquerda */
function parede(ctx, x, y, l, a, cor) { ctx.fillStyle = g2(ctx, x, y, x + l, y + a, tom(cor, 0.35), cor, tom(cor, -0.08)); ctx.fillRect(x, y, l, a); }
function janela(ctx, x, y, l, a, moldura = '#ffffff', arco = false) {
  const forma = m => { ctx.beginPath(); if (arco) { ctx.moveTo(x - m, y + a + m); ctx.lineTo(x - m, y + l / 2); ctx.arc(x + l / 2, y + l / 2, l / 2 + m, Math.PI, 0); ctx.lineTo(x + l + m, y + a + m); ctx.closePath(); } else ctx.roundRect(x - m, y - m, l + m * 2, a + m * 2, 3); };
  ctx.fillStyle = 'rgba(70, 50, 40, .22)'; ctx.save(); ctx.translate(2, 2.5); forma(4); ctx.fill(); ctx.restore();
  ctx.fillStyle = moldura; forma(4); ctx.fill();
  ctx.fillStyle = g2(ctx, x, y, x + l, y + a, '#cdeffc', '#6db9dc', '#4d95bd'); forma(0); ctx.fill();
  ctx.strokeStyle = moldura; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x + l / 2, y); ctx.lineTo(x + l / 2, y + a); ctx.moveTo(x, y + a * 0.52); ctx.lineTo(x + l, y + a * 0.52); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(x + 2, y + a * 0.44); ctx.lineTo(x + 2, y + a * 0.14); ctx.lineTo(x + l * 0.32, y + a * 0.14); ctx.closePath(); ctx.fill();
}
function telhas(ctx, x0, x1, y0, y1, dx0, dx1, linhas, cor) { ctx.strokeStyle = comAlfa(cor, 0.5); ctx.lineWidth = 2; for (let f = 1; f < linhas; f++) { const t = f / linhas, y = y0 + (y1 - y0) * t, a = x0 + dx0 * t, b = x1 + dx1 * t; ctx.beginPath(); for (let x = a; x < b - 4; x += 15) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 7.5, y + 5.5, x + 15, y); } ctx.stroke(); } }

// Copa florida dos ipês (rosa e roxo), em pompons como a das outras árvores
function ipe(ctx, rnd, c) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = g2(ctx, -14, 0, 14, 0, '#b98a63', '#8a5d3b', '#5f3d25'); ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-3, -50, 4, -104); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(3, -88); ctx.quadraticCurveTo(-30, -122, -54, -136); ctx.moveTo(4, -92); ctx.quadraticCurveTo(38, -124, 58, -140); ctx.stroke();
  ctx.fillStyle = '#7a4f31'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 8, -14); ctx.quadraticCurveTo(d * 12, 0, d * 25, 3); ctx.lineTo(0, 3); ctx.fill(); }
  const pompons = []; const cx = 0, cy = -152, rx = 98, ry = 70, m = 70;
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 0.2; pompons.push([cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.6, m * rnd.entre(0.44, 0.54)]); }
  for (const [dx, dy, r] of [[-0.24, -0.26, 0.56], [0.26, -0.16, 0.52], [-0.06, 0.2, 0.56], [0.04, -0.5, 0.42]]) pompons.push([cx + rx * dx, cy + ry * dy, m * r]);
  pompons.sort((p, q) => p[1] + p[2] * 0.4 - q[1] - q[2] * 0.4);
  ctx.fillStyle = c.funda; for (const [x, y, r] of pompons) { ctx.beginPath(); ctx.arc(x + 1, y + 3, r * 1.05, 0, 7); ctx.fill(); }
  for (const [x, y, r] of pompons) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.1, x - r * 0.08, y - r * 0.1, r * 1.12); g.addColorStop(0, c.clara); g.addColorStop(0.5, c.media); g.addColorStop(1, c.sombra);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    for (let k = 0; k < 15; k++) { const a = rnd.entre(0, 6.28), d = Math.sqrt(rnd.proximo()) * r * 0.96, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, luz = (px - x + py - y) / r; ctx.globalAlpha = 0.8; flor(ctx, px, py, rnd.entre(2.8, 4.6), luz < -0.1 ? c.brilho : luz > 0.5 ? c.sombra : c.clara, c.miolo); }
    ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g2(ctx, cx - 70, cy - 64, cx + 60, cy + 70, 'rgba(255, 250, 230, .3)', 'rgba(255, 250, 230, 0)', comAlfa(c.funda, 0), comAlfa(c.funda, 0.5)); ctx.fillRect(-130, -262, 260, 200); ctx.restore();
  for (let i = 0; i < 26; i++) elip(ctx, rnd.entre(-70, 80), rnd.entre(-4, 12), 2.8, 1.7, i % 3 ? c.clara : c.media, rnd.entre(0, 3));
}
const COR_ROSA = { funda: '#c2517f', sombra: '#d9699a', media: '#f291b9', clara: '#ffb9d3', brilho: '#ffe3ee', miolo: '#fff0b8' };
const COR_ROXO = { funda: '#7447a8', sombra: '#8d60c4', media: '#ad86de', clara: '#cfb1f2', brilho: '#eee0ff', miolo: '#ffe99a' };

export const DESENHOS_MARCOS = {
  iperosa(ctx, rnd) { ipe(ctx, rnd, COR_ROSA); },
  iperoxo(ctx, rnd) { ipe(ctx, rnd, COR_ROXO); },

  // Escolinha amarela de telhado azul, com relógio e sino
  escola(ctx) {
    poli(ctx, [[-158, 0], [150, 0], [190, -30], [190, -40], [150, -10], [-158, -10]], P.pedraEscura);
    poli(ctx, [[150, -10], [190, -40], [190, -138], [150, -122]], g2(ctx, 150, 0, 190, 0, '#e0b45e', '#c1913f'));           // lado na sombra
    parede(ctx, -158, -122, 308, 112, '#ffd773');
    ctx.fillStyle = 'rgba(214, 160, 60, .3)'; for (let i = 0; i < 46; i++) { ctx.beginPath(); ctx.roundRect(-150 + (i * 47) % 292, -114 + ((i * 29) % 96), 12, 5, 1.5); ctx.fill(); }
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(-158, -20, 308, 10); ctx.fillStyle = 'rgba(120, 80, 40, .18)'; ctx.fillRect(-158, -12, 308, 2);
    // telhado azul
    poli(ctx, [[-178, -118], [160, -118], [142, -186], [-150, -186]], g2(ctx, -160, -186, 100, -118, '#74bdec', '#3f8fd0', '#3480c0'));
    poli(ctx, [[160, -118], [204, -146], [180, -206], [142, -186]], g2(ctx, 142, 0, 204, 0, '#2f74b0', '#255f93'));
    poli(ctx, [[-150, -186], [142, -186], [180, -206], [-112, -206]], '#5aa9df');
    telhas(ctx, -178, 160, -118, -186, 28, -18, 5, '#1f5d92');
    poli(ctx, [[-178, -118], [-140, -118], [-122, -186], [-150, -186]], 'rgba(255,255,255,.2)');
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(-180, -121, 342, 7); ctx.fillStyle = 'rgba(120,80,40,.28)'; ctx.fillRect(-180, -114.5, 342, 3);
    // torre do relógio
    poli(ctx, [[40, -112], [58, -126], [58, -246], [40, -238]], g2(ctx, 40, 0, 58, 0, '#e0b45e', '#c1913f'));
    parede(ctx, -46, -238, 86, 128, '#ffe08d');
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(-50, -242, 94, 8); ctx.fillRect(-50, -176, 94, 6);
    poli(ctx, [[-60, -240], [50, -240], [-4, -300]], g2(ctx, -60, -300, 40, -240, '#74bdec', '#3f8fd0', '#3480c0'));
    poli(ctx, [[50, -240], [70, -252], [-4, -300]], '#2a6aa3');
    // sino numa janelinha
    ctx.fillStyle = '#7e4a28'; ctx.beginPath(); ctx.moveTo(-18, -246); ctx.lineTo(-18, -258); ctx.arc(-4, -258, 14, Math.PI, 0); ctx.lineTo(10, -246); ctx.fill();
    ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.moveTo(-13, -247); ctx.quadraticCurveTo(-10, -250, -10, -257); ctx.arc(-4, -257, 6, Math.PI, 0); ctx.quadraticCurveTo(2, -250, 5, -247); ctx.fill(); elip(ctx, -4, -245.5, 2.6, 2.6, '#b9812c');
    // relógio
    elip(ctx, -3, -206, 25, 25, '#c1913f'); elip(ctx, -3, -207, 22.5, 22.5, '#ffffff'); ctx.strokeStyle = '#e8604c'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(-3, -207, 22.5, 0, 7); ctx.stroke();
    ctx.fillStyle = '#3b3a4a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(-3 + Math.cos(a) * 17, -207 + Math.sin(a) * 17, i % 3 ? 1.1 : 2, 0, 7); ctx.fill(); }
    ctx.lineCap = 'round'; linha(ctx, [[-3, -207], [-3, -220]], '#3b3a4a', 2.8); linha(ctx, [[-3, -207], [7, -203]], '#3b3a4a', 3.2); elip(ctx, -3, -207, 2.6, 2.6, '#e8604c');
    // bandeirinha no alto
    linha(ctx, [[-4, -298], [-4, -320]], '#8a5a35', 3); bandeira(ctx, -3, -319, 24, 13, '#ff7a59', 2.5);
    // porta dupla vermelha com arco e escadinha
    ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.moveTo(-36, -10); ctx.lineTo(-36, -70); ctx.arc(-3, -70, 33, Math.PI, 0); ctx.lineTo(30, -10); ctx.fill();
    ctx.fillStyle = g2(ctx, -30, 0, 26, 0, '#ff8d74', '#e8604c', '#c94a38'); ctx.beginPath(); ctx.moveTo(-29, -10); ctx.lineTo(-29, -69); ctx.arc(-3, -69, 26, Math.PI, 0); ctx.lineTo(23, -10); ctx.fill();
    linha(ctx, [[-3, -10], [-3, -94]], '#a83c2d', 2.4); ctx.fillStyle = 'rgba(255,240,210,.85)'; ctx.beginPath(); ctx.moveTo(-23, -66); ctx.arc(-3, -68, 20, Math.PI * 1.02, Math.PI * 1.46); ctx.lineTo(-6, -66); ctx.fill(); ctx.beginPath(); ctx.moveTo(17, -66); ctx.arc(-3, -68, 20, -0.02 * Math.PI, -0.46 * Math.PI, true); ctx.lineTo(0, -66); ctx.fill();
    elip(ctx, -8, -40, 2.6, 2.6, '#ffd34d'); elip(ctx, 2, -40, 2.6, 2.6, '#ffd34d');
    caixa(ctx, -44, -12, 82, 7, 2, P.pedraClara); caixa(ctx, -50, -6, 94, 8, 2, P.pedra); caixa(ctx, -50, -6, 94, 3, 2, P.pedraClara);
    // letreiro
    caixa(ctx, -50, -164, 94, 24, 6, '#8a5a35'); caixa(ctx, -47, -161.5, 88, 19, 5, '#fff3d6'); texto(ctx, 'ESCOLA', -3, -151, 16, '#8a4b12');
    // janelas com floreiras
    for (const x of [-138, -88, 56, 106]) { janela(ctx, x, -92, 32, 44); caixa(ctx, x - 6, -45, 44, 9, 3, '#b9703c'); for (let i = 0; i < 5; i++) { elip(ctx, x - 1 + i * 8.5, -47, 5, 4, '#4f9a4c'); flor(ctx, x - 1 + i * 8.5, -50, 3.6, i % 2 ? '#ff7f9f' : '#ffffff'); } }
    janela(ctx, 162, -98, 14, 34);
    // varal de bandeirinhas na fachada
    ctx.strokeStyle = 'rgba(120, 80, 40, .6)'; ctx.lineWidth = 1.4; for (const [a, b] of [[-156, -46], [40, 148]]) { ctx.beginPath(); ctx.moveTo(a, -112); ctx.quadraticCurveTo((a + b) / 2, -98, b, -112); ctx.stroke(); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = a + (b - a) * t, y = -112 + 28 * t * (1 - t); poli(ctx, [[x - 6, y], [x + 6, y], [x, y + 11]], ['#ff7a59', '#ffc23c', '#3fb56b', '#a46de0'][i % 4]); } }
    for (const [x, r] of [[-172, 15], [-150, 11], [182, 13]]) moita(ctx, x, -6, r);
    for (const [x, y] of [[-126, 0], [-90, 2], [66, 2], [112, 0], [140, 2]]) tufo(ctx, x, y, 0.9);
  },

  // Farol listrado sobre as pedras
  farol(ctx, rnd) {
    pedra(ctx, -48, 8, 62, 40, rnd, 1); pedra(ctx, 50, 10, 58, 36, rnd, 1);
    const meia = y => 40 - (y / -224) * 15;       // o corpo afina para cima
    const faixas = 6, alto = 224;
    for (let i = 0; i < faixas; i++) {
      const y0 = -i * alto / faixas, y1 = -(i + 1) * alto / faixas, a = meia(y0), b = meia(y1), cor = i % 2 ? '#fffaf0' : '#ee5f4c';
      ctx.fillStyle = g2(ctx, -40, 0, 40, 0, tom(cor, 0.25), cor, tom(cor, -0.12), tom(cor, -0.36));
      ctx.beginPath(); ctx.moveTo(-a, y0); ctx.quadraticCurveTo(0, y0 + 9, a, y0); ctx.lineTo(b, y1); ctx.quadraticCurveTo(0, y1 + 8, -b, y1); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.moveTo(-31, -4); ctx.lineTo(-21, -222); ctx.lineTo(-14, -222); ctx.lineTo(-21, -2); ctx.fill();
    // porta e janelinhas
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(-15, 5); ctx.lineTo(-15, -30); ctx.arc(0, -30, 15, Math.PI, 0); ctx.lineTo(15, 5); ctx.fill();
    ctx.fillStyle = g2(ctx, -11, 0, 11, 0, '#5aa9df', '#2f74b0'); ctx.beginPath(); ctx.moveTo(-11, 5.5); ctx.lineTo(-11, -30); ctx.arc(0, -30, 11, Math.PI, 0); ctx.lineTo(11, 5.5); ctx.fill(); elip(ctx, 6, -14, 1.9, 1.9, '#ffd34d');
    for (const y of [-92, -160]) { ctx.fillStyle = '#8a5a35'; ctx.beginPath(); ctx.arc(0, y, 9, 0, 7); ctx.fill(); ctx.fillStyle = g2(ctx, -7, y - 7, 7, y + 7, '#d6f3ff', '#4d95bd'); ctx.beginPath(); ctx.arc(0, y, 6.6, 0, 7); ctx.fill(); linha(ctx, [[0, y - 6], [0, y + 6]], '#8a5a35', 1.6); linha(ctx, [[-6, y], [6, y]], '#8a5a35', 1.6); }
    // varanda, lanterna e cúpula
    ctx.fillStyle = g2(ctx, -36, 0, 36, 0, '#7f8b98', '#55606d', '#39424e'); ctx.beginPath(); ctx.ellipse(0, -226, 37, 9, 0, 0, 7); ctx.fill(); ctx.fillRect(-37, -234, 74, 8); elip(ctx, 0, -234, 37, 9, '#96a2ae');
    caixa(ctx, -20, -274, 40, 42, 3, '#39424e');
    ctx.fillStyle = gr(ctx, 0, -254, 30, '#fffde0', '#ffe277', '#ffb92e'); ctx.fillRect(-17, -272, 34, 36);
    ctx.strokeStyle = '#4a5563'; ctx.lineWidth = 2.4; for (const x of [-17, -6, 6, 17]) { ctx.beginPath(); ctx.moveTo(x, -273); ctx.lineTo(x, -236); ctx.stroke(); }
    ctx.strokeStyle = '#e9eef2'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = -34 + i * 8.5; ctx.beginPath(); ctx.moveTo(x, -231); ctx.lineTo(x, -247); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-35, -247); ctx.quadraticCurveTo(0, -240, 35, -247); ctx.stroke();
    ctx.fillStyle = g2(ctx, -26, 0, 26, 0, '#ff9a86', '#ee5f4c', '#b23f30'); ctx.beginPath(); ctx.moveTo(-27, -273); ctx.quadraticCurveTo(-20, -302, 0, -308); ctx.quadraticCurveTo(20, -302, 27, -273); ctx.quadraticCurveTo(0, -266, -27, -273); ctx.fill();
    linha(ctx, [[0, -306], [0, -322]], '#4a5563', 3); elip(ctx, 0, -324, 5, 5, '#ffcf4a');
    pedra(ctx, -20, 16, 40, 22, rnd, 1); pedra(ctx, 26, 17, 34, 19, rnd, 1); for (const [x, y] of [[-70, 12], [-36, 18], [10, 19], [72, 14]]) tufo(ctx, x, y, 1);
  },

  // Observatório: cúpula aberta com o telescópio apontado para o céu
  observatorio(ctx) {
    ctx.fillStyle = g2(ctx, -104, 0, 104, 0, '#c9c2b6', '#a69d90', '#7f776c'); ctx.beginPath(); ctx.ellipse(0, -10, 106, 22, 0, 0, Math.PI); ctx.lineTo(-106, -20); ctx.lineTo(106, -20); ctx.fill();
    ctx.fillStyle = g2(ctx, -96, 0, 96, 0, '#ffffff', '#f3ecdf', '#cfc4b2', '#a99d8b'); ctx.beginPath(); ctx.moveTo(-96, -104); ctx.lineTo(-96, -20); ctx.quadraticCurveTo(0, 6, 96, -20); ctx.lineTo(96, -104); ctx.closePath(); ctx.fill();
    ctx.fillStyle = g2(ctx, -96, 0, 96, 0, '#6f74d8', '#4b4fb0', '#34377f'); ctx.beginPath(); ctx.moveTo(-97, -106); ctx.lineTo(-97, -88); ctx.quadraticCurveTo(0, -64, 97, -88); ctx.lineTo(97, -106); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) { const x = -80 + i * 20, y = -84 + 12 * (1 - (x / 96) ** 2) - 2; estrelinha(ctx, x, y, i % 2 ? 4 : 5.5, '#ffe58a'); }
    // cúpula
    const cup = () => { ctx.beginPath(); ctx.moveTo(-94, -102); ctx.bezierCurveTo(-96, -168, -52, -212, 0, -212); ctx.bezierCurveTo(52, -212, 96, -168, 94, -102); ctx.quadraticCurveTo(0, -78, -94, -102); ctx.closePath(); };
    ctx.fillStyle = gr(ctx, -40, -178, 160, '#ffffff', '#cfdbe8', '#93a6bb', '#6d8199'); cup(); ctx.fill();
    ctx.save(); cup(); ctx.clip();
    ctx.strokeStyle = 'rgba(80, 100, 125, .35)'; ctx.lineWidth = 2; for (const k of [-0.75, -0.38, 0.75]) { ctx.beginPath(); ctx.moveTo(k * 94, -98); ctx.quadraticCurveTo(k * 96, -178, 0, -212); ctx.stroke(); }
    // abertura
    ctx.fillStyle = '#20264d'; ctx.beginPath(); ctx.moveTo(8, -214); ctx.quadraticCurveTo(4, -140, 14, -92); ctx.lineTo(56, -94); ctx.quadraticCurveTo(58, -160, 30, -214); ctx.fill();
    ctx.strokeStyle = '#e9eef4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(8, -214); ctx.quadraticCurveTo(4, -140, 14, -92); ctx.moveTo(30, -214); ctx.quadraticCurveTo(58, -160, 56, -94); ctx.stroke();
    ctx.restore();
    // telescópio
    ctx.save(); ctx.translate(34, -140); ctx.rotate(-0.92);
    caixa(ctx, -34, -13, 74, 26, 5, '#39424e'); ctx.fillStyle = g2(ctx, 0, -12, 0, 12, '#ffd97a', '#f0a92e', '#b9781a'); ctx.beginPath(); ctx.roundRect(-30, -11, 90, 22, 5); ctx.fill();
    caixa(ctx, 52, -14, 14, 28, 4, '#c98718'); elip(ctx, 66, 0, 4.5, 12, '#bfe8ff'); caixa(ctx, 6, -12.5, 6, 25, 2, '#c98718'); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-26, -8, 74, 4); ctx.restore();
    // porta e janelas redondas
    ctx.fillStyle = '#4b4fb0'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -40); ctx.arc(0, -40, 22, Math.PI, 0); ctx.lineTo(22, 0); ctx.quadraticCurveTo(0, 3, -22, 0); ctx.fill();
    ctx.fillStyle = g2(ctx, -17, 0, 17, 0, '#ffcf7a', '#d99a42'); ctx.beginPath(); ctx.moveTo(-17, 1); ctx.lineTo(-17, -40); ctx.arc(0, -40, 17, Math.PI, 0); ctx.lineTo(17, 1); ctx.fill(); estrelinha(ctx, 0, -40, 8, '#fff6cf'); elip(ctx, 11, -20, 2, 2, '#7e4a28');
    for (const x of [-60, 60]) { elip(ctx, x, -46, 15, 15, '#4b4fb0'); ctx.fillStyle = g2(ctx, x - 11, -57, x + 11, -35, '#d6f3ff', '#5fa9cf'); ctx.beginPath(); ctx.arc(x, -46, 11, 0, 7); ctx.fill(); linha(ctx, [[x, -57], [x, -35]], '#4b4fb0', 2); linha(ctx, [[x - 11, -46], [x + 11, -46]], '#4b4fb0', 2); }
    moita(ctx, -100, -8, 13); moita(ctx, 102, -8, 12); for (const [x, y] of [[-72, 2], [-40, 7], [44, 7], [78, 2]]) tufo(ctx, x, y, 0.9);
  },

  // Moinho de vento (as pás giram: são outro desenho)
  moinho(ctx) {
    ctx.fillStyle = '#9b9184'; ctx.beginPath(); ctx.ellipse(0, -6, 62, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g2(ctx, -56, 0, 56, 0, '#fffdf6', '#f4e6cb', '#d9c39d', '#b1966c'); ctx.beginPath(); ctx.moveTo(-54, -4); ctx.quadraticCurveTo(-42, -90, -36, -184); ctx.lineTo(36, -184); ctx.quadraticCurveTo(42, -90, 54, -4); ctx.quadraticCurveTo(0, 14, -54, -4); ctx.fill();
    ctx.strokeStyle = 'rgba(150, 115, 70, .35)'; ctx.lineWidth = 2; for (const [y, l] of [[-34, 50], [-70, 46], [-106, 43], [-142, 39]]) { ctx.beginPath(); ctx.moveTo(-l, y); ctx.quadraticCurveTo(0, y + 12, l, y); ctx.stroke(); }
    for (let i = 0; i < 12; i++) caixa(ctx, -40 + (i * 31) % 78, -160 + (i * 41) % 140, 13, 6, 2, 'rgba(180, 145, 95, .28)');
    ctx.fillStyle = g2(ctx, -48, 0, 48, 0, '#ff9d7a', '#e2674c', '#a8432f'); ctx.beginPath(); ctx.moveTo(-48, -180); ctx.quadraticCurveTo(-34, -238, 0, -248); ctx.quadraticCurveTo(34, -238, 48, -180); ctx.quadraticCurveTo(0, -166, -48, -180); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 40, 25, .4)'; ctx.lineWidth = 2; for (const k of [0.35, 0.65]) { ctx.beginPath(); ctx.moveTo(-48 + 30 * k, -180 - 56 * k); ctx.quadraticCurveTo(0, -168 - 56 * k, 48 - 30 * k, -180 - 56 * k); ctx.stroke(); }
    ctx.fillStyle = '#8a5a35'; ctx.beginPath(); ctx.moveTo(-18, 5); ctx.lineTo(-18, -42); ctx.arc(0, -42, 18, Math.PI, 0); ctx.lineTo(18, 5); ctx.fill();
    ctx.fillStyle = g2(ctx, -14, 0, 14, 0, '#7fce7a', '#3f9a55'); ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-14, -42); ctx.arc(0, -42, 14, Math.PI, 0); ctx.lineTo(14, 6); ctx.fill(); elip(ctx, 8, -20, 2, 2, '#ffd34d');
    janela(ctx, -10, -124, 20, 26, '#8a5a35', true);
    for (const x of [-52, 50]) moita(ctx, x, -4, 12); tufo(ctx, -30, 8); tufo(ctx, 32, 8);
  },
  'moinho-pas'(ctx) {
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2);
      linha(ctx, [[0, 0], [0, -104]], '#7e4a28', 6); linha(ctx, [[-0.8, 0], [-0.8, -104]], '#c98d55', 2.4);
      ctx.fillStyle = g2(ctx, 3, 0, 32, 0, '#ffffff', '#efe3cd'); ctx.beginPath(); ctx.moveTo(3, -24); ctx.lineTo(29, -30); ctx.lineTo(31, -102); ctx.lineTo(3, -102); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b98552'; ctx.lineWidth = 2; ctx.stroke(); for (const y of [-42, -60, -78]) linha(ctx, [[3, y], [30, y - 3]], 'rgba(160, 110, 65, .55)', 1.6); linha(ctx, [[16.5, -27], [17, -102]], 'rgba(160, 110, 65, .55)', 1.6);
      ctx.restore();
    }
    elip(ctx, 0, 0, 10, 10, '#7e4a28'); elip(ctx, -2, -2, 6, 6, '#e0a766');
  },

  // Coreto da Ilha das Artes, com telhado de gomos coloridos e uma nota musical no alto
  coreto(ctx) {
    // base com degraus
    ctx.fillStyle = '#8f7a94'; ctx.beginPath(); ctx.ellipse(0, -12, 134, 34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g2(ctx, -134, 0, 134, 0, '#f6e4ee', '#dcc1d2', '#ab8ba4'); ctx.beginPath(); ctx.moveTo(-130, -34); ctx.lineTo(-130, -14); ctx.bezierCurveTo(-110, 18, 110, 18, 130, -14); ctx.lineTo(130, -34); ctx.closePath(); ctx.fill();
    for (let i = -5; i <= 5; i++) { const x = i * 24; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(255, 122, 150, .42)'; ctx.beginPath(); ctx.ellipse(x, -4 - (x / 130) ** 2 * 10, 8, 5.5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = gr(ctx, -30, -46, 150, '#fff6e4', '#f0d6b0', '#cfa877'); ctx.beginPath(); ctx.ellipse(0, -36, 130, 32, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(150, 105, 60, .28)'; ctx.lineWidth = 1.6; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 29, -36 - 30 * Math.sqrt(1 - (i * 29 / 130) ** 2)); ctx.lineTo(i * 29, -36 + 30 * Math.sqrt(1 - (i * 29 / 130) ** 2)); ctx.stroke(); }
    const coluna = (x, y, k) => { const l = 11 * k; ctx.fillStyle = g2(ctx, x - l / 2, 0, x + l / 2, 0, '#ffffff', '#f1e6ee', '#bfa7bd'); ctx.fillRect(x - l / 2, y - 118 * k, l, 118 * k); caixa(ctx, x - l * 0.9, y - 6, l * 1.8, 7, 2, '#ffcf4a'); caixa(ctx, x - l * 0.9, y - 120 * k, l * 1.8, 7, 2, '#ffcf4a'); };
    const grade = (x0, y0, x1, y1) => { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x0, y0 - 32); ctx.lineTo(x1, y1 - 32); ctx.stroke(); ctx.lineWidth = 2; const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 9)); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 32); ctx.stroke(); } };
    // fundo
    grade(-112, -46, -48, -62); grade(-48, -62, 48, -62); grade(48, -62, 112, -46); coluna(-48, -62, 0.92); coluna(48, -62, 0.92);
    // instrumentos no palco: tambor e violão
    ctx.fillStyle = g2(ctx, -30, 0, 12, 0, '#ff9d8c', '#e8604c', '#b04334'); ctx.fillRect(-30, -62, 40, 24); elip(ctx, -10, -38, 20, 6, '#b04334'); elip(ctx, -10, -62, 20, 6.5, '#fff6e4'); ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-30, -60); for (let i = 1; i <= 6; i++) ctx.lineTo(-30 + i * 6.7, i % 2 ? -40 : -58); ctx.stroke();
    ctx.save(); ctx.translate(38, -40); ctx.rotate(0.28); elip(ctx, 0, -8, 13, 12, '#c97b2e'); elip(ctx, 0, -25, 10, 9, '#e09a45'); elip(ctx, 0, -17, 4, 4, '#5b3820'); caixa(ctx, -2.5, -62, 5, 36, 1, '#7e4a28'); caixa(ctx, -4.5, -70, 9, 10, 2, '#5b3820'); ctx.restore();
    // frente (com passagem no meio)
    coluna(-116, -40, 1); coluna(116, -40, 1); coluna(-52, -10, 1.06); coluna(52, -10, 1.06);
    grade(-112, -38, -56, -12); grade(56, -12, 112, -38);
    caixa(ctx, -38, -10, 76, 9, 3, '#fff6e4'); caixa(ctx, -46, -2, 92, 9, 3, '#e2c8d8'); caixa(ctx, -46, -2, 92, 3.5, 3, '#fff'); caixa(ctx, -38, -10, 76, 3.5, 3, '#ffffff');
    // telhado em gomos
    const topo = [0, -238], borda = [[-140, -152], [-104, -136], [-54, -124], [0, -120], [54, -124], [104, -136], [140, -152]], cores = ['#ff8fb0', '#fff3dc', '#5cc7cf', '#fff3dc', '#ffc23c', '#fff3dc'];
    for (let i = 0; i < 6; i++) { const [a, b] = [borda[i], borda[i + 1]]; ctx.fillStyle = cores[i]; ctx.beginPath(); ctx.moveTo(...topo); ctx.quadraticCurveTo(a[0] * 0.64, -176, ...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12, ...b); ctx.quadraticCurveTo(b[0] * 0.64, -176, ...topo); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(...topo); ctx.quadraticCurveTo(-90, -176, -140, -152); ctx.lineTo(0, -110); ctx.lineTo(140, -152); ctx.quadraticCurveTo(90, -176, ...topo); ctx.clip(); ctx.fillStyle = g2(ctx, -120, -200, 130, -130, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(90, 40, 80, .32)'); ctx.fillRect(-150, -250, 300, 150); ctx.restore();
    for (let i = 0; i < 6; i++) { const [a, b] = [borda[i], borda[i + 1]]; for (let k = 0; k < 3; k++) { const t = (k + 0.5) / 3, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + 5; elip(ctx, x, y, 9, 8, i % 2 ? '#ffffff' : tom(cores[i], -0.08)); } }
    elip(ctx, 0, -238, 9, 7, '#ffcf4a'); linha(ctx, [[0, -240], [0, -262]], '#b9812c', 3);
    ctx.fillStyle = '#9257cf'; elip(ctx, -4, -250, 6.5, 5, '#9257cf', -0.35); linha(ctx, [[1.6, -251], [1.6, -272]], '#9257cf', 3); ctx.beginPath(); ctx.moveTo(1, -273); ctx.quadraticCurveTo(12, -268, 11, -258); ctx.quadraticCurveTo(8, -265, 1, -265); ctx.fill();
  },

  // Balão de ar quente preso por uma corda
  balao(ctx) {
    linha(ctx, [[0, -2], [-2, -74]], '#8a5a35', 2.6); elip(ctx, 0, -1, 7, 3, '#7e4a28'); linha(ctx, [[-6, 0], [6, 0]], '#5b3820', 4);
    const cores = ['#ee5f4c', '#ffb13c', '#ffe069', '#58c06b', '#3aa0de', '#9465d3', '#ee5f4c'], cx = 0, cy = -240, R = 84;
    const forma = () => { ctx.beginPath(); ctx.moveTo(-16, -142); ctx.bezierCurveTo(-46, -178, -R, -196, -R, cy); ctx.bezierCurveTo(-R, -300, -46, -326, 0, -326); ctx.bezierCurveTo(46, -326, R, -300, R, cy); ctx.bezierCurveTo(R, -196, 46, -178, 16, -142); ctx.closePath(); };
    ctx.save(); forma(); ctx.clip();
    for (let i = 0; i < 7; i++) { const a = -1 + i * 2 / 7, b = -1 + (i + 1) * 2 / 7, xa = Math.sin(a * 1.5) / Math.sin(1.5), xb = Math.sin(b * 1.5) / Math.sin(1.5); ctx.fillStyle = cores[i]; ctx.beginPath(); ctx.moveTo(0, -330); ctx.bezierCurveTo(xa * 60, -326, xa * (R + 2), -300, xa * (R + 2), cy); ctx.bezierCurveTo(xa * (R + 2), -196, xa * 40, -170, xa * 16, -138); ctx.lineTo(xb * 16, -138); ctx.bezierCurveTo(xb * 40, -170, xb * (R + 2), -196, xb * (R + 2), cy); ctx.bezierCurveTo(xb * (R + 2), -300, xb * 60, -326, 0, -330); ctx.fill(); }
    ctx.fillStyle = 'rgba(255, 248, 236, .92)'; ctx.beginPath(); ctx.moveTo(-90, -250); ctx.quadraticCurveTo(0, -226, 90, -250); ctx.lineTo(90, -226); ctx.quadraticCurveTo(0, -200, -90, -226); ctx.fill(); for (let i = -3; i <= 3; i++) estrelinha(ctx, i * 24, -226 - (i / 3.5) ** 2 * 10, 7, i % 2 ? '#ee5f4c' : '#3aa0de');
    ctx.fillStyle = gr(ctx, cx - 34, cy - 44, 150, 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)', 'rgba(60, 20, 60, .38)'); ctx.fillRect(-100, -340, 200, 210); ctx.restore();
    ctx.strokeStyle = '#7e4a28'; ctx.lineWidth = 2; for (const [a, b] of [[-15, -19], [-5, -7], [5, 7], [15, 19]]) { ctx.beginPath(); ctx.moveTo(a, -142); ctx.lineTo(b, -106); ctx.stroke(); }
    ctx.fillStyle = '#ffb13c'; ctx.beginPath(); ctx.moveTo(-5, -118); ctx.quadraticCurveTo(0, -138, 5, -118); ctx.fill();
    ctx.fillStyle = g2(ctx, -21, 0, 21, 0, '#e2aa6a', '#b9773f', '#80512f'); ctx.beginPath(); ctx.moveTo(-22, -106); ctx.lineTo(22, -106); ctx.lineTo(18, -74); ctx.quadraticCurveTo(0, -68, -18, -74); ctx.fill();
    ctx.strokeStyle = 'rgba(90, 50, 25, .5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) linha(ctx, [[-20 + i, -99 + i * 7], [20 - i, -99 + i * 7]], 'rgba(90, 50, 25, .45)', 1.5); for (let i = -2; i <= 2; i++) linha(ctx, [[i * 8, -105], [i * 7, -73]], 'rgba(90, 50, 25, .35)', 1.4); caixa(ctx, -25, -110, 50, 7, 3.5, '#7e4a28');
  },

  // Morro verde e arredondado, com degraus de luz, pedras e moitas
  morro(ctx, rnd, v) {
    const alto = 168 + (v % 3) * 8, esp = v % 2 ? -1 : 1;
    ctx.save(); ctx.scale(esp, 1);
    const corpo = (l, h, dx, cores) => { ctx.fillStyle = g2(ctx, dx - l * 0.7 * esp, -h, dx + l * 0.6 * esp, 0, ...cores); ctx.beginPath(); ctx.moveTo(dx - l, 0); ctx.bezierCurveTo(dx - l * 0.8, -h * 0.3, dx - l * 0.56, -h * 0.96, dx - l * 0.12, -h); ctx.bezierCurveTo(dx + l * 0.34, -h * 1.02, dx + l * 0.66, -h * 0.46, dx + l, 0); ctx.quadraticCurveTo(dx, 18, dx - l, 0); ctx.fill(); };
    corpo(168, alto * 0.72, 92, ['#8fd06a', '#5fb052', '#3f8c49']);
    corpo(212, alto, -44, ['#bfe886', '#86ca5f', '#5aa950', '#43914a']);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-256, 0); ctx.bezierCurveTo(-213, -alto * 0.3, -162, -alto * 0.96, -70, -alto); ctx.bezierCurveTo(28, -alto * 1.02, 96, -alto * 0.46, 168, 0); ctx.quadraticCurveTo(-44, 18, -256, 0); ctx.clip();
    for (let i = 0; i < 5; i++) { const y = -alto * (0.18 + i * 0.17), l = 190 - i * 34; ctx.strokeStyle = 'rgba(48, 122, 62, .28)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-44 - l, y + 20); ctx.quadraticCurveTo(-50, y - 26, -44 + l, y + 24); ctx.stroke(); ctx.strokeStyle = 'rgba(216, 246, 160, .5)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-44 - l, y + 13); ctx.quadraticCurveTo(-50, y - 33, -44 + l, y + 17); ctx.stroke(); }
    for (let i = 0; i < 90; i++) { const x = rnd.entre(-240, 160), y = rnd.entre(-alto, 0); ctx.globalAlpha = rnd.entre(0.25, 0.55); elip(ctx, x, y, rnd.entre(3, 8), rnd.entre(1.4, 2.6), i % 2 ? '#bfe886' : '#4d9f4b', rnd.entre(-0.5, 0.5)); } ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) flor(ctx, rnd.entre(-200, 120), rnd.entre(-alto * 0.75, -16), rnd.entre(2.6, 3.8), ['#ffffff', '#ffd34d', '#ff9fc0'][i % 3]);
    ctx.restore();
    pedra(ctx, 150, 2, 54, 34, rnd, 0); pedra(ctx, 190, 8, 34, 20, rnd, 0); moita(ctx, -222, -4, 17); moita(ctx, -190, 2, 13, '#6cb85a'); moita(ctx, 214, -2, 15);
    for (let i = 0; i < 12; i++) tufo(ctx, -230 + i * 40 + rnd.entre(-8, 8), 6 + rnd.entre(-2, 4), rnd.entre(0.8, 1.2));
    ctx.restore();
  },

  // Montanha de pedra com cachoeira (a água que cai é animada pela cena)
  montanha(ctx, rnd) {
    // pico: polígono com a face clara à esquerda e a escura à direita
    const pico = (cx, base, l, h, cores, verde) => {
      const [luz, meia, escura, funda] = cores, topo = [cx + l * 0.02, base - h];
      const esq = [[cx - l, base], [cx - l * 0.82, base - h * 0.22], [cx - l * 0.64, base - h * 0.34], [cx - l * 0.5, base - h * 0.56], [cx - l * 0.3, base - h * 0.7], [cx - l * 0.17, base - h * 0.92], topo];
      const dir = [topo, [cx + l * 0.18, base - h * 0.88], [cx + l * 0.32, base - h * 0.66], [cx + l * 0.52, base - h * 0.52], [cx + l * 0.66, base - h * 0.3], [cx + l * 0.86, base - h * 0.18], [cx + l, base]];
      const crista = [topo, [cx + l * 0.08, base - h * 0.78], [cx - l * 0.03, base - h * 0.58], [cx + l * 0.11, base - h * 0.36], [cx + l * 0.02, base - h * 0.16], [cx + l * 0.1, base]];
      poli(ctx, [...esq, ...crista.slice(1)], g2(ctx, cx - l * 0.7, base - h, cx, base, luz, meia));
      poli(ctx, [...dir, ...crista.slice(1).reverse()], g2(ctx, cx, base - h, cx + l, base, escura, funda));
      // lascas claras e escuras
      for (let i = 0; i < 16; i++) { const t = rnd.entre(0.08, 0.9), lado = i % 2 ? 1 : -1, lim = l * t * 0.84, x = cx + lado * rnd.entre(lim * 0.2, lim * 0.85), y = base - h * (1 - t), k = rnd.entre(12, 30) * (0.6 + t * 0.7); poli(ctx, [[x - k, y + k * 0.7], [x - k * 0.2, y - k * 0.6], [x + k * 0.7, y], [x + k * 0.3, y + k]], lado < 0 ? comAlfa(i % 4 ? '#fff6e2' : '#8c7a66', 0.3) : comAlfa(i % 4 === 1 ? '#c7b094' : '#4e4238', 0.3)); }
      if (verde) for (const [px, py, lx] of [[-0.56, 0.5, 0.26], [-0.28, 0.78, 0.22], [0.38, 0.56, 0.26], [0.68, 0.26, 0.24], [-0.78, 0.24, 0.24], [0.06, 0.97, 0.16]]) { const x = cx + px * l, y = base - py * h, w = lx * l; ctx.fillStyle = g2(ctx, x - w, y - 18, x + w, y + 14, '#a8dd72', '#69b655', '#3f8c49'); ctx.beginPath(); ctx.moveTo(x - w, y + 6); ctx.quadraticCurveTo(x - w * 0.6, y - 18, x, y - 14); ctx.quadraticCurveTo(x + w * 0.7, y - 16, x + w, y + 8); for (let i = 0; i <= 8; i++) { const t = i / 8, X = x + w - 2 * w * t; ctx.quadraticCurveTo(X + w / 8, y + 22 + (i % 2) * 8, X, y + 8); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(224, 248, 170, .6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w * 0.9, y + 1); ctx.quadraticCurveTo(x - w * 0.5, y - 17, x, y - 14); ctx.stroke(); }
    };
    const longe = ['#cfe0d8', '#a9c4bd', '#8aa9a6', '#6f908f'], perto = ['#e8d6ba', '#c5ad8e', '#93806b', '#66574a'];
    pico(-236, -14, 230, 292, longe, false); pico(262, -14, 214, 262, longe, false);
    pico(-318, 0, 176, 196, perto, true); pico(330, 0, 168, 178, perto, true);
    pico(0, 4, 300, 438, perto, true);
    // leito da cachoeira: fenda escura com pedras molhadas
    ctx.fillStyle = g2(ctx, -40, 0, 44, 0, '#5e6d72', '#48575d', '#38464b'); ctx.beginPath(); ctx.moveTo(-26, -262); ctx.quadraticCurveTo(-34, -200, -30, -150); ctx.lineTo(-46, -140); ctx.quadraticCurveTo(-54, -60, -58, 8); ctx.lineTo(60, 8); ctx.quadraticCurveTo(54, -60, 46, -140); ctx.lineTo(30, -150); ctx.quadraticCurveTo(34, -200, 24, -262); ctx.closePath(); ctx.fill();
    ctx.fillStyle = g2(ctx, 0, -262, 0, 8, '#bff0f7', '#7cd3ea', '#a9e8f3', '#e8fbff'); ctx.beginPath(); ctx.moveTo(-19, -264); ctx.quadraticCurveTo(-26, -200, -22, -146); ctx.lineTo(-37, -134); ctx.quadraticCurveTo(-44, -60, -46, 8); ctx.lineTo(48, 8); ctx.quadraticCurveTo(44, -60, 37, -134); ctx.lineTo(22, -146); ctx.quadraticCurveTo(26, -200, 17, -264); ctx.closePath(); ctx.fill();
    for (const [x, y, l, a, p] of [[-46, -132, 40, 24, 1], [46, -130, 38, 24, 1], [-38, -262, 30, 20, 1], [36, -260, 30, 20, 1], [-74, 10, 50, 34, 1], [78, 12, 54, 36, 1]]) pedra(ctx, x, y, l, a, rnd, p);
    // pinheirinhos e moitas no pé da montanha
    for (const [x, y, e] of [[-424, 6, 1], [-376, 12, 1.25], [-250, 14, 1.1], [-150, 14, 1], [146, 14, 1.05], [246, 14, 1.25], [398, 10, 1.1], [440, 4, 0.9], [-196, -196, 0.6], [156, -204, 0.6], [-330, -150, 0.6], [352, -136, 0.6]]) pinheiro(ctx, x, y, e);
    for (const [x, y, r] of [[-452, 6, 16], [-318, 14, 18], [-210, 16, 14], [196, 16, 16], [320, 14, 18], [462, 4, 13]]) moita(ctx, x, y, r);
    for (let i = 0; i < 20; i++) { const x = -450 + i * 47; if (Math.abs(x) > 104) tufo(ctx, x, 18 + rnd.entre(-3, 4), rnd.entre(0.9, 1.3)); }
  },

  rocha(ctx, rnd, v) {
    const p = v >= 10 ? 1 : v >= 5 ? 2 : 0, f = v % 5;
    if (f === 0) { pedra(ctx, 0, 6, 84, 56, rnd, p); pedra(ctx, 34, 10, 40, 24, rnd, p); }
    else if (f === 1) { pedra(ctx, -20, 5, 56, 62, rnd, p); pedra(ctx, 24, 9, 60, 36, rnd, p); }
    else if (f === 2) { pedra(ctx, 14, 4, 60, 40, rnd, p); pedra(ctx, -26, 9, 44, 28, rnd, p); }
    else if (f === 3) { pedra(ctx, 0, 6, 62, 36, rnd, p); }
    else { pedra(ctx, -30, 6, 40, 30, rnd, p); pedra(ctx, 8, 9, 46, 46, rnd, p); pedra(ctx, 40, 8, 34, 22, rnd, p); }
    if (p !== 2) for (const x of [-40, -8, 36]) tufo(ctx, x, 11, 0.9);
  },

  // Cerquinha branca (um lance na horizontal; na vertical, vista de lado)
  cerca(ctx) {
    ctx.fillStyle = 'rgba(80, 60, 40, .25)'; ctx.fillRect(-32, -26, 68, 5); ctx.fillStyle = '#fff8ec'; ctx.fillRect(-34, -29, 68, 6); ctx.fillRect(-34, -14, 68, 6); ctx.fillStyle = '#d9c9ae'; ctx.fillRect(-34, -24.5, 68, 1.8); ctx.fillRect(-34, -9.5, 68, 1.8);
    for (let i = 0; i < 5; i++) { const x = -32 + i * 14.2; ctx.fillStyle = g2(ctx, x, 0, x + 8, 0, '#ffffff', '#f4e8d2', '#cdb998'); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, -34); ctx.lineTo(x + 4, -41); ctx.lineTo(x + 8, -34); ctx.lineTo(x + 8, 0); ctx.closePath(); ctx.fill(); }
    tufo(ctx, -20, 3, 0.7); tufo(ctx, 18, 3, 0.7);
  },
  'cerca-v'(ctx) { for (let i = 0; i < 5; i++) { const y = -44 + i * 11; ctx.fillStyle = g2(ctx, -4, 0, 4, 0, '#ffffff', '#efe1c8', '#bfa985'); ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(-4, y - 24); ctx.lineTo(0, y - 31); ctx.lineTo(4, y - 24); ctx.lineTo(4, y); ctx.closePath(); ctx.fill(); } },

  colmeia(ctx) {
    for (const x of [-16, 12]) ctx.fillStyle = '#7e4a28', ctx.fillRect(x, -10, 5, 11);
    for (const [y, a, cor] of [[-28, 20, '#ffd257'], [-46, 18, '#fff3d6']]) { ctx.fillStyle = g2(ctx, -21, 0, 21, 0, tom(cor, 0.3), cor, tom(cor, -0.26)); ctx.beginPath(); ctx.roundRect(-21, y, 42, a, 2.5); ctx.fill(); linha(ctx, [[-8, y + a * 0.5], [8, y + a * 0.5]], 'rgba(120, 80, 30, .55)', 3); }
    poli(ctx, [[-26, -46], [26, -46], [22, -56], [-22, -56]], '#9aa5b0'); poli(ctx, [[-26, -46], [-10, -46], [-10, -56], [-22, -56]], '#c9d2da'); caixa(ctx, -9, -13, 18, 4, 2, '#5b3820');
    for (const [x, y] of [[-24, -36], [22, -60], [27, -22], [-4, -62]]) { elip(ctx, x - 1.5, y - 3, 3, 2, 'rgba(255,255,255,.9)', -0.5); elip(ctx, x, y, 3.6, 2.6, '#ffc531'); linha(ctx, [[x, y - 2.4], [x, y + 2.4]], '#3b2a1a', 1.4); }
    tufo(ctx, -24, 4, 0.8); tufo(ctx, 24, 4, 0.8);
  },
  carrinho(ctx, rnd, v) {
    linha(ctx, [[34, -26], [58, -36]], '#7e4a28', 5); linha(ctx, [[30, -14], [36, 0]], '#5b3820', 5);
    for (let i = 0; i < 9; i++) { const x = -24 + (i % 5) * 11 + (i > 4 ? 6 : 0), y = -40 - (i > 4 ? 9 : 0); ctx.fillStyle = gr(ctx, x - 2, y - 2, 9, ...(v % 2 ? ['#ffb3a0', '#ee5c48', '#b93a2b'] : ['#ffd08a', '#f7953c', '#d06a1c'])); ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
    ctx.fillStyle = g2(ctx, -40, -40, 36, -12, '#7fce7a', '#4aa356', '#2f7d49'); ctx.beginPath(); ctx.moveTo(-42, -38); ctx.lineTo(40, -38); ctx.lineTo(26, -12); ctx.lineTo(-26, -12); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-41, -38, 80, 4);
    elip(ctx, -30, -8, 11, 11, '#3b3a4a'); elip(ctx, -30, -8, 6.5, 6.5, '#c9d2da'); elip(ctx, -30, -8, 2.4, 2.4, '#55606d'); tufo(ctx, 8, 3, 0.8);
  },
  espantalho(ctx) {
    linha(ctx, [[0, 0], [0, -92]], '#8a5a35', 7); linha(ctx, [[-44, -74], [44, -74]], '#8a5a35', 6);
    ctx.strokeStyle = '#f0c35a'; ctx.lineWidth = 2.6; for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(s * 42, -74); ctx.lineTo(s * 54, -74 + i * 5); ctx.stroke(); }
    ctx.fillStyle = g2(ctx, -30, 0, 30, 0, '#7cc0ee', '#4a8fc1', '#336d99'); ctx.beginPath(); ctx.moveTo(-42, -82); ctx.lineTo(42, -82); ctx.lineTo(42, -66); ctx.lineTo(21, -66); ctx.lineTo(24, -24); ctx.lineTo(-24, -24); ctx.lineTo(-21, -66); ctx.lineTo(-42, -66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; for (const x of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x, -80); ctx.lineTo(x, -26); ctx.stroke(); } for (const y of [-54, -40]) { ctx.beginPath(); ctx.moveTo(-22, y); ctx.lineTo(23, y); ctx.stroke(); } caixa(ctx, 4, -46, 12, 12, 2, '#ff9d5c');
    ctx.fillStyle = gr(ctx, -5, -108, 24, '#ffeec4', '#f3d08c', '#d9a95b'); ctx.beginPath(); ctx.arc(0, -101, 18, 0, 7); ctx.fill();
    elip(ctx, -6, -103, 2.2, 2.8, '#3b2a1a'); elip(ctx, 6, -103, 2.2, 2.8, '#3b2a1a'); poli(ctx, [[-2.5, -99], [2.5, -99], [0, -94]], '#ee7a3c'); ctx.strokeStyle = '#8a4b12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -97, 8, 0.4, 2.74); ctx.stroke(); elip(ctx, -11, -96, 3, 2, 'rgba(255,120,100,.5)'); elip(ctx, 11, -96, 3, 2, 'rgba(255,120,100,.5)');
    elip(ctx, 0, -113, 28, 7, '#c98d3a'); ctx.fillStyle = g2(ctx, -15, 0, 15, 0, '#ffd98a', '#e5a94a', '#b97d2a'); ctx.beginPath(); ctx.moveTo(-15, -114); ctx.quadraticCurveTo(-12, -131, 0, -130); ctx.quadraticCurveTo(12, -131, 15, -114); ctx.quadraticCurveTo(0, -109, -15, -114); ctx.fill(); linha(ctx, [[-14, -115], [14, -115]], '#e8604c', 4);
    tufo(ctx, -8, 3); tufo(ctx, 9, 3);
  },
  girassol(ctx, rnd, v) {
    const hastes = v % 2 ? [[-26, -58, 0.85], [8, -80, 1], [30, -54, 0.78]] : [[-20, -78, 1], [16, -60, 0.9], [32, -84, 0.85], [-36, -48, 0.7]];
    for (const [x, y, e] of hastes) { ctx.strokeStyle = '#3f8c49'; ctx.lineWidth = 4 * e; ctx.beginPath(); ctx.moveTo(x * 0.6, 0); ctx.quadraticCurveTo(x * 0.7, y * 0.5, x, y); ctx.stroke(); elip(ctx, x * 0.8 - 8, y * 0.45, 10 * e, 4.4 * e, '#62b153', 0.5); elip(ctx, x * 0.76 + 9, y * 0.3, 10 * e, 4.4 * e, '#4d9f4b', -0.5); }
    for (const [x, y, e] of hastes) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; elip(ctx, x + Math.cos(a) * 12 * e, y + Math.sin(a) * 12 * e, 7.5 * e, 3.6 * e, i % 2 ? '#ffd23f' : '#ffb92e', a); } ctx.fillStyle = gr(ctx, x - 2, y - 2, 11 * e, '#a8652a', '#7e4a28', '#4a2e1f'); ctx.beginPath(); ctx.arc(x, y, 9 * e, 0, 7); ctx.fill(); }
    for (const x of [-18, 2, 20]) tufo(ctx, x, 4);
  },
  'guarda-sol'(ctx, rnd, v) {
    const cor = ['#ff7a59', '#3aa7e0', '#ffc23c', '#a46de0'][v % 4];
    poli(ctx, [[-66, -2], [2, -8], [16, 12], [-54, 18]], cor); ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const k of [0.22, 0.52, 0.82]) poli(ctx, [[-66 + 68 * k - 5, -2 - 6 * k], [-66 + 68 * k + 5, -2.8 - 6 * k], [-54 + 70 * k + 5, 17.4 - 6 * k], [-54 + 70 * k - 5, 18 - 6 * k]], 'rgba(255,255,255,.8)');
    linha(ctx, [[2, 4], [-6, -104]], '#c9a06a', 5); linha(ctx, [[0.8, 4], [-7, -104]], '#fff1d6', 1.6);
    const topo = [-7, -120];
    const borda = [[-72, -66], [-50, -78], [-20, -78], [14, -72], [42, -58], [60, -40]];
    for (let i = 0; i < 5; i++) { const [a, b] = [borda[i], borda[i + 1]]; ctx.fillStyle = i % 2 ? '#fff8ec' : cor; ctx.beginPath(); ctx.moveTo(...topo); ctx.quadraticCurveTo(topo[0] + (a[0] - topo[0]) * 0.7, topo[1] + (a[1] - topo[1]) * 0.25, ...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 8, ...b); ctx.quadraticCurveTo(topo[0] + (b[0] - topo[0]) * 0.7, topo[1] + (b[1] - topo[1]) * 0.25, ...topo); ctx.fill(); }
    ctx.fillStyle = 'rgba(60, 30, 50, .16)'; ctx.beginPath(); ctx.moveTo(...topo); ctx.quadraticCurveTo(30, -108, 60, -40); ctx.lineTo(14, -72); ctx.fill(); elip(ctx, ...topo, 4, 4, '#fff1d6');
    elip(ctx, 46, 6, 9, 9, '#ffffff'); ctx.save(); ctx.beginPath(); ctx.arc(46, 6, 9, 0, 7); ctx.clip(); poli(ctx, [[46, 6], [36, -4], [50, -6]], '#ff7a59'); poli(ctx, [[46, 6], [58, 2], [54, 18]], '#3fa9e0'); poli(ctx, [[46, 6], [40, 18], [34, 6]], '#ffc23c'); ctx.restore();
  },
  castelo(ctx) {
    const cor = ['#ffedbe', '#f0cf8b', '#cfa562'];
    elip(ctx, 0, 0, 42, 9, '#e2bf80');
    for (const [x, y, l, a] of [[-24, 0, 20, 34], [22, 0, 20, 32], [0, 2, 40, 24], [0, -10, 20, 38]]) { ctx.fillStyle = g2(ctx, x - l / 2, 0, x + l / 2, 0, ...cor); ctx.beginPath(); ctx.moveTo(x - l / 2 - 2, y); ctx.lineTo(x - l / 2, y - a); ctx.lineTo(x + l / 2, y - a); ctx.lineTo(x + l / 2 + 2, y); ctx.fill(); ctx.fillStyle = cor[1]; for (let i = 0; i < 3; i++) ctx.fillRect(x - l / 2 + i * l * 0.38, y - a - 5, l * 0.24, 6); }
    ctx.fillStyle = '#a8793c'; ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(-6, -9); ctx.arc(0, -9, 6, Math.PI, 0); ctx.lineTo(6, 1); ctx.fill(); for (const x of [-24, 22]) elip(ctx, x, -21, 2.6, 3.6, '#a8793c');
    linha(ctx, [[0, -50], [0, -61]], '#8a5a35', 2); poli(ctx, [[1, -61], [13, -57], [1, -53]], '#ff7a59');
    ctx.fillStyle = '#ee5f4c'; poli(ctx, [[34, 2], [46, 2], [44, -11], [36, -11]], '#3aa7e0'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(40, -11, 5.5, Math.PI, 0); ctx.stroke();
  },
  escorregador(ctx) {
    for (const x of [-52, -34]) linha(ctx, [[x, 0], [x + 6, -92]], '#c9423a', 6), linha(ctx, [[x - 1, 0], [x + 5, -92]], '#ff8d7a', 2); for (let i = 1; i < 6; i++) linha(ctx, [[-51 + i, -i * 14.5], [-34 + i, -i * 14.5]], '#ffcf4a', 5);
    ctx.fillStyle = g2(ctx, -30, -90, 60, 0, '#8fdcff', '#3aa7e0', '#2380b5'); ctx.beginPath(); ctx.moveTo(-44, -90); ctx.lineTo(-22, -90); ctx.bezierCurveTo(8, -84, 14, -20, 62, -16); ctx.lineTo(66, 0); ctx.bezierCurveTo(0, 2, -2, -68, -44, -72); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(-26, -90); ctx.bezierCurveTo(8, -84, 14, -20, 62, -16); ctx.stroke(); ctx.strokeStyle = '#1d6d9c'; ctx.beginPath(); ctx.moveTo(-42, -73); ctx.bezierCurveTo(-2, -68, 0, 2, 66, 0); ctx.stroke();
    linha(ctx, [[14, -26], [14, 0]], '#c9423a', 5); caixa(ctx, -58, -96, 38, 8, 3, '#ffcf4a');
    linha(ctx, [[-50, -94], [-50, -118]], '#c9423a', 4.5); linha(ctx, [[-26, -94], [-26, -118]], '#c9423a', 4.5); poli(ctx, [[-60, -110], [-16, -110], [-38, -124]], '#58c06b'); for (const x of [-56, -30, 20, 60]) tufo(ctx, x, 4, 0.9);
  },
  blocos(ctx, rnd, v) {
    const cubo = (x, y, t, letra, cor) => { poli(ctx, [[x + t, y], [x + t * 1.28, y - t * 0.22], [x + t * 1.28, y - t * 1.22], [x + t, y - t]], tom(cor, -0.3)); poli(ctx, [[x, y - t], [x + t, y - t], [x + t * 1.28, y - t * 1.22], [x + t * 0.28, y - t * 1.22]], tom(cor, 0.42)); ctx.fillStyle = g2(ctx, x, y - t, x + t, y, tom(cor, 0.18), cor); ctx.fillRect(x, y - t, t, t); caixa(ctx, x + 3.5, y - t + 3.5, t - 7, t - 7, 4, '#fff8ec'); texto(ctx, letra, x + t / 2, y - t / 2 + 1, t * 0.66, tom(cor, -0.12)); };
    const l = v % 2 ? ['1', '2', '3'] : ['A', 'B', 'C'];
    cubo(-46, 2, 34, l[0], '#ee5f4c'); cubo(4, 2, 34, l[1], '#3aa0de'); cubo(-22, -40, 32, l[2], '#f5a92e'); tufo(ctx, -48, 5, 0.8); tufo(ctx, 48, 5, 0.8);
  },
  lapis(ctx, rnd, v) {
    const cor = ['#ee5f4c', '#ffc23c', '#3fb56b', '#3aa0de', '#a46de0', '#ff8fb5'][v % 6];
    ctx.fillStyle = g2(ctx, -9, 0, 9, 0, tom(cor, 0.35), cor, tom(cor, -0.3)); ctx.fillRect(-9, -62, 18, 63); linha(ctx, [[-3, -62], [-3, 0]], comAlfa('#ffffff', 0.35), 2); linha(ctx, [[4, -62], [4, 0]], 'rgba(60, 30, 40, .2)', 2);
    poli(ctx, [[-9, -62], [9, -62], [0, -88]], g2(ctx, -9, 0, 9, 0, '#ffe6bd', '#dcae74')); poli(ctx, [[-3.3, -78.5], [3.3, -78.5], [0, -88]], tom(cor, -0.2)); tufo(ctx, -7, 3, 0.7); tufo(ctx, 7, 3, 0.7);
  },
  latas(ctx, rnd, v) {
    const lata = (x, y, cor) => { ctx.fillStyle = g2(ctx, x - 15, 0, x + 15, 0, '#ffffff', '#d5dce2', '#97a3ae'); ctx.beginPath(); ctx.moveTo(x - 15, y - 30); ctx.lineTo(x - 15, y - 3); ctx.quadraticCurveTo(x, y + 5, x + 15, y - 3); ctx.lineTo(x + 15, y - 30); ctx.fill(); ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(x - 15, y - 20); ctx.quadraticCurveTo(x, y - 13, x + 15, y - 20); ctx.lineTo(x + 15, y - 8); ctx.quadraticCurveTo(x, y - 1, x - 15, y - 8); ctx.fill(); elip(ctx, x, y - 30, 15, 5, '#b3bec8'); elip(ctx, x, y - 30, 12, 3.7, cor); ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(x - 9, y - 28); ctx.lineTo(x - 9, y - 16); ctx.arc(x - 6, y - 16, 3, Math.PI, 0, true); ctx.lineTo(x - 3, y - 27); ctx.fill(); };
    const c = v % 2 ? ['#3aa0de', '#58c06b', '#ffcf4a'] : ['#ee5f4c', '#ffcf4a', '#9465d3'];
    elip(ctx, 30, 3, 26, 6, c[2]); elip(ctx, 50, 6, 8, 3, c[2]); lata(-30, 0, c[0]); lata(4, 3, c[1]); lata(-14, -30, c[2]);
    ctx.save(); ctx.translate(34, -4); ctx.rotate(0.5); caixa(ctx, -3, -58, 6, 40, 3, '#e0a766'); caixa(ctx, -5, -22, 10, 9, 2, '#c9d2da'); ctx.fillStyle = c[2]; ctx.beginPath(); ctx.moveTo(-5, -13); ctx.quadraticCurveTo(-6, 0, 0, 8); ctx.quadraticCurveTo(6, 0, 5, -13); ctx.fill(); ctx.restore();
  },
  veleiro(ctx, rnd, v) {
    const cor = ['#ff7a59', '#3fb56b', '#a46de0'][v % 3];
    ctx.fillStyle = 'rgba(12, 70, 100, .25)'; ctx.beginPath(); ctx.ellipse(4, 6, 56, 10, 0, 0, 7); ctx.fill();
    linha(ctx, [[2, -10], [2, -134]], '#8a5a35', 4.5);
    ctx.fillStyle = g2(ctx, 0, -130, 48, -20, '#ffffff', '#f2e7d4'); ctx.beginPath(); ctx.moveTo(6, -130); ctx.quadraticCurveTo(52, -78, 46, -22); ctx.lineTo(6, -20); ctx.fill(); ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(-3, -118); ctx.quadraticCurveTo(-34, -70, -38, -22); ctx.lineTo(-3, -20); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-5, -100); ctx.quadraticCurveTo(-24, -64, -28, -26); ctx.lineTo(-18, -25); ctx.quadraticCurveTo(-14, -66, -5, -100); ctx.fill(); ctx.fillStyle = comAlfa(cor, 0.85); ctx.beginPath(); ctx.arc(24, -52, 9, 0, 7); ctx.fill();
    ctx.fillStyle = g2(ctx, 0, -18, 0, 10, '#e0a766', '#b9773f', '#80512f'); ctx.beginPath(); ctx.moveTo(-54, -16); ctx.lineTo(58, -16); ctx.quadraticCurveTo(50, 8, 34, 9); ctx.lineTo(-34, 9); ctx.quadraticCurveTo(-48, 6, -54, -16); ctx.fill(); ctx.fillStyle = '#fff8ec'; ctx.fillRect(-52, -14, 108, 4);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, 10); ctx.quadraticCurveTo(-30, 4, -12, 10); ctx.quadraticCurveTo(8, 16, 28, 10); ctx.quadraticCurveTo(44, 5, 56, 10); ctx.stroke(); poli(ctx, [[3, -134], [20, -129], [3, -124]], '#ffcf4a');
  },
  globo(ctx) {
    caixa(ctx, -20, -8, 40, 9, 4, '#80512f'); caixa(ctx, -20, -8, 40, 4, 3, '#b97f4b'); caixa(ctx, -4, -28, 8, 22, 2, '#b97f4b');
    ctx.strokeStyle = '#d9a42a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -66, 43, Math.PI * 0.3, Math.PI * 1.3); ctx.stroke();
    ctx.fillStyle = gr(ctx, -14, -82, 62, '#a9e6ff', '#4bb3e6', '#1f7dab'); ctx.beginPath(); ctx.arc(0, -66, 37, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, -66, 37, 0, 7); ctx.clip(); ctx.fillStyle = '#7ccb5f';      // América do Sul e África, em traço simples
    ctx.beginPath(); ctx.moveTo(-24, -84); ctx.bezierCurveTo(-8, -92, 4, -78, 6, -68); ctx.bezierCurveTo(2, -58, -8, -50, -14, -34); ctx.bezierCurveTo(-20, -40, -18, -56, -26, -66); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(18, -86); ctx.bezierCurveTo(34, -92, 44, -80, 44, -70); ctx.bezierCurveTo(34, -62, 32, -48, 26, -44); ctx.bezierCurveTo(18, -54, 24, -66, 16, -74); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.ellipse(-20, -98, 16, 7, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-14, -86, 12, 7, -0.7, 0, 7); ctx.fill(); ctx.restore(); elip(ctx, 26, -101, 4.5, 4.5, '#d9a42a'); elip(ctx, -26, -31, 4.5, 4.5, '#d9a42a'); tufo(ctx, -22, 4, 0.8); tufo(ctx, 22, 4, 0.8);
  },
  mastros(ctx) {
    [[-54, -138, '#ee5f4c', '#fff3d6'], [0, -166, '#3fb56b', '#ffd34d'], [54, -144, '#3aa0de', '#ffffff']].forEach(([x, y, cor, faixa], i) => { linha(ctx, [[x, 0], [x, y]], '#aab4be', 5); linha(ctx, [[x - 1.4, 0], [x - 1.4, y]], '#ffffff', 1.6); elip(ctx, x, y - 2, 4.5, 4.5, '#ffcf4a'); bandeira(ctx, x + 2, y + 4, 40, 28, cor, 5 + i); ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y, 40, 40); ctx.clip(); ctx.globalAlpha = 0.95; if (i === 1) { poli(ctx, [[x + 22, y + 9], [x + 36, y + 19], [x + 22, y + 28], [x + 8, y + 19]], faixa); } else bandeira(ctx, x + 2, y + 13, 40, 9, faixa, 5 + i); ctx.restore(); ctx.globalAlpha = 1; caixa(ctx, x - 9, -6, 18, 7, 3, P.pedra); });
  },
  bandeirinhas(ctx, rnd, v) {
    for (const x of [-126, 126]) { linha(ctx, [[x, 0], [x, -122]], '#8a5a35', 7); linha(ctx, [[x - 1.6, 0], [x - 1.6, -122]], '#d9a468', 2); elip(ctx, x, -124, 5.5, 5.5, '#ffcf4a'); tufo(ctx, x - 6, 3, 0.8); tufo(ctx, x + 6, 3, 0.8); }
    ctx.strokeStyle = 'rgba(110, 75, 45, .8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-126, -118); ctx.quadraticCurveTo(0, -66, 126, -118); ctx.stroke();
    const cores = ['#ee5f4c', '#ffc23c', '#3fb56b', '#3aa0de', '#a46de0', '#ff8fb5'];
    for (let i = 0; i < 11; i++) { const t = (i + 0.7) / 11.4, x = -126 + 252 * t, y = -118 + 104 * t * (1 - t); ctx.fillStyle = cores[(i + v) % 6]; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y + 0.5); ctx.lineTo(x + 9, y + 23); ctx.lineTo(x, y + 16); ctx.lineTo(x - 9, y + 23); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x - 9, y, 5, 18); }
  },
  // Ilhota de enfeite no mar: areia, capim, pedra e coqueirinho
  ilhota(ctx, rnd, v) {
    for (const [r, a] of [[1.26, 0.18], [1.14, 0.34], [1.05, 0.8]]) elip(ctx, 0, 14, 108 * r, 36 * r, `rgba(255,255,255,${a})`);
    elip(ctx, 0, 12, 108, 35, '#dcb679'); elip(ctx, 0, 9, 100, 31, '#fbe4b1'); elip(ctx, 6, 5, 70, 20, '#43914a'); elip(ctx, 6, 1, 70, 20, '#86ca5f'); elip(ctx, -6, -3, 50, 11, '#a5d977');
    pedra(ctx, 62, 12, 42, 28, rnd, 1); pedra(ctx, -72, 16, 30, 18, rnd, 1);
    const c = v % 2 ? -1 : 1; ctx.save(); ctx.scale(c, 1);
    ctx.strokeStyle = g2(ctx, -8, 0, 20, 0, '#d9a870', '#8f633a'); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-4, -70, 24, -126); ctx.stroke(); ctx.strokeStyle = 'rgba(94, 60, 37, .4)'; ctx.lineWidth = 1.6; for (let i = 1; i < 8; i++) { const t = i / 8, x = (1 - t) ** 2 * -6 + 2 * (1 - t) * t * -4 + t * t * 24, y = 2 * (1 - t) ** 2 - 140 * (1 - t) * t - 126 * t * t; ctx.beginPath(); ctx.moveTo(x - 5.5, y); ctx.lineTo(x + 5.5, y - 1); ctx.stroke(); }
    for (const [a, l, cor] of [[-2.7, 62, '#2f8449'], [-0.3, 62, '#2f8449'], [2.9, 58, '#449f4f'], [0.3, 58, '#449f4f'], [-2.1, 58, '#62ba58'], [-0.95, 60, '#62ba58'], [-1.5, 50, '#86d063']]) { ctx.save(); ctx.translate(24, -126); ctx.rotate(a); ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.5, -20, l, 4); ctx.quadraticCurveTo(l * 0.5, 8, 0, 0); ctx.fill(); ctx.strokeStyle = 'rgba(30, 80, 45, .4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(l * 0.5, -9, l * 0.94, 3); ctx.stroke(); ctx.restore(); }
    for (const [x, y] of [[20, -118], [30, -117], [25, -112]]) elip(ctx, x, y, 5, 5.5, '#8a5a35'); ctx.restore();
    for (const [x, y] of [[-40, 6], [-20, 12], [30, 14], [44, 4]]) tufo(ctx, x, y, 1); for (const [x, y, cor] of [[-30, -2, '#ff9fc0'], [38, 2, '#ffffff'], [14, 8, '#ffd34d']]) flor(ctx, x, y, 4, cor, '#fff0b8');
  },
};

function pinheiro(ctx, x, y, e) {
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  caixa(ctx, -4, -14, 8, 15, 2, '#7a4f31');
  for (const [b, h, l] of [[-10, 30, 24], [-28, 28, 20], [-44, 26, 15]]) { ctx.fillStyle = g2(ctx, -l, 0, l, 0, '#7cc765', '#469a52', '#2b6e42'); ctx.beginPath(); ctx.moveTo(-l, b); ctx.quadraticCurveTo(-l * 0.3, b - h * 0.5, 0, b - h); ctx.quadraticCurveTo(l * 0.3, b - h * 0.5, l, b); ctx.quadraticCurveTo(0, b + 7, -l, b); ctx.fill(); }
  ctx.restore();
}
function estrelinha(ctx, x, y, r, cor) { ctx.fillStyle = cor; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.44 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }

// ---------- Partes animadas (desenhadas pela cena, a cada quadro) ----------

/** Pás do moinho, luz do farol e água da cachoeira. `desenharSprite` vem de objetos.js. */
export function animarMarco(ctx, o, t, desenharSprite, enfeites) {
  const e = o.escala || 1;
  if (o.tipo === 'moinho') {
    ctx.save(); ctx.translate(o.x, o.y - 186 * e); ctx.rotate(t * 0.45); desenharSprite(ctx, 'moinho-pas', 0, 0, 0, { escala: e }); ctx.restore();
  } else if (o.tipo === 'farol' && enfeites) {
    const forca = 0.35 + 0.3 * Math.sin(t * 1.6), y = o.y - 254 * e;
    const g = ctx.createRadialGradient(o.x, y, 4, o.x, y, 78 * e); g.addColorStop(0, `rgba(255, 240, 150, ${forca.toFixed(2)})`); g.addColorStop(1, 'rgba(255, 240, 150, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, y, 78 * e, 0, 7); ctx.fill();
  } else if (o.tipo === 'montanha') {
    // fios de água descendo e espuma no lago
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(e, e); ctx.lineCap = 'round';
    ctx.setLineDash([22, 26]);
    [[-9, -29, 0], [2, 4, 17], [11, 30, 34]].forEach(([a, b, f], i) => { ctx.lineDashOffset = -(t * 120 + f); ctx.strokeStyle = `rgba(255, 255, 255, ${i === 1 ? 0.75 : 0.6})`; ctx.lineWidth = i === 1 ? 5 : 4; ctx.beginPath(); ctx.moveTo(a, -256); ctx.lineTo(a * 1.1, -146); ctx.quadraticCurveTo(b, -120, b * 1.15, 2); ctx.stroke(); });
    ctx.setLineDash([]);
    for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; ctx.fillStyle = `rgba(255, 255, 255, ${(0.75 * (1 - k)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(-36 + i * 18, 8 + k * 10, 9 + k * 13, 4 + k * 4, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}
