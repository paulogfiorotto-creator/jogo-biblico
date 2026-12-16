// Cena da ilha: atualiza o mundo (personagens, câmera, proximidade) e desenha.
import { GradeColisao, caminho2D, caminhoMulti, pontoNoPoligono } from './mundo.js';
import { prepararTerreno, pintarPedaco, TERRENO } from './arte/pintura.js';
import { desenharSprite, fisicaDoObjeto, definirEscalaSprites, escreverPlaca, registrarImagem } from './arte/objetos.js';
import { desenharPersonagem, desenharPato, desenharBorboleta, PERSONAGENS } from './arte/personagem.js';
import { PALETA as P } from './arte/paleta.js';
import { limitar, criarAleatorio } from './util.js';

const TAM_PEDACO = 600;
const VEL_MAX = 165;          // px do mundo por segundo (joystick no máximo)
const VEL_ROTA = 138;         // tocar para andar
const BALANCAM = new Set(['laranjeira', 'mangueira', 'cajueiro', 'arvore', 'ipe', 'bananeira', 'coqueiro']);

export class Cena {
  constructor(canvas, mapa) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.mapa = mapa;
    this.t = 0;
    this.reduzirMovimento = false;
    this.camera = { x: mapa.inicio.x, y: mapa.inicio.y, zoomFator: 1, zoomAlvo: 1 };
    this.jogador = { x: mapa.inicio.x, y: mapa.inicio.y, vx: 0, vy: 0, vista: 'costas', espelhar: false, fase: 0, andando: 0, acao: null, tAcao: 0, durAcao: 0, rota: null, aoChegar: null, visivel: true, piscar: false, proxPiscar: 2 };
    this.aparencia = null;
    this.estadoMundo = { placasFeitas: false, partilhaFeita: false, pendencias: {} };
    this.poiProximo = null;
    this.regiaoAtual = null;
    this.ouvintes = {};
    this.marcadorDestino = null;
    this.dica = null;
    this.roteiro = null;
    this.particulas = [];
    this.modoMar = mapa.modo === 'mar';
  }

  on(evento, fn) { this.ouvintes[evento] = fn; }
  emitir(evento, ...args) { if (this.ouvintes[evento]) this.ouvintes[evento](...args); }

  async preparar(aoProgresso = () => {}) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const memoria = navigator.deviceMemory || 4;
    this.escalaFundo = memoria <= 2 ? 1 : Math.min(dpr, 1.6);
    definirEscalaSprites(Math.min(2.5, Math.max(1.5, dpr * 1.15)));
    await this.carregarSubstitutos();

    // Objetos: sprites, colisões e sombras derivados do mesmo dado
    this.objetos = this.mapa.objetos.map((o, i) => {
      const fis = fisicaDoObjeto(o.tipo);
      return {
        ...o, i, variante: o.v || 0,
        colisor: fis.colisor && (fis.colisor.forma === 'circulo'
          ? { forma: 'circulo', x: o.x + fis.colisor.dx, y: o.y + fis.colisor.dy, r: fis.colisor.r }
          : { forma: 'retangulo', x: o.x + fis.colisor.dx, y: o.y + fis.colisor.dy, l: fis.colisor.l, a: fis.colisor.a }),
        sombra: fis.sombra && { x: o.x + fis.sombra.dx, y: o.y + fis.sombra.dy, rx: fis.sombra.rx, ry: fis.sombra.ry },
        raioLivre: o.tipo === 'casa' ? 150 : 46,
        fase: (o.x * 0.013 + o.y * 0.007) % 6.28,
      };
    });
    const mata = this.mapa.mata && this.mapa.rio ? this.gerarMata() : [];
    // Árvores longe das áreas caminháveis vão para o fundo pintado (custo zero por quadro)
    const assadas = this.objetos.filter(o => o.assar);
    this.objetos = this.objetos.filter(o => !o.assar);
    this.arvoresAssadas = [...mata.filter(a => a.assar), ...assadas.map(o => ({ ...o, escala: o.escala || 1 }))].sort((a, b) => a.y - b.y);
    this.objetos.push(...mata.filter(a => !a.assar));
    const colisores = this.objetos.filter(o => o.colisor && o.tipo !== 'ponte' && !o.decorativo).map(o => o.colisor);
    // NPCs também ocupam espaço
    for (const p of this.mapa.pontos.filter(p => p.tipo === 'npc')) colisores.push({ forma: 'circulo', x: p.x, y: p.y - 4, r: 14 });
    this.grade = new GradeColisao(this.mapa, colisores);
    aoProgresso(0.15);
    this.terreno = prepararTerreno(this.mapa, this.objetos);
    aoProgresso(0.3);
    await this.assarFundo(aoProgresso);

    this.npcs = this.mapa.pontos.filter(p => p.tipo === 'npc').map(p => ({
      ...p, ap: PERSONAGENS[p.personagem].aparencia, nome: PERSONAGENS[p.personagem].nome,
      vista: 'frente', espelhar: false, t: Math.random() * 5, acao: null, tAcao: 0, durAcao: 0, piscar: false, proxPiscar: 1 + Math.random() * 3,
    }));
    // Moradores que passeiam por um trecho de caminho e conversam quando a criança chega perto
    this.moradores = (this.mapa.moradores || []).map((m, i) => ({
      ...m, x: m.rota[0][0], y: m.rota[0][1], alvo: 1, pausa: 1 + i * 0.7, fase: 0, andando: 0,
      vista: 'frente', espelhar: false, t: Math.random() * 5, piscar: false, proxPiscar: 2, ultimaConversa: -99,
    }));
    this.vizinhos = (this.mapa.vizinhos || []).map(v => ({ ...v, t: Math.random() * 5, piscar: false, proxPiscar: 2 }));
    // Pato no lago (só onde há lago e o ponto do pato)
    const pontoPato = this.mapa.pontos.find(p => p.tipo === 'animal');
    this.pato = pontoPato && this.mapa.lago ? { x: pontoPato.x, y: pontoPato.y, alvoX: pontoPato.x + 50, alvoY: pontoPato.y - 10, espelhar: false, quack: 0 } : null;
    if (this.pato) {
      const L = this.mapa.lago;
      this.centroLago = L.reduce((a, [x, y]) => [a[0] + x / L.length, a[1] + y / L.length], [0, 0]);
    }
    // Barco no cais (no mar, o barco é o próprio jogador)
    const b = this.objetos.find(o => o.tipo === 'barco');
    this.barco = b ? { obj: b, baseY: b.y, y: b.y, x: b.x } : null;
    // Borboletas perto das flores
    const rnd = criarAleatorio(77);
    this.borboletas = Array.from({ length: 5 }, (_, i) => ({ cx: rnd.entre(450, 1300), cy: rnd.entre(500, 1250), fase: rnd.entre(0, 6), cor: ['#ffffff', '#f7d046', '#f59e7a', '#c7b3ec', '#ffffff'][i] }));
    // Brilhos do mar (animados)
    this.brilhos = [];
    for (let i = 0; i < 420; i++) {
      const x = rnd.entre(-200, this.mapa.largura + 200), y = rnd.entre(-200, this.mapa.altura + 200);
      if (this.terreno.classe(x, y) === TERRENO.MAR && (x < 0 || y < 0 || x > this.mapa.largura || y > this.mapa.altura || true)) this.brilhos.push({ x, y, f: rnd.entre(0, 6.28), l: rnd.entre(6, 14) });
    }
    this.costa = caminhoMulti(this.mapa.costa);
    this.rio = this.mapa.rio ? caminho2D(this.mapa.rio.pontos, false) : null;
    this.lago = this.mapa.lago ? caminho2D(this.mapa.lago, true) : null;
    aoProgresso(1);
  }

  // Imagens pintadas registradas no catálogo substituem os desenhos em código
  async carregarSubstitutos() {
    try {
      const r = await fetch('./conteudo/recursos-visuais.json');
      if (!r.ok) return;
      const catalogo = await r.json();
      const comImagem = catalogo.recursos.filter(rec => rec.arquivo && rec.substitui);
      await Promise.all(comImagem.map(rec => new Promise(ok => {
        const img = new Image();
        img.onload = () => { registrarImagem(rec.substitui, img); ok(); };
        img.onerror = () => { console.warn('Imagem do catálogo não carregou:', rec.arquivo); ok(); };
        img.src = rec.arquivo;
      })));
    } catch { /* sem catálogo: tudo desenhado em código */ }
  }

  async assarFundo(aoProgresso) {
    const { largura, altura } = this.mapa;
    this.pedacos = [];
    const Y0 = this.mapa.topo || 0;
    const colunas = Math.ceil(largura / TAM_PEDACO), linhas = Math.ceil((altura - Y0) / TAM_PEDACO);
    const total = colunas * linhas;
    let feitos = 0;
    for (let j = 0; j < linhas; j++) {
      for (let i = 0; i < colunas; i++) {
        const x0 = i * TAM_PEDACO, y0 = Y0 + j * TAM_PEDACO;
        const tela = document.createElement('canvas');
        tela.width = Math.ceil(TAM_PEDACO * this.escalaFundo);
        tela.height = Math.ceil(TAM_PEDACO * this.escalaFundo);
        const c = tela.getContext('2d', { alpha: false });
        c.scale(this.escalaFundo, this.escalaFundo);
        c.translate(-x0, -y0);
        pintarPedaco(c, this.terreno, x0, y0, TAM_PEDACO, TAM_PEDACO);
        for (const a of this.arvoresAssadas) {
          if (a.x + 110 < x0 || a.x - 110 > x0 + TAM_PEDACO || a.y + 20 < y0 || a.y - 240 > y0 + TAM_PEDACO) continue;
          desenharSprite(c, a.tipo, a.variante, a.x, a.y, { escala: a.escala });
        }
        this.pedacos.push({ tela, x0, y0 });
        feitos++;
        aoProgresso(0.3 + 0.65 * feitos / total);
        await new Promise(r => setTimeout(r, 0));   // não trava a tela de carregamento
      }
    }
  }

  // Árvores da mata fechada (oeste) e da margem norte do rio: só decoração,
  // pois essas áreas já são intransponíveis na grade de colisão.
  gerarMata() {
    const rnd = criarAleatorio(this.mapa.semente + 5);
    const arvores = [];
    const adicionar = (x, y, assar) => {
      const escala = rnd.entre(0.82, 1.08);
      arvores.push({ tipo: 'arvore', x, y, variante: rnd.inteiro(0, 7), escala, decorativo: true, assar,
        sombra: { x: x + 24 * escala, y: y + 2, rx: 82 * escala, ry: 30 * escala }, fase: rnd.entre(0, 6.28) });
    };
    for (let y = 380; y < 1360; y += 64) {
      for (let x = -30; x < 300; x += 74) {
        const px = x + rnd.entre(-18, 18), py = y + rnd.entre(-16, 16);
        if (pontoNoPoligono(px + 34, py, this.mapa.mata)) adicionar(px, py, px < 175);
      }
    }
    for (let x = -20; x < 2120; x += 82) {
      for (const y of [-40, 50, 140]) {
        const px = x + rnd.entre(-20, 20) + (y === 50 ? 40 : 0), py = y + rnd.entre(-14, 14);
        if (py < this.yDoRio(px) - 88 && px < 2040) adicionar(px, py, true);
      }
    }
    return arvores;
  }

  yDoRio(x) {
    const pts = this.mapa.rio.pontos;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      if (x >= x1 && x <= x2) return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
    }
    return pts[pts.length - 1][1];
  }

  definirAparencia(ap) { this.aparencia = { ...ap, mochila: '#d9784a' }; }

  posicionarJogador(x, y, vista = 'frente') {
    const livre = this.grade.pontoLivreProximo(x, y) || [this.mapa.inicio.x, this.mapa.inicio.y];
    Object.assign(this.jogador, { x: livre[0], y: livre[1], vista, rota: null, aoChegar: null, vx: 0, vy: 0 });
    this.camera.x = this.jogador.x; this.camera.y = this.jogador.y;
  }

  // ---------- Roteiro de chegada (barco → cais) ----------
  iniciarChegada() {
    const c = this.mapa.chegadaBarco;
    this.roteiro = { tipo: 'chegada', t: 0, de: [c.deX, c.deY], para: [c.paraX, c.paraY] };
    this.jogador.visivel = true;
    this.camera.x = c.paraX - 60; this.camera.y = c.paraY - 40;
  }

  // ---------- Atualização ----------
  atualizar(dt, entrada) {
    this.t += dt;
    const j = this.jogador;
    if (this.roteiro) this.atualizarRoteiro(dt);
    else this.moverJogador(dt, entrada);

    // Ações curtas (interagir, pular, celebrar)
    if (j.acao) { j.tAcao += dt; if (j.tAcao >= j.durAcao) { j.acao = null; } }
    // Piscar
    j.proxPiscar -= dt;
    if (j.proxPiscar <= 0) { j.piscar = true; if (j.proxPiscar < -0.13) { j.piscar = false; j.proxPiscar = 2.5 + Math.random() * 3; } }

    for (const n of [...this.npcs, ...this.vizinhos]) {
      n.t += dt;
      n.proxPiscar -= dt;
      if (n.proxPiscar <= 0) { n.piscar = true; if (n.proxPiscar < -0.13) { n.piscar = false; n.proxPiscar = 2 + Math.random() * 4; } }
      if (n.acao) { n.tAcao += dt; if (n.tAcao >= n.durAcao) n.acao = null; }
    }
    // NPCs olham para o jogador quando ele chega perto
    for (const n of this.npcs) {
      const dx = j.x - n.x, dy = j.y - n.y;
      if (Math.hypot(dx, dy) < n.raio * 1.4) {
        if (Math.abs(dx) > Math.abs(dy) * 0.8) { n.vista = 'lado'; n.espelhar = dx < 0; } else { n.vista = dy > 0 ? 'frente' : 'costas'; }
      } else { n.vista = 'frente'; }
    }
    if (this.pato) this.atualizarPato(dt);
    const b = this.barco;
    if (b) {
      b.y = b.baseY + (this.reduzirMovimento ? 0 : Math.sin(this.t * 1.6) * 1.6);
      if (this.roteiro && this.roteiro.tipo === 'chegada') b.y = this.roteiro.barcoY;
    }

    this.atualizarMoradores(dt);
    this.verificarProximidade();
    this.atualizarCamera(dt);
    for (const p of this.particulas) { p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; }
    this.particulas = this.particulas.filter(p => p.vida > 0);
  }

  moverJogador(dt, entrada) {
    const j = this.jogador;
    const v = entrada.vetor();
    let alvoVx = 0, alvoVy = 0;
    if (v.origem) {
      j.rota = null; j.aoChegar = null; this.marcadorDestino = null;
      const vmax = this.modoMar ? VEL_MAX * 1.6 : VEL_MAX;
      alvoVx = v.x * vmax; alvoVy = v.y * vmax;
    } else if (j.rota && j.rota.length) {
      const [px, py] = j.rota[0];
      const dx = px - j.x, dy = py - j.y, d = Math.hypot(dx, dy);
      if (d < 6) {
        j.rota.shift();
        if (!j.rota.length) {
          j.rota = null; this.marcadorDestino = null;
          const fn = j.aoChegar; j.aoChegar = null;
          if (fn) fn();
        }
      } else {
        const vel = Math.min(this.modoMar ? VEL_ROTA * 1.8 : VEL_ROTA, d * 4 + 30);
        alvoVx = dx / d * vel; alvoVy = dy / d * vel;
      }
    }
    // Aceleração curta; ao soltar, parada imediata (exigência de controle)
    if (alvoVx === 0 && alvoVy === 0) { j.vx = 0; j.vy = 0; }
    else { const k = 1 - Math.exp(-dt * 18); j.vx += (alvoVx - j.vx) * k; j.vy += (alvoVy - j.vy) * k; }
    const vel = Math.hypot(j.vx, j.vy);
    if (vel > 1) {
      const [nx, ny, bateu] = this.grade.mover(j.x, j.y, j.vx * dt, j.vy * dt);
      const andou = Math.hypot(nx - j.x, ny - j.y);
      j.x = nx; j.y = ny;
      if (bateu && j.rota && andou < 0.2) { j.rota = null; this.marcadorDestino = null; }
      j.fase += andou * 0.16;
      j.andando = Math.min(1, j.andando + dt * 8);
      // Direção do personagem acompanha o movimento
      if (Math.abs(j.vx) > Math.abs(j.vy) * 0.9) { j.vista = 'lado'; j.espelhar = j.vx < 0; }
      else { j.vista = j.vy < 0 ? 'costas' : 'frente'; }
      j.parado = 0;
    } else {
      j.andando = Math.max(0, j.andando - dt * 10);
      j.parado = (j.parado || 0) + dt;
      if (j.andando === 0) j.fase = 0;
    }
  }

  atualizarRoteiro(dt) {
    const r = this.roteiro, j = this.jogador;
    r.t += dt;
    if (r.tipo === 'chegada') {
      const T = 3.2;
      const k = Math.min(1, r.t / T);
      const suave = 1 - Math.pow(1 - k, 3);
      r.barcoY = r.de[1] + (r.para[1] - r.de[1]) * suave + Math.sin(this.t * 2) * 1.5;
      if (r.t < T + 0.3) {
        j.x = this.barco.x - 8; j.y = r.barcoY - 4; j.vista = 'costas'; j.andando = 0;
        j.noBarco = true;
      } else if (!r.pulou) {
        r.pulou = true; r.tPulo = r.t;
        j.noBarco = false;
        this.acaoJogador('embarcar', 0.75);
        r.pulaDe = [j.x, j.y]; r.pulaPara = [this.mapa.inicio.x, this.mapa.inicio.y];
        this.emitir('somBarco');
      } else {
        const k2 = Math.min(1, (r.t - r.tPulo) / 0.75);
        j.x = r.pulaDe[0] + (r.pulaPara[0] - r.pulaDe[0]) * k2;
        j.y = r.pulaDe[1] + (r.pulaPara[1] - r.pulaDe[1]) * k2;
        j.vista = 'lado'; j.espelhar = true;
        if (k2 >= 1) {
          this.roteiro = null; j.vista = 'costas';
          this.barco.baseY = this.mapa.chegadaBarco.paraY;
          this.emitir('chegadaConcluida');
        }
      }
    }
  }

  acaoJogador(acao, duracao) { Object.assign(this.jogador, { acao, tAcao: 0, durAcao: duracao }); }
  acaoNpc(id, acao, duracao) { const n = this.npcs.find(n => n.id === id); if (n) Object.assign(n, { acao, tAcao: 0, durAcao: duracao }); }

  celebrar() {
    this.acaoJogador('celebrar', 1.6);
    if (this.reduzirMovimento) return;
    const j = this.jogador;
    const cores = ['#f7d046', '#ffffff', '#f2a7c3', '#a9d57a'];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particulas.push({ x: j.x, y: j.y - 50, vx: Math.cos(a) * 60, vy: Math.sin(a) * 40 - 60, vida: 1.2 + Math.random() * 0.6, cor: cores[i % 4], r: 2.5 + Math.random() * 2 });
    }
  }

  atualizarMoradores(dt) {
    const j = this.jogador;
    for (const m of this.moradores) {
      m.t += dt;
      m.proxPiscar -= dt;
      if (m.proxPiscar <= 0) { m.piscar = true; if (m.proxPiscar < -0.13) { m.piscar = false; m.proxPiscar = 2 + Math.random() * 4; } }
      const dj = Math.hypot(j.x - m.x, j.y - m.y);
      if (dj < 105 && !this.roteiro) {
        // para, olha para a criança e puxa conversa (no máximo a cada 40 s)
        m.andando = Math.max(0, m.andando - dt * 8);
        const dx = j.x - m.x;
        if (Math.abs(dx) > Math.abs(j.y - m.y)) { m.vista = 'lado'; m.espelhar = dx < 0; } else m.vista = j.y > m.y ? 'frente' : 'costas';
        if (this.t - m.ultimaConversa > 40) { m.ultimaConversa = this.t; this.emitir('morador', m); }
        continue;
      }
      if (m.pausa > 0) { m.pausa -= dt; m.andando = Math.max(0, m.andando - dt * 8); if (m.andando === 0) m.fase = 0; continue; }
      const [ax, ay] = m.rota[m.alvo];
      const dx = ax - m.x, dy = ay - m.y, d = Math.hypot(dx, dy);
      if (d < 3) { m.alvo = (m.alvo + 1) % m.rota.length; m.pausa = 1.5 + Math.random() * 2.5; m.vista = 'frente'; continue; }
      const vel = this.reduzirMovimento ? 28 : 42;
      const passo = Math.min(d, vel * dt);
      m.x += dx / d * passo; m.y += dy / d * passo;
      m.fase += passo * 0.16;
      m.andando = Math.min(1, m.andando + dt * 6);
      if (Math.abs(dx) > Math.abs(dy) * 0.9) { m.vista = 'lado'; m.espelhar = dx < 0; } else m.vista = dy < 0 ? 'costas' : 'frente';
    }
  }

  atualizarPato(dt) {
    const p = this.pato;
    const dx = p.alvoX - p.x, dy = p.alvoY - p.y, d = Math.hypot(dx, dy);
    if (d < 4) {
      for (let k = 0; k < 10; k++) {
        const ax = this.centroLago[0] + (Math.random() - 0.5) * 300, ay = this.centroLago[1] + (Math.random() - 0.5) * 150;
        if (pontoNoPoligono(ax, ay, this.mapa.lago) && pontoNoPoligono(ax + 30, ay, this.mapa.lago) && pontoNoPoligono(ax - 30, ay, this.mapa.lago) && pontoNoPoligono(ax, ay + 18, this.mapa.lago) && pontoNoPoligono(ax, ay - 25, this.mapa.lago)) { p.alvoX = ax; p.alvoY = ay; break; }
      }
    } else {
      const vel = this.reduzirMovimento ? 0 : 16;
      p.x += dx / d * vel * dt; p.y += dy / d * vel * dt;
      if (Math.abs(dx) > 2) p.espelhar = dx < 0;
    }
  }

  verificarProximidade() {
    const j = this.jogador;
    if (this.roteiro) { if (!j.noBarco) this.verificarRegiao(); return; }
    let melhor = null, melhorD = Infinity;
    for (const poi of this.mapa.pontos) {
      if (poi.tipo === 'animal' && !this.pato) continue;
      const px = poi.tipo === 'animal' ? this.pato.x : poi.x;
      const py = poi.tipo === 'animal' ? this.pato.y : poi.y;
      const d = Math.hypot(j.x - px, j.y - py);
      if (d < poi.raio && d < melhorD) { melhor = poi; melhorD = d; }
    }
    if (melhor !== this.poiProximo) {
      const anterior = this.poiProximo;
      this.poiProximo = melhor;
      this.emitir('proximidade', melhor, anterior);
    }
    this.verificarRegiao();
  }

  verificarRegiao() {
    const j = this.jogador;
    let regiao = null;
    for (const r of this.mapa.regioes) if (pontoNoPoligono(j.x, j.y, r.area)) { regiao = r; break; }
    if (regiao && regiao !== this.regiaoAtual) this.emitir('regiao', regiao);
    this.regiaoAtual = regiao;
  }

  // ---------- Câmera e zoom ----------
  get zoom() {
    const l = this.canvas.clientWidth, a = this.canvas.clientHeight;
    const base = limitar(Math.min(l, a) / 440, 0.8, 1.6);
    return base * this.camera.zoomFator;
  }
  ajustarZoom(fator) { this.camera.zoomAlvo = limitar(this.camera.zoomAlvo * fator, 0.7, 1.55); }

  atualizarCamera(dt) {
    const c = this.camera, j = this.jogador;
    c.zoomFator += (c.zoomAlvo - c.zoomFator) * (1 - Math.exp(-dt * 6));
    const alvoX = j.x + j.vx * 0.35, alvoY = j.y - 30 + j.vy * 0.35;
    const k = 1 - Math.exp(-dt * (this.reduzirMovimento ? 3 : 4.5));
    c.x += (alvoX - c.x) * k; c.y += (alvoY - c.y) * k;
    const z = this.zoom, meiaL = this.canvas.clientWidth / 2 / z, meiaA = this.canvas.clientHeight / 2 / z;
    // A câmera não mostra além das bordas pintadas do mundo
    c.x = limitar(c.x, meiaL, this.mapa.largura - meiaL);
    const Y0 = this.mapa.topo || 0;
    c.y = limitar(c.y, Y0 + meiaA, this.mapa.altura - meiaA);
    if (meiaL * 2 > this.mapa.largura) c.x = this.mapa.largura / 2;
    if (meiaA * 2 > this.mapa.altura - Y0) c.y = (this.mapa.altura + Y0) / 2;
  }

  paraTela(x, y) {
    const z = this.zoom;
    return { x: (x - this.camera.x) * z + this.canvas.clientWidth / 2, y: (y - this.camera.y) * z + this.canvas.clientHeight / 2 };
  }
  paraMundo(sx, sy) {
    const r = this.canvas.getBoundingClientRect();
    const z = this.zoom;
    return { x: (sx - r.left - r.width / 2) / z + this.camera.x, y: (sy - r.top - r.height / 2) / z + this.camera.y };
  }

  // Toque na tela: personagem/lugar tocado ou ponto do chão
  interpretarToque(sx, sy) {
    const { x, y } = this.paraMundo(sx, sy);
    for (const poi of this.mapa.pontos) {
      if (poi.tipo === 'animal' && !this.pato) continue;
      const px = poi.tipo === 'animal' ? this.pato.x : poi.x;
      const py = poi.tipo === 'animal' ? this.pato.y : poi.y;
      const alto = poi.tipo === 'npc' ? 95 : poi.tipo === 'porto' ? 120 : 50;
      const largo = poi.tipo === 'porto' ? 110 : 42;
      if (poi.tipo === 'porto' && x > px - largo && x < px + largo && y > py - alto * 2 && y < py + 40) return { tipo: 'poi', poi, x, y };
      if (x > px - 42 && x < px + 42 && y > py - alto && y < py + 18) return { tipo: 'poi', poi, x, y };
    }
    return { tipo: 'chao', x, y };
  }

  andarAte(x, y, aoChegar = null) {
    const j = this.jogador;
    const destino = this.grade.pontoLivreProximo(x, y);
    if (!destino) return false;
    const rota = this.grade.buscarRota(j.x, j.y, destino[0], destino[1]);
    if (!rota) return false;
    j.rota = rota; j.aoChegar = aoChegar;
    this.marcadorDestino = { x: destino[0], y: destino[1], t: 0 };
    return true;
  }

  pararJogador() { const j = this.jogador; j.rota = null; j.aoChegar = null; j.vx = j.vy = 0; this.marcadorDestino = null; }

  // ---------- Desenho ----------
  redimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const l = this.canvas.clientWidth, a = this.canvas.clientHeight;
    this.dpr = dpr;
    this.canvas.width = Math.round(l * dpr); this.canvas.height = Math.round(a * dpr);
  }

  desenhar() {
    const ctx = this.ctx, z = this.zoom, dpr = this.dpr || 1;
    const L = this.canvas.clientWidth, A = this.canvas.clientHeight;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = P.marFundo; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const s = z * dpr;
    ctx.setTransform(s, 0, 0, s, (-this.camera.x * z + L / 2) * dpr, (-this.camera.y * z + A / 2) * dpr);
    const vx0 = this.camera.x - L / 2 / z, vy0 = this.camera.y - A / 2 / z, vx1 = vx0 + L / z, vy1 = vy0 + A / z;
    const visivel = (x, y, m = 120) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m * 2;

    // Fundo pintado
    ctx.imageSmoothingEnabled = true;
    for (const p of this.pedacos) {
      if (p.x0 > vx1 || p.x0 + TAM_PEDACO < vx0 || p.y0 > vy1 || p.y0 + TAM_PEDACO < vy0) continue;
      ctx.drawImage(p.tela, p.x0, p.y0, TAM_PEDACO + 0.5, TAM_PEDACO + 0.5);
    }
    this.desenharAgua(ctx, visivel);

    // Marcador de destino (tocar para andar)
    if (this.marcadorDestino) {
      const m = this.marcadorDestino; m.t += 1 / 60;
      const r = 14 + (this.reduzirMovimento ? 0 : Math.sin(m.t * 6) * 3);
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 184, 65, 0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 0.55, r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (this.dica && this.mostrarDica && !this.roteiro) this.desenharDica(ctx);

    // Entidades ordenadas pela profundidade (y da base)
    const lista = [];
    for (const o of this.objetos) {
      if (!visivel(o.x, o.y, 230)) continue;
      if (o.tipo === 'barco') continue;
      lista.push({ y: o.y, d: () => this.desenharObjeto(ctx, o) });
    }
    const b = this.barco;
    if (b && visivel(b.x, b.y)) lista.push({ y: b.y + 14, d: () => this.desenharBarco(ctx) });
    for (const n of this.npcs) if (visivel(n.x, n.y)) lista.push({ y: n.y, d: () => this.desenharNpc(ctx, n) });
    for (const m of this.moradores) if (visivel(m.x, m.y)) lista.push({ y: m.y, d: () => this.desenharMorador(ctx, m) });
    if (this.estadoMundo.partilhaFeita) for (const v of this.vizinhos) if (visivel(v.x, v.y)) lista.push({ y: v.y, d: () => this.desenharVizinho(ctx, v) });
    if (this.pato && visivel(this.pato.x, this.pato.y)) lista.push({ y: this.pato.y - 40, d: () => { ctx.save(); ctx.translate(this.pato.x, this.pato.y); desenharPato(ctx, this.reduzirMovimento ? 0 : this.t, true, this.pato.espelhar); ctx.restore(); } });
    const j = this.jogador;
    if (j.visivel && !j.noBarco) lista.push({ y: j.y, d: () => (this.modoMar ? this.desenharNavegando(ctx) : this.desenharJogador(ctx)) });
    lista.sort((a, b) => a.y - b.y);
    for (const item of lista) item.d();

    // Indicadores sobre quem tem algo a mostrar
    for (const poi of this.mapa.pontos) {
      const est = this.estadoMundo.pendencias[poi.id];
      if (!est || !visivel(poi.x, poi.y)) continue;
      const alto = poi.tipo === 'npc' ? 118 : (poi.tipo === 'historia' ? 112 : 70);
      this.desenharIndicador(ctx, poi.x, poi.y - alto, est, poi.selo);
    }
    for (const p of this.particulas) {
      ctx.globalAlpha = Math.min(1, p.vida);
      ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.6, p.vida * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!this.reduzirMovimento) {
      for (const bb of this.borboletas) {
        const x = bb.cx + Math.sin(this.t * 0.4 + bb.fase) * 90, y = bb.cy + Math.sin(this.t * 0.65 + bb.fase * 2) * 50 - 30;
        if (!visivel(x, y)) continue;
        ctx.save(); ctx.translate(x, y); desenharBorboleta(ctx, this.t + bb.fase, bb.cor); ctx.restore();
      }
    }
  }

  desenharAgua(ctx, visivel) {
    const t = this.reduzirMovimento ? 0 : this.t;
    // Espuma suave na beira da praia
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(244, 251, 248, 0.55)'; ctx.lineWidth = 9;
    ctx.setLineDash([26, 38]); ctx.lineDashOffset = -t * 9;
    ctx.stroke(this.costa);
    ctx.strokeStyle = 'rgba(244, 251, 248, 0.85)'; ctx.lineWidth = 3.5;
    ctx.setLineDash([14, 22, 6, 30]); ctx.lineDashOffset = t * 6;
    ctx.stroke(this.costa);
    // Correnteza do rio
    if (this.rio) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 3;
      ctx.setLineDash([18, 54]); ctx.lineDashOffset = -t * 22;
      ctx.stroke(this.rio);
    }
    ctx.setLineDash([]);
    ctx.restore();
    // Brilhos no mar
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const b of this.brilhos) {
      if (!visivel(b.x, b.y, 20)) continue;
      const a = 0.15 + 0.35 * Math.max(0, Math.sin(t * 1.3 + b.f));
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.moveTo(b.x - b.l / 2, b.y); ctx.quadraticCurveTo(b.x, b.y - 2.5, b.x + b.l / 2, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  desenharObjeto(ctx, o) {
    const arvore = BALANCAM.has(o.tipo);
    const balanco = arvore && !o.decorativo && !this.reduzirMovimento ? Math.sin(this.t * 0.9 + o.fase) * 0.012 : 0;
    // Se o jogador estiver atrás da copa ou do telhado, o objeto fica translúcido
    const j = this.jogador, e = o.escala || 1;
    const encobre = (arvore || o.tipo === 'casa') && j.y < o.y - 4 && j.y > o.y - (o.tipo === 'casa' ? 250 : 215) * e
      && Math.abs(j.x - o.x - (o.tipo === 'casa' ? 18 : 0)) < (o.tipo === 'casa' ? 130 : 88) * e;
    if (encobre) ctx.globalAlpha = 0.45;
    desenharSprite(ctx, o.tipo, o.variante, o.x, o.y, { balanco, escala: e });
    ctx.globalAlpha = 1;
    if (o.tipo === 'placa' && this.estadoMundo.placasFeitas) escreverPlaca(ctx, o.x, o.y, o.palavra);
    if (o.tipo === 'placa-direcao') escreverPlaca(ctx, o.x, o.y, o.texto, true);
    if (o.tipo === 'toalha-cesta') { /* reservado */ }
  }

  desenharBarco(ctx) {
    const b = this.barco, j = this.jogador;
    desenharSprite(ctx, 'barco', 0, b.x, b.y);
    if (j.noBarco && this.aparencia) {
      ctx.save();
      ctx.beginPath(); ctx.rect(b.x - 60, b.y - 140, 120, 128); ctx.clip();
      ctx.translate(j.x, j.y);
      desenharPersonagem(ctx, this.aparencia, { vista: 'costas', t: this.t, piscar: false });
      ctx.restore();
    }
  }

  // No mapa do mar: a criança navega sentada no barco
  desenharNavegando(ctx) {
    const j = this.jogador;
    if (!this.aparencia) return;
    if (Math.abs(j.vx) > 8) this.proaEsquerda = j.vx < 0;
    const balanco = this.reduzirMovimento ? 0 : Math.sin(this.t * 1.8) * 1.5;
    ctx.save();
    ctx.translate(j.x, j.y + balanco);
    if (this.proaEsquerda) ctx.scale(-1, 1);
    // rastro na água
    if (Math.hypot(j.vx, j.vy) > 20 && !this.reduzirMovimento) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(-62 - k * 18, 6 + k * 4); ctx.lineTo(-74 - k * 18, 12 + k * 6); ctx.stroke(); }
    }
    desenharSprite(ctx, 'barco', 0, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(-60, -140, 120, 128); ctx.clip();
    ctx.translate(-6, -4);
    desenharPersonagem(ctx, this.aparencia, { vista: 'lado', espelhar: false, t: this.t, piscar: j.piscar });
    ctx.restore();
    ctx.restore();
  }

  sombraPes(ctx, x, y, escala = 1, alturaPulo = 0) {
    const k = 1 - Math.min(0.5, alturaPulo / 60);
    ctx.fillStyle = 'rgba(40, 52, 36, 0.26)';
    ctx.beginPath(); ctx.ellipse(x + 2, y + 1, 15 * escala * k, 5.5 * escala * k, 0, 0, Math.PI * 2); ctx.fill();
  }

  desenharJogador(ctx) {
    const j = this.jogador;
    if (!this.aparencia) return;
    const progresso = j.acao ? j.tAcao / j.durAcao : 0;
    this.sombraPes(ctx, j.x, j.y);
    ctx.save(); ctx.translate(j.x, j.y);
    desenharPersonagem(ctx, this.aparencia, { vista: j.vista, espelhar: j.espelhar, fase: j.fase, andando: j.andando, t: this.reduzirMovimento ? 0 : this.t, acao: j.acao, progressoAcao: progresso, piscar: j.piscar });
    ctx.restore();
  }

  desenharNpc(ctx, n) {
    this.sombraPes(ctx, n.x, n.y, 1.1);
    ctx.save(); ctx.translate(n.x, n.y);
    desenharPersonagem(ctx, n.ap, { vista: n.vista, espelhar: n.espelhar, t: this.reduzirMovimento ? 0 : n.t, acao: n.acao, progressoAcao: n.acao ? n.tAcao / n.durAcao : 0, piscar: n.piscar });
    ctx.restore();
  }

  desenharMorador(ctx, m) {
    this.sombraPes(ctx, m.x, m.y, m.ap.proporcao === 'adulto' ? 1.1 : 1);
    ctx.save(); ctx.translate(m.x, m.y);
    desenharPersonagem(ctx, m.ap, { vista: m.vista, espelhar: m.espelhar, fase: m.fase, andando: m.andando, t: this.reduzirMovimento ? 0 : m.t, piscar: m.piscar });
    ctx.restore();
  }

  desenharVizinho(ctx, v) {
    this.sombraPes(ctx, v.x, v.y, v.ap.proporcao === 'adulto' ? 1.1 : 1);
    ctx.save(); ctx.translate(v.x, v.y);
    desenharPersonagem(ctx, v.ap, { vista: v.vista || 'frente', espelhar: v.espelhar, t: this.reduzirMovimento ? 0 : v.t, piscar: v.piscar });
    ctx.restore();
  }

  // Balãozinho discreto: "…" (há algo a fazer) ou coração (já feito)
  desenharIndicador(ctx, x, y, estado, selo) {
    const bob = this.reduzirMovimento ? 0 : Math.sin(this.t * 2.5) * 3;
    y += bob;
    ctx.save();
    ctx.fillStyle = 'rgba(40,52,36,0.18)';
    ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.ellipse(x, y, 17, 14, 0, 0, Math.PI * 2); ctx.moveTo(x - 5, y + 11); ctx.lineTo(x - 1, y + 20); ctx.lineTo(x + 5, y + 11); ctx.fill();
    if (estado === 'pendente') {
      ctx.fillStyle = selo === 'biblia' ? '#8e4b5a' : '#4f9d69';
      for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(x + dx, y, 2.8, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.fillStyle = '#ef8a6f';
      ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.bezierCurveTo(x - 11, y - 1, x - 6, y - 10, x, y - 4); ctx.bezierCurveTo(x + 6, y - 10, x + 11, y - 1, x, y + 6); ctx.fill();
    }
    ctx.restore();
  }

  desenharDica(ctx) {
    const j = this.jogador, d = this.dica;
    const dx = d.x - j.x, dy = d.y - j.y, dist = Math.hypot(dx, dy);
    if (dist < 140) return;
    const a = Math.atan2(dy, dx);
    const pulso = this.reduzirMovimento ? 0 : (Math.sin(this.t * 3) + 1) * 4;
    ctx.save();
    ctx.translate(j.x + Math.cos(a) * (46 + pulso), j.y + Math.sin(a) * (24 + pulso * 0.5));
    ctx.rotate(a); ctx.scale(1, 0.6);
    ctx.fillStyle = 'rgba(245, 184, 65, 0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-6, -15); ctx.lineTo(-1, -5); ctx.lineTo(-16, -5); ctx.lineTo(-16, 5); ctx.lineTo(-1, 5); ctx.lineTo(-6, 15); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
