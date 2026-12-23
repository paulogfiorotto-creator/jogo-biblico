// Ponto de entrada: carrega conteúdo, prepara a ilha e liga telas, controles e salvamento.
import './compatibilidade.js';
import * as estado from './estado.js';
import * as audio from './audio.js';
import { Cena, qualidade } from './cena.js';
import { BRINCADEIRAS } from './brincadeiras.js';
import { criarEntrada } from './entrada.js';
import { ExecutorMissao } from './atividades/motor.js';
import { LeitorHistoria } from './historia.js';
import { instalarSimbolos, retratoAmigo } from './arte/ilustracoes.js';
import { ceuEMar, barcoCanvas } from './arte/cenario-inicio.js';
import { PERSONAGENS } from './arte/personagem.js';
import { el, icone, esperar } from './util.js';
import { mostrarInicio, fluxoPrimeiroUso } from './telas.js';
import { abrirMochila } from './mochila.js';
import { abrirPortaoAdulto } from './oficina.js';
import { Minimapa } from './minimapa.js';

const VERSAO_APP = '0.5.0';
const $ = id => document.getElementById(id);

const app = {
  versao: VERSAO_APP,
  conteudo: null,
  cena: null,
  entrada: null,
  perfil: null,
  emSobreposicao: false,
  falasSistema: null,
  ultimaSaudacao: {},
  regioesSessao: new Set(),
  ilhaAtual: 'pomar',
  mapas: {},
  atividades: {},
  ILHAS: [
    { id: 'pomar', nome: 'Ilha do Pomar' }, { id: 'escola', nome: 'Ilha da Escola' }, { id: 'horizontes', nome: 'Ilha dos Horizontes' },
    { id: 'descobertas', nome: 'Ilha das Descobertas' }, { id: 'artes', nome: 'Ilha das Artes' },
  ],
};
window.ilha = app; // ajuda a depurar e a testar

async function carregarJSON(caminho) {
  const r = await fetch(caminho, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`Falha ao carregar ${caminho}`);
  return r.json();
}

function progresso(fracao) {
  const barra = document.querySelector('#carregando .barra-carga i');
  if (barra) barra.style.transform = `scaleX(${fracao.toFixed(3)})`;
}

async function iniciar() {
  estado.carregar();
  instalarSimbolos();
  registrarServiceWorker();
  try { await Promise.all([document.fonts.load('700 20px Andika'), document.fonts.load('600 20px Fredoka')]); } catch { /* segue com fonte do sistema */ }
  const [mapa, pacote, historias, acervo, falas, estacoes] = await Promise.all([
    carregarJSON('./conteudo/mapa-pomar.json'),
    carregarJSON('./conteudo/missoes-pomar.json'),
    carregarJSON('./conteudo/historias.json'),
    carregarJSON('./conteudo/biblia-acervo.json'),
    carregarJSON('./conteudo/falas-sistema.json'),
    carregarJSON('./conteudo/estacoes.json'),
  ]);
  pacote.acervo = acervo;
  pacote.historias = historias.historias;   // para o rodízio de histórias nas estações
  app.mapas.pomar = mapa;
  app.conteudo = { mapa, pacote, historias: historias.historias, acervo, estacoes: estacoes.estacoes };
  app.falasSistema = falas.falas;
  const prefs = estado.obter().preferencias;
  audio.configurar(prefs, { legenda: mostrarLegenda });
  await audio.carregarNarrador(prefs.narrador);

  await mapaDe('mar');   // o minimapa mostra todas as ilhas desde o início
  app.cena = new Cena($('canvas-mundo'), mapa);
  $('tela-mundo').hidden = false;           // o canvas precisa de tamanho para preparar
  app.cena.redimensionar();
  await app.cena.preparar(progresso);
  $('tela-mundo').hidden = true;
  ligarMundo();
  $('carregando').style.opacity = '0';
  setTimeout(() => $('carregando').remove(), 500);
  if (window.__testeSemVoz) window.__app = Object.assign(app, { estado, entrarNoMundo, interagir, abrirHistoria, brincar, irParaAtividade });   // só nos testes automáticos
  window.__pronto = true;
  irParaInicio();
}

function irParaInicio() {
  pararLaco();
  $('tela-mundo').hidden = true;
  const est = estado.obter();
  if (!est.perfis.length) {
    fluxoPrimeiroUso(app, perfil => entrarNoMundo(perfil));
  } else {
    mostrarInicio(app, perfil => entrarNoMundo(perfil));
  }
}

// ---------------------------------------------------------------------------
// Mundo

function ligarMundo() {
  app.entrada = criarEntrada({
    canvas: $('canvas-mundo'),
    joystickEl: $('joystick'),
    aoTocar: (x, y) => tocarNoMundo(x, y),
    aoPinca: fator => app.cena.ajustarZoom(fator),
  });
  $('btn-zoom-mais').addEventListener('click', () => app.cena.ajustarZoom(1.18));
  $('btn-zoom-menos').addEventListener('click', () => app.cena.ajustarZoom(1 / 1.18));
  $('btn-ouvir').addEventListener('click', () => { if (audio.estaFalando()) audio.parar(); else audio.repetirUltima(); });
  audio.aoMudarFala(f => {
    $('btn-ouvir').querySelector('use').setAttribute('href', f ? '#i-parar' : '#i-ouvir');
    if (!f) setTimeout(() => { if (!audio.estaFalando()) $('balao-fala').hidden = true; }, 1600);
  });
  $('btn-mochila').addEventListener('click', () => {
    audio.efeito('toque');
    abrirSobreposicao(() => abrirMochila(app));
  });
  $('btn-acao').addEventListener('click', () => {
    if (app.cena.brincadeiras.ocupado()) { app.cena.brincadeiras.puxar(); return; }
    if (app.cena.poiProximo) interagir(app.cena.poiProximo);
  });
  ligarBotaoAdulto();
  ligarCena(app.cena);
  app.minimapa = new Minimapa($('hud'), app.mapas.mar);
  window.addEventListener('resize', () => app.cena.redimensionar());
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvarPosicao(true); });
  window.addEventListener('pagehide', () => salvarPosicao(true));
}

