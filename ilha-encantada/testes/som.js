// Botões de som com a voz DE VERDADE ligada: mede o que sai no alto-falante depois de cada toque.
// (Os outros testes rodam sem voz; foi por isso que o botão mudo passou despercebido por eles.)
// Uso: servidor em ilha-encantada (python3 testes/servidor.py) e
//      node testes/som.js [dados|telas|outras|musica|historias|copia|lenta|tudo]
//   dados   toda resposta tem fala, e toda fala do jogo tem gravação nas duas vozes
//   telas   botão de ouvir no mundo e nas atividades, e o som de cada resposta
//   outras  botão de ouvir na mochila, nas histórias e em "Vamos praticar"
//   musica  sons de instrumento e nota nos cartões
//   historias  história inteira: quadro narrado, pergunta do final lida e som em cada resposta; na segunda escuta, outra pergunta
//   copia   na segunda visita as falas saem do aparelho, mesmo onde o sw.js não é permitido
//   lenta   internet de 3 Mb/s e de 1,5 Mb/s, sem cópia guardada no aparelho (como no link publicado)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), URL_JOGO = process.env.URL_JOGO || 'http://localhost:8123/index.html';
const parte = process.argv[2] || 'tudo', falhas = [];
const ok = (certo, msg) => { console.log(`${certo ? '✔' : '✘'} ${msg}`); if (!certo) falhas.push(msg); };
const atividades = fs.readdirSync(path.join(RAIZ, 'conteudo/atividades')).flatMap(f => JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/atividades', f), 'utf8')).atividades);
const achar = id => atividades.find(a => a.id === id);

function dados() {
  // Resposta com palavra, preço ou hora tem de falar. Só figura pode ficar sem som, e apenas nestes casos, em que a
  // pergunta já é ouvida e o nome da resposta não existe ("qual montinho tem menos?") ou seria a própria resposta.
  const SEM_NOME = ['bandeira', 'pos', 'moedas', 'forma', 'rosa', 'pontos', 'fig', 'som'], sem = [], mudas = {};
  const partes = o => (Array.isArray(o) ? o.flatMap(partes) : o.itens ? o.itens.flatMap(partes) : [o]);
  for (const a of atividades) {
    const d = a.dados || {}, lista = a.mecanica === 'escolher-cartao' ? d.opcoes : a.mecanica === 'ordenar' ? d.itens : null;
    if (!lista) continue;
    if (Array.isArray(d.falas)) { if (d.falas.length !== lista.length || d.falas.some(f => !f || !String(f).trim())) sem.push(a.id); continue; }
    if (lista.flatMap(partes).every(o => SEM_NOME.includes(o.t) && !/\D/.test(o.rotulo || ''))) mudas[a.materia] = (mudas[a.materia] || 0) + 1; else sem.push(a.id);
  }
  ok(!sem.length, `${atividades.length} atividades: toda resposta com palavra, preço ou hora tem fala${sem.length ? ` (faltam em ${sem.length}: ${sem.slice(0, 5)})` : ''}`);
  console.log(`  só figura, sem alto-falante na resposta: ${JSON.stringify(mudas)}`);
  const plano = JSON.parse(execFileSync('python3', ['-c', 'import json, sys; sys.path.insert(0, sys.argv[1]); from falas_faltando import pacotes; print(json.dumps(pacotes()))', path.join(RAIZ, 'ferramentas')], { encoding: 'utf8', maxBuffer: 1e8 }));
  for (const voz of ['pf_dora', 'pm_alex']) {
    const saida = execFileSync('python3', [path.join(RAIZ, 'ferramentas/falas_faltando.py'), voz], { encoding: 'utf8' }), n = Number(/total: (\d+)/.exec(saida)[1]);
    ok(n === 0, `${voz}: ${n} falas do jogo sem gravação`);
    const man = JSON.parse(fs.readFileSync(path.join(RAIZ, 'audio', voz, 'manifesto.json'), 'utf8'));
    const errados = Object.values(man.pacotes).filter(p => !fs.existsSync(path.join(RAIZ, 'audio', voz, p.arquivo)) || fs.statSync(path.join(RAIZ, 'audio', voz, p.arquivo)).size !== p.bytes);
    ok(!errados.length, `${voz}: ${Object.keys(man.pacotes).length} pacotes no lugar e do tamanho certo`);
    // Cada fala começa num MP3 de verdade e está no pacote da parte do jogo que a usa (ou no pacotinho de curtas ao lado dele)
    const bytes = Object.fromEntries(Object.entries(man.pacotes).map(([n, p]) => [n, fs.readFileSync(path.join(RAIZ, 'audio', voz, p.arquivo))]));
    const mp3 = (b, i) => b.toString('latin1', i, i + 3) === 'ID3' || (b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0);
    const ruins = [], longe = [];
    for (const [t, ref] of Object.entries(man.falas)) for (let i = 0; i < ref.length; i += 3) { const b = bytes[ref[i]]; if (!b || ref[i + 1] + ref[i + 2] > b.length || !mp3(b, ref[i + 1])) ruins.push(t); }
    for (const [nome, textos] of plano) for (const t of textos) if (!(man.falas[t] || []).some(x => x === nome || x === `${nome}.curtas`)) longe.push(`${nome}: ${t}`);
    // As falas de cada atividade estão entre os pacotes que o jogo carrega para aquele nível: base, <matéria>-comum e <matéria>-<nível>
    const fora = [], tam = t => (man.falas[t] || [])[2] || 0; let repetido = 0;
    for (const a of atividades) for (const t of [a.instrucao, a.demo, a.acerto, ...(a.dados?.falas || []), ...(a.dados?.passos || []).flatMap(x => [x.fala, x.falaAcao, x.depois])].flat()) {
      if (typeof t !== 'string' || !t.trim()) continue;
      const ref = man.falas[t.replace(/\s+/g, ' ').trim()] || [], perto = ['base', `${a.materia}-comum`, `${a.materia}-${a.nivel}`];
      if (!ref.some(x => typeof x === 'string' && perto.includes(x.replace('.curtas', '')))) fora.push(`${a.id}: ${t}`);
    }
    for (const [t, ref] of Object.entries(man.falas)) { const m = ref.filter(x => typeof x === 'string' && /-(\d|comum)$/.test(x)).map(x => x.replace(/-\w+$/, '')); if (new Set(m).size < m.length) repetido += tam(t); }
    ok(!fora.length && !repetido, `${voz}: a narração de cada atividade desce junto com o nível dela, sem fala repetida na matéria${fora.length ? ` (${fora.length} longe: ${fora.slice(0, 3)})` : ''}${repetido ? ` (${repetido} bytes repetidos)` : ''}`);
    ok(!ruins.length && !longe.length, `${voz}: toda fala começa no ponto certo e está no pacote de quem a usa${ruins.length + longe.length ? ` (${ruins.length} ruins, ${longe.length} longe: ${[...ruins, ...longe].slice(0, 3)})` : ''}`);
  }
}

async function abrir(navegador, { ilha = 'escola', mbps = 0, url = URL_JOGO, antes = null } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 1180, height: 740 }, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', e => p.erros.push(e.message)); p.setDefaultTimeout(20000);
  if (antes) await p.addInitScript(antes);
  await p.addInitScript(ilha => {
    window.__testeSemVoz = true;      // só para o jogo abrir window.__app; desligado antes do primeiro toque
    // medidor ligado à saída de som, e registro do que foi tocado
    const ligar = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (d, ...r) {
      if (d instanceof AudioDestinationNode) { const c = this.context; if (!c.__med) { c.__med = c.createAnalyser(); c.__med.fftSize = 2048; (window.__saidas ||= []).push(c); } ligar.call(this, c.__med); }
      return ligar.call(this, d, ...r);
    };
    window.__nivel = () => Math.max(0, ...(window.__saidas || []).map(c => { const a = new Float32Array(2048); c.__med.getFloatTimeDomainData(a); return Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length); }));
    window.__gravacoes = 0; window.__aparelho = [];
    const comecar = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 0.25) { window.__gravacoes++; window.__ultima = performance.now(); } return comecar.apply(this, a); };
    if (window.speechSynthesis) speechSynthesis.speak = f => { if (f.text) window.__aparelho.push(f.text); };
    const perfil = { id: 'p1', apelido: 'Teste', idadeInicial: 5, criadoEm: new Date().toISOString(), aparencia: {}, ajustes: { controle: 'tocar', reduzirMovimento: true, dificuldade: {} },
      progresso: { introVista: true, marVisto: true, ilha, ilhasVisitadas: ['pomar', ilha], regioesVistas: [`ilha-${ilha}`], missoes: {}, historias: {}, estacoes: {} } };
    localStorage.setItem('ilha-encantada:v1', JSON.stringify({ versao: 1, perfis: [perfil], perfilAtivoId: 'p1', preferencias: { narrador: 'pf_dora', musicaLigada: false } }));
  }, ilha);
  if (mbps) { const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: mbps * 125000, uploadThroughput: 125000 }); }
  await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => window.__pronto && window.__app, null, { timeout: 180000 });
  await p.evaluate(() => { window.__testeSemVoz = false; });
  p.dedo = async alvo => { const l = typeof alvo === 'string' ? p.locator(alvo).first() : alvo; await l.waitFor(); const q = await l.boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); };
  await p.waitForSelector('#carregando', { state: 'detached' });
  await p.dedo('#tela-inicio .perfil-cartao');
  await p.waitForFunction(i => window.ilha.ilhaAtual === i && !document.querySelector('.cortina-viagem'), ilha, { timeout: 180000 });
  /** Toca (ou abre a tela) e devolve em quanto tempo saiu som, se foi gravação e se a voz do aparelho precisou entrar. */
  p.ouvir = async (alvo, limite = 5000, sintetizado = false) => {
    // Som sintetizado (nota, instrumento) não conta como gravação: espera o silêncio para saber que é ele que está tocando
    if (sintetizado) await p.waitForFunction(() => { if (window.__nivel() > 0.002) window.__calado = 0; else window.__calado ||= performance.now(); return window.__calado && performance.now() - window.__calado > 300; }, null, { timeout: 15000, polling: 40 }).catch(() => {});
    const antes = await p.evaluate(() => [window.__gravacoes, window.__aparelho.length]);
    const t0 = Date.now(), acao = typeof alvo === 'function' ? alvo() : p.dedo(alvo);
    // gravação nova começou e, um instante depois (o medidor guarda 46 ms), há som saindo
    const saiu = await p.waitForFunction(([g, sintetizado]) => (sintetizado || (window.__gravacoes > g && performance.now() - window.__ultima > 60)) && window.__nivel() > 0.004, [antes[0], sintetizado], { timeout: limite, polling: 30 }).then(() => Date.now() - t0, () => null);
    await acao;
    const d = await p.evaluate(a => [window.__gravacoes - a[0], window.__aparelho.slice(a[1])], antes);
    return { ms: saiu, gravacoes: d[0], aparelho: d[1] };
  };
  p.conferir = async (nome, alvo, limite) => { const r = await p.ouvir(alvo, limite); ok(r.ms !== null && r.gravacoes > 0 && !r.aparelho.length, `${nome}: ${r.ms === null ? 'SILÊNCIO' : `som em ${r.ms} ms`}${r.aparelho.length ? `, voz do aparelho (${r.aparelho})` : ''}`); return r; };
  /** Abre uma atividade como se a criança tivesse chegado à barraca. */
  p.atividade = async a => {
    await p.evaluate(a => {
      const app = window.ilha, g = app.perfil.progresso; app.perfil.ajustes.dificuldade[a.materia] = a.nivel; g.estacoes = {};
      g.estacoes[`${a.materia}:${a.nivel}`] = { grupo: 1, indice: 0, parcial: {}, rodadas: 0, gruposFeitos: [], refazer: [], sessao: [a.id, a.id + '-fim'], certas: 0 };
      const m = app.cena.mapa.pontos.find(q => q.estacao === a.materia) || { id: a.materia, estacao: a.materia, tipo: 'estacao' };
      window.__abrir({ ...m, estacao: a.materia, x: app.cena.jogador.x, y: app.cena.jogador.y });
    }, { id: a.id, materia: a.materia, nivel: a.nivel });
    await p.waitForSelector('#camada-sobreposta .palco > *');
  };
  await p.evaluate(() => { window.__abrir = poi => window.__app.interagir(poi); });
  return p;
}
const fechar = async p => { await p.evaluate(() => document.querySelector('#camada-sobreposta .fechar')?.click()); await p.waitForFunction(() => document.getElementById('camada-sobreposta').hidden); };

