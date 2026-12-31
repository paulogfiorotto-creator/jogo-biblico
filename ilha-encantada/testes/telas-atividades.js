// Confere o layout de atividades de todas as mecânicas, matérias e níveis:
//  - nada que a criança precisa tocar está cortado, fora do quadro ou coberto;
//  - o conteúdo dos cartões cabe dentro deles;
//  - montar palavra, grade, mapa e escolher continuam podendo ser resolvidas;
//  - toda fala dita tem gravação nas duas vozes.
// Uso: node testes/telas-atividades.js [celular|empe|computador|tablet] [pasta-das-fotos-com-defeito] [quantas por grupo] [parte/partes, ex.: 1/3]
// FILTRO='expressão' testa só as atividades cujo conteúdo combina com ela (ex.: FILTRO='"id":"fin.3.52"')
// RESOLVER=todas resolve cada atividade até o fim, e não só a maior de cada grupo
// (precisa do servidor: python3 -m http.server 8123 dentro de ilha-encantada/)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const semGravacao = require('./gravadas.js'), resolverNaTela = require('./resolver.js');
const RAIZ = path.join(__dirname, '..');
const TELAS = { celular: [844, 390], empe: [390, 844], computador: [1200, 760], tablet: [820, 1180] };
const qual = process.argv[2] || 'celular', pasta = process.argv[3], porGrupo = Number(process.argv[4] || 2);
const [L, A] = TELAS[qual];
if (pasta) fs.mkdirSync(pasta, { recursive: true });

// As maiores de cada grupo (matéria + mecânica + nível): são as que mais correm risco de não caber
const grupos = new Map();
for (const f of fs.readdirSync(path.join(RAIZ, 'conteudo/atividades'))) {
  for (const a of JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/atividades', f), 'utf8')).atividades) {
    if (process.env.FILTRO && !new RegExp(process.env.FILTRO).test(JSON.stringify(a))) continue;
    const k = `${a.materia}|${a.mecanica}${a.dados && a.dados.modo ? ':' + a.dados.modo : ''}|${a.nivel}`;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(a);
  }
}
const peso = a => JSON.stringify(a.dados || a.itens || '').length + (a.instrucao || '').length;
const lista = [...grupos.values()].flatMap(g => g.sort((x, y) => peso(y) - peso(x)).slice(0, porGrupo).map((a, i) => ({ a, resolver: i === 0 || process.env.RESOLVER === 'todas' })))
  .filter((x, i) => { const [parte, partes] = (process.argv[5] || '1/1').split('/').map(Number); return i % partes === parte - 1; });

const est = { versao: 1, perfilAtivoId: 'p', preferencias: { musicaLigada: false }, perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: {}, ajustes: { controle: 'tocar', reduzirMovimento: true, dificuldade: {} }, progresso: { introVista: true, marVisto: true, ilha: 'escola', ilhasVisitadas: ['pomar', 'escola'], missoes: {}, historias: {}, estacoes: {} } }] };