function ligarCena(cena) {
  cena.on('proximidade', poi => aoAproximar(poi));
  cena.on('regiao', regiao => aoEntrarRegiao(regiao));
  cena.on('chegadaConcluida', () => aoTerminarChegada());
  cena.on('somBarco', () => audio.efeito('barco'));
  cena.on('brincadeira', (tipo, valor, atual) => { if (app.cena === cena) aoBrincar(tipo, valor, atual); });
  cena.on('morador', m => {
    if (app.emSobreposicao || audio.estaFalando() || app.cena !== cena || cena.brincadeiras.ocupado()) return;
    falarNoBalao(m.fala, m.nome, m.ap);
  });
}

// ---------- Ilhas e mar ----------
async function mapaDe(id) {
  if (!app.mapas[id]) app.mapas[id] = await carregarJSON(`./conteudo/mapa-${id}.json`);
  return app.mapas[id];
}
async function atividadesDaIlha(id) {
  const materias = Object.values(app.conteudo.estacoes).filter(e => e.ilha === id).map(e => e.materia);
  await Promise.all(materias.filter(m => !app.atividades[m]).map(async m => { app.atividades[m] = (await carregarJSON(`./conteudo/atividades/${m}.json`)).atividades; }));
}

/** Troca a cena: de uma ilha para o mar (de barco) ou do mar para uma ilha. */
async function trocarIlha(destino, { chegarDe = null, retomar = false, semSalvar = false } = {}) {
  const de = app.ilhaAtual;
  if (!semSalvar) salvarPosicao(true);
  pararLaco();
  app.entrada.ativar(false);
  audio.parar();
  $('btn-acao').hidden = true;
  $('rotulos-mundo').querySelectorAll('.rotulo-lugar').forEach(r => r.remove());
  app.rotuloAtual = null;
  const nomeIlha = (app.ILHAS.find(i => i.id === destino) || {}).nome;
  const cortina = el('div', { class: 'cortina-viagem' }, [ceuEMar({ barco: barcoCanvas(app.perfil.aparencia, destino === 'mar' ? 'remar' : 'acenar') }), el('p', { texto: destino === 'mar' ? 'Vamos navegar!' : `Chegando à ${nomeIlha}…` })]);
  document.body.append(cortina);
  await esperar(30);
  cortina.classList.add('visivel');
  audio.efeito('barco');
  const [mapa] = await Promise.all([mapaDe(destino), destino !== 'mar' && destino !== 'pomar' ? atividadesDaIlha(destino) : null, esperar(450)]);
  // narração: um pacote por matéria da ilha (baixado quando a criança chega)
  if (destino !== 'mar') for (const e of Object.values(app.conteudo.estacoes)) if (e.ilha === destino) audio.prepararPacote(e.materia);
  const cena = new Cena($('canvas-mundo'), mapa);
  cena.redimensionar();
  await cena.preparar(() => {});
  cena.definirAparencia(app.perfil.aparencia);
  ligarCena(cena);
  app.cena = cena;
  app.ilhaAtual = destino;
  app.regioesSessao = new Set();
  const pr = app.perfil.progresso;
  pr.ilha = destino;
  pr.ilhasVisitadas = [...new Set([...(pr.ilhasVisitadas || ['pomar']), ...(destino === 'mar' ? [] : [destino])])];
  if (app.minimapa) app.minimapa.definirVisitadas(pr.ilhasVisitadas);
  aplicarAjustesPerfil();
  atualizarEstadoMundo();
  if (destino === 'mar') {
    const porto = mapa.pontos.find(p => p.ilha === (chegarDe || de)) || mapa.pontos[0];
    const salvo = retomar && pr.posicoes.mar;
    cena.posicionarJogador(salvo ? salvo.x : porto.x, salvo ? salvo.y : porto.y + 70, 'frente');
  } else if (retomar && pr.posicoes[destino]) {
    cena.posicionarJogador(pr.posicoes[destino].x, pr.posicoes[destino].y, 'frente');
  } else {
    cena.posicionarJogador(mapa.inicio.x, mapa.inicio.y, 'costas');
  }
  estado.salvar(true);
  iniciarLaco();
  cortina.classList.remove('visivel');
  setTimeout(() => cortina.remove(), 420);
  app.entrada.ativar(true);
  if (destino === 'mar') {
    await esperar(300);
    falarSistema(pr.marVisto ? 'marDeNovo' : 'marPrimeiraVez');
    pr.marVisto = true;
  } else if (!retomar) {
    await esperar(300);
    falarSistema(`regiao.ilha-${destino}`);
    app.regioesSessao.add(`ilha-${destino}`);
  }
  orientar(false);
}
app.trocarIlha = trocarIlha;

function aplicarAjustesPerfil() {
  const p = app.perfil;
  app.entrada.configurar({ modo: p.ajustes.controle, lado: p.ajustes.ladoJoystick });
  const ladoAcao = p.ajustes.controle === 'joystick' && p.ajustes.ladoJoystick === 'direita' ? 'esquerda' : 'direita';
  $('btn-acao').className = `btn-acao ${ladoAcao}`;
  $('zoom').classList.toggle('lado-esquerdo', ladoAcao === 'esquerda' && p.ajustes.controle === 'joystick');
  const reduzir = !!p.ajustes.reduzirMovimento || matchMedia('(prefers-reduced-motion: reduce)').matches;
  app.cena.reduzirMovimento = reduzir;
  document.body.classList.toggle('reduzir-movimento', reduzir);
}

