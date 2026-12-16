// Ilustrações da história "Cinco pães e dois peixinhos" (João 6:1-14).
// Estilo do livro ilustrado da ilha, com roupas e paisagem da Galileia do século I.
// Quantidades (5 pães, 2 peixes, 12 cestos) são desenhadas por código para serem exatas.
// Jesus aparece de longe ou de costas, sem rosto detalhado (decisão pendente com o responsável).
import { criarAleatorio } from '../util.js';

const PELES = ['#c98e62', '#b17449', '#a86b45', '#d39b6f', '#8f5a36', '#bf8358'];
const TUNICAS = ['#e9dcc3', '#d8c6a5', '#c7b08a', '#b9a57f', '#e3d3b6', '#cdbb9a'];
const MANTOS = ['#9a6b4f', '#7d8a5c', '#8a6f8f', '#a8774e', '#6f7f8f', '#b08a5a', '#8c5a4a'];
const JESUS = { tunica: '#f5f0e6', manto: '#b5563f', cabelo: '#4a2e1f', pele: '#b98256' };

function ceu(id, cima, baixo) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cima}"/><stop offset="1" stop-color="${baixo}"/></linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>`;
}

// Pessoa em túnica (de pé ou sentada), vista de frente, lado ou costas
function pessoa({ x, y, h, pele, tunica, manto, cabeca = 'veu', corCabeca = '#d8c6a5', vista = 'frente', sentado = false, bracos = 'baixo', espelhar = false, rosto = true, cabelo = '#3b2a22' }) {
  const r = h * 0.13;
  const topo = sentado ? y - h * 0.62 : y - h;
  const cy = topo + r;
  const ombro = cy + r * 1.05;
  const lo = h * 0.15, lb = h * 0.2;
  const base = sentado ? y - h * 0.12 : y;
  const s = espelhar ? -1 : 1;
  let g = `<g transform="translate(${x} 0) scale(${s} 1) translate(${-x} 0)">`;
  g += `<ellipse cx="${x + h * 0.06}" cy="${y + 1}" rx="${h * (sentado ? 0.3 : 0.2)}" ry="${h * 0.045}" fill="rgba(40,50,30,.22)"/>`;
  if (sentado) g += `<path d="M${x - lb} ${base} q${lb} ${h * 0.14} ${lb * 2.4} ${-h * 0.02} l0 ${h * 0.1} q${-lb * 1.4} ${h * 0.06} ${-lb * 2.4} 0z" fill="${tunica}"/>`;
  else g += `<ellipse cx="${x - h * 0.06}" cy="${y - 1}" rx="${h * 0.06}" ry="${h * 0.025}" fill="#6b4f3a"/><ellipse cx="${x + h * 0.07}" cy="${y - 1}" rx="${h * 0.06}" ry="${h * 0.025}" fill="#6b4f3a"/>`;
  // túnica
  g += `<path d="M${x - lo} ${ombro} Q${x - lo - 2} ${(ombro + base) / 2} ${x - lb} ${base} L${x + lb} ${base} Q${x + lo + 2} ${(ombro + base) / 2} ${x + lo} ${ombro} Q${x} ${ombro - r * 0.3} ${x - lo} ${ombro}z" fill="${tunica}"/>`;
  // manto em diagonal
  if (manto) g += `<path d="M${x - lo} ${ombro} Q${x + lo * 0.2} ${ombro + h * 0.2} ${x + lb * 0.9} ${base - h * 0.05} L${x + lb} ${base} L${x + lb * 0.3} ${base} Q${x - lo * 0.6} ${ombro + h * 0.3} ${x - lo} ${ombro + h * 0.06}z" fill="${manto}"/>`;
  // braços
  const braco = (lado, ang) => {
    const bx = x + lado * lo * 0.9, comp = h * 0.32;
    const ex = bx + Math.sin(ang) * comp * lado, ey = ombro + Math.cos(ang) * comp;
    return `<path d="M${bx} ${ombro + 2} L${ex} ${ey}" stroke="${tunica}" stroke-width="${h * 0.075}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${h * 0.035}" fill="${pele}"/>`;
  };
  if (bracos === 'erguidos') g += braco(-1, Math.PI * 0.82) + braco(1, Math.PI * 0.82);
  else if (bracos === 'oferecer') g += braco(-1, 0.25) + braco(1, Math.PI * 0.42);
  else if (bracos === 'apontar') g += braco(-1, 0.2) + braco(1, Math.PI * 0.55);
  else g += braco(-1, 0.18) + braco(1, 0.18);
  // cabeça
  g += `<circle cx="${x}" cy="${cy}" r="${r}" fill="${pele}"/>`;
  if (cabeca === 'veu') g += `<path d="M${x - r * 1.15} ${cy + r * 1.6} Q${x - r * 1.35} ${cy - r * 1.3} ${x} ${cy - r * 1.25} Q${x + r * 1.35} ${cy - r * 1.3} ${x + r * 1.15} ${cy + r * 1.6} L${x + r * 0.75} ${cy + r * 1.1} Q${x + r * 0.9} ${cy - r * 0.6} ${x} ${cy - r * 0.75} Q${x - r * 0.9} ${cy - r * 0.6} ${x - r * 0.75} ${cy + r * 1.1}z" fill="${corCabeca}"/>`;
  else if (cabeca === 'faixa') g += `<path d="M${x - r} ${cy - r * 0.2} Q${x} ${cy - r * 1.6} ${x + r} ${cy - r * 0.2}" fill="${cabelo}"/><rect x="${x - r}" y="${cy - r * 0.55}" width="${r * 2}" height="${r * 0.38}" rx="${r * 0.15}" fill="${corCabeca}"/>`;
  else g += `<path d="M${x - r * 1.05} ${cy + r * 0.8} Q${x - r * 1.2} ${cy - r * 1.3} ${x} ${cy - r * 1.1} Q${x + r * 1.2} ${cy - r * 1.3} ${x + r * 1.05} ${cy + r * 0.8} Q${x + r * 0.8} ${cy - r * 0.2} ${x} ${cy - r * 0.5} Q${x - r * 0.8} ${cy - r * 0.2} ${x - r * 1.05} ${cy + r * 0.8}z" fill="${cabelo}"/>`;
  if (vista === 'costas') {
    if (cabeca === 'cabelo') g += `<circle cx="${x}" cy="${cy}" r="${r * 1.02}" fill="${cabelo}"/><path d="M${x - r} ${cy} Q${x} ${cy + r * 2.2} ${x + r} ${cy}" fill="${cabelo}"/>`;
    else if (cabeca === 'veu') g += `<circle cx="${x}" cy="${cy}" r="${r * 1.05}" fill="${corCabeca}"/>`;
    else g += `<circle cx="${x}" cy="${cy}" r="${r * 1.02}" fill="${cabelo}"/>`;
  } else if (rosto && h > 44) {
    const dx = vista === 'lado' ? r * 0.45 : 0;
    const olhos = vista === 'lado' ? [x + r * 0.5] : [x - r * 0.38, x + r * 0.38];
    for (const ox of olhos) g += `<ellipse cx="${ox}" cy="${cy + r * 0.05}" rx="${r * 0.11}" ry="${r * 0.15}" fill="#3b2a22"/>`;
    g += `<path d="M${x - r * 0.22 + dx} ${cy + r * 0.45} Q${x + dx} ${cy + r * 0.62} ${x + r * 0.22 + dx} ${cy + r * 0.45}" stroke="#7a3b30" stroke-width="${Math.max(1, r * 0.08)}" fill="none" stroke-linecap="round"/>`;
    g += `<ellipse cx="${x - r * 0.55 + dx}" cy="${cy + r * 0.35}" rx="${r * 0.18}" ry="${r * 0.11}" fill="#e98c7a" opacity=".35"/>`;
  }
  return g + '</g>';
}

