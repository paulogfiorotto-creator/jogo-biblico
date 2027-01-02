// Oficina (área dos responsáveis): o portão só abre com a conta certa, toda aba abre sem erro nem texto quebrado,
// as histórias ouvidas aparecem pelo nome e "baixar todas as falas" guarda mesmo todos os pacotes no aparelho.
// Uso: node testes/oficina.js [pasta-das-fotos]   (precisa do servidor: python3 -m http.server 8123 dentro de ilha-encantada/)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const FOTOS = process.argv[2], VOZ = 'pf_dora';
const man = JSON.parse(fs.readFileSync(path.join(__dirname, `../audio/${VOZ}/manifesto.json`), 'utf8'));
const perfil = { versao: 1, perfilAtivoId: 'p', preferencias: { musicaLigada: false, narrador: VOZ }, perfis: [{ id: 'p', apelido: 'Teste', idadeInicial: 5, aparencia: {}, ajustes: { dificuldade: {} },
  progresso: { introVista: true, marVisto: true, ilha: 'pomar', estacoes: {}, historias: { 'historia.daniel': { vezes: 2 }, 'historia.cego': { vezes: 1 } } } }] };
let falhas = 0;
const ok = (certo, texto) => { if (!certo) falhas++; console.log(`${certo ? '✔' : '✘'} ${texto}`); };

(async () => {
  const b = await chromium.launch();
  for (const [nome, tela] of [['celular', { width: 390, height: 844 }], ['deitado', { width: 844, height: 390 }]]) {
    const ctx = await b.newContext({ viewport: tela, serviceWorkers: 'block' }), p = await ctx.newPage(), erros = []; p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(e => { window.__testeSemVoz = true; if (!localStorage.getItem('ilha-encantada:v1')) localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, perfil);
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(async () => { const { abrirPortaoAdulto } = await import('./js/oficina.js'); abrirPortaoAdulto(window.__app); });
    const conta = (await p.locator('.portao-pergunta p').first().textContent()).match(/(\d+) × (\d+)/).slice(1).map(Number);
    const digitar = async n => { for (const c of String(n)) await p.locator('.teclado-num button', { hasText: new RegExp(`^${c}$`) }).click(); await p.locator('.teclado-num button', { hasText: 'OK' }).click(); };
    await digitar(conta[0] * conta[1] + 1); const barrou = !(await p.locator('.oficina-abas').count());
    await digitar(conta[0] * conta[1]); await p.waitForSelector('.oficina-abas');
    ok(barrou, `${nome}: o portão barra a resposta errada e abre com a certa`);
    const abas = await p.locator('.oficina-abas button').evaluateAll(l => l.map(x => x.dataset.aba)), ruins = [];
    for (const aba of abas) {
      await p.locator(`.oficina-abas button[data-aba="${aba}"]`).click(); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const c = document.querySelector('.oficina-conteudo'); return { texto: c.innerText, larga: c.scrollWidth - c.clientWidth }; });
      if (!r.texto.trim() || /undefined|\bnull\b|NaN|\[object|\((s|es)\)/.test(r.texto) || r.larga > 2) ruins.push(`${aba}${r.larga > 2 ? ` (passa ${r.larga}px da largura)` : ''}`);
      if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `oficina-${nome}-${aba}.png`) });
    }
    ok(!ruins.length && !erros.length, `${nome}: as ${abas.length} abas abrem sem erro, sem texto quebrado e cabem na largura ${ruins.join(', ')} ${erros.join(' | ')}`);
    const total = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/historias.json'), 'utf8')).historias).length;
    await p.locator('.oficina-abas button[data-aba="sobre"]').click();
    ok((await p.locator('.oficina-conteudo').innerText()).includes(`${total} histórias da Bíblia`), `${nome}: a aba "Sobre" diz quantas histórias existem de verdade (${total})`);
    await p.locator('.oficina-abas button[data-aba="pratica"]').click();
    const pratica = await p.locator('.oficina-conteudo').innerText();
    ok(pratica.includes('Daniel na cova dos leões (2 vezes)') && /\(1 vez\)/.test(pratica), `${nome}: mostra pelo nome as histórias ouvidas`);
    if (nome === 'celular') {
      await p.locator('.oficina-abas button[data-aba="audio"]').click(); await p.getByText('Baixar todas as falas').waitFor();
      const promessa = await p.locator('.nota[role="status"]').innerText();
      ok(/só abre com internet/.test(promessa) && !/sem internet/i.test(promessa), 'onde o jogo não abre sem internet (como no link publicado), a Oficina não promete isso');
      await p.getByText('Baixar todas as falas').click();
      await p.waitForFunction(() => /Pronto|Não foi possível/.test(document.querySelector('.oficina-conteudo').innerText), null, { timeout: 120000 });
      const fim = await p.locator('.nota[role="status"]').innerText(), guardados = await p.evaluate(async () => (await (await caches.open('ilha-audio-v1')).keys()).map(r => new URL(r.url).pathname.split('/').pop()));
      const faltam = Object.values(man.pacotes).filter(x => !guardados.includes(x.arquivo));
      ok(fim.startsWith('Pronto') && !faltam.length, `baixa e guarda os ${guardados.length} pacotes de falas: "${fim}"${faltam.length ? ` (faltam ${faltam.length})` : ''}`);
      await p.route('**/*.mp3', r => r.abort()); await p.evaluate(() => caches.delete('ilha-audio-v1')); await p.getByText('Baixar todas as falas').click();
      await p.waitForFunction(() => /Não foi possível/.test(document.querySelector('.oficina-conteudo').innerText), null, { timeout: 15000 }).then(() => ok(true, 'sem conexão, avisa que não deu para baixar'), () => ok(false, 'sem conexão, NÃO avisou'));
    }
    await ctx.close();
  }
  // Endereço próprio, com o sw.js ativo: aí sim dá para prometer
  {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }), p = await ctx.newPage();
    await p.addInitScript(e => { window.__testeSemVoz = true; if (!localStorage.getItem('ilha-encantada:v1')) localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, perfil);
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app && navigator.serviceWorker.controller, null, { timeout: 60000 });
    const r = await p.evaluate(async () => (await import('./js/audio.js')).usoSemInternet());
    ok(r.abre && r.guarda, `com o sw.js ativo: abre sem internet e guarda as falas (${JSON.stringify(r)})`); await ctx.close();
  }
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); await b.close(); process.exit(falhas ? 1 : 0);
})();