async function entrarNoMundo(perfil) {
  app.perfil = estado.ativarPerfil(perfil.id);
  await audio.desbloquear();
  const prefs = estado.obter().preferencias;
  if (audio.narradorAtual() !== prefs.narrador) await audio.carregarNarrador(prefs.narrador);
  // Na primeira visita o pacote de vozes (≈4 MB) ainda pode estar chegando
  const aviso = el('div', { class: 'faixa-regiao', texto: 'Preparando as vozes…' });
  const mostrarAviso = setTimeout(() => $('tela-inicio').append(aviso), 300);
  await audio.aguardarPacotes();
  clearTimeout(mostrarAviso); aviso.remove();
  audio.prepararPacote('historias'); audio.prepararPacote('historias2');   // histórias novas e frases gerais (Entrega 4), em segundo plano
  $('tela-inicio').hidden = true;
  $('tela-mundo').hidden = false;
  if (app.minimapa) app.minimapa.definirVisitadas(app.perfil.progresso.ilhasVisitadas);
  // Volta para a ilha (ou o mar) onde a criança estava
  const ilhaSalva = app.perfil.progresso.ilha || 'pomar';
  if (ilhaSalva !== app.ilhaAtual || (app.cena.mapa.id !== 'trecho-pomar' && ilhaSalva === 'pomar')) {
    if (ilhaSalva === 'pomar') {
      const cenaPomar = new Cena($('canvas-mundo'), app.mapas.pomar);
      cenaPomar.redimensionar(); await cenaPomar.preparar(() => {}); ligarCena(cenaPomar); app.cena = cenaPomar; app.ilhaAtual = 'pomar';
    } else {
      app.cena.definirAparencia(app.perfil.aparencia);
      if (prefs.musicaLigada) audio.iniciarMusica();
      await trocarIlha(ilhaSalva, { retomar: true, semSalvar: true });
      return;
    }
  }
  const cena = app.cena;
  cena.redimensionar();
  cena.definirAparencia(app.perfil.aparencia);
  aplicarAjustesPerfil();
  atualizarEstadoMundo();
  if (prefs.musicaLigada) audio.iniciarMusica();
  iniciarLaco();
  const pr = app.perfil.progresso;
  if (!pr.introVista) {
    app.entrada.ativar(false);
    cena.iniciarChegada();
    await esperar(600);
    falarSistema('chegada');
  } else {
    const pos = (pr.posicoes && pr.posicoes.pomar) || pr.posicao || app.conteudo.mapa.inicio;
    cena.posicionarJogador(pos.x, pos.y, 'frente');
    app.entrada.ativar(true);
    await esperar(400);
    falarSistema('voltou');
    orientar(false);
  }
}

async function aoTerminarChegada() {
  const pr = app.perfil.progresso;
  pr.introVista = true;
  estado.adicionarAoCaderno(app.perfil, 'ilha');
  estado.salvar(true);
  app.entrada.ativar(true);
  await demonstrarControle();
  orientar(true);
}

