// Brincadeiras do boneco no mundo: pular o tronco, colher amoras, pular na poça,
// balançar, chutar a bola e pescar no mar. Não ensinam conteúdo: são pausas curtas.
// O limite (3 vezes, somando todas, até a próxima atividade) é controlado por principal.js.
import { desenharSprite, desenharBola, desenharAmora, desenharPeixe } from './arte/objetos.js';
import { limitar } from './util.js';
import { PEIXES_POR_LUGAR } from './estado.js';

export const BRINCADEIRAS = {
  galho: { titulo: 'Tronco caído', botao: 'Pular!', raio: 92, alto: 84 },
  amoras: { titulo: 'Pé de amora', botao: 'Colher', raio: 96, alto: 110 },
  poca: { titulo: 'Poça d’água', botao: 'Pular na poça!', raio: 86, alto: 60 },
  balanco: { titulo: 'Balanço', botao: 'Balançar', raio: 92, alto: 130 },
  bola: { titulo: 'Bola', botao: 'Chutar!', raio: 74, alto: 54 },
  pescar: { titulo: 'Peixes!', botao: 'Pescar', raio: 150, alto: 96 },
};

const AMORAS = [[-26, -38], [8, -30], [30, -46]];
const suave = v => v * v * (3 - 2 * v);
const trecho = (v, a, b) => limitar((v - a) / (b - a), 0, 1);

export class Brincadeiras {
  constructor(cena) {
    this.cena = cena;
    this.pontos = cena.mapa.pontos.filter(p => p.tipo === 'brincar');
    this.atual = null;
    this.colhidas = 0;                       // amoras já na cestinha
    this.aneis = [];                         // ondas redondas na água
    for (const p of this.pontos) {
      if (p.brincadeira === 'bola') this.bola = { poi: p, casa: p.x, x: p.x, y: p.y, z: 0, vx: 0, vy: 0, vz: 0, giro: 0.3 };
      // quantos peixes o lugar ainda tem hoje: principal.js preenche `restam` (ver js/estado.js)
      if (p.brincadeira === 'pescar') p.restam = PEIXES_POR_LUGAR, p.peixes = Array.from({ length: PEIXES_POR_LUGAR }, (_, i) => ({ a: i * 1.6 + p.x, r: 34 + (i % 3) * 17, v: 0.5 + (i % 2) * 0.22, tipo: (Math.round(p.x / 10) + i) % 5 }));
    }
  }

  /** Objetos do mapa que cada brincadeira precisa (com colisão e sombra próprias). */
  static objetosDoMapa(mapa) {
    const tipos = { galho: 'galho', amoras: 'amoreira' };
    return mapa.pontos.filter(p => p.tipo === 'brincar' && tipos[p.brincadeira]).map(p => ({ tipo: tipos[p.brincadeira], x: p.x, y: p.y }));
  }

  ocupado() { return !!this.atual; }
  renovar() { this.colhidas = 0; }

  comecar(poi, opcoes = {}) {
    const j = this.cena.jogador;
    this.cena.pararJogador();
    j.acao = null;
    const a = { poi, tipo: poi.brincadeira, t: 0, fase: 'ir', de: [j.x, j.y], ...opcoes };
    if (a.tipo === 'galho') {
      a.lado = j.x < poi.x ? 1 : -1;
      a.inicio = [poi.x - 50 * a.lado, poi.y - 14]; a.fim = [poi.x + 56 * a.lado, poi.y - 14];
    } else if (a.tipo === 'amoras') { a.lado = -1; a.inicio = [poi.x + 58, poi.y + 14]; }
    else if (a.tipo === 'poca') { a.lado = j.x < poi.x ? 1 : -1; a.inicio = [poi.x - 60 * a.lado, poi.y]; a.fim = [poi.x, poi.y + 2]; }
    else if (a.tipo === 'balanco') { a.lado = 1; a.inicio = [poi.x - 24, poi.y + 16]; }
    else if (a.tipo === 'bola') {
      // chuta para o lado que tiver mais espaço livre
      const g = this.cena.grade, b = this.bola, livre = s => { let d = 0; while (d < 260 && g.corpoLivre(b.x + s * (d + 10), b.y, 9)) d += 10; return d; };
      // longe do lugar dela, a bola volta (não vai se perder no canto da ilha)
      const preferido = Math.abs(b.x - b.casa) > 130 ? Math.sign(b.casa - b.x) : j.x <= b.x ? 1 : -1;
      a.lado = livre(preferido) > 120 ? preferido : (livre(1) >= livre(-1) ? 1 : -1);
      a.inicio = [b.x - 22 * a.lado, b.y - 1];
    } else if (a.tipo === 'pescar') { a.lado = poi.x >= j.x ? 1 : -1; a.fase = 'lancar'; a.boia = [j.x + a.lado * 118, j.y + 16]; a.peixe = poi.peixes[Math.max(0, poi.restam - 1)].tipo; a.espera = 1.6 + Math.random() * 1.6; this.cena.proaEsquerda = a.lado < 0; this.emitir('som', 'carretilha'); }
    if (a.inicio) a.tempoIr = limitar(Math.hypot(a.inicio[0] - j.x, a.inicio[1] - j.y) / 170, 0.05, 1);
    this.atual = a;
  }