function multidao(rnd, n, area, { hMin, hMax, sentados = false, vista = 'frente' }) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const [x0, y0, x1, y1] = area;
    pts.push([rnd.entre(x0, x1), rnd.entre(y0, y1)]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  return pts.map(([x, y]) => {
    const t = (y - area[1]) / Math.max(1, area[3] - area[1]);
    const h = hMin + (hMax - hMin) * t;
    return pessoa({ x, y, h, pele: rnd.escolher(PELES), tunica: rnd.escolher(TUNICAS), manto: rnd.proximo() < 0.7 ? rnd.escolher(MANTOS) : null,
      cabeca: rnd.escolher(['veu', 'veu', 'faixa', 'cabelo']), corCabeca: rnd.escolher(['#e9dcc3', '#c7b08a', '#d8c6a5', '#8a6f8f', '#7d8a5c']), vista, sentado: sentados, espelhar: rnd.proximo() < 0.5, rosto: false });
  }).join('');
}

function pao(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="10" rx="24" ry="6" fill="rgba(60,40,20,.2)"/><ellipse rx="24" ry="14" fill="#d9a35e"/><ellipse cx="-4" cy="-4" rx="16" ry="7" fill="#efc88a" opacity=".8"/><path d="M-10-4q4 5 0 10M2-6q4 6 0 12M12-4q4 5 0 9" stroke="#a8743c" stroke-width="2" fill="none" opacity=".6"/></g>`;
}
function peixe(x, y, s = 1, ang = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M-26 0C-14-12 10-12 22 0 10 12-14 12-26 0z" fill="#9fb0bc"/><path d="M-20-2C-10-8 6-8 16-2" stroke="#c9d5dc" stroke-width="3" fill="none"/><path d="M20 0l14-10v20z" fill="#7f909c"/><circle cx="-16" cy="-2" r="2.4" fill="#2b2a33"/></g>`;
}
function cesto(x, y, s = 1, cheio = true, rnd = null) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="22" rx="34" ry="7" fill="rgba(40,50,30,.25)"/>`;
  if (cheio) {
    const r = rnd || criarAleatorio(x * 3 + y);
    for (let i = 0; i < 6; i++) g += `<ellipse cx="${r.entre(-18, 18)}" cy="${r.entre(-14, -6)}" rx="${r.entre(7, 11)}" ry="${r.entre(5, 7)}" fill="${r.proximo() < 0.5 ? '#d9a35e' : '#e6b673'}" transform="rotate(${r.entre(-30, 30)})"/>`;
  }
  g += `<path d="M-30-8h60l-8 30h-44z" fill="#b8864f"/><path d="M-29-2h58M-27 6h54M-25 14h50" stroke="#8a5d35" stroke-width="2.5" opacity=".6"/><rect x="-32" y="-12" width="64" height="7" rx="3.5" fill="#a87444"/></g>`;
  return g;
}
function colinas(cores) {
  return `<path d="M0 230 Q120 170 260 205 T520 190 T800 200 V500 H0z" fill="${cores[0]}"/>
    <path d="M0 260 Q160 215 330 245 T640 235 T800 245 V500 H0z" fill="${cores[1]}"/>`;
}
function grama(rnd, y0, y1, n, cor) {
  let g = '';
  for (let i = 0; i < n; i++) { const x = rnd.entre(0, 800), y = rnd.entre(y0, y1); g += `<path d="M${x} ${y}l-3-8M${x} ${y}l1-10M${x} ${y}l4-7" stroke="${cor}" stroke-width="1.6" stroke-linecap="round"/>`; }
  return g;
}

export const CENAS = {
  'jo6-multidao'() {
    const rnd = criarAleatorio(61);
    let s = ceu('c1', '#f6dfb3', '#cfe8ee');
    s += `<circle cx="650" cy="90" r="46" fill="#fff3c9" opacity=".9"/>`;
    s += colinas(['#c7c9a0', '#b7c48e']);
    s += `<path d="M0 270 Q200 250 420 268 T800 262 V330 H0z" fill="#6fb6c9"/><path d="M0 280 Q200 262 420 280" stroke="#9fd4df" stroke-width="3" fill="none" opacity=".7"/>`;
    s += `<g transform="translate(150 286)"><path d="M-26 0h52l-8 10h-36z" fill="#8a5d35"/><path d="M0 0v-36l20 30z" fill="#efe6d3"/></g>`;
    s += `<path d="M0 330 Q260 300 520 320 T800 300 V500 H0z" fill="#a7c97a"/><path d="M380 500 Q440 420 560 380 T720 300" stroke="#e3cf9f" stroke-width="40" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M520 330 Q600 260 760 250 L800 250 V340z" fill="#9cc26f"/>`;
    s += grama(rnd, 340, 500, 70, '#7fae58');
    // Jesus e discípulos no alto, de longe
    s += pessoa({ x: 708, y: 262, h: 30, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', rosto: false });
    s += multidao(rnd, 5, [668, 252, 760, 270], { hMin: 24, hMax: 28 });
    // Multidão subindo pelo caminho
    s += multidao(rnd, 34, [360, 300, 640, 470], { hMin: 26, hMax: 62, vista: 'costas' });
    return s;
  },
  'jo6-monte'() {
    const rnd = criarAleatorio(62);
    let s = ceu('c2', '#f9e3b8', '#d6ecef');
    s += `<path d="M0 300 Q200 280 400 300 T800 290 V500 H0z" fill="#b7c48e"/><path d="M0 330 Q200 316 400 330 T800 326 V360 H0z" fill="#6fb6c9"/>`;
    s += multidao(rnd, 30, [40, 345, 420, 420], { hMin: 18, hMax: 30 });
    s += `<path d="M330 500 Q420 300 640 280 Q760 270 800 300 V500z" fill="#9cc26f"/><path d="M330 500 Q420 330 640 310" stroke="#b9d68a" stroke-width="10" fill="none" opacity=".6"/>`;
    s += grama(rnd, 330, 500, 50, '#7fae58');
    s += `<ellipse cx="610" cy="352" rx="52" ry="12" fill="#8f887b"/><ellipse cx="604" cy="346" rx="46" ry="10" fill="#b9b2a4"/>`;
    // Jesus sentado, de costas, olhando a multidão; Filipe ao lado
    s += pessoa({ x: 600, y: 352, h: 120, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', sentado: true });
    s += pessoa({ x: 500, y: 372, h: 128, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', bracos: 'apontar', espelhar: true });
    s += pessoa({ x: 700, y: 360, h: 100, pele: '#b17449', tunica: '#e3d3b6', manto: '#8a6f8f', cabeca: 'cabelo', vista: 'lado', sentado: true, espelhar: true });
    s += pessoa({ x: 742, y: 380, h: 104, pele: '#a86b45', tunica: '#c7b08a', manto: '#9a6b4f', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'lado', sentado: true, espelhar: true });
    return s;
  },
  'jo6-menino'() {
    const rnd = criarAleatorio(63);
    let s = ceu('c3', '#f6e4bd', '#e2efe2');
    s += `<path d="M0 230 Q240 196 480 222 T800 214 V500 H0z" fill="#a7c97a"/>`;
    s += multidao(rnd, 14, [20, 222, 330, 262], { hMin: 30, hMax: 42, vista: 'costas' });
    s += grama(rnd, 270, 500, 50, '#86b360');
    // André aponta; o rapaz segura o cesto vazio
    s += pessoa({ x: 640, y: 420, h: 220, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', bracos: 'apontar', espelhar: true });
    s += pessoa({ x: 470, y: 400, h: 175, pele: '#b17449', tunica: '#e9dcc3', manto: '#b08a5a', cabeca: 'cabelo', cabelo: '#2b211c', vista: 'frente' });
    s += cesto(520, 352, 0.9, false);
    // Sobre o pano, bem separados para contar: exatamente 5 pães e 2 peixinhos
    s += `<path d="M90 470 L150 352 L430 352 L470 470z" fill="#efe3c8"/><path d="M90 470 L150 352 L430 352 L470 470z" fill="none" stroke="#d4c19a" stroke-width="3"/>
      <path d="M118 414h330M134 384h300" stroke="#e2d2ae" stroke-width="2"/>`;
    [[190, 380], [262, 380], [334, 380], [226, 425], [298, 425]].forEach(([x, y]) => { s += pao(x, y, 1.15); });
    s += peixe(390, 418, 1.05, -8) + peixe(395, 450, 1.05, 6);
    return s;
  },
  'jo6-gracas'() {
    const rnd = criarAleatorio(64);
    let s = ceu('c4', '#f7e2b6', '#d9ecdf');
    s += `<path d="M0 200 Q200 170 420 190 T800 180 V500 H0z" fill="#9cc26f"/>`;
    s += grama(rnd, 210, 500, 90, '#7fae58');
    // Grupos sentados na grama
    for (const area of [[30, 230, 250, 300], [540, 225, 780, 300], [40, 330, 230, 440], [580, 340, 780, 450]]) {
      s += multidao(rnd, 9, area, { hMin: 40, hMax: 58, sentados: true });
    }
    // Jesus de costas, mãos erguidas segurando pão (dar graças)
    s += pessoa({ x: 400, y: 450, h: 230, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', bracos: 'erguidos' });
    s += pao(348, 286, 0.9) + pao(452, 286, 0.9);
    // Discípulos com cestos
    s += pessoa({ x: 270, y: 430, h: 170, pele: '#a86b45', tunica: '#c7b08a', manto: '#9a6b4f', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'lado' });
    s += cesto(300, 400, 0.8, true, rnd);
    s += pessoa({ x: 540, y: 440, h: 170, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', espelhar: true });
    s += cesto(510, 412, 0.8, true, rnd);
    return s;
  },
  'jo6-cestos'() {
    const rnd = criarAleatorio(65);
    let s = ceu('c5', '#f4c98e', '#f6e6c4');
    s += `<circle cx="660" cy="150" r="60" fill="#fde3a7" opacity=".9"/>`;
    s += `<path d="M0 220 Q200 190 420 210 T800 200 V500 H0z" fill="#a7c97a"/>`;
    s += grama(rnd, 230, 500, 80, '#86b360');
    s += multidao(rnd, 8, [60, 220, 740, 250], { hMin: 40, hMax: 48 });
    // Exatamente 12 cestos, em duas fileiras de 6
    for (let i = 0; i < 12; i++) {
      const fileira = Math.floor(i / 6), col = i % 6;
      s += cesto(150 + col * 100 + fileira * 20, 330 + fileira * 90, 1.15, true, rnd);
    }
    return s;
  },
};


// ---------- Histórias novas (Entrega 2) ----------
function ave(x, y, s = 1) { return `<path d="M${x - 12 * s} ${y} q${6 * s} ${-7 * s} ${12 * s} 0 q${6 * s} ${-7 * s} ${12 * s} 0" stroke="#4a3a2a" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`; }
function lirio(x, y, s = 1) {
  let g = `<path d="M${x} ${y} v${-22 * s}" stroke="#5f8f45" stroke-width="${2.5 * s}"/>`;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g += `<ellipse cx="${x + Math.cos(a) * 6 * s}" cy="${y - 24 * s + Math.sin(a) * 4 * s}" rx="${5 * s}" ry="${3 * s}" fill="#fbf6ee" transform="rotate(${a * 57} ${x + Math.cos(a) * 6 * s} ${y - 24 * s + Math.sin(a) * 4 * s})"/>`; }
  return g + `<circle cx="${x}" cy="${y - 24 * s}" r="${2.5 * s}" fill="#f2c230"/>`;
}
function casa(x, y, s = 1, caida = false) {
  if (caida) return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L-40 -30 L-10 -18 L20 -36 L60 -8 L60 0z" fill="#c9a77a"/><path d="M-50 -26 L-10 -60 L20 -40z" fill="#9a5a3a" transform="rotate(18 -10 -40)"/><path d="M-30 -6h20M10 -10h26" stroke="#8a6a4a" stroke-width="4"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-50" y="-70" width="100" height="70" fill="#e9d6b0" stroke="#8a6a4a" stroke-width="3"/><path d="M-62 -68 L0 -112 L62 -68z" fill="#b5563f" stroke="#7a3b30" stroke-width="3"/><rect x="-12" y="-36" width="24" height="36" fill="#8a5d35"/><rect x="-40" y="-56" width="20" height="18" fill="#9cc7e0" stroke="#8a6a4a" stroke-width="2"/></g>`;
}
function burrinho(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-40" rx="40" ry="20" fill="#9a8a7a"/><rect x="-30" y="-30" width="8" height="30" fill="#8a7a6a"/><rect x="22" y="-30" width="8" height="30" fill="#8a7a6a"/><path d="M34 -50 L56 -72 L66 -62 L44 -40z" fill="#9a8a7a"/><path d="M56 -72 l-2 -16 l8 10z" fill="#8a7a6a"/><circle cx="60" cy="-66" r="2" fill="#2b211c"/><rect x="-14" y="-62" width="28" height="12" rx="4" fill="#b5563f"/></g>`;
}
const CRIANCAS = [['#c98e62', '#f2c230'], ['#8f5a36', '#ef8a6f'], ['#d39b6f', '#4a8fc1'], ['#b17449', '#9b7fc4']];
function crianca(x, y, h, i, vista = 'frente', bracos = 'baixo') {
  const [pele, roupa] = CRIANCAS[i % CRIANCAS.length];
  return pessoa({ x, y, h, pele, tunica: roupa, manto: null, cabeca: 'cabelo', cabelo: '#2b211c', vista, bracos });
}
Object.assign(CENAS, {
  'mc10-chegada'() {
    const rnd = criarAleatorio(71);
    let s = ceu('d1', '#f8e2b8', '#dcefe6') + `<path d="M0 260 Q240 230 480 250 T800 240 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 270, 500, 60, '#86b360');
    s += pessoa({ x: 660, y: 330, h: 120, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', sentado: true });
    s += pessoa({ x: 210, y: 440, h: 190, pele: '#c98e62', tunica: '#e3d3b6', manto: '#8a6f8f', cabeca: 'veu', corCabeca: '#d8c6a5', vista: 'lado' });
    s += crianca(270, 450, 105, 0, 'lado') + crianca(330, 455, 95, 1, 'lado');
    s += pessoa({ x: 120, y: 450, h: 200, pele: '#a86b45', tunica: '#c7b08a', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'lado' });
    return s + crianca(390, 445, 88, 2, 'lado');
  },
  'mc10-discipulos'() {
    const rnd = criarAleatorio(72);
    let s = ceu('d2', '#f8e2b8', '#dcefe6') + `<path d="M0 250 Q260 226 520 246 T800 236 V500 H0z" fill="#9cc26f"/>` + grama(rnd, 260, 500, 50, '#7fae58');
    s += pessoa({ x: 470, y: 440, h: 210, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', bracos: 'apontar', espelhar: true });
    s += pessoa({ x: 560, y: 430, h: 200, pele: '#a86b45', tunica: '#c7b08a', manto: '#9a6b4f', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'lado', espelhar: true });
    s += crianca(240, 450, 100, 0, 'lado') + crianca(300, 455, 90, 3, 'lado');
    s += pessoa({ x: 170, y: 450, h: 195, pele: '#d39b6f', tunica: '#e9dcc3', manto: '#a8774e', cabeca: 'veu', corCabeca: '#cdbb9a', vista: 'lado' });
    s += pessoa({ x: 720, y: 330, h: 110, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', sentado: true });
    return s;
  },
  'mc10-bencao'() {
    const rnd = criarAleatorio(73);
    let s = ceu('d3', '#fbe6bf', '#e6f2e2') + `<circle cx="120" cy="90" r="50" fill="#fff3c9" opacity=".9"/><path d="M0 240 Q260 214 520 236 T800 226 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 250, 500, 60, '#86b360');
    // Jesus de costas, braços abertos; exatamente 4 crianças em volta, de frente
    s += crianca(270, 440, 120, 0) + crianca(340, 420, 110, 1) + crianca(460, 420, 110, 2) + crianca(530, 440, 120, 3);
    s += pessoa({ x: 400, y: 470, h: 230, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'costas', bracos: 'oferecer' });
    return s;
  },
  'mt6-aves'() {
    const rnd = criarAleatorio(74);
    let s = ceu('d4', '#cfe7f2', '#f3ead2') + `<path d="M0 300 Q260 270 520 290 T800 280 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 310, 500, 60, '#86b360');
    // Exatamente 5 aves no céu
    [[180, 90], [260, 70], [340, 110], [470, 80], [560, 120]].forEach(([x, y]) => { s += ave(x, y, 1.6); });
    s += multidao(rnd, 18, [60, 360, 520, 470], { hMin: 50, hMax: 70, sentados: true, vista: 'costas' });
    s += pessoa({ x: 660, y: 380, h: 150, pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, vista: 'lado', bracos: 'apontar', espelhar: true, rosto: false });
    return s;
  },
  'mt6-lirios'() {
    const rnd = criarAleatorio(75);
    let s = ceu('d5', '#d5ebf3', '#f6ecd6') + `<path d="M0 220 Q260 196 520 214 T800 206 V500 H0z" fill="#9cc26f"/>` + grama(rnd, 230, 500, 40, '#7fae58');
    for (let i = 0; i < 26; i++) s += lirio(40 + (i % 13) * 58 + (Math.floor(i / 13) * 28), 330 + Math.floor(i / 13) * 110 + rnd.entre(-10, 10), 1.4 + Math.floor(i / 13) * 0.4);
    return s;
  },
  'mt6-cuidado'() {
    const rnd = criarAleatorio(76);
    let s = ceu('d6', '#f8e2b8', '#dcefe6') + `<path d="M0 260 Q240 230 480 250 T800 240 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 270, 500, 50, '#86b360');
    s += ave(600, 100, 1.4) + ave(660, 130, 1.2) + lirio(120, 470, 1.6) + lirio(170, 480, 1.4) + lirio(700, 470, 1.6);
    s += pessoa({ x: 360, y: 450, h: 200, pele: '#c98e62', tunica: '#e3d3b6', manto: '#8a6f8f', cabeca: 'veu', corCabeca: '#d8c6a5', bracos: 'oferecer' });
    s += pessoa({ x: 460, y: 450, h: 210, pele: '#a86b45', tunica: '#c7b08a', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#d8c6a5' });
    return s + crianca(410, 460, 110, 2);
  },
  'lc10-estrada'() {
    const rnd = criarAleatorio(77);
    let s = ceu('d7', '#f6dcae', '#f1e6cf') + `<path d="M0 230 L180 120 L330 230z" fill="#c9b48a"/><path d="M420 230 L600 110 L800 220 V230z" fill="#bfa77a"/><path d="M0 230 H800 V500 H0z" fill="#d9c79a"/>`;
    s += `<path d="M0 400 Q300 340 520 360 T800 320" stroke="#e8d9b0" stroke-width="70" fill="none" stroke-linecap="round"/>` + grama(rnd, 240, 500, 30, '#a8a06a');
    // homem ferido deitado na beira; dois passando ao longe, sem ajudar
    s += `<g transform="rotate(-80 300 430)">` + pessoa({ x: 300, y: 430, h: 150, pele: '#c98e62', tunica: '#e9dcc3', manto: null, cabeca: 'cabelo', vista: 'lado', rosto: false }) + `</g>`;
    s += pessoa({ x: 640, y: 330, h: 90, pele: '#b17449', tunica: '#f2efe6', manto: '#6f7f8f', cabeca: 'faixa', corCabeca: '#f2efe6', vista: 'costas' });
    s += pessoa({ x: 730, y: 318, h: 80, pele: '#a86b45', tunica: '#d8c6a5', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'costas' });
    return s;
  },
  'lc10-samaritano'() {
    const rnd = criarAleatorio(78);
    let s = ceu('d8', '#f6dcae', '#f1e6cf') + `<path d="M0 230 H800 V500 H0z" fill="#d9c79a"/><path d="M0 400 Q300 340 520 360 T800 320" stroke="#e8d9b0" stroke-width="70" fill="none" stroke-linecap="round"/>` + grama(rnd, 240, 500, 30, '#a8a06a');
    s += burrinho(620, 420, 1.6);
    s += `<g transform="rotate(-80 330 440)">` + pessoa({ x: 330, y: 440, h: 150, pele: '#c98e62', tunica: '#e9dcc3', manto: null, cabeca: 'cabelo', vista: 'lado', rosto: false }) + `</g>`;
    s += `<rect x="300" y="404" width="40" height="12" rx="4" fill="#fbf6ee"/>`;
    s += pessoa({ x: 430, y: 450, h: 190, pele: '#a86b45', tunica: '#d8c6a5', manto: '#3f7f8a', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', sentado: true, bracos: 'oferecer', espelhar: true });
    return s;
  },
  'lc10-hospedaria'() {
    const rnd = criarAleatorio(79);
    let s = ceu('d9', '#f4c98e', '#f6e6c4') + `<path d="M0 260 H800 V500 H0z" fill="#d9c79a"/>` + grama(rnd, 270, 500, 30, '#a8a06a');
    s += `<rect x="440" y="150" width="300" height="190" fill="#e9d6b0" stroke="#8a6a4a" stroke-width="4"/><rect x="560" y="250" width="56" height="90" fill="#8a5d35"/><rect x="470" y="190" width="50" height="40" fill="#9cc7e0"/><rect x="660" y="190" width="50" height="40" fill="#9cc7e0"/>`;
    s += pessoa({ x: 330, y: 450, h: 210, pele: '#a86b45', tunica: '#d8c6a5', manto: '#3f7f8a', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', bracos: 'oferecer' });
    s += pessoa({ x: 480, y: 450, h: 200, pele: '#d39b6f', tunica: '#e3d3b6', manto: '#b08a5a', cabeca: 'cabelo', cabelo: '#4a2e1f', vista: 'lado', espelhar: true });
    s += `<circle cx="405" cy="350" r="9" fill="#e9c46a" stroke="#b8892c" stroke-width="2"/><circle cx="418" cy="358" r="9" fill="#e9c46a" stroke="#b8892c" stroke-width="2"/>`;
    return s + burrinho(150, 440, 1.3);
  },
  'mt7-rocha'() {
    const rnd = criarAleatorio(80);
    let s = ceu('e1', '#cfe7f2', '#f3ead2') + `<path d="M0 300 H800 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 310, 500, 40, '#86b360');
    s += `<path d="M300 420 Q330 330 420 330 Q520 330 540 420z" fill="#9a958c"/><path d="M320 400 Q360 350 420 350" stroke="#bdb8ae" stroke-width="6" fill="none"/>`;
    s += casa(420, 340, 1.2);
    s += pessoa({ x: 600, y: 460, h: 180, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', bracos: 'apontar', espelhar: true });
    return s;
  },
  'mt7-chuva'() {
    let s = ceu('e2', '#7c8a99', '#b6c2c9') + `<path d="M0 300 H800 V500 H0z" fill="#7f9f6a"/>`;
    s += `<ellipse cx="200" cy="70" rx="160" ry="50" fill="#6b7480"/><ellipse cx="520" cy="60" rx="200" ry="56" fill="#5f6873"/>`;
    for (let i = 0; i < 60; i++) s += `<path d="M${(i * 53) % 800} ${(i * 37) % 280 + 100} l-8 22" stroke="#dce8f0" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`;
    s += `<path d="M0 470 Q200 440 400 460 T800 450" stroke="#6fb6c9" stroke-width="30" fill="none"/>`;
    s += `<path d="M300 420 Q330 330 420 330 Q520 330 540 420z" fill="#8a857c"/>` + casa(420, 340, 1.2);
    return s;
  },
  'mt7-areia'() {
    let s = ceu('e3', '#8a96a3', '#c4ccd2') + `<path d="M0 300 H800 V500 H0z" fill="#e3cf9f"/>`;
    for (let i = 0; i < 40; i++) s += `<path d="M${(i * 71) % 800} ${(i * 29) % 240 + 80} l-8 22" stroke="#dce8f0" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    s += `<path d="M0 440 Q200 410 400 430 T800 420 V500 H0z" fill="#6fb6c9" opacity=".8"/>`;
    return s + casa(400, 400, 1.3, true);
  },
});

export function cenaSVG(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 800 500');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('role', 'img');
  svg.innerHTML = CENAS[id] ? CENAS[id]() : '';
  return svg;
}
