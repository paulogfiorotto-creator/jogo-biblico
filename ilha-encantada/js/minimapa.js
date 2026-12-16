// Minimapa do mundo: mostra todas as ilhas e onde a criança está.
// No mar, o ponto fica na posição exata do barco; numa ilha, o ponto fica
// dentro dessa ilha, na mesma posição relativa. Toque: amplia e mostra os nomes.
import { caminhoMulti, caminho2D, listaDePoligonos } from './mundo.js';
import { PALETA as P } from './arte/paleta.js';
import { el } from './util.js';

const LARGURA_PEQUENO = 150;
const caixaCache = new Map();

function caixaDoMapa(mapa) {
  if (!caixaCache.has(mapa.id)) {
    const pts = listaDePoligonos(mapa.costa).flat();
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    caixaCache.set(mapa.id, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  return caixaCache.get(mapa.id);
}

export class Minimapa {
  constructor(hud, mar, aoMudarTamanho = () => {}) {
    this.mar = mar;
    this.ilhaAtual = null;
    this.visitadas = new Set(['pomar']);
    this.proximaAtualizacao = 0;
    this.canvas = el('canvas', { 'aria-hidden': 'true' });
    this.ponto = el('span', { class: 'mm-ponto', 'aria-hidden': 'true' });
    this.anel = el('span', { class: 'mm-anel', 'aria-hidden': 'true' });
    this.rotulos = el('div', { class: 'mm-rotulos', 'aria-hidden': 'true' }, mar.ilhas.map(i => {
      const r = el('span', { class: 'mm-rotulo', texto: i.nome.replace(/^Ilha d[oa]s? /, '') });
      r.style.left = `${(i.x / mar.largura) * 100}%`;
      r.style.top = `${((i.y + i.ry * 0.9) / mar.altura) * 100}%`;
      r.dataset.id = i.id;
      return r;
    }));
    this.no = el('button', { class: 'minimapa', 'aria-label': 'Mapa das ilhas. Toque para ampliar.', 'aria-expanded': 'false' }, [this.canvas, this.anel, this.rotulos, this.ponto]);
    this.no.addEventListener('click', () => {
      const grande = this.no.classList.toggle('grande');
      this.no.setAttribute('aria-expanded', String(grande));
      this.desenhar();
      aoMudarTamanho(grande);
    });
    hud.append(this.no);
    this.desenhar();
    window.addEventListener('resize', () => this.desenhar());
  }

  desenhar() {
    const m = this.mar;
    const largura = this.no.clientWidth || LARGURA_PEQUENO;
    const altura = Math.round(largura * m.altura / m.largura);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(largura * dpr); this.canvas.height = Math.round(altura * dpr);
    const c = this.canvas.getContext('2d');
    c.setTransform(dpr * largura / m.largura, 0, 0, dpr * largura / m.largura, 0, 0);
    c.fillStyle = P.marMedio; c.fillRect(0, 0, m.largura, m.altura);
    c.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(300 + i * 380, 300 + (i % 3) * 800, 140, 18, 0, 0, Math.PI * 2); c.fill(); }
    const costa = caminhoMulti(m.costa), grama = caminhoMulti(m.grama);
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 46; c.stroke(costa);
    c.fillStyle = P.areia; c.fill(costa);
    c.fillStyle = P.grama; c.fill(grama);
    // Ilhas ainda não visitadas ficam "na neblina", com um ponto de interrogação
    m.ilhas.forEach((ilha, i) => {
      if (this.visitadas.has(ilha.id)) return;
      const contorno = caminho2D(m.costa[i], true);
      c.fillStyle = 'rgba(214, 230, 238, 0.72)'; c.fill(contorno);
      c.setLineDash([40, 30]); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 18; c.stroke(contorno); c.setLineDash([]);
      c.fillStyle = '#3b6f99'; c.font = `700 ${Math.round(ilha.ry * 1.1)}px Fredoka, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', ilha.x, ilha.y + ilha.ry * 0.06);
    });
    this.atualizarAnel();
  }

  /** Marca as ilhas já visitadas (as outras aparecem com "?"). */
  definirVisitadas(lista) {
    const novo = new Set(['pomar', ...(lista || [])]);
    if ([...novo].every(id => this.visitadas.has(id)) && novo.size === this.visitadas.size) return;
    this.visitadas = novo;
    this.rotulos.querySelectorAll('.mm-rotulo').forEach(r => {
      const visitada = novo.has(r.dataset.id);
      r.classList.toggle('nova', !visitada);
      r.textContent = this.mar.ilhas.find(i => i.id === r.dataset.id).nome.replace(/^Ilha d[oa]s? /, '') + (visitada ? ' ✓' : ' ?');
    });
    const total = this.mar.ilhas.length;
    this.no.setAttribute('aria-label', `Mapa das ilhas: ${novo.size} de ${total} visitadas. Toque para ampliar.`);
    this.desenhar();
  }

  // Posição do personagem no mapa do mar (em coordenadas do mar)
  posicaoNoMar(cena, ilhaAtual) {
    const j = cena.jogador;
    if (ilhaAtual === 'mar') return { x: j.x, y: j.y };
    const ilha = this.mar.ilhas.find(i => i.id === ilhaAtual);
    if (!ilha) return null;
    const b = caixaDoMapa(cena.mapa);
    const u = Math.max(0, Math.min(1, (j.x - b.x0) / (b.x1 - b.x0))), v = Math.max(0, Math.min(1, (j.y - b.y0) / (b.y1 - b.y0)));
    return { x: ilha.x + (u - 0.5) * 2 * ilha.rx * 0.78, y: ilha.y + (v - 0.5) * 2 * ilha.ry * 0.7 };
  }

  atualizarAnel() {
    const ilha = this.mar.ilhas.find(i => i.id === this.ilhaAtual);
    this.anel.hidden = !ilha;
    if (!ilha) return;
    this.anel.style.left = `${(ilha.x / this.mar.largura) * 100}%`;
    this.anel.style.top = `${(ilha.y / this.mar.altura) * 100}%`;
    this.anel.style.width = `${(ilha.rx * 2.5 / this.mar.largura) * 100}%`;
    this.anel.style.height = `${(ilha.ry * 2.5 / this.mar.altura) * 100}%`;
    this.rotulos.querySelectorAll('.mm-rotulo').forEach(r => r.classList.toggle('aqui', r.dataset.id === this.ilhaAtual));
  }

  /** Chamado a cada quadro; só mexe no DOM umas 8 vezes por segundo. */
  atualizar(cena, ilhaAtual, agora = performance.now()) {
    if (ilhaAtual !== this.ilhaAtual) { this.ilhaAtual = ilhaAtual; this.atualizarAnel(); this.proximaAtualizacao = 0; }
    if (agora < this.proximaAtualizacao) return;
    this.proximaAtualizacao = agora + 120;
    const p = this.posicaoNoMar(cena, ilhaAtual);
    if (!p) return;
    this.ponto.style.left = `${(p.x / this.mar.largura) * 100}%`;
    this.ponto.style.top = `${(p.y / this.mar.altura) * 100}%`;
  }

  mostrar(sim) { this.no.hidden = !sim; }
}
