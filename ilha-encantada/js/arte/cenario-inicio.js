// Cenário vivo das telas de início e de viagem: céu, sol, nuvens, mar, ilha e barco.
// As figuras são pintadas uma vez em canvas; o movimento é só de CSS (leve para o aparelho).
import { desenharSprite } from './objetos.js';
import { desenharPersonagem } from './personagem.js';
import { PALETA as P } from './paleta.js';
import { el } from '../util.js';

function tela(l, a, desenhar, classe) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const c = el('canvas', { class: classe, 'aria-hidden': 'true' });
  c.width = l * dpr; c.height = a * dpr;
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); desenhar(ctx);
  return c;
}

/** Ilha vista do mar: morro de areia e grama com casa, frutas, coqueiros e ipê. */
export function ilhaCanvas() {
  return tela(900, 420, ctx => {
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(450, 396, 440, 22, 0, 0, 7); ctx.fill();
    const areia = ctx.createLinearGradient(0, 300, 0, 410); areia.addColorStop(0, '#fff0c6'); areia.addColorStop(1, '#e9c07c');
    ctx.fillStyle = areia; ctx.beginPath(); ctx.moveTo(20, 398); ctx.bezierCurveTo(130, 300, 300, 286, 450, 286); ctx.bezierCurveTo(620, 286, 780, 306, 880, 398); ctx.quadraticCurveTo(450, 420, 20, 398); ctx.fill();
    const grama = ctx.createLinearGradient(0, 226, 0, 370); grama.addColorStop(0, '#b3e27d'); grama.addColorStop(1, '#5cae50');
    ctx.fillStyle = P.gramaFunda; ctx.beginPath(); ctx.moveTo(86, 364); ctx.bezierCurveTo(190, 246, 320, 238, 450, 236); ctx.bezierCurveTo(610, 236, 730, 262, 814, 364); ctx.quadraticCurveTo(450, 392, 86, 364); ctx.fill();
    ctx.fillStyle = grama; ctx.beginPath(); ctx.moveTo(86, 356); ctx.bezierCurveTo(190, 238, 320, 230, 450, 228); ctx.bezierCurveTo(610, 228, 730, 254, 814, 356); ctx.quadraticCurveTo(450, 384, 86, 356); ctx.fill();
    const trilha = () => { ctx.beginPath(); ctx.moveTo(470, 262); ctx.bezierCurveTo(440, 300, 520, 330, 470, 404); }; ctx.lineCap = 'round';
    ctx.strokeStyle = P.terraBorda; ctx.lineWidth = 48; trilha(); ctx.stroke(); ctx.strokeStyle = P.terraClara; ctx.lineWidth = 40; trilha(); ctx.stroke();
    const por = (t, v, x, y, e) => { ctx.fillStyle = 'rgba(24,72,52,.24)'; ctx.beginPath(); ctx.ellipse(x + 12 * e, y + 2, 62 * e, 15 * e, 0, 0, 7); ctx.fill(); desenharSprite(ctx, t, v, x, y, { escala: e }); };
    por('arvore', 1, 300, 262, 0.8); por('ipe', 0, 640, 268, 0.86); por('laranjeira', 0, 205, 296, 0.84); por('casa', 0, 420, 286, 0.82);
    por('mangueira', 0, 735, 314, 0.8); por('coqueiro', 0, 108, 358, 0.86); por('coqueiro', 1, 800, 366, 0.9); por('arbusto', 0, 300, 326, 0.8); por('arbusto', 1, 610, 336, 0.8);
    por('amoreira', 0, 180, 352, 0.72); por('placa-direcao', 0, 560, 372, 0.72);
  }, 'inicio-ilha');
}

/** Barco com a criança (ou vazio) para as telas de início e de viagem. */
export function barcoCanvas(aparencia = null, acao = 'acenar') {
  return tela(200, 180, ctx => {
    ctx.translate(98, 140);
    desenharSprite(ctx, 'barco-tras', 0, 0, 0);
    if (aparencia) { ctx.save(); ctx.translate(-8, 5); desenharPersonagem(ctx, { ...aparencia, mochila: '#d9784a' }, { vista: acao === 'acenar' ? 'frente' : 'lado', t: 0, acao, progressoAcao: 0.42, semPernas: true }); ctx.restore(); }
    desenharSprite(ctx, 'barco-frente', 0, 0, 0);
  }, 'barquinho');
}

export function ceuEMar({ ilha = false, barco = null } = {}) {
  const nuvem = (classe) => el('i', { class: `nuvem ${classe}` });
  return el('div', { class: 'cenario', 'aria-hidden': 'true' }, [
    el('i', { class: 'sol' }), nuvem('nv1'), nuvem('nv2'), nuvem('nv3'),
    el('i', { class: 'onda o1' }), ilha ? ilhaCanvas() : null, el('i', { class: 'onda o2' }), barco, el('i', { class: 'onda o3' }),
  ].filter(Boolean));
}