async function telas(b) {
  const p = await abrir(b);
  await p.waitForTimeout(400);
  await p.conferir('mundo: botão de ouvir', '#btn-ouvir');
  for (const [id, nome] of [['mat.1.01', 'Matemática'], ['fis.2.22', 'Física (a da foto)'], ['ast.2.01', 'Astronomia'], ['lei.2.01', 'Leitura']]) {
    const a = achar(id);
    await p.conferir(`${nome} ${id}: a pergunta é lida sozinha`, () => p.atividade(a), 6000);
    for (const vez of [1, 2, 3]) await p.conferir(`${nome} ${id}: botão de cima, toque ${vez}`, '.btn-topo.ouvir');
    const n = await p.locator('.btn-ouvir-opcao').count();
    for (let i = 0; i < n; i++) await p.conferir(`${nome} ${id}: som da resposta ${i + 1}`, p.locator('.btn-ouvir-opcao').nth(i));
    if (id === 'fis.2.22') ok(n === a.dados.opcoes.length, `${id}: ${n} respostas com alto-falante`);
    ok(!await p.locator('.cartao.certa, .cartao.tentou, .celebracao').count(), `${nome} ${id}: ouvir a resposta não conta como escolher`);
    await fechar(p);
  }
  ok(!p.erros.length, `telas de atividade sem erro ${p.erros}`); await p.context().close();
}

