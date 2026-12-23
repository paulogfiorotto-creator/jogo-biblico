// Ilustrações vetoriais das atividades (frutas, cesta, pratos, figuras das palavras).
// Definidas uma vez como <symbol> e reutilizadas com <use>, no mesmo estilo da ilha.
import { svgEl, criarAleatorio } from '../util.js';
import { desenharPersonagem } from './personagem.js';

const DEFS = `
<linearGradient id="g-madeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efcf98"/><stop offset="1" stop-color="#d9ad6e"/></linearGradient>
<radialGradient id="g-laranja" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffd59a"/><stop offset=".55" stop-color="#f2994a"/><stop offset="1" stop-color="#d06a24"/></radialGradient>
<radialGradient id="g-manga" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f6c04f"/><stop offset="1" stop-color="#e9774f"/></radialGradient>
<linearGradient id="g-banana" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe58a"/><stop offset=".6" stop-color="#f5d25a"/><stop offset="1" stop-color="#d8ae2f"/></linearGradient>
<linearGradient id="g-cesta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4a36a"/><stop offset="1" stop-color="#a87444"/></linearGradient>
<radialGradient id="g-prato" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f3eee6"/><stop offset="1" stop-color="#ddd3c4"/></radialGradient>
<radialGradient id="g-pao" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f4d29a"/><stop offset=".7" stop-color="#d9a35e"/><stop offset="1" stop-color="#b47a3c"/></radialGradient>
<linearGradient id="g-peixe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c6cf"/><stop offset="1" stop-color="#7f909c"/></linearGradient>

<symbol id="s-laranja" viewBox="-50 -55 100 105">
  <ellipse cx="4" cy="44" rx="30" ry="7" fill="rgba(40,52,36,.18)"/>
  <circle r="40" fill="url(#g-laranja)"/>
  <g fill="#e07f35" opacity=".45"><circle cx="-12" cy="8" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="-4" r="2"/><circle cx="-4" cy="-12" r="1.8"/><circle cx="14" cy="22" r="1.6"/></g>
  <ellipse cx="-14" cy="-16" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 -14 -16)"/>
  <path d="M2-38c2-8 8-12 14-12" stroke="#6b4f3a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M6-42c10-14 30-10 34-4-10 6-26 10-34 4z" fill="#4f8f4e"/><path d="M8-42c10-6 20-6 30-4" stroke="#7fb862" stroke-width="2" fill="none"/>
</symbol>
<symbol id="s-manga" viewBox="-50 -60 100 115">
  <ellipse cx="4" cy="46" rx="30" ry="7" fill="rgba(40,52,36,.18)"/>
  <path d="M-4-42C24-44 40-12 34 14 28 40 4 50-16 40-36 30-40 2-32-18-26-34-16-42-4-42z" fill="url(#g-manga)"/>
  <ellipse cx="-14" cy="-18" rx="9" ry="14" fill="#fff" opacity=".3" transform="rotate(20 -14 -18)"/>
  <path d="M-2-42c0-8 4-12 8-14" stroke="#6b4f3a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M4-50c12-8 26-4 28 2-10 4-20 4-28-2z" fill="#4f8f4e"/>
</symbol>
<symbol id="s-banana" viewBox="-60 -40 120 80">
  <ellipse cx="4" cy="30" rx="40" ry="6" fill="rgba(40,52,36,.18)"/>
  <path d="M-50-10C-40 20 0 30 40 10 48 6 52-2 50-8 40 6 0 14-30-6-38-12-44-16-50-10z" fill="url(#g-banana)"/>
  <path d="M-44-8C-30 10 6 18 44 2" stroke="#d8ae2f" stroke-width="2" fill="none" opacity=".7"/>
  <path d="M-50-10l-6-6M50-8l6-2" stroke="#6b4f3a" stroke-width="6" stroke-linecap="round"/>
</symbol>
<symbol id="s-prato" viewBox="-80 -40 160 80">
  <ellipse cx="4" cy="8" rx="74" ry="30" fill="rgba(40,52,36,.2)"/>
  <ellipse rx="74" ry="30" fill="url(#g-prato)" stroke="#d4c6b1" stroke-width="2"/>
  <ellipse rx="50" ry="19" fill="none" stroke="#e6dccd" stroke-width="3"/>
  <ellipse rx="66" ry="25" fill="none" stroke="#8fc0dd" stroke-width="3" stroke-dasharray="6 7" opacity=".7"/>
</symbol>
<symbol id="s-pao" viewBox="-40 -26 80 52">
  <ellipse cx="2" cy="16" rx="34" ry="8" fill="rgba(40,52,36,.18)"/>
  <ellipse rx="34" ry="20" fill="url(#g-pao)"/>
  <path d="M-16-8q6 6 0 14M0-10q6 7 0 16M16-8q6 6 0 14" stroke="#9a6a34" stroke-width="2.5" fill="none" opacity=".55"/>
</symbol>
<symbol id="s-peixe" viewBox="-50 -22 100 44">
  <path d="M-36 0C-20-18 14-18 30 0 14 18-20 18-36 0z" fill="url(#g-peixe)"/>
  <path d="M28 0l18-14v28z" fill="#8a9aa6"/>
  <circle cx="-22" cy="-3" r="3" fill="#3b3a4a"/>
  <path d="M-6-10q6 10 0 20M4-10q6 10 0 20" stroke="#6f808c" stroke-width="2" fill="none" opacity=".6"/>
</symbol>
<symbol id="s-pato" viewBox="-70 -80 140 140">
  <ellipse cx="4" cy="50" rx="48" ry="9" fill="rgba(40,52,36,.2)"/>
  <path d="M-46 10c0-22 22-34 48-30 18 2 34 14 34 30 0 18-20 30-44 30S-46 32-46 10z" fill="#fff" stroke="#d7dbe0" stroke-width="2"/>
  <path d="M-46 4c-8-12-6-24 2-30 2 10 4 18 8 22z" fill="#fff" stroke="#d7dbe0" stroke-width="2"/>
  <path d="M-16 6c10-10 30-10 40 0-10 10-30 12-40 0z" fill="#eef0f2"/>
  <circle cx="22" cy="-34" r="22" fill="#fff" stroke="#d7dbe0" stroke-width="2"/>
  <path d="M38-36c12 0 22 2 22 8s-12 6-22 2z" fill="#f2994a"/>
  <circle cx="28" cy="-40" r="4" fill="#3b2a22"/><circle cx="27" cy="-41.5" r="1.4" fill="#fff"/>
  <ellipse cx="22" cy="-28" rx="6" ry="3.5" fill="#f4a3a3" opacity=".5"/>
  <path d="M-10 40v12M10 40v12" stroke="#f2994a" stroke-width="5" stroke-linecap="round"/>
  <path d="M-18 54h14M2 54h14" stroke="#f2994a" stroke-width="5" stroke-linecap="round"/>
</symbol>
<symbol id="s-bola" viewBox="-60 -60 120 120">
  <ellipse cx="6" cy="50" rx="40" ry="8" fill="rgba(40,52,36,.2)"/>
  <circle r="46" fill="#fbf7f0" stroke="#d9cfc2" stroke-width="2"/>
  <path d="M0 0L36-28A46 46 0 0 1 44 14z" fill="#ef8a6f"/>
  <path d="M0 0L-26 38A46 46 0 0 1-46-4z" fill="#4a8fc1"/>
  <path d="M0 0L8-45A46 46 0 0 1 36-28z" fill="#f5b841"/>
  <path d="M0 0L-6 46A46 46 0 0 1-26 38z" fill="#4f9d69"/>
  <ellipse cx="-16" cy="-20" rx="14" ry="8" fill="#fff" opacity=".6" transform="rotate(-30 -16 -20)"/>
</symbol>
<symbol id="s-cacho" viewBox="-70 -70 140 140">
  <ellipse cx="4" cy="56" rx="50" ry="8" fill="rgba(40,52,36,.2)"/>
  <path d="M-6-62c2-6 12-6 12 2v14h-12z" fill="#7a8a3e"/>
  <g>
    <use href="#s-banana" x="-60" y="-40" width="120" height="80" transform="rotate(-35 -10 -10)"/>
    <use href="#s-banana" x="-60" y="-28" width="120" height="80" transform="rotate(-10 0 0)"/>
    <use href="#s-banana" x="-60" y="-14" width="120" height="80" transform="rotate(15 10 10)"/>
  </g>
</symbol>
<symbol id="s-cabana" viewBox="-70 -70 140 140">
  <ellipse cx="4" cy="54" rx="56" ry="9" fill="rgba(40,52,36,.2)"/>
  <rect x="-40" y="-6" width="80" height="58" fill="#e8c48e" stroke="#7e5232" stroke-width="3"/>
  <path d="M-58 0L0-56 58 0z" fill="#c9a24a" stroke="#8a6a2a" stroke-width="3"/>
  <path d="M-40-6L-20-28M-20-6L4-30M0-6L22-28M20-6L40-20" stroke="#a8842e" stroke-width="3"/>
  <rect x="-12" y="16" width="24" height="36" fill="#7e5232"/>
</symbol>
`;

