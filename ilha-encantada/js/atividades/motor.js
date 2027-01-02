// Motor de missões: abre a atividade pendente, conduz instrução → ação →
// pistas graduais → acerto → celebração breve (interrompível) → próxima atividade.
import { el, icone, esperar } from '../util.js';
import * as audio from '../audio.js';
import { progressoMissao, registrarPratica, adicionarAoCaderno, salvar, versiculoAprovado } from '../estado.js';
import { Palco, falaDe } from './comum.js';
import { figurinhaSVG, FIGURINHAS, retratoAmigo } from '../arte/ilustracoes.js';
import { PERSONAGENS } from '../arte/personagem.js';
import { contarTocando } from './contar.js';
import { colocarQuantidade } from './colocar.js';
import { repartir } from './repartir.js';
import { palmasSilabas } from './palmas.js';
import { montarPalavra } from './montar.js';
import { escolher } from './escolher.js';
import { escolherCartao, ordenar, classificar } from './cartoes.js';
import { grade, mapa } from './grade.js';
import { pagar } from './loja.js';
import { desenhar, ligarPontos, colorir } from './atelie.js';
import { ritmo } from './ritmo.js';
import { missao } from './missoes.js';
import { porExtenso } from '../util.js';
import { prepararArte } from './figuras.js';
import { definirHeroi } from '../arte/missoes-arte.js';
import { progressoEstacao, concluirGrupo, renovarBrincadeiras, GRUPOS_POR_NIVEL } from '../estado.js';

/** Todas as falas de um passo de missão: fala, falaVento, falas das opções, itens da bandeja… */
const falasDoPasso = p => [...Object.entries(p).filter(([k]) => k.startsWith('fala') || k === 'dica' || k === 'depois').flatMap(([, v]) => v), ...(p.t === 'usar' ? p.itens.flatMap(i => [i.fala, i.depois]) : [])];

const MECANICAS = {
  'contar-tocando': contarTocando,
  'colocar-quantidade': colocarQuantidade,
  repartir,
  'palmas-silabas': palmasSilabas,
  'montar-palavra': montarPalavra,
  escolher,
  'escolher-cartao': escolherCartao,
  ordenar,
  classificar,
  grade,
  mapa,
  pagar,
  desenhar,
  'ligar-pontos': ligarPontos,
  colorir,
  ritmo,
  missao,
};

// Na tela, os nomes das letras escritos "como se fala" (bê, ême) voltam a ser a letra.
const NOME_LETRA = { 'á': 'A', 'bê': 'B', 'cê': 'C', 'dê': 'D', 'é': 'E', 'éfe': 'F', 'gê': 'G', 'agá': 'H', 'í': 'I', 'jota': 'J', 'éle': 'L', 'ême': 'M', 'êne': 'N', 'ó': 'O', 'pê': 'P', 'quê': 'Q', 'érre': 'R', 'ésse': 'S', 'tê': 'T', 'ú': 'U', 'vê': 'V', 'xis': 'X', 'zê': 'Z' };
const RE_LETRA = new RegExp(`(letra|som|com|no) (${Object.keys(NOME_LETRA).join('|')})(?=[\\s,.!?;:]|$)`, 'g');
export function letrasNaTela(texto, falasSilabas) {
  let t = texto.replace(RE_LETRA, (m, antes, nome) => `${antes} ${NOME_LETRA[nome]}`);
  if (falasSilabas) {
    for (const [silaba, fala] of Object.entries(falasSilabas)) {
      t = t.replace(new RegExp(`(^|[\\s,.:;!?])(${fala})(?=[\\s,.:;!?]|$)`, 'g'), (m, antes) => antes + silaba);
    }
  }
  return t;
}

// Nas estações cada atividade vale uma chance só: errou, mostra a resposta, segue em frente
// e a atividade volta na próxima visita. (Fala idêntica à de conteudo/falas-sistema.json.)
export const FALA_ERROU = 'Não foi dessa vez. Olhe a resposta certa. Essa atividade volta na próxima visita.';
// Quando a resposta certa pode ser dita, a criança que ainda não lê também fica sabendo qual era.
export const FALA_RESPOSTA = 'Não foi dessa vez. A resposta certa é:';
export const FALA_VOLTA = 'Essa atividade volta na próxima visita.';
export const FALA_DICA_OUVIR = 'Toque no alto-falante para ouvir cada resposta.';
export const FALA_REFAZER = 'Vamos começar tentando de novo as atividades que ficaram da última vez.';
export const FALA_VOLTAM = 'Algumas atividades vão voltar na próxima visita para você tentar de novo.';

