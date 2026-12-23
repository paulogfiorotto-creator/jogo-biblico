// Teste automático (Playwright) das novidades da Entrega 4:
//  1. Física: resolve as 210 atividades (as 70 de cada nível numa visita só) clicando a resposta certa.
//  2. Equilíbrio: matéria 2 grupos à frente fica fechada e o jogo leva a criança à mais atrasada
//     (na mesma ilha e, de barco, em outra ilha).
//  3. Física nivelada: perfil antigo recebe a Física no ponto da matéria mais atrasada.
//  4. Rodízio de histórias: o convite oferece a história menos ouvida da estação.
// Uso: servidor em ilha-encantada (python3 -m http.server 8123) e
//      node testes/fisica-e-equilibrio.js [fisica|equilibrio|tudo] [nivel da Física, para dividir]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:8123/';
const RAIZ = path.join(__dirname, '..');
const parte = process.argv[2] || 'tudo';
const FISICA = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/atividades/fisica.json'), 'utf8')).atividades;
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) falhas++; };

function perfilBase(extra = {}) {
  return {
    id: 'pteste', apelido: 'Teste', idadeInicial: 5, criadoEm: new Date().toISOString(),
    aparencia: {},
    ajustes: { controle: 'tocar', ladoJoystick: 'esquerda', reduzirMovimento: true, silabasSegmentadas: true, dificuldade: {} },
    progresso: { introVista: true, ilha: 'escola', ilhasVisitadas: ['pomar', 'escola'], missoes: {}, historias: {}, estacoes: {}, ...extra },
  };
}
const est = (grupo, rodadas = 0) => ({ grupo, indice: 0, parcial: {}, rodadas, gruposFeitos: [], refazer: [], sessao: null, certas: 0 });

async function abrirJogo(navegador, perfil) {
  const pagina = await navegador.newPage({ viewport: { width: 1000, height: 720 } });
  const erros = [];
  pagina.on('pageerror', e => erros.push(e.message));
  await pagina.addInitScript(estado => {
    window.__testeSemVoz = true; window.__falasTeste = [];
    if (estado) localStorage.setItem('ilha-encantada:v1', JSON.stringify(estado));
  }, perfil ? { versao: 1, perfis: [perfil], perfilAtivoId: perfil.id, preferencias: { narrador: 'pf_dora', musicaLigada: false } } : null);
  await pagina.goto(BASE + 'index.html');
  await pagina.waitForFunction(() => window.__pronto && window.__app, null, { timeout: 60000 });
  return { pagina, erros };
}

async function entrar(pagina, ilha) {
  await pagina.evaluate(() => { const a = window.__app; a.entrarNoMundo(a.estado.obter().perfis[0]); });
  await pagina.waitForFunction(i => window.__app.ilhaAtual === i && !document.querySelector('.cortina-viagem'), ilha, { timeout: 60000 });
  await pagina.waitForTimeout(600);
}

// Resolve a atividade que está na tela, clicando a resposta certa
async function resolver(pagina, def) {
  const palco = pagina.locator('.palco-flex').last();
  await palco.waitFor({ timeout: 15000 });
  const d = def.dados;
  if (def.mecanica === 'escolher-cartao') {
    await palco.locator('.caixa-opcao > button.cartao').nth(d.resposta).click();
  } else if (def.mecanica === 'ordenar') {
    for (let i = 0; i < d.itens.length; i++) { await palco.locator(`button.cartao[data-idx="${i}"]`).click(); await pagina.waitForTimeout(120); }
  } else if (def.mecanica === 'classificar') {
    const pecas = await palco.locator('.peca-classe').all();
    for (let i = 0; i < d.itens.length; i++) {
      await pecas[i].click(); await pagina.waitForTimeout(80);
      await palco.locator('.classe-caixa').nth(d.itens[i].g).click(); await pagina.waitForTimeout(150);
    }
  } else throw new Error('mecânica sem resolvedor: ' + def.mecanica);
}

