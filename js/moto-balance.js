// Matrícula: contacto flexible y sobrecarga recuperable. Sin azar ni caída por tiempo total.
(function (root) {
  'use strict';
  const Math = root.Mates || root.Math; // v2.0: las mismas cuentas en todos los móviles y en el servidor (js/mates.js)
  function contact(b, ctl, dt, angle, limit) {
    if (angle < limit || b.air) {
      b.plate = 0;
      b.plateLoad = Math.max(0, (b.plateLoad || 0) - dt * 1.8);
      return { angle, crash: false };
    }
    if (b.w > 3.4) return { angle, crash: true };
    b.plate = (b.plate || 0) + dt;
    // Tirar continuamente atrás carga la placa. Soltar y frenar permiten recuperarla.
    const push = ctl.down ? -3 : ctl.up ? 1.05 + (ctl.gas ? 0.25 : 0) : ctl.gas ? 0.24 : -0.85;
    b.plateLoad = Math.max(0, Math.min(1.1, (b.plateLoad || 0) + push * dt));
    const flex = Math.min(0.085, b.plateLoad * 0.085);
    b.w = ctl.down ? Math.min(b.w, -0.45) : -Math.max(0, b.w) * 0.12;
    b.vx = Math.max(0, b.vx - (1.4 + b.plateLoad * 0.8) * dt);
    return { angle: Math.min(angle, limit + flex), crash: b.plateLoad >= 1 };
  }
  root.MotoBalance = { contact };
  if (typeof module !== 'undefined') module.exports = root.MotoBalance;
})(typeof window !== 'undefined' ? window : globalThis);
