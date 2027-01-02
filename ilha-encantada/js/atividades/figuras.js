// Desenha as "especificações visuais" das atividades geradas (conteudo/atividades):
// figuras, números, relógios, formas, mapas, bandeiras, moedas, cores, sons...
// Cada especificação é um objeto { t: tipo, ... } e vira um elemento da página.
import { el, svgEl } from '../util.js';
import { desenharCena } from '../arte/missoes-cenas.js';
import { pessoa, figura, soNaTela, GENTE } from '../arte/missoes-arte.js';

let mapas = null, prontoFiguras = null;
const NOMES = {};

/** Carrega as figuras (símbolos SVG) e os mapas. Começa na tela inicial; se faltar internet, a próxima atividade tenta de novo. */
export function prepararArte() {
  if (!prontoFiguras) {
    prontoFiguras = Promise.all([
      fetch('./conteudo/figuras.json').then(r => r.json()).then(dados => {
        Object.assign(NOMES, dados.nomes || {});
        let banco = document.getElementById('banco-figuras');
        if (!banco) {
          banco = svgEl('svg', { id: 'banco-figuras', 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' });
          document.body.prepend(banco);
        }
        let html = '';
        for (const [k, s] of Object.entries(dados.simbolos)) if (!document.getElementById('s-' + k)) html += `<symbol id="s-${k}" viewBox="${s.viewBox}">${s.corpo}</symbol>`;
        banco.innerHTML += html;
      }),
      fetch('./conteudo/mapas.json').then(r => r.json()).then(m => { mapas = m; }),
    ]).catch(e => { prontoFiguras = null; console.warn('Figuras ou mapas indisponíveis', e); });
  }
  return prontoFiguras;
}
export const dadosMapas = () => mapas;
export const nomeFigura = k => NOMES[k] || k;
/** Nome falado de uma especificação: figura do banco ou cena com nome próprio. */
export const nomeDaArte = s => (s.nome || (s.t === 'fig' ? nomeFigura(s.k) : null));

const COR_MOEDA = { 1: ['#e9c46a', '#b8892c'], 2: ['#d9d9d9', '#9a9a9a'], 5: ['#e8a25a', '#a8652a'], 10: ['#8fc79a', '#3f8a52'], 20: ['#9ab8e6', '#4a6fa8'] };

export function simbolo(k, x = 0, y = 0, tam = 100) {
  return svgEl('use', { href: `#s-${k}`, x, y, width: tam, height: tam });
}

// Posições organizadas para N figuras (como as faces do dado / quadro de dez)
function arranjo(n) {
  const pts = [];
  if (n <= 5) {
    const P = { 1: [[50, 50]], 2: [[28, 50], [72, 50]], 3: [[20, 50], [50, 50], [80, 50]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]] };
    return P[n].map(([x, y]) => ({ x, y, t: n <= 2 ? 40 : n <= 3 ? 30 : 34 }));
  }
  const col = n <= 10 ? 5 : n <= 15 ? 5 : 5, lin = Math.ceil(n / col);
  for (let i = 0; i < n; i++) {
    const c = i % col, l = Math.floor(i / col);
    pts.push({ x: 10 + c * 20, y: 50 + (l - (lin - 1) / 2) * (lin > 2 ? 22 : 30), t: lin > 2 ? 19 : 19 });
  }
  return pts;
}

function svgQuadro(vb = '0 0 100 100', classe = '') { return svgEl('svg', { viewBox: vb, class: classe, 'aria-hidden': 'true' }); }

const desenhar = {
  fig(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-fig');
    if (!s.n || s.n === 1) svg.append(simbolo(s.k, 4, 4, 92));
    else for (const p of arranjo(s.n)) svg.append(simbolo(s.k, p.x - p.t / 2, p.y - p.t / 2, p.t));
    return svg;
  },
  txt(s) { return el('span', { class: `arte-txt txt-${s.c || 'palavra'}${String(s.v).length > 7 ? ' longa bem-longa' : String(s.v).length > 5 ? ' longa' : ''}`, texto: s.v }); },
  pontos(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-pontos');
    svg.append(svgEl('rect', { x: 4, y: 4, width: 92, height: 92, rx: 16, fill: '#fffaf0', stroke: '#e6cfa6', 'stroke-width': 3 }));
    for (const p of arranjo(s.n)) svg.append(svgEl('circle', { cx: p.x, cy: p.y, r: Math.min(10, p.t / 3), fill: '#ef8a6f' }));
    return svg;
  },
  conta(s) {
    const caixa = el('div', { class: 'arte-conta' });
    if (s.op === '+') {
      caixa.append(desenhar.fig({ k: s.a.k, n: s.a.n }), el('span', { class: 'arte-txt txt-conta', texto: '+' }), desenhar.fig({ k: s.b.k, n: s.b.n }));
    } else {
      const svg = desenhar.fig({ k: s.a.k, n: s.a.n });
      const pts = s.a.n === 1 ? [{ x: 50, y: 50, t: 92 }] : arranjo(s.a.n);
      pts.slice(-s.b.n).forEach(p => {
        const r = p.t / 2;
        svg.append(svgEl('path', { d: `M${p.x - r} ${p.y - r}L${p.x + r} ${p.y + r}M${p.x + r} ${p.y - r}L${p.x - r} ${p.y + r}`, stroke: '#c0392b', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      });
      caixa.append(svg);
    }
    return caixa;
  },
  reta(s) {
    const n = s.ate - s.de + 1, L = n * 60;
    const svg = svgQuadro(`0 0 ${L} 80`, 'arte-reta');
    svg.append(svgEl('line', { x1: 10, y1: 55, x2: L - 10, y2: 55, stroke: '#8a6a4a', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    for (let i = 0; i < n; i++) {
      const v = s.de + i, x = 30 + i * 60;
      svg.append(svgEl('line', { x1: x, y1: 45, x2: x, y2: 65, stroke: '#8a6a4a', 'stroke-width': 4 }));
      const falta = v === s.falta;
      svg.append(svgEl('text', { x, y: 34, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: falta ? '#e07a2a' : '#4a3a2a', 'font-family': 'Andika, sans-serif' }, [falta ? '?' : String(v)]));
    }
    return svg;
  },
  dezena(s) {
    const svg = svgQuadro('0 0 200 100', 'arte-dezena');
    svg.append(svgEl('rect', { x: 2, y: 8, width: 110, height: 46, rx: 8, fill: '#f6ead3', stroke: '#c79a5b', 'stroke-width': 3 }));
    for (let i = 0; i < 10; i++) svg.append(simbolo(s.k, 6 + (i % 5) * 21, 10 + Math.floor(i / 5) * 21, 20));
    const extra = s.n - 10;
    for (let i = 0; i < extra; i++) svg.append(simbolo(s.k, 120 + (i % 4) * 19, 6 + Math.floor(i / 4) * 30, 19));
    return svg;
  },
  // Caixa de dez com n lugares ocupados (o resto vazio): "quanto falta para dez?"
  quadro10(s) {
    const svg = svgQuadro('0 0 200 84', 'arte-dezena');
    for (let i = 0; i < 10; i++) {
      const x = 6 + (i % 5) * 38, y = 4 + Math.floor(i / 5) * 40;
      svg.append(svgEl('rect', { x, y, width: 36, height: 36, rx: 6, fill: '#fffaf0', stroke: '#c79a5b', 'stroke-width': 2.5 }));
      if (i < s.n) svg.append(simbolo(s.k, x + 3, y + 3, 30));
    }
    return svg;
  },
  relogio(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-relogio');
    svg.append(svgEl('circle', { cx: 50, cy: 50, r: 46, fill: '#fffdf6', stroke: '#d9784a', 'stroke-width': 5 }));
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      svg.append(svgEl('text', { x: 50 + Math.cos(a) * 35, y: 50 + Math.sin(a) * 35 + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#4a3a2a', 'font-family': 'Andika, sans-serif' }, [String(h)]));
    }
    const am = (s.m / 60) * Math.PI * 2 - Math.PI / 2, ah = (((s.h % 12) + s.m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    svg.append(svgEl('line', { x1: 50, y1: 50, x2: 50 + Math.cos(ah) * 21, y2: 50 + Math.sin(ah) * 21, stroke: '#3a5a8a', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    svg.append(svgEl('line', { x1: 50, y1: 50, x2: 50 + Math.cos(am) * 32, y2: 50 + Math.sin(am) * 32, stroke: '#d0503c', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    svg.append(svgEl('circle', { cx: 50, cy: 50, r: 4, fill: '#4a3a2a' }));
    return svg;
  },
  forma(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-forma');
    const k = s.tam || 1, c = s.cor || '#3f7fd0', borda = s.cor === '#ffffff' ? '#7a6a5a' : 'rgba(0,0,0,.25)';
    const g = svgEl('g', { transform: `translate(50 50) scale(${k}) translate(-50 -50)` });
    const at = { fill: c, stroke: borda, 'stroke-width': 3, 'stroke-linejoin': 'round' };
    const poli = n => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return `${50 + Math.cos(a) * 44},${52 + Math.sin(a) * 44}`; }).join(' ');
    const F = {
      circulo: () => svgEl('circle', { cx: 50, cy: 50, r: 42, ...at }),
      quadrado: () => svgEl('rect', { x: 12, y: 12, width: 76, height: 76, rx: 3, ...at }),
      retangulo: () => svgEl('rect', { x: 4, y: 26, width: 92, height: 48, rx: 3, ...at }),
      triangulo: () => svgEl('polygon', { points: '50,8 94,88 6,88', ...at }),
      losango: () => svgEl('polygon', { points: '50,4 86,50 50,96 14,50', ...at }),
      oval: () => svgEl('ellipse', { cx: 50, cy: 50, rx: 30, ry: 44, ...at }),
      estrela: () => svgEl('polygon', { points: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 19 : 46, a = -Math.PI / 2 + i * Math.PI / 5; return `${50 + Math.cos(a) * r},${54 + Math.sin(a) * r}`; }).join(' '), ...at }),
      coracao: () => svgEl('path', { d: 'M50 88 C10 60 6 34 22 20 C34 10 46 16 50 28 C54 16 66 10 78 20 C94 34 90 60 50 88Z', ...at }),
      pentagono: () => svgEl('polygon', { points: poli(5), ...at }),
      hexagono: () => svgEl('polygon', { points: poli(6), ...at }),
      cubo: () => { const gg = svgEl('g'); gg.append(svgEl('polygon', { points: '20,35 60,35 60,85 20,85', ...at }), svgEl('polygon', { points: '20,35 40,18 80,18 60,35', ...at, fill: clarear(c) }), svgEl('polygon', { points: '60,35 80,18 80,68 60,85', ...at, fill: escurecer(c) })); return gg; },
      esfera: () => { const gg = svgEl('g'); const id = 'gr' + Math.random().toString(36).slice(2, 7); const def = svgEl('defs'); const rg = svgEl('radialGradient', { id, cx: '35%', cy: '35%' }); rg.append(svgEl('stop', { offset: '0%', 'stop-color': clarear(c) }), svgEl('stop', { offset: '100%', 'stop-color': escurecer(c) })); def.append(rg); gg.append(def, svgEl('circle', { cx: 50, cy: 50, r: 40, fill: `url(#${id})`, stroke: borda, 'stroke-width': 3 })); return gg; },
      cilindro: () => { const gg = svgEl('g'); gg.append(svgEl('path', { d: 'M24 22 V78 A26 9 0 0 0 76 78 V22', ...at }), svgEl('ellipse', { cx: 50, cy: 22, rx: 26, ry: 9, ...at, fill: clarear(c) })); return gg; },
      cone: () => { const gg = svgEl('g'); gg.append(svgEl('path', { d: 'M50 8 L78 80 A28 9 0 0 1 22 80 Z', ...at }), svgEl('ellipse', { cx: 50, cy: 80, rx: 28, ry: 9, ...at, fill: escurecer(c) })); return gg; },
      piramide: () => { const gg = svgEl('g'); gg.append(svgEl('polygon', { points: '50,8 14,82 58,90', ...at }), svgEl('polygon', { points: '50,8 58,90 88,74', ...at, fill: escurecer(c) })); return gg; },
    };
    g.append((F[s.f] || F.circulo)());
    svg.append(g);
    return svg;
  },
  seq(s) {
    const caixa = el('div', { class: 'arte-seq' });
    s.itens.forEach((it, i) => {
      if (i && s.soma) caixa.append(el('span', { class: 'arte-txt txt-conta', texto: '+' }));
      caixa.append(arte(it));
    });
    if (s.falta) caixa.append(el('span', { class: 'arte-falta', texto: '?' }));
    return caixa;
  },
  bandeira(s) { return el('img', { class: 'arte-bandeira', src: `./conteudo/bandeiras/${s.id}.svg`, alt: '', draggable: 'false' }); },
  mapa(s) {
    const m = mapas && mapas[s.m];
    const svg = svgQuadro(m ? `0 0 ${m.largura} ${m.altura}` : '0 0 10 10', 'arte-mapa');
    if (!m) return svg;
    if (m.esfera) svg.append(svgEl('path', { d: m.esfera, fill: '#bfe3f2' }));
    for (const [id, r] of Object.entries(m.regioes)) {
      if (r.sobre) continue;
      svg.append(svgEl('path', { d: r.d, fill: id === s.destaque ? '#f5b841' : id === s.tambem ? '#4fa65a' : '#e8dcc0', stroke: '#fff', 'stroke-width': m.esfera ? 0.6 : 1.5 }));
    }
    return svg;
  },
  pote(s) {   // pote de vidro com s.n moedas dentro (de 1 a 5), separadas para dar para contar
    const svg = svgQuadro('0 0 100 100', 'arte-fig');
    const LUGARES = { 1: [[50, 72]], 2: [[34, 74], [66, 74]], 3: [[34, 78], [66, 78], [50, 50]], 4: [[34, 78], [66, 78], [34, 48], [66, 48]], 5: [[30, 80], [70, 80], [50, 62], [30, 44], [70, 44]] };
    svg.append(svgEl('rect', { x: 11, y: 17, width: 78, height: 80, rx: 17, fill: '#d9f0fb', stroke: '#9ccbe2', 'stroke-width': 3 }));
    for (const [x, y] of LUGARES[s.n]) svg.append(
      svgEl('circle', { cx: x, cy: y, r: 12.5, fill: '#ffcf3a', stroke: '#d9971c', 'stroke-width': 2.4 }),
      svgEl('circle', { cx: x, cy: y, r: 7.6, fill: 'none', stroke: '#e9ad27', 'stroke-width': 2 }));
    svg.append(svgEl('rect', { x: 18, y: 3, width: 64, height: 15, rx: 5, fill: '#b98149' }),
      svgEl('path', { d: 'M19 36V52', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }));
    return svg;
  },
  moedas(s) {
    const caixa = el('div', { class: 'arte-moedas' + (s.v.length > 16 ? ' muitas' : '') });   // muitas: 5 por fileira, para caber sem cortar
    for (const v of s.v) caixa.append(moeda(v));
    return caixa;
  },
  preco(s) {
    const caixa = el('div', { class: 'arte-preco' });
    caixa.append(desenhar.fig({ k: s.k }), el('span', { class: 'etiqueta' }, [moeda(1, true), el('b', { texto: String(s.v) })]));
    return caixa;
  },
  cor(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-cor');
    svg.append(svgEl('path', { d: 'M50 6 C78 6 94 26 94 50 C94 78 74 94 50 94 C24 94 6 76 6 50 C6 24 24 6 50 6Z', fill: s.c, stroke: s.c === '#ffffff' ? '#b8a890' : 'rgba(0,0,0,.18)', 'stroke-width': 4 }));
    svg.append(svgEl('ellipse', { cx: 36, cy: 32, rx: 14, ry: 8, fill: 'rgba(255,255,255,.35)' }));
    return svg;
  },
  som(s) {
    const b = el('button', { class: 'arte-som', 'aria-label': 'Ouvir o som' });
    b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-ouvir"/></svg>';
    b.dataset.som = JSON.stringify(s.s);
    return b;
  },
  semana(s) {
    const caixa = el('div', { class: 'arte-semana' });
    ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].forEach((d, i) => caixa.append(el('span', { class: i === s.dia ? 'hoje' : '', texto: d })));
    return caixa;
  },
  meses(s) {
    const caixa = el('div', { class: 'arte-semana arte-meses' });
    ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'].forEach((d, i) => caixa.append(el('span', { class: i === s.mes ? 'hoje' : '', texto: d })));
    return caixa;
  },
  pos(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-pos');
    svg.append(svgEl('rect', { x: 0, y: 84, width: 100, height: 16, fill: '#d9ecc4' }));
    const R = { x: 30, y: 30, t: 52 };
    const P = { dentro: [41, 50, 22, 'sobre'], fora: [80, 68, 22, 'sobre'], 'em-cima': [44, 10, 24, 'sobre'], embaixo: [44, 64, 20, 'sobre'], 'ao-lado': [80, 58, 24, 'sobre'],
      atras: [50, 22, 26, 'atras'], 'na-frente': [48, 60, 28, 'sobre'], perto: [80, 58, 22, 'sobre'], longe: [86, 70, 12, 'sobre'] }[s.rel] || [80, 58, 22, 'sobre'];
    const ref = simbolo(s.ref, R.x - 8, R.y, R.t);
    const bicho = simbolo(s.k, P[0] - P[2] / 2, P[1], P[2]);
    if (s.ref === 'cama' && s.rel === 'embaixo') { bicho.setAttribute('y', 66); }
    if (s.ref === 'cadeira' && s.rel === 'embaixo') { bicho.setAttribute('y', 62); }
    if (s.rel === 'longe') { ref.setAttribute('x', 2); }
    if (s.rel === 'dentro' && ['caixa', 'cesto', 'balde'].includes(s.ref)) {
      // fica "dentro": metade de baixo escondida pela frente do objeto
      svg.append(ref, bicho);
      const clip = 'c' + Math.random().toString(36).slice(2, 7);
      const def = svgEl('defs'); const cp = svgEl('clipPath', { id: clip }); cp.append(svgEl('rect', { x: 0, y: R.y + R.t * 0.45, width: 100, height: 100 })); def.append(cp);
      const frente = simbolo(s.ref, R.x - 8, R.y, R.t); frente.setAttribute('clip-path', `url(#${clip})`);
      svg.append(def, frente);
      bicho.setAttribute('y', R.y + 8);
      return svg;
    }
    if (P[3] === 'atras') svg.append(bicho, ref); else svg.append(ref, bicho);
    return svg;
  },
  rosa(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-rosa');
    svg.append(svgEl('circle', { cx: 50, cy: 50, r: 30, fill: '#fffaf0', stroke: '#c79a5b', 'stroke-width': 2 }));
    const dirs = { N: [0, -1], S: [0, 1], L: [1, 0], O: [-1, 0] };
    for (const [d, [dx, dy]] of Object.entries(dirs)) {
      const ativo = s.destaque === d;
      const px = -dy, py = dx;
      svg.append(svgEl('polygon', { points: `${50 + dx * 40},${50 + dy * 40} ${50 + px * 8},${50 + py * 8} ${50 - px * 8},${50 - py * 8}`, fill: ativo ? '#e07a2a' : '#9a8a72' }));
      if (!s.destaque || ativo || s.letras) svg.append(svgEl('text', { x: 50 + dx * 46, y: 50 + dy * 46 + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#4a3a2a', 'font-family': 'Andika, sans-serif' }, [s.destaque && !ativo ? '' : d]));
    }
    return svg;
  },
  lixeira(s) {
    const svg = svgQuadro('0 0 100 100', 'arte-lixeira');
    svg.append(svgEl('path', { d: 'M22 30 H78 L72 92 H28 Z', fill: s.cor, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 3 }), svgEl('rect', { x: 16, y: 18, width: 68, height: 12, rx: 4, fill: s.cor, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 3 }));
    svg.append(svgEl('path', { d: 'M40 50 l10 -12 l10 12 M60 66 l-10 12 l-10 -12', stroke: '#fff', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
    return svg;
  },
  faixas(s) {
    const svg = svgQuadro('0 0 100 75', 'arte-faixas');
    const cores = ['#e2504a', '#ffffff', '#3f7fd0'];
    cores.forEach((c, i) => svg.append(s.dir === 'h' ? svgEl('rect', { x: 0, y: i * 25, width: 100, height: 25, fill: c }) : svgEl('rect', { x: i * 33.4, y: 0, width: 33.4, height: 75, fill: c })));
    svg.append(svgEl('rect', { x: 1, y: 1, width: 98, height: 73, fill: 'none', stroke: '#999', 'stroke-width': 2 }));
    return svg;
  },
  // Atitude desenhada com a gente da ilha (h: a criança que joga aparece nela)
  cena(spec) {
    const t = el('canvas', { class: 'arte-cena', 'aria-hidden': 'true' }); t.width = t.height = 340;
    desenharCena(t.getContext('2d'), spec.k, { L: 340, heroi: !!spec.h });
    return t;
  },
  // Objeto desenhado só para as missões (bacia, pano, boneca…); se for do banco, usa o do banco
  coisa(spec) {
    if (!soNaTela(spec.k)) return desenhar.fig(spec);
    const t = el('canvas', { class: 'arte-gente', 'aria-hidden': 'true' }); t.width = t.height = 220;
    figura(t.getContext('2d'), spec.k, 110, 110, 200);
    return t;
  },
  // Uma pessoa de corpo inteiro: { k: quem, com: ['bengala'], item, humor, acao }; rosto: só do peito para cima, para ver a expressão
  gente(spec) {
    const t = el('canvas', { class: 'arte-gente', 'aria-hidden': 'true' }); t.width = t.height = 300;
    const c = t.getContext('2d'), perto = spec.rosto ? 2.7 : 1.44, g = GENTE[spec.k] || {};
    c.translate(150, spec.rosto ? 158 + (g.adulto ? 133 : 100) * (g.e || 1) * perto : 276); c.scale(perto, perto);
    pessoa(c, { quem: spec.k, x: 0, vista: spec.lado ? 'lado' : 'frente', dir: spec.lado || 0, acao: spec.acao, prog: .5, item: spec.item, com: spec.com, humor: spec.humor, lagrima: spec.lagrima }, .4);
    return t;
  },
};

export function moeda(v, mini = false) {
  const nota = v >= 10;
  const [c1, c2] = COR_MOEDA[v] || COR_MOEDA[1];
  const svg = svgQuadro(nota ? '0 0 100 56' : '0 0 60 60', `arte-moeda ${nota ? 'nota' : ''} ${mini ? 'mini' : ''}`);
  if (nota) {
    svg.append(svgEl('rect', { x: 2, y: 2, width: 96, height: 52, rx: 6, fill: c1, stroke: c2, 'stroke-width': 3 }), svgEl('circle', { cx: 50, cy: 28, r: 16, fill: 'rgba(255,255,255,.4)' }));
    svg.append(svgEl('text', { x: 50, y: 37, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#24452e', 'font-family': 'Andika, sans-serif' }, [String(v)]));
  } else {
    svg.append(svgEl('circle', { cx: 30, cy: 30, r: 27, fill: c1, stroke: c2, 'stroke-width': 4 }), svgEl('circle', { cx: 30, cy: 30, r: 19, fill: 'none', stroke: c2, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    if (!mini) svg.append(svgEl('text', { x: 30, y: 39, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#5a4012', 'font-family': 'Andika, sans-serif' }, [String(v)]));
  }
  return svg;
}

function clarear(hex) { return misturarCor(hex, '#ffffff', 0.35); }
function escurecer(hex) { return misturarCor(hex, '#000000', 0.22); }
function misturarCor(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map(s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

/** Elemento visual de uma especificação (com rótulo opcional embaixo). */
export function arte(spec) {
  if (Array.isArray(spec)) {
    const caixa = el('div', { class: 'arte-grupo' });
    spec.forEach(s => caixa.append(arte(s)));
    return caixa;
  }
  const fn = desenhar[spec.t];
  const no = fn ? fn(spec) : el('span', { texto: '?' });
  if (!spec.rotulo) return no;
  return el('div', { class: 'arte-rotulada' }, [no, el('span', { class: 'arte-rotulo', texto: spec.rotulo })]);
}

/** Todos os botões de som dentro de um elemento tocam o som ao toque. */
export function ligarSons(raiz, tocar) {
  for (const b of raiz.querySelectorAll('.arte-som')) {
    b.addEventListener('click', ev => { ev.stopPropagation(); tocar(JSON.parse(b.dataset.som), b); });
  }
}
