// Gera arte/mini-<ilha>.webp: as ilhas vistas do mar, iguais às ilhas de verdade.
// Uso (com o servidor local ligado): node ferramentas/miniaturas.mjs [porta] [ilhas…]
// Rode de novo sempre que o desenho de uma ilha mudar.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [porta = '8123', ...quais] = process.argv.slice(2);
const pasta = new URL('../arte/', import.meta.url); mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
await Promise.all((quais.length ? quais : ['pomar', 'escola', 'horizontes', 'descobertas', 'artes']).map(async ilha => {
  const p = await b.newPage({ viewport: { width: 1200, height: 1200 } });
  p.on('pageerror', e => { console.error(ilha, 'ERRO', e.message); process.exitCode = 1; });
  await p.goto(`http://localhost:${porta}/ferramentas/miniatura.html?ilha=${ilha}`);
  await p.waitForFunction('window.__imagem', null, { timeout: 90000 });
  const dados = Buffer.from((await p.evaluate('window.__imagem')).split(',')[1], 'base64');
  writeFileSync(new URL(`mini-${ilha}.webp`, pasta), dados);
  console.log(`mini-${ilha}.webp ${Math.round(dados.length / 1024)} KB`);
}));
await b.close();
