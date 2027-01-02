// Ponto de entrada: carrega conteúdo, prepara a ilha e liga telas, controles e salvamento.
import './compatibilidade.js';
import * as estado from './estado.js';
import * as audio from './audio.js';
import { Cena, qualidade } from './cena.js';
import { BRINCADEIRAS } from './brincadeiras.js';
import { criarEntrada, aoApertar, valerQualquerDedo } from './entrada.js';
import { ExecutorMissao } from './atividades/motor.js';
import { prepararArte } from './atividades/figuras.js';
import { LeitorHistoria } from './historia.js';
import { instalarSimbolos, retratoAmigo } from './arte/ilustracoes.js';
import { ceuEMar, barcoCanvas } from './arte/cenario-inicio.js';
import { PERSONAGENS } from './arte/personagem.js';
import { el, icone, esperar } from './util.js';
import { mostrarInicio, fluxoPrimeiroUso } from './telas.js';
import { abrirMochila } from './mochila.js';
import { abrirPortaoAdulto } from './oficina.js';
import { Minimapa } from './minimapa.js';

const VERSAO_APP = '0.8.0';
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
  Object.assign($('carregando').style, { opacity: '0', pointerEvents: 'none' });     // enquanto some, não segura o toque da criança
  setTimeout(() => $('carregando').remove(), 500);
  if (window.__testeSemVoz) window.__app = Object.assign(app, { estado, entrarNoMundo, interagir, abrirHistoria, brincar, irParaAtividade });   // só nos testes automáticos
  window.__pronto = true;
  irParaInicio();
  prepararArte();   // as figuras das atividades vão chegando enquanto a criança escolhe quem vai jogar
}

