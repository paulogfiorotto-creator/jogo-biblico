// Cenas pequenas das atitudes (boas e ruins), para os cartões de resposta. Cada uma é desenhada com a gente da ilha.
// Nos cartões, "H" é a criança da cena: a que joga (h: 1) ou uma das crianças da ilha.
import { pessoa, cenario, clima, figura, balao, coracoes, banco, porta, cama, mesa, bicho, escada, arvoreAlta, alturaSentado } from './missoes-arte.js';
import { desenharSprite } from './objetos.js';

const TAU = Math.PI * 2;
const risca = (c, cor, l, f) => { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); f(c); c.stroke(); };
const V = { vista: 'frente' };
const gritos = (c, x, y, d) => risca(c, '#e2504a', 5, () => { for (const [a, k] of [[-.5, 1], [0, 1.25], [.5, 1]]) { c.moveTo(x + d * Math.cos(a) * 10, y + Math.sin(a) * 10); c.lineTo(x + d * Math.cos(a) * 30 * k, y + Math.sin(a) * 30 * k); } });
const sentado = (quem, x, o = {}) => [quem, x, { ...V, acao: 'sentar', y: alturaSentado(quem === 'H' ? 'heroi' : quem), ...o }];
const ventinho = (c, x, y) => risca(c, 'rgba(255,255,255,.95)', 5, () => { for (const [dy, l] of [[0, 40], [14, 54], [28, 34]]) { c.moveTo(x, y + dy); c.quadraticCurveTo(x + l * .5, y + dy - 9, x + l, y + dy); c.arc(x + l, y + dy - 7, 7, Math.PI / 2, -Math.PI * .6, true); } });
const lixeira = (c, x) => { c.fillStyle = '#4f9d69'; c.beginPath(); c.moveTo(x - 25, -62); c.lineTo(x + 25, -62); c.lineTo(x + 20, 0); c.lineTo(x - 20, 0); c.fill(); risca(c, '#3b7d52', 9, () => { c.moveTo(x - 29, -62); c.lineTo(x + 29, -62); }); risca(c, '#3b7d52', 3, () => { for (const d of [-9, 0, 9]) { c.moveTo(x + d, -50); c.lineTo(x + d * .8, -10); } }); };
const tapete = (c, x, l = 90) => { c.fillStyle = '#d9624a'; c.beginPath(); c.ellipse(x, 10, l, 17, 0, 0, TAU); c.fill(); risca(c, '#ffd257', 4, () => c.ellipse(x, 10, l - 11, 11, 0, 0, TAU)); };

