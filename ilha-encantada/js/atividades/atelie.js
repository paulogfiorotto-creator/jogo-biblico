// Ateliê: desenhar (livre ou seguindo o tracejado), ligar os pontos e colorir.
// Os desenhos livres vão para a galeria do caderno; não há "desenho errado".
import { el, svgEl, esperar } from '../util.js';
import { botaoPronto, maoDemo } from './comum.js';
import { prepararArte } from './figuras.js';
import { montarPalco } from './cartoes.js';
import { guardarDesenho } from '../estado.js';

export const PALETA_DESENHO = ['#e2504a', '#f08a2e', '#f2c230', '#4fa65a', '#3f7fd0', '#8a5cc4', '#ef8fb8', '#9a6640', '#3a3a3a', '#ffffff'];
const NOME_COR = { '#e2504a': 'vermelho', '#f08a2e': 'laranja', '#f2c230': 'amarelo', '#4fa65a': 'verde', '#3f7fd0': 'azul', '#8a5cc4': 'roxo', '#ef8fb8': 'rosa', '#9a6640': 'marrom', '#3a3a3a': 'preto', '#ffffff': 'branco' };

function paleta(aoEscolher, inicial = 0, comBorracha = false) {
  const caixa = el('div', { class: 'paleta-desenho', role: 'radiogroup', 'aria-label': 'cores' });
  const botoes = PALETA_DESENHO.map((c, i) => {
    const b = el('button', { class: 'cor-btn' + (i === inicial ? ' ativa' : ''), style: `background:${c}`, 'aria-label': NOME_COR[c] });
    b.addEventListener('click', () => { botoes.forEach(x => x.classList.toggle('ativa', x === b)); if (borracha) borracha.classList.remove('ativa'); aoEscolher(c); });
    caixa.append(b);
    return b;
  });
  let borracha = null;
  if (comBorracha) {
    borracha = el('button', { class: 'cor-btn borracha', 'aria-label': 'borracha' }, ['⌫']);
    borracha.addEventListener('click', () => { botoes.forEach(x => x.classList.remove('ativa')); borracha.classList.add('ativa'); aoEscolher(null); });
    caixa.append(borracha);
  }
  return caixa;
}

// ---------- Guias para seguir o tracejado (coordenadas 0–100) ----------
function guiaPontos(tipo, v) {
  const pts = [];
  const circ = (cx, cy, rx, ry, a0 = -Math.PI / 2, voltas = 1, passos = 60) => { for (let i = 0; i <= passos; i++) { const a = a0 + i / passos * Math.PI * 2 * voltas; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } };
  const linha = (...ps) => { for (let i = 0; i < ps.length - 1; i++) for (let k = 0; k <= 20; k++) pts.push([ps[i][0] + (ps[i + 1][0] - ps[i][0]) * k / 20, ps[i][1] + (ps[i + 1][1] - ps[i][1]) * k / 20]); };
  if (tipo === 'linha') {
    if (v === 'linha-deitada') linha([10, 50], [90, 50]);
    else if (v === 'linha-em-pe') linha([50, 10], [50, 90]);
    else if (v === 'linha-inclinada') linha([15, 85], [85, 15]);
    else if (v === 'curva') for (let i = 0; i <= 60; i++) { const x = 10 + i * 80 / 60; pts.push([x, 75 - Math.sin(i / 60 * Math.PI) * 50]); }
    else if (v === 'onda') for (let i = 0; i <= 80; i++) { const x = 6 + i * 88 / 80; pts.push([x, 50 + Math.sin(i / 80 * Math.PI * 4) * 18]); }
    else if (v === 'zigue-zague') linha([8, 70], [24, 30], [40, 70], [56, 30], [72, 70], [92, 30]);
    else if (v === 'laco') for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 6; pts.push([10 + i * 0.68 + Math.cos(t) * 8 - 8, 50 + Math.sin(t) * 16]); }
    else if (v === 'espiral') for (let i = 0; i <= 140; i++) { const t = i / 140 * Math.PI * 5; const r = 4 + i * 0.28; pts.push([50 + Math.cos(t) * r, 50 + Math.sin(t) * r]); }
    else if (v === 'pontes') for (let k = 0; k < 4; k++) for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * Math.PI; pts.push([18 + k * 21 + Math.cos(a) * 10, 62 + Math.sin(a) * 22]); }
    else if (v === 'escada') linha([10, 85], [10, 65], [30, 65], [30, 45], [50, 45], [50, 25], [70, 25], [70, 10], [90, 10]);
  } else if (tipo === 'forma') {
    if (v === 'circulo') circ(50, 50, 38, 38);
    else if (v === 'oval') circ(50, 50, 28, 40);
    else if (v === 'quadrado') linha([15, 15], [85, 15], [85, 85], [15, 85], [15, 15]);
    else if (v === 'retangulo') linha([8, 28], [92, 28], [92, 72], [8, 72], [8, 28]);
    else if (v === 'triangulo') linha([50, 10], [90, 85], [10, 85], [50, 10]);
    else if (v === 'losango') linha([50, 6], [84, 50], [50, 94], [16, 50], [50, 6]);
    else if (v === 'casinha') linha([15, 90], [15, 45], [50, 12], [85, 45], [85, 90], [15, 90]);
    else if (v === 'estrela') { const p = []; for (let i = 0; i <= 10; i++) { const r = i % 2 ? 17 : 42, a = -Math.PI / 2 + i * Math.PI / 5; p.push([50 + Math.cos(a) * r, 54 + Math.sin(a) * r]); } linha(...p); }
    else if (v === 'coracao') for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI * 2; pts.push([50 + 2.4 * 16 * Math.pow(Math.sin(t), 3), 48 - 2.4 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
    else if (v === 'gota') { for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; pts.push([50 + Math.cos(a) * 26, 64 + Math.sin(a) * 26]); } linha([24, 64], [50, 10], [76, 64]); }
  }
  return pts;
}

