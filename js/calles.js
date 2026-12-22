// v2.0 · CALLES: los escenarios de motos se PINTAN POR CÓDIGO, a tinta y color plano, con el mismo trazo que las motos.
// Se pintan una vez a la resolución exacta de la pantalla y se guardan en tiras: luego solo se copian en píxel entero (de 7 ms a 1 ms por fotograma).
// No baja ninguna imagen, no se ve borroso y cada calle puede tener su semilla, sus rótulos y sus luces (prog = ventanas encendidas, azul = barrio conquistado).
// Interruptor: Calles.on = false (o ?calles=0 en la dirección) y vuelven las imágenes de antes.
(function (root) {
  'use strict';
  const INK = '#070a14', FONT = '"Saira Condensed","Arial Narrow",sans-serif';
  let sd = 1; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * k))).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, k) => mix(c, '#05071a', k), light = (c, k) => mix(c, '#fff3dc', k);
  // ---------- trazo ----------
  function T(g) { // lápiz: formas con relleno plano y contorno de tinta
    const st = (lw, col) => { if (lw === 0) return; g.lineWidth = lw || 1.6; g.strokeStyle = col || INK; g.lineJoin = 'round'; g.stroke(); };
    return {
      r(x, y, w, h, f, lw, col) { g.beginPath(); g.rect(x, y, w, h); if (f) { g.fillStyle = f; g.fill(); } st(lw, col); },
      rr(x, y, w, h, q, f, lw, col) { g.beginPath(); g.roundRect(x, y, w, h, q); if (f) { g.fillStyle = f; g.fill(); } st(lw, col); },
      p(pts, f, lw, col, open) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (!open) g.closePath(); if (f) { g.fillStyle = f; g.fill(); } st(lw, col); },
      c(x, y, r, f, lw, col) { g.beginPath(); g.arc(x, y, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } st(lw, col); },
      l(x, y, x2, y2, lw, col) { g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); st(lw, col); },
      t(s, x, y, sz, col, al, ink) { g.font = `italic 900 ${sz}px ${FONT}`; g.textAlign = al || 'center'; g.lineJoin = 'round'; if (ink !== 0) { g.lineWidth = ink || sz / 5; g.strokeStyle = INK; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); },
    };
  }
  let dotsC = null;
  function dots(g, x, y, w, h, a, col) { // semitono: puntos de imprenta que se apagan hacia arriba
    if (!dotsC) dotsC = {}; const s = 3.2; g.fillStyle = col || INK; g.globalAlpha = a || 0.3; g.beginPath();
    for (let j = 0, yy = y + h; yy > y; yy -= s, j++) { const r = 1.25 * (1 - (y + h - yy) / h); if (r < 0.2) break; for (let xx = x + (j % 2) * s / 2 + 1; xx < x + w; xx += s) { g.moveTo(xx + r, yy); g.arc(xx, yy, r, 0, 7); } }
    g.fill(); g.globalAlpha = 1;
  }
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); const [A, B, C] = hex(col); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, `rgba(${A},${B},${C},${(a * Math.pow(1 - i / 6, 2.2)).toFixed(3)})`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  // ---------- gente ----------
  const PIEL = ['#f0bd94', '#d99a6c', '#b9784e', '#8a5434', '#f3cba8'], PELO = ['#1a1420', '#3a2418', '#6b3f22', '#c98a3a', '#8c2f2f', '#2b2f45'], ROPA = ['#e8434f', '#2b78ff', '#ffd21f', '#33c47a', '#8f4dff', '#ff7a2f', '#f4f0e6', '#2a2f45', '#ff4fa3', '#1fb5c9'], PANT = ['#24304f', '#1a1d2b', '#3d4a6e', '#5b4a3c', '#2f3a34'];
  // persona de pie, con los pies en (x, y); s = 1 mide unos 34 px. pose: 0 quieta · 1 anda A · 2 anda B · 3 brazos arriba · 4 graba con el móvil · 5 manos en los bolsillos
  function gente(g, x, y, s, o) {
    const t = T(g), pi = o.piel, ro = o.ropa, pa = o.pant, ps = o.pose | 0; g.save(); g.translate(x, y); g.scale((o.izq ? -1 : 1) * s, s); g.lineCap = 'round';
    const miembro = (pts, w, col) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineJoin = 'round'; g.lineWidth = w + 1.9; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const a = ps === 1 ? 4.2 : ps === 2 ? -4.2 : 1.6;
    if (ps === 1 || ps === 2 || ps === 5) miembro([[-1, -22], [-1 - a * 0.9, -16], [-0.4 - a * 0.7, -12]], 2.6, dark(ro, 0.35));
    miembro([[-0.8, -13], [-a * 0.75, -7], [-a * 1.15, -1.2]], 3.3, dark(pa, 0.3)); miembro([[0.8, -13], [a * 0.95, -7], [a, -1.2]], 3.3, pa);
    t.rr(-a * 1.15 - 1.4, -2.2, 5, 2.4, 1, '#f4f0e6', 0.9); t.rr(a - 1.4, -2.2, 5, 2.4, 1, '#f4f0e6', 0.9);
    t.p([[-3.9, -23], [3.4, -23.4], [4, -12], [-3.7, -12]], ro, 1.1); g.fillStyle = 'rgba(7,10,20,.25)'; g.beginPath(); g.moveTo(-3.9, -23); g.lineTo(-1.6, -23); g.lineTo(-1.8, -12); g.lineTo(-3.7, -12); g.fill();
    if (o.raya) { g.fillStyle = o.raya; g.fillRect(-3.7, -18.4, 7.5, 1.9); }
    t.c(0.6, -27.4, 3.9, pi, 1.1);
    g.fillStyle = INK; g.fillRect(2.4, -28.2, 1, 1.5); g.fillRect(2, -25.4, 1.8, 0.7);
    if (o.gorra) { g.beginPath(); g.arc(0.4, -28.4, 4.1, Math.PI * 1.02, Math.PI * 2); g.closePath(); g.fillStyle = o.gorra; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); t.r(3, -29.4, 4, 1.3, o.gorra, 0.8); }
    else { g.beginPath(); g.arc(0.2, -28, 4.3, Math.PI * 0.86, Math.PI * 1.86); g.quadraticCurveTo(1.6, -30, -2.4, -25.2); g.closePath(); g.fillStyle = o.pelo; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); if (o.largo) t.p([[-3.8, -29], [-1.6, -29], [-2.4, -20.5], [-5, -21]], o.pelo, 0.9); }
    if (ps === 3) { miembro([[-2.6, -21.5], [-6, -27], [-4.8, -33]], 2.5, ro); miembro([[2.6, -21.5], [6.4, -27], [6.6, -33]], 2.5, ro); t.c(-4.7, -34, 1.6, pi, 0.8); t.c(6.6, -34, 1.6, pi, 0.8); }
    else if (ps === 4) { miembro([[1, -21], [5, -19.5], [7.2, -24]], 2.5, ro); t.c(7.3, -25, 1.5, pi, 0.8); t.rr(6.4, -30, 2.3, 4.4, 0.6, '#101522', 0.8); g.fillStyle = '#9fe0ff'; g.fillRect(6.8, -29.4, 1.4, 3); }
    else if (ps === 5) miembro([[0.6, -21.6], [2.8, -16.8], [1.6, -13.4]], 2.6, ro);
    else { const b = ps === 1 ? -3.6 : ps === 2 ? 3.6 : 0.8; miembro([[0.6, -21.6], [0.6 + b * 0.5, -17], [1.4 + b, -13]], 2.6, ro); t.c(1.4 + b, -12.3, 1.4, pi, 0.7); }
    g.restore();
  }
  const quien = () => ({ piel: pick(PIEL), pelo: pick(PELO), ropa: pick(ROPA), pant: pick(PANT), gorra: R() < 0.3 ? pick(ROPA) : 0, raya: R() < 0.25 ? '#f4f0e6' : 0, largo: R() < 0.35, izq: R() < 0.5, pose: 0 });
  // ---------- piezas de calle (y = 0 en el suelo, hacia arriba negativo) ----------
  const TAGS = ['ZA', 'NIL', 'KAI!', '49', 'RAS', 'AZUL', 'BRUM', 'YEH', 'LOKO', 'GAS', 'UNO', 'FLIP'], NEG = ['BAR LOLO', 'PAN', 'FRUTAS', 'RECREATIVOS', 'MÓVILES', 'PELUQUERÍA', 'EL RINCÓN', 'FARMACIA', 'BAZAR', 'CHURROS', 'DÖNER 24 H', 'ULTRAMARINOS', 'BILLARES'];
  function pintada(g, x, y, w, col, s) { // grafiti de letras gordas
    const t = T(g); g.save(); g.translate(x, y); g.rotate(rnd(-0.08, 0.05)); const n = s || pick(TAGS), sz = Math.min(26, w / (n.length * 0.52)); g.font = `italic 900 ${sz}px ${FONT}`; g.textAlign = 'center'; g.lineJoin = 'round';
    g.lineWidth = sz / 3.2; g.strokeStyle = INK; g.strokeText(n, 1.6, 1.8); g.lineWidth = sz / 4.4; g.strokeStyle = '#f4f0e6'; g.strokeText(n, 0, 0); g.fillStyle = col; g.fillText(n, 0, 0); g.globalAlpha = 0.45; g.fillStyle = '#fff'; g.save(); g.beginPath(); g.rect(-w, -sz * 0.72, w * 2, sz * 0.2); g.clip(); g.fillText(n, 0, 0); g.restore(); g.globalAlpha = 1; g.restore();
  }
  function ventana(g, x, y, w, h, P, tipo) {
    const t = T(g), on = R() < P.prog, luz = P.azul ? pick(['#4aa8ff', '#7cc8ff', '#2b78ff']) : pick(P.luz || ['#ffd98a', '#ffc46b', '#ffe7b0', '#ffb85a']);
    t.r(x - 1.6, y - 1.6, w + 3.2, h + 3.2, light(P.w, 0.12), 1.2);
    if (on) { t.r(x, y, w, h, luz, 1); g.fillStyle = light(luz, 0.45); g.fillRect(x + 0.8, y + 0.8, w - 1.6, h * 0.36); if (P.halos) P.halos.push([x + w / 2, y + h / 2, w * 1.5, luz, 0.3]);
      const q = R(); if (q < 0.22) { g.fillStyle = dark(luz, 0.72); g.beginPath(); g.arc(x + w * 0.5, y + h * 0.52, w * 0.17, 0, 7); g.fill(); g.fillRect(x + w * 0.27, y + h * 0.66, w * 0.46, h * 0.34); } // alguien asomado
      else if (q < 0.5) { g.fillStyle = pick(['#e8434f', '#8f4dff', '#2b78ff', '#f4f0e6']); g.globalAlpha = 0.75; g.fillRect(x + 0.6, y + 0.6, w * 0.24, h - 1.2); g.fillRect(x + w * 0.76 - 0.6, y + 0.6, w * 0.24, h - 1.2); g.globalAlpha = 1; }
    } else { t.r(x, y, w, h, P.noche || '#121a36', 1); g.fillStyle = 'rgba(150,185,255,.20)'; g.beginPath(); g.moveTo(x + w * 0.55, y); g.lineTo(x + w * 0.85, y); g.lineTo(x + w * 0.35, y + h); g.lineTo(x + w * 0.05, y + h); g.fill(); if (R() < 0.4) { g.fillStyle = dark(P.w, 0.05); g.fillRect(x + 0.5, y + 0.5, w - 1, h * rnd(0.3, 0.8)); } }
    t.l(x + w / 2, y, x + w / 2, y + h, 1); if (tipo !== 1) t.l(x, y + h * 0.45, x + w, y + h * 0.45, 0.8);
  }
  function balcon(g, x, y, w, P) {
    const t = T(g); t.r(x - 4, y, w + 8, 2.6, dark(P.w, 0.35), 1.1); for (let i = x - 3; i <= x + w + 3; i += 3.2) t.l(i, y, i, y - 9, 0.9); t.l(x - 4, y - 9, x + w + 4, y - 9, 1.5);
    const q = R(); if (q < 0.35) for (let i = 0; i < 3; i++) { t.r(x - 2 + i * 5.2, y - 12, 4, 3.4, '#b45a34', 0.8); t.c(x + i * 5.2, y - 13.6, 2.7, pick(['#2f8a55', '#3fae5f', '#e8434f']), 0.8); }
    else if (q < 0.65) for (let i = 0; i < 3; i++) t.p([[x - 2 + i * 6, y - 9], [x + 3 + i * 6, y - 9], [x + 3 + i * 6, y - rnd(1, 3)], [x - 2 + i * 6, y - rnd(1, 3)]], pick(ROPA), 0.8);
  }
  function rotulo(g, x, y, s, col, sz, P) { // rótulo de luz
    g.font = `italic 900 ${sz}px ${FONT}`; const w = g.measureText(s).width, t = T(g); t.r(x - w / 2 - 5, y - sz * 0.95, w + 10, sz * 1.25, '#0d1226', 1.6);
    if (P.halos) P.halos.push([x, y - sz * 0.35, w * 0.72, col, 0.5]); g.save(); g.shadowColor = col; g.shadowBlur = 9 * (P.k || 1); g.textAlign = 'center'; g.fillStyle = light(col, 0.55); g.fillText(s, x, y); g.restore(); P.signs && P.signs.push([x, y - sz * 0.35, w, col]);
  }
  function local(g, x, w, P) { // planta baja: 0..-42
    const t = T(g), q = R(), h = 40, C = pick(ROPA); t.r(x, -h - 4, w, 5, dark(P.w, 0.3), 1.4);
    if (q < 0.42) { // tienda abierta con toldo
      const on = R() < P.prog + 0.25, luz = P.azul ? '#8fd0ff' : '#ffe2a0'; t.r(x + 4, -h + 6, w - 8, h - 10, on ? luz : '#16203f', 1.6);
      if (on) { g.fillStyle = light(luz, 0.5); g.fillRect(x + 5, -h + 7, w - 10, 8); for (let i = x + 9; i < x + w - 12; i += rnd(8, 13)) { const hh = rnd(6, 14); t.r(i, -5 - hh, rnd(4, 7), hh, pick(ROPA), 0.8); } if (R() < 0.6) { g.globalAlpha = 0.8; g.fillStyle = '#3a2438'; g.beginPath(); g.arc(x + w * 0.62, -20, 3.4, 0, 7); g.fill(); g.fillRect(x + w * 0.62 - 4.5, -17, 9, 13); g.globalAlpha = 1; } if (P.halos) P.halos.push([x + w / 2, -18, w * 0.8, luz, 0.4]); }
      t.l(x + w * 0.36, -h + 6, x + w * 0.36, -4, 1.4); t.l(x + w * 0.68, -h + 6, x + w * 0.68, -4, 1.4); t.r(x, -4, w, 4, dark(P.w, 0.5), 1);
      const n = Math.max(3, Math.round((w - 2) / 9)), aw = (w - 2) / n; for (let i = 0; i < n; i++) t.p([[x + 1 + i * aw, -h + 1], [x + 1 + (i + 1) * aw, -h + 1], [x + (i + 1) * aw + 1, -h + 10], [x + 1 + (i + 0.5) * aw, -h + 13], [x + 1 + i * aw, -h + 10]], i % 2 ? '#f4f0e6' : C, 0.9);
      const nm = pick(P.neg || NEG); if (w > 40) rotulo(g, x + w / 2, -h - 9, nm, P.azul ? '#2fa0ff' : pick(['#ff4fa3', '#2fd6ff', '#ffd21f', '#4dff9a', '#ff7a2f']), Math.min(12, (w - 14) / (nm.length * 0.42)), P);
    } else if (q < 0.75) { // persiana con pintada
      t.r(x + 5, -h + 4, w - 10, h - 6, mix('#6c7690', P.w, 0.35), 1.6); for (let y = -h + 8; y < -3; y += 3.6) t.l(x + 6, y, x + w - 6, y, 0.7, 'rgba(7,10,20,.45)'); pintada(g, x + w / 2, -11, w - 20, P.azul ? '#2b78ff' : pick(['#ff4fa3', '#2fd6ff', '#ffd21f', '#4dff9a', '#ff7a2f', '#8f4dff']), P.firma); t.r(x + 3, -h, w - 6, 5, dark('#6c7690', 0.4), 1.2);
    } else { // portal
      const px = x + w / 2; t.r(x + 4, -h + 8, w * 0.22, 14, '#16203f', 1.2); t.r(px - 11, -34, 22, 34, dark(P.w, 0.45), 1.8); t.r(px - 8, -31, 7, 31, '#5a3524', 1.2); t.r(px + 1, -31, 7, 31, '#5a3524', 1.2); g.fillStyle = '#ffd98a'; g.fillRect(px - 6.5, -28, 4, 9); g.fillRect(px + 2.5, -28, 4, 9); t.c(px, -37.5, 2.4, '#ffe7b0', 1); if (P.halos) P.halos.push([px, -34, 18, '#ffc46b', 0.55]); t.r(px - 13, -2, 26, 2.4, light(P.w, 0.2), 1);
      if (w > 56) { t.r(x + w - 17, -23, 11, 17, '#f4f0e6', 0.9); t.r(x + w - 15.5, -21.5, 8, 7, pick(ROPA), 0.6); t.l(x + w - 15, -11.5, x + w - 8, -11.5, 0.9); t.l(x + w - 15, -9, x + w - 10, -9, 0.9); }
    }
  }
  function azotea(g, x, y, w, P) {
    const t = T(g), q = R(), c = dark(P.w, 0.2);
    if (q < 0.25) { t.r(x + w * 0.2, y - 5, 2, 6, c, 0.9); t.r(x + w * 0.2 + 12, y - 5, 2, 6, c, 0.9); t.rr(x + w * 0.2 - 3, y - 19, 20, 15, 3, mix(P.w, '#8a93a8', 0.4), 1.5); t.l(x + w * 0.2 - 3, y - 12, x + w * 0.2 + 17, y - 12, 0.9); } // depósito
    else if (q < 0.5) { const a = x + w * 0.7; t.l(a, y, a, y - 24, 1.5); for (let i = 0; i < 4; i++) t.l(a - 7 + i, y - 23 + i * 4, a + 7 - i, y - 23 + i * 4, 1.1); if (P.signs) P.signs.push([a, y - 25, 0, '#ff3b30']); t.c(a, y - 25, 1.5, '#ff5a4a', 0.7); } // antena
    else if (q < 0.7) { t.l(x + 8, y, x + 8, y - 14, 1.4); t.l(x + w - 10, y, x + w - 10, y - 14, 1.4); t.l(x + 8, y - 13, x + w - 10, y - 12, 0.8); for (let i = x + 13; i < x + w - 20; i += 9) t.p([[i, y - 12.6], [i + 6, y - 12.6], [i + 6, y - rnd(3, 6)], [i, y - rnd(3, 6)]], pick(ROPA), 0.8); } // ropa tendida
    else { t.r(x + w * 0.55, y - 13, 9, 14, mix(P.w, '#a5543a', 0.4), 1.3); t.r(x + w * 0.55 - 1.5, y - 15, 12, 3, c, 1.1); t.c(x + w * 0.2, y - 6, 5, '#c9d3e6', 1.1); t.l(x + w * 0.2, y - 6, x + w * 0.2 + 4, y - 9, 1); t.l(x + w * 0.2, y - 1, x + w * 0.2, y + 1, 1.4); }
  }
  function casa(g, x, w, h, P) { // edificio del barrio
    const t = T(g); P = Object.assign({}, P, { w: pick(P.muros) }); g.save(); t.r(x, -h, w, h, P.w, 0); g.beginPath(); g.rect(x, -h, w, h); g.clip();
    g.fillStyle = dark(P.w, 0.24); g.beginPath(); g.moveTo(x + w * 0.7, -h); g.lineTo(x + w, -h); g.lineTo(x + w, 0); g.lineTo(x + w * 0.55, 0); g.fill(); dots(g, x, -h * 0.62, w, h * 0.62, 0.26);
    for (let i = 0; i < 6; i++) { const bx = x + rnd(3, w - 14), by = -rnd(48, h - 8); g.strokeStyle = dark(P.w, 0.5); g.lineWidth = 0.8; for (let j = 0; j < 3; j++) { g.strokeRect(bx + (j % 2) * 3, by + j * 3.4, 6, 3.4); if (R() < 0.6) g.strokeRect(bx + 6 + (j % 2) * 3, by + j * 3.4, 6, 3.4); } } // ladrillos a la vista
    if (R() < 0.5) { g.fillStyle = 'rgba(7,10,20,.25)'; const mx = x + rnd(6, w - 6); g.beginPath(); g.moveTo(mx - 3, -h); g.lineTo(mx + 3, -h); g.lineTo(mx + 1, -h + rnd(20, 50)); g.fill(); }
    g.restore();
    const cols = Math.max(2, Math.floor((w - 8) / 21)), cw = (w - 8) / cols, tb = R() < 0.55, tipo = R() < 0.4 ? 1 : 0;
    for (let y = -h + 14; y < -62; y += 27) for (let i = 0; i < cols; i++) { const vx = x + 4 + i * cw + (cw - 11) / 2, bal = tb && (i + (y | 0)) % 2 === 0; ventana(g, vx, y, 11, bal ? 19 : 15, P, tipo); if (bal) balcon(g, vx, y + 20, 11, P); else if (R() < 0.14) { t.r(vx + 13, y + 5, 8, 6, '#aeb7c8', 1); t.c(vx + 16, y + 8, 2, '#5a6480', 0.7); } }
    local(g, x, w, P); t.r(x - 2, -h - 3, w + 4, 6, light(P.w, 0.16), 1.6); azotea(g, x, -h - 3, w, P); t.r(x, -h, w, h, null, 2.4);
  }
  function piedra(g, x, w, h, P) { // casco antiguo: arcos, teja y farol
    const t = T(g); P = Object.assign({}, P, { w: pick(P.muros) }); t.r(x, -h, w, h, P.w, 0); g.save(); g.beginPath(); g.rect(x, -h, w, h); g.clip(); g.fillStyle = dark(P.w, 0.22); g.fillRect(x + w * 0.72, -h, w, h); dots(g, x, -h * 0.6, w, h * 0.6, 0.24); g.strokeStyle = dark(P.w, 0.4); g.lineWidth = 0.8; for (let i = 0; i < 10; i++) g.strokeRect(x + rnd(0, w - 10), -rnd(6, h), rnd(7, 13), 5); g.restore();
    const n = Math.max(1, Math.round(w / 44)), aw = w / n;
    for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * aw, r = aw * 0.32, on = R() < P.prog + 0.2, luz = P.azul ? '#7cc8ff' : '#ffc876'; g.beginPath(); g.moveTo(cx - r, 0); g.lineTo(cx - r, -24); g.arc(cx, -24, r, Math.PI, 0); g.lineTo(cx + r, 0); g.closePath(); g.fillStyle = on ? luz : '#1a1a34'; g.fill(); g.lineWidth = 3.6; g.strokeStyle = light(P.w, 0.22); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
      if (on) { g.fillStyle = light(luz, 0.5); g.beginPath(); g.arc(cx, -24, r * 0.7, Math.PI, 0); g.fill(); t.r(cx - r * 0.6, -13, r * 1.2, 2, '#6b3f22', 0.9); t.l(cx - r * 0.4, -11, cx - r * 0.4, 0, 1.1); t.l(cx + r * 0.4, -11, cx + r * 0.4, 0, 1.1); if (P.halos) P.halos.push([cx, -20, r * 2.4, luz, 0.4]); } else t.l(cx, -24 - r, cx, 0, 1.2); }
    for (let y = -h + 16; y < -58; y += 32) for (let i = 0; i < n; i++) { const vx = x + (i + 0.5) * aw - 5.5; ventana(g, vx, y, 11, 20, P, 0); t.r(vx - 7, y, 5.4, 20, P.contra || '#2f6a5a', 1); t.r(vx + 12.6, y, 5.4, 20, P.contra || '#2f6a5a', 1); if (R() < 0.45) balcon(g, vx, y + 21, 11, P); }
    for (let i = x - 4; i < x + w + 2; i += 6) { g.beginPath(); g.arc(i + 3, -h, 3.4, Math.PI, 0); g.closePath(); g.fillStyle = (i / 6 | 0) % 2 ? '#a84c34' : '#8c3a2c'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); } t.r(x - 4, -h - 0.5, w + 8, 3, '#6e2c24', 1.1);
    const fx = x + w - 5; t.l(fx, -56, fx - 9, -56, 1.6); t.p([[fx - 12, -55], [fx - 6, -55], [fx - 7, -46], [fx - 11, -46]], '#ffe0a0', 1.1); if (P.halos) P.halos.push([fx - 9, -50, 30, '#ffb85a', 0.7]); t.r(x, -h, w, h, null, 2.4);
  }
  function torre(g, x, w, h, P) { // bulevar de neón
    const t = T(g); P = Object.assign({}, P, { w: pick(P.muros) }); t.r(x, -h, w, h, P.w, 0); g.fillStyle = dark(P.w, 0.3); g.fillRect(x + w * 0.66, -h, w * 0.34, h); dots(g, x, -h * 0.7, w, h * 0.7, 0.3, '#05060f'); const c1 = P.azul ? '#2b9dff' : pick(P.neon), c2 = P.azul ? '#7cd0ff' : pick(P.neon);
    for (let y = -h + 12; y < -54; y += 13) for (let i = x + 6; i < x + w - 9; i += 11) { const on = R() < P.prog * 0.75; t.r(i, y, 7, 7.5, on ? pick([c1, c2, '#ffe2a0', '#ffd98a']) : '#141433', 0.9); }
    local(g, x, w, Object.assign({}, P, { neg: ['CLUB 49', 'ARCADE', 'KARAOKE', 'NOCHE', 'BILLARES', 'RAMEN', 'CINE LUX', 'DISCO', 'NEÓN BAR'] }));
    const nm = pick(['NOCHE', 'CLUB', 'GAS', 'AZUL', 'LUX', 'BAR', 'HOTEL', 'DJ']), sx = x + w - 10, sh = nm.length * 13 + 8, sy = -h * 0.5 - sh / 2 - 14; t.rr(sx - 9, sy, 18, sh, 3, '#0d0f26', 1.8); g.save(); g.shadowColor = c1; g.shadowBlur = 8 * (P.k || 1); g.strokeStyle = c1; g.lineWidth = 1.7; g.strokeRect(sx - 6.4, sy + 2.6, 12.8, sh - 5.2); g.fillStyle = light(c1, 0.55); g.font = `900 13px ${FONT}`; g.textAlign = 'center'; [...nm].forEach((ch, i) => g.fillText(ch, sx, sy + 15.5 + i * 13)); g.restore(); if (P.halos) P.halos.push([sx, sy + sh / 2, sh * 0.8, c1, 0.6]); if (P.signs) P.signs.push([sx, sy + sh / 2, 16, c1]);
    g.save(); g.shadowColor = c2; g.shadowBlur = 8 * (P.k || 1); t.l(x + 2, -h + 3, x + w - 2, -h + 3, 2.4, c2); g.restore(); t.r(x, -h, w, h, null, 2.4); if (R() < 0.6) azotea(g, x, -h, w, P);
  }
  function nave(g, x, w, h, P) { // nave de polígono con dientes de sierra
    const t = T(g); P = Object.assign({}, P, { w: pick(P.muros) }); const n = Math.max(2, Math.round(w / 46)), dw = w / n; for (let i = 0; i < n; i++) t.p([[x + i * dw, -h], [x + i * dw, -h - 17], [x + (i + 1) * dw, -h]], light(P.w, 0.12), 1.8);
    for (let i = 0; i < n; i++) { const on = R() < P.prog; t.p([[x + i * dw + 3, -h - 2], [x + i * dw + 3, -h - 12], [x + i * dw + 15, -h - 6.8], [x + i * dw + 15, -h - 2]], on ? (P.azul ? '#6cc0ff' : P.fuego || '#ffd98a') : '#1c2444', 1); }
    t.r(x, -h, w, h, P.w, 0); for (let i = x + 5; i < x + w; i += 6) t.l(i, -h, i, 0, 0.7, dark(P.w, 0.28)); dots(g, x, -h * 0.7, w, h * 0.7, 0.3); t.r(x, -h, w, 5, dark(P.w, 0.25), 1.4);
    const px = x + rnd(8, w * 0.3), pw = Math.min(52, w * 0.42), on = R() < P.prog; t.r(px, -42, pw, 42, on ? (P.azul ? '#8fd0ff' : P.fuego || '#ffcf82') : '#59627c', 2); if (on) { g.fillStyle = dark(P.fuego || '#ffcf82', 0.75); g.fillRect(px + 6, -20, 15, 20); g.fillRect(px + 26, -13, 14, 13); t.r(px, -42, pw, 12, '#59627c', 1.4); if (P.halos) P.halos.push([px + pw / 2, -18, pw, P.fuego || '#ffb85a', 0.5]); } for (let y = -40; y < (on ? -30 : -2); y += 4) t.l(px, y, px + pw, y, 0.7);
    pintada(g, px + pw + (w - (px - x) - pw) / 2, -15, Math.max(30, w - (px - x) - pw - 14), P.azul ? '#2b78ff' : pick(['#ff4fa3', '#ffd21f', '#2fd6ff', '#4dff9a', '#ff7a2f']), P.firma); t.t(String(R() * 90 + 10 | 0), px + pw + 14, -h + 26, 15, '#f4f0e6', 'center', 0); t.r(x, -h, w, h, null, 2.4);
  }
  function chimenea(g, x, h, P) { const t = T(g), w = 15; t.p([[x, 0], [x + 3, -h], [x + w - 3, -h], [x + w, 0]], '#6b4450', 2.2); for (let i = 0; i < 3; i++) { const y = -h + 6 + i * 17; t.p([[x + 3 - i * 0.3, y], [x + w - 3 + i * 0.3, y], [x + w - 3 + i * 0.3, y + 8], [x + 3 - i * 0.3, y + 8]], i % 2 ? '#f4f0e6' : '#e8434f', 1.2); } g.globalAlpha = 0.5; for (let i = 0; i < 6; i++) t.c(x + w / 2 + i * 7 + 3, -h - 7 - i * 6, 6 + i * 2.4, P.humo || '#3a3658', 0); g.globalAlpha = 1; if (P.signs) P.signs.push([x + w / 2, -h, 0, '#ff3b30']); }
  function contenedores(g, x, w, P) { const t = T(g), H = 26, cs = ['#c9463c', '#2f6fae', '#d9962e', '#3f8a5c', '#7a4aa8', '#b8bfcc']; let mx = 1 + (R() * 3 | 0); for (let j = 0; j < mx; j++) for (let i = 0; i < Math.floor(w / 62); i++) { if (j && R() < 0.25) continue; const cx = x + i * 62 + j * 3, y = -(j + 1) * H, c = P.azul ? pick(['#2b78ff', '#1d5fe8', '#4aa8ff']) : pick(cs); t.r(cx, y, 58, H, mix(c, '#1a2350', 0.22), 0); for (let q = cx + 5; q < cx + 56; q += 5) t.l(q, y + 3, q, y + H - 3, 1, dark(c, 0.45)); dots(g, cx, y + 6, 58, H - 6, 0.26); t.r(cx, y, 58, H, null, 2); if (R() < 0.35) t.t(pick(['NIL', 'MAR', '49', 'AZUL', 'SUR']), cx + 29, y + 18, 13, '#f4f0e6', 'center', 0); } }
  function grua(g, x, h, P) { const t = T(g), c = P.azul ? '#2b9dff' : '#e0662e'; t.p([[x, 0], [x + 9, -h], [x + 15, -h], [x + 24, 0], [x + 19, 0], [x + 12, -h + 16], [x + 5, 0]], c, 1.7); t.p([[x - 30, -h], [x + 78, -h - 6], [x + 78, -h - 1], [x - 30, -h + 6]], c, 1.7); for (let i = x - 24; i < x + 74; i += 9) t.l(i, -h + 4, i + 5, -h - 4, 1); t.l(x + 12, -h - 22, x + 76, -h - 4, 1.1); t.l(x + 12, -h - 22, x - 26, -h, 1.1); t.l(x + 12, -h - 22, x + 12, -h, 2); t.l(x + 56, -h - 1, x + 56, -h + 34, 1); t.r(x + 50, -h + 34, 12, 6, '#59627c', 1.2); t.c(x + 12, -h - 23, 2, '#ff5a4a', 0.8); if (P.signs) P.signs.push([x + 12, -h - 23, 0, '#ff3b30']); }
  function palmera(g, x, h, s) { const t = T(g); g.lineCap = 'butt'; for (let i = 0; i < 9; i++) { const y = -i * h / 9, o = Math.sin(i * 0.28) * 4 * (s || 1); t.p([[x + o, y], [x + o + 6 - i * 0.25, y], [x + o + 6.6 - i * 0.25, y - h / 9], [x + o - 0.6, y - h / 9]], i % 2 ? '#7a5238' : '#8f6244', 1.1); } const tx = x + 7, ty = -h; for (let i = 0; i < 8; i++) { const a = -Math.PI * 1.06 + i * 0.44, l = 27; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * l * 0.7, ty + Math.sin(a) * l - 7, tx + Math.cos(a) * l * 1.15, ty + Math.sin(a) * l * 0.7 + 11); g.quadraticCurveTo(tx + Math.cos(a) * l * 0.55, ty + Math.sin(a) * l * 0.55 + 3, tx, ty); g.fillStyle = i % 2 ? '#2f8a5a' : '#237048'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); } t.c(tx - 2, ty + 3, 2.6, '#6b3f22', 1); t.c(tx + 3, ty + 4, 2.6, '#8a5434', 1); }
  function arbol(g, x, h, P) { const t = T(g), c = pick(P.verdes); t.p([[x - 2.4, 0], [x - 1.4, -h * 0.5], [x + 1.4, -h * 0.5], [x + 2.4, 0]], '#5a3c2c', 1.3); if (P.pino) for (let i = 0; i < 4; i++) { const w = h * 0.30 * (1 - i * 0.2), y = -h * 0.2 - i * h * 0.2; t.p([[x - w, y], [x, y - h * 0.32], [x + w, y]], mix(c, '#0d1a3a', i % 2 ? 0.1 : 0.22), 1.5); } else { const bl = [[-h * 0.17, -h * 0.55, h * 0.19], [h * 0.18, -h * 0.56, h * 0.18], [0, -h * 0.76, h * 0.23]]; g.beginPath(); bl.forEach(b => { g.moveTo(x + b[0] + b[2], b[1]); g.arc(x + b[0], b[1], b[2], 0, 7); }); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.fill(); g.fillStyle = light(c, 0.18); bl.forEach(b => { g.beginPath(); g.arc(x + b[0] - b[2] * 0.25, b[1] - b[2] * 0.3, b[2] * 0.5, 0, 7); g.fill(); }); } }
  function valla(g, x, w, P) { const t = T(g), c = P.valla || '#8a5a3a'; t.r(x, -17, w, 3, c, 1.1); t.r(x, -9, w, 3, c, 1.1); for (let i = x + 4; i < x + w; i += 24) t.p([[i, 0], [i, -21], [i + 2.5, -24], [i + 5, -21], [i + 5, 0]], light(c, 0.1), 1.2); }
  // público de la pista: filas de gente de verdad detrás de la valla
  function* grada(g, w, P) {
    const t = T(g); t.r(0, -86, w, 86, '#161d3a', 0); for (let f = 0; f < 3; f++) t.r(0, -76 + f * 21, w, 22, ['#1c2547', '#222d55', '#283562'][f], 1.2);
    for (let f = 0; f < 3; f++) for (let x = 5 + f * 4, n = 0; x < w - 4; x += rnd(10.5, 14)) { if (++n % 12 === 0) yield; const q = quien(), r = R(); q.pose = r < 0.3 ? 3 : r < 0.42 ? 4 : r < 0.6 ? 5 : 0; q.ropa = mix(q.ropa, '#1a2350', 0.34 - f * 0.12); q.piel = mix(q.piel, '#1a2350', 0.22 - f * 0.08); gente(g, x, -50 + f * 21, 0.8 + f * 0.06, q); }
    for (let i = 0; i < w; i += 210) { const b = i + rnd(20, 120); t.l(b, -44, b, -90, 1.6); t.p([[b, -90], [b + 30, -86], [b + 27, -80], [b + 30, -72], [b, -76]], P.azul ? '#2b78ff' : pick(['#2b78ff', '#ffd21f', '#e8434f']), 1.4); }
  }
  function vallas(g, w, P) { // valla publicitaria inventada + malla
    const t = T(g), M = ['ZONA AZUL', 'PACO MOTOS', 'ACEITES RIC', 'BUJÍAS KAI', 'CASCOS NIL', 'GOMAS TORO', 'EL BARRIO CORRE', 'GAS GAS GAS'], C = [['#1d5fe8', '#fff'], ['#ffd21f', '#0b0b0b'], ['#e8434f', '#fff'], ['#f4f0e6', '#1d5fe8'], ['#0d1226', '#ffd21f']]; const n = Math.round(w / 100), bw = w / n;
    for (let i = 0; i < n; i++) { const c = C[i % C.length]; t.r(i * bw, -21, bw, 21, c[0], 1.8); g.fillStyle = 'rgba(7,10,20,.2)'; g.fillRect(i * bw, -6, bw, 6); t.t(M[i % M.length], i * bw + bw / 2, -6, Math.min(15, bw / (M[i % M.length].length * 0.45)), c[1], 'center', 0); }
  }
  // ---------- mapas ----------
  const NOCHE = ['#070d2e', '#14246b', '#4a3f9c', '#c06a94', '#ffab72'], M = {
    ciudad: { sky: ['#060b28', '#122164', '#37389a', '#8a4f9e', '#e8847f'], muros: ['#4d4370', '#6a4560', '#38507e', '#7c5550', '#446078', '#5d4f86'], lejos: ['#1a2358', '#262c6c'], hace: casa, alto: [96, 142], ancho: [58, 104], luna: 1, suelo: ['#343d63', '#171d38'], ac: '#59658c' },
    casco: { sky: ['#120f36', '#3a2a6e', '#8e4a7c', '#ea7a62', '#ffc07a'], muros: ['#a8744f', '#8f5d4c', '#b98a5c', '#7c5a58', '#9c6a48'], lejos: ['#3a2a5e', '#4c3468'], hace: piedra, alto: [84, 124], ancho: [54, 96], suelo: ['#4a3f58', '#221c34'], ac: '#8a7668', torre: 1 },
    neon: { sky: ['#0a0526', '#2a0d56', '#6b1a7e', '#c43a92', '#ff7ab0'], muros: ['#2b2257', '#3a1f5e', '#1f2a66', '#44235c'], neon: ['#ff4fd8', '#2fd6ff', '#b45cff', '#ffe14f', '#4dff9a'], lejos: ['#1e1046', '#2a145a'], hace: torre, alto: [104, 150], ancho: [54, 88], suelo: ['#2d2350', '#120d2a'], ac: '#5a4a92', palmeras: 1 },
    poligono: { sky: ['#101a44', '#2f3f7e', '#8a6a92', '#e29470', '#ffcf8a'], muros: ['#6b7694', '#8a6a5a', '#56688a', '#7c7f8f'], lejos: ['#2f3768', '#404476'], hace: nave, alto: [58, 82], ancho: [110, 170], suelo: ['#474e6c', '#20253e'], ac: '#7d86a0', extra: 'cont' },
    puerto: { sky: ['#0f1c52', '#33458e', '#a85a86', '#ff8a5a', '#ffcf80'], muros: ['#6b7694', '#a35a48', '#4f6d92'], lejos: ['#27356e', '#34427e'], hace: nave, alto: [48, 64], ancho: [100, 130], suelo: ['#454c70', '#1f2440'], ac: '#8a92a8', extra: 'puerto', mar: 1 },
    oxido: { sky: ['#1a1240', '#4a2a68', '#a8466a', '#f2744a', '#ffb868'], muros: ['#8c4f3c', '#a8623e', '#6e4650', '#7a5a4a'], lejos: ['#3a2350', '#4e2c56'], hace: nave, alto: [54, 86], ancho: [100, 150], suelo: ['#4e3f4e', '#241b2c'], ac: '#8a6a5c', extra: 'chim' },
    fundicion: { sky: ['#0c0a22', '#2a1238', '#6a1c3a', '#c83e2c', '#ff8a3a'], muros: ['#4a3550', '#5c3a48', '#3d3558'], fuego: '#ff8a2e', lejos: ['#2a1636', '#3a1c3c'], hace: nave, alto: [60, 92], ancho: [100, 150], suelo: ['#3a2c40', '#18121f'], ac: '#6a4a52', extra: 'chim', humo: '#5a3044' },
    pista: { sky: ['#050a26', '#0f1d5a', '#28409a', '#5a62b8', '#9a86c8'], muros: ['#2b3768'], lejos: ['#152057', '#1f2c6a'], grada: 1, suelo: ['#3a4470', '#171d3a'], ac: '#59658c', luna: 1 },
    autopista: { sky: ['#07082a', '#1c1658', '#54277c', '#b0407c', '#ff8a6a'], muros: ['#3d4a7c', '#4a4278'], lejos: ['#1c1c56', '#2a2468'], pantalla: 1, suelo: ['#3a3f66', '#181b36'], ac: '#6d779c' },
    canal: { sky: ['#17327c', '#3f6cb8', '#8fb0d8', '#f0cfa0', '#ffe6b8'], muros: ['#b0a48e', '#a0988a'], lejos: ['#5a78a8', '#6f8ab4'], pantalla: 2, suelo: ['#6c6f7c', '#3a3c4c'], ac: '#b0a890' },
    costa: { sky: ['#1a1c5e', '#5a3488', '#e85a78', '#ff9a5a', '#ffe08a'], lejos: ['#4a3a86', '#5e4490'], paseo: 1, mar: 1, sol: 1, suelo: ['#5a4a72', '#2c2446'], ac: '#c09a78' },
    faro: { sky: ['#141a56', '#4a3a8c', '#c0587e', '#ff8f66', '#ffd592'], lejos: ['#352f7a', '#443a86'], paseo: 1, mar: 1, faro: 1, suelo: ['#4d4a70', '#242242'], ac: '#a89a86' },
    sierra: { sky: ['#1c4aa8', '#4d86d8', '#a8d0f0', '#ffe2b0', '#fff0cc'], lejos: ['#6f8fc4', '#5a7f8e'], campo: 'pino', nieve: 1, verdes: ['#2f7a55', '#2a6a5a', '#3f8a50'], suelo: ['#8a5c3a', '#6a4228'], ac: '#5f8a45', tierra: 1 },
    vega: { sky: ['#2262c8', '#5aa4ee', '#b4dcfa', '#eef6e0', '#fff4cc'], lejos: ['#7fa8c8', '#7aa870'], campo: 'arbol', verdes: ['#4f9a48', '#6aae4a', '#3f8a50'], suelo: ['#5a5f74', '#3a3f54'], ac: '#7aa84a' },
    barro: { sky: ['#2a3c66', '#5f7ea8', '#b8bcb4', '#ffd890', '#ffe8b8'], lejos: ['#6a7a92', '#5f7a62'], campo: 'granja', verdes: ['#4a7a3a', '#5a8a3c', '#6a7a34'], suelo: ['#5e3d24', '#3d2616'], ac: '#5f7a35', tierra: 1 },
    canon: { sky: ['#1f5cc4', '#5fa0ec', '#c8dcec', '#ffd9a0', '#ffe8bc'], lejos: ['#c0745a', '#b0553c'], campo: 'canon', verdes: ['#4f8a4a'], suelo: ['#a8694a', '#7a452e'], ac: '#d08a58', tierra: 1 },
  };
  const ALTO = 158, GAPSUELO = 4; // alto de la tira de fachadas en px lógicos
  function cielo(id, W, h, k, o) {
    const S = M[id], c = mk(W * k, h * k), g = c.getContext('2d'); g.scale(k, k); const q = g.createLinearGradient(0, 0, 0, h), cs = (o && o.sky) || S.sky; cs.forEach((v, i) => q.addColorStop([0, 0.34, 0.62, 0.84, 1][i], v)); g.fillStyle = q; g.fillRect(0, 0, W, h); sd = 77 + id.length * 13;
    const osc = hex(cs[0]).reduce((a, b) => a + b, 0) < 130; if (osc) { g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const r = R() < 0.15 ? 1.1 : 0.6; g.globalAlpha = rnd(0.35, 0.95); g.beginPath(); g.arc(R() * W, R() * h * 0.55, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (S.luna && !(o && o.dia)) { const x = W * 0.80, y = h * 0.20; glow(g, x, y, 66, '#9fc0ff', 0.4); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = 'rgba(120,140,200,.35)'; for (const [a, b, r] of [[-5, -4, 3.6], [4, 3, 4.4], [5, -6, 2]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } }
    if (S.sol) { const x = W * 0.66, y = h - 42; glow(g, x, y, 130, '#ffd080', 0.55); g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.fillStyle = cs[3]; for (let i = 0; i < 4; i++) g.fillRect(x - 26, y + 3 + i * 5.4, 52, 1.2 + i * 0.7); }
    // nubes planas con semitono
    for (let i = 0; i < 7; i++) { const x = R() * W, y = h * rnd(0.22, 0.74), w = rnd(60, 150), a = osc ? 0.2 : 0.55; g.globalAlpha = a; g.fillStyle = osc ? cs[3] : '#ffffff'; g.beginPath(); for (let j = 0; j < 6; j++) { const r = rnd(6, 12) * (1 - Math.abs(j - 2.5) / 5); g.moveTo(x + j * w / 6 + r, y); g.ellipse(x + j * w / 6, y, r * 1.9, r, 0, 0, 7); } g.fill(); g.fillStyle = osc ? cs[4] : cs[3]; g.fillRect(x - 10, y + 5, w * 0.9, 1.3); g.globalAlpha = 1; }
    g.globalAlpha = 0.16; g.fillStyle = cs[4]; g.beginPath(); for (let y = h - 4; y > h * 0.55; y -= 5) { const r = 2.1 * (1 - (h - y) / (h * 0.45)); if (r < 0.25) break; for (let x = (y / 5 | 0) % 2 * 2.5; x < W; x += 5) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } } g.fill(); g.globalAlpha = 1;
    return c;
  }
  function lejos(id, P, k, o) { // silueta de lejos (periodo 640)
    const S = M[id], w = 640, h = 130, c = mk(w * k, h * k), g = c.getContext('2d'); g.scale(k * c.width / Math.round(w * k), k); g.translate(0, h); sd = 311 + id.length * 7 + (o.seed || 0); const t = T(g);
    if (S.campo || S.mar && S.paseo) { // montes
      for (let f = 0; f < 2; f++) { const col = S.lejos[f], b = f ? 34 : 62; if (S.campo === 'canon') { for (let x = -40; x < w;) { const mw = rnd(60, 130), mh = rnd(30, f ? 52 : 100); for (const dx of [0, w, -w]) { t.p([[x + dx, 0], [x + dx + 9, -mh], [x + dx + mw - 7, -mh - 3], [x + dx + mw, 0]], col, 1.8); g.fillStyle = 'rgba(255,220,170,.22)'; g.fillRect(x + dx + 9, -mh + 8, mw - 16, 3); g.fillRect(x + dx + 6, -mh + 22, mw - 10, 2.4); } x += mw + rnd(-10, 30); } continue; }
        for (let i = 0; i < 6; i++) { const x = i * w / 6 + rnd(-20, 20), mw = rnd(150, 230), mh = b * rnd(0.75, 1.5); for (const dx of [0, w, -w]) { if (S.campo === 'pino') { t.p([[x + dx - mw / 2, 0], [x + dx - mw * 0.16, -mh * 0.72], [x + dx, -mh], [x + dx + mw * 0.2, -mh * 0.62], [x + dx + mw / 2, 0]], col, 1.7); if (S.nieve && !f) t.p([[x + dx - mw * 0.10, -mh * 0.82], [x + dx, -mh], [x + dx + mw * 0.09, -mh * 0.83], [x + dx + mw * 0.03, -mh * 0.75], [x + dx - mw * 0.02, -mh * 0.82]], '#f4f8ff', 1.1); } else { g.beginPath(); g.ellipse(x + dx, 6, mw / 2, mh * 0.8, 0, Math.PI, 0); g.fillStyle = col; g.fill(); g.lineWidth = 1.7; g.strokeStyle = mix(col, INK, 0.55); g.stroke(); } } } dots(g, 0, -40, w, 40, 0.12); }
    } else for (let f = 0; f < 2; f++) for (let x = 0; x < w;) { const bw = Math.min(rnd(22, 52), w - x < 24 ? w - x : 99), bh = rnd(f ? 26 : 56, f ? 74 : 122), col = S.lejos[f]; t.r(x, -bh, bw, bh, col, 0); g.fillStyle = light(col, 0.1); g.fillRect(x, -bh, bw, 2.2); if (R() < 0.3) t.l(x + bw / 2, -bh, x + bw / 2, -bh - 12, 1.2, col); const l = P.azul ? '#6cb8ff' : S.neon ? null : '#ffd58a'; for (let y = -bh + 6; y < -4; y += 6) for (let i = x + 4; i < x + bw - 4; i += 5.4) if (R() < P.prog * 0.34) { g.fillStyle = l || pick(S.neon); g.globalAlpha = 0.8; g.fillRect(i, y, 2.3, 3); g.globalAlpha = 1; } t.r(x, -bh, bw, bh + 4, null, 1.2, mix(col, INK, 0.6)); x += bw; }
    if (S.torre) for (const x of [150, 470]) { t.r(x, -112, 24, 112, S.lejos[1], 1.4); t.p([[x - 3, -112], [x + 12, -138], [x + 27, -112]], '#7a3a4a', 1.4); g.fillStyle = '#ffd58a'; g.beginPath(); g.arc(x + 12, -96, 5, Math.PI, 0); g.fillRect(x + 7, -96, 10, 9); g.fill(); }
    if (S.mar && !S.paseo) { t.r(0, -13, w, 13, '#2c4f96', 0); g.fillStyle = 'rgba(255,210,150,.5)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, -12 + R() * 11, rnd(6, 20), 0.9); }
    return c;
  }
  function* fachada(id, P, k, o) { // tira de la calle: edificios, valla, público…
    const S = M[id], per = o.per || 1120, c = mk(per * k, ALTO * k), g = c.getContext('2d'), kx = c.width / per; g.setTransform(kx, 0, 0, k, 0, (ALTO) * k); sd = 97 + id.length * 31 + (o.seed || 0) * 7919; for (let i = 0; i < 5; i++) R();
    const t = T(g); P = Object.assign(P, { muros: S.muros, neon: S.neon, fuego: S.fuego, humo: S.humo, verdes: S.verdes, pino: S.campo === 'pino', halos: [], signs: [], k, firma: o.firma });
    if (S.grada) { for (let x = 90; x < per; x += 280) { t.r(x, -146, 5, 146, '#59658c', 1.6); t.r(x - 20, -156, 45, 17, '#2b3768', 1.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) t.c(x - 14.5 + i * 11, -151.6 + j * 8, 3, '#fffbe0', 0.9); P.halos.push([x + 2.5, -147, 60, '#cfe0ff', 0.8]); } yield; yield* grada(g, per, P); vallas(g, per, P); }
    else if (S.pantalla) { const alt = S.pantalla === 2 ? 74 : 62, mu = S.muros; for (let x = 0; x < per; x += 70) { const cw = mu[(x / 70 | 0) % mu.length]; t.p([[x, 0], [x, -alt], [x + 70, -alt], [x + 70, 0]], cw, 0); if (S.pantalla === 1) { for (let y = -alt + 8; y < -4; y += 9) t.l(x + 4, y, x + 66, y, 0.9, dark(cw, 0.35)); t.r(x, -alt - 16, 70, 16, 'rgba(120,190,255,.22)', 1.3); } dots(g, x, -alt * 0.7, 70, alt * 0.7, 0.24); if (S.pantalla === 2) { g.fillStyle = 'rgba(90,70,50,.35)'; for (let i = 0; i < 3; i++) { const q = x + rnd(4, 66); g.beginPath(); g.moveTo(q - 2, -alt); g.lineTo(q + 2, -alt); g.lineTo(q, -alt + rnd(20, 55)); g.fill(); } } t.r(x + 66, -alt - (S.pantalla === 1 ? 18 : 4), 7, alt + 20, light(cw, 0.12), 1.7); }
      t.l(0, -alt, per, -alt, 2.4); for (let x = 60; x < per - 60; x += rnd(120, 210)) pintada(g, x, -14, rnd(60, 104), P.azul ? '#2b78ff' : pick(['#ff4fa3', '#2fd6ff', '#ffd21f', '#4dff9a', '#ff7a2f', '#8f4dff']), P.firma);
      if (S.pantalla === 1) { t.r(520, -150, 5, 150, '#8a94b4', 1.6); t.r(700, -150, 5, 150, '#8a94b4', 1.6); t.r(505, -152, 215, 5, '#8a94b4', 1.6); t.rr(528, -146, 80, 34, 3, '#1d5fe8', 2); t.t('CENTRO', 568, -124, 15, '#fff', 'center', 0); t.rr(616, -146, 80, 34, 3, '#1d5fe8', 2); t.t('PUERTO', 656, -124, 15, '#fff', 'center', 0); }
      else { const bx = 420; t.r(bx, -118, 260, 16, light(mu[0], 0.15), 2.2); for (const q of [bx + 14, bx + 118, bx + 224]) t.r(q, -102, 18, 102, mu[1], 2); for (let i = bx + 4; i < bx + 256; i += 9) t.l(i, -118, i, -129, 1.1); t.l(bx, -129, bx + 260, -129, 1.8); } }
    else if (S.paseo) { t.r(0, -58, per, 46, '#3a5aa8', 0); const gm = g.createLinearGradient(0, -58, 0, -12); gm.addColorStop(0, S.sky[3]); gm.addColorStop(1, '#2c4a92'); g.fillStyle = gm; g.fillRect(0, -58, per, 46); for (let i = 0; i < 90; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,236,180,.75)' : 'rgba(20,30,90,.4)'; const y = -56 + R() * 42; g.fillRect(R() * per, y, 5 + (y + 58) * 0.45, 1.1); } g.fillStyle = '#e8b878'; g.fillRect(0, -13, per, 13);
      if (S.faro) { const x = 330; t.p([[x - 40, -34], [x - 18, -56], [x + 46, -54], [x + 74, -34]], '#5a4a5c', 1.8); t.p([[x, -54], [x + 5, -128], [x + 21, -128], [x + 26, -54]], '#f4f0e6', 2.2); for (let i = 0; i < 3; i++) t.p([[x + 1 + i * 1.6, -68 - i * 24], [x + 25 - i * 1.6, -68 - i * 24], [x + 24.4 - i * 1.6, -78 - i * 24], [x + 1.6 + i * 1.6, -78 - i * 24]], '#e8434f', 1.1); t.r(x + 3, -141, 20, 13, '#ffe7a0', 1.7); t.p([[x, -141], [x + 13, -152], [x + 26, -141]], '#2a2f55', 1.7); P.halos.push([x + 13, -134, 74, '#ffe7a0', 0.9]); P.signs.push([x + 13, -134, 0, '#ffe7a0']); }
      for (const x of [560, 960]) { t.r(x, -48, 74, 36, '#8a5a3a', 1.9); t.p([[x - 7, -48], [x + 81, -48], [x + 70, -62], [x + 4, -62]], '#e8b04a', 1.9); for (let i = 0; i < 9; i++) t.l(x + 2 + i * 9, -48, x + 7 + i * 8, -62, 1); t.r(x + 6, -40, 62, 18, '#ffe2a0', 1.4); t.r(x, -22, 74, 4, '#f4f0e6', 1.2); P.halos.push([x + 37, -31, 50, '#ffc46b', 0.6]); rotulo(g, x + 37, -66, x < 700 ? 'CHIRINGUITO' : 'HELADOS', '#ff7a4f', 11, P); }
      for (let x = 60; x < per; x += rnd(120, 180)) palmera(g, x, rnd(82, 108)); for (let x = 0; x < per; x += 9) t.r(x + 2, -15, 3.4, 13, '#f4f0e6', 1); t.r(0, -18, per, 4, '#f4f0e6', 1.4); t.r(0, -3, per, 3, '#f4f0e6', 1.2); }
    else if (S.campo) { if (S.campo === 'canon') { for (let x = -20; x < per - 40;) { const w = rnd(80, 170), h = rnd(28, 72), cl = pick(['#b85a3c', '#a84a34', '#c86a44']); t.p([[x, 0], [x + 7, -h * 0.7], [x + 16, -h], [x + w - 13, -h + 4], [x + w - 4, -h * 0.55], [x + w, 0]], cl, 2.2); g.fillStyle = light(cl, 0.2); g.fillRect(x + 16, -h + 4, w - 32, 3); g.fillStyle = dark(cl, 0.25); g.fillRect(x + 8, -h * 0.52, w - 14, 3); dots(g, x + 6, -h * 0.5, w - 10, h * 0.5, 0.24); x += w + rnd(14, 80); } for (let x = 50; x < per; x += rnd(90, 190)) { const h = rnd(22, 38); t.rr(x, -h, 7, h, 3.5, '#4f8a4a', 1.5); t.rr(x - 7, -h * 0.72, 5, h * 0.36, 2.5, '#4f8a4a', 1.3); t.r(x - 4, -h * 0.42, 5, 4, '#4f8a4a', 0); t.rr(x + 9, -h * 0.86, 5, h * 0.36, 2.5, '#4f8a4a', 1.3); t.r(x + 6, -h * 0.55, 5, 4, '#4f8a4a', 0); } }
      else { const cb = pick(P.verdes); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= per; x += 10) g.lineTo(x, -16 - 7 * Math.sin(x / per * Math.PI * 6) - 4 * Math.sin(x / per * Math.PI * 14)); g.lineTo(per, 0); g.fillStyle = dark(cb, 0.18); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        for (let x = 14; x < per - 16; x += rnd(S.campo === 'pino' ? 17 : 38, S.campo === 'pino' ? 44 : 96)) { arbol(g, x, rnd(S.campo === 'pino' ? 58 : 44, S.campo === 'pino' ? 112 : 78), P); if (R() < 0.2) yield; }
        if (S.campo === 'granja') for (const x of [230, 800]) { t.r(x, -50, 84, 50, '#b8443a', 2.2); t.p([[x - 6, -50], [x + 14, -78], [x + 70, -78], [x + 90, -50]], '#6e3230', 2.2); t.r(x + 28, -34, 28, 34, '#8a2f2c', 1.8); t.l(x + 28, -34, x + 56, 0, 1.5, '#f4f0e6'); t.l(x + 56, -34, x + 28, 0, 1.5, '#f4f0e6'); t.r(x + 34, -68, 16, 11, '#ffe2a0', 1.4); for (const q of [100, 122]) { t.c(x + q, -10, 10, '#e0b04a', 1.8); t.c(x + q, -10, 5, null, 1.1); } }
        if (S.campo === 'arbol') for (const x of [330, 900]) { t.r(x, -36, 52, 36, '#f4e6cc', 2); t.p([[x - 5, -36], [x + 26, -58], [x + 57, -36]], '#c9563c', 2); t.r(x + 8, -26, 10, 11, '#6cc0ff', 1.2); t.r(x + 30, -24, 12, 24, '#6b4030', 1.4); }
        g.fillStyle = light(cb, 0.08); g.fillRect(0, -9, per, 9); for (let i = 0; i < per; i += 6) t.l(i, -8, i + 2, -12 - R() * 3, 1.1, dark(cb, 0.3)); valla(g, 0, per, { valla: S.campo === 'pino' ? '#7a5238' : '#c9a070' }); } }
    else { let x = 0; const hu = S.extra === 'puerto' || S.extra === 'cont'; while (x < per - 8) { if (S.extra && R() < 0.42 && per - x > 150) { if (S.extra === 'chim') { chimenea(g, x + 12, rnd(104, 132), P); chimenea(g, x + 34, rnd(84, 110), P); t.r(x, -30, 58, 30, dark(S.muros[0], 0.2), 1.8); x += 60; } else { if (S.extra === 'puerto' && R() < 0.8) grua(g, x + 44, rnd(98, 122), P); contenedores(g, x + 4, 130, P); yield; x += 136; } continue; } let w = rnd(S.ancho[0], S.ancho[1]); if (per - x - w < S.ancho[0] * 0.8) w = per - x; S.hace(g, x, w, rnd(S.alto[0], S.alto[1]), P); yield; x += w; if (hu && per - x > 160) x += 6; } if (S.palmeras) for (let q = 40; q < per; q += rnd(150, 220)) palmera(g, q, rnd(58, 74)); }
    yield; // luz de ventanas y rótulos sobre la pared
    g.save(); g.globalCompositeOperation = 'source-atop'; for (const h of P.halos) { const [A, B, C] = hex(h[3]); const q = g.createRadialGradient(h[0], h[1], 0, h[0], h[1], h[2]); for (let i = 0; i <= 5; i++) q.addColorStop(i / 5, `rgba(${A},${B},${C},${(h[4] * 0.55 * Math.pow(1 - i / 5, 2)).toFixed(3)})`); g.fillStyle = q; g.fillRect(h[0] - h[2], h[1] - h[2], h[2] * 2, h[2] * 2); } g.restore();
    // acera con gente quieta en portales (menos en el campo)
    if (!S.campo && !S.grada && o.gente !== 0) for (let i = 0; i < (o.gente || 7); i++) { const q = quien(); q.pose = pick([0, 4, 5, 5]); gente(g, rnd(16, per - 16), -0.5, 0.98, q); }
    return { c, signs: P.signs, per: c.width / k };
  }
  function calzada(id, k, h, o) { // asfalto (o tierra) con grano, parches y juntas. Periodo 480
    const S = M[id], w = 480, c = mk(w * k, h * k), g = c.getContext('2d'); g.scale(c.width / w, k); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, S.suelo[0]); q.addColorStop(1, S.suelo[1]); g.fillStyle = q; g.fillRect(0, 0, w, h); sd = 51; const t = T(g);
    if (S.tierra) { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(30,14,8,.18)' : 'rgba(255,220,170,.07)'; g.fillRect(0, h * (0.08 + i * 0.1), w, h * 0.045); } for (let i = 0; i < 90; i++) { const x = rnd(4, w - 8), y = 6 + R() * (h - 14), r = Math.max(0.3, rnd(1, 2.6) * (0.5 + y / h)); g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, 7); g.fillStyle = R() < 0.5 ? light(S.suelo[0], 0.25) : dark(S.suelo[0], 0.35); g.fill(); if (r > 2) { g.lineWidth = 0.9; g.strokeStyle = INK; g.stroke(); } } }
    else { g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 260; i++) g.fillRect(R() * w, R() * h, rnd(1, 3), 0.8); g.fillStyle = 'rgba(5,7,20,.25)'; for (let i = 0; i < 160; i++) g.fillRect(R() * w, R() * h, rnd(1, 3), 0.9); for (let i = 0; i < 3; i++) { const x = rnd(20, w - 90), y = rnd(18, h - 34), a = rnd(36, 66); g.fillStyle = 'rgba(5,7,20,.16)'; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + a + 6, y); g.lineTo(x + a, y + 13); g.lineTo(x, y + 13); g.fill(); } g.strokeStyle = 'rgba(5,7,20,.4)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { let x = rnd(10, w - 60), y = rnd(14, h - 12); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo(x += rnd(5, 11), y += rnd(-3, 3)); g.stroke(); } const a = rnd(200, 260); g.beginPath(); g.ellipse(a, h * 0.42, 13, 4, 0, 0, 7); g.fillStyle = dark(S.suelo[0], 0.35); g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); }
    return c;
  }
  // ---------- caché: tiras por mapa, semilla y resolución ----------
  const CA = new Map(), MAXPX = 15e6; let trab = null; // tope de memoria: unos 60 MB de tiras
  const clave = (id, o) => { const prog = o.prog === undefined ? 0.6 : Math.round(o.prog * 12) / 12; return [id, o.k.toFixed(4), Math.round(o.W), Math.round(o.roadTop - o.top), Math.round(o.bottom - o.roadTop), o.seed || 0, prog, o.azul ? 1 : 0, o.firma || '', o.gente === undefined ? 7 : o.gente, o.sky ? o.sky[0] + o.sky[4] : ''].join('|'); };
  function* hacer(id, o) { // o: { k, W, roadTop, bottom, top, seed, prog, azul, gente, firma, sky }
    const S = M[id], k = o.k, prog = o.prog === undefined ? 0.6 : Math.round(o.prog * 12) / 12, P = { prog, azul: o.azul }, v = { id, S, k };
    const f = yield* fachada(id, P, k, o); v.mid = f.c; v.per = f.per; v.signs = f.signs; yield; v.sky = cielo(id, o.W, o.roadTop - o.top, k, o); yield; v.far = lejos(id, P, k, o); yield; v.road = calzada(id, k, o.bottom - o.roadTop, o); yield;
    if (!S.tierra) { const w = v.mid.width, h = Math.round((o.bottom - o.roadTop) * k), r = v.refl = mk(w, h), x = r.getContext('2d'); x.save(); x.scale(1, -0.86); x.globalAlpha = S.grada ? 0.4 : 0.5; x.drawImage(v.mid, 0, -v.mid.height); x.restore(); x.globalCompositeOperation = 'destination-out'; const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,.25)'); q.addColorStop(0.75, 'rgba(0,0,0,.85)'); q.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.55)'; for (let y = 3; y < h; y += Math.round(5 * k)) x.fillRect(0, y, w, Math.max(1, k * 1.2)); }
    v.px = [v.mid, v.sky, v.far, v.road, v.refl].reduce((a, c) => a + (c ? c.width * c.height : 0), 0); return v;
  }
  function guarda(key, v) { CA.set(key, v); let t = 0; for (const q of CA.values()) t += q.px; for (const [q, w] of CA) { if (t <= MAXPX * (root.G && root.G.calidad ? [0.5, 0.75, 1][root.G.calidad()] : 1) || CA.size < 3 || w === v) break; t -= w.px; CA.delete(q); } return v; }
  function tiras(id, o) {
    if (!M[id]) return null; const key = clave(id, o = o || {}); let v = CA.get(key); if (v) { CA.delete(key); CA.set(key, v); return v; }
    let it = hacer(id, o); if (trab && trab.key === key) { it = trab.it; sd = trab.sd; trab = null; } // ya estaba a medias: se termina
    let r; do r = it.next(); while (!r.done); return guarda(key, r.value);
  }
  // va pintando una calle a ratos (unos ms por fotograma) para que al llegar ya esté hecha
  function prepara(id, o, ms) {
    if (!API.on || !M[id]) return true; const key = clave(id, o); if (CA.has(key)) return true; if (!trab || trab.key !== key) trab = { key, it: hacer(id, o), sd: 1 };
    const t0 = performance.now(), s0 = sd; sd = trab.sd; let r; do r = trab.it.next(); while (!r.done && performance.now() - t0 < (ms || 3)); if (!r.done) { trab.sd = sd; sd = s0; return false; } sd = s0; trab = null; guarda(key, r.value); return true;
  }
  let ult = null; const adelanta = (id, ms, o) => !ult || prepara(id, medida(id, ult[0], ult[1], o), ms); // v2.0: LA NOCHE va pintando las calles que vienen
  const spr = {}; function halo(col) { if (!spr[col]) { const c = mk(64, 64), g = c.getContext('2d'); glow(g, 32, 32, 32, col, 0.95); spr[col] = c; } return spr[col]; }
  // copia una tira repetida en píxel entero. x0/x1: bordes en px reales
  function repite(c, im, off, y, x0, x1) { const w = im.width; let x = x0 - (((Math.round(off) % w) + w) % w); for (; x < x1; x += w) { const sx = Math.max(0, x0 - x), sw = Math.min(w, x1 - x) - sx; if (sw > 0) c.drawImage(im, sx, 0, sw, im.height, x + sx, y, sw, im.height); } }
  // lo mismo con zoom: off = px de la tira que caen en x0; z = aumento
  function repiteZ(c, im, off, y, x0, x1, z, h) { const w = im.width; let u = ((off % w) + w) % w, x = x0; while (x < x1) { const sw = Math.min(w - u, (x1 - x) / z + 1); c.drawImage(im, u, 0, sw, im.height, x, y, sw * z + 0.6, h || im.height * z); x += sw * z; u = 0; } }
  // Fondo completo de una carrera. L como en Scenes.draw (x0/x1: de dónde a dónde se ve, por si la pantalla es más ancha que 640); cam = cámara en px lógicos
  const medida = (id, k, L, o) => Object.assign({ k, W: (L.x1 === undefined ? L.W : L.x1) - (L.x0 || 0), roadTop: L.roadTop, top: L.top, bottom: L.bottom }, o);
  // v2.0: la misma calle vista por la cámara (z = aumento, vx = columna de la moto, cy = lo que sube la vista). Anclada al borde de abajo
  function conZoom(c, V, S, L, o, cam, clock, k, x0, x1, y0, X0, W, par) {
    const z = L.z, B = 360, Yz = y => Math.round(y0 + (B + (y - B) * z + L.cy) * k), rt = Yz(L.roadTop), an = x1 - x0, u = p => (cam * p + L.bx + (X0 - L.vx) / z) * k, kz = k * z, alto = Yz(L.bottom) - rt, zf = 1 + (z - 1) * 0.35, sk = o && o.sky || S.sky;
    const Qc = root.G && root.G.calidad ? root.G.calidad() : 2, sua = n => { c.imageSmoothingEnabled = Qc >= n; }, sh = Math.max(V.sky.height, rt + 2); // el suavizado al ampliar cuesta: en calidad media solo en las casas; en baja, nada
    c.imageSmoothingEnabled = false; c.drawImage(V.sky, x0, rt - sh, an, sh); sua(2); // v2.0d1: esta línea se había quedado dentro del comentario y no se veía el cielo
    repiteZ(c, V.far, (cam * 0.05 + L.bx + (X0 - L.vx) / zf) * k, rt - (V.far.height + 8 * k) * zf, x0, x1, zf);
    c.fillStyle = S.campo ? dark(S.lejos[1], 0.05) : S.lejos[1]; c.fillRect(x0, rt - Math.round(9 * k * zf), an, Math.round(9 * k * zf));
    const um = u(par), ur = u(1); sua(1); repiteZ(c, V.mid, um, rt - V.mid.height * z, x0, x1, z); sua(2); repiteZ(c, V.road, ur, rt, x0, x1, z); if (V.refl && Qc) repiteZ(c, V.refl, um, rt, x0, x1, z);
    const R1 = (y, h, f) => { c.fillStyle = f; c.fillRect(x0, y, an, Math.max(1, Math.round(h * kz))); }, J = (p, w, y, h, f) => { const a = p * kz; c.fillStyle = f; for (let x = x0 - (((ur * z) % a) + a) % a; x < x1; x += a) c.fillRect(Math.round(x), y, Math.max(1, Math.round(w * kz)), Math.max(1, Math.round(h * kz))); };
    R1(rt, 5, S.ac); R1(rt - 1, 1.4, INK); R1(rt + Math.round(5 * kz), 1.8, INK); J(38, 1, rt, 5, INK);
    if (!S.tierra && L.laneY && L.laneY < L.bottom) J(60, 30, Yz(L.laneY), 2.6, 'rgba(244,240,230,.75)');
    const fondo = c.canvas.height; if (L.curbY && L.curbY < L.bottom) { const cy = Yz(L.curbY); c.fillStyle = S.tierra ? dark(S.ac, 0.25) : dark(S.ac, 0.35); c.fillRect(x0, cy, an, Math.max(0, fondo - cy)); R1(cy, 2.4, light(S.ac, 0.15)); R1(cy - 1, 1.6, INK); if (!S.tierra) J(38, 1, cy, L.bottom - L.curbY + 1, INK); }
    else if (Yz(L.bottom) < fondo) { c.fillStyle = S.suelo[1]; c.fillRect(x0, Yz(L.bottom) - 1, an, fondo); }
    c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; let n = 0; const u0 = um / k, an2 = W / z; for (const s of V.signs) { const p = (((s[0] - u0) + 60) % V.per + V.per) % V.per - 60; if (p > an2 + 40 || n >= [3, 7, 10][Qc]) continue; n++; const a = s[2] ? 0.2 + 0.1 * Math.sin(clock * 3 + s[0]) - (Math.sin(clock * 11 + s[0]) * Math.sin(clock * 2.3 + s[0]) > 0.8 ? 0.16 : 0) : (Math.sin(clock * 2.6 + s[0]) > 0 ? 0.8 : 0.1), rr = (s[2] ? 26 + s[2] * 0.5 : 11) * z; c.globalAlpha = Math.max(0, a); c.drawImage(halo(s[3]), X0 + p * z - rr, B + (L.roadTop + s[1] - B) * z + L.cy - rr, rr * 2, rr * 2); } c.restore();
    return true;
  }
  function pinta(c, id, cam, clock, L, o) {
    const S = M[id], m = c.getTransform(), g = m.a < 0 /* v2.0: girado del todo (el de enfrente, en DOS EN UN MÓVIL) */, k = Math.abs(m.a), me = g ? c.canvas.width - m.e : m.e, mf = g ? c.canvas.height - m.f : m.f, X0 = L.x0 || 0, W = (L.x1 === undefined ? L.W : L.x1) - X0, V = tiras(id, medida(id, k, L, o)); if (!V) return false; if (!L.mini) ult = [k, L];
    const x0 = Math.round(me + X0 * k), y0 = mf, x1 = x0 + Math.round(W * k), Y = y => Math.round(y0 + y * k), rt = Y(L.roadTop), par = o && o.par || 0.62; c.save(); if (g) c.setTransform(-1, 0, 0, -1, c.canvas.width, c.canvas.height); else c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    if (L.z) return conZoom(c, V, S, L, o, cam, clock, k, x0, x1, y0, X0, W, par);
    if (Y(L.top) > 0) { c.fillStyle = (o && o.sky || S.sky)[0]; c.fillRect(x0, L.mini ? Y(L.top) : 0, x1 - x0, Y(L.top) + 1); }
    c.drawImage(V.sky, x0, rt - V.sky.height); repite(c, V.far, (cam * 0.05 + X0) * k, rt - V.far.height - Math.round(8 * k), x0, x1);
    c.fillStyle = S.campo ? dark(S.lejos[1], 0.05) : S.lejos[1]; c.fillRect(x0, rt - Math.round(9 * k), x1 - x0, Math.round(9 * k));
    const pm = (cam * par + X0) * k, pr = (cam + X0) * k; repite(c, V.mid, pm, rt - V.mid.height, x0, x1); repite(c, V.road, pr, rt, x0, x1); if (V.refl && (L.mini || !root.G || !root.G.calidad || root.G.calidad())) repite(c, V.refl, pm, rt, x0, x1);
    const R1 = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, Math.max(1, Math.round(h * k))); }, J = (p, w, y, h, f) => { const a = Math.round(p * k); c.fillStyle = f; for (let x = x0 - (((Math.round(pr)) % a) + a) % a; x < x1; x += a) c.fillRect(x, y, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
    R1(x0, rt, x1 - x0, 5, S.ac); R1(x0, rt - 1, x1 - x0, 1.4, INK); R1(x0, rt + Math.round(5 * k), x1 - x0, 1.8, INK); J(38, 1, rt, 5, INK);
    if (!S.tierra && L.laneY && L.laneY < L.bottom) J(60, 30, Y(L.laneY), 2.6, 'rgba(244,240,230,.75)');
    if (L.curbY && L.curbY < L.bottom) { const cy = Y(L.curbY); R1(x0, cy, x1 - x0, L.bottom - L.curbY + 1, S.tierra ? dark(S.ac, 0.25) : dark(S.ac, 0.35)); R1(x0, cy, x1 - x0, 2.4, light(S.ac, 0.15)); R1(x0, cy - 1, x1 - x0, 1.6, INK); if (!S.tierra) J(38, 1, cy, L.bottom - L.curbY + 1, INK); }
    if (!L.mini && Y(L.bottom) < c.canvas.height) { c.fillStyle = L.curbY && L.curbY < L.bottom ? dark(S.ac, 0.45) : S.suelo[1]; c.fillRect(x0, Y(L.bottom) - 1, x1 - x0, c.canvas.height); }
    c.restore(); if (L.mini) return true;
    // rótulos que respiran y balizas
    c.save(); c.globalCompositeOperation = 'lighter'; let n = 0; for (const s of V.signs) { const x = (((s[0] - cam * par - X0) + 60) % V.per + V.per) % V.per - 60 + X0; if (x > X0 + W + 40 || n >= (root.G && root.G.nivel ? root.G.nivel(3, 7, 10) : 10)) continue; n++; const a = s[2] ? 0.2 + 0.1 * Math.sin(clock * 3 + s[0]) - (Math.sin(clock * 11 + s[0]) * Math.sin(clock * 2.3 + s[0]) > 0.8 ? 0.16 : 0) : (Math.sin(clock * 2.6 + s[0]) > 0 ? 0.8 : 0.1), r = s[2] ? 26 + s[2] * 0.5 : 11; c.globalAlpha = Math.max(0, a); c.drawImage(halo(s[3]), x - r, L.roadTop + s[1] - r, r * 2, r * 2); } c.restore();
    return true;
  }
  // Postal de una calle (w × h en px lógicos) para tarjetas y fichas: se pinta una vez y se guarda
  const POST = new Map();
  function postal(c, id, x, y, w, h, o) {
    o = o || {}; if (!API.on || !M[id]) return false; const e = c.getTransform().a, k = Math.max(1, Math.round(e * 100) / 100), key = [id, w | 0, h | 0, k, o.x || 0, o.z || 1, o.prog === undefined ? '' : o.prog, o.azul ? 1 : 0].join('|'); let cv = POST.get(key);
    if (!cv) { cv = mk(Math.ceil(w * k), Math.ceil(h * k)); const g = cv.getContext('2d'), z = o.z || 1, H = h / z, L = { W: w / z, top: 0, horizon: H * 0.6, roadTop: H * (o.suelo || 0.74), bottom: H, laneY: 9999, curbY: 9999, mini: 1 }, vieja = new Map(CA); g.scale(k * z, k * z); pinta(g, id, o.x || 60, 0, L, { gente: 0, prog: o.prog, azul: o.azul }); CA.clear(); for (const [q, v] of vieja) CA.set(q, v);
      POST.set(key, cv); if (POST.size > 40) POST.delete(POST.keys().next().value); }
    c.drawImage(cv, x, y, w, h); return true;
  }
  const API = root.Calles = { postal, adelanta, on: !/[?&]calles=0\b/.test((root.location && root.location.search) || ''), M, has: id => API.on && !!M[id], tiras, prepara, medida, pinta, repite, halo, gente, quien, glow, seed: n => { sd = n || 1; }, ids: Object.keys(M), limpia: () => CA.clear(), INK, PIEL, PELO, ROPA, PANT, T, dots, pintada, mix, dark, light, mk, ALTO };
})(typeof window !== 'undefined' ? window : globalThis);