  emitir(tipo, valor) { this.cena.emitir('brincadeira', tipo, valor, this.atual); }

  /** O botão grande, durante a pescaria, vira "Puxar!". Sem limite de tempo. */
  puxar() { const a = this.atual; if (a && a.fase === 'fisgou') { a.fase = 'puxar'; a.t = 0; this.emitir('som', 'carretilha'); return true; } return false; }

  concluir() { const a = this.atual; this.encerrar(); this.cena.emitir('brincadeira', 'fim', a.resultado, a); }

  /** Interrompe sem contar como brincadeira feita (troca de jogador, defeito inesperado). */
  encerrar() {
    if (!this.atual) return;
    const j = this.cena.jogador;
    this.atual = null; j.acao = null; j.andando = 0;
    // nunca deixa o boneco dentro de um tronco, arbusto ou pedra
    if (!this.cena.grade.corpoLivre(j.x, j.y)) { const l = this.cena.grade.pontoLivreProximo(j.x, j.y); if (l) { j.x = l[0]; j.y = l[1]; } }
  }

  // ---------- Atualização ----------
  atualizar(dt) {
    for (const an of this.aneis) an.t += dt;
    this.aneis = this.aneis.filter(an => an.t < 1.4);
    if (this.bola) this.rolarBola(dt);
    const a = this.atual;
    if (!a) return;
    a.t += dt;
    if (a.t > 12 && a.fase !== 'fisgou') { this.concluir(); return; }   // segurança: só a espera pelo "Puxar!" não tem limite
    if (a.fase === 'ir') return this.irAteOInicio(a, dt);
    this[`fazer_${a.tipo}`](a, dt);
  }

  // Anda até a posição de começar
  irAteOInicio(a, dt) {
    const j = this.cena.jogador, k = Math.min(1, a.t / a.tempoIr);
    const [x0, y0] = a.de, [x1, y1] = a.inicio, dx = x1 - x0;
    j.x = x0 + dx * k; j.y = y0 + (y1 - y0) * k;
    j.fase += dt * 170 * 0.16; j.andando = 1;
    if (Math.abs(dx) > 6) { j.vista = 'lado'; j.espelhar = dx < 0; }
    if (k >= 1) {
      a.fase = 'fazer'; a.t = 0; j.andando = 0; j.fase = 0;
      j.vista = a.tipo === 'balanco' ? 'frente' : 'lado'; j.espelhar = a.lado < 0;
      if (a.tipo === 'galho') { this.cena.acaoJogador('pular', 0.92, { alturaPulo: 58 }); this.emitir('som', 'pulo'); }
      if (a.tipo === 'poca') { this.cena.acaoJogador('pular', 0.78, { alturaPulo: 40 }); this.emitir('som', 'pulo'); }
      if (a.tipo === 'amoras') this.cena.acaoJogador('colher', 1.5);
      if (a.tipo === 'bola') this.cena.acaoJogador('chutar', 0.7);
      this.emitir('comecou');
    }
  }

