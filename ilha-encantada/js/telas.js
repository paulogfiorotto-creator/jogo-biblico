// Telas de início: escolha do explorador, primeiro uso e criação/edição de perfil.
import { el, icone } from './util.js';
import * as estado from './estado.js';
import * as audio from './audio.js';
import { ceuEMar, barcoCanvas } from './arte/cenario-inicio.js';
import { desenharPersonagem } from './arte/personagem.js';
import { PELES, CABELOS, ROUPAS, CALCAS, ESTILOS_CABELO, ESTILOS_ROUPA, ACESSORIOS } from './arte/paleta.js';
import { painelRevisaoBiblica, abrirPortaoAdulto } from './oficina.js';

const $ = id => document.getElementById(id);

// Nome do jogo com uma letra de cada cor, levemente dançantes
function logo(frase) {
  const cores = ['#ff6f5e', '#ffb21f', '#38b06a', '#2f9fdc', '#a068d8', '#ff7fae'];
  let n = 0;
  const linha = (texto, classe) => el('span', { class: `logo-linha ${classe}`, 'aria-hidden': 'true' }, [...texto].map(l => (l === ' ' ? ' ' : el('b', { texto: l, estilo: { color: cores[n % cores.length], '--g': `${[-5, 3, -2, 5, -4, 2][n++ % 6]}deg`, animationDelay: `${n * 0.09}s` } }))));
  return el('h1', { class: 'logo-jogo', 'aria-label': 'A Ilha Encantada' }, [linha('A Ilha', 'l1'), linha('Encantada', 'l2'), el('small', { texto: frase })]);
}

// Explorador animado: respira e acena de vez em quando
function bonecoVivo(aparencia, l = 150, a = 170) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), c = el('canvas', { 'aria-hidden': 'true' });
  c.width = l * dpr; c.height = a * dpr;
  const x = c.getContext('2d'), e = a / 100, inicio = performance.now() - Math.random() * 2500;
  let ultimo = 0;
  const pintar = agora => {
    if (agora - ultimo > 40) {
      ultimo = agora;
      const t = (agora - inicio) / 1000, ciclo = t % 4.2, acena = ciclo < 1.8 && !document.body.classList.contains('reduzir-movimento');
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, l, a); x.translate(l / 2, a - 12);
      x.fillStyle = 'rgba(24,72,52,.22)'; x.beginPath(); x.ellipse(2, 0, 20 * e, 6 * e, 0, 0, 7); x.fill();
      x.scale(e, e);
      desenharPersonagem(x, { ...aparencia, mochila: '#d9784a' }, { vista: 'frente', t, acao: acena ? 'acenar' : null, progressoAcao: ciclo / 1.8, piscar: t % 3.1 < 0.12 });
    }
    if (c.isConnected || agora - inicio < 4000) requestAnimationFrame(pintar);
  };
  pintar(performance.now());
  return c;
}

export function mostrarInicio(app, aoEscolher) {
  const tela = $('tela-inicio');
  tela.hidden = false;
  const est = estado.obter();
  const cartoes = est.perfis.map(p => el('button', { class: 'perfil-cartao', onclick: () => { audio.efeito('pop'); aoEscolher(p); } }, [bonecoVivo(p.aparencia), el('span', { texto: p.apelido })]));
  const novo = el('button', { class: 'perfil-cartao novo', 'aria-label': 'Novo explorador (para adultos)', onclick: () => abrirComPortao(app, () => editorPerfil(app, null, () => mostrarInicio(app, aoEscolher), () => mostrarInicio(app, aoEscolher))) }, [icone('i-novo'), el('span', { texto: 'Novo' })]);
  tela.replaceChildren(ceuEMar({ ilha: true, barco: barcoCanvas() }), el('div', { class: 'inicio' }, [
    logo('Quem vai explorar hoje?'),
    el('div', { class: 'perfis' }, [...cartoes, novo]),
    el('button', { class: 'btn-oficina', onclick: () => abrirComPortao(app, null) }, [icone('i-engrenagem'), 'Oficina dos Responsáveis']),
  ]));
}

function abrirComPortao(app, depois) {
  const camada = $('camada-sobreposta');
  abrirPortaoAdulto(app, { aoLiberar: depois }).then(() => { camada.hidden = true; });
}

