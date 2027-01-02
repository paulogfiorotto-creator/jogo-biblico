// Missões dinâmicas: a criança leva o próprio boneco para ajudar, proteger e enfrentar desafios.
// Cada missão é uma lista de passos (dados.passos). Nada aqui tem pressa: só a escolha "o que você faz?" vale a única chance.
import { el, esperar, suavizar } from '../util.js';
import { comSom, falaDe, tremer } from './comum.js';
import { arte, prepararArte } from './figuras.js';
import { montarPalco } from './cartoes.js';
import { qualidade } from '../cena.js';
import { desenharSprite } from '../arte/objetos.js';
import * as A from '../arte/missoes-arte.js';

const alturaDe = quem => { const g = A.GENTE[quem] || {}; return (g.adulto ? 166 : 132) * (g.e || 1); };
const sinal = v => (v < 0 ? -1 : 1);

class Missao {
  constructor(ctx) {
    this.ctx = ctx; this.d = ctx.dados; this.t = 0; this.antes = 0; this.ritmo = ctx.reduzir ? 3.5 : 1;
    A.definirHeroi(ctx.aparencia || {});
    this.atores = new Map(); this.coisas = new Map(); this.movimentos = []; this.alvos = new Set();
    this.h = { id: 'heroi', quem: 'heroi', x: 80, y: 0, dir: 1, ...this.d.heroi };
    this.atores.set('heroi', this.h);
    for (const g of this.d.gente || []) this.atores.set(g.id || g.quem, { y: 0, dir: -1, ...g, id: g.id || g.quem });
    (this.d.coisas || []).forEach((k, i) => this.coisas.set(k.id || `coisa${i}`, { y: 0, ...k }));
    this.larg = this.d.larg || 480;
    this.luz = .1; this.luzAlvo = .1; this.lanterna = null; this.corte = { x: 0, topo: 0 };
    montarPalco(ctx, 'mec-missao');
    this.tela = el('canvas', { 'aria-hidden': 'true' });
    this.camadaAlvos = el('div', { class: 'missao-alvos' });
    this.cena = el('div', { class: 'missao-cena' }, [this.tela, this.camadaAlvos]);
    this.acoes = el('div', { class: 'missao-acoes' });
    ctx.palcoEl.append(this.cena, this.acoes);
    this.c = this.tela.getContext('2d');
    this.medir(true);
    this.quadro = this.quadro.bind(this);
    requestAnimationFrame(this.quadro);
  }

