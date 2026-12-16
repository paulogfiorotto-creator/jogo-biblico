// Mecânicas de espaço e mapas:
//  - grade: quadradinhos para tocar, colocar, memorizar, seguir setas ou espelhar
//  - mapa: mapa de verdade (Natural Earth) para tocar em continentes, países e oceanos
import { el, esperar, svgEl } from '../util.js';
import { tremer, botaoPronto, maoDemo } from './comum.js';
import { arte, prepararArte, dadosMapas } from './figuras.js';
import { montarPalco } from './cartoes.js';

const SETA = { cima: '⬆', baixo: '⬇', esquerda: '⬅', direita: '➡' };

export async function grade(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-grade');
  const { linhas, colunas } = dados;
  const certo = new Set(dados.resposta);
  const topo = el('div', { class: 'grade-topo' });
  // grades pequenas ganham casas maiores (melhor para o dedo e para ver as figuras)
  const tam = Math.max(colunas, linhas) <= 2 ? 150 : Math.max(colunas, linhas) === 3 ? 118 : 92;
  const tabuleiro = el('div', { class: `grade-tabuleiro modo-${dados.modo}`, style: `--colunas:${colunas};--linhas:${linhas};--tam:${tam}` });
  const rodapeGrade = el('div', { class: 'grade-rodape' });
  ctx.palcoEl.append(topo, el('div', { class: 'grade-centro' }, [tabuleiro]), rodapeGrade);
  const celulas = {};
  if (dados.numerar) {
    tabuleiro.classList.add('numerada');
    tabuleiro.append(el('span', { class: 'grade-canto' }));
    for (let c = 0; c < colunas; c++) tabuleiro.append(el('span', { class: 'grade-num col', texto: String(c + 1) }));
  }
  for (let r = 0; r < linhas; r++) {
    if (dados.numerar) tabuleiro.append(el('span', { class: 'grade-num lin', texto: String(r + 1) }));
    for (let c = 0; c < colunas; c++) {
      const id = `${r},${c}`;
      const b = el('button', { class: 'grade-cel', 'aria-label': `linha ${r + 1}, coluna ${c + 1}` });
      if (dados.modo === 'simetria' && c === colunas / 2) b.classList.add('apos-espelho');
      if (dados.celulas[id] && dados.modo !== 'simetria') b.append(arte(dados.celulas[id]));
      celulas[id] = b;
      tabuleiro.append(b);
    }
  }
  if (dados.ajudaLados) rodapeGrade.append(el('span', { class: 'lado-rotulo' }, ['⬅ ESQUERDA']), el('span', { class: 'lado-rotulo' }, ['DIREITA ➡']));
  if (dados.seta === 'esquerda') topo.append(el('span', { class: 'fila-seta', texto: 'começo da fila ⬇' }));
  if (dados.modo === 'caminho') topo.append(el('div', { class: 'setas' }, dados.setas.map(s => el('span', { class: 'seta', texto: SETA[s], 'aria-label': s }))));
  if (dados.modo === 'colocar') topo.append(el('div', { class: 'peca-colocar' }, [arte(dados.peca)]));

  let resolverFim, resolvido = false;
  const fim = new Promise(r => { resolverFim = r; });
  const acertar = async () => { resolvido = true; ctx.efeito('encaixe'); await ctx.acertou(); setTimeout(resolverFim, 700); };
  const errar = async b => {
    tremer(b);
    const ajuda = await ctx.erro();
    if (ajuda >= 2) for (const id of certo) if (!celulas[id].classList.contains('achada')) celulas[id].classList.add('destaque');
  };

  if (dados.modo === 'tocar' || dados.modo === 'caminho' || dados.modo === 'colocar') {
    for (const [id, b] of Object.entries(celulas)) {
      b.addEventListener('click', async () => {
        if (resolvido) return;
        if (certo.has(id)) {
          b.classList.add('achada');
          if (dados.modo === 'colocar') b.append(arte(dados.peca));
          if (dados.modo === 'caminho') { const ini = Object.keys(dados.celulas)[0]; const bicho = celulas[ini].firstChild; if (bicho) b.append(bicho); }
          await acertar();
        } else await errar(b);
      });
    }
    await ctx.instrucao(n.instrucao);
  } else if (dados.modo === 'memoria') {
    let escondido = false, faltam = certo.size;
    const btn = el('button', { class: 'btn-grande' }, ['Esconder']);
    const mostrar = el('button', { class: 'btn-grande secundario', hidden: true }, ['Mostrar de novo']);
    ctx.rodape.append(btn, mostrar);
    btn.addEventListener('click', () => {
      escondido = true; btn.hidden = true; mostrar.hidden = false;
      for (const [id, b] of Object.entries(celulas)) if (dados.celulas[id] && !b.classList.contains('achada')) b.classList.add('escondida');
      ctx.falar('Agora toque onde estavam.', { guardar: false });
    });
    mostrar.addEventListener('click', async () => {
      for (const b of Object.values(celulas)) b.classList.remove('escondida');
      await esperar(1600);
      if (!resolvido) for (const [id, b] of Object.entries(celulas)) if (dados.celulas[id] && !b.classList.contains('achada')) b.classList.add('escondida');
    });
    for (const [id, b] of Object.entries(celulas)) {
      b.addEventListener('click', async () => {
        if (!escondido || resolvido || b.classList.contains('achada')) return;
        if (certo.has(id)) {
          b.classList.remove('escondida', 'destaque'); b.classList.add('achada'); ctx.efeito('encaixe');
          if (--faltam === 0) { btn.remove(); mostrar.remove(); await acertar(); }
        } else await errar(b);
      });
    }
    await ctx.instrucao(n.instrucao);
    if (ctx.primeiraVez) maoDemo(btn, null, { reduzir: ctx.reduzir });
  } else if (dados.modo === 'simetria') {
    const coresUsadas = [...new Set(Object.values(dados.celulas).map(s => s.c))];
    let corAtual = coresUsadas[0];
    const pintadas = {};
    for (const [id, s] of Object.entries(dados.celulas)) { celulas[id].style.background = s.c; celulas[id].classList.add('modelo'); }
    if (dados.comCores && coresUsadas.length > 1) {
      const paleta = el('div', { class: 'paleta-mini' });
      for (const c of coresUsadas) {
        const pb = el('button', { class: 'cor-btn' + (c === corAtual ? ' ativa' : ''), style: `background:${c}`, 'aria-label': 'cor' });
        pb.addEventListener('click', () => { corAtual = c; paleta.querySelectorAll('.cor-btn').forEach(x => x.classList.toggle('ativa', x === pb)); });
        paleta.append(pb);
      }
      topo.append(paleta);
    }
    const esperado = {};
    for (const id of dados.resposta) {
      const [r, c] = id.split(',').map(Number);
      esperado[id] = dados.celulas[`${r},${colunas - 1 - c}`].c;
    }
    for (const [id, b] of Object.entries(celulas)) {
      const c = +id.split(',')[1];
      if (c < colunas / 2) { b.disabled = true; continue; }
      b.addEventListener('click', () => {
        if (resolvido) return;
        if (pintadas[id] === corAtual) { delete pintadas[id]; b.style.background = ''; }
        else { pintadas[id] = corAtual; b.style.background = corAtual; }
        b.classList.remove('destaque');
        ctx.efeito('toque');
      });
    }
    const pronto = botaoPronto(async () => {
      if (resolvido) return;
      const ok = Object.keys(esperado).every(id => pintadas[id] === esperado[id]) && Object.keys(pintadas).every(id => esperado[id]);
      if (ok) { pronto.remove(); await acertar(); return; }
      const ajuda = await ctx.erro();
      if (ajuda >= 2) for (const id of new Set([...Object.keys(esperado), ...Object.keys(pintadas)])) if (pintadas[id] !== esperado[id]) celulas[id].classList.add('destaque');
    });
    ctx.rodape.append(pronto);
    await ctx.instrucao(n.instrucao);
  }
  await fim;
}

