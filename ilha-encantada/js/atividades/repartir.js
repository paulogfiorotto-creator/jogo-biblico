// Mecânica "repartir": distribuir frutas igualmente nos pratos dos amigos
// (arrastar ou tocar na fruta e depois no prato). Partilha justa, sem pressa.
import { el } from '../util.js';
import { criarFruta, Prato } from './pecas.js';
import { retratoAmigo } from '../arte/ilustracoes.js';
import { maoDemo, voar, brilhar, tornarArrastavel, perguntarNumero, tremer } from './comum.js';

const TAM = 76;
const AMIGOS = [
  { pele: 4, cabelo: 'trancas', corCabelo: 0, roupa: 'vestido', corRoupa: 1, corCalca: 0, acessorio: 'laco' },
  { pele: 1, cabelo: 'curto', corCabelo: 3, roupa: 'camiseta', corRoupa: 3, corCalca: 0, acessorio: 'bone' },
  { pele: 2, cabelo: 'crespo', corCabelo: 0, roupa: 'macacao', corRoupa: 6, corCalca: 0, acessorio: 'nenhum' },
  { pele: 0, cabelo: 'rabo', corCabelo: 4, roupa: 'camiseta', corRoupa: 4, corCalca: 2, acessorio: 'nenhum' },
];

