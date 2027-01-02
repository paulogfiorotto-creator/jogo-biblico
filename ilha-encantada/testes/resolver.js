// Resolve, tocando nas peças certas, a atividade que está na tela. Devolve false quando a mecânica não tem resolvedor.
// (escolher, ordenar, separar, grade, ligar pontos, montar palavra, repartir e missões: 2.537 das 2.940 atividades das matérias)
module.exports = async function resolver(p, a, tempo = 6000, aoPasso = null) {
  const d = a.dados || {}, palco = p.locator('#camada-sobreposta .palco').last(), clicar = l => l.click({ timeout: tempo });
  await palco.locator(':scope > *').first().waitFor({ state: 'attached', timeout: 15000 });
  if (a.mecanica === 'escolher-cartao') await clicar(palco.locator('.caixa-opcao > button.cartao').nth(d.resposta));
  else if (a.mecanica === 'ordenar') for (let i = 0; i < d.itens.length; i++) { await clicar(palco.locator(`button.cartao[data-idx="${i}"]`)); await p.waitForTimeout(120); }
  else if (a.mecanica === 'classificar') {
    const pecas = await palco.locator('.peca-classe').all();
    for (let i = 0; i < d.itens.length; i++) { await clicar(pecas[i]); await p.waitForTimeout(80); await clicar(palco.locator('.classe-caixa').nth(d.itens[i].g)); await p.waitForTimeout(150); }
  } else if (a.mecanica === 'grade' && ['tocar', 'caminho', 'colocar', 'memoria'].includes(d.modo)) {
    if (d.modo === 'memoria') await clicar(p.locator('#camada-sobreposta button:has-text("Esconder")'));
    for (const id of d.resposta) { const [l, c] = id.split(',').map(Number); await clicar(palco.locator('.grade-cel').nth(l * d.colunas + c)); }
  } else if (a.mecanica === 'ligar-pontos') {
    const pontos = palco.locator('.ligar-ponto .area'), n = d.pontos.length;
    for (let i = 1; i < n + (d.fechado ? 1 : 0); i++) await clicar(pontos.nth(i % n));
  } else if (a.mecanica === 'montar-palavra') {
    for (let i = 0; i < d.silabas.length; i++) { await clicar(palco.locator(`.linha-pecas .bloco-silaba[data-silaba="${d.silabas[i]}"]`).first()); await clicar(palco.locator('.encaixe').nth(i)); }
  } else if (a.mecanica === 'repartir') {
    // uma fruta para cada prato, em rodadas: toca na fruta e depois no prato
    const frutas = await palco.locator('.fruta').all(), pratos = palco.locator('.prato');
    for (const [i, f] of frutas.entries()) {
      await clicar(f); await p.waitForTimeout(90);
      const r = await pratos.nth(i % d.pratos).boundingBox();       // como o dedo: a fruta que já está no prato também vale como prato
      await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(260);
    }
  } else if (a.mecanica === 'missao') await jogarMissao(p, a, palco, clicar, aoPasso);
  else return false;
  return true;
};

/** Joga uma missão até o fim: toca no que brilha, escolhe o cartão certo, usa a bandeja na ordem e leva a luz até quem está escondido. */
async function jogarMissao(p, a, palco, clicar, aoPasso) {
  const passos = a.dados.passos, fim = Date.now() + 60000;
  let visto = -1;
  while (Date.now() < fim) {
    const e = await palco.evaluate(n => ({ indice: n.dataset.passo ? Number(n.dataset.indice) : -1, fim: !!document.querySelector('.celebracao') || !n.isConnected || !n.querySelector('.missao-cena') })).catch(() => ({ fim: true }));
    if (e.fim) break;
    if (e.indice < 0) { await p.waitForTimeout(60); continue; }
    const s = passos[e.indice];
    if (e.indice !== visto) { visto = e.indice; if (aoPasso) { await p.waitForTimeout(450); await aoPasso(e.indice, s); } }
    try {
      if (s.t === 'escolher') await clicar(palco.locator('.missao-acoes .caixa-opcao > button.cartao').nth(s.certa));
      else if (s.t === 'usar') { const b = palco.locator('.missao-acoes button.cartao:not(.certa):not([data-ordem="99"])'), n = await b.count(); if (n) { const o = await b.evaluateAll(l => l.map(x => Number(x.dataset.ordem))); await b.nth(o.indexOf(Math.min(...o))).click({ timeout: 1500 }); } }
      else if (s.t === 'lanterna' && await palco.locator('.missao-alvo.no-escuro').count()) {
        const [q, r] = [await palco.locator('.missao-cena').boundingBox(), await palco.locator('.missao-alvo.no-escuro').boundingBox()];
        const x = Math.max(q.x + 24, Math.min(q.x + q.width - 24, r.x + r.width / 2)), y = Math.max(q.y + 60, Math.min(q.y + q.height - 24, r.y + r.height / 2));
        await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.mouse.move(x, y, { steps: 6 }); await p.waitForTimeout(260); await p.mouse.up();
      } else {
        const b = palco.locator('.missao-botao:not([disabled]):not(.esperando), .missao-alvo:not(.discreto):not(.no-escuro)').first();
        // toque de verdade no meio do botão: ele pulsa sem parar, e click() ficaria esperando ele "parar"
        const r = await b.count() ? await b.boundingBox() : null;
        if (r) await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
      }
    } catch (x) { /* a peça andou ou o passo mudou: olha de novo */ }
    await p.waitForTimeout(70);
  }
}
