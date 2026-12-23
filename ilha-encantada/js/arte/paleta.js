// Paleta oficial da direção de arte (docs/02-direcao-de-arte.md).
// Entrega 5: cores mais vivas e luminosas; luz vinda do alto à esquerda.

export const PALETA = {
  marFundo: '#1f7dab', marMedio: '#34a6c9', marRaso: '#86e3da', espuma: '#ffffff',
  areia: '#fbe4b1', areiaSombra: '#eccb8d', areiaMolhada: '#dcb679',
  grama: '#86ca5f', gramaClara: '#b3e27d', gramaSombra: '#62b153', gramaFunda: '#43914a',
  mata: '#4d9a4f', mataFunda: '#317543',
  terra: '#edcc91', terraClara: '#f8dfad', terraBorda: '#c4965d', pedrinha: '#cbb089',
  agua: '#4cbad4', aguaClara: '#92e0e4', aguaFunda: '#2b93bb', margem: '#a8915a',
  madeira: '#b97f4b', madeiraClara: '#daa468', madeiraEscura: '#80512f', madeiraFunda: '#5b3820',
  telha: '#e2775a', telhaSombra: '#b9523d', telhaClara: '#f29d7a',
  parede: '#fbecd0', paredeSombra: '#e0c9a3', pedra: '#bdb6ab', pedraClara: '#ddd7cb', pedraEscura: '#8f887d',
  folha: '#6cb85a', folhaClara: '#aedd77', folhaSombra: '#48934c', folhaFunda: '#327045',
  ipe: '#f7c93a', ipeClaro: '#fde67f', ipeSombra: '#dd9f26',
  laranja: '#f7953c', laranjaClara: '#ffc67d', laranjaSombra: '#dd7025',
  manga: '#fac244', mangaRubor: '#ee7349', mangaSombra: '#dd9a24',
  banana: '#f8d654', bananaSombra: '#dcae2a',
  caju: '#ee5c48', cajuClaro: '#f8a75a',
  tinta: '#3b3a4a', sombra: 'rgba(30, 66, 48, 0.24)', sombraForte: 'rgba(28, 56, 42, 0.32)',
};

// Tons de pele (do mais claro ao mais escuro), cabelos e roupas
export const PELES = ['#f6d3b3', '#ebbd97', '#d39b6f', '#b17449', '#87532f', '#5e3822'];
export const CABELOS = ['#2b211c', '#4a2e1f', '#7a4b2a', '#b5562b', '#d9ae5f', '#c9c6c0'];
export const ROUPAS = ['#ef8a6f', '#f5b841', '#4f9d69', '#4a8fc1', '#9b7fc4', '#e56a8a', '#2f8a8a', '#f2efe6'];
export const CALCAS = ['#4a6fa5', '#6b4f3a', '#3b3a4a', '#7c8a4a', '#c07a5a'];

export const ESTILOS_CABELO = {
  curto: 'Curto', cacheado: 'Cacheado', crespo: 'Crespo volumoso', rabo: 'Rabo de cavalo',
  trancas: 'Duas tranças', longo: 'Longo e liso', coque: 'Coque',
};
export const ESTILOS_ROUPA = { camiseta: 'Camiseta e bermuda', vestido: 'Vestido', macacao: 'Jardineira' };
export const ACESSORIOS = { nenhum: 'Nenhum', chapeu: 'Chapéu de palha', laco: 'Laço', bone: 'Boné', oculos: 'Óculos' };

// Escurece/clareia uma cor hexadecimal (fator de -1 a 1)
export function tom(hex, fator) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (fator >= 0) { r += (255 - r) * fator; g += (255 - g) * fator; b += (255 - b) * fator; }
  else { r *= 1 + fator; g *= 1 + fator; b *= 1 + fator; }
  return `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
}

export function comAlfa(hex, alfa) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

/** Mistura duas cores hexadecimais (t de 0 a 1). */
export function mesclar(a, b, t) {
  const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16);
  const m = d => Math.round(((na >> d) & 255) * (1 - t) + ((nb >> d) & 255) * t);
  return `rgb(${m(16)}, ${m(8)}, ${m(0)})`;
}
