// Mecânica "colocar a quantidade": levar frutas do caixote para a cesta
// (arrastando ou tocando na fruta e depois na cesta) até formar o total pedido.
// A narração conta a partir do que já havia na cesta (estratégia de "contar a partir de").
import { el, esperar } from '../util.js';
import { criarFruta, Cesta } from './pecas.js';
import { maoDemo, voar, brilhar, tornarArrastavel, perguntarNumero, botaoPronto, tremer } from './comum.js';

const TAM = 80;

function caixoteSVG() {
  const no = el('div', { class: 'caixote-fundo', 'aria-hidden': 'true' });
  no.innerHTML = `<svg viewBox="0 0 300 200" preserveAspectRatio="none"><ellipse cx="156" cy="190" rx="140" ry="10" fill="rgba(40,52,36,.2)"/>
    <rect x="10" y="40" width="280" height="150" rx="10" fill="#c99a62" stroke="#8a5d35" stroke-width="5"/>
    <rect x="10" y="88" width="280" height="12" fill="#b5844f"/><rect x="10" y="140" width="280" height="12" fill="#b5844f"/>
    <rect x="22" y="40" width="14" height="150" fill="#b5844f" opacity=".6"/><rect x="264" y="40" width="14" height="150" fill="#b5844f" opacity=".6"/></svg>`;
  return no;
}

