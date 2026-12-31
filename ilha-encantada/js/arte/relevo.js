// Relevo e pisos das ilhas: paredão com escadas, praças de mosaico, canteiros e brinquedos
// pintados no chão, bancos de areia e corais. Tudo entra uma única vez no fundo pintado da
// ilha, então não pesa enquanto a criança brinca. Os sorteios usam semente fixa: cada pedaço
// do fundo é pintado em separado e o desenho precisa sair igual em todos.
import { PALETA as P, comAlfa, tom, mesclar } from './paleta.js';
import { criarAleatorio } from '../util.js';
import { amostrarCurva } from '../mundo.js';

const VOLTA = Math.PI * 2;
export const ACHATAR = 0.8;           // o chão é visto um pouco de lado: círculos ficam achatados

function flor(ctx, x, y, r, cor, miolo, giro = 0) {
  ctx.fillStyle = cor; ctx.beginPath();
  for (let i = 0; i < 5; i++) { const a = giro + i / 5 * VOLTA; ctx.moveTo(x + Math.cos(a) * r * 0.6 + r * 0.56, y + Math.sin(a) * r * 0.6); ctx.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.56, 0, VOLTA); }
  ctx.fill(); ctx.fillStyle = miolo; ctx.beginPath(); ctx.arc(x, y, r * 0.36, 0, VOLTA); ctx.fill();
}
const elipse = (ctx, x, y, rx, ry, cor, a = 0) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, VOLTA); ctx.fill(); };

// ---------------------------------------------------------------------------
// Mar raso: bancos de areia, corais e espuma em volta das pedras

/** Sorteia corais e algas ao longo da praia, dentro da água. */
export function sortearCorais(mapa, praia, noMar, rnd) {
  const saida = [];
  for (const [x, y, nx, ny] of praia) {
    if (rnd.proximo() > 0.16) continue;
    const d = rnd.entre(52, 150), px = x + nx * d, py = y + ny * d;
    if (!noMar(px, py) || !noMar(px + 34, py) || !noMar(px - 34, py)) continue;
    if (mapa.cais && [].concat(mapa.cais).some(c => px > c.x - 90 && px < c.x + c.largura + 150 && py > c.y - 40)) continue;
    if (saida.some(c => Math.hypot(c.x - px, c.y - py) < 84)) continue;
    saida.push({ x: px, y: py, v: rnd.inteiro(0, 4), s: rnd.entre(0.8, 1.35), semente: rnd.inteiro(1, 9999) });
  }
  return saida;
}

const CORES_CORAL = [['#ff8fa8', '#ffc2cf'], ['#ff9f5c', '#ffd0a0'], ['#a58be8', '#d3c4fb'], ['#4fbf8b', '#9ce5bd'], ['#ffd257', '#ffeaa8']];
export function pintarMarRaso(ctx, mapa, corais, pedras, dentro) {
  for (const [x, y, rx, ry] of mapa.bancos || []) {
    if (!dentro(x, y, rx)) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, 'rgba(255, 242, 206, .78)'); g.addColorStop(0.5, 'rgba(228, 246, 218, .5)'); g.addColorStop(1, 'rgba(170, 240, 226, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, VOLTA); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - rx * 0.34, y + i * ry * 0.26); ctx.quadraticCurveTo(x, y + i * ry * 0.26 - 7, x + rx * 0.34, y + i * ry * 0.26); ctx.stroke(); }
  }
  for (const c of corais) {
    if (!dentro(c.x, c.y, 44)) continue;
    const rnd = criarAleatorio(c.semente), [cor, luz] = CORES_CORAL[c.v];
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s); ctx.globalAlpha = 0.62;
    elipse(ctx, 2, 6, 30, 11, 'rgba(14, 84, 122, .35)');
    if (c.v === 3) {            // algas
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const x = -17 + i * 7, h = rnd.entre(18, 32), k = rnd.entre(-7, 7); ctx.strokeStyle = i % 2 ? cor : luz; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 6); ctx.bezierCurveTo(x + k, 6 - h * 0.4, x - k, 6 - h * 0.7, x + k * 0.6, 6 - h); ctx.stroke(); }
    } else if (c.v === 0 || c.v === 2) {   // coral em galhos
      ctx.lineCap = 'round';
      for (const [cc, l] of [[cor, 6.4], [luz, 2.6]]) { ctx.strokeStyle = cc; ctx.lineWidth = l; ctx.beginPath(); for (const [x, a, h] of [[-13, -0.35, 20], [0, 0, 27], [13, 0.35, 20]]) { ctx.moveTo(x * 0.4, 7); ctx.lineTo(x, 7 - h * 0.6); ctx.lineTo(x + Math.sin(a) * h, 7 - h); ctx.moveTo(x, 7 - h * 0.6); ctx.lineTo(x - 7, 7 - h * 0.98); } ctx.stroke(); }
    } else {                    // coral redondo
      for (const [x, y, r] of [[-13, 2, 11], [11, 3, 12], [-1, -4, 13]]) { elipse(ctx, x, y, r, r * 0.8, cor); elipse(ctx, x - r * 0.24, y - r * 0.26, r * 0.55, r * 0.36, luz); }
    }
    ctx.restore();
  }
  for (const p of pedras) {
    const s = p.escala || 1;
    if (!dentro(p.x, p.y, 90 * s)) continue;
    for (const [k, a] of [[1.34, 0.2], [1.16, 0.42], [1.02, 0.85]]) elipse(ctx, p.x + 2, p.y + 5, 58 * k * s, 19 * k * s, `rgba(255, 255, 255, ${a})`);
  }
}