// Demonstração curta do controle (mecânica nova): mão animada + fala
async function demonstrarControle() {
  const joystick = app.perfil.ajustes.controle === 'joystick';
  const texto = joystick ? app.falasSistema.tutorialJoystick : app.falasSistema.tutorialTocar;
  const mao = el('div', { class: 'mao-demo', 'aria-hidden': 'true' });
  mao.innerHTML = '<svg viewBox="0 0 48 48"><use href="#i-mao"/></svg>';
  document.body.append(mao);
  let alvo;
  if (joystick) { const r = $('joystick').getBoundingClientRect(); alvo = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  else { const p = app.cena.paraTela(app.cena.jogador.x, app.cena.jogador.y - 140); alvo = p; }
  mao.style.left = '0px'; mao.style.top = '0px';
  mao.style.transform = `translate(${alvo.x - 18}px, ${alvo.y + 40}px)`;
  const fala = audio.falar(texto);
  await esperar(80);
  mao.style.transform = `translate(${alvo.x - 18}px, ${alvo.y - 6}px)`;
  await esperar(800);
  mao.classList.add('toque');
  if (joystick) {
    await esperar(300);
    mao.style.transform = `translate(${alvo.x - 18}px, ${alvo.y - 56}px)`;
    $('joystick').querySelector('.joystick-pino').style.transform = 'translate(0, -46px)';
    await esperar(900);
    $('joystick').querySelector('.joystick-pino').style.transform = '';
  }
  await esperar(500);
  mao.style.opacity = '0';
  await fala;
  mao.remove();
}

function atualizarEstadoMundo() {
  const p = app.perfil, pr = p.progresso, est = app.cena.estadoMundo;
  if (app.ilhaAtual !== 'pomar') {
    est.partilhaFeita = true;   // crianças brincando na praça
    est.pendencias = {};
    for (const poi of app.cena.mapa.pontos) {
      if (!poi.estacao) continue;
      const nivel = p.ajustes.dificuldade[poi.estacao] || 1;
      const prog = pr.estacoes[`${poi.estacao}:${nivel}`];
      est.pendencias[poi.id] = prog && prog.gruposFeitos.length >= estado.GRUPOS_POR_NIVEL ? 'feito' : 'pendente';
    }
    return;
  }
  const concluida = id => !!(pr.missoes[id] && (pr.missoes[id].vezesConcluida || 0) > 0);
  est.partilhaFeita = concluida('pomar.cesta');
  est.placasFeitas = concluida('pomar.placas');
  est.pendencias = {
    'dona-amora': concluida('pomar.cesta') ? 'feito' : 'pendente',
    'seu-lino': concluida('pomar.placas') ? 'feito' : 'pendente',
    'banco-historias': pr.historias['historia.jo6'] ? 'feito' : 'pendente',
  };
}

// Próximo objetivo sugerido (seta amarela + fala), sem obrigar a seguir a ordem
function proximoObjetivo() {
  const pend = app.cena.estadoMundo.pendencias;
  const ordem = [['dona-amora', 'irDonaAmora'], ['seu-lino', 'irSeuLino'], ['banco-historias', 'irHistoria']];
  if (app.ilhaAtual !== 'pomar') {
    // Nas outras ilhas e no mar, a seta aponta para a matéria mais atrasada (sem fala nova)
    const m = estado.materiaMaisAtrasada(app.perfil, ilhaDaMateria, app.ilhaAtual);
    const ilha = ilhaDaMateria(m), pts = app.cena.mapa.pontos;
    const poi = app.ilhaAtual === ilha ? pts.find(p => p.estacao === m)
      : app.ilhaAtual === 'mar' ? pts.find(p => p.tipo === 'porto' && p.ilha === ilha)
      : pts.find(p => p.tipo === 'barco');
    return poi ? { poi, fala: 'explorar' } : null;
  }
  for (const [id, fala] of ordem) if (pend[id] === 'pendente') return { poi: app.conteudo.mapa.pontos.find(p => p.id === id), fala };
  // Tudo feito no pomar: o barco leva às outras ilhas
  return { poi: app.conteudo.mapa.pontos.find(p => p.id === 'barco'), fala: 'irBarco' };
}

function orientar(falar = true) {
  const alvo = proximoObjetivo();
  app.cena.dica = alvo ? { x: alvo.poi.x, y: alvo.poi.y } : null;
  app.dicaFala = alvo ? alvo.fala : 'explorar';
  if (falar) falarSistema(app.dicaFala);
}

function falarSistema(chave) {
  const texto = app.falasSistema[chave];
  if (!texto) return Promise.resolve();
  return audio.falar(texto);
}

const retratos = new Map();
function falarNoBalao(texto, quem, aparencia = null) {
  const b = $('balao-fala');
  const ap = aparencia || (Object.values(PERSONAGENS).find(p => p.nome === quem) || {}).aparencia;
  if (ap && !retratos.has(quem)) retratos.set(quem, retratoAmigo(ap, 68));
  b.replaceChildren(ap ? el('span', { class: 'balao-rosto', 'aria-hidden': 'true' }, [retratos.get(quem)]) : '', el('span', { class: 'balao-texto' }, [quem ? el('span', { class: 'quem', texto: quem }) : null, texto].filter(Boolean)));
  b.hidden = false;
  return audio.falar(texto, { quem });
}

function mostrarLegenda(texto) {
  const l = $('legenda');
  if (!texto) { l.hidden = true; return; }
  l.textContent = texto; l.hidden = false;
}

// ---------- Proximidade, rótulos e botão de ação ----------
function tituloDoPonto(poi) {
  if (poi.missao) return app.conteudo.pacote.missoes.find(m => m.id === poi.missao).titulo;
  if (poi.estacao) {
    const e = app.conteudo.estacoes[poi.estacao];
    const nivel = app.perfil.ajustes.dificuldade[poi.estacao] || 1;
    const prog = estado.progressoEstacao(app.perfil, poi.estacao, nivel);
    return `${e.nome} · grupo ${prog.grupo} de ${estado.GRUPOS_POR_NIVEL}`;
  }
  return poi.titulo;
}

function aoAproximar(poi) {
  const rotulos = $('rotulos-mundo');
  rotulos.querySelectorAll('.rotulo-lugar').forEach(r => r.remove());
  const botao = $('btn-acao');
  if (!poi) { botao.hidden = true; app.rotuloAtual = null; return; }
  const brinca = poi.tipo === 'brincar';
  const icn = poi.selo === 'biblia' ? 'i-livro' : brinca ? 'i-brincar' : 'i-ilha';
  const rotulo = el('div', { class: `rotulo-lugar ${poi.selo}` }, [icone(icn), tituloDoPonto(poi)]);
  rotulos.append(rotulo);
  app.rotuloAtual = { no: rotulo, poi };
  let textoBotao = 'Olhar';
  if (brinca) textoBotao = BRINCADEIRAS[poi.brincadeira].botao;
  else if (poi.missao) textoBotao = app.conteudo.pacote.missoes.find(m => m.id === poi.missao).botao;
  else if (poi.estacao) textoBotao = 'Brincar';
  else if (poi.tipo === 'barco') textoBotao = 'Navegar';
  else if (poi.tipo === 'porto') textoBotao = 'Desembarcar';
  else if (poi.tipo === 'historia') textoBotao = 'Ouvir a história';
  else if (poi.tipo === 'animal') textoBotao = 'Olhar o pato';
  definirBotaoAcao(textoBotao, brinca ? 'i-brincar' : poi.selo === 'biblia' ? 'i-livro' : poi.tipo === 'npc' ? 'i-estrela' : ['barco', 'porto'].includes(poi.tipo) ? 'i-barco' : 'i-ilha', brinca ? 'brincar' : poi.selo === 'biblia' ? 'biblia' : '');
  botao.hidden = false;
  // Saudação curta do morador (não repete se voltou há pouco)
  const agora = Date.now();
  if (poi.tipo === 'npc' && (!app.ultimaSaudacao[poi.id] || agora - app.ultimaSaudacao[poi.id] > 25000)) {
    app.ultimaSaudacao[poi.id] = agora;
    app.cena.acaoNpc(poi.id, 'interagir', 0.9);
    if (poi.estacao) {
      falarNoBalao(app.conteudo.estacoes[poi.estacao].convite, PERSONAGENS[poi.personagem].nome);
    } else {
      const missao = app.conteudo.pacote.missoes.find(m => m.id === poi.missao);
      const feita = app.cena.estadoMundo.pendencias[poi.id] === 'feito';
      falarNoBalao(feita ? missao['convite-repetir'] : missao.convite, PERSONAGENS[poi.personagem].nome);
    }
  }
  // Convite para brincar (uma vez por tipo em cada visita)
  if (brinca && !audio.estaFalando() && !app.viagemPara && estado.brincadeirasRestantes(app.perfil) && !app.convitesBrincar.has(poi.brincadeira)) {
    app.convitesBrincar.add(poi.brincadeira); falarSistema(`brincar.${poi.brincadeira}`);
  }
  if (poi.tipo === 'porto' && !audio.estaFalando()) audio.falar(app.falasSistema[`porto.${poi.ilha}`] || '', { guardar: false });
  // Tocar para andar: ao chegar ao destino escolhido, abre direto a atividade
  if (app.interagirAoChegar === poi.id) { app.interagirAoChegar = null; interagir(poi); }
}

// Botão grande do mundo: texto, desenho e cor. Nas brincadeiras mostra quantas ainda restam.
function definirBotaoAcao(texto, simbolo, tipo = '') {
  const b = $('btn-acao');
  b.querySelector('.btn-acao-texto').textContent = texto;
  b.querySelector('.btn-acao-icone').replaceChildren(icone(simbolo));
  b.dataset.tipo = tipo;
  const antigas = b.querySelector('.btn-acao-restam'); if (antigas) antigas.remove();
  if (tipo === 'brincar') {
    const n = estado.brincadeirasRestantes(app.perfil);
    b.append(el('span', { class: 'btn-acao-restam', 'aria-label': `Restam ${n} brincadeiras` }, Array.from({ length: estado.LIMITE_BRINCADEIRAS }, (_, i) => el('i', { class: i < n ? 'cheia' : '' }))));
  }
}

// ---------- Brincadeiras do boneco ----------
// Até 3, somando todas; depois disso o jogo leva a criança a uma atividade. Fazer uma atividade renova.
app.convitesBrincar = new Set();

async function brincar(poi) {
  if (app.cena.brincadeiras.ocupado() || app.viagemPara) return;
  if (!estado.brincadeirasRestantes(app.perfil)) { app.entrada.ativar(false); await falarSistema('brincar.bloqueado'); irParaAtividade(); return; }
  audio.parar();
  app.convitesBrincar.add(poi.brincadeira);
  app.entrada.ativar(false);
  $('btn-acao').hidden = true;
  $('rotulos-mundo').classList.add('escondido');
  if (app.cena.brincadeiras.colhidas >= 3) app.cena.brincadeiras.renovar();
  app.cena.brincadeiras.comecar(poi, poi.brincadeira === 'pescar' ? { pega: estado.proximaPesca(app.perfil) } : {});
}

function aoBrincar(tipo, valor, atual) {
  if (tipo === 'som') return audio.efeito(valor);
  if (tipo === 'comecou' && app.falasSistema[`brincar.${atual.tipo}.ok`]) return setTimeout(() => { if (!audio.estaFalando()) falarSistema(`brincar.${atual.tipo}.ok`); }, 750);
  if (tipo === 'contar') return falarSistema(`brincar.amoras.${Math.min(3, valor)}`);
  if (tipo === 'esperando') return falarSistema('brincar.pescar.esperar');
  if (tipo === 'fisgou') { definirBotaoAcao('Puxar!', 'i-peixe', 'puxar'); $('btn-acao').hidden = false; audio.parar(); return falarSistema('brincar.pescar.fisgou'); }
  if (tipo === 'pegou' || tipo === 'escapou') {
    $('btn-acao').hidden = true; audio.parar();
    if (tipo === 'pegou') setTimeout(() => audio.efeito('acerto'), 650);
    return setTimeout(() => falarSistema(`brincar.pescar.${tipo}`), 700);
  }
  if (tipo === 'fim') return terminarBrincadeira();
}

async function terminarBrincadeira() {
  const restam = estado.registrarBrincadeira(app.perfil), cena = app.cena;
  $('rotulos-mundo').classList.remove('escondido');
  cena.poiProximo = null;                      // reavalia a proximidade e mostra o botão de novo
  if (restam) { app.entrada.ativar(true); return; }
  // Acabaram as 3: fala e vai para a atividade (o controle volta quando ela abre)
  $('btn-acao').hidden = true;
  app.viagemPara = 'fim-da-brincadeira';
  await audio.esperarSilencio();
  await falarSistema('brincar.fim');
  if (app.cena !== cena || app.viagemPara !== 'fim-da-brincadeira') return;
  app.viagemPara = null;
  irParaAtividade();
}

/** Leva até a próxima atividade: a missão pendente do Pomar ou a matéria mais atrasada. */
function irParaAtividade() {
  if (app.ilhaAtual === 'pomar') {
    const pend = app.cena.estadoMundo.pendencias;
    const poi = app.cena.mapa.pontos.find(p => p.missao && pend[p.id] === 'pendente');
    if (poi) { levarAtePonto(poi); return; }
  }
  levarAteMateria(estado.materiaMaisAtrasada(app.perfil, ilhaDaMateria, app.ilhaAtual));
}

function tocarNoMundo(x, y) {
  if (app.emSobreposicao) return;
  const cena = app.cena;
  // Durante a pescaria, tocar em qualquer lugar também puxa a vara
  if (cena.brincadeiras.ocupado()) { cena.brincadeiras.puxar(); return; }
  const alvo = cena.interpretarToque(x, y);
  if (alvo.tipo === 'poi') {
    if (cena.poiProximo === alvo.poi) { interagir(alvo.poi); return; }
    if (alvo.poi.tipo === 'brincar') {
      const p = alvo.poi, lado = cena.jogador.x < p.x ? -1 : 1, longe = p.brincadeira === 'pescar' ? 96 : p.brincadeira === 'balanco' ? 0 : 54;
      app.interagirAoChegar = p.id;
      cena.andarAte(p.x + lado * longe, p.y + (p.brincadeira === 'balanco' ? 30 : 4), () => { if (app.interagirAoChegar === p.id && cena.poiProximo === p) { app.interagirAoChegar = null; interagir(p); } });
      audio.efeito('toque');
      return;
    }
    const destinoY = alvo.poi.tipo === 'animal' ? alvo.poi.y + 150 : alvo.poi.tipo === 'porto' ? alvo.poi.y : alvo.poi.y + 46;
    const destinoX = alvo.poi.tipo === 'animal' ? cena.pato.x - 60 : alvo.poi.x;
    app.interagirAoChegar = alvo.poi.id;
    cena.andarAte(destinoX, destinoY, () => {
      if (cena.poiProximo && cena.poiProximo.id === alvo.poi.id && app.interagirAoChegar) { app.interagirAoChegar = null; interagir(alvo.poi); }
    });
    audio.efeito('toque');
    return;
  }
  if (app.perfil.ajustes.controle === 'tocar') {
    app.interagirAoChegar = null;
    if (cena.andarAte(alvo.x, alvo.y)) audio.efeito('toque');
  }
}

async function interagir(poi) {
  const cena = app.cena;
  if (cena.brincadeiras.ocupado()) return;
  if (poi.tipo === 'brincar') { app.interagirAoChegar = null; brincar(poi); return; }
  cena.pararJogador();
  app.interagirAoChegar = null;
  cena.acaoJogador('interagir', 0.6);
  if (poi.missao) {
    const missao = app.conteudo.pacote.missoes.find(m => m.id === poi.missao);
    abrirSobreposicao(() => abrirMissao(missao));
  } else if (poi.estacao) {
    if (await encaminharSeAdiantada(poi)) return;
    abrirSobreposicao(() => abrirEstacao(poi.estacao));
  } else if (poi.tipo === 'barco') {
    trocarIlha('mar');
  } else if (poi.tipo === 'porto') {
    trocarIlha(poi.ilha);
  } else if (poi.tipo === 'historia') {
    abrirSobreposicao(() => abrirHistoria(poi.historia));
  } else if (poi.tipo === 'animal') {
    falarNoBalao(poi.fala, null);
    if (estado.adicionarAoCaderno(app.perfil, 'pato')) {
      await esperar(3600);
      falarSistema('figurinhaNova');
    }
  } else if (poi.fala) {
    falarNoBalao(poi.fala, null);
  }
}

async function abrirSobreposicao(fn) {
  if (app.emSobreposicao) return;
  app.emSobreposicao = true;
  audio.parar();
  $('balao-fala').hidden = true;
  app.entrada.ativar(false);
  pararLaco();
  salvarPosicao(true);
  const semBrincar = !estado.brincadeirasRestantes(app.perfil);
  try { await fn(); } catch (erro) { console.error(erro); }
  const camada = $('camada-sobreposta');
  camada.hidden = true; camada.replaceChildren();
  app.emSobreposicao = false;
  if (!$('tela-mundo').hidden) {
    app.entrada.ativar(true);
    aplicarAjustesPerfil();
    iniciarLaco();
    // Fez uma atividade depois de gastar as 3 brincadeiras: avisa que pode brincar de novo
    if (semBrincar && estado.brincadeirasRestantes(app.perfil)) {
      app.cena.brincadeiras.renovar(); app.cena.poiProximo = null;
      setTimeout(async () => { await audio.esperarSilencio(); if (!app.emSobreposicao && !app.viagemPara) falarSistema('brincar.renovou'); }, 2600);
    }
  }
}

async function abrirMissao(missao) {
  const executor = new ExecutorMissao({ camada: $('camada-sobreposta'), perfil: app.perfil, pacote: app.conteudo.pacote, reduzir: app.cena.reduzirMovimento });
  let concluiu = false, historia = null;
  await executor.abrir(missao, {
    aoConcluir: () => { concluiu = true; },
    aoAbrirHistoria: id => { historia = id; },
  });
  atualizarEstadoMundo();
  if (historia) { await abrirHistoria(historia); return; }
  if (concluiu) {
    app.cena.celebrar();
    audio.efeito('celebrar');
    orientar(false);
    setTimeout(() => falarSistema(app.dicaFala), 1200);
  }
}

async function abrirEstacao(materia) {
  const estacao = app.conteudo.estacoes[materia];
  await atividadesDaIlha(estacao.ilha);
  const executor = new ExecutorMissao({ camada: $('camada-sobreposta'), perfil: app.perfil, pacote: app.conteudo.pacote, reduzir: app.cena.reduzirMovimento });
  let historia = null, concluiu = false;
  await executor.abrirEstacao(estacao, app.atividades[materia], { aoConcluir: () => { concluiu = true; }, aoAbrirHistoria: id => { historia = id; } });
  atualizarEstadoMundo();
  if (historia && app.conteudo.historias[historia]) { await abrirHistoria(historia); return; }
  if (concluiu) { app.cena.celebrar(); audio.efeito('celebrar'); orientar(false); }
}

async function abrirHistoria(id) {
  const leitor = new LeitorHistoria({ camada: $('camada-sobreposta'), perfil: app.perfil, acervo: app.conteudo.acervo, reduzir: app.cena.reduzirMovimento });
  const r = await leitor.abrir(app.conteudo.historias[id]);
  atualizarEstadoMundo();
  if (r === 'concluida') orientar(false);
}

// ---------- Equilíbrio entre as matérias ----------
// Se a matéria está 2 grupos à frente da mais atrasada, o personagem explica e o jogo
// leva a criança sozinho (andando e, se preciso, de barco) até a matéria mais atrasada.
const ilhaDaMateria = m => (app.conteudo.estacoes[m] || {}).ilha;

async function encaminharSeAdiantada(poi) {
  const { travas } = estado.equilibrio(app.perfil);
  estado.salvar();
  if (!travas[poi.estacao]) return false;
  const destino = estado.materiaMaisAtrasada(app.perfil, ilhaDaMateria, app.ilhaAtual);
  if (!destino || destino === poi.estacao) return false;
  app.entrada.ativar(false);
  const quem = PERSONAGENS[poi.personagem] ? PERSONAGENS[poi.personagem].nome : null;
  app.cena.acaoNpc(poi.id, 'interagir', 0.9);
  await falarNoBalao(app.falasSistema['equilibrio.aviso'], quem);
  await falarNoBalao(app.falasSistema[`equilibrio.ir.${destino}`], quem);
  $('balao-fala').hidden = true;
  levarAteMateria(destino);
  return true;
}

/** Pontos das trilhas (caminhos de terra) entre o jogador e o destino: menor caminho no grafo das trilhas. */
function trilhaAte(cena, x, y) {
  const caminhos = cena.mapa.caminhos || [];
  const nos = [], arestas = [];
  const no = ([px, py]) => {
    let i = nos.findIndex(([qx, qy]) => Math.hypot(qx - px, qy - py) < 30);
    if (i < 0) { nos.push([px, py]); arestas.push([]); i = nos.length - 1; }
    return i;
  };
  for (const c of caminhos) {
    const ids = c.pontos.map(no);
    for (let k = 1; k < ids.length; k++) {
      const [a, b] = [ids[k - 1], ids[k]];
      const d = Math.hypot(nos[a][0] - nos[b][0], nos[a][1] - nos[b][1]);
      arestas[a].push([b, d]); arestas[b].push([a, d]);
    }
  }
  if (nos.length < 2) return [];
  const j = cena.jogador;
  const perto = (px, py) => nos.reduce((m, p, i) => (Math.hypot(p[0] - px, p[1] - py) < Math.hypot(nos[m][0] - px, nos[m][1] - py) ? i : m), 0);
  const ini = perto(j.x, j.y), fim = perto(x, y);
  const dist = nos.map(() => Infinity), ant = nos.map(() => -1), feito = nos.map(() => false);
  dist[ini] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < nos.length; i++) if (!feito[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity || u === fim) break;
    feito[u] = true;
    for (const [v, d] of arestas[u]) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; ant[v] = u; }
  }
  if (dist[fim] === Infinity) return [];
  const rota = [];
  for (let u = fim; u >= 0; u = ant[u]) rota.unshift(nos[u]);
  return rota;
}