export async function colocarQuantidade(ctx) {
  const { palco: p, dados, n } = ctx;
  const layout = () => p.retrato
    ? { caixote: [300, 250, 520, 300], cesta: [300, 640, 340, 226], opcoes: [300, 250, 560, 240] }
    : { caixote: [215, 230, 380, 300], cesta: [600, 285, 310, 206], opcoes: [215, 210, 420, 240] };
  let L = layout();
  const caixote = caixoteSVG();
  p.no.append(caixote);
  const cesta = new Cesta(p, ...L.cesta);
  const opcoesEl = el('div', { class: 'opcoes opcoes-palco', hidden: true });
  const frutas = [];
  // Frutas que já estavam na cesta (não podem ser retiradas)
  for (let i = 0; i < dados.inicio; i++) {
    const f = criarFruta(dados.fruta);
    f.setAttribute('aria-disabled', 'true'); f.classList.add('inicial');
    p.no.append(f);
    frutas.push({ no: f, naCesta: true, inicial: true });
  }
  for (let i = 0; i < dados.disponiveis; i++) {
    const f = criarFruta(dados.fruta, `${dados.fruta} ${i + 1}`);
    p.no.append(f);
    frutas.push({ no: f, naCesta: false, inicial: false, origem: i });
  }
  p.no.append(opcoesEl);

  const slotsCaixote = (i, total) => {
    const [cx, cy, cl, ca] = L.caixote;
    const porFileira = Math.min(4, Math.ceil(total / 2));
    const col = i % porFileira, fil = Math.floor(i / porFileira);
    return [cx + (col - (porFileira - 1) / 2) * (cl / (porFileira + 0.4)), cy - ca * 0.12 + fil * ca * 0.36 - (total > porFileira ? ca * 0.1 : 0)];
  };
  const reordenarCesta = () => {
    let k = 0;
    for (const f of frutas) if (f.naCesta) f.vaga = k++;
  };
  const posicionarTudo = () => {
    L = layout();
    p.pos(caixote, ...L.caixote);
    Object.assign(cesta, { x: L.cesta[0], y: L.cesta[1], l: L.cesta[2], a: L.cesta[3] });
    cesta.posicionar();
    for (const f of frutas) {
      if (f.naCesta) { const v = cesta.vaga(f.vaga, 60); p.pos(f.no, v.x, v.y, v.l, v.a); }
      else { const [x, y] = slotsCaixote(f.origem, dados.disponiveis); p.pos(f.no, x, y, TAM, TAM); }
    }
    p.pos(opcoesEl, ...L.opcoes);
  };
  reordenarCesta();
  posicionarTudo();
  ctx.aoRedimensionar(posicionarTudo);

  const naCesta = () => frutas.filter(f => f.naCesta).length;
  const colocadas = () => frutas.filter(f => f.naCesta && !f.inicial).length;
  let selecionada = null;
  let travado = false;

  const colocar = f => {
    if (f.naCesta || travado) return;
    f.naCesta = true;
    f.no.classList.remove('selecionado');
    f.no.classList.add('colocada');
    selecionada = null;
    f.vaga = naCesta() - 1;
    const v = cesta.vaga(f.vaga, 60);
    ctx.efeito('pop');
    voar(p, f.no, v.x, v.y, v.l, v.a, ctx.reduzir ? 200 : 420);
    ctx.contar(naCesta(), 'f');
  };
  const tirar = f => {
    if (!f.naCesta || f.inicial || travado) return;
    f.naCesta = false;
    f.no.classList.remove('colocada');
    reordenarCesta();
    const [x, y] = slotsCaixote(f.origem, dados.disponiveis);
    ctx.efeito('toque');
    voar(p, f.no, x, y, TAM, TAM, ctx.reduzir ? 200 : 380);
    posicionarTudo();
  };

  for (const f of frutas) {
    if (f.inicial) continue;
    tornarArrastavel(f.no, {
      podeArrastar: () => !f.naCesta && !travado,
      aoTocar: () => {
        if (f.naCesta) return;
        if (selecionada === f) { f.no.classList.remove('selecionado'); selecionada = null; return; }
        if (selecionada) selecionada.no.classList.remove('selecionado');
        selecionada = f; f.no.classList.add('selecionado');
        ctx.efeito('toque');
      },
      aoSoltar: ({ clientX, clientY }) => {
        if (cesta.contem(clientX, clientY)) { colocar(f); return true; }
        return false;
      },
    });
  }
  // Fruta já colocada: um toque devolve ao caixote
  for (const f of frutas) f.no.addEventListener('click', () => {
    if (!f.naCesta) return;
    if (selecionada) colocar(selecionada); else if (!f.inicial) tirar(f);
  });
  // Toque na cesta com uma fruta selecionada: completa o "tocar e depois tocar"
  cesta.alvo.addEventListener('click', () => { if (selecionada) colocar(selecionada); });

  const pronto = botaoPronto(() => verificar());
  pronto.disabled = true;
  ctx.rodape.append(pronto);
  let resolverFim;
  const fim = new Promise(r => { resolverFim = r; });

  const recontar = async (somenteColocadas = false) => {
    const lista = frutas.filter(f => f.naCesta && (!somenteColocadas || !f.inicial)).sort((a, b) => a.vaga - b.vaga);
    for (let i = 0; i < lista.length && !ctx.fechado(); i++) { brilhar(lista[i].no); await ctx.contar(i + 1, 'f'); }
  };

  async function verificar() {
    if (travado) return;
    const total = naCesta();
    if (total === dados.alvo) {
      travado = true;
      pronto.remove();
      if (!dados.tipoPergunta) { await ctx.acertou(); resolverFim(); return; }
      ctx.efeito('encaixe');
      const resposta = dados.tipoPergunta === 'colocadas' ? colocadas() : total;
      caixote.animate([{ opacity: 1 }, { opacity: 0.2 }], { duration: 400, fill: 'forwards' });
      frutas.filter(f => !f.naCesta).forEach(f => { f.no.style.visibility = 'hidden'; });
      await perguntarNumero(ctx, opcoesEl, dados.opcoes, resposta, {
        pergunta: n.pergunta,
        recontar: () => recontar(dados.tipoPergunta === 'colocadas'),
      });
      resolverFim();
    } else if (total > dados.alvo) {
      tremer(cesta.frente);
      await ctx.erro(n.excesso, { leve: true });
    } else {
      tremer(cesta.frente);
      await ctx.erro(n.falta, { leve: true });
      await recontar();
    }
  }

  // Habilita "Pronto" depois do primeiro movimento
  const observador = setInterval(() => { if (colocadas() > 0) { pronto.disabled = false; clearInterval(observador); } }, 300);

  await ctx.instrucao(n.instrucao, { falar: true });
  if (ctx.primeiraVez && !ctx.fechado()) {
    const livre = frutas.find(f => !f.naCesta);
    await Promise.all([ctx.falar(n.demo), maoDemo(livre.no, cesta.frente, { reduzir: ctx.reduzir })]);
  }
  if (!ctx.fechado() && n.pronto) { await esperar(300); ctx.falarSemGuardar(n.pronto); }
  await fim;
  clearInterval(observador);
}