export async function desenhar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-desenhar');
  const quadro = el('div', { class: 'desenho-quadro' });
  const tela = el('canvas', { class: 'desenho-tela', 'aria-label': 'área de desenho' });
  quadro.append(tela);
  let cor = PALETA_DESENHO[dados.guia ? 4 : 0];
  let espessura = dados.guia ? 0.06 : 0.022;
  const ferramentas = el('div', { class: 'desenho-ferramentas' }, [paleta(c => { cor = c; }, dados.guia ? 4 : 0, !dados.guia)]);
  if (!dados.guia) {
    const finos = el('div', { class: 'espessuras' });
    for (const [rot, e] of [['fino', 0.012], ['médio', 0.022], ['grosso', 0.045]]) {
      const b = el('button', { class: 'esp-btn' + (e === 0.022 ? ' ativa' : ''), 'aria-label': `pincel ${rot}` }, [el('i', { style: `width:${e * 400}px;height:${e * 400}px` })]);
      b.addEventListener('click', () => { espessura = e; finos.querySelectorAll('.esp-btn').forEach(x => x.classList.toggle('ativa', x === b)); });
      finos.append(b);
    }
    ferramentas.append(finos);
  }
  ctx.palcoEl.append(quadro, ferramentas);
  const tracos = [];
  let lado = 0;
  const guia = dados.guia ? (dados.guia.tipo === 'letra' ? null : guiaPontos(dados.guia.tipo, dados.guia.v)) : null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  function redesenhar() {
    const r = quadro.getBoundingClientRect();
    lado = Math.max(10, Math.min(r.width, r.height));
    tela.width = lado * dpr; tela.height = lado * dpr;
    tela.style.width = tela.style.height = `${lado}px`;
    const c = tela.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#fffdf8'; c.fillRect(0, 0, lado, lado);
    if (dados.guia) desenharGuia(c);
    for (const t of tracos) pintarTraco(c, t);
  }
  function desenharGuia(c) {
    c.save();
    c.setLineDash([lado * 0.02, lado * 0.022]); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(120, 100, 80, .55)'; c.lineWidth = lado * 0.012;
    if (guia) {
      c.beginPath(); guia.forEach(([x, y], i) => (i ? c.lineTo(x * lado / 100, y * lado / 100) : c.moveTo(x * lado / 100, y * lado / 100))); c.stroke();
      c.setLineDash([]); c.fillStyle = '#4fa65a';
      c.beginPath(); c.arc(guia[0][0] * lado / 100, guia[0][1] * lado / 100, lado * 0.025, 0, Math.PI * 2); c.fill();
    } else {
      c.font = `700 ${lado * 0.8}px Andika, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.strokeText(dados.guia.v, lado / 2, lado * 0.54);
    }
    c.restore();
  }
  function pintarTraco(c, t) {
    if (t.pts.length === 0) return;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = t.cor || '#fffdf8';
    c.lineWidth = t.e * lado;
    if (!t.cor) c.globalCompositeOperation = 'source-over';
    c.beginPath();
    t.pts.forEach(([x, y], i) => (i ? c.lineTo(x * lado, y * lado) : c.moveTo(x * lado, y * lado)));
    if (t.pts.length === 1) c.lineTo(t.pts[0][0] * lado + 0.1, t.pts[0][1] * lado);
    c.stroke();
    c.restore();
  }
  redesenhar();
  ctx.aoRedimensionar(() => requestAnimationFrame(redesenhar));
  let atual = null;
  const ponto = ev => { const r = tela.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]; };
  tela.addEventListener('pointerdown', ev => { try { tela.setPointerCapture(ev.pointerId); } catch { /* ponteiro sintético */ } atual = { cor, e: espessura, pts: [ponto(ev)] }; tracos.push(atual); redesenhar(); ev.preventDefault(); });
  tela.addEventListener('pointermove', ev => { if (!atual) return; atual.pts.push(ponto(ev)); const c = tela.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); pintarTraco(c, { ...atual, pts: atual.pts.slice(-2) }); });
  const soltar = () => { atual = null; };
  tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
  tela.style.touchAction = 'none';

  const limpar = el('button', { class: 'btn-grande secundario', 'aria-label': 'Apagar tudo' }, ['Apagar']);
  limpar.addEventListener('click', () => { tracos.length = 0; redesenhar(); });
  let resolverFim, resolvido = false;
  const fim = new Promise(r => { resolverFim = r; });
  const pronto = botaoPronto(async () => {
    if (resolvido) return;
    if (!tracos.some(t => t.cor)) { await ctx.erro(dados.guia ? 'Passe o dedo por cima do tracejado.' : 'Desenhe alguma coisa primeiro. Toque numa cor e use o dedo.', { leve: true }); return; }
    if (dados.guia) {
      const cobertura = medirCobertura();
      if (cobertura < 0.6) { await ctx.erro(cobertura < 0.3 ? 'Vamos tentar passar por cima dos pontinhos?' : 'Quase lá! Falta passar por um pedaço do tracejado.', { leve: true }); return; }
    } else {
      try { guardarDesenho(dados.tema || 'desenho', miniatura()); } catch (e) { console.warn('Galeria cheia ou indisponível', e); }
    }
    resolvido = true;
    ctx.efeito('encaixe');
    await ctx.acertou();
    setTimeout(resolverFim, 600);
  });
  ctx.rodape.append(limpar, pronto);

  function medirCobertura() {
    // Quanto do tracejado foi coberto pelos traços da criança
    const N = 160, off = document.createElement('canvas'); off.width = off.height = N;
    const c = off.getContext('2d');
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const t of tracos) { if (!t.cor) continue; c.strokeStyle = '#000'; c.lineWidth = Math.max(t.e * N, 0.07 * N); c.beginPath(); t.pts.forEach(([x, y], i) => (i ? c.lineTo(x * N, y * N) : c.moveTo(x * N, y * N))); if (t.pts.length === 1) c.lineTo(t.pts[0][0] * N + 0.1, t.pts[0][1] * N); c.stroke(); }
    const pix = c.getImageData(0, 0, N, N).data;
    const coberto = (x, y) => { const i = (Math.round(y) * N + Math.round(x)) * 4 + 3; return pix[i] > 0; };
    let amostras = [];
    if (guia) amostras = guia.map(([x, y]) => [x * N / 100, y * N / 100]);
    else {
      const o2 = document.createElement('canvas'); o2.width = o2.height = N; const c2 = o2.getContext('2d');
      c2.font = `700 ${N * 0.8}px Andika, sans-serif`; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.lineWidth = 2; c2.strokeText(dados.guia.v, N / 2, N * 0.54);
      const p2 = c2.getImageData(0, 0, N, N).data;
      for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) if (p2[(y * N + x) * 4 + 3] > 0) amostras.push([x, y]);
    }
    const dentro = amostras.filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N);
    return dentro.length ? dentro.filter(([x, y]) => coberto(x, y)).length / dentro.length : 1;
  }
  function miniatura() {
    const M = 220, off = document.createElement('canvas'); off.width = off.height = M;
    off.getContext('2d').drawImage(tela, 0, 0, M, M);
    return off.toDataURL('image/jpeg', 0.7);
  }
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez) maoDemo(ferramentas.querySelector('.cor-btn'), tela, { reduzir: ctx.reduzir });
  await fim;
}

// ---------- Ligar os pontos ----------
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export async function ligarPontos(ctx) {
  const { n, dados } = ctx;
  montarPalco(ctx, `mec-ligar${dados.ceu ? ' ceu' : ''}`);
  const pts = dados.pontos;
  const rot = i => (dados.rotulos === 'letras' ? LETRAS[i] : dados.rotulos === 'pares' ? String((i + 1) * 2) : String(i + 1));
  const svg = svgEl('svg', { viewBox: '-8 -8 116 116', class: 'ligar-svg' });
  const linhas = svgEl('g', { class: 'ligar-linhas' });
  const forma = svgEl('polygon', { class: 'ligar-forma', points: pts.map(p => p.join(',')).join(' ') });
  forma.style.opacity = 0;
  svg.append(forma, linhas);
  let proximo = 1, resolverFim, resolvido = false;
  const fim = new Promise(r => { resolverFim = r; });
  const nos = pts.map(([x, y], i) => {
    const g = svgEl('g', { class: 'ligar-ponto' + (i === 0 ? ' feito' : ''), transform: `translate(${x} ${y})`, role: 'button', 'aria-label': rot(i) });
    g.append(svgEl('circle', { r: 6.5, class: 'area' }), svgEl('circle', { r: 2.6, class: 'miolo' }), svgEl('text', { x: x > 50 ? 5 : -5, y: y > 50 ? 9 : -5, 'text-anchor': x > 50 ? 'start' : 'end', class: 'ligar-rot' }, [rot(i)]));
    g.addEventListener('click', async () => {
      if (resolvido) return;
      if (i === proximo || (proximo === pts.length && i === 0 && dados.fechado)) {
        const de = pts[(proximo - 1)], para = pts[i];
        linhas.append(svgEl('line', { x1: de[0], y1: de[1], x2: para[0], y2: para[1] }));
        g.classList.add('feito'); g.classList.remove('destaque');
        ctx.efeito('toque');
        proximo++;
        const acabou = dados.fechado ? proximo > pts.length : proximo === pts.length;
        if (acabou) {
          resolvido = true;
          if (dados.fechado) forma.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
          await esperar(500);
          await ctx.acertou();
          setTimeout(resolverFim, 900);
        }
      } else {
        const ajuda = await ctx.erro();
        if (ajuda >= 2) (nos[proximo % pts.length]).classList.add('destaque');
      }
    });
    svg.append(g);
    return g;
  });
  ctx.palcoEl.append(el('div', { class: 'ligar-quadro' }, [svg]));
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez) maoDemo(nos[0], nos[1], { reduzir: ctx.reduzir });
  await fim;
}

// ---------- Colorir ----------
function corMaisProxima(hex) {
  if (!hex || !/^#[0-9a-f]{3,6}$/i.test(hex)) return null;
  if (hex.length === 4) hex = '#' + hex.slice(1).split('').map(c => c + c).join('');
  const v = parseInt(hex.slice(1), 16), rgb = [v >> 16 & 255, v >> 8 & 255, v & 255];
  let melhor = null, dm = Infinity;
  for (const c of PALETA_DESENHO) {
    const w = parseInt(c.slice(1), 16), q = [w >> 16 & 255, w >> 8 & 255, w & 255];
    const d = (rgb[0] - q[0]) ** 2 * 2 + (rgb[1] - q[1]) ** 2 * 4 + (rgb[2] - q[2]) ** 2 * 3;
    if (d < dm) { dm = d; melhor = c; }
  }
  return melhor;
}

export async function colorir(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-colorir');
  const simbolo = document.getElementById('s-' + dados.fig);
  const vb = simbolo.getAttribute('viewBox') || '0 0 32 32';
  const [, , W, H] = vb.split(/\s+/).map(Number);
  const svg = svgEl('svg', { viewBox: vb, class: 'colorir-svg' });
  svg.innerHTML = simbolo.innerHTML;
  // Remove gradientes e sombras: cada forma vira uma área para pintar
  svg.querySelectorAll('defs, filter, mask, clipPath').forEach(x => x.remove());
  const formas = [...svg.querySelectorAll('path, circle, ellipse, rect, polygon')];
  const areas = [];
  const sondagem = svgEl('svg', { viewBox: vb, style: 'position:absolute;left:-9999px;width:200px;height:200px' });
  document.body.append(sondagem);
  for (const f of formas) {
    const original = f.getAttribute('fill');
    const clone = f.cloneNode(); sondagem.append(clone);
    let bb = { width: W, height: H };
    try { bb = clone.getBBox(); } catch { /* sem medida */ }
    clone.remove();
    const pequena = bb.width * bb.height < W * H * 0.012;
    const modelo = corMaisProxima(original) || '#ffffff';
    f.removeAttribute('filter');
    if (pequena) { f.setAttribute('fill', '#4a3a2a'); f.setAttribute('pointer-events', 'none'); continue; }
    f.setAttribute('fill', '#ffffff');
    f.setAttribute('stroke', '#4a3a2a'); f.setAttribute('stroke-width', W / 90); f.setAttribute('stroke-linejoin', 'round');
    f.classList.add('area-colorir');
    areas.push({ f, modelo, atual: null });
  }
  sondagem.remove();
  let cor = PALETA_DESENHO[0];
  const quadro = el('div', { class: 'colorir-quadro' }, [svg]);
  const lateral = el('div', { class: 'desenho-ferramentas' }, [paleta(c => { cor = c; }, 0)]);
  if (dados.modelo) {
    const mini = svgEl('svg', { viewBox: vb, class: 'colorir-modelo' });
    mini.innerHTML = svg.innerHTML;
    [...mini.querySelectorAll('.area-colorir')].forEach((f, i) => { f.setAttribute('fill', areas[i].modelo); });
    lateral.prepend(el('div', { class: 'modelo-caixa' }, [el('span', { texto: 'Modelo' }), mini]));
  }
  ctx.palcoEl.append(quadro, lateral);
  for (const a of areas) {
    a.f.addEventListener('click', () => { a.atual = cor; a.f.setAttribute('fill', cor); a.f.classList.remove('destaque'); ctx.efeito('toque'); });
  }
  let resolverFim, resolvido = false;
  const fim = new Promise(r => { resolverFim = r; });
  const pronto = botaoPronto(async () => {
    if (resolvido) return;
    if (dados.modelo) {
      const erradas = areas.filter(a => a.atual !== a.modelo);
      if (erradas.length) {
        const ajuda = await ctx.erro(erradas.length <= 2 ? 'Quase! Falta acertar a cor de uma parte.' : 'Compare com o modelo: algumas partes estão com outra cor.');
        if (ajuda >= 2) erradas.forEach(a => a.f.classList.add('destaque'));
        return;
      }
    } else if (!areas.some(a => a.atual)) { await ctx.erro('Escolha uma cor e toque no desenho para pintar.', { leve: true }); return; }
    resolvido = true;
    if (!dados.modelo) {
      try {
        const xml = new XMLSerializer().serializeToString(svg);
        guardarDesenho('pintura', 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml))));
      } catch (e) { console.warn(e); }
    }
    ctx.efeito('encaixe');
    await ctx.acertou();
    setTimeout(resolverFim, 600);
  });
  ctx.rodape.append(pronto);
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez && areas[0]) maoDemo(lateral.querySelector('.cor-btn'), quadro, { reduzir: ctx.reduzir });
  await fim;
}
