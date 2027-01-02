// Teste automático (Playwright): abre todas as histórias da Bíblia em várias combinações de nível
// (leitura × matemática), passa todos os quadros, responde as perguntas do final (errando uma vez em cada)
// e volta à ilha. Na primeira combinação, nenhum versículo foi aprovado pela família.
// Uso: servidor em ilha-encantada (python3 -m http.server 8123) e  node testes/historias.js [0 a 3]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const semGravacao = require('./gravadas.js');
const HIST = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/historias.json'), 'utf8')).historias;
const ACERVO = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/biblia-acervo.json'), 'utf8')).versiculos;
const COMBOS = [[1, 1, false], [1, 2, true], [2, 3, true], [3, 3, true]];
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) falhas++; };

/** A resposta certa, a partir do que está na tela e do banco de perguntas (a primeira opção do banco é a certa). */
function certaDe(h, id, nomes) {
  if (id.startsWith('ordem-')) {
    const pos = nomes.map(n => h.quadros.findIndex(q => q.legenda === n));
    return nomes[pos.indexOf(id === 'ordem-primeiro' ? Math.min(...pos) : Math.max(...pos))];
  }
  const o = h.perguntas.find(q => q.id === id).opcoes[0];
  return typeof o === 'number' ? String(o) : o.nome;
}

