// Pintura do terreno da ilha (camada fixa, gerada uma vez e guardada em pedaços).
// Técnica: formas grandes + manchas suaves + "pinceladas" pequenas + grão de papel,
// imitando ilustração em guache digital. Tudo deriva dos dados do mapa.
import { PALETA as P, comAlfa } from './paleta.js';
import { caminho2D, amostrarCurva, caminhoMulti, listaDePoligonos } from '../mundo.js';
import { criarAleatorio } from '../util.js';

const ESCALA_CLASSE = 4; // 1 pixel de classificação = 4 px do mundo
export const TERRENO = { MAR: 0, AREIA: 1, GRAMA: 2, CAMINHO: 3, AGUA: 4, MATA: 5 };

// Classifica cada ponto do mapa desenhando as mesmas formas em cores-código.
function classificar(mapa, formas) {
  const Y0 = mapa.topo || 0;
  const L = Math.ceil(mapa.largura / ESCALA_CLASSE), A = Math.ceil((mapa.altura - Y0) / ESCALA_CLASSE);
  const tela = document.createElement('canvas');
  tela.width = L; tela.height = A;
  const c = tela.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingEnabled = false;
  c.scale(1 / ESCALA_CLASSE, 1 / ESCALA_CLASSE);
  c.translate(0, -Y0);
  const cor = v => `rgb(${v * 40},0,0)`;
  c.fillStyle = cor(TERRENO.MAR); c.fillRect(0, Y0, mapa.largura, mapa.altura - Y0);
  c.fillStyle = cor(TERRENO.AREIA); c.fill(formas.costa);
  c.fillStyle = cor(TERRENO.GRAMA); c.fill(formas.grama);
  if (formas.mata) { c.fillStyle = cor(TERRENO.MATA); c.fill(formas.mata); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = cor(TERRENO.CAMINHO);
  for (const cam of mapa.caminhos || []) { c.lineWidth = cam.largura + 14; c.stroke(formas.caminhos[cam.id]); }
  if (formas.rio) { c.strokeStyle = cor(TERRENO.AGUA); c.lineWidth = mapa.rio.largura + 50; c.stroke(formas.rio); }
  if (formas.lago) { c.fillStyle = cor(TERRENO.AGUA); c.fill(formas.lago); c.lineWidth = 30; c.stroke(formas.lago); }
  c.fillStyle = cor(TERRENO.CAMINHO);
  const k = mapa.cais;
  if (k) c.fillRect(k.x - 6, k.y - 20, k.largura + 12, k.comprimento + 26);
  const t = mapa.toalha;
  if (t) c.fillRect(t.x - t.largura / 2 - 10, t.y - t.altura / 2 - 10, t.largura + 20, t.altura + 20);
  const dados = c.getImageData(0, 0, L, A).data;
  const classes = new Uint8Array(L * A);
  for (let i = 0; i < classes.length; i++) classes[i] = Math.round(dados[i * 4] / 40);
  return (x, y) => {
    const cx = Math.floor(x / ESCALA_CLASSE), cy = Math.floor((y - Y0) / ESCALA_CLASSE);
    if (cx < 0 || cy < 0 || cx >= L || cy >= A) return TERRENO.MAR;
    return classes[cy * L + cx];
  };
}

function criarGrao(tamanho = 160, semente = 3) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = tamanho;
  const c = tela.getContext('2d');
  const img = c.createImageData(tamanho, tamanho);
  const rnd = criarAleatorio(semente);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + rnd.proximo() * 55;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return tela;
}