  fazer_galho(a) {
    const j = this.cena.jogador, k = trecho(a.t, 0.16, 0.8);
    j.x = a.inicio[0] + (a.fim[0] - a.inicio[0]) * k; j.y = a.inicio[1];
    if (k >= 1 && !a.pousou) { a.pousou = true; this.cena.poeira(j.x, j.y, 10); this.emitir('som', 'pouso'); }
    if (a.t > 0.95) {
      if (!a.vibrou) { a.vibrou = true; j.x = (this.cena.grade.pontoLivreProximo(a.fim[0], a.fim[1], 90) || a.inicio)[0]; j.vista = 'frente'; this.cena.acaoJogador('celebrar', 1); }
      if (a.t > 1.95) this.concluir();
    }
  }

  fazer_amoras(a) {
    if (!a.pegou && a.t > 0.62) {
      a.pegou = true; a.indice = this.colhidas % AMORAS.length; a.voo = 0;
      this.emitir('som', 'colher');
      for (let i = 0; i < 5; i++) this.cena.particulas.push({ tipo: 'folha', x: a.poi.x + AMORAS[a.indice][0], y: a.poi.y + AMORAS[a.indice][1], vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 30, vida: 1, cor: ['#6cb85a', '#a9dc72'][i % 2], r: 4, giro: Math.random() * 6 });
    }
    if (a.pegou && !a.guardou) {
      a.voo = trecho(a.t, 0.62, 1.32);
      if (a.voo >= 1) { a.guardou = true; this.colhidas++; this.emitir('som', 'pop'); this.emitir('contar', this.colhidas); }
    }
    if (a.t > 1.7) this.concluir();
  }

  fazer_poca(a) {
    const j = this.cena.jogador, k = trecho(a.t, 0.14, 0.67);
    j.x = a.inicio[0] + (a.fim[0] - a.inicio[0]) * k; j.y = a.inicio[1] + (a.fim[1] - a.inicio[1]) * k;
    if (k >= 1 && !a.caiu) {
      a.caiu = true; this.emitir('som', 'splash'); this.respingar(j.x, j.y, 26, 1.25);
      j.vista = 'frente';
    }
    if (a.t > 0.8 && !a.vibrou) { a.vibrou = true; this.cena.acaoJogador('celebrar', 1.3); }
    if (a.vibrou && !a.dois && a.t > 1.42) { a.dois = true; this.emitir('som', 'splash'); this.respingar(j.x, j.y, 14, 0.9); }
    if (a.t > 2.2) this.concluir();
  }

  fazer_balanco(a) {
    const j = this.cena.jogador, T = 6.2;
    // sobe no assento, quatro idas e voltas que crescem e depois diminuem
    a.amplitude = Math.min(1, a.t / 1.4) * Math.min(1, Math.max(0, (T - a.t) / 1.2));
    a.angulo = Math.sin((a.t - 0.2) * 4) * a.amplitude;
    const volta = Math.floor((a.t - 0.2) * 4 / (Math.PI * 2));
    if (volta !== a.volta && a.t < T - 1) { a.volta = volta; this.emitir('som', 'balanco'); }
    Object.assign(j, { x: a.poi.x - 24, y: a.poi.y + 1, vista: 'frente', espelhar: false, acao: 'balancar', tAcao: a.angulo, durAcao: 1 });
    if (a.t > T) { j.acao = null; const l = this.cena.grade.pontoLivreProximo(a.poi.x - 24, a.poi.y + 24, 120); if (l) { j.x = l[0]; j.y = l[1]; } this.concluir(); }
  }

  fazer_bola(a) {
    const b = this.bola, j = this.cena.jogador;
    if (!a.chutou && a.t > 0.33) {
      a.chutou = true;
      Object.assign(b, { vx: a.lado * 300, vy: (Math.random() - 0.5) * 90, vz: 190 });
      this.emitir('som', 'chute'); this.cena.poeira(b.x, b.y, 6);
    }
    if (a.chutou && !a.vibrou && a.t > 1) { a.vibrou = true; this.cena.acaoJogador('celebrar', 1.1); j.vista = 'frente'; }
    if (a.t > 2.3) this.concluir();
  }