// Primeiro uso: boas-vindas ao adulto → criar explorador → revisar textos bíblicos
export function fluxoPrimeiroUso(app, aoTerminar) {
  const tela = $('tela-inicio');
  tela.hidden = false;
  tela.replaceChildren(ceuEMar({ ilha: true, barco: barcoCanvas() }), el('div', { class: 'inicio' }, [
    logo('Uma aventura para aprender e conhecer a Bíblia'),
    el('div', { class: 'painel oficina', estilo: { maxWidth: '620px', margin: '0' } }, [
      el('div', { class: 'oficina-conteudo' }, [
        el('h3', { texto: 'Olá! Antes de começar (para o adulto)' }),
        el('p', { texto: 'Este jogo foi feito para crianças de 4 a 6 anos brincarem acompanhadas. O progresso fica salvo somente neste aparelho; nada é enviado pela internet.' }),
        el('p', { texto: 'Vamos criar o primeiro explorador (só o apelido; não é preciso o nome completo) e, em seguida, você revisa os textos bíblicos deste trecho da ilha.' }),
        el('button', { class: 'btn primario', onclick: () => editorPerfil(app, null, perfil => revisaoInicial(app, () => aoTerminar(perfil)), () => fluxoPrimeiroUso(app, aoTerminar)) }, ['Criar explorador']),
      ]),
    ]),
  ]));
}

function revisaoInicial(app, aoTerminar) {
  const tela = $('tela-inicio');
  const conteudo = el('div', { class: 'oficina-conteudo' });
  painelRevisaoBiblica(app, conteudo, { somenteUsados: true });
  tela.replaceChildren(ceuEMar(), el('div', { class: 'inicio' }, [
    el('div', { class: 'painel oficina', estilo: { maxWidth: '760px', margin: '0', maxHeight: '86vh' } }, [
      el('div', { class: 'painel-topo' }, [el('div', { class: 'titulo', texto: 'Textos bíblicos deste trecho' })]),
      el('div', { class: 'painel-rolavel', estilo: { overflowY: 'auto' } }, [conteudo]),
      el('div', { class: 'oficina-conteudo', estilo: { paddingTop: '6px' } }, [
        el('button', { class: 'btn primario', onclick: () => { estado.obter().revisaoConteudo.primeiraRevisaoFeita = true; estado.salvar(true); aoTerminar(); } }, ['Continuar para o jogo']),
        el('p', { class: 'nota', texto: 'Textos não aprovados não aparecem para a criança; a explicação da história continua disponível. Você pode mudar isso depois na Oficina dos Responsáveis.' }),
      ]),
    ]),
  ]));
}

