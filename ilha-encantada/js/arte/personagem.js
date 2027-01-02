// Personagens de corpo inteiro desenhados por partes (boneco articulado).
// Proporções infantis: cabeça grande, olhos grandes, membros curtos e roliços.
// Cada braço e cada perna tem cotovelo/joelho (curva), e a pose vem de `calcularPose`.
// Vistas: frente, costas e lado (espelhado para a esquerda).
import { PELES, CABELOS, ROUPAS, CALCAS, tom, comAlfa } from './paleta.js';

const PROP = {
  crianca: { cabeca: 17.5, ombro: -41.5, quadril: -20, perna: 18.5, braco: 17, largOmbro: 10.2, largQuadril: 11.4, cabecaY: -59, espBraco: 6.6, espPerna: 7.6 },
  adulto: { cabeca: 15.5, ombro: -62, quadril: -32, perna: 30.5, braco: 26, largOmbro: 13, largQuadril: 13, cabecaY: -78.5, espBraco: 7.2, espPerna: 8.6 },
};
const TRACO = '#4a2f2a';

const suave = v => v * v * (3 - 2 * v);
const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const vaiVem = v => Math.sin(Math.min(1, Math.max(0, v)) * Math.PI);

/**
 * Converte a ação em ângulos. Ângulo de braço/perna: 0 = para baixo; negativo = para a direita
 * (na vista de lado, para a frente do boneco); positivo = para a esquerda (para trás).
 * bracoE/bracoD: na vista de lado, E = braço de trás e D = braço da frente.
 */