  rolarBola(dt) {
    const b = this.bola, g = this.cena.grade;
    if (b.vx || b.vy || b.z > 0 || b.vz) {
      b.vz -= 620 * dt; b.z += b.vz * dt;
      if (b.z <= 0) { b.z = 0; if (b.vz < -60) { b.vz *= -0.5; this.cena.emitir('brincadeira', 'som', 'quique'); } else b.vz = 0; }
      const atrito = b.z > 0 ? 0.35 : 1.7;
      b.vx -= b.vx * atrito * dt; b.vy -= b.vy * atrito * dt;
      if (Math.hypot(b.vx, b.vy) < 9 && b.z === 0) { b.vx = b.vy = 0; }
      const livre = (x, y) => g.corpoLivre(x, y, 9) && this.noGramado(x, y);
      if (livre(b.x + b.vx * dt, b.y)) b.x += b.vx * dt; else b.vx *= -0.7;
      if (livre(b.x, b.y + b.vy * dt)) b.y += b.vy * dt; else b.vy *= -0.7;
      b.giro += b.vx * dt / 12;
      b.poi.x = b.x; b.poi.y = b.y;
    }
  }
  noGramado(x, y) { const m = this.cena.terreno; return m.classe(x, y) !== 0; }

  // Pescaria: lançar → esperar a boia mexer → tocar em "Puxar!" → pega ou escapa
  fazer_pescar(a, dt) {
    const cena = this.cena, [bx, by] = a.boia, j = cena.jogador;
    a.tEsp = (a.tEsp || 0) + dt;
    if (a.fase === 'lancar') {
      a.vara = a.t < 0.45 ? suave(a.t / 0.45) : 1 - suave(trecho(a.t, 0.45, 0.65)) * 0.9;
      if (a.t > 1.15) { a.fase = 'esperar'; a.t = 0; this.emitir('som', 'boia'); this.aneis.push({ x: bx, y: by, t: 0, r: 26 }); this.emitir('esperando'); }
    } else if (a.fase === 'esperar') {
      a.vara = 0.1;
      if (a.t > a.espera) { a.fase = 'fisgou'; a.t = 0; this.emitir('som', 'fisgou'); this.emitir('fisgou'); }
    } else if (a.fase === 'fisgou') {
      a.vara = 0.25 + Math.sin(a.t * 16) * 0.12;
      if (Math.floor(a.t / 0.6) !== a.onda) { a.onda = Math.floor(a.t / 0.6); this.aneis.push({ x: bx, y: by, t: 0, r: 30 }); }
    } else if (a.fase === 'puxar') {
      a.vara = 0.55 + Math.sin(a.t * 13) * 0.35;
      if (a.t > 0.9 && !a.saiu) { a.saiu = true; this.respingar(bx, by, 18, 1); this.emitir('som', 'splash'); a.fase = a.pega ? 'pegou' : 'escapou'; a.t = 0; this.emitir(a.fase); }
    } else if (a.fase === 'pegou') {
      a.vara = 1 - trecho(a.t, 0.5, 0.9);
      // mostra o peixe e devolve ao mar
      if (a.t > 3.4 && !a.soltou) { a.soltou = true; a.tSolta = a.t; }
      if (a.soltou && a.t - a.tSolta > 0.75 && !a.voltou) { a.voltou = true; this.respingar(j.x + a.lado * 92, j.y + 18, 12, 0.8); this.emitir('som', 'splash'); }
      if (a.voltou && a.t - a.tSolta > 1.4) { a.resultado = 'pegou'; this.concluir(); }
    } else if (a.fase === 'escapou') {
      a.vara = 0.9 - trecho(a.t, 0.2, 0.7) * 0.9;
      if (a.t > 0.85 && !a.voltou) { a.voltou = true; this.respingar(bx + a.lado * 34, by + 4, 14, 0.9); this.emitir('som', 'escapou'); }
      if (a.t > 2.6) { a.resultado = 'escapou'; this.concluir(); }
    }
  }