async function outras(b) {
  const p = await abrir(b);
  await p.dedo('#btn-mochila');
  await p.conferir('mochila: botão de ouvir', '#camada-sobreposta .btn-topo.ouvir');
  await p.dedo(p.getByText('Histórias da Bíblia').first());
  await p.conferir('lista de histórias: botão de ouvir', '#camada-sobreposta .btn-topo.ouvir');
  await p.conferir('história: narração começa sozinha', '.cartao-historia', 8000);
  for (const vez of [1, 2]) await p.conferir(`história: botão de ouvir, toque ${vez}`, '#camada-sobreposta .btn-topo.ouvir');
  await p.waitForSelector('.historia-nav button[aria-label="Próximo quadro"]:not(.ouvindo)', { timeout: 40000 });
  await p.dedo('.historia-nav button[aria-label="Próximo quadro"]');
  await p.conferir('história, quadro 2: botão de ouvir', '#camada-sobreposta .btn-topo.ouvir');
  await fechar(p);
  // Última atividade do grupo → "Vamos praticar"
  const a = atividades.find(x => x.materia === 'matematica' && x.nivel === 1 && x.mecanica === 'escolher-cartao');
  await p.evaluate(a => { const app = window.ilha, g = app.perfil.progresso; app.perfil.ajustes.dificuldade.matematica = 1; g.estacoes = { 'matematica:1': { grupo: 1, indice: 0, parcial: {}, rodadas: 0, gruposFeitos: [], refazer: [], sessao: [a], certas: 9 } }; window.__abrir(app.cena.mapa.pontos.find(q => q.estacao === 'matematica')); }, a.id);
  await p.waitForSelector('#camada-sobreposta .palco > *');
  await p.dedo(p.locator('.palco .caixa-opcao > button.cartao').nth(a.dados.resposta));
  const seguir = p.locator('#camada-sobreposta button:has-text("Continuar"), #camada-sobreposta button:has-text("Próxima")').first();
  await seguir.waitFor({ timeout: 12000 });
  await p.conferir('"Vamos praticar": lido sozinho', async () => { await p.dedo(seguir); await p.locator('.selo-praticar').waitFor({ timeout: 12000 }); }, 6000);
  await p.conferir('"Vamos praticar": botão de ouvir', '#camada-sobreposta .btn-topo.ouvir');
  ok(!p.erros.length, `mochila, história e "Vamos praticar" sem erro ${p.erros}`); await p.context().close();
}

