// A criança pode tocar no X em qualquer tela sem travar o jogo.
// Fecha durante "Muito bem!", na resposta errada e em "Grupo completo!", na "Missão cumprida!" e no "Vamos praticar", e confere que o boneco volta a andar e a barraca reabre.
// Uso: node testes/fechar.js   (precisa do servidor: python3 -m http.server 8123 dentro de ilha-encantada/)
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
  await Promise.all([caso('Muito bem!', 0, true, '.celebracao'), caso('resposta errada', 0, false, '.escudo-erro'), caso('Grupo completo!', 9, true, '.estrelas-grupo'),
    casoMissao('Missão cumprida!', false, '.retrato-conclusao'), casoMissao('Vamos praticar', true, '.painel-rolavel')]);
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); await b.close(); process.exit(falhas ? 1 : 0);
})();
