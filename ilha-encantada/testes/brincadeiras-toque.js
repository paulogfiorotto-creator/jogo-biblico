// Brincadeiras jogadas como uma criança joga: dedos de verdade na tela do celular (um no direcional, outro no botão),
// voz ligada, mochila aberta no meio, som interrompido pelo aparelho, sair da ilha antes de a fala terminar.
// Em todos os casos o botão tem de responder e o jogo não pode ficar parado.
// Uso: [PARTE=1/3] node testes/brincadeiras-toque.js [parte do nome do caso]   (precisa do servidor: python3 testes/servidor.py, dentro de ilha-encantada/)
const { chromium } = require('playwright');
const URL = process.env.URL_JOGO || 'http://localhost:8123/index.html';
const ILHAS = ['pomar', 'escola', 'horizontes', 'descobertas', 'artes'];
const perfil = (ilha, feitas, controle) => ({ versao: 1, perfis: [{ id: 'p1', apelido: 'Teste', idadeInicial: 5, criadoEm: new Date().toISOString(), aparencia: {},
  ajustes: { controle, ladoJoystick: 'esquerda', reduzirMovimento: false, dificuldade: {} },
  progresso: { introVista: true, marVisto: true, ilha, ilhasVisitadas: ILHAS, missoes: {}, historias: {}, estacoes: {}, posicoes: {}, brincadeiras: { feitas, pesca: [] } } }], perfilAtivoId: 'p1', preferencias: { narrador: 'pf_dora', musicaLigada: false } });