// Anda até o ponto pelas trilhas do mapa (sem cortar pelas árvores). Se um morador travar o caminho,
// espera e tenta de novo; se não der, segue a viagem assim mesmo. `viagem` identifica a viagem em curso.
function andarPelasTrilhas(cena, poi, dy, viagem, aoChegar) {
  app.entrada.ativar(false);
  const pontos = [...trilhaAte(cena, poi.x, poi.y + dy), [poi.x, poi.y + dy]];
  let tentativas = 0;
  const proximo = () => {
    if (app.viagemPara !== viagem || app.cena !== cena) return;
    if (!pontos.length) { aoChegar(); return; }
    tentativas = 0;
    tentar();
  };
  const fimDoTrecho = () => { pontos.shift(); proximo(); };
  const tentar = () => {
    if (app.viagemPara !== viagem || app.cena !== cena) return;
    const [x, y] = pontos[0];
    if (tentativas++ >= 5 || !cena.andarAte(x, y, fimDoTrecho)) { fimDoTrecho(); return; }
    vigiar();
  };
  const vigiar = () => setTimeout(() => {
    if (app.viagemPara !== viagem || app.cena !== cena) return;
    const j = cena.jogador;
    if (j.aoChegar !== fimDoTrecho) return;                // trecho concluído
    if (!j.rota) setTimeout(tentar, 400); else vigiar();   // travou: espera e tenta de novo
  }, 600);
  proximo();
}

