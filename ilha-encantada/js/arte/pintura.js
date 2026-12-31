// Pintura do terreno da ilha (camada fixa, gerada uma vez e guardada em pedaços).
// Técnica: formas grandes + manchas suaves + "pinceladas" pequenas + grão de papel,
// imitando ilustração em guache digital. Tudo deriva dos dados do mapa.
import { PALETA as P, comAlfa, mesclar } from './paleta.js';
import { caminho2D, amostrarCurva, caminhoMulti, listaDePoligonos, distanciaACurva, geometriaDegrau, contornoDoParedao, pontoNoPoligono } from '../mundo.js';
import { pintarMarRaso, pintarDegrau, pintarPraca, pintarChao, sortearCorais, areaDoChao, ACHATAR } from './relevo.js';
import { criarAleatorio } from '../util.js';

const ESCALA_CLASSE = 4; // 1 pixel de classificação = 4 px do mundo
export const TERRENO = { MAR: 0, AREIA: 1, GRAMA: 2, CAMINHO: 3, AGUA: 4, MATA: 5, PAREDAO: 6, PISO: 7 };
const PASSO_COR = 32;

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
  const cor = v => `rgb(${v * PASSO_COR},0,0)`;
  c.fillStyle = cor(TERRENO.MAR); c.fillRect(0, Y0, mapa.largura, mapa.altura - Y0);
  c.fillStyle = cor(TERRENO.AREIA); c.fill(formas.costa);
  c.fillStyle = cor(TERRENO.GRAMA); c.fill(formas.grama);
  if (formas.mata) { c.fillStyle = cor(TERRENO.MATA); c.fill(formas.mata); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = cor(TERRENO.CAMINHO);
  for (const cam of mapa.caminhos || []) { c.lineWidth = cam.largura + 14; c.stroke(formas.caminhos[cam.id]); }
  if (formas.rio) { c.strokeStyle = cor(TERRENO.AGUA); c.lineWidth = mapa.rio.largura + 50; c.stroke(formas.rio); }
  if (formas.lago) { c.fillStyle = cor(TERRENO.AGUA); c.fill(formas.lago); c.lineWidth = 30; c.stroke(formas.lago); }
  // Praças, canteiros pintados, paredão e escadas: nada de flor ou capim sorteado por cima
  c.fillStyle = c.strokeStyle = cor(TERRENO.PISO);
  for (const p of mapa.pracas || []) { c.beginPath(); c.ellipse(p.x, p.y, p.r + 14, (p.r + 14) * ACHATAR, 0, 0, Math.PI * 2); c.fill(); }
  for (const i of mapa.chao || []) {
    if (i.tipo === 'trilha') { c.lineWidth = 44; c.stroke(caminho2D(i.pontos, false)); }
    else if (i.tipo === 'arco-iris') { const f = 7 * (i.larg || 20); c.lineWidth = f + 20; c.beginPath(); c.ellipse(i.x, i.y, i.rx - f / 2, i.ry - f * 0.36, 0, Math.PI, Math.PI * 2); c.stroke(); }
    else { const [x0, y0, x1, y1] = areaDoChao(i); c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, 30); c.fill(); }
  }
  for (const g of formas.degraus) {
    c.fillStyle = cor(TERRENO.PAREDAO); c.beginPath(); contornoDoParedao(g, 3).forEach(([x, y], i) => (i ? c.lineTo(x, y + 6) : c.moveTo(x, y + 6))); c.closePath(); c.fill();
    c.fillStyle = cor(TERRENO.PISO); for (const e of g.escadas) c.fillRect(e.x - e.l / 2 - 12, e.y - 14, e.l + 24, e.h + 30);
  }
  c.fillStyle = cor(TERRENO.CAMINHO);
  for (const k of [].concat(mapa.cais || [])) c.fillRect(k.x - 6, k.y - 20, k.largura + 12, k.comprimento + 26);
  const t = mapa.toalha;
  if (t) c.fillRect(t.x - t.largura / 2 - 10, t.y - t.altura / 2 - 10, t.largura + 20, t.altura + 20);
  const dados = c.getImageData(0, 0, L, A).data;
  const classes = new Uint8Array(L * A);
  for (let i = 0; i < classes.length; i++) classes[i] = Math.round(dados[i * 4] / PASSO_COR);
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

