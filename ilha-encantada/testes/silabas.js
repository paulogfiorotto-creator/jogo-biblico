// As sílabas têm som próprio em cada palavra ("zá" em CASA, "ra" com r fraco em PERA, "bô" em BOLO).
// Confere que, na tela, esse som aparece sempre como a sílaba escrita (SA, RA, BO) e que toda peça tem som.
// Uso: node testes/silabas.js   (precisa do servidor: python3 testes/servidor.py, dentro de ilha-encantada/)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.addInitScript(() => { window.__testeSemVoz = true; });
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__pronto && window.__app);
  const { textos, mudas } = await p.evaluate(async () => {
    const { letrasNaTela } = await import('./js/atividades/motor.js'), textos = [], mudas = [];
    const falas = (await (await fetch('./audio/pf_dora/manifesto.json')).json()).falas;
    for (const a of (await (await fetch('./conteudo/atividades/leitura.json')).json()).atividades.filter(a => a.falasSilabas)) {
      const itens = a.itens || [a.dados];
      for (const i of itens) for (const s of [...(i.silabas || []), ...(i.pecas || []), ...(i.opcoes || []).filter(o => typeof o === 'string')]) if (!falas[a.falasSilabas[s]]) mudas.push(`${a.id} ${s}`);
      for (const t of [a.instrucao, a.demo, a.acerto, a.lugarErrado, ...(a.pistas || []), ...(a.itens || []).flatMap(i => [i.falaDevagar, i.acerto])]) if (t && /devagar: |começa com /.test(t)) textos.push([a.id, letrasNaTela(t, a.falasSilabas)]);
    }
    return { textos, mudas };
  });
  const LETRAS = '[A-ZÁÉÍÓÚÃÕÂÊÔ]+', certo = new RegExp(`(devagar: |começa com )(a letra |o som )?${LETRAS}[.?!]?( ${LETRAS}\\.)*$`), ruins = textos.filter(([, t]) => !certo.test(t));
  console.log(ruins.length ? `✘ sílaba escrita como se fala: ${ruins.map(x => x.join(' ')).join(' | ')}` : `✔ ${textos.length} textos com sílaba aparecem certos na tela`);
  console.log(mudas.length ? `✘ peças sem gravação: ${mudas.join(', ')}` : '✔ toda peça tem gravação');
  await b.close(); process.exit(ruins.length || mudas.length || !textos.length ? 1 : 0);
})();
