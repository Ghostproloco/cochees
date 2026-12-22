// v2.0 · MOMENTAZOS: moto nueva, carnet o premio de jefe = sube la persiana, se encienden las luces, arranca y foto.
// Y UN AVISO POR CARRERA: lo demás (misiones, niveles, logros) se lee en el resultado. Interruptor: ?momentazo=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), S = G.screens, on = !/[?&]momentazo=0/.test((root.location || {}).search || ''), INK = '#0a0d1c', M = () => root.Motos, ease = x => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  // ---------- la persiana ----------
  function persiana(c, x, y, w, h, k, letrero) { // k: 0 cerrada … 1 subida del todo
    const ab = h * k; c.save(); c.beginPath(); c.rect(x, y, w, Math.max(0, h - ab)); c.clip(); const cv = G.Garaje.hoja('pers' + (w | 0) + 'x' + (h | 0) + (letrero ? 1 : 0), w, h, g => {
      g.fillStyle = '#3a4670'; g.fillRect(0, 0, w, h); const p = Math.max(9, h / 22); for (let q = 0; q < h; q += p) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, q, w, p * 0.28); g.fillStyle = 'rgba(8,10,28,.38)'; g.fillRect(0, q + p * 0.78, w, p * 0.22); }
      if (letrero) { const s = w / 640; g.save(); g.translate(w / 2, h * 0.52); g.rotate(-0.06); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `italic 900 ${104 * s}px ${G.FONT}`; g.lineWidth = 24 * s; g.strokeStyle = INK; g.strokeText('ZONA AZUL', 0, 30 * s); g.fillStyle = '#1f8bff'; g.fillText('ZONA AZUL', 0, 30 * s); g.lineWidth = 3 * s; g.strokeStyle = '#8fd0ff'; g.strokeText('ZONA AZUL', 0, 30 * s); g.fillStyle = '#ffd21f'; g.fillRect(-190 * s, 48 * s, 380 * s, 9 * s); g.restore(); } // la pintada
      g.fillStyle = INK; g.fillRect(0, h - 12, w, 12); g.fillStyle = '#ffd21f'; for (let q = 0; q < w; q += 34) { g.beginPath(); g.moveTo(q, h - 2.5); g.lineTo(q + 15, h - 2.5); g.lineTo(q + 23, h - 9.5); g.lineTo(q + 8, h - 9.5); g.fill(); } });
    c.drawImage(cv, x, y - ab, w, h); c.restore();
  }
  // ---------- la escena ----------
  let E = null; const FIN = 2.5, CARN = ['AM', 'A1', 'A2'];
  function abre(o) { // { k: 'moto' | 'carnet' | 'premio', id, l, item, tit, sub, va, sal: función al salir }
    if (!on || !M()) { if (o.sal) o.sal(); return false; } E = Object.assign({ t0: 0, r: Date.now(), s: {} }, o); if (!E.id) E.id = M().data().cur; G.mode = 'momentazo'; return true;
  }
  const una = (k, f) => { if (!E.s[k]) { E.s[k] = 1; f(); } }, fx = (n, v) => root.Snd && root.Snd.fx && root.Snd.fx(n, v), A = () => G.Moto.arte;
  function rayos(c, x, y, r, t) { const cv = G.Garaje.hoja('rayos', 400, 400, g => { g.translate(200, 200); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 200, a, a + Math.PI / 14); g.closePath(); const f = g.createRadialGradient(0, 0, 20, 0, 0, 200); f.addColorStop(0, 'rgba(60,150,255,.55)'); f.addColorStop(1, 'rgba(60,150,255,0)'); g.fillStyle = f; g.fill(); } }); c.save(); c.translate(x, y); c.rotate(t * 0.12); c.drawImage(cv, -r, -r, r * 2, r * 2); c.restore(); }
  function carnet(c, x, y, l, k) { // la tarjeta del permiso
    c.save(); c.translate(x, y); c.rotate(-0.07); c.scale(k, k); c.fillStyle = 'rgba(4,6,16,.5)'; c.fillRect(-88, -52, 188, 118); G.rr(-94, -59, 188, 118, 9); c.fillStyle = '#ffd9e2'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#1f3fae'; c.fillRect(-92, -57, 184, 20); G.textFit('PERMISO', -84, -42, 14, 90, '#ffffff', 'left', 900, true);
    c.fillStyle = '#8fb4ff'; c.fillRect(-84, -30, 56, 70); c.lineWidth = 2.5; c.strokeRect(-84, -30, 56, 70); const st = (M().data().own[M().data().cur] || {}).st || {}; c.fillStyle = st.casco || '#ff7a1f'; c.beginPath(); c.arc(-56, 2, 20, Math.PI, 0); c.lineTo(-36, 14); c.lineTo(-76, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#12182e'; c.fillRect(-60, -3, 24, 10); c.fillStyle = st.chq || '#2b3354'; c.fillRect(-80, 20, 48, 19); c.strokeRect(-80, 20, 48, 19); // la foto, con el casco puesto
    G.outlined(CARN[l] || 'A1', 32, 18, 54, '#1f8bff', 'center', 9); G.textFit(((G.profile && G.profile.name) || 'TÚ').toUpperCase(), 32, 44, 15, 112, INK, 'center', 900); c.restore();
  }
  S.momentazo = () => {
    if (!E) { G.mode = 'home'; return; } const c = G.ctx, X0 = G.X0, X1 = G.X1, Y0 = G.Y0, Y1 = G.Y1, t = E.t0 ? Math.max(0, (Date.now() - E.r) / 1000) : 0; E.t0 = 1;
    const sube = ease((t - 0.35) / 0.8), luz = t < 1.15 ? 0 : t < 1.42 ? 0.45 : 1, d = M().data(), o = d.own[E.id] || { up: {}, col: 0 }, key = M().keyOf(E.id, o.col | 0), mt = root.MOTOMETA[key];
    una('a', () => fx('persiana', 0.8)); if (t > 1.15) una('l', () => { fx('pieza', 0.6); G.vib && G.vib(20); }); if (t > 1.5) una('m', () => { A().sfx('arranque', 0.75, 'motor'); }); if (t > 1.95) una('g', () => { fx('fanfarria', 0.55); G.vib && G.vib([30, 40, 60]); });
    // dentro
    G.Garaje.fondo(c, G.clock); if (luz) { c.save(); c.globalAlpha = luz; rayos(c, E.k === 'moto' ? 446 : 320, 176, 330, t); c.restore(); }
    if (luz < 1) { c.fillStyle = `rgba(4,6,18,${0.86 - luz * 1.1})`; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    for (const x of [150, 320, 490]) { c.fillStyle = INK; c.fillRect(x - 46, Y0 + 14, 92, 10); c.fillStyle = luz ? (luz < 1 ? '#a9c2ff' : '#f4f8ff') : '#2a3355'; c.fillRect(x - 42, Y0 + 17, 84, 5); if (luz) { const q = c.createLinearGradient(0, Y0 + 20, 0, 290); q.addColorStop(0, `rgba(190,215,255,${0.24 * luz})`); q.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x - 42, Y0 + 22); c.lineTo(x + 42, Y0 + 22); c.lineTo(x + 110, 292); c.lineTo(x - 110, 292); c.fill(); } }
    if (mt) { // la moto: arranca y levanta un pelín
      const chico = E.k !== 'moto', s = (chico ? 124 : 186) / (mt.f[0] - mt.r[0]), wb = (mt.f[0] - mt.r[0]) * s, cx = chico ? 178 : 446, gy = 286, vib = t > 1.5 ? Math.sin(t * 60) * 0.6 : 0, a = t > 1.9 && t < 2.8 ? Math.sin((t - 1.9) / 0.9 * Math.PI) * 0.16 : 0;
      c.fillStyle = 'rgba(4,6,16,.55)'; c.beginPath(); c.ellipse(cx, gy + 2, wb * 0.86, 9, 0, 0, 7); c.fill();
      if (t > 1.5) for (let i = 0; i < 8; i++) { const q = (t * 0.8 + i / 8) % 1, r = 9 + q * 28; c.globalAlpha = (1 - q) * 0.5; c.fillStyle = '#c9d4ee'; c.beginPath(); c.arc(cx - wb / 2 - 34 - q * 70, gy - 22 - q * 40, r, 0, 7); c.fill(); } c.globalAlpha = 1;
      G.Moto.drawBike(c, key, cx - wb / 2, gy + vib, a, s, { esc: (o.up || {}).escape | 0, up: o.up, st: o.st, noRider: E.k === 'moto' && t < 1.9, beam: t > 1.5, spin: t > 1.5 ? t * 9 : 0, pose: t > 2.9 ? 0 : 4 }); }
    if (E.k === 'carnet') carnet(c, 440, 214, E.l, 0.6 + 0.62 * ease((t - 1.5) / 0.4)); else if (E.k === 'premio' && E.item && G.Ropero) { const q = ease((t - 1.5) / 0.4), w = 190 * q, h = 130 * q; if (q > 0.05) { c.save(); c.translate(440, 214); c.rotate(-0.04); c.fillStyle = '#141b38'; c.fillRect(-w / 2, -h / 2, w, h); G.Ropero.dibujo(c, E.item, -w / 2, -h / 2, w, h, o.st || {}); c.lineWidth = 4; c.strokeStyle = '#ffd21f'; c.strokeRect(-w / 2, -h / 2, w, h); c.restore(); } }
    // la persiana, delante de todo
    if (sube < 1) persiana(c, X0, Y0, X1 - X0, Y1 - Y0, sube, true);
    // título que cae de golpe
    if (t > 1.95) { const q = ease((t - 1.95) / 0.16), z = 1 + (1 - q) * 1.3; c.save(); c.globalAlpha = q; c.translate(E.k === 'moto' ? 176 : 320, E.k === 'moto' ? 128 : 70); c.rotate(-0.045); c.scale(z, z); const tt = G.L(E.tit || (E.k === 'moto' ? '¡ES TUYA!' : E.k === 'carnet' ? '¡APROBADO!' : '¡PREMIO!')); let sz = 60; c.font = `italic 900 ${sz}px ${G.FONT}`; const tw = c.measureText(tt).width; { const mx = E.k === 'moto' ? 290 : 440; if (tw > mx) sz *= mx / tw; } G.outlined(tt, 0, 16, sz, '#ffd21f', 'center', 13); c.restore(); }
    if (t > 2.15) { const f = E.sub || (E.k === 'moto' ? M().fullName(E.id) : E.k === 'carnet' ? `Ya puedes llevar motos ${CARN[E.l]}` : ''); c.save(); c.globalAlpha = ease((t - 2.15) / 0.2); c.font = `italic 900 25px ${G.FONT}`; const w = Math.min(E.k === 'moto' ? 280 : 460, c.measureText(G.L(f)).width + 44), fx0 = E.k === 'moto' ? 176 : 320, fy = E.k === 'moto' ? 160 : 95; G.plate(fx0 - w / 2, fy, w, 30, { f: '#1f8bff', d: '#1552ad', o: INK }, { sk: 7, sh: 3 }); G.textFit(f, fx0, fy + 23, 23, w - 28, '#ffffff', 'center', 900, true); c.restore(); }
    if (t < FIN) G.hit(X0, Y0, X1 - X0, Y1 - Y0, () => { E.r = Date.now() - FIN * 1000; }); // un toque y se salta
    else { const sal = () => { const f = E.sal, v = E.va; E = null; root.Snd.click(); if (f) f(); else G.mode = v || 'garaje'; };
      G.button(26 + G.PL, 302, 172, 48, 'FOTO', 'blue', () => { const q = E, l = q.k === 'carnet' ? `Permiso ${CARN[q.l]}` : q.sub || ''; G.Card && G.Card.open({ title: q.tit || (q.k === 'moto' ? '¡ES TUYA!' : q.k === 'carnet' ? '¡APROBADO!' : '¡PREMIO!'), mode: l || 'MOTO NUEVA', bike: q.id, val: '', st: o.st, sub: M().fullName(q.id) }, 'momentazo'); }, 24);
      G.button(442 + G.PR, 302, 172, 48, E.k === 'moto' ? 'A PROBARLA' : 'SEGUIR', 'primary', () => { if (E.k === 'moto') { E = null; root.Snd.click(); M().startCity(); } else sal(); }, 24); G.button(230, 308, 180, 38, 'AL GARAJE', 'ghost', () => { E.sal = null; E.va = 'garaje'; sal(); }, 17); }
  };
  // ---------- un aviso por carrera ----------
  // Los premios de fondo pasan por G.logro: el primero de la carrera sale como siempre; los demás, y los que llegan al acabar, van al resultado.
  G.logro = (t, col) => { const r = G.mode === 'moto' && G.Moto && G.Moto.state; if (!on || !r || r.mode === 'ciudad') return G.toast && G.toast(t, col); const L = r.avisos || (r.avisos = []); if (!r.res && !L.length && r.goAt !== undefined && r.t > r.goAt) { L.push({ t, col, v: 1 }); return G.toast(t, col); } L.push({ t, col }); };
  function enResultado(c, r, a) { // una tira arriba que los va pasando, y se queda en el último
    const L = (r.avisos || []).filter(q => !q.v); if (!L.length || a < 1) return; const t0 = r.avAt || (r.avAt = G.clock), k = G.clock - t0, i = Math.min(L.length - 1, Math.floor(k / 1.6)), q = L[i], f = i * 1.6 > k ? 0 : ease(Math.min(1, (k - i * 1.6) / 0.18)); c.font = `800 15px ${G.FONT}`; const s = G.L(q.t), n = L.length > 1 ? (i + 1) + '/' + L.length + '  ' : '', w = Math.min(520, c.measureText(n + s).width + 40);
    c.save(); c.globalAlpha = 0.3 + 0.7 * f; c.fillStyle = 'rgba(8,11,28,.94)'; G.slant(320 - w / 2, G.Y0 + 5 - (1 - f) * 6, w, 24, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = q.col || '#ffd21f'; c.stroke(); G.textFit(n + s, 320, G.Y0 + 22 - (1 - f) * 6, 15, w - 24, '#ffffff', 'center', 800); c.restore();
  }
  G.Momento = { on, abre, persiana, enResultado, get E() { return E; } };
})(window);