function calcularPose(pose) {
  const { vista = 'frente', fase = 0, andando = 0, t = 0, acao = null, progressoAcao: pr = 0 } = pose;
  const lado = vista === 'lado', passo = Math.sin(fase), ondaResp = Math.sin(t * 2.2);
  const r = {
    saltoY: -Math.abs(passo) * 2.6 * andando, esticar: 1 + ondaResp * 0.012 * (1 - andando), inclinar: lado ? 0.05 * andando : passo * 0.035 * andando,
    bracoE: passo * 0.85 * andando + (lado ? 0.1 : 0.16), bracoD: -passo * 0.85 * andando + (lado ? -0.06 : -0.16), dobraE: 0.25, dobraD: 0.25,
    pernaE: -passo * 0.62 * andando, pernaD: passo * 0.62 * andando, joelhoE: Math.max(0, Math.cos(fase)) * 0.9 * andando, joelhoD: Math.max(0, -Math.cos(fase)) * 0.9 * andando,
    boca: 'sorriso', olhos: 'normal', cabecaY: ondaResp * 0.35 * (1 - andando) + Math.abs(passo) * 0.8 * andando, cabecaA: 0, semPernas: false, giro: 1,
  };
  if (!lado) { r.bracoE = 0.16 + Math.max(0, passo) * 0.35 * andando; r.bracoD = -0.16 - Math.max(0, -passo) * 0.35 * andando; r.subirE = Math.max(0, passo) * 5.5 * andando; r.subirD = Math.max(0, -passo) * 5.5 * andando; r.pernaE = r.pernaD = 0; r.balancoBracos = passo * andando; }
  switch (acao) {
    case 'interagir': { const k = vaiVem(pr); r.bracoD = lado ? -1.5 * k : -1.9 * k - 0.16; r.dobraD = 0.5 * k; break; }
    case 'acenar': { const k = entre(pr, 0, 0.18) * entre(1 - pr, 0, 0.18); r.bracoD = lado ? -2.5 * k : -2.65 * k - 0.16 + Math.sin(pr * 26) * 0.28 * k; r.dobraD = 0.2; r.boca = 'aberta'; r.cabecaA = 0.07 * k; break; }
    case 'pular': case 'embarcar': {
      if (pr < 0.18) { const k = pr / 0.18; r.esticar = 1 - 0.16 * Math.sin(k * Math.PI / 2); r.bracoE = lado ? 0.9 * k : 0.5; r.bracoD = lado ? 0.9 * k : -0.5; }
      else if (pr < 0.86) {
        const v = (pr - 0.18) / 0.68, s = Math.sin(v * Math.PI);
        r.saltoY = -s * (pose.alturaPulo || 30); r.esticar = 1 + 0.07 * s; r.boca = 'aberta';
        r.bracoE = lado ? -2.3 * s : 2.5 * s + 0.2; r.bracoD = lado ? -2.5 * s : -2.5 * s - 0.2;
        r.pernaD = lado ? -0.95 * s : -0.25 * s; r.joelhoD = 1.1 * s; r.pernaE = lado ? 0.55 * s : 0.25 * s; r.joelhoE = 0.9 * s; r.subirE = r.subirD = lado ? 0 : 5 * s;
      } else { const k = (pr - 0.86) / 0.14; r.esticar = 1 - 0.13 * Math.sin(k * Math.PI); }
      break;
    }
    case 'celebrar': {
      const v = (pr * 2) % 1, s = Math.sin(v * Math.PI);
      r.saltoY = -s * 18; r.esticar = v < 0.08 || v > 0.94 ? 0.93 : 1.03;
      r.bracoE = lado ? -2.6 : 2.6; r.bracoD = lado ? -2.8 : -2.6; r.boca = 'aberta'; r.olhos = 'felizes'; r.subirE = 4 * s; r.subirD = 2 * s;
      break;
    }
    // Colher: estica o braço até o galho, segura e traz para a cestinha
    case 'colher': {
      const ida = suave(entre(pr, 0, 0.38)), volta = suave(entre(pr, 0.5, 0.88)), k = ida * (1 - volta);
      r.bracoD = lado ? -1.95 * k - 0.55 * volta : -1.8 * k; r.dobraD = 0.2 + 0.9 * volta * (1 - entre(pr, 0.88, 1)); r.inclinar = 0.1 * k; r.bracoE = lado ? -0.75 : 0.35; r.dobraE = 0.9; r.esticar = 1 + 0.03 * k;
      r.boca = pr > 0.45 ? 'aberta' : 'sorriso'; r.cabecaA = -0.08 * k;
      break;
    }
    case 'sentado': r.semPernas = true; r.bracoE = -0.75; r.bracoD = -0.6; r.dobraE = r.dobraD = 0.5; break;
    // Pescar: progressoAcao aqui é o ângulo da vara (0 = descansando, 1 = puxando forte)
    case 'pescar': r.semPernas = true; r.bracoE = -1.25 - 0.55 * pr; r.bracoD = -1.1 - 0.6 * pr; r.dobraE = 0.35 + pr * 0.5; r.dobraD = 0.35 + pr * 0.5; r.inclinar = -0.16 * pr; r.boca = pr > 0.55 ? 'esforco' : 'sorriso'; break;
    case 'mostrar': r.semPernas = true; r.bracoE = -2.5; r.bracoD = -2.4; r.dobraE = r.dobraD = 0.15; r.boca = 'aberta'; r.olhos = 'felizes'; break;
    // Balançar: progressoAcao de -1 a 1 (para trás / para a frente)
    case 'balancar': if (!lado) { r.bracoE = 2.78; r.bracoD = -2.78; r.dobraE = r.dobraD = 0.1; const k = Math.max(0, pr); r.subirE = 6 + 5 * k; r.subirD = 5 + 5 * k; r.boca = 'aberta'; r.olhos = Math.abs(pr) > 0.55 ? 'felizes' : 'normal'; break; } r.bracoE = -2.75; r.bracoD = -2.65; r.dobraE = r.dobraD = 0.35; r.pernaE = -1.25 - pr * 0.35; r.pernaD = -1.35 - pr * 0.35; r.joelhoE = r.joelhoD = 0.9 - pr * 0.8; r.boca = 'aberta'; r.olhos = pr > 0.4 ? 'felizes' : 'normal'; r.inclinar = -0.1 * pr; break;
    // Remar: progressoAcao de -1 a 1 acompanha o remo
    case 'remar': r.semPernas = true; r.bracoE = -0.95 - pr * 0.3; r.bracoD = -0.85 - pr * 0.4; r.dobraE = r.dobraD = 0.35 - pr * 0.2; r.inclinar = 0.07 * pr; break;
    case 'chutar': {
      const pre = vaiVem(entre(pr, 0, 0.35)), chute = vaiVem(entre(pr, 0.28, 0.9));
      r.pernaD = 0.75 * pre - 1.35 * chute; r.joelhoD = 0.9 * pre; r.bracoE = -0.9 * chute; r.bracoD = 0.8 * chute; r.inclinar = -0.12 * chute; r.boca = 'aberta';
      break;
    }
    case 'surpresa': { const k = entre(pr, 0, 0.15) * entre(1 - pr, 0, 0.12); r.bracoE = lado ? -1.9 * k : 0.16 + 2.1 * k; r.bracoD = lado ? -1.7 * k : -0.16 - 2.1 * k; r.dobraE = r.dobraD = 0.9 * k + 0.2; r.boca = 'surpresa'; r.saltoY = -vaiVem(entre(pr, 0, 0.3)) * 7; break; }
    case 'girar': r.giro = Math.cos(pr * Math.PI * 4); r.bracoE = lado ? 1.1 : 1.5; r.bracoD = lado ? -1.1 : -1.5; r.saltoY = -vaiVem(pr) * 8; r.boca = 'aberta'; r.olhos = 'felizes'; break;
    // ----- Missões de coragem e bondade (baixar = quanto o corpo desce, em pernas) -----
    case 'triste': r.bracoE = lado ? 0.05 : 0.1; r.bracoD = lado ? -0.05 : -0.1; r.dobraE = r.dobraD = 0.1; r.cabecaA = lado ? 0.16 : 0; r.cabecaY += 1.4; r.inclinar = lado ? 0.07 : 0; break;
    // Subir (de costas): progressoAcao conta as mãozadas
    case 'subir': { const s = Math.sin(pr * Math.PI * 2); r.bracoE = 2.6 + s * 0.22; r.bracoD = -2.6 + s * 0.22; r.dobraE = r.dobraD = 0.1; r.subirE = 5 + 5 * s; r.subirD = 5 - 5 * s; r.inclinar = s * 0.05; break; }
    case 'agachar': r.baixar = 0.46; if (lado) { r.pernaD = -1.35; r.joelhoD = 1.9; r.pernaE = -0.5; r.joelhoE = 2; r.inclinar = 0.16; } r.bracoD = lado ? -1.2 : -0.75; r.bracoE = lado ? -1 : 0.75; r.dobraE = r.dobraD = 0.3; break;
    case 'oferecer': r.bracoD = lado ? -1.42 : -1.15; r.bracoE = lado ? -1.2 : 0.3; r.dobraD = 0.15; r.dobraE = 0.25; break;
    case 'abracar': r.bracoD = lado ? -1.5 : -1.2; r.bracoE = lado ? -1.3 : 1.2; r.dobraE = r.dobraD = 0.5; r.inclinar = lado ? 0.1 : 0; r.olhos = 'felizes'; break;
    case 'firme': r.bracoD = lado ? -1.52 : -1.5; r.bracoE = lado ? 1.45 : 1.5; r.dobraE = r.dobraD = 0.08; if (lado) { r.pernaD = -0.3; r.pernaE = 0.3; } break;
    case 'saudar': { const v = Math.sin((pose.t || 0) * 7) * 0.2; r.bracoD = lado ? -1.98 + v : -2.5 + v; r.dobraD = 0.06; break; }   // aceno que não cobre o rosto
    case 'apontar': r.bracoD = lado ? -1.62 : -1.45; r.dobraD = 0.05; break;
    case 'erguer': r.bracoD = lado ? -2.1 : -2.35; r.dobraD = 0.35; break;
    case 'carregar': r.bracoD = lado ? -0.14 : -0.2; r.bracoE = lado ? 0.14 : 0.2; r.dobraE = r.dobraD = 0.02; break;
    case 'sentar': r.baixar = 0.465; if (lado) { r.pernaE = r.pernaD = -1.5; r.joelhoE = r.joelhoD = 1.5; } r.bracoD = lado ? -0.7 : -0.3; r.bracoE = lado ? -0.55 : 0.3; r.dobraE = r.dobraD = 0.5; break;
    case 'sentarChao': r.baixar = 0.94; if (lado) { r.pernaE = -1.42; r.pernaD = -1.62; r.joelhoE = 0.05; r.joelhoD = 0.3; } r.bracoD = lado ? -0.9 : -0.5; r.bracoE = lado ? 0.5 : 0.5; r.dobraE = r.dobraD = 0.2; break;
    case 'pedir': r.bracoD = lado ? -1.15 : 0.95; r.bracoE = lado ? -1.05 : -0.95; r.dobraE = r.dobraD = lado ? 0.9 : 0.55; break;
    case 'maoNoPeito': r.bracoD = lado ? -0.75 : 0.95; r.dobraD = lado ? 1.3 : 0.55; r.cabecaA = lado ? 0.12 : 0.05; break;
    case 'boca': r.bracoD = lado ? -2.05 : -2.3; r.bracoE = lado ? -1.9 : 2.3; r.dobraE = r.dobraD = 1.25; r.boca = 'aberta'; break;
    default: break;
  }
  if (pose.humor) Object.assign(r, HUMORES[pose.humor]);
  if (pose.semPernas) r.semPernas = true;
  return r;
}
const HUMORES = {
  feliz: { boca: 'aberta', olhos: 'felizes' }, contente: { boca: 'sorriso', olhos: 'felizes' }, normal: { boca: 'sorriso', olhos: 'normal' },
  triste: { boca: 'triste', olhos: 'tristes' }, medo: { boca: 'esforco', olhos: 'tristes' }, bravo: { boca: 'triste', olhos: 'bravos' },
  surpresa: { boca: 'surpresa', olhos: 'normal' }, dormindo: { boca: 'sorriso', olhos: 'fechados' }, respirando: { boca: 'sorriso', olhos: 'fechados' },
};

/**
 * Desenha um personagem com a âncora nos pés (0,0).
 * aparencia: { pele, cabelo, corCabelo, roupa, corRoupa, corCalca, acessorio, avental, barba, mochila, proporcao }
 * pose: { vista: 'frente'|'costas'|'lado', espelhar, fase, andando, t, acao, progressoAcao, piscar, alturaPulo, semPernas, segurar }
 *   segurar: função(ctx, x, y, angulo) chamada na mão da frente (cestinha, vara de pescar…)
 */