// ---------------------------------------------------------------------------
// Paredão (a parte de cima da ilha fica mais alta) e escadas de pedra

export function pintarDegrau(ctx, g, semente, C = P) {
  const { linha, alturas, escadas } = g, n = linha.length, rnd = criarAleatorio(semente), k = ctx.getTransform().a;
  const face = extra => { ctx.beginPath(); linha.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = n - 1; i >= 0; i--) ctx.lineTo(linha[i][0], linha[i][1] + alturas[i] + extra * Math.min(1, alturas[i] / 14)); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(22, 62, 44, .5)'; ctx.shadowBlur = 18 * k; ctx.shadowOffsetX = 7 * k; ctx.shadowOffsetY = 13 * k; ctx.fillStyle = '#8a6440'; face(1); ctx.fill(); ctx.restore();
  // parede: cada trecho mais claro ou mais escuro conforme olha para a luz (alto, à esquerda)
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = linha[i], [x2, y2] = linha[i + 1], h1 = alturas[i], h2 = alturas[i + 1], h = Math.max(h1, h2);
    if (h < 2) continue;
    const luz = Math.max(-0.16, Math.min(0.16, (y1 - y2) / (x2 - x1 || 1) * 0.22)), y = Math.min(y1, y2);
    const gr = ctx.createLinearGradient(0, y, 0, y + h + 6);
    gr.addColorStop(0, tom('#a87a4a', luz - 0.12)); gr.addColorStop(0.3, tom('#dcb57e', luz)); gr.addColorStop(0.72, tom('#c1935c', luz)); gr.addColorStop(1, tom('#8f6742', luz));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x1 - 0.6, y1); ctx.lineTo(x2 + 0.6, y2); ctx.lineTo(x2 + 0.6, y2 + h2 + 1); ctx.lineTo(x1 - 0.6, y1 + h1 + 1); ctx.closePath(); ctx.fill();
  }
  // pedras encravadas e risquinhos de terra
  ctx.save(); face(0); ctx.clip();
  for (let i = 2; i < n - 2; i++) {
    const [x, y] = linha[i], h = alturas[i];
    if (h < 16) { rnd.proximo(); continue; }
    for (let q = 0; q < 2; q++) {
      const px = x + rnd.entre(-7, 7), py = y + h * rnd.entre(0.3, 0.95), r = rnd.entre(4, 10), c = rnd.escolher(['#cdbfa9', '#b8a58a', '#e0cfae', '#a68f72']);
      if (rnd.proximo() < 0.5) { ctx.strokeStyle = 'rgba(110, 74, 42, .32)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + rnd.entre(-3, 3), py + r); ctx.stroke(); continue; }
      ctx.fillStyle = 'rgba(80, 52, 30, .38)'; ctx.beginPath(); ctx.ellipse(px + 1, py + 2, r, r * 0.66, 0, 0, VOLTA); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.66, 0, 0, VOLTA); ctx.fill();
      ctx.fillStyle = 'rgba(255, 252, 240, .45)'; ctx.beginPath(); ctx.ellipse(px - r * 0.2, py - r * 0.2, r * 0.55, r * 0.26, -0.2, 0, VOLTA); ctx.fill();
    }
  }
  ctx.restore();
  // capim que cai pela beirada
  const franja = (dy, cor, extra) => {
    const r2 = criarAleatorio(semente + 9);
    ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(linha[0][0], linha[0][1] - 6);
    for (let i = 1; i < n; i++) ctx.lineTo(linha[i][0], linha[i][1] - 6);
    for (let i = n - 1; i > 0; i--) { const [x1, y1] = linha[i], [x0, y0] = linha[i - 1], p = Math.min(1, alturas[i] / 20), d = (r2.entre(5, 15) + extra) * p; ctx.lineTo(x1, y1 + 2 * p + dy * p); ctx.quadraticCurveTo((x0 + x1) / 2 + 1, (y0 + y1) / 2 + d * 1.7 + dy * p, x0, y0 + 2 * p + dy * p); }
    ctx.closePath(); ctx.fill();
  };
  franja(4, comAlfa('#2f7a3c', 0.55), 3); franja(0, C.gramaSombra, 1); franja(-3, C.grama, -1);
  ctx.strokeStyle = comAlfa('#dff6a8', 0.75); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); let aberto = false;
  for (let i = 0; i < n; i++) { if (alturas[i] < 6) { aberto = false; continue; } if (aberto) ctx.lineTo(linha[i][0], linha[i][1] - 3); else { ctx.moveTo(linha[i][0], linha[i][1] - 3); aberto = true; } } ctx.stroke();
  // moitinhas e pedras no pé do paredão
  for (let i = 3; i < n - 3; i += 2) {
    const [x, y] = linha[i], b = y + alturas[i] + 2, s = rnd.proximo(); if (alturas[i] < 18 || escadas.some(e => Math.abs(e.x - x) < e.l / 2 + 16)) continue;
    if (s < 0.26) { elipse(ctx, x + 3, b + 2, 12, 5, 'rgba(24, 72, 52, .3)'); for (const [dx, dy, r] of [[-7, 0, 7], [7, 0, 7], [0, -4, 9]]) { elipse(ctx, x + dx, b + dy, r, r * 0.86, C.gramaFunda); elipse(ctx, x + dx - 1.6, b + dy - 2, r * 0.72, r * 0.56, C.gramaSombra); } }
    else if (s < 0.4) { const r = rnd.entre(6, 10); elipse(ctx, x + 2, b + 3, r * 1.1, r * 0.5, 'rgba(24, 72, 52, .3)'); elipse(ctx, x, b, r, r * 0.72, '#b8ad9c'); elipse(ctx, x - 2, b - 2, r * 0.6, r * 0.34, '#e6dfd2'); }
    else if (s < 0.58) flor(ctx, x, b + 4, 4.4, rnd.escolher(['#ffffff', '#ffd34d', '#ff9fc0']), '#e08a2a');
  }
  for (const e of escadas) pintarEscada(ctx, e, semente);
}

