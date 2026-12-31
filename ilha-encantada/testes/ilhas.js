// Teste do desenho das ilhas (rode sempre depois de ferramentas/desenhar_ilhas.py):
//  1. dá para chegar andando a cada barraca, brincadeira e morador; no mar, a cada porto e ponto de pesca;
//  2. os moradores conseguem fazer a caminhada deles;
//  3. nenhuma árvore ou enfeite fica na frente de personagem, barraca ou brincadeira.
// Uso: servidor em ilha-encantada (python3 -m http.server 8123) e  node testes/ilhas.js [porta]
const { chromium } = require('playwright');
const porta = process.argv[2] || 8123;

async function conferir(navegador, ilha) {
  const pagina = await navegador.newPage({ viewport: { width: 1000, height: 820 } }), erros = [];
  pagina.on('pageerror', e => erros.push('erro no navegador: ' + e.message));
  await pagina.goto(`http://localhost:${porta}/testes/mapa.html?ilha=${ilha}`);
  await pagina.waitForFunction(() => window.__pronto, null, { timeout: 60000 });
  const r = await pagina.evaluate(() => {
    const cena = window.__cena, { desenharSprite, CAIXAS } = window.__desenho, g = cena.grade, m = cena.mapa, falhas = [];
    const mar = m.modo === 'mar', ini = m.inicio || m.chegadaBarco, ix = ini.x ?? ini[0], iy = ini.y ?? ini[1];
    let conferidos = 0;
    if (!g.corpoLivre(ix, iy)) falhas.push(`o ponto de partida (${ix}, ${iy}) está bloqueado`);
    for (const p of m.pontos) {
      const alvo = g.pontoLivreProximo(p.x, p.y + 16), d = alvo && Math.hypot(alvo[0] - p.x, alvo[1] - p.y);
      conferidos++;
      if (!alvo || d > (p.raio || 90) - 12) { falhas.push(`${p.id}: não há lugar livre perto (${d && Math.round(d)} px, alcance ${p.raio})`); continue; }
      if (!g.buscarRota(ix, iy, alvo[0], alvo[1])) falhas.push(`${p.id}: não há caminho até lá`);
    }
    for (const q of m.moradores || []) {
      for (let i = 1; i < q.rota.length; i++) {
        const [ax, ay] = q.rota[i - 1], [bx, by] = q.rota[i]; conferidos++;
        if (!g.corpoLivre(ax, ay) || !g.linhaLivre(ax, ay, bx, by)) falhas.push(`${q.id} (${q.nome || ''}): caminhada bloqueada entre ${ax},${ay} e ${bx},${by}`);
      }
    }
    // Quanto de cada coisa importante fica atrás de um objeto desenhado depois
    const tela = document.createElement('canvas'), c = tela.getContext('2d', { willReadFrequently: true });
    const tapado = (x0, y0, l, a, base, fora) => {
      tela.width = l; tela.height = a; c.setTransform(1, 0, 0, 1, -x0, -y0);
      const quais = [];
      for (const o of cena.objetos) {
        if (o.y <= base || fora(o) || !CAIXAS[o.tipo]) continue;
        const e = o.escala || 1, [ex, ey, el, ea] = CAIXAS[o.tipo];
        if (o.x + ex * e > x0 + l || o.x + (ex + el) * e < x0 || o.y + ey * e > y0 + a || o.y + (ey + ea) * e < y0) continue;
        desenharSprite(c, o.tipo, o.variante, o.x, o.y, { escala: e }); quais.push(o.tipo);
      }
      if (!quais.length) return [0, ''];
      const d = c.getImageData(0, 0, l, a).data; let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 150) n++;
      return [n / (l * a), quais.join(', ')];
    };
    if (!mar) for (const p of m.pontos) {
      const daBarraca = o => o.tipo === 'barraca' && Math.abs(o.x - p.x + 40) < 3 && Math.abs(o.y - p.y + 46) < 3;
      const alvos = p.tipo === 'npc' ? [['personagem', p.x - 20, p.y - 76, 40, 72, p.y, 0.12]] : p.tipo === 'brincar' ? [['brincadeira', p.x - 40, p.y - 46, 80, 44, p.y + 4, 0.15]] : [];
      const b = m.objetos.find(daBarraca); if (b) alvos.push(['barraca', b.x - 88, b.y - 150, 176, 146, b.y, 0.16]);
      for (const [oque, x, y, l, a, base, limite] of alvos) {
        const [f, quais] = tapado(Math.round(x), Math.round(y), l, a, base, o => daBarraca(o) || o.ponto === p.id); conferidos++;
        if (f > limite) falhas.push(`${p.id}: ${Math.round(f * 100)}% de ${oque} atrás de ${quais}`);
      }
    }
    return { falhas, conferidos };
  });
  await pagina.close();
  return { ilha, falhas: [...erros, ...r.falhas], conferidos: r.conferidos };
}

(async () => {
  const navegador = await chromium.launch();
  const rs = await Promise.all(['pomar', 'escola', 'horizontes', 'descobertas', 'artes', 'mar'].map(i => conferir(navegador, i)));
  await navegador.close();
  for (const r of rs) { console.log(`${r.falhas.length ? '✘' : '✔'} ${r.ilha}: ${r.conferidos} conferências, ${r.falhas.length} problemas`); r.falhas.forEach(f => console.log('   ' + f)); }
  process.exit(rs.some(r => r.falhas.length) ? 1 : 0);
})();
