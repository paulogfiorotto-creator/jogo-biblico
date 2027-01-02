// Peças comuns às atividades: palco com coordenadas virtuais, arrastar/tocar,
// opções numéricas (numeral + bolinhas) e mão de demonstração.
import { el, icone, esperar } from '../util.js';

/**
 * Palco: área de jogo com coordenadas "virtuais" que se ajustam à tela.
 * Paisagem: 800×420; retrato: 600×860. O conteúdo é centralizado.
 */
export class Palco {
  constructor(no) {
    this.no = no;
    this.medir();
  }
  medir() {
    const r = this.no.getBoundingClientRect();
    this.retrato = r.height > r.width * 1.05;
    this.L = this.retrato ? 600 : 800;
    this.A = this.retrato ? 860 : 420;
    this.escala = Math.min(r.width / this.L, r.height / this.A);
    this.ox = (r.width - this.L * this.escala) / 2;
    this.oy = (r.height - this.A * this.escala) / 2;
    this.ret = r;
    // --u: quantos pixels vale uma unidade virtual (as peças em CSS usam essa medida)
    this.no.style.setProperty('--u', `${this.escala}px`);
  }
  // Posiciona um elemento pelo centro (x, y) com largura/altura virtuais
  pos(no, x, y, l, a) {
    no.style.position = 'absolute';
    no.style.left = `${this.ox + (x - l / 2) * this.escala}px`;
    no.style.top = `${this.oy + (y - a / 2) * this.escala}px`;
    no.style.width = `${l * this.escala}px`;
    no.style.height = `${a * this.escala}px`;
    no.dataset.vx = x; no.dataset.vy = y;
  }
  paraVirtual(clientX, clientY) {
    const r = this.no.getBoundingClientRect();
    return { x: (clientX - r.left - this.ox) / this.escala, y: (clientY - r.top - this.oy) / this.escala };
  }
  centroTela(no) {
    const r = no.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
}

/**
 * Torna um elemento arrastável e tocável.
 * aoSoltar(ponto) deve retornar true se aceitou; senão o elemento volta.
 */
export function tornarArrastavel(no, { aoTocar, aoSoltar, aoIniciar, podeArrastar = () => true }) {
  let inicio = null, arrastando = false, id = null;
  no.style.touchAction = 'none';
  no.addEventListener('pointerdown', ev => {
    if (id !== null || !podeArrastar()) return;
    id = ev.pointerId;
    inicio = { x: ev.clientX, y: ev.clientY };
    arrastando = false;
    try { no.setPointerCapture(ev.pointerId); } catch { /* ponteiro sintético */ }
    ev.preventDefault();
  });
  no.addEventListener('pointermove', ev => {
    if (ev.pointerId !== id) return;
    const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
    if (!arrastando && Math.hypot(dx, dy) > 10) {
      arrastando = true;
      no.classList.add('arrastando-peca');
      no.style.transition = 'none';
      no.style.zIndex = 30;
      if (aoIniciar) aoIniciar();
    }
    if (arrastando) no.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
  });
  const fim = ev => {
    if (ev.pointerId !== id) return;
    id = null;
    if (!arrastando) { if (ev.type === 'pointerup' && aoTocar) aoTocar(); return; }
    arrastando = false;
    no.classList.remove('arrastando-peca');
    const aceitou = ev.type === 'pointerup' && aoSoltar({ clientX: ev.clientX, clientY: ev.clientY });
    if (!aceitou) {
      no.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)';
      no.style.transform = '';
      setTimeout(() => { no.style.zIndex = ''; }, 360);
    }
  };
  no.addEventListener('pointerup', fim);
  no.addEventListener('pointercancel', fim);
}

