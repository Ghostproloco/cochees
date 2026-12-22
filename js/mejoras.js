// v2.0 · LAS MEJORAS SE VEN: cada pieza del taller cambia algo en la moto. Azul = nivel 1, rojo = 2, oro = 3 (la última siempre es oro).
// Se pinta una vez por moto y combinación, y luego se copia. Interruptor: ?mejoras=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]mejoras=0/.test((root.location || {}).search || ''), INK = '#0a0d1c', COL = ['', '#1f8bff', '#ff3b52', '#ffd21f'];
  // Dónde va cada cosa, en décimas de la distancia entre ruedas, desde el eje de atrás (y hacia arriba).
  // m: culata [x, y, giro] · f: filtro · a: muelle [x1, y1, x2, y2] · v: variador · q: quilla [x1, x2, y]
  const SC = { m: [3.5, 0.55, 0.2], f: [3.9, 1.35], a: [0.15, 0.7, 0.45, 2.3], v: [2.35, -0.25], q: [4, 7.6, -0.62], tras: 1 };
  const EN = { m: [6.1, 1.75, 0.25], f: [4.75, 2], a: [3.35, 0.75, 3, 2.1], q: [4.4, 6.9, -0.32] };
  const P = {
    brisa: { m: [3.9, 0.3, 0], f: [4, 1.1], v: [2.9, 0.35], q: [4.3, 7.9, 0.2] }, semiauto: { m: [6.6, 0.05, 1.5], f: [5.4, 1.1], a: [0.4, 0.5, 1, 2.8], q: [4.4, 6.6, -1.15] }, motoneta: { m: [2.5, 0.8, 0.2], f: [3.2, 1.6], a: [0.1, 0.9, 0.2, 2.2], v: [1.9, 0.1], q: [4, 7.8, -0.55], tras: 0 },
    pulga: { m: [6.6, 1.35, 1.4], f: [4.5, 2.35], a: [3.3, 1, 2.6, 2.3], q: [4, 6.3, -0.05] }, fenix: { m: [6.2, 2.25, 0.15], f: [4.7, 1.9], a: [2.7, 1.1, 2.2, 2.5], q: [4.2, 7, -0.62] }, pistera: { m: [7, 1.15, 0.25], f: [5.5, 1.35], a: [1.5, 0.5, 2.4, 1.9], q: [4.2, 7.2, -1] },
    cafe125: { m: [6, 1.75, 0], f: [4.7, 1.75], a: [0.9, 0.4, 1.5, 2], q: [4, 6.8, -0.72] }, smoto125: { m: [5.7, 1.95, 0.15], f: [4.6, 1.75], a: [3.6, 0.9, 3.2, 2.2], q: [4, 6.4, 0.02] }, grau: { m: [6.4, 2.05, 0.2], f: [5, 1.75], a: [1.2, 0.8, 1.7, 2.4], q: [4.6, 6.8, -0.38] }, chopera: { m: [5.9, 1.9, 0], f: [4.8, 1.5], a: [0.6, 0.6, 1.1, 2.2], q: [3.8, 6.6, -0.28] },
    doble: { m: [5.7, 2.3, 0.1], f: [4.5, 1.9], a: [3.2, 0.9, 2.9, 2], q: [4, 6.4, 0.08] }, sport300: { m: [4.9, 1.2, 0.2], f: [4.2, 2.2], a: [2.2, 0.9, 2.6, 2.1], q: [3.6, 7.9, -0.8] }, naked400: { m: [5.6, 1.75, 0.2], f: [4.4, 1.9], a: [2.9, 1.1, 3.4, 2.4], q: [4.4, 6.8, -0.62] },
    rs50: { m: [5.7, 1.7, 0.2], f: [4.4, 1.6], q: [3, 7.8, -0.95] }, gpr: { m: [5.8, 1.75, 0.2], f: [4.5, 1.65], q: [3, 7.8, -1.05] }
  };
  const tipo = id => (root.Motos && root.Motos.MOTOS[id] || {}).tipo, sitio = (id, tp) => Object.assign({}, tp === 'scooter' ? SC : EN, P[id] || {});
  const nivel = (up, k) => { const v = up && up[k] | 0, mx = ((root.Motos && root.Motos.UPS || {})[k] || { max: 3 }).max; return v <= 0 ? 0 : v >= mx ? 3 : v; };
  const idDe = {}; function deKey(key) { if (idDe[key]) return idDe[key]; const M = root.Motos && root.Motos.MOTOS; if (!M) return ''; for (const id in M) for (const k of M[id].imgs) idDe[k] = id; return idDe[key] || ''; }
  const algo = up => !!up && ['carbu', 'vari', 'susp', 'cilindro', 'encendido', 'aero', 'gomas'].some(k => up[k] > 0), clave = up => up ? ['carbu', 'vari', 'susp', 'cilindro', 'encendido', 'aero', 'gomas'].map(k => up[k] | 0).join('') : '';
  const CA = new Map();
  // v2.0: la hoja es casi toda transparente y pegarla entera costaba más que la propia moto. Se recorta una sola vez, al crearla, a lo que tiene pintado
  function recorta(cv) {
    const w = cv.width, h = cv.height; let d; try { d = cv.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { cv.ox = cv.oy = 0; return cv; }
    let a = w, b = h, p = -1, q = -1; for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (d[i]) { if (x < a) a = x; if (x > p) p = x; if (y < b) b = y; if (y > q) q = y; }
    if (p < 0) return { width: 0 }; a = Math.max(0, a - 1); b = Math.max(0, b - 1); p = Math.min(w - 1, p + 1); q = Math.min(h - 1, q + 1);
    const o = document.createElement('canvas'); o.width = p - a + 1; o.height = q - b + 1; o.getContext('2d').drawImage(cv, -a, -b); o.ox = a; o.oy = b; return o;
  }
  function hoja(key, mt, up, capa) {
    const k = key + clave(up) + capa; let cv = CA.get(k); if (cv) return cv; const id = deKey(key), S = sitio(id, tipo(id)), u = Math.hypot(mt.f[0] - mt.r[0], mt.f[1] - mt.r[1]) / 10, X = x => mt.r[0] + x * u, Y = y => mt.r[1] - y * u;
    cv = document.createElement('canvas'); cv.width = mt.w; cv.height = Math.ceil(mt.h + 20); const g = cv.getContext('2d'); g.lineJoin = g.lineCap = 'round';
    const n = q => nivel(up, q), bor = (f, w) => { g.fillStyle = f; g.fill(); g.lineWidth = w || 5; g.strokeStyle = INK; g.stroke(); };
    if ((capa === 0) === !!S.tras && n('susp')) { // muelle de color
      const [a, b, x2, y2] = S.a, dx = (x2 - a) * u, dy = (b - y2) * u, L = Math.hypot(dx, dy); g.save(); g.translate(X(a), Y(b)); g.rotate(Math.atan2(dy, dx)); const N = Math.max(4, Math.round(L / (u * 0.3))), r = u * 0.26;
      g.lineWidth = u * 0.22; g.strokeStyle = '#d6deee'; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke();
      for (const [w, c] of [[u * 0.24, INK], [u * 0.13, COL[n('susp')]]]) { g.lineWidth = w; g.strokeStyle = c; for (let i = 0; i < N; i++) { const x = L * (0.14 + 0.74 * i / (N - 1)); g.beginPath(); g.moveTo(x - u * 0.09, -r); g.lineTo(x + u * 0.09, r); g.stroke(); } }
      g.restore(); }
    if (capa === 1) {
      if (n('aero')) { const [a, b, y] = S.q, c = COL[n('aero')]; g.beginPath(); g.moveTo(X(a), Y(y)); g.lineTo(X(b), Y(y + 0.12)); g.lineTo(X(b + 0.5), Y(y + 0.42)); g.lineTo(X(b + 0.1), Y(y - 0.42)); g.lineTo(X(a + 0.5), Y(y - 0.5)); g.closePath(); bor(c); g.beginPath(); g.moveTo(X(a + 0.9), Y(y - 0.13)); g.lineTo(X(b - 0.3), Y(y - 0.06)); g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); } // quilla
      if (n('vari') && S.v) { const [x, y] = S.v, r = u * 0.62; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); bor(COL[n('vari')]); g.beginPath(); g.arc(X(x), Y(y), r * 0.42, 0, 7); bor('#c9d2e6', 3.5); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(x) + Math.cos(i * 1.047) * r * 0.74, Y(y) + Math.sin(i * 1.047) * r * 0.74, r * 0.1, 0, 7); g.fillStyle = INK; g.fill(); } } // variador
      if (n('carbu')) { const [x, y] = S.f, r = u * 0.42; g.save(); g.translate(X(x), Y(y)); g.rotate(-0.25); g.beginPath(); g.moveTo(-r * 1.5, -r); g.lineTo(r * 0.9, -r * 0.55); g.lineTo(r * 0.9, r * 0.55); g.lineTo(-r * 1.5, r); g.closePath(); bor(COL[n('carbu')]); g.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = -r * (1.05 - i * 0.55); g.beginPath(); g.moveTo(q, -r * 0.8); g.lineTo(q, r * 0.8); g.stroke(); } g.fillStyle = '#d6deee'; g.beginPath(); g.rect(r * 0.9, -r * 0.62, r * 0.5, r * 1.24); bor('#d6deee', 3.5); g.restore(); } // filtro
      const [mx, my, mr] = S.m, w = u * 0.95;
      if (n('cilindro')) { const c = COL[n('cilindro')]; g.save(); g.translate(X(mx), Y(my)); g.rotate(mr); for (let i = 0; i < 4; i++) { const ww = w * (i ? 1 : 0.7); g.beginPath(); g.rect(-ww / 2, -w * 0.5 + i * w * 0.26, ww, w * 0.17); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.fill(); } g.restore(); } // culata de aletas
      if (n('encendido')) { const c = COL[n('encendido')], x = X(mx) + Math.sin(mr) * w * 0.7, y = Y(my) - Math.cos(mr) * w * 0.72; for (const [l, s] of [[9, INK], [5, c]]) { g.lineWidth = l; g.strokeStyle = s; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - u * 0.2, y - u * 0.7, x - u * 1.1, y - u * 0.5, x - u * 1.25, y + u * 0.35); g.stroke(); } g.beginPath(); g.arc(x, y, u * 0.17, 0, 7); bor('#ffffff', 4); } // cable y bujía
    }
    cv = recorta(cv); CA.set(k, cv); if (CA.size > 48) CA.delete(CA.keys().next().value); return cv;
  }
  // capa 0: detrás de la carrocería · capa 1: delante. rc y s, como en drawBike
  function pinta(c, key, mt, rc, s, up, capa) {
    if (!on || !algo(up) || !deKey(key)) return; const cv = hoja(key, mt, up, capa); if (cv.width) c.drawImage(cv, (cv.ox - rc[0]) * s, (cv.oy - rc[1]) * s, cv.width * s, cv.height * s);
  }
  // lo que gira: raya de color en la goma y corona de atrás
  function rueda(c, key, mt, w, rc, s, sp, up, tras) {
    if (!on || !up) return; const g = nivel(up, 'gomas'), v = tras && tipo(deKey(key)) !== 'scooter' ? nivel(up, 'vari') : 0; if (!g && !v) return; const r = w[2] * s;
    c.save(); c.translate((w[0] - rc[0]) * s, (w[1] - rc[1]) * s); c.rotate(sp || 0);
    if (g) { c.lineWidth = Math.max(1, r * 0.075); c.strokeStyle = COL[g]; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r * 0.875, i * 2.094, i * 2.094 + 1.35); c.stroke(); } }
    if (v) { c.lineWidth = Math.max(1.4, r * 0.15); c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, r * 0.36, 0, 7); c.stroke(); c.lineWidth = Math.max(1, r * 0.095); c.strokeStyle = COL[v]; c.beginPath(); c.arc(0, 0, r * 0.36, 0, 7); c.stroke(); c.lineWidth = Math.max(0.8, r * 0.07); for (let i = 0; i < 10; i++) { const a = i * 0.628; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); c.lineTo(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46); c.stroke(); } }
    c.restore();
  }
  G.Mejoras = { on, pinta, rueda, nivel, clave: up => on ? clave(up) : '', COL, sitio };
})(typeof window !== 'undefined' ? window : globalThis);
