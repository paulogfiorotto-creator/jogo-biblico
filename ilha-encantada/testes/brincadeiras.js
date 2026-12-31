// Brincadeiras do boneco: joga cada uma, confere o limite de 3 e a ida para a atividade.
// uso: node testes/brincadeiras.js [pomar|escola|horizontes|descobertas|artes|mar|todas] [pasta-das-fotos]
const { chromium } = require('playwright');
const semGravacao = require('./gravadas.js');
const ILHAS = ['pomar', 'escola', 'horizontes', 'descobertas', 'artes', 'mar'];
const quais = !process.argv[2] || process.argv[2] === 'todas' ? ILHAS : [process.argv[2]];
const pasta = process.argv[3];
if (pasta) require('fs').mkdirSync(pasta, { recursive: true });
const perfil = ilha => ({ versao: 1, perfis: [{ id: 'p1', apelido: 'Teste', idadeInicial: 5, criadoEm: new Date().toISOString(),
  aparencia: { pele: 2, cabelo: 'cacheado', corCabelo: 1, roupa: 'camiseta', corRoupa: 0, corCalca: 0, acessorio: 'nenhum' },
  ajustes: { controle: 'joystick', ladoJoystick: 'esquerda', reduzirMovimento: false, silabasSegmentadas: true, dificuldade: {} },
  progresso: { introVista: true, marVisto: true, ilha, ilhasVisitadas: ILHAS.slice(0, 5), missoes: {}, historias: {}, estacoes: {}, posicoes: {} } }], perfilAtivoId: 'p1', preferencias: { narrador: 'pf_dora', musicaLigada: false } });
const falhas = [];
const confere = (ok, texto) => { console.log(`${ok ? 'ok   ' : 'FALHA'} ${texto}`); if (!ok) falhas.push(texto); };

async function jogar(navegador, ilha) {
  const p = await navegador.newPage({ viewport: { width: 1000, height: 640 } });
  p.on('pageerror', e => confere(false, `${ilha}: erro na página: ${e.message}`));
  await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, perfil(ilha));
  await p.goto('http://localhost:8123/index.html');
  await p.waitForFunction(() => window.__pronto && window.__app, null, { timeout: 60000 });
  await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await p.waitForFunction(i => window.__app.ilhaAtual === i && !document.querySelector('.cortina-viagem'), ilha, { timeout: 60000 });
  const pontos = await p.evaluate(() => window.__app.cena.mapa.pontos.filter(x => x.brincadeira).map(x => x.id));
  confere(pontos.length >= 3, `${ilha}: ${pontos.length} pontos de brincar`);
  const pescas = [];
  for (let vez = 0; vez < 3; vez++) {
    const id = pontos[vez];
    // chega perto (como a criança andando) e usa o botão de verdade
    const tipo = await p.evaluate(id => { const c = window.__app.cena, q = c.mapa.pontos.find(x => x.id === id); c.jogador.x = q.x; c.jogador.y = q.y + 6; c.jogador.alvo = null; return q.brincadeira; }, id);
    await p.waitForSelector('#btn-acao[data-tipo="brincar"]:not([hidden])', { timeout: 15000 });
    const cheias = await p.locator('.btn-acao-restam .cheia').count();
    confere(cheias === 3 - vez, `${ilha}/${tipo}: botão mostra ${cheias} de 3`);
    if (pasta) await p.screenshot({ path: `${pasta}/${ilha}-${vez}-${tipo}-a.png` });
    await p.evaluate(() => document.getElementById('btn-acao').click());
    if (tipo === 'pescar') {
      await p.waitForSelector('#btn-acao[data-tipo="puxar"]:not([hidden])', { timeout: 20000 });
      if (pasta) await p.screenshot({ path: `${pasta}/${ilha}-${vez}-${tipo}-b.png` });
      await p.evaluate(() => document.getElementById('btn-acao').click());
      await p.waitForFunction(n => window.__app.estado.obter().perfis[0].progresso.brincadeiras.feitas >= n || /pegou|escapou/.test(window.__app.cena.brincadeiras.atual?.fase || ''), vez + 1, { timeout: 15000 });
      await p.waitForTimeout(500);
      if (pasta) await p.screenshot({ path: `${pasta}/${ilha}-${vez}-${tipo}-c.png` });
      pescas.push(await p.evaluate(() => window.__app.cena.brincadeiras.atual?.pega));
    } else {
      await p.waitForTimeout(tipo === 'amoras' ? 1500 : 620);
      if (pasta) await p.screenshot({ path: `${pasta}/${ilha}-${vez}-${tipo}-b.png` });
    }
    await p.waitForFunction(n => window.__app.estado.obter().perfis[0].progresso.brincadeiras.feitas === n, vez + 1, { timeout: 20000 });
    confere(true, `${ilha}/${tipo}: brincadeira ${vez + 1} terminou`);
  }
  if (ilha === 'mar') confere(pescas.filter(x => x === true).length === 2 && pescas.filter(x => x === false).length === 1, `mar: pescaria com 2 peixes e 1 fuga (${pescas})`);
  // Depois da terceira, o jogo leva para a atividade sozinho
  await p.waitForFunction(() => !document.getElementById('camada-sobreposta').hidden, null, { timeout: 60000 });
  confere(true, `${ilha}: depois de 3, abriu a atividade em ${await p.evaluate(() => window.__app.ilhaAtual)}`);
  if (pasta) await p.screenshot({ path: `${pasta}/${ilha}-3-atividade.png` });
  // Saindo sem fazer, continua bloqueado; só o grupo completo devolve as 3
  const r = await p.evaluate(() => { const a = window.__app, pf = a.estado.obter().perfis[0]; const antes = a.estado.brincadeirasRestantes(pf); a.estado.registrarPratica(pf, { atividadeId: 'x', area: 'matematica', concluida: true }); const meio = a.estado.brincadeirasRestantes(pf); a.estado.progressoEstacao(pf, 'matematica', 1); a.estado.concluirGrupo(pf, 'matematica', 1); return [antes, meio, a.estado.brincadeirasRestantes(pf)]; });
  confere(r.join() === '0,0,3', `${ilha}: bloqueado (${r[0]}), 1 atividade não libera (${r[1]}), grupo completo libera (${r[2]})`);
  const mudas = semGravacao(await p.evaluate(() => window.__falasTeste));
  confere(!mudas.length, `${ilha}: tudo o que foi dito tem gravação ${mudas.slice(0, 3).join(' | ')}`);
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  await Promise.all(quais.map(i => jogar(b, i).catch(e => confere(false, `${i}: ${e.message.split('\n')[0]}`))));
  await b.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo');
  process.exit(falhas.length ? 1 : 0);
})();
