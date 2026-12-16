// Pequenos complementos para navegadores mais antigos (iOS 15, Android antigo).

function roundRectPolyfill(x, y, l, a, raios = 0) {
  const r = Array.isArray(raios) ? raios : [raios];
  const [re, rd, rb, rbe] = r.length === 1 ? [r[0], r[0], r[0], r[0]]
    : r.length === 2 ? [r[0], r[1], r[0], r[1]]
    : r.length === 3 ? [r[0], r[1], r[2], r[1]] : r;
  const lim = v => Math.max(0, Math.min(v, Math.abs(l) / 2, Math.abs(a) / 2));
  const [a1, a2, a3, a4] = [lim(re), lim(rd), lim(rb), lim(rbe)];
  this.moveTo(x + a1, y);
  this.lineTo(x + l - a2, y); this.quadraticCurveTo(x + l, y, x + l, y + a2);
  this.lineTo(x + l, y + a - a3); this.quadraticCurveTo(x + l, y + a, x + l - a3, y + a);
  this.lineTo(x + a4, y + a); this.quadraticCurveTo(x, y + a, x, y + a - a4);
  this.lineTo(x, y + a1); this.quadraticCurveTo(x, y, x + a1, y);
  this.closePath();
}

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = roundRectPolyfill;
}
if (typeof Path2D !== 'undefined' && !Path2D.prototype.roundRect) {
  Path2D.prototype.roundRect = roundRectPolyfill;
}
