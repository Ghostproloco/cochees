// Ayudantes de dibujo de la interfaz (lienzo lógico de 640×360, en horizontal) y estado compartido G.
(function (root) {
  'use strict';
  const G = root.G = { W: 640, H: 360, ui: [], clock: 0, mode: 'title', screens: {} };
  const ORANGE = '#ff7a2f', INK = '#c5d2df', MUTED = '#7f90a3';
  G.COL = { ORANGE, INK, MUTED, BG: '#0b1118', PANEL: '#121a23', LINE: '#2c3a4a', GREEN: '#6dffa8', RED: '#ff5a6e', GOLD: '#ffd36b', BLUE: '#3d8bff' };
  const FONT = '"Saira Condensed", "Arial Narrow", sans-serif';
  G.rr = (x, y, w, h, r) => { const c = G.ctx; c.beginPath(); c.roundRect(x, y, w, h, r); };
  G.text = (s, x, y, size, color, align, weight, italic) => {
    const c = G.ctx; c.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`;
    c.textAlign = align || 'left'; c.fillStyle = color; c.fillText(s, x, y);
  };
  G.outlined = (s, x, y, size, color, align, stroke) => {
    const c = G.ctx; c.font = `italic 900 ${size}px ${FONT}`; c.textAlign = align || 'left'; c.lineJoin = 'round';
    c.lineWidth = stroke || 5; c.strokeStyle = '#0a0f16'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  };
  G.fmt = (v, n) => v.toFixed(n === undefined ? 3 : n);
  G.money = v => Math.round(v).toLocaleString('es-ES') + ' €';
  G.panel = (x, y, w, h, a) => { const c = G.ctx; c.fillStyle = `rgba(8,14,22,${a || 0.88})`; G.rr(x, y, w, h, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = G.COL.LINE; c.stroke(); };
  // Botón: estilo 'primary' (naranja), 'ghost' (oscuro), 'on' (seleccionado), 'off' (desactivado)
  G.button = (x, y, w, h, label, style, go, size) => {
    const c = G.ctx, st = style || 'ghost';
    const fill = { primary: ORANGE, on: ORANGE, ghost: '#1a2430', off: '#141b23', green: '#1f9e5c' }[st];
    const stroke = { primary: '#ffb08a', on: '#ffb08a', ghost: '#33404e', off: '#222c38', green: '#6dffa8' }[st];
    const ink = { primary: '#1a0d05', on: '#1a0d05', ghost: INK, off: '#4f5d6c', green: '#eafff3' }[st];
    G.rr(x, y, w, h, Math.min(12, h / 3)); c.fillStyle = fill; c.fill(); c.lineWidth = 1.5; c.strokeStyle = stroke; c.stroke();
    if (st === 'primary') { c.fillStyle = 'rgba(255,255,255,.18)'; G.rr(x + 3, y + 3, w - 6, h * 0.38, Math.min(9, h / 4)); c.fill(); }
    const fs = size || Math.min(22, Math.max(12, h * 0.38));
    G.text(label, x + w / 2, y + h / 2 + fs * 0.36, fs, ink, 'center', 800, true);
    if (go && st !== 'off') G.ui.push({ x, y, w, h, go });
  };
  G.hit = (x, y, w, h, go) => G.ui.push({ x, y, w, h, go });
  // Deslizador: se arrastra o se toca. v entre a y b, con paso st; set(v) al cambiar
  G.slider = (x, y, w, v, a, b, st, set, col) => {
    const c = G.ctx, k = Math.max(0, Math.min(1, (v - a) / (b - a))), cl = col || ORANGE;
    c.fillStyle = '#1c2632'; G.rr(x, y - 3, w, 6, 3); c.fill();
    c.fillStyle = cl; G.rr(x, y - 3, Math.max(6, w * k), 6, 3); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + w * k, y, 6.5, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = cl; c.stroke();
    let last = v;
    const f = px => { let nv = a + Math.max(0, Math.min(1, (px - x) / w)) * (b - a); nv = +(Math.round(nv / st) * st).toFixed(4); if (nv !== last) { last = nv; set(nv); } };
    G.ui.push({ x: x - 10, y: y - 13, w: w + 20, h: 26, go: () => {}, drag: f });
  };
  // Botones de elegir uno: opts = { clave: 'Texto' }
  G.choice = (x, y, w, h, opts, cur, set, size) => {
    const ks = Object.keys(opts), bw = (w - (ks.length - 1) * 5) / ks.length;
    ks.forEach((k, i) => G.button(x + i * (bw + 5), y, bw, h, opts[k], String(cur) === k ? 'on' : 'ghost', () => { set(k); }, size || 11));
  };
  // Texto en varias líneas
  G.wrap = (s, x, y, maxW, size, color, lh, align, weight) => {
    const c = G.ctx; c.font = `${weight || 600} ${size}px ${FONT}`; let line = '', n = 0;
    for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { G.text(line, x, y + n * lh, size, color, align, weight || 600); n++; line = w; } else line = t; }
    if (line) { G.text(line, x, y + n * lh, size, color, align, weight || 600); n++; }
    return n * lh;
  };
  G.header = (title, back) => {
    const c = G.ctx; c.fillStyle = '#0b1620'; c.fillRect(0, 0, G.W, 42);
    c.fillStyle = G.COL.LINE; c.fillRect(0, 42, G.W, 1);
    if (back) { G.button(8, 6, 38, 30, '‹', 'ghost', back, 24); }
    G.outlined(title, back ? 56 : 14, 31, 24, '#ffffff');
    G.moneyBadge(G.W - 10, 12);
  };
  G.gemIcon = (x, y, r) => { // diamante: rombo tallado
    const c = G.ctx; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.9, y - r * 0.25); c.lineTo(x, y + r); c.lineTo(x - r * 0.9, y - r * 0.25); c.closePath();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#d6f7ff'); g.addColorStop(0.5, '#3fd0ff'); g.addColorStop(1, '#2a6bff');
    c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = '#0b2a4a'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x - r * 0.45, y - r * 0.25); c.lineTo(x, y - r * 0.05); c.closePath(); c.fill();
  };
  G.gemBadge = (xr, y) => {
    const c = G.ctx, s = String(G.save.gems | 0);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 30;
    G.rr(xr - w, y - 4, w, 26, 13); c.fillStyle = '#0f1922'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#2a5a7a'; c.stroke();
    G.gemIcon(xr - w + 13, y + 9, 7);
    G.text(s, xr - 10, y + 14.5, 15, '#bff1ff', 'right', 800);
    return w;
  };
  G.moneyBadge = (xr, y) => {
    xr -= G.gemBadge(xr, y) + 6;
    const c = G.ctx, s = G.money(G.save.money);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 30;
    G.rr(xr - w, y - 4, w, 26, 13); c.fillStyle = '#0f1922'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#3a4a5c'; c.stroke();
    c.fillStyle = G.COL.GOLD; c.beginPath(); c.arc(xr - w + 13, y + 9, 6, 0, 7); c.fill();
    G.text('€', xr - w + 13, y + 13, 10, '#5a3d00', 'center', 900);
    G.text(s, xr - 10, y + 14.5, 15, '#ffffff', 'right', 800);
  };
  G.bar = (x, y, w, k, col, label, val) => {
    const c = G.ctx; G.text(label, x, y, 12, MUTED, 'left', 700); G.text(val, x + w, y, 12, INK, 'right', 800);
    c.fillStyle = '#1c2632'; G.rr(x, y + 5, w, 6, 3); c.fill();
    c.fillStyle = col; G.rr(x, y + 5, Math.max(6, w * Math.min(1, k)), 6, 3); c.fill();
  };
  // Aviso corto abajo (p. ej. "Te faltan diamantes"); main.js lo pinta encima de todo
  G.toast = (t, col) => { G.toastMsg = { t, col, at: G.clock }; };
  G.drawToast = () => {
    const m = G.toastMsg; if (!m) return; const age = G.clock - m.at; if (age > 2.2) { G.toastMsg = null; return; }
    const c = G.ctx; c.globalAlpha = Math.min(1, (2.2 - age) * 3); c.font = `800 14px ${FONT}`; const w = c.measureText(m.t).width + 36;
    G.rr(G.W / 2 - w / 2, G.H - 52, w, 30, 15); c.fillStyle = 'rgba(8,14,22,.94)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = m.col || G.COL.ORANGE; c.stroke();
    G.text(m.t, G.W / 2, G.H - 32, 14, '#ffffff', 'center', 800); c.globalAlpha = 1;
  };
  G.speed = v => G.save.units === 'mph' ? Math.round(v * 2.23694) : Math.round(v * 3.6);
  G.unit = () => G.save.units === 'mph' ? 'mph' : 'km/h';
})(window);