/** Leva a criança a pé até um ponto da ilha atual e já abre a atividade dele. */
function levarAtePonto(poi) {
  const cena = app.cena, viagem = `ponto:${poi.id}`;
  app.viagemPara = viagem;
  andarPelasTrilhas(cena, poi, 46, viagem, () => {
    if (app.viagemPara !== viagem) return;
    app.viagemPara = null;
    app.entrada.ativar(true);
    if (!app.emSobreposicao) interagir(poi);
  });
}

/** Viagem automática até a estação: anda até o barco, navega até o porto certo e anda até a barraca. */
async function levarAteMateria(materia) {
  app.viagemPara = materia;
  const ilha = ilhaDaMateria(materia);
  const cena = app.cena;
  const andar = (poi, dy, aoChegar) => andarPelasTrilhas(cena, poi, dy, materia, aoChegar);
  if (app.viagemPara !== materia) return;
  if (app.ilhaAtual === ilha) {
    const poi = cena.mapa.pontos.find(p => p.estacao === materia);
    if (!poi) { app.viagemPara = null; app.entrada.ativar(true); return; }
    andar(poi, 46, () => {
      if (app.viagemPara !== materia) return;
      app.viagemPara = null;
      app.entrada.ativar(true);
      if (!app.emSobreposicao) interagir(poi);
    });
    return;
  }
  if (app.ilhaAtual === 'mar') {
    const porto = cena.mapa.pontos.find(p => p.tipo === 'porto' && p.ilha === ilha);
    const seguir = async () => { if (app.viagemPara !== materia) return; await trocarIlha(ilha); levarAteMateria(materia); };
    if (porto) andar(porto, 0, seguir); else seguir();
    return;
  }
  const barco = cena.mapa.pontos.find(p => p.tipo === 'barco');
  const seguir = async () => { if (app.viagemPara !== materia) return; await trocarIlha('mar'); levarAteMateria(materia); };
  if (barco) andar(barco, 46, seguir); else seguir();
}
app.levarAteMateria = levarAteMateria;

