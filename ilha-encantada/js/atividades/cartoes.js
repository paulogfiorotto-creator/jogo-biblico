// Mecânicas genéricas com cartões ilustrados:
//  - escolher-cartao: uma pergunta (falada), um quadro opcional e 2–4 opções
//  - ordenar: tocar nos cartões na ordem certa
//  - classificar: levar cada cartão para a caixa do seu grupo
// Ajuda gradual: 1º erro → pista falada (e botões de ouvir, se houver);
// 2º erro → a resposta certa brilha. Não há tempo nem perda de pontos.
import { el, icone, esperar } from '../util.js';
import { tremer, tornarArrastavel, maoDemo } from './comum.js';
import { arte, ligarSons, prepararArte } from './figuras.js';
import { tocarSom } from '../audio.js';

const temSom = spec => JSON.stringify(spec).includes('"t":"som"');
function classeDe(spec) {
  const s = Array.isArray(spec) ? spec[0] : spec;
  return s ? `tipo-${s.t}${s.c ? ' txt-' + s.c : ''}` : '';
}

export function montarPalco(ctx, classe) {
  ctx.palcoEl.classList.add('palco-flex', ...classe.split(/\s+/));
  const ajustar = () => ctx.palcoEl.classList.toggle('retrato', ctx.palco.retrato);
  ajustar();
  ctx.aoRedimensionar(ajustar);
}

function tocarSonsDoAlvo(raiz) {
  const botoes = [...raiz.querySelectorAll('.arte-som')];
  return botoes.reduce((p, b) => p.then(async () => { await tocarSom(JSON.parse(b.dataset.som), b); await esperar(350); }), Promise.resolve());
}

export async function escolherCartao(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-cartao');
  const alvo = dados.alvo ? el('div', { class: `cartao-alvo ${classeDe(dados.alvo)}` }, [arte(dados.alvo)]) : null;
  const opcoesEl = el('div', { class: `cartao-opcoes n${dados.opcoes.length}` });
  if (alvo) { ligarSons(alvo, tocarSom); ctx.palcoEl.append(alvo); }
  ctx.palcoEl.append(opcoesEl);
  let resolvido = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const minimoOuvir = dados.ouvirDepois || 1;
  const botoes = dados.opcoes.map((spec, i) => {
    const b = el('button', { class: `cartao ${classeDe(spec)}`, 'aria-label': (dados.falas && dados.falas[i]) || `opção ${i + 1}` }, [arte(spec)]);
    ligarSons(b, tocarSom);
    const ouvir = el('button', { class: 'btn-ouvir-opcao', 'aria-label': 'ouvir esta opção', hidden: true }, [icone('i-ouvir')]);
    ouvir.addEventListener('click', ev => { ev.stopPropagation(); ctx.falarSemGuardar(dados.falas[i]); });
    opcoesEl.append(el('div', { class: 'caixa-opcao' }, [b, dados.falas ? ouvir : null]));
    b.addEventListener('click', async () => {
      if (resolvido || b.classList.contains('tentou')) return;
      if (i === dados.resposta) {
        resolvido = true;
        b.classList.add('certa');
        botoes.forEach(x => { x.b.classList.remove('destaque'); x.ouvir.hidden = true; });
        ctx.efeito('encaixe');
        await ctx.acertou();
        setTimeout(resolverFim, 700);
      } else {
        b.classList.add('tentou');
        tremer(b);
        const ajuda = await ctx.erro();
        if (!ctx.umaChance && dados.falas && ajuda >= minimoOuvir) botoes.forEach(x => { if (!x.b.classList.contains('tentou')) x.ouvir.hidden = false; });
        if (ajuda >= 2) botoes[dados.resposta].b.classList.add('destaque');
      }
    });
    return { b, ouvir };
  });
  await ctx.instrucao(n.instrucao);
  if (alvo && temSom(dados.alvo) && !ctx.fechado()) await tocarSonsDoAlvo(alvo);
  if (ctx.primeiraVez && !resolvido) maoDemo(botoes[0].b, null, { reduzir: ctx.reduzir });
  await fim;
}