/** Prepara formas e decorações (determinísticas pela semente do mapa). */
export function prepararTerreno(mapa, objetos) {
  const formas = {
    costa: caminhoMulti(mapa.costa),
    grama: caminhoMulti(mapa.grama),
    mata: mapa.mata ? caminho2D(mapa.mata, true) : null,
    lago: mapa.lago ? caminho2D(mapa.lago, true) : null,
    rio: mapa.rio ? caminho2D(mapa.rio.pontos, false) : null,
    caminhos: Object.fromEntries((mapa.caminhos || []).map(c => [c.id, caminho2D(c.pontos, false)])),
  };
  const centroLago = mapa.lago ? mapa.lago.reduce((a, [x, y]) => [a[0] + x / mapa.lago.length, a[1] + y / mapa.lago.length], [0, 0]) : null;
  const classe = classificar(mapa, formas);
  const rnd = criarAleatorio(mapa.semente);
  const deco = { manchas: [], pinceladas: [], tufos: [], flores: [], pedrinhas: [], graos: [], conchas: [], brilhosMar: [], vitorias: [], juncos: [], sombras: [] };
  const W = mapa.largura, H = mapa.altura, Y0 = mapa.topo || 0;

  // Manchas grandes de luz e sombra na grama
  for (let i = 0; i < 260; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    const c = classe(x, y);
    if (c !== TERRENO.GRAMA && c !== TERRENO.MATA) continue;
    const clara = rnd.proximo() < 0.5;
    deco.manchas.push({ x, y, r: rnd.entre(70, 190), cor: c === TERRENO.MATA ? P.mataFunda : (clara ? P.gramaClara : P.gramaSombra), alfa: rnd.entre(0.10, 0.22) });
  }
  // Pinceladas pequenas (textura de guache)
  const coresGrama = [P.gramaClara, P.gramaSombra, P.grama, '#9fcb76', '#7fb460'];
  for (let i = 0; i < 18500; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    const c = classe(x, y);
    if (c === TERRENO.GRAMA || c === TERRENO.MATA) {
      deco.pinceladas.push({ x, y, l: rnd.entre(3, 8), e: rnd.entre(1.4, 3), a: rnd.entre(-0.6, 0.6) - Math.PI / 2 * (rnd.proximo() < 0.3 ? 1 : 0), cor: c === TERRENO.MATA ? (rnd.proximo() < 0.5 ? P.mataFunda : P.gramaSombra) : rnd.escolher(coresGrama), alfa: rnd.entre(0.25, 0.55) });
    } else if (c === TERRENO.AREIA && rnd.proximo() < 0.45) {
      deco.graos.push({ x, y, r: rnd.entre(0.8, 1.9), cor: rnd.proximo() < 0.6 ? P.areiaSombra : '#fff3d6', alfa: rnd.entre(0.35, 0.8) });
    }
  }
  // Tufos de capim (bordas e espalhados)
  const bordaGrama = listaDePoligonos(mapa.grama).flatMap(g => amostrarCurva(g, true, 9));
  for (const [x, y] of bordaGrama) {
    if (x < 0 || y < Y0 || x > W || y > H || rnd.proximo() < 0.35) continue;
    deco.tufos.push({ x: x + rnd.entre(-6, 8), y: y + rnd.entre(-4, 8), s: rnd.entre(0.7, 1.2), cor: rnd.proximo() < 0.5 ? P.gramaSombra : P.grama });
  }
  for (const cam of mapa.caminhos || []) {
    for (const [x, y] of amostrarCurva(cam.pontos, false, 7)) {
      for (let lado = 0; lado < 2; lado++) {
        if (rnd.proximo() < 0.45) continue;
        const ang = rnd.entre(0, Math.PI * 2);
        const d = cam.largura / 2 + rnd.entre(-2, 6);
        const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
        if (classe(px, py) === TERRENO.CAMINHO || classe(px, py) === TERRENO.GRAMA) deco.tufos.push({ x: px, y: py, s: rnd.entre(0.55, 0.95), cor: rnd.proximo() < 0.5 ? P.gramaSombra : P.gramaClara });
      }
      // Pedrinhas no caminho
      if (rnd.proximo() < 0.5) {
        const ox = rnd.entre(-cam.largura * 0.38, cam.largura * 0.38), oy = rnd.entre(-cam.largura * 0.38, cam.largura * 0.38);
        deco.pedrinhas.push({ x: x + ox, y: y + oy, r: rnd.entre(1.5, 3.6), cor: rnd.proximo() < 0.5 ? P.pedrinha : P.terraClara });
      }
    }
  }
  for (let i = 0; i < 900; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) === TERRENO.GRAMA) deco.tufos.push({ x, y, s: rnd.entre(0.6, 1.1), cor: rnd.proximo() < 0.5 ? P.gramaSombra : P.gramaClara });
  }
  // Flores em pequenos grupos (não sobre caminhos, água ou objetos)
  const coresFlor = ['#ffffff', '#f7d046', '#f2a7c3', '#c7b3ec', '#f59e7a'];
  const longeDeObjetos = (x, y) => objetos.every(o => Math.hypot(o.x - x, o.y - y) > (o.raioLivre || 40));
  for (let i = 0; i < 150 * (mapa.flores || 1); i++) {
    const cx = rnd.entre(0, W), cy = rnd.entre(Y0, H);
    if (classe(cx, cy) !== TERRENO.GRAMA || !longeDeObjetos(cx, cy)) continue;
    const cor = rnd.escolher(coresFlor);
    const n = rnd.inteiro(3, 7);
    for (let j = 0; j < n; j++) {
      const x = cx + rnd.entre(-22, 22), y = cy + rnd.entre(-14, 14);
      if (classe(x, y) === TERRENO.GRAMA) deco.flores.push({ x, y, r: rnd.entre(2.2, 3.4), cor });
    }
  }
  // Conchas e pedrinhas na areia
  for (let i = 0; i < 500; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) !== TERRENO.AREIA) continue;
    if (rnd.proximo() < 0.25) deco.conchas.push({ x, y, r: rnd.entre(3, 5), a: rnd.entre(0, Math.PI * 2), cor: rnd.escolher(['#f7e3d3', '#f2c9b5', '#fff6ea']) });
  }
  // Brilhos suaves no mar (fixos)
  for (let i = 0; i < 160; i++) {
    const x = rnd.entre(-100, W + 100), y = rnd.entre(-100, H + 100);
    if (classe(x, y) === TERRENO.MAR) deco.brilhosMar.push({ x, y, rx: rnd.entre(30, 90), ry: rnd.entre(6, 14), alfa: rnd.entre(0.05, 0.12) });
  }
  // Vitórias-régias e juncos no lago
  const bordaLago = mapa.lago ? amostrarCurva(mapa.lago, true, 18) : [];
  for (let i = 0; i < (mapa.lago ? 9 : 0); i++) {
    const [bx, by] = bordaLago[Math.floor(rnd.proximo() * bordaLago.length)];
    const [cx, cy] = centroLago;
    const t = rnd.entre(0.18, 0.4);
    deco.vitorias.push({ x: bx + (cx - bx) * t, y: by + (cy - by) * t, r: rnd.entre(9, 15), a: rnd.entre(0, Math.PI * 2), flor: rnd.proximo() < 0.35 });
  }
  for (const [x, y] of bordaLago) {
    if (rnd.proximo() < 0.55) continue;
    deco.juncos.push({ x, y: y + 2, s: rnd.entre(0.8, 1.3) });
  }
  // Sombras dos objetos (luz do alto à esquerda: sombra para a direita e para baixo)
  for (const o of objetos) if (o.sombra) deco.sombras.push(o.sombra);

  return { mapa, formas, classe, deco, centroLago, grao: criarGrao(160, mapa.semente) };
}