// Mar: a cor depende da distância até a praia (campo de distância em baixa resolução,
// ampliado com suavização). Fica contínuo, sem faixas marcadas.
const ESCALA_MAR = 10;
const TONS_MAR = [[0, [196, 246, 229]], [26, [150, 236, 222]], [70, [98, 214, 216]], [150, [62, 188, 211]], [290, [46, 164, 202]], [520, [36, 138, 184]], [900, [29, 118, 166]]];
function corDoMar(d) {
  for (let i = 1; i < TONS_MAR.length; i++) {
    if (d > TONS_MAR[i][0]) continue;
    const [d0, a] = TONS_MAR[i - 1], [d1, b] = TONS_MAR[i], t = (d - d0) / (d1 - d0);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  return TONS_MAR[TONS_MAR.length - 1][1];
}
function pintarProfundidade(mapa, formas, semente) {
  const Y0 = mapa.topo || 0, E = ESCALA_MAR;
  const L = Math.ceil(mapa.largura / E) + 2, A = Math.ceil((mapa.altura - Y0) / E) + 2;
  const tela = document.createElement('canvas');
  tela.width = L; tela.height = A;
  const c = tela.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#000'; c.fillRect(0, 0, L, A);
  c.save(); c.scale(1 / E, 1 / E); c.translate(E, E - Y0); c.fillStyle = '#fff'; c.fill(formas.costa); c.restore();
  const img = c.getImageData(0, 0, L, A), dist = new Float32Array(L * A);
  for (let i = 0; i < dist.length; i++) dist[i] = img.data[i * 4] > 127 ? 0 : 1e6;
  const R2 = Math.SQRT2;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x; let d = dist[i];
    if (x) d = Math.min(d, dist[i - 1] + 1);
    if (y) { d = Math.min(d, dist[i - L] + 1); if (x) d = Math.min(d, dist[i - L - 1] + R2); if (x < L - 1) d = Math.min(d, dist[i - L + 1] + R2); }
    dist[i] = d;
  }
  for (let y = A - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) {
    const i = y * L + x; let d = dist[i];
    if (x < L - 1) d = Math.min(d, dist[i + 1] + 1);
    if (y < A - 1) { d = Math.min(d, dist[i + L] + 1); if (x < L - 1) d = Math.min(d, dist[i + L + 1] + R2); if (x) d = Math.min(d, dist[i + L - 1] + R2); }
    dist[i] = d;
  }
  const f = (semente % 97) * 0.13;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x;
    // ondulação lenta: o fundo do mar não acompanha a praia de forma mecânica
    const n = Math.sin(x * 0.11 + f) * Math.cos(y * 0.13 - f) + 0.5 * Math.sin(x * 0.05 - y * 0.08 + f * 2);
    const [r, g, b] = corDoMar(Math.max(0, dist[i] * E * (1 + n * 0.16)));
    img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return tela;
}

