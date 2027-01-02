// A criança pode tocar no X em qualquer tela sem travar o jogo.
// Fecha durante "Muito bem!", na resposta errada e em "Grupo completo!", na "Missão cumprida!", no "Vamos praticar" e nas perguntas das histórias, e confere que o boneco volta a andar e a barraca reabre.
// Uso: node testes/fechar.js   (precisa do servidor: python3 testes/servidor.py, dentro de ilha-encantada/)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ATIV = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/atividades/bandeiras.json'), 'utf8')).atividades.filter(a => a.nivel === 1 && a.mecanica === 'escolher-cartao');
const est = indice => ({ versao: 1, perfilAtivoId: 'p', preferencias: { musicaLigada: false }, perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: {}, ajustes: { controle: 'tocar', dificuldade: { bandeiras: 1 } }, progresso: { introVista: true, marVisto: true, ilha: 'escola', ilhasVisitadas: ['pomar', 'escola'], missoes: {}, historias: {},
  estacoes: { 'bandeiras:1': { grupo: 1, indice, parcial: {}, rodadas: 0, gruposFeitos: [], refazer: [], sessao: ATIV.slice(0, 10).map(a => a.id), certas: indice } } } }] });
let falhas = 0;
(async () => {
  const b = await chromium.launch();
  const caso = async (nome, indice, certa, esperarPor) => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const erros = []; p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, est(indice));
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); }); await p.waitForFunction(() => window.__app.ilhaAtual === 'escola' && !document.querySelector('.cortina-viagem'));
    const abrir = () => p.evaluate(() => { const a = window.__app; a.interagir({ id: 'bandeiras', estacao: 'bandeiras', tipo: 'estacao', x: a.cena.jogador.x, y: a.cena.jogador.y }); });
    await abrir(); const d = ATIV[indice].dados, i = certa ? d.resposta : (d.resposta + 1) % d.opcoes.length;
    await p.locator('.palco .caixa-opcao > button.cartao').nth(i).click(); await p.waitForSelector(esperarPor, { timeout: 9000 }); await p.waitForTimeout(250);
    await p.locator('#camada-sobreposta .fechar').click();
    const livre = await p.waitForFunction(() => !window.__app.emSobreposicao && document.getElementById('camada-sobreposta').hidden, null, { timeout: 2000 }).then(() => true).catch(() => false);
    const falasAntes = await p.evaluate(() => window.__falasTeste.length); await p.waitForTimeout(5600);
    const falou = await p.evaluate(n => window.__falasTeste.slice(n), falasAntes); const instrucoes = falou.filter(f => ATIV.some(a => a.instrucao === f));
    await abrir(); const reabriu = await p.waitForSelector('#camada-sobreposta .palco > *', { timeout: 4000 }).then(() => true).catch(() => false);
    const ok = livre && reabriu && !instrucoes.length && !erros.length; if (!ok) falhas++;
    console.log(`${ok ? '✔' : '✘'} X em "${nome}": volta para a ilha ${livre ? 'na hora' : 'NÃO'}, reabre a barraca: ${reabriu ? 'sim' : 'NÃO'}${instrucoes.length ? ', falou com a tela fechada: ' + instrucoes : ''} ${erros.join(' | ')}`);
    await p.close();
  };
  // Missão do Pomar: as atividades já estão feitas, falta só a festa e o "Vamos praticar"
  const casoMissao = async (nome, avancar, esperarPor) => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const erros = []; p.on('pageerror', e => erros.push(e.message));
    const ids = ['pomar.cesta.contar', 'pomar.cesta.colocar', 'pomar.cesta.repartir']; const e0 = est(0); const pr = e0.perfis[0].progresso; pr.ilha = 'pomar'; pr.estacoes = {};
    pr.missoes = { 'pomar.cesta': { concluida: false, indiceAtividade: 3, sessao: ids, concluidas: ids, refazer: [], parcial: {}, vezesConcluida: 0 } };
    await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, e0);
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); }); await p.waitForFunction(() => window.__app.ilhaAtual === 'pomar' && !document.querySelector('.cortina-viagem'));
    const abrir = () => p.evaluate(() => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(x => x.missao === 'pomar.cesta')); });
    await abrir(); await p.waitForSelector('.retrato-conclusao', { timeout: 9000 }); if (avancar) await p.locator('.celebracao .btn-grande').click(); await p.waitForSelector(esperarPor, { timeout: 5000 }); await p.waitForTimeout(250);
    await p.locator('#camada-sobreposta .fechar').click();
    const livre = await p.waitForFunction(() => !window.__app.emSobreposicao && document.getElementById('camada-sobreposta').hidden, null, { timeout: 2000 }).then(() => true).catch(() => false);
    await p.waitForTimeout(3000); await abrir(); const reabriu = await p.waitForSelector('#camada-sobreposta .palco > *', { timeout: 6000 }).then(() => true).catch(() => false);
    const ok = livre && reabriu && !erros.length; if (!ok) falhas++;
    console.log(`${ok ? '✔' : '✘'} X em "${nome}": volta para a ilha ${livre ? 'na hora' : 'NÃO'}, reabre a missão: ${reabriu ? 'sim' : 'NÃO'} ${erros.join(' | ')}`); await p.close();
  };
  // História da Bíblia: o X no meio de uma pergunta (ou da pista) fecha na hora, não conta como ouvida e, ao reabrir, a pergunta é outra
  const casoHistoria = async (nome, errar, sozinha) => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const erros = []; p.on('pageerror', e => erros.push(e.message));
    const e0 = est(0); e0.perfis[0].progresso.ilha = 'pomar'; Object.assign(e0.perfis[0].ajustes.dificuldade, { leitura: 1, matematica: 1 });
    await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, e0);
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); }); await p.waitForFunction(() => window.__app.ilhaAtual === 'pomar' && !document.querySelector('.cortina-viagem'));
    const H = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/historias.json'), 'utf8')).historias['historia.daniel'], quadros = H.quadros.filter(q => (q.minNivel || 1) <= 1).length;
    const irAsPerguntas = async () => {
      await p.evaluate(() => { window.__app.abrirHistoria('historia.daniel'); }); await p.waitForSelector('.historia-ilustracao svg');
      for (let i = 0; i < quadros; i++) {   // o botão só abre quando a fala termina
        await p.waitForSelector('button[aria-label="Próximo quadro"]:not(.ouvindo)');
        await p.locator('button[aria-label="Próximo quadro"]').click({ force: true }); await p.waitForTimeout(40);
      }
      await p.waitForSelector('.respostas'); return p.getAttribute('.respostas', 'data-pergunta');
    };
    let primeira = await irAsPerguntas(), pista = true;
    if (errar) {   // procura uma pergunta que mostra a cena como pista
      const comPista = q => { const x = H.perguntas.find(y => y.id === q); return x && x.tipo !== 'contar' && !x.semCena; };
      for (let k = 0; k < 12 && !comPista(primeira); k++) { await p.locator('#camada-sobreposta .fechar').click(); primeira = await irAsPerguntas(); }
      const certa = H.perguntas.find(y => y.id === primeira).opcoes[0].nome;
      await p.locator(`.respostas .resposta:not([aria-label="${certa}"])`).first().click(); await p.waitForSelector('.pista-cena');
      if (sozinha) pista = await p.waitForSelector('.pista-cena', { state: 'detached', timeout: 15000 }).then(() => true).catch(() => false);   // some sozinha depois da voz
    }
    await p.waitForTimeout(250); await p.locator('#camada-sobreposta .fechar').click();
    const livre = await p.waitForFunction(() => !window.__app.emSobreposicao && document.getElementById('camada-sobreposta').hidden, null, { timeout: 2000 }).then(() => true).catch(() => false);
    const antes = await p.evaluate(() => window.__falasTeste.length); await p.waitForTimeout(5000);
    const falou = (await p.evaluate(n => window.__falasTeste.slice(n), antes)).filter(f => JSON.stringify(H).includes(f));
    const contou = await p.evaluate(() => (window.__app.perfil.progresso.historias['historia.daniel'] || {}).vezes || 0), segunda = await irAsPerguntas();
    const ok = livre && pista && !contou && segunda !== primeira && !falou.length && !erros.length; if (!ok) falhas++;
    console.log(`${ok ? '✔' : '✘'} X em "${nome}": volta para a ilha ${livre ? 'na hora' : 'NÃO'}, ${contou ? 'CONTOU como ouvida' : 'não conta como ouvida'}, ao reabrir a pergunta é outra: ${segunda !== primeira ? 'sim' : 'NÃO'}${sozinha ? `, a pista some sozinha: ${pista ? 'sim' : 'NÃO'}` : ''}${falou.length ? ', falou com a tela fechada: ' + falou : ''} ${erros.join(' | ')}`); await p.close();
  };
  await Promise.all([caso('Muito bem!', 0, true, '.celebracao'), caso('resposta errada', 0, false, '.escudo-erro'), caso('Grupo completo!', 9, true, '.estrelas-grupo'),
    casoMissao('Missão cumprida!', false, '.retrato-conclusao'), casoMissao('Vamos praticar', true, '.painel-rolavel')]);
  // Internet lenta: as figuras demoram a chegar, e a criança toca duas vezes em "próximo" no último quadro
  const casoDoisToques = async () => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }); const erros = []; p.on('pageerror', e => erros.push(e.message));
    await p.route('**/conteudo/figuras.json', async r => { await new Promise(s => setTimeout(s, 9000)); await r.continue(); });
    const e0 = est(0); e0.perfis[0].progresso.ilha = 'pomar';
    await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, e0);
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); }); await p.waitForFunction(() => window.__app.ilhaAtual === 'pomar' && !document.querySelector('.cortina-viagem'));
    await p.evaluate(() => { window.__app.abrirHistoria('historia.daniel'); }); await p.waitForSelector('.historia-ilustracao svg');
    await p.waitForTimeout(700);                        // a tela termina de abrir
    const proximo = p.locator('button[aria-label="Próximo quadro"]'), total = await p.locator('.pontos-pagina i').count();
    for (let i = 1; i < total; i++) { await p.waitForSelector('button[aria-label="Próximo quadro"]:not(.ouvindo)'); await proximo.click({ force: true }); await p.waitForTimeout(60); }
    await p.waitForSelector('button[aria-label="Próximo quadro"]:not(.ouvindo)');
    const q = await proximo.boundingBox();
    for (let i = 0; i < 2; i++) { await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await p.waitForTimeout(40); }
    const esperou = await p.evaluate(() => !document.querySelector('.respostas'));
    await p.waitForSelector('.respostas', { timeout: 20000 }); await p.waitForTimeout(300);
    const feitas = await p.evaluate(() => window.__app.perfil.progresso.perguntasFeitas['historia.daniel'].length);
    const ok = esperou && feitas === 1 && !erros.length; if (!ok) falhas++;
    console.log(`${ok ? '✔' : '✘'} dois toques em "próximo" com internet lenta: ${feitas === 1 ? 'as perguntas começam uma vez só' : `as perguntas começaram ${feitas} vezes`}${esperou ? '' : ' (as figuras chegaram antes do toque: o teste não valeu)'} ${erros.join(' | ')}`); await p.close();
  };
  // O jogo acabou de abrir: a tela de "carregando" ainda está sumindo, e o primeiro toque já vale
  const casoPrimeiroToque = async () => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const erros = []; p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(e => {
      window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e));
      window.__toque = null; document.addEventListener('pointerdown', ev => { window.__toque = window.__toque || { sumindo: !!document.getElementById('carregando'), barrado: !!ev.target.closest('#carregando') }; }, true);
    }, est(0));
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto);
    await p.mouse.click(420, 240);
    const t = await p.evaluate(() => window.__toque), ok = t && !t.barrado && !erros.length; if (!ok) falhas++;
    console.log(`${ok ? '✔' : '✘'} primeiro toque assim que o jogo abre${t && t.sumindo ? ', com a tela de "carregando" ainda sumindo' : ' (a tela de "carregando" já tinha saído)'}: ${ok ? 'chega ao jogo' : 'PERDIDO'} ${erros.join(' | ')}`); await p.close();
  };
  await casoPrimeiroToque();
  await Promise.all([casoHistoria('pergunta da história', false), casoHistoria('pista da história', true), casoHistoria('pergunta depois da pista', true, true), casoDoisToques()]);
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); await b.close(); process.exit(falhas ? 1 : 0);
})();
