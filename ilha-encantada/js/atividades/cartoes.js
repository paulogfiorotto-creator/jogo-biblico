// Mecânicas genéricas com cartões ilustrados:
//  - escolher-cartao: uma pergunta (falada), um quadro opcional e 2–4 opções
//  - ordenar: tocar nos cartões na ordem certa
//  - classificar: levar cada cartão para a caixa do seu grupo
// Cada resposta tem o seu alto-falante (dados.falas) e, quando as respostas são palavras ou a voz
// explica a figura (dados.ler), o jogo lê todas depois da pergunta. Errou: a resposta certa brilha e é dita em voz alta.
import { el, esperar } from '../util.js';
import { tremer, tornarArrastavel, maoDemo, maoPasseia, comSom, falaDe } from './comum.js';
import { arte, ligarSons, prepararArte, nomeFigura } from './figuras.js';
import { tocarSom, temGravacao } from '../audio.js';

const primeiro = spec => (Array.isArray(spec) ? spec[0] : spec);
function classeDe(spec) {
  const s = primeiro(spec);
  return s ? `tipo-${s.t}${s.c ? ' txt-' + s.c : ''}` : '';
}
/** A resposta é uma palavra ou frase? (números, letras, horas e desenhos a criança reconhece sem ler) */
const temQueLer = spec => { const s = primeiro(spec); return !!s.rotulo || (s.t === 'txt' && ['curta', 'dia', 'palavra', 'frase'].includes(s.c)); };

export function montarPalco(ctx, classe) {
  ctx.palcoEl.classList.add('palco-flex', ...classe.split(/\s+/));
  const ajustar = () => ctx.palcoEl.classList.toggle('retrato', ctx.palco.retrato);
  ajustar();
  ctx.aoRedimensionar(ajustar);
}

/** Diminui as peças só o necessário para que nada fique cortado; refaz a conta quando a tela muda. */
function caber(ctx) {
  const no = ctx.palcoEl;
  const ajustar = () => {
    const sobra = () => no.scrollHeight > no.clientHeight + 1 || no.scrollWidth > no.clientWidth + 1;
    for (let k = 1; k > .6; k -= .05) {
      no.style.setProperty('--u', `${ctx.palco.escala * k}px`);
      if (!sobra()) return;
    }
  };
  ajustar();
  ctx.aoRedimensionar(ajustar);
}

export async function escolherCartao(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-cartao');
  const falas = ctx.somNasOpcoes ? dados.falas : null;
  const alvo = dados.alvo ? el('div', { class: `cartao-alvo ${classeDe(dados.alvo)}` }, [arte(dados.alvo)]) : null;
  const opcoesEl = el('div', { class: `cartao-opcoes n${dados.opcoes.length}` });
  if (alvo) {
    ligarSons(alvo, tocarSom);
    // Frase para ler: o quadro também ganha um alto-falante
    ctx.palcoEl.append(dados.falaAlvo && ctx.somNasOpcoes ? comSom(alvo, dados.falaAlvo, peca => ctx.ouvirOpcao(dados.falaAlvo, peca)) : alvo);
  }
  ctx.palcoEl.append(opcoesEl);
  let resolvido = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const cartoes = [], pecas = [];
  dados.opcoes.forEach((spec, i) => {
    const b = el('button', { class: `cartao ${classeDe(spec)}`, 'aria-label': (dados.falas && dados.falas[i]) || `opção ${i + 1}` }, [arte(spec)]);
    ligarSons(b, tocarSom);
    cartoes.push(b);
    pecas.push(comSom(b, b.getAttribute('aria-label'), falas && (peca => ctx.ouvirOpcao(falas[i], peca))));
    b.addEventListener('click', async () => {
      if (resolvido) return;
      resolvido = true;
      opcoesEl.classList.add('resolvido');
      if (i === dados.resposta) {
        b.classList.add('certa');
        ctx.efeito('encaixe');
        await ctx.acertou();
        setTimeout(resolverFim, 700);
      } else {
        b.classList.add('tentou');
        tremer(b);
        cartoes[dados.resposta].classList.add('destaque');
        ctx.erro(null, { certa: dados.falas && dados.falas[dados.resposta] });
      }
    });
  });
  opcoesEl.append(...pecas);
  caber(ctx);
  const lerTodas = falas && ctx.lerOpcoes && (dados.ler || dados.opcoes.some(temQueLer));
  const dica = falas ? ctx.dicaOuvir() : null;
  const r = await ctx.instrucao(n.instrucao, {
    seguir: () => (resolvido ? [] : [
      ...(alvo ? [...alvo.querySelectorAll('.arte-som')].map(botao => ({ som: JSON.parse(botao.dataset.som), botao, pausa: 350 })) : []),
      ...(lerTodas ? falas.map((f, i) => falaDe(f, pecas[i])) : []),
      dica ? falaDe(dica, opcoesEl) : null,
    ]),
  });
  if (r === 'fim' && ctx.primeiraVez && !resolvido) maoPasseia(cartoes, { reduzir: ctx.reduzir, continuar: () => !resolvido && !ctx.fechado() });
  await fim;
}

