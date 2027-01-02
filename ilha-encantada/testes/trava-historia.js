// A história só avança quando a fala termina. Com a voz de verdade (acelerada 6 vezes para o teste não demorar):
//  1. tocar sem parar em "próximo" durante a fala não muda o quadro nem corta a voz;
//  2. quando a fala acaba, o botão abre; 3. quadro já ouvido fica livre; 4. ouvir de novo no meio não abre antes da hora;
//  5. a tela do aparelho apaga no meio da fala: ao voltar, a fala recomeça e o botão abre no fim;
//  6. as respostas esperam a pergunta; 7. os botões do "Vamos praticar" e o "Terminei" esperam a fala;
//  8. sem nenhum som possível (áudio bloqueado), o botão abre pelo relógio. O X funciona sempre.
// Uso: node testes/trava-historia.js [historia.daniel]   (servidor em localhost:8123; o nome da história é opcional)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ID = process.argv[2] || 'historia.daniel', H = JSON.parse(fs.readFileSync(path.join(__dirname, '../conteudo/historias.json'), 'utf8')).historias[ID];
const RAPIDEZ = 6;
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) falhas++; };

async function abrir(b, { semSom = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 640 }, serviceWorkers: 'block' }), p = await ctx.newPage();
  p.erros = []; p.on('pageerror', e => p.erros.push(e.message));
  await p.addInitScript(({ rapidez, semSom }) => {
    window.__testeSemVoz = true; window.__falasTeste = [];
    if (semSom) { window.AudioContext = window.webkitAudioContext = undefined; Object.defineProperty(window, 'speechSynthesis', { value: undefined }); }
    else {
      const comecar = AudioBufferSourceNode.prototype.start; window.__vozes = [];
      AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 0.9) { this.playbackRate.value = rapidez; window.__vozes.push({ inicio: performance.now(), dura: this.buffer.duration * 1000 / rapidez }); } return comecar.apply(this, a); };
    }
    localStorage.setItem('ilha-encantada:v1', JSON.stringify({ versao: 1, perfilAtivoId: 'p', preferencias: { narrador: 'pf_dora', musicaLigada: false },
      perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: {}, ajustes: { controle: 'tocar', dificuldade: { leitura: 1, matematica: 1 } }, progresso: { introVista: true, ilha: 'pomar' } }] }));
  }, { rapidez: RAPIDEZ, semSom });
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
  await p.mouse.click(500, 300);
  await p.evaluate(() => { const a = window.__app; return a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await p.waitForFunction(() => window.__app.ilhaAtual === 'pomar' && !document.querySelector('.cortina-viagem')); await p.waitForTimeout(600);
  await p.evaluate(id => { window.__testeSemVoz = false; window.__app.abrirHistoria(id); }, ID);
  await p.waitForSelector('.historia-ilustracao svg');
  p.proximo = p.locator('button[aria-label="Próximo quadro"]');
  p.pagina = () => p.evaluate(() => [...document.querySelectorAll('.pontos-pagina i')].findIndex(x => x.classList.contains('atual')) + 1);
  p.travado = (s = 'button[aria-label="Próximo quadro"]') => p.evaluate(s => document.querySelector(s).classList.contains('ouvindo'), s);
  p.abriu = (s = 'button[aria-label="Próximo quadro"]', ms = 20000) => p.waitForFunction(s => { const b = document.querySelector(s); return b && !b.classList.contains('ouvindo'); }, s, { timeout: ms, polling: 30 }).then(() => true).catch(() => false);
  return p;
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all([quadros(b), final(b), semNada(b)]);
  await b.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
})();