function aoEntrarRegiao(regiao) {
  const pr = app.perfil.progresso;
  if (!pr.regioesVistas.includes(regiao.id)) { pr.regioesVistas.push(regiao.id); estado.salvar(); }
  if (app.regioesSessao.has(regiao.id) || app.cena.roteiro) return;
  app.regioesSessao.add(regiao.id);
  const faixa = el('div', { class: 'faixa-regiao', texto: regiao.nome });
  document.querySelectorAll('.faixa-regiao').forEach(f => f.remove());   // uma faixa de cada vez
  $('rotulos-mundo').append(faixa);
  setTimeout(() => faixa.remove(), 3700);
  if (!audio.estaFalando()) audio.falar(app.falasSistema[`regiao.${regiao.id}`] || regiao.nome, { guardar: false });
}

// ---------- Laço principal ----------
// Aparelho lento: mede o tempo dos quadros e diminui a resolução (nunca o jogo) até ficar fluido
const PASSOS_DPR = [2, 1.5, 1.2, 1];
let somaQuadros = 0, contaQuadros = 0;
function cuidarDaFluidez(ms) {
  if (ms > 250) return;                       // aba voltou do segundo plano
  somaQuadros += ms; contaQuadros++;
  if (contaQuadros < (somaQuadros > 1400 ? 24 : 45)) return;   // muito lento: decide mais cedo
  const media = somaQuadros / contaQuadros;
  somaQuadros = contaQuadros = 0;
  if (media < 24) return;
  const atual = Math.min(window.devicePixelRatio || 1, qualidade.dpr), menor = PASSOS_DPR.find(p => p < atual - 0.01);
  if (menor) { qualidade.dpr = menor; app.cena.redimensionar(); } else qualidade.enfeites = false;
}