/** Prepara formas e decorações (determinísticas pela semente do mapa). */
export function prepararTerreno(mapa, objetos) {
  const C = { ...P, ...(mapa.cores || {}) };   // cada ilha pode ter seus tons de areia, grama e trilha
  const formas = {
    costa: caminhoMulti(mapa.costa),
    grama: caminhoMulti(mapa.grama),
    mata: mapa.mata ? caminho2D(mapa.mata, true) : null,
    lago: mapa.lago ? caminho2D(mapa.lago, true) : null,
    rio: mapa.rio ? caminho2D(mapa.rio.pontos, false) : null,
    caminhos: Object.fromEntries((mapa.caminhos || []).map(c => [c.id, caminho2D(c.pontos, false)])),
    degraus: (mapa.degraus || []).map(geometriaDegrau),
  };
  const centroLago = mapa.lago ? mapa.lago.reduce((a, [x, y]) => [a[0] + x / mapa.lago.length, a[1] + y / mapa.lago.length], [0, 0]) : null;
  const classe = classificar(mapa, formas);
  const rnd = criarAleatorio(mapa.semente);
  const deco = { manchas: [], pinceladas: [], tufos: [], flores: [], pedrinhas: [], graos: [], conchas: [], brilhosMar: [], vitorias: [], juncos: [], sombras: [], ondinhas: [], recifes: [], pedrasTrilha: [], estrelas: [], cogumelos: [], ondulas: [] };
  const W = mapa.largura, H = mapa.altura, Y0 = mapa.topo || 0;
  // Distância até a borda da trilha mais próxima (negativa = dentro de uma trilha)
  const linhasTrilhas = (mapa.caminhos || []).map(c => [amostrarCurva(c.pontos, false, 24), c.largura / 2]);
  const distanciaTrilhas = (x, y) => Math.min(...linhasTrilhas.map(([l, m]) => distanciaACurva(x, y, l) - m));

  // Manchas grandes de luz e sombra na grama
  for (let i = 0; i < 260; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    const c = classe(x, y);
    if (c !== TERRENO.GRAMA && c !== TERRENO.MATA) continue;
    const clara = rnd.proximo() < 0.5;
    deco.manchas.push({ x, y, r: rnd.entre(70, 190), cor: c === TERRENO.MATA ? P.mataFunda : (clara ? C.gramaClara : C.gramaSombra), alfa: rnd.entre(0.10, 0.22) });
  }
  // Pinceladas pequenas (textura de guache)
  const coresGrama = [C.gramaClara, C.gramaSombra, C.grama, '#9cd86c', '#74bd57'];
  for (let i = 0; i < 18500; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    const c = classe(x, y);
    if (c === TERRENO.GRAMA || c === TERRENO.MATA) {
      deco.pinceladas.push({ x, y, l: rnd.entre(3, 8), e: rnd.entre(1.4, 3), a: rnd.entre(-0.6, 0.6) - Math.PI / 2 * (rnd.proximo() < 0.3 ? 1 : 0), cor: c === TERRENO.MATA ? (rnd.proximo() < 0.5 ? P.mataFunda : C.gramaSombra) : rnd.escolher(coresGrama), alfa: rnd.entre(0.16, 0.42) });
    } else if (c === TERRENO.AREIA && rnd.proximo() < 0.45) {
      deco.graos.push({ x, y, r: rnd.entre(0.8, 1.9), cor: rnd.proximo() < 0.6 ? C.areiaSombra : '#fff3d6', alfa: rnd.entre(0.35, 0.8) });
    }
  }
  // Tufos de capim (bordas e espalhados)
  const bordaGrama = listaDePoligonos(mapa.grama).flatMap(g => amostrarCurva(g, true, 9));
  for (const [x, y] of bordaGrama) {
    if (x < 0 || y < Y0 || x > W || y > H || rnd.proximo() < 0.35) continue;
    if (classe(x - 6, y) === TERRENO.AGUA || classe(x + 6, y) === TERRENO.AGUA || classe(x, y) === TERRENO.MAR) { rnd.proximo(); continue; }
    deco.tufos.push({ x: x + rnd.entre(-6, 8), y: y + rnd.entre(-4, 8), s: rnd.entre(0.7, 1.2), cor: rnd.proximo() < 0.5 ? C.gramaSombra : C.grama });
  }
  for (const cam of mapa.caminhos || []) {
    for (const [x, y] of amostrarCurva(cam.pontos, false, 7)) {
      for (let lado = 0; lado < 2; lado++) {
        if (rnd.proximo() < 0.45) continue;
        const ang = rnd.entre(0, Math.PI * 2);
        const d = cam.largura / 2 + rnd.entre(-2, 6);
        const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
        if ((classe(px, py) === TERRENO.CAMINHO || classe(px, py) === TERRENO.GRAMA) && distanciaTrilhas(px, py) > -3) deco.tufos.push({ x: px, y: py, s: rnd.entre(0.55, 0.95), cor: rnd.proximo() < 0.5 ? C.gramaSombra : C.gramaClara });
      }
      // Pedras arredondadas marcando a beira da trilha
      if (rnd.proximo() < 0.10) {
        const ang = rnd.entre(0, Math.PI * 2), px = x + Math.cos(ang) * (cam.largura / 2 + 5), py = y + Math.sin(ang) * (cam.largura / 2 + 5);
        if (distanciaTrilhas(px, py) >= 2 && classe(px, py) < TERRENO.PAREDAO) deco.pedrasTrilha.push({ x: px, y: py, r: rnd.entre(4, 7.5), v: rnd.proximo() });
      }
      // Pedrinhas no caminho
      if (rnd.proximo() < 0.5) {
        const ox = rnd.entre(-cam.largura * 0.38, cam.largura * 0.38), oy = rnd.entre(-cam.largura * 0.38, cam.largura * 0.38);
        const pedrinha = { x: x + ox, y: y + oy, r: rnd.entre(1.5, 3.6), cor: rnd.proximo() < 0.5 ? P.pedrinha : C.terraClara };
        if (classe(pedrinha.x, pedrinha.y) < TERRENO.PAREDAO) deco.pedrinhas.push(pedrinha);
      }
    }
  }
  for (let i = 0; i < 900; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) === TERRENO.GRAMA) deco.tufos.push({ x, y, s: rnd.entre(0.6, 1.1), cor: rnd.proximo() < 0.5 ? C.gramaSombra : C.gramaClara });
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
  // Fundo do mar: manchas de recife e ondinhas pintadas (fixas)
  const areaMar = W * (H - Y0);
  for (let i = 0; i < areaMar / 26000; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) === TERRENO.MAR) deco.recifes.push({ x, y, rx: rnd.entre(26, 80), ry: rnd.entre(12, 30), clara: rnd.proximo() < 0.45 });
  }
  for (let i = 0; i < areaMar / 5200; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) === TERRENO.MAR) deco.ondinhas.push({ x, y, l: rnd.entre(12, 30), n: rnd.inteiro(1, 3), alfa: rnd.entre(0.16, 0.34) });
  }
  // Areia: ondulações do vento e estrelas-do-mar
  for (let i = 0; i < 420; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) !== TERRENO.AREIA) continue;
    if (rnd.proximo() < 0.75) deco.ondulas.push({ x, y, l: rnd.entre(10, 26) });
    else if (rnd.proximo() < 0.35) deco.estrelas.push({ x, y, r: rnd.entre(5, 7.5), a: rnd.entre(0, 6.28), cor: rnd.escolher(['#f58b6c', '#f7b24a', '#ee7f9b']) });
  }
  // Cogumelos perto das bordas do gramado
  for (let i = 0; i < 70; i++) {
    const x = rnd.entre(0, W), y = rnd.entre(Y0, H);
    if (classe(x, y) === TERRENO.GRAMA && longeDeObjetos(x, y)) deco.cogumelos.push({ x, y, s: rnd.entre(0.7, 1.15), cor: rnd.proximo() < 0.6 ? '#ee6a55' : '#f0a94b' });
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
  // Corais e algas perto da praia; pedras no mar ganham espuma em volta
  const praia = listaDePoligonos(mapa.costa).flatMap(pol => {
    const pts = amostrarCurva(pol, true, 26), n = pts.length, area = pts.reduce((a, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % n]; return a + x1 * y2 - x2 * y1; }, 0), s = area > 0 ? 1 : -1;
    return pts.map(([x, y], i) => { const [ax, ay] = pts[(i + n - 1) % n], [bx, by] = pts[(i + 1) % n], d = Math.hypot(bx - ax, by - ay) || 1; return [x, y, s * (by - ay) / d, -s * (bx - ax) / d]; });
  });
  const corais = sortearCorais(mapa, praia, (x, y) => classe(x, y) === TERRENO.MAR, criarAleatorio(mapa.semente + 31));
  const pedrasNoMar = mapa.objetos.filter(o => o.tipo === 'rocha' && classe(o.x, o.y) === TERRENO.MAR);
  // Foz: onde o rio cruza a praia
  const costas = listaDePoligonos(mapa.costa).map(p => amostrarCurva(p, true, 20)), emTerra = ([x, y]) => costas.some(p => pontoNoPoligono(x, y, p));
  const curso = mapa.rio ? amostrarCurva(mapa.rio.pontos, false, 12) : [];
  const foz = curso.filter((p, i) => i && emTerra(p) !== emTerra(curso[i - 1]));
  // Sombras dos objetos (luz do alto à esquerda: sombra para a direita e para baixo)
  for (const o of objetos) if (o.sombra) deco.sombras.push(o.sombra);

  return { mapa, formas, classe, deco, corais, pedrasNoMar, foz, centroLago, cores: C, grao: criarGrao(160, mapa.semente), profundidade: pintarProfundidade(mapa, formas, mapa.semente) };
}

