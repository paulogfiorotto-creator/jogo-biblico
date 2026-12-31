// Cena da ilha: atualiza o mundo (personagens, câmera, proximidade) e desenha.
import { GradeColisao, caminho2D, pontoNoPoligono, amostrarCurva, listaDePoligonos } from './mundo.js';
import { prepararTerreno, pintarPedaco, TERRENO } from './arte/pintura.js';
import { desenharSprite, fisicaDoObjeto, definirEscalaSprites, escreverPlaca, registrarImagem, CAIXAS } from './arte/objetos.js';
import { ALTOS, animarMarco } from './arte/marcos.js';
import { Brincadeiras, BRINCADEIRAS, poseBalanco } from './brincadeiras.js';
import { desenharPersonagem, desenharPato, desenharBorboleta, PERSONAGENS } from './arte/personagem.js';
import { PALETA as P } from './arte/paleta.js';
import { limitar, criarAleatorio } from './util.js';

const TAM_PEDACO = 600;         // tamanho máximo de cada pedaço do fundo pintado
const VEL_MAX = 165;          // px do mundo por segundo (joystick no máximo)
const VEL_ROTA = 138;         // tocar para andar
// Resolução máxima da tela. principal.js diminui este valor quando o aparelho está lento.
export const qualidade = { dpr: 2, enfeites: true };
const BALANCAM = new Set(['laranjeira', 'mangueira', 'cajueiro', 'arvore', 'ipe', 'iperosa', 'iperoxo', 'bananeira', 'coqueiro']);
const ANIMADOS = new Set(['montanha', 'farol', 'moinho']);   // têm uma parte que se mexe
const FOLHAS = { ipe: ['#ffd84d'], iperosa: ['#ffb9d3', '#f291b9'], iperoxo: ['#cfb1f2', '#ad86de'] };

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
    this.rastro = [];
    this.gaivotas = [0, 1, 2].map(i => ({ f: i * 7.3, y: 0.2 + i * 0.27, v: 46 + i * 9 }));
    for (const p of mapa.pontos) if (p.tipo === 'brincar') { p.raio = BRINCADEIRAS[p.brincadeira].raio; p.selo = 'brincar'; p.titulo = BRINCADEIRAS[p.brincadeira].titulo; }
    this.brincadeiras = new Brincadeiras(this);
  }

  on(evento, fn) { this.ouvintes[evento] = fn; }
  emitir(evento, ...args) { if (this.ouvintes[evento]) this.ouvintes[evento](...args); }

  async preparar(aoProgresso = () => {}) {
    const dpr = Math.min(window.devicePixelRatio || 1, qualidade.dpr);
    const memoria = navigator.deviceMemory || 4;
    this.escalaFundo = memoria <= 2 ? 1 : Math.min(dpr, 1.6);
    definirEscalaSprites(Math.min(2.5, Math.max(1.5, dpr * 1.15)));
    await this.carregarSubstitutos();

    // Objetos: sprites, colisões e sombras derivados do mesmo dado
    this.objetos = [...this.mapa.objetos, ...Brincadeiras.objetosDoMapa(this.mapa)].map((o, i) => {
      const fis = fisicaDoObjeto(o.tipo);
      return {
        ...o, i, variante: o.v || 0,
        colisor: fis.colisor && (fis.colisor.forma === 'circulo'
          ? { forma: 'circulo', x: o.x + fis.colisor.dx, y: o.y + fis.colisor.dy, r: fis.colisor.r }
          : fis.colisor.forma === 'elipse' ? { forma: 'elipse', x: o.x + fis.colisor.dx, y: o.y + fis.colisor.dy, rx: fis.colisor.rx, ry: fis.colisor.ry }
          : { forma: 'retangulo', x: o.x + fis.colisor.dx, y: o.y + fis.colisor.dy, l: fis.colisor.l, a: fis.colisor.a }),
        sombra: fis.sombra && { x: o.x + fis.sombra.dx, y: o.y + fis.sombra.dy, rx: fis.sombra.rx, ry: fis.sombra.ry },
        raioLivre: fis.livre !== undefined ? fis.livre : o.tipo === 'casa' ? 150 : 46,
        fase: (o.x * 0.013 + o.y * 0.007) % 6.28,
      };
    });
    const mata = this.mapa.mata && this.mapa.rio ? this.gerarMata() : [];
    // Árvores longe das áreas caminháveis vão para o fundo pintado (custo zero por quadro)
    const assadas = this.objetos.filter(o => o.assar);
    this.marcosNoFundo = assadas.filter(o => ANIMADOS.has(o.tipo));
    this.objetos = this.objetos.filter(o => !o.assar);
    this.arvoresAssadas = [...mata.filter(a => a.assar), ...assadas.map(o => ({ ...o, escala: o.escala || 1 }))].sort((a, b) => a.y - b.y);
    this.objetos.push(...mata.filter(a => !a.assar));
    const colisores = [...this.objetos, ...(this.modoMar ? [] : assadas)].filter(o => o.colisor && o.tipo !== 'ponte' && !o.decorativo).map(o => o.colisor);
    // NPCs também ocupam espaço
    for (const p of this.mapa.pontos.filter(p => p.tipo === 'npc')) colisores.push({ forma: 'circulo', x: p.x, y: p.y - 4, r: 14 });
    this.grade = new GradeColisao(this.mapa, colisores);
    aoProgresso(0.15);
    this.terreno = prepararTerreno(this.mapa, [...this.objetos, ...assadas.filter(o => !this.modoMar)]);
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
    this.borboletas = this.modoMar ? [] : Array.from({ length: 8 }, (_, i) => ({ cx: rnd.entre(0.2, 0.8) * this.mapa.largura, cy: rnd.entre(0.25, 0.75) * this.mapa.altura, fase: rnd.entre(0, 6), cor: ['#ffffff', '#ffd93d', '#ff9671', '#c9a7ff', '#8fd3ff', '#ff9ec4', '#ffffff', '#ffd93d'][i] }));
    // Marcos e árvores pintados no fundo escondem o mar atrás deles: ali não há onda nem brilho
    const escondido = this.arvoresAssadas.filter(a => !a.tipo.startsWith('mini-')).map(a => { const [ex, ey, l, h] = CAIXAS[a.tipo].map(v => v * a.escala); return [a.x + ex, a.y + ey, a.x + ex + l, a.y + ey + h]; }).concat(this.mapa.escondido || []);
    const atrasDoFundo = (x, y, m = 0) => escondido.some(([x0, y0, x1, y1]) => x > x0 - m && x < x1 + m && y > y0 && y < y1 + m);
    // Brilhos do mar (animados), em três grupos que piscam em tempos diferentes
    this.brilhos = [[], [], []];
    const nBrilhos = this.modoMar ? 900 : 420;
    for (let i = 0; i < nBrilhos; i++) {
      const x = rnd.entre(0, this.mapa.largura), y = rnd.entre(this.mapa.topo || 0, this.mapa.altura);
      if (this.terreno.classe(x, y) === TERRENO.MAR && !atrasDoFundo(x, y)) this.brilhos[i % 3].push([x, y, rnd.entre(3, 7)]);
    }
    // Trechos da praia tapados pelo fundo pintado ou pelo cais não recebem onda
    const cais = this.mapa.cais ? [].concat(this.mapa.cais) : [];
    const tapado = (x, y) => atrasDoFundo(x, y, 26) || cais.some(c => x > c.x - 34 && x < c.x + c.largura + 34 && y > c.y - 70 && y < c.y + c.comprimento + 40);
    // Contorno da praia com a direção "para fora": as ondas andam por ele
    this.praia = listaDePoligonos(this.mapa.costa).map(pol => {
      const pts = amostrarCurva(pol, true, 18), n = pts.length;
      let area = 0; for (let i = 0; i < n; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n]; area += x1 * y2 - x2 * y1; }
      const s = area > 0 ? 1 : -1;
      return pts.map(([x, y], i) => { const [ax, ay] = pts[(i + n - 1) % n], [bx, by] = pts[(i + 1) % n], d = Math.hypot(bx - ax, by - ay) || 1; return [x, y, s * (by - ay) / d, -s * (bx - ax) / d, tapado(x, y)]; });
    });
    this.nuvem = criarNuvem();
    this.nuvens = Array.from({ length: Math.ceil(this.mapa.largura * this.mapa.altura / 1500000) + 1 }, (_, i) => ({ x: rnd.entre(0, this.mapa.largura), y: rnd.entre(0, this.mapa.altura), e: rnd.entre(1.5, 2.6), v: rnd.entre(9, 16), i }));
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
      const tipos = new Set(this.mapa.objetos.map(o => o.tipo));      // só baixa as imagens que este mapa usa
      const comImagem = catalogo.recursos.filter(rec => rec.arquivo && rec.substitui && tipos.has(rec.substitui.split(':')[0]));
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
    // Pedaços do tamanho certo para o mapa: nada de memória gasta além das bordas
    const lp = this.larguraPedaco = Math.ceil(largura / colunas), ap = this.alturaPedaco = Math.ceil((altura - Y0) / linhas);
    const total = colunas * linhas;
    let feitos = 0;
    for (let j = 0; j < linhas; j++) {
      for (let i = 0; i < colunas; i++) {
        const x0 = i * lp, y0 = Y0 + j * ap;
        const tela = document.createElement('canvas');
        tela.width = Math.ceil(lp * this.escalaFundo);
        tela.height = Math.ceil(ap * this.escalaFundo);
        const c = tela.getContext('2d', { alpha: false });
        c.scale(tela.width / lp, tela.height / ap);      // cobre até o último pixel: sem linha escura entre os pedaços
        c.translate(-x0, -y0);
        pintarPedaco(c, this.terreno, x0, y0, lp, ap);
        for (const a of this.arvoresAssadas) {
          const [ex, ey, l, h] = CAIXAS[a.tipo].map(v => v * a.escala);
          if (a.x + ex + l < x0 || a.x + ex > x0 + lp || a.y + ey + h < y0 || a.y + ey > y0 + ap) continue;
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
    this.brincadeiras.atualizar(dt);
    if (this.roteiro) this.atualizarRoteiro(dt);
    else if (!this.brincadeiras.ocupado()) this.moverJogador(dt, entrada);
    this.atualizarEnfeites(dt);

    // Ações curtas (interagir, pular, celebrar)
    if (j.acao && j.acao !== 'balancar') { j.tAcao += dt; if (j.tAcao >= j.durAcao) { j.acao = null; } }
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
        n.acenou = 0;
      } else {
        n.vista = 'frente';
        // de longe, o morador acena para a criança de vez em quando
        n.acenou = (n.acenou || 0) + dt;
        if (n.acenou > 5 && !n.acao && !this.reduzirMovimento && Math.hypot(dx, dy) < 420) { n.acenou = -Math.random() * 5; Object.assign(n, { acao: 'acenar', tAcao: 0, durAcao: 1.8 }); }
      }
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
    let vivas = 0;
    for (const p of this.particulas) {
      p.vida -= dt; if (p.vida <= 0) continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g === undefined ? 30 : p.g) * dt;
      if (p.giro !== undefined) p.giro += dt * 2.2;
      this.particulas[vivas++] = p;
    }
    this.particulas.length = vivas;
  }

  // Pequenos enfeites vivos: poeira nos pés, espuma do barco, folhas caindo e gestos de quem espera
  atualizarEnfeites(dt) {
    const j = this.jogador;
    if (this.modoMar) {
      this.tRastro = (this.tRastro || 0) - dt;
      if (Math.hypot(j.vx, j.vy) > 30 && this.tRastro <= 0) { this.tRastro = 0.09; this.rastro.push({ x: j.x - Math.sign(j.vx || 1) * 50 * Math.min(1, Math.abs(j.vx) / 60), y: j.y + 12, t: 0 }); }
      for (const r of this.rastro) r.t += dt;
      while (this.rastro.length && this.rastro[0].t > 1.5) this.rastro.shift();
    }
    if (this.reduzirMovimento || !qualidade.enfeites) return;
    if (!this.modoMar && j.andando > 0.6 && !this.brincadeiras.ocupado()) {
      this.tPoeira = (this.tPoeira || 0) - dt;
      if (this.tPoeira <= 0) { this.tPoeira = 0.24; const c = this.terreno.classe(j.x, j.y); if (c === TERRENO.CAMINHO || c === TERRENO.AREIA) this.poeira(j.x, j.y + 1, 2); }
    }
    this.tFolha = (this.tFolha || 0.6) - dt;
    if (this.tFolha <= 0 && this.objetos.length) {
      this.tFolha = 0.5;
      const o = this.objetos[Math.floor(Math.random() * this.objetos.length)];
      if (BALANCAM.has(o.tipo) && Math.abs(o.x - this.camera.x) < 700 && Math.abs(o.y - this.camera.y) < 560 && o.tipo !== 'coqueiro' && o.tipo !== 'bananeira') {
        this.particulas.push({ tipo: 'folha', x: o.x + (Math.random() - 0.5) * 120, y: o.y - 90 - Math.random() * 50, vx: 10 + Math.random() * 14, vy: 16, g: 5, vida: 3.6, cor: (FOLHAS[o.tipo] || ['#8fd268', '#5fb055', '#f2b04a'])[Math.floor(Math.random() * (FOLHAS[o.tipo] || [0, 0, 0]).length)], r: 4.4, giro: Math.random() * 6 });
      }
    }
    // parada por um tempo, a criança acena ou dá um pulinho
    if (!this.modoMar && !this.roteiro && !j.acao && !this.brincadeiras.ocupado() && j.parado > 7) { j.parado = -4; j.vista = 'frente'; j.espelhar = false; this.acaoJogador('acenar', 1.9); }
  }

  poeira(x, y, n) {
    if (this.reduzirMovimento) return;
    for (let i = 0; i < n; i++) this.particulas.push({ tipo: 'poeira', x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 46, vy: -8 - Math.random() * 16, g: 0, vida: 0.55, cor: 'rgba(255, 240, 205, .85)', r: 3.4 + Math.random() * 3 });
  }

  moverJogador(dt, entrada) {
    const j = this.jogador;
    const v = entrada.vetor();
    let alvoVx = 0, alvoVy = 0;
    if (v.origem && (v.x || v.y)) {   // dedo parado no meio do direcional não cancela o caminho escolhido
      if (j.rota) this.emitir('rotaCancelada');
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

  acaoJogador(acao, duracao, extra = {}) { Object.assign(this.jogador, { acao, tAcao: 0, durAcao: duracao, alturaPulo: 30, ...extra }); }
  acaoNpc(id, acao, duracao) { const n = this.npcs.find(n => n.id === id); if (n) Object.assign(n, { acao, tAcao: 0, durAcao: duracao }); }

  celebrar() {
    this.acaoJogador('celebrar', 1.6);
    if (this.reduzirMovimento) return;
    const j = this.jogador;
    const cores = ['#ffd93d', '#ffffff', '#ff8fb1', '#8fe08a', '#7cc8ff', '#ff9f5a'];
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particulas.push({ tipo: i % 4 ? 'confete' : 'estrela', x: j.x, y: j.y - 50, vx: Math.cos(a) * 110, vy: Math.sin(a) * 70 - 110, g: 150, vida: 1.5 + Math.random() * 0.7, cor: cores[i % 6], r: 3.4 + Math.random() * 2.4, giro: Math.random() * 6 });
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
    if (this.brincadeiras.ocupado()) return;
    let melhor = null, melhorD = Infinity;
    for (const poi of this.mapa.pontos) {
      if (poi.tipo === 'animal' && !this.pato) continue;
      const px = poi.tipo === 'animal' ? this.pato.x : poi.x;
      const py = poi.tipo === 'animal' ? this.pato.y : poi.y;
      const d = Math.hypot(j.x - px, j.y - py);
      // brincadeira cede a vez para moradores, barcos e atividades que estejam perto
      const peso = poi.tipo === 'brincar' ? d + 34 : d;
      if (d < poi.raio && peso < melhorD) { melhor = poi; melhorD = peso; }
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
    c.zoomFator += (c.zoomAlvo - c.zoomFator) * (1 - Math.exp(-dt * 6)); if (Math.abs(c.zoomAlvo - c.zoomFator) < 0.002) c.zoomFator = c.zoomAlvo;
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
      if (poi.tipo === 'brincar') {
        const lb = poi.brincadeira === 'pescar' ? 84 : 52, ab = poi.brincadeira === 'pescar' ? 46 : BRINCADEIRAS[poi.brincadeira].alto - 24;
        if (Math.abs(x - px) < lb && y > py - ab && y < py + (poi.brincadeira === 'pescar' ? 46 : 26)) return { tipo: 'poi', poi, x, y };
        continue;
      }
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

  /** Mapa da mochila: a ilha inteira em miniatura, com o mesmo desenho do chão e dos objetos. */
  desenharMiniatura(c, escala) {
    const Y0 = this.mapa.topo || 0;
    c.save(); c.scale(escala, escala); c.translate(0, -Y0); c.imageSmoothingQuality = 'high';
    for (const p of this.pedacos) c.drawImage(p.tela, p.x0, p.y0, this.larguraPedaco + 1 / escala, this.alturaPedaco + 1 / escala);
    for (const o of [...this.objetos].sort((a, b) => a.y - b.y)) { desenharSprite(c, o.tipo, o.variante, o.x, o.y, { escala: o.escala || 1 }); if (ANIMADOS.has(o.tipo)) animarMarco(c, o, 0.6, desenharSprite, false); }
    c.restore();
  }

  // ---------- Desenho ----------
  redimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, qualidade.dpr);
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
    this.matrizMundo = ctx.getTransform();
    // Zoom parado há alguns quadros: usa as figuras já prontas no tamanho da tela
    this.quadrosParados = s === this.escalaAnterior ? (this.quadrosParados || 0) + 1 : 0;
    this.escalaAnterior = s;
    this.escalaParada = this.quadrosParados > 12 ? s : 0;
    const vx0 = this.camera.x - L / 2 / z, vy0 = this.camera.y - A / 2 / z, vx1 = vx0 + L / z, vy1 = vy0 + A / z;
    const visivel = (x, y, m = 120) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m * 2;

    // Fundo pintado
    ctx.imageSmoothingEnabled = true;
    for (const p of this.pedacos) {
      if (p.x0 > vx1 || p.x0 + this.larguraPedaco < vx0 || p.y0 > vy1 || p.y0 + this.alturaPedaco < vy0) continue;
      ctx.drawImage(p.tela, p.x0, p.y0, this.larguraPedaco + 0.5, this.alturaPedaco + 0.5);
    }
    const tMarco = this.reduzirMovimento ? 0.6 : this.t;
    for (const o of this.marcosNoFundo) if (visivel(o.x, o.y, 300)) animarMarco(ctx, o, tMarco, desenharSprite, qualidade.enfeites);
    this.desenharAgua(ctx, vx0, vy0, vx1, vy1);
    this.brincadeiras.desenharChao(ctx, visivel);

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
      if (!visivel(o.x, o.y, 240)) continue;
      if (o.tipo === 'barco') continue;
      lista.push({ y: o.y, d: () => this.desenharObjeto(ctx, o) });
    }
    this.brincadeiras.entidades(lista, visivel);
    const b = this.barco;
    if (b && visivel(b.x, b.y)) lista.push({ y: b.y + 14, d: () => this.desenharBarco(ctx) });
    for (const n of this.npcs) if (visivel(n.x, n.y)) lista.push({ y: n.y, d: () => this.desenharNpc(ctx, n) });
    for (const m of this.moradores) if (visivel(m.x, m.y)) lista.push({ y: m.y, d: () => this.desenharMorador(ctx, m) });
    if (this.estadoMundo.partilhaFeita) for (const v of this.vizinhos) if (visivel(v.x, v.y)) lista.push({ y: v.y, d: () => this.desenharVizinho(ctx, v) });
    if (this.pato && visivel(this.pato.x, this.pato.y)) lista.push({ y: this.pato.y - 40, d: () => { ctx.save(); ctx.translate(this.pato.x, this.pato.y); desenharPato(ctx, this.reduzirMovimento ? 0 : this.t, true, this.pato.espelhar); ctx.restore(); } });
    const j = this.jogador;
    if (j.visivel && !j.noBarco) lista.push({ y: j.y, d: () => (this.modoMar ? this.desenharNavegando(ctx) : this.desenharJogador(ctx)) });
    lista.sort((a, b) => a.y - b.y);
    for (const item of lista) item.d(ctx);
    this.brincadeiras.desenharPorCima(ctx);

    // Indicadores sobre quem tem algo a mostrar
    for (const poi of this.mapa.pontos) {
      const est = this.estadoMundo.pendencias[poi.id];
      if (!est || !visivel(poi.x, poi.y)) continue;
      const alto = poi.tipo === 'npc' ? 118 : (poi.tipo === 'historia' ? 112 : 70);
      this.desenharIndicador(ctx, poi.x, poi.y - alto, est, poi.selo);
    }
    for (const p of this.particulas) desenharParticula(ctx, p);
    ctx.globalAlpha = 1;
    if (!this.reduzirMovimento) {
      for (const bb of this.borboletas) {
        const x = bb.cx + Math.sin(this.t * 0.4 + bb.fase) * 90, y = bb.cy + Math.sin(this.t * 0.65 + bb.fase * 2) * 50 - 30;
        if (!visivel(x, y)) continue;
        ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); desenharBorboleta(ctx, this.t + bb.fase, bb.cor); ctx.restore();
      }
      if (qualidade.enfeites) this.desenharCeu(ctx, vx0, vy0, vx1, vy1);
    }
  }

  // Sombras de nuvem passando devagar e gaivotas voando
  desenharCeu(ctx, vx0, vy0, vx1, vy1) {
    const W = this.mapa.largura + 900;
    ctx.globalAlpha = 0.13;
    for (const n of this.nuvens) {
      const l = 256 * n.e, a = 150 * n.e, x = ((n.x + this.t * n.v) % W) - 600;
      if (x > vx1 || x + l < vx0 || n.y > vy1 || n.y + a < vy0) continue;
      ctx.drawImage(this.nuvem, x, n.y, l, a);
    }
    ctx.globalAlpha = 1;
    for (const g of this.gaivotas) {
      const volta = this.mapa.largura + 1200, x = ((this.t * g.v + g.f * 260) % volta) - 600, y = (this.mapa.topo || 0) + this.mapa.altura * g.y + Math.sin(this.t * 0.5 + g.f) * 60;
      if (x < vx0 - 60 || x > vx1 + 60 || y < vy0 - 60 || y > vy1 + 160) continue;
      ctx.fillStyle = 'rgba(20, 60, 60, .16)'; ctx.beginPath(); ctx.ellipse(x + 30, y + 130, 20, 5, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(x, y); desenharGaivota(ctx, this.t * 5 + g.f); ctx.restore();
    }
  }

  desenharAgua(ctx, vx0, vy0, vx1, vy1) {
    const t = this.reduzirMovimento ? 0 : this.t;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Ondas que vêm do mar e quebram na areia: só os trechos visíveis são desenhados
    const m = 60;
    for (const pts of this.praia) {
      const n = pts.length;
      for (let w = 0; w < 3; w++) {
        const f = (t * 0.13 + w / 3) % 1, longe = 58 * (1 - f) + 3;
        const fino = new Path2D(), cheio = new Path2D();   // a onda afina nas pontas, em vez de acabar cortada
        let desenhando = false, grosso = false;
        for (let i = 0; i <= n; i++) {
          const [x, y, nx, ny, semOnda] = pts[i % n];
          const forca = Math.sin(i * 0.31 + w * 2.1 + Math.floor(t * 0.13 + w / 3) * 1.7);
          if (forca > 0.45 || semOnda || x < vx0 - m || x > vx1 + m || y < vy0 - m || y > vy1 + m) { desenhando = grosso = false; continue; }
          const d = longe + Math.sin(i * 0.83 + t * 0.9 + w) * 4.5;
          const px = x + nx * d, py = y + ny * d;
          if (desenhando) fino.lineTo(px, py); else { fino.moveTo(px, py); desenhando = true; }
          if (forca > 0) grosso = false; else if (grosso) cheio.lineTo(px, py); else { cheio.moveTo(px, py); grosso = true; }
        }
        const alfa = Math.sin(f * Math.PI);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(alfa * 0.4).toFixed(3)})`; ctx.lineWidth = 1.6 + f * 2; ctx.stroke(fino);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(alfa * 0.55).toFixed(3)})`; ctx.lineWidth = 2 + f * 4.4; ctx.stroke(cheio);
      }
    }
    // Correnteza do rio
    if (this.rio) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.lineWidth = 3;
      ctx.setLineDash([18, 54]); ctx.lineDashOffset = -t * 22; ctx.stroke(this.rio); ctx.setLineDash([]);
    }
    // Brilhos no mar
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    this.brilhos.forEach((grupo, g) => {
      ctx.globalAlpha = 0.12 + 0.5 * Math.max(0, Math.sin(t * 1.3 + g * 2.1));
      ctx.beginPath();
      for (const [x, y, l] of grupo) { if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue; ctx.moveTo(x - l, y); ctx.lineTo(x + l, y); }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    // Espuma que o barco deixa para trás
    for (const r of this.rastro) {
      const k = r.t / 1.5; ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 * (1 - k)).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(r.x, r.y - k * 5, 8 + k * 15, 3.4 + k * 5, 0, 0, 7); ctx.ellipse(r.x, r.y + 5 + k * 7, 6 + k * 12, 3 + k * 4, 0, 0, 7); ctx.fill();
    }
  }

  desenharObjeto(ctx, o) {
    const arvore = BALANCAM.has(o.tipo);
    const balanco = arvore && !o.decorativo && !this.reduzirMovimento ? Math.sin(this.t * 0.9 + o.fase) * 0.012 : 0;
    // Se o jogador estiver atrás da copa ou do telhado, o objeto fica translúcido
    const j = this.jogador, e = o.escala || 1;
    const [meia, alto] = ALTOS[o.tipo] || (arvore ? [96, 235] : [0, 0]);
    const encobre = meia && !this.modoMar && j.y < o.y - 4 && j.y > o.y - alto * e && Math.abs(j.x - o.x - (o.tipo === 'casa' ? 18 : 0)) < meia * e;
    if (encobre) ctx.globalAlpha = 0.45;
    desenharSprite(ctx, o.tipo, o.variante, o.x, o.y, { balanco, escala: e, tela: this.escalaParada });
    if (ANIMADOS.has(o.tipo)) animarMarco(ctx, o, this.reduzirMovimento ? 0.6 : this.t, desenharSprite, qualidade.enfeites);
    ctx.globalAlpha = 1;
    if (o.tipo === 'placa' && this.estadoMundo.placasFeitas) escreverPlaca(ctx, o.x, o.y, o.palavra);
    if (o.tipo === 'placa-direcao') escreverPlaca(ctx, o.x, o.y, o.texto, true);
    if (o.tipo === 'toalha-cesta') { /* reservado */ }
  }

  desenharBarco(ctx) {
    const b = this.barco, j = this.jogador;
    desenharSprite(ctx, 'barco-tras', 0, b.x, b.y);
    if (j.noBarco && this.aparencia) {
      ctx.save(); ctx.translate(j.x, b.y + 5);
      desenharPersonagem(ctx, this.aparencia, { vista: 'frente', t: this.t, acao: 'acenar', progressoAcao: (this.t * 0.45) % 1, semPernas: true });
      ctx.restore();
    }
    desenharSprite(ctx, 'barco-frente', 0, b.x, b.y);
  }

  // No mapa do mar: a criança navega sentada no barco (rema quando anda, pesca quando quer)
  desenharNavegando(ctx) {
    const j = this.jogador;
    if (!this.aparencia) return;
    if (Math.abs(j.vx) > 8) this.proaEsquerda = j.vx < 0;
    const parado = this.reduzirMovimento, vel = Math.hypot(j.vx, j.vy), pesca = this.brincadeiras.poseNoBarco();
    this.remada = (this.remada || 0) + (vel > 20 ? 0.09 : 0);
    const rema = Math.sin(this.remada);
    ctx.save();
    ctx.translate(j.x, j.y + (parado ? 0 : Math.sin(this.t * 1.8) * 1.8));
    if (this.proaEsquerda) ctx.scale(-1, 1);
    if (!parado) ctx.rotate(Math.sin(this.t * 1.5) * 0.018 - Math.min(0.05, vel / 4000));
    desenharSprite(ctx, 'barco-tras', 0, 0, 0);
    ctx.save(); ctx.translate(-8, 5);
    desenharPersonagem(ctx, this.aparencia, { vista: 'lado', t: parado ? 0 : this.t, piscar: j.piscar, ...(pesca || { acao: vel > 20 ? 'remar' : 'sentado', progressoAcao: rema }) });
    ctx.restore();
    desenharSprite(ctx, 'barco-frente', 0, 0, 0);
    if (!pesca) {
      const px = 24 + (vel > 20 ? rema * 15 : 14), py = vel > 20 ? 20 + Math.cos(this.remada) * 4 : 8;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#7e4a28'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(5, -26); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = '#e0a766'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(5, -26.5); ctx.lineTo(px, py - 0.5); ctx.stroke();
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(py + 26, px - 5)); ctx.fillStyle = '#ffd257'; ctx.strokeStyle = '#b9812c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(-5, -5, 20, 10, 5); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  sombraPes(ctx, x, y, escala = 1, alturaPulo = 0) {
    const k = 1 - Math.min(0.5, alturaPulo / 90);
    ctx.fillStyle = `rgba(20, 60, 50, ${0.3 * k})`;
    ctx.beginPath(); ctx.ellipse(x + 2, y + 1, 17 * escala * k, 6 * escala * k, 0, 0, Math.PI * 2); ctx.fill();
  }

  desenharJogador(ctx) {
    const j = this.jogador;
    if (!this.aparencia) return;
    if (j.acao === 'balancar') {   // sentada no balanço: acompanha o assento
      const { dy, e } = poseBalanco(j.tAcao);
      this.sombraPes(ctx, j.x, j.y, 0.9);
      ctx.save(); ctx.translate(j.x, j.y - 14 + dy); ctx.scale(e, e);
      desenharPersonagem(ctx, this.aparencia, { vista: 'frente', t: this.t, acao: 'balancar', progressoAcao: j.tAcao, piscar: j.piscar });
      ctx.restore(); return;
    }
    const progresso = j.acao ? j.tAcao / j.durAcao : 0, altura = j.acao === 'pular' ? Math.sin(limitar((progresso - 0.18) / 0.68, 0, 1) * Math.PI) * j.alturaPulo : 0;
    this.sombraPes(ctx, j.x, j.y, 1, altura);
    ctx.save(); ctx.translate(j.x, j.y);
    desenharPersonagem(ctx, this.aparencia, { vista: j.vista, espelhar: j.espelhar, fase: j.fase, andando: j.andando, t: this.reduzirMovimento ? 0 : this.t, acao: j.acao, progressoAcao: progresso, piscar: j.piscar, alturaPulo: j.alturaPulo });
    ctx.restore();
  }

  /** Moradores são guardados numa figura e repintados ~20 vezes por segundo (o jogo segue a 60):
      desenhar cada um do zero, a cada quadro, era o que mais pesava nas ilhas cheias. */
  pintarMorador(ctx, dono, pose) {
    const s = this.zoom * (this.dpr || 1), f = dono.figura || (dono.figura = { tela: document.createElement('canvas'), ate: 0, s: 0, vez: 0 });
    const L = 112, A = 158, BASE = 142, chave = `${pose.vista}${pose.espelhar ? 1 : 0}${pose.acao || ''}${pose.piscar ? 1 : 0}`;
    const mudouTamanho = Math.abs(f.s - s) > 0.02;
    if (mudouTamanho) { f.s = s; f.tela.width = Math.ceil(L * s); f.tela.height = Math.ceil(A * s); }
    if (mudouTamanho || f.chave !== chave || this.t >= f.ate) {
      f.chave = chave; f.ate = this.t + 0.045;
      const c = f.tela.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, f.tela.width, f.tela.height);
      c.setTransform(s, 0, 0, s, L / 2 * s, BASE * s);
      desenharPersonagem(c, dono.ap, pose);
    }
    ctx.drawImage(f.tela, dono.x - L / 2, dono.y - BASE, f.tela.width / s, f.tela.height / s);
  }

  desenharNpc(ctx, n) {
    this.sombraPes(ctx, n.x, n.y, 1.1);
    this.pintarMorador(ctx, n, { vista: n.vista, espelhar: n.espelhar, t: this.reduzirMovimento ? 0 : n.t, acao: n.acao, progressoAcao: n.acao ? n.tAcao / n.durAcao : 0, piscar: n.piscar });
  }

  desenharMorador(ctx, m) {
    this.sombraPes(ctx, m.x, m.y, m.ap.proporcao === 'adulto' ? 1.1 : 1);
    this.pintarMorador(ctx, m, { vista: m.vista, espelhar: m.espelhar, fase: m.fase, andando: m.andando, t: this.reduzirMovimento ? 0 : m.t, piscar: m.piscar });
  }

  desenharVizinho(ctx, v) {
    this.sombraPes(ctx, v.x, v.y, v.ap.proporcao === 'adulto' ? 1.1 : 1);
    this.pintarMorador(ctx, v, { vista: v.vista || 'frente', espelhar: v.espelhar, t: this.reduzirMovimento ? 0 : v.t, piscar: v.piscar });
  }

  // Balão sobre quem tem algo a mostrar: "!" (há uma atividade) ou coração (já feito)
  desenharIndicador(ctx, x, y, estado, selo) {
    const t = this.reduzirMovimento ? 0 : this.t, pulo = Math.abs(Math.sin(t * 2.6)) * 7;
    y -= estado === 'pendente' ? pulo : Math.sin(t * 2) * 2;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    const biblia = selo === 'biblia', cor = estado !== 'pendente' ? '#ffffff' : biblia ? '#a55a78' : '#ffc93c';
    const balao = () => { ctx.beginPath(); ctx.arc(0, 0, 18, Math.PI * 0.68, Math.PI * 0.32); ctx.quadraticCurveTo(5, 19, 0, 27); ctx.quadraticCurveTo(-5, 19, -10.6, 14.6); ctx.closePath(); };
    ctx.fillStyle = 'rgba(20, 50, 40, .22)'; ctx.save(); ctx.translate(2, 4); balao(); ctx.fill(); ctx.restore();
    ctx.fillStyle = cor; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; balao(); ctx.stroke(); ctx.fill();
    if (estado !== 'pendente') {
      ctx.fillStyle = '#ff6f7d'; ctx.beginPath(); ctx.moveTo(0, 9); ctx.bezierCurveTo(-16, -1, -9, -13, 0, -5); ctx.bezierCurveTo(9, -13, 16, -1, 0, 9); ctx.fill();
    } else if (biblia) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-6, -10, -12, -7); ctx.lineTo(-12, 6); ctx.quadraticCurveTo(-6, 3, 0, 7); ctx.quadraticCurveTo(6, 3, 12, 6); ctx.lineTo(12, -7); ctx.quadraticCurveTo(6, -10, 0, -6); ctx.fill();
      ctx.strokeStyle = cor; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 7); ctx.stroke();
    } else {
      ctx.fillStyle = '#8a4b12'; ctx.beginPath(); ctx.roundRect(-3.2, -11, 6.4, 14, 3.2); ctx.fill(); ctx.beginPath(); ctx.arc(0, 8, 3.5, 0, 7); ctx.fill();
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

// Sombra macia de nuvem (pintada uma vez)
function criarNuvem() {
  const tela = document.createElement('canvas'); tela.width = 128; tela.height = 75;
  const c = tela.getContext('2d');
  for (const [x, y, r] of [[38, 42, 30], [66, 32, 30], [92, 44, 28], [60, 48, 26]]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(14, 50, 70, .8)'); g.addColorStop(0.55, 'rgba(14, 50, 70, .55)'); g.addColorStop(1, 'rgba(14, 50, 70, 0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 75);
  }
  return tela;
}

function desenharGaivota(ctx, f) {
  const a = Math.sin(f) * 9;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [cor, l] of [['rgba(60, 90, 110, .55)', 6.4], ['#ffffff', 4.4]]) { ctx.strokeStyle = cor; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(-22, -6 - a); ctx.quadraticCurveTo(-10, -9 - a * 0.4, 0, 0); ctx.quadraticCurveTo(10, -9 - a * 0.4, 22, -6 - a); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(2, 1, 9, 4.4, 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(16, 2); ctx.lineTo(10, 3.6); ctx.fill();
}

function desenharParticula(ctx, p) {
  ctx.globalAlpha = Math.min(1, p.vida * (p.tipo === 'poeira' ? 1.8 : 1.6)); ctx.fillStyle = p.cor;
  if (p.tipo === 'folha' || p.tipo === 'confete' || p.tipo === 'estrela') {
    ctx.save(); ctx.translate(p.x + (p.tipo === 'folha' ? Math.sin(p.giro * 1.4) * 9 : 0), p.y); ctx.rotate(Math.sin(p.giro) * 1.4);
    ctx.beginPath();
    if (p.tipo === 'folha') { ctx.moveTo(-p.r * 1.5, 0); ctx.quadraticCurveTo(0, -p.r, p.r * 1.5, 0); ctx.quadraticCurveTo(0, p.r, -p.r * 1.5, 0); }
    else if (p.tipo === 'confete') ctx.rect(-p.r, -p.r * 0.55 * Math.abs(Math.cos(p.giro * 2)), p.r * 2, p.r * 1.1 * Math.abs(Math.cos(p.giro * 2)) + 0.6);
    else for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, d = i % 2 ? p.r * 0.7 : p.r * 1.7; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
    ctx.fill(); ctx.restore();
  } else {
    const r = p.tipo === 'poeira' ? p.r * (1.7 - p.vida) : p.r;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