async function abrir(navegador, ilha, { feitas = 0, controle = 'joystick' } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', e => p.erros.push(e.message));
  await p.addInitScript(e => {
    window.__testeSemVoz = true;
    if (!localStorage.getItem('ilha-encantada:v1')) localStorage.setItem('ilha-encantada:v1', JSON.stringify(e));
    const Original = window.AudioContext; window.AudioContext = class extends Original { constructor(...a) { super(...a); window.__somDoJogo = this; } };
  }, perfil(ilha, feitas, controle));
  await p.goto(URL); await p.waitForFunction(() => window.__pronto && window.__app, null, { timeout: 60000 });
  p.cdp = await ctx.newCDPSession(p); p.dedos = new Map();
  // touchStart/touchMove levam todos os dedos na tela; touchEnd leva só o dedo que saiu
  const enviar = (type, dedos = [...p.dedos]) => p.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dedos.map(([id, [x, y]]) => ({ id, x, y, radiusX: 9, radiusY: 9, force: 1 })) });
  p.encostar = async (id, x, y) => { p.dedos.set(id, [x, y]); await enviar('touchStart'); };
  p.mover = async (id, x, y) => { p.dedos.set(id, [x, y]); await enviar('touchMove'); };
  p.soltar = async id => { const saiu = [[id, p.dedos.get(id)]]; p.dedos.delete(id); await enviar('touchEnd', saiu); };
  p.tocar = async (id, x, y, ms = 90) => { await p.encostar(id, x, y); await p.waitForTimeout(ms); await p.soltar(id); };
  p.centro = s => p.locator(s).evaluate(n => { const r = n.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  p.jogo = (fn, arg) => p.evaluate(fn, arg);
  const [cx, cy] = [420, 200]; await p.tocar(9, cx, cy);                       // primeiro toque libera o som
  await p.jogo(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await p.waitForFunction(i => window.__app.ilhaAtual === i && !document.querySelector('.cortina-viagem') && !document.getElementById('tela-mundo').hidden, ilha, { timeout: 60000 });
  await p.waitForTimeout(700);
  await p.jogo(() => { window.__testeSemVoz = false; });                        // daqui em diante, com voz
  return p;
}
const ocupado = p => p.jogo(() => window.__app.cena.brincadeiras.ocupado());
const feitas = p => p.jogo(() => window.__app.perfil.progresso.brincadeiras.feitas);
const esperar = (p, fn, arg, ms = 4000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 50 }).then(() => true).catch(() => false);
// Põe o boneco a uns passos do ponto; quem anda até lá é o dedo no direcional
const perto = (p, tipo, dist, n = 0) => p.jogo(([tipo, dist, n]) => { const c = window.__app.cena, q = c.mapa.pontos.filter(x => x.brincadeira === tipo)[n]; let l = c.grade.pontoLivreProximo(q.x - dist, q.y + 8);
  // obstáculo ao lado (a bola rola e para em qualquer canto): chega por outro lado, à mesma distância, como a criança faria
  const longe = t => Math.hypot(t[0] - q.x, t[1] - q.y) > q.raio - 4;
  if (Math.abs(dist) < q.raio && longe(l)) for (let g = 20; g <= 180 && longe(l); g += 20) for (const s of [g, -g]) { const r = Math.atan2(8, -dist) + s * Math.PI / 180, x = q.x + Math.cos(r) * 58, y = q.y + Math.sin(r) * 58; if (longe(l) && c.grade.corpoLivre(x, y)) l = [x, y]; }
  Object.assign(c.jogador, { x: l[0], y: l[1], rota: null, aoChegar: null }); c.camera.x = l[0]; c.camera.y = l[1]; return q.id; }, [tipo, dist, n]);
async function dirigir(p, id, dx, dy) { const [x, y] = await p.centro('#joystick .joystick-base'); await p.encostar(id, x, y); await p.mover(id, x + dx * 40, y + dy * 40); }
const botao = (p, ms = 6000) => esperar(p, () => !document.getElementById('btn-acao').hidden && (window.__app.cena.poiProximo || {}).tipo === 'brincar', null, ms);
const apertar = async (p, ms) => { const [x, y] = await p.centro('#btn-acao'); await p.tocar(2, x, y, ms); };
const comecou = (p, ms = 1500) => esperar(p, () => window.__app.cena.brincadeiras.ocupado(), null, ms);
const terminar = async (p, n) => { if (await esperar(p, () => window.__app.cena.brincadeiras.atual?.fase === 'fisgou', null, 300)) await apertar(p); return esperar(p, n => { const b = window.__app.cena.brincadeiras; if (b.atual && b.atual.fase === 'fisgou') b.puxar(); return window.__app.perfil.progresso.brincadeiras.feitas >= n && !b.ocupado(); }, n, 20000); };
// O jogo responde: abriu atividade, ou o boneco anda com o direcional
async function vivo(p) {
  if (await p.jogo(() => !document.getElementById('camada-sobreposta').hidden)) return 'atividade aberta';
  const a = await p.jogo(() => [window.__app.cena.jogador.x, window.__app.cena.jogador.y]);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) { await dirigir(p, 5, dx, dy); await p.waitForTimeout(500); await p.soltar(5); const b = await p.jogo(() => [window.__app.cena.jogador.x, window.__app.cena.jogador.y]); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 15) return 'anda'; }
  return null;
}

