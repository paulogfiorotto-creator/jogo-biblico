// Missões de "Coragem e Bondade" nas mãos de uma criança de verdade: toques em qualquer lugar, rápidos e com dois dedos,
// fechar no X no meio de um passo e abrir de novo. A missão não pode travar: depois da bagunça, tem de chegar ao fim.
// Uso: servidor em ilha-encantada (python3 -m http.server 8123) e   node testes/missoes.js [parte/partes]   (ex.: 1/3)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), resolver = require('./resolver.js');
const RAIZ = path.join(__dirname, '..'), URL_JOGO = process.env.URL_JOGO || 'http://localhost:8123/index.html';
const todas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/atividades/virtudes.json'), 'utf8')).atividades.filter(a => a.mecanica === 'missao');
const [parte, partes] = (process.argv[2] || '1/1').split('/').map(Number), falhas = [];
const ok = (certo, msg) => { console.log(`${certo ? '✔' : '✘'} ${msg}`); if (!certo) falhas.push(msg); };

// Uma missão para cada jeito de jogar (subir, atravessar, lanterna, respirar, fila, usar na ordem, ir junto…)
const vistos = new Set(), escolhidas = [];
for (const a of todas) { const novos = a.dados.passos.map(x => x.t).filter(t => !vistos.has(t)); if (novos.length || a.nivel === 3 && a.grupo % 3 === 0 && !escolhidas.some(x => x.nivel === 3 && x.grupo === a.grupo)) { escolhidas.push(a); novos.forEach(t => vistos.add(t)); } }

const estado = { versao: 1, perfilAtivoId: 'p', preferencias: { musicaLigada: false }, perfis: [{ id: 'p', apelido: 'T', idadeInicial: 5, aparencia: { pele: 3, cabelo: 'cacheado', corCabelo: 0, roupa: 'camiseta', corRoupa: 3, corCalca: 1, acessorio: 'nenhum' },
  ajustes: { controle: 'tocar', reduzirMovimento: false, dificuldade: {} }, progresso: { tutorialVisto: true, missoes: {}, estacoes: {}, caderno: [], galeria: [], mecanicasVistas: ['missao'], ilhaAtual: 'artes', avancoInicial: {} } }] };

(async () => {
  const navegador = await chromium.launch(), ctx = await navegador.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true }), p = await ctx.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); }, estado);
  await p.goto(URL_JOGO); await p.waitForFunction(() => window.__pronto && window.__app);
  await p.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await p.waitForFunction(() => window.__app.ilhaAtual && !document.querySelector('.cortina-viagem'));
  const cdp = await ctx.newCDPSession(p), fechada = () => p.waitForFunction(() => document.getElementById('camada-sobreposta').hidden, null, { timeout: 6000 }).then(() => true, () => false);
  const abrir = async a => {
    await p.evaluate(a => {
      const app = window.__app, g = app.perfil.progresso; app.perfil.ajustes.dificuldade[a.materia] = a.nivel; g.estacoes = {};
      g.estacoes[`${a.materia}:${a.nivel}`] = { grupo: 1, indice: 0, parcial: {}, rodadas: 0, gruposFeitos: [], refazer: [], sessao: [a.id, `${a.id}-fim`], certas: 0 };
      app.interagir({ id: a.materia, estacao: a.materia, tipo: 'estacao', x: app.cena.jogador.x, y: app.cena.jogador.y });
    }, a);
    await p.waitForFunction(() => document.querySelector('#camada-sobreposta .missao-cena'), null, { timeout: 8000 });
  };
  let semente = 7; const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const baguncar = async ms => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) {
      const r = await p.locator('#camada-sobreposta .missao-cena').boundingBox({ timeout: 400 }).catch(() => null); if (!r) return;
      const ponto = () => ({ x: r.x + 6 + acaso() * (r.width - 12), y: r.y + 6 + acaso() * (r.height - 12) }), dedos = acaso() < .3 ? [ponto(), ponto()] : [ponto()];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos.map((d, id) => ({ ...d, id })) });
      if (acaso() < .3) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos.map((d, id) => ({ x: d.x + 30, y: d.y - 10, id })) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(40 + acaso() * 90);
    }
  };
  for (const a of escolhidas.filter((_, i) => i % partes === parte - 1)) {
    const jeito = a.dados.passos.map(x => x.t).join(', '); let certo = true, detalhe = '';
    try {
      // 1) fecha no meio de um passo, com a criança tocando
      await abrir(a); await baguncar(500); await p.evaluate(() => document.querySelector('#camada-sobreposta .fechar')?.click());
      if (!await fechada()) { certo = false; detalhe = 'não fechou no X'; }
      // 2) abre de novo, bagunça e depois joga até o fim
      if (certo) {
        await abrir(a); await baguncar(2200);
        if (!await p.locator('.celebracao').count()) await resolver(p, a, 5000);
        await p.locator('.celebracao').waitFor({ timeout: 15000 });
        await p.evaluate(() => document.querySelector('#camada-sobreposta .fechar')?.click()); if (!await fechada()) { certo = false; detalhe = 'não fechou no fim'; }
      }
    } catch (e) { certo = false; detalhe = e.message.split('\n')[0]; await p.screenshot({ path: path.join(process.env.SAIDA || '/tmp', `missao-${a.id}.png`) }); await p.evaluate(() => document.querySelector('#camada-sobreposta .fechar')?.click()).catch(() => {}); await fechada(); }
    if (erros.length) { certo = false; detalhe += ` erros: ${erros.splice(0).join(' | ')}`; }
    ok(certo, `${a.id} ${a.titulo} (${jeito})${detalhe ? `: ${detalhe}` : ''}`);
  }
  // o mundo continua vivo depois de tudo
  const anda = await p.evaluate(async () => { const j = window.__app.cena.jogador, x = j.x; window.__app.cena.destino?.(x + 60, j.y); return !document.querySelector('.cortina-viagem') && document.getElementById('camada-sobreposta').hidden; });
  ok(anda, 'a ilha volta ao normal depois das missões');
  await navegador.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
})();