// Move um elemento absoluto para nova posição virtual com animação suave
export function voar(palco, no, x, y, l, a, duracao = 450) {
  const antes = no.getBoundingClientRect();
  palco.pos(no, x, y, l, a);
  no.style.transform = '';
  const depois = no.getBoundingClientRect();
  const dx = antes.left - depois.left, dy = antes.top - depois.top;
  const anim = no.animate([
    { transform: `translate(${dx}px, ${dy}px)` },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(1.08)`, offset: 0.5 },
    { transform: 'translate(0, 0)' },
  ], { duration: duracao, easing: 'cubic-bezier(.4,0,.2,1)' });
  return anim.finished.catch(() => {});
}

// Numeral grande com bolinhas organizadas em quadro de cinco/dez (não depende de cor)
export function opcaoNumero(n, aoEscolher) {
  const total = n <= 5 ? 5 : n <= 10 ? 10 : n <= 20 ? 20 : 0;      // acima de vinte fica só o numeral: bolinhas a menos confundiriam quem conta
  const pontos = el('span', { class: 'pontos', 'aria-hidden': 'true' });
  for (let i = 0; i < total; i++) pontos.append(el('i', { class: i < n ? '' : 'vazio' }));
  const botao = el('button', { class: 'opcao', 'aria-label': String(n), onclick: () => aoEscolher(n, botao) }, [el('span', { texto: String(n) }), pontos]);
  return botao;
}

/** A mão passa por todas as opções, sem tocar em nenhuma: mostra que é para escolher e não aponta a resposta. */
export async function maoPasseia(alvos, { reduzir = false, continuar = () => true } = {}) {
  if (reduzir || !alvos.length || !alvos[0].isConnected) return;
  const mao = el('div', { class: 'mao-demo', 'aria-hidden': 'true' });
  mao.innerHTML = '<svg viewBox="0 0 48 48"><use href="#i-mao"/></svg>';
  mao.style.cssText = 'left: 0; top: 0; opacity: 0; transition: none;';
  document.body.append(mao);
  const ir = (x, y) => { mao.style.transform = `translate(${x - 18}px, ${y - 6}px)`; };
  const centros = alvos.map(a => { const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .62, r.bottom]; });
  ir(centros[0][0] - 40, centros[0][1] + 20);
  await esperar(30);
  mao.style.transition = ''; mao.style.opacity = '1';
  for (const [x, y] of centros) { if (!continuar()) break; ir(x, y); await esperar(620); }
  if (!alvos[0].isConnected) { mao.remove(); return; }   // a atividade foi fechada no meio
  // termina embaixo e no meio, longe de qualquer opção
  ir(centros.reduce((soma, c) => soma + c[0], 0) / centros.length, Math.max(...centros.map(c => c[2])) + 24);
  mao.style.opacity = '0';
  await esperar(500);
  mao.remove();
}

// Mão animada que demonstra o gesto (tocar ou arrastar)
export async function maoDemo(de, para = null, { reduzir = false } = {}) {
  if (!de || !de.isConnected) return;
  const mao = el('div', { class: 'mao-demo', 'aria-hidden': 'true' });
  mao.innerHTML = '<svg viewBox="0 0 48 48"><use href="#i-mao"/></svg>';
  document.body.append(mao);
  const r1 = de.getBoundingClientRect();
  const colocar = (x, y) => { mao.style.transform = `translate(${x - 18}px, ${y - 6}px)`; };
  mao.style.left = '0px'; mao.style.top = '0px';
  mao.style.transition = 'none';
  colocar(r1.left + r1.width / 2, r1.top + r1.height / 2 + 30);
  mao.style.opacity = '0';
  await esperar(30);
  mao.style.transition = '';
  mao.style.opacity = '1';
  colocar(r1.left + r1.width / 2, r1.top + r1.height / 2);
  await esperar(reduzir ? 200 : 700);
  mao.classList.add('toque');
  await esperar(450);
  mao.classList.remove('toque');
  if (!de.isConnected || (para && !para.isConnected)) { mao.remove(); return; }   // a atividade foi fechada no meio
  if (para) {
    const r2 = para.getBoundingClientRect();
    colocar(r2.left + r2.width / 2, r2.top + r2.height / 2);
    await esperar(reduzir ? 300 : 900);
  }
  mao.style.opacity = '0';
  await esperar(300);
  mao.remove();
}

// ---------- Som das respostas ----------
// Cada resposta é uma peça de duas partes: a azul, com o alto-falante, só fala; a branca responde.
// Assim a criança que ainda não lê ouve todas antes de escolher, sem gastar a sua única chance.

/** Item para a narração em sequência: fala o texto e acende a peça enquanto a voz sai. */
export const falaDe = (texto, peca) => ({ texto, guardar: false, durante: () => { peca.classList.add('lendo'); return () => peca.classList.remove('lendo'); } });

/** Junta o alto-falante à resposta. `ouvir` recebe a peça inteira; sem `ouvir`, a resposta fica sozinha. */
export function comSom(resposta, nome, ouvir) {
  const peca = el('div', { class: `caixa-opcao${ouvir ? ' com-som' : ''}` });
  if (ouvir) peca.append(el('button', { class: 'btn-ouvir-opcao', 'aria-label': `Ouvir: ${nome}`, onclick: ev => { ev.stopPropagation(); ouvir(peca); } }, [icone('i-ouvir')]));
  peca.append(resposta);
  return peca;
}

export function tremer(no) {
  no.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 380 });
}

export function brilhar(no) {
  no.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.25) drop-shadow(0 0 10px #f5b841)' }, { filter: 'brightness(1)' }], { duration: 700 });
}

/**
 * Pergunta numérica com ajuda gradual:
 * 1º erro → pista concreta (recontar); 2º erro → destaca a opção correta.
 */
export function perguntarNumero(ctx, container, opcoes, resposta, { pergunta, recontar } = {}) {
  container.replaceChildren();
  container.hidden = false;
  const botoes = [];
  return new Promise(resolve => {
    let resolvido = false;
    for (const valor of opcoes) {
      const b = opcaoNumero(valor, async (escolhido, botao) => {
        if (resolvido || botao.classList.contains('tentou')) return;
        if (escolhido === resposta) {
          resolvido = true;
          botao.classList.add('certa');
          botoes.forEach(o => { o.disabled = o !== botao; o.classList.remove('destaque'); });
          await ctx.acertou();
          resolve();
        } else {
          botao.classList.add('tentou');
          const ajuda = await ctx.erro();
          if (ajuda === 1 && recontar) { await recontar(); if (!ctx.fechado()) ctx.falar(pergunta); }
          else botoes.find(o => Number(o.getAttribute('aria-label')) === resposta).classList.add('destaque');
        }
      });
      botoes.push(b);
      container.append(b);
    }
    ctx.instrucao(pergunta);
  });
}

// Botão "Pronto" (ícone de visto + palavra), usado quando a criança decide que terminou
export function botaoPronto(aoTocar) {
  const b = el('button', { class: 'btn-grande', 'aria-label': 'Pronto' });
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-certo"/></svg>Pronto';
  b.addEventListener('click', aoTocar);
  return b;
}
