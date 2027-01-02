// Teste das perguntas do final das histórias (sem navegador): simula muitas escutas de cada história e confere
// que as perguntas mudam, que só voltam depois de todas aparecerem e que a resposta certa não fica sempre no mesmo lugar.
// Uso: node testes/perguntas.js
const fs = require('fs');
const path = require('path');
const ler = a => JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo', a), 'utf8'));
const HIST = ler('historias.json').historias;
const SISTEMA = ler('falas-sistema.json');
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) falhas++; };

// sorteio repetível: a mesma semente dá sempre o mesmo resultado
function semente(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

(async () => {
  const { perguntasVisiveis, escolherPerguntas, anotarPergunta } = await import('../js/perguntas.js');
  const falas = SISTEMA.falas || SISTEMA;
  const nomeDe = o => (o.n !== undefined ? String(o.n) : o.nome);
  let escutas = 0, cedo = 0, repetidasSeguidas = 0, semCerta = 0, iguais = 0, tipoIgual = 0, semFala = 0, ordemErrada = 0;
  const lugares = { 2: [0, 0], 3: [0, 0, 0] }, quantas = {}, porHistoria = [];
  for (const h of Object.values(HIST)) for (const nivel of [1, 2, 3]) {
    const niveis = { leitura: nivel, matematica: nivel };
    const total = perguntasVisiveis(h, niveis).length, ids = new Set(perguntasVisiveis(h, niveis).map(q => q.id));
    if (nivel === 1) porHistoria.push(total);
    for (let crianca = 0; crianca < 20; crianca++) {
      const sortear = semente(crianca * 977 + nivel * 31 + h.id.length * 7), feitas = [];
      let anterior = [];
      for (let vez = 0; vez < 14; vez++) {
        const vistas = new Set(feitas), lista = escolherPerguntas(h, niveis, feitas, { falas, sortear });
        escutas++; quantas[nivel] = lista.length;
        for (const q of lista) {
          if (vistas.has(q.id) && vistas.size + lista.filter(x => !vistas.has(x.id)).length < ids.size) cedo++;   // voltou antes de todas aparecerem
          if (anterior.includes(q.id)) repetidasSeguidas++;
          const certas = q.opcoes.filter(o => o.certa);
          if (certas.length !== 1) semCerta++;
          if (new Set(q.opcoes.map(nomeDe)).size !== q.opcoes.length || (q.tipo === 'ordem' && new Set(q.opcoes.map(o => o.cena)).size !== q.opcoes.length)) iguais++;
          if (![q.pergunta, q.acerto, q.pista].every(Boolean)) semFala++;
          if (q.tipo !== 'verdade') lugares[q.opcoes.length][q.opcoes.findIndex(o => o.certa)]++;
          if (q.tipo === 'ordem') {
            const pos = q.opcoes.map(o => h.quadros.findIndex(f => f.legenda === o.nome)), certa = pos[q.opcoes.findIndex(o => o.certa)];
            if (certa !== (q.id === 'ordem-primeiro' ? Math.min(...pos) : Math.max(...pos))) ordemErrada++;
          }
        }
        if (new Set(lista.map(q => q.tipo)).size < Math.min(2, lista.length)) tipoIgual++;
        lista.forEach(q => anotarPergunta(feitas, q.id));
        anterior = lista.map(q => q.id);
      }
      if (new Set(feitas).size !== ids.size) ok(false, `${h.id} nível ${nivel}: alguma pergunta nunca apareceu`);
    }
  }
  ok(Object.keys(HIST).length === 21, `21 histórias; ${Math.min(...porHistoria)} a ${Math.max(...porHistoria)} perguntas em cada uma já no nível 1`);
  ok(quantas[1] === 2 && quantas[2] === 2 && quantas[3] === 3, `perguntas por escuta: ${JSON.stringify(quantas)}`);
  ok(!cedo, `${escutas} escutas: nenhuma pergunta voltou antes de todas aparecerem (${cedo})`);
  ok(!repetidasSeguidas, `nenhuma pergunta apareceu em duas escutas seguidas (${repetidasSeguidas})`);
  ok(!semCerta && !iguais && !semFala, `sempre uma só resposta certa, respostas diferentes entre si e todas as falas (${semCerta}, ${iguais}, ${semFala})`);
  ok(!ordemErrada, `"qual aconteceu primeiro / por último" confere com a ordem da história (${ordemErrada})`);
  ok(tipoIgual / escutas < 0.05, `perguntas da mesma vez são de tipos diferentes (iguais em ${(tipoIgual / escutas * 100).toFixed(1)}%)`);
  for (const [n, l] of Object.entries(lugares)) { const t = l.reduce((a, b) => a + b, 0), p = l.map(x => x / t); ok(p.every(x => Math.abs(x - 1 / n) < 0.03), `com ${n} respostas, a certa cai em cada lugar por igual: ${p.map(x => `${(x * 100).toFixed(0)}%`).join(' / ')}`); }
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