async function resolver(p, a) {
  if (!await resolverNaTela(p, a, 4000)) return null;
  await p.locator('.celebracao').waitFor({ timeout: 9000 });
  return true;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: L, height: A } });
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, est);
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
  await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await p.waitForFunction(() => window.__app.ilhaAtual === 'escola' && !document.querySelector('.cortina-viagem'));
  const defeitos = { total: 0, set(id, t) { this.total++; console.log(`✘ ${id} ${t}`); } }; let vistas = 0, resolvidas = 0;
  for (const { a, resolver: deve } of lista) {
    const t0 = Date.now();
    try {
      await p.evaluate(a => {
        const app = window.__app, g = app.perfil.progresso; app.perfil.ajustes.dificuldade[a.materia] = a.nivel; g.estacoes = {};
        g.estacoes[`${a.materia}:${a.nivel}`] = { grupo: 1, indice: 0, parcial: {}, rodadas: 0, gruposFeitos: [], refazer: [], sessao: [a.id, a.id + '-fim'], certas: 0 };
        app.interagir({ id: a.materia, estacao: a.materia, tipo: 'estacao', x: app.cena.jogador.x, y: app.cena.jogador.y });
      }, { id: a.id, materia: a.materia, nivel: a.nivel });
      await p.waitForFunction(() => document.querySelector('#camada-sobreposta .palco > *'), null, { timeout: 8000 }); await p.waitForTimeout(260);
      const ruins = await p.evaluate(() => {
        const palco = document.querySelector('.palco'), q = palco.getBoundingClientRect(), saida = [];
        const nome = n => `${n.className.baseVal ?? n.className}`.split(' ')[0] || n.tagName;
        const visivel = n => { const r = n.getBoundingClientRect(), c = getComputedStyle(n); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.opacity !== '0'; };
        for (const n of palco.querySelectorAll('button, .encaixe, .classe-caixa, .cartao-alvo, .quadro-palavra, .mapa-quadro, .mapa-bandeira, .grade-topo > *')) {
          if (!visivel(n)) continue; const r = n.getBoundingClientRect();
          const fora = Math.max(q.left - r.left, r.right - q.right, q.top - r.top, r.bottom - q.bottom);
          if (fora > 3) saida.push(`${nome(n)} cortado em ${Math.round(fora)} px`);
        }
        for (const n of document.querySelectorAll('.palco button:not([disabled]), .rodape-atividade button:not([disabled])')) {
          if (!visivel(n)) continue; const r = n.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (!e || !(n.contains(e) || e.contains(n))) saida.push(`${nome(n)} coberto por ${e ? nome(e) : 'nada'}`);
          const folga = n.classList.contains('peca') ? 16 : 0;   // .peca::before alarga a área de toque
          if (Math.min(r.width, r.height) + folga < 39) saida.push(`${nome(n)} pequeno demais para o dedo (${Math.round(Math.min(r.width, r.height))} px)`);
        }
        for (const n of palco.querySelectorAll('.classe-caixa')) {   // o meio da caixa recebe o cartão; não pode ser o botão de som
          const r = n.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (e && e.closest('.btn-ouvir-opcao')) saida.push('o botão de som está no meio da caixa');
        }
        for (const n of palco.querySelectorAll('.cartao, .cartao-alvo')) if (visivel(n) && (n.scrollHeight > n.clientHeight + 6 || n.scrollWidth > n.clientWidth + 6)) saida.push(`conteúdo maior que ${nome(n)} (${n.scrollWidth - n.clientWidth}, ${n.scrollHeight - n.clientHeight})`);
        return [...new Set(saida)];
      });
      vistas++;
      if (ruins.length) { defeitos.set(a.id, `${a.materia} ${a.mecanica}${a.dados && a.dados.modo ? ':' + a.dados.modo : ''} n${a.nivel}: ${ruins.join('; ')}`); if (pasta) await p.screenshot({ path: path.join(pasta, `${qual}-${a.id}.png`) }); }
      if (deve) { const r = await resolver(p, a); if (r) resolvidas++; }
    } catch (e) { defeitos.set(a.id, `${a.materia} ${a.mecanica}: não abriu ou não resolveu (${e.message.split('\n')[0]})`); if (pasta) await p.screenshot({ path: path.join(pasta, `${qual}-${a.id}.png`) }); }
    await p.evaluate(() => document.querySelector('#camada-sobreposta .fechar')?.click());
    await p.waitForFunction(() => document.getElementById('camada-sobreposta').hidden, null, { timeout: 5000 }).catch(() => console.log('  (demorou para fechar)', a.id));
    if (process.env.TEMPOS) console.log(a.id, a.mecanica, Date.now() - t0, 'ms');
  }
  const ditas = await p.evaluate(() => window.__falasTeste), mudas = semGravacao(ditas);
  for (const m of mudas) defeitos.set('fala sem gravação,', m);
  console.log(`${qual}: ${new Set(ditas).size} falas diferentes ditas, ${mudas.length} sem gravação`);
  console.log(`${qual}: ${vistas} de ${lista.length} atividades abertas, ${resolvidas} resolvidas, ${defeitos.total} com defeito, erros de página: ${erros.length ? erros.join(' | ') : 'nenhum'}`);
  await b.close(); process.exit(defeitos.total || erros.length ? 1 : 0);
})();
