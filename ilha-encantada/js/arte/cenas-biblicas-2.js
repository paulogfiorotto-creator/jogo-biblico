// Cenas das histórias da Entrega 7: Daniel, os três amigos, os espias, Jericó, Eliseu, Isaías e o cego de nascença.
// Usam o mesmo boneco e as mesmas peças de cenas-biblicas.js; aqui ficam as peças novas (leão, rei, soldado,
// cavalo, muralha, arca da aliança, serafim…) e as 41 cenas.
// Regras: Deus nunca é desenhado (só luz, trono e a barra do manto); Jesus aparece de costas ou de lado, sem rosto
// detalhado; as quantidades usadas nas perguntas são desenhadas por código e estão anotadas em cada cena.
import { criarAleatorio } from '../util.js';
import { CENAS, PELES, JESUS, ceu, pessoa, cabecaDe, multidao, pao, grama, lirio, ave, ovelha, estrela, chama, anjo, predios, vasilha, arvore } from './cenas-biblicas.js';

// ---------- Personagens ----------
// Cada um tem sempre as mesmas cores, para a criança reconhecer de uma cena para outra.
// Daniel já era idoso no tempo de Dario (Daniel 1:1-6; 5:31); Eliseu era calvo (2 Reis 2:23).
export const GENTE = {
  daniel: { pele: '#b98256', tunica: '#fff4dc', manto: '#3d6fb8', cabeca: 'faixa', corCabeca: '#3d6fb8', cabelo: '#dcd8d0', barba: '#ece8e0' },
  dario: { pele: '#c98e62', tunica: '#8d5fb0', manto: '#e6b23c', cabeca: 'cabelo', cabelo: '#4a3226', barba: '#4a3226' },
  nabuco: { pele: '#b17449', tunica: '#b23a48', manto: '#e6b23c', cabeca: 'cabelo', cabelo: '#241c1e', barba: '#241c1e' },
  sadraque: { pele: '#b17449', tunica: '#fdf0d2', manto: '#3f9a5a', cabeca: 'faixa', corCabeca: '#3f9a5a', cabelo: '#2b211c' },
  mesaque: { pele: '#8f5a36', tunica: '#fdf0d2', manto: '#e0862f', cabeca: 'faixa', corCabeca: '#e0862f', cabelo: '#1f1815' },
  abednego: { pele: '#d39b6f', tunica: '#fdf0d2', manto: '#3a86c8', cabeca: 'faixa', corCabeca: '#3a86c8', cabelo: '#5a3a22' },
  josue: { pele: '#a86b45', tunica: '#f3d9a6', manto: '#b5423a', cabeca: 'faixa', corCabeca: '#b5423a', cabelo: '#2b211c', barba: '#2b211c' },
  espia1: { pele: '#c98e62', tunica: '#dfc999', manto: '#4f8a58', cabeca: 'veu', corCabeca: '#4f8a58' },
  espia2: { pele: '#8f5a36', tunica: '#e9d6ae', manto: '#9a6a3c', cabeca: 'veu', corCabeca: '#9a6a3c' },
  raabe: { pele: '#c98e62', tunica: '#fde6bd', manto: '#d8567a', cabeca: 'veu', corCabeca: '#f08aa3' },
  eliseu: { pele: '#b17449', tunica: '#e9c285', manto: '#7a5a3f', cabeca: 'calvo', cabelo: '#8f857a', barba: '#8f857a' },
  ajudante: { pele: '#d39b6f', tunica: '#9fd36a', manto: null, cabeca: 'cabelo', cabelo: '#4a2e1f' },
  reiIsrael: { pele: '#a86b45', tunica: '#2f86b8', manto: '#e6b23c', cabeca: 'cabelo', cabelo: '#3a2a20', barba: '#3a2a20' },
  isaias: { pele: '#b98256', tunica: '#f3d9a6', manto: '#4f8f5a', cabeca: 'faixa', corCabeca: '#4f8f5a', cabelo: '#3b2a22', barba: '#3b2a22' },
  cego: { pele: '#c08552', tunica: '#d8b98a', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', barba: '#2b211c' },
  jesus: { pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo, rosto: false },
};
export const P = (nome, extras) => pessoa({ faixaAtras: true, ...GENTE[nome], ...extras });
/** Centro e raio da cabeça de um boneco (de pé ou sentado). */
export const cabecaEm = ({ x, y, h, sentado }) => { const r = h * 0.15; return { cx: x, cy: (sentado ? y - h * 0.62 : y - h) + r, r }; };

export function coroa({ cx, cy, r }, cor = '#ffc93a') {
  const b = cy - r * 0.55;
  return `<path d="M${cx - r * 0.98} ${b} L${cx - r * 1.1} ${b - r * 0.88} L${cx - r * 0.52} ${b - r * 0.42} L${cx} ${b - r * 1.1} L${cx + r * 0.52} ${b - r * 0.42} L${cx + r * 1.1} ${b - r * 0.88} L${cx + r * 0.98} ${b} Q${cx} ${b + r * 0.3} ${cx - r * 0.98} ${b}z" fill="${cor}" stroke="#c98a14" stroke-width="${r * 0.09}" stroke-linejoin="round"/>
    <circle cx="${cx}" cy="${b - r * 0.16}" r="${r * 0.13}" fill="#e0455a"/><circle cx="${cx - r * 0.55}" cy="${b - r * 0.12}" r="${r * 0.09}" fill="#3fa7e0"/><circle cx="${cx + r * 0.55}" cy="${b - r * 0.12}" r="${r * 0.09}" fill="#3fa7e0"/>`;
}
export const rei = (nome, p) => P(nome, p) + coroa(cabecaEm(p));

/** Sentado num trono: colo e pernas de frente, mãos nos braços da cadeira (y = chão). */
export function noTrono(nome, { x, y, h, boca = 'sorriso', olhos = 'abertos', aponta = 0, enfeite = coroa }) {
  const g = GENTE[nome], r = h * 0.15, cy = y - h * 0.86 + r, ombro = cy + r * 1.05;
  const braco = (lado, ex, ey) => `<path d="M${x + lado * h * 0.13} ${ombro + 3} L${x + lado * h * 0.2} ${ombro + h * 0.17} L${ex} ${ey}" stroke="${g.tunica}" stroke-width="${h * 0.078}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="${ex}" cy="${ey}" r="${h * 0.036}" fill="${g.pele}"/>`;
  let s = `<ellipse cx="${x - h * 0.09}" cy="${y}" rx="${h * 0.075}" ry="${h * 0.03}" fill="#8a5a2c"/><ellipse cx="${x + h * 0.09}" cy="${y}" rx="${h * 0.075}" ry="${h * 0.03}" fill="#8a5a2c"/>`;
  s += `<path d="M${x - h * 0.19} ${y - h * 0.34} Q${x - h * 0.25} ${y - h * 0.16} ${x - h * 0.2} ${y - h * 0.01} L${x + h * 0.2} ${y - h * 0.01} Q${x + h * 0.25} ${y - h * 0.16} ${x + h * 0.19} ${y - h * 0.34}z" fill="${g.tunica}"/><path d="M${x} ${y - h * 0.28}V${y - h * 0.02}" stroke="#5a2f10" stroke-width="${h * 0.012}" opacity=".25"/>`;
  s += `<path d="M${x - h * 0.15} ${ombro} Q${x - h * 0.16} ${y - h * 0.44} ${x - h * 0.2} ${y - h * 0.32} Q${x} ${y - h * 0.22} ${x + h * 0.2} ${y - h * 0.32} Q${x + h * 0.16} ${y - h * 0.44} ${x + h * 0.15} ${ombro} Q${x} ${ombro - r * 0.3} ${x - h * 0.15} ${ombro}z" fill="${g.tunica}"/>`;
  s += `<path d="M${x - h * 0.15} ${ombro} L${x - h * 0.05} ${ombro - r * 0.1} Q${x - h * 0.06} ${y - h * 0.3} ${x - h * 0.12} ${y - h * 0.02} L${x - h * 0.2} ${y - h * 0.02} Q${x - h * 0.24} ${y - h * 0.2} ${x - h * 0.19} ${y - h * 0.34} Q${x - h * 0.16} ${y - h * 0.46} ${x - h * 0.15} ${ombro}z" fill="${g.manto}"/><path d="M${x + h * 0.15} ${ombro} L${x + h * 0.05} ${ombro - r * 0.1} Q${x + h * 0.06} ${y - h * 0.3} ${x + h * 0.12} ${y - h * 0.02} L${x + h * 0.2} ${y - h * 0.02} Q${x + h * 0.24} ${y - h * 0.2} ${x + h * 0.19} ${y - h * 0.34} Q${x + h * 0.16} ${y - h * 0.46} ${x + h * 0.15} ${ombro}z" fill="${g.manto}"/>`;
  s += aponta < 0 ? braco(1, x + h * 0.29, y - h * 0.4) + braco(-1, x - h * 0.42, ombro + h * 0.04) : aponta > 0 ? braco(-1, x - h * 0.29, y - h * 0.4) + braco(1, x + h * 0.42, ombro + h * 0.04) : braco(-1, x - h * 0.29, y - h * 0.4) + braco(1, x + h * 0.29, y - h * 0.4);
  s += cabecaDe({ x, cy, r, h, pele: g.pele, cabeca: g.cabeca, cabelo: g.cabelo, barba: g.barba, boca, olhos });
  return s + enfeite({ cx: x, cy, r });
}
export function trono(x, y, s = 1, estofo = '#c23b55') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="112" ry="14" fill="rgba(60,40,20,.22)"/><rect x="-104" y="-12" width="208" height="22" rx="7" fill="#d69a34"/>
    <path d="M-66 -10 V-206 Q-66 -240 -36 -244 Q0 -280 36 -244 Q66 -240 66 -206 V-10z" fill="#f2b632" stroke="#b87a14" stroke-width="5"/><path d="M-48 -14 V-196 Q-46 -224 0 -230 Q46 -224 48 -196 V-14z" fill="${estofo}"/>
    <circle cx="0" cy="-250" r="11" fill="#3fa7e0" stroke="#b87a14" stroke-width="4"/><rect x="-86" y="-94" width="24" height="88" rx="9" fill="#f2b632" stroke="#b87a14" stroke-width="4"/><rect x="62" y="-94" width="24" height="88" rx="9" fill="#f2b632" stroke="#b87a14" stroke-width="4"/></g>`;
}

// De joelhos, de lado (h = altura do boneco em pé). bracos: 'orar' | 'erguidos' | 'rosto' | 'frente'
export function ajoelhado(nome, { x, y, h, espelhar = false, bracos = 'orar', olhos = 'fechados', boca = 'sorriso', vista = 'lado', barba }) {
  const g = { ...GENTE[nome] }; if (barba !== undefined) g.barba = barba;
  const r = h * 0.15, cx = x + h * 0.05, cy = y - h * 0.575, om = y - h * 0.42;
  let s = `<g transform="translate(${x} 0) scale(${espelhar ? -1 : 1} 1) translate(${-x} 0)"><ellipse cx="${x - h * 0.06}" cy="${y + 1}" rx="${h * 0.34}" ry="${h * 0.045}" fill="rgba(40,30,30,.24)"/>`;
  s += `<ellipse cx="${x - h * 0.33}" cy="${y - h * 0.035}" rx="${h * 0.06}" ry="${h * 0.035}" fill="#6b4f3a"/>`;
  s += `<path d="M${x - h * 0.11} ${om} Q${x - h * 0.19} ${y - h * 0.2} ${x - h * 0.2} ${y - h * 0.13} Q${x - h * 0.34} ${y - h * 0.11} ${x - h * 0.34} ${y} L${x + h * 0.19} ${y} Q${x + h * 0.2} ${y - h * 0.12} ${x + h * 0.15} ${y - h * 0.2} Q${x + h * 0.17} ${y - h * 0.34} ${x + h * 0.14} ${om} Q${x + h * 0.02} ${om - r * 0.35} ${x - h * 0.11} ${om}z" fill="${g.tunica}"/>`;
  if (g.manto) s += `<path d="M${x - h * 0.11} ${om} Q${x - h * 0.19} ${y - h * 0.2} ${x - h * 0.2} ${y - h * 0.13} Q${x - h * 0.34} ${y - h * 0.11} ${x - h * 0.34} ${y} L${x - h * 0.05} ${y} Q${x - h * 0.02} ${y - h * 0.24} ${x + h * 0.03} ${om - r * 0.12}z" fill="${g.manto}"/>`;
  s += `<path d="M${x - h * 0.2} ${y - h * 0.12} Q${x} ${y - h * 0.07} ${x + h * 0.17} ${y - h * 0.15}" stroke="#5a2f10" stroke-width="${h * 0.014}" fill="none" opacity=".2"/>`;
  const br = (pts, mx, my) => `<path d="M${pts.map(([a, b]) => `${a} ${b}`).join(' L')}" stroke="${g.tunica}" stroke-width="${h * 0.075}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${pts.map(([a, b]) => `${a} ${b + h * 0.03}`).join(' L')}" stroke="#5a2f10" stroke-width="${h * 0.012}" stroke-linecap="round" fill="none" opacity=".18"/><ellipse cx="${mx}" cy="${my}" rx="${h * 0.032}" ry="${h * 0.045}" fill="${g.pele}"/>`;
  s += cabecaDe({ x: cx, cy, r, h, pele: g.pele, cabeca: g.cabeca, corCabeca: g.corCabeca, vista, rosto: g.rosto !== false, cabelo: g.cabelo, barba: g.barba, olhos, boca });
  if (bracos === 'erguidos') s += br([[x + h * 0.06, om + h * 0.03], [x + h * 0.27, om - h * 0.1]], x + h * 0.29, om - h * 0.13) + br([[x - h * 0.02, om + h * 0.03], [x + h * 0.2, om - h * 0.18]], x + h * 0.215, om - h * 0.215);
  else if (bracos === 'rosto') s += br([[x + h * 0.03, om + h * 0.03], [x + h * 0.2, om + h * 0.07], [x + h * 0.2, om - h * 0.05]], x + h * 0.195, om - h * 0.09);
  else if (bracos === 'frente') s += br([[x + h * 0.04, om + h * 0.03], [x + h * 0.27, om + h * 0.06]], x + h * 0.3, om + h * 0.06);
  else s += br([[x + h * 0.03, om + h * 0.03], [x + h * 0.15, om + h * 0.12], [x + h * 0.23, om - h * 0.02]], x + h * 0.245, om - h * 0.055);
  return s + '</g>';
}
/** Curvado até o chão (multidão diante da estátua). */
export function curvado(x, y, h, tunica, pano, espelhar = false) {
  return `<g transform="translate(${x} ${y}) scale(${(espelhar ? -1 : 1) * h / 100} ${h / 100})"><ellipse cx="2" cy="1" rx="44" ry="5" fill="rgba(40,30,30,.2)"/><path d="M-36 0 Q-40 -30 -8 -31 Q18 -31 24 -12 L28 0z" fill="${tunica}"/><path d="M-36 0 Q-40 -30 -8 -31 Q-20 -18 -18 0z" fill="#5a2f10" opacity=".12"/><path d="M14 -10 L44 -2" stroke="${tunica}" stroke-width="9" stroke-linecap="round"/><circle cx="26" cy="-11" r="11" fill="${pano}"/></g>`;
}

// ---------- Soldados e animais ----------
function elmo({ cx, cy, r }, cor = '#d9a93f') {
  return `<path d="M${cx - r * 1.12} ${cy + r * 0.12} Q${cx - r * 1.2} ${cy - r * 1.3} ${cx} ${cy - r * 1.34} Q${cx + r * 1.2} ${cy - r * 1.3} ${cx + r * 1.12} ${cy + r * 0.12} L${cx + r * 0.86} ${cy - r * 0.2} Q${cx} ${cy - r * 0.66} ${cx - r * 0.86} ${cy - r * 0.2}z" fill="${cor}" stroke="#a3741c" stroke-width="${r * 0.08}" stroke-linejoin="round"/><path d="M${cx - r * 0.16} ${cy - r * 1.28} Q${cx - r * 0.1} ${cy - r * 1.9} ${cx + r * 0.55} ${cy - r * 1.72} Q${cx + r * 0.22} ${cy - r * 1.56} ${cx + r * 0.18} ${cy - r * 1.28}z" fill="#d8453f"/>`;
}
export function soldado({ x, y, h, espelhar = false, lanca = true, escudo = true, cor = '#b5563a', vista = 'lado', i = 0, ...resto }) {
  const p = { x, y, h, pele: PELES[i % PELES.length], tunica: cor, manto: null, cabeca: 'cabelo', cabelo: '#2b211c', vista, espelhar, bracos: lanca ? [0.3, 0.75] : 'baixo', ...resto };
  const lado = espelhar ? -1 : 1, c = cabecaEm(p), lx = x + lado * h * 0.35;
  let s = lanca ? `<path d="M${lx} ${y - h * 1.12}V${y}" stroke="#8a5a2c" stroke-width="${h * 0.026}" stroke-linecap="round"/><path d="M${lx - h * 0.032} ${y - h * 1.1} L${lx} ${y - h * 1.24} L${lx + h * 0.032} ${y - h * 1.1}z" fill="#cfd6dc"/>` : '';
  s += pessoa(p) + elmo(c);
  s += `<path d="M${x - h * 0.15} ${c.cy + c.r * 1.2} Q${x} ${c.cy + c.r * 1.5} ${x + h * 0.15} ${c.cy + c.r * 1.2} L${x + h * 0.165} ${y - h * 0.4} Q${x} ${y - h * 0.34} ${x - h * 0.165} ${y - h * 0.4}z" fill="#d9a93f" opacity=".92"/><path d="M${x - h * 0.155} ${y - h * 0.52} Q${x} ${y - h * 0.46} ${x + h * 0.155} ${y - h * 0.52}" stroke="#a3741c" stroke-width="${h * 0.012}" fill="none"/>`;
  if (escudo) s += `<circle cx="${x - lado * h * 0.17}" cy="${y - h * 0.4}" r="${h * 0.15}" fill="#c9503f" stroke="#e8bb4e" stroke-width="${h * 0.028}"/><circle cx="${x - lado * h * 0.17}" cy="${y - h * 0.4}" r="${h * 0.045}" fill="#e8bb4e"/>`;
  return s;
}

const JUBA = '#b06a24', PELO = '#f2b654', PELO2 = '#ffd284';
/** Cara de leão de frente (centro na origem, raio da cara ≈ 26). */
function caraLeao({ dormindo = false } = {}) {
  let s = '';
  for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; s += `<circle cx="${(Math.cos(a) * 29).toFixed(1)}" cy="${(Math.sin(a) * 29).toFixed(1)}" r="13" fill="${i % 2 ? JUBA : '#98561a'}"/>`; }
  s += `<circle r="31" fill="${JUBA}"/><circle cx="-20" cy="-22" r="9" fill="${PELO}"/><circle cx="20" cy="-22" r="9" fill="${PELO}"/><circle cx="-20" cy="-22" r="4.5" fill="#d98a5a"/><circle cx="20" cy="-22" r="4.5" fill="#d98a5a"/>`;
  s += `<ellipse cy="1" rx="25" ry="24" fill="${PELO}"/><ellipse cy="12" rx="14" ry="10" fill="${PELO2}"/>`;
  s += dormindo ? `<path d="M-15 -4 q5 5 10 0M5 -4 q5 5 10 0" stroke="#4a2a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : `<ellipse cx="-10" cy="-5" rx="4" ry="5.2" fill="#3a2212"/><ellipse cx="10" cy="-5" rx="4" ry="5.2" fill="#3a2212"/><circle cx="-8.6" cy="-7" r="1.5" fill="#fff"/><circle cx="11.4" cy="-7" r="1.5" fill="#fff"/>`;
  return s + `<path d="M-5.5 5 Q0 2.5 5.5 5 Q3 11 0 11.5 Q-3 11 -5.5 5z" fill="#8a4630"/><path d="M0 11.5 V15 M0 15 Q-6 20 -10 15.5 M0 15 Q6 20 10 15.5" stroke="#8a4630" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-13 12 l-13 -2M-13 15 l-13 2M13 12 l13 -2M13 15 l13 2" stroke="#fff3d6" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`;
}
/** Leão deitado, virado para a direita (y = chão). */
export function leao(x, y, s = 1, { espelhar = false, dormindo = false } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><ellipse cx="0" cy="3" rx="96" ry="11" fill="rgba(20,14,30,.3)"/>
    <path d="M-76 -16 Q-118 -12 -112 -48" stroke="#dc9a3a" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="-112" cy="-55" rx="9" ry="13" fill="#98561a" transform="rotate(8 -112 -55)"/>
    <path d="M-82 0 Q-98 -54 -42 -62 Q14 -70 44 -46 L54 0z" fill="#e8a741"/><path d="M-60 -50 Q-20 -66 26 -54" stroke="${PELO2}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="-50" cy="-21" rx="32" ry="24" fill="${PELO}"/><path d="M-66 -2 h44" stroke="${PELO2}" stroke-width="13" stroke-linecap="round"/><path d="M14 -3 h66" stroke="${PELO2}" stroke-width="15" stroke-linecap="round"/><path d="M70 -6v6M76 -6v6M-32 -5v5M-27 -5v5" stroke="#c98a3a" stroke-width="2" stroke-linecap="round"/>
    <g transform="translate(46 ${dormindo ? -40 : -58}) rotate(${dormindo ? 6 : 0})">${caraLeao({ dormindo })}</g></g>`;
}

/** Cavalo de lado, virado para a direita. Com `fogo`, todo feito de chamas. */
export function cavalo(x, y, s = 1, { cor = '#9a6238', crina = '#4f2f1a', fundo = '#7d4d2a', espelhar = false, fogo = false } = {}) {
  const c = fogo ? '#ff9b2f' : cor, c2 = fogo ? '#ff7a1f' : fundo, cr = fogo ? '#ffe27a' : crina;
  const perna = (px, dx, tom) => `<path d="M${px} -48 Q${px + dx * 0.3} -26 ${px + dx} -4" stroke="${tom}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M${px + dx - 6} 0 h12 l-1 -7 h-10z" fill="${fogo ? '#ffe27a' : '#3a2a22'}"/>`;
  let g = `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})">`;
  g += fogo ? `<ellipse cx="10" cy="-66" rx="92" ry="74" fill="#ffb84a" opacity=".28"/>` : `<ellipse cx="4" cy="2" rx="62" ry="7" fill="rgba(40,30,30,.22)"/>`;
  g += `<path d="M-44 -74 Q-74 -76 -76 -30 Q-62 -44 -54 -42 Q-50 -58 -42 -62z" fill="${cr}"/>` + perna(-30, -14, c2) + perna(30, 16, c2);
  g += `<path d="M-48 -72 Q-14 -88 32 -78 Q52 -68 42 -46 Q0 -36 -40 -44 Q-58 -56 -48 -72z" fill="${c}"/><path d="M20 -74 Q36 -112 60 -124 Q70 -130 77 -122 L97 -101 Q100 -92 88 -91 L72 -97 Q60 -82 46 -52z" fill="${c}"/><path d="M63 -124 l1 -15 l10 13z" fill="${c}"/>`;
  g += `<path d="M14 -76 Q32 -120 62 -128 Q66 -120 58 -114 Q44 -100 36 -74z" fill="${cr}"/><circle cx="76" cy="-112" r="3" fill="${fogo ? '#8a2f0a' : '#22160f'}"/>` + perna(-20, 4, c) + perna(22, -6, c);
  if (fogo) g += chama(-10, -76, 1.1) + chama(-34, -70, 0.9) + chama(18, -78, 0.9);
  else g += `<path d="M70 -98 L62 -116M84 -94 L78 -118" stroke="#c9503f" stroke-width="3"/><path d="M36 -78 Q30 -58 36 -46" stroke="#c9503f" stroke-width="5" fill="none"/>`;
  return g + '</g>';
}
function carro(x, y, s = 1, { espelhar = false, fogo = false } = {}) {
  const c = fogo ? '#ff8a24' : '#a5622c', b = fogo ? '#ffe27a' : '#e0ab45', raio = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `M0 0 L${(Math.cos(a) * 22).toFixed(1)} ${(Math.sin(a) * 22).toFixed(1)}`; }).join('');
  return `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><path d="M30 -34 L92 -52" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M-40 -32 L-36 -80 Q-4 -66 30 -92 Q40 -60 34 -30z" fill="${c}" stroke="${b}" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-27" r="26" fill="none" stroke="${b}" stroke-width="7"/><path d="${raio}" transform="translate(0 -27)" stroke="${b}" stroke-width="4"/><circle cx="0" cy="-27" r="6" fill="${c}"/>${fogo ? chama(-22, -80, 1.1) + chama(4, -80, 1.3) + chama(26, -90, 1) : ''}</g>`;
}

