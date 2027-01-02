// Estado salvo no aparelho: perfis, progresso, preferências e revisões.
// Fica no localStorage deste navegador; nada é enviado para a internet.

const CHAVE = 'ilha-encantada:v1';
const VERSAO = 1;
const LIMITE_REGISTRO = 400;

export const AREAS = {
  matematica: 'Matemática',
  leitura: 'Leitura',
  tempo: 'Tempo e calendário',
  formas: 'Formas e padrões',
  espaco: 'Espaço e posição',
  geografia: 'Mapas e geografia',
  bandeiras: 'Bandeiras',
  ciencias: 'Ciências',
  financas: 'Finanças',
  musica: 'Música',
  desenho: 'Desenho e cores',
  fisica: 'Física',
  astronomia: 'Astronomia',
  virtudes: 'Coragem e Bondade',
};
// Matérias que existiam antes da Física, da Astronomia e de Coragem e Bondade: servem de base para nivelar matérias novas em perfis antigos.
const MATERIAS_ORIGINAIS = ['matematica', 'leitura', 'tempo', 'formas', 'espaco', 'geografia', 'bandeiras', 'ciencias', 'financas', 'musica', 'desenho'];
export const GALERIA_MAX = 20;

export const NIVEIS = {
  1: 'Nível 1 — começando (ponto de partida sugerido aos 4 anos)',
  2: 'Nível 2 — avançando (sugerido aos 5 anos)',
  3: 'Nível 3 — desafio (sugerido aos 6 anos)',
};

export function ajustesPorIdade(idade) {
  const nivel = idade <= 4 ? 1 : idade === 5 ? 2 : 3;
  return {
    // Joystick como padrão aos 6; tocar para andar aos 4 e 5 (ajustável).
    controle: idade >= 6 ? 'joystick' : 'tocar',
    ladoJoystick: 'esquerda',
    reduzirMovimento: false,
    silabasSegmentadas: true,
    dificuldade: Object.fromEntries(Object.keys(AREAS).map(a => [a, nivel])),
    lerOpcoes: true,   // para quem ainda não lê: depois da pergunta, o jogo lê cada resposta
  };
}

export const APARENCIA_PADRAO = {
  pele: 2, cabelo: 'cacheado', corCabelo: 1, roupa: 'camiseta', corRoupa: 0, corCalca: 1, acessorio: 'nenhum',
};

function estadoPadrao() {
  return {
    versao: VERSAO,
    perfis: [],
    perfilAtivoId: null,
    preferencias: {
      volumeVoz: 1, volumeMusica: 0.35, volumeEfeitos: 0.7,
      narrador: 'pf_dora', legendas: false, musicaLigada: true,
    },
    revisaoBiblica: {},           // { versiculoId: { aprovado: bool, quando } }
    revisaoConteudo: { primeiraRevisaoFeita: false },
    avisos: { vozReserva: 0, ultimaVozReserva: null },
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };
}

let estado = null;
let temporizador = null;
let armazenamentoDisponivel = true;

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    estado = bruto ? migrar(JSON.parse(bruto)) : estadoPadrao();
  } catch (erro) {
    console.warn('Não foi possível ler o progresso salvo.', erro);
    armazenamentoDisponivel = false;
    estado = estadoPadrao();
  }
  pedirArmazenamentoPersistente();
  return estado;
}

function migrar(dados) {
  const base = estadoPadrao();
  const resultado = { ...base, ...dados };
  resultado.preferencias = { ...base.preferencias, ...(dados.preferencias || {}) };
  resultado.avisos = { ...base.avisos, ...(dados.avisos || {}) };
  resultado.revisaoConteudo = { ...base.revisaoConteudo, ...(dados.revisaoConteudo || {}) };
  resultado.perfis = (dados.perfis || []).map(normalizarPerfil);
  resultado.versao = VERSAO;
  return resultado;
}

function normalizarPerfil(p) {
  const ajustesBase = ajustesPorIdade(p.idadeInicial || 5);
  const perfil = {
    ...p,
    aparencia: { ...APARENCIA_PADRAO, ...(p.aparencia || {}) },
    ajustes: { ...ajustesBase, ...(p.ajustes || {}), dificuldade: { ...ajustesBase.dificuldade, ...((p.ajustes || {}).dificuldade || {}) } },
    progresso: progressoNormalizado(p.progresso),
  };
  nivelarMateriasNovas(perfil);
  return perfil;
}

