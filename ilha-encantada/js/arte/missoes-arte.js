// Arte das missões de coragem e bondade: gente da ilha, cenários vistos de lado e objetos.
// Medidas: o chão é y = 0 (para cima é negativo); uma criança tem uns 130 de altura.
import { desenharPersonagem, PERSONAGENS, desenharBorboleta } from './personagem.js';
import { desenharSprite } from './objetos.js';
import { tom } from './paleta.js';

export const E = 1.7;                      // tamanho dos bonecos nas cenas
const TAU = Math.PI * 2;
/** Número "sorteado" sempre igual para o mesmo k: o cenário não muda de um quadro para o outro. */
const acaso = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ---------- Gente ----------
const G = (pele, cabelo, corCabelo, roupa, corRoupa, corCalca = 0, acessorio = 'nenhum', extra = {}) => ({ pele, cabelo, corCabelo, roupa, corRoupa, corCalca, acessorio, ...extra });
export const GENTE = {
  nina: { ap: G(2, 'trancas', 0, 'vestido', 5, 0, 'laco') },
  caio: { ap: G(4, 'crespo', 0, 'camiseta', 1, 0) },
  duda: { ap: G(0, 'rabo', 3, 'macacao', 2, 0) },
  tito: { ap: G(1, 'curto', 4, 'camiseta', 3, 1, 'bone') },
  malu: { ap: G(5, 'cacheado', 0, 'vestido', 1, 0) },
  rafa: { ap: G(3, 'curto', 0, 'macacao', 0, 0) },
  bel: { ap: G(1, 'rabo', 1, 'vestido', 4, 0, 'laco'), e: 0.76 },     // pequenos, de uns 3 anos
  gui: { ap: G(3, 'cacheado', 2, 'camiseta', 2, 1), e: 0.76 },
  bruno: { ap: G(0, 'curto', 2, 'camiseta', 6, 2), e: 1.08 },           // aprende a pedir desculpa
  teo: { ap: G(2, 'curto', 0, 'camiseta', 4, 0, 'oculos'), rodas: true },   // usa cadeira de rodas
  ...Object.fromEntries(Object.entries(PERSONAGENS).map(([k, v]) => [k, { ap: v.aparencia, adulto: true }])),
};
GENTE['lia-bebe'] = { ap: PERSONAGENS.lia.aparencia, adulto: true, barriga: true };
/** A criança que joga aparece com a própria aparência. */
export function definirHeroi(aparencia) { GENTE.heroi = { ap: { ...aparencia, mochila: null } }; }
definirHeroi(G(2, 'curto', 1, 'camiseta', 0, 0));

// ---------- Figuras do banco (os mesmos desenhos dos cartões) dentro da tela ----------
const telas = new Map();
function pintarNo(c, no, heranca) {
  const at = k => no.getAttribute(k);
  const h = { ...heranca };
  for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule']) if (at(k) !== null) h[k] = at(k);
  c.save();
  if (at('opacity') !== null) c.globalAlpha *= Number(at('opacity'));
  const tr = no.transform && no.transform.baseVal && no.transform.baseVal.consolidate();
  if (tr) { const m = tr.matrix; c.transform(m.a, m.b, m.c, m.d, m.e, m.f); }
  const n = k => Number(at(k) || 0), tag = no.tagName.toLowerCase();
  let p = null;
  if (tag === 'path') p = new Path2D(at('d'));
  else if (tag === 'circle') { p = new Path2D(); p.arc(n('cx'), n('cy'), n('r'), 0, TAU); }
  else if (tag === 'ellipse') { p = new Path2D(); p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, TAU); }
  else if (tag === 'rect') { p = new Path2D(); p.roundRect(n('x'), n('y'), n('width'), n('height'), Math.min(n('rx') || n('ry'), n('width') / 2, n('height') / 2)); }
  if (p) {
    const cor = v => (v && v.startsWith('url(') ? '#f2c230' : v);
    if (h.fill !== 'none') { c.fillStyle = cor(h.fill) || '#000'; c.fill(p, h['fill-rule'] || 'nonzero'); }
    if (h.stroke && h.stroke !== 'none') { c.strokeStyle = cor(h.stroke); c.lineWidth = Number(h['stroke-width'] || 1); c.lineCap = h['stroke-linecap'] || 'butt'; c.lineJoin = h['stroke-linejoin'] || 'miter'; c.stroke(p); }
  }
  if (!['defs', 'lineargradient', 'clippath'].includes(tag)) for (const f of no.children) pintarNo(c, f, h);
  c.restore();
}
function telaDaFigura(k) {
  if (telas.has(k)) return telas.get(k);
  const s = document.getElementById('s-' + k);
  if (!s) return null;
  const vb = s.viewBox.baseVal, t = document.createElement('canvas'), L = 200;
  t.width = t.height = L;
  const c = t.getContext('2d');
  c.scale(L / vb.width, L / vb.height); c.translate(-vb.x, -vb.y);
  pintarNo(c, s, {});
  telas.set(k, t);
  return t;
}
/** Objetos que só existem aqui (não estão no banco de figuras). */
export const soNaTela = k => k in DESENHADAS;
/** Figura do banco com o centro em (x, y). */
export function figura(c, k, x, y, tam, giro = 0) {
  if (DESENHADAS[k]) { c.save(); c.translate(x, y); c.rotate(giro); c.scale(tam / 100, tam / 100); DESENHADAS[k](c); c.restore(); return; }
  const t = telaDaFigura(k);
  if (!t) return;
  c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.drawImage(t, -tam / 2, -tam / 2, tam, tam); c.restore();
}

// ---------- Pincéis ----------
const pinta = (c, cor, f) => { c.fillStyle = cor; c.beginPath(); f(c); c.fill(); };
const risca = (c, cor, larg, f) => { c.strokeStyle = cor; c.lineWidth = larg; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); };
const elipse = (c, x, y, rx, ry, cor, giro = 0) => pinta(c, cor, () => c.ellipse(x, y, rx, ry, giro, 0, TAU));
const caixa = (c, x, y, l, a, r, cor, borda = null, larg = 3) => { pinta(c, cor, () => c.roundRect(x, y, l, a, r)); if (borda) risca(c, borda, larg, () => c.roundRect(x, y, l, a, r)); };
const vertical = (c, y0, y1, ...cores) => { const g = c.createLinearGradient(0, y0, 0, y1); cores.forEach((k, i) => g.addColorStop(i / (cores.length - 1), k)); return g; };