async function musica(b) {
  const p = await abrir(b, { ilha: 'artes' });
  const comSom = atividades.filter(a => a.materia === 'musica' && JSON.stringify(a.dados || {}).includes('"t":"som"'));
  const escolhidas = ['escolher-cartao', 'ordenar', 'classificar'].map(m => comSom.find(a => a.mecanica === m)).filter(Boolean);
  for (const a of escolhidas) {
    await p.atividade(a); await p.waitForTimeout(300);
    const alvos = p.locator('#camada-sobreposta .arte-som, #camada-sobreposta .btn-ouvir-opcao'), n = await alvos.count();
    for (let i = 0; i < Math.min(n, 4); i++) { const r = await p.ouvir(alvos.nth(i), 5000, true); ok(r.ms !== null, `Música ${a.id} (${a.mecanica}): alto-falante ${i + 1} ${r.ms === null ? 'SILÊNCIO' : `som em ${r.ms} ms`}`); }
    ok(n > 0, `Música ${a.id}: ${n} alto-falantes`);
    await fechar(p);
  }
  ok(!p.erros.length, `Música sem erro ${p.erros}`); await p.context().close();
}

// História inteira com a voz ligada: o quadro é narrado, a pergunta do final é lida e cada resposta tem som. Duas escutas: a segunda avisa que as perguntas mudaram
async function historias(b) {
  // a história só avança quando a fala termina (testes/trava-historia.js): aqui a voz anda 5 vezes mais depressa
  const depressa = () => { const comecar = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 1.5) this.playbackRate.value = 5; return comecar.apply(this, a); }; };
  const p = await abrir(b, { antes: depressa }), H = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/historias.json'), 'utf8')).historias, pedidas = [];
  for (const id of ['historia.daniel', 'historia.jerico', 'historia.daniel']) {
    const nome = H[id].titulo;
    await p.conferir(`${nome}: narração começa sozinha`, () => p.evaluate(i => { window.__app.abrirHistoria(i); }, id), 8000);
    await p.waitForTimeout(600); const n = await p.locator('.pontos-pagina i').count();
    const livre = () => p.waitForFunction(() => !document.querySelector('button[aria-label="Próximo quadro"]').classList.contains('ouvindo'), null, { timeout: 20000, polling: 40 });
    for (let i = 1; i < n; i++) { await livre(); await p.locator('button[aria-label="Próximo quadro"]').click({ force: true }); await p.waitForTimeout(120); }
    await livre();
    await p.conferir(`${nome}: a pergunta do final é lida sozinha`, () => p.locator('button[aria-label="Próximo quadro"]').click({ force: true }), 8000);
    await p.waitForSelector('.respostas'); pedidas.push(await p.getAttribute('.respostas', 'data-pergunta'));
    // "Quantos…?" tem respostas de número (.opcao); as outras, de desenho (.resposta)
    const respostas = p.locator('.respostas .caixa-opcao > :is(.opcao, .resposta)'), sons = await p.locator('.respostas .btn-ouvir-opcao').count(), opcoes = await respostas.count();
    for (let i = 0; i < sons; i++) await p.conferir(`${nome}: som da resposta ${i + 1} (${await respostas.nth(i).getAttribute('aria-label')})`, p.locator('.respostas .btn-ouvir-opcao').nth(i));
    ok(sons === opcoes && opcoes > 1, `${nome}: as ${opcoes} respostas têm alto-falante`);
    await fechar(p);
  }
  ok(pedidas[0] !== pedidas[2], `a mesma história, ouvida de novo, começa com outra pergunta (${pedidas[0]} → ${pedidas[2]})`);
  ok(!p.erros.length, `histórias sem erro ${p.erros}`); await p.context().close();
}