// Papeizinhos coloridos da comemoração (só enfeite; param com "reduzir movimentos")
const CORES_FESTA = ['#ff7a59', '#ffc23c', '#3fb56b', '#3aa7e0', '#a46de0', '#ff8fb5'];
const festa = n => el('div', { class: 'festa', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, k) => {
  const i = el('i', { class: k % 3 === 0 ? 'bola' : k % 3 === 1 ? 'fita' : 'estrela' });
  i.style.cssText = `left:${(k * 61 + 7) % 100}%;--cor:${CORES_FESTA[k % CORES_FESTA.length]};animation-delay:${((k * 37) % 90) / 100}s;--vai:${((k * 53) % 60) - 30}px;--fica:${8 + (k * 47) % 84}%`;
  return i;
}));

export const nivelDaArea = (perfil, area) => perfil.ajustes.dificuldade[area] || 1;

// Na tela, a grafia de pronúncia vira a sílaba escrita (pá → PA) e as palavras
// estudadas aparecem em letra de forma maiúscula, como na alfabetização inicial.
const SILABAS_TELA = { 'pá': 'PA', 'tô': 'TO', 'bó': 'BO', 'lá': 'LA', 'bá': 'BA', 'ná': 'NA' };
const PALAVRAS_TELA = ['pato', 'bola', 'banana', 'cabana'];
export function paraTela(texto) {
  let t = texto.replace(/(^|[\s,.:;!?])(pá|tô|bó|lá|bá|ná)(?=[\s,.:;!?]|$)/gi, (m, antes, s) => antes + SILABAS_TELA[s.toLowerCase()]);
  for (const p of PALAVRAS_TELA) t = t.replace(new RegExp(`(^|[\\s,.:;!?])(${p})(?=[\\s,.:;!?]|$)`, 'gi'), (m, antes) => antes + p.toUpperCase());
  return t.replace('letra bê', 'letra B');
}

/**
 * Botão de ouvir: sempre fala desde o começo, quantas vezes a criança apertar (nunca só "para").
 * Enquanto a voz sai, ele fica amarelo; enquanto a gravação está chegando, ele gira.
 */
export function botaoOuvir(aoOuvir, classe = '') {
  const b = el('button', { class: `btn-redondo ouvir ${classe}`, 'aria-label': 'Ouvir de novo', onclick: () => { audio.efeito('toque'); aoOuvir(); } }, [icone('i-ouvir')]);
  let esteveNaTela = false;
  b.desligar = audio.aoMudarFala((falando, carregando) => {
    if (b.isConnected) esteveNaTela = true; else if (esteveNaTela) { b.desligar(); return; }   // a tela já foi trocada
    b.classList.toggle('falando', falando && !carregando);
    b.classList.toggle('carregando', carregando);
  });
  return b;
}

export function painel({ selo, titulo, subtitulo, aoFechar, aoOuvir, classe = '' }) {
  const ouvir = botaoOuvir(aoOuvir, 'btn-topo');
  const raiz = el('div', { class: `painel ${classe}` }, [
    el('div', { class: 'painel-topo' }, [
      el('button', { class: 'btn-redondo btn-topo fechar', 'aria-label': 'Voltar à ilha', onclick: aoFechar }, [icone('i-fechar')]),
      el('div', { class: 'titulo' }, [selo ? seloEl(selo) : null, ' ', titulo, subtitulo ? el('small', { texto: subtitulo }) : null]),
      ouvir,
    ]),
  ]);
  raiz.desligar = ouvir.desligar;
  return raiz;
}

export function seloEl(tipo) {
  const mapa = {
    aventura: ['selo-aventura', 'i-ilha', 'Aventura da ilha'],
    biblia: ['selo-biblia', 'i-livro', 'História da Bíblia'],
    praticar: ['selo-praticar', 'i-coracao', 'Vamos praticar'],
  };
  const [classe, ic, texto] = mapa[tipo];
  return el('span', { class: `selo ${classe}` }, [icone(ic), texto]);
}

export class ExecutorMissao {
  constructor({ camada, perfil, pacote, reduzir }) {
    this.camada = camada;
    this.perfil = perfil;
    this.pacote = pacote;
    this.reduzir = reduzir;
    this.fechado = false;
  }