/** Pinta um retângulo do mundo (x0,y0,l,a). O ctx já deve estar transformado. */
export function pintarPedaco(ctx, terreno, x0, y0, l, a) {
  const { mapa, formas, deco, centroLago } = terreno;
  const dentro = (x, y, r = 10) => x + r >= x0 && x - r <= x0 + l && y + r >= y0 && y - r <= y0 + a;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, l, a); ctx.clip();

  // 1. Mar com profundidade
  const gMar = ctx.createRadialGradient(mapa.largura / 2, mapa.altura / 2, 300, mapa.largura / 2, mapa.altura / 2, Math.max(mapa.largura, mapa.altura) * 0.8);
  gMar.addColorStop(0, P.marMedio); gMar.addColorStop(1, P.marFundo);
  ctx.fillStyle = gMar; ctx.fillRect(x0, y0, l, a);
  for (const b of deco.brilhosMar) {
    if (!dentro(b.x, b.y, b.rx)) continue;
    ctx.fillStyle = `rgba(255,255,255,${b.alfa})`;
    ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Água rasa ao redor da ilha
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [largura, alfa] of [[260, 0.14], [170, 0.2], [100, 0.26], [52, 0.34]]) {
    ctx.strokeStyle = comAlfa(P.marRaso, alfa); ctx.lineWidth = largura; ctx.stroke(formas.costa);
  }

  // 2. Areia
  ctx.fillStyle = P.areia; ctx.fill(formas.costa);
  ctx.save(); ctx.clip(formas.costa);
  ctx.strokeStyle = comAlfa('#d8bd8a', 0.6); ctx.lineWidth = 40; ctx.stroke(formas.costa);
  ctx.strokeStyle = comAlfa('#c9ab78', 0.35); ctx.lineWidth = 16; ctx.stroke(formas.costa);
  ctx.restore();
  for (const g of deco.graos) {
    if (!dentro(g.x, g.y, 3)) continue;
    ctx.globalAlpha = g.alfa; ctx.fillStyle = g.cor;
    ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const c of deco.conchas) {
    if (!dentro(c.x, c.y, 8)) continue;
    desenharConcha(ctx, c);
  }

  // 3. Grama
  ctx.save();
  ctx.shadowColor = 'rgba(120, 100, 50, 0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.fillStyle = P.grama; ctx.fill(formas.grama);
  ctx.restore();
  ctx.save(); ctx.clip(formas.grama);
  for (const m of deco.manchas) {
    if (!dentro(m.x, m.y, m.r)) continue;
    const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
    g.addColorStop(0, comAlfa(m.cor, m.alfa)); g.addColorStop(1, comAlfa(m.cor, 0));
    ctx.fillStyle = g; ctx.fillRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
  }
  // Mata fechada (borda oeste)
  if (formas.mata) {
    ctx.fillStyle = comAlfa(P.mata, 0.85); ctx.fill(formas.mata);
    ctx.strokeStyle = comAlfa(P.mata, 0.45); ctx.lineWidth = 60; ctx.stroke(formas.mata);
  }
  for (const p of deco.pinceladas) {
    if (!dentro(p.x, p.y, 9)) continue;
    ctx.globalAlpha = p.alfa; ctx.fillStyle = p.cor;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.l, p.e, p.a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Borda interna mais escura dá volume ao gramado
  ctx.strokeStyle = comAlfa(P.gramaSombra, 0.38); ctx.lineWidth = 20; ctx.stroke(formas.grama);
  ctx.restore();

  // 4. Rio com margens
  if (formas.rio) {
  ctx.strokeStyle = '#cdb98a'; ctx.lineWidth = mapa.rio.largura + 44; ctx.stroke(formas.rio);
  ctx.strokeStyle = comAlfa(P.margem, 0.55); ctx.lineWidth = mapa.rio.largura + 16; ctx.stroke(formas.rio);
  ctx.strokeStyle = P.aguaFunda; ctx.lineWidth = mapa.rio.largura + 4; ctx.stroke(formas.rio);
  ctx.strokeStyle = P.agua; ctx.lineWidth = mapa.rio.largura - 14; ctx.stroke(formas.rio);
  ctx.strokeStyle = comAlfa(P.aguaClara, 0.55); ctx.lineWidth = mapa.rio.largura * 0.45; ctx.stroke(formas.rio);

  }
  // 5. Lago do pato
  if (formas.lago) {
  ctx.strokeStyle = comAlfa(P.margem, 0.5); ctx.lineWidth = 30; ctx.stroke(formas.lago);
  ctx.strokeStyle = '#d9c99a'; ctx.lineWidth = 16; ctx.stroke(formas.lago);
  const gl = ctx.createRadialGradient(centroLago[0], centroLago[1] - 8, 20, centroLago[0], centroLago[1], 230);
  gl.addColorStop(0, P.aguaFunda); gl.addColorStop(0.65, P.agua); gl.addColorStop(1, P.aguaClara);
  ctx.fillStyle = gl; ctx.fill(formas.lago);
  ctx.save(); ctx.clip(formas.lago);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
  for (const [x, y, r] of [[centroLago[0] - 55, centroLago[1] - 58, 60], [centroLago[0] + 65, centroLago[1] + 32, 80], [centroLago[0] - 95, centroLago[1] + 42, 40]]) { ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke(); }
  ctx.restore();
  for (const v of deco.vitorias) if (dentro(v.x, v.y, 20)) desenharVitoriaRegia(ctx, v);
  }

  // 6. Caminhos de terra batida
  for (const cam of mapa.caminhos || []) {
    const f = formas.caminhos[cam.id];
    ctx.strokeStyle = comAlfa(P.terraBorda, 0.5); ctx.lineWidth = cam.largura + 12; ctx.stroke(f);
    ctx.strokeStyle = P.terra; ctx.lineWidth = cam.largura; ctx.stroke(f);
    ctx.strokeStyle = comAlfa(P.terraClara, 0.55); ctx.lineWidth = cam.largura * 0.5; ctx.stroke(f);
  }
  for (const p of deco.pedrinhas) {
    if (!dentro(p.x, p.y, 5)) continue;
    ctx.fillStyle = p.cor;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 7. Sombras de objetos, tufos, flores e juncos
  for (const s of deco.sombras) {
    if (!dentro(s.x, s.y, s.rx)) continue;
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.rx);
    g.addColorStop(0, 'rgba(46, 70, 38, 0.30)'); g.addColorStop(0.7, 'rgba(46, 70, 38, 0.18)'); g.addColorStop(1, 'rgba(46, 70, 38, 0)');
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, s.ry / s.rx); ctx.translate(-s.x, -s.y);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const t of deco.tufos) if (dentro(t.x, t.y, 8)) desenharTufo(ctx, t);
  for (const j of deco.juncos) if (dentro(j.x, j.y, 16)) desenharJunco(ctx, j);
  for (const fl of deco.flores) {
    if (!dentro(fl.x, fl.y, 5)) continue;
    ctx.fillStyle = 'rgba(60, 90, 40, 0.35)';
    ctx.beginPath(); ctx.arc(fl.x + 0.8, fl.y + 1.2, fl.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fl.cor;
    for (let i = 0; i < 5; i++) {
      const ang = i / 5 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fl.x + Math.cos(ang) * fl.r * 0.6, fl.y + Math.sin(ang) * fl.r * 0.6, fl.r * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = fl.cor === '#f7d046' ? '#e08a2a' : '#f7d046';
    ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r * 0.35, 0, Math.PI * 2); ctx.fill();
  }

  // 9. Cais de madeira e toalha da partilha (por cima dos tufos de capim)
  if (mapa.cais) desenharCais(ctx, mapa.cais);
  if (mapa.toalha) desenharToalha(ctx, mapa.toalha);

  // 10. Grão de papel (bem sutil) unifica tudo como uma ilustração
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = ctx.createPattern(terreno.grao, 'repeat');
  ctx.fillRect(x0, y0, l, a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}

function desenharTufo(ctx, t) {
  ctx.strokeStyle = t.cor; ctx.lineWidth = 1.6 * t.s; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [dx, h] of [[-3, 6], [0, 8], [3, 6]]) {
    ctx.moveTo(t.x + dx * t.s * 0.4, t.y);
    ctx.quadraticCurveTo(t.x + dx * t.s * 0.6, t.y - h * t.s * 0.6, t.x + dx * t.s, t.y - h * t.s);
  }
  ctx.stroke();
}

