// v2.0 · EL BARRIO: el mapa de noche con 6 zonas. Todo lo que hay para correr (16 rivales, 6 bandas, 5 circuitos, 3 recorridos y 17 calles)
// son luces del mapa. Cada calle tiene 3 FAROLAS que se quedan azules para siempre: pasarla sin caerte, con 3 aciertos azules y con 5.
// Se guarda en save.moto.fars = { calle: 1 limpia + 2 tres aciertos + 4 cinco aciertos }. Interruptor: ?barrio=0 (vuelven las postales)
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), S = G.screens || (G.screens = {}), INK = '#070a14', AZUL = '#1f8bff', on = G.SOLO_MOTOS && !/[?&]barrio=0\b/.test((root.location || {}).search || '');
  const M = () => root.Motos, D = () => M().data(), TR = s => G.L ? G.L(s) : s, C = () => root.Calles;
  // ---------- ZONAS: contorno en el mapa (1280 × 720), sitio del nombre y lo que hay dentro ----------
  // r rivales · b bandas · c circuitos · t recorridos de contrarreloj · e calles · j jefes
  const ZONAS = [
    { id: 'centro', n: 'CENTRO', col: '#ffd21f', p: [[376, 94], [676, 94], [676, 562], [376, 562]], at: [526, 262], esc: 'casco', r: [0, 1, 2], b: [0], c: [], t: [0], e: ['h10', 'v11', 'v10'], j: ['dani', 'rubio'] },
    { id: 'poligono', n: 'POLÍGONO', col: '#ff7a2f', p: [[684, 362], [1078, 362], [1078, 526], [924, 562], [684, 562]], at: [880, 474], esc: 'poligono', r: [3, 4], b: [1], c: [0, 4], t: [], e: ['h20', 'h21', 'h22', 'v12'], j: ['chispa', 'bulldog'] },
    { id: 'puerto', n: 'PUERTO', col: '#33dd86', p: [[10, 94], [370, 94], [370, 426], [150, 426], [120, 562], [10, 562]], at: [190, 250], esc: 'puerto', r: [5, 8], b: [2], c: [2], t: [1], e: ['h00', 'h01', 'v00', 'v01', 'v02'], j: ['lupe', 'rata'] },
    { id: 'neon', n: 'NEÓN', col: '#ff4fd8', p: [[684, 94], [984, 94], [984, 354], [684, 354]], at: [834, 236], esc: 'neon', r: [6, 9, 10], b: [], c: [], t: [], e: ['h11'], j: ['voltio', 'vidal'] },
    { id: 'sierra', n: 'SIERRA', col: '#b07bff', p: [[992, 94], [1272, 94], [1272, 484], [1086, 484], [1086, 354], [992, 354]], at: [1136, 236], esc: 'sierra', r: [11, 12], b: [3], c: [1, 3], t: [2], e: ['h02', 'v03'], j: ['kato', 'sombra'] },
    { id: 'autovia', n: 'AUTOVÍA', col: '#ff3b52', p: [[128, 570], [924, 570], [1086, 534], [1086, 492], [1272, 492], [1272, 648], [128, 648]], at: [700, 616], esc: 'autopista', r: [7, 13, 14, 15], b: [4, 5], c: [], t: [], e: ['h12', 'v13'], j: ['toro', 'reina'] },
  ];
  const DE = {}; for (const Z of ZONAS) for (const e of Z.e) DE[e] = Z;
  const bits = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1), J = () => G.Jefes && G.Jefes.on ? G.Jefes : null;
  // ---------- FAROLAS ----------
  const fars = d => { d = d || D(); return d.fars && typeof d.fars === 'object' ? d.fars : (d.fars = {}); };
  const farolas = d => Object.values(fars(d)).reduce((a, v) => a + bits(v), 0);
  function limpia(d) { // la llama sanitize()
    if (d.fars === undefined) return; const f = d.fars && typeof d.fars === 'object' && !Array.isArray(d.fars) ? d.fars : {}, o = {}; for (const Z of ZONAS) for (const e of Z.e) { const v = Math.floor(Number(f[e])) & 7; if (v) o[e] = v; } d.fars = o;
  }
  // enciende una farola; devuelve true si es nueva
  function enciende(e, bit) { if (!on || !DE[e] || !G.save) return false; const f = fars(); if ((f[e] | 0) & bit) return false; f[e] = (f[e] | 0) | bit; root.Save.write(); return true; }
  const entra = r => { r.fr = { x0: r.me.x, n: 0, wt: 0, cay: 0, luz: [] }; };
  function premia(r, e, bit) { // la enciende y lo celebra
    if (!enciende(e, bit)) return; const i = bit === 1 ? 0 : bit === 2 ? 1 : 2, p = G.Eco && G.Eco.on ? G.Eco.min(0.4) : 40; root.Save.earn(p); r.fr && (r.fr.luz[i] = r.t);
    r.pops.push({ t: '¡FAROLA AZUL!', t0: '¡FAROLA AZUL!', sub: bits(fars()[e]) + '/3 · +' + G.money(p), col: '#4fd2ff', at: r.t }); if (r.pops.length > 3) r.pops.shift();
    suena(); if (G.Impacto) G.Impacto.da(r, bit === 4 ? 'zona' : 'cambio'); G.vib && G.vib([15, 30, 40]);
  }
  function azul(r, n) { // un acierto azul en la ciudad (cada segundo de caballito en la zona cuenta como uno)
    if (!on || !r || !r.tr || !r.fr) return; const f = r.fr, a = f.n; f.n += n || 1; f.gol = r.t; if (a < 3 && f.n >= 3) premia(r, r.tr.e, 2); if (a < 5 && f.n >= 5) premia(r, r.tr.e, 4);
  }
  function paso(r, dt) { // cada fotograma en la ciudad
    if (!on || !r.tr) return; if (!r.fr) entra(r); const f = r.fr, me = r.me; if (me.crash) { if (!f.caido) { f.caido = 1; f.cay++; f.n = 0; } f.wt = 0; return; } f.caido = 0;
    if (!me.air && me.wheelie >= 0.35 && me.wheelie <= 0.93) { f.wt += dt; if (f.wt >= 1) { f.wt -= 1; if (G.Zona) G.Zona.acierto(r, 'caballo', 1); azul(r, 1); } } else f.wt = Math.max(0, f.wt - dt * 0.6);
  }
  function cruza(r) { const f = r.fr; if (on && f && !f.cay && f.x0 < 40) premia(r, r.tr.e, 1); } // llega entero al cruce
  function suena() { const X = root.Snd, a = X && X.ctx; if (!a || !X.on) return; const t = a.currentTime, out = X.out('fx'); [659, 988, 1319].forEach((q, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = q; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.22, t + i * 0.07 + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.07 + 0.5); o.connect(g); g.connect(out); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.55); }); }
  // las tres farolas de la calle, en la acera del fondo (X = metros → pantalla)
  function poste(c, x, y, k, luz, t) { // k = tamaño; luz = 0 apagada, 1 azul
    c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; const p = w => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -92); c.quadraticCurveTo(0, -106, 16, -106); c.lineWidth = w; c.stroke(); }; c.strokeStyle = INK; p(8.5); c.strokeStyle = luz ? '#4a7fe0' : '#59617f'; p(4); c.fillStyle = INK; c.fillRect(-7, -7, 14, 8); c.fillStyle = luz ? '#2f5fc0' : '#59617f'; c.fillRect(-5, -5, 10, 4);
    c.beginPath(); c.moveTo(9, -108); c.lineTo(29, -108); c.lineTo(33, -96); c.lineTo(5, -96); c.closePath(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = luz ? '#bfe6ff' : '#2b3150'; c.fill();
    if (luz) { c.globalCompositeOperation = 'lighter'; const h = C() && C().halo(AZUL); if (h) { c.globalAlpha = 0.9 + 0.1 * Math.sin((t || 0) * 5); c.drawImage(h, -36, -154, 110, 110); } c.globalAlpha = 0.17; c.fillStyle = AZUL; c.beginPath(); c.moveTo(7, -95); c.lineTo(31, -95); c.lineTo(66, 0); c.lineTo(-28, 0); c.closePath(); c.fill(); } c.restore();
  }
  const SITIO = [0.3, 0.6, 0.88];
  function mundo(c, r, X) { if (!on || !r.tr) return; const v = fars()[r.tr.e] | 0; for (let i = 0; i < 3; i++) { const x = X(r.tr.len * SITIO[i]); if (x > G.X0 - 80 && x < G.X1 + 80) poste(c, x, 233, 1.02, v >> i & 1, G.clock + i); } }
  function lampara(c, x, y, s, luz) { // icono: con luz lleva rayos (se distingue sin color)
    c.save(); c.translate(x, y); c.scale(s / 16, s / 16); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = INK; if (luz) { c.lineWidth = 5; const ra = () => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = Math.PI * (0.1 + 0.2 * i); c.moveTo(Math.cos(a) * 9, 1 + Math.sin(a) * 8); c.lineTo(Math.cos(a) * 13, 1 + Math.sin(a) * 12); } c.stroke(); }; ra(); c.lineWidth = 2.2; c.strokeStyle = '#7fd0ff'; ra(); c.strokeStyle = INK; c.lineWidth = 3; }
    if (s >= 20) { c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(0, -13, -7, -13); c.quadraticCurveTo(-12, -13, -12, -7); c.lineTo(-12, 12); c.lineWidth = 6; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = luz ? '#5a8cf0' : '#7480a8'; c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; } c.beginPath(); c.moveTo(-4, -8); c.lineTo(4, -8); c.lineTo(8, 2); c.lineTo(-8, 2); c.closePath(); c.stroke(); c.fillStyle = luz ? AZUL : '#3a4266'; c.fill(); if (luz) { c.fillStyle = '#e8f6ff'; c.fillRect(-5, -1, 10, 2.6); } c.restore(); }
  function hud(c, r) { // bajo el cartel de la calle: tres farolas y los aciertos de esta pasada
    if (!on || !r.tr || r.map || r.res) return; const v = fars()[r.tr.e] | 0, f = r.fr || { n: 0, luz: [] }, x = 64, y = 133; if (v === 7 && r.t - Math.max(...[0, 1, 2].map(i => f.luz[i] || -9)) > 3) return;
    c.fillStyle = 'rgba(7,10,20,.72)'; c.beginPath(); c.moveTo(x - 4, y - 14); c.lineTo(x + 118, y - 14); c.lineTo(x + 112, y + 14); c.lineTo(x - 10, y + 14); c.fill();
    for (let i = 0; i < 3; i++) { const q = r.t - (f.luz[i] === undefined ? -9 : f.luz[i]); lampara(c, x + 9 + i * 22, y + 2, 17 + (q < 0.5 ? (0.5 - q) * 22 : 0), v >> i & 1); }
    const m = f.n < 3 && !(v & 2) ? 3 : 5; if (!(v & 4) || !(v & 2)) G.text(Math.min(f.n, 5) + '/' + m, x + 104, y + 6, 17, r.t - (f.gol === undefined ? -9 : f.gol) < 0.4 ? '#ffffff' : '#7fd0ff', 'right', 900, true);
  }
  // ---------- LUCES de una zona ----------
  const med = (d, k) => ((d.best.salt || {})[M().CIRCUITOS[k].id] || {}).med | 0, crono = (d, k) => (d.best.crono || {})[M().I.CRONO[k].id] || {};
  function luces(Z, d) { // cada cosa de la zona: tipo, número, si ya está ganada y si se puede jugar
    const X = M().I, L = [], add = (k, i, ok, abierta, falta) => L.push({ k, i, ok: !!ok, abierta: !!abierta, falta });
    for (const i of Z.r) { const cat = M().rivCat(i); add('r', i, (d.liga | 0) > i, M().rivOk(i, d), cat > (d.lic | 0) ? TR('Carnet') + ' ' + ['AM', 'A1', 'A2'][cat] : i ? TR('Gana antes a') + ' ' + M().RIVALES[Math.min(15, d.liga | 0)].n : ''); }
    for (const i of Z.b) add('b', i, (d.banda | 0) > i, (d.banda | 0) >= i, i ? TR('Gana antes a') + ' ' + M().BANDAS[Math.min(5, d.banda | 0)].n : '');
    for (const i of Z.c) { const q = M().CIRCUITOS[i], pv = !i || q.practice || med(d, i - 1); add('c', i, med(d, i), pv, pv ? '' : TR('Saca bronce en') + ' ' + TR(M().CIRCUITOS[i - 1].n)); }
    for (const i of Z.t) { const pv = !i || crono(d, i - 1).med | 0; add('t', i, crono(d, i).med | 0, pv, pv ? '' : TR('Saca bronce en') + ' ' + TR(X.CRONO[i - 1].n)); }
    for (const e of Z.e) add('e', e, (fars(d)[e] | 0) > 0, true); return L;
  }
  const cuenta = (Z, d) => { const L = luces(Z, d); const luz = L.filter(q => q.ok).length, j = J(); return { luz, n: luz + (j ? Z.j.filter(i => j.ganado(i, d)).length : 0), tot: L.length + (j ? 2 : 0) }; };
  const azulZ = (Z, d) => !!(J() && J().ganado(Z.j[1], d));
  const zona = id => ZONAS.find(Z => Z.id === id), sede = () => { const L = on && G.save ? ZONAS.filter(Z => azulZ(Z, D())) : []; return L.length ? L[L.length - 1].esc : 'casco'; };
  function sigue(d) { // la zona donde está lo siguiente que hacer
    const i = d.liga | 0, Z = M().rivOk(i, d) && i < 16 ? ZONAS.find(z => z.r.includes(i)) : null; if (Z) return Z; const b = d.banda | 0; if (b < 6) return ZONAS.find(z => z.b.includes(b)); return ZONAS.find(z => luces(z, d).some(q => !q.ok && q.abierta)) || ZONAS[0]; }
  // ---------- EL MAPA ----------
  let img = null, base = null; const im = () => { if (!img) { img = new Image(); img.src = 'assets/ui/mapa_historia.jpg'; } return img.complete && img.naturalWidth ? img : null; };
  const camino = (c, Z, fx, fy) => { c.beginPath(); Z.p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](fx(x), fy(y))); c.closePath(); };
  function mapa() { // la foto del mapa con el acabado del juego: azul noche, tramado y ventanas encendidas (una sola vez)
    if (base) return base; const I = im(); if (!I) return null; const cv = base = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const c = cv.getContext('2d'); c.fillStyle = '#1c2a70'; c.fillRect(0, 0, 1280, 720);
    c.globalCompositeOperation = 'screen'; c.drawImage(I, 0, 0); c.globalAlpha = 0.8; c.drawImage(I, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'color-dodge'; c.globalAlpha = 0.75; c.drawImage(I, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45; c.drawImage(I, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (C() && C().dots) C().dots(c, 0, 0, 1280, 720, 0.16, INK); return cv; }
  const VI = new Map(); let ui = { z: null, sel: null, k: 0, at: 0 };
  // vista general: el mapa entero con las zonas pintadas; se guarda hecha
  function vista(d) {
    const B = mapa(); if (!B) return null; const k = G.k0 || 1, w = G.X1 - G.X0, h = (G.Y1 || 360) - (G.Y0 || 0), est = ZONAS.map(Z => azulZ(Z, d) ? 1 : 0).join('') + ZONAS.map(Z => cuenta(Z, d).n).join(), key = [w | 0, h | 0, k, est, G.lang || ''].join('|'); let v = VI.get(key); if (v) return v;
    if (VI.size > 1) VI.clear(); v = document.createElement('canvas'); v.width = Math.ceil(w * k); v.height = Math.ceil(h * k); const c = v.getContext('2d'); c.scale(k, k); c.translate(-G.X0, -(G.Y0 || 0)); const { fx, fy } = pr(); c.imageSmoothingQuality = 'high'; c.drawImage(B, fx(0), fy(0), fx(1280) - fx(0), fy(720) - fy(0)); if ((G.Y1 || 360) > fy(720)) { c.fillStyle = '#10183f'; c.fillRect(G.X0, fy(719), w, 400); }
    for (const Z of ZONAS) { const az = azulZ(Z, d), n = cuenta(Z, d), f = n.n / n.tot; c.save(); camino(c, Z, fx, fy); c.clip(); c.globalCompositeOperation = 'color'; c.globalAlpha = az ? 1 : 0.62; c.fillStyle = az ? '#1f6bff' : Z.col; c.fillRect(G.X0, 0, w, 360); c.globalCompositeOperation = az ? 'screen' : 'multiply'; c.globalAlpha = az ? 0.42 : 0.3 - 0.3 * f; c.fillStyle = az ? '#1f6bff' : '#2a2f66'; c.fillRect(G.X0, 0, w, 360); c.restore();
      camino(c, Z, fx, fy); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = az ? '#7fd0ff' : Z.col; if (!az) c.setLineDash([9, 6]); c.stroke(); c.setLineDash([]); }
    VI.set(key, v); return v; }
  const pr = () => { const s = (G.X1 - G.X0) / 1280; return { fx: x => G.X0 + x * s, fy: y => y * 0.5 }; };
  const firma = () => { const n = String((G.save && G.save.online && G.save.online.apodo) || '').trim(); return n ? n.slice(0, 10) : 'ZA'; };
  function pintada(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(-0.1); G.outlined(firma(), 0, 0, s, '#7fd0ff', 'center', s * 0.3); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * 1.2, s * 0.34); c.quadraticCurveTo(0, s * 0.1, s * 1.3, s * 0.26); c.stroke(); c.restore(); }
  function general() {
    const c = G.ctx, d = D(), t = G.clock, v = vista(d), { fx, fy } = pr(), Y0 = G.Y0 || 0; c.fillStyle = '#10183f'; c.fillRect(G.X0, Y0, G.X1 - G.X0, (G.Y1 || 360) - Y0); if (v) c.drawImage(v, G.X0, Y0, G.X1 - G.X0, (G.Y1 || 360) - Y0);
    const sg = sigue(d);
    for (const Z of ZONAS) { const n = cuenta(Z, d), az = azulZ(Z, d), x = fx(Z.at[0]), y = fy(Z.at[1]), xs = Z.p.map(q => fx(q[0])), ys = Z.p.map(q => fy(q[1])), bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by, baja = Z.id === 'autovia', an = baja ? 210 : Math.min(124, bw - 14);
      if (Z === sg && !az) { c.save(); camino(c, Z, fx, fy); c.globalAlpha = 0.16 + 0.14 * Math.sin(t * 4); c.fillStyle = '#ffffff'; c.fill(); c.restore(); }
      const col = az ? AZUL : Z.col; c.save(); c.translate(x, y); if (baja) c.translate(0, 4);
      if (!baja) { const j = J(), q = j && (j.ganado(Z.j[0], d) ? Z.j[1] : Z.j[0]); if (az) pintada(c, 0, -26, 24); else if (q) j.chapa(c, q, 0, -42, 30, { cerrado: !j.abierto(q, d) }); }
      G.plate(-an / 2, -14, an, 27, { f: col, d: C().dark(col, 0.3), o: INK }, { sk: 5, sh: 3, lw: 3 }); G.textFit(TR(Z.n), baja ? -an / 2 + 12 : 0, 6, 19, baja ? 110 : an - 16, az ? '#ffffff' : INK, baja ? 'left' : 'center', 900, true);
      const bar = (X, Y, W) => { c.fillStyle = INK; c.fillRect(X - 2, Y - 2, W + 4, 10); c.fillStyle = '#2a335f'; c.fillRect(X, Y, W, 6); c.fillStyle = az ? '#7fd0ff' : '#4fd2ff'; c.fillRect(X, Y, W * n.n / n.tot, 6); };
      if (baja) { G.textFit(n.n + '/' + n.tot, an / 2 - 12, 6, 17, 60, az ? '#ffffff' : INK, 'right', 900, true); } else { bar(-an / 2 + 6, 18, an - 44); G.outlined(n.n + '/' + n.tot, an / 2 - 2, 27, 14, '#ffffff', 'right', 4); } c.restore();
      if (Z === sg && !az) { const yy = y - (baja ? 22 : J() ? 62 : 26) + Math.sin(t * 5) * 3; c.beginPath(); c.moveTo(x - 10, yy - 12); c.lineTo(x + 10, yy - 12); c.lineTo(x, yy + 2); c.closePath(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); }
      G.hit(bx, by, bw, bh, () => { root.Snd.click(); ui.z = Z.id; ui.sel = null; ui.at = t; }); }
    { const x = fx(262), y = fy(498); G.plate(x - 46, y - 11, 92, 24, { f: '#f4f0e6', d: '#d8cfb8', o: INK }, { sk: 5, sh: 3, lw: 3 }); G.textFit('TALLER', x, y + 7, 17, 78, INK, 'center', 900, true); G.hit(fx(156), fy(430), fx(372) - fx(156), fy(562) - fy(430), () => { root.Snd.click(); G.mode = 'motoTaller'; }); }
    G.header('EL BARRIO', () => { G.puerta = null; G.mode = 'home'; root.Snd.click(); }); G.puerta = 'barrio';
    lampara(c, G.X0 + 32, 340, 24, farolas(d) > 0); G.outlined(farolas(d) + '/51', G.X0 + 50, 345, 22, '#ffffff', 'left', 6);
    if (G.Vecinos && J()) G.Vecinos.pastilla(c, G.X0 + 122, 324, Math.min(230, G.X1 - G.X0 - 444));
    G.button(G.X1 - 178, 326, 164, 30, 'SALIR A LA CIUDAD', 'primary', () => M().startCity(), 17); G.button(G.X1 - 306, 326, 116, 30, 'MODOS', 'blue', () => { G.mode = 'modos'; root.Snd.click(); }, 17);
  }
  // ---------- UNA ZONA ----------
  const NOM = q => q.k === 'r' ? M().RIVALES[q.i].n : q.k === 'b' ? M().BANDAS[q.i].n : q.k === 'c' ? (M().CIRCUITOS[q.i].practice && G.MotoWorkshop ? G.MotoWorkshop.tx('patio') : TR(M().CIRCUITOS[q.i].n)) : q.k === 't' ? TR(M().I.CRONO[q.i].n) : TR(calle(q.i).n);
  const calle = e => M().CALLES.find(q => q.id === e), estr = (c, x, y, n, m) => { for (let i = 0; i < m; i++) G.outlined('★', x + i * 15, y, 15, i < n ? '#ffd21f' : '#4a5280', 'center', 4); };
  function corre(q) { const vs = { vs: 1 }; if (q.k === 'r') M().start('arr', Object.assign({ rival: q.i, mapa: 1 }, vs)); else if (q.k === 'b') M().start('banda', Object.assign({ banda: q.i, mapa: 1 }, vs)); else if (q.k === 'c') M().start('salto', { circ: q.i, mapa: 1 }); else if (q.k === 't') M().start('crono', { tr: q.i, mapa: 1 }); else M().startCity({ e: q.i, dir: 1, x: 5 }); }
  function premio(q, d) { const E = G.Eco; if (q.ok) return ''; if (q.k === 'r') return G.money(M().RIVALES[q.i].premio); if (q.k === 'b') return G.money(M().BANDAS[q.i].premio); if (q.k === 'e' && E && E.on) return '3 × ' + G.money(E.min(0.4)); void d; return ''; }
  function detalle() {
    const Z = zona(ui.z), c = G.ctx, d = D(), t = G.clock, az = azulZ(Z, d), col = az ? AZUL : Z.col, L = luces(Z, d), a = Math.min(1, (t - ui.at) / 0.28), e = 1 - Math.pow(1 - a, 3), PR = G.PR || 0; if (!Z) { ui.z = null; return; }
    const Y0 = G.Y0 || 0, X0 = G.X0, w = G.X1 - X0, h = (G.Y1 || 360) - Y0, key = 'z' + [Z.id, w | 0, h | 0, G.k0, az].join('|'); let v = VI.get(key);
    if (!v) { // la calle de la zona, apagada (azul si ya es tuya)
      for (const k of VI.keys()) if (k[0] === 'z') VI.delete(k); v = document.createElement('canvas'); v.width = Math.ceil(w * G.k0); v.height = Math.ceil(h * G.k0); const g = v.getContext('2d'); g.scale(G.k0, G.k0); g.fillStyle = '#141d4c'; g.fillRect(0, 0, w, h);
      const ok = C().postal(g, Z.esc, 0, 0, w, h, { z: h / 250, x: 150, prog: 0.9 }); g.globalCompositeOperation = 'color'; g.globalAlpha = az ? 0.95 : 0.55; g.fillStyle = az ? '#1f6bff' : C().mix(col, '#1c2a70', 0.35); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; g.fillStyle = az ? '#4a6ad0' : '#3a4486'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; C().dots(g, 0, 0, w, h, 0.2, INK); if (ok !== false) VI.set(key, v); }
    c.save(); if (e < 1) { c.fillStyle = '#10183f'; c.fillRect(X0, Y0, w, h); c.translate(X0 + w / 2, 180); c.scale(1.18 - 0.18 * e, 1.18 - 0.18 * e); c.translate(-X0 - w / 2, -180); } c.drawImage(v, X0, Y0, w, h); c.restore();
    // luces: rejilla algo movida, unidas por un cable
    const jef = J(), n = L.length, W = 404 + PR * 0.3, cols = n > 8 ? 5 : 4, fil = Math.ceil(n / cols), ah = jef ? 194 : 286, pw = W / cols, ph = Math.min(94, ah / fil), yy0 = 60 + (ah - ph * fil) / 2, P = L.map((q, i) => { const f = Math.floor(i / cols), nf = Math.min(cols, n - f * cols); const j = i - f * cols; return [12 + ((f & 1 ? nf - 1 - j : j) + 0.5 + (cols - nf) / 2) * pw, yy0 + (f + 0.5) * ph + ((i * 7) % 3 - 1) * 4]; });
    c.lineJoin = c.lineCap = 'round'; for (const [an, q] of [[7, INK], [3, az ? '#7fd0ff' : '#c9d2ec']]) { c.lineWidth = an; c.strokeStyle = q; c.beginPath(); P.forEach(([x, y], i) => { if (!i) c.moveTo(x, y); else if (Math.abs(y - P[i - 1][1]) < 30) c.quadraticCurveTo((x + P[i - 1][0]) / 2, Math.max(y, P[i - 1][1]) + 16, x, y); else { const s = i / cols & 1 ? 1 : -1; c.bezierCurveTo(P[i - 1][0] + s * 46, P[i - 1][1] + 10, x + s * 46, y - 10, x, y); } }); c.stroke(); }
    if (!ui.sel || !L.some(q => q.k + q.i === ui.sel) && !(jef && Z.j.includes(ui.sel))) { const q = L.find(q => q.k !== 'e' && !q.ok && q.abierta) || L.find(q => !q.ok && q.abierta) || L[0]; ui.sel = jef && Z.j.find(j => jef.abierto(j, d) && !jef.ganado(j, d)) || q.k + q.i; }
    L.forEach((q, i) => { const [x, y] = P[i], s = Math.min(58, ph - 26), sel = ui.sel === q.k + q.i; luz(c, q, x, y - 6, s, sel, d, col, pw); G.hit(x - pw / 2, y - ph / 2, pw, ph, () => { root.Snd.click(); if (ui.sel === q.k + q.i && q.abierta) corre(q); else ui.sel = q.k + q.i; }); });
    if (jef) Z.j.forEach((j, i) => jef.tarjeta(c, j, 12 + i * (W / 2 + 4), 262, W / 2 - 4, 88, { sel: ui.sel === j, d, fn: () => { root.Snd.click(); ui.sel = j; } }));
    // ficha de la derecha
    const fx = 428 + PR * 0.4, fw = 200 + PR * 0.4, q = L.find(q => q.k + q.i === ui.sel); c.fillStyle = 'rgba(7,10,20,.45)'; c.fillRect(fx + 5, 60, fw, 292); c.fillStyle = '#f4f0e6'; c.fillRect(fx, 54, fw, 292); c.lineWidth = 3.6; c.strokeStyle = INK; c.strokeRect(fx, 54, fw, 292);
    if (jef && Z.j.includes(ui.sel)) jef.ficha(c, ui.sel, fx, 54, fw, 292, d, () => cuenta(Z, d));
    else if (q) { const ih = 126, nom = NOM(q); c.save(); c.beginPath(); c.rect(fx + 6, 60, fw - 12, ih); c.clip(); foto(c, q, fx + 6, 60, fw - 12, ih, d); c.restore(); c.lineWidth = 3; c.strokeRect(fx + 6, 60, fw - 12, ih); G.textFit(nom.toUpperCase(), fx + fw / 2, 214, 25, fw - 22, INK, 'center', 900, true);
      G.textFit({ r: 'ARRANCÓN', b: '4 CONTRA 4', c: 'SALTOS', t: 'CONTRARRELOJ', e: 'CALLE' }[q.k], fx + fw / 2, 232, 15, fw - 22, '#1a4fc4', 'center', 900);
      if (q.k === 'e') { const v = fars(d)[q.i] | 0; ['Sin caerte', '3 aciertos azules', '5 aciertos azules'].forEach((s, i) => { lampara(c, fx + 22, 250 + i * 19, 15, v >> i & 1); G.textFit(s, fx + 36, 255 + i * 19, 14.5, fw - 48, v >> i & 1 ? '#1a4fc4' : INK, 'left', 800); }); }
      else if (!q.abierta) { G.textFit(q.falta, fx + fw / 2, 266, 16, fw - 22, '#c01f38', 'center', 900); }
      else { const mm = q.k === 'c' ? med(d, q.i) : q.k === 't' ? (crono(d, q.i).med | 0) : -1; if (mm >= 0) estr(c, fx + fw / 2 - 15, 258, mm, 3); const pz = premio(q, d); if (pz) G.outlined('+' + pz, fx + fw / 2, mm >= 0 ? 284 : 272, 22, '#ffd21f', 'center', 6); else if (mm < 0) { const v = q.k === 'r' && G.Gente.hist()[nom]; G.textFit(v ? v.g + ' – ' + v.p : 'GANADO', fx + fw / 2, 272, 22, fw - 22, '#1a4fc4', 'center', 900, true); } }
      if (q.abierta) G.button(fx + 10, 306, fw - 20, 36, q.k === 'e' ? 'SALIR' : q.ok ? 'REVANCHA' : 'CORRER', 'primary', () => corre(q), 22); else if (q.k === 'r' && M().rivCat(q.i) > (d.lic | 0)) G.button(fx + 10, 306, fw - 20, 36, 'AUTOESCUELA', 'blue', () => { G.mode = 'motoCarnet'; root.Snd.click(); }, 19); }
    const nn = cuenta(Z, d); G.header(Z.n, () => { ui.z = null; ui.sel = null; root.Snd.click(); }); G.puerta = 'barrio'; G.outlined(nn.n + '/' + nn.tot, (G.hdrEnd || 200) + 6, 31, 20, az ? '#7fd0ff' : col, 'left', 5);
  }
  function foto(c, q, x, y, w, h, d) {
    const i = q.i; if (q.k === 'r') { const n = M().RIVALES[i].n, F = G.Gente.de(n), k = F.st.casco === '#16161a' ? '#d4a635' : F.st.casco; c.fillStyle = C().dark(k, 0.15); c.fillRect(x, y, w, h); if (q.abierta) G.Gente.retrato(c, x + w / 2 - 66, y, 132, h, n); else G.Gente.retrato(c, x + w / 2 - 66, y, 132, h, n, { sombra: 1 }); return; }
    if (q.k === 'b') { const B = M().BANDAS[i]; c.fillStyle = B.col; c.fillRect(x, y, w, h); B.riders.slice(0, 4).forEach((p, j) => G.Gente.retrato(c, x + (j % 2) * w / 2, y + (j >> 1) * h / 2, w / 2, h / 2, p.n, q.abierta ? undefined : { sombra: 1 })); return; }
    const esc = q.k === 'c' ? M().CIRCUITOS[i].scene : q.k === 't' ? M().I.CRONO[i].scene : calle(i).scene; if (!C().postal(c, esc, x, y, w, h, { z: 1.1, x: 120, prog: 0.9 })) { c.fillStyle = '#1b2448'; c.fillRect(x, y, w, h); }
    if (q.k === 'e') { const v = fars(d)[i] | 0; for (let j = 0; j < 3; j++) poste(c, x + w * (0.12 + j * 0.31), y + h * 0.86, 0.92, v >> j & 1, G.clock + j); } else if (!q.abierta) { c.fillStyle = 'rgba(12,18,60,.6)'; c.fillRect(x, y, w, h); } }
  const RED = new Map();
  function chapa(c, q, s) { // la foto redonda de una luz, hecha una vez
    const k = c.getTransform().a, key = [q.k, q.i, q.abierta ? 1 : 0, s | 0, Math.round(k * 10)].join('|'); let v = RED.get(key); if (v) return v; if (RED.size > 70) RED.clear(); v = document.createElement('canvas'); v.width = v.height = Math.ceil(s * k); const g = v.getContext('2d'); g.scale(k, k); g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 1, 0, 7); g.clip();
    if (q.k === 'e') { const E = calle(q.i); if (!C().postal(g, E.scene, 0, 0, s, s, { z: 0.8, x: 80, prog: 0.9 })) { g.fillStyle = '#24306a'; g.fillRect(0, 0, s, s); } g.fillStyle = 'rgba(8,12,40,.35)'; g.fillRect(0, 0, s, s); } else if (q.k === 'r') { g.fillStyle = '#ffffff'; foto(g, q, 0, 0, s, s, D()); g.fillStyle = q.abierta ? C().dark(G.Gente.de(M().RIVALES[q.i].n).st.casco === '#16161a' ? '#d4a635' : G.Gente.de(M().RIVALES[q.i].n).st.casco, 0.1) : '#1a2350'; g.fillRect(0, 0, s, s); G.Gente.retrato(g, 0, 0, s, s, M().RIVALES[q.i].n, q.abierta ? undefined : { sombra: 1 }); } else foto(g, q, 0, 0, s, s, D());
    RED.set(key, v); return v; }
  function nombre(c, t, x, y, w, col) { let z = 14; c.font = 'italic 900 14px ' + G.FONT; const m = c.measureText(t).width; if (m > w) z = Math.max(12, 14 * w / m); if (m * z / 14 > w + 2) { const P = t.split(' '), k = Math.ceil(P.length / 2); if (P.length > 1) { G.outlined(P.slice(0, k).join(' '), x, y - 1, z, col, 'center', 4); G.outlined(P.slice(k).join(' '), x, y + 11, z, col, 'center', 4); return; } } G.outlined(t, x, y, z, col, 'center', 4); }
  function luz(c, q, x, y, s, sel, d, col, pw) {
    const t = G.clock, r = s / 2 + (sel ? 3 + Math.sin(t * 5) * 1 : 0); if (q.ok) { const h = C().halo(AZUL); if (h) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.85; c.drawImage(h, x - s, y - s, s * 2, s * 2); c.restore(); } }
    c.fillStyle = INK; c.beginPath(); c.arc(x, y + 3, r + 4, 0, 7); c.fill(); c.fillStyle = sel ? '#ffffff' : q.ok ? AZUL : q.abierta ? col : '#3a4266'; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); c.drawImage(chapa(c, q, s), x - r, y - r, r * 2, r * 2); c.lineWidth = 2.6; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    if (q.k === 'e') { const v = fars(d)[q.i] | 0; for (let i = 0; i < 3; i++) lampara(c, x - 16 + i * 16, y + 2, 17, v >> i & 1); }
    else if (q.k === 'c' || q.k === 't') estr(c, x - 15, y + s / 2 - 1, q.k === 'c' ? med(d, q.i) : crono(d, q.i).med | 0, 3);
    if (!q.abierta) G.outlined('?', x, y + 9, 26, '#ffffff', 'center', 6); else if (q.ok && (q.k === 'r' || q.k === 'b')) { c.save(); c.translate(x + s * 0.36, y - s * 0.34); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.fillStyle = AZUL; c.beginPath(); c.arc(0, 0, 7.6, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-3.6, 0); c.lineTo(-1, 3); c.lineTo(4, -3); c.stroke(); c.restore(); }
    nombre(c, NOM(q), x, y + s / 2 + 17, pw - 6, sel ? '#ffd21f' : '#ffffff');
  }
  if (on) {
    S.barrio = () => { if (ui.z) detalle(); else general(); }; // mientras baja el dibujo se ven el fondo liso y las zonas
  }
  G.Barrio = { on, ZONAS, DE, limpia, fars, farolas, enciende, entra, paso, azul, cruza, mundo, hud, luces, cuenta, azulZ, zona, sede, sigue, lampara, poste, firma, pintada, corre, abre: (z, s) => { ui = { z: z || null, sel: s || null, at: G.clock || 0 }; G.mode = 'barrio'; }, get ui() { return ui; } };
})(typeof window !== 'undefined' ? window : globalThis);