export async function repartir(ctx) {
  const { palco: p, dados, n } = ctx;
  const P = dados.pratos;
  const layout = () => {
    if (p.retrato) {
      const pratos = [];
      for (let i = 0; i < P; i++) {
        const porFileira = P > 3 ? 2 : P;
        const col = i % porFileira, fil = Math.floor(i / porFileira);
        pratos.push([300 + (col - (porFileira - 1) / 2) * (P > 3 ? 270 : 190), 520 + fil * 230]);
      }
      return { monte: [300, 210, 540, 230], pratos, larguraPrato: P > 3 ? 230 : 180, opcoes: [300, 200, 560, 260] };
    }
    const pratos = [];
    const largura = P > 3 ? 140 : 172;
    const passo = P > 3 ? 142 : 180;
    for (let i = 0; i < P; i++) pratos.push([340 + i * passo + (P > 3 ? -10 : 0), 262]);
    return { monte: [125, 235, 210, 320], pratos, larguraPrato: largura, opcoes: [470, 92, 600, 150] };
  };
  let L = layout();
  p.no.classList.add('fundo-toalha');
  const monte = el('div', { class: 'monte-fundo', 'aria-hidden': 'true' });
  monte.innerHTML = '<svg viewBox="0 0 200 300" preserveAspectRatio="none"><rect x="6" y="10" width="188" height="282" rx="34" fill="#c99a62" stroke="#8a5d35" stroke-width="6"/><rect x="22" y="26" width="156" height="250" rx="24" fill="#e8c48e"/></svg>';
  p.no.append(monte);
  const pratos = [];
  for (let i = 0; i < P; i++) {
    const retrato = el('div', { class: 'retrato-amigo' }, [retratoAmigo(AMIGOS[i], 80)]);
    pratos.push(new Prato(p, L.pratos[i][0], L.pratos[i][1], L.larguraPrato, retrato));
  }
  const frutas = [];
  for (let i = 0; i < dados.total; i++) {
    const f = criarFruta(dados.fruta, `${dados.fruta} ${i + 1}`);
    p.no.append(f);
    frutas.push({ no: f, prato: null, origem: i });
  }
  const opcoesEl = el('div', { class: 'opcoes opcoes-palco', hidden: true });
  p.no.append(opcoesEl);

  const posMonte = i => {
    const [cx, cy, cl, ca] = L.monte;
    const porFileira = p.retrato ? 4 : 2;
    const col = i % porFileira, fil = Math.floor(i / porFileira);
    const filas = Math.ceil(dados.total / porFileira);
    return [cx + (col - (porFileira - 1) / 2) * (cl / porFileira), cy + (fil - (filas - 1) / 2) * Math.min(ca / filas, 86)];
  };
  const posicionarTudo = () => {
    L = layout();
    p.pos(monte, ...L.monte);
    pratos.forEach((pr, i) => { pr.x = L.pratos[i][0]; pr.y = L.pratos[i][1]; pr.l = L.larguraPrato; pr.posicionar(); });
    for (const f of frutas) {
      if (f.prato !== null) {
        const pr = pratos[f.prato];
        const k = pr.frutas.indexOf(f);
        const v = pr.vaga(k); p.pos(f.no, v.x, v.y, v.l, v.a);
      } else { const [x, y] = posMonte(f.origem); p.pos(f.no, x, y, TAM, TAM); }
    }
    p.pos(opcoesEl, ...L.opcoes);
  };
  posicionarTudo();
  ctx.aoRedimensionar(posicionarTudo);

  let selecionada = null, travado = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });

  const levar = (f, iPrato) => {
    if (travado || f.prato !== null) return;
    const pr = pratos[iPrato];
    f.prato = iPrato;
    pr.frutas.push(f);
    f.no.classList.remove('selecionado');
    selecionada = null;
    const v = pr.vaga(pr.frutas.length - 1);
    ctx.efeito('pop');
    voar(p, f.no, v.x, v.y, v.l, v.a, ctx.reduzir ? 200 : 420);
    ctx.contar(pr.frutas.length, 'f');
    if (frutas.every(x => x.prato !== null)) setTimeout(verificar, 700);
  };
  const devolver = f => {
    if (travado || f.prato === null) return;
    const pr = pratos[f.prato];
    pr.frutas.splice(pr.frutas.indexOf(f), 1);
    f.prato = null;
    ctx.efeito('toque');
    posicionarTudo();
  };

  for (const f of frutas) {
    tornarArrastavel(f.no, {
      podeArrastar: () => f.prato === null && !travado,
      aoTocar: () => {
        if (f.prato !== null) return;
        if (selecionada) selecionada.no.classList.remove('selecionado');
        selecionada = selecionada === f ? null : f;
        if (selecionada) { f.no.classList.add('selecionado'); ctx.efeito('toque'); }
      },
      aoSoltar: ({ clientX, clientY }) => {
        const i = pratos.findIndex(pr => pr.contem(clientX, clientY));
        if (i >= 0) { levar(f, i); return true; }
        return false;
      },
    });
    // Toque numa fruta já no prato: com outra fruta selecionada, conta como toque no prato;
    // sem seleção, devolve a fruta (permite corrigir)
    f.no.addEventListener('click', () => {
      if (f.prato === null) return;
      if (selecionada) levar(selecionada, f.prato); else devolver(f);
    });
  }
  pratos.forEach((pr, i) => pr.no.addEventListener('click', () => { if (selecionada) levar(selecionada, i); }));

  async function verificar() {
    if (travado) return;
    const demais = pratos.findIndex(pr => pr.frutas.length > dados.porPrato);
    const falta = pratos.findIndex(pr => pr.frutas.length < dados.porPrato);
    if (demais < 0 && falta < 0) {
      travado = true;
      pratos.forEach(pr => brilhar(pr.no));
      if (!dados.tipoPergunta) { await ctx.acertou(); resolverFim(); return; }
      ctx.efeito('encaixe');
      monte.style.visibility = 'hidden';
      await perguntarNumero(ctx, opcoesEl, dados.opcoes, dados.total, {
        pergunta: n.pergunta,
        recontar: async () => {
          let k = 0;
          for (const pr of pratos) for (const f of pr.frutas) { if (ctx.fechado()) return; brilhar(f.no); await ctx.contar(++k, 'f'); }
        },
      });
      resolverFim();
      return;
    }
    const alvo = demais >= 0 ? demais : falta;
    tremer(pratos[alvo].no);
    await ctx.erro(demais >= 0 ? n.pratoDemais : n.pratoFalta);
    if (ctx.erros >= 2) {
      const lista = n.pistas || [];
      if (lista[0]) await ctx.falar(lista[ctx.erros >= 3 ? lista.length - 1 : 0]);
    }
  }

  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez && !ctx.fechado()) {
    await Promise.all([ctx.falar(n.demo), maoDemo(frutas[0].no, pratos[0].no, { reduzir: ctx.reduzir })]);
  }
  await fim;
}
