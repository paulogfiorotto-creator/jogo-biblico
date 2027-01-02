// Cenas das histórias da Entrega 8 (Antigo Testamento): Jonas, José do Egito, Ester e Gideão.
// Usam o boneco e as peças de cenas-biblicas.js e cenas-biblicas-2.js; aqui ficam as peças novas (mar, navio, grande
// peixe, camelo, vacas do sonho, abraço, jarro com tocha…). As do Novo Testamento estão em cenas-biblicas-4.js.
// Regras: Deus nunca é desenhado (só luz); as quantidades usadas nas perguntas são desenhadas por código e anotadas.
import { criarAleatorio } from '../util.js';
import { CENAS, FARAO, ceu, pessoa, cabecaDe, grama, ovelha, estrela, chama, anjo, arvore, predios, lencoEgipcio, pao } from './cenas-biblicas.js';
import { GENTE, P, cabecaEm, coroa, rei, noTrono, trono, ajoelhado, curvado, soldado, cavalo, palacio, muralha, palmeira, tenda, rolo, cova, sol, solzinho, brilho, noite, lua, feixe, buzina, cidadeNoMorro } from './cenas-biblicas-2.js';

const CORES_DA_TUNICA = ['#e0455a', '#f59a2e', '#ffd045', '#4fae52', '#3fa7e0', '#7a5ac8', '#e0559a'];
Object.assign(GENTE, {
  jonas: { pele: '#b98256', tunica: '#fff0d0', manto: '#2f9a8f', cabeca: 'faixa', corCabeca: '#2f9a8f', cabelo: '#4a3226', barba: '#4a3226' },
  capitao: { pele: '#c98e62', tunica: '#3a6fb0', manto: '#e0862f', cabeca: 'faixa', corCabeca: '#e0862f', cabelo: '#8f857a', barba: '#a49a8e' },
  marujo1: { pele: '#8f5a36', tunica: '#f3d9a6', manto: null, cabeca: 'faixa', corCabeca: '#d9503f', cabelo: '#1f1815' },
  marujo2: { pele: '#d39b6f', tunica: '#cfe6b0', manto: null, cabeca: 'faixa', corCabeca: '#3f9a5a', cabelo: '#5a3a22' },
  marujo3: { pele: '#b17449', tunica: '#fde6bd', manto: null, cabeca: 'faixa', corCabeca: '#7a5ac8', cabelo: '#2b211c' },
  reiNinive: { pele: '#a86b45', tunica: '#a98d6a', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', barba: '#2b211c' },   // de pano de saco (Jonas 3:6)
  joseMoco: { pele: '#c98e62', tunica: '#e0455a', listras: CORES_DA_TUNICA, manto: null, cabeca: 'cabelo', cabelo: '#4a2e1f' },
  joseSimples: { pele: '#c98e62', tunica: '#eadfc8', manto: null, cabeca: 'cabelo', cabelo: '#4a2e1f' },
  joseEgito: { pele: '#c98e62', tunica: '#fffdf2', manto: null, cabeca: 'faixa', corCabeca: '#f0b92e', cabelo: '#3a2418' },
  jaco: { pele: '#c08552', tunica: '#f3d9a6', manto: '#9a5a3c', cabeca: 'veu', corCabeca: '#efe3cc', barba: '#efebe2' },
  farao: FARAO,
  irmao1: { pele: '#b17449', tunica: '#dfc08a', manto: '#5d8a4a', cabeca: 'faixa', corCabeca: '#5d8a4a', cabelo: '#2b211c', barba: '#2b211c' },
  irmao2: { pele: '#c98e62', tunica: '#e9d2a2', manto: '#a8502f', cabeca: 'veu', corCabeca: '#a8502f', barba: '#4a2e1f' },
  irmao3: { pele: '#8f5a36', tunica: '#d9b67c', manto: '#3f6f9a', cabeca: 'faixa', corCabeca: '#3f6f9a', cabelo: '#1f1815', barba: '#1f1815' },
  irmao4: { pele: '#d39b6f', tunica: '#ead7ae', manto: '#7a5a8a', cabeca: 'veu', corCabeca: '#7a5a8a', barba: '#5a3a22' },
  benjamim: { pele: '#d39b6f', tunica: '#9fd36a', manto: null, cabeca: 'cabelo', cabelo: '#5a3a22' },
  ester: { pele: '#d39b6f', tunica: '#9a5ac8', manto: '#ffd166', cabeca: 'veu', corCabeca: '#f5b6d6' },
  mardoqueu: { pele: '#b17449', tunica: '#f0dcb4', manto: '#3a78b5', cabeca: 'faixa', corCabeca: '#3a78b5', cabelo: '#5a4a40', barba: '#6a5a4e' },
  mardoqueuSaco: { pele: '#b17449', tunica: '#a98d6a', manto: null, cabeca: 'cabelo', cabelo: '#5a4a40', barba: '#6a5a4e' },   // pano de saco (Ester 4:1)
  mardoqueuReal: { pele: '#b17449', tunica: '#4fb0ea', manto: '#ffffff', cabeca: 'cabelo', cabelo: '#5a4a40', barba: '#6a5a4e' },   // azul-celeste e branco (8:15)
  hama: { pele: '#c98e62', tunica: '#5a3f7a', manto: '#c9402f', cabeca: 'faixa', corCabeca: '#c9402f', cabelo: '#17110f', barba: '#17110f' },
  assuero: { pele: '#a86b45', tunica: '#b8324a', manto: '#f0c040', cabeca: 'cabelo', cabelo: '#3a281e', barba: '#3a281e' },
  hata: { pele: '#8f5a36', tunica: '#fde6bd', manto: '#3f9a8a', cabeca: 'cabelo', cabelo: '#1f1815' },
  gideao: { pele: '#b98256', tunica: '#f0d9a8', manto: '#6a9a3f', cabeca: 'faixa', corCabeca: '#6a9a3f', cabelo: '#5a3a22' },
  pura: { pele: '#d39b6f', tunica: '#d9a866', manto: null, cabeca: 'cabelo', cabelo: '#2b211c' },
  midia1: { pele: '#a86b45', tunica: '#7d5a9c', manto: '#3f3566', cabeca: 'veu', corCabeca: '#3f3566', barba: '#1f1815' },
  midia2: { pele: '#8f5a36', tunica: '#9c5a6a', manto: '#5a2f3f', cabeca: 'veu', corCabeca: '#5a2f3f', barba: '#1f1815' },
});
// Homens de Gideão (servem também para as cenas em que alguém aparece de joelhos)
Object.assign(GENTE, {
  valente1: { pele: '#8f5a36', tunica: '#f3d9a6', manto: null, cabeca: 'faixa', corCabeca: '#d9503f', cabelo: '#1f1815' },
  valente2: { pele: '#d39b6f', tunica: '#fde6bd', manto: null, cabeca: 'faixa', corCabeca: '#3a86c8', cabelo: '#5a3a22' },
  valente3: { pele: '#b17449', tunica: '#eccb93', manto: null, cabeca: 'faixa', corCabeca: '#e0862f', cabelo: '#2b211c', barba: '#2b211c' },
  valente4: { pele: '#c98e62', tunica: '#fff0d0', manto: null, cabeca: 'faixa', corCabeca: '#7a5ac8', cabelo: '#3b2a22' },
});
const HOMENS = [['#c98e62', '#f3d9a6', '#b5423a'], ['#8f5a36', '#e9d2a2', '#4f86b5'], ['#d39b6f', '#fde6bd', '#8a6f3c'], ['#a86b45', '#eccb93', '#6a9a3f'], ['#b17449', '#fff0d0', '#a85a8a'], ['#c08552', '#dfc08a', '#2f8f8a']];
/** Homem comum, sempre com as mesmas cores para o mesmo número. */
export const homem = (i, extras) => { const [pele, tunica, cor] = HOMENS[i % HOMENS.length]; return pessoa({ pele, tunica, manto: i % 2 ? cor : null, cabeca: 'faixa', corCabeca: cor, cabelo: i % 3 ? '#2b211c' : '#5a3a22', barba: i % 3 === 1 ? '#3b2a22' : null, faixaAtras: true, ...extras }); };

// ---------- Mar, navio e chuva ----------
/** Fileira de ondinhas na altura y. */
export const ondas = (y, passo, alt, cor, larg = 4, op = 0.8, dx = 0) => {
  let d = `M${-passo + dx} ${y}`;
  for (let x = -passo + dx; x < 800 + passo; x += passo) d += ` q${passo / 2} ${-alt} ${passo} 0`;
  return `<path d="${d}" stroke="${cor}" stroke-width="${larg}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
};
export function mar(y, { claro = '#6fdcf0', cor = '#2fb0dc', fundo = '#1b7fb8', id = 'mar', brilhoOndas = 1 } = {}) {
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset=".4" stop-color="${cor}"/><stop offset="1" stop-color="${fundo}"/></linearGradient></defs><rect x="0" y="${y}" width="800" height="${500 - y}" fill="url(#${id})"/>`;
  for (let i = 0, yy = y + 18; yy < 492; i++, yy += 26 + i * 7) s += ondas(yy, 74 + i * 22, 7 + i * 2, '#eafcff', 3 + i * 0.5, (0.62 - i * 0.07) * brilhoOndas, (i * 37) % 70);
  return s;
}
/** Uma camada de ondas altas de tempestade, com espuma na crista. */
export function ondaBrava(y, amp, passo, cor, dx = 0, espuma = '#eef9ff') {
  let d = `M-60 520 L-60 ${y}`, c = '';
  for (let x = -60 + dx - passo; x < 860; x += passo) {
    d += ` L${x} ${y} C${x + passo * 0.3} ${y} ${x + passo * 0.36} ${y - amp} ${x + passo * 0.66} ${y - amp} C${x + passo * 0.56} ${y - amp * 0.55} ${x + passo * 0.78} ${y} ${x + passo} ${y}`;
    c += `<path d="M${x + passo * 0.27} ${y - amp * 0.42} C${x + passo * 0.38} ${y - amp * 0.94} ${x + passo * 0.52} ${y - amp * 1.02} ${x + passo * 0.67} ${y - amp}" stroke="${espuma}" stroke-width="${amp * 0.13}" fill="none" stroke-linecap="round"/><circle cx="${x + passo * 0.7}" cy="${y - amp * 0.84}" r="${amp * 0.07}" fill="${espuma}"/><circle cx="${x + passo * 0.64}" cy="${y - amp * 0.72}" r="${amp * 0.05}" fill="${espuma}"/>`;
  }
  return `<path d="${d} L860 520z" fill="${cor}"/>${c}`;
}
export const ceuBravo = (id = 'cb') => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34405f"/><stop offset="1" stop-color="#8fa3bd"/></linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>` +
  [[110, 52, 1.25, '#47536f'], [330, 36, 1.5, '#3c4763'], [570, 50, 1.4, '#47536f'], [740, 40, 1.2, '#3c4763']].map(([x, y, e, c]) => `<g transform="translate(${x} ${y}) scale(${e})" fill="${c}"><ellipse cx="0" cy="14" rx="92" ry="24"/><circle cx="-38" cy="0" r="30"/><circle cx="4" cy="-14" r="38"/><circle cx="46" cy="0" r="28"/></g>`).join('');
export const chuva = (rnd, n = 70, y1 = 440) => Array.from({ length: n }, () => { const x = rnd.entre(0, 820), y = rnd.entre(70, y1); return `<path d="M${x} ${y}l-9 25" stroke="#dcecf8" stroke-width="2.6" stroke-linecap="round" opacity=".62"/>`; }).join('');
export const raio = (x, y, s = 1) => `<path d="M${x} ${y} l${-22 * s} ${52 * s} h${20 * s} l${-18 * s} ${54 * s} l${52 * s} ${-70 * s} h${-22 * s} l${20 * s} ${-36 * s}z" fill="#fff3a0" stroke="#ffd84a" stroke-width="${3 * s}" stroke-linejoin="round"/>`;

/** Navio de carga antigo, de lado (y = linha d'água). `dentro` é desenhado atrás da borda; `corte`, por cima do casco. */
export function navio(x, y, s = 1, { tomba = 0, dentro = '', corte = '', recolhida = false, remos = 0, vela = '#fff3d6', faixa = '#e0684f' } = {}) {
  let g = `<g transform="translate(${x} ${y}) rotate(${tomba}) scale(${s})"><path d="M0 -50V-318" stroke="#8a5320" stroke-width="12" stroke-linecap="round"/>`;
  if (recolhida) g += `<path d="M-124 -284H124" stroke="#8a5320" stroke-width="9" stroke-linecap="round"/><path d="M-112 -276 q28 20 56 0 q28 20 56 0 q28 20 56 0 q28 20 56 0" stroke="${vela}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
  else {
    g += `<path d="M-124 -300H124" stroke="#8a5320" stroke-width="9" stroke-linecap="round"/><path d="M-114 -296 Q-92 -206 -122 -122 Q0 -96 122 -122 Q150 -206 114 -296z" fill="${vela}" stroke="#d9b878" stroke-width="4"/>`;
    for (const k of [-0.62, 0, 0.62]) g += `<path d="M${114 * k - 13} -294 Q${128 * k - 10} -206 ${122 * k - 13} ${-106 - Math.abs(k) * 12} h26 Q${128 * k + 18} -206 ${114 * k + 13} -294z" fill="${faixa}" opacity=".82"/>`;
  }
  g += dentro;
  g += `<path d="M-198 -66 Q-206 -112 -242 -136 Q-196 -144 -168 -86 Q0 -68 164 -86 Q194 -136 240 -136 Q212 -108 204 -66 Q186 16 128 28 H-128 Q-182 12 -198 -66z" fill="#b06a30" stroke="#7a4520" stroke-width="5" stroke-linejoin="round"/><path d="M-190 -72 Q0 -46 196 -72" stroke="#ffcf7a" stroke-width="9" fill="none"/><path d="M-186 -40 Q0 -16 192 -40M-172 -12 Q0 12 178 -12" stroke="#8a4f22" stroke-width="3.5" fill="none" opacity=".75"/>`;
  g += corte;
  for (let i = 0; i < remos; i++) { const rx = -110 + i * (220 / Math.max(1, remos - 1)); g += `<path d="M${rx} -44 L${rx - 46} 46" stroke="#d9a35e" stroke-width="7" stroke-linecap="round"/><ellipse cx="${rx - 51}" cy="54" rx="8" ry="16" fill="#d9a35e" transform="rotate(27 ${rx - 51} 54)"/>`; }
  return g + `</g>`;
}
/** Barco de pesca, de lado (y = linha d'água). */
export function barcoPesca(x, y, s = 1, { tomba = 0, dentro = '', mastro = true, vela = false, casco = '#b8712f', espelhar = false } = {}) {
  let g = `<g transform="translate(${x} ${y}) rotate(${tomba}) scale(${espelhar ? -s : s} ${s})">`;
  if (mastro) g += `<path d="M20 -40V-236" stroke="#8a5320" stroke-width="9" stroke-linecap="round"/>`;
  if (vela) g += `<path d="M26 -228 Q128 -178 132 -76 Q76 -66 26 -76z" fill="#fff3d6" stroke="#d9b878" stroke-width="3"/><path d="M12 -218 Q-58 -160 -66 -78 Q-20 -70 12 -76z" fill="#ffe3b0" stroke="#d9b878" stroke-width="3"/>`;
  g += dentro;
  return g + `<path d="M-172 -62 Q-182 -84 -196 -94 Q-160 -98 -144 -66 Q0 -50 142 -66 Q160 -100 198 -98 Q182 -78 172 -52 Q150 14 102 22 H-102 Q-152 12 -172 -62z" fill="${casco}" stroke="#7a4520" stroke-width="4.5" stroke-linejoin="round"/><path d="M-164 -58 Q0 -36 166 -58" stroke="#ffd08a" stroke-width="8" fill="none"/><path d="M-154 -26 Q0 -4 158 -26" stroke="#8a4f22" stroke-width="3.2" fill="none" opacity=".75"/></g>`;
}
/** Espuma na linha d'água, na frente do casco. */
export const espuma = (x, y, l, cor = '#eafcff') => `<path d="M${x - l} ${y} q${l * 0.25} ${-12} ${l * 0.5} 0 t${l * 0.5} 0 t${l * 0.5} 0 t${l * 0.5} 0" stroke="${cor}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`;

/** Pessoa dormindo deitada (cabeça à esquerda; y = chão). */
export function deitado(nome, { x, y, h, espelhar = false, travesseiro = null }) {
  const g = GENTE[nome], r = h * 0.15, cx = -h * 0.37, cy = -h * 0.17;
  let s = `<g transform="translate(${x} ${y}) scale(${espelhar ? -1 : 1} 1)"><ellipse cx="${h * 0.06}" cy="2" rx="${h * 0.56}" ry="${h * 0.05}" fill="rgba(40,30,30,.25)"/>`;
  if (travesseiro) s += `<rect x="${-h * 0.66}" y="${-h * 0.14}" width="${h * 0.56}" height="${h * 0.155}" rx="${h * 0.07}" fill="${travesseiro}" stroke="rgba(90,50,20,.35)" stroke-width="2"/>`;
  s += `<ellipse cx="${h * 0.6}" cy="${-h * 0.05}" rx="${h * 0.04}" ry="${h * 0.06}" fill="#6b4f3a"/><path d="M${-h * 0.26} ${-h * 0.25} Q${h * 0.02} ${-h * 0.33} ${h * 0.3} ${-h * 0.2} Q${h * 0.52} ${-h * 0.14} ${h * 0.58} ${-h * 0.11} V0 H${-h * 0.24} Q${-h * 0.32} ${-h * 0.12} ${-h * 0.26} ${-h * 0.25}z" fill="${g.tunica}"/>`;
  if (g.manto) s += `<path d="M${-h * 0.22} ${-h * 0.26} Q${h * 0.02} ${-h * 0.33} ${h * 0.3} ${-h * 0.2} Q${h * 0.52} ${-h * 0.14} ${h * 0.58} ${-h * 0.11} V${-h * 0.03} Q${h * 0.2} ${-h * 0.12} ${-h * 0.22} ${-h * 0.26}z" fill="${g.manto}"/>`;
  s += `<path d="M${-h * 0.14} ${-h * 0.18} L${h * 0.1} ${-h * 0.09}" stroke="${g.tunica}" stroke-width="${h * 0.075}" stroke-linecap="round"/><path d="M${-h * 0.14} ${-h * 0.15} L${h * 0.1} ${-h * 0.06}" stroke="#5a2f10" stroke-width="${h * 0.01}" opacity=".3"/><circle cx="${h * 0.12}" cy="${-h * 0.085}" r="${h * 0.034}" fill="${g.pele}"/>`;
  return s + `<g transform="rotate(-62 ${cx} ${cy})">${cabecaDe({ x: cx, cy, r, h, pele: g.pele, cabeca: g.cabeca, corCabeca: g.corCabeca, cabelo: g.cabelo, barba: g.barba, olhos: 'fechados', vista: g.rosto === false ? 'costas' : 'frente', rosto: g.rosto !== false })}</g></g>`;
}
/** Duas pessoas abraçadas: `a` à esquerda e `b` à direita, um de frente para o outro. */
export function abraco(a, b, { x, y, h, hb = h, extrasA = {}, extrasB = {} }) {
  const ga = GENTE[a], gb = GENTE[b], d = h * 0.17, oa = y - h + h * 0.3075, ob = y - hb + hb * 0.3075;
  let s = P(b, { x: x + d, y, h: hb, vista: 'lado', espelhar: true, bracos: 'nenhum', ...extrasB }) + P(a, { x: x - d, y: y + 3, h, vista: 'lado', bracos: 'nenhum', ...extrasA });
  s += `<path d="M${x - d - h * 0.05} ${oa + h * 0.05} Q${x + d * 0.2} ${oa + h * 0.13} ${x + d + h * 0.11} ${oa + h * 0.1}" stroke="${ga.listras ? ga.listras[1] : ga.tunica}" stroke-width="${h * 0.078}" stroke-linecap="round" fill="none"/><path d="M${x - d - h * 0.05} ${oa + h * 0.085} Q${x + d * 0.2} ${oa + h * 0.165} ${x + d + h * 0.1} ${oa + h * 0.135}" stroke="#5a2f10" stroke-width="${h * 0.01}" fill="none" opacity=".3"/><circle cx="${x + d + h * 0.135}" cy="${oa + h * 0.1}" r="${h * 0.036}" fill="${ga.pele}"/>`;
  return s + `<path d="M${x + d + hb * 0.03} ${ob + hb * 0.2} Q${x} ${ob + hb * 0.26} ${x - d - hb * 0.1} ${ob + hb * 0.22}" stroke="${gb.tunica}" stroke-width="${hb * 0.078}" stroke-linecap="round" fill="none"/><path d="M${x + d + hb * 0.03} ${ob + hb * 0.235} Q${x} ${ob + hb * 0.295} ${x - d - hb * 0.1} ${ob + hb * 0.255}" stroke="#5a2f10" stroke-width="${hb * 0.01}" fill="none" opacity=".3"/><circle cx="${x - d - hb * 0.125}" cy="${ob + hb * 0.215}" r="${hb * 0.036}" fill="${gb.pele}"/>`;
}
/** Alguém com meio corpo dentro da água: acima da linha y aparece inteiro; abaixo, clarinho. */
export const naAgua = (desenho, x, y) => { const d = desenho.replace(/<ellipse[^>]*rgba\(40,50,30[^>]*>/, ''); return `<ellipse cx="${x}" cy="${y}" rx="76" ry="14" fill="#eafcff" opacity=".7"/><clipPath id="fora"><rect x="0" y="0" width="800" height="${y}"/></clipPath><clipPath id="dentro"><rect x="0" y="${y}" width="800" height="300"/></clipPath><g clip-path="url(#dentro)" opacity=".28">${d}</g><g clip-path="url(#fora)">${d}</g>`; };
export const lagrima = (x, y, s = 1) => `<path d="M${x} ${y} q${-4 * s} ${8 * s} 0 ${10 * s} q${4 * s} ${-2 * s} 0 ${-10 * s}z" fill="#5fc0f2" stroke="#2f8fd0" stroke-width="${s}"/>`;
/** Inclina um desenho (quem corre, quem puxa). */
export const inclinar = (desenho, ang, x, y) => `<g transform="rotate(${ang} ${x} ${y})">${desenho}</g>`;

// ---------- Animais e objetos ----------
function grandePeixe(x, y, s = 1, { janela = '' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M212 -6 Q268 -96 316 -92 Q296 -40 300 -4 Q302 44 318 88 Q262 84 212 18z" fill="#2f86b8"/><path d="M-10 -132 Q46 -214 128 -182 Q104 -150 96 -116z" fill="#2f86b8"/><path d="M-30 120 Q6 182 84 176 Q62 146 64 112z" fill="#2f86b8"/>
    <path d="M-262 4 Q-236 -120 -60 -138 Q118 -150 226 -14 Q240 4 226 20 Q120 152 -60 138 Q-210 126 -262 4z" fill="#46a9d8"/><path d="M-250 30 Q-200 118 -60 130 Q110 142 214 26 Q110 84 -50 76 Q-180 70 -250 30z" fill="#d7f3fb"/>
    ${[0, 1, 2, 3].map(l => Array.from({ length: 5 - (l > 2 ? 2 : 0) }, (_, i) => `<path d="M${68 + i * 32 - l * 8} ${-96 + l * 26} q12 12 0 24" stroke="#2f8fc2" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`).join('')).join('')}
    <path d="M-258 22 Q-214 44 -168 26" stroke="#1f5f88" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-182" cy="-32" r="21" fill="#fff"/><circle cx="-186" cy="-30" r="12" fill="#1d3550"/><circle cx="-190" cy="-35" r="4" fill="#fff"/><path d="M-206 -62 q22 -14 44 -2" stroke="#1f5f88" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-150" cy="10" rx="14" ry="9" fill="#ff9f8a" opacity=".5"/>${janela}</g>`;
}
export function camelo(x, y, s = 1, { espelhar = false, carga = '#d9503f' } = {}) {
  const perna = (px, c) => `<path d="M${px} -52 V-6" stroke="${c}" stroke-width="10" stroke-linecap="round"/><ellipse cx="${px + 2}" cy="-3" rx="8" ry="4" fill="#8a5f30"/>`;
  let g = `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><ellipse cx="4" cy="2" rx="62" ry="7" fill="rgba(60,40,20,.22)"/>${perna(-34, '#b98745')}${perna(30, '#b98745')}`;
  g += `<path d="M-50 -66 Q-46 -92 -18 -92 Q-4 -130 14 -94 Q44 -92 48 -70 Q50 -48 30 -44 H-32 Q-52 -46 -50 -66z" fill="#d9a55c"/><path d="M40 -76 Q62 -62 70 -92 Q74 -122 88 -126" stroke="#d9a55c" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M78 -134 Q88 -146 104 -138 Q118 -134 116 -124 Q108 -116 88 -118z" fill="#d9a55c"/><path d="M82 -138 l-3 -10 l9 5z" fill="#b98745"/><circle cx="94" cy="-131" r="2.6" fill="#2b1b10"/><path d="M106 -121 q5 2 9 -1" stroke="#8a5f30" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-50 -70 q-12 14 -8 30" stroke="#b98745" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  g += perna(-22, '#d9a55c') + perna(40, '#d9a55c');
  if (carga) g += `<path d="M-30 -94 Q-2 -138 26 -94 L32 -62 H-34z" fill="${carga}"/><path d="M-32 -72 H31" stroke="#ffd98f" stroke-width="6"/><path d="M-31 -62 l4 9 l6 -9 l5 9 l6 -9 l5 9 l6 -9 l5 9 l6 -9 l5 9 l6 -9 l5 9" stroke="#ffd98f" stroke-width="3" fill="none"/>`;
  return g + '</g>';
}
export function vaca(x, y, s = 1, { gorda = true, espelhar = false } = {}) {
  const ry = gorda ? 27 : 14, cor = gorda ? '#fff6e6' : '#d9c3a4', mancha = gorda ? '#a8642f' : '#9a8468', perna = gorda ? 10 : 5.5;
  let g = `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><ellipse cx="0" cy="1" rx="44" ry="5" fill="rgba(60,40,60,.18)"/>`;
  for (const px of [-27, -14, 15, 28]) g += `<path d="M${px} -30V-3" stroke="${px % 2 ? cor : '#e2cfae'}" stroke-width="${perna}" stroke-linecap="round"/>`;
  g += `<path d="M-38 -46 q-12 8 -9 26" stroke="${mancha}" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-42" rx="40" ry="${ry}" fill="${cor}" stroke="#b9986a" stroke-width="2"/>`;
  g += gorda ? `<ellipse cx="-14" cy="-50" rx="14" ry="10" fill="${mancha}"/><ellipse cx="14" cy="-34" rx="11" ry="8" fill="${mancha}"/><ellipse cx="-4" cy="-17" rx="8" ry="4.5" fill="#f2a7a0"/>` : `<path d="M-20 -50v15M-10 -52v19M0 -52v19M10 -51v17" stroke="#a98f6c" stroke-width="2.6" stroke-linecap="round"/>`;
  return g + `<path d="M34 -60 q-4 -12 -12 -12M54 -62 q6 -10 12 -9" stroke="#e8dcc0" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="45" cy="-52" rx="13" ry="${gorda ? 14 : 12}" fill="${cor}" stroke="#b9986a" stroke-width="2"/><ellipse cx="47" cy="-43" rx="${gorda ? 11 : 9}" ry="6.5" fill="#f6b8ae"/><circle cx="41" cy="-55" r="2.3" fill="#2b1b10"/><circle cx="51" cy="-55" r="2.3" fill="#2b1b10"/><circle cx="44" cy="-43" r="1.4" fill="#a8605a"/><circle cx="51" cy="-43" r="1.4" fill="#a8605a"/></g>`;
}
const saco = (x, y, s = 1, aberto = true) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="1" rx="30" ry="6" fill="rgba(60,40,20,.22)"/><path d="M-26 0 Q-34 -34 -18 -48 H18 Q34 -34 26 0z" fill="#e8cf9a" stroke="#b9935a" stroke-width="2.5"/>${aberto ? `<ellipse cx="0" cy="-48" rx="19" ry="8" fill="#f5c33b" stroke="#b9935a" stroke-width="2.5"/><path d="M-12 -52q4 -6 8 0q4 -7 8 0q4 -6 8 0" stroke="#fbe08a" stroke-width="3" fill="none"/>` : `<path d="M-14 -48 Q0 -62 14 -48 L8 -42 H-8z" fill="#d9ba7c" stroke="#b9935a" stroke-width="2"/>`}</g>`;
/** Celeiro egípcio em forma de colmeia. */
const celeiro = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="2" rx="76" ry="9" fill="rgba(60,40,20,.2)"/><path d="M-66 0 V-66 Q-66 -142 0 -156 Q66 -142 66 -66 V0z" fill="#f0d5a0" stroke="#c39a5c" stroke-width="4"/><path d="M26 -146 Q66 -128 66 -66 V0 H34 V-70 Q36 -120 26 -146z" fill="#a8702c" opacity=".14"/><rect x="-15" y="-46" width="30" height="46" rx="4" fill="#8a5a2c"/><rect x="-12" y="-118" width="24" height="22" rx="4" fill="#8a5a2c"/><path d="M-62 -62 H62M-60 -84 H60" stroke="#d9605a" stroke-width="5"/></g>`;
const monteDeTrigo = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="96" ry="9" fill="rgba(60,40,20,.2)"/><path d="M-90 0 Q-46 -24 -24 -60 Q0 -92 26 -60 Q48 -22 90 0z" fill="#f2bd34"/><path d="M-58 -10 Q-22 -32 -6 -66M10 -8 q10 -22 8 -46M44 -8 q-4 -14 -14 -26" stroke="#ffe08a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>${[[-50, -12], [-20, -26], [0, -50], [22, -30], [52, -10], [-4, -12], [30, -12]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="3" fill="#c98f1e" transform="rotate(-24 ${a} ${b})"/>`).join('')}</g>`;
const piramides = y => `<path d="M560 ${y} L640 ${y - 112} L722 ${y}z" fill="#f0cb82"/><path d="M640 ${y - 112} L722 ${y} H668z" fill="#c9974e" opacity=".55"/><path d="M684 ${y} L742 ${y - 78} L800 ${y}z" fill="#ecc27a"/><path d="M742 ${y - 78} L800 ${y} H762z" fill="#c9974e" opacity=".55"/>`;
const colar = ({ x, y, h }) => { const o = y - h + h * 0.3; return `<path d="M${x - h * 0.1} ${o} Q${x} ${o + h * 0.13} ${x + h * 0.1} ${o}" stroke="#f0b92e" stroke-width="${h * 0.032}" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${o + h * 0.08}" r="${h * 0.026}" fill="#3fa7e0" stroke="#b87a14" stroke-width="1.5"/>`; };
const governador = p => P('joseEgito', p) + colar(p);
/** Nuvem do sonho, com bolinhas saindo de quem sonha ou conta. */
const nuvemDoSonho = (x, y, l, a, dentro, bolinhas = []) => `<g fill="#fffdf4" stroke="#cfe0f0" stroke-width="4">${bolinhas.map(([bx, by, r]) => `<circle cx="${bx}" cy="${by}" r="${r}"/>`).join('')}<path d="M${x - l * 0.44} ${y + a * 0.3} Q${x - l * 0.58} ${y} ${x - l * 0.42} ${y - a * 0.22} Q${x - l * 0.36} ${y - a * 0.56} ${x - l * 0.14} ${y - a * 0.44} Q${x + l * 0.02} ${y - a * 0.64} ${x + l * 0.2} ${y - a * 0.45} Q${x + l * 0.42} ${y - a * 0.56} ${x + l * 0.44} ${y - a * 0.2} Q${x + l * 0.6} ${y + a * 0.04} ${x + l * 0.43} ${y + a * 0.32} Q${x + l * 0.3} ${y + a * 0.56} ${x + l * 0.06} ${y + a * 0.44} Q${x - l * 0.14} ${y + a * 0.58} ${x - l * 0.26} ${y + a * 0.43} Q${x - l * 0.4} ${y + a * 0.48} ${x - l * 0.44} ${y + a * 0.3}z"/></g>${dentro}`;
const areia = (y, cor = '#f0cb82') => `<path d="M0 ${y} Q200 ${y - 22} 420 ${y - 6} T800 ${y - 12} V500 H0z" fill="${cor}"/>`;
const campo = (rnd, y, cor = '#8ed267', n = 50) => `<path d="M0 ${y} Q200 ${y - 24} 420 ${y - 6} T800 ${y - 14} V500 H0z" fill="${cor}"/>` + grama(rnd, y + 12, 500, n, '#5fae46');

// ---------- Jonas (Jonas 1 a 4) ----------
Object.assign(CENAS, {
  // O porto: Jonas anda depressa para o navio (2 marinheiros esperam)
  'jn1-fuga'() {
    const rnd = criarAleatorio(801);
    let s = ceu('na', '#6fcbf3', '#e4f8f4') + sol(96, 84, 34) + `<path d="M0 262 Q120 226 250 252 V300 H0z" fill="#9ed67a"/>` + cidadeNoMorro(112, 250, 0.46) + mar(262, { id: 'ma' });
    s += navio(566, 414, 1.02, { dentro: P('marujo1', { x: -96, y: -34, h: 126, vista: 'lado', espelhar: true, bracos: [0.3, 2.2] }) + P('marujo2', { x: 92, y: -32, h: 126, vista: 'frente' }) }) + espuma(566, 444, 176);
    s += `<path d="M0 384 H330 L366 500 H0z" fill="#e3bd82"/><path d="M0 384 H330 L338 410 H0z" fill="#f6d9a4"/><path d="M0 412H338M60 414v86M150 414v86M244 414v86M0 456H352" stroke="#b98d4e" stroke-width="3.5" opacity=".75"/><path d="M300 400 L424 356" stroke="#8a5320" stroke-width="15" stroke-linecap="round"/><path d="M300 396 L424 352" stroke="#d9a35e" stroke-width="5" stroke-linecap="round"/>`;
    s += `<g transform="translate(54 404)"><rect x="-34" y="-46" width="68" height="46" rx="4" fill="#c98542" stroke="#8a5320" stroke-width="3"/><path d="M-34 -46 L34 0M34 -46 L-34 0" stroke="#8a5320" stroke-width="3"/></g>`;
    s += inclinar(P('jonas', { x: 214, y: 470, h: 226, vista: 'lado', bracos: [0.5, 1] }), 5, 214, 470);
    return s + `<path d="M150 340 Q128 352 130 384 Q150 400 172 384 Q178 352 158 340z" fill="#c9603f" stroke="#8a3f26" stroke-width="3"/><path d="M152 340 Q176 318 206 322" stroke="#8a5320" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  },
  // Tempestade: em cima, marinheiros com medo; no fundo do navio, Jonas dorme e o capitão chega
  'jn1-tempestade'() {
    const rnd = criarAleatorio(802);
    let s = ceuBravo('nb') + raio(486, 84, 0.95) + chuva(rnd, 60, 330) + ondaBrava(330, 66, 190, '#3f78a8', 30);
    const porao = `<path d="M-116 -50 H116 Q114 8 84 18 H-84 Q-114 8 -116 -50z" fill="#4a2c16" stroke="#ffcf7a" stroke-width="4"/><path d="M-106 12 H106" stroke="#8a5a2c" stroke-width="6"/>` + `<circle cx="36" cy="-32" r="26" fill="#ffc65a" opacity=".35"/><path d="M36 -50v10" stroke="#d9a35e" stroke-width="2"/>${chama(36, -24, 0.42)}` + deitado('jonas', { x: -28, y: 12, h: 92 }) + P('capitao', { x: 74, y: 13, h: 62, vista: 'lado', espelhar: true, bracos: [0.2, 1.5], boca: 'admirada' });
    s += navio(390, 356, 1.52, { tomba: -5, recolhida: true, corte: porao, dentro: P('marujo1', { x: -98, y: -44, h: 92, vista: 'frente', bracos: 'erguidos', boca: 'susto' }) + P('marujo2', { x: 118, y: -50, h: 92, vista: 'lado', bracos: [0.6, 1.9], boca: 'susto' }) + P('marujo3', { x: -40, y: -44, h: 90, vista: 'frente', bracos: [2.4, 0.5], boca: 'susto' }) });
    s += `<g transform="translate(704 262) rotate(24)"><rect x="-27" y="-24" width="54" height="46" rx="4" fill="#c98542" stroke="#8a5320" stroke-width="3"/><path d="M-27 -24 L27 22M27 -24 L-27 22" stroke="#8a5320" stroke-width="3"/></g><path d="M640 232 q20 -8 34 4M646 256 q14 -6 24 0" stroke="#dcecf8" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return s + ondaBrava(474, 50, 210, '#235a8c', -40) + chuva(rnd, 22, 420);
  },
  // O mar fica calmo; os 3 marinheiros olham; o grande peixe chega por baixo
  'jn1-mar'() {
    let s = ceu('nc', '#6fcbf3', '#e4f8f4') + `<g transform="translate(690 62)" fill="#8fa3bd" opacity=".8"><ellipse cx="0" cy="14" rx="86" ry="20"/><circle cx="-30" cy="2" r="26"/><circle cx="14" cy="-8" r="32"/></g>` + sol(120, 86, 36) + mar(252, { id: 'mc' });
    s += navio(250, 372, 0.94, { dentro: P('marujo1', { x: -90, y: -34, h: 128, vista: 'lado', boca: 'admirada' }) + P('marujo2', { x: 0, y: -28, h: 130, vista: 'lado', bracos: [0.3, 1.5], boca: 'admirada' }) + P('capitao', { x: 92, y: -32, h: 130, vista: 'lado', bracos: [0.3, 1.2], boca: 'admirada' }) }) + espuma(250, 400, 170);
    s += `<path d="M470 500 Q520 424 640 426 Q744 430 800 482 V500z" fill="#1d6fa4" opacity=".75"/><circle cx="574" cy="456" r="13" fill="#eafcff"/><circle cx="571" cy="457" r="7" fill="#163a58"/>`;
    s += naAgua(P('jonas', { x: 566, y: 434, h: 176, vista: 'frente', bracos: [2.5, 2.5] }), 566, 354) + espuma(566, 362, 84);
    return s + [[502, 300], [636, 306], [486, 330], [654, 332], [534, 276]].map(([x, y]) => `<path d="M${x} ${y} q-5 10 0 13 q5 -3 0 -13z" fill="#eafcff"/>`).join('');
  },
  // Exatamente 3 sóis e 3 luas no alto (três dias e três noites); Jonas ora dentro do peixe
  'jn2-peixe'() {
    const rnd = criarAleatorio(804);
    let s = `<defs><linearGradient id="nf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbfe6"/><stop offset="1" stop-color="#14507f"/></linearGradient></defs><rect width="800" height="500" fill="#bfeafa"/><rect y="86" width="800" height="414" fill="url(#nf)"/>` + ondas(90, 80, 12, '#eafcff', 6, 0.9);
    [0, 1, 2].forEach(i => { s += solzinho(118 + i * 226, 42, 18) + `<circle cx="${228 + i * 226}" cy="42" r="26" fill="#23336f"/>` + lua(228 + i * 226, 42, 15, '#23336f'); });
    s += `<path d="M120 100 L60 500 H190 L170 100zM520 100 L560 500 H690 L590 100z" fill="#fff" opacity=".09"/>`;
    for (const [x, h, c] of [[36, 120, '#2f9a5f'], [66, 84, '#3fb573'], [742, 136, '#2f9a5f'], [770, 92, '#3fb573'], [704, 70, '#3fb573']]) s += `<path d="M${x} 500 q-16 ${-h * 0.3} 0 ${-h * 0.5} q16 ${-h * 0.2} 0 ${-h * 0.5}" stroke="${c}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    const janela = `<ellipse cx="18" cy="4" rx="116" ry="92" fill="#ffe3a8" stroke="#eafcff" stroke-width="6"/><ellipse cx="18" cy="4" rx="84" ry="66" fill="#fff6d0" opacity=".8"/><path d="M-84 52 Q18 84 120 52 Q92 96 18 96 Q-56 96 -84 52z" fill="#8fd6ee"/>` + ajoelhado('jonas', { x: 18, y: 72, h: 168 });
    s += grandePeixe(404, 300, 1.12, { janela });
    for (let i = 0; i < 9; i++) s += `<circle cx="${rnd.entre(60, 140)}" cy="${rnd.entre(130, 300)}" r="${rnd.entre(4, 11)}" fill="none" stroke="#dff6ff" stroke-width="3" opacity=".8"/>`;
    return s;
  },
  // Jonas entra na cidade grande e fala com o povo (5 pessoas ouvindo)
  'jn3-ninive'() {
    const rnd = criarAleatorio(805);
    let s = ceu('nd', '#6fcbf3', '#e4f8f4') + predios(rnd, 214, '#fbdfa6') + muralha(-10, 810, 196, 380, { torres: [70, 250, 560, 740], portao: 400, aberto: true });
    s += `<path d="M0 376 H800 V500 H0z" fill="#f0cb82"/><path d="M358 378 H442 L560 500 H250z" fill="#f9e2b0"/><path d="M0 378H800" stroke="#d9a659" stroke-width="5"/>` + grama(rnd, 396, 490, 16, '#c79650');
    s += homem(0, { x: 560, y: 444, h: 176, vista: 'lado', espelhar: true, boca: 'admirada' }) + pessoa({ x: 642, y: 452, h: 170, pele: '#c98e62', tunica: '#fde6bd', manto: '#d8567a', cabeca: 'veu', corCabeca: '#f08aa3', vista: 'lado', espelhar: true, boca: 'admirada' }) + homem(3, { x: 720, y: 446, h: 182, vista: 'lado', espelhar: true });
    s += homem(1, { x: 590, y: 488, h: 164, vista: 'lado', espelhar: true, sentado: true }) + pessoa({ x: 690, y: 490, h: 118, pele: '#8f5a36', tunica: '#ffb84a', manto: null, cabeca: 'cabelo', cabelo: '#1f1815', vista: 'lado', espelhar: true, boca: 'admirada' });
    return s + P('jonas', { x: 300, y: 476, h: 232, vista: 'lado', bracos: [0.3, 2.3] }) + bastaoDeViagem(226, 300, 478);
  },
  // O rei saiu do trono (a coroa ficou no assento) e ora com o povo: 4 pessoas de joelhos, com o rei
  'jn3-mudanca'() {
    let s = palacio({ parede: '#fbe6ba', faixa: '#3f8a6a', colunas: [44, 756] }) + brilho('nm', 400, 40, 330, '#fff6c8', 0.85);
    s += trono(620, 398, 1.02, '#3f8a6a') + coroa({ cx: 620, cy: 306, r: 26 });
    s += ajoelhado('reiNinive', { x: 430, y: 462, h: 236 });
    s += ajoelhado('marujo3', { x: 292, y: 452, h: 196 }) + ajoelhado('raabe', { x: 180, y: 470, h: 200 }) + ajoelhado('marujo1', { x: 76, y: 456, h: 190 });
    return s + ovelha(716, 474, 1.25) + ovelha(660, 488, 1);
  },
  // Jonas na sombra da aboboreira: exatamente 3 abóboras; um bichinho na folha; a cidade ao longe
  'jn4-planta'() {
    const rnd = criarAleatorio(807);
    let s = ceu('ne', '#6fcbf3', '#e4f8f4') + sol(660, 92, 48, '#ffc93a') + `<path d="M0 306 Q220 262 430 290 T800 276 V500 H0z" fill="#f3d594"/>`;
    s += `<g transform="translate(628 292) scale(.5)">${muralha(-230, 230, -128, 0, { torres: [-190, 0, 190], portao: null })}</g>` + areia(372) + grama(rnd, 388, 496, 20, '#c79650');
    s += `<path d="M96 470 V212 M414 470 V220 M84 214 H428" stroke="#9a6431" stroke-width="13" stroke-linecap="round"/>`;
    s += `<path d="M112 470 Q72 380 116 300 Q84 232 160 214 Q260 176 404 222 Q436 300 400 352" stroke="#4f9a3f" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    for (const [x, y, r, c] of [[112, 214, 46, '#4fae52'], [176, 184, 54, '#63c25a'], [246, 172, 58, '#4fae52'], [322, 180, 56, '#63c25a'], [392, 206, 50, '#4fae52'], [140, 262, 36, '#63c25a'], [424, 262, 34, '#4fae52'], [212, 226, 42, '#3f9a4a'], [292, 226, 42, '#3f9a4a'], [360, 236, 36, '#3f9a4a']]) s += `<path d="M${x} ${y + r * 0.8} Q${x - r * 1.15} ${y + r * 0.5} ${x - r * 0.9} ${y - r * 0.3} Q${x - r * 0.6} ${y - r} ${x} ${y - r * 0.72} Q${x + r * 0.6} ${y - r} ${x + r * 0.9} ${y - r * 0.3} Q${x + r * 1.15} ${y + r * 0.5} ${x} ${y + r * 0.8}z" fill="${c}"/><path d="M${x} ${y + r * 0.7} V${y - r * 0.5}M${x} ${y + r * 0.2} L${x - r * 0.5} ${y - r * 0.2}M${x} ${y + r * 0.2} L${x + r * 0.5} ${y - r * 0.2}" stroke="#2f7f3c" stroke-width="3" opacity=".55" stroke-linecap="round"/>`;
    for (const [x, y] of [[172, 292], [330, 290], [398, 330]]) s += `<g transform="translate(${x} ${y})"><path d="M0 -22 v-16" stroke="#4f9a3f" stroke-width="6"/><ellipse rx="27" ry="22" fill="#ff9a2e"/><path d="M-10 -20 Q-20 0 -10 20M10 -20 Q20 0 10 20M0 -22V22" stroke="#d9701a" stroke-width="3" fill="none"/></g>`;
    s += P('jonas', { x: 246, y: 474, h: 236, vista: 'lado', sentado: true });
    return s + `<g transform="translate(104 236) scale(1.5)"><path d="M0 0 q8 -10 16 0 t16 0" stroke="#e0684f" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="35" cy="-2" r="7" fill="#e0684f"/><circle cx="37" cy="-4" r="1.8" fill="#2b1b10"/></g>`;
  },
});
function bastaoDeViagem(x, y0, y1) { return `<path d="M${x} ${y0}V${y1}" stroke="#8a5a2c" stroke-width="8" stroke-linecap="round"/>`; }

// ---------- José do Egito (Gênesis 37 a 50) ----------
Object.assign(CENAS, {
  // José com a túnica de várias cores (7 cores), Jacó e exatamente 4 irmãos com inveja
  'gn37-tunica'() {
    const rnd = criarAleatorio(811);
    let s = ceu('oa', '#6fcbf3', '#e4f8f4') + `<path d="M0 250 Q180 196 380 230 T800 206 V500 H0z" fill="#b6e08a"/>` + tenda(92, 276, 0.95) + tenda(212, 262, 0.66, '#eec07c', '#4f86b5') + campo(rnd, 300);
    s += ovelha(420, 312, 0.9) + ovelha(498, 300, 0.8) + ovelha(736, 306, 0.85);
    s += P('irmao1', { x: 536, y: 420, h: 184, vista: 'lado', espelhar: true, boca: 'brava' }) + P('irmao3', { x: 694, y: 424, h: 184, vista: 'lado', espelhar: true, boca: 'brava' }) + P('irmao2', { x: 610, y: 462, h: 192, vista: 'lado', espelhar: true, boca: 'brava' }) + P('irmao4', { x: 752, y: 474, h: 188, vista: 'lado', espelhar: true, boca: 'brava' });
    s += P('jaco', { x: 176, y: 462, h: 208, vista: 'lado', bracos: [0.2, 1.2] }) + bastaoDeViagem(108, 318, 464);
    return s + P('joseMoco', { x: 342, y: 472, h: 228, vista: 'frente', bracos: [1.35, 1.35] }) + [[274, 250], [412, 262], [342, 220]].map(([x, y]) => estrela(x, y, 4.5, '#fff3a0')).join('');
  },
  // José no poço vazio; 3 irmãos, um com a túnica na mão; ao longe, exatamente 3 camelos
  'gn37-poco'() {
    const rnd = criarAleatorio(812);
    let s = ceu('ob', '#ffcf78', '#fff1cd') + `<path d="M0 262 Q140 206 300 246 T560 226 T800 240 V500 H0z" fill="#ecc27a"/>`;
    [[556, 292], [652, 284], [748, 290]].forEach(([x, y], i) => { s += camelo(x, y, 0.62, { espelhar: true, carga: ['#d9503f', '#3a86c8', '#4fae52'][i] }); });
    s += homem(5, { x: 490, y: 296, h: 92, vista: 'lado', espelhar: true }) + areia(338) + grama(rnd, 352, 496, 18, '#c79650');
    s += cova(330, 420, 118);
    s += `<clipPath id="bocaPoco"><path d="M180 200 H480 V418 Q330 462 180 418z"/></clipPath><g clip-path="url(#bocaPoco)">${P('joseSimples', { x: 330, y: 522, h: 190, vista: 'frente', boca: 'triste', bracos: [2.5, 2.5] })}</g>`;
    s += `<path d="M214 424 Q330 474 446 424 L452 440 Q330 496 208 440z" fill="#b8b0a6"/>` + [224, 262, 304, 348, 392, 430].map((x, i) => `<ellipse cx="${x}" cy="${[436, 450, 457, 457, 450, 437][i]}" rx="21" ry="11" fill="${i % 2 ? '#c9c1b6' : '#a39b92'}"/>`).join('');
    s += P('irmao2', { x: 112, y: 446, h: 212, vista: 'lado', boca: 'brava', bracos: [0.2, 1] }) + P('irmao1', { x: 548, y: 450, h: 206, vista: 'lado', espelhar: true, boca: 'brava', bracos: [0.2, 1.1] });
    s += P('irmao3', { x: 676, y: 470, h: 214, vista: 'lado', espelhar: true, boca: 'brava', bracos: [0.2, 1.5] });
    return s + tunicaNaMao(588, 362, 0.95);
  },
  // A prisão: José leva pão e água a exatamente 2 presos; a luz entra pela janela
  'gn39-prisao'() {
    let s = `<rect width="800" height="500" fill="#8f7a66"/>`;
    for (let y = 0, l = 0; y < 384; y += 48, l++) for (let x = -40 + (l % 2) * 52; x < 800; x += 104) s += `<rect x="${x + 3}" y="${y + 3}" width="98" height="42" rx="6" fill="${(x + y) % 3 ? '#a08a74' : '#967f69'}"/>`;
    s += `<path d="M0 384H800V500H0z" fill="#b39a7c"/><path d="M0 386H800" stroke="#6b5848" stroke-width="6"/><path d="M0 436H800" stroke="#a0876a" stroke-width="3"/>`;
    s += `<rect x="92" y="60" width="128" height="116" rx="12" fill="#bfeafa" stroke="#5f4f42" stroke-width="9"/><circle cx="188" cy="92" r="17" fill="#ffd45a"/><path d="M124 60V176M156 60V176M188 60V176" stroke="#4a3d33" stroke-width="9"/><path d="M98 184 L214 184 L560 470 L300 470z" fill="#fff3c0" opacity=".34"/>`;
    s += `<path d="M0 480 h150 v-16 h-150z" fill="#d9b766"/><path d="M6 466 l16 -10 l10 10 l18 -12 l12 12 l16 -10 l10 10 l20 -12 l10 12 l14 -8" stroke="#f0d58a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += homem(1, { x: 604, y: 462, h: 208, vista: 'lado', espelhar: true, sentado: true, bracos: [0.3, 1.2] }) + homem(2, { x: 720, y: 470, h: 204, vista: 'lado', espelhar: true, sentado: true });
    s += P('joseSimples', { x: 372, y: 466, h: 236, vista: 'lado', bracos: [0.7, 1.15] }) + `<g transform="translate(462 352)"><path d="M-32 0 h64 l-8 14 h-48z" fill="#c98542"/></g>` + pao(450, 342, 0.95) + pao(476, 340, 0.85);
    return s;
  },
  // O sonho do faraó: exatamente 7 vacas gordas (em cima) e 7 vacas magras (embaixo)
  'gn41-sonho'() {
    let s = palacio({ parede: '#fbe6ba', faixa: '#2f78c2', colunas: [30, 770] });
    let vacas = ''; for (let i = 0; i < 7; i++) vacas += vaca(212 + i * 74, 142, 0.66, { gorda: true }) + vaca(214 + i * 74, 226, 0.66, { gorda: false });
    s += nuvemDoSonho(436, 146, 700, 236, vacas + `<path d="M176 158 H700" stroke="#cfe0f0" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/>`, [[178, 300, 9], [208, 284, 13]]);
    s += trono(118, 430, 0.82, '#2f78c2') + noTrono('farao', { x: 118, y: 434, h: 196, enfeite: lencoEgipcio });
    s += P('joseSimples', { x: 592, y: 478, h: 212, vista: 'lado', espelhar: true, bracos: [0.3, 2.35] });
    return s + homem(0, { x: 716, y: 470, h: 186, vista: 'lado', espelhar: true, boca: 'admirada' });
  },
  // José governador e exatamente 3 celeiros; montes de trigo
  'gn41-trigo'() {
    const rnd = criarAleatorio(815);
    let s = ceu('oe', '#6fcbf3', '#e4f8f4') + sol(84, 74, 32) + piramides(262) + `<path d="M0 258 Q200 236 420 250 T800 244 V500 H0z" fill="#f3d594"/>`;
    [[420, 330], [560, 322], [700, 332]].forEach(([x, y]) => { s += celeiro(x, y, 0.98); });
    s += palmeira(296, 300, 0.95) + areia(346) + grama(rnd, 360, 498, 12, '#c79650') + monteDeTrigo(604, 428, 1.05) + monteDeTrigo(456, 452, 0.78);
    s += homem(4, { x: 716, y: 458, h: 184, vista: 'lado', espelhar: true, bracos: [2.4, 2.6] }) + saco(716, 288, 0.95, false);
    s += saco(318, 470, 1.05) + saco(372, 484, 0.95);
    return s + governador({ x: 178, y: 474, h: 240, vista: 'lado', bracos: [0.2, 1.7] }) + rolo(118, 378, 0.72);
  },
  // José abraça Benjamim; os irmãos em volta (mais 4 na frente): lágrimas e alegria
  'gn45-perdao'() {
    let s = palacio({ parede: '#fdebc4', faixa: '#2f78c2', colunas: [34, 766] }) + brilho('op', 400, 250, 300, '#fff6c8', 0.7);
    s += P('irmao1', { x: 148, y: 438, h: 196, vista: 'lado', boca: 'admirada' }) + P('irmao4', { x: 656, y: 440, h: 194, vista: 'lado', espelhar: true }) + P('irmao2', { x: 236, y: 464, h: 200, vista: 'lado', bracos: [0.3, 1.3] }) + P('irmao3', { x: 566, y: 466, h: 200, vista: 'lado', espelhar: true, bracos: [0.3, 1.3] });
    s += abraco('joseEgito', 'benjamim', { x: 402, y: 474, h: 232, hb: 212 });
    return s + lagrima(384, 284, 1.3) + lagrima(424, 306, 1.2) + `<g fill="#ff6f8a">${[[330, 196, 1], [474, 178, 1.3], [402, 150, 1.6]].map(([x, y, e]) => `<path d="M${x} ${y} q${-16 * e} ${-20 * e} ${-20 * e} ${-4 * e} q0 ${14 * e} ${20 * e} ${26 * e} q${20 * e} ${-12 * e} ${20 * e} ${-26 * e} q${-4 * e} ${-16 * e} ${-20 * e} ${4 * e}z"/>`).join('')}</g>`;
  },
  // José abraça o pai; atrás, o carro com a família e o rio
  'gn46-abraco'() {
    const rnd = criarAleatorio(817);
    let s = ceu('og', '#ffcf78', '#fff1cd') + sol(648, 108, 42, '#ffb84a') + `<path d="M0 262 Q200 232 420 250 T800 240 V500 H0z" fill="#b6e08a"/><path d="M0 306 Q260 280 520 298 T800 288 V338 Q560 346 300 332 T0 348z" fill="#5fd0ea"/>` + ondas(316, 60, 5, '#eafcff', 3, 0.7) + palmeira(60, 300, 0.9) + palmeira(742, 290, 0.84) + campo(rnd, 352, '#8ed267', 30);
    s += `<g transform="translate(136 424)"><rect x="-78" y="-74" width="156" height="42" rx="6" fill="#c98542" stroke="#8a5320" stroke-width="4"/>${homem(4, { x: -44, y: -36, h: 92 })}${P('raabe', { x: 0, y: -36, h: 96 })}${pessoa({ x: 42, y: -36, h: 74, pele: '#8f5a36', tunica: '#ffb84a', manto: null, cabeca: 'cabelo', cabelo: '#1f1815' })}<rect x="-78" y="-60" width="156" height="28" rx="6" fill="#d9964c" stroke="#8a5320" stroke-width="4"/>${[-46, 46].map(x => `<circle cx="${x}" cy="-20" r="25" fill="#e8bb72" stroke="#8a5320" stroke-width="6"/><path d="M${x} -44V4M${x - 24} -20H${x + 24}M${x - 17} -37L${x + 17} -3M${x + 17} -37L${x - 17} -3" stroke="#8a5320" stroke-width="3.5"/>`).join('')}</g>`;
    s += abraco('joseEgito', 'jaco', { x: 452, y: 478, h: 244, hb: 226 });
    return s + lagrima(434, 280, 1.3) + bastaoDeViagem(566, 330, 480) + ovelha(668, 462, 1.15) + ovelha(736, 438, 0.95);
  },
});
/** A túnica colorida vazia, segurada pelos irmãos. */
function tunicaNaMao(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(6)"><path d="M-26 -42 L-58 -14 L-44 4 L-28 -12 L-36 62 H36 L28 -12 L44 4 L58 -14 L26 -42 Q0 -30 -26 -42z" fill="#e0455a" stroke="#a8324a" stroke-width="2.5"/>${CORES_DA_TUNICA.slice(1).map((c, i) => `<path d="M${-28 - i * 1.3} ${-10 + i * 12} h${56 + i * 2.6} l1 12 h${-58 - i * 2.6}z" fill="${c}"/>`).join('')}</g>`;
}

// ---------- Ester (Ester 1 a 10) ----------
const rainha = p => P('ester', p) + coroa(cabecaEm(p));
const PERSIA = { parede: '#fde6da', faixa: '#a8407a' };
const cortina = (x, lado = 1, cor = '#d8567a') => `<path d="M${x} 58 Q${x + lado * 96} 150 ${x + lado * 30} 262 Q${x + lado * 62} 330 ${x + lado * 46} 390 H${x}z" fill="${cor}"/><path d="M${x + lado * 22} 60 Q${x + lado * 66} 160 ${x + lado * 14} 262M${x + lado * 44} 62 Q${x + lado * 86} 156 ${x + lado * 24} 262" stroke="#a8324f" stroke-width="4" fill="none" opacity=".5"/><path d="M${x} 254 L${x + lado * 40} 268" stroke="#ffd166" stroke-width="10" stroke-linecap="round"/>`;
const confete = (rnd, n, x0, y0, x1, y1) => Array.from({ length: n }, (_, i) => { const x = rnd.entre(x0, x1), y = rnd.entre(y0, y1); return `<rect x="${x}" y="${y}" width="10" height="6" rx="2" fill="${['#ffd045', '#ff6f8a', '#4fb4ee', '#63c25a', '#9a6ad8'][i % 5]}" transform="rotate(${rnd.entre(0, 180)} ${x} ${y})"/>`; }).join('');
/** Cetro de ouro entre dois pontos, com a bola na ponta. */
const cetro = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#b87a14" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#ffc93a" stroke-width="8" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="14" fill="#ffc93a" stroke="#b87a14" stroke-width="3"/><circle cx="${x2 - 4}" cy="${y2 - 5}" r="4" fill="#fff6d0"/>`;
/** Presente embrulhado em pano, com nó em cima. */
const embrulho = (x, y, s = 1, cor = '#e0455a', no = '#ffd045') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="1" rx="30" ry="6" fill="rgba(60,40,20,.22)"/><path d="M-27 0 Q-34 -30 -12 -40 H12 Q34 -30 27 0z" fill="${cor}"/><path d="M-27 0 Q-34 -30 -12 -40 L0 -36 Q-16 -20 -10 0z" fill="#fff" opacity=".2"/><path d="M-4 -40 Q-26 -62 -22 -40zM4 -40 Q26 -62 22 -40z" fill="${no}"/><circle cx="0" cy="-41" r="7.5" fill="${no}"/></g>`;
/** Mesa de festa com toalha; `itens` fica em cima. */
const mesa = (x, y, l, itens = '', cor = '#fffaf0') => `<path d="M${x - l / 2} ${y} H${x + l / 2} L${x + l / 2 + 12} ${y + 96} Q${x + l * 0.3} ${y + 84} ${x + l * 0.16} ${y + 96} T${x - l * 0.16} ${y + 96} T${x - l / 2 - 12} ${y + 96}z" fill="${cor}"/><path d="M${x - l / 2 - 10} ${y + 80} H${x + l / 2 + 10}" stroke="#d8567a" stroke-width="7"/><rect x="${x - l / 2 - 14}" y="${y - 12}" width="${l + 28}" height="20" rx="9" fill="#fff" stroke="#e6d2b4" stroke-width="3"/>${itens}`;
const taca = (x, y) => `<path d="M${x - 11} ${y - 34} h22 q0 20 -11 22 q-11 -2 -11 -22z" fill="#ffc93a" stroke="#b87a14" stroke-width="2"/><path d="M${x} ${y - 13} v10 M${x - 9} ${y - 2} h18" stroke="#b87a14" stroke-width="4" stroke-linecap="round"/>`;
const frutas = (x, y) => `<ellipse cx="${x}" cy="${y - 4}" rx="44" ry="9" fill="#d9964c"/><circle cx="${x - 20}" cy="${y - 17}" r="13" fill="#e0455a"/><circle cx="${x + 20}" cy="${y - 17}" r="13" fill="#ffb02e"/><circle cx="${x}" cy="${y - 20}" r="14" fill="#8ed04f"/><circle cx="${x - 9}" cy="${y - 37}" r="12" fill="#ffb02e"/><circle cx="${x + 10}" cy="${y - 37}" r="12" fill="#e0455a"/>`;

Object.assign(CENAS, {
  // O rei coloca a coroa em Ester; Mardoqueu olha da porta
  'et2-coroa'() {
    const rnd = criarAleatorio(821);
    let s = palacio({ ...PERSIA, colunas: [292, 764] });
    s += `<path d="M56 388 V190 Q56 112 138 112 Q220 112 220 190 V388z" fill="#bfeafa" stroke="#d99a5c" stroke-width="11"/><path d="M62 316 Q120 286 214 306 V384 H62z" fill="#9ed67a"/>` + P('mardoqueu', { x: 138, y: 408, h: 186, vista: 'lado', bracos: [0.2, 0.5] });
    s += trono(650, 398, 0.98, '#a8407a') + `<path d="M232 470 Q420 444 640 470 L660 496 Q420 470 206 496z" fill="#c9405a"/><path d="M238 476 Q420 450 636 476" stroke="#ffd98f" stroke-width="4" fill="none"/>`;
    s += rei('assuero', { x: 520, y: 474, h: 240, vista: 'lado', espelhar: true, bracos: [0.3, 1.98] });
    return s + rainha({ x: 384, y: 482, h: 214, vista: 'lado', bracos: [0.25, 0.25] }) + [[330, 232], [440, 222], [384, 200]].map(([x, y]) => estrela(x, y, 5, '#ffe27a')).join('') + confete(rnd, 20, 300, 80, 560, 190);
  },
  // Exatamente 4 pessoas inclinadas diante de Hamã; só Mardoqueu fica de pé
  'et3-hama'() {
    const rnd = criarAleatorio(822);
    let s = ceu('qb', '#6fcbf3', '#e4f8f4') + predios(rnd, 176, '#fbdfa6') + muralha(-10, 810, 160, 374, { torres: [84, 716], portao: 400 });
    s += `<path d="M0 370 H800 V500 H0z" fill="#f0cb82"/><path d="M0 372H800" stroke="#d9a659" stroke-width="5"/><path d="M354 372 H446 L520 500 H280z" fill="#f9e2b0"/>` + grama(rnd, 390, 490, 12, '#c79650');
    s += curvado(96, 424, 128, '#d9a866', '#5d8a4a') + curvado(516, 420, 126, '#eccb93', '#a8502f', true);
    s += P('hama', { x: 318, y: 462, h: 244, vista: 'lado', bracos: [0.35, 1.62], boca: 'brava' });
    s += curvado(132, 484, 146, '#cfa0b8', '#7a5a8a') + curvado(486, 486, 144, '#9fc0d8', '#3f6f9a', true);
    return s + P('mardoqueu', { x: 672, y: 474, h: 226, vista: 'lado', espelhar: true, bracos: [0.12, 0.12] });
  },
  // Dentro do palácio, Ester recebe o recado; fora, Mardoqueu, triste, de pano de saco
  'et4-recado'() {
    const rnd = criarAleatorio(823);
    let s = palacio({ ...PERSIA, colunas: [34] });
    s += `<rect x="536" y="0" width="264" height="390" fill="#9fdcf5"/><circle cx="716" cy="72" r="30" fill="#ffe27a"/><path d="M536 250h46v-34h50v22h58v-40h54v30h56V392H536z" fill="#fbdfa6"/><path d="M536 388H800V500H536z" fill="#f0cb82"/><path d="M536 390H800" stroke="#d9a659" stroke-width="5"/>` + grama(rnd, 402, 490, 3, '#c79650');
    s += `<rect x="500" y="0" width="44" height="500" fill="#e8bd7c"/><path d="M500 40h44M500 96h44M500 152h44M500 208h44M500 264h44M500 320h44M500 376h44M500 432h44" stroke="#bb8743" stroke-width="3" opacity=".6"/><rect x="532" y="0" width="12" height="500" fill="#a8702c" opacity=".2"/>` + cortina(96, 1);
    s += rainha({ x: 216, y: 474, h: 232, vista: 'lado', bracos: [0.3, 1.15], boca: 'triste' });
    s += P('hata', { x: 406, y: 470, h: 214, vista: 'lado', espelhar: true, bracos: [0.25, 1.2] }) + rolo(312, 352, 0.82);
    return s + P('mardoqueuSaco', { x: 676, y: 474, h: 222, vista: 'lado', espelhar: true, bracos: [0.3, 2.2], boca: 'triste' }) + lagrima(654, 296, 1.5);
  },
  // O rei estende o cetro de ouro; exatamente 2 guardas ao fundo
  'et5-cetro'() {
    let s = palacio({ ...PERSIA, colunas: [40, 400, 764] });
    s += soldado({ x: 650, y: 424, h: 190, espelhar: true, i: 3, cor: '#7a5ac8' }) + soldado({ x: 728, y: 430, h: 190, espelhar: true, i: 1, cor: '#7a5ac8' });
    s += `<path d="M96 440 Q360 408 650 452 L690 500 H60z" fill="#c9405a"/><path d="M104 446 Q360 416 644 458" stroke="#ffd98f" stroke-width="5" fill="none"/>`;
    s += trono(198, 416, 1.06, '#a8407a') + noTrono('assuero', { x: 198, y: 420, h: 236, aponta: 1 });
    s += rainha({ x: 510, y: 482, h: 226, vista: 'lado', espelhar: true, bracos: [0.2, 2.1] }) + cetro(282, 302, 412, 276);
    return s + `<circle cx="298" cy="298" r="9" fill="${GENTE.assuero.pele}"/><circle cx="424" cy="284" r="8" fill="${GENTE.ester.pele}"/>` + [[392, 236], [440, 244], [418, 214]].map(([x, y]) => estrela(x, y, 4.5, '#ffe27a')).join('');
  },
  // Mardoqueu no cavalo do rei, com coroa; Hamã puxa o cavalo, triste; exatamente 3 pessoas acenam
  'et6-cavalo'() {
    const rnd = criarAleatorio(825);
    let s = ceu('qe', '#6fcbf3', '#e4f8f4') + predios(rnd, 296, '#fbdfa6') + `<path d="M0 292 H800 V500 H0z" fill="#f0cb82"/><path d="M0 294 H800" stroke="#d9a659" stroke-width="5"/>`;
    s += homem(2, { x: 84, y: 356, h: 132, bracos: [2.5, 2.5] }) + pessoa({ x: 182, y: 350, h: 126, pele: '#c98e62', tunica: '#fde6bd', manto: '#d8567a', cabeca: 'veu', corCabeca: '#f08aa3', bracos: [2.5, 0.4] }) + homem(1, { x: 726, y: 356, h: 130, bracos: [0.4, 2.5] });
    s += cavalo(330, 470, 1.86, { cor: '#fff2dc', crina: '#d9a35e', fundo: '#e2c99c' });
    s += `<path d="M262 336 Q318 312 384 332 L392 384 Q326 400 256 382z" fill="#8e3fa8" stroke="#ffd166" stroke-width="6"/>`;
    s += rei('mardoqueuReal', { x: 318, y: 372, h: 208, vista: 'lado', sentado: true, bracos: [0.3, 1] });
    return s + `<path d="M476 268 Q530 320 582 348" stroke="#8a4f22" stroke-width="6" fill="none" stroke-linecap="round"/>` + P('hama', { x: 640, y: 480, h: 222, vista: 'lado', bracos: [1.05, 0.3], boca: 'triste' });
  },
  // Ester aponta para Hamã; o rei bravo no meio; exatamente 3 taças na mesa
  'et7-banquete'() {
    let s = palacio({ ...PERSIA, colunas: [36, 764] }) + cortina(84, 1) + cortina(716, -1);
    s += rainha({ x: 226, y: 452, h: 236, vista: 'lado', bracos: [0.3, 1.62] }) + rei('assuero', { x: 410, y: 446, h: 248, vista: 'lado', boca: 'brava', bracos: [0.4, 0.9] }) + P('hama', { x: 608, y: 456, h: 226, vista: 'lado', espelhar: true, boca: 'susto', bracos: [1.9, 2.2] });
    return s + mesa(400, 396, 560, taca(226, 384) + taca(404, 384) + taca(590, 384) + frutas(312, 384) + pao(486, 372, 0.95) + pao(520, 376, 0.8));
  },
  // A festa de Purim: exatamente 5 presentes; música, dança e comida para todos
  'et9-festa'() {
    const rnd = criarAleatorio(827);
    let s = ceu('qg', '#6fcbf3', '#e4f8f4') + predios(rnd, 284, '#fbdfa6') + `<path d="M0 280 H800 V500 H0z" fill="#f0cb82"/><path d="M0 282 H800" stroke="#d9a659" stroke-width="5"/>`;
    s += `<path d="M0 40 Q200 128 400 52 T800 44" stroke="#8a5320" stroke-width="4" fill="none"/>` + Array.from({ length: 15 }, (_, i) => { const x = 26 + i * 54, y = 52 + Math.sin((i + 0.6) / 14 * Math.PI * 2) * 30 + 8; return `<path d="M${x} ${y} l26 2 l-15 30z" fill="${['#e0455a', '#ffd045', '#3fa7e0', '#63c25a', '#9a6ad8'][i % 5]}"/>`; }).join('');
    s += homem(3, { x: 84, y: 400, h: 172, bracos: [2.4, 2.4] }) + pessoa({ x: 196, y: 396, h: 164, pele: '#8f5a36', tunica: '#ffb84a', manto: '#e0559a', cabeca: 'veu', corCabeca: '#ffd98f', bracos: [1.8, 2.5] }) + homem(1, { x: 716, y: 400, h: 172, bracos: [2.5, 1.4] }) + pessoa({ x: 614, y: 396, h: 164, pele: '#d39b6f', tunica: '#9fd36a', manto: '#3f9a8a', cabeca: 'veu', corCabeca: '#c9ecb0', bracos: [2.5, 2.2] });
    s += P('mardoqueuReal', { x: 342, y: 444, h: 212, bracos: [0.3, 1.2] }) + coroa(cabecaEm({ x: 342, y: 444, h: 212 })) + rainha({ x: 470, y: 446, h: 204, bracos: [1.2, 0.3] });
    s += pessoa({ x: 246, y: 486, h: 126, pele: '#b17449', tunica: '#4fb4ee', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', bracos: [2.4, 2.4] }) + pessoa({ x: 574, y: 488, h: 126, pele: '#c98e62', tunica: '#ff8fa8', manto: null, cabeca: 'cabelo', cabelo: '#4a2e1f', bracos: [2.4, 2.4] });
    [[92, 486, '#e0455a', '#ffd045'], [168, 476, '#3fa7e0', '#ffd045'], [406, 490, '#9a6ad8', '#ffd045'], [652, 478, '#63c25a', '#ff8fa8'], [728, 488, '#ff9a2e', '#fff0c0']].forEach(([x, y, c, n]) => { s += embrulho(x, y, 1.05, c, n); });
    return s + confete(rnd, 26, 40, 110, 760, 230);
  },
});

// ---------- Gideão (Juízes 6 a 8) ----------
const espigas = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[-24, -14, -5, 4, 13, 23].map((d, i) => `<path d="M0 0 Q${d * 0.5} -40 ${d} -72" stroke="#d9a42e" stroke-width="4" fill="none"/>${[0, 1, 2, 3].map(k => `<ellipse cx="${d * (0.86 + k * 0.1) - 4}" cy="${-62 - k * 9}" rx="5" ry="7" fill="#f5c33b" transform="rotate(${-30 + d * 0.5} ${d} ${-62 - k * 9})"/><ellipse cx="${d * (0.86 + k * 0.1) + 4}" cy="${-62 - k * 9}" rx="5" ry="7" fill="#eab02a" transform="rotate(${30 + d * 0.5} ${d} ${-62 - k * 9})"/>`).join('')}`).join('')}<path d="M-9 -26 h18 v9 h-18z" fill="#c9603f"/></g>`;
const carvalho = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="4" rx="96" ry="12" fill="rgba(40,60,30,.22)"/><path d="M-26 0 Q-14 -70 -24 -140 L26 -140 Q16 -70 34 0z" fill="#8a5a2c"/><path d="M-6 -140 Q-54 -168 -84 -172M10 -140 Q52 -160 84 -176" stroke="#8a5a2c" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-8 -20 Q-2 -70 -8 -120M10 -12 Q8 -70 12 -116" stroke="#6b4422" stroke-width="4" fill="none" opacity=".6"/>${[[-92, -190, 58, '#3f9a4a'], [92, -194, 58, '#3f9a4a'], [-44, -236, 66, '#4fae52'], [46, -240, 66, '#4fae52'], [0, -196, 70, '#58b75a'], [0, -276, 54, '#63c25a']].map(([a, b, r, c]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`).join('')}<path d="M-96 -214 q22 -22 44 -6M24 -264 q24 -22 48 -4M-30 -292 q20 -18 42 -2" stroke="#9ade7e" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
const velo = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-26, 4, 16], [-10, -10, 18], [12, -10, 18], [28, 4, 16], [14, 14, 17], [-12, 14, 17], [0, 2, 20]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fffdf6" stroke="#dfe6ea" stroke-width="2"/>`).join('')}<path d="M-34 4 q6 -7 11 0 M-4 -16 q6 -7 12 0 M20 6 q6 -7 11 0 M-10 18 q6 -6 11 0 M-12 -2 q5 -5 9 0" stroke="#d5dee3" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const gota = (x, y, s = 1) => `<path d="M${x} ${y} q${-7 * s} ${12 * s} 0 ${16 * s} q${7 * s} ${-4 * s} 0 ${-16 * s}z" fill="#4fb4ee" stroke="#2f8fd0" stroke-width="1.5"/>`;
/** Jarro de barro; com `aceso`, a luz da tocha aparece pela boca. */
const jarro = (x, y, s = 1, aceso = true) => `<g transform="translate(${x} ${y}) scale(${s})">${aceso ? `<circle cx="0" cy="-44" r="36" fill="#ffc65a" opacity=".35"/>${chama(1, -36, 0.95)}` : ''}<path d="M-18 0 Q-28 -24 -14 -36 L-15 -46 H15 L14 -36 Q28 -24 18 0z" fill="#c9733f" stroke="#8a4a24" stroke-width="2.5"/><path d="M-22 -18 Q0 -10 22 -18" stroke="#f0b07a" stroke-width="3.5" fill="none"/></g>`;
const tocha = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-58" r="44" fill="#ffc65a" opacity=".32"/><path d="M0 0 V-46" stroke="#8a5a2c" stroke-width="8" stroke-linecap="round"/><path d="M-8 -50 h16 l-3 12 h-10z" fill="#5a3a1e"/>${chama(1, -46, 1.25)}</g>`;
/** Homem de Gideão com a tocha erguida e a buzina na boca. */
function comTocha(nome, x, y, h, espelhar = false) {
  const p = { x, y, h, vista: 'lado', espelhar, bracos: [2.72, 1.95] }, c = cabecaEm(p), l = espelhar ? -1 : 1, om = y - h * 0.6925;
  const tx = x - l * (h * 0.135 + Math.sin(2.72) * h * 0.32), ty = om + Math.cos(2.72) * h * 0.32;
  return tocha(tx, ty + 8, h / 190) + P(nome, p) + (espelhar ? `<g transform="translate(${2 * x} 0) scale(-1 1)">` : '<g>') + buzina(c.cx + c.r * 0.8, c.cy + c.r * 0.5, h / 160, -24) + '</g>';
}
const cacos = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#c9733f" stroke="#8a4a24" stroke-width="2" stroke-linejoin="round"><path d="M-26 0 l10 -18 l16 8 l-8 12z"/><path d="M4 2 l12 -16 l14 12 l-6 8z"/><path d="M-6 8 l10 -6 l8 8 l-10 6z"/></g>`;
const noiteDeGideao = (rnd, n = 54) => noite(rnd, n, '#3a4c9a', 210) + lua(700, 74, 34);

Object.assign(CENAS, {
  // Gideão bate o trigo escondido no lagar de pedra; o anjo aparece debaixo do carvalho
  'jz6-trigo'() {
    const rnd = criarAleatorio(831);
    let s = ceu('ra', '#6fcbf3', '#e4f8f4') + `<path d="M0 250 Q180 196 380 230 T800 206 V500 H0z" fill="#b6e08a"/>` + campo(rnd, 306, '#8ed267', 54) + carvalho(634, 396, 1.16);
    s += brilho('ra2', 566, 356, 170, '#fff3b0', 0.95) + anjo(566, 470, 196);
    s += P('gideao', { x: 226, y: 470, h: 242, vista: 'lado', bracos: [0.5, 2.3], boca: 'admirada' }) + `<path d="M290 250 L380 196" stroke="#8a5a2c" stroke-width="10" stroke-linecap="round"/>`;
    s += espigas(146, 424, 0.95) + espigas(318, 426, 0.95);
    s += `<path d="M74 408 H376 L392 490 H58z" fill="#b8b0a6"/><path d="M74 408 H376 L380 428 H70z" fill="#d6cec3"/>` + [[78, 436, 62], [146, 436, 74], [226, 436, 66], [298, 436, 76], [70, 464, 78], [154, 464, 66], [226, 464, 80], [312, 464, 68]].map(([x, y, l]) => `<rect x="${x}" y="${y}" width="${l}" height="24" rx="6" fill="#a39b92" stroke="#8a8278" stroke-width="2"/>`).join('');
    return s + espigas(440, 488, 0.7);
  },
  // De manhã, Gideão espreme a lã molhada numa tigela; o chão em volta está seco
  'jz6-la'() {
    const rnd = criarAleatorio(832);
    let s = ceu('rb', '#ffcf78', '#fff1cd') + sol(640, 236, 56, '#ffc24a') + `<path d="M0 262 Q180 216 380 244 T800 226 V500 H0z" fill="#d9c07a"/>` + areia(312, '#f0cb82');
    s += `<ellipse cx="404" cy="434" rx="330" ry="66" fill="#f7dca4"/>`;
    for (const d of ['M150 424 l34 12 l18 -10 l30 14', 'M560 402 l30 16 l34 -8 l24 14', 'M600 456 l40 -8 l26 12', 'M180 462 l46 6 l24 -12', 'M330 486 l36 -8 l40 10']) s += `<path d="${d}" stroke="#d0a35e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += grama(rnd, 330, 380, 14, '#c79650');
    s += ajoelhado('gideao', { x: 312, y: 458, h: 290, bracos: 'frente', olhos: 'abertos' });
    s += velo(424, 356, 1.25) + [[410, 390], [428, 402], [444, 388], [422, 424], [438, 428]].map(([x, y]) => gota(x, y, 1)).join('');
    return s + `<ellipse cx="428" cy="480" rx="62" ry="9" fill="rgba(60,40,20,.22)"/><path d="M372 446 H484 Q478 482 428 482 Q378 482 372 446z" fill="#c9733f" stroke="#8a4a24" stroke-width="3"/><ellipse cx="428" cy="446" rx="56" ry="11" fill="#5fc0f2" stroke="#8a4a24" stroke-width="3"/><path d="M398 445 q14 -6 28 0 t28 0" stroke="#dff6ff" stroke-width="3" fill="none"/>`;
  },
  // Perto da água: exatamente 4 homens bebem com a mão na boca; outros 3 voltam para casa
  'jz7-agua'() {
    const rnd = criarAleatorio(833);
    let s = ceu('rc', '#6fcbf3', '#e4f8f4') + `<path d="M0 232 Q180 176 380 212 T800 190 V500 H0z" fill="#b6e08a"/><path d="M560 300 Q620 250 700 214" stroke="#f3dca0" stroke-width="26" fill="none" stroke-linecap="round"/>`;
    s += homem(0, { x: 604, y: 282, h: 78, vista: 'costas' }) + homem(1, { x: 652, y: 262, h: 70, vista: 'costas' }) + homem(2, { x: 694, y: 240, h: 60, vista: 'costas' });
    s += campo(rnd, 306, '#8ed267', 44) + `<path d="M0 420 Q200 396 420 414 T800 404 V500 H0z" fill="#4fc3e6"/><path d="M0 420 Q200 396 420 414 T800 404" stroke="#eafcff" stroke-width="7" fill="none"/>` + ondas(446, 84, 7, '#eafcff', 3.5, 0.6) + ondas(476, 110, 8, '#eafcff', 4, 0.5, 30);
    ['valente1', 'valente2', 'valente3', 'valente4'].forEach((n, i) => { s += ajoelhado(n, { x: 320 + i * 124, y: 414 - (i % 2) * 6, h: 184, bracos: 'rosto', olhos: 'abertos' }); });
    return s + P('gideao', { x: 132, y: 424, h: 246, vista: 'lado', bracos: [0.3, 1.66] });
  },
  // Gideão e o ajudante escondidos; no sonho, um pão rola e derruba a tenda (Juízes 7:13)
  'jz7-sonho'() {
    const rnd = criarAleatorio(834);
    let s = noiteDeGideao(rnd) + `<path d="M0 312 Q200 268 420 296 T800 280 V500 H0z" fill="#3f5f6a"/>` + tenda(520, 346, 0.9, '#b58a6a', '#7d5a9c') + tenda(716, 352, 1, '#a87e8a', '#5a3f7a') + `<path d="M0 372 Q200 350 420 366 T800 358 V500 H0z" fill="#5f7a62"/>`;
    s += nuvemDoSonho(470, 128, 330, 150, tenda(560, 170, 0.66) + pao(388, 148, 1.35) + `<path d="M340 118 q-16 14 -10 34M352 104 q-20 10 -22 28" stroke="#c9a06c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M430 156 h52 m-14 -12 l16 12 l-16 12" stroke="#e0684f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, [[560, 244, 13], [576, 270, 8]]);
    s += brilho('rd', 660, 440, 150, '#ffb84a', 0.75) + `<path d="M624 470 L696 454 M624 454 L696 470" stroke="#8a5a2c" stroke-width="11" stroke-linecap="round"/>` + chama(660, 456, 2.3);
    s += P('midia1', { x: 560, y: 470, h: 196, vista: 'lado', sentado: true, bracos: [0.3, 1.6], boca: 'aberta' }) + P('midia2', { x: 756, y: 472, h: 190, vista: 'lado', sentado: true, espelhar: true, boca: 'admirada' });
    s += P('gideao', { x: 132, y: 486, h: 212, vista: 'lado', bracos: [0.3, 1.7] }) + P('pura', { x: 232, y: 496, h: 180, vista: 'lado', boca: 'admirada' });
    return s + [[40, 466, 50], [108, 474, 54], [186, 470, 56], [262, 476, 52], [318, 490, 40]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#3f8a52' : '#357a48'}"/>`).join('') + `<path d="M0 470 H350 V500 H0z" fill="#357a48"/>`;
  },
  // Exatamente 3 grupos, com 2 homens em cada um, todos com jarro aceso; Gideão na frente
  'jz7-jarros'() {
    const rnd = criarAleatorio(835);
    let s = `<defs><linearGradient id="re" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3f86"/><stop offset="1" stop-color="#f2a07a"/></linearGradient></defs><rect width="800" height="330" fill="url(#re)"/>` + Array.from({ length: 26 }, () => estrela(rnd.entre(10, 790), rnd.entre(10, 130), rnd.entre(1, 2.4))).join('') + `<path d="M0 282 Q200 236 420 266 T800 250 V500 H0z" fill="#6f8f5a"/><path d="M0 338 Q200 316 420 332 T800 324 V500 H0z" fill="#8aa868"/>`;
    [[140, 404], [400, 384], [660, 404]].forEach(([x, y], g) => {
      s += `<ellipse cx="${x}" cy="${y}" rx="116" ry="25" fill="#ffe29a" opacity=".62"/>`;
      [0, 1].forEach(k => { const hx = x - 46 + k * 92; s += P(`valente${(g * 2 + k) % 4 + 1}`, { x: hx, y: y - 2 + k * 4, h: 158, vista: 'frente', bracos: [0.5, 0.7] }) + jarro(hx + 34, y - 62 + k * 4, 0.72) + buzina(hx - 46, y - 62 + k * 4, 0.52, -10); });
    });
    return s + P('gideao', { x: 530, y: 492, h: 190, vista: 'costas', bracos: [2.3, 2.3] }) + jarro(232, 486, 1.05) + jarro(296, 490, 0.95) + buzina(336, 484, 0.95, -6);
  },
  // No alto, exatamente 5 homens com tocha e buzina; jarros quebrados no chão; o acampamento no vale
  'jz7-noite'() {
    const rnd = criarAleatorio(836);
    let s = noiteDeGideao(rnd, 60) + `<path d="M0 250 Q200 206 420 236 T800 220 V500 H0z" fill="#3a5a72"/>`;
    for (const [x, y, e, c] of [[120, 300, 0.56, '#b58a6a'], [250, 288, 0.5, '#a87e8a'], [386, 302, 0.6, '#b58a6a'], [530, 288, 0.5, '#a87e8a'], [664, 300, 0.58, '#b58a6a']]) s += tenda(x, y, e, c, '#7d5a9c');
    s += camelo(318, 316, 0.34, { carga: null }) + camelo(598, 314, 0.34, { carga: null, espelhar: true });
    s += `<path d="M0 384 Q200 340 400 366 T800 352 V500 H0z" fill="#4f7a58"/>`;
    s += comTocha('valente1', 92, 446, 176) + comTocha('valente2', 238, 470, 184) + comTocha('gideao', 402, 478, 214) + comTocha('valente3', 566, 470, 184, true) + comTocha('valente4', 712, 446, 176, true);
    return s + cacos(160, 482, 1) + cacos(318, 488, 1.1) + cacos(486, 486, 1.05) + cacos(644, 484, 1);
  },
  // Os inimigos fogem (3 pessoas e 2 camelos); os homens de Gideão ficam parados no lugar
  'jz7-fuga'() {
    const rnd = criarAleatorio(837);
    let s = `<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f56a8"/><stop offset=".6" stop-color="#ffcf9a"/></linearGradient></defs><rect width="800" height="500" fill="url(#rg)"/>` + Array.from({ length: 20 }, () => estrela(rnd.entre(10, 790), rnd.entre(8, 110), rnd.entre(1, 2.2))).join('') + brilho('rg2', 250, 60, 300, '#fff3b8', 0.9);
    s += `<path d="M0 282 Q200 236 420 262 T800 244 V500 H0z" fill="#7fa86a"/>` + tenda(430, 316, 0.6, '#b58a6a', '#7d5a9c') + inclinar(tenda(548, 312, 0.56, '#a87e8a', '#7d5a9c'), 16, 548, 312) + `<path d="M0 352 Q200 326 420 342 T800 332 V500 H0z" fill="#8ed267"/>` + grama(rnd, 366, 496, 40, '#5fae46');
    s += camelo(600, 384, 0.84, { carga: '#7d5a9c' }) + camelo(722, 400, 0.9, { carga: '#c9402f' });
    s += inclinar(P('midia1', { x: 516, y: 456, h: 172, vista: 'lado', bracos: [1.3, 2.2], boca: 'susto' }), 10, 516, 456) + inclinar(P('midia2', { x: 630, y: 478, h: 176, vista: 'lado', bracos: [1.5, 2.4], boca: 'susto' }), 11, 630, 478) + inclinar(P('midia1', { x: 742, y: 470, h: 168, vista: 'lado', bracos: [1.2, 2.1], boca: 'susto' }), 10, 742, 470);
    for (const [x, y] of [[462, 462], [574, 486], [690, 480]]) s += `<path d="M${x} ${y} q-10 -12 -22 -4 q-12 -6 -14 6z" fill="#fff" opacity=".7"/>`;
    return s + comTocha('valente2', 92, 440, 186) + comTocha('valente1', 360, 446, 182) + comTocha('gideao', 226, 482, 226);
  },
});
