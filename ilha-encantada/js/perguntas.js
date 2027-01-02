// Perguntas do final das histórias da Bíblia: mudam a cada vez que a criança ouve a mesma história.
// Este arquivo só escolhe o que perguntar; quem desenha a tela é js/historia.js.
//
// Como escolhe: primeiro as perguntas que a criança ainda não viu; quando todas já apareceram, voltam
// as vistas há mais tempo. As perguntas da mesma vez são de tipos e de partes diferentes da história.

const ORDEM = ['ordem-primeiro', 'ordem-ultimo'];   // "Qual aconteceu primeiro?" e "por último?": cenas sorteadas a cada vez

function embaralhar(lista, sortear) {
  const nova = [...lista];
  for (let i = nova.length - 1; i > 0; i--) { const j = Math.floor(sortear() * (i + 1)); [nova[i], nova[j]] = [nova[j], nova[i]]; }
  return nova;
}

// Contar segue o nível de Matemática; as outras perguntas, o de Leitura
const nivelDe = (q, niveis) => (q.tipo === 'contar' ? niveis.matematica : niveis.leitura) || 1;

function cenasComLegenda(historia, leitura) {
  return historia.quadros.map((q, posicao) => ({ ...q, posicao })).filter(q => q.legenda && (q.minNivel || 1) <= leitura);
}

/** Todas as perguntas que esta criança já pode receber nesta história. */
export function perguntasVisiveis(historia, niveis) {
  const leitura = niveis.leitura || 1;
  const lista = historia.perguntas.filter(q => q.min <= nivelDe(q, niveis) && (q.minQuadro || 1) <= leitura);
  if (cenasComLegenda(historia, leitura).length >= 3) for (const id of ORDEM) lista.push({ id, tipo: 'ordem', quadro: null });
  return lista;
}

// A primeira resposta do banco é sempre a certa. No nível 1 aparecem só duas; "Sim" e "Não" não trocam de lugar.
function comRespostas(q, niveis, sortear) {
  const todas = q.opcoes.map((o, i) => ({ ...(typeof o === 'number' ? { n: o } : o), certa: i === 0 }));
  const visiveis = nivelDe(q, niveis) === 1 ? todas.slice(0, 2) : todas;
  return { ...q, opcoes: q.tipo === 'verdade' ? visiveis.sort((a, b) => (b.fig === 'sim') - (a.fig === 'sim')) : embaralhar(visiveis, sortear) };
}

function montarOrdem(q, historia, niveis, falas, sortear) {
  const leitura = niveis.leitura || 1, cenas = cenasComLegenda(historia, leitura);
  let sorteadas;
  if (leitura === 1) {
    // duas cenas que não são vizinhas: fica mais fácil lembrar qual veio antes
    const pares = [];
    for (let i = 0; i < cenas.length; i++) for (let j = i + 2; j < cenas.length; j++) pares.push([cenas[i], cenas[j]]);
    sorteadas = pares[Math.floor(sortear() * pares.length)];
  } else sorteadas = embaralhar(cenas, sortear).slice(0, 3).sort((a, b) => a.posicao - b.posicao);
  const primeiro = q.id === 'ordem-primeiro', certa = primeiro ? sorteadas[0] : sorteadas[sorteadas.length - 1];
  return {
    ...q, pergunta: falas[primeiro ? 'historia.primeiro' : 'historia.ultimo'], acerto: falas['historia.ordemAcerto'], pista: falas['historia.ordemPista'],
    opcoes: embaralhar(sorteadas.map(c => ({ nome: c.legenda, cena: c.ilustracao, certa: c === certa })), sortear),
  };
}

/**
 * Perguntas desta vez, já com as respostas embaralhadas e na ordem da história.
 * `feitas`: ids das perguntas que já apareceram nesta história, da mais antiga para a mais recente.
 */
export function escolherPerguntas(historia, niveis, feitas = [], { falas = {}, sortear = Math.random } = {}) {
  const visiveis = embaralhar(perguntasVisiveis(historia, niveis), sortear);
  const quantas = Math.min((niveis.leitura || 1) >= 3 ? 3 : 2, visiveis.length);
  const escolhidas = [];
  const diferente = (q, campo) => escolhidas.every(e => e[campo] !== q[campo]);
  while (escolhidas.length < quantas) {
    const restam = visiveis.filter(q => !escolhidas.includes(q));
    let grupo = restam.filter(q => !feitas.includes(q.id));
    if (!grupo.length) {
      // todas já apareceram: sorteia entre a metade vista há mais tempo
      const antigas = [...restam].sort((a, b) => feitas.indexOf(a.id) - feitas.indexOf(b.id)).slice(0, Math.ceil(restam.length / 2));
      grupo = restam.filter(q => antigas.includes(q));
    }
    escolhidas.push(grupo.find(q => diferente(q, 'tipo') && diferente(q, 'quadro')) || grupo.find(q => diferente(q, 'tipo')) || grupo[0]);
  }
  const lugar = q => (q.quadro === null ? Infinity : q.quadro);
  return escolhidas.sort((a, b) => (lugar(a) === lugar(b) ? 0 : lugar(a) - lugar(b)))
    .map(q => (q.tipo === 'ordem' ? montarOrdem(q, historia, niveis, falas, sortear) : comRespostas(q, niveis, sortear)));
}

/** Anota que a pergunta apareceu (a mais recente fica por último). */
export function anotarPergunta(feitas, id) {
  const i = feitas.indexOf(id);
  if (i >= 0) feitas.splice(i, 1);
  feitas.push(id);
}