const CASOS = {
  'pescar: chega com o direcional, solta e aperta': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 230); await dirigir(p, 1, 1, 0); const v = await botao(p); await p.soltar(1); await apertar(p); return [p, v && await comecou(p) && await terminar(p, 1)]; },
  'pescar: aperta com o outro dedo ainda no direcional': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 230); await dirigir(p, 1, 1, 0); const v = await botao(p); await apertar(p); const c = await comecou(p); await p.soltar(1); return [p, v && c && await terminar(p, 1)]; },
  'galho: aperta com o outro dedo ainda no direcional': async b => { const p = await abrir(b, 'pomar'); await perto(p, 'galho', 170); await dirigir(p, 1, 1, 0); const v = await botao(p); await apertar(p); const c = await comecou(p); await p.soltar(1); return [p, v && c && await terminar(p, 1)]; },
  'pescar: aperto demorado e tremido': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 100); const v = await botao(p); const [x, y] = await p.centro('#btn-acao'); await p.encostar(2, x, y); await p.waitForTimeout(400); await p.mover(2, x + 14, y + 12); await p.waitForTimeout(500); await p.mover(2, x + 22, y + 16); await p.soltar(2); return [p, v && await comecou(p)]; },
  'pescar: toque nos peixes com o outro dedo no direcional': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 110); await botao(p); await dirigir(p, 1, 0.05, 0); const [x, y] = await p.jogo(() => { const c = window.__app.cena, q = c.poiProximo, t = c.paraTela(q.x, q.y); return [t.x, t.y]; }); await p.tocar(3, x, y, 250); const c = await comecou(p); await p.soltar(1); return [p, c]; },
  'pescar: três seguidas, com voz, e chega à atividade': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 100); let ok = true; for (let n = 1; n <= 3 && ok; n++) { ok = await botao(p); if (ok) { await apertar(p); ok = await comecou(p) && await terminar(p, n); } } return [p, ok && await esperar(p, () => !document.getElementById('camada-sobreposta').hidden, null, 45000)]; },
  'terceira brincadeira: o botão de brincar não aparece à toa enquanto a fala termina': async b => { const p = await abrir(b, 'mar', { feitas: 2 }); await perto(p, 'pescar', 100); await botao(p); await apertar(p); await comecou(p); await terminar(p, 3); await p.waitForTimeout(500); const inutil = await p.jogo(() => !document.getElementById('btn-acao').hidden && document.getElementById('btn-acao').dataset.tipo === 'brincar'); return [p, !inutil]; },
  'pescar: tocar na água também puxa o peixe': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 100); await botao(p); await apertar(p); const f = await comecou(p) && await esperar(p, () => window.__app.cena.brincadeiras.atual?.fase === 'fisgou', null, 9000); await p.tocar(3, 420, 120, 200); return [p, f && await esperar(p, () => ['puxar', 'pegou', 'escapou'].includes(window.__app.cena.brincadeiras.atual?.fase), null, 1500)]; },
  'pescar: abre e fecha a mochila com o peixe na linha e depois puxa': async b => { const p = await abrir(b, 'mar'); await perto(p, 'pescar', 100); await botao(p); await apertar(p); const f = await comecou(p) && await esperar(p, () => window.__app.cena.brincadeiras.atual?.fase === 'fisgou', null, 9000); const [mx, my] = await p.centro('#btn-mochila'); await p.tocar(2, mx, my); await p.waitForSelector('#camada-sobreposta:not([hidden]) .fechar'); await p.waitForTimeout(300); const [fx, fy] = await p.centro('#camada-sobreposta .fechar'); await p.tocar(2, fx, fy); await p.waitForTimeout(400); await apertar(p); return [p, f && await esperar(p, () => window.__app.perfil.progresso.brincadeiras.feitas === 1, null, 9000) && await vivo(p) === 'anda']; },
  'direcional segurado durante a brincadeira: o boneco volta a andar sozinho': async b => { const p = await abrir(b, 'pomar'); await perto(p, 'galho', 170); await dirigir(p, 1, 1, 0); await botao(p); await apertar(p); const c = await comecou(p) && await terminar(p, 1); const x0 = await p.jogo(() => window.__app.cena.jogador.x); await p.waitForTimeout(700); const x1 = await p.jogo(() => window.__app.cena.jogador.x); await p.soltar(1); await p.waitForTimeout(80); const x2 = await p.jogo(() => window.__app.cena.jogador.x); await p.waitForTimeout(300); const x3 = await p.jogo(() => window.__app.cena.jogador.x); p.obs = ` andou ${Math.round(x1 - x0)}, depois de soltar ${Math.round(x3 - x2)}`; return [p, c && x1 - x0 > 25 && Math.abs(x3 - x2) < 1]; },
  'mão apoiada na tela: o X da atividade funciona com o outro dedo': async b => { const p = await abrir(b, 'pomar'); await p.jogo(() => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(q => q.missao)); }); await p.waitForSelector('#camada-sobreposta:not([hidden]) .fechar'); await p.waitForTimeout(500); await p.encostar(1, 20, 370); const [fx, fy] = await p.centro('#camada-sobreposta .fechar'); await p.tocar(2, fx, fy); const ok = await esperar(p, () => document.getElementById('camada-sobreposta').hidden, null, 2500); await p.soltar(1); return [p, ok]; },
  'sem internet ao trocar de ilha: volta e continua jogando': async b => { const p = await abrir(b, 'mar'); await p.route('**/conteudo/mapa-artes.json', r => r.abort()); await p.route('**/conteudo/atividades/**', r => r.abort()); p.jogo(() => { window.__app.trocarIlha('artes'); }).catch(() => {}); await p.waitForTimeout(2500); const c = await p.jogo(() => !!document.querySelector('.cortina-viagem')); return [p, !c && await vivo(p) === 'anda']; },
  'grupo completo: fazer 1 atividade não libera, terminar o grupo de 10 libera': async b => { const p = await abrir(b, 'escola', { feitas: 3 }); const r = await p.jogo(() => { const a = window.__app, e = a.estado, pf = a.perfil, n = []; const pr = e.progressoEstacao(pf, 'matematica', 1); for (let i = 0; i < 9; i++) { e.registrarPratica(pf, { atividadeId: 'x' + i, area: 'matematica', concluida: true }); n.push(e.brincadeirasRestantes(pf)); } e.concluirGrupo(pf, 'matematica', 1); n.push(e.brincadeirasRestantes(pf)); return [n.join(), pr.grupo]; }); p.obs = ` restantes a cada passo: ${r[0]}`; return [p, r[0] === '0,0,0,0,0,0,0,0,0,3']; },
  'missão do Pomar: duas atividades não liberam, terminar a missão libera e avisa': async b => {
    const p = await abrir(b, 'pomar', { feitas: 3 });
    const antes = await p.jogo(() => {
      const a = window.__app, pr = a.estado.progressoMissao(a.perfil, 'pomar.placas'); window.__testeSemVoz = true; window.__falasTeste = [];
      pr.sessao = ['pomar.placas.palmas', 'pomar.placas.montar', 'pomar.placas.escolher']; pr.indiceAtividade = 2; pr.concluidas = pr.sessao.slice(0, 2);
      a.interagir(a.cena.mapa.pontos.find(q => q.missao === 'pomar.placas'));
      const n = a.conteudo.pacote.atividades['pomar.placas.escolher'].niveis; window.__certas = Object.values(n).map(x => x.dados.resposta);
      return a.estado.brincadeirasRestantes(a.perfil);
    });
    await p.waitForSelector('.palco .opcoes-escolha button:not(.btn-ouvir-opcao)');
    await p.jogo(() => [...document.querySelectorAll('.palco .opcoes-escolha button:not(.btn-ouvir-opcao)')].find(x => window.__certas.includes(x.getAttribute('aria-label'))).click());
    await p.locator('button:has-text("Continuar")').click({ timeout: 15000 });
    await p.locator('button:has-text("Voltar à ilha")').click({ timeout: 8000 });
    const avisou = await esperar(p, () => window.__falasTeste.includes(window.__app.falasSistema['brincar.renovou']), null, 9000), depois = await p.jogo(() => window.__app.estado.brincadeirasRestantes(window.__app.perfil));
    p.obs = ` restavam ${antes}, agora ${depois}, avisou: ${avisou}`;
    if (!(antes === 0 && depois === 3 && avisou)) return [p, false];
    await p.jogo(() => { window.__testeSemVoz = false; }); await perto(p, 'galho', 70); await botao(p); await apertar(p);
    return [p, await comecou(p)];
  },
  'grupo começado e brincadeiras gastas: o jogo leva para terminar esse grupo': async b => { const p = await abrir(b, 'escola', { feitas: 3 }); await p.jogo(() => { const a = window.__app, pr = a.estado.progressoEstacao(a.perfil, 'leitura', a.perfil.ajustes.dificuldade.leitura || 1); pr.sessao = Array.from({ length: 10 }, (_, i) => 'x' + i); pr.indice = 6; }); await perto(p, 'balanco', 60); await botao(p); await apertar(p); return [p, await esperar(p, () => window.__app.viagemPara === 'leitura', null, 1500)]; },
  'viagem automática: abre e fecha a mochila no caminho e a viagem continua até o fim': async b => { const p = await abrir(b, 'escola'); await p.jogo(() => { window.__app.levarAteMateria('musica'); }); await p.waitForTimeout(500); const [mx, my] = await p.centro('#btn-mochila'); await p.tocar(2, mx, my); await p.waitForSelector('#camada-sobreposta:not([hidden]) .fechar'); await p.waitForTimeout(300); const [fx, fy] = await p.centro('#camada-sobreposta .fechar'); await p.tocar(2, fx, fy); await p.waitForTimeout(400); await dirigir(p, 1, 0, -1); await p.waitForTimeout(600); await p.soltar(1); await p.waitForTimeout(900); if (await p.jogo(() => !!window.__app.viagemPara) && await esperar(p, () => !document.getElementById('camada-sobreposta').hidden, null, 45000)) return [p, await p.jogo(() => window.__app.ilhaAtual === 'artes')]; await perto(p, 'balanco', 60); const v = await botao(p); await apertar(p); return [p, v && await comecou(p)]; },
  'terceira brincadeira: abre a mochila durante a fala do fim': async b => { const p = await abrir(b, 'pomar', { feitas: 2 }); await perto(p, 'galho', 70); await botao(p); await apertar(p); await comecou(p); await terminar(p, 3); await p.waitForTimeout(300); const [mx, my] = await p.centro('#btn-mochila'); await p.tocar(2, mx, my); await p.waitForTimeout(3500); const x = p.locator('#camada-sobreposta .fechar'); if (await x.count()) { const [fx, fy] = await p.centro('#camada-sobreposta .fechar'); await p.tocar(2, fx, fy); } return [p, await esperar(p, () => !!document.querySelector('#camada-sobreposta .palco'), null, 45000)]; },
  'som interrompido pelo aparelho na terceira brincadeira': async b => { const p = await abrir(b, 'pomar', { feitas: 2 }); await perto(p, 'galho', 70); await botao(p); await apertar(p); await comecou(p); await p.jogo(() => { const c = window.__somDoJogo; c.resume = () => new Promise(() => {}); return c.suspend(); }); await terminar(p, 3); return [p, await esperar(p, () => !document.getElementById('camada-sobreposta').hidden, null, 45000)]; },
  'som interrompido e brincadeiras já gastas: apertar leva à atividade': async b => { const p = await abrir(b, 'pomar', { feitas: 3 }); await p.jogo(() => { const c = window.__somDoJogo; c.resume = () => new Promise(() => {}); return c.suspend(); }); await perto(p, 'galho', 70); await botao(p); await apertar(p); return [p, await esperar(p, () => !document.getElementById('camada-sobreposta').hidden, null, 45000)]; },
  'erro num quadro não para o jogo': async b => { const p = await abrir(b, 'mar'); await p.jogo(() => { const c = window.__app.cena, d = c.desenhar.bind(c); let n = 0; c.desenhar = () => { if (n++ === 1) throw new Error('teste: quadro com erro'); d(); }; }); await p.waitForTimeout(300); p.erros = p.erros.filter(e => !/quadro com erro/.test(e)); await perto(p, 'pescar', 100); const v = await botao(p, 2500); if (v) await apertar(p); return [p, v && await comecou(p)]; },
  'trocar de jogador no meio da pescaria': async b => { const p = await abrir(b, 'mar', { feitas: 2 }); await perto(p, 'pescar', 100); await botao(p); await apertar(p); await comecou(p); await p.jogo(() => { const a = window.__app; a.irParaInicio(); }); await p.waitForTimeout(400); await p.jogo(() => { const a = window.__app; a.perfil.progresso.brincadeiras.feitas = 0; a.entrarNoMundo(a.estado.obter().perfis[0]); }); await p.waitForTimeout(2500); await perto(p, 'pescar', 100, 1); const v = await botao(p, 5000); await apertar(p); return [p, v && await comecou(p)]; },
};
for (const [ilha, tipos] of [['pomar', ['amoras', 'bola']], ['escola', ['balanco', 'poca']], ['horizontes', ['bola']], ['descobertas', ['amoras', 'galho', 'poca']], ['artes', ['amoras', 'bola', 'galho']], ['escola', ['amoras']], ['horizontes', ['galho', 'poca']]])
  for (const tipo of tipos) CASOS[`${ilha}/${tipo}: brinca dos dois lados e o boneco sai andando`] = async b => {
    const p = await abrir(b, ilha); let ok = true, onde = '';
    for (const [n, lado] of [[1, 60], [2, -60]]) { await perto(p, tipo, lado); const v = await botao(p); await apertar(p); const c = v && await comecou(p); const t = c && await terminar(p, n); const a = t && await vivo(p); if (!a) { ok = false; onde += ` lado ${lado}: botão ${v}, começou ${c}, terminou ${t}, anda ${!!a};`; } }
    p.obs = onde; return [p, ok];
  };

