// Controles: joystick virtual, teclado e "tocar para andar", com pinça para zoom.
// O joystick tem zona morta central e velocidade proporcional ao arraste;
// ao soltar, o personagem para imediatamente.

const ZONA_MORTA = 0.2;

/**
 * Botão do mundo que responde assim que o dedo encosta.
 * O navegador do celular não gera "click" para o segundo dedo (quando o primeiro está no direcional),
 * nem para um aperto demorado ou tremido; por isso o jogo escuta o toque, e o "click" fica para
 * teclado, leitor de tela e testes.
 */
export function aoApertar(botao, fn) {
  let jaAgiu = false, espera = null;
  botao.addEventListener('pointerdown', ev => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    clearTimeout(espera); jaAgiu = true;
    fn();
  });
  const soltou = () => { clearTimeout(espera); espera = setTimeout(() => { jaAgiu = false; }, 450); };
  botao.addEventListener('pointerup', soltou);
  botao.addEventListener('pointercancel', soltou);
  // Sem isto, o "click" atrasado do toque cairia na tela que acabou de abrir embaixo do dedo
  botao.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });
  botao.addEventListener('click', () => { if (jaAgiu) { jaAgiu = false; return; } fn(); });
}

/**
 * Mão apoiada na tela: o navegador só gera "click" para o primeiro dedo. Aqui, um toque curto
 * de qualquer outro dedo também vale, em todas as telas (atividades, histórias, mochila).
 */
export function valerQualquerDedo() {
  const inicio = new Map();
  document.addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch' && !ev.isPrimary) inicio.set(ev.pointerId, { alvo: ev.target, x: ev.clientX, y: ev.clientY }); }, true);
  document.addEventListener('pointercancel', ev => inicio.delete(ev.pointerId), true);
  document.addEventListener('pointerup', ev => {
    const i = inicio.get(ev.pointerId); inicio.delete(ev.pointerId);
    if (!i || !i.alvo.isConnected || i.alvo.closest(':disabled') || Math.hypot(ev.clientX - i.x, ev.clientY - i.y) > 24) return;
    i.alvo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: ev.clientX, clientY: ev.clientY }));
  });
}