function pintarEscada(ctx, { x, l, y, h }, semente) {
  const rnd = criarAleatorio(semente + Math.round(x)), topo = y - 7, base = y + h + 9, a = base - topo, x0 = x - l / 2, n = Math.max(4, Math.round(a / 11)), p = a / n;
  ctx.fillStyle = 'rgba(40, 60, 40, .3)'; ctx.beginPath(); ctx.roundRect(x0 - 8, topo + 6, l + 22, a + 5, 6); ctx.fill();
  // muretas laterais
  for (const lado of [x0 - 11, x0 + l - 1]) {
    ctx.fillStyle = '#8f867a'; ctx.beginPath(); ctx.roundRect(lado, topo - 6, 12, a + 12, 4); ctx.fill();
    for (let yy = topo - 6, i = 0; yy < base + 2; yy += 12, i++) { ctx.fillStyle = i % 2 ? '#cfc6b8' : '#ddd5c8'; ctx.beginPath(); ctx.roundRect(lado + 1, yy + 1, 10, 10, 3); ctx.fill(); }
  }
  for (let i = 0; i < n; i++) {
    const yy = topo + i * p;
    ctx.fillStyle = '#a89a86'; ctx.fillRect(x0, yy, l, p + 0.5);                               // espelho (em pé)
    const g = ctx.createLinearGradient(x0, 0, x0 + l, 0); g.addColorStop(0, '#f6ecd9'); g.addColorStop(1, '#ddceb4');
    ctx.fillStyle = g; ctx.fillRect(x0, yy, l, p * 0.62);                                      // piso (deitado)
    ctx.fillStyle = 'rgba(255, 255, 255, .55)'; ctx.fillRect(x0, yy, l, 1.6);
    ctx.fillStyle = 'rgba(120, 100, 75, .35)'; for (let q = 0; q < 2; q++) ctx.fillRect(x0 + rnd.entre(10, l - 10), yy + 1, 1.6, p * 0.6);
  }
}

// ---------------------------------------------------------------------------
// Praças: chão de ladrilhos com um mosaico que lembra o assunto da ilha

