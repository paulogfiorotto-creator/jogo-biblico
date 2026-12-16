// Paleta oficial da direção de arte (docs/02-direcao-de-arte.md).
// Cores alegres, porém pouco saturadas; luz vinda do alto à esquerda.

export const PALETA = {
  marFundo: '#3f8fb5', marMedio: '#5fb3c9', marRaso: '#8fd3d6', espuma: '#f4fbf8',
  areia: '#f2ddb0', areiaSombra: '#e3c690', areiaMolhada: '#d8bd8a',
  grama: '#8dbf6a', gramaClara: '#b2d88a', gramaSombra: '#6fa75a', gramaFunda: '#55904f',
  mata: '#5c9452', mataFunda: '#3f7444',
  terra: '#e3c48f', terraClara: '#efd7a8', terraBorda: '#c7a06b', pedrinha: '#cdb48a',
  agua: '#5fb3c9', aguaClara: '#86cbd8', aguaFunda: '#3d8db0', margem: '#9b8a5c',
  madeira: '#b07a4a', madeiraClara: '#cf9a64', madeiraEscura: '#7e5232', madeiraFunda: '#5e3c25',
  telha: '#d9785a', telhaSombra: '#b4553f', telhaClara: '#ec9a78',
  parede: '#f6e7cc', paredeSombra: '#dcc6a2', pedra: '#b9b2a4', pedraClara: '#d9d3c5', pedraEscura: '#8f887b',
  folha: '#6fae5c', folhaClara: '#a9d57a', folhaSombra: '#4e8f4e', folhaFunda: '#3a7246',
  ipe: '#f3c63f', ipeClaro: '#fbe07a', ipeSombra: '#d9a12a',
  laranja: '#f2994a', laranjaClara: '#f9bd73', laranjaSombra: '#d9772e',
  manga: '#f6c04f', mangaRubor: '#e9774f', mangaSombra: '#d99a2a',
  banana: '#f5d25a', bananaSombra: '#d8ae2f',
  caju: '#e8604c', cajuClaro: '#f4a35a',
  tinta: '#3b3a4a', sombra: 'rgba(44, 62, 40, 0.24)', sombraForte: 'rgba(40, 52, 36, 0.32)',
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
