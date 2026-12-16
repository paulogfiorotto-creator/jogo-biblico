// Utilidades gerais: números, aleatoriedade com semente, DOM e espera.

export const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
export const misturar = (a, b, t) => a + (b - a) * t;
export const suavizar = t => t * t * (3 - 2 * t);
export const distancia = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

// Gerador pseudoaleatório determinístico (mulberry32): a mesma semente
// produz sempre a mesma pintura da ilha, em qualquer aparelho.
export function criarAleatorio(semente = 1) {
  let s = semente >>> 0;
  const proximo = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    proximo,
    entre: (a, b) => a + (b - a) * proximo(),
    inteiro: (a, b) => Math.floor(a + (b - a + 1) * proximo()),
    escolher: lista => lista[Math.floor(proximo() * lista.length)],
  };
}

export function embaralhar(lista, aleatorio = Math.random) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor((typeof aleatorio === 'function' ? aleatorio() : aleatorio.proximo()) * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const esperar = ms => new Promise(r => setTimeout(r, ms));

// Cria elemento DOM: el('button', { class: 'x', onclick }, [filhos])
export function el(tag, atributos = {}, filhos = []) {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(atributos)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (chave.startsWith('on') && typeof valor === 'function') no.addEventListener(chave.slice(2), valor);
    else if (chave === 'texto') no.textContent = valor;
    else if (chave === 'html') no.innerHTML = valor;
    else if (chave === 'estilo') Object.assign(no.style, valor);
    else no.setAttribute(chave, valor === true ? '' : valor);
  }
  for (const filho of [].concat(filhos)) {
    if (filho === null || filho === undefined || filho === false) continue;
    no.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
  }
  return no;
}

export function icone(id, classe = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  if (classe) svg.setAttribute('class', classe);
  const uso = document.createElementNS(ns, 'use');
  uso.setAttribute('href', `#${id}`);
  svg.append(uso);
  return svg;
}

export function svgEl(tag, atributos = {}, filhos = []) {
  const no = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [chave, valor] of Object.entries(atributos)) {
    if (valor === undefined || valor === null) continue;
    if (chave.startsWith('on') && typeof valor === 'function') no.addEventListener(chave.slice(2), valor);
    else if (chave === 'texto') no.textContent = valor;
    else no.setAttribute(chave, valor);
  }
  for (const filho of [].concat(filhos)) if (filho) no.append(filho);
  return no;
}

// Números por extenso (0–100), com gênero para 1 e 2 e derivados
// ("uma laranja", "duas mangas", "vinte e uma frutas").
const UNIDADES_M = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const UNIDADES_F = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const DEZ_A_DEZENOVE = ['dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];

export function porExtenso(n, genero = 'm') {
  const unidades = genero === 'f' ? UNIDADES_F : UNIDADES_M;
  if (n < 10) return unidades[n];
  if (n < 20) return DEZ_A_DEZENOVE[n - 10];
  if (n === 100) return 'cem';
  const d = Math.floor(n / 10), u = n % 10;
  return u === 0 ? DEZENAS[d] : `${DEZENAS[d]} e ${unidades[u]}`;
}

export function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatarData(iso) {
  try {
    return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return iso; }
}
