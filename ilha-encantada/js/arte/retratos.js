// Retratos dos personagens das histórias da Bíblia e rostos com expressão, para os cartões de resposta.
// Cada personagem tem as mesmas cores das cenas, para a criança reconhecer quem é.
// Jesus aparece de costas, sem rosto, como nas cenas. Deus nunca é desenhado.
import { pessoa, anjo, viva, lencoEgipcio, JESUS, FILIPE, JOSE, NOE, MOISES, FARAO } from './cenas-biblicas.js';
import { P, coroa, cabecaEm, soldado, sacerdote } from './cenas-biblicas-2.js';
import './cenas-biblicas-3.js';   // cores dos personagens da Entrega 8 (GENTE)
import './cenas-biblicas-4.js';

const QUADRO = '-33 -113 66 66';                                    // só o busto: cabeça, coroa e ombros
const B = { x: 0, y: 0, h: 100, vista: 'frente', faixaAtras: true };
const busto = (aparencia, mais) => pessoa({ ...B, ...aparencia, ...mais });
const daEntrega7 = (nome, mais) => P(nome, { ...B, ...mais });
const comCoroa = (desenho, p = B) => desenho + coroa(cabecaEm(p));
const cajado = (x, y0) => `<path d="M${x} -40 V${y0 + 7} q0 -9 -8 -9 q-7 0 -7 6" stroke="#8a5a2c" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;

const DAVI = { pele: '#c98e62', tunica: '#d9c08a', manto: null, cabeca: 'cabelo', cabelo: '#a0522d' };
const MAE = { pele: '#c08552', tunica: '#fde6bd', manto: '#9a66b0', cabeca: 'veu', corCabeca: '#c79bee' };
const PAI = { pele: '#b17449', tunica: '#f3d9a6', manto: '#5d9b57', cabeca: 'cabelo', cabelo: '#d9d4ca', barba: '#e6e1d8' };

// Um por linha (ferramentas/perguntas_historias.py confere os nomes). Cada um devolve o desenho ou [desenho, moldura, cor do céu].
const RETRATOS = {
  // ----- histórias da Entrega 7 -----
  daniel: () => daEntrega7('daniel'),
  dario: () => comCoroa(daEntrega7('dario')),
  nabuco: () => comCoroa(daEntrega7('nabuco')),
  reiIsrael: () => comCoroa(daEntrega7('reiIsrael')),
  rei: () => comCoroa(busto({ pele: '#c98e62', tunica: '#2fa36b', manto: '#c2553f', cabeca: 'cabelo', cabelo: '#4a3226', barba: '#4a3226' })),
  josue: () => daEntrega7('josue'),
  raabe: () => daEntrega7('raabe'),
  eliseu: () => daEntrega7('eliseu'),
  ajudante: () => daEntrega7('ajudante'),
  isaias: () => daEntrega7('isaias'),
  soldado: () => [soldado({ x: 0, y: 0, h: 100, vista: 'frente', i: 1 }), '-40 -127 80 80'],
  sacerdote: () => [sacerdote(0, 0, 100, 1), '-25 -126 82 82'],
  vizinho: () => busto({ pele: '#b17449', tunica: '#fff0d0', manto: '#4f86b5', cabeca: 'faixa', corCabeca: '#4f86b5', cabelo: '#3b2a22' }),
  pais: () => [busto(MAE, { x: -17, y: 2 }) + busto(PAI, { x: 18, y: -2 }), '-41 -117 82 82'],
  // ----- histórias da Entrega 8 -----
  jonas: () => daEntrega7('jonas'),
  capitao: () => daEntrega7('capitao'),
  marinheiro: () => daEntrega7('marujo1'),
  joseMoco: () => [daEntrega7('joseMoco'), '-46 -113 92 92'],   // mais aberto, para a túnica colorida aparecer
  jaco: () => daEntrega7('jaco'),
  ester: () => comCoroa(daEntrega7('ester')),
  mardoqueu: () => daEntrega7('mardoqueu'),
  hama: () => daEntrega7('hama', { boca: 'brava' }),
  assuero: () => comCoroa(daEntrega7('assuero')),
  gideao: () => daEntrega7('gideao'),
  midianita: () => daEntrega7('midia1'),
  zaqueu: () => daEntrega7('zaqueu'),
  joao: () => daEntrega7('joao'),
  pedroJoao: () => [daEntrega7('joao', { x: -18, y: -2 }) + daEntrega7('pedro', { x: 17, y: 2 }), '-41 -117 82 82'],
  madalena: () => daEntrega7('madalena'),
  mulheres: () => [daEntrega7('salome', { x: -25, y: -3 }) + daEntrega7('outraMaria', { x: 25, y: -3 }) + daEntrega7('madalena', { x: 0, y: 4 }), '-46 -116 92 92'],
  arimateia: () => daEntrega7('arimateia'),
  semeador: () => daEntrega7('semeador'),
  // ----- demais histórias -----
  anjo: () => [anjo(0, 0, 100).replace(/<circle[^>]+>/, ''), '-58 -132 116 116', '#7db9ec'],   // sem o brilho de trás, as asas aparecem melhor
  jesus: () => busto({ pele: JESUS.pele, tunica: JESUS.tunica, manto: JESUS.manto, cabeca: 'cabelo', cabelo: JESUS.cabelo }, { vista: 'costas' }),
  rapaz: () => busto({ pele: '#b17449', tunica: '#e9dcc3', manto: '#b08a5a', cabeca: 'cabelo', cabelo: '#2b211c' }),
  andre: () => busto({ pele: '#c98e62', tunica: '#d8c6a5', manto: '#7d8a5c', cabeca: 'faixa', corCabeca: '#e9dcc3' }),
  filipe: () => busto(FILIPE),
  mae: () => busto({ pele: '#c98e62', tunica: '#e3d3b6', manto: '#8a6f8f', cabeca: 'veu', corCabeca: '#d8c6a5' }),
  samaritano: () => busto({ pele: '#a86b45', tunica: '#d8c6a5', manto: '#3f7f8a', cabeca: 'faixa', corCabeca: '#e9dcc3' }),
  noe: () => busto(NOE),
  sara: () => busto({ pele: '#c98e62', tunica: '#e3d3b6', manto: '#3f7f8a', cabeca: 'veu', corCabeca: '#ece3d0' }),
  moises: () => busto(MOISES) + cajado(28, -100),
  farao: () => busto(FARAO) + lencoEgipcio(cabecaEm(B)),
  miria: () => [busto({ pele: '#c98e62', tunica: '#e3d3b6', manto: '#b5563f', cabeca: 'veu', corCabeca: '#ece3d0' }, { bracos: [0.18, 2.4] }) + '<circle cx="36" cy="-98" r="11" fill="#d9a35e" stroke="#8a5d35" stroke-width="2"/><g fill="#ffe08a"><circle cx="26" cy="-98" r="1.8"/><circle cx="46" cy="-98" r="1.8"/><circle cx="36" cy="-108" r="1.8"/><circle cx="36" cy="-88" r="1.8"/></g>', '-31 -118 81 81'],
  viuva: () => busto({ pele: '#c98e62', tunica: '#d8c6a5', manto: '#6f7f8f', cabeca: 'veu', corCabeca: '#cdbb9a' }),
  davi: () => busto(DAVI),
  golias: () => [busto({ pele: '#c98e62', tunica: '#8a7a6a', manto: '#9a8a5a', cabeca: 'faixa', corCabeca: '#b08a3a', barba: '#3b2a22' }, { boca: 'brava' }) + '<path d="M-16.5 -88 Q-17 -107 0 -108 Q17 -107 16.5 -88 Q0 -97 -16.5 -88z" fill="#b08a3a" stroke="#8a6a24" stroke-width="1.2"/><path d="M-17 -65 Q0 -57 17 -65 L18 -40 H-18z" fill="#b08a3a" opacity=".85"/><path d="M34 -130 V-30" stroke="#7d5535" stroke-width="3.4"/>', '-37 -115 74 74'],
  maria: () => busto({ pele: '#c98e62', tunica: '#e9dcc3', manto: '#4a7fb0', cabeca: 'veu', corCabeca: '#4a7fb0' }),
  jose: () => busto(JOSE),
  pedro: () => busto({ pele: '#a86b45', tunica: '#d8c6a5', manto: '#3f7f8a', cabeca: 'cabelo', cabelo: '#5a5a5a', barba: '#8a8a86' }),
  // ----- objeto que não existe nas figuras das atividades: a funda de Davi (tira de couro) e uma pedra -----
  funda: () => ['<circle cx="-3" cy="-68" r="4" fill="none" stroke="#8a5a2c" stroke-width="3"/><path d="M-4 -64 Q-26 -48 -19 -26 M6 -70 Q32 -52 19 -26" stroke="#8a5a2c" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-27" rx="14" ry="11.5" fill="#aeb4ba" stroke="#7d858d" stroke-width="1.6"/><ellipse cx="-4.5" cy="-32" rx="5" ry="3" fill="#dfe3e7"/><path d="M-21 -29 Q0 -19 21 -29 Q19 -7 0 -7 Q-19 -7 -21 -29z" fill="#a8702f" stroke="#7a4a1c" stroke-width="2" stroke-linejoin="round"/><path d="M-15 -19 Q0 -11 15 -19" stroke="#d9a35e" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/>', '-36 -77 72 72'],
};

function montar(conteudo, moldura, fundo) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', moldura);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('role', 'img');
  svg.innerHTML = fundo + conteudo;
  return svg;
}

/** Busto de um personagem, com céu claro e chão de areia atrás. */
export function retratoSVG(id) {
  const feito = RETRATOS[id] ? RETRATOS[id]() : '';
  const [desenho, moldura, ceu = '#cfeefb'] = Array.isArray(feito) ? feito : [feito, QUADRO];
  const [x, y, l, a] = moldura.split(' ').map(Number);
  const fundo = `<rect x="${x}" y="${y}" width="${l}" height="${a}" fill="${ceu}"/><path d="M${x} ${y + a * 0.72} Q${x + l / 2} ${y + a * 0.58} ${x + l} ${y + a * 0.72} V${y + a} H${x}z" fill="#f8e0ab"/>`;
  return montar(viva(desenho), moldura, fundo);
}

// ---------- Rostos com expressão (como a pessoa ficou) ----------
const olho = (x, y = 43, rx = 4.6, ry = 6.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3a2418"/><circle cx="${x + 1.6}" cy="${y - 2.6}" r="1.8" fill="#fff"/>`;
const arregalado = x => `<circle cx="${x}" cy="43" r="9" fill="#fff" stroke="#3a2418" stroke-width="2"/><circle cx="${x}" cy="44" r="3.8" fill="#3a2418"/>`;
const traco = (d, l = 4) => `<path d="${d}" stroke="#3a2418" stroke-width="${l}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const rosado = '<circle cx="25" cy="58" r="6.5" fill="#ff8f6b" opacity=".55"/><circle cx="75" cy="58" r="6.5" fill="#ff8f6b" opacity=".55"/>';
const ROSTOS = {
  alegre: ['#ffd559', olho(36) + olho(64) + traco('M29 31 Q36 26 43 31M57 31 Q64 26 71 31', 3) + rosado + '<path d="M29 58 Q50 64 71 58 Q68 82 50 82 Q32 82 29 58z" fill="#9c2f2a"/><path d="M38 76 Q50 68 62 76 Q57 82 50 82 Q43 82 38 76z" fill="#f2806f"/>'],
  triste: ['#ffd559', olho(36, 47) + olho(64, 47) + traco('M27 38 Q35 34 42 29M73 38 Q65 34 58 29', 3.6) + traco('M35 76 Q50 61 65 76', 4.4) + '<path d="M29 56 Q21 68 29 70 Q37 68 29 56z" fill="#4fb4ee" stroke="#2f8fd0" stroke-width="1.4"/>'],
  bravo: ['#ff9a5c', olho(36, 47) + olho(64, 47) + traco('M25 31 L43 40M75 31 L57 40', 5) + traco('M34 75 Q50 62 66 75', 4.6) + '<path d="M44 29 L47 36M56 29 L53 36" stroke="#c75a2a" stroke-width="2.6" stroke-linecap="round"/>'],
  medo: ['#ffe28a', arregalado(36) + arregalado(64) + traco('M25 32 Q32 25 41 25M75 32 Q68 25 59 25', 3.4) + '<path d="M33 69 q5.5 -7 11 0 t11 0 t11 0" stroke="#3a2418" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 26 Q73 37 80 39 Q87 37 80 26z" fill="#4fb4ee" stroke="#2f8fd0" stroke-width="1.4"/>'],
  sono: ['#ffd559', traco('M27 46 Q36 54 44 46M56 46 Q64 54 73 46', 4) + rosado + '<ellipse cx="50" cy="69" rx="7" ry="8.5" fill="#9c2f2a"/>' + '<g fill="none" stroke="#3a6fb8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M72 22h9l-9 10h9"/><path d="M84 7h12l-12 13h12"/></g>'],
  admirado: ['#ffd559', arregalado(36) + arregalado(64) + traco('M27 26 Q36 18 44 26M56 26 Q64 18 73 26', 3.4) + rosado + '<ellipse cx="50" cy="72" rx="8.5" ry="10.5" fill="#9c2f2a"/><ellipse cx="50" cy="78" rx="5" ry="3.6" fill="#f2806f"/>'],
};

/** Rosto redondo com uma expressão: alegre, triste, bravo, medo, sono ou admirado. */
export function rostoSVG(expressao) {
  const [cor, tracos] = ROSTOS[expressao] || ROSTOS.alegre;
  const cabeca = `<circle cx="50" cy="52" r="42" fill="${cor}" stroke="#d98f24" stroke-width="3"/><path d="M22 34 Q30 18 48 15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`;
  return montar(cabeca + tracos, '0 0 100 100', '<rect width="100" height="100" fill="#eaf7fd"/>');
}

export const NOMES_RETRATOS = Object.keys(RETRATOS);
export const NOMES_ROSTOS = Object.keys(ROSTOS);
