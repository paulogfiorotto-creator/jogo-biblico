// Peças visuais reutilizadas nas atividades de matemática: frutas, cesta e pratos.
import { el, svgEl } from '../util.js';
import { cestaSVG } from '../arte/ilustracoes.js';

export const TAM_FRUTA = 92;
const NOMES = { laranja: 'laranja', manga: 'manga', banana: 'banana' };

export function criarFruta(tipo, rotulo) {
  const no = el('button', { class: 'peca fruta', 'aria-label': rotulo || NOMES[tipo] });
  const svg = svgEl('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
  svg.append(svgEl('use', { href: `#s-${tipo}`, x: 0, y: 0, width: 100, height: 100 }));
  no.append(svg);
  return no;
}

// Cesta em duas camadas (fundo e frente) para as frutas parecerem dentro dela
export class Cesta {
  constructor(palco, x, y, l = 300, a = 200) {
    this.palco = palco;
    this.x = x; this.y = y; this.l = l; this.a = a;
    this.fundo = el('div', { class: 'cesta-fundo', 'aria-hidden': 'true' });
    this.frente = el('div', { class: 'cesta-frente', 'aria-hidden': 'true' }, [cestaSVG()]);
    this.alvo = el('div', { class: 'cesta-alvo', 'aria-label': 'cesta' });
    palco.no.append(this.fundo, this.alvo, this.frente);
    this.posicionar();
  }
  posicionar() {
    this.palco.pos(this.fundo, this.x, this.y - this.a * 0.05, this.l * 0.9, this.a * 0.5);
    this.palco.pos(this.frente, this.x, this.y, this.l, this.a);
    this.palco.pos(this.alvo, this.x, this.y - this.a * 0.15, this.l * 1.15, this.a * 1.2);
  }
  // Posição da i-ésima fruta: fileiras de 5, empilhando para cima
  vaga(i, tamanho = 64) {
    const porFileira = 5;
    const fileira = Math.floor(i / porFileira), col = i % porFileira;
    const desloc = fileira % 2 ? tamanho * 0.5 : 0;
    const x = this.x + (col - (porFileira - 1) / 2) * tamanho * 0.86 + desloc * 0.5 - (fileira % 2 ? tamanho * 0.2 : 0);
    const y = this.y - this.a * 0.2 - fileira * tamanho * 0.55;
    return { x, y, l: tamanho, a: tamanho };
  }
  contem(clientX, clientY) {
    const r = this.alvo.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }
}

export class Prato {
  constructor(palco, x, y, l, retrato) {
    this.palco = palco; this.x = x; this.y = y; this.l = l;
    this.no = el('div', { class: 'prato', role: 'button' });
    const svg = svgEl('svg', { viewBox: '0 0 160 80', 'aria-hidden': 'true' });
    svg.append(svgEl('use', { href: '#s-prato', x: 0, y: 0, width: 160, height: 80 }));
    this.no.append(svg);
    if (retrato) this.no.append(retrato);
    palco.no.append(this.no);
    this.frutas = [];
    this.posicionar();
  }
  posicionar() { this.palco.pos(this.no, this.x, this.y, this.l, this.l * 0.9); }
  // Ordem de preenchimento: centro, esquerda, direita (uma fruta sozinha fica no meio)
  vaga(i, tamanho = 54) {
    const ordem = [0, -1, 1];
    const col = ordem[i % 3], fileira = Math.floor(i / 3);
    return { x: this.x + col * tamanho * 0.66, y: this.y + this.l * 0.27 - fileira * tamanho * 0.4, l: tamanho, a: tamanho };
  }
  contem(clientX, clientY) {
    const r = this.no.getBoundingClientRect();
    const m = 18;
    return clientX >= r.left - m && clientX <= r.right + m && clientY >= r.top - m && clientY <= r.bottom + m;
  }
}
