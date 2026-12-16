// Mecânica "contar tocando": cada toque leva uma fruta à cesta e a narração conta.
// Depois, a criança diz quantas há (a última palavra contada é a quantidade).
import { el, criarAleatorio, esperar } from '../util.js';
import { copaSVG } from '../arte/ilustracoes.js';
import { criarFruta, Cesta } from './pecas.js';
import { maoDemo, voar, brilhar, perguntarNumero } from './comum.js';

const TAM = 84;

function posicoesNaCopa(n, semente) {
  const rnd = criarAleatorio(semente);
  const minimo = n <= 8 ? 0.36 : 0.29;
  const pts = [];
  let tentativas = 0;
  while (pts.length < n && tentativas++ < 5000) {
    const a = rnd.entre(0, Math.PI * 2), d = Math.sqrt(rnd.proximo()) * 0.74;
    const u = Math.cos(a) * d, v = Math.sin(a) * d * 0.95;
    if (pts.every(([x, y]) => Math.hypot(x - u, y - v) > minimo)) pts.push([u, v]);
  }
  while (pts.length < n) pts.push([rnd.entre(-0.6, 0.6), rnd.entre(-0.6, 0.6)]);
  // ordem de leitura (de cima para baixo, esquerda para direita) ajuda a contar
  return pts.sort((p, q) => (Math.round(p[1] * 4) - Math.round(q[1] * 4)) || p[0] - q[0]);
}

export async function contarTocando(ctx) {
  const { palco: p, dados, n } = ctx;
  const N = dados.quantidade;
  const layout = () => p.retrato
    ? { copa: [300, 270, 560, 440], cesta: [300, 700, 340, 226], opcoes: [300, 270, 560, 260] }
    : { copa: [245, 205, 470, 390], cesta: [615, 285, 310, 206], opcoes: [245, 205, 470, 260] };
  let L = layout();
  const copa = el('div', { class: 'copa-fundo', 'aria-hidden': 'true' }, [copaSVG(560, 440, 11)]);
  p.no.append(copa);
  const cesta = new Cesta(p, ...L.cesta);
  const rel = posicoesNaCopa(N, N * 31 + 7);
  const frutas = [];
  const jaContadas = Math.min(N, (ctx.parcial && ctx.parcial.contadas) || 0);
  let contadas = 0;

  const posNaCopa = i => {
    const [cx, cy, cl, ca] = L.copa;
    return [cx + rel[i][0] * cl / 2, cy + rel[i][1] * ca / 2];
  };
  for (let i = 0; i < N; i++) {
    const f = criarFruta(dados.fruta, `${dados.fruta} ${i + 1}`);
    f.style.zIndex = 2;
    p.no.append(f);
    frutas.push({ no: f, naCesta: false });
  }
  const opcoesEl = el('div', { class: 'opcoes opcoes-palco', hidden: true });
  p.no.append(opcoesEl);

  const posicionarTudo = () => {
    L = layout();
    p.pos(copa, ...L.copa);
    Object.assign(cesta, { x: L.cesta[0], y: L.cesta[1], l: L.cesta[2], a: L.cesta[3] });
    cesta.posicionar();
    frutas.forEach((f, i) => {
      if (f.naCesta) { const v = cesta.vaga(f.vaga, 62); p.pos(f.no, v.x, v.y, v.l, v.a); }
      else { const [x, y] = posNaCopa(i); p.pos(f.no, x, y, TAM, TAM); }
    });
    p.pos(opcoesEl, ...L.opcoes);
  };
  posicionarTudo();
  ctx.aoRedimensionar(posicionarTudo);

  // Retomada: frutas já contadas voltam para a cesta
  for (let i = 0; i < jaContadas; i++) { Object.assign(frutas[i], { naCesta: true, vaga: i }); frutas[i].no.disabled = true; contadas++; }
  if (jaContadas) posicionarTudo();

  // Os toques já funcionam durante a instrução e a demonstração
  const todasContadas = new Promise(resolve => {
    if (contadas >= N) return resolve();
    frutas.forEach(f => {
      f.no.addEventListener('click', async () => {
        if (f.naCesta || ctx.fechado()) return;
        f.naCesta = true;
        f.no.disabled = true;
        f.vaga = contadas;
        const v = cesta.vaga(contadas, 62);
        contadas++;
        const numero = contadas;
        ctx.efeito('pop');
        ctx.salvarParcial({ contadas });
        voar(p, f.no, v.x, v.y, v.l, v.a, ctx.reduzir ? 200 : 480);
        ctx.contar(numero, 'f');
        if (contadas >= N) { await esperar(900); resolve(); }
      });
    });
  });
  (async () => {
    await ctx.instrucao(n.instrucao, { falar: !ctx.primeiraVez });
    if (ctx.primeiraVez && !ctx.fechado() && contadas === jaContadas) {
      const primeira = frutas.find(f => !f.naCesta);
      if (primeira) await Promise.all([ctx.falar(n.demo), maoDemo(primeira.no, cesta.frente, { reduzir: ctx.reduzir })]);
      if (!ctx.fechado() && contadas === jaContadas) ctx.falar(n.instrucao);
    }
  })();
  await todasContadas;
  if (ctx.fechado()) return;

  // Pergunta: quantas frutas estão na cesta?
  copa.animate([{ opacity: 1 }, { opacity: 0.25 }], { duration: 500, fill: 'forwards' });
  await perguntarNumero(ctx, opcoesEl, dados.opcoes, N, {
    pergunta: n.pergunta,
    recontar: async () => {
      // Pista concreta: contar de novo, fruta por fruta, na cesta
      const naCesta = frutas.filter(f => f.naCesta).sort((a, b) => a.vaga - b.vaga);
      for (let i = 0; i < naCesta.length && !ctx.fechado(); i++) { brilhar(naCesta[i].no); await ctx.contar(i + 1, 'f'); }
    },
  });
}
