// Mecânica "escolher": reconhecer letra (pelo nome), completar sílaba ou ler palavra.
// Ajuda gradual: 1º erro libera "ouvir cada opção"; 2º erro destaca a resposta.
import { el, icone } from '../util.js';
import { figura } from '../arte/ilustracoes.js';
import { tremer } from './comum.js';
import { alternadorSegmento } from './montar.js';

const FIGURAS = { pato: 'pato', banana: 'cacho', bola: 'bola' };

export async function escolher(ctx) {
  const { palco: p, dados, n, def } = ctx;
  const quadro = el('div', { class: 'quadro-palavra' }, [figura(FIGURAS[dados.figura] || dados.figura, 'figura-palavra')]);
  const modelo = el('div', { class: 'placa-palavra placa-madeira' });
  const opcoesEl = el('div', { class: 'placa-palavra linha-pecas opcoes-escolha' });
  p.no.append(quadro, modelo, opcoesEl);
  const posicionar = () => {
    if (p.retrato) { p.pos(quadro, 300, 190, 300, 300); p.pos(modelo, 300, 440, 580, 150); p.pos(opcoesEl, 300, 660, 590, 170); }
    else if (dados.tipo === 'palavra') { p.pos(quadro, 135, 205, 230, 230); p.pos(modelo, 520, 60, 10, 10); p.pos(opcoesEl, 520, 210, 540, 360); }
    else { p.pos(quadro, 135, 205, 230, 230); p.pos(modelo, 520, 120, 540, 150); p.pos(opcoesEl, 520, 310, 540, 170); }
  };
  posicionar();
  ctx.aoRedimensionar(posicionar);

  let vaga = null;
  if (dados.tipo === 'letra') {
    modelo.append(el('span', { class: 'letra-modelo', texto: dados.letra, 'aria-label': `letra ${dados.letra}` }));
  } else if (dados.tipo === 'silaba-falta') {
    dados.silabas.forEach((s, i) => {
      if (i === dados.falta) { vaga = el('div', { class: 'encaixe', 'aria-label': 'pedacinho que falta' }, [el('span', { class: 'modelo', texto: '?' })]); modelo.append(vaga); }
      else modelo.append(el('span', { class: 'bloco-silaba fixa', texto: s }));
    });
  } else {
    modelo.classList.add('so-figura');
    modelo.hidden = true;
  }

  const falaOpcao = o => (dados.tipo === 'palavra' ? def.falasPalavras : def.falasSilabas)?.[o] || o;
  let resolvido = false, resolverFim;
  const fim = new Promise(r => { resolverFim = r; });
  const botoes = dados.opcoes.map(o => {
    const classe = dados.tipo === 'letra' ? 'opcao letra' : dados.tipo === 'palavra' ? 'opcao palavra-placa' : 'bloco-silaba opcao-silaba';
    const b = el('button', { class: classe, texto: o, 'aria-label': o });
    const ouvir = el('button', { class: 'btn-ouvir-opcao', 'aria-label': `ouvir ${o}`, hidden: true }, [icone('i-ouvir')]);
    ouvir.addEventListener('click', ev => { ev.stopPropagation(); ctx.falarSemGuardar(falaOpcao(o)); });
    const caixa = el('div', { class: 'caixa-opcao' }, [b, ouvir]);
    opcoesEl.append(caixa);
    b.addEventListener('click', async () => {
      if (resolvido || b.classList.contains('tentou')) return;
      if (o === dados.resposta) {
        resolvido = true;
        b.classList.add('certa');
        botoes.forEach(x => { x.b.classList.remove('destaque'); x.ouvir.hidden = true; });
        if (vaga) { vaga.replaceChildren(el('span', { class: 'bloco-silaba fixa', texto: o })); vaga.classList.add('cheio'); }
        ctx.efeito('encaixe');
        await ctx.acertou();
        if (dados.silabas) {
          const { palavra, botao } = alternadorSegmento(dados.silabas, true);
          opcoesEl.replaceChildren(palavra);
          ctx.rodape.append(botao);
        }
        setTimeout(resolverFim, 900);
      } else {
        b.classList.add('tentou');
        tremer(b);
        const ajuda = await ctx.erro();
        if (ajuda === 1 && dados.tipo !== 'letra') { botoes.forEach(x => { if (!x.b.classList.contains('tentou')) x.ouvir.hidden = false; }); }
        if (ajuda >= 2) botoes.find(x => x.o === dados.resposta).b.classList.add('destaque');
      }
    });
    return { o, b, ouvir };
  });

  await ctx.instrucao(n.instrucao);
  await fim;
}