  async abrir(missao, { aoConcluir, aoAbrirHistoria }) {
    this.missao = missao;
    this.modoEstacao = false;
    this.umaChance = true;    // também no Pomar: errou, mostra a resposta e segue
    const prog = progressoMissao(this.perfil, missao.id);
    if (!Array.isArray(prog.refazer)) prog.refazer = [];
    const etapa = missao.etapas.find(e => e.estado === 'pronta');
    const ids = etapa.atividades;
    // Nova vez: as erradas da vez anterior vêm primeiro; depois as demais da missão.
    if (prog.concluida || !Array.isArray(prog.sessao)) {
      if (prog.concluida) { prog.indiceAtividade = 0; prog.concluida = false; prog.parcial = {}; }
      const primeiro = prog.refazer.filter(id => ids.includes(id));
      prog.sessao = [...new Set([...primeiro, ...ids])];
      prog.voltaram = primeiro;      // erradas da vez anterior: agora vêm com o som das respostas
      if (primeiro.length) { prog.refazer = []; prog.indiceAtividade = 0; }
    }
    const lista = prog.sessao.filter(id => this.pacote.atividades[id]);
    const comRefazer = prog.indiceAtividade === 0 && lista[0] !== ids[0];
    this.fechado = false;
    this.montarCasca(missao, lista.length);
    if (comRefazer) await this.narrarAteOFim(FALA_REFAZER);
    for (let i = prog.indiceAtividade; i < lista.length; i++) {
      this.marcarProgresso(i, lista.length);
      const def = this.pacote.atividades[lista[i]];
      const r = await this.executarAtividade(def, prog, { refeita: (prog.voltaram || []).includes(def.id) });
      if (r === 'fechado' || this.fechado) return 'fechado';
      prog.indiceAtividade = i + 1;
      if (r === 'errou') { if (!prog.refazer.includes(def.id)) prog.refazer.push(def.id); }
      else if (!prog.concluidas.includes(def.id)) prog.concluidas.push(def.id);
      delete prog.parcial[def.id];
      salvar();
      if (i < lista.length - 1) {
        const escolha = await this.transicao(i + 1, lista.length, r === 'errou');
        if (escolha === 'ilha') { this.fechar(); return 'pausado'; }
      }
    }
    prog.sessao = null;
    prog.concluida = true;
    prog.vezesConcluida = (prog.vezesConcluida || 0) + 1;
    prog.indiceAtividade = 0;
    renovarBrincadeiras(this.perfil);   // missão completa também libera as 3 brincadeiras
    salvar(true);
    const novaFigurinha = adicionarAoCaderno(this.perfil, missao.conclusao.figurinha);
    if (aoConcluir) aoConcluir(missao);
    await this.telaConclusao(missao, novaFigurinha, prog.refazer.length);
    if (this.fechado) return 'concluida';
    const destino = await this.telaPraticar(missao.praticar, this.pacote.acervo);
    this.fechar();
    if (destino === 'historia' && aoAbrirHistoria) aoAbrirHistoria(missao.praticar.convite.historia);
    return 'concluida';
  }

  montarCasca(missao, total) {
    this.camada.replaceChildren();
    this.camada.hidden = false;
    const p = painel({
      selo: 'aventura', titulo: missao.titulo, subtitulo: PERSONAGENS[missao.personagem].nome,
      aoFechar: () => this.fechar(), aoOuvir: () => this.ouvir(),
    });
    this.roteiro = [];
    // A instrução fica no topo, junto do botão de ouvir: sobra mais espaço para brincar
    this.instrucaoEl = el('div', { class: 'instrucao', 'aria-live': 'polite' });
    this.progressoEl = el('div', { class: 'progresso-atividade', 'aria-hidden': 'true' });
    for (let i = 0; i < total; i++) this.progressoEl.append(el('span'));
    p.querySelector('.titulo').replaceChildren(
      el('div', { class: 'linha-selo' }, [seloEl('aventura'), el('span', { texto: missao.titulo }), this.progressoEl]),
      this.instrucaoEl,
    );
    this.palcoEl = el('div', { class: 'palco' });
    this.rodapeEl = el('div', { class: 'rodape-atividade' });
    const corpo = el('div', { class: 'painel-corpo atividade' }, [this.palcoEl, this.rodapeEl]);
    p.append(corpo);
    this.painelEl = p;
    this.corpoEl = corpo;
    this.camada.append(p);
  }

  /** Fala a frase da tela e o que vem junto dela (sons, opções). O botão de ouvir repete tudo isto. */
  narrar(...itens) { this.roteiro = itens; return this.ouvir(); }

  ouvir() {
    const itens = (this.roteiro || []).flatMap(i => (typeof i === 'function' ? i() : [i])).filter(Boolean);
    return itens.length ? audio.falarEmSequencia(itens) : audio.repetirUltima();
  }