// Objetos que o banco não tem, desenhados num quadro de 100 × 100 com o centro em 0
const DESENHADAS = {
  boneca(c) {
    elipse(c, 0, 34, 24, 8, 'rgba(0,0,0,.12)');
    for (const s of [-1, 1]) { risca(c, '#f6d3b3', 8, () => { c.moveTo(s * 7, 18); c.lineTo(s * 9, 38); }); risca(c, '#f6d3b3', 7, () => { c.moveTo(s * 14, -2); c.lineTo(s * 27, 10); }); }
    pinta(c, '#e56a8a', () => { c.moveTo(-12, -8); c.lineTo(12, -8); c.lineTo(25, 24); c.quadraticCurveTo(0, 32, -25, 24); });
    elipse(c, 0, -24, 21, 20, '#8a4b2a'); elipse(c, 0, -21, 17, 16, '#f6d3b3');
    pinta(c, '#8a4b2a', () => { c.moveTo(-18, -24); c.quadraticCurveTo(0, -46, 18, -24); c.quadraticCurveTo(0, -32, -18, -24); });
    for (const s of [-1, 1]) { elipse(c, s * 6.5, -19, 2.4, 3.2, '#3b2a22'); elipse(c, s * 11, -13, 3, 2, 'rgba(240,104,96,.4)'); pinta(c, '#ffd257', () => { c.moveTo(s * 2, -42); c.lineTo(s * 13, -49); c.lineTo(s * 13, -36); }); }
    risca(c, '#b0503f', 2, () => { c.moveTo(-4, -12); c.quadraticCurveTo(0, -8, 4, -12); });
  },
  chapeu(c) {
    elipse(c, 0, 16, 46, 14, '#c9974a'); elipse(c, 0, 13, 45, 12, '#f2cf86');
    pinta(c, '#e9be6c', () => { c.moveTo(-26, 12); c.bezierCurveTo(-28, -34, 28, -34, 26, 12); c.quadraticCurveTo(0, 22, -26, 12); });
    risca(c, '#ee6a55', 7, () => { c.moveTo(-25, 7); c.quadraticCurveTo(0, 16, 25, 7); });
  },
  aviaozinho(c) {
    pinta(c, '#f7fbff', () => { c.moveTo(-44, 4); c.lineTo(46, -24); c.lineTo(4, 34); c.closePath(); });
    pinta(c, '#cfe0ee', () => { c.moveTo(-44, 4); c.lineTo(46, -24); c.lineTo(-10, 14); c.closePath(); });
    pinta(c, '#a9c3d8', () => { c.moveTo(-10, 14); c.lineTo(46, -24); c.lineTo(-4, 32); c.closePath(); });
    risca(c, '#7d9bb3', 2.4, () => { c.moveTo(-44, 4); c.lineTo(46, -24); c.lineTo(4, 34); c.closePath(); });
  },
  pano(c) {
    pinta(c, '#ffffff', () => { c.moveTo(-32, -24); c.quadraticCurveTo(0, -34, 32, -24); c.quadraticCurveTo(40, 4, 30, 28); c.quadraticCurveTo(0, 18, -30, 28); c.quadraticCurveTo(-40, 4, -32, -24); });
    risca(c, '#a9c9dd', 4, () => { c.moveTo(-32, -24); c.quadraticCurveTo(0, -34, 32, -24); c.quadraticCurveTo(40, 4, 30, 28); c.quadraticCurveTo(0, 18, -30, 28); c.quadraticCurveTo(-40, 4, -32, -24); });
    risca(c, '#7fc1e3', 5, () => { c.moveTo(-29, 14); c.quadraticCurveTo(0, 6, 31, 14); });
  },
  bacia(c) {
    pinta(c, '#4a8fc1', () => { c.moveTo(-42, -10); c.lineTo(42, -10); c.quadraticCurveTo(36, 32, 0, 32); c.quadraticCurveTo(-36, 32, -42, -10); });
    elipse(c, 0, -10, 42, 12, '#2f6f9f'); elipse(c, 0, -9, 36, 8.5, '#8fdcf5'); elipse(c, -10, -11, 12, 3, 'rgba(255,255,255,.8)');
  },
  cacos(c) {
    for (const [x, y, g] of [[-26, 14, .3], [-4, 20, -.4], [20, 14, .9], [6, 4, 2]]) { c.save(); c.translate(x, y); c.rotate(g); pinta(c, '#3f7fd0', () => { c.moveTo(-12, 7); c.lineTo(-3, -11); c.lineTo(13, 4); c.closePath(); }); pinta(c, '#8fc0f0', () => { c.moveTo(-6, 4); c.lineTo(-2, -5); c.lineTo(6, 3); c.closePath(); }); c.restore(); }
    risca(c, '#4f9d69', 4, () => { c.moveTo(-30, -2); c.quadraticCurveTo(-8, -12, 16, -6); }); elipse(c, 22, -6, 9, 9, '#ff7aa2'); elipse(c, 22, -6, 3.6, 3.6, '#ffe07a');
  },
  bolsinha(c) {
    risca(c, '#8a4b2a', 7, () => { c.moveTo(-20, -12); c.bezierCurveTo(-20, -52, 20, -52, 20, -12); });
    pinta(c, '#c96a3c', () => { c.moveTo(-32, -14); c.lineTo(32, -14); c.quadraticCurveTo(46, 30, 30, 34); c.lineTo(-30, 34); c.quadraticCurveTo(-46, 30, -32, -14); });
    pinta(c, '#e08a55', () => { c.moveTo(-34, -14); c.lineTo(34, -14); c.quadraticCurveTo(36, 12, 0, 14); c.quadraticCurveTo(-36, 12, -34, -14); });
    risca(c, '#8a4b2a', 3, () => { c.moveTo(-32, -14); c.lineTo(32, -14); c.quadraticCurveTo(46, 30, 30, 34); c.lineTo(-30, 34); c.quadraticCurveTo(-46, 30, -32, -14); });
    elipse(c, 0, 13, 6.5, 6.5, '#ffd257'); elipse(c, 0, 13, 2.6, 2.6, '#b97d14');
  },
  escudo(c) {   // proteger com amor: o sinal da coragem
    const forma = k => { c.moveTo(0, -46 * k); c.quadraticCurveTo(20 * k, -31 * k, 41 * k, -32 * k); c.bezierCurveTo(44 * k, 8 * k, 28 * k, 34 * k, 0, 48 * k); c.bezierCurveTo(-28 * k, 34 * k, -44 * k, 8 * k, -41 * k, -32 * k); c.quadraticCurveTo(-20 * k, -31 * k, 0, -46 * k); };
    pinta(c, '#b97d14', () => forma(1)); pinta(c, '#ffcf4d', () => forma(.93)); pinta(c, '#2b7fbf', () => forma(.76));
    c.save(); c.beginPath(); forma(.76); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-50, -50, 50, 100); c.restore();
    pinta(c, '#ff5a63', () => { c.moveTo(0, 20); c.bezierCurveTo(-30, -2, -17, -27, 0, -11); c.bezierCurveTo(17, -27, 30, -2, 0, 20); }); elipse(c, -9, -9, 4, 3, 'rgba(255,255,255,.6)', -.5);
  },
  lua_cheia_branca(c) { elipse(c, 0, 0, 40, 40, '#fff4cf'); elipse(c, -12, -8, 8, 7, '#f0dda6'); elipse(c, 12, 12, 10, 8, '#f0dda6'); },
};