export async function ordenar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-ordenar');
  const total = dados.itens.length;
  const fila = el('div', { class: 'ordem-fila' });
  const vagas = dados.itens.map((_, i) => { const v = el('div', { class: 'ordem-vaga' }, [el('span', { class: 'ordem-num', texto: `${i + 1}º` })]); fila.append(v); return v; });
  const bandeja = el('div', { class: 'cartao-opcoes ordem-bandeja' });
  ctx.palcoEl.append(fila, bandeja);
  let proximo = 0, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const ordem = dados.ordem || dados.itens.map((_, i) => i);
  const botoes = [];
  for (const idx of ordem) {
    const spec = dados.itens[idx];
    const b = el('button', { class: `cartao ${classeDe(spec)}`, 'aria-label': (dados.falas && dados.falas[idx]) || 'cartão' }, [arte(spec)]);
    ligarSons(b, tocarSom);
    b.dataset.idx = idx;
    bandeja.append(b);
    botoes[idx] = b;
    b.addEventListener('click', async () => {
      if (b.classList.contains('colocado')) return;
      if (idx === proximo) {
        b.classList.remove('destaque');
        b.classList.add('colocado');
        vagas[proximo].append(b);
        ctx.efeito('encaixe');
        if (dados.falas) ctx.falarSemGuardar(dados.falas[idx]);
        proximo++;
        if (proximo === total) { await esperar(400); await ctx.acertou(); setTimeout(resolverFim, 700); }
      } else {
        tremer(b);
        const ajuda = await ctx.erro();
        if (ajuda >= 2 && botoes[proximo]) botoes[proximo].classList.add('destaque');
      }
    });
  }
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez && proximo === 0) maoDemo(botoes[0], vagas[0], { reduzir: ctx.reduzir });
  await fim;
}

export async function classificar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-classificar');
  const caixas = el('div', { class: `classe-caixas n${dados.grupos.length}` });
  const bandeja = el('div', { class: `classe-bandeja${dados.itens.length > 4 ? ' muitos' : ''}` });
  ctx.palcoEl.append(caixas, bandeja);
  const grupos = dados.grupos.map((g, gi) => {
    const conteudo = el('div', { class: 'classe-conteudo' });
    const c = el('button', { class: 'classe-caixa', 'aria-label': g.nome }, [el('div', { class: `classe-rotulo ${classeDe(g.rotulo)}` }, [arte(g.rotulo)]), conteudo]);
    c.addEventListener('click', () => { if (selecionado) tentar(selecionado, gi); });
    caixas.append(c);
    return { c, conteudo };
  });
  let selecionado = null, restantes = dados.itens.length, resolverFim, ocupado = false;
  const fim = new Promise(r => { resolverFim = r; });
  const pecas = [];
  const selecionar = p => {
    pecas.forEach(x => x.no.classList.remove('selecionado'));
    selecionado = p;
    if (p) p.no.classList.add('selecionado');
  };
  async function tentar(p, gi) {
    if (ocupado || p.colocada) return false;
    ocupado = true;
    selecionar(null);
    let aceitou = false;
    if (p.g === gi) {
      p.colocada = true;
      p.no.classList.remove('destaque');
      p.no.style.transform = '';
      grupos[gi].conteudo.append(p.no);
      p.no.classList.add('colocado');
      ctx.efeito('encaixe');
      restantes--;
      aceitou = true;
      if (!restantes) { await ctx.acertou(); setTimeout(resolverFim, 700); }
    } else {
      tremer(grupos[gi].c);
      const ajuda = await ctx.erro();
      if (ajuda >= 2) { p.no.classList.add('destaque'); grupos[p.g].c.classList.add('destaque'); setTimeout(() => grupos[p.g].c.classList.remove('destaque'), 2500); }
    }
    ocupado = false;
    return aceitou;
  }
  for (const it of dados.itens) {
    const no = el('div', { class: `cartao peca-classe ${classeDe(it.s)}`, role: 'button', tabindex: 0, 'aria-label': 'cartão para separar' }, [arte(it.s)]);
    ligarSons(no, tocarSom);
    const p = { no, g: it.g, colocada: false };
    pecas.push(p);
    bandeja.append(no);
    tornarArrastavel(no, {
      podeArrastar: () => !p.colocada,
      aoTocar: () => { if (!p.colocada) selecionar(selecionado === p ? null : p); },
      aoSoltar: ponto => {
        const alvo = grupos.findIndex(g => { const r = g.c.getBoundingClientRect(); return ponto.clientX > r.left && ponto.clientX < r.right && ponto.clientY > r.top && ponto.clientY < r.bottom; });
        if (alvo < 0) return false;
        tentar(p, alvo).then(ok => { if (!ok) { no.style.transform = ''; } });
        return true;
      },
    });
  }
  await ctx.instrucao(n.instrucao);
  if (ctx.primeiraVez) maoDemo(pecas[0].no, grupos[pecas[0].g].c, { reduzir: ctx.reduzir });
  await fim;
}
