// Geometria do mundo: contornos suaves, grade de colisão e caminhos.
// As MESMAS formas usadas para pintar a ilha geram as colisões,
// garantindo que só é possível andar onde a imagem mostra chão.

export const CELULA = 8;            // resolução da grade de colisão (px do mundo)
const CELULA_ROTA = 16;             // resolução da busca de caminho (tocar para andar)
export const RAIO_PES = 11;

// Curva suave (Catmull-Rom convertida em Bézier) que passa pelos pontos.
export function tracarSuave(alvo, pontos, fechado = false, tensao = 0.5) {
  const n = pontos.length;
  if (n < 2) return alvo;
  const p = i => fechado ? pontos[(i + n) % n] : pontos[Math.max(0, Math.min(n - 1, i))];
  alvo.moveTo(pontos[0][0], pontos[0][1]);
  const limite = fechado ? n : n - 1;
  for (let i = 0; i < limite; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) * tensao / 3;
    const c1y = p1[1] + (p2[1] - p0[1]) * tensao / 3;
    const c2x = p2[0] - (p3[0] - p1[0]) * tensao / 3;
    const c2y = p2[1] - (p3[1] - p1[1]) * tensao / 3;
    alvo.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
  }
  if (fechado) alvo.closePath();
  return alvo;
}

export const caminho2D = (pontos, fechado) => tracarSuave(new Path2D(), pontos, fechado);
// Um ou vários polígonos (ex.: várias ilhas no mapa do mar) num só Path2D
export const listaDePoligonos = p => (!p ? [] : Array.isArray(p[0][0]) ? p : [p]);
export function caminhoMulti(poligonos, fechado = true) {
  const alvo = new Path2D();
  for (const pts of listaDePoligonos(poligonos)) tracarSuave(alvo, pts, fechado);
  return alvo;
}

// Amostra pontos ao longo da curva suave (para decorar bordas, espuma etc.).
export function amostrarCurva(pontos, fechado, passo = 12) {
  const n = pontos.length;
  const p = i => fechado ? pontos[(i + n) % n] : pontos[Math.max(0, Math.min(n - 1, i))];
  const saida = [];
  const limite = fechado ? n : n - 1;
  for (let i = 0; i < limite; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    const comp = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const k = Math.max(2, Math.ceil(comp / passo));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      saida.push([x, y]);
    }
  }
  if (!fechado) saida.push(pontos[n - 1]);
  return saida;
}