export function criarEntrada({ canvas, joystickEl, aoTocar, aoPinca }) {
  const estado = {
    modo: 'joystick', lado: 'esquerda',
    vetor: { x: 0, y: 0 },
    teclas: new Set(),
    joyPonteiro: null, joyCentro: null, joyRaio: 70,
    toques: new Map(),
    pinca: null,
    ativo: true, soToques: false,   // soToques: o boneco não anda, mas tocar na tela vale (pescaria)
  };
  const pino = joystickEl.querySelector('.joystick-pino');

  // ----- Joystick -----
  function posicionarPino(dx, dy) {
    pino.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function atualizarJoy(ev) {
    const { x, y } = estado.joyCentro;
    let dx = ev.clientX - x, dy = ev.clientY - y;
    const d = Math.hypot(dx, dy), R = estado.joyRaio;
    if (d > R) { dx *= R / d; dy *= R / d; }
    posicionarPino(dx, dy);
    const m = Math.min(1, d / R);
    if (m < ZONA_MORTA) { estado.vetor.x = estado.vetor.y = 0; return; }
    // curva suave: controle fino perto do centro, rápido na borda
    const forca = Math.pow((m - ZONA_MORTA) / (1 - ZONA_MORTA), 1.25);
    estado.vetor.x = (dx / (d || 1)) * forca;
    estado.vetor.y = (dy / (d || 1)) * forca;
  }
  joystickEl.addEventListener('pointerdown', ev => {
    if (estado.modo !== 'joystick') return;
    // Outro dedo já está no direcional; se o aparelho perdeu aquele dedo, o novo assume
    if (estado.joyPonteiro !== null && joystickEl.hasPointerCapture(estado.joyPonteiro)) return;
    ev.preventDefault();
    estado.joyPonteiro = ev.pointerId;
    joystickEl.setPointerCapture(ev.pointerId);
    const base = joystickEl.querySelector('.joystick-base').getBoundingClientRect();
    estado.joyCentro = { x: base.left + base.width / 2, y: base.top + base.height / 2 };
    estado.joyRaio = base.width * 0.48;
    joystickEl.classList.add('ativo');
    atualizarJoy(ev);
  });
  joystickEl.addEventListener('pointermove', ev => {
    if (ev.pointerId !== estado.joyPonteiro) return;
    ev.preventDefault();
    atualizarJoy(ev);
  });
  const soltarJoy = ev => {
    if (ev.pointerId !== estado.joyPonteiro) return;
    estado.joyPonteiro = null;
    estado.vetor.x = estado.vetor.y = 0;     // parada imediata
    posicionarPino(0, 0);
    joystickEl.classList.remove('ativo');
  };
  joystickEl.addEventListener('pointerup', soltarJoy);
  joystickEl.addEventListener('pointercancel', soltarJoy);
  joystickEl.addEventListener('lostpointercapture', soltarJoy);

  // ----- Teclado (computador) -----
  const MAPA_TECLAS = { ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd' };
  window.addEventListener('keydown', ev => {
    const k = MAPA_TECLAS[ev.code];
    if (k && estado.ativo) { estado.teclas.add(k); ev.preventDefault(); }
  });
  window.addEventListener('keyup', ev => { const k = MAPA_TECLAS[ev.code]; if (k) estado.teclas.delete(k); });
  window.addEventListener('blur', () => { estado.teclas.clear(); });

  // ----- Toques no mundo: tocar para andar, tocar em personagens, pinça -----
  canvas.addEventListener('pointerdown', ev => {
    if (!estado.ativo && !estado.soToques) return;
    canvas.setPointerCapture(ev.pointerId);
    estado.toques.set(ev.pointerId, { x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, t0: performance.now() });
    if (estado.toques.size === 2) {
      const [a, b] = [...estado.toques.values()];
      estado.pinca = { d0: Math.hypot(a.x - b.x, a.y - b.y) };
    }
  });
  canvas.addEventListener('pointermove', ev => {
    const t = estado.toques.get(ev.pointerId);
    if (!t) return;
    t.x = ev.clientX; t.y = ev.clientY;
    if (estado.pinca && estado.toques.size === 2) {
      const [a, b] = [...estado.toques.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (estado.pinca.d0 > 20) aoPinca(d / estado.pinca.d0);
      estado.pinca.d0 = d;
    }
  });
  const fimToque = ev => {
    const t = estado.toques.get(ev.pointerId);
    if (!t) return;
    estado.toques.delete(ev.pointerId);
    const eraPinca = !!estado.pinca;
    if (estado.toques.size < 2) estado.pinca = null;
    if (eraPinca || ev.type === 'pointercancel') return;
    const moveu = Math.hypot(t.x - t.x0, t.y - t.y0);
    if (moveu < 26 && performance.now() - t.t0 < 1000) aoTocar(t.x, t.y);   // dedo de criança demora e treme
  };
  canvas.addEventListener('pointerup', fimToque);
  canvas.addEventListener('pointercancel', fimToque);

  return {
    configurar({ modo, lado }) {
      if (modo !== 'joystick' && estado.joyPonteiro !== null) soltarJoy({ pointerId: estado.joyPonteiro });
      estado.modo = modo; estado.lado = lado;
      joystickEl.hidden = modo !== 'joystick';
      joystickEl.classList.toggle('esquerda', lado === 'esquerda');
      joystickEl.classList.toggle('direita', lado === 'direita');
    },
    // Vetor de movimento: joystick ou teclado (diagonais normalizadas)
    vetor() {
      if (!estado.ativo) return { x: 0, y: 0, origem: null };
      if (estado.teclas.size) {
        let x = 0, y = 0;
        if (estado.teclas.has('e')) x -= 1; if (estado.teclas.has('d')) x += 1;
        if (estado.teclas.has('c')) y -= 1; if (estado.teclas.has('b')) y += 1;
        const d = Math.hypot(x, y) || 1;
        return { x: x / d, y: y / d, origem: 'teclado' };
      }
      return { x: estado.vetor.x, y: estado.vetor.y, origem: estado.joyPonteiro !== null ? 'joystick' : null };
    },
    // Desligado, o boneco não anda. O dedo que já está no direcional continua valendo:
    // quando o controle volta, a criança não precisa soltar e apertar de novo.
    ativar(sim, { toques = false } = {}) {
      estado.ativo = sim; estado.soToques = !sim && toques;
      if (!sim) {
        estado.teclas.clear(); estado.toques.clear(); estado.pinca = null;
        if (estado.joyPonteiro !== null && !joystickEl.hasPointerCapture(estado.joyPonteiro)) soltarJoy({ pointerId: estado.joyPonteiro });
      }
    },
    get modo() { return estado.modo; },
    get lado() { return estado.lado; },
  };
}
