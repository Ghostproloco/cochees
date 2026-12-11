// Cuentavueltas que se compran (v0.16): cada estilo se dibuja aquí y lo usan la carrera, la conducción libre y la tienda del taller.
(function (root) {
  'use strict';
  const G = root.G;
  // p = precio en euros, g = en diamantes
  const SKINS = {
    serie:   { n: 'De serie', d: 'El de toda la vida', p: 0 },
    carbono: { n: 'Carbono', d: 'Fondo de fibra y aguja naranja', p: 6000 },
    retro:   { n: 'Clásico', d: 'Esfera crema y bisel cromado', p: 7500 },
    neon:    { n: 'Neón', d: 'Arco que se ilumina con las vueltas', p: 9000 },
    pro:     { n: 'Competición', d: 'Esfera blanca y luces de cambio en el aro', p: 15000 },
    digital: { n: 'Digital', d: 'Pantalla de bloques, como un coche de carreras', g: 12 },
    oro:     { n: 'Oro', d: 'Bisel dorado que brilla', g: 25 },
  };
  const owned = k => k === 'serie' || !!(G.save.gauges || {})[k];
  const cur = () => (G.save.gauge && owned(G.save.gauge) ? G.save.gauge : 'serie');
  function buy(k) {
    const s = SKINS[k]; G.save.gauges = G.save.gauges || {};
    if (!owned(k)) {
      if (s.g) { if ((G.save.gems | 0) < s.g) { G.toast('Te faltan diamantes', '#bff1ff'); return false; } G.save.gems -= s.g; }
      else if (s.p) { if (G.save.money < s.p) { G.toast('No tienes dinero suficiente', G.COL.RED); return false; } G.save.money -= s.p; }
      G.save.gauges[k] = 1; Snd.cash && Snd.cash();
    }
    G.save.gauge = k; Save.write(); return true;
  }
  function carbon(c, cx, cy, R) { // trama de fibra de carbono
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.fillStyle = '#0d0f12'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    for (let y = -R; y < R; y += 4) for (let x = -R; x < R; x += 4) { c.fillStyle = ((x + y) / 4 & 1) ? '#1d2127' : '#14171b'; c.fillRect(cx + x, cy + y, 4, 2); c.fillStyle = ((x + y) / 4 & 1) ? '#171a1f' : '#22262d'; c.fillRect(cx + x, cy + y + 2, 4, 2); }
    const g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    c.restore();
  }
  // r = { rpm, gear, v, shifting, cut }, k = { redline, shiftLo, limiter }
  function draw(c, cx, cy, Rr, r, k, skin) {
    skin = skin || cur();
    const MAX = 9000, a0 = Math.PI * 0.75, sw = Math.PI * 1.5, ang = v => a0 + sw * Math.min(v, MAX) / MAX, rpm = r.rpm + (r.cut > 0 ? Math.random() * 150 : 0);
    const T = {
      serie: { bez: ['#5a6675', '#141a21'], face: 'rgba(10,14,19,.94)', tick: '#c8d3df', num: '#e3ebf3', red: '#e8344e', blue: '#2fd6ff', needle: '#ff3d3d', gear: '#ffffff', hub: '#2a333d' },
      carbono: { bez: ['#2b2f35', '#08090b'], face: null, tick: '#f2f2f2', num: '#ffffff', red: '#ff3d2e', blue: '#ff7a2f', needle: '#ff7a2f', gear: '#ffffff', hub: '#ff7a2f' },
      retro: { bez: ['#f4f6f8', '#7d858f'], face: '#efe6cf', tick: '#1b1b1b', num: '#1b1b1b', red: '#c0262f', blue: '#2b6b9a', needle: '#111111', gear: '#1b1b1b', hub: '#9aa3ad', tip: '#c0262f' },
      neon: { bez: ['#2a1640', '#0a0614'], face: 'rgba(8,4,16,.95)', tick: '#c9b8ff', num: '#f0e6ff', red: '#ff2f8f', blue: '#2fd6ff', needle: '#ff4fd8', gear: '#7fe8ff', hub: '#ff4fd8', glow: 1 },
      pro: { bez: ['#3b4048', '#101215'], face: '#f2f4f6', tick: '#16191d', num: '#16191d', red: '#e8344e', blue: '#1f8fff', needle: '#ff5a1f', gear: '#16191d', hub: '#16191d', ring: 1 },
      digital: { bez: ['#1d2a22', '#050806'], face: '#06100a', digital: 1 },
      oro: { bez: ['#fff1b0', '#8a5a12'], face: 'rgba(6,6,8,.96)', tick: '#ffd36b', num: '#ffe7a0', red: '#ff5a3c', blue: '#ffd36b', needle: '#ffd36b', gear: '#ffe7a0', hub: '#c8961e', glow: 1, sparkle: 1 },
    }[skin] || {};
    // bisel
    const bz = c.createLinearGradient(0, cy - Rr, 0, cy + Rr); bz.addColorStop(0, T.bez[0]); bz.addColorStop(1, T.bez[1]);
    c.fillStyle = bz; c.beginPath(); c.arc(cx, cy, Rr + 4, 0, 7); c.fill();
    if (T.ring) { // luces de cambio alrededor del aro
      const n = 16;
      for (let i = 0; i < n; i++) {
        const th = 4800 + i * (k.shiftLo - 4800) / (n - 1), on = rpm >= th, col = rpm >= k.shiftLo ? ((performance.now() / 70 | 0) % 2 ? '#7fe8ff' : '#1a2a44') : i < 6 ? '#3dff7a' : i < 11 ? '#ffc53d' : '#ff4058';
        const a = ang(0) + sw * i / (n - 1); c.fillStyle = on ? col : '#2a2f36'; c.beginPath(); c.arc(cx + Math.cos(a) * (Rr + 1.5), cy + Math.sin(a) * (Rr + 1.5), 2.2, 0, 7); c.fill();
      }
    }
    if (T.digital) return digital(c, cx, cy, Rr, r, k, rpm, ang);
    if (T.face) { c.fillStyle = T.face; c.beginPath(); c.arc(cx, cy, Rr, 0, 7); c.fill(); } else carbon(c, cx, cy, Rr);
    if (skin === 'retro') { const g = c.createRadialGradient(cx - Rr * 0.3, cy - Rr * 0.4, 2, cx, cy, Rr); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(120,100,60,.25)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, Rr, 0, 7); c.fill(); }
    c.lineWidth = 6; c.strokeStyle = T.red; c.beginPath(); c.arc(cx, cy, Rr - 8, ang(k.redline), ang(MAX)); c.stroke();
    c.strokeStyle = T.blue; c.beginPath(); c.arc(cx, cy, Rr - 8, ang(k.shiftLo), ang(k.redline)); c.stroke();
    if (T.glow) { // arco que se enciende hasta las vueltas actuales
      c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = T.needle; c.shadowBlur = 10;
      c.lineWidth = 3; c.strokeStyle = T.needle; c.beginPath(); c.arc(cx, cy, Rr - 2.5, ang(0), ang(rpm)); c.stroke(); c.restore();
    }
    for (let v = 0; v <= MAX; v += 500) {
      const a = ang(v), big = v % 1000 === 0, r1 = Rr - (big ? 16 : 12);
      c.strokeStyle = v >= k.redline ? T.red : T.tick; c.lineWidth = big ? 2.2 : 1.1;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a) * (Rr - 3), cy + Math.sin(a) * (Rr - 3)); c.stroke();
      if (big) G.text(String(v / 1000), cx + Math.cos(a) * (Rr - 25), cy + Math.sin(a) * (Rr - 25) + 4, 11, T.num, 'center', 800, skin !== 'retro');
    }
    G.text(String(r.gear), cx, cy + 6, 34, r.shifting > 0 ? G.COL.GOLD : T.gear, 'center', 900, true);
    G.text(String(G.speed(r.v)) + ' ' + G.unit(), cx, cy + 34, 13, T.gear, 'center', 800, true);
    const a = ang(rpm);
    c.save(); if (T.glow) { c.shadowColor = T.needle; c.shadowBlur = 8; }
    c.strokeStyle = T.needle; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - Math.cos(a) * 10, cy - Math.sin(a) * 10); c.lineTo(cx + Math.cos(a) * (Rr - 10), cy + Math.sin(a) * (Rr - 10)); c.stroke();
    if (T.tip) { c.strokeStyle = T.tip; c.beginPath(); c.moveTo(cx + Math.cos(a) * (Rr - 22), cy + Math.sin(a) * (Rr - 22)); c.lineTo(cx + Math.cos(a) * (Rr - 10), cy + Math.sin(a) * (Rr - 10)); c.stroke(); }
    c.restore(); c.lineCap = 'butt'; c.fillStyle = T.hub; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
    // cristal: reflejo de arriba
    const gl = c.createLinearGradient(0, cy - Rr, 0, cy); gl.addColorStop(0, 'rgba(255,255,255,.14)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.beginPath(); c.ellipse(cx, cy - Rr * 0.45, Rr * 0.8, Rr * 0.5, 0, Math.PI, 0); c.fill();
    if (T.sparkle) { const t = G.clock * 1.3 % 3; if (t < 1) { const a2 = Math.PI * (1.1 + t * 0.8), x = cx + Math.cos(a2) * (Rr + 3), y = cy + Math.sin(a2) * (Rr + 3); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 1.5, y); c.lineTo(x, y + 6); c.lineTo(x - 1.5, y); c.fill(); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y + 1.5); c.lineTo(x + 6, y); c.lineTo(x, y - 1.5); c.fill(); c.restore(); } }
  }
  function digital(c, cx, cy, Rr, r, k, rpm, ang) {
    c.fillStyle = '#06100a'; c.beginPath(); c.arc(cx, cy, Rr, 0, 7); c.fill();
    const n = 30, MAX = 9000;
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) * MAX / n, a = ang(v), on = rpm >= v, col = v >= k.redline ? '#ff4058' : v >= k.shiftLo ? '#7fe8ff' : '#4dff9a';
      c.save(); c.translate(cx + Math.cos(a) * (Rr - 10), cy + Math.sin(a) * (Rr - 10)); c.rotate(a);
      c.fillStyle = on ? col : 'rgba(77,255,154,.08)'; c.fillRect(-5, -2.6, 11, 5.2); c.restore();
    }
    G.text(String(r.gear), cx, cy + 2, 30, r.shifting > 0 ? G.COL.GOLD : '#4dff9a', 'center', 900, false);
    G.text(String(Math.round(rpm / 10) * 10).padStart(4, ' '), cx, cy + 20, 11, '#9fffc8', 'center', 800);
    G.text(String(G.speed(r.v)) + ' ' + G.unit(), cx, cy + 36, 13, '#ffffff', 'center', 800, true);
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = cy - Rr; y < cy + Rr; y += 2) c.fillRect(cx - Rr, y, 2 * Rr, 1); // líneas de pantalla
  }
  G.Gauge = { SKINS, draw, buy, owned, cur };
})(window);