// Mar com profundidade contínua, recifes, corais e a espuma parada da praia
function pintarMar(ctx, terreno, dentro) {
  const { mapa, formas, deco } = terreno;
  const E = ESCALA_MAR, Y0 = mapa.topo || 0;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(terreno.profundidade, -E, Y0 - E, terreno.profundidade.width * E, terreno.profundidade.height * E);
  for (const r of deco.recifes) {
    if (!dentro(r.x, r.y, r.rx)) continue;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r.rx);
    const cor = r.clara ? '190, 250, 240' : '14, 84, 122';
    g.addColorStop(0, `rgba(${cor}, .20)`); g.addColorStop(1, `rgba(${cor}, 0)`);
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(1, r.ry / r.rx); ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r.rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = 2.4;
  for (const o of deco.ondinhas) {
    if (!dentro(o.x, o.y, 70)) continue;
    ctx.strokeStyle = `rgba(226, 252, 250, ${o.alfa})`;
    ctx.beginPath(); ctx.moveTo(o.x, o.y);
    for (let k = 0; k < o.n; k++) ctx.quadraticCurveTo(o.x + (k + 0.5) * o.l, o.y - 6, o.x + (k + 1) * o.l, o.y);
    ctx.stroke();
  }
  pintarMarRaso(ctx, mapa, terreno.corais, terreno.pedrasNoMar, dentro);
  // Espuma parada junto à praia (a que se move é desenhada pela cena)
  for (const [largura, alfa] of [[26, 0.22], [15, 0.4], [7, 0.85]]) { ctx.strokeStyle = `rgba(255, 255, 255, ${alfa})`; ctx.lineWidth = largura; ctx.stroke(formas.costa); }
}

