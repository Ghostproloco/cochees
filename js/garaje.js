// v2.0 · TU GARAJE: tus motos aparcadas, tus trofeos en la pared y tu peña por allí. Tocas una moto y es la que llevas.
// Interruptor: ?garaje=0 (vuelve el menú de postales)
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), S = G.screens, on = !/[?&]garaje=0/.test((root.location || {}).search || ''), INK = '#0a0d1c', W = 640, H = 360, M = () => root.Motos, viejo = S.garaje;
  const CA = new Map(); // dibujos ya hechos (nada de crear lienzos en cada fotograma)
  function hoja(k, w, h, f, viva) { const z = Math.round((G.k0 || 2) * 4) / 4; k += '|' + z; let q = CA.get(k); if (q) { CA.delete(k); CA.set(k, q); return q; } q = document.createElement('canvas'); q.width = Math.ceil(w * z); q.height = Math.ceil(h * z); const g = q.getContext('2d'); g.scale(z, z); const listo = f(g) !== false; if (listo && !viva) { CA.set(k, q); if (CA.size > 110) CA.delete(CA.keys().next().value); } return q; }
  const listas = (key, st) => { const P = M() && G.Moto.arte; return P && P.img(key) && P.img('ruedas') && P.img(key + '_m'); };
  // ---------- el sitio ----------
  function fondo(c, t) {
    const s = G.MotoGarage ? G.MotoGarage.state() : { theme: 'base' }, R = G.Ropero && G.Ropero.on ? G.Ropero.puesto('fondo') : 0, X0 = G.X0, X1 = G.X1, Y0 = G.Y0, Y1 = G.Y1;
    if (R && G.Ropero.fondo(c, X0, Y0, X1 - X0, Y1 - Y0, R)) { c.fillStyle = 'rgba(5,8,26,.3)'; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    else {
      const T = { base: ['#26345f', '#18213f', '#2c3a63', '#ffd21f'], plaza: ['#6b3b66', '#c4674f', '#54405f', '#ffb347'], taller: ['#1d5560', '#143540', '#274a52', '#ffd21f'] }[s.theme] || ['#26345f', '#18213f', '#2c3a63', '#ffd21f'], cv = hoja('fondo' + s.theme + (X0 | 0) + '_' + (Y0 | 0), X1 - X0, Y1 - Y0, g => { g.translate(-X0, -Y0); // pared de bloque, suelo pintado y persiana
        g.fillStyle = T[0]; g.fillRect(X0, Y0, X1 - X0, 240 - Y0); g.strokeStyle = 'rgba(8,10,24,.3)'; g.lineWidth = 2; for (let y = 58, i = 0; y < 216; y += 20, i++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); for (let x = X0 + (i % 2) * 24; x < X1; x += 48) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke(); } }
        g.fillStyle = T[1]; g.fillRect(X0, 172, X1 - X0, 44); g.fillStyle = T[3]; g.fillRect(X0, 168, X1 - X0, 5); g.fillStyle = INK; g.fillRect(X0, 173, X1 - X0, 2.5); // zócalo
        const f = g.createLinearGradient(0, 214, 0, Y1); f.addColorStop(0, '#2b3354'); f.addColorStop(1, '#10152c'); g.fillStyle = f; g.fillRect(X0, 214, X1 - X0, Y1 - 214); g.fillStyle = INK; g.fillRect(X0, 212, X1 - X0, 3);
        g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; for (let x = X0 - 40; x < X1 + 60; x += 84) { g.beginPath(); g.moveTo(320 + (x - 320) * 0.9, 217); g.lineTo(320 + (x - 320) * 1.06, 244); g.stroke(); } // plazas
        root.Calles.dots(g, X0, 214, X1 - X0, 90, 'rgba(120,150,255,.10)', 7); }); c.drawImage(cv, X0, Y0, X1 - X0, Y1 - Y0);
    }
    const l = c.createRadialGradient(214, 60, 10, 214, 150, 250); l.addColorStop(0, 'rgba(255,226,160,.26)'); l.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = l; c.fillRect(X0, Y0, X1 - X0, 340 - Y0);
  }
  // ---------- trofeos ----------
  function copa(c, x, y, s, col, on) { // copa con dos asas
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; const p = f => { c.beginPath(); f(); c.fillStyle = on ? col : 'rgba(120,135,175,.28)'; c.lineWidth = 5; c.strokeStyle = on ? INK : 'rgba(10,13,28,.55)'; c.stroke(); c.fill(); };
    c.lineWidth = 7; c.strokeStyle = on ? INK : 'rgba(10,13,28,.4)'; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 11, -25, 6, 0, 7); c.stroke(); } if (on) { c.lineWidth = 3; c.strokeStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 11, -25, 6, 0, 7); c.stroke(); } }
    p(() => { c.moveTo(-11, -34); c.lineTo(11, -34); c.quadraticCurveTo(10, -14, 3, -12); c.lineTo(3, -6); c.lineTo(9, -6); c.lineTo(9, 0); c.lineTo(-9, 0); c.lineTo(-9, -6); c.lineTo(-3, -6); c.lineTo(-3, -12); c.quadraticCurveTo(-10, -14, -11, -34); });
    if (on) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-7, -31, 3.5, 12); } c.restore();
  }
  function banderin(c, x, y, col, on) { c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x, y + 21); c.closePath(); c.fillStyle = on ? col : 'rgba(120,135,175,.25)'; c.fill(); c.lineWidth = 2.4; c.lineJoin = 'round'; c.strokeStyle = on ? INK : 'rgba(10,13,28,.5)'; c.stroke(); if (on) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 5, y + 3, 10, 2.4); } }
  function trofeos() { // todo lo que has ganado y se puede enseñar
    const d = M().data(), g = G.MotoGarage ? G.MotoGarage.state().got : {}, n = (M().I || {}).COPAS || [], sal = Object.keys(d.best.salt || {}).reduce((a, k) => a + ((d.best.salt[k] || {}).med | 0), 0);
    return { copas: n.map(C => ({ col: C.col, on: ((d.copas || {})[C.id] | 0) > 0, n: C.n })), bandas: (M().BANDAS || []).map((B, i) => ({ col: B.col, on: (d.banda | 0) > i })), liga: Math.min(16, d.liga | 0), sal, retos: ['scrape', 'wheelie', 'wins'].map(k => ({ on: !!g[k] })) };
  }
  function vitrina(c, x, y, w) {
    const q = trofeos(), L = [...q.copas.map(a => [a.col, a.on, 1]), ...q.retos.map(a => ['#ffd21f', a.on, 0.72])], pie = '#8a5a34';
    q.bandas.forEach((b, i) => banderin(c, x + 12 + i * (w - 24) / Math.max(1, q.bandas.length - 1), y, b.col, b.on)); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + w + 2, y); c.stroke();
    L.forEach((a, i) => copa(c, x + 14 + i * (w - 28) / (L.length - 1), y + 66, a[2] * 0.92, a[0], a[1]));
    c.fillStyle = pie; c.fillRect(x - 6, y + 66, w + 12, 7); c.lineWidth = 2.6; c.strokeStyle = INK; c.strokeRect(x - 6, y + 66, w + 12, 7);
    for (let i = 0; i < 16; i++) { const px = x + 2 + (i % 8) * (w - 4) / 8, py = y + 79 + (i > 7 ? 12 : 0), on = i < q.liga; c.fillStyle = on ? '#ffd21f' : 'rgba(120,135,175,.22)'; c.fillRect(px, py, (w - 4) / 8 - 3, 9); c.lineWidth = 1.8; c.strokeStyle = on ? INK : 'rgba(10,13,28,.45)'; c.strokeRect(px, py, (w - 4) / 8 - 3, 9); if (on) { c.fillStyle = INK; c.fillRect(px + 3, py + 3.4, (w - 4) / 8 - 9, 2.4); } } // matrículas de los rivales ganados
  }
  // ---------- tu peña, detrás del banco de trabajo ----------
  function pena(c, x, y, t) {
    const L = ((M().I || {}).crew ? M().I.crew() : ['Toni', 'Rocío', 'Bubu']).slice(0, 3); L.forEach((n, i) => { const s = 0.62, b = Math.sin(t * 1.5 + i * 2.1) * 1.1, cv = hoja('busto' + n, 104, 104, g => { G.Gente.busto(g, G.Gente.de(n)); }); c.drawImage(cv, x + i * 47, y - 62 + b, 104 * s, 104 * s); });
    c.fillStyle = '#8a5a34'; c.fillRect(x - 6, y - 5, 172, 9); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(x - 6, y - 5, 172, 9); c.fillStyle = '#c23a3a'; c.fillRect(x + 2, y + 5, 156, 26); c.strokeRect(x + 2, y + 5, 156, 26); c.fillStyle = 'rgba(10,13,28,.4)'; for (let i = 0; i < 4; i++) { c.fillRect(x + 8 + i * 38, y + 12, 32, 2.6); c.fillRect(x + 18 + i * 38, y + 20, 12, 2.6); }
  }
  // ---------- pantalla ----------
  const ui = { off: 0, v: 0, drag: null, sel: 0 };
  const orden = d => M().IDS.filter(id => d.own[id] && id !== d.cur);
  function moto(c, id, o, cx, gy, s, viva) {
    const B = M().MOTOS[id], key = M().keyOf(id, o.col | 0), mt = root.MOTOMETA[key]; if (!mt) return; const wb = (mt.f[0] - mt.r[0]) * s, x = cx - wb / 2; c.fillStyle = 'rgba(4,6,16,.45)'; c.beginPath(); c.ellipse(cx, gy + 1, wb * 0.8, 4 + s * 8, 0, 0, 7); c.fill();
    const op = { esc: (o.up || {}).escape | 0, up: o.up, st: o.st, noRider: !viva };
    if (viva) G.Moto.drawBike(c, key, x, gy, 0, s, Object.assign(op, { bob: Math.sin(G.clock * 2) * 0.5, lean: Math.sin(G.clock * 1.4) * 0.02 }));
    else c.drawImage(hoja('m' + key + JSON.stringify(o.st || 0) + ((o.up || {}).escape | 0) + (G.Mejoras ? G.Mejoras.clave(o.up) : '') + s, wb + 90, 130, g => { G.Moto.drawBike(g, key, 45, 124, 0, s, op); return !!listas(key, o.st); }), x - 45, gy - 124, wb + 90, 130); return B;
  }
  function lleva(id) { const d = M().data(); if (!d.own[id]) return false; d.cur = id; delete d.curBack; root.Save.write(); root.Snd.fx && root.Snd.fx('pieza', 0.5); ui.t = G.clock; return true; }
  S.garaje = () => {
    if (!on) return viejo(); const c = G.ctx, d = M().data(), t = G.clock, L = orden(d), cur = d.own[d.cur] || { up: {} }, PR = G.PR, PL = G.PL; G.puerta = 'garaje'; fondo(c, t);
    if (G.Momento) { c.fillStyle = INK; c.fillRect(26 + PL * 0.5, 54, 236, 124); G.Momento.persiana(c, 31 + PL * 0.5, 59, 226, 119, 0, true); }
    vitrina(c, 300, 56, 158); G.hit(292, 50, 176, 118, () => { root.Snd.click(); G.mode = 'motoGarage'; });
    pena(c, 474 + PR * 0.6, 156, t); G.hit(468 + PR * 0.6, 92, 176, 96, () => { root.Snd.click(); G.mode = 'pena'; });
    // el resto de tus motos, aparcadas detrás en fila (se arrastra)
    const paso = 104, vis = G.X1 - G.X0, tot = L.length * paso, max = Math.max(0, tot - vis + 30); if (!ui.drag) { ui.off += ui.v; ui.v *= 0.92; if (Math.abs(ui.v) < 0.05) ui.v = 0; } ui.off = Math.max(0, Math.min(max, ui.off)); const ini = max ? G.X0 + 62 : Math.max(320 - (L.length - 1) * paso / 2, L.length < 4 ? 340 : G.X0 + 62);
    L.forEach((id, i) => { const x = ini + i * paso - ui.off; if (x < G.X0 - 70 || x > G.X1 + 70) return; moto(c, id, d.own[id], x, 232, 0.2); });
    // la tuya, delante y con piloto
    const B = moto(c, d.cur, cur, 176, 304, 0.4, true), nom = M().fullName(d.cur);
    const px = 330, py = 240; c.fillStyle = 'rgba(8,11,28,.88)'; G.slant(px, py, 296 + PR, 66, 8); c.fill(); c.fillStyle = '#1f8bff'; c.fillRect(px + 8, py, 287 + PR, 3); G.textFit(nom, px + 14, py + 24, 22, 180, '#ffffff', 'left', 900, true); G.textFit(`${L.length + 1}/${M().IDS.length} motos`, px + 284 + PR, py + 22, 15, 84, '#ffd21f', 'right', 900);
    const K = ['escape', 'carbu', 'vari', 'susp', 'gomas', 'cilindro', 'encendido', 'aero'], cw = (276 + PR) / 4; K.forEach((k, i) => { const v = (cur.up || {})[k] | 0, mx = M().UPS[k].max, x = px + 12 + (i % 4) * cw, y = py + 42 + (i > 3 ? 17 : 0); G.textFit(CORTO[k], x, y, 12.5, cw - 31, v ? '#ffffff' : '#8d9bc2', 'left', 800); for (let q = 0; q < mx; q++) { c.fillStyle = q < v ? (G.Mejoras ? G.Mejoras.COL[G.Mejoras.nivel(cur.up, k)] : '#1f8bff') : 'rgba(150,165,205,.25)'; c.fillRect(x + cw - 29 + q * 8, y - 9, 6, 9); } }); // tus mejoras de un vistazo
    G.header('GARAJE', () => { G.puerta = null; G.mode = 'home'; root.Snd.click(); });
    const Q = [['MOTOS', 'primary', () => { M().view(d.cur); }], ['TALLER', 'blue', () => { G.mode = 'motoTaller'; }], ...(G.Ropero && G.Ropero.on ? [['ROPERO', 'blue', () => G.Ropero.abre('moto')]] : []), ['AUTOESCUELA', 'ghost', () => { G.mode = 'motoCarnet'; }]], a = 12 + PL, bw = (616 - PL + PR - 8 * (Q.length - 1)) / Q.length;
    Q.forEach((q, i) => G.button(a + i * (bw + 8), 314, bw, 38, q[0], q[1], () => { root.Snd.click(); q[2](); }, 18));
    // tocar o arrastrar la fila
    const f = x => { const q = ui.drag || (ui.drag = { x, u: x, m: 0, off: ui.off }); q.m = Math.max(q.m, Math.abs(x - q.x)); ui.v = q.u - x; ui.off = q.off - (x - q.x); q.u = x; };
    f.fin = () => { const q = ui.drag; ui.drag = null; if (!q || q.m > 8) return; ui.v = 0; const i = Math.round((q.x + ui.off - ini) / paso); if (L[i] && Math.abs(ini + i * paso - ui.off - q.x) < paso / 2) lleva(L[i]); };
    if (L.length) G.ui.push({ x: G.X0, y: 178, w: vis, h: 58, go: () => {}, drag: f });
    if (!L.length) G.textFit('Aquí aparcan las motos que ganes', 320, 206, 15, 300, '#c9d4ee', 'center', 800);
  };
  const CORTO = { escape: 'Escape', carbu: 'Filtro', vari: 'Variador', susp: 'Muelle', gomas: 'Gomas', cilindro: 'Culata', encendido: 'Bujía', aero: 'Quilla' };
  // todas las motos de un vistazo (pantalla MOTOS): las tuyas en color; las demás, apagadas
  function rejilla(c, sel, toca) {
    const d = M().data(), ids = M().IDS, x0 = 414, n = 4, w = (G.X1 - 10 - x0) / n, y0 = 49, h = (G.H - 4 - y0) / Math.ceil(ids.length / n);
    ids.forEach((id, i) => { const x = x0 + (i % n) * w, y = y0 + Math.floor(i / n) * h, o = d.own[id], lic = M().licOf(id), no = lic > (d.lic | 0), key = M().keyOf(id, o ? o.col | 0 : 0), mt = root.MOTOMETA[key];
      c.fillStyle = o ? '#22418f' : '#121936'; c.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); c.save(); if (!o) c.globalAlpha = 0.72;
      if (mt) { const s = Math.min(38 / (mt.f[0] - mt.r[0]), (h - 8) / mt.g), z = mt.f[0] - mt.r[0]; c.drawImage(hoja('r' + key + JSON.stringify(o && o.st || 0), 60, 40, g => { G.Moto.drawBike(g, key, 30 - z * s / 2, 37, 0, s, { st: o && o.st, noRider: true, noPlate: true }); return !!listas(key); }), x + w / 2 - 30, y + h - 40, 60, 40); } c.restore();
      if (no && !o) G.text(M().CARNETS[lic], x + w - 5, y + 14, 12, '#ffd21f', 'right', 900); if (id === d.cur) { c.fillStyle = '#33dd86'; c.beginPath(); c.arc(x + 8, y + 9, 3.6, 0, 7); c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
      c.lineWidth = i === sel ? 3 : 1.6; c.strokeStyle = i === sel ? '#ffd21f' : INK; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); G.hit(x, y, w, h, () => { root.Snd.click(); toca(i); }); });
  }
  G.Garaje = { on, rejilla, lleva, trofeos, orden, ui, copa, fondo, hoja };
})(window);
