// Mecânica "montar a palavra": levar cada sílaba ao seu lugar (arrastar ou tocar e tocar).
// Encaixe assistido: peça no lugar errado volta com uma pista; tocar numa peça faz ouvi-la.
import { el, esperar } from '../util.js';
import { figura } from '../arte/ilustracoes.js';
import { tornarArrastavel, maoDemo, tremer, brilhar } from './comum.js';

const FIGURAS = { pato: 'pato', banana: 'cacho', bola: 'bola' };

export function alternadorSegmento(silabas, inicialSegmentada = true) {
  let segmentada = inicialSegmentada;
  const palavra = el('div', { class: 'palavra-junta' });
  const botao = el('button', { class: 'alternar-segmento' });
  const atualizar = () => {
    palavra.textContent = segmentada ? silabas.join('-') : silabas.join('');
    botao.textContent = segmentada ? `Ver junto: ${silabas.join('')}` : `Ver em pedacinhos: ${silabas.join('-')}`;
  };
  botao.addEventListener('click', () => { segmentada = !segmentada; atualizar(); });
  atualizar();
  return { palavra, botao };
}

export async function montarPalavra(ctx) {
  const { palco: p, dados, n, def } = ctx;
  const falaDe = s => (def.falasSilabas && def.falasSilabas[s]) || s;
  const quadro = el('div', { class: 'quadro-palavra' }, [figura(FIGURAS[dados.figura] || dados.figura, 'figura-palavra')]);
  const linhaEncaixes = el('div', { class: 'placa-palavra placa-madeira' });
  const linhaPecas = el('div', { class: 'placa-palavra linha-pecas' });
  p.no.append(quadro, linhaEncaixes, linhaPecas);
  const posicionar = () => {
    if (p.retrato) { p.pos(quadro, 300, 190, 300, 300); p.pos(linhaEncaixes, 300, 440, 580, 150); p.pos(linhaPecas, 300, 660, 580, 150); }
    else { p.pos(quadro, 135, 205, 230, 230); p.pos(linhaEncaixes, 520, 125, 540, 150); p.pos(linhaPecas, 520, 315, 540, 150); }
  };
  posicionar();
  ctx.aoRedimensionar(posicionar);

  const encaixes = dados.silabas.map(s => {
    const e = el('div', { class: 'encaixe', 'data-silaba': s, role: 'button', 'aria-label': 'lugar vazio' });
    if (dados.modelo) e.append(el('span', { class: 'modelo', texto: s, 'aria-hidden': 'true' }));
    linhaEncaixes.append(e);
    return e;
  });
  let selecionada = null, cheios = 0, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });

  const encaixar = async (peca, e) => {
    if (e.classList.contains('cheio')) return false;
    if (peca.dataset.silaba !== e.dataset.silaba) {
      tremer(e);
      peca.classList.remove('selecionado'); selecionada = null;
      await ctx.erro(n.lugarErrado);
      return false;
    }
    e.replaceChildren(peca);
    e.classList.add('cheio');
    peca.classList.remove('selecionado');
    peca.classList.add('fixa');
    peca.style.transform = '';
    selecionada = null;
    ctx.efeito('encaixe');
    cheios++;
    if (cheios === encaixes.length) concluir();
    return true;
  };

  for (const s of dados.pecas) {
    const peca = el('button', { class: 'bloco-silaba', 'data-silaba': s, texto: s, 'aria-label': `sílaba ${s}` });
    linhaPecas.append(peca);
    tornarArrastavel(peca, {
      podeArrastar: () => !peca.classList.contains('fixa'),
      aoTocar: () => {
        ctx.falarSemGuardar(falaDe(s));
        if (peca.classList.contains('fixa')) return;
        if (selecionada) selecionada.classList.remove('selecionado');
        selecionada = selecionada === peca ? null : peca;
        if (selecionada) peca.classList.add('selecionado');
      },
      aoSoltar: ({ clientX, clientY }) => {
        const alvo = encaixes.find(e => { const r = e.getBoundingClientRect(); const m = 24; return clientX > r.left - m && clientX < r.right + m && clientY > r.top - m && clientY < r.bottom + m; });
        if (!alvo || alvo.classList.contains('cheio')) return false;
        if (alvo.dataset.silaba !== peca.dataset.silaba) { encaixar(peca, alvo); return false; }
        encaixar(peca, alvo);
        return true;
      },
    });
  }
  encaixes.forEach(e => e.addEventListener('click', () => { if (selecionada) encaixar(selecionada, e); }));

  async function concluir() {
    linhaPecas.querySelectorAll('.bloco-silaba:not(.fixa)').forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }));
    linhaEncaixes.classList.add('junta');
    brilhar(linhaEncaixes);
    await ctx.acertou();
    // Mostra a palavra com opção de alternar entre pedacinhos e inteira
    const { palavra, botao } = alternadorSegmento(dados.silabas, true);
    linhaPecas.replaceChildren(palavra);
    ctx.rodape.append(botao);
    await esperar(1200);
    resolverFim();
  }

  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez && !ctx.fechado()) {
    const primeira = [...linhaPecas.children].find(x => x.dataset.silaba === dados.silabas[0]);
    await Promise.all([ctx.falar(n.demo), maoDemo(primeira, encaixes[0], { reduzir: ctx.reduzir })]);
  }
  await fim;
}