/** Pinta um retângulo do mundo (x0,y0,l,a). O ctx já deve estar transformado. Sem mar, só a ilha (miniaturas). */
export function pintarPedaco(ctx, terreno, x0, y0, l, a, semMar = false) {
  const { mapa, formas, deco, centroLago, cores: C } = terreno;
  const dentro = (x, y, r = 10) => x + r >= x0 && x - r <= x0 + l && y + r >= y0 && y - r <= y0 + a;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, l, a); ctx.clip();

  // 1. Mar com profundidade contínua
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!semMar) pintarMar(ctx, terreno, dentro);

  // 2. Areia (molhada na beira, clara e quente no alto)
  ctx.fillStyle = C.areia; ctx.fill(formas.costa);
  ctx.save(); ctx.clip(formas.costa);
  for (const [largura, alfa] of [[74, 0.16], [54, 0.2], [36, 0.28], [18, 0.4]]) { ctx.strokeStyle = comAlfa(C.areiaMolhada, alfa); ctx.lineWidth = largura; ctx.stroke(formas.costa); }
  ctx.restore();
  ctx.lineWidth = 2;
  for (const o of deco.ondulas) {
    if (!dentro(o.x, o.y, 30)) continue;
    ctx.strokeStyle = comAlfa(C.areiaSombra, 0.6); ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.quadraticCurveTo(o.x + o.l / 2, o.y - 5, o.x + o.l, o.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 250, 230, .7)'; ctx.beginPath(); ctx.moveTo(o.x + 1, o.y + 2.4); ctx.quadraticCurveTo(o.x + o.l / 2, o.y - 2.6, o.x + o.l, o.y + 2.4); ctx.stroke();
  }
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
  for (const e of deco.estrelas) if (dentro(e.x, e.y, 10)) desenharEstrelaDoMar(ctx, e);

  // 3. Grama em degrau: sombra na areia, barranco de terra e capim por cima
  ctx.save();
  ctx.shadowColor = 'rgba(140, 100, 40, 0.42)'; ctx.shadowBlur = 14 * ctx.getTransform().a; ctx.shadowOffsetY = 10 * ctx.getTransform().a;
  ctx.fillStyle = '#a5743f'; ctx.translate(0, 15); ctx.fill(formas.grama);
  ctx.restore();
  ctx.save(); ctx.translate(0, 11); ctx.fillStyle = '#c8955a'; ctx.fill(formas.grama); ctx.restore();
  ctx.save(); ctx.translate(0, 6); ctx.fillStyle = C.gramaFunda; ctx.fill(formas.grama); ctx.restore();
  ctx.fillStyle = C.grama; ctx.fill(formas.grama);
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
  // Faixa clara na beira: a luz bate na borda do gramado
  ctx.strokeStyle = comAlfa(C.gramaClara, 0.5); ctx.lineWidth = 9; ctx.stroke(formas.grama);
  ctx.strokeStyle = comAlfa('#d8f3a4', 0.6); ctx.lineWidth = 3.4; ctx.stroke(formas.grama);
  ctx.restore();

  // 4. Rio com margens: só existe em terra; na foz, a água clareia e encontra o mar
  if (formas.rio) {
    const L = mapa.rio.largura;
    ctx.save(); ctx.clip(formas.costa);
    for (const [cor, larg] of [['#cdb98a', L + 44], [comAlfa(P.margem, 0.55), L + 16], [P.aguaFunda, L + 4], [P.agua, L - 14], [comAlfa(P.aguaClara, 0.55), L * 0.45]]) { ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke(formas.rio); }
    for (const [x, y] of terreno.foz) {
      const g = ctx.createRadialGradient(x, y, 10, x, y, L * 2.1);
      g.addColorStop(0, 'rgba(150, 236, 226, 1)'); g.addColorStop(0.35, 'rgba(128, 224, 226, .85)'); g.addColorStop(1, 'rgba(110, 205, 226, 0)');
      ctx.strokeStyle = g; ctx.lineWidth = L + 4; ctx.stroke(formas.rio);
    }
    ctx.restore();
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

  // 6. Caminhos de terra batida: uma camada de cada vez, para as trilhas se unirem sem emenda
  const trilhas = (mapa.caminhos || []).map(cam => [formas.caminhos[cam.id], cam.largura]);
  const camadaTrilha = (cor, largura, dy = 0) => {
    ctx.save(); ctx.translate(0, dy); ctx.strokeStyle = cor;
    for (const [f, l] of trilhas) { ctx.lineWidth = largura(l); ctx.stroke(f); }
    ctx.restore();
  };
  camadaTrilha(mesclar(C.grama, C.gramaSombra, 0.7), l => l + 16);
  camadaTrilha(C.terraBorda, l => l + 6, -1.5);
  camadaTrilha(C.terra, l => l, 1.5);
  camadaTrilha(mesclar(C.terra, C.terraClara, 0.4), l => l * 0.78, 2);
  camadaTrilha(mesclar(C.terra, C.terraClara, 0.75), l => l * 0.5, 2);
  for (const p of deco.pedrinhas) {
    if (!dentro(p.x, p.y, 5)) continue;
    ctx.fillStyle = p.cor;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  }

  for (const p of deco.pedrasTrilha) if (dentro(p.x, p.y, 12)) desenharPedraTrilha(ctx, p);
  // Pisos pintados, praças e o paredão com as escadas
  for (const i of mapa.chao || []) pintarChao(ctx, i, dentro, C);
  for (const p of mapa.pracas || []) if (dentro(p.x, p.y, p.r + 20)) pintarPraca(ctx, p, C);
  formas.degraus.forEach((g, i) => pintarDegrau(ctx, g, mapa.semente + 71 + i, C));

  // 7. Sombras de objetos, tufos, flores e juncos
  for (const s of deco.sombras) {
    if (!dentro(s.x, s.y, s.rx)) continue;
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.rx);
    g.addColorStop(0, 'rgba(24, 72, 52, 0.36)'); g.addColorStop(0.72, 'rgba(24, 72, 52, 0.24)'); g.addColorStop(1, 'rgba(24, 72, 52, 0)');
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, s.ry / s.rx); ctx.translate(-s.x, -s.y);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const t of deco.tufos) if (dentro(t.x, t.y, 8)) desenharTufo(ctx, t);
  for (const c of deco.cogumelos) if (dentro(c.x, c.y, 14)) desenharCogumelo(ctx, c);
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
  for (const k of [].concat(mapa.cais || [])) if (dentro(k.x, k.y + k.comprimento / 2, k.comprimento)) desenharCais(ctx, k);
  if (mapa.toalha) desenharToalha(ctx, mapa.toalha);

  if (semMar) { ctx.restore(); return; }
  // 10. Grão de papel (bem sutil) unifica tudo como uma ilustração
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = ctx.createPattern(terreno.grao, 'repeat');
  ctx.fillRect(x0, y0, l, a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}