let quadro = null, ultimo = 0, ultimoSalvar = 0, ociosoDesde = 0, ultimaDicaFalada = 0;

function iniciarLaco() {
  if (quadro) return;
  ultimo = performance.now();
  const passo = agora => {
    const dt = Math.min(0.05, (agora - ultimo) / 1000);
    cuidarDaFluidez(agora - ultimo);
    ultimo = agora;
    const cena = app.cena;
    cena.atualizar(dt, app.entrada);
    cena.desenhar();
    atualizarRotulos();
    if (app.minimapa) app.minimapa.atualizar(cena, app.ilhaAtual, agora);
    // Seta de orientação aparece quando a criança fica um tempo parada
    const j = cena.jogador;
    if (j.andando > 0 || cena.roteiro) ociosoDesde = agora;
    if (cena.brincadeiras.ocupado()) ociosoDesde = agora;
    cena.mostrarDica = agora - ociosoDesde > 5000 && !cena.poiProximo;
    if (!cena.mostrarDica) cena.dicaVisivel = false;
    if (agora - ociosoDesde > 30000 && agora - ultimaDicaFalada > 45000 && !audio.estaFalando() && app.dicaFala && app.dicaFala !== 'explorar') {
      ultimaDicaFalada = agora; falarSistema(app.dicaFala);
    }
    if (agora - ultimoSalvar > 3000) { ultimoSalvar = agora; salvarPosicao(); }
    quadro = requestAnimationFrame(passo);
  };
  quadro = requestAnimationFrame(passo);
}

function pararLaco() { if (quadro) cancelAnimationFrame(quadro); quadro = null; }

function atualizarRotulos() {
  const r = app.rotuloAtual;
  if (!r) return;
  const alto = r.poi.tipo === 'brincar' ? BRINCADEIRAS[r.poi.brincadeira].alto + 26 : r.poi.tipo === 'npc' ? 150 : (r.poi.tipo === 'historia' ? 130 : r.poi.tipo === 'porto' ? 160 : 90);
  const px = r.poi.tipo === 'animal' && app.cena.pato ? app.cena.pato.x : r.poi.x;
  const py = r.poi.tipo === 'animal' && app.cena.pato ? app.cena.pato.y : r.poi.y;
  const t = app.cena.paraTela(px, py - alto);
  r.no.style.left = `${t.x}px`;
  r.no.style.top = `${t.y}px`;
}

function salvarPosicao(imediato = false) {
  if (!app.perfil || !app.cena || app.cena.roteiro) return;
  const j = app.cena.jogador;
  const pos = { x: Math.round(j.x), y: Math.round(j.y) };
  const pr = app.perfil.progresso;
  pr.posicoes = pr.posicoes || {};
  pr.posicoes[app.ilhaAtual] = pos;
  if (app.ilhaAtual === 'pomar') pr.posicao = pos;
  estado.salvar(imediato);
}

// ---------- Botão adulto: segurar 3 segundos ----------
function ligarBotaoAdulto() {
  const b = $('btn-adulto');
  let t = null;
  const soltar = () => { clearTimeout(t); b.classList.remove('segurando'); };
  b.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    b.classList.add('segurando');
    t = setTimeout(() => { soltar(); abrirSobreposicao(() => abrirPortaoAdulto(app)); }, 3000);
  });
  b.addEventListener('pointerup', soltar);
  b.addEventListener('pointerleave', soltar);
  b.addEventListener('pointercancel', soltar);
}

function registrarServiceWorker() {
  try {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(erro => console.warn('Sem modo offline:', erro));
  } catch (erro) { console.warn('Sem modo offline neste ambiente:', erro); }
}

// Funções usadas por outras telas
app.irParaInicio = irParaInicio;
app.entrarNoMundo = entrarNoMundo;
app.aplicarAjustesPerfil = aplicarAjustesPerfil;
app.atualizarEstadoMundo = atualizarEstadoMundo;
app.abrirHistoria = abrirHistoria;
app.abrirSobreposicao = abrirSobreposicao;
app.salvarPosicao = salvarPosicao;
app.irPara = (x, y) => { app.cena.posicionarJogador(x, y, 'frente'); salvarPosicao(true); };

iniciar().catch(erro => {
  console.error(erro);
  const c = $('carregando');
  if (c) c.querySelector('p').textContent = 'Não foi possível abrir a ilha. Verifique a conexão e tente de novo.';
});
