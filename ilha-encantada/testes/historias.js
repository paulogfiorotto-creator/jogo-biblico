// Teste automático (Playwright): abre todas as histórias da Bíblia em várias combinações de nível
// (leitura × matemática), passa todos os quadros, responde as perguntas e volta à ilha.
// Uso: servidor em ilha-encantada (python3 -m http.server 8123) e  node testes/historias.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const semGravacao = require('./gravadas.js');
const HIST = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/historias.json'), 'utf8')).historias;
const ACERVO = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/biblia-acervo.json'), 'utf8')).versiculos;
const COMBOS = [[1, 1], [1, 2], [2, 3], [3, 3]];
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) falhas++; };

(async () => {
  const b = await chromium.launch();
  // argumento opcional: número da combinação (0 a 3), para rodar em partes ao mesmo tempo
  for (const [leitura, mat] of process.argv[2] ? [COMBOS[Number(process.argv[2])]] : COMBOS) {
    const p = await b.newPage({ viewport: { width: 1000, height: 720 } });
    const erros = [];
    p.on('pageerror', e => erros.push(e.message));
    const aprovados = Object.fromEntries(Object.keys(ACERVO).map(id => [id, { aprovado: true }]));
    await p.addInitScript(({ leitura, mat, aprovados }) => {
      window.__testeSemVoz = true; window.__falasTeste = [];
      localStorage.setItem('ilha-encantada:v1', JSON.stringify({ versao: 1, perfilAtivoId: 'p', revisaoBiblica: aprovados, preferencias: { musicaLigada: false },
        perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: {}, ajustes: { controle: 'tocar', dificuldade: { leitura, matematica: mat } }, progresso: { introVista: true, ilha: 'pomar' } }] }));
    }, { leitura, mat, aprovados });
    await p.goto('http://localhost:8123/index.html');
    await p.waitForFunction(() => window.__pronto && window.__app);
    await p.waitForSelector('#carregando', { state: 'detached' });   // a tela de abertura some aos poucos e cobriria os primeiros toques
    await p.evaluate(() => { const a = window.__app; a.perfil = a.estado.ativarPerfil('p'); });
    for (const [id, h] of Object.entries(HIST)) {
      const quadros = h.quadros.filter(q => (q.minNivel || 1) <= leitura).length;
      const perguntas = (h.perguntas[String(mat)] || []);
      p.evaluate(i => { window.__fim = window.__app.abrirHistoria(i).then(() => 'ok'); }, id);
      await p.locator('#camada-sobreposta .historia-ilustracao, #camada-sobreposta svg').first().waitFor({ timeout: 10000 });
      // force: o botão pulsa ao fim da narração, e a criança não espera a animação para tocar
      for (let i = 1; i < quadros; i++) { await p.locator('button[aria-label="Próximo quadro"]').click({ force: true }); await p.waitForTimeout(60); }
      await p.locator('button[aria-label="Próximo quadro"]').click({ force: true });
      for (const q of perguntas) {
        await p.locator(`#camada-sobreposta .opcoes [aria-label="${q.resposta}"]`).click({ timeout: 8000 });
        await p.waitForTimeout(700);
      }
      await p.locator('#camada-sobreposta button:has-text("Voltar à ilha")').click({ timeout: 8000 });
      await p.evaluate(() => window.__fim);
      const vezes = await p.evaluate(i => (window.__app.perfil.progresso.historias[i] || {}).vezes, id);
      if (vezes !== 1) ok(false, `${id} (leitura ${leitura}, matemática ${mat}): não registrou a escuta`);
    }
    ok(!erros.length, `leitura ${leitura} × matemática ${mat}: ${Object.keys(HIST).length} histórias do começo ao fim, sem erros ${erros.join(' | ')}`);
    const mudas = semGravacao(await p.evaluate(() => window.__falasTeste));
    ok(!mudas.length, `tudo o que foi narrado tem gravação ${mudas.slice(0, 3).join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