export function desenharPersonagem(ctx, ap, pose) {
  const p = PROP[ap.proporcao || 'crianca'];
  const pele = typeof ap.pele === 'number' ? PELES[ap.pele] : ap.pele;
  const corCabelo = typeof ap.corCabelo === 'number' ? CABELOS[ap.corCabelo] : ap.corCabelo;
  const corRoupa = typeof ap.corRoupa === 'number' ? ROUPAS[ap.corRoupa] : ap.corRoupa;
  const corCalca = typeof ap.corCalca === 'number' ? CALCAS[ap.corCalca] : ap.corCalca;
  const vista = pose.vista || 'frente';
  const q = calcularPose(pose);

  ctx.save();
  if (pose.espelhar) ctx.scale(-1, 1);
  if (q.giro !== 1) ctx.scale(Math.abs(q.giro) < 0.12 ? 0.12 : q.giro, 1);
  const descer = p.perna * (q.baixar || 0);
  ctx.translate(0, q.saltoY + descer);
  ctx.scale(2 - q.esticar, q.esticar);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  const sapato = ap.sapato || '#e9573f';
  const adulto = ap.proporcao === 'adulto';
  const perna = { nua: !adulto && ap.roupa !== 'macacao', cor: adulto && ap.roupa === 'vestido' ? pele : corCalca, pele };
  const mg = ap.roupa === 'vestido' && !adulto ? tom(corRoupa, 0.12) : ap.roupa === 'macacao' ? '#fff3dc' : corRoupa;
  const bl = { x: vista === 'lado' ? 0 : p.largQuadril * 0.5 };

  if (vista === 'lado') {
    if (!q.semPernas) desenharPerna(ctx, 1.4, p, q.pernaE, q.joelhoE, 0, perna, sapato, true, true);
    ctx.save(); ctx.translate(0, p.quadril); ctx.rotate(q.inclinar); ctx.translate(0, -p.quadril);
    desenharBraco(ctx, 1.6, p, q.bracoE, q.dobraE, tom(mg, -0.18), tom(pele, -0.12), 1);
    if (ap.mochila) mochilaLado(ctx, p, ap.mochila);
    ctx.restore();
    if (!q.semPernas) desenharPerna(ctx, -0.6, p, q.pernaD, q.joelhoD, 0, perna, sapato, true, false);
    ctx.save(); ctx.translate(0, p.quadril); ctx.rotate(q.inclinar); ctx.translate(0, -p.quadril);
    tronco(ctx, ap, p, corRoupa, corCalca, 'lado');
    ctx.save(); ctx.translate(0, q.cabecaY); ctx.translate(0, p.cabecaY); ctx.rotate(q.cabecaA); ctx.translate(0, -p.cabecaY);
    cabeca(ctx, ap, p, pele, corCabelo, 'lado', pose, q);
    ctx.restore();
    const mao = desenharBraco(ctx, -1.2, p, q.bracoD, q.dobraD, mg, pele, 1);
    if (pose.segurar) pose.segurar(ctx, mao[0], mao[1], q);
    ctx.restore();
  } else {
    const costas = vista === 'costas';
    if (!q.semPernas) {
      desenharPerna(ctx, -bl.x, p, q.pernaE, 0, (q.subirE || 0) + descer, perna, sapato, false, false);
      desenharPerna(ctx, bl.x, p, q.pernaD, 0, (q.subirD || 0) + descer, perna, sapato, false, false);
    }
    ctx.save(); ctx.translate(0, p.quadril); ctx.rotate(q.inclinar); ctx.translate(0, -p.quadril);
    const bracos = () => {
      desenharBraco(ctx, -p.largOmbro + 0.6, p, q.bracoE, q.dobraE, mg, pele, -1, costas ? 0 : -(q.balancoBracos || 0));
      const mao = desenharBraco(ctx, p.largOmbro - 0.6, p, q.bracoD, q.dobraD, mg, pele, 1, costas ? 0 : (q.balancoBracos || 0));
      if (pose.segurar) pose.segurar(ctx, mao[0], mao[1], q);
    };
    const erguidos = q.bracoE > 1.6 || q.bracoD < -1.6;
    if (!costas && ap.cabelo === 'longo') { ctx.save(); ctx.translate(0, q.cabecaY + p.cabecaY); ctx.rotate(q.cabecaA); ctx.translate(0, -p.cabecaY); cabelo(ctx, ap, p, corCabelo, 'atras'); ctx.restore(); }   // o cabelo comprido cai por trás dos ombros
    if (!erguidos) bracos();
    tronco(ctx, ap, p, corRoupa, corCalca, vista);
    if (ap.mochila && costas) mochilaCostas(ctx, p, ap.mochila);
    ctx.save(); ctx.translate(0, q.cabecaY); ctx.translate(0, p.cabecaY); ctx.rotate(q.cabecaA); ctx.translate(0, -p.cabecaY);
    cabeca(ctx, ap, p, pele, corCabelo, vista, pose, q);
    ctx.restore();
    if (erguidos) bracos();
    ctx.restore();
  }
  ctx.restore();
}