export function instalarSimbolos() {
  if (document.getElementById('simbolos-atividades')) return;
  const svg = svgEl('svg', { id: 'simbolos-atividades', width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true' });
  svg.innerHTML = `<defs>${DEFS}</defs>`;
  document.body.append(svg);
}

export function figura(id, classe = '') {
  const svg = svgEl('svg', { viewBox: '0 0 100 100', class: classe, 'aria-hidden': 'true' });
  svg.append(svgEl('use', { href: `#s-${id}`, x: 0, y: 0, width: 100, height: 100 }));
  return svg;
}

// Copa de árvore pintada (fundo da atividade de contar)
export function copaSVG(l, a, semente = 3) {
  const rnd = criarAleatorio(semente);
  const svg = svgEl('svg', { viewBox: `0 0 ${l} ${a}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const cx = l / 2, cy = a / 2 - 4, rx = l / 2 * 0.86, ry = a / 2 * 0.8;
  const bolhas = [];
  for (let k = 0; k < 14; k++) { const ang = k / 14 * Math.PI * 2; bolhas.push([cx + Math.cos(ang) * rx * 0.74, cy + Math.sin(ang) * ry * 0.74, Math.min(rx, ry) * rnd.entre(0.3, 0.4)]); }
  for (let k = 0; k < 10; k++) { const ang = rnd.entre(0, 6.28), d = Math.sqrt(rnd.proximo()) * 0.5; bolhas.push([cx + Math.cos(ang) * rx * d, cy + Math.sin(ang) * ry * d, Math.min(rx, ry) * rnd.entre(0.4, 0.52)]); }
  const camada = (cor, dx, dy, fr, filtro) => {
    const g = svgEl('g', { fill: cor });
    for (const [x, y, r] of bolhas) if (!filtro || filtro(x, y)) g.append(svgEl('circle', { cx: x + dx, cy: y + dy, r: r * fr }));
    svg.append(g);
  };
  camada('#23743f', 5, 9, 1.02);
  camada('#36974c', 2, 3, 0.98);
  camada('#55b553', -5, -6, 0.86, (x, y) => (x - cx) / rx + (y - cy) / ry < 0.7);
  camada('#86d468', -12, -14, 0.52, (x, y) => (x - cx) / rx + (y - cy) / ry < 0.05);
  const pinceladas = svgEl('g');
  for (let i = 0; i < 90; i++) {
    const ang = rnd.entre(0, 6.28), d = Math.sqrt(rnd.proximo()) * 0.9;
    const x = cx + Math.cos(ang) * rx * d, y = cy + Math.sin(ang) * ry * d;
    const luz = (x - cx) / rx + (y - cy) / ry;
    pinceladas.append(svgEl('ellipse', { cx: x, cy: y, rx: rnd.entre(5, 11), ry: rnd.entre(3, 5), transform: `rotate(${rnd.entre(-40, 40)} ${x} ${y})`, fill: luz < -0.2 ? '#c0f08c' : (luz > 0.5 ? '#23743f' : '#55b553'), opacity: luz < -0.2 ? 0.7 : 0.45 }));
  }
  svg.append(pinceladas);
  return svg;
}

// Cesta grande (frente) — as frutas entram por trás da borda
export function cestaSVG() {
  const svg = svgEl('svg', { viewBox: '0 0 300 200', 'aria-hidden': 'true' });
  svg.innerHTML = `
    <ellipse cx="156" cy="186" rx="130" ry="12" fill="rgba(40,52,36,.22)"/>
    <path d="M30 70 Q150 -10 270 70" stroke="#8a5d35" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M30 70 Q150 -10 270 70" stroke="#c99a62" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M18 78h264l-26 104H44z" fill="url(#g-cesta)"/>
    <g stroke="#8a5d35" stroke-width="3" opacity=".6">${Array.from({ length: 6 }, (_, i) => `<path d="M${22 + i * 2} ${96 + i * 15}h${256 - i * 4}"/>`).join('')}</g>
    <g stroke="#e6c08a" stroke-width="3" opacity=".5">${Array.from({ length: 12 }, (_, i) => `<path d="M${40 + i * 20} 80l${-4 + i * 0.6} 100"/>`).join('')}</g>
    <rect x="12" y="68" width="276" height="18" rx="9" fill="#b8864f" stroke="#8a5d35" stroke-width="3"/>`;
  return svg;
}

// Retrato de amigo (rosto e ombros) desenhado com o mesmo boneco da ilha
export function retratoAmigo(aparencia, tamanho = 96) {
  const tela = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  tela.width = tela.height = tamanho * dpr;
  tela.style.width = tela.style.height = `${tamanho}px`;
  const ctx = tela.getContext('2d');
  ctx.scale(dpr * tamanho / 60, dpr * tamanho / 60);
  ctx.translate(30, aparencia.proporcao === 'adulto' ? 110 : 88);
  desenharPersonagem(ctx, aparencia, { vista: 'frente', t: 0 });
  return tela;
}

export function avatarCanvas(aparencia, l = 120, a = 132, opcoes = {}) {
  const tela = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  tela.width = l * dpr; tela.height = a * dpr;
  tela.style.width = `${l}px`; tela.style.height = `${a}px`;
  const ctx = tela.getContext('2d');
  ctx.scale(dpr, dpr);
  const escala = a / 96;
  ctx.translate(l / 2, a - 8);
  ctx.fillStyle = 'rgba(40,52,36,.2)';
  ctx.beginPath(); ctx.ellipse(2, 0, 18 * escala, 6 * escala, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(escala, escala);
  desenharPersonagem(ctx, { ...aparencia, mochila: '#d9784a' }, { vista: opcoes.vista || 'frente', espelhar: opcoes.espelhar, t: 0, acao: opcoes.acao, progressoAcao: opcoes.progresso || 0 });
  return tela;
}

// Figurinhas do caderno de descobertas (SVG simples, sem texto embutido)
export function figurinhaSVG(id) {
  const svg = svgEl('svg', { viewBox: '0 0 160 110', 'aria-hidden': 'true' });
  const fundo = '<rect x="4" y="4" width="152" height="102" rx="18" fill="#f3f8ec" stroke="#e6d3b1" stroke-width="3"/>';
  const mapa = {
    cesta: `${fundo}<use href="#s-laranja" x="40" y="20" width="36" height="38"/><use href="#s-manga" x="70" y="14" width="36" height="42"/><use href="#s-laranja" x="94" y="22" width="34" height="36"/>
      <path d="M36 52h88l-10 40H46z" fill="url(#g-cesta)"/><rect x="32" y="48" width="96" height="10" rx="5" fill="#b8864f"/>`,
    placa: `${fundo}<rect x="76" y="54" width="8" height="46" fill="#7e5232"/><rect x="34" y="18" width="92" height="44" rx="8" fill="url(#g-madeira)" stroke="#7e5232" stroke-width="3"/>
      <g fill="#7e5232"><rect x="50" y="32" width="14" height="16" rx="3"/><rect x="70" y="32" width="14" height="16" rx="3"/><rect x="90" y="32" width="14" height="16" rx="3"/></g>`,
    pato: `${fundo}<ellipse cx="80" cy="84" rx="54" ry="12" fill="#86cbd8"/><use href="#s-pato" x="44" y="16" width="72" height="72"/>`,
    'paes-peixes': `${fundo}<use href="#s-pao" x="22" y="40" width="40" height="26"/><use href="#s-pao" x="50" y="30" width="40" height="26"/><use href="#s-pao" x="78" y="40" width="40" height="26"/><use href="#s-pao" x="36" y="62" width="40" height="26"/><use href="#s-pao" x="64" y="62" width="40" height="26"/>
      <use href="#s-peixe" x="96" y="56" width="50" height="22"/><use href="#s-peixe" x="98" y="76" width="50" height="22"/>`,
    ilha: `${fundo}<ellipse cx="80" cy="70" rx="60" ry="22" fill="#f2ddb0"/><ellipse cx="80" cy="64" rx="46" ry="15" fill="#8dbf6a"/><path d="M84 64q-4-26 4-40" stroke="#a77d52" stroke-width="5" fill="none"/><path d="M88 24c-12-8-26-4-30 2 12-2 20 0 30-2zm0 0c8-10 22-10 28-4-10 0-20 2-28 4z" fill="#4f8f4e"/>`,
  };
  svg.innerHTML = mapa[id] || fundo;
  return svg;
}

export const FIGURINHAS = {
  ilha: 'Chegada à ilha',
  cesta: 'A cesta da partilha',
  placa: 'As placas do pomar',
  pato: 'O pato do lago',
  'paes-peixes': 'Cinco pães e dois peixinhos',
};
