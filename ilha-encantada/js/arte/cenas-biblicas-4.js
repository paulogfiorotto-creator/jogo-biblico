// Cenas das histórias da Entrega 8 (Novo Testamento): Zaqueu, a tempestade, a ressurreição, o semeador e Pedro na porta
// do templo. Usam o boneco e as peças dos outros três arquivos de cenas.
// Regras: Jesus aparece de costas ou de lado, sem rosto detalhado; o corpo de Jesus não é desenhado (só cruzes vazias,
// ao longe); as quantidades usadas nas perguntas são desenhadas por código e anotadas em cada cena.
import { criarAleatorio } from '../util.js';
import { CENAS, ceu, pessoa, grama, lirio, estrela, chama, anjo, arvore, predios, pao, multidao } from './cenas-biblicas.js';
import { GENTE, P, cabecaEm, ajoelhado, palmeira, pedrao, sol, brilho, noite, lua, coluna } from './cenas-biblicas-2.js';
import { homem, ondas, mar, ondaBrava, ceuBravo, chuva, raio, barcoPesca, espuma, deitado, inclinar } from './cenas-biblicas-3.js';

Object.assign(GENTE, {
  zaqueu: { pele: '#d39b6f', tunica: '#ffc24a', manto: '#9a3f9a', cabeca: 'faixa', corCabeca: '#9a3f9a', cabelo: '#4a2e1f', barba: '#6a4226' },
  pedro: { pele: '#a86b45', tunica: '#f3d9a6', manto: '#2f8f9a', cabeca: 'cabelo', cabelo: '#5a5a5a', barba: '#8a8a86' },
  joao: { pele: '#c98e62', tunica: '#fff0d0', manto: '#c2553f', cabeca: 'cabelo', cabelo: '#6a4226' },
  disc1: { pele: '#8f5a36', tunica: '#fde6bd', manto: '#5d9b57', cabeca: 'faixa', corCabeca: '#5d9b57', cabelo: '#1f1815', barba: '#1f1815' },
  disc2: { pele: '#d39b6f', tunica: '#eccb93', manto: '#7a5ac8', cabeca: 'veu', corCabeca: '#7a5ac8' },
  disc3: { pele: '#b17449', tunica: '#fff0d0', manto: '#e0862f', cabeca: 'faixa', corCabeca: '#e0862f', cabelo: '#3b2a22', barba: '#3b2a22' },
  disc4: { pele: '#c08552', tunica: '#e9d2a2', manto: '#3a86c8', cabeca: 'faixa', corCabeca: '#3a86c8', cabelo: '#5a3a22' },
  madalena: { pele: '#c98e62', tunica: '#fde6bd', manto: '#c9405a', cabeca: 'veu', corCabeca: '#e0685f' },
  outraMaria: { pele: '#b17449', tunica: '#fff0d0', manto: '#3a78b5', cabeca: 'veu', corCabeca: '#6fb0e0' },
  salome: { pele: '#d39b6f', tunica: '#f3d9a6', manto: '#4f9a5a', cabeca: 'veu', corCabeca: '#8ed08a' },
  arimateia: { pele: '#c08552', tunica: '#f3d9a6', manto: '#6b4fa0', cabeca: 'veu', corCabeca: '#efe3cc', barba: '#b8b0a4' },
  nicodemos: { pele: '#a86b45', tunica: '#eccb93', manto: '#8a5a3c', cabeca: 'faixa', corCabeca: '#8a5a3c', cabelo: '#8f857a', barba: '#a49a8e' },
  semeador: { pele: '#a86b45', tunica: '#fde6bd', manto: '#d9742f', cabeca: 'veu', corCabeca: '#d9742f', barba: '#3b2a22' },
  doPortico: { pele: '#b17449', tunica: '#c9a06a', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', barba: '#2b211c' },
});
const jesus = p => P('jesus', { rosto: false, vista: 'costas', ...p });
const estrada = (y, cor = '#f3dca0') => `<path d="M0 ${y} Q200 ${y - 16} 420 ${y - 4} T800 ${y - 10} V500 H0z" fill="${cor}"/>`;
const relva = (rnd, y, cor = '#8ed267', n = 46) => `<path d="M0 ${y} Q200 ${y - 24} 420 ${y - 6} T800 ${y - 14} V500 H0z" fill="${cor}"/>` + grama(rnd, y + 12, 496, n, '#5fae46');
const flores = (rnd, n, x0, y0, x1, y1) => Array.from({ length: n }, (_, i) => { const x = rnd.entre(x0, x1), y = rnd.entre(y0, y1), c = ['#ff8fa8', '#ffd045', '#fff', '#c9a0f0'][i % 4]; return `<path d="M${x} ${y}v-15" stroke="#4f9a3f" stroke-width="3"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${x + Math.cos(k * 1.257) * 5}" cy="${y - 19 + Math.sin(k * 1.257) * 5}" r="4" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y - 19}" r="3" fill="#f2a72e"/>`; }).join('');

// ---------- Zaqueu (Lucas 19:1-10) ----------
/** Figueira brava, de galhos baixos e largos. `dentro` fica entre o tronco e as folhas da frente. */
function figueira(x, y, s = 1, { dentro = '', frente = '', figos = true } = {}) {
  const folha = (a, b, r, c) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`;
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="8" cy="4" rx="120" ry="14" fill="rgba(40,60,30,.22)"/>`;
  g += folha(-96, -252, 62, '#3f8f48') + folha(104, -256, 64, '#3f8f48') + folha(0, -300, 74, '#3f8f48') + folha(-44, -296, 58, '#4a9c50') + folha(56, -306, 60, '#4a9c50');
  g += `<path d="M-38 2 Q-20 -50 -30 -118 Q-34 -160 -118 -186 L-112 -204 Q-44 -192 -12 -168 Q-8 -206 -20 -250 L2 -254 Q16 -212 18 -172 Q50 -200 112 -214 L118 -196 Q46 -170 38 -118 Q30 -50 52 2z" fill="#9a6a3c"/><path d="M-10 -10 Q-2 -70 -10 -140M14 -6 Q10 -60 16 -120" stroke="#7a4f28" stroke-width="5" fill="none" opacity=".55"/>`;
  g += dentro;
  for (const [a, b, r, c] of [[-142, -214, 44, '#58b75a'], [138, -222, 46, '#58b75a'], [-96, -276, 40, '#63c25a'], [0, -330, 46, '#63c25a'], [100, -292, 42, '#63c25a'], [-150, -254, 34, '#4fae52'], [152, -262, 34, '#4fae52']]) g += folha(a, b, r, c);
  if (figos) for (const [a, b] of [[-150, -206], [-112, -290], [20, -344], [118, -304], [150, -214], [-22, -322]]) g += `<path d="M${a} ${b - 8} q-9 10 -6 18 q6 7 12 0 q3 -8 -6 -18z" fill="#8a4a9a"/>`;
  return g + frente + '</g>';
}
const moeda = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc93a" stroke="#c98a14" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.58}" fill="none" stroke="#e0a21e" stroke-width="2.5"/>`;
const casaClara = (x, y, l, a, { porta = null, janela = null } = {}) => `<rect x="${x}" y="${y - a}" width="${l}" height="${a}" fill="#fbe3b5" stroke="#c99a5c" stroke-width="4"/><path d="M${x - 10} ${y - a} H${x + l + 10} V${y - a - 20} H${x - 10}z" fill="#f0cb92" stroke="#c99a5c" stroke-width="4"/>` + (porta ? `<path d="M${porta - 44} ${y} V${y - 128} Q${porta - 44} ${y - 172} ${porta} ${y - 172} Q${porta + 44} ${y - 172} ${porta + 44} ${y - 128} V${y}z" fill="#8a5a2c" stroke="#c9742f" stroke-width="8"/><path d="M${porta - 34} ${y} V${y - 126} Q${porta - 34} ${y - 160} ${porta} ${y - 160} Q${porta + 34} ${y - 160} ${porta + 34} ${y - 126} V${y}z" fill="#ffe9ae"/>` : '') + (janela || '');

Object.assign(CENAS, {
  // Zaqueu, baixinho, atrás de exatamente 5 pessoas altas; Jesus passa lá na frente
  'lc19-multidao'() {
    const rnd = criarAleatorio(841);
    let s = ceu('sa', '#6fcbf3', '#e4f8f4') + predios(rnd, 226, '#fbdfa6') + palmeira(66, 260, 1.05) + palmeira(752, 250, 0.96) + estrada(226, '#f0cb82') + `<path d="M0 262 Q400 232 800 258 V330 H0z" fill="#f9e2b0"/>`;
    s += P('disc1', { x: 418, y: 306, h: 148, vista: 'lado', rosto: true }) + P('disc4', { x: 640, y: 304, h: 146, vista: 'lado' }) + brilho('sa2', 532, 226, 110, '#fff3b8', 0.9) + jesus({ x: 532, y: 312, h: 164, vista: 'lado', bracos: [0.2, 0.9] });
    [[330, 488, 226, 0], [430, 496, 234, 1], [528, 490, 228, 2], [626, 497, 236, 3], [728, 490, 230, 4]].forEach(([x, y, h, i]) => { s += homem(i, { x, y, h, vista: 'costas' }); });
    return s + P('zaqueu', { x: 176, y: 468, h: 146, vista: 'lado', bracos: [2.3, 2.6], boca: 'triste' }) + `<ellipse cx="180" cy="486" rx="36" ry="7" fill="rgba(60,40,20,.25)"/><path d="M128 452 q-12 -10 -8 -24M226 452 q12 -10 8 -24" stroke="#c98f4b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  },
  // Zaqueu sobe na figueira; Jesus vem ao longe
  'lc19-arvore'() {
    const rnd = criarAleatorio(842);
    let s = ceu('sb', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q180 214 380 244 T800 224 V500 H0z" fill="#b6e08a"/>` + relva(rnd, 322, '#8ed267', 40) + `<path d="M0 372 Q260 330 520 420 T800 470 V500 H520 Q300 430 0 432z" fill="#f9e2b0"/>`;
    s += [0, 1, 2].map(i => homem(i, { x: 60 + i * 42, y: 352 + (i % 2) * 8, h: 92, vista: 'lado' })).join('') + jesus({ x: 206, y: 366, h: 108, vista: 'lado', bracos: [0.2, 0.6] }) + homem(4, { x: 262, y: 372, h: 94, vista: 'lado' });
    return s + figueira(560, 462, 1.24, { dentro: P('zaqueu', { x: 6, y: -62, h: 128, vista: 'costas', bracos: [2.75, 2.35] }).replace(/<ellipse[^>]*rgba\(40,50,30[^>]*>/, '') });
  },
  // Jesus olha para cima e chama Zaqueu, que está sentado no galho
  'lc19-chamado'() {
    const rnd = criarAleatorio(843);
    let s = ceu('sc', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q180 214 380 244 T800 224 V500 H0z" fill="#b6e08a"/>` + relva(rnd, 322, '#8ed267', 40) + `<path d="M0 420 Q300 384 520 430 T800 452 V500 H0z" fill="#f9e2b0"/>`;
    s += figueira(596, 470, 1.3, { frente: P('zaqueu', { x: -74, y: -166, h: 132, vista: 'frente', sentado: true, boca: 'aberta', bracos: [0.3, 1.9] }).replace(/<ellipse[^>]*rgba\(40,50,30[^>]*>/, '') });
    s += homem(1, { x: 74, y: 438, h: 186, vista: 'lado', boca: 'admirada' }) + homem(3, { x: 158, y: 452, h: 190, vista: 'lado', boca: 'admirada' });
    return s + brilho('sc2', 304, 330, 150, '#fff3b8', 0.8) + jesus({ x: 304, y: 484, h: 240, vista: 'lado', bracos: [0.25, 2.25] });
  },
  // Zaqueu abre a porta de casa, muito alegre
  'lc19-casa'() {
    const rnd = criarAleatorio(844);
    let s = ceu('sd', '#6fcbf3', '#e4f8f4') + palmeira(720, 330, 1.2) + `<path d="M0 300 Q200 268 420 288 T800 276 V500 H0z" fill="#b6e08a"/>` + casaClara(330, 404, 320, 250, { porta: 470, janela: `<rect x="556" y="236" width="62" height="62" rx="8" fill="#ffe9ae" stroke="#c9742f" stroke-width="7"/><path d="M587 236v62M556 267h62" stroke="#c9742f" stroke-width="5"/>` }) + estrada(400, '#f9e2b0');
    s += `<path d="M426 404 H514 L560 470 H396z" fill="#e0685f"/><path d="M430 412 H512M408 450 H546" stroke="#ffd98f" stroke-width="5"/>` + flores(rnd, 12, 560, 420, 790, 480);
    s += P('zaqueu', { x: 468, y: 452, h: 170, vista: 'frente', bracos: [1.9, 1.9], boca: 'aberta' });
    s += `<g fill="#ff6f8a">${[[388, 226, 1.2], [548, 198, 1]].map(([x, y, e]) => `<path d="M${x} ${y} q${-14 * e} ${-18 * e} ${-18 * e} ${-3 * e} q0 ${12 * e} ${18 * e} ${23 * e} q${18 * e} ${-11 * e} ${18 * e} ${-23 * e} q${-4 * e} ${-15 * e} ${-18 * e} ${3 * e}z"/>`).join('')}</g>`;
    return s + P('disc1', { x: 92, y: 462, h: 206, vista: 'lado' }) + brilho('sd2', 244, 340, 140, '#fff3b8', 0.8) + jesus({ x: 244, y: 480, h: 240, vista: 'lado', bracos: [0.25, 1.1] });
  },
  // Exatamente 4 pessoas reclamam; pela janela, Jesus e Zaqueu à mesa
  'lc19-reclamam'() {
    const rnd = criarAleatorio(845);
    let s = ceu('se', '#6fcbf3', '#e4f8f4') + palmeira(60, 320, 1.1) + `<path d="M0 300 Q200 268 420 288 T800 276 V500 H0z" fill="#b6e08a"/>` + casaClara(416, 412, 372, 292) + estrada(408, '#f9e2b0');
    s += `<g transform="translate(600 262)"><rect x="-116" y="-88" width="232" height="164" rx="12" fill="#ffe9ae" stroke="#c9742f" stroke-width="10"/><clipPath id="vidro"><rect x="-110" y="-82" width="220" height="152" rx="8"/></clipPath><g clip-path="url(#vidro)">${P('zaqueu', { x: -44, y: 112, h: 156, vista: 'lado', bracos: [0.4, 1.2] })}${jesus({ x: 58, y: 124, h: 186, vista: 'costas' })}<rect x="-110" y="40" width="220" height="40" fill="#b9742f"/><rect x="-110" y="36" width="220" height="10" fill="#dd9a4c"/>${pao(0, 28, 0.9)}</g></g>`;
    s += homem(1, { x: 84, y: 452, h: 206, vista: 'lado', boca: 'brava', bracos: [0.3, 1.5] }) + homem(0, { x: 182, y: 466, h: 210, vista: 'lado', boca: 'brava' }) + pessoa({ x: 276, y: 456, h: 198, pele: '#8f5a36', tunica: '#fde6bd', manto: '#3f6f9a', cabeca: 'veu', corCabeca: '#3f6f9a', vista: 'lado', boca: 'brava', bracos: [0.3, 1.4] }) + homem(4, { x: 372, y: 478, h: 212, vista: 'lado', boca: 'brava', bracos: [0.2, 1.7] });
    return s;
  },
  // Zaqueu devolve: 1 moeda sozinha e exatamente 4 moedas juntas; dá metade aos pobres
  'lc19-mudanca'() {
    let s = `<rect width="800" height="500" fill="#fbe3b5"/><path d="M0 392H800V500H0z" fill="#d99f5c"/><path d="M0 394H800" stroke="#b47a3c" stroke-width="5"/><path d="M0 440H800" stroke="#c48a48" stroke-width="3" opacity=".7"/><rect x="330" y="52" width="140" height="120" rx="12" fill="#9fdcf5" stroke="#b47a3c" stroke-width="8"/><path d="M400 52v120M330 112h140" stroke="#b47a3c" stroke-width="5"/>`;
    s += P('zaqueu', { x: 396, y: 440, h: 190, vista: 'frente', bracos: [1.3, 1.3], boca: 'aberta' });
    s += `<rect x="244" y="352" width="312" height="22" rx="8" fill="#dd9a4c" stroke="#8a5320" stroke-width="3"/><path d="M268 374V470M532 374V470" stroke="#8a5320" stroke-width="16" stroke-linecap="round"/>`;
    s += moeda(290, 336, 16) + `<path d="M324 336 h46 m-14 -12 l16 12 l-16 12" stroke="#e0684f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + [[412, 336], [446, 336], [480, 336], [514, 336]].map(([x, y]) => moeda(x, y, 16)).join('');
    s += pessoa({ x: 640, y: 470, h: 210, pele: '#b17449', tunica: '#cbb894', manto: '#8a7a6a', cabeca: 'veu', corCabeca: '#a89a86', vista: 'lado', espelhar: true, bracos: [0.3, 1.1] }) + pessoa({ x: 726, y: 478, h: 138, pele: '#b17449', tunica: '#c9a06a', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', vista: 'lado', espelhar: true });
    s += `<g transform="translate(556 384)"><path d="M-22 22 Q-30 -4 -10 -14 H10 Q30 -4 22 22z" fill="#a8642f" stroke="#6b3f1a" stroke-width="3"/><path d="M-12 -14 q12 -14 24 0" stroke="#6b3f1a" stroke-width="5" fill="none"/></g>`;
    return s + brilho('sf', 140, 350, 150, '#fff3b8', 0.9) + jesus({ x: 140, y: 482, h: 250, vista: 'costas', sentado: true });
  },
});

// ---------- Jesus acalma a tempestade (Marcos 4:35-41) ----------
const sobeDoBarco = d => d.replace(/<ellipse[^>]*rgba\(40,50,30[^>]*>/, '');
const naviega = (nome, x, y, h, extras = {}) => sobeDoBarco(P(nome, { x, y, h, vista: 'lado', ...extras }));
/** Jesus dormindo na parte de trás do barco, com a almofada. */
const jesusDormindo = (x, y, h) => `<path d="M${x - h * 0.66} ${y} h${h * 1.36} v${h * 0.16} h${-h * 1.36}z" fill="#9a6431"/>` + deitado('jesus', { x, y, h, travesseiro: '#e0685f' });

Object.assign(CENAS, {
  // Fim de tarde: Jesus e 4 discípulos no barco; exatamente 3 barquinhos vão junto
  'mc4-partida'() {
    const rnd = criarAleatorio(851);
    let s = ceu('ta', '#ffcf78', '#fff1cd') + sol(610, 214, 52, '#ffb84a') + `<path d="M0 236 Q120 190 260 222 T520 214 T800 226 V260 H0z" fill="#b08ab8" opacity=".7"/>` + mar(240, { claro: '#ffd9a0', cor: '#5fb8d8', fundo: '#2f86b8', id: 'tam' }) + `<path d="M560 246 L660 246 L700 420 L520 420z" fill="#fff3c0" opacity=".28"/>`;
    for (const [x, y, e] of [[86, 292, 0.36], [704, 300, 0.4], [232, 276, 0.3]]) s += barcoPesca(x, y, e, { vela: true, dentro: homem(x % 5, { x: -50, y: -30, h: 120, vista: 'lado' }) });
    s += barcoPesca(440, 404, 1.28, { mastro: true, vela: false, dentro: naviega('disc1', -96, -30, 124, { bracos: [0.4, 1.2] }) + naviega('disc4', -44, -28, 122) + sobeDoBarco(jesus({ x: 74, y: -26, h: 134, vista: 'lado', bracos: [0.2, 1.3] })) + naviega('pedro', 122, -30, 126) + naviega('joao', -4, -28, 120) }) + espuma(440, 432, 150);
    return s + `<path d="M0 470 Q160 430 330 476 L360 500 H0z" fill="#f6d9a4"/>` + homem(2, { x: 60, y: 500, h: 150, vista: 'costas', bracos: [0.3, 2.5] }) + homem(0, { x: 142, y: 506, h: 146, vista: 'costas', bracos: [0.3, 2.4] });
  },
  // Jesus dorme na parte de trás, com a cabeça na almofada; 3 discípulos cuidam do barco
  'mc4-dormindo'() {
    const rnd = criarAleatorio(852);
    let s = noite(rnd, 50, '#6a6ab8', 190) + lua(664, 84, 36) + `<path d="M0 252 Q140 214 300 240 T800 236 V280 H0z" fill="#2f3f78"/>` + mar(262, { claro: '#5f9fd0', cor: '#2f6fa8', fundo: '#1f4f80', id: 'tb', brilhoOndas: 0.7 });
    s += barcoPesca(400, 404, 1.9, { dentro: jesusDormindo(-88, -70, 96) + naviega('pedro', 52, -34, 104, { bracos: [0.5, 1.1] }) + naviega('joao', 98, -36, 100) + naviega('disc1', 4, -32, 100, { bracos: [0.3, 2.4] }) }) + espuma(400, 446, 210);
    return s + `<g fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M150 166h20l-20 22h20"/><path d="M186 128h15l-15 17h15"/></g>`;
  },
  // A tempestade: ondas por cima do barco; exatamente 4 discípulos com medo; Jesus dorme
  'mc4-tempestade'() {
    const rnd = criarAleatorio(853);
    let s = ceuBravo('tc') + raio(146, 86, 1.1) + raio(650, 72, 0.9) + chuva(rnd, 56, 330) + ondaBrava(322, 76, 200, '#3f78a8', 20);
    s += barcoPesca(404, 360, 1.7, { tomba: -9, dentro: jesusDormindo(-84, -68, 92) + naviega('pedro', 96, -36, 104, { vista: 'frente', bracos: 'erguidos', boca: 'susto' }) + naviega('joao', 44, -34, 98, { vista: 'frente', bracos: [2.2, 1.2], boca: 'susto' }) + naviega('disc1', -2, -32, 100, { vista: 'frente', bracos: [0.9, 2.3], boca: 'susto' }) + naviega('disc4', 140, -48, 94, { vista: 'frente', bracos: [2.5, 2.1], boca: 'susto' }) });
    s += `<path d="M560 440 Q590 330 648 268 Q700 212 764 236 Q716 250 718 300 Q722 372 800 392 V500 H540z" fill="#4f90c4"/><path d="M580 400 Q604 322 652 268 Q702 214 764 236 Q720 248 716 292" stroke="#eef9ff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + [[632, 236, 7], [676, 206, 9], [730, 204, 6], [602, 282, 6], [770, 262, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef9ff"/>`).join('');
    return s + ondaBrava(470, 58, 216, '#235a8c', -50) + chuva(rnd, 26, 430);
  },
  // Exatamente 2 discípulos acordam Jesus
  'mc4-acordam'() {
    const rnd = criarAleatorio(854);
    let s = ceuBravo('td') + raio(700, 80, 1) + chuva(rnd, 54, 300) + ondaBrava(286, 70, 190, '#3f78a8', 10);
    s += `<path d="M-20 300 Q60 286 120 314 Q400 348 680 314 Q740 286 820 300 V500 H-20z" fill="#b8712f"/><path d="M-20 306 Q60 292 120 320 Q400 354 680 320 Q740 292 820 306" stroke="#ffd08a" stroke-width="13" fill="none"/><path d="M0 366 Q400 410 800 366M0 420 Q400 462 800 420" stroke="#8a4f22" stroke-width="5" fill="none" opacity=".7"/><path d="M0 446 Q200 424 400 444 T800 440 V500 H0z" fill="#5fb4de" opacity=".85"/><path d="M0 446 Q200 424 400 444 T800 440" stroke="#eef9ff" stroke-width="6" fill="none"/>`;
    s += P('pedro', { x: 176, y: 452, h: 236, vista: 'lado', bracos: [0.5, 1.15], boca: 'susto' });
    s += `<rect x="234" y="404" width="376" height="34" rx="8" fill="#9a6431" stroke="#7a4520" stroke-width="4"/>` + deitado('jesus', { x: 410, y: 406, h: 270, travesseiro: '#e0685f' });
    return s + P('joao', { x: 648, y: 456, h: 228, vista: 'lado', espelhar: true, bracos: [0.6, 1.25], boca: 'susto' }) + chuva(rnd, 20, 460);
  },
  // Tudo calmo: Jesus de pé, de costas, braços abertos; 4 discípulos olham
  'mc4-calma'() {
    const rnd = criarAleatorio(855);
    let s = noite(rnd, 70, '#5f6fc0', 210) + lua(640, 88, 42) + `<path d="M0 262 Q140 232 300 252 T800 248 V290 H0z" fill="#2f3f78"/><defs><linearGradient id="tem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa8dc"/><stop offset="1" stop-color="#2a5f98"/></linearGradient></defs><rect y="270" width="800" height="230" fill="url(#tem)"/>`;
    s += [[612, 292, 62], [600, 318, 92], [616, 346, 66], [590, 378, 96], [610, 470, 84]].map(([x, y, l]) => `<path d="M${x} ${y}h${l}" stroke="#fff3c4" stroke-width="6" stroke-linecap="round" opacity=".55"/>`).join('') + [[60, 320, 70], [120, 470, 90], [700, 430, 60], [40, 400, 50]].map(([x, y, l]) => `<path d="M${x} ${y}h${l}" stroke="#dff0ff" stroke-width="4" stroke-linecap="round" opacity=".4"/>`).join('');
    s += brilho('te2', 372, 220, 200, '#fff3b8', 0.75);
    s += barcoPesca(372, 410, 1.72, { mastro: false, dentro: naviega('pedro', -112, -40, 98, { boca: 'admirada' }) + naviega('disc1', -66, -36, 94, { boca: 'admirada' }) + sobeDoBarco(jesus({ x: 0, y: -28, h: 132, bracos: [1.7, 1.7] })) + naviega('joao', 66, -36, 94, { espelhar: true, boca: 'admirada' }) + naviega('disc4', 112, -40, 96, { espelhar: true, boca: 'admirada' }) });
    return s + `<path d="M150 452 Q372 470 594 452" stroke="#dff0ff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`;
  },
  // Exatamente 5 discípulos admirados; Jesus na ponta do barco, de costas
  'mc4-admirados'() {
    const rnd = criarAleatorio(856);
    let s = noite(rnd, 60, '#6a7ac8', 220) + lua(120, 84, 36) + `<defs><linearGradient id="tfm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa8dc"/><stop offset="1" stop-color="#2a5f98"/></linearGradient></defs><rect y="280" width="800" height="220" fill="url(#tfm)"/>` + ondas(304, 120, 5, '#dff0ff', 3, 0.4) + ondas(336, 150, 5, '#dff0ff', 3, 0.35, 40);
    s += brilho('tf2', 654, 250, 190, '#fff3b8', 0.8) + jesus({ x: 654, y: 474, h: 262, vista: 'costas', bracos: [0.25, 0.25] });
    s += P('disc1', { x: 92, y: 462, h: 222, vista: 'lado', boca: 'admirada' }) + P('pedro', { x: 190, y: 474, h: 232, vista: 'lado', espelhar: true, boca: 'admirada', bracos: [0.2, 0.5] }) + P('joao', { x: 292, y: 468, h: 222, vista: 'lado', boca: 'admirada', bracos: [0.3, 0.8] }) + P('disc4', { x: 394, y: 476, h: 226, vista: 'lado', espelhar: true, boca: 'admirada', bracos: [0.3, 0.6] }) + P('disc3', { x: 494, y: 468, h: 220, vista: 'lado', boca: 'admirada', bracos: [0.3, 1.1] });
    return s + `<path d="M-20 372 Q40 380 90 396 Q400 426 700 396 Q770 376 820 340 V500 H-20z" fill="#b8712f"/><path d="M-20 378 Q40 386 90 402 Q400 432 700 402 Q770 382 820 346" stroke="#ffd08a" stroke-width="13" fill="none"/><path d="M0 448 Q400 482 800 440" stroke="#8a4f22" stroke-width="5" fill="none" opacity=".7"/>`;
  },
});

// ---------- A ressurreição de Jesus (Mateus 27–28; João 20) ----------
/** Sepulcro na rocha. aberto: mostra a entrada; luz: brilho lá dentro. */
function sepulcro(x, y, s = 1, { aberto = true, luz = true } = {}) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-210 6 Q-220 -110 -140 -150 Q-96 -226 6 -216 Q110 -226 150 -150 Q226 -110 214 6z" fill="#b8a890"/><path d="M-176 -40 Q-170 -112 -110 -140M-40 -196 Q20 -206 66 -186M150 -120 Q184 -90 182 -40" stroke="#d6c9b2" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-120 -60 l26 18 l-8 26M120 -70 l-20 22 l12 24M-70 -170 l20 16" stroke="#94846c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path d="M-62 4 V-84 Q-62 -142 0 -142 Q62 -142 62 -84 V4z" fill="#8a7a64"/>`;
  if (aberto) g += `<path d="M-52 4 V-82 Q-52 -132 0 -132 Q52 -132 52 -82 V4z" fill="${luz ? '#fff3c0' : '#3a2f38'}"/>` + (luz ? `<path d="M-30 -26 h60 v12 h-60z" fill="#d6c9b2"/><path d="M-24 -26 q12 -12 24 0 q12 -10 22 0z" fill="#fff" stroke="#d9d2c2" stroke-width="2"/>` : '');
  return g + '</g>';
}
const cruz = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-120M-36 -86H36" stroke="#4a2f2a" stroke-width="13" stroke-linecap="round"/></g>`;
const perfume = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0 Q-18 -20 -7 -27 L-6 -36 H6 L7 -27 Q18 -20 12 0z" fill="#fff0d0" stroke="#b9935a" stroke-width="2.5"/><path d="M-14 -14 h28" stroke="#c9405a" stroke-width="4"/></g>`;
const jardim = (rnd, y = 300) => `<path d="M0 ${y - 50} Q180 ${y - 100} 380 ${y - 66} T800 ${y - 84} V500 H0z" fill="#b6e08a"/>` + relva(rnd, y, '#8ed267', 50);

Object.assign(CENAS, {
  // Exatamente 3 cruzes vazias, bem longe; os amigos olham, tristes, de costas
  'mt27-cruz'() {
    const rnd = criarAleatorio(861);
    let s = `<defs><linearGradient id="ua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4f8f"/><stop offset=".55" stop-color="#e08a7a"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient></defs><rect width="800" height="500" fill="url(#ua)"/>` + brilho('ua2', 400, 214, 250, '#fff0c0', 0.95);
    s += `<path d="M0 300 Q190 290 290 214 Q400 150 512 214 Q620 292 800 296 V500 H0z" fill="#6f5a68"/>` + cruz(322, 212, 0.62) + cruz(400, 190, 0.82) + cruz(478, 212, 0.62) + `<path d="M0 372 Q200 336 420 356 T800 342 V500 H0z" fill="#8a7a6a"/>` + grama(rnd, 380, 490, 20, '#6b5f50');
    return s + P('outraMaria', { x: 254, y: 470, h: 192, vista: 'costas' }) + P('madalena', { x: 344, y: 478, h: 198, vista: 'costas', bracos: [0.3, 0.7] }) + P('joao', { x: 444, y: 480, h: 208, vista: 'costas', bracos: [0.8, 0.3] }) + P('salome', { x: 538, y: 472, h: 190, vista: 'costas' });
  },
  // José de Arimateia e Nicodemos fecham o sepulcro com uma pedra redonda; 2 mulheres olham
  'mt27-sepulcro'() {
    const rnd = criarAleatorio(862);
    let s = ceu('ub', '#ffcf78', '#fff1cd') + jardim(rnd, 312) + arvore(70, 340, 1.5) + sepulcro(372, 404, 1.36, { aberto: true, luz: false });
    s += pedrao(458, 410, 86) + P('arimateia', { x: 590, y: 446, h: 222, vista: 'lado', espelhar: true, bracos: [0.9, 1.5] });
    s += P('nicodemos', { x: 672, y: 460, h: 212, vista: 'lado', espelhar: true, bracos: [0.8, 1.45] });
    return s + P('madalena', { x: 122, y: 486, h: 190, vista: 'costas', sentado: true }) + P('outraMaria', { x: 226, y: 490, h: 186, vista: 'costas', sentado: true }) + flores(rnd, 10, 300, 450, 560, 490);
  },
  // De manhã: exatamente 3 mulheres; a pedra fora do lugar e o anjo sentado em cima
  'mt28-pedra'() {
    const rnd = criarAleatorio(863);
    let s = ceu('uc', '#ffcf78', '#fff1cd') + sol(92, 196, 48, '#ffd45a') + jardim(rnd, 312) + sepulcro(466, 404, 1.36) + brilho('uc2', 466, 330, 130, '#fff3b8', 0.75);
    s += pedrao(674, 448, 84) + brilho('uc3', 674, 220, 150, '#fffbe0', 0.95) + anjo(674, 330, 168);
    s += P('salome', { x: 84, y: 446, h: 196, vista: 'lado', boca: 'admirada' }) + P('outraMaria', { x: 178, y: 464, h: 202, vista: 'lado', boca: 'admirada', bracos: [0.3, 0.9] }) + P('madalena', { x: 280, y: 478, h: 212, vista: 'lado', boca: 'admirada', bracos: [0.3, 1.2] });
    return s + perfume(240, 392, 1.05) + perfume(354, 386, 1.1) + perfume(128, 384, 1) + flores(rnd, 12, 360, 440, 590, 490);
  },
  // As 3 mulheres correm, alegres, para contar; o anjo aponta para o sepulcro vazio
  'mt28-anjo'() {
    const rnd = criarAleatorio(864);
    let s = ceu('ud', '#6fcbf3', '#e4f8f4') + sol(700, 84, 40) + jardim(rnd, 306) + sepulcro(188, 380, 1.2) + brilho('ud2', 188, 300, 140, '#fff3b8', 0.85) + anjo(320, 412, 176);
    s += `<path d="M150 470 Q420 420 800 456 V500 H110z" fill="#f9e2b0"/>`;
    s += inclinar(P('salome', { x: 456, y: 458, h: 186, vista: 'lado', bracos: [1.2, 0.9], boca: 'aberta' }), 8, 456, 458) + inclinar(P('outraMaria', { x: 574, y: 474, h: 194, vista: 'lado', bracos: [1.1, 0.9], boca: 'aberta' }), 9, 574, 474) + inclinar(P('madalena', { x: 696, y: 484, h: 208, vista: 'lado', bracos: [1.8, 2.5], boca: 'aberta' }), 9, 696, 484);
    return s + flores(rnd, 14, 20, 440, 400, 492);
  },
  // Dentro do sepulcro: só os lençóis e, separado, o lenço enrolado (João 20:6-7)
  'jo20-lencois'() {
    let s = `<rect width="800" height="500" fill="#8a7a68"/><path d="M0 0H800V120 Q400 -10 0 130z" fill="#75665a"/><path d="M40 190 l60 26 l-20 50M700 160 l-40 50 l30 40M300 70 l50 30" stroke="#6b5c50" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 400 H800 V500 H0z" fill="#a8967f"/><path d="M0 402H800" stroke="#6b5c50" stroke-width="5"/>`;
    s += `<path d="M44 402 V206 Q44 96 154 96 Q264 96 264 206 V402z" fill="#bfeafa" stroke="#6b5c50" stroke-width="12"/><path d="M50 336 Q150 300 258 326 V400 H50z" fill="#8ed267"/><circle cx="208" cy="162" r="26" fill="#ffe27a"/><path d="M60 404 H256 L660 500 H120z" fill="#fff3c0" opacity=".42"/>`;
    s += `<path d="M440 330 H776 V420 H440z" fill="#c9b9a0" stroke="#8a7a64" stroke-width="5"/><path d="M430 318 H786 V340 H430z" fill="#ddcfb8" stroke="#8a7a64" stroke-width="5"/>`;
    s += `<path d="M462 318 Q470 292 510 300 Q540 284 574 300 Q610 288 640 306 Q654 310 656 318 L650 360 Q632 340 612 360 Q592 338 566 362 Q544 340 520 360 Q498 342 476 356z" fill="#fffdf6" stroke="#d9d2c2" stroke-width="3"/><path d="M496 306 q16 10 30 2M560 304 q18 10 36 2" stroke="#d9d2c2" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="716" cy="304" rx="30" ry="17" fill="#fffdf6" stroke="#d9d2c2" stroke-width="3"/><path d="M698 304 q18 -12 36 0 q-16 9 -26 2" stroke="#d9d2c2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return s + brilho('ue', 560, 300, 170, '#fff6c8', 0.55) + P('joao', { x: 168, y: 446, h: 214, vista: 'lado', boca: 'admirada' }) + inclinar(P('pedro', { x: 322, y: 480, h: 228, vista: 'lado', boca: 'admirada', bracos: [0.3, 1.2] }), 6, 322, 480);
  },
  // Maria Madalena e Jesus no jardim
  'jo20-maria'() {
    const rnd = criarAleatorio(866);
    let s = ceu('uf', '#ffcf78', '#fff1cd') + sol(92, 110, 42) + jardim(rnd, 312) + sepulcro(150, 366, 0.92) + arvore(720, 356, 1.6) + arvore(636, 338, 1.1);
    s += flores(rnd, 30, 20, 400, 780, 492) + brilho('uf2', 528, 300, 210, '#fff3b8', 0.95) + jesus({ x: 536, y: 478, h: 262, vista: 'lado', espelhar: true, bracos: [0.25, 1.15] });
    return s + ajoelhado('madalena', { x: 300, y: 480, h: 268, bracos: 'frente', olhos: 'abertos', boca: 'aberta' });
  },
  // Exatamente 6 discípulos alegres; portas fechadas; Jesus no meio, de costas
  'jo20-discipulos'() {
    let s = `<rect width="800" height="500" fill="#f6d8a4"/><path d="M0 384H800V500H0z" fill="#d99f5c"/><path d="M0 386H800" stroke="#b47a3c" stroke-width="5"/><path d="M0 432H800M0 470H800" stroke="#c48a48" stroke-width="3" opacity=".7"/>`;
    s += `<path d="M310 386 V150 Q310 76 400 76 Q490 76 490 150 V386z" fill="#a8642f" stroke="#7a4520" stroke-width="9"/><path d="M400 78V386M340 110V384M460 110V384" stroke="#7a4520" stroke-width="4"/><path d="M322 236H478" stroke="#5a3a1e" stroke-width="15" stroke-linecap="round"/><circle cx="384" cy="286" r="8" fill="#ffc93a"/><circle cx="416" cy="286" r="8" fill="#ffc93a"/>`;
    for (const x of [96, 704]) s += `<g transform="translate(${x} 128)"><path d="M0 -60v36" stroke="#8a5320" stroke-width="4"/><path d="M-22 -24h44q-4 22 -22 22t-22 -22z" fill="#e0ab45" stroke="#a3741c" stroke-width="3"/>${chama(0, -24, 0.9)}</g>`;
    s += brilho('ug', 400, 270, 270, '#fff6c0', 1);
    s += P('disc1', { x: 92, y: 440, h: 210, vista: 'lado', bracos: [0.3, 2.3], boca: 'aberta' }) + P('disc2', { x: 182, y: 430, h: 206, vista: 'lado', bracos: [0.4, 0.6] }) + P('pedro', { x: 272, y: 462, h: 218, vista: 'lado', bracos: [0.4, 2.35], boca: 'aberta' });
    s += P('disc3', { x: 708, y: 440, h: 210, vista: 'lado', espelhar: true, bracos: [0.3, 2.3], boca: 'aberta' }) + P('disc4', { x: 620, y: 430, h: 206, vista: 'lado', espelhar: true, bracos: [0.4, 0.6] }) + P('joao', { x: 530, y: 462, h: 214, vista: 'lado', espelhar: true, bracos: [0.4, 2.35], boca: 'aberta' });
    return s + jesus({ x: 400, y: 486, h: 250, bracos: [0.95, 0.95] });
  },
});

// ---------- A parábola do semeador (Mateus 13:1-23) ----------
const passarinho = (x, y, s = 1, cor = '#4f9ad8', { bica = true, espelhar = false } = {}) => `<g transform="translate(${x} ${y}) scale(${espelhar ? -s : s} ${s})"><ellipse cx="0" cy="2" rx="20" ry="4" fill="rgba(60,50,20,.22)"/><path d="M-4 -6v8M5 -6v8" stroke="#d98a2e" stroke-width="3" stroke-linecap="round"/><g transform="rotate(${bica ? 20 : 0} 0 -16)"><path d="M-18 -20 L-38 -28 L-34 -14z" fill="${cor}"/><ellipse cx="0" cy="-18" rx="21" ry="15" fill="${cor}"/><ellipse cx="4" cy="-12" rx="14" ry="8" fill="#fff" opacity=".55"/><circle cx="17" cy="-28" r="11" fill="${cor}"/><path d="M27 -28 l12 4 l-12 5z" fill="#f2a72e"/><circle cx="20" cy="-31" r="2.6" fill="#1d2433"/><path d="M-10 -22 q12 12 20 -2" stroke="#2b3a55" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/></g></g>`;
const sementes = (rnd, n, x0, y0, x1, y1) => Array.from({ length: n }, () => { const x = rnd.entre(x0, x1), y = rnd.entre(y0, y1); return `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#e0a22e" stroke="#a8701a" stroke-width="1.4" transform="rotate(${rnd.entre(-40, 40)} ${x} ${y})"/>`; }).join('');
const sulcos = (y, cor = '#a8703f', claro = '#c08a55') => { let s = `<path d="M0 ${y} Q200 ${y - 18} 420 ${y - 4} T800 ${y - 10} V500 H0z" fill="${cor}"/>`; for (let i = 0; i < 5; i++) s += `<path d="M0 ${y + 22 + i * 26} Q200 ${y + 6 + i * 26} 420 ${y + 18 + i * 26} T800 ${y + 12 + i * 26}" stroke="${claro}" stroke-width="${6 + i}" fill="none" opacity=".8"/>`; return s; };
/** Brotinho; murcho: caído e amarelado. */
const broto = (x, y, s = 1, murcho = false) => murcho ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-2 -24 14 -30 Q26 -32 28 -18" stroke="#b89a3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 -20 q12 6 8 20 q-12 -4 -8 -20zM12 -30 q-2 14 -14 18 q-2 -14 14 -18z" fill="#cdb04a"/></g>` : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-30" stroke="#4f9a3f" stroke-width="5" stroke-linecap="round"/><path d="M0 -28 Q-26 -30 -28 -50 Q-4 -52 0 -28zM0 -28 Q26 -32 28 -54 Q4 -54 0 -28z" fill="#63c25a"/></g>`;
const trigoAlto = (x, y, h, n = 5) => Array.from({ length: n }, (_, i) => { const d = (i - (n - 1) / 2) * 13, k = h * (0.9 + (i % 2) * 0.1); return `<path d="M${x} ${y} Q${x + d * 0.4} ${y - k * 0.5} ${x + d} ${y - k}" stroke="#c9952a" stroke-width="4" fill="none"/>${[0, 1, 2, 3, 4].map(j => `<ellipse cx="${x + d - 5}" cy="${y - k + j * 9}" rx="5" ry="7" fill="#f7c640" transform="rotate(-28 ${x + d} ${y - k + j * 9})"/><ellipse cx="${x + d + 5}" cy="${y - k + j * 9}" rx="5" ry="7" fill="#eab02a" transform="rotate(28 ${x + d} ${y - k + j * 9})"/>`).join('')}<ellipse cx="${x + d}" cy="${y - k - 9}" rx="4.5" ry="8" fill="#f7c640"/>`; }).join('');
const espinheiro = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g stroke="#6b5a3a" stroke-width="7" fill="none" stroke-linecap="round"><path d="M0 0 Q-30 -60 -58 -96"/><path d="M0 0 Q-8 -70 4 -124"/><path d="M0 0 Q34 -56 62 -92"/><path d="M-22 -40 Q-50 -40 -74 -56"/><path d="M20 -36 Q50 -36 76 -50"/></g><g stroke="#4a3c26" stroke-width="4" stroke-linecap="round">${[[-14, -30, -14, 4], [-34, -62, -14, 2], [-48, -82, -12, -6], [-2, -46, -15, -3], [0, -78, 15, -4], [2, -104, -14, -4], [20, -36, 12, 8], [38, -62, 14, 4], [52, -80, 13, -2], [-50, -44, -4, 14], [52, -40, 4, 14]].map(([a, b, c, d]) => `<path d="M${a} ${b} l${c} ${d}"/>`).join('')}</g><g fill="#7d8f4a">${[[-58, -96], [4, -126], [62, -92], [-76, -56], [78, -50]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="6"/>`).join('')}</g></g>`;
/** O semeador com a bolsa de sementes. */
const semeador = (x, y, h, extras = {}) => P('semeador', { x, y, h, vista: 'lado', bracos: [0.5, 1.75], ...extras }) + `<path d="M${x - h * 0.12} ${y - h * 0.66} Q${x + h * 0.02} ${y - h * 0.5} ${x - h * 0.13} ${y - h * 0.34}" stroke="#8a5320" stroke-width="${h * 0.02}" fill="none"/><path d="M${x - h * 0.3} ${y - h * 0.4} h${h * 0.26} l${-h * 0.03} ${h * 0.18} h${-h * 0.2}z" fill="#c98542" stroke="#8a5320" stroke-width="3"/><ellipse cx="${x - h * 0.17}" cy="${y - h * 0.4}" rx="${h * 0.13}" ry="${h * 0.03}" fill="#f2bd34" stroke="#8a5320" stroke-width="2.5"/>`;

Object.assign(CENAS, {
  // Jesus sentado no barco; o povo em pé na praia
  'mt13-barco'() {
    const rnd = criarAleatorio(871);
    let s = ceu('va', '#6fcbf3', '#e4f8f4') + sol(96, 84, 34) + `<path d="M0 232 Q140 192 300 220 T800 212 V262 H0z" fill="#9ed67a"/>` + mar(244, { id: 'vam' });
    s += brilho('va2', 556, 250, 130, '#fff3b8', 0.7) + barcoPesca(560, 356, 1.3, { dentro: sobeDoBarco(jesus({ x: -26, y: -42, h: 148, vista: 'lado', espelhar: true, sentado: true, bracos: [0.3, 1.5] })) + naviega('pedro', 86, -32, 112, { espelhar: true }) }) + espuma(560, 384, 150);
    s += `<path d="M0 392 Q220 356 430 420 Q600 468 800 462 V500 H0z" fill="#f6d9a4"/><path d="M0 390 Q220 354 430 418 Q600 466 800 460" stroke="#fff" stroke-width="8" fill="none" opacity=".8"/>`;
    return s + [[46, 448, 150, 0], [120, 438, 146, 3], [206, 456, 156, 1], [292, 470, 158, 5]].map(([x, y, h, i]) => homem(i, { x, y, h, vista: 'costas' })).join('') + pessoa({ x: 84, y: 496, h: 148, pele: '#8f5a36', tunica: '#ffb84a', manto: '#d8567a', cabeca: 'veu', corCabeca: '#f08aa3', vista: 'costas' }) + pessoa({ x: 168, y: 498, h: 104, pele: '#c98e62', tunica: '#4fb4ee', manto: null, cabeca: 'cabelo', cabelo: '#2b211c', vista: 'costas' }) + pessoa({ x: 380, y: 494, h: 150, pele: '#d39b6f', tunica: '#9fd36a', manto: '#3f9a8a', cabeca: 'veu', corCabeca: '#c9ecb0', vista: 'costas' });
  },
  // Sementes no caminho e exatamente 5 passarinhos comendo
  'mt13-caminho'() {
    const rnd = criarAleatorio(872);
    let s = ceu('vb', '#6fcbf3', '#e4f8f4') + `<path d="M0 246 Q180 204 380 230 T800 212 V500 H0z" fill="#b6e08a"/>` + arvore(706, 262, 1.1) + sulcos(296) + `<path d="M0 404 Q260 366 520 396 T800 388 V470 Q560 484 300 456 T0 482z" fill="#f3dca0"/><path d="M0 404 Q260 366 520 396 T800 388" stroke="#d9b674" stroke-width="5" fill="none"/>`;
    s += sementes(rnd, 26, 300, 404, 770, 450) + semeador(150, 458, 236) + sementes(rnd, 9, 250, 250, 330, 330);
    [[360, 436, '#4f9ad8', false], [450, 420, '#e0685f', true], [544, 446, '#f2a72e', false], [640, 424, '#4f9ad8', true], [732, 444, '#7a5ac8', true]].forEach(([x, y, c, e]) => { s += passarinho(x, y, 1.25, c, { espelhar: e }); });
    return s;
  },
  // Exatamente 4 plantinhas murchas no meio das pedras; raiz curta e sol forte
  'mt13-pedras'() {
    const rnd = criarAleatorio(873);
    let s = ceu('vc', '#6fcbf3', '#e4f8f4') + sol(400, 96, 62, '#ffb82e') + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${400 + Math.cos(a) * 88} ${96 + Math.sin(a) * 88}L${400 + Math.cos(a) * 116} ${96 + Math.sin(a) * 116}" stroke="#ffb82e" stroke-width="9" stroke-linecap="round"/>`; }).join('');
    s += `<path d="M0 262 Q180 226 380 250 T800 234 V500 H0z" fill="#dcc48a"/><path d="M0 340 Q200 322 420 336 T800 328 V500 H0z" fill="#b5804c"/><path d="M0 340 Q200 322 420 336 T800 328 V352 Q600 346 420 358 T0 364z" fill="#cf9a5f"/>`;
    for (const [x, y, rx, ry, c] of [[70, 424, 84, 48, '#9f978e'], [238, 440, 92, 52, '#8f877e'], [414, 428, 92, 50, '#a39b92'], [590, 440, 92, 52, '#8f877e'], [746, 426, 80, 48, '#9f978e'], [150, 492, 84, 34, '#a39b92'], [330, 496, 88, 34, '#9f978e'], [510, 494, 84, 34, '#a39b92'], [680, 496, 84, 34, '#9f978e']]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><path d="M${x - rx * 0.6} ${y - ry * 0.45} q${rx * 0.5} ${-ry * 0.4} ${rx} ${-ry * 0.1}" stroke="#c9c2b8" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`;
    for (const x of [150, 322, 502, 668]) s += `<path d="M${x} 340 v22 m0 -12 l-9 12 m9 -12 l9 12" stroke="#f3e3c0" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + broto(x, 340, 1.7, true);
    for (const [x, y, r] of [[60, 330, 20], [236, 326, 24], [412, 330, 22], [590, 326, 24], [752, 322, 20]]) s += `<path d="M${x - r * 1.3} ${y + 8} q${r * 0.2} ${-r * 1.5} ${r * 1.3} ${-r * 1.3} q${r * 1.1} ${r * 0.1} ${r * 1.3} ${r * 1.3}z" fill="#a9a198" stroke="#857d74" stroke-width="2.5"/>`;
    return s;
  },
  // Exatamente 3 plantinhas no meio dos espinhos
  'mt13-espinhos'() {
    const rnd = criarAleatorio(874);
    let s = ceu('vd', '#6fcbf3', '#e4f8f4') + `<path d="M0 246 Q180 204 380 230 T800 212 V500 H0z" fill="#b6e08a"/>` + sulcos(330);
    for (const [x, y, e] of [[70, 400, 1.25], [236, 384, 1.35], [404, 392, 1.4], [570, 384, 1.35], [736, 398, 1.25]]) s += espinheiro(x, y, e);
    for (const [x, y, e] of [[24, 486, 1], [276, 492, 1.05], [524, 492, 1.05], [776, 486, 1]]) s += espinheiro(x, y, e);
    for (const x of [150, 400, 650]) s += `<ellipse cx="${x}" cy="474" rx="62" ry="17" fill="#8a5630"/>` + broto(x - 12, 472, 2.1, true);
    return s;
  },
  // Terra boa: exatamente 3 pés de trigo na frente (pequeno, médio e grande); o semeador feliz
  'mt13-boa-terra'() {
    const rnd = criarAleatorio(875);
    let s = ceu('ve', '#6fcbf3', '#e4f8f4') + sol(674, 88, 42) + `<path d="M0 236 Q180 196 380 222 T800 204 V500 H0z" fill="#b6e08a"/><path d="M0 284 Q200 252 420 272 T800 260 V420 H0z" fill="#f2c64a"/>`;
    for (let i = 0; i < 30; i++) s += `<path d="M${i * 27 + 6} 330 q4 -26 ${i % 2 ? 8 : -4} -52" stroke="#d9a42e" stroke-width="4" fill="none"/><ellipse cx="${i * 27 + (i % 2 ? 15 : 3)}" cy="272" rx="6" ry="14" fill="#f9d868"/>`;
    s += sulcos(372, '#8a5630', '#a8703f') + P('semeador', { x: 158, y: 470, h: 242, vista: 'frente', bracos: [2.4, 2.4], boca: 'aberta' });
    return s + trigoAlto(350, 458, 120, 3) + trigoAlto(500, 464, 168, 5) + trigoAlto(672, 470, 222, 7);
  },
  // Jesus ensina: a semente cresce no coração; exatamente 4 discípulos ouvem
  'mt13-ensino'() {
    const rnd = criarAleatorio(876);
    let s = ceu('vf', '#6fcbf3', '#e4f8f4') + `<path d="M0 262 Q180 216 380 244 T800 226 V500 H0z" fill="#b6e08a"/>` + relva(rnd, 318, '#8ed267', 50) + arvore(54, 346, 1.5) + flores(rnd, 12, 20, 440, 780, 492);
    s += `<g fill="#fffdf4" stroke="#cfe0f0" stroke-width="4"><circle cx="300" cy="270" r="13"/><circle cx="276" cy="294" r="8"/><path d="M312 226 Q270 190 320 152 Q320 92 390 100 Q430 52 500 84 Q566 62 586 116 Q640 140 606 192 Q612 246 548 240 Q500 272 448 246 Q380 272 312 226z"/></g>`;
    s += `<path d="M458 236 Q376 180 394 134 Q414 96 458 134 Q502 96 522 134 Q540 180 458 236z" fill="#ff7f95" stroke="#e0556f" stroke-width="5"/><path d="M420 190 Q458 172 496 190 Q482 214 458 228 Q434 214 420 190z" fill="#8a5630"/>` + broto(458, 188, 1.35);
    s += brilho('vf2', 180, 380, 150, '#fff3b8', 0.8) + jesus({ x: 180, y: 480, h: 262, vista: 'lado', sentado: true, bracos: [0.3, 1.9] });
    return s + P('disc1', { x: 384, y: 462, h: 196, vista: 'lado', espelhar: true, sentado: true }) + P('pedro', { x: 490, y: 482, h: 206, vista: 'lado', espelhar: true, sentado: true }) + P('joao', { x: 602, y: 466, h: 196, vista: 'lado', espelhar: true, sentado: true, boca: 'admirada' }) + P('disc4', { x: 710, y: 484, h: 204, vista: 'lado', espelhar: true, sentado: true });
  },
});

// ---------- Pedro e João na porta do templo (Atos 3:1-16) ----------
/** A porta Formosa: dourada, com duas folhas enfeitadas. */
function portaFormosa(x, y, s = 1, aberta = false) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-128 0 V-196 Q-128 -306 0 -306 Q128 -306 128 -196 V0z" fill="#ffd98f" stroke="#c98a2e" stroke-width="7"/><path d="M-104 0 V-194 Q-104 -282 0 -282 Q104 -282 104 -194 V0z" fill="${aberta ? '#fff3c8' : '#e8a92e'}" stroke="#b87a14" stroke-width="5"/>`;
  if (aberta) g += `<path d="M-104 0 V-194 Q-104 -250 -66 -270 L-66 -14z" fill="#e8a92e" stroke="#b87a14" stroke-width="5"/><path d="M104 0 V-194 Q104 -250 66 -270 L66 -14z" fill="#e8a92e" stroke="#b87a14" stroke-width="5"/>`;
  else {
    g += `<path d="M0 -282V0" stroke="#b87a14" stroke-width="6"/>`;
    for (const l of [-1, 1]) for (const yy of [-214, -142, -70]) g += `<rect x="${l * 52 - 36}" y="${yy - 26}" width="72" height="54" rx="8" fill="#ffc93a" stroke="#b87a14" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map(k => `<ellipse cx="${l * 52}" cy="${yy - 11}" rx="5" ry="11" fill="#fff3c8" transform="rotate(${k * 60} ${l * 52} ${yy + 1})"/>`).join('')}<circle cx="${l * 52}" cy="${yy + 1}" r="6" fill="#e0685f"/>`;
    g += `<circle cx="-12" cy="-106" r="8" fill="#fff3c8" stroke="#b87a14" stroke-width="3"/><circle cx="12" cy="-106" r="8" fill="#fff3c8" stroke="#b87a14" stroke-width="3"/>`;
  }
  return g + `<path d="M-96 -262 Q0 -344 96 -262" stroke="#e0685f" stroke-width="9" fill="none"/><path d="M-150 0 H150 V14 H-150z M-170 14 H170 V30 H-170z" fill="#fff6e0" stroke="#d9b878" stroke-width="3"/></g>`;
}
const murosDoTemplo = (id, porta = '') => ceu(id, '#6fcbf3', '#e4f8f4') + `<rect x="0" y="96" width="800" height="296" fill="#fdeecb"/><path d="M0 96H800V128H0z" fill="#ffd98f"/><path d="M0 130H800" stroke="#d9a659" stroke-width="5"/>${[166, 214, 262, 310, 358].map((y, l) => `<path d="M0 ${y}H800${Array.from({ length: 9 }, (_, i) => `M${i * 100 + (l % 2) * 50} ${y - 48}v48`).join('')}" stroke="#e6cf9c" stroke-width="3" fill="none"/>`).join('')}${porta}<path d="M0 388 H800 V500 H0z" fill="#f0d6a0"/><path d="M0 390H800" stroke="#d9a659" stroke-width="5"/><path d="M0 434H800M100 392 L40 500M300 392 L270 500M500 392 L530 500M700 392 L760 500" stroke="#dcb978" stroke-width="3"/>`;
/** O homem sentado na esteira, com a tigela. */
const naEsteira = (x, y, h, extras = {}) => `<path d="M${x - h * 0.42} ${y - 8} H${x + h * 0.5} L${x + h * 0.58} ${y + 14} H${x - h * 0.5}z" fill="#c9603f"/><path d="M${x - h * 0.42} ${y - 2} H${x + h * 0.52}" stroke="#ffd98f" stroke-width="4"/>` + P('doPortico', { x, y, h, sentado: true, vista: 'lado', ...extras });
const tigela = (x, y, s = 1, moedas = 0) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: moedas }, (_, i) => `<circle cx="${-9 + i * 9}" cy="-16" r="7" fill="#ffc93a" stroke="#c98a14" stroke-width="2"/>`).join('')}<path d="M-24 -14 H24 Q20 6 0 6 Q-20 6 -24 -14z" fill="#b5622a" stroke="#7a3f1a" stroke-width="2.5"/></g>`;

Object.assign(CENAS, {
  // A porta Formosa; o homem com a tigela (exatamente 2 moedas); quem o trouxe vai embora
  'at3-porta'() {
    let s = murosDoTemplo('wa', portaFormosa(400, 388, 1));
    s += homem(2, { x: 640, y: 430, h: 186, vista: 'lado' }) + homem(0, { x: 726, y: 446, h: 192, vista: 'lado' });
    return s + naEsteira(210, 474, 224, { bracos: [0.3, 1.2] }) + tigela(296, 462, 1.15, 2) + pessoa({ x: 92, y: 440, h: 180, pele: '#c98e62', tunica: '#fde6bd', manto: '#3f9a8a', cabeca: 'veu', corCabeca: '#8fd0c0', vista: 'lado' });
  },
  // Pedro e João chegam; o homem estende a mão
  'at3-pedido'() {
    let s = murosDoTemplo('wb', portaFormosa(618, 388, 0.96));
    s += P('joao', { x: 128, y: 462, h: 222, vista: 'lado' }) + P('pedro', { x: 246, y: 478, h: 236, vista: 'lado', bracos: [0.25, 0.5] });
    return s + naEsteira(520, 482, 226, { espelhar: true, bracos: [0.3, 1.5] }) + tigela(440, 478, 1.1, 2);
  },
  // Pedro olha para ele e fala em nome de Jesus
  'at3-nome'() {
    let s = murosDoTemplo('wc', portaFormosa(640, 388, 0.96)) + brilho('wc2', 380, 250, 230, '#fff6c0', 0.95);
    s += P('joao', { x: 118, y: 460, h: 220, vista: 'lado' }) + P('pedro', { x: 262, y: 480, h: 250, vista: 'lado', bracos: [0.5, 2.5], boca: 'aberta' });
    return s + naEsteira(524, 484, 228, { espelhar: true, bracos: [0.3, 0.9], boca: 'admirada' }) + tigela(430, 484, 1.05, 2) + [[346, 176], [392, 214], [424, 168]].map(([x, y]) => estrela(x, y, 5, '#ffe27a')).join('');
  },
  // Pedro segura a mão direita do homem, que se levanta
  'at3-mao'() {
    let s = murosDoTemplo('wd', portaFormosa(660, 388, 0.94)) + brilho('wd2', 420, 330, 230, '#fff6c0', 0.95);
    s += P('joao', { x: 122, y: 458, h: 218, vista: 'lado', boca: 'aberta' }) + `<path d="M434 482 H640 L654 498 H420z" fill="#c9603f"/><path d="M432 488 H646" stroke="#ffd98f" stroke-width="4"/>`;
    s += inclinar(P('pedro', { x: 288, y: 482, h: 244, vista: 'lado', bracos: [0.5, 1.32] }), -5, 288, 482) + inclinar(P('doPortico', { x: 486, y: 486, h: 226, vista: 'lado', espelhar: true, bracos: [0.9, 1.42], boca: 'aberta' }), 9, 486, 486);
    return s + [[440, 452], [556, 448], [500, 430]].map(([x, y]) => estrela(x, y, 5.5, '#ffd84a')).join('') + tigela(606, 472, 1, 2);
  },
  // O homem pula de alegria dentro do templo, com Pedro e João
  'at3-pulando'() {
    let s = `<rect width="800" height="500" fill="#fdeecb"/><path d="M0 0H800V54H0z" fill="#ffd98f"/><path d="M0 56H800" stroke="#d9a659" stroke-width="6"/>` + brilho('we', 400, 190, 300, '#fff6c0', 1);
    for (const x of [64, 236, 564, 736]) s += coluna(x, 58, 396, 50);
    s += `<path d="M0 392 H800 V500 H0z" fill="#f0d6a0"/><path d="M0 394H800" stroke="#d9a659" stroke-width="5"/><path d="M0 440H800M100 396 L40 500M300 396 L270 500M500 396 L530 500M700 396 L760 500" stroke="#dcb978" stroke-width="3"/><ellipse cx="404" cy="480" rx="62" ry="10" fill="rgba(60,40,20,.25)"/>`;
    s += P('pedro', { x: 190, y: 474, h: 236, vista: 'lado', bracos: [0.5, 2.2], boca: 'aberta' }) + P('joao', { x: 620, y: 474, h: 224, vista: 'lado', espelhar: true, bracos: [0.5, 2.2], boca: 'aberta' });
    s += P('doPortico', { x: 404, y: 404, h: 232, vista: 'frente', bracos: [2.5, 2.5], boca: 'aberta' }).replace(/<ellipse[^>]*rgba\(40,50,30[^>]*>/, '') + `<path d="M352 426 q-16 14 -12 34M456 426 q16 14 12 34M404 428 v34" stroke="#e0a24a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    return s + [[292, 176], [516, 168], [330, 110], [478, 102]].map(([x, y], i) => `<path d="M${x} ${y}v-34l20 -6v30" stroke="#7a5ac8" stroke-width="5" fill="none"/><ellipse cx="${x - 7}" cy="${y}" rx="9" ry="7" fill="${i % 2 ? '#e0685f' : '#3fa7e0'}"/><ellipse cx="${x + 13}" cy="${y - 7}" rx="9" ry="7" fill="${i % 2 ? '#e0685f' : '#3fa7e0'}"/>`).join('');
  },
  // O homem segura Pedro e João; exatamente 4 pessoas admiradas
  'at3-povo'() {
    let s = `<rect width="800" height="500" fill="#fdeecb"/><path d="M0 0H800V54H0z" fill="#ffd98f"/><path d="M0 56H800" stroke="#d9a659" stroke-width="6"/>` + brilho('wf', 240, 70, 240, '#fff6c0', 1);
    for (const x of [48, 400, 752]) s += coluna(x, 58, 396, 50);
    s += `<path d="M0 392 H800 V500 H0z" fill="#f0d6a0"/><path d="M0 394H800" stroke="#d9a659" stroke-width="5"/><path d="M0 440H800" stroke="#dcb978" stroke-width="3"/>`;
    s += P('joao', { x: 90, y: 456, h: 216, vista: 'lado' }) + P('doPortico', { x: 182, y: 470, h: 222, vista: 'frente', bracos: [1.1, 1.1], boca: 'aberta' }) + P('pedro', { x: 292, y: 482, h: 244, vista: 'lado', bracos: [0.4, 2.55], boca: 'aberta' });
    s += homem(0, { x: 494, y: 452, h: 200, vista: 'lado', espelhar: true, boca: 'admirada' }) + pessoa({ x: 582, y: 470, h: 200, pele: '#c98e62', tunica: '#fde6bd', manto: '#d8567a', cabeca: 'veu', corCabeca: '#f08aa3', vista: 'lado', espelhar: true, boca: 'admirada', bracos: [0.3, 0.8] }) + homem(1, { x: 672, y: 456, h: 204, vista: 'lado', espelhar: true, boca: 'admirada', bracos: [0.3, 0.7] });
    return s + pessoa({ x: 752, y: 480, h: 156, pele: '#8f5a36', tunica: '#9fd36a', manto: null, cabeca: 'cabelo', cabelo: '#1f1815', vista: 'lado', espelhar: true, boca: 'admirada', bracos: [2.2, 2.2] });
  },
});