  // ---------- Câmera e desenho ----------
  medir(primeira = false) {
    const r = this.cena.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, qualidade.dpr || 2));
    if (!r.width || !r.height) return;
    const L = Math.round(r.width * dpr), Al = Math.round(r.height * dpr);
    if (L !== this.tela.width || Al !== this.tela.height) { this.tela.width = L; this.tela.height = Al; }
    this.dpr = dpr; this.s = Math.min(r.width / 480, r.height / 300); this.vw = r.width / this.s; this.vh = r.height / this.s;
    if (primeira) { const a = this.corteAlvo(); this.corte = a; }
  }
  corteAlvo() {
    const d = this.foco === undefined ? 0 : this.foco - this.h.x, meio = Math.abs(d) <= this.vw * .72 ? this.h.x + d / 2 : this.foco - sinal(d) * (this.vw / 2 - 64);   // o que se toca fica sempre à vista
    const x = this.vw >= this.larg ? (this.larg - this.vw) / 2 : Math.max(0, Math.min(this.larg - this.vw, meio - this.vw / 2));
    const normal = -this.vh * (this.vh > this.vw * 1.05 ? .68 : .76);
    if (this.olhar !== undefined) return { x, topo: Math.min(normal, this.olhar - this.vh * .42) };   // mostra primeiro o que está no alto
    return { x, topo: Math.min(normal, this.h.y < -40 ? this.h.y - 250 + Math.max(0, 300 - this.vh) : normal) };
  }
  naTela(x, y) { return { x: (x - this.corte.x) * this.s, y: (y - this.corte.topo) * this.s }; }
  noMundo(px, py) { const r = this.cena.getBoundingClientRect(); return { x: (px - r.left) / this.s + this.corte.x, y: (py - r.top) / this.s + this.corte.topo }; }

  quadro(agora) {
    if (!this.tela.isConnected) return;
    const dt = Math.min(.05, (agora - (this.antes || agora)) / 1000); this.antes = agora; this.t += dt;
    for (const m of [...this.movimentos]) m(dt);
    const l = this.lanterna;
    if (l && l.segue) {
      // a luz vai com a criança e alcança também quem ela precisa encontrar agora, mesmo do outro lado da cena
      const k = Math.min(1, dt * 5), longe = this.foco == null ? 0 : this.foco - this.h.x, d = Math.abs(longe);
      l.x += (this.h.x + (d > 120 ? longe * .45 : 30 * (this.h.dir || 1)) - l.x) * k; l.y += (this.h.y - 62 - l.y) * k; l.r += (Math.max(l.segue, d * 1.25) - l.r) * k;
    }
    this.medir();
    const a = this.corteAlvo(), k = 1 - Math.pow(this.ctx.reduzir ? .0001 : .03, dt);
    this.corte.x += (a.x - this.corte.x) * k; this.corte.topo += (a.topo - this.corte.topo) * k;
    this.luz += (this.luzAlvo - this.luz) * Math.min(1, dt * 2.5);
    this.pintar();
    for (const al of this.alvos) al.posicionar();
    requestAnimationFrame(this.quadro);
  }

  /** Cenário. Com a câmera parada ele fica guardado numa tela à parte e é refeito 20 vezes por segundo: folhas e nuvens
   *  continuam se mexendo, os bonecos ficam lisos e um aparelho simples trabalha bem menos. */
  cenario(c, f, v, e) {
    const g = this.guardado ||= { tela: document.createElement('canvas'), x: NaN, topo: NaN, em: -1 }, { width, height } = this.tela, { x, topo } = this.corte;
    const mesmoTamanho = g.tela.width === width && g.tela.height === height;
    if (!mesmoTamanho || !(Math.abs(g.x - x) + Math.abs(g.topo - topo) < .03)) {      // câmera andando: pinta direto
      if (!mesmoTamanho) { g.tela.width = width; g.tela.height = height; }
      Object.assign(g, { x, topo, em: -1 }); A.cenario(c, f, v);
      return;
    }
    if (this.t - g.em > .05) {
      const q = g.tela.getContext('2d'); q.setTransform(e, 0, 0, e, -g.x * e, -g.topo * e); q.lineJoin = 'round'; q.lineCap = 'round';
      A.cenario(q, f, v); g.em = this.t;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(g.tela, 0, 0); c.setTransform(e, 0, 0, e, -x * e, -topo * e);
  }

  pintar() {
    const c = this.c, t = this.t, e = this.s * this.dpr, f = this.d.fundo || { tipo: 'praca' };
    const v = { x0: this.corte.x - 2, x1: this.corte.x + this.vw + 2, topo: this.corte.topo - 2, base: this.corte.topo + this.vh + 2, t };
    c.setTransform(e, 0, 0, e, -this.corte.x * e, -this.corte.topo * e);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const evitar = []; for (const k of this.coisas.values()) { if (k.k === 'arvore') evitar.push([k.x - 210, k.x + 90]); if (k.k === 'porta') evitar.push([k.x - 260, k.x + 200]); if (k.k === 'vao') evitar.push([k.a - 90, k.b + 30]); }
    this.cenario(c, f, { ...v, evitar }, e);
    const fim = [];
    for (const k of this.coisas.values()) if (!k.some && !k.naFrente) this.coisa(c, k, v, fim);
    const gente = [...this.atores.values()].filter(a => !a.some).sort((a, b) => (a.plano || 0) - (b.plano || 0) || (a.y < -20 || b.y < -20 ? 0 : a.y - b.y));
    for (const a of gente) this.ator(c, a);
    fim.forEach(x => x());
    for (const k of this.coisas.values()) if (!k.some && k.naFrente) this.coisa(c, k, v, fim);
    A.clima(c, f, { ...v, luz: this.lanterna });
    for (const a of gente) {
      if (a.balao) A.balao(c, a.x - sinal(a.dir || 1) * 6, a.y - alturaDe(a.quem) - 6, a.balao, { lado: -(a.dir || 1), tam: 44 });
      if (a.coracoes > t) A.coracoes(c, a.x, a.y - alturaDe(a.quem) + 8, t);
    }
    // lanterna do bem, no canto: acende um pouco a cada passo bom
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const tl = Math.max(1, Math.min(1.5, this.s * 1.35)); A.lanternaDoBem(c, 34 * tl, 22 * tl, tl, this.luz, t);
  }
  ator(c, a) { if (a.giro) { c.save(); c.translate(a.x, a.y); c.rotate(a.giro); c.translate(-a.x, -a.y); A.pessoa(c, a, this.t); c.restore(); } else A.pessoa(c, a, this.t); }
  coisa(c, k, v, fim) {
    const t = this.t;
    switch (k.k) {
      case 'arvore': A.arvoreAlta(c, k.x, k.n, { t, vento: k.vento || 0, secos: k.secos || [], soltos: k.soltos || [] }); A.escada(c, k.x - 26, 14, 118); break;
      case 'vao': A.vao(c, k.a, k.b, v.base, t, k.tipo, k.n, k.balanco || 0, k.faltam || []); break;
      case 'banco': A.banco(c, k.x, k.l || 190); break;
      case 'mesa': A.mesa(c, k.x, k.l || 150); break;
      case 'porta': A.porta(c, k.x, k.aberta || 0, { placa: k.placa, cor: k.cor }); break;
      case 'cama': fim.push(A.cama(c, k.x)); break;
      case 'ganso': A.ganso(c, k.x, t, { dir: k.dir || -1, bravo: k.bravo ?? 1, andando: k.andando || 0 }); break;
      case 'bicho': A.bicho(c, k.fig, k.x, t, { tam: k.tam || 70, dir: k.dir || 1, pulo: k.pulo || 0, triste: k.triste }); break;
      case 'sprite': desenharSprite(c, k.fig, k.v || 0, k.x, k.y, { escala: k.e || 1 }); break;
      default: if (k.sombra !== false && k.y > -60) { c.fillStyle = 'rgba(40,52,36,.16)'; c.beginPath(); c.ellipse(k.x, k.y + (k.tam || 46) * .42, (k.tam || 46) * .36, 4, 0, 0, 7); c.fill(); } A.figura(c, k.fig, k.x, k.y, k.tam || 46, k.giro || 0);
    }
  }

  // ---------- Movimentos ----------
  /** f(0…1) durante `ms`. */
  passar(ms, f) {
    return new Promise(res => { let p = 0; const m = dt => { p = Math.min(1, p + dt * 1000 * this.ritmo / ms); f(p); if (p >= 1) { this.movimentos.splice(this.movimentos.indexOf(m), 1); res(); } }; this.movimentos.push(m); });
  }
  pausa(ms) { return this.passar(ms, () => {}); }
  async andar(a, x, { vel = 165 } = {}) {
    const de = a.x, d = Math.abs(x - de);
    if (d < 2) return;
    a.dir = sinal(x - de); a.vista = 'lado'; a.andando = 1; if (['agachar', 'sentar', 'sentarChao', 'triste', 'firme', 'saudar'].includes(a.acao)) a.acao = null;
    let andado = 0;
    await this.passar(d / vel * 1000, p => { const nx = de + (x - de) * p; a.fase = (a.fase || 0) + Math.abs(nx - a.x) * .085; andado += Math.abs(nx - a.x); a.x = nx; if (a.ativoItem) a.ativoItem(); });
    a.andando = 0;
  }
  async pular(a, x, y, alto = 46) {
    const dx = a.x, dy = a.y; a.acao = 'pular'; a.dir = Math.abs(x - dx) > 3 ? sinal(x - dx) : a.dir; a.semSombra = true;
    this.ctx.efeito('pulo');
    await this.passar(560, p => { a.prog = .2 + p * .64; a.x = dx + (x - dx) * p; a.y = dy + (y - dy) * p - Math.sin(p * Math.PI) * alto; });
    a.acao = null; a.prog = 0; a.y = y; a.semSombra = false;
  }
  /** Um adulto que vai junto, alguns passos atrás, até o fim da missão. */
  acompanhar(g, dist = 82) {
    let lado = sinal(g.x - this.h.x), virada = this.h.x;
    this.movimentos.push(dt => {
      const h = this.h; if ((h.x - virada) * lado < 0) virada = h.x; else if ((h.x - virada) * lado > 56) { lado = -lado; virada = h.x; }   // se a criança volta, ele passa para trás dela
      const x = h.x + lado * dist, falta = x - g.x;
      if (Math.abs(falta) > (g.andando ? 4 : 26)) { g.andando = 1; g.vista = 'lado'; g.dir = sinal(falta); g.fase = (g.fase || 0) + dt * 12; g.x += sinal(falta) * Math.min(Math.abs(falta), 190 * this.ritmo * dt); } else { g.andando = 0; g.dir = sinal(this.h.x - g.x); }
    });
  }
  async gesto(a, acao, ms = 700) { const antes = a.acao; a.acao = acao; await this.passar(ms, v => { a.prog = v; }); if (a.acao === acao) a.acao = antes === acao ? null : antes || null; }

  // ---------- Toques ----------
  /** Lugar que pode ser tocado. Devolve { no, tirar, posicionar }. */
  alvo({ x, y, r = 46, nome = 'aqui', classe = '', de = null, aoTocar }) {
    const no = el('button', { class: `missao-alvo ${classe}`, 'aria-label': nome }, [el('i'), el('span', { class: 'missao-mao' })]);
    no.lastChild.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-mao"/></svg>';
    const al = {
      no, x, y,
      posicionar: () => { const o = de ? de() : al, p = this.naTela(o.x, o.y), d = Math.max(68, r * 2 * this.s); no.style.width = no.style.height = `${d}px`; no.style.transform = `translate(${p.x - d / 2}px, ${p.y - d / 2}px)`; },
      tirar: () => { no.remove(); this.alvos.delete(al); },
    };
    no.addEventListener('click', () => aoTocar(al));
    this.camadaAlvos.append(no); this.alvos.add(al); al.posicionar();
    return al;
  }
  toque(op) { return new Promise(res => { const al = this.alvo({ ...op, aoTocar: () => { al.tirar(); this.ctx.efeito('toque'); res(); } }); }); }
  /** Botão grande com figura, embaixo da cena. */
  botao(fig, nome, aoTocar) {
    const b = el('button', { class: 'missao-botao', 'aria-label': nome, onclick: () => aoTocar(b) }, [arte({ t: 'fig', k: fig })]);
    this.acoes.className = 'missao-acoes solto'; this.acoes.replaceChildren(b);
    return b;
  }
  /** Opções ao lado (deitado) ou embaixo (em pé) da cena; as peças encolhem só o necessário para caber. */
  abrirOpcoes(caixa) {
    this.ctx.palcoEl.classList.add('com-opcoes'); this.acoes.className = `missao-acoes opcoes ${caixa.children.length > 2 ? 'largas' : ''}`; this.acoes.replaceChildren(caixa);
    const no = this.acoes, ajustar = () => { if (!no.isConnected || !no.classList.contains('opcoes')) return; for (let k = 1; k > .45; k -= .05) { no.style.setProperty('--u', `${this.ctx.palco.escala * k}px`); if (no.scrollHeight <= no.clientHeight + 1 && no.scrollWidth <= no.clientWidth + 1) return; } };
    this.ajustar = ajustar; requestAnimationFrame(ajustar); ajustar();
    if (!this.ouvindoTela) { this.ouvindoTela = true; this.ctx.aoRedimensionar(() => this.ajustar()); }
  }
  limparAcoes() { this.acoes.className = 'missao-acoes'; this.acoes.replaceChildren(); this.ctx.palcoEl.classList.remove('com-opcoes'); }
  achar(id) { return this.atores.get(id) || this.coisas.get(id); }
  centro(id) { const a = this.achar(id); return this.atores.has(id) ? { x: a.x, y: a.y - (a.deitado ? 30 : ['sentarChao', 'agachar'].includes(a.acao) ? 52 : alturaDe(a.quem) * .5) } : a.k === 'vao' ? { x: a.a, y: -20 } : { x: a.x, y: a.meio ?? (['bicho', 'ganso'].includes(a.k) ? -38 : a.k === 'porta' ? -76 : a.y) }; }
  falar(texto) { return texto ? this.ctx.falarSemGuardar(texto) : Promise.resolve(); }
  dizer(p) { return p.fala ? this.ctx.instrucao(p.fala, { seguir: p.seguir || null }) : Promise.resolve(); }

  async rodar() {
    const { ctx, d } = this, total = d.passos.length;
    await ctx.instrucao(ctx.n.instrucao);
    for (let i = 0; i < total; i++) {
      if (ctx.fechado() || !this.tela.isConnected) return;
      const p = d.passos[i];
      ctx.palcoEl.dataset.passo = p.t; ctx.palcoEl.dataset.indice = i;
      if (await PASSOS[p.t](this, p) === 'errou') return new Promise(() => {});   // o motor mostra a resposta e segue
      this.foco = undefined; this.limparAcoes();
      if (p.t !== 'cena' || i === total - 1) this.luzAlvo = Math.min(.9, .1 + .8 * (i + 1) / total);
    }
    delete ctx.palcoEl.dataset.passo;
    this.luzAlvo = 1;
    Object.assign(this.h, { vista: 'frente', acao: this.h.item || this.h.y < -4 ? this.h.acao : 'celebrar', humor: 'feliz', coracoes: this.t + 60 });
    if (this.h.acao === 'celebrar') this.passar(1700, p => { this.h.prog = p; }).then(() => { this.h.acao = null; });
    await ctx.acertou();
    await esperar(ctx.reduzir ? 200 : 900);
  }
}