/** Guarda-chuva aberto: o cabo começa na mão. */
function guardaChuva(c, x, y, e = 1) {
  c.save(); c.translate(x, y); c.scale(e, e);
  risca(c, '#7e5232', 2.4, () => { c.moveTo(0, 6); c.lineTo(0, -42); });
  const cores = ['#e2504a', '#ffd257', '#e2504a', '#ffd257'];
  for (let i = 0; i < 4; i++) pinta(c, cores[i], () => { const a = -52 + i * 26; c.moveTo(0, -72); c.quadraticCurveTo(a * .95, -66, a, -38); c.quadraticCurveTo(a + 13, -46, a + 26, -38); c.quadraticCurveTo((a + 26) * .95, -66, 0, -72); });
  risca(c, '#a8362f', 1.6, () => { c.moveTo(-52, -38); c.quadraticCurveTo(-48, -72, 0, -72); c.quadraticCurveTo(48, -72, 52, -38); });
  risca(c, '#7e5232', 2.4, () => { c.moveTo(0, -72); c.lineTo(0, -77); });
  c.restore();
}
function lanternaAcesa(c, x, y, luz = 1, e = 1) {
  c.save(); c.translate(x, y); c.scale(e, e);
  const g = c.createRadialGradient(0, 11, 2, 0, 11, 30 + 22 * luz); g.addColorStop(0, `rgba(255,226,120,${.25 + .6 * luz})`); g.addColorStop(1, 'rgba(255,226,120,0)');
  c.fillStyle = g; c.fillRect(-60, -50, 120, 120);
  risca(c, '#7e5232', 2, () => { c.arc(0, 1, 5, Math.PI, 0); });
  caixa(c, -6, 2, 12, 4, 1.6, '#8a5a2e'); caixa(c, -7.5, 17, 15, 4, 1.6, '#8a5a2e');
  caixa(c, -6, 5.5, 12, 12, 2, luz > .05 ? '#fff0a8' : '#cfc6b0', '#8a5a2e', 1.4);
  if (luz > .05) { elipse(c, 0, 12, 2.6, 4.2 * (.6 + .4 * luz), '#ff9a2e'); elipse(c, 0, 13, 1.4, 2.2, '#fff3b0'); }
  c.restore();
}
/** Lanterna do bem: cada passo bom deixa a luz mais forte. */
export function lanternaDoBem(c, x, y, e, luz, t) {
  c.save(); c.translate(x, y); c.scale(e, e);
  if (luz > .97) { c.save(); c.translate(0, 11); c.rotate(t * .3); for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); pinta(c, 'rgba(255,214,90,.5)', () => { c.moveTo(-2.4, -20); c.lineTo(0, -36 - 3 * Math.sin(t * 3 + i)); c.lineTo(2.4, -20); }); } c.restore(); }
  lanternaAcesa(c, 0, 0, luz * (.92 + .08 * Math.sin(t * 5)), 1.5);
  c.restore();
}
/** O que cada um leva na mão: função(c, x, y da mão). Nome do banco de figuras também vale. */
const NA_MAO = {
  'guarda-chuva-aberto': (c, x, y) => guardaChuva(c, x, y, .92),
  'guarda-chuva-grande': (c, x, y) => guardaChuva(c, x + 7, y + 4, 1.14),
  'lanterna-acesa': (c, x, y) => lanternaAcesa(c, x, y, 1, 1),
  bengala: (c, x, y) => risca(c, '#8a5a2e', 2.6, () => { c.moveTo(x - 4, y - 2); c.quadraticCurveTo(x - 3, y - 7, x + 1, y - 6); c.quadraticCurveTo(x + 4, y - 5, x + 3, y); c.lineTo(x + 5, 0); }),
  sacolas: (c, x, y) => { figura(c, 'sacola', x - 9, y + 13, 26); figura(c, 'sacola', x + 3, y + 14, 28); },
};

/** Gato, cachorro, ovelha… do banco, com o pé no chão. */
export function bicho(c, k, x, t, { tam = 62, dir = 1, pulo = 0, triste = false } = {}) {
  elipse(c, x, 1, tam * .36, tam * .09, 'rgba(40,52,36,.2)');
  c.save(); c.translate(x, -pulo - tam * .47 + (triste ? 0 : Math.sin(t * 3) * 1)); c.scale(dir, 1); figura(c, k, 0, 0, tam); c.restore();
}
export function ganso(c, x, t, { dir = -1, bravo = 1, e = 1.25, andando = 0 } = {}) {
  elipse(c, x, 1, 30 * e, 6 * e, 'rgba(40,52,36,.2)');
  c.save(); c.translate(x, 0); c.scale(dir * e, e);
  const p = Math.sin(t * 11) * andando, asa = bravo * (.55 + .2 * Math.sin(t * 15));
  for (const s of [-1, 1]) { risca(c, '#f2994a', 3.2, () => { c.moveTo(s * 5, -16); c.lineTo(s * 5 + p * s * 5, -3); }); risca(c, '#e07c2c', 3.6, () => { c.moveTo(s * 5 + p * s * 5 - 2, -2); c.lineTo(s * 5 + p * s * 5 + 7, -2); }); }
  pinta(c, '#ffffff', () => { c.moveTo(-30, -36); c.quadraticCurveTo(-34, -12, -6, -12); c.quadraticCurveTo(20, -12, 20, -30); c.quadraticCurveTo(14, -42, -8, -40); c.quadraticCurveTo(-20, -40, -30, -36); });
  const cx = 24 + bravo * 14, cy = -62 + bravo * 14;
  risca(c, '#ffffff', 9.5, () => { c.moveTo(14, -30); c.quadraticCurveTo(26, -42 + bravo * 6, cx - 3, cy + 3); });
  elipse(c, cx, cy, 8.5, 7.5, '#ffffff');
  if (bravo > .4) { pinta(c, '#f2994a', () => { c.moveTo(cx + 6, cy - 5); c.lineTo(cx + 21, cy - 8 - 2 * Math.sin(t * 12)); c.lineTo(cx + 8, cy - 1); }); pinta(c, '#e07c2c', () => { c.moveTo(cx + 6, cy + 1); c.lineTo(cx + 19, cy + 5 + 2 * Math.sin(t * 12)); c.lineTo(cx + 6, cy + 5); }); }
  else pinta(c, '#f2994a', () => { c.moveTo(cx + 6, cy - 4); c.quadraticCurveTo(cx + 20, cy - 1, cx + 19, cy + 2); c.quadraticCurveTo(cx + 12, cy + 4, cx + 6, cy + 4); });
  elipse(c, cx + 2, cy - 2, 1.7, 1.9, '#3b2a22'); if (bravo > .4) risca(c, '#3b2a22', 1.6, () => { c.moveTo(cx - 2, cy - 7); c.lineTo(cx + 5, cy - 4.5); });
  c.save(); c.translate(-6, -32); c.rotate(-asa); pinta(c, '#eef2f5', () => { c.moveTo(0, 0); c.quadraticCurveTo(-12, -16, -34, -12); c.quadraticCurveTo(-26, 8, 0, 9); }); risca(c, '#c9d4dc', 1.4, () => { c.moveTo(-28, -7); c.quadraticCurveTo(-14, 2, 0, 3); c.moveTo(-26, -2); c.quadraticCurveTo(-14, 6, -2, 7); }); c.restore();
  c.restore();
}

/** Balão de fala com figuras (ninguém precisa ler). */
export function balao(c, x, y, figs, { tam = 46, lado = 1 } = {}) {
  const l = figs.length * (tam + 4) + 18, a = tam + 18;
  c.save(); c.translate(x, y);
  pinta(c, 'rgba(59,58,74,.16)', () => c.roundRect(-l / 2, -a + 4, l, a, 22));
  pinta(c, '#ffffff', () => { c.roundRect(-l / 2, -a, l, a, 22); c.moveTo(-lado * 4 - 9, -3); c.lineTo(-lado * 12, 15); c.lineTo(-lado * 4 + 11, -3); });
  figs.forEach((k, i) => figura(c, k, (i - (figs.length - 1) / 2) * (tam + 4), -a / 2, tam));
  c.restore();
}
export function coracoes(c, x, y, t, n = 3) {
  for (let i = 0; i < n; i++) { const v = (t * .5 + i / n) % 1; c.globalAlpha = v < .15 ? v / .15 : 1 - (v - .15) / .85; figura(c, 'coracao_vermelho', x + Math.sin(i * 2.4 + t * 1.4) * 22, y - v * 54, 13 + 9 * v); }
  c.globalAlpha = 1;
}