  respingar(x, y, n, forca) {
    this.aneis.push({ x, y, t: 0, r: 40 * forca }, { x, y, t: -0.18, r: 30 * forca });
    if (this.cena.reduzirMovimento) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.12 + 0.76 * Math.random()), v = (90 + Math.random() * 130) * forca;
      this.cena.particulas.push({ tipo: 'gota', x: x + (Math.random() - 0.5) * 20, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420, vida: 0.75, cor: i % 3 ? '#bdf0f6' : '#ffffff', r: 2.4 + Math.random() * 2.4 });
    }
  }

  /** Pose do boneco no barco durante a pescaria (ou null). */
  poseNoBarco() {
    const a = this.atual;
    if (!a || a.tipo !== 'pescar') return null;
    if (a.fase === 'pegou' && a.t > 0.75 && !a.soltou) return { acao: 'mostrar', progressoAcao: 0 };
    if (a.fase === 'escapou' && a.t > 0.9) return { acao: 'surpresa', progressoAcao: limitar((a.t - 0.9) / 1.6, 0, 1), semPernas: true };
    return { acao: 'pescar', progressoAcao: limitar(a.vara || 0, 0, 1), segurar: a.soltou ? null : (ctx, x, y) => this.desenharVara(ctx, x, y, a) };
  }

  desenharVara(ctx, x, y, a) {
    const ang = -0.75 - (a.vara || 0) * 0.95, L = 74;
    const px = x + Math.cos(ang) * L, py = y + Math.sin(ang) * L, curva = a.fase === 'puxar' ? 12 : a.fase === 'fisgou' ? 6 : 0;
    ctx.lineCap = 'round'; ctx.strokeStyle = '#6b3f22'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * 12, y - Math.sin(ang) * 12); ctx.quadraticCurveTo(x + Math.cos(ang) * L * 0.5 - curva * 0.4, y + Math.sin(ang) * L * 0.5 - curva, px + curva, py + curva); ctx.stroke();
    ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * 20, y + Math.sin(ang) * 20); ctx.lineTo(x + Math.cos(ang) * 28, y + Math.sin(ang) * 28); ctx.stroke();
    ctx.fillStyle = '#3f7fd0'; ctx.beginPath(); ctx.arc(x + 5, y + 2, 4, 0, 7); ctx.fill();
    // ponta da vara em coordenadas do mundo (para a linha)
    const m = ctx.getTransform(), w = this.cena.matrizMundo;
    if (w) { const sx = m.a * (px + curva) + m.c * (py + curva) + m.e, sy = m.b * (px + curva) + m.d * (py + curva) + m.f; a.ponta = [(sx - w.e) / w.a, (sy - w.f) / w.d]; }
  }

  // ---------- Desenho ----------
  /** O que fica rente ao chão ou à água, atrás de todos. */
  desenharChao(ctx, visivel) {
    const t = this.cena.reduzirMovimento ? 0 : this.cena.t;
    for (const p of this.pontos) {
      if (!visivel(p.x, p.y, 160)) continue;
      if (p.brincadeira === 'poca') this.desenharPoca(ctx, p, t);
      if (p.brincadeira === 'pescar') this.desenharCardume(ctx, p, t);
    }
    for (const an of this.aneis) {
      if (an.t < 0) continue;
      const k = an.t / 1.4;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * (1 - k)})`; ctx.lineWidth = 3 * (1 - k) + 0.6;
      ctx.beginPath(); ctx.ellipse(an.x, an.y, 6 + an.r * k, (6 + an.r * k) * 0.42, 0, 0, 7); ctx.stroke();
    }
  }

  desenharPoca(ctx, p, t) {
    const forma = (e, dy) => { ctx.beginPath(); ctx.moveTo(p.x - 46 * e, p.y + dy); ctx.bezierCurveTo(p.x - 50 * e, p.y - 17 * e + dy, p.x - 14 * e, p.y - 22 * e + dy, p.x + 6 * e, p.y - 16 * e + dy); ctx.bezierCurveTo(p.x + 26 * e, p.y - 24 * e + dy, p.x + 52 * e, p.y - 12 * e + dy, p.x + 47 * e, p.y + 3 * e + dy); ctx.bezierCurveTo(p.x + 42 * e, p.y + 19 * e + dy, p.x + 8 * e, p.y + 14 * e + dy, p.x - 10 * e, p.y + 18 * e + dy); ctx.bezierCurveTo(p.x - 34 * e, p.y + 20 * e + dy, p.x - 45 * e, p.y + 12 * e + dy, p.x - 46 * e, p.y + dy); };
    ctx.fillStyle = '#b98d55'; forma(1.16, 1); ctx.fill();
    ctx.fillStyle = '#8f6a3c'; forma(1.03, -1); ctx.fill();
    const g = ctx.createLinearGradient(p.x, p.y - 20, p.x, p.y + 18); g.addColorStop(0, '#4fb4d8'); g.addColorStop(1, '#a6e6f0');
    ctx.fillStyle = g; forma(0.97, 1.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    const d = Math.sin(t * 1.4) * 3;
    ctx.beginPath(); ctx.moveTo(p.x - 26 + d, p.y - 6); ctx.quadraticCurveTo(p.x - 14 + d, p.y - 10, p.x - 2 + d, p.y - 6); ctx.moveTo(p.x + 10 - d, p.y + 6); ctx.quadraticCurveTo(p.x + 19 - d, p.y + 3, p.x + 28 - d, p.y + 6); ctx.stroke();
  }

  desenharCardume(ctx, p, t) {
    if (!p.restam && !(this.atual && this.atual.poi === p)) return this.desenharSemPeixes(ctx, p, t);
    // o último da fila é o que está no anzol; se for pego, `restam` já diminuiu e ele não volta a aparecer
    const a = this.atual, noAnzol = a && a.poi === p && !['lancar', 'pegou'].includes(a.fase) && !(a.fase === 'escapou' && a.voltou) ? p.restam - 1 : -1;
    // roda clara chamando a atenção
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2.4;
    for (const k of [0, 0.5]) { const f = ((t * 0.32 + k) % 1); ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.ellipse(p.x, p.y, 24 + f * 60, (24 + f * 60) * 0.45, 0, 0, 7); ctx.stroke(); }
    p.peixes.slice(0, p.restam).forEach((x, i) => {
      if (i === noAnzol) return;
      const an = x.a + t * x.v, px = p.x + Math.cos(an) * x.r * 1.3, py = p.y + Math.sin(an) * x.r * 0.55, dir = -Math.sin(an) >= 0 ? 1 : -1;
      const b = this.cena.jogador, perto = Math.abs(px - b.x) < 100 && py > b.y - 62 && py < b.y + 22;
      x.some = Math.max(0, Math.min(1, (x.some ?? 1) + (perto ? -0.08 : 0.05)));   // mergulha ao passar pelo barco
      if (!x.some) return;
      ctx.globalAlpha = 0.55 * x.some; ctx.fillStyle = 'rgba(12,70,110,.5)'; ctx.beginPath(); ctx.ellipse(px + 3, py + 7, 13, 4, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.86 * x.some; ctx.save(); ctx.translate(px, py); ctx.scale(dir, 1); desenharPeixe(ctx, x.tipo, 0.72, Math.sin(t * 7 + i)); ctx.restore();
    });
    ctx.globalAlpha = 1;
    // de vez em quando um peixinho pula
    const c = (t + p.x * 0.01) % 5.5;
    if (c < 0.9 && !this.atual && p.restam) { const k = c / 0.9; ctx.save(); ctx.translate(p.x - 34 + k * 68, p.y - Math.sin(k * Math.PI) * 44); ctx.rotate(-1 + k * 2); desenharPeixe(ctx, p.peixes[0].tipo, 0.78, Math.sin(t * 22)); ctx.restore(); }
  }

  /** Os peixes do lugar acabaram por hoje: água calma e uma boia com a lua ("amanhã eles voltam"). */
  desenharSemPeixes(ctx, p, t) {
    const sobe = Math.sin(t * 1.5 + p.x) * 2.4, y = p.y + sobe, giro = Math.sin(t * 1.1 + p.x) * 0.05;
    ctx.fillStyle = 'rgba(12, 70, 110, .28)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 9, 26, 8, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .7)'; ctx.lineWidth = 2; const f = (t * 0.3) % 1;
    ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.ellipse(p.x, p.y + 7, 20 + f * 22, (20 + f * 22) * 0.4, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(p.x, y); ctx.rotate(giro);
    // boia
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 2, 20, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ee4f45'; for (const a of [-1, 1]) { ctx.beginPath(); ctx.ellipse(a * 13, 2, 6, 7.4, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#d9e8ef'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.4, 0, 0, 7); ctx.fill();
    // plaquinha de noite: lua e estrelas
    ctx.strokeStyle = '#8f5a30'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = '#8f5a30'; ctx.beginPath(); ctx.roundRect(-29, -68, 58, 44, 11); ctx.fill();
    ctx.fillStyle = '#2b4a8f'; ctx.beginPath(); ctx.roundRect(-25, -64, 50, 36, 8); ctx.fill();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(-6, -46, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b4a8f'; ctx.beginPath(); ctx.arc(-1, -49, 9.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6cf'; for (const [x, yy, r] of [[12, -54, 2.6], [17, -42, 1.9], [8, -38, 1.7]]) { ctx.beginPath(); ctx.arc(x, yy, r * (1 + Math.sin(t * 3 + x) * 0.18), 0, 7); ctx.fill(); }
    ctx.restore();
  }

  /** Entram na ordenação por profundidade junto com os personagens. */
  entidades(lista, visivel) {
    const b = this.bola;
    if (b && visivel(b.x, b.y)) lista.push({ y: b.y, d: ctx => {
      const e = 1 - Math.min(0.5, b.z / 120);
      ctx.fillStyle = 'rgba(24, 72, 52, .3)'; ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 1, 13 * e, 4.6 * e, 0, 0, 7); ctx.fill();
      desenharBola(ctx, b.x, b.y - 12 - b.z, 12, b.giro);
    } });
    for (const p of this.pontos) {
      if (!visivel(p.x, p.y)) continue;
      if (p.brincadeira === 'amoras') lista.push({ y: p.y + 1, d: ctx => this.desenharAmoras(ctx, p) });
      if (p.brincadeira === 'balanco') lista.push({ y: p.y - 3, d: ctx => this.desenharAssentos(ctx, p) });
    }
  }

  desenharAmoras(ctx, p) {
    const a = this.atual && this.atual.poi === p ? this.atual : null, t = this.cena.reduzirMovimento ? 0 : this.cena.t;
    const naPlanta = AMORAS.length - Math.min(AMORAS.length, this.colhidas) - (a && a.pegou && !a.guardou ? 1 : 0);
    AMORAS.forEach(([x, y], i) => { if (i >= AMORAS.length - naPlanta) desenharAmora(ctx, p.x + x + Math.sin(t * 1.6 + i) * 0.8, p.y + y, 1.25 + (naPlanta && Math.sin(t * 2.4 + i * 2) > 0.94 ? 0.12 : 0)); });
    // cestinha no chão, ao lado do pé
    const cx = p.x + 30, cy = p.y + 16;
    for (let i = 0; i < Math.min(3, this.colhidas); i++) desenharAmora(ctx, cx - 9 + i * 9, cy - 19 - (i === 1 ? 3 : 0), 0.95);
    desenharSprite(ctx, 'cestinha', 0, cx, cy);
  }

  // Amora no ar: planta → mão → cestinha (desenhada por cima do boneco)
  desenharPorCima(ctx) {
    const a = this.atual;
    if (!a) return;
    if (a.tipo === 'amoras' && a.pegou && !a.guardou) {
      const [x0, y0] = [a.poi.x + AMORAS[a.indice][0], a.poi.y + AMORAS[a.indice][1]], x1 = a.poi.x + 30, y1 = a.poi.y - 4, k = suave(a.voo);
      desenharAmora(ctx, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 46, 1.4);
    }
    if (a.tipo === 'pescar') this.desenharLinha(ctx, a);
  }

  desenharLinha(ctx, a) {
    const j = this.cena.jogador, [bx, by] = a.boia, t = this.cena.t;
    if (a.fase === 'pegou') {
      const x1 = j.x + a.lado * -4, y1 = j.y - 104;
      if (a.soltou) {   // volta para o mar num arco
        const k = trecho(a.t - a.tSolta, 0, 0.75); if (k >= 1) return;
        ctx.save(); ctx.translate(x1 + (j.x + a.lado * 92 - x1) * k, y1 + (j.y + 18 - y1) * k - Math.sin(k * Math.PI) * 40); ctx.scale(a.lado, 1); ctx.rotate(-0.6 + k * 1.8); desenharPeixe(ctx, a.peixe, 1.15, Math.sin(t * 24)); ctx.restore(); return;
      }
      const k = suave(trecho(a.t, 0, 0.75));
      ctx.save(); ctx.translate(bx + (x1 - bx) * k, by + (y1 - by) * k - Math.sin(k * Math.PI) * 46); ctx.scale(a.lado, 1); ctx.rotate((1 - k) * -1.2); desenharPeixe(ctx, a.peixe, 1 + k * 0.35, Math.sin(t * (k < 1 ? 24 : 9)) * 0.8); ctx.restore();
      if (a.t < 0.75) return;
      ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + t * 0.6, r = 40 + Math.sin(t * 5 + i) * 3; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(an) * r, y1 + Math.sin(an) * r * 0.8); ctx.lineTo(x1 + Math.cos(an) * (r + 9), y1 + Math.sin(an) * (r + 9) * 0.8); ctx.stroke(); }
      return;
    }
    if (a.fase === 'escapou') {
      const k = trecho(a.t, 0, 0.85);
      if (k < 1) { ctx.save(); ctx.translate(bx + a.lado * 34 * k, by + 4 * k - Math.sin(k * Math.PI) * 78); ctx.scale(a.lado, 1); ctx.rotate(-1.1 + k * 2.4); desenharPeixe(ctx, a.peixe, 1.05, Math.sin(t * 26)); ctx.restore(); }
      if (!a.ponta || a.t > 0.9) return;
    }
    if (!a.ponta) return;
    // linha e boia
    const [px, py] = a.ponta; let x = bx, y = by;
    if (a.fase === 'lancar') { const k = suave(trecho(a.t, 0.5, 1.15)); x = px + (bx - px) * k; y = py + 14 + (by - py - 14) * k - Math.sin(k * Math.PI) * 60; }
    else if (a.fase === 'esperar') y += Math.sin(t * 2.6) * 2;
    else if (a.fase === 'fisgou') y += 5 + Math.sin(t * 15) * 5;
    else if (a.fase === 'puxar') { x += Math.sin(t * 17) * 7; y += 4; }
    else if (a.fase === 'escapou') { const k = trecho(a.t, 0, 0.5); x = bx + (px - bx) * k * 0.7; y = by + (py - by) * k * 0.7 - Math.sin(k * Math.PI) * 20; }
    const folga = a.fase === 'puxar' || a.fase === 'fisgou' ? 0 : 24;
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + x) / 2, (py + y) / 2 + folga, x, y - 9); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 4, 6.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ee4f45'; ctx.beginPath(); ctx.arc(x, y - 4, 6.4, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(90,30,30,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y - 4, 6.4, 0, 7); ctx.stroke();
    if (a.fase === 'fisgou') { ctx.save(); ctx.translate(x, y - 40 - Math.abs(Math.sin(t * 6)) * 7); ctx.fillStyle = '#ffd257'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-10, -18, 20, 36, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c23f36'; ctx.beginPath(); ctx.roundRect(-3, -12, 6, 15, 3); ctx.fill(); ctx.beginPath(); ctx.arc(0, 10, 3.4, 0, 7); ctx.fill(); ctx.restore(); }
  }

  desenharAssentos(ctx, p) {
    const a = this.atual && this.atual.poi === p && this.atual.fase === 'fazer' ? this.atual : null, t = this.cena.reduzirMovimento ? 0 : this.cena.t;
    for (const [dx, cor, meu] of [[-24, '#ffd257', true], [24, '#3fa9e0', false]]) {
      const v = meu && a ? a.angulo : Math.sin(t * 1.1 + dx) * 0.08, { dy, e } = poseBalanco(v), x = p.x + dx, y = p.y - 34 + dy;
      ctx.strokeStyle = '#7a614c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 10, p.y - 104); ctx.lineTo(x - 11 * e, y); ctx.moveTo(x + 10, p.y - 104); ctx.lineTo(x + 11 * e, y); ctx.stroke();
      ctx.fillStyle = 'rgba(70,40,20,.5)'; ctx.beginPath(); ctx.roundRect(x - 14 * e, y - 1, 28 * e, 8 * e, 3); ctx.fill();
      ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(x - 14 * e, y - 3, 28 * e, 7 * e, 3); ctx.fill();
    }
  }
}

/** Balanço visto de frente: para a frente cresce e desce; para trás encolhe e sobe. */
export const poseBalanco = v => ({ dy: -Math.abs(v) * 12 + v * 5, e: 1 + v * 0.13 });