// ---------- Passos ----------
const PASSOS = {
  /** Andar até alguém, alguma coisa ou um ponto. */
  async ir(m, p) {
    const h = m.h, c = p.alvo ? m.centro(p.alvo) : { x: p.x, y: -16 };
    const x = p.x ?? c.x + (h.x < c.x ? -1 : 1) * (p.dist ?? 74);
    m.foco = c.x; m.dizer(p);
    await m.toque({ ...c, r: 50, nome: p.nome || 'ir até lá' });
    await m.andar(h, x);
    if (p.alvo && Math.abs(c.x - h.x) > 4) h.dir = sinal(c.x - h.x);
    if (p.fica) h.acao = p.fica;
  },

  /** Tocar em alguém ou em algo: cumprimentar, entregar, pegar, abrir, ajudar a levantar… */
  async tocar(m, p) {
    const h = m.h, a = m.achar(p.alvo), c = m.centro(p.alvo), pessoa = m.atores.has(p.alvo);
    m.foco = c.x; m.dizer(p);
    await m.toque({ ...c, r: pessoa ? 54 : 48, nome: p.nome || 'tocar' });
    if (p.longe !== true && Math.abs(c.x - h.x) > (p.dist || 78) + 6) await m.andar(h, c.x + sinal(h.x - c.x) * (p.dist || 74));
    if (!p.parado && Math.abs(c.x - h.x) > 4) { h.dir = sinal(c.x - h.x); h.vista = 'lado'; if (pessoa && !a.fixo && a.acao !== 'sentarChao' && !a.deitado) { if (a.vista !== 'frente') a.dir = -h.dir; } }
    if (p.recebe) { a.acao = 'oferecer'; await m.pausa(380); a.item = null; a.acao = null; h.item = p.recebe; h.acao = p.recebe === 'sacolas' ? 'carregar' : 'oferecer'; m.ctx.efeito('encaixe'); if (!p.reage) { a.humor = 'feliz'; a.coracoes = m.t + 2.2; } }
    if (p.pega) { await m.gesto(h, 'oferecer', 420); const o = m.achar(p.pega); o.some = true; h.item = p.segura || o.fig; h.acao = 'oferecer'; m.ctx.efeito('encaixe'); }
    if (p.diz) h.balao = p.diz;
    if (p.faz) h.acao = p.faz;
    if (p.falaAcao) await m.falar(p.falaAcao);
    if (p.faz || p.diz) await m.pausa(p.falaAcao ? 500 : 900);
    if (p.da) { h.item = null; h.acao = null; if (p.da !== 'nada') { a.item = p.da; a.acao = 'oferecer'; } m.ctx.efeito('encaixe'); }
    if (p.muda) for (const [id, campos] of Object.entries(p.muda)) { const o = m.achar(id), antes = { ...o }; await m.passar(420, k => { for (const [q, v] of Object.entries(campos)) o[q] = typeof v === 'number' ? (antes[q] || 0) + (v - (antes[q] || 0)) * suavizar(k) : v; }); }
    if (p.reage) { Object.assign(a, { lagrima: false }, p.reage); if (p.reage.humor === 'feliz') a.coracoes = m.t + 2.2; }
    if (p.faz || p.diz || p.reage || p.recebe) await m.pausa(700);
    h.balao = null; if (p.faz && !p.fica) h.acao = null;
  },

  /** Subir na árvore, galho por galho, com um adulto segurando a escada. */
  async subir(m, p) {
    const h = m.h, k = m.achar(p.arvore || 'arvore'), secos = k.secos || [], levado = p.deixa ? h.item : null; if (levado) h.item = null;
    m.foco = k.x;
    if (Math.abs(h.x - k.x) > 30) await m.andar(h, k.x - 24);
    const alto = p.objeto && m.achar(p.objeto);
    m.dizer(p);
    if (alto && alto.y - 40 < m.corteAlvo().topo) { m.olhar = alto.y; await m.pausa(1500 * m.ritmo); m.olhar = undefined; }
    Object.assign(h, { vista: 'costas', acao: 'subir', semSombra: true, plano: 2 });
    for (let i = 0; i < k.n; i++) {
      if (secos.includes(i)) continue;
      const g = A.galhoDaArvore(k.x, i), proximoSeco = secos.includes(i - 1) ? i - 1 : secos.includes(i + 1) ? i + 1 : -1;
      let quebrado = null;
      if (proximoSeco >= 0 && !(k.soltos || []).includes(proximoSeco)) {   // galho seco: avisa e cai sozinho, sem ninguém nele
        const s = A.galhoDaArvore(k.x, proximoSeco);
        quebrado = m.alvo({ x: s.x + s.lado * 26, y: s.y, r: 34, nome: 'galho seco', classe: 'discreto', aoTocar: async al => { al.tirar(); m.ctx.efeito('tentar'); k.soltos = [...(k.soltos || []), proximoSeco]; m.falar(p.falaSeco); } });
      }
      await m.toque({ x: g.x + g.lado * 8, y: g.y, r: 36, nome: 'subir neste galho' });
      if (quebrado) quebrado.tirar();
      const dx = h.x, dy = h.y, nx = k.x + g.lado * 15, ny = g.y + 104, pr = h.prog || 0;
      await m.passar(520, v => { const s = suavizar(v); h.x = dx + (nx - dx) * s; h.y = dy + (ny - dy) * s; h.prog = pr + v; });
      if ((p.vento || []).includes(i)) {
        k.vento = 1; m.ctx.instrucao(p.falaVento);
        await new Promise(res => { const b = m.botao(p.figVento || 'forca_muita', 'segurar firme', async () => { b.disabled = true; b.classList.add('apertado'); h.humor = 'respirando'; await m.pausa(1700); res(); }); });
        m.limparAcoes(); k.vento = 0; h.humor = null; m.ctx.instrucao(p.falaPassou || p.fala);
      }
    }
    if (p.objeto) {
      const o = m.achar(p.objeto);
      await m.toque({ x: o.x, y: o.y, r: 42, nome: 'pegar' });
      m.ctx.efeito('encaixe');
      if (levado) m.coisas.set('deixado', { k: 'fig', fig: levado, x: o.x, y: o.y - 20, tam: 34, sombra: false }); else { o.some = true; h.item = null; k.levado = o; }
      await m.pausa(350);
    }
    const dy = h.y, dx = h.x;
    await m.passar(1500, v => { h.y = dy * (1 - suavizar(v)); h.x = dx + (k.x - 46 - dx) * suavizar(v); h.prog = v * 4; });
    Object.assign(h, { y: 0, vista: 'lado', dir: 1, acao: null, semSombra: false, plano: 0 });
    if (k.levado) { h.item = k.levado.fig; h.acao = 'oferecer'; }
  },

  /** Atravessar o riacho pelas pedras ou a ponte de tábuas. */
  async travessia(m, p) {
    const h = m.h, k = m.achar(p.vao || 'vao'), faltam = k.faltam || [];
    m.foco = k.b; m.dizer(p);
    if (Math.abs(h.x - (k.a - 34)) > 6) await m.andar(h, k.a - 34);
    const lugar = i => A.apoio(k.a, k.b, k.n, i, k.tipo, m.t, k.balanco || 0);
    let onde = -1, seguindo = true;
    const acompanhar = () => { if (onde >= 0 && !h.pulando) { const q = lugar(onde); h.y = q.y + 2; } };
    const balancar = () => { acompanhar(); }; m.movimentos.push(balancar);
    for (let i = 0; i < k.n; i++) {
      if (faltam.includes(i)) continue;
      m.foco = lugar(Math.min(k.n - 1, i + 1)).x;
      await m.toque({ de: () => { const q = lugar(i); return { x: q.x, y: q.y - 2 }; }, r: 34, nome: k.tipo === 'pedras' ? 'pular na pedra' : 'pisar na tábua' });
      h.pulando = true; const q = lugar(i); await m.pular(h, q.x, q.y + 2, faltam.includes(i - 1) ? 66 : 40); h.pulando = false; onde = i;
      if ((p.balanca || []).includes(i)) {
        k.balanco = 1; h.acao = 'firme'; h.humor = 'medo'; m.ctx.instrucao(p.falaBalanca);
        await new Promise(res => { const b = m.botao('balao', 'respirar', async () => { b.disabled = true; b.classList.add('apertado'); h.humor = 'respirando'; await m.passar(1700, v => { k.balanco = 1 - v; }); res(); }); });
        m.limparAcoes(); k.balanco = 0; h.acao = null; h.humor = 'contente'; m.ctx.instrucao(p.falaPassou || p.fala);
      }
    }
    await m.toque({ x: k.b + 44, y: -14, r: 42, nome: 'chegar do outro lado' });
    h.pulando = true; m.movimentos.splice(m.movimentos.indexOf(balancar), 1); await m.pular(h, k.b + 44, 0); h.pulando = false; h.humor = null; seguindo = false;
    return seguindo ? null : undefined;
  },

  /** Procurar no escuro: o dedo leva a luz; quem está escondido aparece quando a luz chega perto. */
  async lanterna(m, p) {
    const h = m.h, k = m.achar(p.achar), r = p.raio || 150, meio = m.centro(p.achar);
    h.item = 'lanterna-acesa'; h.acao = 'oferecer'; m.lanterna = { x: h.x + 46, y: -52, r };
    m.dizer(p);
    const querer = { x: m.lanterna.x, y: m.lanterna.y }; let dedo = false, achado = false;
    const levar = ev => { const q = m.noMundo(ev.clientX, ev.clientY); querer.x = Math.max(20, Math.min(m.larg - 20, q.x)); querer.y = Math.max(-190, Math.min(10, q.y)); };
    const tela = m.cena;
    const baixar = ev => { dedo = true; levar(ev); }, mover = ev => { if (dedo) levar(ev); }, soltar = () => { dedo = false; };
    tela.addEventListener('pointerdown', baixar); tela.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar);
    const seguir = dt => {
      const v = 1 - Math.pow(.02, dt * m.ritmo); m.lanterna.x += (querer.x - m.lanterna.x) * v; m.lanterna.y += (querer.y - m.lanterna.y) * v;
      const falta = m.lanterna.x - 46 - h.x; m.foco = m.lanterna.x;
      if (Math.abs(falta) > 64) { h.dir = sinal(falta); h.vista = 'lado'; h.andando = 1; h.fase = (h.fase || 0) + dt * 14; h.x += sinal(falta) * 150 * m.ritmo * dt; } else h.andando = 0;
    };
    m.movimentos.push(seguir); if (p.acompanha) m.acompanhar(m.achar(p.acompanha));
    await new Promise(res => {
      const al = m.alvo({ ...meio, r: 44, nome: 'encontrei', classe: 'no-escuro', aoTocar: () => { if (!achado) return; al.tirar(); res(); } });
      const ver = () => { const perto = Math.hypot(m.lanterna.x - meio.x, m.lanterna.y - meio.y) < r * .5; if (perto !== achado) { achado = perto; al.no.classList.toggle('no-escuro', !perto); if (perto && !k.visto) { k.visto = true; m.ctx.efeito('brilho'); } } };
      m.movimentos.push(ver); m.ver = ver;
    });
    m.movimentos.splice(m.movimentos.indexOf(m.ver), 1); m.movimentos.splice(m.movimentos.indexOf(seguir), 1);
    tela.removeEventListener('pointerdown', baixar); tela.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar);
    k.triste = false; h.andando = 0; m.ctx.efeito('encaixe');
    await m.andar(h, meio.x + sinal(h.x - meio.x) * 70); h.dir = sinal(meio.x - h.x);
    const r0 = m.lanterna.r; await m.passar(700, v => { m.lanterna.r = r0 + 230 * v; m.lanterna.x += (meio.x - m.lanterna.x) * .2; }); m.lanterna.segue = r0 + 230;
    if (m.atores.has(p.achar)) Object.assign(k, { humor: 'feliz', lagrima: false, acao: null, coracoes: m.t + 2.5 });
    else if (k.k === 'bicho') m.passar(900, v => { k.pulo = Math.abs(Math.sin(v * Math.PI * 2)) * 16; });
    else { k.some = true; h.item = k.fig; }
  },

  /** Respirar fundo antes de enfrentar o medo. */
  async respirar(m, p) {
    const h = m.h, n = p.vezes || 3; h.vista = 'frente'; h.humor = 'medo'; m.dizer(p);
    const bolas = el('div', { class: 'missao-vezes', 'aria-hidden': 'true' }, Array.from({ length: n }, () => el('i')));
    let feitas = 0;
    await new Promise(res => {
      const b = m.botao('balao', 'respirar fundo', async () => {
        if (b.disabled) return; b.disabled = true; b.classList.add('enchendo'); h.humor = 'respirando'; m.falar(p.falaPuxa);
        await m.passar(1500, v => { b.style.setProperty('--cheio', 1 + .55 * suavizar(v)); h.e = 1 + .05 * suavizar(v); });
        await m.falar(p.falaSolta);
        await m.passar(1300, v => { b.style.setProperty('--cheio', 1.55 - .55 * suavizar(v)); h.e = 1.05 - .05 * suavizar(v); });
        bolas.children[feitas++].className = 'feita'; m.ctx.efeito('brilho'); b.classList.remove('enchendo'); b.disabled = false; h.humor = feitas < n ? 'normal' : 'contente';
        if (feitas === n) res();
      });
      m.acoes.append(bolas);
    });
    h.vista = null;
  },

  /** "O que você faz?": cartões com cena e som. Aqui vale a única chance. */
  async escolher(m, p) {
    const { ctx } = m, falas = ctx.somNasOpcoes ? p.falas : null, pecas = [], cartoes = [];
    let resolvido = false;
    const caixa = el('div', { class: `cartao-opcoes n${p.opcoes.length}` });
    if (p.foco) m.foco = m.centro(p.foco).x;
    return new Promise(res => {
      p.opcoes.forEach((spec, i) => {
        const b = el('button', { class: `cartao tipo-${spec.t}`, 'aria-label': p.falas[i] }, [arte(spec)]);
        cartoes.push(b); pecas.push(comSom(b, p.falas[i], falas && (peca => ctx.ouvirOpcao(falas[i], peca))));
        b.addEventListener('click', async () => {
          if (resolvido) return;
          resolvido = true; caixa.classList.add('resolvido');
          if (i === p.certa) { b.classList.add('certa'); ctx.efeito('encaixe'); if (p.depois) await ctx.falarSemGuardar(p.depois); else await esperar(ctx.reduzir ? 150 : 650); res(); }
          else { b.classList.add('tentou'); tremer(b); cartoes[p.certa].classList.add('destaque'); ctx.erro(null, { certa: p.falas[p.certa] }); res('errou'); }
        });
      });
      caixa.append(...pecas); m.abrirOpcoes(caixa);
      const dica = falas ? ctx.dicaOuvir() : null;
      ctx.instrucao(p.fala, { seguir: () => (resolvido ? [] : [...(falas && ctx.lerOpcoes ? falas.map((f, i) => falaDe(f, pecas[i])) : []), dica ? falaDe(dica, caixa) : null]) });
    });
  },

  /** Recolher o que caiu no chão e pôr no cesto, contando em voz alta. */
  async recolher(m, p) {
    const h = m.h, cesto = m.centro(p.para); m.dizer(p);
    let feitos = 0, fila = Promise.resolve();
    await new Promise(res => {
      p.itens.forEach(([fig, x, y], i) => {
        const id = `item${i}`; m.coisas.set(id, { k: 'fig', fig, x, y, tam: p.tam || 40, naFrente: y > 0 });
        m.alvo({ x, y, r: 32, nome: 'pegar', aoTocar: al => {
          al.tirar(); m.ctx.efeito('toque');
          fila = fila.then(async () => {
            const o = m.achar(id); m.foco = x; await m.andar(h, x + sinal(h.x - x) * 34, { vel: 260 });
            h.acao = 'agachar'; await m.pausa(190); h.acao = null;
            const dx = o.x, dy = o.y; await m.passar(430, v => { o.x = dx + (cesto.x - dx) * v; o.y = dy + (cesto.y - 22 - dy) * v - Math.sin(v * Math.PI) * 74; });
            o.y = cesto.y - 14 - (feitos % 3) * 5; o.x = cesto.x - 14 + (feitos * 13) % 30; o.tam = (p.tam || 40) * .7; o.sombra = false; o.naFrente = false; feitos++;
            m.ctx.efeito('encaixe'); m.ctx.contar(feitos, p.genero || 'f');
            if (feitos === p.itens.length) res();
          });
        } });
      });
    });
    await m.pausa(500);
  },

  /** Cuidar de alguém com as coisas da bandeja, na ordem certa. */
  async usar(m, p) {
    const { ctx, h } = m, a = m.achar(p.em), c = m.centro(p.em); m.foco = c.x;
    if (Math.abs(c.x - h.x) > (p.dist || 70) + 14) await m.andar(h, c.x + sinal(h.x - c.x) * (p.dist || 70));
    h.dir = sinal(c.x - h.x); h.vista = 'lado'; const pouso = a.acao === 'sentarChao' || a.k === 'bicho' ? 'agachar' : 'oferecer'; h.acao = pouso;
    const caixa = el('div', { class: `cartao-opcoes n${p.itens.length}` }); let proximo = 0, ocupado = false;
    const pecas = [], ordem = p.ordem || p.itens.map((_, i) => i);
    await new Promise(res => {
      ordem.forEach(i => {
        const it = p.itens[i], b = el('button', { class: `cartao tipo-${it.spec ? it.spec.t : 'fig'}`, 'aria-label': it.fala, 'data-ordem': it.efeito ? i : 99 }, [arte(it.spec || { t: 'coisa', k: it.fig })]);
        const peca = comSom(b, it.fala, ctx.somNasOpcoes ? q => ctx.ouvirOpcao(it.fala, q) : null); pecas[i] = peca; caixa.append(peca);
        b.addEventListener('click', async () => {
          if (ocupado) return;
          if (!p.livre && i !== proximo) { tremer(b); ctx.erro(p.dica, { leve: true }); return; }
          ocupado = true; proximo++; b.classList.add('certa'); ctx.efeito('encaixe'); h.item = it.fig;
          await m.pausa(520); Object.assign(a, it.efeito); if (it.efeito.humor === 'feliz') a.coracoes = m.t + 2; ctx.efeito('brilho'); await m.pausa(620); h.item = null; h.acao = pouso; peca.remove(); ocupado = false; m.ajustar();
          if (proximo >= p.itens.filter(x => x.efeito).length) res(); else if (it.depois) ctx.instrucao(it.depois);
        });
      });
      m.abrirOpcoes(caixa);
      ctx.instrucao(p.fala, { seguir: () => (ctx.somNasOpcoes && ctx.lerOpcoes ? ordem.filter(i => pecas[i].isConnected).map(i => falaDe(p.itens[i].fala, pecas[i])) : []) });
    });
    h.acao = null;
  },

  /** Ficar firme, com calma, entre o perigo e quem precisa de proteção. */
  async firme(m, p) {
    const h = m.h, g = m.achar(p.contra), q = m.achar(p.protege), n = p.vezes || 3, d = sinal(g.x - q.x);
    m.foco = g.x; m.dizer(p);
    await m.toque({ x: q.x + d * 62, y: -14, r: 40, nome: 'ficar na frente' });
    await m.andar(h, q.x + d * 58); h.dir = d; h.vista = 'lado'; h.acao = 'firme';
    if (p.falaFirme) m.ctx.instrucao(p.falaFirme);
    for (let i = 0; i < n; i++) {
      await m.toque({ de: () => ({ x: g.x, y: -40 }), r: 48, nome: 'mandar embora com calma' });
      h.acao = 'firme'; const gx = g.x, hx = h.x; g.andando = 1; g.dir = -d;
      await m.passar(620, v => { const s = suavizar(v); g.x = gx + d * 40 * s; h.x = hx + d * 20 * s; h.fase = (h.fase || 0) + .1; g.bravo = Math.max(0, 1 - (i + v) / n); });
      g.andando = 0; await m.pausa(160);
    }
    g.dir = d; g.andando = 1; const gx = g.x; h.acao = null;
    Object.assign(q, { humor: 'feliz', acao: null, lagrima: false, coracoes: m.t + 2.4 });
    await m.passar(1100, v => { g.x = gx + d * 330 * v; }); g.some = true; h.dir = -d;
  },

  /** Andar junto, no passo de quem vai mais devagar. */
  async junto(m, p) {
    const h = m.h, a = m.achar(p.com), n = p.passos || 4, d = sinal(p.ate - a.x), de = a.x, lado = p.lado ?? -d * 52;
    if (Math.abs(a.x + lado - h.x) > 8) await m.andar(h, a.x + lado);
    h.dir = d; h.vista = 'lado'; a.dir = d; a.vista = 'lado'; a.acao = p.acaoDele || null; h.acao = p.acao || 'oferecer'; if (p.item) h.item = p.item; h.plano = 1;
    m.dizer(p); let passo = 0, vindo = false;
    await new Promise(res => {
      const b = m.botao(p.fig || 'tenis', 'dar um passo', async () => {
        if (vindo) { m.ctx.efeito('tentar'); if (p.falaEspere) m.falar(p.falaEspere); return; }
        vindo = true; b.classList.add('esperando'); passo++;
        const x = de + (p.ate - de) * passo / n, ah = m.andar(h, x + lado, { vel: 120 }), vel = p.vel || 62;
        h.acao = p.acao || 'oferecer'; m.foco = x + d * 60;
        await Promise.all([ah, m.andar(a, x, { vel })]); h.dir = d;
        a.acao = p.acaoDele || null; vindo = false; b.classList.remove('esperando'); m.ctx.efeito('encaixe');
        if (passo >= n) res();
      });
    });
    Object.assign(a, { humor: 'feliz', coracoes: m.t + 2 }); h.plano = 0; if (!p.fica) { h.acao = null; if (p.item) h.item = null; }
  },

  /** Esperar a vez: tocar no amigo da frente para ele ir primeiro. */
  async fila(m, p) {
    const h = m.h, lugar = m.achar(p.destino), c = { x: lugar.x, y: lugar.meio ?? -50 }; m.foco = c.x; m.dizer(p);
    const vez = async a => {
      if (p.modo === 'escorregar') {
        const bx = a.x; await m.andar(a, lugar.x - 84); a.semSombra = true; await m.passar(620, v => { a.y = -138 * v; a.x = lugar.x - 84 + 42 * v; a.vista = 'costas'; a.acao = 'subir'; a.prog = v * 2; });
        Object.assign(a, { vista: 'lado', dir: 1, acao: 'mostrar', humor: 'feliz' }); await m.passar(760, v => { const s = v * v; a.x = lugar.x - 42 + 126 * s; a.y = -138 + 138 * s; }); Object.assign(a, { y: 0, acao: null, semSombra: false });
        if (a !== h) await m.andar(a, lugar.x + 130 + (bx % 40)); else await m.andar(h, lugar.x + 110);
      } else { await m.andar(a, c.x - 66); a.acao = 'oferecer'; await m.pausa(420); a.item = p.item; a.humor = 'feliz'; m.ctx.efeito('encaixe'); await m.pausa(420); if (a !== h) await m.andar(a, c.x + 96 + (a.x % 30)); if (a !== h) a.acao = 'oferecer'; }
    };
    const antes = m.alvo({ ...c, r: 46, nome: 'ir antes da vez', classe: 'discreto', aoTocar: () => { m.ctx.efeito('tentar'); m.falar(p.falaCedo); } });
    for (const id of p.amigos) {
      const a = m.achar(id), x = a.x;
      await m.toque({ de: () => ({ x: a.x, y: -alturaDe(a.quem) / 2 }), r: 50, nome: 'dar a vez' });
      h.acao = 'oferecer'; const indo = vez(a); await m.pausa(700); h.acao = null;
      const resto = p.amigos.slice(p.amigos.indexOf(id) + 1).map(k => m.achar(k)); let px = x;
      await Promise.all([indo, ...[...resto, h].map(q => { const alvo = px; px = q.x; return m.andar(q, alvo); })]);
    }
    antes.tirar(); if (p.falaVez) m.ctx.instrucao(p.falaVez);
    await m.toque({ ...c, r: 54, nome: 'minha vez' }); await vez(h);
  },

  /** Pedaço de cena que acontece sozinho. faz: [id, verbo, valor]; '&' no começo do verbo = junto com o próximo. */
  async cena(m, p) {
    const fala = m.dizer(p), juntos = [];
    for (const [id, verbo, valor] of p.faz) {
      const a = m.achar(id), v = verbo.replace('&', '');
      const f = (async () => {
        if (v === 'andar') await m.andar(a, valor, { vel: a.quem && A.GENTE[a.quem].adulto && (a.com || []).length ? 80 : 150 });
        else if (v === 'sentar') { await m.andar(a, valor); Object.assign(a, { vista: 'frente', acao: 'sentar', y: A.alturaSentado(a.quem), fixo: true }); m.ctx.efeito('encaixe'); }
        else if (v === 'levantar') { Object.assign(a, { vista: 'lado', acao: null, y: 0, fixo: false, machucado: a.machucado }); await m.pausa(350); }
        else if (v === 'falar') { a.balao = valor; await m.pausa(1500); a.balao = null; }
        else if (v === 'gesto') await m.gesto(a, valor, 900);
        else if (v === 'espera') await m.pausa(valor);
        else if (v === 'cair') { a.acao = 'surpresa'; a.prog = .5; await m.passar(420, k => { a.giro = .5 * k; }); Object.assign(a, { giro: 0, acao: 'sentarChao', humor: 'triste', machucado: valor || null }); m.ctx.efeito('tentar'); await m.pausa(300); }
        else if (v === 'some') a.some = true; else if (v === 'aparece') a.some = false;
        else if (v === 'feliz') { Object.assign(a, { humor: 'feliz', lagrima: false, acao: valor || null, coracoes: m.t + 2.4 }); await m.passar(valor === 'celebrar' ? 1300 : 700, k => { a.prog = k; }); if (valor === 'celebrar') a.acao = null; }
        else if (v === 'voar') { const dx = a.x, dy = a.y; await m.passar(valor[2] || 900, k => { a.x = dx + (valor[0] - dx) * k; a.y = dy + (valor[1] - dy) * k - Math.sin(k * Math.PI) * (valor[3] ?? 40); a.giro = (valor[4] || 0) * k; }); }
        else if (v === 'muda') { const antes = { ...a }; await m.passar(450, k => { for (const [q, n] of Object.entries(valor)) a[q] = typeof n === 'number' ? (antes[q] || 0) + (n - (antes[q] || 0)) * suavizar(k) : n; }); }
      })();
      if (verbo.startsWith('&')) juntos.push(f); else { await Promise.all([...juntos.splice(0), f]); }
    }
    await Promise.all(juntos); await fala;
  },
};

export async function missao(ctx) {
  await prepararArte();
  await new Missao(ctx).rodar();
}