function rodas(c, dir, fase, naFrente) {
  const d = dir || 1;
  if (!naFrente) { if (dir) caixa(c, -d * 11 - 2.5, -40, 5, 28, 2, '#3b5f8a'); else caixa(c, -12, -42, 24, 26, 4, '#3b5f8a'); caixa(c, dir ? -11 : -12, -18, dir ? 22 : 24, 4.5, 2, '#2c486b'); return; }
  const roda = (x, r, larg) => { risca(c, '#2f3540', larg, () => c.ellipse(x, -r - .5, dir ? r : r * .28, r, 0, 0, TAU)); if (dir) { risca(c, '#9aa6b5', .9, () => { for (let i = 0; i < 6; i++) { const a = fase + i * Math.PI / 3; c.moveTo(x, -r - .5); c.lineTo(x + Math.cos(a) * r, -r - .5 + Math.sin(a) * r); } }); elipse(c, x, -r - .5, 2, 2, '#c9d2dc'); } };
  if (dir) { roda(-d * 2, 13, 2.6); roda(d * 14, 4, 2); risca(c, '#9aa6b5', 2, () => { c.moveTo(-d * 13, -36); c.lineTo(-d * 19, -38); }); } else { roda(-13, 13, 2.6); roda(13, 13, 2.6); }
}

/**
 * Desenha uma pessoa. a = { quem, x, y, dir (1 = olha para a direita), vista, acao, prog, andando, fase, humor, item, com, deitado, lagrima, machucado }
 * com: lista de extras (bengala, curativo…); item: o que leva na mão.
 */
export function pessoa(c, a, t = 0) {
  const g = GENTE[a.quem] || GENTE.nina, e = E * (g.e || 1) * (a.e || 1), ap = a.ap || g.ap;
  const vista = a.vista || (a.dir ? 'lado' : 'frente');
  c.save(); c.translate(a.x, a.y || 0);
  if (!a.semSombra) elipse(c, 2, 0, (a.deitado ? 54 : 18) * e / 1.2, 5.4 * e / 1.2, 'rgba(40,52,36,.2)');
  if (a.deitado) { c.translate(0, -13 * e); c.rotate(a.deitado * Math.PI / 2); c.translate(0, 38 * e); }
  c.scale(e, e);
  if (g.rodas) { rodas(c, vista === 'lado' ? a.dir : 0, a.fase || 0, false); c.translate(0, -7); }
  const item = a.item && (NA_MAO[a.item] || ((cc, x, y) => figura(cc, a.item, x + 5, y - 4, 27)));
  const bengala = (a.com || []).includes('bengala');
  desenharPersonagem(c, ap, {
    vista, espelhar: vista === 'lado' && a.dir < 0, t: t + (a.x % 7), fase: a.fase || 0, andando: g.rodas ? 0 : a.andando || 0, acao: g.rodas ? (a.acao === 'acenar' ? 'acenar' : 'sentar') : a.acao || (bengala ? 'bengala' : null), progressoAcao: a.prog || 0,
    humor: a.humor, lagrima: a.lagrima, piscar: !a.humor && (t * .4 + (a.x % 5) / 5) % 1 > .965,
    segurar: item || bengala ? (cc, x, y, q) => { if (bengala) NA_MAO.bengala(cc, x, y); if (item) item(cc, x, y, q); } : null,
  });
  if (g.barriga && !a.deitado) { const d = vista === 'lado' ? a.dir : 0; elipse(c, d * 5.5, -37, 9.5, 11.5, tom(ap.corRoupa, -.04)); risca(c, tom(ap.corRoupa, -.16), 1.1, () => c.ellipse(d * 5.5, -37, 9.5, 11.5, 0, d ? (d > 0 ? -1.2 : 1.9) : .3, d ? (d > 0 ? 1.5 : 4.4) : 2.8)); elipse(c, d * 7 - 2, -41, 3, 4, 'rgba(255,255,255,.18)'); }
  if (g.rodas) { c.translate(0, 7); rodas(c, vista === 'lado' ? a.dir : 0, a.fase || 0, true); }
  if (a.machucado && a.acao === 'sentarChao') {   // joelho: arranhão, limpo ou com curativo
    const d = vista === 'lado' ? a.dir : 1, jx = (g.adulto ? 17 : 10) * d, jy = g.adulto ? -6.5 : -4.5;
    if (a.machucado === 'curativo') figura(c, 'curativo', jx, jy, 13, .4); else risca(c, a.machucado === 'limpo' ? '#e7a19a' : '#d23c34', 1.7, () => { c.moveTo(jx - 3, jy - 1); c.lineTo(jx + 2, jy - 2); c.moveTo(jx - 2, jy + 1.5); c.lineTo(jx + 3, jy + .5); });
  }
  c.restore();
}

