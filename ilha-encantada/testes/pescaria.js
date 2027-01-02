// Pescaria: cada peixe pego deixa o lugar com um a menos; o que escapa não conta; quando acabam, aparece a boia da lua,
// o botão "Pescar" some e a voz explica; os outros lugares continuam com peixes; no dia seguinte todos voltam.
// Cada criança tem a sua contagem, e fechar o jogo não devolve os peixes.
// Uso: node testes/pescaria.js [pasta para as imagens]   (servidor em localhost:8123)
const { chromium } = require('playwright');
const PASTA = process.argv[2];
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) falhas++; };
const ILHAS = ['pomar', 'escola', 'horizontes', 'descobertas', 'artes'];
const jogador = (id, extra = {}) => ({ id, apelido: id, idadeInicial: 5, aparencia: {}, ajustes: { controle: 'joystick', dificuldade: {} },
  progresso: { introVista: true, marVisto: true, ilha: 'mar', ilhasVisitadas: ILHAS, ...extra } });

(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1000, height: 640 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage();
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.clock.install({ time: new Date(2027, 0, 5, 23, 30) });
  await p.addInitScript(e => { window.__testeSemVoz = true; window.__falasTeste = []; if (!localStorage.getItem('ilha-encantada:v1')) localStorage.setItem('ilha-encantada:v1', JSON.stringify(e)); },
    { versao: 1, perfilAtivoId: 'a', preferencias: { musicaLigada: false }, perfis: [jogador('a'), jogador('b')] });
  const entrar = async id => {
    await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
    await p.evaluate(i => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis.find(x => x.id === i)); }, id);
    await p.waitForFunction(() => window.__app.ilhaAtual === 'mar' && !document.querySelector('.cortina-viagem'), null, { timeout: 20000 });
  };
  const chegar = async n => { await p.evaluate(n => { const c = window.__app.cena, q = c.mapa.pontos.filter(x => x.brincadeira === 'pescar')[n]; Object.assign(c.jogador, { x: q.x - 420, y: q.y, rota: null }); }, n); await p.waitForTimeout(150);
    await p.evaluate(n => { const c = window.__app.cena, q = c.mapa.pontos.filter(x => x.brincadeira === 'pescar')[n]; Object.assign(c.jogador, { x: q.x - 110, y: q.y + 6, rota: null }); c.camera.x = q.x; c.camera.y = q.y; }, n); await p.waitForTimeout(350); };
  const estado = () => p.evaluate(() => { const c = window.__app.cena, q = c.poiProximo, r = document.querySelector('.rotulo-lugar'); return { restam: q && q.restam, botao: document.getElementById('btn-acao').hidden ? null : document.getElementById('btn-acao').innerText.trim(), placa: r && r.innerText.trim(), cheios: r && r.querySelectorAll('.peixes-do-lugar svg:not(.foi)').length }; });
  const falas = () => p.evaluate(() => window.__falasTeste.splice(0));
  // uma pescaria inteira, com o relógio adiantado entre um quadro e outro para não esperar a animação
  const pescar = async pega => {
    await p.evaluate(pega => { const a = window.__app; Object.assign(a.perfil.progresso.brincadeiras, { feitas: 0, pesca: [pega] }); a.brincar(a.cena.poiProximo); }, pega);
    await p.evaluate(() => new Promise(fim => { const b = window.__app.cena.brincadeiras, passo = () => { if (!b.atual) return fim(); if (b.atual.fase === 'fisgou') b.puxar(); b.atualizar(0.05); setTimeout(passo, 4); }; passo(); }));
    await p.waitForTimeout(40);
  };
  const foto = async nome => { if (PASTA) { await p.waitForTimeout(400); await p.screenshot({ path: `${PASTA}/pesca-${nome}.png` }); } };

  await entrar('a'); await chegar(0);
  let e = await estado(); ok(e.restam === 4 && e.cheios === 4 && /Pescar/.test(e.botao), `chegou: ${JSON.stringify(e)}`); await foto('4'); await falas();
  await pescar(false); e = await estado(); ok(e.restam === 4, `o peixe escapou: continuam ${e.restam}`);
  ok(!(await falas()).some(f => /Aqui ainda|último/.test(f)), 'peixe que escapou: a contagem não é falada');
  for (const [n, fala] of [[3, 'três peixes'], [2, 'dois peixes'], [1, 'um peixe'], [0, 'último peixe']]) {
    await pescar(true); e = await estado(); const f = await falas();
    ok(e.restam === n && f.some(x => x.includes(fala)) && (n ? e.cheios === n && /Pescar/.test(e.botao) : e.botao === null), `pegou um: restam ${e.restam}, placa "${e.placa || `${e.cheios} peixinhos`}", botão ${e.botao}, voz: ${f.filter(x => /Aqui|último/.test(x))}`);
    if (n === 2) await foto('2');
  }
  ok(/amanhã/.test(e.placa), `lugar vazio: placa "${e.placa}"`); await foto('0');
  await p.evaluate(() => { const a = window.__app; a.interagir(a.cena.poiProximo); }); ok((await falas()).some(f => /acabaram/.test(f)) && !await p.evaluate(() => window.__app.cena.brincadeiras.ocupado()), 'tocar na boia da lua: a voz explica, e a pescaria não começa');
  await chegar(1); e = await estado(); ok(e.restam === 4 && /Pescar/.test(e.botao), `outro lugar: ${e.restam} peixes, botão ${e.botao}`);
  await pescar(true); ok((await estado()).restam === 3, 'e lá a conta é separada');
  const mini = await p.evaluate(() => window.ilha.minimapa.peixes.map(x => x.id).join()); ok(!mini.includes('pescar-1') && mini.split(',').length === 4, `minimapa: peixinhos em ${mini.split(',').length} lugares`);
  // fecha e abre de novo, no mesmo dia
  await p.evaluate(() => window.__app.estado.salvar(true)); await entrar('a'); await chegar(0); e = await estado(); ok(e.restam === 0 && e.botao === null, `fechou e abriu o jogo: o lugar continua vazio (${e.placa})`);
  await entrar('b'); await chegar(0); e = await estado(); ok(e.restam === 4, `outra criança: ${e.restam} peixes no mesmo lugar`);
  // meia-noite, com o jogo aberto
  await entrar('a'); await chegar(0); await p.clock.setSystemTime(new Date(2027, 0, 6, 0, 5)); await chegar(1); await chegar(0); e = await estado(); ok(e.restam === 4 && /Pescar/.test(e.botao), `virou o dia com o jogo aberto: ${e.restam} peixes, botão ${e.botao}`);
  ok(!erros.length, `sem erros ${erros.join(' | ')}`);
  await b.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
})();
