// Teste automático (Playwright) das novidades da Entrega 4:
//  1. Física e Astronomia: resolve as 210 atividades de cada uma (as 70 de cada nível numa visita só) clicando a resposta certa.
//  2. Equilíbrio: matéria 2 grupos à frente fica fechada e o jogo leva a criança à mais atrasada
//     (na mesma ilha e, de barco, em outra ilha).
//  3. Física nivelada: perfil antigo recebe a Física no ponto da matéria mais atrasada.
//  4. Rodízio de histórias: o convite oferece a história menos ouvida da estação.
// Uso: servidor em ilha-encantada (python3 testes/servidor.py) e
//      node testes/fisica-e-equilibrio.js [fisica|astronomia|equilibrio|tudo] [nível da matéria, para dividir]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:8123/';
const RAIZ = path.join(__dirname, '..');
const parte = process.argv[2] || 'tudo';
const semGravacao = require('./gravadas.js'), resolver = require('./resolver.js');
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

async function testarMateria(navegador, materia, nome, ilha) {
  const todas = JSON.parse(fs.readFileSync(path.join(RAIZ, `conteudo/atividades/${materia}.json`), 'utf8')).atividades;
  for (const nivel of process.argv[3] ? [Number(process.argv[3])] : [1, 2, 3]) {
    const lista = todas.filter(a => a.nivel === nivel);
    const perfil = perfilBase({ ilha, ilhasVisitadas: ['pomar', ilha] });
    perfil.ajustes.dificuldade[materia] = nivel;
    perfil.progresso.estacoes[`${materia}:${nivel}`] = { ...est(1), sessao: lista.map(a => a.id) };
    const { pagina, erros } = await abrirJogo(navegador, perfil);
    await entrar(pagina, ilha);
    await pagina.evaluate(() => {
      window.__muitoBem = 0;
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList?.contains('celebracao') && n.querySelector('.barra-tempo')) window.__muitoBem++; }))).observe(document.body, { childList: true, subtree: true });
    });
    await pagina.evaluate(m => { const a = window.__app; a.interagir(a.cena.mapa.pontos.find(p => p.estacao === m)); }, materia);
    let certas = 0;
    for (let i = 0; i < lista.length; i++) {
      if (!await resolver(pagina, lista[i])) throw new Error(`sem resolvedor para ${lista[i].id} (${lista[i].mecanica})`);
      if (i === 0 || i === 35) await pagina.screenshot({ path: path.join(process.env.SAIDA || '/tmp', `${materia}-${nivel}-${i}.png`) });
      if (i < lista.length - 1) {
        // O "Muito bem!" segue sozinho depois de 5 s: num computador ocupado, o robô pode chegar tarde ao botão. Conta-se que ele apareceu.
        await pagina.waitForFunction(n => window.__muitoBem >= n, i + 1, { timeout: 15000 }).catch(async e => {
          const foto = path.join(process.env.SAIDA || '/tmp', `parou-${lista[i].id}.png`); await pagina.screenshot({ path: foto });
          throw new Error(`${lista[i].id} (${lista[i].titulo || lista[i].mecanica}) não chegou ao fim; foto em ${foto}; ${erros.join(' | ') || e.message.split('\n')[0]}`);
        });
        await pagina.locator('.celebracao button.btn-grande:not(.secundario)').click({ timeout: 5500 }).catch(() => {});
        await pagina.locator('.celebracao').waitFor({ state: 'detached', timeout: 15000 });
      }
      certas++;
    }
    const resumo = await pagina.locator('.celebracao p').first().textContent({ timeout: 15000 });
    ok(/acertou 70/.test(resumo || ''), `${nome} nível ${nivel}: 70 atividades resolvidas (${(resumo || '').trim()})`);
    ok(!erros.length, `${nome} nível ${nivel}: sem erros de página ${erros.join(' | ')}`);
    const mudas = semGravacao(await pagina.evaluate(() => window.__falasTeste));
    ok(!mudas.length, `${nome} nível ${nivel}: tudo o que foi dito tem gravação ${mudas.slice(0, 3).join(' | ')}`);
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
    perfil.progresso.avancoInicial = { matematica: 0, leitura: 0, tempo: 0, formas: 0, espaco: 0, geografia: 0, bandeiras: 0, ciencias: 0, financas: 0, musica: 0, desenho: 0, fisica: 0, astronomia: 0, virtudes: 0 };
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
    ok(r[0] && r[1] === 14, `perfil novo: 14 matérias começando do zero (${r})`);
    await pagina.close();
  }
  // E) Rodízio das histórias
  {
    const { pagina } = await abrirJogo(navegador, perfilBase({ historias: { 'historia.jo6': { vezes: 2 }, 'historia.noe': { vezes: 1 } } }));
    const r = await pagina.evaluate(async () => {
      const { ExecutorMissao } = await import('./js/atividades/motor.js');
      const a = window.__app, p = a.estado.obter().perfis[0];
      const ex = new ExecutorMissao({ camada: document.createElement('div'), perfil: p, pacote: a.conteudo.pacote });
      const lista = a.conteudo.estacoes.matematica.praticar.convite.historias, oferta = () => ex.praticarComRodizio(a.conteudo.estacoes.matematica.praticar).convite;
      const nunca = lista.filter(id => !p.progresso.historias[id]), um = oferta();
      for (const id of nunca) p.progresso.historias[id] = { vezes: 1 };          // agora todas já foram ouvidas; a dos pães, duas vezes
      const dois = oferta(), empatadas = lista.filter(id => p.progresso.historias[id].vezes === 1);
      const todas = Object.values(a.conteudo.estacoes).every(e => (e.praticar.convite.historias || []).every(id => a.conteudo.historias[id]));
      return { um, dois, todas, primeiraNunca: nunca[0], primeiraEmpate: empatadas[0] };
    });
    ok(r.um.historia === r.primeiraNunca, `rodízio: oferece a nunca ouvida (${r.um.historia}: "${r.um.fala}")`);
    ok(r.dois.historia === r.primeiraEmpate && r.dois.historia !== 'historia.jo6', `rodízio: empate de vezes fica com a primeira da lista (${r.dois.historia})`);
    ok(r.todas, 'todas as histórias citadas nas estações existem');
    await pagina.close();
  }
}

(async () => {
  const navegador = await chromium.launch();
  try {
    if (parte === 'tudo' || parte === 'equilibrio') await testarEquilibrio(navegador);
    if (parte === 'tudo' || parte === 'fisica') await testarMateria(navegador, 'fisica', 'Física', 'descobertas');
    if (parte === 'tudo' || parte === 'astronomia') await testarMateria(navegador, 'astronomia', 'Astronomia', 'horizontes');
    if (parte === 'tudo' || parte === 'virtudes') await testarMateria(navegador, 'virtudes', 'Coragem e Bondade', 'artes');
  } catch (e) { console.log('✘ falhou:', e.message); falhas++; }
  await navegador.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