for (const n of [0, 1, 2, 3, 4]) CASOS[`cardume ${n + 1}: pesca pelo botão e tocando nos peixes de longe`] = async b => {
  const p = await abrir(b, 'mar'); let v, um, dois;
  await perto(p, 'pescar', 110, n); v = await botao(p); await apertar(p); um = v && await comecou(p) && await terminar(p, 1);
  await perto(p, 'pescar', 235, n); await p.waitForTimeout(500);
  const [x, y] = await p.jogo(n => { const c = window.__app.cena, q = c.mapa.pontos.filter(x => x.brincadeira === 'pescar')[n], t = c.paraTela(q.x, q.y); return [t.x, t.y]; }, n);
  await p.tocar(3, x, y, 200); dois = await comecou(p, 6000) && await terminar(p, 2);
  p.obs = ` botão ${!!um}, toque ${!!dois}`; return [p, um && dois];
};

(async () => {
  const [parte, partes] = (process.env.PARTE || '1/1').split('/').map(Number);
  const nomes = Object.keys(CASOS).filter((n, i) => (!process.argv[2] || n.includes(process.argv[2])) && i % partes === parte - 1), falhas = [];
  const navegador = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const fila = [...nomes];
  await Promise.all(Array.from({ length: +process.env.ABAS || 3 }, async () => { while (fila.length) { const n = fila.shift(); let p, ok = false, obs = '';
    try { [p, ok] = await CASOS[n](navegador); if (p.erros.length) { ok = false; obs = ' erro: ' + p.erros[0]; } obs += p.obs || ''; if (!ok) obs += ' | ' + JSON.stringify(await p.jogo(() => ({ viagem: window.__app.viagemPara || null, fase: window.__app.cena.brincadeiras.atual?.fase || null, feitas: window.__app.perfil.progresso.brincadeiras.feitas, botao: document.getElementById('btn-acao').hidden ? 'escondido' : document.getElementById('btn-acao').textContent.trim(), ilha: window.__app.ilhaAtual }))); } catch (e) { obs = ' ' + e.message.split('\n')[0]; }
    console.log(`${ok ? '✔' : '✘'} ${n}${obs}`); if (!ok) falhas.push(n); if (p) await p.context().close(); } }));
  await navegador.close(); console.log(falhas.length ? `\n${falhas.length} de ${nomes.length} com falha` : `\nTudo certo (${nomes.length} casos)`); process.exit(falhas.length ? 1 : 0);
})();
