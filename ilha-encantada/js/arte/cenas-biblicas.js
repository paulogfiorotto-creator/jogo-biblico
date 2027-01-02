// Ilustrações da história "Cinco pães e dois peixinhos" (João 6:1-14).
// Estilo do livro ilustrado da ilha, com roupas e paisagem da Galileia do século I.
// Quantidades (5 pães, 2 peixes, 12 cestos) são desenhadas por código para serem exatas.
// Jesus aparece de longe ou de costas, sem rosto detalhado (decisão pendente com o responsável).
import { criarAleatorio } from '../util.js';

export const PELES = ['#c98e62', '#b17449', '#a86b45', '#d39b6f', '#8f5a36', '#bf8358'];
export const TUNICAS = ['#e9dcc3', '#d8c6a5', '#c7b08a', '#b9a57f', '#e3d3b6', '#cdbb9a'];
export const MANTOS = ['#9a6b4f', '#7d8a5c', '#8a6f8f', '#a8774e', '#6f7f8f', '#b08a5a', '#8c5a4a'];
// Personagens com retrato próprio nas perguntas: aqui ficam as cores de cada um.
// Noé tinha 600 anos no dilúvio (Gênesis 7:6) e Moisés, 80 diante do faraó (Êxodo 7:7): barba e cabelo de idoso.
export const NOE = { pele: '#b17449', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', cabelo: '#d6d1c7', barba: '#ece8e0' };
export const MOISES = { pele: '#a86b45', tunica: '#d8c6a5', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#e9dcc3', cabelo: '#8f857a', barba: '#a59b8e' };
export const FARAO = { pele: '#b17449', tunica: '#f4ecd6', manto: '#3f5f9a', cabeca: 'faixa', corCabeca: '#e8c24a' };
export const FILIPE = { pele: '#b17449', tunica: '#e3d3b6', manto: '#6f7f8f', cabeca: 'faixa', corCabeca: '#6f7f8f', barba: '#3b2a22' };
export const JOSE = { pele: '#a86b45', tunica: '#e3d3b6', manto: '#a8774e', cabeca: 'faixa', corCabeca: '#a8774e', barba: '#3b2a22' };
export const JESUS = { tunica: '#f5f0e6', manto: '#b5563f', cabelo: '#4a2e1f', pele: '#b98256' };

// Paleta viva: troca os tons apagados do rascunho por cores de livro infantil (os desenhos não mudam)
const VIVAS = {
  '#a7c97a': '#8ed267', '#9cc26f': '#7fc95c', '#b7c48e': '#b4dc86', '#c7c9a0': '#a9d3a4', '#c9d6a0': '#c3e394', '#86b360': '#58ac48', '#7fae58': '#58ac48', '#6faa4f': '#4fa845', '#93a86a': '#9fd070',
  '#6fb6c9': '#3fbfe0', '#8fc8dc': '#8fe0f2', '#9fd4df': '#c4f2fa', '#3f8fb0': '#2496cf', '#5aa8c4': '#38b2dc', '#5a9bb4': '#2f9fcf', '#4f8fa8': '#2b8fc0',
  '#d9c79a': '#f3d594', '#c9b48a': '#ecc985', '#d9c08a': '#f0cb82', '#e3cf9f': '#fbe3ab', '#a8a06a': '#d3a95c', '#c9a96a': '#e6b566', '#c9a77a': '#e0b073', '#bfa77a': '#d5a869', '#b9a37a': '#d8aa69', '#e2cfa6': '#fbdfa6', '#e8d9b0': '#fde7b4',
  '#8c5a4a': '#c2553f', '#7d8a5c': '#5d9b57', '#8a6f8f': '#9a66b0', '#9a6b4f': '#c06f42', '#a8774e': '#d1853f', '#6f7f8f': '#4f86b5', '#b08a5a': '#d79a45', '#3f7f8a': '#1f95a0', '#b5563f': '#cf4a33', '#c2604f': '#dd5743',
  '#e9dcc3': '#fff0d0', '#d8c6a5': '#f3d9a6', '#c7b08a': '#e9c285', '#b9a57f': '#dcb373', '#e3d3b6': '#fde6bd', '#cdbb9a': '#eccb93',
  '#7d5535': '#8f5a30', '#8a5d35': '#a2632f', '#6f7c8b': '#5f7899', '#7c8a99': '#6780a2', '#8a96a3': '#7690ae',
  '#1c2340': '#1d2a63', '#141a2e': '#16204e', '#2a3150': '#2b3b80', '#283055': '#2a3a82', '#3a3a3a': '#2c3560', '#5a5470': '#5a5796',
};
export const viva = texto => texto.replace(/#[0-9a-f]{6}/g, c => VIVAS[c] || c);

export function ceu(id, cima, baixo) {
  // Realça o céu conforme a hora do dia; de dia ganha nuvens, no fim da tarde só um brilho quente
  const [r, g, b] = [1, 3, 5].map(i => parseInt(cima.slice(i, i + 2), 16));
  const dia = b > r + 12 && b > 200, tarde = r > 225 && r > b + 30;
  if (dia) { cima = '#6fcbf3'; baixo = '#e4f8f4'; } else if (tarde) { cima = b < 150 ? '#ffab62' : '#ffcf78'; baixo = '#fff1cd'; }
  const nuvem = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="12" rx="62" ry="15"/><circle cx="-24" cy="2" r="20"/><circle cx="6" cy="-8" r="27"/><circle cx="33" cy="4" r="17"/></g>`;
  const extra = dia ? nuvem(120, 70, 0.9, 0.9) + nuvem(420, 48, 0.62, 0.75) + nuvem(676, 96, 0.8, 0.8) : (tarde ? nuvem(150, 78, 0.8, 0.5) + nuvem(500, 52, 0.6, 0.42) : '');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cima}"/><stop offset=".62" stop-color="${baixo}"/></linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>${extra}`;
}

// Cabeça com cabelo, véu ou faixa, barba e expressão do rosto (centro em x, cy; raio r)
//   olhos: 'abertos' | 'fechados';  boca: 'sorriso' | 'aberta' | 'triste' | 'susto' (medo) | 'admirada' | 'brava'
export function cabecaDe({ x, cy, r, h = r / 0.15, pele, cabeca = 'veu', corCabeca = '#d8c6a5', vista = 'frente', rosto = true, cabelo = '#3b2a22', barba = null, olhos = 'abertos', boca = 'sorriso', faixaAtras = false }) {
  let g = `<circle cx="${x}" cy="${cy}" r="${r}" fill="${pele}"/>`;
  const comRosto = rosto && h > 44 && vista !== 'costas', dx = vista === 'lado' ? r * 0.45 : 0;
  if (barba && comRosto) g += `<path d="M${x - r * 0.97} ${cy + r * 0.12} Q${x - r * 0.95} ${cy + r * 1.05} ${x + dx * 0.5} ${cy + r * 1.5} Q${x + r * 1.0} ${cy + r * 1.05} ${x + r * 0.97} ${cy + r * 0.12} Q${x + r * 0.62} ${cy + r * 0.34} ${x + dx} ${cy + r * 0.26} Q${x - r * 0.62} ${cy + r * 0.34} ${x - r * 0.97} ${cy + r * 0.12}z" fill="${barba}"/>`;
  if (cabeca === 'veu') g += `<path d="M${x - r * 1.15} ${cy + r * 1.6} Q${x - r * 1.35} ${cy - r * 1.3} ${x} ${cy - r * 1.25} Q${x + r * 1.35} ${cy - r * 1.3} ${x + r * 1.15} ${cy + r * 1.6} L${x + r * 0.75} ${cy + r * 1.1} Q${x + r * 0.9} ${cy - r * 0.6} ${x} ${cy - r * 0.75} Q${x - r * 0.9} ${cy - r * 0.6} ${x - r * 0.75} ${cy + r * 1.1}z" fill="${corCabeca}"/>`;
  else if (cabeca === 'faixa') g += `<path d="M${x - r} ${cy - r * 0.2} Q${x} ${cy - r * 1.6} ${x + r} ${cy - r * 0.2}" fill="${cabelo}"/><rect x="${x - r}" y="${cy - r * 0.55}" width="${r * 2}" height="${r * 0.38}" rx="${r * 0.15}" fill="${corCabeca}"/>`;
  else if (cabeca === 'calvo') g += `<path d="M${x - r * 1.02} ${cy + r * 0.42} Q${x - r * 1.16} ${cy - r * 0.3} ${x - r * 0.86} ${cy - r * 0.48} Q${x - r * 0.84} ${cy} ${x - r * 0.9} ${cy + r * 0.42}zM${x + r * 1.02} ${cy + r * 0.42} Q${x + r * 1.16} ${cy - r * 0.3} ${x + r * 0.86} ${cy - r * 0.48} Q${x + r * 0.84} ${cy} ${x + r * 0.9} ${cy + r * 0.42}z" fill="${cabelo}"/><path d="M${x - r * 0.42} ${cy - r * 0.72} Q${x - r * 0.1} ${cy - r * 0.9} ${x + r * 0.16} ${cy - r * 0.8}" stroke="#fff" stroke-width="${r * 0.1}" fill="none" stroke-linecap="round" opacity=".45"/>`;
  else g += `<path d="M${x - r * 1.05} ${cy + r * 0.8} Q${x - r * 1.2} ${cy - r * 1.3} ${x} ${cy - r * 1.1} Q${x + r * 1.2} ${cy - r * 1.3} ${x + r * 1.05} ${cy + r * 0.8} Q${x + r * 0.8} ${cy - r * 0.2} ${x} ${cy - r * 0.5} Q${x - r * 0.8} ${cy - r * 0.2} ${x - r * 1.05} ${cy + r * 0.8}z" fill="${cabelo}"/>`;
  if (vista === 'costas') {
    if (cabeca === 'cabelo') g += `<circle cx="${x}" cy="${cy}" r="${r * 1.02}" fill="${cabelo}"/><path d="M${x - r} ${cy} Q${x} ${cy + r * 2.2} ${x + r} ${cy}" fill="${cabelo}"/>`;
    else if (cabeca === 'veu') g += `<circle cx="${x}" cy="${cy}" r="${r * 1.05}" fill="${corCabeca}"/>`;
    else if (cabeca === 'calvo') g += `<path d="M${x - r * 1.03} ${cy - r * 0.1} Q${x} ${cy + r * 0.2} ${x + r * 1.03} ${cy - r * 0.1} Q${x + r} ${cy + r * 0.9} ${x} ${cy + r * 1.05} Q${x - r} ${cy + r * 0.9} ${x - r * 1.03} ${cy - r * 0.1}z" fill="${cabelo}"/>`;
    else g += `<circle cx="${x}" cy="${cy}" r="${r * 1.02}" fill="${cabelo}"/>` + (faixaAtras ? `<path d="M${x - r * 1.02} ${cy - r * 0.42} Q${x} ${cy - r * 0.16} ${x + r * 1.02} ${cy - r * 0.42} L${x + r * 1.03} ${cy - r * 0.02} Q${x} ${cy + r * 0.26} ${x - r * 1.03} ${cy - r * 0.02}z" fill="${corCabeca}"/><path d="M${x + r * 0.1} ${cy + r * 0.08} l${r * 0.16} ${r * 0.72} M${x - r * 0.1} ${cy + r * 0.08} l${-r * 0.1} ${r * 0.64}" stroke="${corCabeca}" stroke-width="${r * 0.2}" stroke-linecap="round"/>` : '');
  } else if (rosto && h > 44) {
    const centros = vista === 'lado' ? [x + r * 0.5] : [x - r * 0.38, x + r * 0.38];
    for (const ox of centros) {
      if (olhos === 'fechados') g += `<path d="M${ox - r * 0.18} ${cy + r * 0.06} q${r * 0.18} ${r * 0.15} ${r * 0.36} 0" stroke="#33211c" stroke-width="${Math.max(1, r * 0.09)}" fill="none" stroke-linecap="round"/>`;
      else g += `<ellipse cx="${ox}" cy="${cy + r * 0.05}" rx="${r * 0.15}" ry="${r * 0.21}" fill="#33211c"/><circle cx="${ox + r * 0.05}" cy="${cy - r * 0.03}" r="${r * 0.06}" fill="#fff"/>`;
      // sobrancelhas: caídas na tristeza e no susto, franzidas na braveza, bem altas na admiração
      // (de lado só aparece um olho, e a ponta de dentro da sobrancelha fica na frente do rosto)
      const lado = vista === 'lado' || ox < x ? 1 : -1, inclina = boca === 'brava' ? r * 0.13 * lado : boca === 'triste' || boca === 'susto' ? -r * 0.11 * lado : 0;
      if (inclina) g += `<path d="M${ox - r * 0.19} ${cy - r * 0.33 - inclina} L${ox + r * 0.19} ${cy - r * 0.33 + inclina}" stroke="#33211c" stroke-width="${Math.max(1, r * 0.1)}" stroke-linecap="round"/>`;
      else g += `<path d="M${ox - r * 0.17} ${cy - r * (boca === 'admirada' ? 0.42 : 0.3)} q${r * 0.17} ${-r * 0.13} ${r * 0.34} 0" stroke="#33211c" stroke-width="${Math.max(0.8, r * 0.07)}" fill="none" stroke-linecap="round"/>`;
    }
    // na barba escura a boca é clara, para a expressão continuar visível
    const escura = barba && parseInt(barba.slice(1, 3), 16) < 140;
    const traco = `stroke="${escura ? '#f0b49a' : '#7a3b30'}" stroke-width="${Math.max(1, r * (escura ? 0.11 : 0.08))}" fill="none" stroke-linecap="round"`;
    if (boca === 'aberta') g += `<path d="M${x - r * 0.26 + dx} ${cy + r * 0.42} Q${x + dx} ${cy + r * 0.36} ${x + r * 0.26 + dx} ${cy + r * 0.42} Q${x + r * 0.2 + dx} ${cy + r * 0.82} ${x + dx} ${cy + r * 0.82} Q${x - r * 0.2 + dx} ${cy + r * 0.82} ${x - r * 0.26 + dx} ${cy + r * 0.42}z" fill="${escura ? '#e0705f' : '#8f2f2a'}"/>`;
    else if (boca === 'susto' || boca === 'admirada') g += `<ellipse cx="${x + dx}" cy="${cy + r * 0.58}" rx="${r * 0.14}" ry="${r * 0.19}" fill="${escura ? '#5a1f1a' : '#7a2f28'}"${escura ? ` stroke="#f0b49a" stroke-width="${r * 0.07}"` : ''}/>`;
    else if (boca === 'triste' || boca === 'brava') g += `<path d="M${x - r * 0.22 + dx} ${cy + r * 0.64} Q${x + dx} ${cy + r * 0.42} ${x + r * 0.22 + dx} ${cy + r * 0.64}" ${traco}/>`;
    else g += `<path d="M${x - r * 0.22 + dx} ${cy + r * 0.45} Q${x + dx} ${cy + r * 0.7} ${x + r * 0.22 + dx} ${cy + r * 0.45}" ${traco}/>`;
    for (const bx of vista === 'lado' ? [x + r * 0.2] : [x - r * 0.6, x + r * 0.6]) g += `<ellipse cx="${bx}" cy="${cy + r * 0.36}" rx="${r * 0.19}" ry="${r * 0.13}" fill="#f0705c" opacity=".42"/>`;
  }
  return g;
}

// Pessoa em túnica (de pé ou sentada), vista de frente, lado ou costas
// bracos: nome de uma pose ou [ângulo esquerdo, ângulo direito] (0 = para baixo, π/2 = para o lado, π = para cima; negativo = para dentro)
export function pessoa({ x, y, h, pele, tunica, manto, cabeca = 'veu', corCabeca = '#d8c6a5', vista = 'frente', sentado = false, bracos = 'baixo', espelhar = false, rosto = true, cabelo = '#3b2a22', barba = null, olhos = 'abertos', boca = 'sorriso', faixaAtras = false, listras = null }) {
  const r = h * 0.15;   // cabeça um pouco maior: rosto legível no celular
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
  // túnica de várias cores (José): faixas que seguem a largura da roupa
  if (listras) {
    const larg = t => (1 - t) ** 2 * lo + 2 * t * (1 - t) * (lo + 2) + t * t * lb, n = listras.length;
    listras.forEach((cor, i) => { const a = 0.05 + i / n * 0.95, b = 0.05 + (i + 1) / n * 0.95, ya = ombro + (base - ombro) * a, yb = ombro + (base - ombro) * b; g += `<path d="M${x - larg(a)} ${ya} Q${x} ${ya + h * 0.02} ${x + larg(a)} ${ya} L${x + larg(b)} ${yb} Q${x} ${yb + h * 0.02} ${x - larg(b)} ${yb}z" fill="${cor}"/>`; });
  }
  // manto em diagonal
  if (manto) g += `<path d="M${x - lo} ${ombro} Q${x + lo * 0.2} ${ombro + h * 0.2} ${x + lb * 0.9} ${base - h * 0.05} L${x + lb} ${base} L${x + lb * 0.3} ${base} Q${x - lo * 0.6} ${ombro + h * 0.3} ${x - lo} ${ombro + h * 0.06}z" fill="${manto}"/>`;
  // barra bordada e sombra de um lado, para dar volume
  g += `<path d="M${x - lb * 0.97} ${base - h * 0.045} L${x + lb * 0.97} ${base - h * 0.045}" stroke="${manto || '#c9a45e'}" stroke-width="${h * 0.02}" opacity=".7"/><path d="M${x + lo * 0.35} ${ombro} L${x + lo} ${ombro} Q${x + lo + 2} ${(ombro + base) / 2} ${x + lb} ${base} L${x + lb * 0.5} ${base}z" fill="#5a2f10" opacity=".1"/>`;
  // braços
  const braco = (lado, ang) => {
    const bx = x + lado * lo * 0.9, comp = h * 0.32;
    const ex = bx + Math.sin(ang) * comp * lado, ey = ombro + Math.cos(ang) * comp;
    return `<path d="M${bx} ${ombro + 2} L${ex} ${ey}" stroke="${tunica}" stroke-width="${h * 0.075}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${h * 0.035}" fill="${pele}"/>`;
  };
  if (bracos === 'erguidos') g += braco(-1, Math.PI * 0.82) + braco(1, Math.PI * 0.82);
  else if (bracos === 'oferecer') g += braco(-1, 0.25) + braco(1, Math.PI * 0.42);
  else if (bracos === 'apontar') g += braco(-1, 0.2) + braco(1, Math.PI * 0.55);
  else if (bracos === 'orar') {
    for (const lado of [-1, 1]) g += `<path d="M${x + lado * lo * 0.85} ${ombro + 3} L${x + lado * lo * 1.25} ${ombro + h * 0.17} L${x + lado * h * 0.012} ${ombro + h * 0.1}" stroke="${tunica}" stroke-width="${h * 0.07}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    g += `<ellipse cx="${x}" cy="${ombro + h * 0.065}" rx="${h * 0.03}" ry="${h * 0.045}" fill="${pele}"/>`;
  } else if (Array.isArray(bracos)) g += braco(-1, bracos[0]) + braco(1, bracos[1]);
  else if (bracos !== 'nenhum') g += braco(-1, 0.18) + braco(1, 0.18);
  g += cabecaDe({ x, cy, r, h, pele, cabeca, corCabeca, vista, rosto, cabelo, barba, olhos, boca, faixaAtras });
  return g + '</g>';
}

/** Lenço listrado do faraó, por cima da cabeça (centro cx, cy; raio r). */
export function lencoEgipcio({ cx, cy, r }) {
  const p = (x, y) => `${cx + r * x} ${cy + r * y}`, listras = (d, l) => `<path d="${d}" stroke="#2f5fa8" stroke-width="${r * l}" fill="none"/>`;
  let s = `<path d="M${p(-0.98, -0.32)} Q${p(-0.9, -1.22)} ${p(0, -1.26)} Q${p(0.9, -1.22)} ${p(0.98, -0.32)} L${p(1.5, 0.95)} L${p(1.28, 1.75)} L${p(0.72, 1.6)} L${p(0.94, 0.1)} Q${p(0, -0.78)} ${p(-0.94, 0.1)} L${p(-0.72, 1.6)} L${p(-1.28, 1.75)} L${p(-1.5, 0.95)}z" fill="#f2c443" stroke="#b8862a" stroke-width="${r * 0.05}" stroke-linejoin="round"/>`;
  for (const lado of [-1, 1]) for (const [y, a, b] of [[0.2, 0.96, 1.18], [0.58, 0.89, 1.34], [0.96, 0.83, 1.48], [1.34, 0.77, 1.38]]) s += listras(`M${p(lado * a, y)} L${p(lado * b, y + 0.06)}`, 0.15);
  s += listras(`M${p(-0.7, -0.78)} Q${p(0, -1.1)} ${p(0.7, -0.78)}`, 0.11);
  return s + `<path d="M${p(-0.95, -0.14)} Q${p(0, -0.76)} ${p(0.95, -0.14)} L${p(0.95, -0.36)} Q${p(0, -0.98)} ${p(-0.95, -0.36)}z" fill="#ffdf7a" stroke="#b8862a" stroke-width="${r * 0.05}"/><circle cx="${cx}" cy="${cy - r * 0.72}" r="${r * 0.15}" fill="#e0455a" stroke="#b8862a" stroke-width="${r * 0.05}"/>`;
}

export function multidao(rnd, n, area, { hMin, hMax, sentados = false, vista = 'frente' }) {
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

export function pao(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="10" rx="24" ry="6" fill="rgba(60,40,20,.2)"/><ellipse rx="24" ry="14" fill="#d9a35e"/><ellipse cx="-4" cy="-4" rx="16" ry="7" fill="#efc88a" opacity=".8"/><path d="M-10-4q4 5 0 10M2-6q4 6 0 12M12-4q4 5 0 9" stroke="#a8743c" stroke-width="2" fill="none" opacity=".6"/></g>`;
}
export function peixe(x, y, s = 1, ang = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M-26 0C-14-12 10-12 22 0 10 12-14 12-26 0z" fill="#9fb0bc"/><path d="M-20-2C-10-8 6-8 16-2" stroke="#c9d5dc" stroke-width="3" fill="none"/><path d="M20 0l14-10v20z" fill="#7f909c"/><circle cx="-16" cy="-2" r="2.4" fill="#2b2a33"/></g>`;
}
export function cesto(x, y, s = 1, cheio = true, rnd = null) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="22" rx="34" ry="7" fill="rgba(40,50,30,.25)"/>`;
  if (cheio) {
    const r = rnd || criarAleatorio(x * 3 + y);
    for (let i = 0; i < 6; i++) g += `<ellipse cx="${r.entre(-18, 18)}" cy="${r.entre(-14, -6)}" rx="${r.entre(7, 11)}" ry="${r.entre(5, 7)}" fill="${r.proximo() < 0.5 ? '#d9a35e' : '#e6b673'}" transform="rotate(${r.entre(-30, 30)})"/>`;
  }
  g += `<path d="M-30-8h60l-8 30h-44z" fill="#b8864f"/><path d="M-29-2h58M-27 6h54M-25 14h50" stroke="#8a5d35" stroke-width="2.5" opacity=".6"/><rect x="-32" y="-12" width="64" height="7" rx="3.5" fill="#a87444"/></g>`;
  return g;
}
export function colinas(cores) {
  return `<path d="M0 230 Q120 170 260 205 T520 190 T800 200 V500 H0z" fill="${cores[0]}"/>
    <path d="M0 260 Q160 215 330 245 T640 235 T800 245 V500 H0z" fill="${cores[1]}"/>`;
}
export function grama(rnd, y0, y1, n, cor) {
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
    s += pessoa({ ...FILIPE, x: 500, y: 372, h: 128, vista: 'lado', bracos: 'apontar', espelhar: true });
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
export function ave(x, y, s = 1) { return `<path d="M${x - 12 * s} ${y} q${6 * s} ${-7 * s} ${12 * s} 0 q${6 * s} ${-7 * s} ${12 * s} 0" stroke="#4a3a2a" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`; }
export function lirio(x, y, s = 1) {
  let g = `<path d="M${x} ${y} v${-22 * s}" stroke="#5f8f45" stroke-width="${2.5 * s}"/>`;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g += `<ellipse cx="${x + Math.cos(a) * 6 * s}" cy="${y - 24 * s + Math.sin(a) * 4 * s}" rx="${5 * s}" ry="${3 * s}" fill="#fbf6ee" transform="rotate(${a * 57} ${x + Math.cos(a) * 6 * s} ${y - 24 * s + Math.sin(a) * 4 * s})"/>`; }
  return g + `<circle cx="${x}" cy="${y - 24 * s}" r="${2.5 * s}" fill="#f2c230"/>`;
}
export function casa(x, y, s = 1, caida = false) {
  if (caida) return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L-40 -30 L-10 -18 L20 -36 L60 -8 L60 0z" fill="#c9a77a"/><path d="M-50 -26 L-10 -60 L20 -40z" fill="#9a5a3a" transform="rotate(18 -10 -40)"/><path d="M-30 -6h20M10 -10h26" stroke="#8a6a4a" stroke-width="4"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-50" y="-70" width="100" height="70" fill="#e9d6b0" stroke="#8a6a4a" stroke-width="3"/><path d="M-62 -68 L0 -112 L62 -68z" fill="#b5563f" stroke="#7a3b30" stroke-width="3"/><rect x="-12" y="-36" width="24" height="36" fill="#8a5d35"/><rect x="-40" y="-56" width="20" height="18" fill="#9cc7e0" stroke="#8a6a4a" stroke-width="2"/></g>`;
}
export function burrinho(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-40" rx="40" ry="20" fill="#9a8a7a"/><rect x="-30" y="-30" width="8" height="30" fill="#8a7a6a"/><rect x="22" y="-30" width="8" height="30" fill="#8a7a6a"/><path d="M34 -50 L56 -72 L66 -62 L44 -40z" fill="#9a8a7a"/><path d="M56 -72 l-2 -16 l8 10z" fill="#8a7a6a"/><circle cx="60" cy="-66" r="2" fill="#2b211c"/><rect x="-14" y="-62" width="28" height="12" rx="4" fill="#b5563f"/></g>`;
}
const CRIANCAS = [['#c98e62', '#f2c230'], ['#8f5a36', '#ef8a6f'], ['#d39b6f', '#4a8fc1'], ['#b17449', '#9b7fc4']];
export function crianca(x, y, h, i, vista = 'frente', bracos = 'baixo') {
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

// ---------- Histórias novas (Entrega 4): Antigo Testamento, Natal e Pentecostes ----------
// Quantidades que aparecem nas perguntas são desenhadas por código e conferidas no teste:
// criação (1 sol, 1 lua, 4 peixes, 3 aves), Noé (2 girafas, 1 folha), Abraão (4 ovelhas),
// pragas (10 quadrinhos), mar (2 muros de água), Elias (2 corvos, 2 vasilhas), Davi (5 pedras),
// Natal (3 pastores, 3 presentes), Pentecostes (12 chamas).
// Deus nunca é desenhado. Jesus bebê aparece pequeno, enrolado em panos, sem rosto detalhado.
export function ovelha(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="4" rx="26" ry="6" fill="rgba(40,50,30,.2)"/>`;
  g += `<rect x="-14" y="-12" width="5" height="16" rx="2" fill="#5b4a3f"/><rect x="9" y="-12" width="5" height="16" rx="2" fill="#5b4a3f"/>`;
  for (const [cx, cy, r] of [[-12, -24, 11], [0, -28, 12], [12, -24, 11], [-6, -16, 11], [8, -16, 11]]) g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f6f1e7"/>`;
  g += `<ellipse cx="24" cy="-28" rx="8" ry="10" fill="#5b4a3f"/><circle cx="27" cy="-30" r="1.6" fill="#fff"/></g>`;
  return g;
}
export function girafa(x, y, s = 1, espelhar = false) {
  const e = espelhar ? -1 : 1;
  let g = `<g transform="translate(${x} ${y}) scale(${s * e} ${s})"><ellipse cx="0" cy="2" rx="34" ry="6" fill="rgba(40,50,30,.2)"/>`;
  g += `<path d="M-24 0v-46M-12 0v-46M12 0v-46M22 0v-46" stroke="#d9a441" stroke-width="7" stroke-linecap="round"/>`;
  g += `<ellipse cx="0" cy="-54" rx="32" ry="16" fill="#e8b552"/><path d="M20 -60 L40 -130" stroke="#e8b552" stroke-width="16" stroke-linecap="round"/>`;
  g += `<ellipse cx="48" cy="-134" rx="14" ry="8" fill="#e8b552"/><path d="M38 -142l-2 -10M44 -142l1 -10" stroke="#a8743c" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="-137" r="2" fill="#2b211c"/>`;
  for (const [cx, cy] of [[-14, -56], [6, -50], [16, -60], [-2, -62], [28, -90], [34, -110]]) g += `<circle cx="${cx}" cy="${cy}" r="4" fill="#a8743c" opacity=".8"/>`;
  return g + '</g>';
}
export function elefante(x, y, s = 1, espelhar = false) {
  const e = espelhar ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${s * e} ${s})"><ellipse cx="0" cy="2" rx="40" ry="7" fill="rgba(40,50,30,.2)"/>
    <path d="M-26 0v-24M-10 0v-24M10 0v-24M24 0v-24" stroke="#8f98a3" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="0" cy="-34" rx="36" ry="22" fill="#9aa4ae"/><circle cx="32" cy="-42" r="16" fill="#9aa4ae"/>
    <path d="M44 -38 q10 14 2 30" stroke="#9aa4ae" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="24" cy="-42" rx="10" ry="13" fill="#8a939d"/><circle cx="38" cy="-46" r="2" fill="#2b211c"/></g>`;
}
export function arca(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-170 -40 L170 -40 L140 30 L-140 30z" fill="#9a6b42" stroke="#6b4a2c" stroke-width="4"/>
    <path d="M-160 -18h320M-150 6h300" stroke="#7d5535" stroke-width="3" opacity=".7"/>
    <rect x="-110" y="-110" width="220" height="70" fill="#b38452" stroke="#6b4a2c" stroke-width="4"/>
    <path d="M-130 -108 L0 -150 L130 -108z" fill="#8a5d35" stroke="#6b4a2c" stroke-width="4"/>
    <rect x="-80" y="-92" width="30" height="22" fill="#5b3f26"/><rect x="50" y="-92" width="30" height="22" fill="#5b3f26"/>
    <rect x="-22" y="-86" width="44" height="46" fill="#5b3f26"/></g>`;
}
export function pomba(x, y, s = 1, folha = false) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="22" ry="12" fill="#fbfaf6" stroke="#d7dbe0" stroke-width="2"/>`;
  g += `<path d="M-6 -4 Q-20 -34 6 -30 Q4 -14 8 -4z" fill="#fff" stroke="#d7dbe0" stroke-width="2"/><circle cx="22" cy="-6" r="9" fill="#fbfaf6" stroke="#d7dbe0" stroke-width="2"/>`;
  g += `<path d="M30 -6l8 2-8 3z" fill="#e9a14a"/><circle cx="24" cy="-8" r="1.8" fill="#2b211c"/><path d="M-22 0l-12-6v12z" fill="#eef0f2"/>`;
  if (folha) g += `<path d="M38 -2 q14 -8 22 4 q-12 6 -22 -4z" fill="#5f8f45"/><path d="M38 -2 l20 2" stroke="#3f6f35" stroke-width="1.5"/>`;
  return g + '</g>';
}
export function arcoIris(cx, cy, r) {
  const cores = ['#e7766a', '#f2a65a', '#f5d25a', '#8cc66b', '#6fb6d9', '#7d8fd1', '#a68bd0'];
  return cores.map((c, i) => `<path d="M${cx - r + i * 12} ${cy} A${r - i * 12} ${r - i * 12} 0 0 1 ${cx + r - i * 12} ${cy}" stroke="${c}" stroke-width="12" fill="none" opacity=".85"/>`).join('');
}
export function estrela(x, y, r = 4, cor = '#fff6c9') {
  return `<path d="M${x} ${y - r * 2.2} L${x + r * 0.6} ${y - r * 0.6} L${x + r * 2.2} ${y} L${x + r * 0.6} ${y + r * 0.6} L${x} ${y + r * 2.2} L${x - r * 0.6} ${y + r * 0.6} L${x - r * 2.2} ${y} L${x - r * 0.6} ${y - r * 0.6}z" fill="${cor}"/>`;
}
export function peixeCor(x, y, s, cor, ang = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M-26 0C-14-12 10-12 22 0 10 12-14 12-26 0z" fill="${cor}"/><path d="M20 0l14-10v20z" fill="${cor}" opacity=".8"/><circle cx="-16" cy="-2" r="2.4" fill="#2b2a33"/></g>`;
}
export function arvore(x, y, s = 1, fruto = null) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-50" width="12" height="50" fill="#8a5d35"/><circle cx="0" cy="-70" r="34" fill="#5f9f52"/><circle cx="-18" cy="-60" r="22" fill="#4f8f4e"/><circle cx="16" cy="-82" r="18" fill="#7fbf62"/>`;
  if (fruto) for (const [a, b] of [[-14, -74], [10, -64], [18, -90], [-4, -94]]) g += `<circle cx="${a}" cy="${b}" r="5" fill="${fruto}"/>`;
  return g + '</g>';
}
export function chama(x, y, s = 1) {
  return `<path d="M${x} ${y} q${-10 * s} ${-12 * s} ${-2 * s} ${-26 * s} q${2 * s} ${10 * s} ${8 * s} ${6 * s} q${-2 * s} ${-10 * s} ${4 * s} ${-14 * s} q${10 * s} ${16 * s} ${-10 * s} ${34 * s}z" fill="#f59a3a"/><path d="M${x} ${y - 3 * s} q${-4 * s} ${-8 * s} ${1 * s} ${-14 * s} q${5 * s} ${8 * s} ${-1 * s} ${14 * s}z" fill="#fde08a"/>`;
}
export function vasilha(x, y, s, tipo) {
  if (tipo === 'botija') return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="2" rx="22" ry="5" fill="rgba(40,50,30,.2)"/><path d="M-16 0 Q-22 -30 -8 -40 L-6 -54 L6 -54 L8 -40 Q22 -30 16 0z" fill="#c07a4a" stroke="#8a5432" stroke-width="2"/><rect x="-8" y="-60" width="16" height="7" rx="3" fill="#8a5432"/><path d="M-12 -24h24" stroke="#e0a86a" stroke-width="3"/><ellipse cx="0" cy="-56" rx="5" ry="2" fill="#e8c84a"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="2" rx="30" ry="6" fill="rgba(40,50,30,.2)"/><path d="M-26 -36 Q-30 -6 -18 0 L18 0 Q30 -6 26 -36z" fill="#b5864f" stroke="#7d5535" stroke-width="2"/><ellipse cx="0" cy="-36" rx="26" ry="7" fill="#f4ecdc"/><ellipse cx="0" cy="-38" rx="18" ry="5" fill="#fffaf0"/></g>`;
}
export function corvo(x, y, s = 1, carga = true) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="20" ry="10" fill="#2f2f38"/><path d="M-4 -4 Q-24 -30 -2 -28 Q4 -14 6 -4z" fill="#3c3c46"/><path d="M-4 -2 Q-26 20 -4 18z" fill="#3c3c46"/>`;
  g += `<circle cx="20" cy="-4" r="8" fill="#2f2f38"/><path d="M27 -4l10 3-10 3z" fill="#4a4a52"/><circle cx="22" cy="-6" r="1.6" fill="#fff"/><path d="M-20 0l-10-5v10z" fill="#2f2f38"/>`;
  if (carga) g += `<ellipse cx="38" cy="4" rx="9" ry="6" fill="#d9a35e"/>`;
  return g + '</g>';
}
export function seixo(x, y, s = 1, cor = '#a9a39a') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="5" rx="16" ry="5" fill="rgba(40,50,30,.2)"/><ellipse rx="15" ry="11" fill="${cor}"/><ellipse cx="-4" cy="-4" rx="6" ry="3" fill="#fff" opacity=".35"/></g>`;
}
export function anjo(x, y, h) {
  let g = `<circle cx="${x}" cy="${y - h * 0.5}" r="${h * 0.75}" fill="#fff6c9" opacity=".45"/>`;
  g += `<path d="M${x - 8} ${y - h * 0.7} Q${x - h * 0.7} ${y - h * 1.0} ${x - h * 0.6} ${y - h * 0.35} Q${x - h * 0.3} ${y - h * 0.45} ${x - 8} ${y - h * 0.55}z" fill="#fffdf6" stroke="#eadfbf" stroke-width="2"/>`;
  g += `<path d="M${x + 8} ${y - h * 0.7} Q${x + h * 0.7} ${y - h * 1.0} ${x + h * 0.6} ${y - h * 0.35} Q${x + h * 0.3} ${y - h * 0.45} ${x + 8} ${y - h * 0.55}z" fill="#fffdf6" stroke="#eadfbf" stroke-width="2"/>`;
  return g + pessoa({ x, y, h, pele: '#e8c39e', tunica: '#fffdf6', manto: '#f3e6b4', cabeca: 'cabelo', cabelo: '#e3c46a', vista: 'frente', bracos: 'erguidos', rosto: false });
}
export function manjedoura(x, y, s = 1, bebe = true) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="62" ry="9" fill="rgba(40,50,30,.22)"/>`;
  g += `<path d="M-50 0 L-60 -40 M50 0 L60 -40 M-40 0 L-56 -40 M40 0 L56 -40" stroke="#7d5535" stroke-width="6" stroke-linecap="round"/>`;
  g += `<path d="M-62 -40 L62 -40 L48 -14 L-48 -14z" fill="#a87444" stroke="#7d5535" stroke-width="3"/>`;
  g += `<path d="M-58 -42 q12 -10 24 -2 q14 -12 28 -2 q14 -10 30 0 q14 -8 34 2" stroke="#e8c86a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (bebe) g += `<ellipse cx="0" cy="-50" rx="34" ry="13" fill="#f8f3e8" stroke="#ded3bd" stroke-width="2"/><path d="M-20 -52 q20 8 40 0" stroke="#ded3bd" stroke-width="2" fill="none"/><circle cx="-28" cy="-54" r="10" fill="#c99467"/><path d="M-36 -58 q8 -10 16 0" fill="#4a2e1f"/>`;
  return g + '</g>';
}
export function predios(rnd, y, cor = '#e2cfa6') {
  let g = '';
  for (let i = 0; i < 9; i++) { const x = i * 92 - 10, h = rnd.entre(60, 120); g += `<rect x="${x}" y="${y - h}" width="${rnd.entre(70, 88)}" height="${h}" fill="${cor}" stroke="#b9a37a" stroke-width="2"/><rect x="${x + 24}" y="${y - h + 20}" width="16" height="18" fill="#8a6a4a" opacity=".6"/>`; }
  return g;
}
const PRAGAS = [
  // 1 sangue, 2 rãs, 3 piolhos, 4 moscas, 5 peste no gado, 6 úlceras, 7 saraiva, 8 gafanhotos, 9 trevas, 10 porta marcada
  () => `<path d="M-40 10 Q-20 -4 0 10 T40 10 V30 H-40z" fill="#b8423a"/><path d="M-40 6 Q-20 -8 0 6 T40 6" stroke="#d9675d" stroke-width="3" fill="none"/>`,
  () => `<ellipse cx="0" cy="8" rx="26" ry="16" fill="#6faa4f"/><circle cx="-12" cy="-8" r="9" fill="#6faa4f"/><circle cx="12" cy="-8" r="9" fill="#6faa4f"/><circle cx="-12" cy="-9" r="4" fill="#fff"/><circle cx="12" cy="-9" r="4" fill="#fff"/><circle cx="-12" cy="-9" r="2" fill="#222"/><circle cx="12" cy="-9" r="2" fill="#222"/><path d="M-26 20 l-10 8M26 20 l10 8" stroke="#5f9a42" stroke-width="5" stroke-linecap="round"/>`,
  () => Array.from({ length: 14 }, (_, i) => `<circle cx="${-30 + (i * 37) % 60}" cy="${-20 + (i * 23) % 44}" r="3" fill="#6b5a4a"/>`).join(''),
  () => Array.from({ length: 5 }, (_, i) => { const x = -28 + i * 14, y = -14 + (i % 2) * 22; return `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#3b3a44"/><ellipse cx="${x - 3}" cy="${y - 5}" rx="5" ry="3" fill="#cfe3ef" opacity=".85"/><ellipse cx="${x + 3}" cy="${y - 5}" rx="5" ry="3" fill="#cfe3ef" opacity=".85"/>`; }).join(''),
  () => `<ellipse cx="0" cy="6" rx="30" ry="16" fill="#c9a98a"/><circle cx="28" cy="-6" r="11" fill="#c9a98a"/><path d="M-20 18v12M-6 18v12M8 18v12M20 18v12" stroke="#a88a6a" stroke-width="5"/><path d="M24 -8 q4 4 8 0" stroke="#5b4a3f" stroke-width="2" fill="none"/>`,
  () => `<circle r="26" fill="#d9a07a"/><circle cx="-10" cy="-8" r="5" fill="#c2604f"/><circle cx="8" cy="4" r="6" fill="#c2604f"/><circle cx="-4" cy="12" r="4" fill="#c2604f"/><circle cx="12" cy="-12" r="4" fill="#c2604f"/>`,
  () => `<ellipse cx="0" cy="-16" rx="30" ry="14" fill="#7c8a99"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${-26 + i * 7.5}" cy="${6 + (i % 3) * 9}" r="4" fill="#eef4f8" stroke="#b6c4ce"/>`).join(''),
  () => Array.from({ length: 3 }, (_, i) => `<g transform="translate(${-22 + i * 22} ${-10 + i * 10})"><ellipse rx="12" ry="5" fill="#8a9a3a"/><path d="M-4 2 l-8 10M4 2 l8 10" stroke="#6b7a2a" stroke-width="2.5"/><circle cx="12" cy="-2" r="3" fill="#6b7a2a"/></g>`).join(''),
  () => `<rect x="-36" y="-30" width="72" height="60" rx="6" fill="#1f2333"/>${estrela(-14, -10, 2, '#3a4060')}<circle cx="14" cy="8" r="7" fill="#2c3248"/>`,
  () => `<rect x="-26" y="-34" width="52" height="64" fill="#e2cfa6" stroke="#8a6a4a" stroke-width="3"/><rect x="-12" y="-14" width="24" height="44" fill="#8a5d35"/><path d="M-16 -18 v48 M16 -18 v48 M-16 -18 h32" stroke="#b8423a" stroke-width="4"/>`,
];