// Editor de explorador: apelido, idade inicial e aparência (com prévia animada)
export function editorPerfil(app, perfil, aoSalvar, aoCancelar) {
  const tela = $('tela-inicio');
  tela.hidden = false;
  const ap = { ...(perfil ? perfil.aparencia : estado.APARENCIA_PADRAO) };
  let idade = perfil ? perfil.idadeInicial : 5;
  const apelido = el('input', { type: 'text', maxlength: 20, value: perfil ? perfil.apelido : '', placeholder: 'Ex.: Bia, Davi, Tetê', 'aria-label': 'Apelido' });
  const previa = el('canvas', { width: 300, height: 330 });
  let vista = 0, animacao = null;
  const desenharPrevia = () => {
    const c = previa.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 300, 330);
    c.translate(150, 300);
    c.fillStyle = 'rgba(40,52,36,.2)'; c.beginPath(); c.ellipse(4, 0, 50, 15, 0, 0, Math.PI * 2); c.fill();
    c.scale(3.2, 3.2);
    const vistas = [['frente', false], ['lado', false], ['costas', false], ['lado', true]];
    const [v, esp] = vistas[Math.floor(vista) % 4];
    desenharPersonagem(c, { ...ap, mochila: '#d9784a' }, { vista: v, espelhar: esp, t: performance.now() / 1000, andando: 0 });
  };
  const laco = () => { vista += 0.008; desenharPrevia(); animacao = requestAnimationFrame(laco); };
  const parar = () => cancelAnimationFrame(animacao);

  const grupo = (titulo, itens, chave, tipo) => {
    const caixa = el('div', { class: 'aparencia-opcoes' });
    const atualizar = () => caixa.querySelectorAll('button').forEach(b => b.classList.toggle('ativa', String(ap[chave]) === b.dataset.valor));
    for (const [valor, rotulo] of itens) {
      const b = tipo === 'cor'
        ? el('button', { class: 'amostra', 'data-valor': valor, 'aria-label': rotulo, estilo: { background: rotulo } })
        : el('button', { class: 'amostra-texto', 'data-valor': valor, texto: rotulo });
      if (tipo === 'cor') b.setAttribute('aria-label', `${titulo} ${Number(valor) + 1}`);
      b.addEventListener('click', () => { ap[chave] = tipo === 'cor' ? Number(valor) : valor; atualizar(); });
      caixa.append(b);
    }
    atualizar();
    return el('div', {}, [el('h3', { texto: titulo }), caixa]);
  };
  const idades = el('div', { class: 'aparencia-opcoes' }, [4, 5, 6].map(i => el('button', { class: `amostra-texto ${i === idade ? 'ativa' : ''}`, texto: `${i} anos`, 'data-valor': i, onclick: ev => { idade = i; idades.querySelectorAll('button').forEach(b => b.classList.toggle('ativa', b === ev.currentTarget)); } })));
  const erro = el('p', { class: 'aviso', hidden: true });

  const salvar = () => {
    const nome = apelido.value.trim();
    if (!nome) { erro.textContent = 'Escreva um apelido.'; erro.hidden = false; return; }
    parar();
    let resultado;
    if (perfil) {
      perfil.apelido = nome.slice(0, 20);
      perfil.aparencia = { ...ap };
      if (perfil.idadeInicial !== idade) { perfil.idadeInicial = idade; perfil.ajustes = { ...perfil.ajustes, ...estado.ajustesPorIdade(idade), reduzirMovimento: perfil.ajustes.reduzirMovimento }; }
      estado.salvar(true);
      resultado = perfil;
    } else {
      resultado = estado.criarPerfil({ apelido: nome, idadeInicial: idade, aparencia: { ...ap } });
    }
    aoSalvar(resultado);
  };

  tela.replaceChildren(ceuEMar(), el('div', { class: 'inicio' }, [
    el('div', { class: 'painel oficina', estilo: { maxWidth: '900px', width: '100%', margin: '0' } }, [
      el('div', { class: 'painel-topo' }, [
        el('button', { class: 'btn-redondo btn-topo fechar', 'aria-label': 'Cancelar', onclick: () => { parar(); aoCancelar(); } }, [icone('i-fechar')]),
        el('div', { class: 'titulo', texto: perfil ? 'Editar explorador' : 'Novo explorador' }),
      ]),
      el('div', { class: 'oficina-conteudo painel-rolavel', estilo: { maxHeight: '78vh' } }, [
        el('div', { class: 'previa-avatar' }, [previa, el('div', { estilo: { flex: '1', minWidth: '220px' } }, [
          el('div', { class: 'campo' }, [el('label', { texto: 'Apelido' }), apelido]),
          el('p', { class: 'nota', texto: 'Use apenas um apelido. Ele fica só neste aparelho.' }),
          el('h3', { texto: 'Idade (ponto de partida)' }), idades,
          el('p', { class: 'nota', texto: 'A idade só sugere o nível inicial; você pode ajustar números e leitura separadamente na Oficina.' }),
        ])]),
        grupo('Pele', PELES.map((c, i) => [i, c]), 'pele', 'cor'),
        grupo('Cabelo', Object.entries(ESTILOS_CABELO), 'cabelo', 'texto'),
        grupo('Cor do cabelo', CABELOS.map((c, i) => [i, c]), 'corCabelo', 'cor'),
        grupo('Roupa', Object.entries(ESTILOS_ROUPA), 'roupa', 'texto'),
        grupo('Cor da roupa', ROUPAS.map((c, i) => [i, c]), 'corRoupa', 'cor'),
        grupo('Cor da bermuda/calça', CALCAS.map((c, i) => [i, c]), 'corCalca', 'cor'),
        grupo('Acessório', Object.entries(ACESSORIOS), 'acessorio', 'texto'),
        erro,
        el('div', { class: 'campo' }, [el('button', { class: 'btn primario', onclick: salvar }, ['Salvar']), el('button', { class: 'btn', onclick: () => { parar(); aoCancelar(); } }, ['Cancelar'])]),
      ]),
    ]),
  ]));
  laco();
  audio.desbloquear();
}
