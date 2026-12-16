// Controles: joystick virtual, teclado e "tocar para andar", com pinça para zoom.
// O joystick tem zona morta central e velocidade proporcional ao arraste;
// ao soltar, o personagem para imediatamente.

const ZONA_MORTA = 0.2;

export function criarEntrada({ canvas, joystickEl, aoTocar, aoPinca }) {
  const estado = {
    modo: 'joystick', lado: 'esquerda',
    vetor: { x: 0, y: 0 },
    teclas: new Set(),
    joyPonteiro: null, joyCentro: null, joyRaio: 70,
    toques: new Map(),
    pinca: null,
    ativo: true,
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
    if (estado.modo !== 'joystick' || estado.joyPonteiro !== null) return;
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
    if (!estado.ativo) return;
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
    if (moveu < 18 && performance.now() - t.t0 < 600) aoTocar(t.x, t.y);
  };
  canvas.addEventListener('pointerup', fimToque);
  canvas.addEventListener('pointercancel', fimToque);

  return {
    configurar({ modo, lado }) {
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
    ativar(sim) {
      estado.ativo = sim;
      if (!sim) { estado.vetor.x = estado.vetor.y = 0; estado.teclas.clear(); posicionarPino(0, 0); estado.joyPonteiro = null; estado.toques.clear(); estado.pinca = null; }
    },
    get modo() { return estado.modo; },
    get lado() { return estado.lado; },
  };
}