// ---------- Cenários ----------
const CEUS = { dia: ['#74c7f2', '#bfe8fb', '#f1fbff'], tarde: ['#f79a5b', '#ffc27a', '#ffe9bd'], noite: ['#141b45', '#2c3a7c', '#5665ad'], chuva: ['#7f9bb0', '#a9bfce', '#d3dfe7'] };
function ceu(c, x0, x1, topo, hora, t) {
  c.fillStyle = vertical(c, topo, -40, ...CEUS[hora]); c.fillRect(x0, topo, x1 - x0, -topo);
  const l = x1 - x0, sx = x0 + l * .84, sy = topo + Math.min(64, -topo * .2);
  if (hora === 'noite') {
    for (let i = 0; i < 46; i++) { c.globalAlpha = .45 + .55 * Math.abs(Math.sin(t * .9 + i * 1.7)); elipse(c, x0 + acaso(i) * l, topo + acaso(i + 90) * -topo * .8, 1 + acaso(i + 40) * 1.5, 1 + acaso(i + 40) * 1.5, '#fff6d2'); }
    c.globalAlpha = .25; elipse(c, sx, sy, 44, 44, '#fff3c4'); c.globalAlpha = 1; elipse(c, sx, sy, 25, 25, '#fff3cf'); elipse(c, sx - 8, sy - 5, 5, 4.5, '#eadca6'); elipse(c, sx + 8, sy + 7, 6, 5, '#eadca6');
  } else if (hora !== 'chuva') {
    const g = c.createRadialGradient(sx, sy, 8, sx, sy, 92); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(sx - 92, sy - 92, 184, 184);
    elipse(c, sx, sy, 25, 25, hora === 'tarde' ? '#ffdf7a' : '#ffe45c');
  }
  if (hora !== 'noite') for (let i = 0; i < 4; i++) {
    const larg = l + 260, x = x0 - 130 + ((acaso(i + 3) * larg + t * (5 + i * 2)) % larg), y = topo + 30 + acaso(i + 7) * Math.max(20, -topo * .3), k = .7 + acaso(i) * .5;
    c.fillStyle = hora === 'chuva' ? 'rgba(232,238,243,.85)' : 'rgba(255,255,255,.9)';
    for (const [dx, dy, r] of [[0, 0, 22], [24, 5, 17], [-24, 6, 16], [8, -12, 16]]) { c.beginPath(); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); c.fill(); }
  }
}
function morro(c, x0, x1, base, alt, f, d, cor) {
  pinta(c, cor, () => { c.moveTo(x0, 4); for (let x = x0; x <= x1 + 20; x += 18) c.lineTo(x, base - alt * (.5 + .5 * Math.sin(x * f + d)) - alt * .3 * Math.sin(x * f * 2.3 + d)); c.lineTo(x1 + 20, 4); });
}
const FILA = { praca: ['arvore', 'ipe', 'laranjeira', 'iperoxo', 'mangueira'], mata: ['arvore', 'mangueira', 'bananeira', 'arvore', 'ipe'], rua: ['casa', 'arvore', 'casa', 'iperosa'], praia: ['coqueiro', 'guarda-sol', 'coqueiro'] };
function arvoredo(c, x0, x1, tipo, t, evitar) {
  const passo = tipo === 'mata' ? 118 : tipo === 'rua' ? 196 : 184;
  for (let k = Math.floor((x0 - 170) / passo); k <= Math.ceil((x1 + 170) / passo); k++) {
    const x = k * passo + acaso(k) * 70, lista = FILA[tipo];
    if (evitar.some(([a, b]) => x > a && x < b)) continue;
    const s = lista[((k % lista.length) + lista.length) % lista.length], v = s === 'casa' ? Math.abs(k) % 3 : 0;
    desenharSprite(c, s, v, x, -40 - acaso(k + 5) * 8, { escala: (s === 'casa' ? .74 : tipo === 'mata' ? .86 : .66) + acaso(k + 9) * .16, balanco: s === 'casa' || s === 'guarda-sol' ? 0 : Math.sin(t * 1.1 + k) * .012 });
  }
}
/** Chão com a trilha onde todos andam; continua até o fim da tela. */
function gramado(c, x0, x1, base, { areia = false, piso = false } = {}) {
  c.fillStyle = areia ? vertical(c, -44, base, '#ffeec2', '#f3d596') : vertical(c, -46, Math.max(base, 120), '#a5dd77', '#7fc85c', '#68b34e'); c.fillRect(x0, -44, x1 - x0, base + 46);
  if (piso) { c.fillStyle = '#d9d2c4'; c.fillRect(x0, -18, x1 - x0, 66); for (let k = Math.floor(x0 / 46); k <= x1 / 46; k++) for (let f = 0; f < 3; f++) caixa(c, k * 46 + (f % 2) * 23 + 2, -16 + f * 21, 42, 18, 6, ['#cfc6b5', '#e2dccf', '#d6cebf'][((k + f) % 3 + 3) % 3]); return; }
  if (!areia) { pinta(c, '#cfae74', () => c.rect(x0, -15, x1 - x0, 60)); pinta(c, '#f3dfb0', () => { c.moveTo(x0, -11); for (let x = x0; x <= x1 + 20; x += 20) c.lineTo(x, -12 + Math.sin(x * .04) * 2.4); for (let x = x1 + 20; x >= x0; x -= 20) c.lineTo(x, 41 + Math.sin(x * .05 + 2) * 2.6); }); }
  for (let k = Math.floor(x0 / 34); k <= x1 / 34; k++) {
    const x = k * 34 + acaso(k) * 24, y = acaso(k + 20) > .5 ? -20 - acaso(k) * 14 : 56 + acaso(k + 2) * 26;
    if (areia) { if (k % 3 === 0) elipse(c, x, y + 10, 5, 3, '#e6c684'); continue; }
    risca(c, '#5da446', 2.2, () => { c.moveTo(x - 4, y); c.quadraticCurveTo(x - 5, y - 6, x - 7, y - 9); c.moveTo(x, y); c.lineTo(x, y - 11); c.moveTo(x + 4, y); c.quadraticCurveTo(x + 5, y - 6, x + 8, y - 8); });
    if (k % 3 === 0) { const cor = ['#ff8fb0', '#ffffff', '#ffd84a', '#c79bf0'][((k / 3) % 4 + 4) % 4]; for (let p = 0; p < 5; p++) elipse(c, x + 10 + Math.cos(p * 1.257) * 3.6, y - 8 + Math.sin(p * 1.257) * 3.6, 2.5, 2.5, cor); elipse(c, x + 10, y - 8, 2, 2, '#f2a93b'); }
  }
}
/** Enfeites na frente, para o chão não ficar vazio no celular em pé. */
function frente(c, x0, x1, base, tipo) {
  for (let y = 104, f = 0; y < base + 60; y += 58, f++) for (let k = Math.floor((x0 - 60) / 150); k <= (x1 + 60) / 150; k++) {
    const r = acaso(k * 3 + f * 17), x = k * 150 + r * 90 + (f % 2) * 60;
    const s = tipo === 'praia' ? ['castelo', null, 'arbusto', null][Math.floor(r * 4)] : ['arbusto', 'canteiro', 'girassol', 'rocha', null][Math.floor(r * 5)];
    if (s) desenharSprite(c, s, 0, x, y + acaso(k + f) * 18, { escala: .72 + r * .2 });
  }
}
function sala(c, x0, x1, topo, base, { parede = '#ffe7c6', faixa = '#fbd9a8', piso = '#d8a468', hora = 'dia', lousa = false, hospital = false } = {}) {
  c.fillStyle = parede; c.fillRect(x0, topo, x1 - x0, -topo);
  c.fillStyle = faixa; for (let x = Math.floor(x0 / 44) * 44; x < x1; x += 44) c.fillRect(x, topo, 16, -topo);
  c.fillStyle = tom(piso, .12); c.fillRect(x0, -34, x1 - x0, base + 36);
  risca(c, tom(piso, -.1), 2, () => { for (let y = -16, i = 0; y < base; y += 22 + i * 3, i++) { c.moveTo(x0, y); c.lineTo(x1, y); for (let x = Math.floor(x0 / 130) * 130 + (i % 2) * 65; x < x1; x += 130) { c.moveTo(x, y); c.lineTo(x - 4, y + 22 + i * 3); } } });
  caixa(c, x0 - 9, -44, x1 - x0 + 18, 11, 0, '#ffffff', tom(faixa, -.18), 1.5);
  for (let k = Math.floor(x0 / 380); k <= x1 / 380; k++) {
    const x = k * 380 + 210, y = -230;
    if (lousa && k === 0) { caixa(c, x - 104, y - 6, 208, 112, 8, '#2f6b52', '#a9743f', 8); figura(c, 'sol', x - 62, y + 42, 44); figura(c, 'flor', x, y + 50, 44); figura(c, 'casa', x + 62, y + 46, 48); continue; }
    caixa(c, x - 58, y, 116, 96, 6, vertical(c, y, y + 96, ...CEUS[hora]), '#ffffff', 9);
    c.save(); c.beginPath(); c.rect(x - 54, y + 4, 108, 88); c.clip(); if (hora === 'noite') { elipse(c, x + 26, y + 28, 13, 13, '#fff3cf'); for (let i = 0; i < 6; i++) elipse(c, x - 44 + acaso(i) * 92, y + 10 + acaso(i + 8) * 46, 1.5, 1.5, '#fff6d2'); } else { elipse(c, x - 22, y + 30, 12, 12, '#ffe45c'); } elipse(c, x - 30, y + 108, 62, 34, hora === 'noite' ? '#2f5a4a' : '#8fd06a'); elipse(c, x + 40, y + 110, 52, 30, hora === 'noite' ? '#274d40' : '#79bf57'); c.restore();
    risca(c, '#ffffff', 5, () => { c.moveTo(x, y); c.lineTo(x, y + 96); c.moveTo(x - 58, y + 48); c.lineTo(x + 58, y + 48); });
    const cort = hospital ? '#9fd8e6' : '#ef8a6f'; for (const s of [-1, 1]) pinta(c, cort, () => { c.moveTo(x + s * 34, y - 12); c.lineTo(x + s * 74, y - 12); c.lineTo(x + s * 72, y + 108); c.quadraticCurveTo(x + s * 62, y + 60, x + s * 34, y - 12); });
    risca(c, '#a9743f', 5, () => { c.moveTo(x - 80, y - 12); c.lineTo(x + 80, y - 12); });
    const qx = x + 190; caixa(c, qx - 30, y + 14, 60, 56, 5, '#fffaf0', '#c9974a', 5); figura(c, hospital ? 'coracao_vermelho' : ['flor', 'barco', 'arvore'][Math.abs(k) % 3], qx, y + 42, 38);
  }
}
function barcoPorDentro(c, x0, x1, topo, base, t, hora) {
  ceu(c, x0, x1, topo, hora, t);
  c.fillStyle = vertical(c, -96, -30, '#3fa4cf', '#2b86b5'); c.fillRect(x0, -96, x1 - x0, 70);
  for (let f = 0; f < 3; f++) risca(c, 'rgba(255,255,255,.5)', 2.4, () => { for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) { const xx = x + f * 22 + Math.sin(t + f) * 8; c.moveTo(xx, -84 + f * 16); c.quadraticCurveTo(xx + 9, -90 + f * 16, xx + 18, -84 + f * 16); } });
  c.fillStyle = vertical(c, -32, Math.max(60, base), '#d9a765', '#b98245'); c.fillRect(x0, -32, x1 - x0, base + 34);
  risca(c, '#a8723a', 2, () => { for (let y = -14; y < base; y += 20) { c.moveTo(x0, y); c.lineTo(x1, y); } });
  caixa(c, x0 - 9, -106, x1 - x0 + 18, 13, 5, '#8a5a2e'); for (let x = Math.floor(x0 / 84) * 84; x < x1; x += 84) caixa(c, x, -98, 11, 66, 3, '#a8723a', '#7e5232', 2);
}
function gruta(c, x0, x1, topo, base) {
  c.fillStyle = vertical(c, topo, 0, '#3b3550', '#5b5373', '#6f6585'); c.fillRect(x0, topo, x1 - x0, -topo);
  for (let k = Math.floor(x0 / 70); k <= x1 / 70; k++) { const x = k * 70 + acaso(k) * 40, h = 50 + acaso(k + 3) * 90; pinta(c, k % 2 ? '#4a4362' : '#544c6d', () => { c.moveTo(x - 26, topo - 2); c.lineTo(x + 26, topo - 2); c.lineTo(x + 2, topo + h); }); elipse(c, x + 20, -60 - acaso(k + 6) * 120, 30, 20, 'rgba(255,255,255,.05)'); }
  c.fillStyle = vertical(c, -40, Math.max(base, 90), '#7b7090', '#5a516f'); c.fillRect(x0, -40, x1 - x0, base + 42);
  for (let k = Math.floor(x0 / 90); k <= x1 / 90; k++) { const x = k * 90 + acaso(k + 11) * 50; elipse(c, x, -34, 34 + acaso(k) * 20, 15 + acaso(k + 2) * 14, '#675d7e'); elipse(c, x + 20, 60 + acaso(k) * 40, 20, 8, '#4d4561'); if (k % 2) for (const [dx, h] of [[-8, 26], [2, 38], [12, 22]]) { pinta(c, ['#7fe0e8', '#c79bf0', '#ffd257'][Math.abs(k) % 3], () => { c.moveTo(x + 46 + dx - 5, -30); c.lineTo(x + 46 + dx, -30 - h); c.lineTo(x + 46 + dx + 5, -30); }); } }
}