// Segunda visita sem sw.js (como no link publicado): as falas que já desceram saem do aparelho, sem gastar internet
async function copia(b) {
  const servidor = await require('./servidor-pedacos.js')(), man = JSON.parse(fs.readFileSync(path.join(RAIZ, 'audio/pf_dora/manifesto.json'), 'utf8')).pacotes;
  const p = await abrir(b, { url: servidor.url });
  const guardados = () => p.evaluate(async () => (await (await caches.open('ilha-audio-v1')).keys()).map(r => r.url.split('/').pop()));
  const desceram = () => servidor.inteiros.filter(a => a.endsWith('.mp3'));
  for (let i = 0; i < 60 && (await guardados()).length < 4; i++) await p.waitForTimeout(500);
  const antes = await guardados(); ok(antes.includes(man.base.arquivo) && antes.length >= 4 && new Set(desceram()).size === desceram().length, `primeira visita: ${antes.length} pacotes guardados no aparelho, cada um baixado uma vez só`);
  // Um pacote de versão passada tem de sair; um cortado no meio tem de descer de novo
  await p.evaluate(async cortado => { const c = await caches.open('ilha-audio-v1'); await c.put('./audio/pf_dora/velho-00000000.mp3', new Response('x')); await c.put(`./audio/pf_dora/${cortado}`, new Response('cortado')); }, man.pomar.arquivo);
  servidor.inteiros.length = 0;
  await p.reload(); await p.waitForFunction(() => window.__pronto && window.__app); await p.evaluate(() => { window.__testeSemVoz = false; }); await p.waitForSelector('#carregando', { state: 'detached' });
  await p.dedo('#tela-inicio .perfil-cartao'); await p.waitForFunction(() => window.ilha.ilhaAtual === 'escola' && !document.querySelector('.cortina-viagem')); await p.waitForTimeout(1500);
  await p.conferir('segunda visita: botão de ouvir', '#btn-ouvir');
  const agora = await guardados(), repetidos = desceram().filter(a => antes.includes(a) && a !== man.pomar.arquivo);
  ok(!repetidos.length, `segunda visita: nenhum pacote guardado desceu de novo ${repetidos}`);
  ok(!agora.includes('velho-00000000.mp3'), 'pacote de versão passada foi apagado do aparelho');
  for (let i = 0; i < 20 && !desceram().includes(man.pomar.arquivo); i++) await p.waitForTimeout(500);
  ok(desceram().includes(man.pomar.arquivo), 'pacote cortado no meio desceu de novo');
  ok(!p.erros.length, `cópia no aparelho: sem erro ${p.erros}`); await p.context().close(); servidor.fechar();
  // Aparelho em que a cópia não funciona (proibida, ou que nunca responde): o som tem de sair do mesmo jeito
  for (const [caso, defeito] of [['proibida', () => { Object.defineProperty(window, 'caches', { get() { throw new DOMException('proibido', 'SecurityError'); } }); }], ['que nunca responde', () => { CacheStorage.prototype.open = () => new Promise(() => {}); }]]) {
    const q = await abrir(b, { antes: defeito });
    await q.conferir(`cópia ${caso}: botão de ouvir`, '#btn-ouvir', 6000);
    await q.conferir(`cópia ${caso}: a pergunta é lida sozinha`, () => q.atividade(achar('mat.1.01')), 6000);
    ok(!q.erros.length, `cópia ${caso}: sem erro ${q.erros}`); await q.context().close();
  }
}