Object.assign(CENAS, {
  // ----- A criação (Gênesis 1–2) -----
  'gn1-luz'() {
    let s = `<rect width="800" height="500" fill="#141a2e"/>`;
    s += `<defs><radialGradient id="g1l" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff7d6"/><stop offset=".45" stop-color="#ffe7a3" stop-opacity=".8"/><stop offset="1" stop-color="#141a2e" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="300" width="500" height="500" fill="url(#g1l)"/>`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; s += `<path d="M560 220 L${560 + Math.cos(a) * 300} ${220 + Math.sin(a) * 300}" stroke="#fff3c4" stroke-width="10" opacity=".18"/>`; }
    s += `<path d="M0 420 Q200 380 400 410 T800 400 V500 H0z" fill="#20304a" opacity=".8"/>`;
    return s;
  },
  'gn1-terra'() {
    const rnd = criarAleatorio(91);
    let s = ceu('g2', '#9fd3ea', '#e6f3f2');
    s += `<path d="M0 290 Q200 260 420 280 T800 270 V500 H0z" fill="#5aa8c4"/><path d="M0 300 Q200 276 420 294" stroke="#9fd4df" stroke-width="3" fill="none"/>`;
    s += `<path d="M250 500 Q300 330 470 300 Q640 280 800 330 V500z" fill="#9cc26f"/>` + grama(rnd, 330, 500, 40, '#7fae58');
    s += arvore(470, 360, 1.1, '#e9774f') + arvore(610, 350, 1.3, '#f2c230') + arvore(720, 390, 1, '#e9774f');
    for (let i = 0; i < 12; i++) s += lirio(320 + i * 38, 470 + (i % 3) * 8, 1.1);
    return s;
  },
  'gn1-ceu'() {
    let s = `<rect width="400" height="500" fill="#9fd3ea"/><rect x="400" width="400" height="500" fill="#1c2340"/>`;
    s += `<circle cx="200" cy="170" r="72" fill="#ffd45a"/><circle cx="200" cy="170" r="96" fill="#ffd45a" opacity=".25"/>`;
    s += `<circle cx="600" cy="160" r="56" fill="#f3f0e2"/><circle cx="626" cy="146" r="50" fill="#1c2340"/>`;
    [[470, 90], [520, 260], [700, 80], [740, 220], [660, 300], [480, 340], [760, 360]].forEach(([x, y]) => { s += estrela(x, y, 4); });
    s += `<path d="M0 400 Q200 380 400 400 T800 395 V500 H0z" fill="#7fae58"/><path d="M400 400 Q600 392 800 395 V500 H400z" fill="#2f4a3a"/>`;
    return s;
  },
  'gn1-animais'() {
    const rnd = criarAleatorio(93);
    let s = ceu('g4', '#bfe3f1', '#eef6ea');
    s += `<path d="M0 260 Q200 240 400 256 V500 H0z" fill="#5aa8c4"/>`;
    [[90, 320, '#f2a65a', 0], [220, 360, '#6fb6d9', 8], [120, 420, '#e7766a', -6], [270, 450, '#f5d25a', 4]].forEach(([x, y, c, a]) => { s += peixeCor(x, y, 1.4, c, a); });
    s += `<path d="M400 256 Q600 240 800 250 V500 H400z" fill="#a7c97a"/>` + grama(rnd, 270, 500, 30, '#86b360');
    [[200, 90], [300, 60], [420, 110]].forEach(([x, y]) => { s += ave(x, y, 1.8); });
    s += elefante(560, 400, 1.2) + girafa(700, 440, 0.9, true) + ovelha(470, 460, 1.2);
    return s;
  },
  'gn2-descanso'() {
    const rnd = criarAleatorio(95);
    let s = ceu('g5', '#f9d9a6', '#f6ecd6') + `<circle cx="640" cy="130" r="56" fill="#fde3a7"/>`;
    s += `<path d="M0 270 Q200 240 420 262 T800 254 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 280, 500, 60, '#86b360');
    s += arvore(110, 340, 1.4, '#e9774f') + arvore(720, 330, 1.2, '#f2c230');
    s += `<path d="M0 420 Q240 400 480 430" stroke="#6fb6c9" stroke-width="26" fill="none" stroke-linecap="round"/>`;
    s += pessoa({ x: 360, y: 420, h: 150, pele: '#b98256', tunica: '#c9d6a0', manto: null, cabeca: 'cabelo', cabelo: '#3b2a22', vista: 'costas', sentado: true });
    s += pessoa({ x: 440, y: 420, h: 145, pele: '#a86b45', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', vista: 'costas', sentado: true });
    return s + ovelha(560, 440, 1.1);
  },
  // ----- Noé (Gênesis 6–9) -----
  'gn6-arca'() {
    const rnd = criarAleatorio(101);
    let s = ceu('n1', '#cde8f3', '#f2ead2') + `<path d="M0 330 H800 V500 H0z" fill="#b7c48e"/>` + grama(rnd, 340, 500, 40, '#93a86a');
    s += arca(420, 330, 1.05);
    s += pessoa({ ...NOE, x: 180, y: 450, h: 190, vista: 'lado', bracos: 'apontar' });
    s += `<rect x="230" y="400" width="90" height="14" fill="#a87444" transform="rotate(-8 270 407)"/>`;
    return s;
  },
  'gn7-animais'() {
    const rnd = criarAleatorio(102);
    let s = ceu('n2', '#c3dbe6', '#ece6d3') + `<path d="M0 300 H800 V500 H0z" fill="#b7c48e"/>` + grama(rnd, 310, 500, 30, '#93a86a');
    s += arca(560, 300, 0.95) + `<path d="M540 300 L430 420 L470 420 L580 300z" fill="#8a5d35"/>`;
    // de dois em dois: exatamente 2 girafas e 2 elefantes
    s += girafa(150, 470, 1) + girafa(250, 470, 1) + elefante(330, 470, 0.9) + elefante(420, 490, 0.9);
    // a família: Noé, a mulher, os três filhos e as mulheres deles (exatamente 8 pessoas — Gênesis 7:13)
    const familiar = (x, y, i, mulher) => pessoa({ x, y, h: 112, pele: PELES[i], tunica: TUNICAS[i], vista: 'lado', espelhar: true,
      ...(mulher ? { cabeca: 'veu', corCabeca: ['#b5563f', '#8a6f8f', '#3f7f8a'][i % 3], manto: ['#b5563f', '#8a6f8f', '#3f7f8a'][i % 3] } : { cabeca: 'cabelo', cabelo: '#2b211c', barba: i % 2 ? '#2b211c' : null, manto: ['#6f7f8f', '#a8774e', '#9a6b4f'][i % 3] }) });
    for (let i = 0; i < 3; i++) s += familiar(622 + i * 64, 432, i, true) + familiar(654 + i * 54, 460, i + 3, false);
    s += pessoa({ x: 592, y: 474, h: 116, pele: '#c98e62', tunica: '#e9dcc3', manto: '#b08a5a', cabeca: 'veu', corCabeca: '#e3d3b6', vista: 'lado', espelhar: true });
    return s + pessoa({ ...NOE, x: 530, y: 484, h: 128, vista: 'lado', bracos: 'apontar', espelhar: true });
  },
  'gn7-chuva'() {
    let s = ceu('n3', '#6f7c8b', '#a9b5bf');
    s += `<ellipse cx="180" cy="60" rx="200" ry="56" fill="#5d6672"/><ellipse cx="560" cy="50" rx="240" ry="60" fill="#56606b"/>`;
    for (let i = 0; i < 70; i++) s += `<path d="M${(i * 53) % 800} ${(i * 37) % 260 + 90} l-8 22" stroke="#dce8f0" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>`;
    s += `<path d="M0 330 Q200 300 400 330 T800 320 V500 H0z" fill="#4f8fa8"/>` + arca(400, 360, 0.85);
    s += `<path d="M0 400 Q200 370 400 400 T800 390 V500 H0z" fill="#5a9bb4" opacity=".9"/>`;
    return s;
  },
  'gn8-pomba'() {
    let s = ceu('n4', '#bfe1ef', '#f4ecd6') + `<path d="M0 360 Q200 340 400 360 T800 350 V500 H0z" fill="#6fb6c9"/>`;
    s += `<path d="M560 360 Q620 300 720 320 L800 340 V380z" fill="#9cc26f"/>` + arca(300, 380, 0.75);
    return s + pomba(520, 160, 2.2, true);
  },
  'gn9-arcoiris'() {
    const rnd = criarAleatorio(105);
    let s = ceu('n5', '#bfe3f1', '#f2f0de') + arcoIris(400, 330, 300);
    s += `<path d="M0 320 Q200 290 400 312 T800 304 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 330, 500, 50, '#86b360');
    s += arca(620, 330, 0.6);
    s += pessoa({ ...NOE, x: 300, y: 460, h: 180, vista: 'costas', bracos: 'erguidos' });
    return s + ovelha(160, 470, 1.2) + ovelha(440, 480, 1.1);
  },
  // ----- Abraão (Gênesis 12, 15, 21) -----
  'gn12-viagem'() {
    const rnd = criarAleatorio(111);
    let s = ceu('a1', '#f6d9a8', '#f1e6cf') + `<path d="M0 230 L160 150 L320 230z" fill="#c9b48a"/><path d="M420 230 L620 130 L800 220 V230z" fill="#bfa77a"/><path d="M0 230 H800 V500 H0z" fill="#d9c79a"/>`;
    s += `<path d="M0 430 Q300 360 520 370 T800 320" stroke="#e8d9b0" stroke-width="60" fill="none" stroke-linecap="round"/>` + grama(rnd, 240, 500, 30, '#a8a06a');
    s += pessoa({ x: 560, y: 400, h: 190, pele: '#a86b45', tunica: '#d8c6a5', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado', espelhar: true });
    s += pessoa({ x: 640, y: 396, h: 175, pele: '#c98e62', tunica: '#e3d3b6', manto: '#3f7f8a', cabeca: 'veu', corCabeca: '#cdbb9a', vista: 'lado', espelhar: true });
    // exatamente 4 ovelhas
    [[180, 450], [260, 470], [330, 440], [410, 465]].forEach(([x, y]) => { s += ovelha(x, y, 1.15); });
    return s + burrinho(740, 400, 1.1);
  },
  'gn15-estrelas'() {
    let s = `<rect width="800" height="500" fill="#18203a"/>`;
    const rnd = criarAleatorio(112);
    for (let i = 0; i < 90; i++) s += estrela(rnd.entre(10, 790), rnd.entre(10, 330), rnd.entre(1, 3.2));
    s += `<path d="M0 360 Q200 340 400 356 T800 350 V500 H0z" fill="#3a3a3a"/><path d="M560 360 l40 -80 l40 80z" fill="#6b5a4a"/>`;
    return s + pessoa({ x: 320, y: 470, h: 210, pele: '#a86b45', tunica: '#d8c6a5', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'costas', bracos: 'erguidos' });
  },
  'gn21-isaque'() {
    const rnd = criarAleatorio(113);
    let s = ceu('a3', '#f8e2b8', '#f2e8d2') + `<path d="M0 270 H800 V500 H0z" fill="#d9c79a"/>` + grama(rnd, 280, 500, 25, '#a8a06a');
    s += `<path d="M480 300 L620 170 L760 300z" fill="#b08a5a" stroke="#7d5535" stroke-width="4"/><path d="M600 300 L620 210 L640 300z" fill="#6b4a2c"/>`;
    s += pessoa({ x: 300, y: 450, h: 200, pele: '#c98e62', tunica: '#e3d3b6', manto: '#3f7f8a', cabeca: 'veu', corCabeca: '#ece3d0', vista: 'frente', bracos: 'oferecer' });
    s += `<ellipse cx="300" cy="348" rx="30" ry="14" fill="#f8f3e8" stroke="#ded3bd" stroke-width="2"/><circle cx="276" cy="344" r="10" fill="#c99467"/>`;
    return s + pessoa({ x: 420, y: 455, h: 215, pele: '#a86b45', tunica: '#ece3d0', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#f2efe6', vista: 'lado', espelhar: true });
  },
  // ----- As dez pragas (Êxodo 7–12) -----
  'ex7-farao'() {
    let s = `<rect width="800" height="500" fill="#e9d2a0"/><rect y="380" width="800" height="120" fill="#c9a96a"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${60 + i * 200}" y="60" width="44" height="320" fill="#d8bb82" stroke="#a88a50" stroke-width="3"/>`;
    s += `<rect x="560" y="300" width="160" height="90" fill="#c08a3a"/>`;
    s += pessoa({ ...FARAO, x: 640, y: 390, h: 200, vista: 'frente', sentado: true }) + lencoEgipcio({ cx: 640, cy: 296, r: 30 });
    s += pessoa({ ...MOISES, x: 240, y: 450, h: 220, vista: 'lado', bracos: 'apontar' });
    s += `<path d="M310 300 L330 470" stroke="#7d5535" stroke-width="7" stroke-linecap="round"/>`;
    return s + pessoa({ x: 150, y: 455, h: 210, pele: '#b17449', tunica: '#e3d3b6', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'lado' });
  },
  'ex8-pragas'() {
    let s = `<rect width="800" height="500" fill="#f4ead6"/>`;
    PRAGAS.forEach((f, i) => {
      const col = i % 5, lin = Math.floor(i / 5), x = 90 + col * 155, y = 130 + lin * 230;
      s += `<rect x="${x - 62}" y="${y - 70}" width="124" height="150" rx="18" fill="#fffaf0" stroke="#e1cfa8" stroke-width="3"/>`;
      s += `<g transform="translate(${x} ${y}) scale(1.3)">${f()}</g>`;
    });
    return s;
  },
  'ex12-saida'() {
    const rnd = criarAleatorio(123);
    let s = `<rect width="800" height="500" fill="#2a3150"/>`;
    for (let i = 0; i < 40; i++) s += estrela(rnd.entre(10, 790), rnd.entre(10, 200), rnd.entre(1, 2.5));
    s += `<circle cx="680" cy="90" r="34" fill="#f3f0e2"/><path d="M0 260 H800 V500 H0z" fill="#5a5470"/>`;
    s += `<path d="M0 300 Q300 270 800 250" stroke="#7a7290" stroke-width="80" fill="none"/>`;
    s += multidao(rnd, 30, [80, 250, 720, 330], { hMin: 40, hMax: 64, vista: 'lado' });
    s += ovelha(200, 400, 1) + ovelha(300, 420, 1) + burrinho(480, 430, 1.2);
    s += pessoa({ ...MOISES, x: 640, y: 450, h: 190, vista: 'lado', espelhar: true });
    return s + `<path d="M690 300 L700 460" stroke="#7d5535" stroke-width="7" stroke-linecap="round"/>`;
  },
  // ----- O mar Vermelho (Êxodo 14–15) -----
  'ex14-margem'() {
    const rnd = criarAleatorio(131);
    let s = ceu('m1', '#f3c98e', '#f6e6c4') + `<path d="M0 200 H800 V330 H0z" fill="#3f8fb0"/><path d="M0 220 Q200 206 400 220 T800 214" stroke="#8fc8dc" stroke-width="3" fill="none"/>`;
    s += `<path d="M0 330 H800 V500 H0z" fill="#d9c79a"/>` + grama(rnd, 340, 500, 20, '#a8a06a');
    s += multidao(rnd, 26, [120, 340, 640, 470], { hMin: 50, hMax: 84, vista: 'costas' });
    s += `<path d="M720 150 q20 -20 40 0" stroke="#9a8a7a" stroke-width="4" fill="none"/>`;
    return s + `<ellipse cx="750" cy="180" rx="60" ry="14" fill="#c9b48a" opacity=".7"/>`;
  },
  'ex14-mar-aberto'() {
    const rnd = criarAleatorio(132);
    let s = ceu('m2', '#b9dcea', '#eef3ea');
    // exatamente 2 muros de água, à direita e à esquerda
    s += `<path d="M0 120 Q120 100 250 130 L300 500 H0z" fill="#3f8fb0"/><path d="M40 160 Q150 140 240 170" stroke="#8fc8dc" stroke-width="4" fill="none"/><path d="M20 260 Q140 240 260 270" stroke="#8fc8dc" stroke-width="4" fill="none"/>`;
    s += `<path d="M800 120 Q680 100 550 130 L500 500 H800z" fill="#3f8fb0"/><path d="M760 160 Q650 140 560 170" stroke="#8fc8dc" stroke-width="4" fill="none"/><path d="M780 260 Q660 240 540 270" stroke="#8fc8dc" stroke-width="4" fill="none"/>`;
    s += `<path d="M250 130 L550 130 L500 500 L300 500z" fill="#d9c79a"/>` + grama(rnd, 140, 500, 0, '#a8a06a');
    for (let i = 0; i < 10; i++) s += `<path d="M${330 + i * 14} ${150 + i * 30} q10 -4 20 0" stroke="#c4b081" stroke-width="3" fill="none"/>`;
    s += multidao(rnd, 18, [330, 160, 470, 360], { hMin: 26, hMax: 60, vista: 'costas' });
    s += pessoa({ ...MOISES, x: 400, y: 470, h: 160, vista: 'costas', bracos: 'erguidos' });
    return s;
  },
  'ex15-celebrar'() {
    const rnd = criarAleatorio(133);
    let s = ceu('m3', '#cde8f3', '#f4ecd6') + `<path d="M0 180 H800 V280 H0z" fill="#3f8fb0"/><path d="M0 280 H800 V500 H0z" fill="#e3cf9f"/>` + grama(rnd, 290, 500, 15, '#a8a06a');
    s += pessoa({ x: 400, y: 450, h: 200, pele: '#c98e62', tunica: '#e3d3b6', manto: '#b5563f', cabeca: 'veu', corCabeca: '#ece3d0', vista: 'frente', bracos: 'erguidos' });
    s += `<circle cx="470" cy="270" r="22" fill="#d9a35e" stroke="#8a5d35" stroke-width="4"/>`;
    s += pessoa({ x: 260, y: 440, h: 170, pele: '#a86b45', tunica: '#d9c08a', manto: '#7d8a5c', cabeca: 'veu', corCabeca: '#cdbb9a', vista: 'frente', bracos: 'erguidos' });
    s += pessoa({ x: 540, y: 440, h: 170, pele: '#d39b6f', tunica: '#e9dcc3', manto: '#8a6f8f', cabeca: 'veu', corCabeca: '#d8c6a5', vista: 'frente', bracos: 'erguidos' });
    return s + multidao(rnd, 12, [80, 300, 720, 340], { hMin: 40, hMax: 50 });
  },
  // ----- Elias (1 Reis 17) -----
  'rs17-corvos'() {
    const rnd = criarAleatorio(141);
    let s = ceu('e1', '#f6d9a8', '#f1e6cf') + `<path d="M0 260 H800 V500 H0z" fill="#c9b48a"/>` + grama(rnd, 270, 500, 30, '#a8a06a');
    s += `<path d="M0 420 Q240 390 480 430 T800 410" stroke="#6fb6c9" stroke-width="34" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M560 280 l60 -120 l80 120z" fill="#a8977a"/>`;
    s += pessoa({ x: 330, y: 380, h: 180, pele: '#a86b45', tunica: '#c7b08a', manto: '#6b5a4a', cabeca: 'cabelo', cabelo: '#2b211c', vista: 'frente', sentado: true, bracos: 'oferecer' });
    // exatamente 2 corvos trazendo pão
    return s + corvo(200, 140, 1.6) + corvo(470, 110, 1.6);
  },
  'rs17-viuva'() {
    const rnd = criarAleatorio(142);
    let s = ceu('e2', '#f6d9a8', '#f1e6cf') + `<path d="M0 260 H800 V500 H0z" fill="#d9c79a"/>` + grama(rnd, 270, 500, 15, '#a8a06a');
    s += `<rect x="560" y="140" width="200" height="140" fill="#e2cfa6" stroke="#b9a37a" stroke-width="3"/><rect x="640" y="200" width="40" height="80" fill="#8a5d35"/>`;
    s += pessoa({ x: 420, y: 450, h: 200, pele: '#c98e62', tunica: '#d8c6a5', manto: '#6f7f8f', cabeca: 'veu', corCabeca: '#cdbb9a', vista: 'lado', espelhar: true });
    s += `<path d="M370 400 l60 -20M372 410 l60 -14" stroke="#8a5d35" stroke-width="6" stroke-linecap="round"/>`;
    s += pessoa({ x: 500, y: 455, h: 110, pele: '#c98e62', tunica: '#e3d3b6', manto: null, cabeca: 'cabelo', vista: 'lado', espelhar: true });
    return s + pessoa({ x: 220, y: 450, h: 200, pele: '#a86b45', tunica: '#c7b08a', manto: '#6b5a4a', cabeca: 'cabelo', cabelo: '#2b211c', vista: 'lado', bracos: 'apontar' });
  },
  'rs17-farinha'() {
    let s = `<rect width="800" height="500" fill="#efe2c6"/><rect y="340" width="800" height="160" fill="#c9a96a"/><rect x="180" y="300" width="440" height="40" rx="8" fill="#9a6b42"/>`;
    s += `<circle cx="400" cy="160" r="150" fill="#fff6d6" opacity=".6"/>`;
    // exatamente 2 vasilhas: a panela de farinha e a botija de azeite
    s += vasilha(320, 300, 2.2, 'panela') + vasilha(500, 300, 2.2, 'botija');
    return s;
  },
  // ----- Davi e Golias (1 Samuel 17) -----
  'sm17-pastor'() {
    const rnd = criarAleatorio(151);
    let s = ceu('v1', '#cde8f3', '#f3ead2') + `<path d="M0 250 Q200 220 420 240 T800 230 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 260, 500, 60, '#86b360');
    s += pessoa({ x: 420, y: 440, h: 170, pele: '#c98e62', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#a0522d', vista: 'frente' });
    s += `<path d="M470 300 L480 450" stroke="#7d5535" stroke-width="6" stroke-linecap="round"/><path d="M470 300 q-14 -10 -6 -24" stroke="#7d5535" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return s + ovelha(200, 420, 1.2) + ovelha(280, 460, 1.2) + ovelha(580, 440, 1.2) + ovelha(660, 410, 1.1);
  },
  'sm17-golias'() {
    const rnd = criarAleatorio(152);
    let s = ceu('v2', '#e8d6b0', '#f1e6cf') + `<path d="M0 260 H800 V500 H0z" fill="#c9b48a"/>` + grama(rnd, 270, 500, 20, '#a8a06a');
    s += multidao(rnd, 14, [20, 260, 220, 300], { hMin: 34, hMax: 42 });
    s += pessoa({ x: 600, y: 470, h: 380, pele: '#c98e62', tunica: '#8a7a6a', manto: '#9a8a5a', cabeca: 'faixa', corCabeca: '#b08a3a', vista: 'frente', bracos: 'baixo' });
    s += `<path d="M560 128 q40 -30 80 0" fill="#b08a3a"/><rect x="520" y="230" width="160" height="90" rx="20" fill="#b08a3a" opacity=".6"/>`;
    s += `<path d="M700 120 L720 470" stroke="#7d5535" stroke-width="10" stroke-linecap="round"/>`;
    return s + pessoa({ x: 300, y: 470, h: 150, pele: '#c98e62', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#a0522d', vista: 'costas' });
  },
  'sm17-pedras'() {
    const rnd = criarAleatorio(153);
    let s = ceu('v3', '#cde8f3', '#f3ead2') + `<path d="M0 240 H800 V500 H0z" fill="#a7c97a"/>` + grama(rnd, 250, 500, 30, '#86b360');
    s += `<path d="M0 330 Q240 300 480 340 T800 320 V420 Q560 440 320 410 T0 420z" fill="#6fb6c9"/>`;
    s += pessoa({ x: 220, y: 330, h: 170, pele: '#c98e62', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#a0522d', vista: 'lado', bracos: 'oferecer' });
    // exatamente 5 pedras lisas
    [[300, 470], [370, 480], [440, 465], [510, 482], [580, 468]].forEach(([x, y], i) => { s += seixo(x, y, 1.6, ['#a9a39a', '#b8b2a6', '#9d978d', '#b0aaa0', '#a39d93'][i]); });
    return s;
  },
  'sm17-vitoria'() {
    const rnd = criarAleatorio(154);
    let s = ceu('v4', '#d5ebf3', '#f6ecd6') + `<path d="M0 260 H800 V500 H0z" fill="#c9b48a"/>` + grama(rnd, 270, 500, 20, '#a8a06a');
    s += multidao(rnd, 22, [40, 280, 760, 360], { hMin: 50, hMax: 70 });
    s += pessoa({ x: 400, y: 470, h: 180, pele: '#c98e62', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#a0522d', vista: 'costas', bracos: 'erguidos' });
    return s;
  },
  // ----- O nascimento de Jesus (Lucas 2; Mateus 2) -----
  'lc2-viagem'() {
    const rnd = criarAleatorio(161);
    let s = ceu('j1', '#f3c98e', '#f6e6c4') + `<path d="M0 260 Q200 230 420 250 T800 240 V500 H0z" fill="#d9c79a"/>` + grama(rnd, 270, 500, 20, '#a8a06a');
    s += `<g opacity=".8">${predios(rnd, 260, '#e9d6b0')}</g>`;
    s += burrinho(380, 450, 1.8);
    s += pessoa({ x: 380, y: 360, h: 120, pele: '#c98e62', tunica: '#e9dcc3', manto: '#4a7fb0', cabeca: 'veu', corCabeca: '#4a7fb0', vista: 'lado', sentado: true });
    return s + pessoa({ ...JOSE, x: 560, y: 460, h: 210, vista: 'lado', bracos: 'apontar' });
  },
  'lc2-manjedoura'() {
    let s = `<rect width="800" height="500" fill="#2a3150"/><path d="M80 120 L400 20 L720 120 V500 H80z" fill="#7d5535"/><path d="M120 140 L400 60 L680 140 V500 H120z" fill="#5b3f26"/>`;
    s += `<path d="M120 400 H680 V500 H120z" fill="#c9a96a"/><circle cx="400" cy="330" r="160" fill="#fff3c4" opacity=".18"/>`;
    s += manjedoura(400, 420, 1.5);
    s += pessoa({ x: 260, y: 440, h: 190, pele: '#c98e62', tunica: '#e9dcc3', manto: '#4a7fb0', cabeca: 'veu', corCabeca: '#4a7fb0', vista: 'lado', sentado: true });
    s += pessoa({ ...JOSE, x: 540, y: 450, h: 210, vista: 'lado', espelhar: true });
    return s + ovelha(640, 470, 1) + burrinho(170, 480, 1.1);
  },
  'lc2-pastores'() {
    const rnd = criarAleatorio(163);
    let s = `<rect width="800" height="500" fill="#1f2742"/>`;
    for (let i = 0; i < 50; i++) s += estrela(rnd.entre(10, 790), rnd.entre(10, 260), rnd.entre(1, 2.6));
    s += `<path d="M0 300 Q200 270 420 290 T800 280 V500 H0z" fill="#3f5a3a"/>`;
    s += anjo(400, 210, 130);
    // exatamente 3 pastores
    s += pessoa({ x: 200, y: 450, h: 170, pele: '#a86b45', tunica: '#c7b08a', manto: '#6b5a4a', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'costas' });
    s += pessoa({ x: 330, y: 470, h: 180, pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3', vista: 'costas', sentado: true });
    s += pessoa({ x: 520, y: 460, h: 175, pele: '#8f5a36', tunica: '#c7b08a', manto: '#8c5a4a', cabeca: 'faixa', corCabeca: '#d8c6a5', vista: 'costas' });
    return s + ovelha(640, 450, 1.1) + ovelha(110, 480, 1);
  },
  'mt2-magos'() {
    const rnd = criarAleatorio(164);
    let s = `<rect width="800" height="500" fill="#283055"/>`;
    for (let i = 0; i < 40; i++) s += estrela(rnd.entre(10, 790), rnd.entre(10, 220), rnd.entre(1, 2.4));
    s += `<path d="M560 100 L470 330 L670 330z" fill="#ffe9a0" opacity=".12"/>` + estrela(560, 80, 12, '#ffe9a0');
    s += `<path d="M0 320 H800 V500 H0z" fill="#5a5470"/><rect x="480" y="200" width="180" height="130" fill="#e2cfa6" stroke="#b9a37a" stroke-width="3"/><rect x="550" y="250" width="40" height="80" fill="#8a5d35"/>`;
    // exatamente 3 presentes: ouro, incenso e mirra
    s += `<g transform="translate(160 430)"><rect x="-26" y="-30" width="52" height="34" rx="5" fill="#d4a52e" stroke="#8a6a1a" stroke-width="3"/><path d="M-26 -18h52" stroke="#8a6a1a" stroke-width="3"/></g>`;
    s += `<g transform="translate(290 430)"><path d="M-18 4 Q-24 -24 0 -34 Q24 -24 18 4z" fill="#b9a1d6" stroke="#7a5f9a" stroke-width="3"/><path d="M0 -36 q-8 -16 4 -28" stroke="#dcd6e6" stroke-width="4" fill="none"/></g>`;
    s += `<g transform="translate(420 430)"><rect x="-14" y="-40" width="28" height="44" rx="8" fill="#9ac0a8" stroke="#5a8a6a" stroke-width="3"/><rect x="-8" y="-50" width="16" height="10" fill="#5a8a6a"/></g>`;
    return s;
  },
  // ----- Pentecostes (Atos 2) -----
  'at2-reunidos'() {
    let s = `<rect width="800" height="500" fill="#efe2c6"/><rect y="360" width="800" height="140" fill="#c9a96a"/><rect x="300" y="70" width="200" height="140" fill="#9cc7e0" stroke="#8a6a4a" stroke-width="6"/>`;
    for (let i = 0; i < 12; i++) { const x = 70 + i * 60, y = 400 + (i % 2) * 40; s += pessoa({ x, y, h: 130, pele: PELES[i % PELES.length], tunica: TUNICAS[i % TUNICAS.length], manto: MANTOS[i % MANTOS.length], cabeca: i % 3 ? 'faixa' : 'cabelo', corCabeca: '#e9dcc3', vista: 'frente', sentado: true, rosto: false }); }
    for (let i = 0; i < 8; i++) s += `<path d="M${120 + i * 80} ${110 + (i % 3) * 20} q30 -16 60 0" stroke="#b9c9d6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
    return s;
  },
  'at2-fogo'() {
    let s = `<rect width="800" height="500" fill="#efe2c6"/><rect y="360" width="800" height="140" fill="#c9a96a"/><circle cx="400" cy="200" r="300" fill="#fff3c4" opacity=".35"/>`;
    // exatamente 12 pessoas, cada uma com uma chama
    for (let i = 0; i < 12; i++) {
      const x = 70 + i * 60, y = 400 + (i % 2) * 40, h = 130;
      s += pessoa({ x, y, h, pele: PELES[i % PELES.length], tunica: TUNICAS[i % TUNICAS.length], manto: MANTOS[i % MANTOS.length], cabeca: i % 3 ? 'faixa' : 'cabelo', corCabeca: '#e9dcc3', vista: 'frente', sentado: true, bracos: 'erguidos', rosto: false });
      s += chama(x, y - h * 0.62 - 8, 1.1);
    }
    return s;
  },
  'at2-povos'() {
    const rnd = criarAleatorio(173);
    let s = ceu('p3', '#cde8f3', '#f4ecd6') + predios(rnd, 300) + `<path d="M0 300 H800 V500 H0z" fill="#e3cf9f"/>`;
    s += pessoa({ x: 400, y: 380, h: 170, pele: '#a86b45', tunica: '#d8c6a5', manto: '#3f7f8a', cabeca: 'cabelo', cabelo: '#5a5a5a', vista: 'frente', bracos: 'erguidos' });
    return s + multidao(rnd, 26, [40, 400, 760, 490], { hMin: 70, hMax: 100, vista: 'costas' });
  },
});

let contadorCenas = 0;
/** Desenho de uma cena. Com `recorte` ("x y largura altura") mostra só aquele pedaço, para virar resposta de pergunta. */
export function cenaSVG(id, recorte = null) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', recorte || '0 0 800 500');
  svg.setAttribute('preserveAspectRatio', recorte ? 'xMidYMid slice' : 'xMidYMid meet');
  svg.setAttribute('role', 'img');
  // Luz suave do alto e base mais funda dão profundidade a todas as cenas
  const luz = `<defs><linearGradient id="luz-cena" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#1f5a3a" stop-opacity="0"/><stop offset="1" stop-color="#1f4a4a" stop-opacity=".07"/></linearGradient></defs><rect width="800" height="500" fill="url(#luz-cena)" pointer-events="none"/>`;
  const n = ++contadorCenas;   // ids únicos: várias cenas podem aparecer juntas (estante da mochila)
  svg.innerHTML = CENAS[id] ? (viva(CENAS[id]()) + luz).replace(/id="([\w-]+)"/g, `id="$1-c${n}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1-c${n})`) : '';
  return svg;
}