// ---------------- Mapa ----------------
const CORES_REGIAO = ['#f2c230', '#ef8a6f', '#8fc79a', '#c7b3ec', '#f0a35a', '#9ccbf0', '#e9d8a6', '#f2a7c3', '#b5d98a', '#d9b48f', '#a8c8e8', '#f7d59a'];

export async function mapa(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  const m = dadosMapas()[dados.m];
  montarPalco(ctx, `mec-mapa mapa-${dados.m}`);
  const svg = svgEl('svg', { viewBox: `0 0 ${m.largura} ${m.altura}`, class: 'mapa-grande', role: 'img', 'aria-label': 'mapa' });
  const agua = m.esfera ? svgEl('path', { d: m.esfera, class: 'mapa-agua' }) : svgEl('rect', { x: 0, y: 0, width: m.largura, height: m.altura, class: 'mapa-agua' });
  svg.append(agua);
  const caminhos = {};
  Object.entries(m.regioes).forEach(([id, r], i) => {
    const p = svgEl('path', { d: r.d, class: 'mapa-regiao' + (r.sobre ? ' sobre' : ''), fill: r.sobre ? '#3f8a52' : CORES_REGIAO[i % CORES_REGIAO.length] });
    p.dataset.id = id;
    caminhos[id] = p;
  });
  // Brasil por cima da América do Sul (no mapa-múndi)
  for (const [id, p] of Object.entries(caminhos)) if (!m.regioes[id].sobre) svg.append(p);
  for (const [id, p] of Object.entries(caminhos)) if (m.regioes[id].sobre) svg.append(p);
  // Área de toque um pouco maior para o alvo pequeno (países pequenos)
  const alvoId = dados.alvo;
  if (caminhos[alvoId]) {
    const extra = svgEl('path', { d: m.regioes[alvoId].d, class: 'mapa-toque-extra' });
    extra.dataset.id = alvoId;
    svg.append(extra);
  }
  if (dados.rotulos) {
    for (const [id, r] of Object.entries(m.regioes)) {
      if (r.sobre && dados.m === 'mundo') continue;
      svg.append(svgEl('text', { x: r.x, y: r.y, class: 'mapa-rotulo', 'text-anchor': 'middle', 'font-size': dados.m === 'mundo' ? 22 : 17 }, [r.nome]));
    }
  }
  const marcadores = {};
  if (dados.modo === 'oceanos') {
    for (const [id, o] of Object.entries(m.oceanos)) {
      if (id === 'artico') continue;
      const g = svgEl('g', { class: 'mapa-oceano', transform: `translate(${o.p[0]} ${o.p[1]})` });
      g.append(svgEl('circle', { r: 26 }), svgEl('path', { d: 'M-14 2 q7 -8 14 0 t14 0 M-14 12 q7 -8 14 0 t14 0', class: 'onda' }));
      if (dados.rotulos) g.append(svgEl('text', { y: 46, 'text-anchor': 'middle', class: 'mapa-rotulo', 'font-size': 20 }, [o.nome.replace('Oceano ', '')]));
      g.dataset.id = 'oceano:' + id;
      marcadores['oceano:' + id] = g;
      svg.append(g);
    }
  }
  const quadro = el('div', { class: 'mapa-quadro' }, [svg]);
  if (dados.bandeira) ctx.palcoEl.append(el('div', { class: 'mapa-bandeira' }, [arte({ t: 'bandeira', id: dados.bandeira })]));
  if (dados.figura) ctx.palcoEl.append(el('div', { class: 'mapa-bandeira mapa-figura' }, [arte({ t: 'fig', k: dados.figura })]));
  ctx.palcoEl.append(quadro);

  let resolvido = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const ehCerto = id => {
    if (dados.alvo === 'agua') return id === '__agua';
    if (dados.alvo === 'terra') return id && id !== '__agua' && !id.startsWith('oceano:');
    if (dados.alvo === 'america-do-sul' && id === 'brasil') return true;
    return id === dados.alvo;
  };
  const destacarCerto = () => {
    if (marcadores[dados.alvo]) marcadores[dados.alvo].classList.add('destaque');
    else if (caminhos[dados.alvo]) caminhos[dados.alvo].classList.add('destaque');
    else if (dados.alvo === 'agua') agua.classList.add('destaque');
    else if (dados.alvo === 'terra') Object.values(caminhos).forEach(p => p.classList.add('destaque'));
  };
  svg.addEventListener('click', async ev => {
    if (resolvido) return;
    const alvoEl = ev.target.closest('[data-id]');
    const id = alvoEl ? alvoEl.dataset.id : (ev.target === agua || ev.target === svg ? '__agua' : null);
    if (!id) return;
    if (ehCerto(id)) {
      resolvido = true;
      (marcadores[id] || caminhos[id] || agua).classList.add('certa');
      if (caminhos[id] && dados.alvo !== 'terra') caminhos[id].classList.add('certa');
      ctx.efeito('encaixe');
      await ctx.acertou();
      setTimeout(resolverFim, 900);
    } else {
      const no = marcadores[id] || caminhos[id];
      if (no) { no.classList.add('errada'); setTimeout(() => no.classList.remove('errada'), 700); }
      const ajuda = await ctx.erro();
      if (ajuda >= 2) destacarCerto();
    }
  });
  await ctx.instrucao(n.instrucao);
  await fim;
}