async function testarFisica(navegador) {
  for (const nivel of process.argv[3] ? [Number(process.argv[3])] : [1, 2, 3]) {
    const lista = FISICA.filter(a => a.nivel === nivel);
    const perfil = perfilBase({ ilha: 'descobertas', ilhasVisitadas: ['pomar', 'descobertas'] });
    perfil.ajustes.dificuldade.fisica = nivel;
    perfil.progresso.estacoes[`fisica:${nivel}`] = { ...est(1), sessao: lista.map(a => a.id) };
    const { pagina, erros } = await abrirJogo(navegador, perfil);
    await entrar(pagina, 'descobertas');
    await pagina.evaluate(() => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(p => p.estacao === 'fisica')); });
    let certas = 0;
    for (let i = 0; i < lista.length; i++) {
      await resolver(pagina, lista[i]);
      if (i === 0 || i === 35) await pagina.screenshot({ path: path.join(process.env.SAIDA || '/tmp', `fisica-${nivel}-${i}.png`) });
      if (i < lista.length - 1) {
        await pagina.locator('.celebracao button.btn-grande:not(.secundario)').click({ timeout: 15000 });
      }
      certas++;
    }
    const resumo = await pagina.locator('.celebracao p').first().textContent({ timeout: 15000 });
    ok(/acertou 70/.test(resumo || ''), `Física nível ${nivel}: 70 atividades resolvidas (${(resumo || '').trim()})`);
    ok(!erros.length, `Física nível ${nivel}: sem erros de página ${erros.join(' | ')}`);
    await pagina.close();
  }
}