function desenharEstrelaDoMar(ctx, e) {
  const estrela = (r, cor) => {
    ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineWidth = r * 0.45; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, d = i % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  ctx.save(); ctx.translate(e.x + 1.2, e.y + 1.8); ctx.rotate(e.a); estrela(e.r, 'rgba(150, 105, 50, .32)'); ctx.restore();
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.a); estrela(e.r, e.cor);
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * e.r * 0.5, Math.sin(a) * e.r * 0.5, 0.9, 0, 7); ctx.fill(); }
  ctx.restore();
}

function desenharCogumelo(ctx, c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s);
  ctx.fillStyle = 'rgba(24, 72, 52, .28)'; ctx.beginPath(); ctx.ellipse(3, 0.5, 8, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3de'; ctx.beginPath(); ctx.roundRect(-2.6, -8, 5.2, 9, 2.4); ctx.fill();
  ctx.fillStyle = c.cor; ctx.beginPath(); ctx.moveTo(-8, -7); ctx.quadraticCurveTo(-7, -16, 0, -16); ctx.quadraticCurveTo(7, -16, 8, -7); ctx.quadraticCurveTo(0, -4.5, -8, -7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (const [x, y, r] of [[-3.4, -10.5, 1.5], [1.5, -12.8, 1.3], [4.4, -9, 1.2]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}

function desenharPedraTrilha(ctx, p) {
  const [base, luz] = p.v < 0.5 ? ['#bfb5a6', '#e4ddd0'] : ['#cbb596', '#ecdcc0'];
  ctx.fillStyle = 'rgba(80, 70, 40, .3)'; ctx.beginPath(); ctx.ellipse(p.x + 1.6, p.y + 2, p.r * 1.05, p.r * 0.72, 0, 0, 7); ctx.fill();
  ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.74, 0, 0, 7); ctx.fill();
  ctx.fillStyle = luz; ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.2, p.y - p.r * 0.2, p.r * 0.62, p.r * 0.38, -0.2, 0, 7); ctx.fill();
}

function desenharTufo(ctx, t) {
  ctx.strokeStyle = t.cor; ctx.lineWidth = 1.9 * t.s; ctx.lineCap = 'round';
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