// Cartões de som (música): cada um mostra uma nota de cor diferente, para a criança saber qual já ouviu
const CORES_NOTA = ['#e8604c', '#2b98d3', '#2ba65c', '#9257cf', '#e59a1c'];
const desenhoDaNota = cor => { const d = el('div', { class: 'arte-nota' }); d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M40 74V24l38-9v49" fill="none" stroke="${cor}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="29" cy="75" rx="15" ry="11.500" fill="${cor}" transform="rotate(-18 29 75)"/><ellipse cx="67" cy="65" rx="15" ry="11.500" fill="${cor}" transform="rotate(-18 67 65)"/></svg>`; return d; };

export async function ordenar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-ordenar');
  const total = dados.itens.length;
  const fila = el('div', { class: 'ordem-fila' });
  const vagas = dados.itens.map((_, i) => { const v = el('div', { class: 'ordem-vaga' }, [el('span', { class: 'ordem-num', texto: `${i + 1}º` })]); fila.append(v); return v; });
  const bandeja = el('div', { class: 'cartao-opcoes ordem-bandeja' });
  ctx.palcoEl.append(fila, bandeja);
  let proximo = 0, errou = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const ordem = dados.ordem || dados.itens.map((_, i) => i);
  const falas = ctx.somNasOpcoes ? dados.falas : null;
  const cartoes = [], pecas = [];
  ordem.forEach((idx, lugar) => {
    const spec = dados.itens[idx], som = primeiro(spec).t === 'som';
    const b = el('button', { class: `cartao ${classeDe(spec)}`, 'aria-label': (dados.falas && dados.falas[idx]) || `cartão ${lugar + 1}` }, [som ? desenhoDaNota(CORES_NOTA[lugar % CORES_NOTA.length]) : arte(spec)]);
    const peca = comSom(b, b.getAttribute('aria-label'), som ? p => tocarSom(spec.s, p) : falas && (p => ctx.ouvirOpcao(falas[idx], p)));
    b.dataset.idx = idx;
    bandeja.append(peca);
    cartoes[idx] = b; pecas[idx] = peca;
    b.addEventListener('click', async () => {
      if (errou || b.classList.contains('colocado')) return;
      if (idx === proximo) {
        b.classList.add('colocado');
        vagas[proximo].append(b);
        peca.remove();
        ctx.efeito('encaixe');
        proximo++;
        if (proximo === total) { await esperar(400); await ctx.acertou(); setTimeout(resolverFim, 700); }
        else if (dados.falas) ctx.falarSemGuardar(dados.falas[idx]);
      } else {
        errou = true;
        tremer(b);
        cartoes[proximo].classList.add('destaque');
        ctx.erro();
      }
    });
  });
  caber(ctx);
  const dica = falas ? ctx.dicaOuvir() : null;
  const r = await ctx.instrucao(n.instrucao, {
    seguir: () => [
      ...(falas && ctx.lerOpcoes && dados.itens.some(temQueLer) ? ordem.filter(idx => idx >= proximo).map(idx => falaDe(falas[idx], pecas[idx])) : []),
      dica ? falaDe(dica, bandeja) : null,
    ],
  });
  if (r === 'fim' && ctx.primeiraVez && proximo === 0) maoDemo(cartoes[0], vagas[0], { reduzir: ctx.reduzir });
  await fim;
}

export async function classificar(ctx) {
  await prepararArte();
  const { n, dados } = ctx;
  montarPalco(ctx, 'mec-classificar');
  const caixas = el('div', { class: `classe-caixas n${dados.grupos.length}` });
  const bandeja = el('div', { class: `classe-bandeja${dados.itens.length > 4 ? ' muitos' : ''}` });
  ctx.palcoEl.append(caixas, bandeja);
  let selecionado = null, restantes = dados.itens.length, resolverFim, ocupado = false;
  const fim = new Promise(r => { resolverFim = r; });
  const grupos = dados.grupos.map((g, gi) => {
    const conteudo = el('div', { class: 'classe-conteudo' });
    const rotulo = el('div', { class: `classe-rotulo ${classeDe(g.rotulo)}` }, [arte(g.rotulo)]);
    const c = el('div', { class: 'classe-caixa', role: 'button', tabindex: 0, 'aria-label': g.nome }, [rotulo, conteudo]);
    // A faixa azul, na lateral, só fala o nome do grupo; a caixa branca inteira recebe o cartão
    const caixa = comSom(c, g.nome, peca => ctx.ouvirOpcao(g.nome, peca));
    // Com um cartão escolhido, a caixa o recebe; sem nenhum, ela diz o próprio nome
    const tocar = () => { if (selecionado) tentar(selecionado, gi); else if (!ocupado && restantes) ctx.ouvirOpcao(g.nome, caixa); };
    c.addEventListener('click', tocar);
    c.addEventListener('keydown', ev => { if (ev.target === c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tocar(); } });
    caixas.append(caixa);
    return { c, conteudo, caixa };
  });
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
      p.no.style.transform = '';
      grupos[gi].conteudo.append(p.no);
      p.no.classList.add('colocado');
      ctx.efeito('encaixe');
      restantes--;
      aceitou = true;
      if (!restantes) { await ctx.acertou(); setTimeout(resolverFim, 700); }
    } else {
      tremer(grupos[gi].caixa);
      p.no.classList.add('destaque'); grupos[p.g].c.classList.add('destaque');
      ctx.erro(null, { certa: dados.grupos[p.g].nome });
      return false;
    }
    ocupado = false;
    return aceitou;
  }
  for (const it of dados.itens) {
    const nome = primeiro(it.s).t === 'fig' ? nomeFigura(primeiro(it.s).k) : null;
    const no = el('div', { class: `cartao peca-classe ${classeDe(it.s)}`, role: 'button', tabindex: 0, 'aria-label': nome || 'cartão para separar' }, [arte(it.s)]);
    ligarSons(no, tocarSom);
    const p = { no, g: it.g, colocada: false };
    pecas.push(p);
    bandeja.append(no);
    const escolher = () => {
      if (p.colocada || ocupado) return;
      const nova = selecionado !== p;
      selecionar(nova ? p : null);
      if (nova && nome && ctx.somNasOpcoes && temGravacao(nome)) ctx.falarSemGuardar(nome);
    };
    no.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); escolher(); } });
    tornarArrastavel(no, {
      podeArrastar: () => !p.colocada,
      aoTocar: escolher,
      aoSoltar: ponto => {
        const alvo = grupos.findIndex(g => { const r = g.caixa.getBoundingClientRect(); return ponto.clientX > r.left && ponto.clientX < r.right && ponto.clientY > r.top && ponto.clientY < r.bottom; });
        if (alvo < 0) return false;
        tentar(p, alvo).then(ok => { if (!ok) { no.style.transform = ''; } });
        return true;
      },
    });
  }
  caber(ctx);
  const r = await ctx.instrucao(n.instrucao, {
    seguir: () => (ctx.lerOpcoes && restantes && dados.grupos.some(g => temQueLer(g.rotulo)) ? dados.grupos.map((g, gi) => falaDe(g.nome, grupos[gi].caixa)) : []),
  });
  if (r === 'fim' && ctx.primeiraVez && restantes === dados.itens.length) maoDemo(pecas[0].no, grupos[pecas[0].g].c, { reduzir: ctx.reduzir });
  await fim;
}