// ---------- Lugares e objetos ----------
export function coluna(x, y0, y1, l = 46, cor = '#fff3d6') {
  return `<rect x="${x - l / 2}" y="${y0 + 18}" width="${l}" height="${y1 - y0 - 36}" fill="${cor}"/><path d="M${x - l * 0.27} ${y0 + 20}V${y1 - 20}M${x} ${y0 + 20}V${y1 - 20}M${x + l * 0.27} ${y0 + 20}V${y1 - 20}" stroke="#e0bf8c" stroke-width="3.5" opacity=".8"/><rect x="${x + l * 0.2}" y="${y0 + 18}" width="${l * 0.3}" height="${y1 - y0 - 36}" fill="#a86a2a" opacity=".12"/><rect x="${x - l * 0.72}" y="${y0}" width="${l * 1.44}" height="21" rx="6" fill="#ffd98f"/><rect x="${x - l * 0.72}" y="${y1 - 21}" width="${l * 1.44}" height="21" rx="6" fill="#ffd98f"/>`;
}
/** Sala do palácio da Babilônia: faixa de tijolos azuis esmaltados com rosetas, colunas e piso. */
export function palacio({ parede = '#fbe6ba', faixa = '#2f78c2', colunas = [64, 736] } = {}) {
  let s = `<rect width="800" height="500" fill="${parede}"/><rect width="800" height="54" fill="${faixa}"/><path d="M0 56H800" stroke="#ffcf5a" stroke-width="8"/>`;
  for (let i = 0; i < 12; i++) { const x = 34 + i * 66.5; for (let k = 0; k < 8; k++) s += `<ellipse cx="${x}" cy="17" rx="3.6" ry="8" fill="#fff6dc" transform="rotate(${k * 45} ${x} 26)"/>`; s += `<circle cx="${x}" cy="26" r="5" fill="#ffc93a"/>`; }
  for (const x of colunas) s += coluna(x, 60, 394);
  s += `<path d="M0 388H800V500H0z" fill="#e0aa64"/><path d="M0 388H800" stroke="#b97f3c" stroke-width="5"/>`;
  for (let i = -7; i <= 7; i++) s += `<path d="M${400 + i * 62} 390 L${400 + i * 128} 500" stroke="#c98f4b" stroke-width="2.5" opacity=".75"/>`;
  return s + `<path d="M0 416H800M0 454H800" stroke="#c98f4b" stroke-width="2.5" opacity=".75"/>`;
}
/** Muralha com ameias, torres e portão fechado. torres: [x…]; portao: x do centro. */
export function muralha(x0, x1, topo, base, { cor = '#e8bd7c', torres = [], portao = null, aberto = false } = {}) {
  const pedra = (xa, xb, ya, yb) => { let g = ''; for (let y = ya, l = 0; y < yb; y += 24, l++) { g += `<path d="M${xa} ${y}H${xb}"/>`; for (let x = xa + 14 + (l % 2) * 26; x < xb; x += 52) g += `<path d="M${x} ${y}v${Math.min(24, yb - y)}"/>`; } return `<g stroke="#bb8743" stroke-width="2.4" opacity=".55">${g}</g>`; };
  let s = `<rect x="${x0}" y="${topo}" width="${x1 - x0}" height="${base - topo}" fill="${cor}"/>`;
  for (let x = x0 + 4; x < x1 - 12; x += 38) s += `<rect x="${x}" y="${topo - 20}" width="23" height="22" rx="3" fill="${cor}"/>`;
  s += pedra(x0, x1, topo + 4, base) + `<path d="M${x0} ${topo + 2}H${x1}" stroke="#fbe0ae" stroke-width="5"/>`;
  for (const t of torres) { s += `<rect x="${t - 42}" y="${topo - 62}" width="84" height="${base - topo + 62}" fill="${cor}"/><rect x="${t + 18}" y="${topo - 62}" width="24" height="${base - topo + 62}" fill="#a8702c" opacity=".16"/>`; for (let k = 0; k < 3; k++) s += `<rect x="${t - 46 + k * 35}" y="${topo - 84}" width="22" height="24" rx="3" fill="${cor}"/>`; s += pedra(t - 42, t + 42, topo - 58, base) + `<path d="M${t - 9} ${topo - 20} q9 -16 18 0 v26 h-18z" fill="#6b4422"/>`; }
  if (portao !== null) { s += `<path d="M${portao - 54} ${base} V${base - 84} Q${portao - 54} ${base - 136} ${portao} ${base - 136} Q${portao + 54} ${base - 136} ${portao + 54} ${base - 84} V${base}z" fill="#f7d79c" stroke="#bb8743" stroke-width="4"/><path d="M${portao - 42} ${base} V${base - 82} Q${portao - 42} ${base - 122} ${portao} ${base - 122} Q${portao + 42} ${base - 122} ${portao + 42} ${base - 82} V${base}z" fill="${aberto ? '#5a3a1e' : '#9a5f2c'}"/>`; if (!aberto) s += `<path d="M${portao} ${base - 120}V${base}M${portao - 21} ${base - 112}V${base}M${portao + 21} ${base - 112}V${base}" stroke="#6b3f1a" stroke-width="4"/><path d="M${portao - 42} ${base - 40}H${portao + 42}M${portao - 42} ${base - 84}H${portao + 42}" stroke="#4f3a2a" stroke-width="7"/><circle cx="${portao - 8}" cy="${base - 56}" r="5" fill="#e8bb4e"/><circle cx="${portao + 8}" cy="${base - 56}" r="5" fill="#e8bb4e"/>`; }
  return s;
}
export function palmeira(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="2" rx="34" ry="6" fill="rgba(40,40,20,.2)"/><path d="M-7 0 Q-2 -60 6 -118 L16 -116 Q10 -58 9 0z" fill="#a8713a"/><path d="M-5 -18h14M-3 -36h13M-2 -54h13M0 -72h12M2 -90h12" stroke="#7d5126" stroke-width="3"/>`;
  for (const [a, c] of [[-150, '#3f9a4a'], [-118, '#58b75a'], [-62, '#58b75a'], [-30, '#3f9a4a'], [-178, '#4fae52'], [-2, '#4fae52'], [-90, '#6cc766']]) g += `<path d="M0 0 Q34 -18 66 10 Q32 4 0 9z" fill="${c}" transform="translate(11 -118) rotate(${a + 90 - 90})"/>`;
  return g + `<circle cx="6" cy="-112" r="5" fill="#b5622a"/><circle cx="16" cy="-110" r="5" fill="#c97a34"/></g>`;
}
export function tenda(x, y, s = 1, cor = '#e2b06a', faixa = '#c9603f') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="92" ry="9" fill="rgba(60,50,30,.2)"/><path d="M-86 0 L-16 -92 L16 -92 L86 0z" fill="${cor}"/><path d="M16 -92 L86 0 L44 0z" fill="#8a5a2c" opacity=".18"/><path d="M-22 0 Q-6 -46 0 -84 Q6 -46 22 0z" fill="#6b4526"/><path d="M-62 -31 L-50 -47 M50 -47 L62 -31" stroke="${faixa}" stroke-width="7"/><path d="M-70 -20 L-27 -77M70 -20 L27 -77" stroke="${faixa}" stroke-width="5" opacity=".8"/><path d="M0 -92 v-14" stroke="#7d5126" stroke-width="5" stroke-linecap="round"/></g>`;
}
export function rolo(x, y, s = 1, aberto = true) {
  return aberto ? `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-22" width="68" height="44" fill="#fff3d3" stroke="#d9b878" stroke-width="2"/><path d="M-24 -10h48M-24 0h48M-24 10h34" stroke="#b9935a" stroke-width="3" stroke-linecap="round"/><rect x="-42" y="-28" width="12" height="56" rx="5" fill="#c98f4b"/><rect x="30" y="-28" width="12" height="56" rx="5" fill="#c98f4b"/></g>` : `<g transform="translate(${x} ${y}) scale(${s}) rotate(-18)"><rect x="-30" y="-9" width="60" height="18" rx="6" fill="#fff3d3" stroke="#d9b878" stroke-width="2"/><rect x="-5" y="-10" width="10" height="20" fill="#d8453f"/></g>`;
}
/** Pedra grande e redonda que fecha a cova. */
export function pedrao(x, y, r) {
  return `<ellipse cx="${x + r * 0.1}" cy="${y}" rx="${r * 1.05}" ry="${r * 0.18}" fill="rgba(40,30,30,.28)"/><circle cx="${x}" cy="${y - r * 0.94}" r="${r}" fill="#a9a29a"/><path d="M${x - r * 0.7} ${y - r * 1.35} Q${x - r * 0.2} ${y - r * 1.95} ${x + r * 0.45} ${y - r * 1.6}" stroke="#d3cdc4" stroke-width="${r * 0.14}" fill="none" stroke-linecap="round"/><path d="M${x + r * 0.2} ${y - r * 0.5} l${r * 0.3} ${-r * 0.24} M${x - r * 0.45} ${y - r * 0.6} l${r * 0.22} ${r * 0.16}" stroke="#827b74" stroke-width="${r * 0.06}" stroke-linecap="round"/>`;
}
/** Boca da cova no chão, com anel de pedras. */
export function cova(x, y, rx) {
  const ry = rx * 0.3; let s = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c9a36c"/><ellipse cx="${x}" cy="${y + 3}" rx="${rx * 0.88}" ry="${ry * 0.8}" fill="#2c2030"/>`;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += `<ellipse cx="${(x + Math.cos(a) * rx * 0.96).toFixed(1)}" cy="${(y + Math.sin(a) * ry * 0.94).toFixed(1)}" rx="${rx * 0.13}" ry="${rx * 0.065}" fill="${i % 2 ? '#b8b0a6' : '#a39b92'}"/>`; }
  return s;
}
export const sol = (x, y, r, cor = '#ffd45a') => `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${cor}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;
export const solzinho = (x, y, r = 16) => `<g transform="translate(${x} ${y})"><path d="${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `M${(Math.cos(a) * r * 1.3).toFixed(1)} ${(Math.sin(a) * r * 1.3).toFixed(1)}L${(Math.cos(a) * r * 1.75).toFixed(1)} ${(Math.sin(a) * r * 1.75).toFixed(1)}`; }).join('')}" stroke="#f59a1f" stroke-width="${r * 0.26}" stroke-linecap="round"/><circle r="${r}" fill="#ffd045" stroke="#f0a020" stroke-width="${r * 0.14}"/></g>`;
export const brilho = (id, x, y, r, cor = '#fff3c0', forca = 1) => `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${cor}" stop-opacity="${forca}"/><stop offset=".55" stop-color="${cor}" stop-opacity="${forca * 0.45}"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
export const noite = (rnd, n = 50, baixo = '#3a4c9a', yMax = 260) => `<defs><linearGradient id="noite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16204e"/><stop offset="1" stop-color="${baixo}"/></linearGradient></defs><rect width="800" height="500" fill="url(#noite)"/>` + Array.from({ length: n }, () => estrela(rnd.entre(8, 792), rnd.entre(8, yMax), rnd.entre(1, 2.8))).join('');
export const lua = (x, y, r, fundo = '#1d2a63') => `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#fff6cf" opacity=".14"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.22}" r="${r * 0.86}" fill="${fundo}"/>`;