// f: cenário · antes/depois: o que vai atrás e na frente das pessoas · g: [quem, x, pose]
export const CENAS = {
  // boas maneiras
  'bom-dia': { f: 'praca', g: [['H', -58, { dir: 1, acao: 'saudar', humor: 'feliz' }], ['seu-joao', 62, { dir: -1, acao: 'saudar', humor: 'contente' }]], depois: c => balao(c, -62, -136, ['sol'], { tam: 44, lado: -1 }) },
  'boa-tarde': { f: 'praca', hora: 'tarde', g: [['H', -58, { dir: 1, acao: 'saudar', humor: 'feliz' }], ['dona-cida', 62, { dir: -1, acao: 'saudar', humor: 'contente' }]], depois: c => balao(c, -62, -136, ['sol_se_pondo'], { tam: 44, lado: -1 }) },
  'boa-noite': { f: 'praca', hora: 'noite', g: [['H', -58, { dir: 1, acao: 'saudar', humor: 'feliz' }], ['vovo-rosa', 62, { dir: -1, acao: 'saudar', humor: 'contente' }]], depois: c => balao(c, -62, -136, ['lua'], { tam: 44, lado: -1 }) },
  obrigado: { f: 'casa', g: [['H', -44, { dir: 1, acao: 'oferecer', item: 'presente', humor: 'feliz' }], ['tia-bia', 64, { dir: -1, acao: 'oferecer', humor: 'contente' }]], depois: c => balao(c, -56, -136, ['coracao_vermelho'], { tam: 42, lado: -1 }) },
  'por-favor': { f: 'casa', g: [['H', -58, { dir: 1, acao: 'pedir', humor: 'contente' }], ['dona-amora', 56, { dir: -1, acao: 'oferecer', item: 'suco' }]] },
  mandar: { f: 'casa', g: [['H', -58, { dir: 1, acao: 'boca', humor: 'bravo' }], ['dona-amora', 66, { dir: -1, acao: 'triste', humor: 'triste' }]], depois: c => gritos(c, -18, -92, 1) },
  'pedir-licenca': { f: 'rua', g: [['lia', 8, { dir: 1, acao: 'oferecer' }], ['tio-beto', 88, { dir: -1 }], ['H', -82, { dir: 1, acao: 'saudar', humor: 'contente' }]] },
  empurrar: { f: 'rua', g: [['H', -34, { dir: 1, acao: 'abracar', humor: 'bravo' }], ['tito', 44, { dir: 1, acao: 'surpresa', prog: .5, humor: 'surpresa', giro: .32 }]], depois: c => risca(c, '#e2504a', 5, () => { c.moveTo(80, -122); c.lineTo(100, -132); c.moveTo(86, -98); c.lineTo(108, -100); }) },
  desculpa: { f: 'praca', g: [['H', -52, { dir: 1, acao: 'maoNoPeito', humor: 'triste' }], ['nina', 56, { dir: -1, humor: 'normal' }]], depois: c => balao(c, -60, -134, ['coracao_vermelho'], { tam: 40, lado: -1 }) },
  'dar-as-costas': { f: 'praca', g: [['H', -50, { dir: -1, acao: 'firme', humor: 'bravo' }], ['nina', 62, { dir: -1, acao: 'triste', humor: 'triste', lagrima: true }]] },
  ouvir: { f: 'casa', antes: c => { tapete(c, -44, 74); banco(c, 62, 110); }, g: [['H', -52, { dir: 1, acao: 'sentarChao', humor: 'contente' }], sentado('seu-joao', 58, { humor: 'feliz' })], depois: c => balao(c, 46, -152, ['barco'], { tam: 42 }) },
  interromper: { f: 'rua', g: [['lia', -78, { dir: 1, humor: 'surpresa' }], ['tio-beto', 82, { dir: -1, humor: 'surpresa' }], ['H', 0, { ...V, acao: 'boca', humor: 'feliz' }]], depois: c => { gritos(c, 34, -96, 1); gritos(c, -34, -96, -1); } },
  'comer-bem': { f: 'casa', g: [['H', 0, { ...V, acao: 'sentar', y: -24, humor: 'contente' }]], depois: c => { mesa(c, 0, 210, '#c98f52'); figura(c, 'prato_comida', 0, -76, 62); figura(c, 'copo_vidro', 62, -84, 42); } },
  'boca-cheia': { f: 'casa', g: [['H', 0, { ...V, acao: 'boca', y: -24, humor: 'feliz' }]], depois: c => { mesa(c, 0, 210, '#c98f52'); figura(c, 'prato_comida', -6, -72, 54, .2); for (const [x, y] of [[-46, -96], [-24, -112], [34, -108], [56, -88], [76, -66]]) figura(c, 'biscoito', x, y, 17); gritos(c, 42, -86, 1); } },
  'lavar-maos': { f: 'casa', g: [['H', -38, { dir: 1, acao: 'oferecer', humor: 'contente' }]], depois: c => { mesa(c, 62, 96, '#7fb2e5'); figura(c, 'bacia', 56, -82, 78); figura(c, 'sabonete', 92, -112, 34); figura(c, 'bolhas', 22, -124, 40); } },
  'bater-porta': { f: 'rua', antes: c => porta(c, -12, 0, { placa: 'flor' }), g: [['H', 84, { dir: -1, acao: 'apontar', humor: 'contente' }]], depois: c => risca(c, '#ffd257', 5, () => { c.moveTo(22, -104); c.lineTo(12, -116); c.moveTo(34, -110); c.lineTo(32, -126); }) },
  'levantar-mao': { f: 'escola', g: [['H', -52, { dir: 1, acao: 'erguer', humor: 'contente' }], ['professor-leo', 60, { dir: -1, acao: 'oferecer', humor: 'contente' }]] },
  'falar-com-calma': { f: 'praca', g: [['H', -50, { dir: 1, acao: 'oferecer', humor: 'contente' }], ['bruno', 54, { dir: -1, humor: 'normal' }]], depois: c => balao(c, -58, -136, ['coracao_vermelho'], { tam: 42, lado: -1 }) },
  'lixo-no-lixo': { f: 'praca', antes: c => lixeira(c, 56), g: [['H', -38, { dir: 1, acao: 'oferecer', humor: 'contente' }]], depois: c => figura(c, 'casca_banana', 40, -94, 42) },
  'lixo-no-chao': { f: 'praca', antes: c => lixeira(c, 92), g: [['H', -44, { dir: -1, andando: .8, fase: 1 }]], depois: c => { figura(c, 'casca_banana', 30, -4, 44); figura(c, 'papel', -4, 10, 32, .4); } },
  // respeito aos mais velhos
  'dar-o-lugar': { f: 'barco', antes: c => banco(c, 42, 170), g: [sentado('vovo-rosa', 56, { humor: 'feliz' }), ['H', -66, { dir: 1, acao: 'oferecer', humor: 'contente' }]] },
  'ficar-sentado': { f: 'barco', antes: c => banco(c, 40, 170), g: [sentado('H', 46, { humor: 'contente' }), ['vovo-rosa', -84, { dir: 1, com: ['bengala'], humor: 'triste' }]] },
  'dar-passagem': { f: 'rua', g: [['H', -84, { ...V, y: -10, humor: 'contente' }], ['seu-joao', 16, { dir: 1, com: ['bengala'], andando: .5, fase: .8, humor: 'contente' }]], depois: c => risca(c, '#4f9d69', 7, () => { c.moveTo(66, -52); c.lineTo(108, -52); c.moveTo(94, -66); c.lineTo(108, -52); c.lineTo(94, -38); }) },
  'passar-correndo': { f: 'rua', g: [['seu-joao', -50, { dir: 1, com: ['bengala'], humor: 'surpresa' }], ['H', 62, { dir: 1, andando: 1, fase: 1.3, humor: 'feliz' }]], depois: c => risca(c, '#ffffff', 5, () => { for (const y of [-90, -66, -42]) { c.moveTo(4, y); c.lineTo(28, y); } }) },
  'levar-sacolas': { f: 'rua', g: [['vovo-rosa', 58, { dir: -1, humor: 'feliz' }], ['H', -42, { dir: 1, acao: 'carregar', item: 'sacolas', humor: 'contente' }]] },
  'so-olhar': { f: 'rua', g: [['vovo-rosa', 40, { dir: -1, acao: 'carregar', item: 'sacolas', humor: 'triste', giro: .1 }], ['H', -72, { ...V, humor: 'normal' }]] },
  'dar-o-braco': { f: 'rua', g: [['vovo-rosa', 34, { dir: 1, com: ['bengala'], andando: .5, fase: .6, humor: 'contente' }], ['H', -22, { dir: 1, acao: 'oferecer', andando: .5, fase: .6, humor: 'contente' }]] },
  flor: { f: 'praca', g: [['H', -52, { dir: 1, acao: 'oferecer', item: 'flor', humor: 'feliz' }], ['vovo-rosa', 56, { dir: -1, acao: 'oferecer', humor: 'feliz' }]], depois: c => coracoes(c, 4, -116, .9) },
  'zombar-vovo': { f: 'praca', g: [['H', -56, { dir: 1, acao: 'apontar', humor: 'feliz' }], ['seu-joao', 58, { dir: -1, com: ['bengala'], acao: 'triste', humor: 'triste' }]], depois: c => gritos(c, -16, -108, 1) },
  // ajudar
  curativo: { f: 'praca', g: [['caio', 46, { dir: -1, acao: 'sentarChao', machucado: 'curativo', humor: 'contente' }], ['H', -46, { dir: 1, acao: 'agachar', humor: 'contente' }]], depois: c => coracoes(c, 0, -100, .8, 2) },
  'passar-reto': { f: 'praca', g: [['caio', -56, { dir: 1, acao: 'sentarChao', machucado: 'sim', humor: 'triste', lagrima: true }], ['H', 62, { dir: 1, andando: 1, fase: 1 }]] },
  'chamar-adulto': { f: 'praca', g: [['nina', -84, { dir: 1, acao: 'sentarChao', machucado: 'sim', humor: 'triste', lagrima: true }], ['H', -8, { dir: 1, acao: 'saudar', humor: 'surpresa' }], ['seu-valentim', 88, { dir: -1, andando: .8, fase: .8 }]] },
  'levar-agua': { f: 'posto', antes: c => { c.depoisDaCama = cama(c, 22); }, g: [['seu-lino', 18, { y: -44, deitado: -1, humor: 'contente', semSombra: true }], ['H', -138, { dir: 1, acao: 'oferecer', item: 'copo_vidro', humor: 'contente', frente: true }]], larg: 340 },
  'fazer-barulho': { f: 'posto', antes: c => { c.depoisDaCama = cama(c, 22); }, g: [['seu-lino', 18, { y: -44, deitado: -1, humor: 'triste', semSombra: true }], ['H', -138, { dir: 1, acao: 'oferecer', item: 'tambor', humor: 'feliz', frente: true }]], depois: c => gritos(c, -92, -104, 1), larg: 340 },
  levantar: { f: 'praca', g: [['tito', 52, { dir: -1, acao: 'sentarChao', humor: 'normal' }], ['H', -42, { dir: 1, acao: 'oferecer', humor: 'contente' }]], depois: c => figura(c, 'skate', 100, -12, 48, .5) },
  'rir-da-queda': { f: 'praca', g: [['tito', 52, { dir: -1, acao: 'sentarChao', humor: 'triste', lagrima: true }], ['H', -46, { dir: 1, acao: 'apontar', humor: 'feliz' }]], depois: c => { figura(c, 'skate', 100, -12, 48, .5); gritos(c, -8, -106, 1); } },
  dividir: { f: 'praca', g: [['H', -46, { dir: 1, acao: 'oferecer', item: 'sanduiche', humor: 'contente' }], ['rafa', 50, { dir: -1, acao: 'oferecer', humor: 'feliz' }]] },
  'esconder-lanche': { f: 'praca', g: [['H', -52, { dir: -1, acao: 'oferecer', item: 'sanduiche', humor: 'bravo' }], ['rafa', 54, { dir: -1, acao: 'triste', humor: 'triste' }]] },
  emprestar: { f: 'casa', antes: c => tapete(c, 0, 110), g: [['H', -46, { dir: 1, acao: 'oferecer', item: 'carro', humor: 'contente' }], ['gui', 46, { dir: -1, acao: 'oferecer', humor: 'feliz' }]] },
  'tomar-brinquedo': { f: 'casa', antes: c => tapete(c, 0, 110), g: [['H', -44, { dir: -1, acao: 'oferecer', item: 'urso_pelucia', humor: 'bravo' }], ['bel', 50, { dir: -1, acao: 'pedir', humor: 'triste', lagrima: true }]] },
  convidar: { f: 'praca', g: [['duda', 66, { dir: -1, humor: 'contente' }], ['H', -56, { dir: 1, acao: 'saudar', humor: 'feliz' }]], depois: c => figura(c, 'bola', 8, -14, 38) },
  'deixar-de-fora': { f: 'praca', g: [['duda', 88, { dir: -1, acao: 'triste', humor: 'triste' }], ['H', -88, { dir: 1, acao: 'saudar', humor: 'feliz' }], ['rafa', -6, { dir: -1, humor: 'feliz' }]], depois: c => figura(c, 'bola', -48, -14, 32) },
  'abrir-caminho': { f: 'rua', g: [['teo', 14, { dir: 1, humor: 'feliz' }], ['H', -84, { ...V, y: -10, acao: 'oferecer', humor: 'contente' }]], depois: c => risca(c, '#4f9d69', 7, () => { c.moveTo(66, -52); c.lineTo(108, -52); c.moveTo(94, -66); c.lineTo(108, -52); c.lineTo(94, -38); }) },
  abraco: { f: 'praca', g: [['bel', 24, { dir: -1, acao: 'abracar' }], ['H', -24, { dir: 1, acao: 'abracar' }]], depois: c => coracoes(c, 0, -136, .9) },
  'ajudar-pequeno': { f: 'casa', antes: c => banco(c, 52, 110), g: [sentado('gui', 52, { humor: 'feliz', y: -20 }), ['H', -42, { dir: 1, acao: 'agachar', humor: 'contente' }]], depois: c => figura(c, 'tenis', 8, -16, 34) },
  orar: { f: 'posto', antes: c => { c.depoisDaCama = cama(c, 22); }, g: [['duda', 20, { y: -44, deitado: -1, humor: 'contente', semSombra: true }], ['H', -136, { dir: 1, acao: 'pedir', humor: 'respirando', frente: true }]], larg: 340 },
  'cuidar-do-bicho': { f: 'praca', depois: c => { bicho(c, 'cachorro', 54, .4, { tam: 84, dir: -1 }); figura(c, 'bacia', 8, -12, 44); }, g: [['H', -56, { dir: 1, acao: 'agachar', humor: 'contente' }]] },
  'guardar-brinquedos': { f: 'casa', antes: c => tapete(c, 0, 116), g: [['H', -50, { dir: 1, acao: 'agachar', item: 'bola', humor: 'contente' }]], depois: c => { figura(c, 'cesto', 48, -32, 84); figura(c, 'urso_pelucia', 32, -66, 40); figura(c, 'aviao', 64, -68, 38); } },
  'deixar-baguncado': { f: 'casa', antes: c => tapete(c, 0, 116), g: [['H', 62, { dir: 1, andando: .9, fase: 1 }]], depois: c => { figura(c, 'urso_pelucia', -76, -10, 44, .6); figura(c, 'carro', -32, 0, 44); figura(c, 'bola', 6, 6, 34); figura(c, 'lapis_cor', -52, 22, 36); } },
  // coragem
  'com-adulto': { f: 'praca', antes: c => { arvoreAlta(c, 26, 4); escada(c, -4, 14, 120); }, g: [['H', 8, { vista: 'costas', acao: 'subir', y: -42, semSombra: true }], ['seu-valentim', -78, { dir: 1, acao: 'oferecer' }]], alto: 300 },
  'subir-sozinho': { f: 'praca', antes: c => arvoreAlta(c, 26, 4, { secos: [0, 1] }), g: [['H', 62, { vista: 'costas', acao: 'subir', y: -96, semSombra: true }]], alto: 300 },
  vacina: { f: 'posto', g: [['H', -44, { ...V, humor: 'contente' }], ['doutora-ana', 62, { dir: -1, acao: 'agachar', humor: 'contente' }]], depois: c => { figura(c, 'curativo', -24, -56, 22, .5); coracoes(c, 8, -126, .9, 2); } },
  esconder: { f: 'casa', g: [['H', 26, { ...V, acao: 'agachar', humor: 'medo' }]], depois: c => mesa(c, 20, 200, '#c98f52') },
  'respirar-fundo': { f: 'praca', g: [['H', -34, { ...V, humor: 'respirando' }]], depois: c => ventinho(c, 20, -108) },
  'pedir-ajuda': { f: 'casa', g: [['H', -52, { dir: 1, acao: 'pedir', humor: 'normal' }], ['tio-beto', 58, { dir: -1, acao: 'agachar', humor: 'contente' }]] },
  lanterna: { f: 'quarto', g: [['H', -20, { dir: 1, acao: 'oferecer', item: 'lanterna-acesa', humor: 'contente' }]], depois: c => figura(c, 'urso_pelucia', 74, -28, 62) },
  defender: { f: 'praca', g: [['bruno', -88, { dir: 1, acao: 'apontar', humor: 'bravo' }], ['malu', 90, { dir: -1, acao: 'triste', humor: 'normal' }], ['H', 2, { ...V, acao: 'firme', humor: 'normal' }]] },
  'zombar-junto': { f: 'praca', g: [['bruno', -84, { dir: 1, acao: 'apontar', humor: 'feliz' }], ['H', -18, { dir: 1, acao: 'apontar', humor: 'feliz' }], ['malu', 82, { dir: -1, acao: 'triste', humor: 'triste', lagrima: true }]] },
  'chegar-na-escola': { f: 'escola', g: [['H', -62, { dir: 1, acao: 'saudar', humor: 'feliz' }], ['dona-cida', 62, { dir: -1, acao: 'firme', humor: 'feliz' }]] },
  'fugir-correndo': { f: 'praca', g: [['H', 20, { dir: 1, andando: 1, fase: 1.2, humor: 'medo' }]], depois: c => risca(c, '#ffffff', 6, () => { for (const y of [-92, -66, -40]) { c.moveTo(-76, y); c.lineTo(-36, y); } }) },
  'bater-no-amigo': { f: 'praca', g: [['H', -38, { dir: 1, acao: 'apontar', humor: 'bravo' }], ['bruno', 46, { dir: -1, acao: 'surpresa', prog: .5, humor: 'bravo' }]], depois: c => risca(c, '#e2504a', 6, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3; c.moveTo(4 + Math.cos(a) * 9, -98 + Math.sin(a) * 9); c.lineTo(4 + Math.cos(a) * 24, -98 + Math.sin(a) * 24); } }) },
  // verdade e honra
  'contar-verdade': { f: 'casa', g: [['H', -64, { dir: 1, acao: 'maoNoPeito', humor: 'triste' }], ['dona-amora', 72, { dir: -1, humor: 'contente' }]], depois: c => figura(c, 'cacos', 6, 6, 62) },
  'culpar-o-gato': { f: 'casa', g: [['H', -66, { dir: 1, acao: 'apontar', humor: 'normal' }]], depois: c => { figura(c, 'cacos', 0, 10, 62); bicho(c, 'gato', 72, .3, { tam: 80, dir: -1 }); } },
  'esconder-cacos': { f: 'casa', antes: c => { figura(c, 'cacos', 44, -4, 62); tapete(c, 52, 70); }, g: [['H', -32, { dir: 1, acao: 'agachar', humor: 'medo' }]] },
  'devolver-bolsa': { f: 'rua', g: [['H', -50, { dir: 1, acao: 'oferecer', item: 'bolsinha', humor: 'contente' }], ['lia', 60, { dir: -1, acao: 'oferecer', humor: 'feliz' }]] },
  'ficar-com-bolsa': { f: 'rua', g: [['lia', -66, { dir: 1, acao: 'surpresa', prog: .5, humor: 'triste' }], ['H', 58, { dir: 1, acao: 'oferecer', item: 'bolsinha', andando: .8, fase: 1 }]] },
  // cavalheirismo
  'guarda-chuva': { f: 'praca', chuva: true, g: [['malu', 40, { dir: -1, humor: 'feliz' }], ['H', -24, { dir: 1, acao: 'erguer', item: 'guarda-chuva-grande', humor: 'contente' }]] },
  'so-para-mim': { f: 'praca', chuva: true, g: [['malu', 80, { dir: -1, acao: 'triste', humor: 'triste' }], ['H', -46, { dir: -1, acao: 'erguer', item: 'guarda-chuva-aberto', humor: 'contente' }]] },
  'segurar-porta': { f: 'rua', antes: c => porta(c, -46, 1, { placa: 'bolo' }), g: [['lia-bebe', -30, { dir: -1, humor: 'contente' }], ['H', 62, { dir: -1, acao: 'oferecer', humor: 'contente' }]] },
  'fechar-na-cara': { f: 'rua', antes: c => porta(c, -46, .25, { placa: 'bolo' }), g: [['H', -44, { dir: -1, andando: .8, fase: 1 }], ['lia-bebe', 82, { dir: -1, acao: 'carregar', item: 'sacolas', humor: 'triste' }]] },
  casaco: { f: 'praca', hora: 'tarde', g: [['H', -48, { dir: 1, acao: 'oferecer', item: 'roupa', humor: 'contente' }], ['nina', 50, { dir: -1, acao: 'pedir', humor: 'contente' }]], depois: c => ventinho(c, 30, -150) },
  'puxar-cabelo': { f: 'praca', g: [['nina', 42, { dir: 1, humor: 'triste', lagrima: true }], ['H', -34, { dir: 1, acao: 'apontar', humor: 'feliz' }]] },
  // paciência
  'esperar-na-fila': { f: 'praca', antes: c => desenharSprite(c, 'carrinho', 0, 84, -6, { escala: 1.2 }), g: [['rafa', 22, { dir: 1 }], ['H', -42, { dir: 1, humor: 'contente' }], ['duda', -104, { dir: 1, humor: 'contente' }]], larg: 300 },
  'furar-a-fila': { f: 'praca', antes: c => desenharSprite(c, 'carrinho', 0, 92, -6, { escala: 1.2 }), g: [['H', 30, { dir: 1, acao: 'abracar', humor: 'feliz' }], ['rafa', -44, { dir: 1, acao: 'surpresa', prog: .5, humor: 'bravo' }], ['duda', -106, { dir: 1, humor: 'bravo' }]], larg: 300 },
  birra: { f: 'casa', antes: c => tapete(c, -30, 84), g: [['H', -36, { dir: 1, acao: 'sentarChao', humor: 'bravo', lagrima: true }], ['tia-bia', 76, { dir: -1, humor: 'normal' }]], depois: c => { gritos(c, 8, -62, 1); gritos(c, -74, -62, -1); } },
  'esperar-a-vez': { f: 'praca', antes: c => desenharSprite(c, 'escorregador', 0, 52, 4, { escala: 1.25 }), g: [['nina', 38, { dir: 1, y: -112, acao: 'mostrar', humor: 'feliz', semSombra: true }], ['H', -72, { dir: 1, humor: 'contente' }]], alto: 300 },
};

