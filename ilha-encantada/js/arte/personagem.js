// Personagens de corpo inteiro desenhados por partes (boneco articulado).
// Proporções infantis: cabeça grande (~1/3 da altura), membros curtos.
// Vistas: frente, costas e lado (espelhado para a esquerda).
import { PELES, CABELOS, ROUPAS, CALCAS, tom, comAlfa } from './paleta.js';

const PROP = {
  crianca: { cabeca: 15.5, ombro: -43, quadril: -21, perna: 19, braco: 16, largOmbro: 11, largQuadril: 11.5, cabecaY: -60 },
  adulto: { cabeca: 14, ombro: -62, quadril: -32, perna: 30, braco: 25, largOmbro: 13, largQuadril: 13.5, cabecaY: -78 },
};

/**
 * Desenha um personagem com a âncora nos pés (0,0).
 * aparencia: { pele, cabelo, corCabelo, roupa, corRoupa, corCalca, acessorio, avental, barba, mochila, proporcao }
 * pose: { vista: 'frente'|'costas'|'lado', espelhar, fase, andando, t, acao, progressoAcao, piscar }
 */
export function desenharPersonagem(ctx, ap, pose) {
  const p = PROP[ap.proporcao || 'crianca'];
  const pele = typeof ap.pele === 'number' ? PELES[ap.pele] : ap.pele;
  const corCabelo = typeof ap.corCabelo === 'number' ? CABELOS[ap.corCabelo] : ap.corCabelo;
  const corRoupa = typeof ap.corRoupa === 'number' ? ROUPAS[ap.corRoupa] : ap.corRoupa;
  const corCalca = typeof ap.corCalca === 'number' ? CALCAS[ap.corCalca] : ap.corCalca;
  const { vista = 'frente', espelhar = false, fase = 0, andando = 0, t = 0, acao = null, progressoAcao = 0 } = pose;

  // Movimentos: passo, respiração, pulos
  const passo = Math.sin(fase);
  const balanco = andando * passo;
  let saltoY = andando * Math.abs(Math.sin(fase)) * -2.2;
  let esticar = 1 + Math.sin(t * 2.2) * 0.012;
  let bracoE = balanco * 0.55, bracoD = -balanco * 0.55;  // ângulos (radianos)
  let bocaAberta = false;
  if (acao === 'interagir') {
    const k = Math.sin(Math.min(1, progressoAcao) * Math.PI);
    bracoD = -1.9 * k; if (vista === 'lado') bracoD = -1.5 * k;
  } else if (acao === 'pular' || acao === 'embarcar') {
    const pr = progressoAcao;
    if (pr < 0.2) { esticar = 1 - pr * 0.6; } else {
      const v = (pr - 0.2) / 0.8; saltoY = -Math.sin(v * Math.PI) * 26; esticar = 1 + Math.sin(v * Math.PI) * 0.06;
    }
    bracoE = bracoD = -0.9;
  } else if (acao === 'celebrar') {
    const v = (progressoAcao * 2) % 1;
    saltoY = -Math.sin(v * Math.PI) * 18;
    bracoE = 2.6; bracoD = -2.6; bocaAberta = true;
    if (vista === 'lado') { bracoE = -2.6; bracoD = -2.6; }
  }

  ctx.save();
  if (espelhar) ctx.scale(-1, 1);
  ctx.translate(0, saltoY);
  ctx.scale(1, esticar);

  const contorno = comAlfa('#3b3a4a', 0.28);
  const corSapato = ap.sapato || '#6b4f3a';
  const pernaNua = ap.roupa === 'vestido' || ap.roupa === 'camiseta';
  const corPerna = pernaNua && ap.proporcao !== 'adulto' ? pele : corCalca;

  if (vista === 'lado') {
    // Perna de trás, braço de trás, corpo, perna da frente, braço da frente
    perna(ctx, 1, p.quadril, p.perna, -balanco * 0.5, tom(corPerna, -0.15), tom(corSapato, -0.15), true);
    braco(ctx, -2, p.ombro + 2, p.braco, bracoE * 0.9, tom(manga(ap, corRoupa, pele), -0.2), tom(pele, -0.12));
    if (ap.mochila) mochilaLado(ctx, p);
    tronco(ctx, ap, p, corRoupa, corCalca, 'lado', contorno);
    perna(ctx, -1, p.quadril, p.perna, balanco * 0.5, corPerna, corSapato, true);
    cabeca(ctx, ap, p, pele, corCabelo, 'lado', pose, bocaAberta, contorno);
    braco(ctx, 2, p.ombro + 2, p.braco, bracoD * 0.9, manga(ap, corRoupa, pele), pele);
  } else {
    const costas = vista === 'costas';
    const levE = andando * Math.max(0, passo) * 3, levD = andando * Math.max(0, -passo) * 3;
    perna(ctx, -p.largQuadril * 0.45, p.quadril, p.perna - levE, 0, corPerna, corSapato, false);
    perna(ctx, p.largQuadril * 0.45, p.quadril, p.perna - levD, 0, corPerna, corSapato, false);
    if (costas) { cabelo(ctx, ap, p, corCabelo, 'atras-costas'); }
    braco(ctx, -p.largOmbro - 1, p.ombro + 2, p.braco, costas ? -bracoE : bracoE, manga(ap, corRoupa, pele), pele, true);
    braco(ctx, p.largOmbro + 1, p.ombro + 2, p.braco, costas ? -bracoD : bracoD, manga(ap, corRoupa, pele), pele, true);
    tronco(ctx, ap, p, corRoupa, corCalca, vista, contorno);
    if (ap.mochila && costas) mochilaCostas(ctx, p);
    cabeca(ctx, ap, p, pele, corCabelo, vista, pose, bocaAberta, contorno);
  }
  ctx.restore();
}