(async () => {
  const b = await chromium.launch();
  // argumento opcional: número da combinação (0 a 3), para rodar em partes ao mesmo tempo
  for (const [leitura, mat, comVersiculo] of process.argv[2] ? [COMBOS[Number(process.argv[2])]] : COMBOS) {
    const p = await b.newPage({ viewport: { width: 1000, height: 720 } });
    const erros = [];
    p.on('pageerror', e => erros.push(e.message));
    const aprovados = comVersiculo ? Object.fromEntries(Object.keys(ACERVO).map(id => [id, { aprovado: true }])) : {};
    await p.addInitScript(({ leitura, mat, aprovados }) => {
      window.__testeSemVoz = true; window.__falasTeste = [];
      localStorage.setItem('ilha-encantada:v1', JSON.stringify({ versao: 1, perfilAtivoId: 'p', revisaoBiblica: aprovados, preferencias: { musicaLigada: false },
        perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: {}, ajustes: { controle: 'tocar', dificuldade: { leitura, matematica: mat } }, progresso: { introVista: true, ilha: 'pomar' } }] }));
    }, { leitura, mat, aprovados });
    await p.goto('http://localhost:8123/index.html');
    await p.waitForFunction(() => window.__pronto && window.__app);
    await p.waitForSelector('#carregando', { state: 'detached' });   // a tela de abertura some aos poucos e cobriria os primeiros toques
    await p.evaluate(() => { const a = window.__app; a.perfil = a.estado.ativarPerfil('p'); });
    let respondidas = 0, pistas = 0, mudas = 0;
    const tipos = new Set();
    for (const [id, h] of Object.entries(HIST)) {
      const quadros = h.quadros.filter(q => (q.minNivel || 1) <= leitura).length;
      const vezes = id === 'historia.daniel' ? 3 : 1;   // uma delas é ouvida de novo: as perguntas têm de mudar
      const vistas = [];
      for (let vez = 1; vez <= vezes; vez++) {
        await p.evaluate(i => { window.__fim = window.__app.abrirHistoria(i).then(() => 'ok'); }, id);
        await p.locator('#camada-sobreposta .historia-ilustracao svg').first().waitFor({ timeout: 10000 });
        // force: o botão pulsa ao fim da narração, e a criança não espera a animação para tocar
        for (let i = 1; i <= quadros; i++) { await p.locator('button[aria-label="Próximo quadro"]').click({ force: true }); await p.waitForTimeout(40); }
        const quantas = leitura >= 3 ? 3 : 2;
        for (let n = 0; n < quantas; n++) {
          const caixa = p.locator('#camada-sobreposta .respostas:not(.resolvido)');
          await caixa.waitFor({ timeout: 8000 });
          const q = await caixa.getAttribute('data-pergunta');
          const botoes = caixa.locator('.cartao, .opcao');
          const nomes = await botoes.evaluateAll(l => l.map(x => x.getAttribute('aria-label')));
          const certa = certaDe(h, q, nomes);
          if (!nomes.includes(certa)) { ok(false, `${id}/${q}: a resposta certa (${certa}) não está na tela: ${nomes}`); continue; }
          vistas.push(q); respondidas++;
          const tipo = q.startsWith('ordem-') ? 'ordem' : h.perguntas.find(x => x.id === q).tipo;
          tipos.add(tipo);
          // erra primeiro: ouve a pista; quando ela vem com a cena, volta pelo botão
          const errada = botoes.nth(nomes.findIndex(x => x !== certa));
          await errada.click({ force: true });
          const pista = p.locator('.pista-cena');
          const semCena = tipo === 'ordem' || tipo === 'contar' || (h.perguntas.find(x => x.id === q) || {}).semCena;
          if (!semCena) {
            await pista.waitFor({ timeout: 4000 });
            if (!(await pista.locator('svg').first().innerHTML()).trim()) ok(false, `${id}/${q}: pista sem desenho`);
            pistas++;
            await pista.locator('button').click({ force: true });
            await pista.waitFor({ state: 'detached', timeout: 4000 });
          }
          if (nomes.length === 2) await p.waitForFunction(() => document.querySelector('.respostas .destaque'), null, { timeout: 4000 });
          await botoes.nth(nomes.indexOf(certa)).click({ force: true });
          await p.waitForFunction(q => { const r = document.querySelector('.respostas'); return !r || r.dataset.pergunta !== q || r.classList.contains('resolvido'); }, q, { timeout: 4000 });
        }
        await p.locator('#camada-sobreposta button:has-text("Voltar à ilha")').click({ timeout: 8000 });
        await p.evaluate(() => window.__fim);
      }
      const [ouvidas, guardadas] = await p.evaluate(i => { const pr = window.__app.perfil.progresso; return [(pr.historias[i] || {}).vezes, pr.perguntasFeitas[i]]; }, id);
      if (ouvidas !== vezes) ok(false, `${id} (leitura ${leitura}, matemática ${mat}): registrou ${ouvidas} escuta(s), e não ${vezes}`);
      if (guardadas.join() !== vistas.join()) ok(false, `${id}: perguntas guardadas (${guardadas}) diferentes das feitas (${vistas})`);
      if (vezes > 1) ok(new Set(vistas).size === vistas.length, `${id} ouvida ${vezes} vezes: ${vistas.length} perguntas, todas diferentes (${vistas.join(', ')})`);
    }
    ok(!erros.length, `leitura ${leitura} × matemática ${mat}${comVersiculo ? '' : ' (sem versículos aprovados)'}: ${Object.keys(HIST).length} histórias do começo ao fim, ${respondidas} perguntas (${[...tipos].join(', ')}), ${pistas} pistas com desenho, sem erros ${erros.join(' | ')}`);
    const falas = await p.evaluate(() => window.__falasTeste);
    ok(falas.filter(f => f.startsWith('Ouça com atenção')).length === 2, 'o aviso de que as perguntas mudaram só aparece quando a história se repete');
    const versiculos = falas.filter(f => Object.values(HIST).some(h => h.quadros.some(q => q.falaVersiculo && q.falaVersiculo === f))).length;
    ok(comVersiculo ? versiculos > 0 : versiculos === 0, comVersiculo ? `${versiculos} versículos aprovados lidos` : 'nenhum versículo lido sem a aprovação da família');
    const sem = semGravacao(falas);
    ok(!sem.length, `tudo o que foi narrado tem gravação ${sem.length ? `— faltam ${sem.length}: ${sem.slice(0, 3).join(' | ')}` : ''}`);
    await p.close();
  }
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