async function testarEquilibrio(navegador) {
  // A) Matemática 2 grupos à frente, Física não existia (perfil antigo): leva para Leitura, na mesma ilha
  {
    const perfil = perfilBase({ estacoes: { 'matematica:2': est(3), 'ciencias:2': est(2) } });
    const { pagina, erros } = await abrirJogo(navegador, perfil);
    await entrar(pagina, 'escola');
    const info = await pagina.evaluate(() => { const a = window.__app, p = a.perfil; return { ini: p.progresso.avancoInicial, eq: a.estado.equilibrio(p) }; });
    ok(info.ini.fisica === 0, `perfil antigo: Física começa nivelada na mais atrasada (${info.ini.fisica})`);
    ok(info.eq.travas.matematica === true && !info.eq.travas.ciencias, 'Matemática (2 à frente) fechada; Ciências (1 à frente) aberta');
    await pagina.evaluate(() => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(p => p.estacao === 'matematica')); });
    await pagina.waitForFunction(() => !document.getElementById('camada-sobreposta').hidden, null, { timeout: 60000 });
    const titulo = await pagina.locator('#camada-sobreposta .linha-selo').first().textContent();
    const falas = await pagina.evaluate(() => window.__falasTeste);
    ok(falas.some(f => f.startsWith('Você já avançou bastante')), 'o personagem explica por que a matéria está fechada');
    ok(falas.includes('Vamos para Leitura! Eu levo você até lá.'), 'indica a matéria mais atrasada (Leitura)');
    ok(/Leitura/.test(titulo), `abre sozinho a estação de Leitura (${titulo.trim()})`);
    ok(!erros.length, 'sem erros de página ' + erros.join(' | '));
    await pagina.close();
  }
  // B) Todas da Ilha da Escola em dia; mais atrasada em outra ilha: vai de barco
  {
    const perfil = perfilBase({ estacoes: { 'matematica:2': est(3), 'leitura:2': est(2), 'tempo:2': est(2), 'formas:2': est(2) } });
    perfil.progresso.avancoInicial = { matematica: 0, leitura: 0, tempo: 0, formas: 0, espaco: 0, geografia: 0, bandeiras: 0, ciencias: 0, financas: 0, musica: 0, desenho: 0, fisica: 0 };
    const { pagina, erros } = await abrirJogo(navegador, perfil);
    await entrar(pagina, 'escola');
    await pagina.evaluate(() => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(p => p.estacao === 'matematica')); });
    const t0 = Date.now();
    await pagina.waitForFunction(() => window.__app.ilhaAtual === 'mar', null, { timeout: 90000 });
    ok(true, `foi de barco para o mar (${Math.round((Date.now() - t0) / 1000)} s)`);
    await pagina.waitForFunction(() => window.__app.ilhaAtual === 'horizontes', null, { timeout: 120000 });
    ok(true, `desembarcou na Ilha dos Horizontes (${Math.round((Date.now() - t0) / 1000)} s)`);
    await pagina.waitForFunction(() => !document.getElementById('camada-sobreposta').hidden, null, { timeout: 90000 });
    const titulo = await pagina.locator('#camada-sobreposta .linha-selo').first().textContent();
    ok(/Espaço/.test(titulo), `abriu Espaço e posição (${titulo.trim()}) em ${Math.round((Date.now() - t0) / 1000)} s`);
    ok(!erros.length, 'sem erros de página ' + erros.join(' | '));
    await pagina.close();
  }
  // C) Regra leve: fecha com 2 grupos de diferença e reabre quando a diferença cai para 1
  {
    const { pagina } = await abrirJogo(navegador, perfilBase({ estacoes: { 'matematica:2': est(3) } }));
    const r = await pagina.evaluate(() => {
      const e = window.__app.estado, p = e.obter().perfis[0], res = [];
      res.push(e.equilibrio(p).travas.matematica);
      for (const m of Object.keys(e.AREAS)) if (m !== 'matematica') p.progresso.estacoes[`${m}:2`] = { grupo: 2, rodadas: 0 };
      res.push(!!e.equilibrio(p).travas.matematica);   // 1 grupo de diferença: reabre
      for (const m of Object.keys(e.AREAS)) if (m !== 'matematica') p.progresso.estacoes[`${m}:2`].grupo = 3;
      res.push(!!e.equilibrio(p).travas.matematica);   // alcançou: segue aberta
      return res;
    });
    ok(r[0] === true && r[1] === false && r[2] === false, `trava: fecha com 2 de diferença, reabre com 1 (${r})`);
    await pagina.close();
  }
  // D) Perfil novo: todas começam em zero
  {
    const { pagina } = await abrirJogo(navegador, null);
    const r = await pagina.evaluate(() => {
      const e = window.__app.estado; const p = e.criarPerfil({ apelido: 'Nova', idadeInicial: 4, aparencia: {} });
      return [Object.values(p.progresso.avancoInicial).every(v => v === 0), Object.keys(p.progresso.avancoInicial).length];
    });
    ok(r[0] && r[1] === 12, `perfil novo: 12 matérias começando do zero (${r})`);
    await pagina.close();
  }
  // E) Rodízio das histórias
  {
    const { pagina } = await abrirJogo(navegador, perfilBase({ historias: { 'historia.jo6': { vezes: 2 }, 'historia.noe': { vezes: 1 } } }));
    const r = await pagina.evaluate(async () => {
      const { ExecutorMissao } = await import('./js/atividades/motor.js');
      const a = window.__app, p = a.estado.obter().perfis[0];
      const ex = new ExecutorMissao({ camada: document.createElement('div'), perfil: p, pacote: a.conteudo.pacote });
      const um = ex.praticarComRodizio(a.conteudo.estacoes.matematica.praticar).convite;
      p.progresso.historias['historia.pragas'] = { vezes: 1 };
      const dois = ex.praticarComRodizio(a.conteudo.estacoes.matematica.praticar).convite;
      const todas = Object.values(a.conteudo.estacoes).every(e => (e.praticar.convite.historias || []).every(id => a.conteudo.historias[id]));
      return { um, dois, todas };
    });
    ok(r.um.historia === 'historia.pragas', `rodízio: oferece a nunca ouvida (${r.um.historia}: "${r.um.fala}")`);
    ok(r.dois.historia === 'historia.noe', `rodízio: empate de vezes fica com a primeira da lista (${r.dois.historia})`);
    ok(r.todas, 'todas as histórias citadas nas estações existem');
    await pagina.close();
  }
}

(async () => {
  const navegador = await chromium.launch();
  try {
    if (parte === 'tudo' || parte === 'equilibrio') await testarEquilibrio(navegador);
    if (parte === 'tudo' || parte === 'fisica') await testarFisica(navegador);
  } catch (e) { console.log('✘ falhou:', e.message); falhas++; }
  await navegador.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