/** Desenha a cena num quadrado de L pontos (o chão fica perto da base). */
export function desenharCena(c, k, { L = 320, heroi = false } = {}) {
  const v = CENAS[k];
  if (!v) return;
  const larg = Math.max(v.larg || 250, v.alto ? v.alto : 0), e = L / larg, base = 44, topo = base - larg, x0 = -larg / 2, x1 = larg / 2, t = .4;
  const criancas = ['tito', 'nina', 'rafa', 'duda', 'caio', 'malu'], usadas = v.g.map(g => g[0]);
  const livre = criancas.filter(n => !usadas.includes(n));
  const H = heroi ? 'heroi' : livre[[...k].reduce((s, l) => s + l.charCodeAt(0), 0) % livre.length];
  c.save(); c.scale(e, e); c.translate(-x0, -topo);
  const f = { tipo: v.f, hora: v.hora, chuva: v.chuva };
  cenario(c, f, { x0, x1, topo, base, t, evitar: [[-40, 40]] });
  c.fillStyle = v.hora === 'noite' ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.30)'; c.fillRect(x0, topo, larg, larg);   // o fundo fica mais claro: a atitude aparece melhor
  if (v.antes) v.antes(c);
  const gente = v.g.map(([quem, x, o]) => ({ quem: quem === 'H' ? H : quem, x, ...o }));
  const pinta = a => { c.save(); if (a.giro) { c.translate(a.x, 0); c.rotate(a.giro); c.translate(-a.x, 0); } pessoa(c, a, t); c.restore(); };
  gente.filter(a => !a.frente).forEach(pinta);
  if (c.depoisDaCama) { c.depoisDaCama(); c.depoisDaCama = null; }
  gente.filter(a => a.frente).forEach(pinta);
  if (v.chuva) clima(c, f, { x0, x1, topo, base, t });
  if (v.depois) v.depois(c);
  c.restore();
}