function irParaInicio() {
  pararLaco();
  // Nada do jogador anterior continua: viagem, brincadeira pela metade ou destino escolhido
  app.viagemPara = null; app.interagirAoChegar = null;
  if (app.cena) app.cena.brincadeiras.encerrar();
  $('rotulos-mundo').classList.remove('escondido');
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
  valerQualquerDedo();
  app.entrada = criarEntrada({
    canvas: $('canvas-mundo'),
    joystickEl: $('joystick'),
    aoTocar: (x, y) => tocarNoMundo(x, y),
    aoPinca: fator => app.cena.ajustarZoom(fator),
  });
  aoApertar($('btn-zoom-mais'), () => app.cena.ajustarZoom(1.18));
  aoApertar($('btn-zoom-menos'), () => app.cena.ajustarZoom(1 / 1.18));
  aoApertar($('btn-ouvir'), () => { audio.efeito('toque'); ouvirDeNovo(); });
  audio.aoMudarFala((falando, carregando) => {
    $('btn-ouvir').classList.toggle('falando', falando && !carregando);
    $('btn-ouvir').classList.toggle('carregando', carregando);
    if (!falando) setTimeout(() => { if (!audio.estaFalando()) $('balao-fala').hidden = true; }, 1600);
  });
  aoApertar($('btn-mochila'), () => {
    audio.efeito('toque');
    abrirSobreposicao(() => abrirMochila(app));
  });
  aoApertar($('btn-acao'), () => {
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
  cena.on('rotaCancelada', () => { if (app.cena === cena) app.interagirAoChegar = null; });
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

/** Narração: cada matéria tem um pacote por nível. Baixa em segundo plano só o que esta ilha usa. */
function prepararVozes(ilha) {
  if (ilha === 'mar') return;
  const nivel = m => app.perfil.ajustes.dificuldade[m] || 1;
  audio.manterPacotes(ilha === 'pomar' ? ['pomar'] : Object.values(app.conteudo.estacoes).filter(e => e.ilha === ilha).map(e => `${e.materia}-${nivel(e.materia)}`));
}

/** Troca a cena: de uma ilha para o mar (de barco) ou do mar para uma ilha. */
async function trocarIlha(destino, opcoes = {}) {
  if (app.trocando) return false;
  if (!opcoes.emViagem) app.viagemPara = null;   // a criança escolheu outro destino: a viagem automática acaba
  const minha = app.trocando = Symbol(destino);   // fazerTroca limpa quando a ilha nova já está pronta
  const cenaAntes = app.cena, ilhaAntes = app.ilhaAtual;
  try { await fazerTroca(destino, opcoes); return true; } catch (erro) {
    console.error(erro);
    if (app.trocando !== minha) return true;
    // Sem internet, por exemplo: volta para onde estava, em vez de ficar parado na cortina
    app.trocando = null;
    document.querySelectorAll('.cortina-viagem').forEach(c => c.remove());
    app.cena = cenaAntes; app.ilhaAtual = ilhaAntes; app.viagemPara = null;
    if (app.perfil) app.perfil.progresso.ilha = ilhaAntes;
    app.cena.poiProximo = null;
    iniciarLaco(); ajustarEntrada();
    return false;
  }
}

async function fazerTroca(destino, { chegarDe = null, retomar = false, semSalvar = false } = {}) {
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
  prepararVozes(destino);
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
  app.trocando = null;
  ajustarEntrada();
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
  // Na primeira visita as primeiras frases ainda podem estar chegando
  const aviso = el('div', { class: 'faixa-regiao', texto: 'Preparando as vozes…' });
  const mostrarAviso = setTimeout(() => $('tela-inicio').append(aviso), 300);
  await audio.aguardarPrimeirasFalas();
  clearTimeout(mostrarAviso); aviso.remove();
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
  prepararVozes('pomar');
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
  atualizarPeixes();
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

/** Botão de ouvir do mundo: repete a última frase (com o balão, se foi um morador) ou a dica de agora. */
function ouvirDeNovo() {
  const u = audio.ultimaDita();
  if (!u) return falarSistema(app.dicaFala || 'explorar');
  return u.balao ? falarNoBalao(u.texto, u.quem) : audio.repetirUltima();
}

const retratos = new Map();
function falarNoBalao(texto, quem, aparencia = null) {
  const b = $('balao-fala');
  const ap = aparencia || (Object.values(PERSONAGENS).find(p => p.nome === quem) || {}).aparencia;
  if (ap && !retratos.has(quem)) retratos.set(quem, retratoAmigo(ap, 68));
  b.replaceChildren(ap ? el('span', { class: 'balao-rosto', 'aria-hidden': 'true' }, [retratos.get(quem)]) : '', el('span', { class: 'balao-texto' }, [quem ? el('span', { class: 'quem', texto: quem }) : null, texto].filter(Boolean)));
  b.hidden = false;
  return audio.falar(texto, { quem, balao: true });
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

/** Quantos peixes cada lugar do mar ainda tem hoje: o desenho do mar e o minimapa mostram a mesma conta. */
function atualizarPeixes() {
  const lugares = app.mapas.mar.pontos.filter(p => p.brincadeira === 'pescar').map(p => ({ ...p, restam: estado.peixesRestantes(app.perfil, p.id) }));
  for (const p of app.cena.brincadeiras.pontos) if (p.brincadeira === 'pescar') p.restam = lugares.find(l => l.id === p.id).restam;
  if (app.minimapa) app.minimapa.definirPeixes(lugares.filter(l => l.restam));
  return lugares;
}
const semPeixes = poi => poi.brincadeira === 'pescar' && !poi.restam;

function aoAproximar(poi) {
  const rotulos = $('rotulos-mundo');
  rotulos.querySelectorAll('.rotulo-lugar').forEach(r => r.remove());
  if (poi && poi.brincadeira === 'pescar') atualizarPeixes();      // o dia pode ter virado com o jogo aberto
  atualizarBotaoAcao();
  if (!poi) { app.rotuloAtual = null; return; }
  const brinca = poi.tipo === 'brincar';
  const icn = poi.selo === 'biblia' ? 'i-livro' : brinca ? 'i-brincar' : 'i-ilha';
  const rotulo = el('div', { class: `rotulo-lugar ${poi.selo}` }, poi.brincadeira === 'pescar' ? placaDosPeixes(poi) : [icone(icn), tituloDoPonto(poi)]);
  rotulos.append(rotulo);
  app.rotuloAtual = { no: rotulo, poi };
  if (app.viagemPara) return;   // na viagem automática ninguém interrompe com convites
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
  const convite = brinca && semPeixes(poi) ? 'pescar.vazio' : poi.brincadeira;
  if (brinca && !audio.estaFalando() && estado.brincadeirasRestantes(app.perfil) && !app.convitesBrincar.has(convite)) {
    app.convitesBrincar.add(convite); falarSistema(`brincar.${convite}`);
  }
  if (poi.tipo === 'porto' && !audio.estaFalando()) audio.falar(app.falasSistema[`porto.${poi.ilha}`] || '', { guardar: false });
  // Tocar para andar: ao chegar ao destino escolhido, abre direto a atividade
  if (app.interagirAoChegar === poi.id) { app.interagirAoChegar = null; interagir(poi); }
}

/** Placa do lugar de pescar: um peixinho para cada peixe; os que já foram pegos hoje ficam apagados. */
function placaDosPeixes(poi) {
  if (!poi.restam) return [icone('i-lua'), 'Os peixes voltam amanhã'];
  return [el('span', { class: 'peixes-do-lugar', role: 'img', 'aria-label': `${poi.restam} ${poi.restam === 1 ? 'peixe' : 'peixes'}` }, Array.from({ length: estado.PEIXES_POR_LUGAR }, (_, i) => icone('i-peixe', i < poi.restam ? '' : 'foi')))];
}

/** O botão grande acompanha o lugar mais próximo. Só aparece quando apertar funciona. */
function atualizarBotaoAcao() {
  const botao = $('btn-acao'), cena = app.cena, poi = cena.poiProximo;
  if (cena.brincadeiras.ocupado()) return;            // na pescaria, a própria brincadeira usa o botão
  if (!poi || app.viagemPara || cena.roteiro) { botao.hidden = true; return; }
  if (poi.tipo === 'brincar') {
    const restam = estado.brincadeirasRestantes(app.perfil);
    if (restam) definirBotaoAcao(BRINCADEIRAS[poi.brincadeira].botao, 'i-brincar', 'brincar');
    else definirBotaoAcao('Ir para a atividade', 'i-estrela');
    botao.hidden = !!restam && semPeixes(poi);
    return;
  }
  let texto = 'Olhar';
  if (poi.missao) texto = app.conteudo.pacote.missoes.find(m => m.id === poi.missao).botao;
  else if (poi.estacao) texto = 'Brincar';
  else if (poi.tipo === 'barco') texto = 'Navegar';
  else if (poi.tipo === 'porto') texto = 'Desembarcar';
  else if (poi.tipo === 'historia') texto = 'Ouvir a história';
  else if (poi.tipo === 'animal') texto = 'Olhar o pato';
  definirBotaoAcao(texto, poi.selo === 'biblia' ? 'i-livro' : poi.tipo === 'npc' ? 'i-estrela' : ['barco', 'porto'].includes(poi.tipo) ? 'i-barco' : 'i-ilha', poi.selo === 'biblia' ? 'biblia' : '');
  botao.hidden = false;
}

/** Quem manda no boneco agora: a criança, a brincadeira (só toques na tela) ou a viagem automática (ninguém). */
function ajustarEntrada() {
  const brincando = app.cena.brincadeiras.ocupado();
  app.entrada.ativar(!app.emSobreposicao && !app.trocando && !app.viagemPara && !brincando && !app.cena.roteiro, { toques: brincando && !app.emSobreposicao });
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
// Até 3, somando todas; depois disso o jogo leva a criança a uma atividade. Completar um grupo inteiro
// de uma estação ou uma missão inteira do Pomar renova.
app.convitesBrincar = new Set();

function brincar(poi) {
  if (app.cena.brincadeiras.ocupado() || app.viagemPara || app.emSobreposicao || app.trocando) return;
  if (!estado.brincadeirasRestantes(app.perfil)) { falarNoBalao(app.falasSistema['brincar.bloqueado'], null); irParaAtividade(); return; }
  if (semPeixes(poi)) { falarSistema('brincar.pescar.vazio'); return; }      // tocou na plaquinha da lua
  audio.parar();
  app.convitesBrincar.add(poi.brincadeira);
  $('btn-acao').hidden = true;
  $('rotulos-mundo').classList.add('escondido');
  if (app.cena.brincadeiras.colhidas >= 3) app.cena.brincadeiras.renovar();
  app.cena.brincadeiras.comecar(poi, poi.brincadeira === 'pescar' ? { pega: estado.proximaPesca(app.perfil) } : {});
  ajustarEntrada();
}

function aoBrincar(tipo, valor, atual) {
  if (tipo === 'som') return audio.efeito(valor);
  if (tipo === 'comecou' && app.falasSistema[`brincar.${atual.tipo}.ok`]) return setTimeout(() => { if (!audio.estaFalando()) falarSistema(`brincar.${atual.tipo}.ok`); }, 750);
  if (tipo === 'contar') return falarSistema(`brincar.amoras.${Math.min(3, valor)}`);
  if (tipo === 'esperando') return falarSistema('brincar.pescar.esperar');
  if (tipo === 'fisgou') { definirBotaoAcao('Puxar!', 'i-peixe', 'puxar'); $('btn-acao').hidden = false; audio.parar(); return falarSistema('brincar.pescar.fisgou'); }
  if (tipo === 'pegou' || tipo === 'escapou') {
    $('btn-acao').hidden = true; audio.parar();
    const cena = app.cena, falas = [`brincar.pescar.${tipo}`];
    if (tipo === 'pegou') {
      setTimeout(() => audio.efeito('acerto'), 650);
      falas.push(`brincar.pescar.restam.${estado.registrarPeixe(app.perfil, atual.poi.id)}`);    // um peixe a menos neste lugar, até amanhã
      atualizarPeixes();
    }
    return setTimeout(() => { if (app.cena === cena && cena.brincadeiras.ocupado()) audio.falarEmSequencia(falas.map(f => app.falasSistema[f])); }, 700);
  }
  if (tipo === 'fim') return terminarBrincadeira();
}

async function terminarBrincadeira() {
  const restam = estado.registrarBrincadeira(app.perfil);
  $('rotulos-mundo').classList.remove('escondido');
  if (app.rotuloAtual && app.rotuloAtual.poi.brincadeira === 'pescar') app.rotuloAtual.no.replaceChildren(...placaDosPeixes(app.rotuloAtual.poi));
  if (restam) { ajustarEntrada(); atualizarBotaoAcao(); return; }
  // Acabaram as 3: fala e vai para a atividade
  const vale = comecarViagem('atividade');
  await audio.esperarSilencio(4000);
  if (!vale()) return;
  await falarNoBalao(app.falasSistema['brincar.fim'], null);
  if (vale()) irParaAtividade();
}

/** Leva até a próxima atividade: o grupo que ela já começou, a missão pendente do Pomar ou a matéria mais atrasada. */
function irParaAtividade() {
  const comecado = estado.grupoComecado(app.perfil, ilhaDaMateria, app.ilhaAtual);
  if (comecado) { levarAteMateria(comecado); return; }
  if (app.ilhaAtual === 'pomar') {
    const pend = app.cena.estadoMundo.pendencias;
    const poi = app.cena.mapa.pontos.find(p => p.missao && pend[p.id] === 'pendente');
    if (poi) { levarAtePonto(poi); return; }
  }
  levarAteMateria(estado.materiaMaisAtrasada(app.perfil, ilhaDaMateria, app.ilhaAtual));
}

function tocarNoMundo(x, y) {
  if (app.emSobreposicao || app.viagemPara || app.trocando) return;
  const cena = app.cena;
  // Durante a pescaria, tocar em qualquer lugar também puxa a vara
  if (cena.brincadeiras.ocupado()) { cena.brincadeiras.puxar(); return; }
  const alvo = cena.interpretarToque(x, y);
  if (alvo.tipo === 'poi') {
    if (cena.poiProximo === alvo.poi) { interagir(alvo.poi); return; }
    if (alvo.poi.tipo === 'brincar') {
      const p = alvo.poi, lado = cena.jogador.x < p.x ? -1 : 1, longe = p.brincadeira === 'pescar' ? 96 : p.brincadeira === 'balanco' ? 0 : 54;
      app.interagirAoChegar = p.id;
      const foi = cena.andarAte(p.x + lado * longe, p.y + (p.brincadeira === 'balanco' ? 30 : 4), () => { if (app.interagirAoChegar === p.id && app.cena === cena) { app.interagirAoChegar = null; interagir(p); } });
      if (!foi) { app.interagirAoChegar = null; if (Math.hypot(cena.jogador.x - p.x, cena.jogador.y - p.y) < 260) interagir(p); }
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
  if (cena.brincadeiras.ocupado() || app.viagemPara || app.emSobreposicao || app.trocando) return;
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
  // Abriu a mochila no meio da viagem automática: a viagem para aqui e recomeça ao fechar
  const viagem = app.viagemPara, perfil = app.perfil;
  if (viagem) { app.viagemPara = null; app.cena.pararJogador(); }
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
  if (!$('tela-mundo').hidden && !app.trocando) {
    aplicarAjustesPerfil();
    ajustarEntrada();
    atualizarBotaoAcao();
    iniciarLaco();
    // O que foi dito dentro da atividade fica lá: aqui fora, o botão de ouvir repete a dica do mundo
    audio.definirUltima(app.falasSistema[app.dicaFala] || app.falasSistema.explorar);
    if (viagem && app.perfil === perfil) { if (app.conteudo.estacoes[viagem]) levarAteMateria(viagem); else irParaAtividade(); return; }
    // Completou um grupo ou uma missão depois de gastar as 3 brincadeiras: avisa que pode brincar de novo
    if (semBrincar && estado.brincadeirasRestantes(app.perfil)) {
      app.cena.brincadeiras.renovar();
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
  const leitor = new LeitorHistoria({ camada: $('camada-sobreposta'), perfil: app.perfil, acervo: app.conteudo.acervo, reduzir: app.cena.reduzirMovimento, falas: app.falasSistema });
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
  const vale = comecarViagem(destino);
  const quem = PERSONAGENS[poi.personagem] ? PERSONAGENS[poi.personagem].nome : null;
  app.cena.acaoNpc(poi.id, 'interagir', 0.9);
  await falarNoBalao(app.falasSistema['equilibrio.aviso'], quem);
  if (vale()) await falarNoBalao(app.falasSistema[`equilibrio.ir.${destino}`], quem);
  if (!vale()) return true;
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

// ---------- Viagem automática ----------
// Enquanto `app.viagemPara` tem um destino, o boneco anda sozinho e o botão grande fica escondido.
// Toda viagem começa em comecarViagem e termina em terminarViagem (ou é cancelada ao abrir a mochila,
// trocar de ilha ou de jogador). comecarViagem devolve um teste: "esta viagem ainda é a que vale?".
let numeroViagem = 0;
function comecarViagem(nome) {
  const meu = ++numeroViagem;
  app.viagemPara = nome; app.viagemParada = 0; app.interagirAoChegar = null;
  app.cena.pararJogador();
  ajustarEntrada(); atualizarBotaoAcao();
  return () => numeroViagem === meu && !!app.viagemPara;
}
function terminarViagem() {
  app.viagemPara = null;
  ajustarEntrada(); atualizarBotaoAcao();
}

// Anda até o ponto pelas trilhas do mapa (sem cortar pelas árvores). Se um morador travar o caminho,
// espera e tenta de novo; se não der, segue assim mesmo. Devolve true se chegou e a viagem ainda vale.
function andarPelasTrilhas(poi, dy, vale) {
  const cena = app.cena, pontos = [...trilhaAte(cena, poi.x, poi.y + dy), [poi.x, poi.y + dy]];
  return new Promise(resolve => {
    let tentativas = 0;
    const proximo = () => {
      if (!vale()) return resolve(false);
      if (!pontos.length) return resolve(true);
      tentativas = 0;
      tentar();
    };
    const fimDoTrecho = () => { pontos.shift(); proximo(); };
    const tentar = () => {
      if (!vale()) return resolve(false);
      const [x, y] = pontos[0];
      if (tentativas++ >= 5 || !cena.andarAte(x, y, fimDoTrecho)) { fimDoTrecho(); return; }
      vigiar();
    };
    const vigiar = () => setTimeout(() => {
      if (!vale()) return resolve(false);
      const j = cena.jogador;
      if (j.aoChegar !== fimDoTrecho) return;                // trecho concluído
      if (!j.rota) setTimeout(tentar, 400); else vigiar();   // travou: espera e tenta de novo
    }, 600);
    proximo();
  });
}

// Chegou: deixa a frase terminar (com limite) e abre a atividade
async function chegarEAbrir(poi, vale) {
  await audio.esperarSilencio(4500);
  if (!vale()) return;
  $('balao-fala').hidden = true;
  terminarViagem();
  interagir(poi);
}

/** Leva a criança a pé até um ponto da ilha atual e já abre a atividade dele. */
async function levarAtePonto(poi) {
  const vale = comecarViagem('atividade');
  if (await andarPelasTrilhas(poi, 46, vale)) chegarEAbrir(poi, vale);
}

/** Viagem automática até a estação: anda até o barco, navega até o porto certo e anda até a barraca. */
async function levarAteMateria(materia) {
  const vale = comecarViagem(materia), ilha = ilhaDaMateria(materia);
  if (app.ilhaAtual !== ilha && app.ilhaAtual !== 'mar') {
    const barco = app.cena.mapa.pontos.find(p => p.tipo === 'barco');
    if (barco && !await andarPelasTrilhas(barco, 46, vale)) return;
    if (!await trocarIlha('mar', { emViagem: true }) || !vale()) return;
  }
  if (app.ilhaAtual === 'mar') {
    const porto = app.cena.mapa.pontos.find(p => p.tipo === 'porto' && p.ilha === ilha);
    if (porto && !await andarPelasTrilhas(porto, 0, vale)) return;
    if (!await trocarIlha(ilha, { emViagem: true }) || !vale()) return;
  }
  const poi = app.cena.mapa.pontos.find(p => p.estacao === materia);
  if (!poi) { terminarViagem(); return; }
  if (await andarPelasTrilhas(poi, 46, vale)) chegarEAbrir(poi, vale);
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

let quadro = null, ultimo = 0, ultimoSalvar = 0, ociosoDesde = 0, ultimaDicaFalada = 0, laco = 0, errosSeguidos = 0;

function iniciarLaco() {
  if (quadro) return;
  const meu = ++laco;
  ultimo = performance.now(); errosSeguidos = 0;
  const passo = agora => {
    if (laco !== meu) return;
    // O próximo quadro é pedido antes: um defeito inesperado num quadro nunca congela o jogo
    quadro = requestAnimationFrame(passo);
    try { umQuadro(agora); errosSeguidos = 0; } catch (erro) {
      if (++errosSeguidos <= 3) console.error(erro);
      if (errosSeguidos === 3 && app.cena.brincadeiras.ocupado()) { app.cena.brincadeiras.encerrar(); $('rotulos-mundo').classList.remove('escondido'); ajustarEntrada(); atualizarBotaoAcao(); }
    }
  };
  quadro = requestAnimationFrame(passo);
}

function umQuadro(agora) {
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
  // Segurança: viagem automática parada por 10 s (sem andar e sem fala) devolve o controle à criança
  if (!app.viagemPara || j.andando > 0 || audio.estaFalando() || app.trocando) app.viagemParada = 0;
  else if ((app.viagemParada += dt) > 10) terminarViagem();
  cena.mostrarDica = agora - ociosoDesde > 5000 && !cena.poiProximo;
  if (!cena.mostrarDica) cena.dicaVisivel = false;
  if (agora - ociosoDesde > 30000 && agora - ultimaDicaFalada > 45000 && !audio.estaFalando() && app.dicaFala && app.dicaFala !== 'explorar') {
    ultimaDicaFalada = agora; falarSistema(app.dicaFala);
  }
  if (agora - ultimoSalvar > 3000) { ultimoSalvar = agora; salvarPosicao(); }
}

function pararLaco() { laco++; if (quadro) cancelAnimationFrame(quadro); quadro = null; }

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