function progressoNormalizado(pr = {}) {
  const jaEsteve = Object.keys(pr.posicoes || {});      // versões antigas esqueciam as ilhas visitadas ao recarregar
  return {
    ...pr,                              // o que não está listado aqui também é guardado
    ilhasVisitadas: [...new Set(['pomar', ...(pr.ilhasVisitadas || []), ...jaEsteve.filter(i => i !== 'mar')])],
    marVisto: !!pr.marVisto || jaEsteve.includes('mar'),
    missoes: pr.missoes || {},
    historias: pr.historias || {},
    caderno: pr.caderno || [],
    posicao: pr.posicao || null,
    introVista: !!pr.introVista,
    descobertos: pr.descobertos || [],
    regioesVistas: pr.regioesVistas || [],
    registro: pr.registro || [],
    estacoes: pr.estacoes || {},      // { 'materia:nivel': { grupo, indice, parcial, rodadas } }
    galeria: pr.galeria || [],
    ilha: pr.ilha || 'pomar',
    posicoes: pr.posicoes || {},
    avancoInicial: pr.avancoInicial || null,   // { materia: grupos } — ponto de partida de matérias criadas depois
    travas: pr.travas || {},                    // { materia: true } — matéria esperando as outras alcançarem
    brincadeiras: { feitas: 0, pesca: [], peixes: null, ...(pr.brincadeiras || {}) },   // brincadeiras do boneco desde a última atividade; fila de resultados da pesca; peixes pegos no dia, por lugar
    perguntasFeitas: pr.perguntasFeitas || {},   // { historia: [perguntas que já apareceram, a mais recente por último] }
  };
}

// ---------- Estações (rodízio de grupos de 10 atividades) ----------
export const GRUPOS_POR_NIVEL = 7;   // 7 grupos de 10 por nível (Entrega 3: grupos 6 e 7)
export function progressoEstacao(perfil, materia, nivel) {
  const chave = `${materia}:${nivel}`;
  const e = perfil.progresso.estacoes;
  if (!e[chave]) e[chave] = { grupo: 1, indice: 0, parcial: {}, rodadas: 0, gruposFeitos: [] };
  const p = e[chave];
  // sessao: ids das atividades da visita em andamento; refazer: erradas que voltam na próxima visita
  if (!Array.isArray(p.refazer)) p.refazer = [];
  if (p.sessao === undefined) p.sessao = null;
  if (typeof p.certas !== 'number') p.certas = 0;
  return p;
}
// ---------- Brincadeiras do boneco (pular, colher, pescar…) ----------
// Somadas todas as brincadeiras, a criança brinca até 3 vezes; elas só voltam quando ela completa
// um grupo inteiro de 10 atividades numa estação ou uma missão inteira do Pomar.
export const LIMITE_BRINCADEIRAS = 3;
export const brincadeirasRestantes = perfil => Math.max(0, LIMITE_BRINCADEIRAS - perfil.progresso.brincadeiras.feitas);
export function registrarBrincadeira(perfil) { perfil.progresso.brincadeiras.feitas++; salvar(); return brincadeirasRestantes(perfil); }
export function renovarBrincadeiras(perfil) { perfil.progresso.brincadeiras.feitas = 0; }
/** Resultado da próxima pescaria. A cada três, uma escapa e duas são pegas (ordem variada). */
export function proximaPesca(perfil) {
  const b = perfil.progresso.brincadeiras;
  if (!b.pesca.length) b.pesca = [[true, false, true], [false, true, true], [true, true, false]][Math.floor(Math.random() * 3)];
  const pegou = b.pesca.shift();
  salvar();
  return pegou;
}