export function pontoNoPoligono(x, y, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i], [xj, yj] = poligono[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

export function distanciaAoSegmento(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function distanciaACurva(px, py, amostras) {
  let melhor = Infinity;
  for (let i = 0; i < amostras.length - 1; i++) {
    const d = distanciaAoSegmento(px, py, amostras[i][0], amostras[i][1], amostras[i + 1][0], amostras[i + 1][1]);
    if (d < melhor) melhor = d;
  }
  return melhor;
}

/**
 * Degrau de relevo: a curva (sempre da esquerda para a direita) é a beirada de cima; o paredão
 * desce dela e some aos poucos nas pontas. A pintura e a colisão usam esta mesma geometria.
 */
export function geometriaDegrau(d) {
  const linha = amostrarCurva(d.pontos, false, 12), n = linha.length, acum = [0];
  for (let i = 1; i < n; i++) acum.push(acum[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
  const rampa = d.rampa || 130, alturas = acum.map(s => { const k = Math.min(1, Math.min(s, acum[n - 1] - s) / rampa); return d.altura * k * k * (3 - 2 * k); });
  const naPosicao = x => {
    const i = Math.max(1, linha.findIndex(p => p[0] >= x)), [x0, y0] = linha[i - 1], [x1, y1] = linha[i], t = (x - x0) / (x1 - x0 || 1);
    return { y: y0 + (y1 - y0) * t, h: alturas[i - 1] + (alturas[i] - alturas[i - 1]) * t };
  };
  return { linha, alturas, escadas: (d.escadas || []).map(e => ({ x: e.x, l: e.l, ...naPosicao(e.x) })) };
}

/** Contorno do paredão onde ele é alto o bastante para barrar a passagem. */
export function contornoDoParedao({ linha, alturas }, minimo = 12) {
  const alto = linha.map((p, i) => [p, alturas[i]]).filter(([, h]) => h >= minimo);
  return [...alto.map(([[x, y]]) => [x, y - 3]), ...alto.reverse().map(([[x, y], h]) => [x, y + h + 4])];
}

/**
 * Grade de colisão desenhada a partir do mapa.
 * colisores: [{ forma: 'circulo', x, y, r } | { forma: 'retangulo', x, y, l, a }]
 */
export class GradeColisao {
  constructor(mapa, colisores) {
    this.colunas = Math.ceil(mapa.largura / CELULA);
    this.linhas = Math.ceil(mapa.altura / CELULA);
    const tela = document.createElement('canvas');
    tela.width = this.colunas; tela.height = this.linhas;
    const c = tela.getContext('2d', { willReadFrequently: true });
    c.scale(1 / CELULA, 1 / CELULA);
    const costa = caminhoMulti(mapa.costa);
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (mapa.modo === 'mar') {
      // No mar navega-se pela água: as ilhas (e a beira delas) é que são obstáculo
      c.fillStyle = '#fff'; c.fillRect(0, 0, mapa.largura, mapa.altura);
      c.fillStyle = '#000'; c.fill(costa);
      c.strokeStyle = '#000'; c.lineWidth = 70; c.stroke(costa);
      c.lineWidth = 60; c.strokeRect(0, 0, mapa.largura, mapa.altura);
      c.fillStyle = '#000'; for (const k of mapa.cais || []) c.fillRect(k.x - 14, k.y, k.largura + 28, k.comprimento + 12);
      for (const o of mapa.objetos) { const r = { rocha: [52, 18], ilhota: [108, 34] }[o.tipo], e = o.escala || 1; if (r) { c.beginPath(); c.ellipse(o.x, o.y, r[0] * e + 40, r[1] * e + 30, 0, 0, Math.PI * 2); c.fill(); } }
    } else {
      c.fillStyle = '#000'; c.fillRect(0, 0, mapa.largura, mapa.altura);
      // Terra firme
      c.fillStyle = '#fff'; c.fill(costa);
      // Margem da água: não deixa pisar na espuma
      c.strokeStyle = '#000'; c.lineWidth = 26; c.stroke(costa);
    }
    // Rio, lago e mata fechada (quando existem)
    c.fillStyle = '#000';
    if (mapa.rio) { c.lineWidth = mapa.rio.largura + 46; c.stroke(caminho2D(mapa.rio.pontos, false)); }
    if (mapa.lago) { const lago = caminho2D(mapa.lago, true); c.fill(lago); c.lineWidth = 22; c.stroke(lago); }
    if (mapa.mata) c.fill(caminho2D(mapa.mata, true));
    // Morros e montanhas do fundo, e o paredão (a escada abre passagem)
    const poligono = pts => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    for (const b of mapa.bloqueios || []) poligono(b);
    for (const d of mapa.degraus || []) {
      const g = geometriaDegrau(d); c.fillStyle = '#000'; poligono(contornoDoParedao(g));
      c.fillStyle = '#fff'; for (const e of g.escadas) c.fillRect(e.x - e.l / 2 + 2, e.y - 26, e.l - 4, e.h + 52);
    }
    c.fillStyle = '#000';
    for (const col of colisores) {
      c.beginPath();
      if (col.forma === 'circulo') c.arc(col.x, col.y, col.r, 0, Math.PI * 2);
      else if (col.forma === 'elipse') c.ellipse(col.x, col.y, col.rx, col.ry, 0, 0, Math.PI * 2);
      else c.rect(col.x, col.y, col.l, col.a);
      c.fill();
    }
    // Cais: plataforma sobre a água
    const k = mapa.modo === 'mar' ? null : mapa.cais;
    if (k) { c.fillStyle = '#fff'; c.fillRect(k.x + 8, k.y - 30, k.largura - 16, k.comprimento + 30 - 8); }
    const dados = c.getImageData(0, 0, this.colunas, this.linhas).data;
    this.livre = new Uint8Array(this.colunas * this.linhas);
    for (let i = 0; i < this.livre.length; i++) this.livre[i] = dados[i * 4] > 140 ? 1 : 0;
    this.criarGradeRota();
  }

  celulaLivre(cx, cy) {
    if (cx < 0 || cy < 0 || cx >= this.colunas || cy >= this.linhas) return false;
    return this.livre[cy * this.colunas + cx] === 1;
  }

  pontoLivre(x, y) {
    return this.celulaLivre(Math.floor(x / CELULA), Math.floor(y / CELULA));
  }

  // O personagem ocupa uma pequena elipse nos pés.
  corpoLivre(x, y, r = RAIO_PES) {
    return this.pontoLivre(x, y) && this.pontoLivre(x - r, y) && this.pontoLivre(x + r, y)
      && this.pontoLivre(x, y - r * 0.5) && this.pontoLivre(x, y + r * 0.5);
  }

  // Move deslizando junto às bordas (não "gruda" em paredes).
  mover(x, y, dx, dy) {
    if (this.corpoLivre(x + dx, y + dy)) return [x + dx, y + dy, false];
    if (Math.abs(dx) > 0.01 && this.corpoLivre(x + dx, y)) return [x + dx, y, true];
    if (Math.abs(dy) > 0.01 && this.corpoLivre(x, y + dy)) return [x, y + dy, true];
    return [x, y, true];
  }

  pontoLivreProximo(x, y, raioMax = 220) {
    if (this.corpoLivre(x, y)) return [x, y];
    for (let r = 8; r <= raioMax; r += 8) {
      const passos = Math.ceil((2 * Math.PI * r) / 8);
      let melhor = null, melhorD = Infinity;
      for (let i = 0; i < passos; i++) {
        const a = (i / passos) * Math.PI * 2;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (this.corpoLivre(px, py)) {
          const d = Math.hypot(px - x, py - y);
          if (d < melhorD) { melhorD = d; melhor = [px, py]; }
        }
      }
      if (melhor) return melhor;
    }
    return null;
  }

  linhaLivre(ax, ay, bx, by) {
    const dist = Math.hypot(bx - ax, by - ay);
    const passos = Math.max(1, Math.ceil(dist / 5));
    for (let i = 1; i <= passos; i++) {
      const t = i / passos;
      if (!this.corpoLivre(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
    }
    return true;
  }

  criarGradeRota() {
    const f = CELULA_ROTA / CELULA;
    this.rotaCol = Math.floor(this.colunas / f);
    this.rotaLin = Math.floor(this.linhas / f);
    this.rotaLivre = new Uint8Array(this.rotaCol * this.rotaLin);
    for (let cy = 0; cy < this.rotaLin; cy++) {
      for (let cx = 0; cx < this.rotaCol; cx++) {
        const x = (cx + 0.5) * CELULA_ROTA, y = (cy + 0.5) * CELULA_ROTA;
        this.rotaLivre[cy * this.rotaCol + cx] = this.corpoLivre(x, y) ? 1 : 0;
      }
    }
  }

  // A* em grade com 8 direções + "puxar o barbante" para suavizar o trajeto.
  buscarRota(ax, ay, bx, by) {
    if (this.linhaLivre(ax, ay, bx, by)) return [[bx, by]];
    const C = CELULA_ROTA, W = this.rotaCol, H = this.rotaLin;
    const ini = this.celulaRotaLivreProxima(Math.floor(ax / C), Math.floor(ay / C));
    const fim = this.celulaRotaLivreProxima(Math.floor(bx / C), Math.floor(by / C));
    if (!ini || !fim) return null;
    const total = W * H;
    const g = new Float32Array(total).fill(Infinity);
    const veioDe = new Int32Array(total).fill(-1);
    const fechado = new Uint8Array(total);
    const heap = new HeapMinimo();
    const idx = (x, y) => y * W + x;
    const h = (x, y) => { const dx = Math.abs(x - fim[0]), dy = Math.abs(y - fim[1]); return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const s = idx(ini[0], ini[1]), alvo = idx(fim[0], fim[1]);
    g[s] = 0; heap.inserir(s, h(ini[0], ini[1]));
    const vizinhos = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
    let achou = false, iteracoes = 0;
    while (heap.tamanho && iteracoes++ < 40000) {
      const atual = heap.retirar();
      if (atual === alvo) { achou = true; break; }
      if (fechado[atual]) continue;
      fechado[atual] = 1;
      const cx = atual % W, cy = (atual / W) | 0;
      for (const [dx, dy, custo] of vizinhos) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const ni = idx(nx, ny);
        if (!this.rotaLivre[ni] || fechado[ni]) continue;
        if (dx && dy && (!this.rotaLivre[idx(cx + dx, cy)] || !this.rotaLivre[idx(cx, cy + dy)])) continue;
        const ng = g[atual] + custo;
        if (ng < g[ni]) { g[ni] = ng; veioDe[ni] = atual; heap.inserir(ni, ng + h(nx, ny)); }
      }
    }
    if (!achou) return null;
    const celulas = [];
    for (let c = alvo; c !== -1; c = veioDe[c]) celulas.push([((c % W) + 0.5) * C, (((c / W) | 0) + 0.5) * C]);
    celulas.reverse();
    celulas[celulas.length - 1] = [bx, by];
    // Suaviza: pula pontos intermediários quando há linha livre.
    const rota = [];
    let px = ax, py = ay, i = 0;
    while (i < celulas.length) {
      let j = celulas.length - 1;
      while (j > i && !this.linhaLivre(px, py, celulas[j][0], celulas[j][1])) j--;
      rota.push(celulas[j]);
      [px, py] = celulas[j];
      i = j + 1;
    }
    return rota;
  }

  celulaRotaLivreProxima(cx, cy) {
    const W = this.rotaCol, H = this.rotaLin;
    for (let r = 0; r < 12; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = cx + dx, y = cy + dy;
          if (x >= 0 && y >= 0 && x < W && y < H && this.rotaLivre[y * W + x]) return [x, y];
        }
      }
    }
    return null;
  }
}

class HeapMinimo {
  constructor() { this.itens = []; this.prioridades = []; }
  get tamanho() { return this.itens.length; }
  inserir(item, prioridade) {
    const a = this.itens, p = this.prioridades;
    a.push(item); p.push(prioridade);
    let i = a.length - 1;
    while (i > 0) {
      const pai = (i - 1) >> 1;
      if (p[pai] <= p[i]) break;
      [a[pai], a[i]] = [a[i], a[pai]]; [p[pai], p[i]] = [p[i], p[pai]];
      i = pai;
    }
  }
  retirar() {
    const a = this.itens, p = this.prioridades;
    const topo = a[0];
    const ultimo = a.pop(), ultimaP = p.pop();
    if (a.length) {
      a[0] = ultimo; p[0] = ultimaP;
      let i = 0;
      for (;;) {
        const e = 2 * i + 1, d = e + 1;
        let menor = i;
        if (e < a.length && p[e] < p[menor]) menor = e;
        if (d < a.length && p[d] < p[menor]) menor = d;
        if (menor === i) break;
        [a[menor], a[i]] = [a[i], a[menor]]; [p[menor], p[i]] = [p[i], p[menor]];
        i = menor;
      }
    }
    return topo;
  }
}