// ---------- Daniel na cova dos leões (Daniel 6) ----------
Object.assign(CENAS, {
  // Três presidentes (Daniel 6:2): Daniel e mais dois
  'dn6-palacio'() {
    let s = palacio();
    s += trono(600, 398) + noTrono('dario', { x: 600, y: 402, h: 222 });
    s += pessoa({ x: 120, y: 446, h: 192, pele: '#8f5a36', tunica: '#f3d9a6', manto: '#9a66b0', cabeca: 'faixa', corCabeca: '#9a66b0', vista: 'lado', barba: '#241c1e' });
    s += pessoa({ x: 212, y: 452, h: 196, pele: '#c98e62', tunica: '#fde6bd', manto: '#c06f42', cabeca: 'faixa', corCabeca: '#c06f42', vista: 'lado', barba: '#5a3a22' });
    return s + P('daniel', { x: 372, y: 462, h: 216, vista: 'lado', bracos: [0.2, 1.1] }) + rolo(464, 348, 0.7, false);
  },
  // O rei, a lei escrita no rolo (com um leão desenhado) e três homens
  'dn6-lei'() {
    let s = palacio({ parede: '#f9dfc0', faixa: '#7a55a8' });
    s += rei('dario', { x: 232, y: 452, h: 232, bracos: [0.25, 0.95], vista: 'lado' });
    s += `<rect x="128" y="352" width="330" height="22" rx="7" fill="#b9742f"/><rect x="128" y="352" width="330" height="8" rx="4" fill="#dd9a4c"/><path d="M150 374V470M436 374V470" stroke="#8a5320" stroke-width="16" stroke-linecap="round"/>`;
    s += `<g transform="translate(392 272)"><rect x="-54" y="-74" width="108" height="146" fill="#fff6dc" stroke="#dcb978" stroke-width="3"/><rect x="-64" y="-86" width="128" height="17" rx="8" fill="#c98f4b"/><rect x="-64" y="66" width="128" height="17" rx="8" fill="#c98f4b"/>${coroa({ cx: 0, cy: -24, r: 24 })}<g transform="translate(0 26) scale(.68)">${caraLeao()}</g></g>`;
    s += pessoa({ x: 536, y: 456, h: 206, pele: '#c98e62', tunica: '#fde6bd', manto: '#c06f42', cabeca: 'faixa', corCabeca: '#c06f42', vista: 'lado', espelhar: true, bracos: [0.2, 1.35], barba: '#5a3a22', boca: 'brava' });
    s += pessoa({ x: 626, y: 462, h: 202, pele: '#8f5a36', tunica: '#f3d9a6', manto: '#2f8f8a', cabeca: 'faixa', corCabeca: '#2f8f8a', vista: 'lado', espelhar: true, barba: '#241c1e', boca: 'brava' });
    return s + pessoa({ x: 708, y: 458, h: 196, pele: '#d39b6f', tunica: '#eccb93', manto: '#a8485a', cabeca: 'veu', corCabeca: '#a8485a', vista: 'lado', espelhar: true, barba: '#3b2a22', boca: 'brava' });
  },
  // Três janelas abertas (o mesmo número de vezes que Daniel orava por dia, 6:10)
  'dn6-oracao'() {
    let s = `<rect width="800" height="500" fill="#f6d8a4"/><path d="M0 398H800V500H0z" fill="#d99f5c"/><path d="M0 398H800" stroke="#b47a3c" stroke-width="5"/><path d="M0 432H800M0 470H800" stroke="#c48a48" stroke-width="2.5" opacity=".7"/>`;
    for (const x of [424, 564, 704]) {
      s += `<path d="M${x - 46} 286 V140 Q${x - 46} 92 ${x} 92 Q${x + 46} 92 ${x + 46} 140 V286z" fill="#8fdcf5" stroke="#b47a3c" stroke-width="8"/><path d="M${x - 42} 240 Q${x - 10} 214 ${x + 42} 232 V282 H${x - 42}z" fill="#8ed267"/><path d="M${x - 30} 240v-16h14v-12h14v20h12v-16h16v24z" fill="#fbe3ab" stroke="#d8aa69" stroke-width="2"/><circle cx="${x + 20}" cy="126" r="10" fill="#fff" opacity=".9"/><circle cx="${x + 6}" cy="130" r="8" fill="#fff" opacity=".9"/>`;
      s += `<path d="M${x - 50} 118 l-17 12 v156 l17 6zM${x + 50} 118 l17 12 v156 l-17 6z" fill="#b9742f" stroke="#8a5320" stroke-width="3"/><path d="M${x - 46} 292h92" stroke="#b47a3c" stroke-width="12" stroke-linecap="round"/><path d="M${x - 40} 296 L${x - 150} 470 L${x - 60} 470 L${x + 40} 296z" fill="#fff6d0" opacity=".32"/>`;
    }
    s += `<path d="M70 448 Q210 424 356 448 L372 478 Q210 456 52 478z" fill="#c9503f"/><path d="M78 455 Q210 432 350 455" stroke="#ffd98f" stroke-width="4" fill="none"/>`;
    s += `<g transform="translate(92 250)"><path d="M0 -60v34" stroke="#8a5320" stroke-width="4"/><path d="M-22 -26h44q-4 22 -22 22t-22 -22z" fill="#e0ab45" stroke="#a3741c" stroke-width="3"/>${chama(0, -26, 0.8)}</g>`;
    return s + ajoelhado('daniel', { x: 212, y: 462, h: 250 });
  },
  // A boca da cova (2 leões olhando), Daniel, dois guardas, a pedra e o rei triste
  'dn6-cova'() {
    const rnd = criarAleatorio(601);
    let s = ceu('dc', '#f3a86a', '#ffe6b0') + sol(560, 196, 44, '#ffe08a') + `<path d="M0 262 Q160 196 330 236 T640 222 T800 236 V500 H0z" fill="#e0a566"/><path d="M0 312 Q220 280 430 304 T800 296 V500 H0z" fill="#eec07c"/>` + grama(rnd, 330, 500, 26, '#c79650');
    s += pedrao(92, 420, 66) + cova(318, 408, 158);
    s += `<g transform="translate(262 414) scale(.62)">${caraLeao()}</g><g transform="translate(374 416) scale(.62)">${caraLeao()}</g><path d="M176 414 Q318 470 460 414 L464 430 Q318 486 170 430z" fill="#b8b0a6"/>`;
    s += soldado({ x: 186, y: 372, h: 176, i: 1 }) + soldado({ x: 450, y: 372, h: 176, espelhar: true, i: 4 });
    s += P('daniel', { x: 318, y: 372, h: 196, bracos: 'orar' });
    return s + rei('dario', { x: 636, y: 458, h: 226, vista: 'lado', espelhar: true, boca: 'triste', bracos: [0.25, -0.35] });
  },
  // Exatamente 4 leões, Daniel e o anjo
  'dn6-leoes'() {
    let s = `<defs><linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2450"/><stop offset="1" stop-color="#5a4468"/></linearGradient></defs><rect width="800" height="500" fill="url(#cv)"/>`;
    s += `<path d="M0 0H800V60 Q740 120 690 70 Q620 40 560 92 Q500 52 430 60 Q360 48 300 84 Q230 44 170 90 Q100 60 60 116 Q20 90 0 120z" fill="#1d1838"/><path d="M0 500V380 Q60 340 90 250 Q40 200 0 210zM800 500V380 Q750 330 716 250 Q760 196 800 206z" fill="#3a3058"/><path d="M0 408 Q200 376 400 392 T800 400 V500 H0z" fill="#8a6a72"/><path d="M0 436 Q220 410 420 424 T800 430 V500 H0z" fill="#a07c78"/>`;
    s += brilho('lz', 400, 210, 330, '#fff0b8', 0.95) + anjo(400, 268, 172);
    s += leao(166, 372, 0.86, { dormindo: true }) + leao(634, 372, 0.86, { dormindo: true, espelhar: true });
    s += P('daniel', { x: 400, y: 462, h: 208, sentado: true, bracos: 'orar' });
    return s + leao(170, 474, 1.16) + leao(630, 474, 1.16, { espelhar: true });
  },
  // Daniel fora da cova, o rei alegre, um leão espiando
  'dn6-manha'() {
    const rnd = criarAleatorio(603);
    let s = ceu('dm', '#ffcf78', '#fff1cd') + sol(640, 210, 54, '#ffdf6a');
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; s += `<path d="M${640 + Math.cos(a) * 92} ${210 + Math.sin(a) * 92} L${640 + Math.cos(a) * 150} ${210 + Math.sin(a) * 150}" stroke="#ffd45a" stroke-width="9" stroke-linecap="round" opacity=".6"/>`; }
    s += `<path d="M0 262 Q160 206 330 240 T640 228 T800 240 V500 H0z" fill="#9fd070"/><path d="M0 312 Q220 284 430 304 T800 298 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 330, 500, 26, '#c79650');
    s += pedrao(70, 372, 52) + cova(192, 420, 138) + `<g transform="translate(160 410) scale(.8)">${caraLeao()}</g><path d="M66 424 Q192 478 318 424 L322 438 Q192 494 62 438z" fill="#b8b0a6"/>`;
    s += P('daniel', { x: 408, y: 454, h: 218, bracos: 'erguidos', boca: 'aberta' });
    return s + rei('dario', { x: 590, y: 458, h: 228, vista: 'lado', espelhar: true, boca: 'aberta', bracos: [1.2, 1.7] }) + soldado({ x: 728, y: 420, h: 172, espelhar: true, i: 2 });
  },
});

// ---------- Os três amigos na fornalha (Daniel 3) ----------
function estatua(x, y, h) {
  const p = { x, y, h, pele: '#f5bd3a', tunica: '#ffd257', manto: '#e8a826', cabeca: 'faixa', corCabeca: '#d98f14', cabelo: '#e8a826', rosto: false };
  const c = cabecaEm(p);
  return `<rect x="${x - h * 0.28}" y="${y}" width="${h * 0.56}" height="${h * 0.1}" rx="5" fill="#c9a06a"/><rect x="${x - h * 0.34}" y="${y + h * 0.08}" width="${h * 0.68}" height="${h * 0.06}" rx="5" fill="#a87f4c"/>` + pessoa(p) + coroa(c, '#ffdf7a')
    + `<path d="M${x - c.r * 0.5} ${c.cy} h${c.r * 0.34}M${x + c.r * 0.16} ${c.cy} h${c.r * 0.34}M${x - c.r * 0.22} ${c.cy + c.r * 0.5} h${c.r * 0.44}" stroke="#b87a14" stroke-width="${c.r * 0.12}" stroke-linecap="round"/><path d="M${x - h * 0.08} ${y - h * 0.58} Q${x - h * 0.11} ${y - h * 0.3} ${x - h * 0.13} ${y - h * 0.08}" stroke="#fff3c0" stroke-width="${h * 0.02}" stroke-linecap="round" fill="none" opacity=".85"/>`;
}
/** Fornalha de tijolos; `chamas` na boca, separadas em duas fileiras (para contar). */
function fornalha(x, y, s = 1, chamas = 5) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="190" ry="18" fill="rgba(60,30,20,.3)"/><path d="M-170 0 V-170 Q-160 -286 -60 -300 V-352 H60 V-300 Q160 -286 170 -170 V0z" fill="#c4683f"/><rect x="-72" y="-366" width="144" height="22" rx="6" fill="#8f4326"/>`;
  g += `<g stroke="#94492a" stroke-width="3" opacity=".7">`;
  for (let l = 0; l < 12; l++) { const yy = -24 * l - 20, lar = l < 7 ? 168 : 168 - (l - 6) * 20; g += `<path d="M${-lar} ${yy}H${lar}"/>`; for (let k = -3; k <= 3; k++) { const xx = k * 50 + (l % 2) * 25; if (Math.abs(xx) < lar - 6) g += `<path d="M${xx} ${yy}v24"/>`; } }
  g += `</g><path d="M-124 0 V-112 Q-124 -214 0 -214 Q124 -214 124 -112 V0z" fill="#ffdb8a" stroke="#8f4326" stroke-width="10"/><path d="M-112 0 V-108 Q-112 -200 0 -200 Q112 -200 112 -108 V0z" fill="#8f2418"/><path d="M-98 0 V-92 Q-98 -172 0 -172 Q98 -172 98 -92 V0z" fill="#b8361e"/>`;
  const baixo = Math.ceil(chamas / 2), fila = (n, y) => Array.from({ length: n }, (_, i) => chama((i - (n - 1) / 2) * 51 - 5, y, 1.9)).join('');
  g += fila(chamas - baixo, -76) + fila(baixo, -4);
  return g + '</g>';
}
function fumaca(x, y, s = 1, cor = '#8d8794') { return `<g transform="translate(${x} ${y}) scale(${s})" fill="${cor}" opacity=".55"><circle cx="0" cy="0" r="22"/><circle cx="20" cy="-26" r="26"/><circle cx="-6" cy="-54" r="30"/><circle cx="26" cy="-86" r="34"/></g>`; }
const corda = (x, y, h) => `<path d="M${x - h * 0.17} ${y - h * 0.56} q${h * 0.17} ${h * 0.05} ${h * 0.34} 0M${x - h * 0.175} ${y - h * 0.48} q${h * 0.175} ${h * 0.05} ${h * 0.35} 0M${x - h * 0.18} ${y - h * 0.4} q${h * 0.18} ${h * 0.05} ${h * 0.36} 0" stroke="#a8763a" stroke-width="${h * 0.032}" fill="none" stroke-linecap="round"/>`;
function harpa(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0 Q-34 -50 -8 -74 Q16 -66 30 -42 L-6 0z" fill="none" stroke="#c98a2a" stroke-width="8" stroke-linejoin="round"/><path d="M-12 -62 L-10 -4M-2 -66 L0 -8M8 -62 L8 -18M18 -54 L16 -28" stroke="#fff3c9" stroke-width="2"/></g>`; }

Object.assign(CENAS, {
  'dn3-estatua'() {
    const rnd = criarAleatorio(611);
    let s = ceu('fe', '#6fcbf3', '#e4f8f4') + `<path d="M0 300 Q200 276 420 292 T800 286 V500 H0z" fill="#f0cb82"/><path d="M0 300 Q160 262 300 290 T620 280 T800 288 V318 H0z" fill="#b4dc86"/>` + grama(rnd, 330, 500, 18, '#c79650');
    s += brilho('fb', 566, 180, 230, '#ffe48a', 0.8) + estatua(566, 352, 288);
    s += multidao(rnd, 20, [350, 412, 790, 486], { hMin: 54, hMax: 76, vista: 'costas' });
    return s + rei('nabuco', { x: 172, y: 462, h: 244, vista: 'lado', bracos: [0.2, 1.95] });
  },
  // Exatamente 3 amigos de pé; todos os outros curvados
  'dn3-musica'() {
    let s = ceu('fm', '#6fcbf3', '#e4f8f4') + `<path d="M0 268 Q200 246 420 260 T800 254 V500 H0z" fill="#f0cb82"/><path d="M0 268 Q160 236 300 258 T620 250 T800 256 V284 H0z" fill="#b4dc86"/>`;
    s += estatua(700, 300, 240);
    const cores = [['#c2553f', '#f3d9a6'], ['#5d9b57', '#fde6bd'], ['#9a66b0', '#eccb93'], ['#d1853f', '#fff0d0'], ['#4f86b5', '#f3d9a6'], ['#1f95a0', '#fde6bd']];
    for (let i = 0; i < 7; i++) s += curvado(238 + i * 72, 318 + (i % 2) * 10, 78, ...cores[i % 6]);
    // músicos (harpa, flauta e buzina)
    s += pessoa({ x: 60, y: 420, h: 158, pele: '#8f5a36', tunica: '#ffd98f', manto: '#c2553f', cabeca: 'faixa', corCabeca: '#c2553f', vista: 'lado', bracos: [0.5, 0.9] }) + harpa(108, 398, 1);
    s += pessoa({ x: 166, y: 428, h: 162, pele: '#c98e62', tunica: '#fde6bd', manto: '#1f95a0', cabeca: 'faixa', corCabeca: '#1f95a0', vista: 'lado', bracos: [0.6, 1.35] }) + `<path d="M186 296 L236 318" stroke="#c98a2a" stroke-width="7" stroke-linecap="round"/>`;
    for (const [x, y, e] of [[78, 196, 1], [136, 168, 0.8], [214, 208, 1]]) s += `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#3a4a8a" transform="rotate(-20)"/><path d="M7 -2V-34q14 4 14 16" stroke="#3a4a8a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    s += P('sadraque', { x: 342, y: 458, h: 212, bracos: 'baixo' }) + P('mesaque', { x: 438, y: 464, h: 218, bracos: 'baixo' }) + P('abednego', { x: 534, y: 458, h: 208, bracos: 'baixo' });
    for (let i = 0; i < 3; i++) s += curvado([250, 626, 716][i], 484, 104, ...cores[(i + 2) % 6], i > 0);
    return s + curvado(108, 488, 104, ...cores[5]);
  },
  'dn3-rei'() {
    let s = palacio({ parede: '#f9dcb4', faixa: '#1f6fb5', colunas: [736] });
    s += `<path d="M316 330 V150 Q316 104 372 104 Q428 104 428 150 V330z" fill="#8fdcf5" stroke="#c48a48" stroke-width="9"/><path d="M320 300 Q372 278 424 296 V326 H320z" fill="#b4dc86"/>` + estatua(372, 296, 150);
    s += trono(168, 398, 1, '#2f6fb5') + noTrono('nabuco', { x: 168, y: 402, h: 226, boca: 'brava', aponta: 1 });
    return s + P('sadraque', { x: 470, y: 458, h: 206, vista: 'lado', espelhar: true, bracos: [0.15, 0.5] }) + P('mesaque', { x: 568, y: 464, h: 212, vista: 'lado', espelhar: true }) + P('abednego', { x: 664, y: 458, h: 202, vista: 'lado', espelhar: true });
  },
  // Exatamente 7 chamas na boca da fornalha (sete vezes mais quente, 3:19) e 3 amigos amarrados
  'dn3-fornalha'() {
    const rnd = criarAleatorio(614);
    let s = ceu('ff', '#f3a86a', '#ffe6b0') + `<path d="M0 300 Q200 276 420 292 T800 286 V500 H0z" fill="#e6b06a"/>` + grama(rnd, 330, 500, 14, '#b9803f');
    s += fumaca(570, 92, 1) + brilho('fg', 570, 360, 300, '#ffb54a', 0.7) + fornalha(570, 440, 1, 7);
    s += soldado({ x: 66, y: 448, h: 184, i: 0 });
    for (const [n, x, y, h] of [['sadraque', 150, 462, 190], ['mesaque', 238, 468, 196], ['abednego', 326, 462, 188]]) s += P(n, { x, y, h, vista: 'lado' }) + corda(x, y, h);
    return s;
  },
  // Exatamente 4 pessoas no fogo: os três amigos e o anjo
  'dn3-quatro'() {
    let s = `<rect width="800" height="500" fill="#8f4326"/><g stroke="#6f3019" stroke-width="3" opacity=".8">`;
    for (let l = 0; l < 21; l++) { s += `<path d="M0 ${l * 24}H800"/>`; for (let k = 0; k < 17; k++) s += `<path d="M${k * 50 + (l % 2) * 25} ${l * 24}v${Math.min(24, 500 - l * 24)}"/>`; }
    s += `</g><path d="M36 500 V210 Q36 24 330 24 Q624 24 624 210 V500z" fill="#ffdb8a"/><path d="M52 500 V214 Q52 40 330 40 Q608 40 608 214 V500z" fill="#ff7f27"/><path d="M84 500 V250 Q84 90 330 90 Q576 90 576 250 V500z" fill="#ffa53a"/><path d="M130 500 V300 Q130 150 330 150 Q530 150 530 300 V500z" fill="#ffc65a"/>`;
    for (let i = 0; i < 9; i++) s += chama(84 + i * 62, 340 + (i % 2) * 24, 4.2);
    s += brilho('an', 482, 340, 190, '#fffbe0', 1);
    s += P('sadraque', { x: 156, y: 448, h: 202, vista: 'lado', bracos: [0.5, 0.7] }) + P('mesaque', { x: 258, y: 454, h: 208, vista: 'lado', bracos: [0.3, 0.9] }) + P('abednego', { x: 360, y: 448, h: 198, vista: 'lado', espelhar: true, bracos: [0.3, 0.9] });
    s += pessoa({ x: 482, y: 450, h: 226, pele: '#fbe3c0', tunica: '#fffef6', manto: '#fff0b8', cabeca: 'cabelo', cabelo: '#f0cf7a', vista: 'frente', rosto: false, bracos: [0.7, 0.7] });
    for (let i = 0; i < 10; i++) s += chama(66 + i * 60, 500, 2.6);
    return s + rei('nabuco', { x: 700, y: 486, h: 244, vista: 'lado', espelhar: true, boca: 'admirada', bracos: [1.5, 2.2] });
  },
  // Os 3 amigos fora do fogo, o rei e as pessoas admiradas
  'dn3-saida'() {
    const rnd = criarAleatorio(616);
    let s = ceu('fs', '#6fcbf3', '#e4f8f4') + `<path d="M0 290 Q200 266 420 282 T800 276 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 330, 500, 14, '#c79650');
    s += fumaca(648, 84, 0.8) + fornalha(648, 360, 0.82, 5) + multidao(rnd, 9, [30, 306, 330, 330], { hMin: 70, hMax: 84 });
    s += rei('nabuco', { x: 112, y: 466, h: 236, vista: 'lado', boca: 'aberta', bracos: 'erguidos' });
    return s + P('sadraque', { x: 306, y: 464, h: 214, bracos: 'erguidos', boca: 'aberta' }) + P('mesaque', { x: 424, y: 470, h: 220, bracos: 'erguidos', boca: 'aberta' }) + P('abednego', { x: 540, y: 464, h: 210, bracos: 'erguidos', boca: 'aberta' });
  },
});

// ---------- Os espias em Jericó (Josué 2) ----------
/** Feixe de canas de linho, amarrado no meio. */
export function feixe(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="26" ry="5" fill="rgba(30,20,40,.3)"/>`;
  for (let i = -5; i <= 5; i++) g += `<path d="M${i * 3} 0 Q${i * 1.6} -48 ${i * 6.5} -104" stroke="${i % 2 ? '#d9b04e' : '#efcf74'}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${i * 6.5}" cy="-105" r="3.6" fill="${i % 2 ? '#b98a34' : '#d9b04e'}"/>`;
  return g + `<rect x="-15" y="-54" width="30" height="11" rx="5" fill="#a8622c"/></g>`;
}
/** Casa da Raabe em cima do muro, com a janela (y = alto do muro). */
function casaRaabe(x, y, s = 1, { cordao = false, dentro = '' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-104" y="-128" width="208" height="130" fill="#fbe3b2" stroke="#c48a48" stroke-width="4"/><rect x="-114" y="-142" width="228" height="20" rx="5" fill="#dd9a4c"/><path d="M-84 -136h168" stroke="#f7c98a" stroke-width="4"/><rect x="58" y="-74" width="36" height="76" rx="4" fill="#9a5f2c"/>
    <path d="M-60 -22 V-76 Q-60 -108 -22 -108 Q16 -108 16 -76 V-22z" fill="#7a4a24"/><clipPath id="janela"><path d="M-60 -22 V-76 Q-60 -108 -22 -108 Q16 -108 16 -76 V-22z"/></clipPath><g clip-path="url(#janela)">${dentro}</g><path d="M-60 -22 V-76 Q-60 -108 -22 -108 Q16 -108 16 -76 V-22z" fill="none" stroke="#a8622c" stroke-width="8"/><rect x="-72" y="-26" width="100" height="13" rx="5" fill="#dd9a4c"/>${cordao ? `<path d="M-50 -20 Q-54 18 -46 58 M-46 -20 Q-42 20 -50 64" stroke="#e02b3c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-48 -20 q-18 -12 -14 6 q10 4 14 -6 q18 -12 14 6 q-10 4 -14 -6z" fill="#e02b3c"/>` : ''}</g>`;
}
/** De lado, descendo pela corda com as duas mãos (sem sombra, porque está no ar). `cx` = onde a corda passa. */
function descendo(nome, { x, y, h, cx }) {
  const g = GENTE[nome], om = y - h * 0.68;
  const corpo = P(nome, { x, y, h, vista: 'lado', bracos: [0, 0] }).replace(new RegExp(`<ellipse cx="[^"]*" cy="${y + 1}"[^>]*>`), '').replace(/<g/, '<g');
  const mao = (ox, my, tom) => `<path d="M${ox} ${om + h * 0.07} L${cx - h * 0.02} ${my + h * 0.03}" stroke="${g.tunica}" stroke-width="${h * 0.085}" stroke-linecap="round" fill="none"/><path d="M${ox} ${om + h * 0.07} L${cx - h * 0.02} ${my + h * 0.03}" stroke="#5a2f10" stroke-width="${h * 0.085}" stroke-linecap="round" fill="none" opacity="${tom}"/><circle cx="${cx}" cy="${my}" r="${h * 0.045}" fill="${g.pele}"/>`;
  return corpo + mao(x + h * 0.06, y - h * 0.86, 0.12) + mao(x + h * 0.12, y - h * 0.66, 0.04);
}
/** Busto da Raabe na janela (coordenadas da casa). */
const raabeNaJanela = (acena = false) => pessoa({ ...GENTE.raabe, x: -22, y: 22, h: 118, bracos: acena ? [0.3, 2.5] : 'baixo' }).replace(/<ellipse cx="[^"]*" cy="23"[^>]*>/, '');

Object.assign(CENAS, {
  // Josué e exatamente 2 espias; Jericó ao longe, depois do rio
  'js2-josue'() {
    const rnd = criarAleatorio(621);
    let s = ceu('ja', '#6fcbf3', '#e4f8f4') + `<path d="M0 236 Q200 206 420 226 T800 214 V500 H0z" fill="#c3e394"/><path d="M440 262 Q600 240 800 250" stroke="#3fbfe0" stroke-width="20" fill="none"/>`;
    s += `<g transform="translate(628 232) scale(.42)">${muralha(-170, 170, -110, 0, { torres: [-170, 170], portao: 0 })}</g>` + palmeira(752, 238, 0.5) + palmeira(508, 236, 0.44);
    s += `<path d="M0 300 Q200 276 420 292 T800 286 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 320, 500, 24, '#c79650');
    s += tenda(96, 330, 0.9) + tenda(262, 322, 0.72, '#eec07c', '#4f86b5');
    s += P('josue', { x: 246, y: 462, h: 226, vista: 'lado', bracos: [0.2, 1.75] });
    return s + P('espia1', { x: 462, y: 458, h: 198, vista: 'lado', espelhar: true }) + P('espia2', { x: 570, y: 464, h: 204, vista: 'lado', espelhar: true }) + `<path d="M612 300V462" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/>`;
  },
  // A casa em cima do muro, Raabe na janela, 2 espias embaixo e 2 guardas no portão
  'js2-casa'() {
    const rnd = criarAleatorio(622);
    let s = ceu('jb', '#ffcf78', '#fff1cd') + muralha(-10, 810, 206, 404, { torres: [64, 300], portao: 182 });
    s += casaRaabe(556, 206, 1.12, { dentro: raabeNaJanela(true) }) + `<path d="M0 400 H800 V500 H0z" fill="#f0cb82"/><path d="M0 402H800" stroke="#d9a659" stroke-width="6"/>` + grama(rnd, 420, 500, 16, '#c79650');
    s += palmeira(752, 440, 1.15);
    s += soldado({ x: 112, y: 424, h: 132, i: 3 }) + soldado({ x: 252, y: 424, h: 132, i: 0, espelhar: true });
    return s + P('espia1', { x: 424, y: 482, h: 176, vista: 'costas' }) + P('espia2', { x: 530, y: 486, h: 182, vista: 'costas', bracos: [0.2, 2.5] });
  },
  // Exatamente 2 espias escondidos no linho, no terraço; os homens do rei vão embora
  'js2-telhado'() {
    const rnd = criarAleatorio(623);
    let s = noite(rnd, 46, '#3a4c9a', 190) + lua(118, 84, 34) + `<path d="M0 262 Q160 200 330 236 T660 216 T800 232 V330 H0z" fill="#2f4a6a"/><path d="M90 300 Q300 250 520 262 T800 236" stroke="#5f7aa8" stroke-width="15" fill="none" stroke-linecap="round"/>`;
    for (const [x, y] of [[566, 256], [622, 252], [678, 248]]) s += `<g opacity=".95">${soldado({ x, y, h: 54, i: 2, escudo: false })}</g>` + brilho(`t${x}`, x + 19, y - 62, 24, '#ffc65a', 0.9);
    s += `<path d="M0 318H800V500H0z" fill="#c99a5e"/><path d="M0 318H800V350H0z" fill="#dfb478"/><path d="M0 320H800" stroke="#f4d29c" stroke-width="6"/><path d="M0 352H800" stroke="#9a6f3c" stroke-width="4"/><path d="M0 410H800M0 460H800" stroke="#b5864b" stroke-width="3" opacity=".7"/>`;
    for (const x of [74, 126, 262, 314, 448]) s += feixe(x, 420, 1.35);
    s += P('espia1', { x: 196, y: 498, h: 178, vista: 'frente' }) + P('espia2', { x: 382, y: 500, h: 182, vista: 'frente' });
    for (const x of [40, 98, 152, 206, 262, 318, 372, 426, 482]) s += feixe(x, 496, 1.05);
    return s + P('raabe', { x: 620, y: 476, h: 218, vista: 'lado', espelhar: true, bracos: [0.2, 0.9] });
  },
  // Raabe aponta para o céu estrelado; 2 espias sentados
  'js2-fe'() {
    const rnd = criarAleatorio(624);
    let s = noite(rnd, 70, '#4a5ab0', 250) + lua(686, 92, 40) + `<path d="M0 290h70v-34h90v20h110v-44h84v40h120v-24h96v34h100v-46h80v54H800V350H0z" fill="#2c3f78"/><g fill="#ffd76a">${[[96, 272], [226, 290], [310, 252], [512, 284], [694, 268]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="16" rx="2"/>`).join('')}</g>`;
    s += `<path d="M0 330H800V500H0z" fill="#c99a5e"/><path d="M0 330H800V360H0z" fill="#dfb478"/><path d="M0 332H800" stroke="#f4d29c" stroke-width="6"/><path d="M0 362H800" stroke="#9a6f3c" stroke-width="4"/><path d="M0 420H800M0 466H800" stroke="#b5864b" stroke-width="3" opacity=".7"/>`;
    s += feixe(716, 430, 1.15) + feixe(764, 440, 1.2) + brilho('lp', 400, 430, 150, '#ffc65a', 0.5) + `<g transform="translate(400 466)"><path d="M-20 0h40l-6 -14h-28z" fill="#b5622a"/>${chama(0, -12, 0.9)}</g>`;
    s += P('espia1', { x: 178, y: 470, h: 214, vista: 'lado', sentado: true }) + P('espia2', { x: 292, y: 476, h: 214, vista: 'lado', sentado: true });
    return s + P('raabe', { x: 548, y: 474, h: 224, vista: 'lado', espelhar: true, bracos: [0.4, 2.45] });
  },
  // 1 corda, 2 espias (um descendo, outro no chão) e o cordão vermelho na janela
  'js2-corda'() {
    const rnd = criarAleatorio(625);
    let s = noite(rnd, 44, '#3a4c9a', 230) + lua(112, 96, 42) + `<path d="M0 330 Q120 270 260 306 V500 H0z" fill="#2f5a5a"/>` + muralha(236, 810, 208, 440, { cor: '#c9a06c' });
    s += casaRaabe(566, 208, 1.3, { cordao: true, dentro: raabeNaJanela(true) }) + `<path d="M0 432 H800 V500 H0z" fill="#8a7a62"/><path d="M0 434H800" stroke="#a8956f" stroke-width="6"/>` + grama(rnd, 444, 500, 18, '#6f7a4a');
    s += `<path d="M556 176 Q560 196 548 214 Q536 330 544 446" stroke="#f4dca8" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += descendo('espia1', { x: 500, y: 412, h: 156, cx: 541 });
    return s + P('espia2', { x: 372, y: 482, h: 188, vista: 'lado', bracos: [0.3, 2.2] });
  },
  // À esquerda o monte com 3 sóis (três dias); à direita os 2 espias contam tudo a Josué
  'js2-volta'() {
    const rnd = criarAleatorio(626);
    let s = ceu('jf', '#6fcbf3', '#e4f8f4') + `<path d="M0 360 L60 210 L150 130 L236 190 L330 330 L352 500 H0z" fill="#b98a58"/><path d="M150 130 L236 190 L330 330 L352 500 H220 Q250 330 150 130z" fill="#8a5f38" opacity=".35"/><path d="M96 372 Q96 284 168 284 Q240 284 240 372z" fill="#4a2f22"/>`;
    s += P('espia1', { x: 142, y: 372, h: 104, vista: 'frente', sentado: true }) + P('espia2', { x: 196, y: 372, h: 104, vista: 'frente', sentado: true });
    s += solzinho(74, 70, 21) + solzinho(160, 54, 21) + solzinho(246, 70, 21);
    s += `<path d="M0 372 Q200 350 420 366 T800 358 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 384, 500, 20, '#c79650') + tenda(716, 380, 0.94) + tenda(560, 372, 0.66, '#eec07c', '#4f86b5');
    return s + P('espia1', { x: 388, y: 476, h: 192, vista: 'lado', bracos: [0.2, 1.3] }) + P('espia2', { x: 482, y: 482, h: 198, vista: 'lado', bracos: [0.2, 0.9] }) + P('josue', { x: 640, y: 480, h: 222, vista: 'lado', espelhar: true, bracos: [0.2, 0.8] });
  },
});

// ---------- Os muros de Jericó (Josué 6) ----------
/** Buzina de chifre de carneiro (bocal na origem, aponta para a direita e para cima). */
export const buzina = (x, y, s = 1, ang = 0) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M0 -3 Q26 2 42 -16 Q50 -26 48 -38 Q66 -34 66 -16 Q62 12 30 12 Q12 12 0 4z" fill="#f1d9a8" stroke="#a8763a" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 2 q2 4 0 8M26 1 q3 4 2 10M38 -6 q5 4 6 11" stroke="#b98a4a" stroke-width="2" fill="none"/><ellipse cx="57" cy="-36" rx="10" ry="4.5" fill="#7a4a24" transform="rotate(12 57 -36)"/></g>`;
/** Sacerdote de branco tocando a buzina, virado para a direita. */
export function sacerdote(x, y, h, i = 0, espelhar = false) {
  const p = { x, y, h, pele: PELES[i % PELES.length], tunica: '#fffaf0', manto: '#6fb6e0', cabeca: 'faixa', corCabeca: '#fff', cabelo: '#2b211c', vista: 'lado', espelhar, bracos: [0.5, 1.95], barba: i % 3 === 1 ? '#3b2a22' : null }, c = cabecaEm(p);
  return pessoa(p) + (espelhar ? `<g transform="translate(${2 * x} 0) scale(-1 1)">` : '<g>') + buzina(c.cx + c.r * 0.8, c.cy + c.r * 0.5, h / 150, -24) + '</g>';
}
/** Arca da aliança: caixa coberta de ouro com dois querubins (Êxodo 25:10-22). */
function arcaAlianca(x, y, s = 1) {
  const q = lado => `<g transform="translate(${lado * 30} -66) scale(${lado} 1)"><path d="M6 0 Q10 -26 0 -30 Q-8 -26 -6 0z" fill="#ffd257" stroke="#b87a14" stroke-width="2"/><circle cx="-2" cy="-35" r="6.5" fill="#ffd257" stroke="#b87a14" stroke-width="2"/><path d="M2 -24 Q-8 -50 -30 -46 Q-20 -30 -2 -14z" fill="#ffe48a" stroke="#b87a14" stroke-width="2"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-58" y="-56" width="116" height="56" rx="4" fill="#f5b92e" stroke="#b87a14" stroke-width="4"/><rect x="-46" y="-44" width="92" height="32" rx="3" fill="#ffd257"/><path d="M-30 -28h60M0 -42v28" stroke="#d99a1c" stroke-width="3"/><rect x="-64" y="-66" width="128" height="13" rx="5" fill="#ffdf7a" stroke="#b87a14" stroke-width="3"/>${q(-1)}${q(1)}<rect x="-122" y="-16" width="244" height="9" rx="4.5" fill="#e0a22a" stroke="#a3741c" stroke-width="2"/></g>`;
}
const PALMAS = [0.6, 2.6];

Object.assign(CENAS, {
  // Portões fechados; Josué olha para a luz do céu
  'js6-muro'() {
    const rnd = criarAleatorio(631);
    let s = ceu('ka', '#6fcbf3', '#e4f8f4') + `<path d="M0 0 L120 0 L330 420 L70 420z" fill="#fff6c9" opacity=".75"/><path d="M0 0 L60 0 L250 420 L130 420z" fill="#fffbe6" opacity=".8"/>`;
    s += muralha(300, 810, 212, 396, { torres: [330, 742], portao: 534 }) + palmeira(660, 420, 0.95);
    for (const x of [430, 606]) s += pessoa({ x, y: 262, h: 92, pele: PELES[1], tunica: '#b5563a', manto: null, cabeca: 'cabelo', vista: 'frente' }).replace('<g ', '<g clip-path="inset(0 0 62% 0)" ') + '';
    s += `<path d="M0 392 Q200 376 420 388 T800 384 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 410, 500, 20, '#c79650');
    return s + P('josue', { x: 196, y: 470, h: 232, vista: 'costas', bracos: 'erguidos' }) + `<g>${multidao(rnd, 7, [330, 440, 560, 486], { hMin: 92, hMax: 112, vista: 'costas' })}</g>`;
  },
  // Exatamente 7 sacerdotes com buzina e a arca da aliança (4 carregadores)
  'js6-marcha'() {
    const rnd = criarAleatorio(632);
    let s = ceu('kb', '#6fcbf3', '#e4f8f4') + muralha(-10, 810, 158, 300, { torres: [90, 420, 750] }) + `<path d="M0 296 Q200 284 420 292 T800 288 V500 H0z" fill="#f0cb82"/><path d="M0 440 Q300 412 800 428" stroke="#fbe3ab" stroke-width="92" fill="none"/>` + grama(rnd, 310, 390, 12, '#c79650');
    s += arcaAlianca(118, 404, 0.86);
    for (const [x, y, i] of [[36, 446, 1], [204, 446, 3]]) s += pessoa({ x, y, h: 124, pele: PELES[i], tunica: '#fffaf0', manto: '#6fb6e0', cabeca: 'faixa', corCabeca: '#fff', vista: 'lado', bracos: [0.2, 2.2] });
    for (let i = 0; i < 7; i++) s += sacerdote(272 + i * 73, 452 + (i % 2) * 12, 136, i);
    return s;
  },
  // Exatamente 6 sóis (seis dias) e uma volta em redor da cidade
  'js6-seis'() {
    const rnd = criarAleatorio(633);
    let s = ceu('kc', '#6fcbf3', '#e4f8f4') + `<path d="M0 150 Q200 128 420 142 T800 136 V500 H0z" fill="#c3e394"/>`;
    for (let i = 0; i < 6; i++) s += solzinho(150 + i * 100, 62, 24);
    s += `<ellipse cx="400" cy="322" rx="346" ry="142" fill="none" stroke="#f3d594" stroke-width="58"/><ellipse cx="400" cy="322" rx="346" ry="142" fill="none" stroke="#dcb066" stroke-width="3" stroke-dasharray="14 12"/>`;
    s += `<ellipse cx="400" cy="330" rx="236" ry="84" fill="#b5864b"/><path d="M164 262 V326 A236 84 0 0 0 636 326 V262z" fill="#e8bd7c"/><ellipse cx="400" cy="262" rx="236" ry="84" fill="#fbe3ab"/>`;
    for (const [x, y, e] of [[290, 250, 0.8], [376, 232, 0.7], [470, 236, 0.75], [540, 262, 0.8], [330, 300, 0.95], [430, 292, 1], [508, 306, 0.9]]) s += `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-30" y="-34" width="60" height="38" fill="#fff0d0" stroke="#c48a48" stroke-width="3"/><rect x="-35" y="-41" width="70" height="11" rx="3" fill="#dd9a4c"/><rect x="-8" y="-18" width="16" height="22" fill="#9a5f2c"/></g>`;
    for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 - i / 24); const x = 400 + Math.cos(a) * 236, y = 262 + Math.sin(a) * 84; s += `<rect x="${x - 8}" y="${y - 13}" width="16" height="16" rx="2" fill="#f3cd8e"/>`; }
    for (let l = 0; l < 2; l++) s += `<path d="M170 ${292 + l * 22} A236 84 0 0 0 630 ${292 + l * 22}" stroke="#bb8743" stroke-width="2.4" fill="none" opacity=".6"/>`;
    s += `<g transform="translate(400 406)"><path d="M-22 6 V-20 Q-22 -38 0 -38 Q22 -38 22 -20 V6z" fill="#9a5f2c" stroke="#6b3f1a" stroke-width="3"/></g>`;
    // a fila do povo na estrada
    const fila = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (0.86 - i * 0.047); return [400 + Math.cos(a) * 346, 322 + Math.sin(a) * 142 + 10, i]; }).sort((p, q) => p[1] - q[1]);
    for (const [x, y, i] of fila) s += pessoa({ x, y, h: 62, pele: PELES[i % 6], tunica: i < 7 ? ['#fff0d0', '#f3d9a6', '#eccb93'][i % 3] : '#fffaf0', manto: i < 7 ? ['#c2553f', '#5d9b57', '#9a66b0', '#4f86b5'][i % 4] : '#6fb6e0', cabeca: 'faixa', corCabeca: '#fff6dc', vista: 'lado' });
    // o acampamento, fora da estrada
    s += tenda(62, 486, 0.6) + tenda(152, 498, 0.5, '#eec07c', '#4f86b5') + tenda(738, 486, 0.6, '#eec07c', '#5d9b57') + tenda(648, 498, 0.5);
    return s;
  },
  // Sétimo dia: o sol nasce, as buzinas tocam, Josué manda gritar
  'js6-setimo'() {
    const rnd = criarAleatorio(634);
    let s = ceu('kd', '#ffcf78', '#fff1cd') + sol(96, 196, 54, '#ffdf6a') + muralha(250, 810, 168, 352, { torres: [300, 560, 770] });
    s += `<path d="M420 172 l-14 40 l22 30 l-18 42M640 170 l16 36 l-20 34 l14 46M500 352 l-10 -40 l16 -30" stroke="#6b4422" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<path d="M0 346 Q200 330 420 342 T800 338 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 360, 500, 16, '#c79650');
    s += sacerdote(98, 438, 168, 0) + sacerdote(188, 452, 172, 1) + sacerdote(278, 440, 166, 3);
    for (const [x, y] of [[172, 250], [262, 262], [350, 254]]) s += `<path d="M${x} ${y} q12 -12 8 -28M${x + 16} ${y + 2} q20 -18 12 -44" stroke="#e0862f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += P('josue', { x: 440, y: 474, h: 232, bracos: 'erguidos', boca: 'aberta' });
    for (const [x, y, n, c, m] of [[562, 458, 0, '#fff0d0', '#5d9b57'], [650, 470, 3, '#f3d9a6', '#c2553f'], [738, 458, 4, '#fde6bd', '#9a66b0']]) s += pessoa({ x, y, h: 180, pele: PELES[n], tunica: c, manto: m, cabeca: n === 3 ? 'veu' : 'faixa', corCabeca: m, vista: 'frente', bracos: 'erguidos', boca: 'aberta' });
    return s;
  },
  // O muro caído; a casa da Raabe, com o cordão vermelho, continua de pé
  'js6-queda'() {
    const rnd = criarAleatorio(635);
    let s = ceu('ke', '#6fcbf3', '#e4f8f4') + `<path d="M0 250 Q200 232 420 244 T800 238 V400 H0z" fill="#c3e394"/>` + muralha(610, 810, 196, 350) + casaRaabe(704, 196, 0.86, { cordao: true, dentro: raabeNaJanela(false) });
    for (const [x, y, r] of [[60, 300, 54], [170, 286, 66], [300, 296, 60], [430, 284, 68], [548, 300, 56]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d9" opacity=".8"/>`;
    s += `<path d="M610 196 L586 232 L604 262 L572 300 L590 350 H640 V196z" fill="#e8bd7c" stroke="#bb8743" stroke-width="3"/>`;
    for (let i = 0; i < 46; i++) { const x = rnd.entre(-10, 590), y = rnd.entre(292, 366), a = rnd.entre(-35, 35), l = rnd.entre(34, 58); s += `<rect x="${-l / 2}" y="-14" width="${l}" height="27" rx="4" fill="${rnd.escolher(['#e8bd7c', '#d9a862', '#f3cd8e', '#c99650'])}" stroke="#a8763a" stroke-width="2.5" transform="translate(${x} ${y}) rotate(${a})"/>`; }
    for (const [x, y, a] of [[130, 176, 24], [250, 142, -18], [366, 188, 38], [470, 150, -30], [540, 216, 14]]) s += `<rect x="-24" y="-13" width="48" height="26" rx="4" fill="#f3cd8e" stroke="#a8763a" stroke-width="2.5" transform="translate(${x} ${y}) rotate(${a})"/>`;
    s += `<path d="M0 372 Q200 356 420 368 T800 362 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 384, 500, 16, '#c79650');
    s += sacerdote(90, 470, 168, 1) + sacerdote(646, 470, 166, 0, true);
    return s + pessoa({ x: 236, y: 476, h: 178, pele: PELES[0], tunica: '#fff0d0', manto: '#5d9b57', cabeca: 'faixa', corCabeca: '#5d9b57', bracos: 'erguidos', boca: 'aberta' }) + P('josue', { x: 366, y: 480, h: 214, bracos: 'erguidos', boca: 'aberta' }) + pessoa({ x: 498, y: 476, h: 174, pele: PELES[3], tunica: '#fde6bd', manto: '#9a66b0', cabeca: 'veu', corCabeca: '#c79bee', bracos: 'erguidos', boca: 'aberta' });
  },
  // Raabe, o pai, a mãe e 2 irmãos chegam com os 2 espias
  'js6-raabe'() {
    const rnd = criarAleatorio(636);
    let s = ceu('kf', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q200 232 420 252 T800 240 V500 H0z" fill="#c3e394"/>` + tenda(96, 330, 0.98) + tenda(262, 318, 0.74, '#eec07c', '#4f86b5') + tenda(704, 322, 0.84, '#f0c98a', '#5d9b57') + `<path d="M0 340 Q200 322 420 334 T800 328 V500 H0z" fill="#f0cb82"/>` + grama(rnd, 350, 500, 22, '#c79650');
    s += P('espia1', { x: 92, y: 462, h: 196, vista: 'lado', bracos: [0.2, 1.2] }) + P('espia2', { x: 740, y: 466, h: 200, vista: 'lado', espelhar: true });
    s += pessoa({ x: 396, y: 452, h: 194, pele: '#b17449', tunica: '#f3d9a6', manto: '#4f86b5', cabeca: 'cabelo', cabelo: '#d9d4ca', barba: '#e6e1d8' }) + pessoa({ x: 484, y: 452, h: 180, pele: '#c98e62', tunica: '#fff0d0', manto: '#9a66b0', cabeca: 'veu', corCabeca: '#c79bee' });
    s += pessoa({ x: 574, y: 466, h: 168, pele: '#c98e62', tunica: '#ffe0a0', manto: '#5d9b57', cabeca: 'cabelo', cabelo: '#2b211c', bracos: [0.3, 2.5] }) + pessoa({ x: 650, y: 470, h: 150, pele: '#b17449', tunica: '#c8e6a0', manto: '#d1853f', cabeca: 'cabelo', cabelo: '#3a281c' });
    return s + P('raabe', { x: 270, y: 470, h: 206, bracos: [0.5, 0.5] }) + `<path d="M222 372 q-18 20 -4 44 q10 18 -4 34M224 372 q4 24 -8 40" stroke="#e02b3c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  },
});

// ---------- Eliseu e o exército de fogo (2 Reis 6:8-23) ----------
/** Cidade no alto do morro (y = base do morro). */
export function cidadeNoMorro(x, y, s = 1, cor = '#e8bd7c') {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-210 0 Q-150 -96 -70 -112 H70 Q150 -96 210 0z" fill="#b4dc86"/><path d="M-210 0 Q-150 -96 -70 -112 H-20 Q-110 -80 -120 0z" fill="#8ed267" opacity=".7"/>`;
  g += `<rect x="-104" y="-160" width="208" height="58" fill="${cor}"/>`;
  for (let i = 0; i < 7; i++) g += `<rect x="${-104 + i * 32}" y="-172" width="18" height="14" rx="2" fill="${cor}"/>`;
  g += `<rect x="-70" y="-206" width="44" height="48" fill="#fbe3b2" stroke="#c48a48" stroke-width="3"/><rect x="-16" y="-226" width="40" height="68" fill="#fff0d0" stroke="#c48a48" stroke-width="3"/><rect x="34" y="-198" width="48" height="40" fill="#fbe3b2" stroke="#c48a48" stroke-width="3"/><path d="M-58 -190h10v12h-10zM-2 -210h10v14h-10zM50 -184h10v12h-10z" fill="#8a5320"/>`;
  return g + `<path d="M-22 -102 V-128 Q-22 -146 0 -146 Q22 -146 22 -128 V-102z" fill="#9a5f2c" stroke="#6b3f1a" stroke-width="3"/><path d="M-104 -140h208M-104 -122h82M22 -122h82" stroke="#bb8743" stroke-width="2.4" opacity=".6"/></g>`;
}
/** Parapeito do terraço, em primeiro plano. */
const terraco = (y = 360) => `<path d="M0 ${y}H800V500H0z" fill="#d9a866"/><path d="M0 ${y}H800V${y + 30}H0z" fill="#f0cb92"/><path d="M0 ${y + 2}H800" stroke="#fbe6c0" stroke-width="6"/><path d="M0 ${y + 32}H800" stroke="#a8763a" stroke-width="4"/><path d="M0 ${y + 76}H800M0 ${y + 112}H800" stroke="#c48f4e" stroke-width="3" opacity=".7"/>`;

Object.assign(CENAS, {
  // Eliseu aponta; o rei de Israel para; exatamente 4 elmos atrás da pedra
  'rs6-aviso'() {
    const rnd = criarAleatorio(641);
    let s = ceu('ea', '#6fcbf3', '#e4f8f4') + `<path d="M0 250 L130 150 L290 250z" fill="#d5a869"/><path d="M520 250 L690 126 L820 250z" fill="#e0b073"/><path d="M0 246 Q200 226 420 240 T800 234 V500 H0z" fill="#c3e394"/><path d="M0 412 Q260 356 460 384 T800 350" stroke="#fbe3ab" stroke-width="66" fill="none"/>` + grama(rnd, 262, 500, 40, '#8dbb5a');
    for (const [x, y, i] of [[572, 322, 0], [622, 314, 1], [676, 314, 3], [728, 322, 4]]) s += soldado({ x, y, h: 128, i, vista: 'frente', escudo: false });
    s += `<path d="M524 340 Q528 262 586 264 Q612 226 664 244 Q728 226 752 270 Q800 280 796 346 Q660 372 524 340z" fill="#a9a29a"/><path d="M548 300 Q566 276 596 280M640 262 Q664 250 690 262M736 290 Q760 290 772 310" stroke="#d3cdc4" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    s += pessoa({ x: 470, y: 470, h: 190, pele: '#8f5a36', tunica: '#fde6bd', manto: '#5d9b57', cabeca: 'faixa', corCabeca: '#5d9b57', vista: 'lado', espelhar: true, bracos: [0.2, 0.7] });
    return s + P('eliseu', { x: 132, y: 466, h: 216, vista: 'lado', bracos: [0.2, 1.7] }) + `<path d="M84 262V468" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/>` + rei('reiIsrael', { x: 348, y: 474, h: 216, vista: 'lado', espelhar: true, bracos: [0.25, 1.1], boca: 'admirada' });
  },
  // De manhã: o ajudante assustado vê soldados, cavalos e 2 carros em volta da cidade
  'rs6-cerco'() {
    const rnd = criarAleatorio(642);
    let s = ceu('eb', '#ffcf78', '#fff1cd') + sol(664, 150, 40, '#ffdf6a') + `<path d="M0 236 Q160 176 330 210 T640 196 T800 210 V500 H0z" fill="#c3e394"/><path d="M0 276 Q220 250 430 268 T800 262 V400 H0z" fill="#f0cb82"/>`;
    for (let i = 0; i < 13; i++) s += soldado({ x: 22 + i * 62 + rnd.entre(-5, 5), y: 276 + (i % 2) * 10, h: 74, i, escudo: i % 2 === 0, espelhar: i < 6 });
    s += carro(486, 342, 0.9) + cavalo(576, 342, 0.86, { cor: '#9a6238' }) + carro(690, 352, 0.9) + cavalo(780, 352, 0.86, { cor: '#6a4a3a' });
    for (let i = 0; i < 4; i++) s += soldado({ x: 52 + i * 66, y: 350, h: 96, i: i + 2 });
    s += terraco(366) + pessoa({ ...GENTE.ajudante, x: 316, y: 486, h: 232, vista: 'frente', boca: 'susto', bracos: [2.55, 2.55] });
    return s;
  },
  // Eliseu ora com calma ao lado do ajudante
  'rs6-oracao'() {
    const rnd = criarAleatorio(643);
    let s = ceu('ec', '#ffcf78', '#fff1cd') + `<path d="M0 236 Q160 176 330 210 T640 196 T800 210 V500 H0z" fill="#c3e394"/><path d="M0 276 Q220 250 430 268 T800 262 V400 H0z" fill="#f0cb82"/>`;
    for (let i = 0; i < 13; i++) s += soldado({ x: 22 + i * 62 + rnd.entre(-5, 5), y: 286 + (i % 2) * 10, h: 74, i, escudo: i % 2 === 0, espelhar: i < 6 });
    s += brilho('eo', 330, 250, 220, '#fff6cf', 0.9) + terraco(352);
    s += P('eliseu', { x: 330, y: 484, h: 240, olhos: 'fechados', bracos: 'erguidos' });
    return s + pessoa({ ...GENTE.ajudante, x: 500, y: 488, h: 212, vista: 'lado', espelhar: true, boca: 'triste', bracos: [0.2, 0.5] });
  },
  // O monte cheio de cavalos e carros de fogo
  'rs6-fogo'() {
    let s = `<defs><linearGradient id="ceufogo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a8a"/><stop offset=".55" stop-color="#e8764a"/><stop offset="1" stop-color="#ffcf78"/></linearGradient></defs><rect width="800" height="500" fill="url(#ceufogo)"/>`;
    s += brilho('mf', 400, 220, 420, '#ffc65a', 0.85) + `<path d="M0 420 L110 250 L250 150 L400 92 L560 150 L690 246 L800 410 V500 H0z" fill="#8a4a3a"/><path d="M400 92 L560 150 L690 246 L800 410 V500 H520 Q560 260 400 92z" fill="#5f2f3a" opacity=".45"/>`;
    for (const [x, y, e, m] of [[316, 196, 0.56, 0], [520, 198, 0.56, 1], [196, 286, 0.72, 0], [640, 288, 0.72, 1], [110, 392, 0.86, 0], [716, 394, 0.86, 1]]) { const d = m ? -1 : 1; s += carro(x - d * 52 * e, y, e, { fogo: true, espelhar: !!m }) + cavalo(x + d * 46 * e, y, e, { fogo: true, espelhar: !!m }); }
    for (const [x, y, e] of [[402, 138, 1.5], [396, 208, 1.3], [424, 264, 1.4]]) s += chama(x, y, e);
    s += `<path d="M0 436 Q200 408 400 420 T800 430 V500 H0z" fill="#d9a866"/><path d="M0 438 Q200 410 400 422 T800 432" stroke="#fbe6c0" stroke-width="6" fill="none"/>`;
    return s + P('eliseu', { x: 356, y: 492, h: 206, vista: 'costas', bracos: [0.3, 2.2] }) + pessoa({ ...GENTE.ajudante, x: 470, y: 494, h: 188, vista: 'costas', bracos: 'erguidos' });
  },
  // Eliseu na frente e exatamente 5 soldados de olhos fechados, a caminho de Samaria
  'rs6-caminho'() {
    const rnd = criarAleatorio(645);
    let s = ceu('ee', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q200 236 420 252 T800 244 V500 H0z" fill="#c3e394"/>` + cidadeNoMorro(652, 300, 1) + `<path d="M0 452 Q300 400 520 400 Q640 396 656 300" stroke="#fbe3ab" stroke-width="58" fill="none"/>` + grama(rnd, 300, 500, 40, '#8dbb5a');
    for (let i = 0; i < 5; i++) s += soldado({ x: 64 + i * 88, y: 466 - i * 5, h: 176, i, lanca: false, escudo: false, olhos: 'fechados', bracos: [0.2, 1.42] });
    return s + P('eliseu', { x: 546, y: 450, h: 204, vista: 'lado', bracos: [0.5, 1.7] }) + `<path d="M622 270V446" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/>`;
  },
  // Banquete: exatamente 6 pães na mesa, 4 soldados, o rei e Eliseu
  'rs6-banquete'() {
    let s = palacio({ parede: '#fbe8c2', faixa: '#4f9a5a', colunas: [56, 744] });
    for (const [x, i] of [[222, 0], [326, 2], [430, 1], [534, 3]]) s += pessoa({ x, y: 420, h: 196, pele: PELES[i], tunica: '#b5563a', manto: '#d9a93f', cabeca: 'cabelo', cabelo: '#2b211c', bracos: i % 2 ? [0.3, 0.6] : [0.5, 0.3], boca: i % 2 ? 'aberta' : 'sorriso' });
    s += P('eliseu', { x: 112, y: 462, h: 212, vista: 'lado', bracos: [0.2, 1.2] }) + rei('reiIsrael', { x: 672, y: 462, h: 216, vista: 'lado', espelhar: true, bracos: [0.2, 1.1] });
    s += `<path d="M168 352 H590 L612 398 H146z" fill="#fffdf6"/><path d="M146 398 H612 V424 H146z" fill="#f0e6d2"/><path d="M146 398 H612" stroke="#e0d2b4" stroke-width="3"/><path d="M178 424V486M580 424V486" stroke="#8a5320" stroke-width="16" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) s += pao(206 + i * 62, 380, 0.92);
    return s + `<g>${vasilha(182, 366, 0.72, 'botija')}${vasilha(582, 366, 0.72, 'botija')}</g>`;
  },
});

// ---------- Isaías vê a glória de Deus (Isaías 6) ----------
/** Templo por dentro: colunas douradas, trono alto só de luz (ninguém é desenhado) e a barra do manto enchendo o chão. */
function templo({ trono: comTrono = true, manto = true, treme = false, escuro = false } = {}) {
  let s = `<defs><linearGradient id="tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${escuro ? '#4a3f8f' : '#5a4fb0'}"/><stop offset="1" stop-color="${escuro ? '#9a78b8' : '#f0b8a0'}"/></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#c77fd6"/><stop offset="1" stop-color="#7a3fa8"/></linearGradient></defs><rect width="800" height="500" fill="url(#tp)"/>`;
  s += `<path d="M0 404H800V500H0z" fill="#d9a05a"/><path d="M0 404H800" stroke="#ffd98f" stroke-width="5"/>`;
  for (const x of [52, 168, 632, 748]) s += `<g${treme ? ` transform="rotate(${x < 400 ? -2.2 : 2.2} ${x} 410)"` : ''}>${coluna(x, 34, 410, 50, '#ffe3a3')}</g>`;
  if (comTrono) {
    s += brilho('gl', 400, 132, 330, '#fff8d8', 1);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.1; s += `<path d="M${(400 + Math.cos(a) * 92).toFixed(1)} ${(128 + Math.sin(a) * 92).toFixed(1)} L${(400 + Math.cos(a) * 300).toFixed(1)} ${(128 + Math.sin(a) * 300).toFixed(1)}" stroke="#fff6cf" stroke-width="12" stroke-linecap="round" opacity=".28"/>`; }
    s += `<path d="M338 210 V72 Q338 26 400 18 Q462 26 462 72 V210z" fill="#fff3c0" stroke="#f0c14a" stroke-width="6"/><path d="M316 226 V150 h22 v76zM462 226 V150 h22 v76z" fill="#ffe48a" stroke="#f0c14a" stroke-width="5"/>` + brilho('gt', 400, 128, 128, '#ffffff', 1);
    s += `<path d="M300 226H500V252H300zM276 252H524V280H276zM250 280H550V310H250z" fill="#ffe9b0" stroke="#f0c14a" stroke-width="4"/>`;
  }
  if (manto) s += `<path d="M352 206 Q400 232 448 206 Q470 268 540 318 Q640 378 800 398 V500 H0 V398 Q160 378 260 318 Q330 268 352 206z" fill="url(#mt)"/><path d="M372 230 Q330 320 170 440M400 236 Q396 340 330 486M428 230 Q470 320 630 440M414 236 Q430 350 480 486" stroke="#fff3d8" stroke-width="5" fill="none" opacity=".35"/><path d="M0 470 Q100 452 200 470 T400 470 T600 470 T800 470" stroke="#ffd257" stroke-width="12" fill="none"/><path d="M0 488 Q100 470 200 488 T400 488 T600 488 T800 488" stroke="#ffe9a8" stroke-width="5" fill="none"/>`;
  return s;
}
/** Serafim com exatamente 6 asas: 2 abertas para voar, 2 sobre o rosto e 2 sobre os pés (Isaías 6:2). */
function serafim(x, y, s = 1, { brasa = false, espelhar = false } = {}) {
  const pena = (d, c = '#fff8e6') => `<path d="${d}" fill="${c}" stroke="#f0a84a" stroke-width="3.5" stroke-linejoin="round"/>`;
  const risco = d => `<path d="${d}" stroke="#f6c98a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  let g = `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><circle r="118" fill="#ffd98a" opacity=".3"/><circle r="84" fill="#fff0b8" opacity=".4"/>`;
  // duas asas abertas
  for (const l of [-1, 1]) g += `<g transform="scale(${l} 1)">${pena('M12 -16 Q62 -92 148 -84 Q140 -58 122 -46 Q128 -28 104 -18 Q100 0 74 4 Q44 14 12 8z', '#ffeec2')}${risco('M36 -18 Q82 -58 128 -66M36 -4 Q76 -30 108 -34M34 4 Q62 -8 84 -8')}</g>`;
  // túnica e mãos
  g += `<path d="M-26 -22 Q-34 40 -44 92 Q0 108 44 92 Q34 40 26 -22 Q0 -34 -26 -22z" fill="#ffb24a"/><path d="M8 -24 Q14 40 18 99 Q34 97 44 92 Q34 40 26 -22z" fill="#e0862f" opacity=".3"/>`;
  g += `<circle cy="-46" r="24" fill="#f2c79a"/><path d="M-24 -44 Q-30 -76 0 -74 Q30 -76 24 -44 Q14 -60 0 -60 Q-14 -60 -24 -44z" fill="#ffcf5a"/>`;
  // duas asas sobre o rosto
  for (const l of [-1, 1]) g += `<g transform="scale(${l} 1)">${pena('M30 -10 Q46 -44 30 -78 Q8 -74 1 -50 Q-1 -30 4 -22 Q16 -12 30 -10z')}${risco('M26 -22 Q32 -46 22 -66M17 -24 Q20 -44 12 -58')}</g>`;
  // duas asas sobre os pés
  for (const l of [-1, 1]) g += `<g transform="scale(${l} 1)">${pena('M26 44 Q52 66 46 108 Q36 128 20 132 Q2 124 1 96 Q4 62 26 44z')}${risco('M28 60 Q36 84 28 112M17 70 Q20 92 15 116')}</g>`;
  if (brasa) g += `<path d="M24 -2 L74 20" stroke="#ffb24a" stroke-width="15" stroke-linecap="round"/><circle cx="78" cy="22" r="8" fill="#f2c79a"/><path d="M78 18 L146 34M78 26 L146 42" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/><circle cx="152" cy="38" r="24" fill="#ffb84a" opacity=".4"/><path d="M140 30 l14 -6 l12 9 l-3 14 l-15 5 l-10 -9z" fill="#ff5a2a" stroke="#ffd257" stroke-width="3" stroke-linejoin="round"/>`;
  return g + '</g>';
}
function altar(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="74" ry="9" fill="rgba(40,20,40,.3)"/><path d="M-58 0 V-84 H58 V0z" fill="#f2b632" stroke="#b87a14" stroke-width="4"/><path d="M-68 -84 L-74 -108 L-50 -96 H50 L74 -108 L68 -84z" fill="#ffd257" stroke="#b87a14" stroke-width="4" stroke-linejoin="round"/><path d="M-40 -66H40V-18H-40z" fill="none" stroke="#b87a14" stroke-width="4"/>${chama(-26, -92, 1.7)}${chama(0, -94, 2.2)}${chama(26, -92, 1.7)}<path d="M-34 -94 h68" stroke="#ff5a2a" stroke-width="9" stroke-linecap="round"/></g>`;
}
const nuvemFumo = (x, y, r, o = 0.7, cor = '#efe6f6') => `<g fill="${cor}" opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + r * 0.9}" cy="${y + r * 0.2}" r="${r * 0.8}"/><circle cx="${x - r * 0.9}" cy="${y + r * 0.25}" r="${r * 0.75}"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.6}" r="${r * 0.7}"/></g>`;

Object.assign(CENAS, {
  // O trono alto, só de luz; a barra do manto enche o templo; Isaías pequeno
  'is6-trono'() {
    return templo() + ajoelhado('isaias', { x: 166, y: 470, h: 176, bracos: 'erguidos', olhos: 'abertos', boca: 'aberta' });
  },
  // O serafim do meio tem exatamente 6 asas bem separadas
  'is6-serafins'() {
    let s = templo({ trono: false, manto: false }) + brilho('sg', 400, 40, 420, '#fff8d8', 1) + `<path d="M0 420 Q200 396 400 408 T800 414 V500 H0z" fill="url(#mt)"/><path d="M0 470 Q100 452 200 470 T400 470 T600 470 T800 470" stroke="#ffd257" stroke-width="12" fill="none"/>`;
    return s + serafim(140, 168, 0.72) + serafim(660, 168, 0.72) + serafim(400, 232, 1.42);
  },
  // Fumaça, colunas tremendo e Isaías com medo
  'is6-fumaca'() {
    let s = templo({ treme: true, escuro: true });
    for (const [x, y, r, o] of [[90, 330, 66, 0.55], [260, 372, 54, 0.5], [700, 318, 72, 0.55], [560, 378, 58, 0.5], [60, 150, 48, 0.4], [736, 130, 52, 0.4], [250, 96, 40, 0.3], [560, 90, 40, 0.3]]) s += nuvemFumo(x, y, r, o);
    for (const x of [108, 222, 578, 692]) s += `<path d="M${x} 92 q7 9 0 18 q-7 9 0 18M${x} 250 q7 9 0 18 q-7 9 0 18" stroke="#fff3c0" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return s + ajoelhado('isaias', { x: 396, y: 476, h: 230, bracos: 'rosto', olhos: 'abertos', boca: 'susto' }) + nuvemFumo(150, 480, 46, 0.45) + nuvemFumo(650, 486, 50, 0.45);
  },
  // O serafim traz a brasa do altar até Isaías
  'is6-brasa'() {
    let s = templo({ trono: false, manto: false }) + brilho('bg', 300, 60, 380, '#fff8d8', 0.9);
    s += altar(104, 444, 1.1) + serafim(332, 218, 1.18, { brasa: true });
    return s + ajoelhado('isaias', { x: 604, y: 474, h: 292, espelhar: true, bracos: 'frente', olhos: 'fechados' });
  },
  // Isaías de pé, mão erguida, pronto para ir; a porta aberta mostra a cidade
  'is6-envio'() {
    let s = templo({ trono: false, manto: false }) + brilho('eg', 300, 20, 420, '#fff8d8', 1) + `<path d="M0 0 L150 0 L430 420 L120 420z" fill="#fff8d8" opacity=".5"/>`;
    s += `<path d="M462 404 V176 Q462 92 556 92 Q650 92 650 176 V404z" fill="#8fdcf5" stroke="#f0c14a" stroke-width="12"/><path d="M468 318 Q556 282 644 306 V400 H468z" fill="#b4dc86"/><g transform="translate(556 352) scale(.4)">${cidadeNoMorro(0, 0, 1)}</g><path d="M540 404 Q556 372 556 348" stroke="#fbe3ab" stroke-width="16" fill="none"/>`;
    return s + P('isaias', { x: 282, y: 470, h: 262, bracos: [0.25, 2.75], boca: 'aberta' });
  },
});

// ---------- Jesus cura um cego de nascença (João 9) ----------
export const discipulo = (x, y, h, i, extras = {}) => pessoa({ x, y, h, pele: PELES[(i * 2 + 1) % 6], tunica: ['#fde6bd', '#eccb93', '#fff0d0'][i % 3], manto: ['#5d9b57', '#9a66b0', '#d1853f'][i % 3], cabeca: 'faixa', corCabeca: ['#5d9b57', '#9a66b0', '#d1853f'][i % 3], vista: 'lado', barba: i % 2 ? '#3b2a22' : null, ...extras });
export const rua = (rnd, id, y = 300) => ceu(id, '#6fcbf3', '#e4f8f4') + predios(rnd, y, '#fbdfa6') + `<path d="M0 ${y} H800 V500 H0z" fill="#f0cb82"/><path d="M0 ${y + 2}H800" stroke="#dcb066" stroke-width="5"/><path d="M0 ${y + 62}H800M0 ${y + 128}H800M90 ${y + 4}L40 ${y + 62}M260 ${y + 4}L240 ${y + 62}M430 ${y + 4}L440 ${y + 62}M600 ${y + 4}L640 ${y + 62}M170 ${y + 62}L110 ${y + 128}M350 ${y + 62}L340 ${y + 128}M540 ${y + 62}L570 ${y + 128}M720 ${y + 62}L790 ${y + 128}" stroke="#dcb066" stroke-width="3" opacity=".7"/>`;
export const bastao = (x, y0, y1, dx = 0) => `<path d="M${x} ${y0}L${x + dx} ${y1}" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/>`;
/** Barro sobre os olhos (boneco de frente). */
const barro = ({ cx, cy, r }) => [-1, 1].map(l => `<ellipse cx="${cx + l * r * 0.38}" cy="${cy + r * 0.04}" rx="${r * 0.3}" ry="${r * 0.24}" fill="#8a5a34"/><ellipse cx="${cx + l * r * 0.34}" cy="${cy - r * 0.03}" rx="${r * 0.12}" ry="${r * 0.08}" fill="#b07a4c"/>`).join('');

Object.assign(CENAS, {
  // O homem sentado à beira do caminho, de olhos fechados; Jesus (de costas) e exatamente 3 discípulos
  'jo9-caminho'() {
    const rnd = criarAleatorio(651);
    let s = rua(rnd, 'ca');
    s += P('cego', { x: 600, y: 452, h: 214, sentado: true, olhos: 'fechados', bracos: 'oferecer' }) + bastao(706, 330, 458, -16) + `<path d="M500 446h44q-4 20 -22 20t-22 -20z" fill="#b5622a" stroke="#8a4a1c" stroke-width="3"/>`;
    s += discipulo(84, 456, 192, 0) + discipulo(168, 464, 198, 1, { bracos: [0.2, 1.4] }) + discipulo(252, 458, 190, 2);
    return s + P('jesus', { x: 372, y: 472, h: 224, vista: 'costas', bracos: [0.2, 1.25] });
  },
  // Jesus (de costas) passa o barro nos olhos do homem
  'jo9-barro'() {
    const rnd = criarAleatorio(652), p = { x: 492, y: 482, h: 290 };
    let s = rua(rnd, 'cb', 260) + P('cego', { ...p, olhos: 'fechados', bracos: 'baixo' }) + barro(cabecaEm(p));
    s += `<path d="M96 470 Q120 428 168 440 Q214 436 226 470z" fill="#8a5a34"/><path d="M120 454 Q146 440 176 448" stroke="#b07a4c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return s + P('jesus', { x: 314, y: 490, h: 300, vista: 'costas', bracos: [0.2, 2.02] });
  },
  // O tanque de Siloé: o homem lava os olhos e vê
  'jo9-siloe'() {
    const rnd = criarAleatorio(653);
    let s = ceu('cc', '#6fcbf3', '#e4f8f4') + predios(rnd, 190, '#fbdfa6') + `<path d="M0 186H800V300H0z" fill="#f3d594"/>`;
    for (const x of [60, 220, 380, 540, 700]) s += coluna(x, 96, 292, 34);
    s += `<rect y="78" width="800" height="26" fill="#ffd98f"/><path d="M0 104H800" stroke="#d9a659" stroke-width="5"/><path d="M0 286 H800 V316 H0z" fill="#fbe3ab"/><path d="M0 312 H800 V340 H0z" fill="#ecc985"/><path d="M0 336 H800 V500 H0z" fill="#3fbfe0"/><path d="M0 340 H800" stroke="#c4f2fa" stroke-width="7"/>`;
    for (const [x, y, l] of [[60, 384, 90], [610, 376, 120], [180, 448, 110], [540, 462, 130], [700, 430, 70], [40, 478, 70]]) s += `<path d="M${x} ${y} q${l / 4} -10 ${l / 2} 0 t${l / 2} 0" stroke="#c4f2fa" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="392" cy="452" rx="128" ry="24" fill="#8fe0f2"/>` + brilho('sl', 392, 250, 190, '#fff6cf', 0.85) + P('cego', { x: 392, y: 476, h: 262, bracos: [2.3, 2.3], boca: 'aberta' }) + `<path d="M286 458 Q392 438 498 458 L504 500 H280z" fill="#3fbfe0"/><path d="M286 458 Q392 438 498 458" stroke="#c4f2fa" stroke-width="6" fill="none"/>`;
    for (const [x, y] of [[300, 236], [326, 200], [470, 204], [492, 244], [284, 290], [508, 296], [352, 176], [440, 178]]) s += `<path d="M${x} ${y} q-9 13 0 19 q9 -6 0 -19z" fill="#5fcdf0" stroke="#fff" stroke-width="2"/>`;
    return s;
  },
  // O homem conta o que aconteceu; exatamente 4 vizinhos admirados
  'jo9-vizinhos'() {
    const rnd = criarAleatorio(654);
    let s = rua(rnd, 'cd');
    s += pessoa({ x: 104, y: 458, h: 196, pele: '#8f5a36', tunica: '#fde6bd', manto: '#9a66b0', cabeca: 'veu', corCabeca: '#c79bee', vista: 'lado', boca: 'admirada' }) + pessoa({ x: 210, y: 468, h: 208, pele: '#c98e62', tunica: '#eccb93', manto: '#5d9b57', cabeca: 'faixa', corCabeca: '#5d9b57', vista: 'lado', boca: 'admirada', bracos: [0.2, 1.3] });
    s += pessoa({ x: 590, y: 468, h: 206, pele: '#b17449', tunica: '#fff0d0', manto: '#4f86b5', cabeca: 'faixa', corCabeca: '#4f86b5', vista: 'lado', espelhar: true, boca: 'admirada', bracos: [0.2, 1.2] }) + pessoa({ x: 698, y: 458, h: 192, pele: '#d39b6f', tunica: '#f3d9a6', manto: '#c2553f', cabeca: 'veu', corCabeca: '#e98f7a', vista: 'lado', espelhar: true, boca: 'admirada' });
    return s + P('cego', { x: 398, y: 476, h: 232, bracos: [1.1, 2.3], boca: 'aberta' });
  },
  // O homem entre o pai e a mãe; 2 homens fazem perguntas
  'jo9-pais'() {
    let s = `<rect width="800" height="500" fill="#f8dfb0"/><path d="M0 392H800V500H0z" fill="#d99f5c"/><path d="M0 392H800" stroke="#b47a3c" stroke-width="5"/>`;
    for (const x of [60, 740]) s += coluna(x, 40, 398, 44);
    s += `<path d="M330 300 V160 Q330 104 400 104 Q470 104 470 160 V300z" fill="#8fdcf5" stroke="#c48a48" stroke-width="9"/><path d="M334 268 Q400 244 466 260 V296 H334z" fill="#b4dc86"/>`;
    s += pessoa({ x: 138, y: 462, h: 214, pele: '#b17449', tunica: '#fffaf0', manto: '#3a6fa8', cabeca: 'veu', corCabeca: '#3a6fa8', barba: '#4a3a32', vista: 'lado', bracos: [0.2, 1.2] }) + pessoa({ x: 240, y: 468, h: 208, pele: '#c98e62', tunica: '#fffaf0', manto: '#6a4a8a', cabeca: 'veu', corCabeca: '#6a4a8a', barba: '#8f857a', vista: 'lado' });
    s += pessoa({ x: 420, y: 462, h: 196, pele: '#c08552', tunica: '#fde6bd', manto: '#9a66b0', cabeca: 'veu', corCabeca: '#c79bee' }) + P('cego', { x: 520, y: 470, h: 222, bracos: [0.3, 2.3] });
    return s + pessoa({ x: 632, y: 464, h: 208, pele: '#b17449', tunica: '#f3d9a6', manto: '#5d9b57', cabeca: 'cabelo', cabelo: '#d9d4ca', barba: '#e6e1d8' });
  },
  // O homem de joelhos diante de Jesus (de lado, sem rosto detalhado), vendo e alegre
  'jo9-cre'() {
    const rnd = criarAleatorio(656);
    let s = ceu('cf', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q200 232 420 252 T800 240 V500 H0z" fill="#8ed267"/>` + grama(rnd, 280, 500, 50, '#58ac48') + arvore(96, 340, 1.5, '#f2c230') + arvore(724, 330, 1.3, '#e9774f') + brilho('cj', 470, 250, 230, '#fff6cf', 0.9);
    for (const x of [60, 150, 250, 640, 716, 772]) s += lirio(x, 480 - (x % 3) * 6, 1.3);
    s += ajoelhado('cego', { x: 286, y: 470, h: 272, bracos: 'erguidos', olhos: 'abertos', boca: 'aberta' });
    return s + P('jesus', { x: 496, y: 474, h: 264, vista: 'lado', espelhar: true, bracos: [0.3, 1.1] });
  },
});