// ---------- Peixes de cada lugar do mar ----------
// Cada peixe pego vai nadar longe, e o lugar fica com um a menos, até esvaziar. Todos voltam no dia seguinte
// (pela data do aparelho). O peixe que escapa do anzol continua ali. Cada criança tem a sua contagem.
export const PEIXES_POR_LUGAR = 4;
const hoje = () => { const d = new Date(), n = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}`; };
function pescadosHoje(perfil) {
  const b = perfil.progresso.brincadeiras;
  if (!b.peixes || b.peixes.dia !== hoje()) b.peixes = { dia: hoje(), pegos: {} };
  return b.peixes.pegos;
}
export const peixesRestantes = (perfil, lugar) => Math.max(0, PEIXES_POR_LUGAR - (pescadosHoje(perfil)[lugar] || 0));
export function registrarPeixe(perfil, lugar) {
  const pegos = pescadosHoje(perfil);
  pegos[lugar] = (pegos[lugar] || 0) + 1;
  salvar(true);
  return peixesRestantes(perfil, lugar);
}

// ---------- Equilíbrio entre as matérias ----------
// Nenhuma matéria pode ficar 2 grupos à frente da mais atrasada. Quando chega a 2 grupos de
// diferença, ela fecha; reabre assim que a diferença cair para 1 grupo (regra leve).
export const DIFERENCA_MAXIMA = 2;

/** Total de grupos concluídos na matéria, somando todos os níveis e as voltas completas. */
export function gruposConcluidos(perfil, materia) {
  let total = (perfil.progresso.avancoInicial || {})[materia] || 0;
  for (const [chave, p] of Object.entries(perfil.progresso.estacoes)) {
    if (chave.split(':')[0] !== materia) continue;
    total += (p.rodadas || 0) * GRUPOS_POR_NIVEL + ((p.grupo || 1) - 1);
  }
  return total;
}

/** Matéria criada depois (ex.: Física) começa no ponto da matéria mais atrasada, para não travar as outras. */
function nivelarMateriasNovas(perfil) {
  const pr = perfil.progresso;
  if (!pr.avancoInicial) pr.avancoInicial = Object.fromEntries(MATERIAS_ORIGINAIS.map(m => [m, 0]));
  const conhecidas = Object.keys(pr.avancoInicial).filter(m => AREAS[m]);
  const novas = Object.keys(AREAS).filter(m => !(m in pr.avancoInicial));
  if (!novas.length) return;
  const base = conhecidas.length ? Math.min(...conhecidas.map(m => gruposConcluidos(perfil, m))) : 0;
  for (const m of novas) pr.avancoInicial[m] = base;
}

/** Avanço de cada matéria e a situação de bloqueio. Atualiza as travas salvas no perfil. */
export function equilibrio(perfil) {
  const avanco = Object.fromEntries(Object.keys(AREAS).map(m => [m, gruposConcluidos(perfil, m)]));
  const minimo = Math.min(...Object.values(avanco));
  const travas = perfil.progresso.travas;
  for (const m of Object.keys(AREAS)) {
    if (avanco[m] - minimo >= DIFERENCA_MAXIMA) travas[m] = true;
    else delete travas[m];
  }
  return { avanco, minimo, travas: { ...travas } };
}

/** Matéria mais atrasada; em empate, prefere uma da ilha indicada e depois a ordem das matérias. */
export function materiaMaisAtrasada(perfil, ilhaDe = () => null, ilhaPreferida = null) {
  const { avanco, minimo } = equilibrio(perfil);
  const candidatas = Object.keys(AREAS).filter(m => avanco[m] === minimo);
  return candidatas.find(m => ilhaDe(m) === ilhaPreferida) || candidatas[0];
}

/** Fecha o grupo atual e passa para o próximo (depois do último, volta ao 1º). */
export function concluirGrupo(perfil, materia, nivel) {
  const p = progressoEstacao(perfil, materia, nivel);
  if (!p.gruposFeitos.includes(p.grupo)) p.gruposFeitos.push(p.grupo);
  if (p.grupo === GRUPOS_POR_NIVEL) p.rodadas++;
  p.grupo = p.grupo % GRUPOS_POR_NIVEL + 1;
  p.indice = 0; p.parcial = {}; p.sessao = null; p.certas = 0;
  renovarBrincadeiras(perfil);
  salvar(true);
  return p;
}

/** Matéria com um grupo começado e ainda aberta (a de grupo mais adiantado; em empate, a da ilha indicada). */
export function grupoComecado(perfil, ilhaDe = () => null, ilhaPreferida = null) {
  const { travas } = equilibrio(perfil);
  const feitas = m => { const p = perfil.progresso.estacoes[`${m}:${perfil.ajustes.dificuldade[m] || 1}`]; return p && p.sessao && p.indice < p.sessao.length ? p.indice : 0; };
  return Object.keys(AREAS).filter(m => feitas(m) > 0 && !travas[m]).sort((a, b) => feitas(b) - feitas(a) || (ilhaDe(b) === ilhaPreferida) - (ilhaDe(a) === ilhaPreferida))[0] || null;
}

export function guardarDesenho(tema, imagem) {
  const perfil = perfilAtivo();
  if (!perfil) return;
  const g = perfil.progresso.galeria;
  g.unshift({ tema, imagem, quando: new Date().toISOString() });
  g.length = Math.min(g.length, GALERIA_MAX);
  salvar(true);
}

// Grava com um pequeno atraso para juntar várias mudanças seguidas.
export function salvar(imediato = false) {
  if (!estado) return;
  estado.atualizadoEm = new Date().toISOString();
  clearTimeout(temporizador);
  const gravar = () => {
    try {
      for (let tentativa = 0; ; tentativa++) {
        try { localStorage.setItem(CHAVE, JSON.stringify(estado)); break; } catch (e) {
          // Sem espaço: os desenhos mais antigos da galeria saem primeiro (o progresso nunca)
          const comDesenhos = estado.perfis.filter(p => p.progresso.galeria && p.progresso.galeria.length);
          if (!comDesenhos.length || tentativa > 40) throw e;
          comDesenhos.sort((a, b) => b.progresso.galeria.length - a.progresso.galeria.length)[0].progresso.galeria.pop();
        }
      }
      armazenamentoDisponivel = true;
    } catch (erro) {
      armazenamentoDisponivel = false;
      console.warn('Não foi possível salvar o progresso.', erro);
    }
  };
  if (imediato) gravar(); else temporizador = setTimeout(gravar, 400);
}

export const obter = () => estado;
export const armazenamentoOk = () => armazenamentoDisponivel;

async function pedirArmazenamentoPersistente() {
  try {
    if (navigator.storage && navigator.storage.persist) await navigator.storage.persist();
  } catch { /* opcional */ }
}

// ---------- Perfis ----------
export function criarPerfil({ apelido, idadeInicial, aparencia }) {
  const perfil = normalizarPerfil({
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    apelido: apelido.trim().slice(0, 20),
    idadeInicial,
    aparencia,
    ajustes: ajustesPorIdade(idadeInicial),
    criadoEm: new Date().toISOString(),
  });
  estado.perfis.push(perfil);
  salvar(true);
  return perfil;
}

export function removerPerfil(id) {
  estado.perfis = estado.perfis.filter(p => p.id !== id);
  if (estado.perfilAtivoId === id) estado.perfilAtivoId = null;
  salvar(true);
}

export function perfilAtivo() {
  return estado.perfis.find(p => p.id === estado.perfilAtivoId) || null;
}

export function ativarPerfil(id) {
  estado.perfilAtivoId = id;
  salvar();
  return perfilAtivo();
}

// ---------- Progresso de missões ----------
export function progressoMissao(perfil, missaoId) {
  if (!perfil.progresso.missoes[missaoId]) {
    perfil.progresso.missoes[missaoId] = { etapa: 1, indiceAtividade: 0, concluidas: [], parcial: {}, concluida: false, vezesConcluida: 0 };
  }
  return perfil.progresso.missoes[missaoId];
}

export function reiniciarMissao(perfil, missaoId) {
  const anterior = perfil.progresso.missoes[missaoId];
  perfil.progresso.missoes[missaoId] = {
    etapa: 1, indiceAtividade: 0, concluidas: [], parcial: {}, concluida: false,
    vezesConcluida: anterior ? anterior.vezesConcluida : 0,
    refazer: anterior && Array.isArray(anterior.refazer) ? anterior.refazer : [], sessao: null,
  };
  salvar(true);
}

export function registrarPratica(perfil, entrada) {
  perfil.progresso.registro.push({ quando: new Date().toISOString(), ...entrada });
  if (perfil.progresso.registro.length > LIMITE_REGISTRO) {
    perfil.progresso.registro.splice(0, perfil.progresso.registro.length - LIMITE_REGISTRO);
  }
  salvar();
}

export function adicionarAoCaderno(perfil, figurinhaId) {
  if (!perfil.progresso.caderno.includes(figurinhaId)) {
    perfil.progresso.caderno.push(figurinhaId);
    salvar();
    return true;
  }
  return false;
}

// ---------- Revisão bíblica ----------
export function versiculoAprovado(id) {
  return !!(estado.revisaoBiblica[id] && estado.revisaoBiblica[id].aprovado);
}

export function definirAprovacao(id, aprovado) {
  estado.revisaoBiblica[id] = { aprovado, quando: new Date().toISOString() };
  salvar(true);
}

export function registrarVozReserva() {
  estado.avisos.vozReserva += 1;
  estado.avisos.ultimaVozReserva = new Date().toISOString();
  salvar();
}

// ---------- Cópia de segurança ----------
export function exportarJSON() {
  return JSON.stringify({ tipo: 'ilha-encantada-progresso', exportadoEm: new Date().toISOString(), estado }, null, 2);
}

export function importarJSON(texto) {
  const dados = JSON.parse(texto);
  if (!dados || dados.tipo !== 'ilha-encantada-progresso' || !dados.estado) {
    throw new Error('Este arquivo não é uma cópia de progresso da Ilha Encantada.');
  }
  estado = migrar(dados.estado);
  salvar(true);
  return estado;
}

export function apagarTudo() {
  estado = estadoPadrao();
  salvar(true);
  return estado;
}
