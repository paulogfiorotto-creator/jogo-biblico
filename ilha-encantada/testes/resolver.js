// Resolve, tocando nas peças certas, a atividade que está na tela. Devolve false quando a mecânica não tem resolvedor.
// (escolher, ordenar, separar, grade, ligar pontos e montar palavra: 2.316 das 2.730 atividades das matérias)
module.exports = async function resolver(p, a, tempo = 6000) {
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
  } else return false;
  return true;
};