  /** Narra e só devolve quando a voz acabar, mesmo que a criança peça para ouvir de novo no meio. */
  async narrarAteOFim(...itens) { if (await this.narrar(...itens) === 'interrompido' && !this.fechado) await audio.esperarSilencio(12000); }

  marcarProgresso(i) {
    [...this.progressoEl.children].forEach((s, k) => { s.className = k < i ? 'feita' : (k === i ? 'atual' : ''); });
  }

  fechar() {
    if (this.fechado) return;
    this.fechado = true;
    audio.parar();
    if (this.aoSairAtividade) this.aoSairAtividade();
    if (this.painelEl && this.painelEl.desligar) this.painelEl.desligar();
    this.camada.replaceChildren();
    this.camada.hidden = true;
    salvar(true);
    if (this.resolverAtual) this.resolverAtual('fechado');
    // Fechou com o X numa tela de comemoração: libera quem está esperando, senão o jogo fica travado
    if (this.encerrarTela) this.encerrarTela();
    if (this.aoFechar) this.aoFechar();
  }

  async executarAtividade(def, prog, { refeita = false } = {}) {
    const catalogo = !def.niveis;
    const nivel = catalogo ? def.nivel : nivelDaArea(this.perfil, def.area);
    const n = catalogo ? def : def.niveis[String(nivel)];
    const tela = t => (catalogo ? letrasNaTela(t, def.falasSilabas) : (def.area === 'leitura' ? paraTela(t) : t));
    this.palcoEl.replaceChildren();
    this.rodapeEl.replaceChildren();
    const vistas = this.perfil.progresso.mecanicasVistas || (this.perfil.progresso.mecanicasVistas = []);
    const primeiraVez = !vistas.includes(def.mecanica);
    let erros = 0, pistas = 0, errou = false;
    const umaChance = !!this.umaChance;
    const dados = n.dados || {};
    // Som das respostas: sempre à mão, para quem ainda não lê. Só espera quando ouvir já entregaria a
    // resposta ("Toque na bandeira do Brasil") ou, para quem já lê, nos exercícios de ler: nesses casos
    // ele aparece quando a atividade volta depois de um erro.
    const aindaNaoLe = this.perfil.ajustes.lerOpcoes !== false;
    const somNasOpcoes = refeita || (dados.som === 'depois' ? false : dados.som === 'leitura' ? aindaNaoLe : true);
    const inicio = Date.now();
    definirHeroi(this.perfil.aparencia);   // nos cartões com cena aparece a própria criança
    const palco = new Palco(this.palcoEl);
    const ouvintesResize = [];
    const aoResize = () => { palco.medir(); ouvintesResize.forEach(f => f()); };
    window.addEventListener('resize', aoResize);
    let medidaAnterior = '';
    const observador = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      const r = this.palcoEl.getBoundingClientRect();
      const medida = `${Math.round(r.width)}x${Math.round(r.height)}`;
      if (medida !== medidaAnterior) { medidaAnterior = medida; aoResize(); }
    }) : null;
    if (observador) observador.observe(this.palcoEl);
    // Pré-carrega as falas desta atividade, na ordem em que devem aparecer
    audio.preCarregar([n.instrucao, ...(somNasOpcoes ? dados.falas || Object.values(def.falasSilabas || {}) : []), ...(dados.passos || []).flatMap(falasDoPasso), n.demo, n.pergunta, n.acerto, n.pronto, n.excesso, n.falta]);

    const ctx = {
      def, n, dados, nivel, palco, palcoEl: this.palcoEl, rodape: this.rodapeEl,
      primeiraVez, reduzir: this.reduzir, aparencia: this.perfil.aparencia,
      somNasOpcoes,
      // Lê as respostas em voz alta logo depois da pergunta (em Leitura não: ler é o próprio exercício)
      lerOpcoes: somNasOpcoes && aindaNaoLe && def.materia !== 'leitura',
      ouvirOpcao: (texto, peca) => audio.falarEmSequencia([falaDe(texto, peca)]),
      // Na primeira vez que os alto-falantes das respostas aparecem, a voz explica para que servem
      dicaOuvir: () => { if (!somNasOpcoes || !aindaNaoLe || vistas.includes('ouvir-respostas')) return null; vistas.push('ouvir-respostas'); return FALA_DICA_OUVIR; },
      parcial: prog.parcial[def.id] || null,
      salvarParcial: obj => { prog.parcial[def.id] = obj; salvar(); },
      aoRedimensionar: f => ouvintesResize.push(f),
      // `seguir` (opcional) devolve o que toca depois da pergunta: sons do quadro, leitura das respostas
      instrucao: (texto, { falar = true, legenda = texto, seguir = null } = {}) => {
        this.instrucaoEl.textContent = tela(legenda);
        this.roteiro = [{ texto, legenda }, seguir];
        return falar ? this.ouvir() : Promise.resolve('fim');
      },
      falar: (texto, op) => audio.falar(texto, op),
      falarSemGuardar: texto => audio.falar(texto, { guardar: false }),
      efeito: nome => audio.efeito(nome),
      contar: (k, genero = 'f') => audio.falar(porExtenso(k, genero), { guardar: false }),
      // Erro: devolve o nível de ajuda (1, 2, …) e fala a pista correspondente.
      // `certa`: a resposta certa em palavras, para dizer em voz alta qual era.
      get umaChance() { return umaChance; },
      erro: async (textoEspecifico = null, { leve = false, certa = null } = {}) => {
        if (umaChance && !leve) {
          // Errou: bloqueia a tela, mostra a resposta certa (os mecanismos destacam quando recebem 99) e segue.
          if (errou) return 99;
          errou = true; erros++;
          audio.efeito('tentar');
          this.palcoEl.append(el('div', { class: 'escudo-erro' }));
          // inert: nem toque, nem teclado alcançam mais a atividade
          this.palcoEl.inert = true; this.rodapeEl.inert = true;
          this.instrucaoEl.textContent = certa ? `${FALA_RESPOSTA} ${tela(certa)}. ${FALA_VOLTA}` : FALA_ERROU;
          const seguir = this.resolverAtual;
          this.narrarAteOFim(...(certa ? [FALA_RESPOSTA, { texto: certa, pausa: 500 }, FALA_VOLTA] : [FALA_ERROU]))
            .then(() => esperar(1800)).then(() => { if (seguir) seguir('errou'); });
          return 99;
        }
        erros++;
        audio.efeito('tentar');
        const lista = n.pistas || [];
        const pista = textoEspecifico || lista[Math.min(erros - 1, lista.length - 1)];
        // fala montada com pedaços gravados (ex.: "Você colocou" + "sete")
        if (Array.isArray(pista)) { pistas++; await audio.falarEmSequencia(pista.map(texto => ({ texto, guardar: false })), { pausa: 60 }); }
        else if (pista) { pistas++; await audio.falar(pista); }
        return erros;
      },
      get erros() { return erros; },
      acertou: async (texto = n.acerto) => {
        if (errou) return;
        audio.efeito('acerto');
        this.instrucaoEl.textContent = tela(texto);
        await this.narrarAteOFim(texto);
      },
      fechado: () => this.fechado,
    };

    this.palcoEl.className = 'palco';
    this.palcoEl.inert = false; this.rodapeEl.inert = false;
    const resultado = await new Promise(resolve => {
      this.resolverAtual = resolve;
      MECANICAS[def.mecanica](ctx).then(() => resolve(errou ? 'errou' : 'ok')).catch(erro => { console.error(erro); resolve(errou ? 'errou' : 'ok'); });
    });
    this.resolverAtual = null;
    this.palcoEl.inert = false; this.rodapeEl.inert = false;
    this.palcoEl.querySelectorAll('.escudo-erro').forEach(x => x.remove());
    window.removeEventListener('resize', aoResize);
    if (observador) observador.disconnect();
    if (resultado === 'ok') {
      if (!vistas.includes(def.mecanica)) vistas.push(def.mecanica);
      registrarPratica(this.perfil, {
        atividadeId: def.id, titulo: def.titulo, area: def.area || def.materia, nivel, erros, pistas,
        concluida: true, segundos: Math.round((Date.now() - inicio) / 1000),
      });
    }
    if (resultado === 'errou') {
      if (!vistas.includes(def.mecanica)) vistas.push(def.mecanica);
      registrarPratica(this.perfil, {
        atividadeId: def.id, titulo: def.titulo, area: def.area || def.materia, nivel, erros, pistas,
        concluida: false, segundos: Math.round((Date.now() - inicio) / 1000),
      });
    }
    return resultado;
  }

  // Estação de uma matéria: cada visita traz o próximo grupo de 10 atividades.
  // Uma chance por atividade: as erradas entram na fila "refazer" e abrem a próxima visita.
  async abrirEstacao(estacao, atividades, { aoAbrirHistoria, aoConcluir } = {}) {
    const nivel = nivelDaArea(this.perfil, estacao.materia);
    const prog = progressoEstacao(this.perfil, estacao.materia, nivel);
    const porId = new Map(atividades.map(a => [a.id, a]));
    this.modoEstacao = true;
    this.umaChance = true;
    // Nova visita: erradas da vez anterior + as 10 do grupo atual. Visita interrompida: retoma a mesma lista.
    if (!prog.sessao || prog.indice >= prog.sessao.length) {
      const doGrupo = atividades.filter(a => a.nivel === nivel && a.grupo === prog.grupo).map(a => a.id);
      prog.sessao = [...new Set([...prog.refazer.filter(id => porId.has(id)), ...doGrupo])];
      prog.refazer = [];
      prog.indice = 0; prog.certas = 0;
      salvar(true);
    }
    const lista = prog.sessao.map(id => porId.get(id)).filter(Boolean);
    if (!lista.length) return 'fechado';
    if (prog.indice >= lista.length) prog.indice = 0;
    const retomando = prog.indice > 0;
    const noGrupo = new Set(atividades.filter(a => a.nivel === nivel && a.grupo === prog.grupo).map(a => a.id));
    const extras = lista.filter(a => !noGrupo.has(a.id)).length;
    this.fechado = false;
    this.montarCasca({ titulo: estacao.nome, personagem: estacao.personagem }, lista.length);
    this.instrucaoEl.textContent = '';
    const selo = this.painelEl.querySelector('.linha-selo > span:not(.selo)');
    if (selo) selo.textContent = `${estacao.nome} · grupo ${prog.grupo} de ${GRUPOS_POR_NIVEL}`;
    audio.prepararPacote(`${estacao.materia}-${nivel}`, { ja: true });     // a narração da matéria já vem durante a saudação
    await this.telaChegada(estacao, retomando ? [] : [estacao.saudacao, extras ? FALA_REFAZER : null]);
    if (this.fechado) return 'fechado';
    for (let i = prog.indice; i < lista.length; i++) {
      this.marcarProgresso(i, lista.length);
      const def = lista[i];
      const r = await this.executarAtividade(def, prog, { refeita: !noGrupo.has(def.id) });
      if (r === 'fechado' || this.fechado) return 'fechado';
      if (r === 'errou') { if (!prog.refazer.includes(def.id)) prog.refazer.push(def.id); }
      else prog.certas++;
      prog.indice = i + 1;
      delete prog.parcial[def.id];
      salvar();
      if (i < lista.length - 1) {
        const escolha = await this.transicao(i + 1, lista.length, r === 'errou');
        if (escolha === 'ilha') { this.fechar(); return 'pausado'; }
      }
    }
    const feito = prog.grupo, certas = prog.certas, total = lista.length, voltam = prog.refazer.length;
    const novo = concluirGrupo(this.perfil, estacao.materia, nivel);
    if (aoConcluir) aoConcluir(estacao);
    await this.telaGrupoConcluido(estacao, feito, novo.grupo, { certas, total, voltam });
    if (this.fechado) return 'concluida';
    const praticar = this.praticarComRodizio(estacao.praticar);
    const destino = await this.telaPraticar(praticar, this.pacote.acervo);
    this.fechar();
    if (destino === 'historia' && aoAbrirHistoria) aoAbrirHistoria(praticar.convite.historia);
    return 'concluida';
  }

  // Rodízio: cada estação tem uma lista de histórias; o convite oferece a que a criança ouviu menos vezes.
  praticarComRodizio(praticar) {
    const convite = praticar && praticar.convite;
    const todas = this.pacote.historias || {};
    const lista = (convite && convite.historias || []).filter(id => todas[id]);
    if (!lista.length) return praticar;
    const ouvidas = this.perfil.progresso.historias || {};
    const vezes = id => (ouvidas[id] && ouvidas[id].vezes) || 0;
    const escolhida = lista.reduce((melhor, id) => (vezes(id) < vezes(melhor) ? id : melhor), lista[0]);
    return { ...praticar, convite: { historia: escolhida, fala: `Quer ouvir a história: ${todas[escolhida].titulo}?` } };
  }

  // O morador recebe a criança enquanto as figuras acabam de chegar: o quadro nunca fica vazio
  async telaChegada(estacao, falas) {
    const personagem = PERSONAGENS[estacao.personagem];
    const tela = el('div', { class: 'celebracao chegada' }, [
      el('div', { class: 'retrato-conclusao' }, [retratoAmigo(personagem.aparencia, 150)]),
      falas.length ? el('p', { class: 'balao-chegada', texto: estacao.saudacao }) : null,
    ]);
    this.corpoEl.append(tela);
    await Promise.all([falas.length && this.narrarAteOFim(...falas), prepararArte()]);
    tela.remove();
  }

  telaGrupoConcluido(estacao, feito, proximo, { certas = 0, total = 10, voltam = 0 } = {}) {
    return new Promise(pronto => {
      const resolve = this.encerrarTela = () => { this.encerrarTela = null; pronto(); };
      audio.efeito('celebrar');
      const personagem = PERSONAGENS[estacao.personagem];
      const fala = estacao.falas[feito - 1];
      const paraCasa = (fala.match(/Missão para casa: (.+)$/) || [])[1];   // um convite para fazer de verdade, com a família
      const cel = el('div', { class: 'celebracao' }, [
        festa(30),
        personagem ? el('div', { class: 'retrato-conclusao' }, [retratoAmigo(personagem.aparencia, 120)]) : null,
        el('div', { class: 'textos' }, [
          el('h2', { texto: 'Grupo completo!' }),
          el('p', { texto: `Você fez as ${total} atividades do grupo ${feito} de ${GRUPOS_POR_NIVEL} e acertou ${certas}. Na próxima visita: grupo ${proximo}.` }),
          voltam ? el('p', { class: 'aviso-voltam', texto: voltam === 1 ? '1 atividade volta na próxima visita, para tentar de novo.' : `${voltam} atividades voltam na próxima visita, para tentar de novo.` }) : null,
          paraCasa ? el('p', { class: 'missao-casa' }, [icone('i-coracao'), el('span', {}, [el('b', { texto: 'Missão para casa: ' }), paraCasa])]) : null,
          el('div', { class: 'estrelas-grupo', 'aria-hidden': 'true' }, Array.from({ length: GRUPOS_POR_NIVEL }, (_, k) => el('span', { class: k + 1 <= feito ? 'cheia' : '', texto: '★' }))),
          el('div', { class: 'botoes' }, [el('button', { class: 'btn-grande', onclick: () => { cel.remove(); resolve(); } }, [icone('i-seta-dir'), 'Continuar'])]),
        ]),
      ]);
      this.instrucaoEl.textContent = '';
      this.corpoEl.append(cel);
      this.marcarProgresso(99);
      this.narrar({ texto: fala, guardar: false }, voltam ? FALA_VOLTAM : null);
    });
  }

  // Celebração breve; segue sozinha em alguns segundos, mas pode ser interrompida.
  transicao(proxima, total, errou = false) {
    return new Promise(resolve => {
      if (!errou) audio.efeito('celebrar');
      const barra = el('i');
      let feito = false;
      const terminar = valor => {
        if (feito) return; feito = true;
        clearTimeout(tempo); cel.remove(); this.encerrarTela = null; resolve(valor);
      };
      this.encerrarTela = () => terminar('ilha');
      const cel = el('div', { class: 'celebracao' }, [errou ? null : festa(16), el('div', { class: 'textos' }, [
        el('h2', { texto: errou ? 'Vamos seguir!' : 'Muito bem!' }),
        el('p', { texto: errou ? 'Essa atividade volta na próxima visita.' : `Atividade ${proxima} de ${total} concluída.` }),
        el('div', { class: 'barra-tempo', 'aria-hidden': 'true' }, [barra]),
        el('div', { class: 'botoes' }, [
          el('button', { class: 'btn-grande', onclick: () => terminar('seguir') }, [icone('i-seta-dir'), 'Continuar']),
          el('button', { class: 'btn-grande secundario', onclick: () => terminar('ilha') }, [icone('i-ilha'), 'Voltar à ilha']),
        ]),
      ])]);
      this.corpoEl.append(cel);
      this.marcarProgresso(proxima, total);
      const duracao = 5000;
      barra.animate([{ width: '0%' }, { width: '100%' }], { duration: duracao, fill: 'forwards' });
      const tempo = setTimeout(() => terminar('seguir'), duracao);
      // Qualquer toque fora dos botões pausa a passagem automática
      cel.addEventListener('pointerdown', ev => {
        if (ev.target.closest('button')) return;
        clearTimeout(tempo); barra.getAnimations().forEach(a => a.pause());
      });
      if (errou) this.roteiro = [FALA_VOLTA]; else this.narrar({ texto: 'Muito bem!', guardar: false });
    });
  }

  async telaConclusao(missao, novaFigurinha, voltam = 0) {
    return new Promise(pronto => {
      const resolve = this.encerrarTela = () => { this.encerrarTela = null; pronto(); };
      audio.efeito('celebrar');
      const personagem = PERSONAGENS[missao.personagem];
      const cel = el('div', { class: 'celebracao' }, [
        el('div', { class: 'retrato-conclusao' }, [retratoAmigo(personagem.aparencia, 120)]),
        el('div', { class: 'textos' }, [
          el('h2', { texto: 'Missão cumprida!' }),
          el('p', { texto: missao.conclusao.fala }),
          voltam ? el('p', { class: 'aviso-voltam', texto: voltam === 1 ? '1 atividade volta na próxima vez, para tentar de novo.' : `${voltam} atividades voltam na próxima vez, para tentar de novo.` }) : null,
          el('div', { class: 'botoes' }, [el('button', { class: 'btn-grande', onclick: () => { cel.remove(); resolve(); } }, [icone('i-seta-dir'), 'Continuar'])]),
        ]),
        novaFigurinha ? el('div', { class: 'figurinha', estilo: { width: '150px' } }, [figurinhaSVG(missao.conclusao.figurinha), el('div', { texto: `Nova figurinha: ${FIGURINHAS[missao.conclusao.figurinha]}` })]) : null,
      ]);
      this.instrucaoEl.textContent = '';
      this.corpoEl.append(cel);
      this.marcarProgresso(99);
      this.narrar(missao.conclusao.fala, voltam ? FALA_VOLTAM : null, novaFigurinha ? 'Você ganhou uma figurinha nova no seu caderno de descobertas!' : null);
    });
  }

  // "Vamos praticar": aplicação à vida, separada da aventura e do texto bíblico
  telaPraticar(praticar, acervo) {
    return new Promise(resolve => {
      this.camada.replaceChildren();
      const verso = praticar.versiculo && acervo.versiculos[praticar.versiculo];
      const aprovado = verso && verso.texto && versiculoAprovado(praticar.versiculo);
      const falas = [];
      if (praticar.ligacao) falas.push(praticar.ligacao);
      if (aprovado) falas.push(praticar.falaVersiculo);
      falas.push(praticar.explicacao, praticar.conversa);
      if (praticar.convite) { falas.push(praticar.convite.fala); audio.prepararPacote(praticar.convite.historia); }   // a narração da história já vai chegando
      const tocar = () => audio.falarEmSequencia(falas);
      const p = painel({ selo: 'praticar', titulo: '', aoFechar: () => { fim('ilha'); }, aoOuvir: tocar });
      const corpo = el('div', { class: 'painel-corpo painel-rolavel', estilo: { padding: '6px 18px 18px' } }, [
        praticar.ligacao ? el('p', { class: 'explicacao' }, [el('span', { class: 'rotulo', texto: 'Ligação com a Bíblia' }), praticar.ligacao]) : null,
        aprovado && praticar.introducao ? el('p', { class: 'explicacao', texto: praticar.introducao }) : null,
        aprovado ? el('blockquote', { class: 'texto-biblico' }, [
          el('span', { class: 'rotulo', texto: 'Texto bíblico' }),
          `“${verso.texto}”`,
          el('cite', { texto: `${verso.referencia} — ${acervo.traducoes[verso.traducao].nome} (${verso.traducao})` }),
        ]) : null,
        el('p', { class: 'explicacao', estilo: { marginTop: '12px' } }, [el('span', { class: 'rotulo', texto: 'Para pensar' }), praticar.explicacao]),
        el('p', { class: 'explicacao', estilo: { marginTop: '12px' } }, [el('span', { class: 'rotulo', texto: 'Conversa em família' }), praticar.conversa]),
        praticar.convite ? el('p', { class: 'explicacao', estilo: { marginTop: '12px', fontWeight: '700' }, texto: praticar.convite.fala }) : null,
        el('div', { class: 'rodape-atividade', estilo: { marginTop: '10px' } }, [
          praticar.convite ? el('button', { class: 'btn-grande biblia', onclick: () => fim('historia') }, [icone('i-livro'), 'Ouvir a história']) : null,
          el('button', { class: 'btn-grande secundario', onclick: () => fim('ilha') }, [icone('i-ilha'), 'Voltar à ilha']),
        ]),
        aprovado ? el('p', { class: 'credito-biblia', texto: acervo.traducoes[verso.traducao].credito }) : null,
      ]);
      p.append(corpo);
      this.camada.append(p);
      const fim = destino => { audio.parar(); if (p.desligar) p.desligar(); resolve(destino); };
      tocar();
    });
  }
}