const LADRILHOS = {
  escola: ['#ffe9b8', '#ffd98a', '#ffe2a4'], horizontes: ['#dcecf5', '#c3ddec', '#eef6fa'], descobertas: ['#f3e2bd', '#e6cf9d', '#ecd9ae'],
  artes: ['#fbe0ec', '#ead6f6', '#fff1dc'], pomar: ['#ffe8c2', '#ffd9a0', '#fff1d6'],
};
export function pintarPraca(ctx, p, C = P) {
  const { x, y, r, tema } = p, cores = LADRILHOS[tema], rnd = criarAleatorio(Math.round(x * 7 + y));
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ACHATAR);
  const disco = (raio, cor, dy = 0) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(0, dy, raio, 0, VOLTA); ctx.fill(); };
  disco(r + 15, mesclar(C.grama, C.gramaSombra, 0.7)); disco(r + 9, C.terraBorda, 2); disco(r + 5, '#9c8f7d', 3); disco(r + 3, '#c9bca7');
  // anéis de ladrilho (do mais largo ao mais estreito)
  const anel = (raio, larg, n, cor, folga = 0.03, giro = 0) => { ctx.lineWidth = larg; ctx.lineCap = 'butt'; for (let i = 0; i < n; i++) { const a = giro + i / n * VOLTA; ctx.strokeStyle = cor(i); ctx.beginPath(); ctx.arc(0, 0, raio, a + folga / 2, a + VOLTA / n - folga / 2); ctx.stroke(); } };
  anel(r - 6, 15, Math.round(r / 3.4), i => (i % 2 ? '#e9e1d3' : '#d6ccba'), 0.045);
  anel(r - 24, 17, Math.round(r / 4.4), () => rnd.escolher(cores), 0.05, 0.1);
  const R = r - 36; disco(R + 2.5, '#fffaf0'); MOSAICO[tema](ctx, R);
  // brilho do alto à esquerda
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.5, 0, -r * 0.4, -r * 0.5, r * 1.6); g.addColorStop(0, 'rgba(255, 255, 255, .3)'); g.addColorStop(0.5, 'rgba(255, 255, 255, 0)'); g.addColorStop(1, 'rgba(90, 60, 40, .16)'); disco(r + 2, g);
  ctx.restore();
}
const fatia = (ctx, r0, r1, a0, a1, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(0, 0, r1, a0, a1); ctx.arc(0, 0, r0, a1, a0, true); ctx.closePath(); ctx.fill(); };
const letra = (ctx, t, x, y, tam, cor) => { ctx.fillStyle = cor; ctx.font = `700 ${tam}px Fredoka, Andika, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + tam * 0.05); };
const estrela = (ctx, r, pontas, dentro, cor, giro = -Math.PI / 2) => { ctx.fillStyle = cor; ctx.beginPath(); for (let i = 0; i < pontas * 2; i++) { const a = giro + i * Math.PI / pontas, d = i % 2 ? r * dentro : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill(); };
const MOSAICO = {
  escola(ctx, R) {
    const cores = ['#ee6a55', '#3aa0de', '#f7b52e', '#3fb56b', '#a46de0', '#ff8f4d', '#2fb3b3', '#ee7fa8'], letras = ['A', '1', 'B', '2', 'C', '3', 'D', '4'];
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 0.5) * VOLTA / 8, m = a + VOLTA / 16; fatia(ctx, R * 0.46, R, a + 0.02, a + VOLTA / 8 - 0.02, cores[i]); letra(ctx, letras[i], Math.cos(m) * R * 0.74, Math.sin(m) * R * 0.74, R * 0.42, '#ffffff'); }
    ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.arc(0, 0, R * 0.43, 0, VOLTA); ctx.fill(); estrela(ctx, R * 0.36, 5, 0.5, '#f7b52e'); estrela(ctx, R * 0.2, 5, 0.5, '#ffe08a');
  },
  horizontes(ctx, R) {
    fatia(ctx, 0, R, 0, VOLTA, '#2f7fb8'); ctx.strokeStyle = '#bfe3f5'; ctx.lineWidth = 2.4; for (const k of [0.94, 0.62]) { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, VOLTA); ctx.stroke(); }
    const ponta = (a, l, larg, clara, escura) => { for (const [s, cor] of [[-1, clara], [1, escura]]) { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); ctx.lineTo(Math.cos(a + s * 0.785) * larg, Math.sin(a + s * 0.785) * larg); ctx.closePath(); ctx.fill(); } };
    for (let i = 0; i < 4; i++) ponta(Math.PI / 4 + i * Math.PI / 2, R * 0.58, R * 0.17, '#8fd0f0', '#5aa9d6');
    for (let i = 0; i < 4; i++) ponta(i * Math.PI / 2, R * 0.72, R * 0.2, '#fff3cf', i === 3 ? '#ee6a55' : '#f7b52e');
    for (const [t, x, y] of [['N', 0, -0.81], ['L', 0.81, 0], ['S', 0, 0.81], ['O', -0.81, 0]]) letra(ctx, t, x * R, y * R, R * 0.29, '#ffffff');
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, R * 0.09, 0, VOLTA); ctx.fill();
  },
  descobertas(ctx, R) {
    fatia(ctx, 0, R, 0, VOLTA, '#56b36a'); for (let i = 0; i < 16; i++) fatia(ctx, R * 0.86, R * 0.97, i / 16 * VOLTA, (i + 0.62) / 16 * VOLTA, '#a5df8d');
    estrela(ctx, R * 0.82, 12, 0.6, '#f79a3c'); estrela(ctx, R * 0.74, 12, 0.66, '#ffcf4a', -Math.PI / 2 + Math.PI / 12);
    ctx.fillStyle = '#ffe37d'; ctx.beginPath(); ctx.arc(0, 0, R * 0.45, 0, VOLTA); ctx.fill();
    ctx.fillStyle = '#8a4b12'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.16, -R * 0.07, R * 0.05, 0, VOLTA); ctx.fill(); } ctx.strokeStyle = '#8a4b12'; ctx.lineWidth = R * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, R * 0.02, R * 0.2, 0.35, Math.PI - 0.35); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 130, 90, .5)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.29, R * 0.09, R * 0.06, 0, VOLTA); ctx.fill(); }
  },
  artes(ctx, R) {
    const cores = ['#ff5f5f', '#ff8a4d', '#ffb53c', '#ffe05a', '#b5dc55', '#58c06b', '#3dbfae', '#3aa7e0', '#5a7fe0', '#8d6ae0', '#c462d6', '#f2669f'];
    cores.forEach((c, i) => { const a = -Math.PI / 2 + i / 12 * VOLTA; fatia(ctx, R * 0.44, R, a + 0.015, a + VOLTA / 12 - 0.015, c); fatia(ctx, R * 0.44, R * 0.68, a + 0.015, a + VOLTA / 12 - 0.015, comAlfa('#ffffff', 0.42)); });
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(0, 0, R * 0.41, 0, VOLTA); ctx.fill();
    ctx.fillStyle = '#7e52c4'; for (const [x, y] of [[-0.13, 0.17], [0.15, 0.12]]) { ctx.beginPath(); ctx.ellipse(x * R, y * R, R * 0.1, R * 0.075, -0.4, 0, VOLTA); ctx.fill(); }
    ctx.strokeStyle = '#7e52c4'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(-0.045 * R, 0.15 * R); ctx.lineTo(-0.045 * R, -0.2 * R); ctx.lineTo(0.235 * R, -0.25 * R); ctx.lineTo(0.235 * R, 0.1 * R); ctx.stroke(); ctx.lineWidth = R * 0.09; ctx.beginPath(); ctx.moveTo(-0.045 * R, -0.18 * R); ctx.lineTo(0.235 * R, -0.23 * R); ctx.stroke();
  },
  pomar(ctx, R) {
    fatia(ctx, 0, R, 0, VOLTA, '#f7953c'); fatia(ctx, 0, R * 0.9, 0, VOLTA, '#fff3d8');
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i / 9 * VOLTA, b = a + VOLTA / 9, m = (a + b) / 2, f = 0.07; ctx.fillStyle = i % 2 ? '#ffab4a' : '#ffbd63'; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = R * 0.08; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(Math.cos(m) * R * 0.2, Math.sin(m) * R * 0.2); ctx.arc(0, 0, R * 0.78, a + f * 1.6, b - f * 1.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255, 246, 215, .6)'; for (const d of [0.42, 0.6]) { ctx.beginPath(); ctx.ellipse(Math.cos(m - 0.06) * R * d, Math.sin(m - 0.06) * R * d, R * 0.075, R * 0.03, m, 0, VOLTA); ctx.fill(); } }
    ctx.fillStyle = '#fff3d8'; ctx.beginPath(); ctx.arc(0, 0, R * 0.09, 0, VOLTA); ctx.fill();
  },
};

// ---------------------------------------------------------------------------
// Pisos e canteiros pintados no chão (lista "chao" do mapa)

export const ARCO_IRIS = ['#ff6464', '#ff9a4d', '#ffd84a', '#62c86a', '#48b4e8', '#6f7fe6', '#b275e0'];
/** Área ocupada por um item do chão: [x0, y0, x1, y1] */
export function areaDoChao(i) {
  if (i.tipo === 'trilha') { const xs = i.pontos.map(p => p[0]), ys = i.pontos.map(p => p[1]); return [Math.min(...xs) - 24, Math.min(...ys) - 24, Math.max(...xs) + 24, Math.max(...ys) + 24]; }
  if (i.tipo === 'arco-iris') return [i.x - i.rx - 20, i.y - i.ry - 20, i.x + i.rx + 20, i.y + 24];
  if (i.tipo === 'lavoura') return [i.x - i.l / 2 - 10, i.y - i.a / 2 - 26, i.x + i.l / 2 + 10, i.y + i.a / 2 + 12];
  if (i.tipo === 'amarelinha') return [i.x - 52, i.y - 146, i.x + 52, i.y + 146];
  return [i.x - i.rx - 14, i.y - i.ry - 14, i.x + i.rx + 14, i.y + i.ry + 14];
}

export function pintarChao(ctx, item, dentro, C = P) {
  const [x0, y0, x1, y1] = areaDoChao(item);
  if (!dentro((x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2)) return;
  CHAO[item.tipo](ctx, item, criarAleatorio(Math.round((item.x || item.pontos[0][0]) * 3 + (item.y || item.pontos[0][1]))), dentro, C);
}

const CHAO = {
  // Pedras chatas no gramado, uma depois da outra
  trilha(ctx, i, rnd, dentro) {
    let falta = 0, ant = null;
    for (const p of amostrarCurva(i.pontos, false, 6)) {
      if (ant) falta -= Math.hypot(p[0] - ant[0], p[1] - ant[1]);
      ant = p; if (falta > 0) continue; falta = 36;
      const x = p[0] + rnd.entre(-3, 3), y = p[1] + rnd.entre(-2, 2), r = rnd.entre(14, 18), a = rnd.entre(-0.3, 0.3);
      elipse(ctx, x + 1.5, y + 4, r * 1.06, r * 0.7, 'rgba(40, 80, 45, .4)', a); elipse(ctx, x, y + 1.8, r, r * 0.64, '#a69b8b', a); elipse(ctx, x, y, r, r * 0.64, '#ddd4c5', a); elipse(ctx, x - r * 0.18, y - r * 0.12, r * 0.66, r * 0.34, '#f3ede2', a);
    }
  },
  // Arco-íris plantado: sete fileiras de flores em meia-lua
  'arco-iris'(ctx, i, rnd, dentro, C) {
    const L = i.larg || 20, n = 7;
    ctx.save(); ctx.lineCap = 'butt';
    for (const [d, cor, dy] of [[14, comAlfa(C.gramaFunda, 0.5), 4], [6, C.gramaSombra, 0]]) { ctx.strokeStyle = cor; ctx.lineWidth = n * L + d; ctx.beginPath(); ctx.ellipse(i.x, i.y + dy, i.rx - n * L / 2, i.ry - n * L * 0.36, 0, Math.PI, VOLTA); ctx.stroke(); }
    ctx.restore();
    for (let k = 0; k < n; k++) {
      const rx = i.rx - (k + 0.5) * L, ry = i.ry - (k + 0.5) * L * 0.72, m = Math.round(Math.PI * (rx + ry) / 2 / 15);
      for (let j = 0; j <= m; j++) {
        const a = Math.PI + j / m * Math.PI + rnd.entre(-0.008, 0.008), x = i.x + Math.cos(a) * rx + rnd.entre(-1.5, 1.5), y = i.y + Math.sin(a) * ry + rnd.entre(-1.5, 1.5), r = rnd.entre(6.6, 8.2);
        const g = rnd.entre(0, 1.2); if (!dentro(x, y, 12)) continue;
        elipse(ctx, x + 1.4, y + 3, r, r * 0.7, 'rgba(30, 80, 40, .38)'); flor(ctx, x, y, r, ARCO_IRIS[k], k === 2 ? '#e08a2a' : '#fff2b0', g);
      }
    }
  },
  // Horta grande: terra com sulcos e uma planta por fileira
  lavoura(ctx, i, rnd, dentro) {
    const x0 = i.x - i.l / 2, y0 = i.y - i.a / 2, n = i.linhas.length, h = i.a / n;
    ctx.fillStyle = 'rgba(40, 80, 45, .4)'; ctx.beginPath(); ctx.roundRect(x0 - 4, y0 + 2, i.l + 12, i.a + 8, 20); ctx.fill();
    ctx.fillStyle = '#7c5233'; ctx.beginPath(); ctx.roundRect(x0 - 5, y0 - 5, i.l + 10, i.a + 10, 20); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, i.l, i.a, 16); ctx.clip(); ctx.fillStyle = '#97663f'; ctx.fillRect(x0, y0, i.l, i.a);
    for (let k = 0; k < n; k++) { const y = y0 + k * h; ctx.fillStyle = '#ab784c'; ctx.beginPath(); ctx.roundRect(x0 - 8, y + 5, i.l + 16, h - 13, h * 0.3); ctx.fill(); ctx.fillStyle = 'rgba(60, 36, 20, .4)'; ctx.fillRect(x0, y + h - 9, i.l, 5); ctx.fillStyle = 'rgba(255, 230, 190, .2)'; ctx.fillRect(x0, y + 7, i.l, 3); }
    for (let q = 0; q < i.l * i.a / 260; q++) elipse(ctx, x0 + rnd.proximo() * i.l, y0 + rnd.proximo() * i.a, rnd.entre(1.2, 2.8), rnd.entre(0.9, 1.9), q % 2 ? 'rgba(70, 42, 24, .45)' : 'rgba(214, 172, 122, .5)');
    ctx.restore();
    i.linhas.forEach((planta, k) => { const passo = PLANTAS[planta].passo; for (let x = x0 + passo * 0.6; x < x0 + i.l - passo * 0.3; x += passo) { const px = x + rnd.entre(-2, 2), py = y0 + k * h + h * 0.62; ctx.save(); ctx.translate(px, py); elipse(ctx, 2, 1, passo * 0.36, 5, 'rgba(50, 30, 16, .35)'); PLANTAS[planta].desenho(ctx, rnd); ctx.restore(); } });
  },
  // Amarelinha pintada no chão
  amarelinha(ctx, i) {
    const cores = ['#ff8f7d', '#ffc857', '#7fd08a', '#73c3ee', '#c09cf0'], t = 38, x = i.x; let y = i.y + 130, num = 1, c = 0;
    ctx.fillStyle = 'rgba(40, 80, 45, .3)'; ctx.beginPath(); ctx.roundRect(x - 46, i.y - 134, 98, 276, 18); ctx.fill();
    ctx.fillStyle = '#e4d9c6'; ctx.beginPath(); ctx.roundRect(x - 48, i.y - 140, 96, 276, 18); ctx.fill(); ctx.strokeStyle = '#c8baa2'; ctx.lineWidth = 3; ctx.stroke();
    const casa = (cx, cy) => { ctx.fillStyle = cores[c++ % 5]; ctx.beginPath(); ctx.roundRect(cx - t / 2, cy - t * 0.42, t, t * 0.84, 5); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.84); letra(ctx, String(num++), 0, 0, 24, '#ffffff'); ctx.restore(); };
    for (const dupla of [0, 0, 1, 0, 1, 0]) { y -= t * 0.92; if (dupla) { casa(x - t / 2 - 1, y); casa(x + t / 2 + 1, y); } else casa(x, y); }
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(x, y - t * 0.52, 30, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(x, y - t * 0.84); ctx.scale(0.16, 0.13); ctx.fillStyle = '#f7b52e'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? 36 : 78; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill(); ctx.restore();
  },
  // Caixa de areia com beirada de madeira
  'caixa-areia'(ctx, i, rnd) {
    elipse(ctx, i.x + 3, i.y + 8, i.rx + 9, i.ry + 7, 'rgba(40, 80, 45, .35)'); elipse(ctx, i.x, i.y + 5, i.rx + 8, i.ry + 7, '#80512f'); elipse(ctx, i.x, i.y, i.rx + 8, i.ry + 7, '#c98d55'); elipse(ctx, i.x, i.y - 1.5, i.rx + 5, i.ry + 4.5, '#e2ae74');
    ctx.strokeStyle = 'rgba(94, 60, 37, .4)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { const a = k / 14 * VOLTA; ctx.beginPath(); ctx.moveTo(i.x + Math.cos(a) * i.rx, i.y + Math.sin(a) * i.ry); ctx.lineTo(i.x + Math.cos(a) * (i.rx + 7), i.y + Math.sin(a) * (i.ry + 6)); ctx.stroke(); }
    elipse(ctx, i.x, i.y + 3, i.rx, i.ry, '#e2bf80'); elipse(ctx, i.x, i.y + 5, i.rx - 3, i.ry - 4, '#fbe4b1');
    for (let q = 0; q < 60; q++) { const a = rnd.entre(0, VOLTA), d = Math.sqrt(rnd.proximo()) * 0.9; elipse(ctx, i.x + Math.cos(a) * d * i.rx, i.y + 4 + Math.sin(a) * d * (i.ry - 5), 1.6, 1.2, q % 2 ? '#eccb8d' : '#fff6df'); }
    for (const [dx, dy, r] of [[-0.45, 0.1, 15], [0.3, -0.25, 12]]) { elipse(ctx, i.x + dx * i.rx + 2, i.y + dy * i.ry + 5, r, r * 0.4, 'rgba(170, 125, 60, .4)'); ctx.fillStyle = '#f3d79c'; ctx.beginPath(); ctx.moveTo(i.x + dx * i.rx - r, i.y + dy * i.ry + 4); ctx.quadraticCurveTo(i.x + dx * i.rx, i.y + dy * i.ry - r * 1.5, i.x + dx * i.rx + r, i.y + dy * i.ry + 4); ctx.fill(); }
  },
  // Tapete de flores espalhadas, mais cheio no meio
  tapete(ctx, i, rnd, dentro, C) {
    const n = i.n || Math.round(i.rx * i.ry / 70), g = ctx.createRadialGradient(0, 0, 0, 0, 0, i.rx);
    ctx.save(); ctx.translate(i.x, i.y); ctx.scale(1, i.ry / i.rx); g.addColorStop(0, comAlfa(C.gramaSombra, 0.55)); g.addColorStop(1, comAlfa(C.gramaSombra, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, i.rx, 0, VOLTA); ctx.fill(); ctx.restore();
    const lista = []; for (let k = 0; k < n; k++) { const a = rnd.entre(0, VOLTA), d = Math.pow(rnd.proximo(), 0.62); lista.push([i.x + Math.cos(a) * d * i.rx, i.y + Math.sin(a) * d * i.ry, rnd.entre(4.4, 7), rnd.escolher(i.cores), rnd.entre(0, 1.2)]); }
    lista.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r, cor, giro] of lista) { if (!dentro(x, y, 10)) continue; ctx.strokeStyle = C.gramaFunda; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y + r * 1.3); ctx.stroke(); flor(ctx, x, y, r, cor, cor === '#ffd84a' ? '#e08a2a' : '#ffe27a', giro); }
  },
};

const folha = (ctx, x, y, c, l, a, cor) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(c * 0.5, -l, c, 0); ctx.quadraticCurveTo(c * 0.5, l, 0, 0); ctx.fill(); ctx.restore(); };
const PLANTAS = {
  alface: { passo: 36, desenho(ctx) { for (let k = 0; k < 8; k++) { const a = k / 8 * VOLTA; elipse(ctx, Math.cos(a) * 8.5, -4 + Math.sin(a) * 5, 7.5, 5, k % 2 ? '#7fce5c' : '#62b153', a); } elipse(ctx, 0, -6, 7, 5, '#b9ea84'); elipse(ctx, -1, -7, 3.6, 2.6, '#dcf7ae'); } },
  repolho: { passo: 38, desenho(ctx) { for (let k = 0; k < 7; k++) { const a = k / 7 * VOLTA; elipse(ctx, Math.cos(a) * 9, -4 + Math.sin(a) * 5, 8, 5.5, k % 2 ? '#9a72c9' : '#7e58b0', a); } elipse(ctx, 0, -7, 8.5, 7, '#b793e0'); ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-5, -5); ctx.quadraticCurveTo(0, -12, 5, -6); ctx.stroke(); } },
  cenoura: { passo: 27, desenho(ctx) { elipse(ctx, 0, 0, 5.4, 4, '#f58a35'); elipse(ctx, -1.2, -1.4, 2.6, 1.5, '#ffb877'); for (const [a, c] of [[-2.2, 13], [-1.75, 17], [-1.35, 17], [-0.95, 13]]) folha(ctx, 0, -2, c, 2.6, a, c > 14 ? '#5cb052' : '#3f8f45'); } },
  milho: { passo: 32, desenho(ctx) { ctx.strokeStyle = '#4d9f4b'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke(); for (const [y, a, c] of [[-8, -0.5, 18], [-10, Math.PI + 0.5, 18], [-19, -0.8, 17], [-21, Math.PI + 0.8, 17], [-30, -1.2, 13], [-30, Math.PI + 1.2, 13]]) folha(ctx, 0, y, c, 3.4, a, y > -15 ? '#4d9f4b' : '#7ccb5f'); elipse(ctx, 5, -17, 3.6, 8, '#ffd04a', 0.25); elipse(ctx, 4.2, -18, 1.5, 6, '#ffeaa0', 0.25); } },
  tomate: { passo: 34, desenho(ctx) { for (const [x, y, r] of [[-7, -5, 8], [7, -5, 8], [0, -13, 9]]) { elipse(ctx, x, y, r, r * 0.86, '#3f8f45'); elipse(ctx, x - 2, y - 2, r * 0.66, r * 0.5, '#66b658'); } for (const [x, y] of [[-7, -3], [5, -6], [-1, -14], [9, -11]]) { elipse(ctx, x, y, 3.8, 3.6, '#ee5240'); elipse(ctx, x - 1.1, y - 1.2, 1.3, 1, '#ffb3a4'); } } },
  abobora: { passo: 46, desenho(ctx) { for (const [x, a] of [[-15, 2.7], [15, 0.4]]) folha(ctx, x * 0.4, -2, 17, 6, a, '#5cb052'); for (const [dx, cor] of [[-8, '#e97f24'], [8, '#e97f24'], [-4, '#f79a3c'], [4, '#f79a3c'], [0, '#ffb25c']]) elipse(ctx, dx, -7, 6.5, 9, cor); ctx.strokeStyle = '#4d7a35'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(2, -20); ctx.stroke(); } },
};
