// Tudo o que o jogo falou durante um teste (window.__falasTeste) precisa ter gravação nas duas vozes.
const fs = require('fs'), path = require('path');
const vozes = ['pf_dora', 'pm_alex'].map(v => [v, JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'audio', v, 'manifesto.json'), 'utf8')).falas]);
/** Lista "voz: texto" das falas ditas que sairiam com a voz do aparelho. */
module.exports = falas => [...new Set(falas.map(f => String(f).replace(/\s+/g, ' ').trim()))].flatMap(f => vozes.filter(([, m]) => !m[f]).map(([v]) => `${v}: ${f}`));