async function quadros(b) {
  const p = await abrir(b);
  // 1 e 2
  ok(await p.travado(), 'quadro 1: o botão de seguir começa fechado');
  for (let i = 0; i < 4; i++) { await p.proximo.click({ force: true }); await p.waitForTimeout(50); }     // dedo de verdade, no começo da fala
  // e toques sem parar até abrir (dentro da página, para nenhum cair depois que o botão já abriu)
  const toques = 4 + await p.evaluate(() => new Promise(fim => { let n = 0; const b = document.querySelector('button[aria-label="Próximo quadro"]'), r = setInterval(() => { if (b.classList.contains('ouvindo')) { b.click(); n++; } else { clearInterval(r); fim(n); } }, 50); }));
  const vozes1 = await p.evaluate(() => window.__vozes.length);
  ok(await p.pagina() === 1 && toques > 5, `${toques} toques durante a fala: continua no quadro ${await p.pagina()}`);
  ok(vozes1 === 2, `a fala não foi cortada nem recomeçou (${vozes1} gravações: a abertura e o quadro)`);
  const sobra = await p.evaluate(() => { const v = window.__vozes.at(-1); return performance.now() - v.inicio - v.dura; });
  ok(sobra > -120 && sobra < 900, `o botão abriu ${Math.round(sobra)} ms depois do fim da voz`);
  // 3
  await p.proximo.click({ force: true }); ok(await p.pagina() === 2 && await p.travado(), 'quadro 2: fechado outra vez');
  await p.locator('button[aria-label="Quadro anterior"]').click({ force: true }); await p.waitForTimeout(100);
  ok(await p.pagina() === 1 && !await p.travado(), 'voltar ao quadro 1, já ouvido: o botão fica livre');
  await p.proximo.click({ force: true }); ok(await p.pagina() === 2 && await p.travado(), 'o quadro 2, que não foi ouvido até o fim, continua fechado');
  // 4
  await p.waitForTimeout(700); await p.locator('#camada-sobreposta .btn-topo.ouvir').click({ force: true });
  const situacao = await p.evaluate(() => document.querySelector('#camada-sobreposta .btn-topo.ouvir').getAttribute('aria-label'));
  await p.waitForTimeout(150); ok(await p.travado(), `botão do som no meio da fala (${situacao}): o de seguir continua fechado`);
  if (!await p.evaluate(() => document.querySelector('#camada-sobreposta .btn-topo.ouvir').className.includes('falando'))) { await p.waitForTimeout(700); if (await p.travado()) await p.locator('#camada-sobreposta .btn-topo.ouvir').click({ force: true }); }
  ok(await p.abriu(), 'depois de ouvir até o fim, abre');
  // 5
  await p.proximo.click({ force: true }); await p.waitForTimeout(500);
  const esconder = sim => p.evaluate(s => { Object.defineProperty(document, 'hidden', { value: s, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, sim);
  await esconder(true); await p.waitForTimeout(1500); ok(await p.travado(), 'tela apagada no meio da fala: continua fechado');
  const antes = await p.evaluate(() => window.__vozes.length); await esconder(false);
  ok(await p.abriu() && await p.evaluate(() => window.__vozes.length) > antes, 'tela acesa: a fala recomeça sozinha e o botão abre no fim'); ok(await p.pagina() === 3, 'continua no mesmo quadro');
  ok(!p.erros.length, `quadros sem erros ${p.erros.join(' | ')}`); await p.context().close();
}

async function final(b) {
  const p = await abrir(b), total = H.quadros.filter(q => (q.minNivel || 1) <= 1).length;
  for (let i = 1; i <= total; i++) { await p.abriu(); await p.proximo.click({ force: true }); }
  // 6
  for (let n = 0; n < 2; n++) {
    await p.waitForSelector('.respostas:not(.resolvido)'); const id = await p.getAttribute('.respostas', 'data-pergunta');
    const caixas = p.locator('.respostas .caixa-opcao > :is(.opcao, .resposta)'), espera = await p.evaluate(() => document.querySelector('.respostas').classList.contains('ouvindo'));
    for (let k = 0; k < await caixas.count(); k++) await caixas.nth(k).click({ force: true });
    ok(espera && !await p.locator('.respostas .tentou, .respostas.resolvido').count(), `pergunta ${n + 1} (${id}): tocar antes de ela ser lida não vale como resposta`);
    await p.waitForFunction(() => !document.querySelector('.respostas').classList.contains('ouvindo'), null, { timeout: 15000 });
    const certa = id.startsWith('ordem-') ? null : H.perguntas.find(q => q.id === id).opcoes[0], nomes = await caixas.evaluateAll(l => l.map(x => x.getAttribute('aria-label')));
    const pos = nomes.map(x => H.quadros.findIndex(q => q.legenda === x));
    await caixas.nth(certa === null ? pos.indexOf(id === 'ordem-primeiro' ? Math.min(...pos) : Math.max(...pos)) : nomes.indexOf(typeof certa === 'number' ? String(certa) : certa.nome)).click({ force: true });
    await p.waitForFunction(q => { const r = document.querySelector('.respostas'); return !r || r.dataset.pergunta !== q; }, id, { timeout: 15000 });
  }
  // 7
  const gratidao = '.historia-nav.final .btn-grande.sol', voltar = '.historia-nav.final .btn-grande.biblia';
  await p.waitForSelector(gratidao); await p.locator(voltar).click({ force: true }); await p.locator(gratidao).click({ force: true });
  ok(await p.travado(voltar) && await p.travado(gratidao), '"Vamos praticar": os dois botões esperam a fala');
  ok(await p.abriu(gratidao) && await p.abriu(voltar), 'e abrem quando ela termina');
  await p.locator('#camada-sobreposta .btn-topo.ouvir').click({ force: true }); await p.waitForTimeout(150); ok(!await p.travado(voltar), 'ouvir de novo não fecha o que já abriu');
  await p.locator(gratidao).click({ force: true }); const terminei = '.historia-nav.final .btn-grande';
  await p.waitForFunction(() => /Terminei/.test(document.querySelector('.historia-nav.final').textContent)); ok(await p.travado(terminei), '"Terminei" espera a fala'); ok(await p.abriu(terminei), 'e abre no fim');
  await p.locator(terminei).click({ force: true }); ok(await p.waitForFunction(() => document.getElementById('camada-sobreposta').hidden, null, { timeout: 3000 }).then(() => true).catch(() => false), 'volta para a ilha');
  ok(await p.evaluate(id => window.__app.perfil.progresso.historias[id].vezes, ID) === 1, 'a história contou como ouvida');
  ok(!p.erros.length, `perguntas e fim sem erros ${p.erros.join(' | ')}`); await p.context().close();
}

async function semNada(b) {
  // 8 e X
  const q = await abrir(b, { semSom: true }), t1 = Date.now();
  ok(await q.travado() && await q.abriu(undefined, 15000), `sem nenhum som: o botão abre pelo relógio (${((Date.now() - t1) / 1000).toFixed(1)} s)`);
  await q.proximo.click({ force: true }); await q.locator('#camada-sobreposta .fechar').click({ force: true });
  ok(await q.waitForFunction(() => document.getElementById('camada-sobreposta').hidden, null, { timeout: 2000 }).then(() => true).catch(() => false), 'o X fecha mesmo durante a fala'); ok(!q.erros.length, `sem som, sem erros ${q.erros.join(' | ')}`); await q.context().close();
}
