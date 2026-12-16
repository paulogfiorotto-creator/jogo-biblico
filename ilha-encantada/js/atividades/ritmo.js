// Mecânica "ritmo": ouvir um ritmo e repeti-lo batendo no tambor.
// Aos 5 anos confere só a quantidade de batidas; aos 6, também o jeito
// (batidas longas e curtas), com bastante tolerância.
import { el, esperar } from '../util.js';
import { maoDemo, tremer } from './comum.js';
import { tocarSom, batida } from '../audio.js';
import { montarPalco } from './cartoes.js';

export async function ritmo(ctx) {
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-ritmo');
  const som = { notas: dados.batidas.map(d => ['C3', d]), inst: dados.inst, bpm: dados.bpm };
  const ouvir = el('button', { class: 'btn-grande secundario' }, ['Ouvir o ritmo']);
  const tambor = el('button', { class: 'ritmo-tambor', 'aria-label': 'tambor: toque para bater' });
  tambor.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="30" rx="40" ry="14" fill="#f6ead3" stroke="#8a5a35" stroke-width="4"/><path d="M10 30 V72 A40 14 0 0 0 90 72 V30" fill="#d9784a" stroke="#8a5a35" stroke-width="4"/><path d="M14 40 L30 80 M86 40 L70 80 M50 44 V86" stroke="#f5d6a8" stroke-width="3"/></svg>';
  const marcas = el('div', { class: 'ritmo-marcas', 'aria-hidden': 'true' });
  dados.batidas.forEach(d => marcas.append(el('span', { class: d >= 2 ? 'longa' : d <= 0.5 ? 'curta' : '' })));
  ctx.palcoEl.append(marcas, tambor);
  ctx.rodape.append(ouvir);
  let toques = [], ouvindo = false, resolvido = false, resolverFim, timer = null;
  const fim = new Promise(r => { resolverFim = r; });
  const tocarModelo = async () => {
    ouvindo = true; toques = []; atualizarMarcas();
    await tocarSom(som, ouvir);
    ouvindo = false;
  };
  function atualizarMarcas() { [...marcas.children].forEach((m, i) => m.classList.toggle('feita', i < toques.length)); }
  ouvir.addEventListener('click', tocarModelo);
  async function conferir() {
    const quer = dados.batidas.length;
    let ok = toques.length === quer;
    if (ok && dados.conferirTempo && quer > 2) {
      // compara a proporção entre os intervalos (longo × curto), com folga
      const int = toques.slice(1).map((t, i) => t - toques[i]);
      const esperado = dados.batidas.slice(0, -1);
      const k = int.reduce((a, b) => a + b, 0) / esperado.reduce((a, b) => a + b, 0);
      ok = int.every((v, i) => { const e = esperado[i] * k; return Math.abs(v - e) <= Math.max(0.45 * e, 0.18); });
    }
    if (ok) {
      resolvido = true; ctx.efeito('encaixe');
      await ctx.acertou(); setTimeout(resolverFim, 700);
    } else {
      tremer(tambor);
      const texto = toques.length < quer ? 'Faltaram batidas. Escute de novo.' : toques.length > quer ? 'Foram batidas demais. Escute de novo.' : 'Quase! Preste atenção nas batidas longas e curtas.';
      const faltou = toques.length < quer;
      toques = []; atualizarMarcas();
      await ctx.erro(texto, { leve: faltou });
    }
  }
  tambor.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    if (resolvido || ouvindo) return;
    batida(dados.inst === 'palma' ? 'palma' : dados.inst);
    tambor.classList.remove('bateu'); void tambor.offsetWidth; tambor.classList.add('bateu');
    toques.push(performance.now() / 1000 * (dados.bpm / 60));
    atualizarMarcas();
    clearTimeout(timer);
    if (toques.length >= dados.batidas.length) timer = setTimeout(conferir, 700);
    else timer = setTimeout(() => { if (toques.length && !resolvido) conferir(); }, 6000);
  });
  await ctx.instrucao(n.instrucao);
  if (!ctx.fechado()) { await esperar(300); await tocarModelo(); }
  if (ctx.primeiraVez) maoDemo(tambor, null, { reduzir: ctx.reduzir });
  await fim;
}