async function lenta(b) {
  const servidor = await require('./servidor-pedacos.js')();
  // Hospedagem que só entrega o arquivo inteiro (a fala espera a vez dela) e hospedagem que entrega só o pedaço da fala pedida
  for (const [onde, url, mbps, limite] of [['internet lenta', URL_JOGO, 3, 6000], ['internet muito lenta, com pedaços', servidor.url, 1.5, 2500]]) {
    const p = await abrir(b, { ilha: 'descobertas', mbps, url });
    // Chega e já abre a Física: a narração dela passa na frente das outras matérias da ilha e desce durante a saudação
    const pedidos = []; p.on('request', r => { const m = /\/(\w[\w.-]*)-\w{8}\.mp3$/.exec(r.url()); if (m) pedidos.push(m[1]); });
    await p.conferir(`${onde}: a pergunta é lida sozinha`, () => p.atividade(achar('fis.2.22')), 9000);
    await p.conferir(`${onde}: botão de cima`, '.btn-topo.ouvir', limite);
    await p.conferir(`${onde}: som da resposta 1`, p.locator('.btn-ouvir-opcao').first(), limite);
    await p.conferir(`${onde}: som da resposta 2`, p.locator('.btn-ouvir-opcao').nth(1), limite);
    ok(pedidos[0] === 'fisica-2', `${onde}: o primeiro pacote pedido ao abrir a matéria é o dela (${pedidos.slice(0, 3)})`);
    ok(!p.erros.length, `${onde}: sem erro ${p.erros}`); await p.context().close();
  }
  ok(servidor.pedacos.length > 0, `falas pedidas em pedaço: ${servidor.pedacos.length} (${Math.round(servidor.pedacos.reduce((s, x) => s + x.tamanho, 0) / 1024)} KB)`);
  servidor.fechar();
}

(async () => {
  if (['dados', 'tudo'].includes(parte)) dados();
  if (parte !== 'dados') {
    const b = await chromium.launch(), quais = { telas: [telas], outras: [outras], musica: [musica], lenta: [lenta], historias: [historias], copia: [copia], tudo: [telas, outras, musica, historias, copia, lenta] }[parte];
    await Promise.all(quais.map(f => f(b).catch(e => ok(false, `${f.name}: ${e.message.split('\n')[0]}`))));
    await b.close();
  }
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo certo'); process.exit(falhas.length ? 1 : 0);
})();