/** Pinta o cenário inteiro da parte visível: de x0 a x1, de topo (negativo) a base. */
export function cenario(c, f, { x0, x1, topo, base, t, evitar = [] }) {
  const hora = f.chuva ? 'chuva' : f.hora || 'dia', tipo = f.tipo;
  if (tipo === 'casa') sala(c, x0, x1, topo, base, { hora });
  else if (tipo === 'escola') sala(c, x0, x1, topo, base, { parede: '#dff1d6', faixa: '#d0e9c5', piso: '#d3a06a', lousa: true });
  else if (tipo === 'posto') sala(c, x0, x1, topo, base, { parede: '#e6f6fa', faixa: '#d6eef5', piso: '#b9c9cf', hospital: true });
  else if (tipo === 'quarto') sala(c, x0, x1, topo, base, { parede: '#8fa3d6', faixa: '#869acf', piso: '#8d7a86', hora: 'noite' });
  else if (tipo === 'barco') barcoPorDentro(c, x0, x1, topo, base, t, hora);
  else if (tipo === 'gruta') gruta(c, x0, x1, topo, base);
  else {
    ceu(c, x0, x1, topo, hora, t);
    if (tipo === 'praia') { c.fillStyle = vertical(c, -92, -40, '#3aa6d4', '#7fdcec'); c.fillRect(x0, -92, x1 - x0, 54); risca(c, 'rgba(255,255,255,.75)', 3, () => { for (let x = x0; x <= x1; x += 12) c[x === x0 ? 'moveTo' : 'lineTo'](x, -44 + Math.sin(x * .05 + t * 1.6) * 2.4); }); }
    else { morro(c, x0, x1, -66, 74, .0061, 1, hora === 'noite' ? '#31507a' : '#b9e3a8'); morro(c, x0, x1, -50, 46, .0092, 4, hora === 'noite' ? '#2c5f62' : '#97d27c'); }
    if (tipo !== 'praia') arvoredo(c, x0, x1, tipo in FILA ? tipo : 'praca', t, evitar);
    gramado(c, x0, x1, base, { areia: tipo === 'praia', piso: tipo === 'rua' });
    if (tipo === 'praia') arvoredo(c, x0, x1, 'praia', t, evitar);
    frente(c, x0, x1, base, tipo);
    if (hora === 'dia' && tipo !== 'rua') for (let i = 0; i < 3; i++) { c.save(); c.translate(x0 + ((acaso(i) * 900 + t * 16) % (x1 - x0 + 60)) - 30, -78 - 34 * Math.sin(t * .8 + i * 2) - i * 22); c.scale(1.5, 1.5); desenharBorboleta(c, t + i, ['#ff9ac0', '#ffd84a', '#8fc8ff'][i]); c.restore(); }
  }
}
/** Por cima de tudo: chuva, escuro da noite e o escuro da gruta com o foco da lanterna. */
export function clima(c, f, { x0, x1, topo, base, t, luz = null }) {
  if (f.chuva) { c.strokeStyle = 'rgba(214,236,250,.75)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 70; i++) { const x = x0 + acaso(i) * (x1 - x0), v = (acaso(i + 31) + t * 1.5) % 1, y = topo + v * (base - topo); c.moveTo(x, y); c.lineTo(x - 3, y + 15); } c.stroke(); }
  if (f.hora === 'noite' && !luz) { c.fillStyle = 'rgba(16,22,66,.26)'; c.fillRect(x0, topo, x1 - x0, base - topo); }
  if (luz) { const g = c.createRadialGradient(luz.x, luz.y, luz.r * .45, luz.x, luz.y, luz.r); g.addColorStop(0, 'rgba(255,224,130,.10)'); g.addColorStop(.6, 'rgba(20,20,48,.45)'); g.addColorStop(1, 'rgba(10,10,32,.93)'); c.fillStyle = g; c.fillRect(x0 - 2, topo - 2, x1 - x0 + 4, base - topo + 4); }
}

// ---------- Coisas grandes ----------
function folhagem(c, x, y, r, cor = '#58ad4c') {
  for (const [dx, dy, k, f] of [[0, 6, 1, -.2], [-.55, .1, .72, -.1], [.55, .1, .72, -.1], [0, -.12, .9, 0], [-.3, -.4, .58, .14], [.3, -.36, .5, .14], [-.12, -.5, .34, .3]]) elipse(c, x + dx * r, y + dy * (Math.abs(dy) > 1 ? 1 : r), r * k, r * k * .86, tom(cor, f));
}
/** Onde ficam as mãos em cada galho da árvore alta (i = 0 é o primeiro). */
export const galhoDaArvore = (x, i) => ({ x: x + (i % 2 ? 1 : -1) * 30, y: -132 - i * 60, lado: i % 2 ? 1 : -1 });
export function arvoreAlta(c, x, n, { t = 0, vento = 0, secos = [], soltos = [] } = {}) {
  const alto = -132 - n * 60 - 40, b = Math.sin(t * (vento ? 8 : 1.2)) * (vento ? 9 : 2);
  elipse(c, x + 8, 4, 78, 15, 'rgba(40,52,36,.22)');
  for (const [dx, dy, r] of [[-86, 20, 62], [84, 44, 60], [-52, -34, 66], [56, -40, 70], [0, -72, 74]]) folhagem(c, x + dx + b * (r / 70), alto + dy, r, '#4f9f47');
  pinta(c, '#8a5d35', () => { c.moveTo(x - 46, 8); c.quadraticCurveTo(x - 26, -40, x - 22, -120); c.lineTo(x - 14, alto); c.lineTo(x + 14, alto); c.lineTo(x + 22, -120); c.quadraticCurveTo(x + 28, -40, x + 50, 8); c.quadraticCurveTo(x, 16, x - 46, 8); });
  pinta(c, 'rgba(255,226,170,.22)', () => { c.moveTo(x - 30, 4); c.quadraticCurveTo(x - 18, -40, x - 15, -120); c.lineTo(x - 9, alto); c.lineTo(x - 2, alto); c.lineTo(x - 6, -120); c.quadraticCurveTo(x - 8, -30, x - 14, 6); });
  risca(c, '#6f4826', 2.4, () => { for (let y = -24; y > alto + 30; y -= 46) { const s = (y / 46) % 2 ? 1 : -1; c.moveTo(x + s * 4, y); c.quadraticCurveTo(x + s * 11, y - 12, x + s * 5, y - 25); } });
  for (let i = 0; i < n; i++) {
    const g = galhoDaArvore(x, i), seco = secos.includes(i), cor = seco ? '#b3a79a' : '#8a5d35', bb = b * .25;
    if (soltos.includes(i)) continue;
    risca(c, seco ? '#8f8478' : '#6f4826', 17, () => { c.moveTo(x + g.lado * 10, g.y + 10); c.quadraticCurveTo(x + g.lado * 46, g.y + 4, x + g.lado * 84, g.y - 12 + bb); });
    risca(c, cor, 12.5, () => { c.moveTo(x + g.lado * 10, g.y + 9); c.quadraticCurveTo(x + g.lado * 46, g.y + 3, x + g.lado * 84, g.y - 13 + bb); });
    if (seco) { risca(c, '#7d7267', 2.6, () => { c.moveTo(x + g.lado * 38, g.y - 4); c.lineTo(x + g.lado * 44, g.y + 5); c.lineTo(x + g.lado * 40, g.y + 12); c.moveTo(x + g.lado * 62, g.y - 9); c.lineTo(x + g.lado * 72, g.y - 24); }); }
    else { folhagem(c, x + g.lado * 104 + bb, g.y - 22 + bb, 27, '#62b650'); elipse(c, x + g.lado * 62, g.y - 15 + bb, 9, 5, '#7cc863', g.lado * -.5); }
  }
  for (const [dx, dy, r] of [[-64, -58, 44], [66, -66, 46], [2, -104, 52]]) folhagem(c, x + dx + b, alto + dy, r, '#66b955');
  if (vento) for (let i = 0; i < 12; i++) { const v = (t * .55 + acaso(i)) % 1; figura(c, 'folha', x - 190 + v * 400, alto + 40 + acaso(i + 4) * -alto * .8 + Math.sin(v * 9 + i) * 16, 19, v * 9 + i); }
}
export function escada(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(.1); risca(c, '#a9743f', 7, () => { c.moveTo(-19, 0); c.lineTo(-15, -a); c.moveTo(19, 0); c.lineTo(15, -a); });
  risca(c, '#c9974a', 6, () => { for (let k = 16; k < a; k += 21) { c.moveTo(-17, -k); c.lineTo(17, -k); } }); c.restore();
}
/** Vão (riacho ou abismo) entre a e b, com as pedras ou a ponte de tábuas. */
export function vao(c, a, b, base, t, tipo, n, balanco = 0, faltam = []) {
  const fundo = Math.max(base, 190);
  c.save();
  if (tipo === 'pedras') {
    pinta(c, '#c9a871', () => { c.moveTo(a - 16, -46); c.quadraticCurveTo(a + 8, 0, a - 20, fundo); c.lineTo(b + 20, fundo); c.quadraticCurveTo(b - 8, 0, b + 16, -46); });
    pinta(c, vertical(c, -46, fundo, '#7fdcf0', '#3aa6d4', '#2f8fc4'), () => { c.moveTo(a - 4, -46); c.quadraticCurveTo(a + 20, 0, a - 6, fundo); c.lineTo(b + 6, fundo); c.quadraticCurveTo(b - 20, 0, b + 4, -46); });
    risca(c, 'rgba(255,255,255,.65)', 2.6, () => { for (let i = 0; i < 16; i++) { const x = a + 24 + acaso(i) * (b - a - 70), y = -36 + ((acaso(i + 5) * (fundo + 36) + t * 26) % (fundo + 36)); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 6, x + 17, y); } });
  } else {
    pinta(c, vertical(c, -46, fundo, '#a5cfe0', '#6f9fb8', '#4f86a8'), () => { c.moveTo(a, -46); c.lineTo(a + 14, fundo); c.lineTo(b - 14, fundo); c.lineTo(b, -46); });
    for (const [x, s] of [[a, 1], [b, -1]]) pinta(c, '#9a7350', () => { c.moveTo(x - s * 3, -46); c.lineTo(x + s * 15, -10); c.lineTo(x + s * 7, 34); c.lineTo(x + s * 24, 80); c.lineTo(x + s * 13, fundo); c.lineTo(x - s * 4, fundo); });
    pinta(c, '#3aa6d4', () => { c.moveTo(a, 128); for (let x = a; x <= b; x += 12) c.lineTo(x, 126 + Math.sin(x * .08 + t * 2) * 3); c.lineTo(b, fundo); c.lineTo(a, fundo); });
    for (const x of [a - 12, b + 12]) { caixa(c, x - 6, -84, 12, 96, 4, '#8a5d35', '#6f4826', 2); elipse(c, x, -84, 9, 5, '#a9743f'); }
    const corda = (dy, larg) => risca(c, '#b98a4e', larg, () => { for (let k = 0; k <= 20; k++) { const u = k / 20, p = [a - 12 + (b - a + 24) * u, dy + Math.sin(u * Math.PI) * 30 + balanco * Math.sin(t * 6 + u * 5) * 7 * Math.sin(u * Math.PI)]; c[k ? 'lineTo' : 'moveTo'](...p); } });
    corda(-76, 4);
    for (let i = 0; i < n; i++) { const p = apoio(a, b, n, i, tipo, t, balanco); risca(c, '#c9a164', 2, () => { c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - 66); }); }
    corda(6, 5);
  }
  for (let i = 0; i < n; i++) {
    if (faltam.includes(i)) continue;
    const p = apoio(a, b, n, i, tipo, t, balanco), l = Math.min(58, (b - a) / n - 6);
    if (tipo === 'pedras') { elipse(c, p.x, p.y + 11, l * .56, 13, 'rgba(20,70,110,.35)'); elipse(c, p.x, p.y + 7, l * .52, 13, '#8f8a86'); elipse(c, p.x, p.y + 3, l * .49, 11, '#c3beb6'); elipse(c, p.x - 7, p.y, l * .22, 4.5, '#dedad2'); elipse(c, p.x + l * .28, p.y + 5, 7, 3.6, '#7fbf63'); }
    else { caixa(c, p.x - l / 2, p.y, l, 11, 3, '#c98f52', '#8a5d35', 2.2); risca(c, '#a8723a', 1.5, () => { c.moveTo(p.x - l / 2 + 6, p.y + 5); c.lineTo(p.x + l / 2 - 8, p.y + 5); }); }
  }
  c.restore();
}
/** Lugar do pé em cada pedra ou tábua. */
export function apoio(a, b, n, i, tipo, t = 0, balanco = 0) {
  const u = (i + .5) / n;
  return tipo === 'pedras' ? { x: a + (b - a) * u, y: 8 + (i % 2 ? 11 : -3) } : { x: a + (b - a) * u, y: 6 + Math.sin(u * Math.PI) * 30 + balanco * Math.sin(t * 6 + u * 5) * 7 * Math.sin(u * Math.PI) };
}
export const SOFAS = 30;      // altura do assento
export function banco(c, x, l = 190, cor = '#c98f52') {
  elipse(c, x, 5, l * .54, 9, 'rgba(40,52,36,.2)');
  for (const s of [-1, 1]) { caixa(c, x + s * l * .4 - 6, -SOFAS + 4, 12, SOFAS + 2, 3, tom(cor, -.28)); caixa(c, x + s * l * .4 - 5, -SOFAS - 56, 10, 60, 3, tom(cor, -.28)); }
  for (const y of [-SOFAS - 52, -SOFAS - 30]) caixa(c, x - l / 2, y, l, 15, 6, cor, tom(cor, -.35), 2.4);
  caixa(c, x - l / 2 - 5, -SOFAS - 4, l + 10, 15, 6, tom(cor, .12), tom(cor, -.35), 2.4);
}
/** Frente de uma lojinha com a porta (aberta de 0 a 1). */
export function porta(c, x, aberta, { placa = 'maca', cor = '#3f7fd0' } = {}) {
  caixa(c, x - 128, -236, 256, 240, 6, '#fff0d4', '#d9b87c', 4);
  pinta(c, '#d9624a', () => { c.moveTo(x - 146, -226); c.lineTo(x - 116, -290); c.lineTo(x + 116, -290); c.lineTo(x + 146, -226); }); risca(c, '#b94a36', 3, () => { for (let k = -3; k <= 3; k++) { c.moveTo(x + k * 32, -290); c.lineTo(x + k * 40, -226); } });
  caixa(c, x - 104, -156, 62, 66, 5, '#bfe8fb', '#ffffff', 7); figura(c, placa, x - 73, -122, 42);
  caixa(c, x - 30, -218, 60, 50, 12, '#fffaf0', '#c9974a', 4); figura(c, placa, x, -193, 36);
  caixa(c, x - 24, -158, 96, 160, 5, vertical(c, -158, 0, '#6b4a35', '#9a6f4b'), '#a9743f', 7);
  if (aberta > .05) { elipse(c, x + 24, -2, 40, 8, 'rgba(255,226,140,.7)'); pinta(c, 'rgba(255,226,140,.45)', () => { c.moveTo(x - 18, -152); c.lineTo(x + 66, -152); c.lineTo(x + 66, 0); c.lineTo(x - 18, 0); }); }
  const l = 88 * (1 - aberta * 1.42), y = 12 * aberta;   // a folha gira e passa para o lado de fora
  pinta(c, cor, () => { c.moveTo(x + 68, -154); c.lineTo(x + 68 - l, -154 - y); c.lineTo(x + 68 - l, 2 + y); c.lineTo(x + 68, 2); });
  risca(c, tom(cor, -.3), 3, () => { c.moveTo(x + 68, -154); c.lineTo(x + 68 - l, -154 - y); c.lineTo(x + 68 - l, 2 + y); c.lineTo(x + 68, 2); c.closePath(); });
  if (l > 24) { caixa(c, x + 68 - l * .82, -140, l * .62, 54, 4, tom(cor, .22)); elipse(c, x + 68 - l * .86, -72, 5, 5, '#ffd257'); }
}
export function cama(c, x, cor = '#7fb2e5') {
  elipse(c, x, 6, 124, 10, 'rgba(20,24,40,.22)');
  caixa(c, x - 122, -104, 18, 110, 6, '#a9743f', '#7e5232', 3); caixa(c, x + 104, -72, 16, 78, 6, '#a9743f', '#7e5232', 3);
  caixa(c, x - 108, -32, 216, 24, 6, '#a9743f', '#7e5232', 3); caixa(c, x - 108, -52, 216, 24, 9, '#ffffff', '#cfd8e2', 2.5); caixa(c, x - 104, -70, 62, 25, 12, '#fff7e6', '#dccfb4', 2.5);
  return () => { pinta(c, cor, () => { c.moveTo(x - 34, -56); c.quadraticCurveTo(x - 20, -84, x + 30, -80); c.quadraticCurveTo(x + 92, -78, x + 108, -56); c.lineTo(x + 110, -18); c.lineTo(x - 36, -18); }); pinta(c, tom(cor, .4), () => { c.moveTo(x - 36, -58); c.quadraticCurveTo(x - 26, -74, x - 8, -80); c.lineTo(x + 2, -18); c.lineTo(x - 38, -18); }); for (let i = 0; i < 6; i++) figura(c, 'estrela', x + 22 + (i % 3) * 30, -62 + Math.floor(i / 3) * 24, 14); };
}
export function mesa(c, x, l = 150, cor = '#c98f52') {
  elipse(c, x, 5, l * .52, 8, 'rgba(40,52,36,.18)'); for (const s of [-1, 1]) caixa(c, x + s * l * .38 - 6, -50, 12, 54, 3, tom(cor, -.25)); caixa(c, x - l / 2, -62, l, 15, 6, tom(cor, .1), tom(cor, -.35), 2.4);
}
/** Quem fica sentado no banco: os quadris vão para a altura do assento. */
export const alturaSentado = quem => (GENTE[quem] && GENTE[quem].adulto ? 0 : -SOFAS + 17);