function manga(ap, corRoupa, pele) {
  return ap.roupa === 'vestido' && ap.proporcao !== 'adulto' ? pele : corRoupa;
}

function perna(ctx, x, quadril, comp, ang, cor, sapato, lado) {
  ctx.save();
  ctx.translate(x, quadril);
  ctx.rotate(ang);
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.roundRect(-3.6, -2, 7.2, comp + 1, 3.5); ctx.fill();
  ctx.fillStyle = sapato;
  ctx.beginPath(); ctx.ellipse(lado ? -2 : 0, comp, lado ? 6.5 : 5.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.ellipse(lado ? -3 : -1, comp - 1.4, 2.6, 1.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function braco(ctx, x, ombro, comp, ang, corManga, pele) {
  ctx.save();
  ctx.translate(x, ombro);
  ctx.rotate(ang);
  ctx.fillStyle = pele;
  ctx.beginPath(); ctx.roundRect(-3, 0, 6, comp, 3); ctx.fill();
  ctx.fillStyle = corManga;
  ctx.beginPath(); ctx.roundRect(-3.8, -1.5, 7.6, comp * 0.45, 3.5); ctx.fill();
  ctx.fillStyle = pele;
  ctx.beginPath(); ctx.arc(0, comp + 0.5, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function tronco(ctx, ap, p, cor, corCalca, vista, contorno) {
  const lado = vista === 'lado';
  const lo = lado ? p.largOmbro * 0.72 : p.largOmbro, lq = lado ? p.largQuadril * 0.75 : p.largQuadril;
  const g = ctx.createLinearGradient(-lo, p.ombro, lo, p.quadril);
  g.addColorStop(0, tom(cor, 0.16)); g.addColorStop(0.6, cor); g.addColorStop(1, tom(cor, -0.18));
  // bermuda / calça curta sob a camiseta
  if (ap.roupa === 'camiseta' || ap.roupa === 'macacao') {
    ctx.fillStyle = corCalca;
    ctx.beginPath(); ctx.roundRect(-lq, p.quadril - 4, lq * 2, ap.proporcao === 'adulto' ? p.perna * 0.95 : 9, 3); ctx.fill();
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  if (ap.roupa === 'vestido') {
    const barra = p.quadril + (ap.proporcao === 'adulto' ? p.perna * 0.8 : 6);
    ctx.moveTo(-lo + 1, p.ombro);
    ctx.quadraticCurveTo(-lo - 1, p.quadril - 6, -lq - 5, barra);
    ctx.quadraticCurveTo(0, barra + 3, lq + 5, barra);
    ctx.quadraticCurveTo(lo + 1, p.quadril - 6, lo - 1, p.ombro);
    ctx.quadraticCurveTo(0, p.ombro - 3, -lo + 1, p.ombro);
  } else {
    ctx.moveTo(-lo, p.ombro + 1);
    ctx.quadraticCurveTo(-lo - 1, p.quadril - 4, -lq, p.quadril);
    ctx.lineTo(lq, p.quadril);
    ctx.quadraticCurveTo(lo + 1, p.quadril - 4, lo, p.ombro + 1);
    ctx.quadraticCurveTo(0, p.ombro - 3, -lo, p.ombro + 1);
  }
  ctx.fill();
  ctx.strokeStyle = contorno; ctx.lineWidth = 1; ctx.stroke();
  if (ap.roupa === 'macacao') {
    ctx.fillStyle = corCalca;
    ctx.beginPath(); ctx.roundRect(-lq * 0.75, p.quadril - 14, lq * 1.5, 14, 3); ctx.fill();
    if (!lado) { ctx.fillRect(-lq * 0.7, p.ombro, 3, 16); ctx.fillRect(lq * 0.7 - 3, p.ombro, 3, 16); }
    ctx.fillStyle = '#f5b841'; ctx.beginPath(); ctx.arc(-lq * 0.55, p.quadril - 12, 1.4, 0, 7); ctx.arc(lq * 0.55, p.quadril - 12, 1.4, 0, 7); ctx.fill();
  }
  if (ap.avental) {
    ctx.fillStyle = ap.avental;
    const topo = p.ombro + 9;
    ctx.beginPath(); ctx.roundRect(-lq * 0.85, topo, lq * 1.7, (p.quadril - topo) + p.perna * 0.55, 4); ctx.fill();
    ctx.strokeStyle = comAlfa('#3b3a4a', 0.18); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(-lq * 0.55, topo + 16, lq * 1.1, 8);
  }
  // alças da mochila vistas de frente
  if (ap.mochila && vista === 'frente') {
    ctx.strokeStyle = tom(ap.mochila, -0.1); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-lo + 3, p.ombro + 1); ctx.lineTo(-lo + 4, p.quadril - 6); ctx.moveTo(lo - 3, p.ombro + 1); ctx.lineTo(lo - 4, p.quadril - 6); ctx.stroke();
  }
}

function mochilaCostas(ctx, p) {
  ctx.fillStyle = '#d9784a';
  ctx.beginPath(); ctx.roundRect(-10, p.ombro + 2, 20, 20, 6); ctx.fill();
  ctx.fillStyle = '#c4633a'; ctx.beginPath(); ctx.roundRect(-10, p.ombro + 2, 20, 7, [6, 6, 2, 2]); ctx.fill();
  ctx.fillStyle = '#f2c46a'; ctx.beginPath(); ctx.roundRect(-6, p.ombro + 12, 12, 7, 3); ctx.fill();
}

function mochilaLado(ctx, p) {
  ctx.fillStyle = '#c4633a';
  ctx.beginPath(); ctx.roundRect(-14, p.ombro + 2, 9, 19, 4); ctx.fill();
}

function cabeca(ctx, ap, p, pele, corCabelo, vista, pose, bocaAberta, contorno) {
  const r = p.cabeca, cy = p.cabecaY;
  // pescoço
  ctx.fillStyle = tom(pele, -0.12);
  ctx.fillRect(-3, cy + r - 4, 6, 6);
  if (vista !== 'costas') cabelo(ctx, ap, p, corCabelo, 'atras');
  // rosto com luz no alto à esquerda
  const g = ctx.createRadialGradient(-r * 0.35, cy - r * 0.4, r * 0.2, 0, cy, r * 1.1);
  g.addColorStop(0, tom(pele, 0.12)); g.addColorStop(0.75, pele); g.addColorStop(1, tom(pele, -0.1));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, cy, r, r * 0.96, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = contorno; ctx.lineWidth = 1; ctx.stroke();
  if (vista === 'frente') {
    ctx.fillStyle = pele;
    ctx.beginPath(); ctx.arc(-r + 0.5, cy + 2, 3.4, 0, Math.PI * 2); ctx.arc(r - 0.5, cy + 2, 3.4, 0, Math.PI * 2); ctx.fill();
    rosto(ctx, ap, r, cy, 0, pose, bocaAberta, false);
  } else if (vista === 'lado') {
    ctx.fillStyle = tom(pele, -0.05);
    ctx.beginPath(); ctx.arc(-2, cy + 2, 3.4, 0, Math.PI * 2); ctx.fill();
    rosto(ctx, ap, r, cy, 6.5, pose, bocaAberta, true);
  }
  cabelo(ctx, ap, p, corCabelo, vista === 'costas' ? 'costas' : (vista === 'lado' ? 'frente-lado' : 'frente'));
  acessorio(ctx, ap, p, vista);
}

function rosto(ctx, ap, r, cy, dx, pose, bocaAberta, lado) {
  const piscando = pose.piscar;
  const olhos = lado ? [dx + 1.5] : [-5.3, 5.3];
  for (const ox of olhos) {
    if (piscando) {
      ctx.strokeStyle = '#3b2a22'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox - 2.4, cy + 0.5); ctx.quadraticCurveTo(ox, cy + 2, ox + 2.4, cy + 0.5); ctx.stroke();
    } else {
      ctx.fillStyle = '#3b2a22';
      ctx.beginPath(); ctx.ellipse(ox, cy, 2.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ox - 0.8, cy - 1.2, 1, 0, Math.PI * 2); ctx.fill();
    }
  }
  // bochechas
  ctx.fillStyle = 'rgba(239, 120, 110, 0.28)';
  for (const ox of lado ? [dx + 1] : [-8.5, 8.5]) { ctx.beginPath(); ctx.ellipse(ox, cy + 5, 3.2, 2.1, 0, 0, Math.PI * 2); ctx.fill(); }
  // boca
  const mx = lado ? dx + 3 : 0;
  ctx.strokeStyle = '#7a3b30'; ctx.lineWidth = 1.5;
  if (bocaAberta) {
    ctx.fillStyle = '#8a3b33';
    ctx.beginPath(); ctx.moveTo(mx - 3.2, cy + 6.5); ctx.quadraticCurveTo(mx, cy + 11.5, mx + 3.2, cy + 6.5); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(mx - 2.6, cy + 7); ctx.quadraticCurveTo(mx, cy + 9.2, mx + 2.6, cy + 7); ctx.stroke();
  }
  if (ap.barba) {
    ctx.fillStyle = typeof ap.corCabelo === 'number' ? CABELOS[ap.corCabelo] : ap.corCabelo;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.ellipse(lado ? dx - 1 : 0, cy + 10, lado ? 7 : 10, 5.5, 0, 0, Math.PI); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (ap.oculos || ap.acessorio === 'oculos') {
    ctx.strokeStyle = '#5e3c25'; ctx.lineWidth = 1.3;
    for (const ox of olhos) { ctx.beginPath(); ctx.arc(ox, cy, 4.2, 0, Math.PI * 2); ctx.stroke(); }
    if (!lado) { ctx.beginPath(); ctx.moveTo(-1.2, cy - 0.5); ctx.lineTo(1.2, cy - 0.5); ctx.stroke(); }
  }
}

// Penteados: camadas atrás da cabeça e na frente (franja)
function cabelo(ctx, ap, p, cor, camada) {
  const r = p.cabeca, cy = p.cabecaY;
  const estilo = ap.cabelo;
  ctx.fillStyle = cor;
  const brilho = () => {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-2, cy - 3, r * 0.75, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke();
  };
  if (camada === 'atras' || camada === 'atras-costas') {
    if (estilo === 'crespo') { ctx.beginPath(); ctx.arc(0, cy - 3, r * 1.32, 0, Math.PI * 2); ctx.fill(); }
    if (estilo === 'longo') { ctx.beginPath(); ctx.roundRect(-r * 1.02, cy - r * 0.3, r * 2.04, r * 1.7, [4, 4, 8, 8]); ctx.fill(); }
    if (estilo === 'trancas') {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(s * (r + 1), cy + 6 + i * 5.5, 3.6, 3.4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ef8a6f'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (r + 1), cy + 27, 2.4, 0, 7); ctx.fill(); }
      ctx.fillStyle = cor;
    }
    if (estilo === 'rabo') { ctx.beginPath(); ctx.ellipse(r * 0.95, cy + 4, 4.5, 11, -0.25, 0, Math.PI * 2); ctx.fill(); }
    if (estilo === 'cacheado') { for (const [dx, dy] of [[-r, cy + 2], [r, cy + 2], [-r * 0.85, cy + 8], [r * 0.85, cy + 8]]) { ctx.beginPath(); ctx.arc(dx, dy, 5, 0, 7); ctx.fill(); } }
    return;
  }
  if (camada === 'costas') {
    ctx.beginPath(); ctx.ellipse(0, cy - 1, r * 1.03, r * 0.99, 0, 0, Math.PI * 2); ctx.fill();
    if (estilo === 'cacheado' || estilo === 'crespo') {
      const raio = estilo === 'crespo' ? r * 1.32 : r * 1.06;
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * raio * 0.85, cy - 2 + Math.sin(a) * raio * 0.85, estilo === 'crespo' ? 6 : 4.5, 0, 7); ctx.fill(); }
    }
    if (estilo === 'coque') { ctx.beginPath(); ctx.arc(0, cy - r * 0.9, 7, 0, 7); ctx.fill(); }
    if (estilo === 'rabo') { ctx.beginPath(); ctx.ellipse(0, cy + r * 0.7, 4.5, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    brilho();
    return;
  }
  const lado = camada === 'frente-lado';
  // Topo e franja
  ctx.beginPath();
  if (estilo === 'crespo') {
    ctx.arc(0, cy - 4, r * 1.2, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(r * 0.6, cy - r * 0.55, 0, cy - r * 0.6);
    ctx.quadraticCurveTo(-r * 0.6, cy - r * 0.55, -r * 1.2, cy - 4);
  } else {
    ctx.ellipse(0, cy - r * 0.18, r * 1.04, r * 0.86, 0, Math.PI * 0.98, Math.PI * 2.02);
    if (lado) {
      ctx.quadraticCurveTo(r * 0.7, cy - r * 0.6, r * 0.2, cy - r * 0.55);
      ctx.quadraticCurveTo(-r * 0.5, cy - r * 0.2, -r * 1.04, cy);
    } else {
      ctx.quadraticCurveTo(r * 0.55, cy - r * 0.62, r * 0.1, cy - r * 0.5);
      ctx.quadraticCurveTo(-r * 0.4, cy - r * 0.72, -r * 1.04, cy - r * 0.05);
    }
  }
  ctx.fill();
  if (estilo === 'cacheado') {
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.95, cy - 4 + Math.sin(a) * r * 0.86, 4.6, 0, 7); ctx.fill(); }
  }
  if (estilo === 'coque') { ctx.beginPath(); ctx.arc(lado ? -r * 0.5 : 0, cy - r * 1.02, 6.5, 0, 7); ctx.fill(); }
  if (estilo === 'curto' && !lado) { ctx.beginPath(); ctx.ellipse(-r * 0.2, cy - r * 0.62, r * 0.55, r * 0.3, -0.3, 0, Math.PI * 2); ctx.fill(); }
  if (lado && (estilo === 'longo' || estilo === 'cacheado')) { ctx.beginPath(); ctx.roundRect(-r * 1.04, cy - r * 0.3, r * 0.9, r * 1.5, 5); ctx.fill(); }
  if (lado && estilo === 'rabo') { ctx.beginPath(); ctx.ellipse(-r * 1.05, cy + 2, 4.5, 10, 0.3, 0, Math.PI * 2); ctx.fill(); }
  brilho();
}

function acessorio(ctx, ap, p, vista) {
  const r = p.cabeca, cy = p.cabecaY;
  switch (ap.acessorio) {
    case 'chapeu':
      ctx.fillStyle = '#e8c98a';
      ctx.beginPath(); ctx.ellipse(0, cy - r * 0.55, r * 1.55, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efd49a'; ctx.beginPath(); ctx.ellipse(0, cy - r * 0.78, r * 0.9, r * 0.6, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ef8a6f'; ctx.fillRect(-r * 0.9, cy - r * 0.78, r * 1.8, 3.5);
      break;
    case 'laco':
      if (vista === 'costas') break;
      ctx.fillStyle = '#e56a8a';
      { const x = vista === 'lado' ? -r * 0.2 : r * 0.55, y = cy - r * 0.78;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y - 5); ctx.lineTo(x - 7, y + 5); ctx.closePath(); ctx.moveTo(x, y); ctx.lineTo(x + 7, y - 5); ctx.lineTo(x + 7, y + 5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
      break;
    case 'bone':
      ctx.fillStyle = '#4a8fc1';
      ctx.beginPath(); ctx.ellipse(0, cy - r * 0.5, r * 1.03, r * 0.62, 0, Math.PI, 0); ctx.fill();
      if (vista !== 'costas') { ctx.beginPath(); ctx.ellipse(vista === 'lado' ? r * 0.7 : 0, cy - r * 0.45, r * (vista === 'lado' ? 0.7 : 0.9), 3.2, 0, 0, Math.PI * 2); ctx.fill(); }
      break;
    default: break;
  }
}

// ---------- Animais ----------
export function desenharPato(ctx, t, nadando = true, espelhar = false) {
  ctx.save();
  if (espelhar) ctx.scale(-1, 1);
  const bob = Math.sin(t * 2.4) * 1.2;
  if (nadando) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 2; i++) {
      const k = ((t * 0.6 + i * 0.5) % 1);
      ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.ellipse(0, 2, 16 + k * 14, 5 + k * 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.translate(0, bob);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(0, -6, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -9); ctx.quadraticCurveTo(-22, -16, -19, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.ellipse(-2, -8, 8, 4.5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(9, -17, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2994a'; ctx.beginPath(); ctx.moveTo(14, -18); ctx.quadraticCurveTo(22, -17, 20, -14); ctx.quadraticCurveTo(16, -13, 14, -15); ctx.fill();
  ctx.fillStyle = '#3b2a22'; ctx.beginPath(); ctx.arc(10.5, -19, 1.4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(59,58,74,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -6, 15, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Borboletas: movimento leve, sem piscar
export function desenharBorboleta(ctx, t, cor) {
  const asa = Math.abs(Math.sin(t * 9)) * 0.8 + 0.2;
  ctx.fillStyle = cor;
  ctx.beginPath(); ctx.ellipse(-3.5 * asa, 0, 4 * asa, 3, -0.3, 0, Math.PI * 2); ctx.ellipse(3.5 * asa, 0, 4 * asa, 3, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b3a4a'; ctx.fillRect(-0.6, -3, 1.2, 6);
}

// Personagens fixos do trecho
export const PERSONAGENS = {
  'dona-amora': {
    nome: 'Dona Amora',
    aparencia: { proporcao: 'adulto', pele: '#a86b45', cabelo: 'coque', corCabelo: '#d9d5cf', roupa: 'vestido', corRoupa: '#7fa7c9', corCalca: '#7fa7c9', acessorio: 'nenhum', oculos: true, avental: '#fbf3e2', sapato: '#7e5232' },
  },
  'seu-lino': {
    nome: 'Seu Lino',
    aparencia: { proporcao: 'adulto', pele: '#e8b48f', cabelo: 'curto', corCabelo: '#6b5444', roupa: 'camiseta', corRoupa: '#5f9e6e', corCalca: '#6b4f3a', acessorio: 'nenhum', barba: true, avental: '#b8864f', sapato: '#4a3a2e' },
  },
  // Moradores das ilhas novas (um por estação). São pessoas da ilha, nunca personagens bíblicos.
  'dona-cida': { nome: 'Dona Cida', aparencia: { proporcao: 'adulto', pele: '#d39b6f', cabelo: 'coque', corCabelo: '#2b211c', roupa: 'vestido', corRoupa: '#ef8a6f', corCalca: '#ef8a6f', acessorio: 'nenhum', oculos: true, avental: '#fff3d6', sapato: '#7e5232' } },
  'tio-beto': { nome: 'Tio Beto', aparencia: { proporcao: 'adulto', pele: '#87532f', cabelo: 'curto', corCabelo: '#2b211c', roupa: 'camiseta', corRoupa: '#4a8fc1', corCalca: '#3b3a4a', acessorio: 'nenhum', barba: false, sapato: '#4a3a2e' } },
  'vovo-rosa': { nome: 'Vovó Rosa', aparencia: { proporcao: 'adulto', pele: '#f6d3b3', cabelo: 'coque', corCabelo: '#d9d5cf', roupa: 'vestido', corRoupa: '#e56a8a', corCalca: '#e56a8a', acessorio: 'nenhum', oculos: true, sapato: '#7e5232' } },
  'mestre-davi': { nome: 'Mestre Davi', aparencia: { proporcao: 'adulto', pele: '#b17449', cabelo: 'curto', corCabelo: '#4a2e1f', roupa: 'camiseta', corRoupa: '#f5b841', corCalca: '#6b4f3a', acessorio: 'nenhum', barba: true, avental: '#b8864f', sapato: '#4a3a2e' } },
  'capita-ines': { nome: 'Capitã Inês', aparencia: { proporcao: 'adulto', pele: '#ebbd97', cabelo: 'longo', corCabelo: '#b5562b', roupa: 'camiseta', corRoupa: '#2f8a8a', corCalca: '#4a6fa5', acessorio: 'nenhum', sapato: '#3b3a4a' } },
  'seu-joao': { nome: 'Seu João', aparencia: { proporcao: 'adulto', pele: '#5e3822', cabelo: 'curto', corCabelo: '#c9c6c0', roupa: 'camiseta', corRoupa: '#7c8a4a', corCalca: '#6b4f3a', acessorio: 'nenhum', barba: true, sapato: '#4a3a2e' } },
  'lia': { nome: 'Lia', aparencia: { proporcao: 'adulto', pele: '#d39b6f', cabelo: 'trancas', corCabelo: '#2b211c', roupa: 'vestido', corRoupa: '#9b7fc4', corCalca: '#9b7fc4', acessorio: 'nenhum', sapato: '#7e5232' } },
  'doutora-ana': { nome: 'Doutora Ana', aparencia: { proporcao: 'adulto', pele: '#ebbd97', cabelo: 'cacheado', corCabelo: '#4a2e1f', roupa: 'camiseta', corRoupa: '#f2efe6', corCalca: '#4a6fa5', acessorio: 'nenhum', oculos: true, avental: '#ffffff', sapato: '#3b3a4a' } },
  'seu-chico': { nome: 'Seu Chico', aparencia: { proporcao: 'adulto', pele: '#e8b48f', cabelo: 'curto', corCabelo: '#7a4b2a', roupa: 'camiseta', corRoupa: '#ef8a6f', corCalca: '#3b3a4a', acessorio: 'nenhum', avental: '#4f9d69', sapato: '#4a3a2e' } },
  'professor-leo': { nome: 'Professor Léo', aparencia: { proporcao: 'adulto', pele: '#a8714f', cabelo: 'curto', corCabelo: '#1f1a17', roupa: 'camiseta', corRoupa: '#3d5a99', corCalca: '#4a3a2e', acessorio: 'nenhum', oculos: true, avental: '#f2efe6', sapato: '#3b3a4a' } },
  'maestra-julia': { nome: 'Maestra Júlia', aparencia: { proporcao: 'adulto', pele: '#87532f', cabelo: 'cacheado', corCabelo: '#2b211c', roupa: 'vestido', corRoupa: '#4a8fc1', corCalca: '#4a8fc1', acessorio: 'nenhum', sapato: '#7e5232' } },
  'tia-bia': { nome: 'Tia Bia', aparencia: { proporcao: 'adulto', pele: '#f6d3b3', cabelo: 'longo', corCabelo: '#d9ae5f', roupa: 'camiseta', corRoupa: '#f5b841', corCalca: '#c07a5a', acessorio: 'nenhum', avental: '#e56a8a', sapato: '#7e5232' } },
};