// Membro roliço: contorno escuro da própria cor por baixo e cor por cima
function membro(ctx, pontos, larg, cor) {
  const [x0, y0, cx, cy, x1, y1] = pontos;
  const risco = (l, c) => { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); };
  risco(larg + 1.5, tom(corHex(cor), -0.34)); risco(larg, cor);
}
// `tom` só aceita hexadecimal: cores já convertidas (rgb) são levadas de volta
function corHex(c) {
  if (c[0] === '#') return c;
  const m = c.match(/\d+/g).map(Number);
  return `#${m.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

function desenharPerna(ctx, x, p, ang, joelho, subir, perna, sapato, lado, atras) {
  const L = p.perna - subir, y0 = p.quadril;
  // coxa e canela: o joelho dobra para trás (só na vista de lado)
  const jx = x - Math.sin(ang) * L * 0.5, jy = y0 + Math.cos(ang) * L * 0.5;
  const a2 = ang + joelho, fx = jx - Math.sin(a2) * -L * 0.5 * -1, fy = jy + Math.cos(a2) * L * 0.5;
  const px = lado ? fx : x - Math.sin(ang) * L, py = lado ? fy : y0 + Math.cos(ang) * L;
  const cor = perna.nua ? perna.pele : perna.cor;
  const c = atras ? tom(corHex(cor), -0.16) : cor;
  membro(ctx, [x, y0, lado ? jx * 2 - (x + px) / 2 : (x + px) / 2, lado ? jy * 2 - (y0 + py) / 2 : (y0 + py) / 2, px, py - 1], p.espPerna - (perna.nua ? 0.8 : 0), c);
  // perna curta da bermuda
  if (perna.nua && perna.cor !== perna.pele) membro(ctx, [x, y0, x, y0 + 2, x + (jx - x) * 0.55, y0 + (jy - y0) * 0.6], p.espPerna + 1.6, atras ? tom(corHex(perna.cor), -0.16) : perna.cor);
  // meia e tênis
  ctx.save(); ctx.translate(px, py); ctx.rotate(lado ? a2 * 0.7 : 0);
  if (perna.nua) { ctx.fillStyle = atras ? '#dcd6cc' : '#ffffff'; ctx.beginPath(); ctx.roundRect(-3.6, -5, 7.2, 4.6, 1.6); ctx.fill(); }
  const corS = atras ? tom(corHex(sapato), -0.18) : sapato;
  ctx.fillStyle = tom(corHex(sapato), -0.4);
  if (lado) {
    ctx.beginPath(); ctx.moveTo(-5.4, -2.6); ctx.quadraticCurveTo(-5.8, 3.6, -3, 3.8); ctx.lineTo(8, 3.8); ctx.quadraticCurveTo(10.4, 3.2, 9, 0.6); ctx.quadraticCurveTo(6.4, -1.6, 3.8, -3.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = corS; ctx.beginPath(); ctx.moveTo(-4.7, -2.6); ctx.quadraticCurveTo(-5, 1.6, -3, 1.9); ctx.lineTo(8, 1.9); ctx.quadraticCurveTo(8.8, 1.2, 7.8, 0.4); ctx.quadraticCurveTo(6, -1, 3.6, -2.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7ea'; ctx.beginPath(); ctx.roundRect(-4.6, 1.5, 13.4, 1.9, 0.9); ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0.2, 5.9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = corS; ctx.beginPath(); ctx.ellipse(0, -0.4, 5.1, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ea'; ctx.beginPath(); ctx.ellipse(0, 2.6, 4.7, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-1.4, -1.6, 2, 1, -0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Devolve a posição da mão
function desenharBraco(ctx, x, p, ang, dobra, manga, pele, sentido, balanco = 0) {
  const L = p.braco + (balanco > 0 ? balanco * 1.5 : 0), y0 = p.ombro + 3.6;
  const mx = x - Math.sin(ang) * L, my = y0 + Math.cos(ang) * L;
  // o cotovelo sai para fora do corpo (frente/costas) ou para trás e para baixo (lado)
  const perp = dobra * L * 0.42;
  const cx = (x + mx) / 2 + (sentido < 0 ? -1 : 1) * Math.cos(ang) * perp * (Math.abs(ang) > 1.7 ? -0.6 : 0.6) * (sentido === 1 && ang < -0.3 ? -0.7 : 1), cy = (y0 + my) / 2 + Math.abs(Math.sin(ang)) * perp * 0.8;
  membro(ctx, [x, y0, cx, cy, mx, my], p.espBraco - 1.2, pele);
  // mão com polegar
  ctx.fillStyle = tom(corHex(pele), -0.3); ctx.beginPath(); ctx.arc(mx, my, 4.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pele; ctx.beginPath(); ctx.arc(mx, my, 3.6, 0, Math.PI * 2); ctx.fill();
  // manga até a metade do braço
  const t = 0.46, ax = x + (cx - x) * t, ay = y0 + (cy - y0) * t, bx = cx + (mx - cx) * t, by = cy + (my - cy) * t;
  membro(ctx, [x, y0, ax, ay, ax + (bx - ax) * t, ay + (by - ay) * t], p.espBraco + 1.4, manga);
  return [mx, my];
}

function tronco(ctx, ap, p, cor, corCalca, vista) {
  const lado = vista === 'lado', adulto = ap.proporcao === 'adulto';
  const lo = lado ? p.largOmbro * 0.78 : p.largOmbro, lq = lado ? p.largQuadril * 0.8 : p.largQuadril;
  const topo = p.ombro - 0.5, base = p.quadril;
  const luz = (c) => { const g = ctx.createLinearGradient(-lo, topo, lo * 1.1, base + 4); g.addColorStop(0, tom(corHex(c), 0.24)); g.addColorStop(0.5, c); g.addColorStop(1, tom(corHex(c), -0.2)); return g; };
  const contorno = c => { ctx.strokeStyle = tom(corHex(c), -0.36); ctx.lineWidth = 1; ctx.stroke(); };
  // calça / bermuda
  if (ap.roupa !== 'vestido') {
    ctx.fillStyle = luz(corCalca); ctx.beginPath(); ctx.roundRect(-lq - 0.4, base - 6, lq * 2 + 0.8, 10, [2, 2, 5, 5]); ctx.fill(); contorno(corCalca);
  }
  ctx.beginPath();
  if (ap.roupa === 'vestido') {
    const barra = base + (adulto ? p.perna * 0.62 : 8), aba = lq + (lado ? 3.4 : 5.2);
    ctx.moveTo(-lo + 1.5, topo + 1);
    ctx.bezierCurveTo(-lo - 1.5, topo + 6, -lo + 0.5, base - 9, -aba, barra - 1.6);
    ctx.quadraticCurveTo(-aba * 0.72, barra + 2.4, -aba * 0.36, barra + 0.6); ctx.quadraticCurveTo(0, barra + 3.6, aba * 0.36, barra + 0.6); ctx.quadraticCurveTo(aba * 0.72, barra + 2.4, aba, barra - 1.6);
    ctx.bezierCurveTo(lo - 0.5, base - 9, lo + 1.5, topo + 6, lo - 1.5, topo + 1);
    ctx.quadraticCurveTo(0, topo - 3, -lo + 1.5, topo + 1);
  } else {
    ctx.moveTo(-lo + 1.8, topo + 0.6);
    ctx.bezierCurveTo(-lo - 2, topo + 3, -lq - 0.8, base - 8, -lq + 0.4, base - 0.4);
    ctx.quadraticCurveTo(0, base + 2.2, lq - 0.4, base - 0.4);
    ctx.bezierCurveTo(lq + 0.8, base - 8, lo + 2, topo + 3, lo - 1.8, topo + 0.6);
    ctx.quadraticCurveTo(0, topo - 2.6, -lo + 1.8, topo + 0.6);
  }
  const camisa = ap.roupa === 'macacao' ? '#fff3dc' : cor;
  ctx.fillStyle = luz(camisa); ctx.fill(); contorno(camisa);
  if (ap.roupa === 'camiseta' && !ap.avental && !adulto) {
    // faixas claras na camiseta (acompanham o corpo)
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255, 255, 255, .5)'; ctx.lineWidth = 2.6;
    for (const y of [topo + 11, topo + 16.6]) { ctx.beginPath(); ctx.moveTo(-lq - 3, y); ctx.quadraticCurveTo(0, y + 2.4, lq + 3, y); ctx.stroke(); }
    ctx.restore();
  }
  if (ap.roupa === 'vestido' && !adulto) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.8; const barra = base + 8, aba = lq + (lado ? 3 : 4.8);
    ctx.beginPath(); ctx.moveTo(-aba + 0.8, barra - 4.4); ctx.quadraticCurveTo(0, barra + 0.4, aba - 0.8, barra - 4.4); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y] of [[-3.4, base - 8], [3.6, base - 5], [0.4, base + 1]]) { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 7); ctx.fill(); }
  }
  if (ap.roupa === 'macacao') {
    ctx.fillStyle = luz(cor); ctx.beginPath(); ctx.moveTo(-lq * 0.72, base - 13); ctx.lineTo(lq * 0.72, base - 13); ctx.lineTo(lq + 0.2, base - 5); ctx.lineTo(lq + 0.2, base + 3); ctx.quadraticCurveTo(0, base + 6, -lq - 0.2, base + 3); ctx.lineTo(-lq - 0.2, base - 5); ctx.closePath(); ctx.fill(); contorno(cor);
    ctx.strokeStyle = cor; ctx.lineWidth = 3;
    if (!lado) { ctx.beginPath(); ctx.moveTo(-lq * 0.56, base - 12); ctx.lineTo(-lo * 0.62, topo + 1); ctx.moveTo(lq * 0.56, base - 12); ctx.lineTo(lo * 0.62, topo + 1); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(1, base - 12); ctx.lineTo(0, topo + 1); ctx.stroke(); }
    if (vista !== 'costas') {
      ctx.fillStyle = '#ffd257'; for (const x of lado ? [2] : [-lq * 0.54, lq * 0.54]) { ctx.beginPath(); ctx.arc(x, base - 11, 1.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.roundRect(-3.6, base - 8, 7.2, 5.4, 1.6); ctx.fill();
    }
  }
  if (ap.avental) {
    const t = topo + 9;
    ctx.fillStyle = luz(ap.avental); ctx.beginPath(); ctx.roundRect(-lq * 0.86, t, lq * 1.72, (base - t) + p.perna * 0.5, [4, 4, 7, 7]); ctx.fill(); contorno(ap.avental);
    if (vista !== 'costas') {
      ctx.strokeStyle = tom(corHex(ap.avental), -0.2); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(-lq * 0.5, t + 15, lq, 8.5, 2.5); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = ap.avental; ctx.beginPath(); ctx.moveTo(-lq * 0.6, t + 1); ctx.lineTo(-lo * 0.55, topo + 1); ctx.moveTo(lq * 0.6, t + 1); ctx.lineTo(lo * 0.55, topo + 1); ctx.stroke();
    }
  }
  if (ap.mochila && vista === 'frente') {
    ctx.strokeStyle = tom(corHex(ap.mochila), -0.12); ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-lo + 3.4, topo + 1.5); ctx.quadraticCurveTo(-lo + 2, base - 12, -lo + 3.4, base - 6); ctx.moveTo(lo - 3.4, topo + 1.5); ctx.quadraticCurveTo(lo - 2, base - 12, lo - 3.4, base - 6); ctx.stroke();
  }
}

function mochilaCostas(ctx, p, cor) {
  const y = p.ombro + 1;
  ctx.fillStyle = tom(cor, -0.35); ctx.beginPath(); ctx.roundRect(-11.6, y - 0.8, 23.2, 24.6, 8); ctx.fill();
  const g = ctx.createLinearGradient(-10, y, 10, y + 23); g.addColorStop(0, tom(cor, 0.22)); g.addColorStop(1, tom(cor, -0.12));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-10.6, y, 21.2, 23, 7); ctx.fill();
  ctx.fillStyle = tom(cor, -0.16); ctx.beginPath(); ctx.roundRect(-10.6, y, 21.2, 9, [7, 7, 5, 5]); ctx.fill();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.roundRect(-6.4, y + 12.4, 12.8, 7.6, 3); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(0, y + 9.2, 1.8, 0, 7); ctx.fill();
}

function mochilaLado(ctx, p, cor) {
  const y = p.ombro + 2;
  ctx.fillStyle = tom(cor, -0.35); ctx.beginPath(); ctx.roundRect(-17.4, y - 0.8, 13, 22.4, 6); ctx.fill();
  ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(-16.6, y, 12, 20.8, 5.4); ctx.fill();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.roundRect(-18.2, y + 10, 4.6, 7.6, 2.2); ctx.fill();
}

function cabeca(ctx, ap, p, pele, corCabelo, vista, pose, q) {
  const r = p.cabeca, cy = p.cabecaY, lado = vista === 'lado';
  ctx.fillStyle = tom(corHex(pele), -0.2); ctx.beginPath(); ctx.roundRect(-3.4, cy + r - 5, 6.8, 8, 3); ctx.fill();   // pescoço
  if (vista !== 'costas' && (lado || ap.cabelo !== 'longo')) cabelo(ctx, ap, p, corCabelo, lado ? 'atras-lado' : 'atras');
  if (vista === 'costas') {
    ctx.fillStyle = pele; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.98, cy + 2.4, 3.2, 4.2, 0, 0, 7); ctx.fill(); }
    cabelo(ctx, ap, p, corCabelo, 'costas'); acessorio(ctx, ap, p, vista); return;
  }
  const escuro = tom(corHex(pele), -0.34);
  if (vista === 'frente') for (const s of [-1, 1]) {
    ctx.fillStyle = escuro; ctx.beginPath(); ctx.ellipse(s * r * 0.985, cy + 2.6, 4.1, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pele; ctx.beginPath(); ctx.ellipse(s * r * 0.97, cy + 2.6, 3.4, 4.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(214, 92, 80, .28)'; ctx.beginPath(); ctx.ellipse(s * r * 0.99, cy + 3, 1.7, 2.4, 0, 0, 7); ctx.fill();
  }
  // rosto: bochechudo (mais largo embaixo)
  const formaRosto = () => {
    ctx.beginPath(); ctx.moveTo(0, cy - r * 0.98);
    ctx.bezierCurveTo(r * 0.72, cy - r * 0.98, r * 1.02, cy - r * 0.42, r * 0.99, cy + r * 0.14);
    ctx.bezierCurveTo(r * 0.97, cy + r * 0.72, r * 0.5, cy + r * 0.93, 0, cy + r * 0.93);
    ctx.bezierCurveTo(-r * 0.5, cy + r * 0.93, -r * 0.97, cy + r * 0.72, -r * 0.99, cy + r * 0.14);
    ctx.bezierCurveTo(-r * 1.02, cy - r * 0.42, -r * 0.72, cy - r * 0.98, 0, cy - r * 0.98);
  };
  const g = ctx.createRadialGradient(-r * 0.3, cy - r * 0.35, r * 0.15, 0, cy, r * 1.15);
  g.addColorStop(0, tom(corHex(pele), 0.2)); g.addColorStop(0.65, pele); g.addColorStop(1, tom(corHex(pele), -0.13));
  ctx.fillStyle = g; formaRosto(); ctx.fill(); ctx.strokeStyle = escuro; ctx.lineWidth = 1; ctx.stroke();
  if (lado) {
    ctx.fillStyle = escuro; ctx.beginPath(); ctx.ellipse(-r * 0.28, cy + 3, 3.5, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = tom(corHex(pele), 0.04); ctx.beginPath(); ctx.ellipse(-r * 0.26, cy + 3, 2.9, 3.9, 0, 0, 7); ctx.fill();
  }
  rosto(ctx, ap, r, cy, lado ? r * 0.36 : 0, pose, q, lado, escuro, corCabelo);
  cabelo(ctx, ap, p, corCabelo, lado ? 'frente-lado' : 'frente');
  acessorio(ctx, ap, p, vista);
}

function rosto(ctx, ap, r, cy, dx, pose, q, lado, escuro, corCabelo) {
  const k = r / 17.5, olhos = lado ? [[dx - 2.6 * k, 0.92], [dx + 7.2 * k, 0.78]] : [[-6.4 * k, 1], [6.4 * k, 1]];
  const oy = cy + 1.6 * k;
  // bochechas
  ctx.fillStyle = 'rgba(240, 104, 96, 0.30)';
  for (const ox of lado ? [dx - 5.6 * k] : [-10.4 * k, 10.4 * k]) { ctx.beginPath(); ctx.ellipse(ox, oy + 6 * k, 3.7 * k, 2.6 * k, 0, 0, 7); ctx.fill(); }
  for (const [ox, larg] of olhos) {
    if (q.olhos === 'felizes' || q.olhos === 'fechados' || pose.piscar) {
      ctx.strokeStyle = TRACO; ctx.lineWidth = 1.7 * k; ctx.beginPath();
      if (q.olhos === 'felizes') { ctx.moveTo(ox - 3 * k * larg, oy + 1.4 * k); ctx.quadraticCurveTo(ox, oy - 3.4 * k, ox + 3 * k * larg, oy + 1.4 * k); }
      else { ctx.moveTo(ox - 2.8 * k * larg, oy + 0.4 * k); ctx.quadraticCurveTo(ox, oy + 2.4 * k, ox + 2.8 * k * larg, oy + 0.4 * k); }
      ctx.stroke();
    } else {
      const ry = (q.boca === 'surpresa' ? 5 : 4.4) * k;
      ctx.fillStyle = '#33211c'; ctx.beginPath(); ctx.ellipse(ox, oy, 3.25 * k * larg, ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7b4a2f'; ctx.beginPath(); ctx.ellipse(ox, oy + 1.7 * k, 2.1 * k * larg, 1.9 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ox - 0.9 * k, oy - 1.7 * k, 1.35 * k, 0, 7); ctx.arc(ox + 1.1 * k * larg, oy + 1.3 * k, 0.65 * k, 0, 7); ctx.fill();
    }
  }
  // sobrancelhas
  ctx.strokeStyle = tom(corHex(corCabelo), -0.12); ctx.lineWidth = 1.5 * k; ctx.globalAlpha = 0.75;
  const alto = q.boca === 'surpresa' ? 9 : 7.4;
  // a ponta de dentro desce um pouco; na tristeza ela sobe, na braveza desce mais
  const dentro = q.olhos === 'tristes' ? -2 : q.olhos === 'bravos' ? 2.8 : 0.9, fora = q.olhos === 'tristes' ? 1.2 : 0;
  olhos.forEach(([ox, larg], i) => { const s = i || (lado && dentro === 0.9) ? 1 : -1; ctx.beginPath(); ctx.moveTo(ox - 2.6 * k * larg, oy - (alto - (s < 0 ? fora : dentro)) * k); ctx.quadraticCurveTo(ox, oy - (alto + (q.olhos === 'bravos' ? -1 : 1.1)) * k, ox + 2.6 * k * larg, oy - (alto - (s < 0 ? dentro : fora)) * k); ctx.stroke(); });
  ctx.globalAlpha = 1;
  if (pose.lagrima) {
    const v = (pose.t || 0) * 0.7 % 1, lx = olhos[lado ? 0 : 1][0] + 1.5 * k, ly = oy + (4.5 + v * 7) * k;
    ctx.globalAlpha = 1 - v * 0.6; ctx.fillStyle = '#6fc3f0'; ctx.beginPath(); ctx.moveTo(lx, ly - 2.6 * k); ctx.quadraticCurveTo(lx + 2.1 * k, ly + 1.4 * k, lx, ly + 1.8 * k); ctx.quadraticCurveTo(lx - 2.1 * k, ly + 1.4 * k, lx, ly - 2.6 * k); ctx.fill(); ctx.globalAlpha = 1;
  }
  // nariz
  const mx = lado ? dx + 3 * k : 0;
  ctx.strokeStyle = escuro; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(mx - 1.2 * k, oy + 4.6 * k); ctx.quadraticCurveTo(mx, oy + 5.7 * k, mx + 1.2 * k, oy + 4.6 * k); ctx.stroke();
  if (ap.barba) {
    ctx.fillStyle = corCabelo; ctx.beginPath();
    if (lado) { ctx.moveTo(-r * 0.2, cy + r * 0.3); ctx.quadraticCurveTo(r * 0.3, cy + r * 0.52, r * 0.9, cy + r * 0.32); ctx.quadraticCurveTo(r * 0.86, cy + r * 1.06, r * 0.2, cy + r * 1.05); ctx.quadraticCurveTo(-r * 0.2, cy + r * 0.9, -r * 0.2, cy + r * 0.3); }
    else { ctx.moveTo(-r * 0.92, cy + r * 0.18); ctx.quadraticCurveTo(-r * 0.6, cy + r * 0.5, 0, cy + r * 0.42); ctx.quadraticCurveTo(r * 0.6, cy + r * 0.5, r * 0.92, cy + r * 0.18); ctx.quadraticCurveTo(r * 0.82, cy + r * 1.1, 0, cy + r * 1.12); ctx.quadraticCurveTo(-r * 0.82, cy + r * 1.1, -r * 0.92, cy + r * 0.18); }
    ctx.fill();
  }
  // boca
  const by = oy + 8.2 * k;
  ctx.strokeStyle = ap.barba ? '#fbe3d4' : '#8a3a30'; ctx.lineWidth = 1.6 * k;
  if (q.boca === 'aberta') {
    ctx.fillStyle = '#8a2f2c'; ctx.beginPath(); ctx.moveTo(mx - 4.4 * k, by - 0.8 * k); ctx.quadraticCurveTo(mx, by + 0.6 * k, mx + 4.4 * k, by - 0.8 * k); ctx.quadraticCurveTo(mx + 3.4 * k, by + 5 * k, mx, by + 5 * k); ctx.quadraticCurveTo(mx - 3.4 * k, by + 5 * k, mx - 4.4 * k, by - 0.8 * k); ctx.fill();
    ctx.fillStyle = '#f08a86'; ctx.beginPath(); ctx.ellipse(mx, by + 3.6 * k, 2.3 * k, 1.3 * k, 0, 0, 7); ctx.fill();
  } else if (q.boca === 'surpresa') { ctx.fillStyle = '#8a2f2c'; ctx.beginPath(); ctx.ellipse(mx, by + 1.4 * k, 2.2 * k, 2.9 * k, 0, 0, 7); ctx.fill(); }
  else if (q.boca === 'triste') { ctx.beginPath(); ctx.moveTo(mx - 3.4 * k, by + 1.8 * k); ctx.quadraticCurveTo(mx, by - 1.7 * k, mx + 3.4 * k, by + 1.8 * k); ctx.stroke(); }
  else if (q.boca === 'esforco') { ctx.beginPath(); ctx.moveTo(mx - 3 * k, by + 1 * k); ctx.lineTo(mx - 1 * k, by); ctx.lineTo(mx + 1 * k, by + 1 * k); ctx.lineTo(mx + 3 * k, by); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(mx - 3.8 * k, by - 0.6 * k); ctx.quadraticCurveTo(mx, by + 2.9 * k, mx + 3.8 * k, by - 0.6 * k); ctx.stroke(); }
  if (ap.oculos || ap.acessorio === 'oculos') {
    ctx.strokeStyle = '#6b3f2a'; ctx.lineWidth = 1.5 * k;
    for (const [ox, larg] of olhos) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(ox, oy, 5.4 * k * larg, 5.4 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(olhos[0][0] + 5.2 * k * olhos[0][1], oy - 0.6 * k); ctx.lineTo(olhos[1][0] - 5.2 * k * olhos[1][1], oy - 0.6 * k); ctx.stroke();
    if (lado) { ctx.beginPath(); ctx.moveTo(olhos[0][0] - 5 * k, oy - 0.6 * k); ctx.lineTo(-r * 0.3, oy); ctx.stroke(); }
  }
}

// Penteados: camada atrás da cabeça e camada da frente (franja), com contorno e brilho
function cabelo(ctx, ap, p, cor, camada) {
  const r = p.cabeca, cy = p.cabecaY, estilo = ap.cabelo, h = corHex(cor);
  const claro = tom(h, h === '#2b211c' || h === '#1f1a17' ? 0.2 : 0.26), escuro = tom(h, -0.35);
  const g = ctx.createLinearGradient(-r, cy - r * 1.2, r * 0.8, cy + r * 0.6);
  g.addColorStop(0, claro); g.addColorStop(0.45, cor); g.addColorStop(1, tom(h, -0.16));
  const bolas = lista => { ctx.fillStyle = escuro; ctx.beginPath(); for (const [x, y, k] of lista) { ctx.moveTo(x + k + 0.9, y); ctx.arc(x, y, k + 0.9, 0, 7); } ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); for (const [x, y, k] of lista) { ctx.moveTo(x + k, y); ctx.arc(x, y, k, 0, 7); } ctx.fill(); };
  const forma = fn => { ctx.beginPath(); fn(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = escuro; ctx.lineWidth = 1; ctx.stroke(); };
  const lacinho = (x, y) => { ctx.fillStyle = '#ff7d8f'; ctx.beginPath(); ctx.arc(x, y, 2.9, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x - 0.8, y - 0.8, 1, 0, 7); ctx.fill(); };
  const tranca = (x, y0, s) => { const l = []; for (let i = 0; i < 4; i++) l.push([x + s * i * 0.5, y0 + i * 5.4, 4.5 - i * 0.45]); bolas(l); lacinho(x + s * 2, y0 + 21); };

  if (camada === 'atras' || camada === 'atras-lado') {
    const lado = camada === 'atras-lado';
    if (estilo === 'crespo') { const l = []; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; l.push([Math.cos(a) * r * 1.02 - (lado ? 2.5 : 0), cy - 4 + Math.sin(a) * r * 0.98, r * 0.46]); } bolas(l); }
    if (estilo === 'cacheado') bolas(lado ? [[-r * 0.92, cy - 2, 6], [-r * 1.0, cy + 5, 5.6], [-r * 0.78, cy + 11, 5.2], [-r * 0.4, cy + 13, 4.6]] : [[-r * 1.02, cy - 1, 5.8], [r * 1.02, cy - 1, 5.8], [-r * 1.05, cy + 6, 5.4], [r * 1.05, cy + 6, 5.4], [-r * 0.86, cy + 12, 4.8], [r * 0.86, cy + 12, 4.8]]);
    if (estilo === 'longo') forma(() => { if (lado) { ctx.moveTo(r * 0.1, cy - r * 0.8); ctx.bezierCurveTo(-r * 1.4, cy - r * 0.9, -r * 1.35, cy + r * 0.7, -r * 1.12, cy + r * 1.6); ctx.quadraticCurveTo(-r * 0.6, cy + r * 1.8, -r * 0.1, cy + r * 1.45); ctx.closePath(); } else { ctx.moveTo(0, cy - r); ctx.bezierCurveTo(-r * 1.5, cy - r * 0.9, -r * 1.2, cy + r * 0.8, -r * 1.12, cy + r * 1.5); ctx.quadraticCurveTo(-r * 0.6, cy + r * 1.78, 0, cy + r * 1.5); ctx.quadraticCurveTo(r * 0.6, cy + r * 1.78, r * 1.12, cy + r * 1.5); ctx.bezierCurveTo(r * 1.2, cy + r * 0.8, r * 1.5, cy - r * 0.9, 0, cy - r); } });
    if (estilo === 'trancas') { if (lado) tranca(-r * 0.62, cy + 8, -1); else { tranca(-r * 1.02, cy + 8, -1); tranca(r * 1.02, cy + 8, 1); } }
    if (estilo === 'rabo') forma(() => { const s = lado ? -1 : 1, x = lado ? -r * 0.82 : r * 0.78, y = cy - r * 0.42; ctx.moveTo(x, y - 3); ctx.bezierCurveTo(x + s * 15, y - 9, x + s * 13, y + 12, x + s * 7, y + 20); ctx.bezierCurveTo(x + s * 7, y + 11, x + s * 2, y + 8, x, y + 5); ctx.closePath(); });
    if (estilo === 'coque') { bolas([[lado ? -r * 0.55 : 0, cy - r * 1.08, 7.6]]); }
    if (lado && estilo !== 'crespo') forma(() => { ctx.ellipse(-r * 0.12, cy - r * 0.05, r * 0.98, r * 0.96, 0, Math.PI * 0.62, Math.PI * 1.7); });
    return;
  }
  if (camada === 'costas') {
    if (estilo === 'longo') forma(() => { ctx.moveTo(0, cy - r * 1.06); ctx.bezierCurveTo(-r * 1.55, cy - r, -r * 1.22, cy + r * 0.8, -r * 1.1, cy + r * 1.5); ctx.quadraticCurveTo(0, cy + r * 1.8, r * 1.1, cy + r * 1.5); ctx.bezierCurveTo(r * 1.22, cy + r * 0.8, r * 1.55, cy - r, 0, cy - r * 1.06); });
    else if (estilo === 'crespo') { const l = [[0, cy - 3, r]]; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; l.push([Math.cos(a) * r, cy - 4 + Math.sin(a) * r * 0.96, r * 0.47]); } bolas(l); }
    else if (estilo === 'cacheado') { const l = [[0, cy - 1, r * 0.96]]; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; l.push([Math.cos(a) * r * 0.88, cy - 0.5 + Math.sin(a) * r * 0.86, r * 0.33]); } bolas(l); }
    else forma(() => { ctx.moveTo(0, cy - r * 1.06); ctx.bezierCurveTo(-r * 1.4, cy - r * 1.06, -r * 1.16, cy + r * 0.5, -r * 0.72, cy + r * 0.82); ctx.quadraticCurveTo(-r * 0.36, cy + r * 0.66, 0, cy + r * 0.86); ctx.quadraticCurveTo(r * 0.36, cy + r * 0.66, r * 0.72, cy + r * 0.82); ctx.bezierCurveTo(r * 1.16, cy + r * 0.5, r * 1.4, cy - r * 1.06, 0, cy - r * 1.06); });
    if (estilo === 'coque') bolas([[0, cy - r * 0.98, 7.6]]);
    if (estilo === 'trancas') { tranca(-r * 0.86, cy + 9, -1); tranca(r * 0.86, cy + 9, 1); }
    if (estilo === 'rabo') { forma(() => { ctx.moveTo(-3, cy - r * 0.2); ctx.bezierCurveTo(-9, cy + r * 0.3, -6, cy + r, 0, cy + r * 1.3); ctx.bezierCurveTo(6, cy + r, 9, cy + r * 0.3, 3, cy - r * 0.2); ctx.closePath(); }); lacinho(0, cy - r * 0.2); }
    brilho(ctx, r, cy);
    return;
  }
  const lado = camada === 'frente-lado';
  if (estilo === 'crespo') { const l = []; for (let i = 0; i < 8; i++) { const a = Math.PI * (1.02 + 0.96 * i / 7); l.push([Math.cos(a) * r * 0.88 - (lado ? 2 : 0), cy - 5 + Math.sin(a) * r * 0.78, r * 0.4]); } bolas(l); brilho(ctx, r, cy); return; }
  if (estilo === 'cacheado') {
    const l = []; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.0 + i / 8); l.push([Math.cos(a) * r * 0.94 - (lado ? 1.6 : 0), cy - 3.4 + Math.sin(a) * r * 0.84, r * 0.34]); }
    l.push([-r * 0.5, cy - r * 0.68, r * 0.34], [0, cy - r * 0.78, r * 0.34], [r * 0.46, cy - r * 0.66, r * 0.32]); if (lado) l.push([-r * 0.82, cy + 2, 5.4], [-r * 0.7, cy + 8, 4.8]);
    bolas(l); brilho(ctx, r, cy); return;
  }
  forma(() => {
    if (lado) {
      ctx.moveTo(r * 0.98, cy - r * 0.1); ctx.bezierCurveTo(r * 1.08, cy - r * 0.95, r * 0.3, cy - r * 1.2, -r * 0.2, cy - r * 1.08);
      ctx.bezierCurveTo(-r * 1.02, cy - r * 0.96, -r * 1.24, cy - r * 0.1, -r * 0.98, cy + r * 0.42);
      ctx.quadraticCurveTo(-r * 0.66, cy + r * 0.3, -r * 0.6, cy - r * 0.02); ctx.quadraticCurveTo(-r * 0.36, cy + r * 0.02, -r * 0.2, cy - r * 0.3);
      ctx.quadraticCurveTo(r * 0.16, cy - r * 0.26, r * 0.32, cy - r * 0.56); ctx.quadraticCurveTo(r * 0.6, cy - r * 0.26, r * 0.98, cy - r * 0.1);
    } else {
      ctx.moveTo(-r * 1.03, cy + r * 0.12); ctx.bezierCurveTo(-r * 1.26, cy - r * 0.86, -r * 0.6, cy - r * 1.16, 0, cy - r * 1.12); ctx.bezierCurveTo(r * 0.6, cy - r * 1.16, r * 1.26, cy - r * 0.86, r * 1.03, cy + r * 0.12);
      if (estilo === 'curto') { ctx.quadraticCurveTo(r * 0.92, cy - r * 0.3, r * 0.7, cy - r * 0.42); ctx.quadraticCurveTo(r * 0.52, cy - r * 0.22, r * 0.3, cy - r * 0.48); ctx.quadraticCurveTo(r * 0.06, cy - r * 0.2, -r * 0.2, cy - r * 0.46); ctx.quadraticCurveTo(-r * 0.46, cy - r * 0.18, -r * 0.7, cy - r * 0.36); ctx.quadraticCurveTo(-r * 0.9, cy - r * 0.26, -r * 1.03, cy + r * 0.12); }
      else { ctx.quadraticCurveTo(r * 0.94, cy - r * 0.42, r * 0.3, cy - r * 0.62); ctx.quadraticCurveTo(r * 0.12, cy - r * 0.68, r * 0.04, cy - r * 0.74); ctx.quadraticCurveTo(-r * 0.2, cy - r * 0.4, -r * 0.76, cy - r * 0.3); ctx.quadraticCurveTo(-r * 0.96, cy - r * 0.2, -r * 1.03, cy + r * 0.12); }
    }
  });
  if (estilo === 'rabo' && lado) lacinho(-r * 0.86, cy - r * 0.42);
  brilho(ctx, r, cy);
}
function brilho(ctx, r, cy) {
  ctx.strokeStyle = 'rgba(255,255,255,0.30)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(-r * 0.06, cy - r * 0.08, r * 0.86, Math.PI * 1.2, Math.PI * 1.44); ctx.stroke();
}

function acessorio(ctx, ap, p, vista) {
  const r = p.cabeca, cy = p.cabecaY, lado = vista === 'lado';
  switch (ap.acessorio) {
    case 'chapeu': {
      const y = cy - r * 0.56;
      ctx.fillStyle = 'rgba(90, 60, 30, .25)'; ctx.beginPath(); ctx.ellipse(0, y + 3, r * 1.4, r * 0.34, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9974a'; ctx.beginPath(); ctx.ellipse(0, y + 0.8, r * 1.62, r * 0.44, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2cf86'; ctx.beginPath(); ctx.ellipse(0, y, r * 1.58, r * 0.4, 0, 0, 7); ctx.fill();
      const g = ctx.createLinearGradient(-r, cy - r * 1.5, r, y); g.addColorStop(0, '#fde9b4'); g.addColorStop(1, '#dfb164');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r * 0.92, y); ctx.bezierCurveTo(-r * 0.95, cy - r * 1.62, r * 0.95, cy - r * 1.62, r * 0.92, y); ctx.quadraticCurveTo(0, y + 5, -r * 0.92, y); ctx.fill();
      ctx.strokeStyle = '#ee6a55'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * 0.9, y - 3); ctx.quadraticCurveTo(0, y + 2.6, r * 0.9, y - 3); ctx.stroke();
      break;
    }
    case 'laco': {
      if (vista === 'costas') break;
      const x = lado ? -r * 0.3 : r * 0.56, y = cy - r * 0.84;
      const metade = s => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + s * 4, y - 9, x + s * 12, y - 7, x + s * 10, y); ctx.bezierCurveTo(x + s * 12, y + 7, x + s * 4, y + 8, x, y); ctx.fillStyle = '#ff6f91'; ctx.fill(); ctx.strokeStyle = '#c8476a'; ctx.lineWidth = 1; ctx.stroke(); };
      metade(-1); metade(1);
      ctx.fillStyle = '#ffa3b8'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      break;
    }
    case 'bone': {
      const y = cy - r * 0.42;
      const g = ctx.createLinearGradient(-r, cy - r * 1.2, r, y); g.addColorStop(0, '#6fbdf0'); g.addColorStop(1, '#2f7fc0');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r * 1.08, y + 1); ctx.bezierCurveTo(-r * 1.1, cy - r * 1.42, r * 1.1, cy - r * 1.42, r * 1.08, y + 1); ctx.quadraticCurveTo(0, y - 4, -r * 1.08, y + 1); ctx.fill(); ctx.strokeStyle = '#225f94'; ctx.lineWidth = 1; ctx.stroke();
      if (vista !== 'costas') { ctx.fillStyle = '#2b6fab'; ctx.beginPath(); if (lado) { ctx.moveTo(r * 0.5, y - 2); ctx.quadraticCurveTo(r * 1.7, y - 3, r * 1.72, y + 2.4); ctx.quadraticCurveTo(r * 1.1, y + 1.6, r * 0.6, y + 3); } else ctx.ellipse(0, y, r * 0.86, 4.6, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(0, cy - r * 1.12, 2, 0, 7); ctx.fill();
      break;
    }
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
  'astronoma-estela': { nome: 'Estela', aparencia: { proporcao: 'adulto', pele: '#b17449', cabelo: 'longo', corCabelo: '#2b211c', roupa: 'vestido', corRoupa: '#3b3f8f', corCalca: '#3b3f8f', acessorio: 'nenhum', oculos: true, avental: '#f6d977', sapato: '#3b3a4a' } },
  'maestra-julia': { nome: 'Maestra Júlia', aparencia: { proporcao: 'adulto', pele: '#87532f', cabelo: 'cacheado', corCabelo: '#2b211c', roupa: 'vestido', corRoupa: '#4a8fc1', corCalca: '#4a8fc1', acessorio: 'nenhum', sapato: '#7e5232' } },
  'seu-valentim': { nome: 'Seu Valentim', aparencia: { proporcao: 'adulto', pele: '#d39b6f', cabelo: 'curto', corCabelo: '#d9d5cf', roupa: 'camiseta', corRoupa: '#a83246', corCalca: '#4a3a2e', acessorio: 'chapeu', barba: true, sapato: '#4a3a2e' } },
  'tia-bia': { nome: 'Tia Bia', aparencia: { proporcao: 'adulto', pele: '#f6d3b3', cabelo: 'longo', corCabelo: '#d9ae5f', roupa: 'camiseta', corRoupa: '#f5b841', corCalca: '#c07a5a', acessorio: 'nenhum', avental: '#e56a8a', sapato: '#7e5232' } },
};