function desenharJunco(ctx, j) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5f8f45'; ctx.lineWidth = 2 * j.s;
  ctx.beginPath();
  for (const [dx, h, cv] of [[-4, 18, -3], [0, 24, 2], [4, 16, 4]]) {
    ctx.moveTo(j.x + dx * j.s, j.y);
    ctx.quadraticCurveTo(j.x + (dx + cv) * j.s, j.y - h * j.s * 0.6, j.x + (dx + cv * 1.5) * j.s, j.y - h * j.s);
  }
  ctx.stroke();
  ctx.fillStyle = '#8a5a35';
  ctx.beginPath(); ctx.ellipse(j.x + 1 * j.s, j.y - 21 * j.s, 2 * j.s, 4.5 * j.s, 0.1, 0, Math.PI * 2); ctx.fill();
}

function desenharVitoriaRegia(ctx, v) {
  ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.a);
  ctx.fillStyle = 'rgba(30, 70, 80, 0.25)';
  ctx.beginPath(); ctx.ellipse(1.5, 2, v.r, v.r * 0.62, 0, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(1.5, 2); ctx.fill();
  ctx.fillStyle = '#6fae5c';
  ctx.beginPath(); ctx.ellipse(0, 0, v.r, v.r * 0.62, 0, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(0, 0); ctx.fill();
  ctx.fillStyle = '#8cc56e';
  ctx.beginPath(); ctx.ellipse(-v.r * 0.2, -v.r * 0.15, v.r * 0.55, v.r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (v.flor) {
    ctx.fillStyle = '#f6b6cf';
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(v.x + Math.cos(a) * 3, v.y - 3 + Math.sin(a) * 2, 3, 2, a, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#f7d046'; ctx.beginPath(); ctx.arc(v.x, v.y - 3, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

function desenharConcha(ctx, c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
  ctx.fillStyle = 'rgba(150, 120, 80, 0.3)';
  ctx.beginPath(); ctx.ellipse(0.8, 1, c.r, c.r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.cor;
  ctx.beginPath(); ctx.moveTo(0, c.r * 0.7); ctx.arc(0, 0, c.r, Math.PI * 0.85, Math.PI * 2.15); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(190, 140, 110, 0.6)'; ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) { ctx.moveTo(0, c.r * 0.6); ctx.lineTo(i * c.r * 0.35, -c.r * 0.75); }
  ctx.stroke();
  ctx.restore();
}

function desenharCais(ctx, k) {
  const { x, y, largura, comprimento } = k;
  // Sombra na água
  ctx.fillStyle = 'rgba(20, 60, 80, 0.28)';
  ctx.fillRect(x + 8, y + 10, largura, comprimento);
  // Estacas
  for (let i = 0; i <= 4; i++) {
    const py = y + 40 + i * (comprimento - 50) / 4;
    for (const px of [x - 4, x + largura - 6]) {
      ctx.fillStyle = P.madeiraFunda; ctx.fillRect(px, py, 10, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(px - 3, py + 18, 16, 3);
    }
  }
  // Tábuas
  const tabua = 16;
  for (let t = 0; t * tabua < comprimento; t++) {
    const py = y + t * tabua;
    ctx.fillStyle = t % 3 === 0 ? P.madeiraClara : (t % 3 === 1 ? P.madeira : '#bf8656');
    ctx.fillRect(x, py, largura, tabua - 2);
    ctx.fillStyle = 'rgba(94, 60, 37, 0.45)';
    ctx.fillRect(x, py + tabua - 2, largura, 2);
    ctx.fillStyle = 'rgba(94, 60, 37, 0.5)';
    ctx.beginPath(); ctx.arc(x + 6, py + 7, 1.3, 0, Math.PI * 2); ctx.arc(x + largura - 6, py + 7, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = P.madeiraEscura; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, largura, comprimento);
}

function desenharToalha(ctx, t) {
  const x = t.x - t.largura / 2, y = t.y - t.altura / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(46, 70, 38, 0.25)';
  ctx.beginPath(); ctx.roundRect(x + 6, y + 8, t.largura, t.altura, 10); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x, y, t.largura, t.altura, 10); ctx.clip();
  ctx.fillStyle = '#fbf3e6'; ctx.fillRect(x, y, t.largura, t.altura);
  const q = 22;
  ctx.fillStyle = 'rgba(214, 92, 84, 0.55)';
  for (let i = 0; i * q < t.largura; i += 2) ctx.fillRect(x + i * q, y, q, t.altura);
  for (let j = 0; j * q < t.altura; j += 2) ctx.fillRect(x, y + j * q, t.largura, q);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, t.largura, t.altura * 0.35);
  ctx.restore();
}

/** Minimapa simplificado, desenhado a partir das mesmas formas. */
export function pintarMiniMapa(ctx, terreno, escala) {
  const { mapa, formas } = terreno;
  ctx.save(); ctx.scale(escala, escala);
  ctx.fillStyle = P.marMedio; ctx.fillRect(0, 0, mapa.largura, mapa.altura);
  ctx.fillStyle = P.areia; ctx.fill(formas.costa);
  ctx.fillStyle = P.grama; ctx.fill(formas.grama);
  if (formas.mata) { ctx.fillStyle = P.mata; ctx.fill(formas.mata); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (formas.rio) { ctx.strokeStyle = P.agua; ctx.lineWidth = mapa.rio.largura; ctx.stroke(formas.rio); }
  if (formas.lago) { ctx.fillStyle = P.agua; ctx.fill(formas.lago); }
  ctx.strokeStyle = P.terra;
  for (const cam of mapa.caminhos || []) { ctx.lineWidth = cam.largura; ctx.stroke(formas.caminhos[cam.id]); }
  const k = mapa.cais; if (k) { ctx.fillStyle = P.madeira; ctx.fillRect(k.x, k.y, k.largura, k.comprimento); }
  ctx.restore();
}
