// Mecânica "palmas para as sílabas" (consciência silábica, sem exigir leitura):
// ouvir a palavra e bater uma palma para cada pedacinho.
import { el, icone, esperar } from '../util.js';
import { figura } from '../arte/ilustracoes.js';
import { tremer } from './comum.js';

const FIGURAS = { pato: 'pato', banana: 'cacho', bola: 'bola' };
const PAUSA_FIM = 1700; // ms sem palmas para considerar que terminou

export async function palmasSilabas(ctx) {
  const { palco: p, n } = ctx;
  const quadro = el('div', { class: 'quadro-palavra' });
  const blocos = el('div', { class: 'placa-palavra blocos-palmas', 'aria-live': 'polite' });
  const botao = el('button', { class: 'btn-palma', 'aria-label': 'Bater palma' }, [icone('i-palmas'), el('span', { texto: 'Palma' })]);
  p.no.append(quadro, blocos, botao);
  const posicionar = () => {
    if (p.retrato) { p.pos(quadro, 300, 230, 330, 330); p.pos(blocos, 300, 500, 560, 120); p.pos(botao, 300, 700, 190, 190); }
    else { p.pos(quadro, 170, 205, 270, 270); p.pos(blocos, 520, 130, 520, 110); p.pos(botao, 520, 300, 170, 170); }
  };
  posicionar();
  ctx.aoRedimensionar(posicionar);

  const inicio = (ctx.parcial && ctx.parcial.item) || 0;
  let palmas = 0, temporizador = null, ouvindo = false;
  let aoTerminarPalmas = null;

  const mostrarBlocos = (silabas, quantos, comTexto) => {
    blocos.replaceChildren();
    for (let i = 0; i < quantos; i++) {
      blocos.append(el('span', { class: `bloco-silaba ${comTexto ? '' : 'vazio'}`, texto: comTexto ? silabas[i] : '' }));
    }
  };

  botao.addEventListener('click', () => {
    if (ouvindo || !aoTerminarPalmas) return;
    palmas++;
    ctx.efeito('palma');
    botao.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.9)' }, { transform: 'scale(1)' }], { duration: 180 });
    blocos.append(el('span', { class: 'bloco-silaba vazio surgir' }));
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { const f = aoTerminarPalmas; aoTerminarPalmas = null; f(palmas); }, PAUSA_FIM);
  });

  const esperarPalmas = () => new Promise(resolve => {
    palmas = 0;
    blocos.replaceChildren();
    aoTerminarPalmas = resolve;
  });

  for (let k = inicio; k < n.itens.length; k++) {
    if (ctx.fechado()) return;
    const item = n.itens[k];
    ctx.salvarParcial({ item: k });
    quadro.replaceChildren(figura(FIGURAS[item.figura] || item.figura, 'figura-palavra'));
    blocos.replaceChildren();
    ouvindo = true;
    if (k === inicio) await ctx.instrucao(n.instrucao);
    else ctx.instrucao(n.instrucao, { falar: false });
    await ctx.falar(item.falaPalavra);
    if (ctx.primeiraVez && k === inicio && !ctx.fechado()) {
      // Demonstração: o botão "bate" junto com a fala
      const demo = ctx.falar(n.demo);
      const silabasDemo = (n.demo.match(/(pá|tô|bó|lá|bá|ná)/g) || []).length;
      for (let i = 0; i < silabasDemo; i++) {
        await esperar(i === 0 ? 1100 : 650);
        ctx.efeito('palma');
        botao.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.88)' }, { transform: 'scale(1)' }], { duration: 220 });
        blocos.append(el('span', { class: 'bloco-silaba vazio surgir' }));
      }
      await demo;
      await esperar(400);
      await ctx.falar('Agora é a sua vez!');
    }
    ouvindo = false;
    let erros = 0;
    for (;;) {
      if (ctx.fechado()) return;
      const total = await esperarPalmas();
      if (total === item.silabas.length) {
        ouvindo = true;
        mostrarBlocos(item.silabas, item.silabas.length, true);
        await ctx.acertou(item.acerto);
        await esperar(500);
        break;
      }
      erros++;
      ouvindo = true;
      tremer(blocos);
      await ctx.erro();
      // Pista concreta: ouvir devagar vendo um bloco por pedacinho
      blocos.replaceChildren();
      const fala = ctx.falar(item.falaDevagar);
      for (let i = 0; i < item.silabas.length; i++) {
        await esperar(i === 0 ? 1300 : 700);
        blocos.append(el('span', { class: 'bloco-silaba surgir', texto: erros >= 2 ? item.silabas[i] : '' }));
      }
      await fala;
      await esperar(300);
      await ctx.falar('Agora é a sua vez!');
      ouvindo = false;
    }
  }
}
