// Mecânica "pagar": levar moedas (e notas) ao balcão até chegar ao preço,
// ou guardar moedas no cofrinho. O dinheiro é de brinquedo, da ilha.
import { el } from '../util.js';
import { porExtenso } from '../util.js';
import { botaoPronto, maoDemo, tremer } from './comum.js';
import { arte, moeda, prepararArte } from './figuras.js';
import { montarPalco } from './cartoes.js';

export async function pagar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-pagar');
  const guardar = dados.modo === 'guardar';
  const produto = guardar ? el('div', { class: 'loja-produto' }, [arte({ t: 'fig', k: 'cofre' })]) : el('div', { class: 'loja-produto' }, [arte({ t: 'preco', k: dados.item, v: dados.preco })]);
  const balcao = el('div', { class: 'loja-balcao' + (guardar ? ' cofrinho' : ''), 'aria-label': guardar ? 'cofrinho' : 'balcão' });
  const carteira = el('div', { class: 'loja-carteira' });
  ctx.palcoEl.append(el('div', { class: 'loja-linha' }, [produto, balcao]), carteira);
  const colocadas = [];
  let resolvido = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const total = () => colocadas.reduce((s, v) => s + v, 0);
  const dizerValor = v => (v >= 10 ? `nota de ${porExtenso(v, 'f')}` : `moeda de ${porExtenso(v, 'f')}`);
  for (const v of dados.moedas) {
    const b = el('button', { class: 'loja-moeda', 'aria-label': dizerValor(v) }, [moeda(v)]);
    b.addEventListener('click', () => {
      if (resolvido) return;
      if (colocadas.length >= 24) return;
      colocadas.push(v);
      const m = el('button', { class: 'loja-no-balcao', 'aria-label': `tirar ${dizerValor(v)}` }, [moeda(v)]);
      m.addEventListener('click', ev => {
        ev.stopPropagation();
        if (resolvido) return;
        const i = [...balcao.children].indexOf(m);
        colocadas.splice(i, 1); m.remove(); ctx.efeito('toque');
      });
      balcao.append(m);
      ctx.efeito('pop');
    });
    carteira.append(b);
  }
  const pronto = botaoPronto(async () => {
    if (resolvido) return;
    const t = total();
    if (t === dados.preco) {
      resolvido = true; pronto.disabled = true;
      ctx.efeito('encaixe');
      await ctx.acertou();
      setTimeout(resolverFim, 700);
      return;
    }
    tremer(balcao);
    const g = 'f';
    // Falas montadas com pedaços gravados (frase + número), sem voz sintética de emergência
    const texto = t === 0 ? [guardar ? 'O cofrinho ainda está vazio. Toque nas moedas.' : 'O balcão ainda está vazio. Toque nas moedas.']
      : t < dados.preco ? ['Você colocou', porExtenso(t, g), dados.preco - t === 1 ? 'Ainda falta' : 'Ainda faltam', porExtenso(dados.preco - t, g)]
        : ['Você colocou', porExtenso(t, g), 'Passou', porExtenso(t - dados.preco, g), 'Toque numa moeda para tirar.'];
    await ctx.erro(texto, { leve: t === 0 });
  });
  ctx.rodape.append(pronto);
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez) maoDemo(carteira.firstChild, balcao, { reduzir: ctx.reduzir });
  await fim;
}
