// Coches: carrocerías, aspecto personalizable y dibujo en pixel art.
// Cada carrocería es un polígono de perfil en "píxeles de sprite" (se dibuja ×2 en carrera, ×5 en el taller).
// Nombres inventados y sin logos: se inspiran en estilos de coche, no copian marcas.
(function (root) {
  'use strict';
  const BASE = { mass: 1300, peakTorque: 420, maxBoost: 1.4, boostGain: 0.45, mu: 1.5, cdA: 0.64 };
  const BODIES = {
    oni: {
      name: 'Oni GT', desc: 'Coupé japonés de los 90', L: 58, R: 4.7, wheels: [12, 46], belt: 10,
      poly: [[0.5, 19], [0.5, 12.5], [1.5, 10.5], [15, 9.8], [20, 4.6], [33.5, 4.2], [39.5, 9.5], [55, 10.4], [57.5, 11.8], [58, 15], [57.5, 19]],
      glass: [[16.6, 9.8], [20.8, 5.5], [32.8, 5.2], [37.6, 9.7]], pillars: [28], doors: [29, 40],
      head: [56, 11, 2, 1.5], tail: [0.5, 11.5, 1.5, 2], deck: [1, 10.5], spoiler: 'gt',
      stats: { mass: 1380, peakTorque: 470, maxBoost: 1.4, mu: 1.55 },
    },
    raijin: {
      name: 'Raijin RZ', desc: 'Gran turismo turbo, curvas suaves', L: 58, R: 4.7, wheels: [12, 46], belt: 10,
      poly: [[0.5, 19], [0, 13.5], [1, 11], [11, 10.2], [17, 5.6], [22, 4.4], [30, 4.3], [35.5, 6], [44, 9.8], [54, 11], [57.5, 12.8], [58, 16], [57.3, 19]],
      glass: [[14.3, 10.2], [19, 6], [22.5, 5.3], [29.7, 5.2], [34.5, 6.8], [39.5, 9.9]], pillars: [27], doors: [27, 41],
      head: [55.5, 12, 2.5, 1.2], tail: [0, 12, 1.5, 2], deck: [1, 11], spoiler: 'aro',
      stats: { mass: 1450, peakTorque: 545, maxBoost: 1.6, mu: 1.5 },
    },
    tora: {
      name: 'Tora EVO', desc: 'Sedán de rally, tracción total', L: 56, R: 4.7, wheels: [11, 44], belt: 9,
      poly: [[0.5, 19], [0.5, 12], [1.5, 9.6], [12, 9], [18, 3.6], [32.5, 3.4], [38.5, 8.6], [52.5, 9.6], [55.5, 11], [56, 15], [55.5, 19]],
      glass: [[13.5, 9], [18.6, 4.4], [31.8, 4.2], [36.8, 8.9]], pillars: [25], doors: [14, 25.5, 38],
      head: [54, 10.6, 2, 1.4], tail: [0.5, 10.5, 1.5, 2], deck: [1, 9.6], spoiler: 'gt',
      stats: { mass: 1350, peakTorque: 430, maxBoost: 1.5, mu: 1.75 },
    },
    falke: {
      name: 'Falke 30', desc: 'Sedán europeo de los 80, atmosférico', L: 54, R: 4.4, wheels: [11, 43], belt: 10,
      poly: [[0.5, 19], [0.5, 10.6], [11, 10], [15, 4], [32.5, 3.9], [37.5, 9.4], [52, 9.8], [54, 10.6], [54, 18], [53.5, 19]],
      glass: [[12.4, 10], [15.7, 4.8], [31.8, 4.7], [35.8, 9.6]], pillars: [24], doors: [13, 24.5, 37],
      head: [52.5, 10.8, 1.5, 2], tail: [0.5, 11, 1.5, 2.5], deck: [1, 10.6], spoiler: 'pato',
      stats: { mass: 1200, peakTorque: 330, maxBoost: 0, mu: 1.5 },
    },
    lince: {
      name: 'Lince GTi', desc: 'Compacto ligero y nervioso', L: 46, R: 4.4, wheels: [9, 37], belt: 9.6,
      poly: [[0.5, 19], [0.5, 10], [2, 4.2], [24, 3.6], [31, 9.2], [44, 10], [46, 11.5], [46, 18], [45.5, 19]],
      glass: [[6, 9.6], [6.4, 4.9], [23.4, 4.4], [29, 9.4]], pillars: [16], doors: [16.5, 30],
      head: [44.5, 10.6, 1.5, 1.6], tail: [0.5, 9, 1.5, 3], deck: [2, 4.2], spoiler: 'none',
      stats: { mass: 980, peakTorque: 260, maxBoost: 0.9, mu: 1.45 },
    },
    toro: {
      name: 'Toro 69', desc: 'Muscle car V8 de los 60', L: 62, R: 4.7, wheels: [13, 49], belt: 9,
      poly: [[0.5, 19], [0.5, 11], [2, 9.4], [12, 9.1], [24, 4.1], [34, 3.9], [40, 9], [59, 9.4], [61.5, 10.4], [62, 17], [61.5, 19]],
      glass: [[19, 8.9], [25, 4.9], [33.4, 4.8], [38, 9]], pillars: [31.5], doors: [31.5, 41.5],
      head: [60.5, 10.4, 1.5, 1.5], tail: [0.5, 10.5, 1.5, 1.5], deck: [1.5, 9.4], spoiler: 'pato',
      stats: { mass: 1520, peakTorque: 640, maxBoost: 0, mu: 1.35 },
    },
    gecko: {
      name: 'Gecko RS', desc: 'Deportivo de motor trasero', L: 52, R: 4.7, wheels: [10, 41], belt: 9.2,
      poly: [[0.5, 19], [0, 15], [0.4, 12.6], [2.5, 10.4], [8, 7.4], [15, 4.6], [23, 3.8], [29.5, 5.2], [35.5, 9.2], [42, 10.2], [47.5, 10.8], [50.8, 12], [52, 14.5], [51.5, 19]],
      glass: [[11.6, 7.5], [16, 5.2], [23, 4.6], [28.6, 6], [32.6, 9.2]], pillars: [22.5], doors: [22.5, 35.5],
      head: [49.5, 11, 2, 1.6], tail: [0.5, 12.5, 1.5, 1.5], deck: [2, 10.5], spoiler: 'pato',
      stats: { mass: 1260, peakTorque: 440, maxBoost: 1.1, mu: 1.7 },
    },
  };

  // Opciones del taller
  const PAINTS = ['#e63946', '#ff7a2f', '#ffc53d', '#9be15d', '#1fbf75', '#1fb5c9', '#3d8bff', '#2a3fbf',
    '#8f4dff', '#ff5fa8', '#f4f4f4', '#b8bfc8', '#5b636e', '#1b1e23', '#7a1f2b', '#3b5d3a'];
  const FINISHES = { brillo: 'Brillo', mate: 'Mate', metal: 'Metal', perla: 'Perla' };
  const ROOFS = { igual: 'Igual', negro: 'Negro', blanco: 'Blanco', carbono: 'Carbono' };
  const WHEELS = { r5: '5 radios', malla: 'Malla', disco: 'Disco', dish: 'Deep dish', turbina: 'Turbina', acero: 'Acero' };
  const RIM_COLORS = ['#c9ced6', '#eef1f4', '#2b2e33', '#d4a93a', '#b86b3a', '#e63946', '#3d8bff', '#1fbf75'];
  const SIZES = { 15: '15"', 17: '17"', 18: '18"' };
  const STICKERS = { none: 'Ninguna', franjas: 'Franjas', numero: 'Número', llamas: 'Llamas', rayo: 'Rayo', damero: 'Damero', degradado: 'Degradado', patro: 'Patrocinio' };
  const STICKER_COLORS = ['#f4f4f4', '#1b1e23', '#ffc53d', '#e63946', '#3d8bff', '#1fbf75', '#ff5fa8', '#ff7a2f'];
  const SPOILERS = { none: 'Ninguno', pato: 'Pato', gt: 'GT', aro: 'Aro' };
  const HEIGHTS = { 0: 'Serie', 1: 'Bajo', 2: 'Muy bajo' };
  const TINTS = { clara: 'Claras', tintada: 'Tintadas', negra: 'Negras' };
  const LIGHTS = { blanco: 'Blancos', ambar: 'Ámbar', azul: 'Azules' };
  const NEONS = { no: 'No', azul: 'Azul', rosa: 'Rosa', verde: 'Verde' };
  const NEON_COL = { azul: '#2fd6ff', rosa: '#ff4fd8', verde: '#4dff9a' };
  const LIGHT_COL = { blanco: '#fff6d8', ambar: '#ffc46b', azul: '#bfe6ff' };

  function defaultCfg(body) {
    const b = BODIES[body || 'oni'];
    return { body: body || 'oni', paint: '#ff7a2f', finish: 'brillo', roof: 'igual', wheel: 'r5', rim: '#c9ced6', size: 17,
      sticker: 'none', stickerColor: '#f4f4f4', num: 7, spoiler: b.spoiler, height: 0, tint: 'tintada', lights: 'blanco', neon: 'no' };
  }
  function randomCfg() {
    const keys = Object.keys(BODIES), pick = a => a[Math.random() * a.length | 0];
    const c = defaultCfg(pick(keys));
    c.paint = pick(PAINTS); c.finish = pick(Object.keys(FINISHES)); c.wheel = pick(Object.keys(WHEELS)); c.rim = pick(RIM_COLORS);
    c.sticker = Math.random() < 0.5 ? 'none' : pick(Object.keys(STICKERS)); c.stickerColor = pick(STICKER_COLORS);
    c.height = Math.random() * 3 | 0; c.num = Math.random() * 10 | 0;
    return c;
  }
  // Especificaciones físicas de una carrocería (las usa physics.js)
  function spec(body) {
    const s = Object.assign({}, root.Phys ? root.Phys.CAR : {}, BASE, BODIES[body].stats);
    s.name = BODIES[body].name;
    return s;
  }
  function power(body) { // CV aproximados
    const s = spec(body); let best = 0;
    for (let r = 2000; r <= 7600; r += 100) best = Math.max(best, s.peakTorque * root.Phys.torqueAt(r) * (1 + s.boostGain * s.maxBoost) * r / 7022);
    return Math.round(best);
  }

  // ---------- Dibujo detallado ----------
  // Las carrocerías se definen en "unidades" (≈ 7,7 cm) y se dibujan a K píxeles por unidad.
  const K = 2.6;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgb = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const lite = (c, k) => mix(c, [255, 255, 255], k), dark = (c, k) => mix(c, [0, 0, 0], k);
  const hueShift = (c, deg) => {
    const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), k = 1 / 3, sq = Math.sqrt(k);
    return [
      c[0] * (cs + (1 - cs) * k) + c[1] * (k * (1 - cs) - sq * sn) + c[2] * (k * (1 - cs) + sq * sn),
      c[0] * (k * (1 - cs) + sq * sn) + c[1] * (cs + k * (1 - cs)) + c[2] * (k * (1 - cs) - sq * sn),
      c[0] * (k * (1 - cs) - sq * sn) + c[1] * (k * (1 - cs) + sq * sn) + c[2] * (cs + k * (1 - cs)),
    ].map(v => Math.max(0, Math.min(255, v)));
  };
  // Suaviza el contorno (Chaikin) para que las formas tengan curvas
  function smooth(pts, it) {
    let p = pts;
    for (let n = 0; n < it; n++) {
      const q = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      p = q;
    }
    return p;
  }
  const scaleP = pts => pts.map(([x, y]) => [x * K, y * K]);
  function path(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
  function crisp(c) { // bordes de píxel limpios: sin semitransparencias
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] < 110 ? 0 : 255;
    g.putImageData(d, 0, 0);
  }
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const cache = new Map();
  function sprite(cfg) {
    const key = JSON.stringify(cfg);
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 80) cache.clear();
    const b = BODIES[cfg.body];
    const Wd = Math.ceil(b.L * K) + 6, Ht = Math.ceil(23 * K);
    const c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    const g = c.getContext('2d');
    const body = smooth(scaleP(b.poly), 2), glass = smooth(scaleP(b.glass), 1);
    const base = hex(cfg.paint), sc = cfg.stickerColor;
    const belt = b.belt * K, bot = 19 * K, top = Math.min(...body.map(p => p[1]));
    const front = b.L * K, wy = (22 - b.R) * K, archR = (b.R + 0.95) * K;
    const glossy = cfg.finish !== 'mate';

    // 1 · Pintura base con reflejos
    path(g, body); g.save(); g.clip();
    const side = g.createLinearGradient(0, belt, 0, bot);
    if (glossy) {
      side.addColorStop(0, rgb(lite(base, 0.38)));
      side.addColorStop(0.12, rgb(lite(base, 0.12)));
      side.addColorStop(0.42, rgb(base));
      side.addColorStop(0.5, rgb(dark(base, 0.32)));   // línea del horizonte reflejada
      side.addColorStop(0.56, rgb(dark(base, 0.08)));
      side.addColorStop(0.85, rgb(dark(base, 0.28)));
      side.addColorStop(1, rgb(dark(base, 0.55)));
    } else {
      side.addColorStop(0, rgb(lite(base, 0.1))); side.addColorStop(1, rgb(dark(base, 0.35)));
    }
    g.fillStyle = side; g.fillRect(0, belt, Wd, Ht);
    const roofC = { igual: base, negro: [26, 28, 32], blanco: [236, 238, 240], carbono: [34, 36, 41] }[cfg.roof];
    const roof = g.createLinearGradient(0, top, 0, belt);
    roof.addColorStop(0, rgb(lite(roofC, glossy ? 0.3 : 0.08))); roof.addColorStop(1, rgb(dark(roofC, 0.1)));
    g.fillStyle = roof; g.fillRect(0, 0, Wd, belt);
    if (cfg.roof === 'carbono') { g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < belt; y += 2) for (let x = (y / 2) % 2 * 2; x < Wd; x += 4) g.fillRect(x, y, 2, 1); }
    if (cfg.finish === 'perla') {
      const pr = g.createLinearGradient(0, 0, Wd, 0);
      pr.addColorStop(0, rgb(hueShift(base, -35), 0.28)); pr.addColorStop(0.5, rgb(base, 0)); pr.addColorStop(1, rgb(hueShift(base, 40), 0.3));
      g.fillStyle = pr; g.fillRect(0, belt, Wd, Ht);
    }
    if (cfg.finish === 'metal') {
      const r = rnd(9);
      for (let i = 0; i < Wd * Ht * 0.06; i++) { g.fillStyle = r() < 0.6 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.15)'; g.fillRect(r() * Wd | 0, r() * Ht | 0, 1, 1); }
    }
    // 2 · Vinilos (bajo la línea de cintura)
    drawSticker(g, cfg, b, { belt, bot, front, sc, base });
    // 3 · Línea de hombro, brillo, puertas y faldón
    g.fillStyle = rgb(lite(base, 0.55), glossy ? 0.75 : 0.25); g.fillRect(0, belt + 1, Wd, 1.5);
    g.fillStyle = rgb(dark(base, 0.5), 0.6); g.fillRect(0, belt + 3, Wd, 1);
    if (glossy) {
      const sp = g.createLinearGradient(front * 0.15, 0, front * 0.8, 0);
      sp.addColorStop(0, 'rgba(255,255,255,0)'); sp.addColorStop(0.5, 'rgba(255,255,255,.55)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sp; g.fillRect(front * 0.15, belt + 5, front * 0.65, 1.5);
    }
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (const d of b.doors) g.fillRect(d * K, belt + 2, 1, bot - belt - 7);
    g.fillStyle = 'rgba(255,255,255,.12)';
    for (const d of b.doors) g.fillRect(d * K + 1, belt + 2, 1, bot - belt - 7);
    const hd = b.doors[b.doors.length - 2] * K + 5;
    g.fillStyle = rgb(dark(base, 0.6)); g.fillRect(hd, belt + 6, 7, 2);
    g.fillStyle = rgb(lite(base, 0.6), 0.8); g.fillRect(hd, belt + 6, 7, 0.8);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, bot - 4, Wd, 4);  // faldón / bajos
    g.fillStyle = rgb(lite(base, 0.2), 0.35); g.fillRect(0, bot - 5, Wd, 1);
    g.fillStyle = '#0d0f12'; // toma de aire delantera
    g.beginPath(); g.roundRect(front - 13, bot - 9, 11, 3.5, 1.5); g.fill();
    g.restore();
    // 4 · Contorno
    path(g, body); g.lineWidth = 1.2; g.strokeStyle = rgb(dark(base, 0.7), 0.9); g.stroke();
    // 5 · Lunas
    path(g, glass); g.save(); g.clip();
    const tint = { clara: [[150, 186, 214], [62, 88, 112]], tintada: [[86, 106, 128], [22, 30, 40]], negra: [[46, 52, 60], [10, 12, 15]] }[cfg.tint];
    const gl = g.createLinearGradient(0, top, 0, belt);
    gl.addColorStop(0, rgb(tint[1])); gl.addColorStop(0.6, rgb(mix(tint[0], tint[1], 0.5))); gl.addColorStop(1, rgb(tint[0]));
    g.fillStyle = gl; g.fillRect(0, 0, Wd, belt + 2);
    g.fillStyle = 'rgba(255,255,255,.22)';
    for (let x = -20; x < Wd; x += 26) { g.beginPath(); g.moveTo(x, belt); g.lineTo(x + 9, belt); g.lineTo(x + 20, top); g.lineTo(x + 13, top); g.fill(); }
    g.fillStyle = '#121418';
    for (const p of b.pillars) g.fillRect(p * K - 1.5, 0, 3, belt);
    g.restore();
    path(g, glass); g.lineWidth = 1; g.strokeStyle = 'rgba(12,14,17,.9)'; g.stroke();
    // retrovisor
    const gx = Math.max(...glass.map(p => p[0]));
    g.fillStyle = rgb(base); g.strokeStyle = rgb(dark(base, 0.7));
    g.beginPath(); g.roundRect(gx - 8, belt - 4, 6, 4, 1.5); g.fill(); g.stroke();
    // 6 · Faros, pilotos, escape, tapón
    const [hx, hy, hw, hh] = b.head.map(v => v * K);
    const lc = hex(LIGHT_COL[cfg.lights]);
    const hg = g.createLinearGradient(hx, hy, hx, hy + hh + 2);
    hg.addColorStop(0, rgb(lite(lc, 0.6))); hg.addColorStop(1, rgb(dark(lc, 0.15)));
    g.fillStyle = hg; g.beginPath(); g.roundRect(hx - 3, hy, hw + 2, hh + 2, 2); g.fill();
    g.strokeStyle = 'rgba(220,226,234,.9)'; g.lineWidth = 0.8; g.stroke();
    const [tx, ty, tw, th] = b.tail.map(v => v * K);
    const tg = g.createLinearGradient(tx, ty, tx, ty + th + 2);
    tg.addColorStop(0, '#ff6a7c'); tg.addColorStop(0.5, '#e0102a'); tg.addColorStop(1, '#7a0614');
    g.fillStyle = tg; g.beginPath(); g.roundRect(tx, ty, tw + 3, th + 2, 1.5); g.fill();
    g.fillStyle = 'rgba(255,220,225,.9)'; g.fillRect(tx + 1, ty + 1, 2, 1);
    g.fillStyle = '#b9c0c9'; g.beginPath(); g.ellipse(9, bot - 5, 3, 1.6, 0, 0, 7); g.fill();
    g.fillStyle = '#2a2d33'; g.beginPath(); g.ellipse(8.5, bot - 5, 1.6, 1, 0, 0, 7); g.fill();
    g.strokeStyle = rgb(dark(base, 0.5), 0.7); g.lineWidth = 0.8;
    g.beginPath(); g.arc(b.wheels[0] * K + 9, belt + 6, 2.2, 0, 7); g.stroke();
    // 7 · Alerón
    drawSpoiler(g, cfg, b, base);
    // 8 · Pasos de rueda recortados
    g.save(); g.globalCompositeOperation = 'destination-out';
    for (const w of b.wheels) { g.beginPath(); g.arc(w * K, wy, archR, 0, 7); g.fill(); }
    g.restore();
    g.save(); path(g, body); g.clip();
    g.strokeStyle = rgb(dark(base, 0.7)); g.lineWidth = 1.5;
    for (const w of b.wheels) { g.beginPath(); g.arc(w * K, wy, archR + 0.6, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
    g.strokeStyle = rgb(lite(base, 0.3), 0.5); g.lineWidth = 1;
    for (const w of b.wheels) { g.beginPath(); g.arc(w * K, wy, archR + 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.restore();
    crisp(c);
    const out = { canvas: c, b };
    cache.set(key, out);
    return out;
  }

  function drawSticker(g, cfg, b, o) {
    const { belt, bot, front, sc } = o, mid = belt + (bot - belt) * 0.42;
    g.fillStyle = sc; g.strokeStyle = sc;
    switch (cfg.sticker) {
      case 'franjas':
        g.fillRect(0, mid - 3, front, 5); g.fillRect(0, mid + 4, front, 2); break;
      case 'numero': {
        const cx = (b.doors[b.doors.length - 2] + b.doors[b.doors.length - 1]) / 2 * K, cy = mid + 3;
        g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
        g.fillStyle = rgb(dark(o.base, 0.6)); g.font = 'italic 900 15px "Saira Condensed", "Arial Narrow", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cfg.num), cx, cy + 1); break;
      }
      case 'llamas': {
        const draw = (col, k) => {
          g.fillStyle = col; g.beginPath(); g.moveTo(front, belt + 3);
          const n = 5, h = bot - belt - 6;
          for (let i = 0; i <= n; i++) {
            const y = belt + 3 + h * i / n, len = (34 + 26 * Math.sin(i / n * Math.PI) + (i % 2) * 12) * k;
            g.quadraticCurveTo(front - len * 0.6, y - h / n * 0.8, front - len, y);
            g.quadraticCurveTo(front - len * 0.5, y + h / n * 0.2, front - len * 0.3 - 6, y + h / n * 0.5);
          }
          g.lineTo(front, bot - 3); g.closePath(); g.fill();
        };
        draw(sc, 1); draw(rgb(lite(hex(sc), 0.5)), 0.5); break;
      }
      case 'rayo': {
        g.beginPath(); const y0 = mid - 2;
        const pts = [[8, y0], [front * 0.3, y0 - 2], [front * 0.28, y0 + 3], [front * 0.6, y0 + 1], [front * 0.58, y0 + 6], [front - 8, y0 + 3],
          [front * 0.56, y0 + 9], [front * 0.58, y0 + 4], [front * 0.26, y0 + 7], [front * 0.28, y0 + 2]];
        path(g, pts); g.fill(); break;
      }
      case 'damero':
        for (let x = 0; x < front; x += 4) for (let r = 0; r < 2; r++) if (((x / 4) + r) % 2) g.fillRect(x, bot - 13 + r * 4, 4, 4);
        break;
      case 'degradado': {
        const gr = g.createLinearGradient(0, mid - 4, 0, bot);
        gr.addColorStop(0, rgb(hex(sc), 0)); gr.addColorStop(0.6, rgb(hex(sc), 0.85)); gr.addColorStop(1, rgb(hex(sc), 1));
        g.fillStyle = gr; g.fillRect(0, mid - 4, front, bot); break;
      }
      case 'patro':
        g.font = 'italic 900 13px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('NITRO', b.wheels[0] * K + 15, mid + 2);
        g.fillRect(b.wheels[0] * K + 15, mid + 9, 34, 1.5); break;
    }
  }

  function drawSpoiler(g, cfg, b, base) {
    const [dx, dy] = [b.deck[0] * K, b.deck[1] * K];
    const wc = cfg.roof === 'carbono' ? [36, 38, 43] : dark(base, 0.12), edge = rgb(dark(base, 0.7));
    g.lineWidth = 1;
    if (cfg.spoiler === 'pato') {
      g.fillStyle = rgb(wc); g.beginPath(); g.moveTo(dx, dy + 1); g.quadraticCurveTo(dx + 2, dy - 4, dx + 4, dy - 4); g.lineTo(dx + 13, dy); g.closePath(); g.fill();
      g.strokeStyle = edge; g.stroke();
    }
    if (cfg.spoiler === 'gt') {
      g.fillStyle = '#16181c';
      g.fillRect(dx + 9, dy - 9, 2, 10); g.fillRect(dx + 17, dy - 9, 2, 10);
      const wg = g.createLinearGradient(0, dy - 14, 0, dy - 8);
      wg.addColorStop(0, rgb(lite(wc, 0.4))); wg.addColorStop(1, rgb(dark(wc, 0.3)));
      g.fillStyle = wg; g.beginPath(); g.roundRect(dx - 2, dy - 14, 28, 5, 2); g.fill(); g.strokeStyle = edge; g.stroke();
      g.fillStyle = '#16181c'; g.fillRect(dx - 3, dy - 17, 3, 11);
    }
    if (cfg.spoiler === 'aro') {
      g.strokeStyle = rgb(dark(base, 0.6)); g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(dx + 3, dy); g.lineTo(dx + 4, dy - 8); g.lineTo(dx + 22, dy - 8); g.lineTo(dx + 23, dy); g.stroke();
      g.strokeStyle = rgb(lite(base, 0.15)); g.lineWidth = 2.5; g.stroke();
    }
  }

  // Rueda detallada: neumático, disco de freno, pinza y llanta. step = 0..15 (giro)
  function wheelSprite(cfg, Rpx, step) {
    const key = cfg.wheel + cfg.rim + cfg.size + Rpx + '|' + step;
    if (cache.has(key)) return cache.get(key);
    const N = Math.ceil(Rpx * 2) + 2, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), m = N / 2, rc = hex(cfg.rim);
    const rimR = Rpx - { 15: 4.2, 17: 3.2, 18: 2.4 }[cfg.size];
    // neumático
    const tire = g.createRadialGradient(m, m, rimR, m, m, Rpx);
    tire.addColorStop(0, '#0b0b0d'); tire.addColorStop(0.35, '#33353b'); tire.addColorStop(0.7, '#1c1d21'); tire.addColorStop(1, '#0a0a0c');
    g.fillStyle = tire; g.beginPath(); g.arc(m, m, Rpx, 0, 7); g.fill();
    // disco de freno y pinza
    g.fillStyle = '#5c616a'; g.beginPath(); g.arc(m, m, rimR - 0.8, 0, 7); g.fill();
    g.fillStyle = '#2a2d32'; g.beginPath(); g.arc(m, m, rimR * 0.45, 0, 7); g.fill();
    g.fillStyle = '#d6312f'; g.beginPath(); g.arc(m, m, rimR - 1.5, Math.PI * 1.05, Math.PI * 1.45); g.arc(m, m, rimR * 0.62, Math.PI * 1.45, Math.PI * 1.05, true); g.fill();
    // llanta
    const a0 = step / 16 * Math.PI * 2;
    g.save(); g.translate(m, m); g.rotate(a0);
    const metal = g.createLinearGradient(-rimR, -rimR, rimR, rimR);
    metal.addColorStop(0, rgb(lite(rc, 0.55))); metal.addColorStop(0.5, rgb(rc)); metal.addColorStop(1, rgb(dark(rc, 0.4)));
    g.fillStyle = metal; g.strokeStyle = metal;
    const spokes = (n, w0, w1, twist, r0) => {
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate(i * Math.PI * 2 / n);
        g.beginPath(); g.moveTo(-w0 / 2, -(r0 || 2)); g.quadraticCurveTo(twist || 0, -rimR * 0.6, -w1 / 2 + (twist || 0), -rimR + 0.5);
        g.lineTo(w1 / 2 + (twist || 0), -rimR + 0.5); g.quadraticCurveTo(w0 / 2 + (twist || 0) * 0.5, -rimR * 0.5, w0 / 2, -(r0 || 2)); g.fill();
        g.restore();
      }
    };
    switch (cfg.wheel) {
      case 'r5': spokes(5, 3.4, 4.2); break;
      case 'malla': g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -2); g.lineTo(rimR * 0.45, -rimR + 0.5); g.moveTo(0, -2); g.lineTo(-rimR * 0.45, -rimR + 0.5); g.stroke(); g.restore(); } break;
      case 'disco':
        g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill();
        g.strokeStyle = rgb(dark(rc, 0.35)); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, rimR * 0.62, 0, 7); g.stroke();
        g.fillStyle = rgb(dark(rc, 0.5)); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; g.beginPath(); g.arc(Math.cos(a) * rimR * 0.4, Math.sin(a) * rimR * 0.4, 1, 0, 7); g.fill(); }
        break;
      case 'dish': {
        const lip = g.createLinearGradient(-rimR, -rimR, rimR, rimR);
        lip.addColorStop(0, '#ffffff'); lip.addColorStop(0.5, '#aab2bd'); lip.addColorStop(1, '#5b626c');
        g.fillStyle = lip; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.arc(0, 0, rimR * 0.66, 0, 7, true); g.fill();
        g.fillStyle = metal; spokes(8, 1.8, 2.2, 0, 1.5); break;
      }
      case 'turbina': spokes(10, 1.6, 2.6, 3.5); break;
      case 'acero': {
        g.fillStyle = rgb(dark(rc, 0.15)); g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill();
        g.fillStyle = '#16181c'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.ellipse(Math.cos(a) * rimR * 0.62, Math.sin(a) * rimR * 0.62, 1.6, 1.1, a, 0, 7); g.fill(); }
        const cap = g.createRadialGradient(-1, -1, 0, 0, 0, rimR * 0.4);
        cap.addColorStop(0, '#ffffff'); cap.addColorStop(1, '#8c949e');
        g.fillStyle = cap; g.beginPath(); g.arc(0, 0, rimR * 0.38, 0, 7); g.fill(); break;
      }
    }
    if (cfg.wheel !== 'dish' && cfg.wheel !== 'disco' && cfg.wheel !== 'acero') { // labio y tapa
      g.strokeStyle = metal; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, rimR - 0.8, 0, 7); g.stroke();
      g.fillStyle = metal; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill();
    }
    g.restore();
    const sh = g.createRadialGradient(m - rimR * 0.4, m - rimR * 0.4, 0, m, m, rimR);
    sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
    g.fillStyle = sh; g.beginPath(); g.arc(m, m, rimR, 0, 7); g.fill();
    crisp(c);
    cache.set(key, c);
    return c;
  }

  // Dibuja el coche: x = parachoques delantero, y = suelo, P = escala (1 en carrera), ang = giro de ruedas (rad)
  function draw(ctx, cfg, x, y, P, ang, opt) {
    opt = opt || {};
    const { canvas, b } = sprite(cfg);
    const L = b.L * K * P, ox = Math.round(x - L), oy = Math.round(y - 22 * K * P);
    const low = Math.round(cfg.height * 0.7 * K * P * 0.5) + (opt.shake || 0);
    if (cfg.neon !== 'no') {
      const nc = NEON_COL[cfg.neon], gl = ctx.createRadialGradient(ox + L / 2, y, 2, ox + L / 2, y, L * 0.6);
      gl.addColorStop(0, nc + 'cc'); gl.addColorStop(1, nc + '00');
      ctx.fillStyle = gl; ctx.fillRect(ox - 20, y - 18 * P, L + 40, 26 * P);
    }
    const sh = ctx.createRadialGradient(ox + L / 2, y, 2, ox + L / 2, y, L * 0.55);
    sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(ox + L / 2, y); ctx.scale(1, 0.09); ctx.translate(-(ox + L / 2), -y);
    ctx.fillStyle = sh; ctx.fillRect(ox - 10, y - L, L + 20, 2 * L); ctx.restore();
    if (opt.beam) {
      const hx = ox + L, hy = oy + (b.head[1] + 1) * K * P + low, bm = ctx.createLinearGradient(hx, 0, hx + 90 * P, 0);
      bm.addColorStop(0, LIGHT_COL[cfg.lights] + '55'); bm.addColorStop(1, LIGHT_COL[cfg.lights] + '00');
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(hx, hy - 2 * P); ctx.lineTo(hx + 90 * P, hy - 10 * P); ctx.lineTo(hx + 90 * P, y); ctx.lineTo(hx, hy + 3 * P); ctx.closePath(); ctx.fill();
    }
    ctx.imageSmoothingEnabled = false;
    const wy = (22 - b.R) * K, Rpx = b.R * K;
    ctx.fillStyle = '#08090b';
    for (const w of b.wheels) { ctx.beginPath(); ctx.arc(ox + w * K * P, oy + wy * P + low, (b.R + 0.95) * K * P, Math.PI, 0); ctx.fill(); }
    const step = ((Math.round(ang / (Math.PI * 2) * 16) % 16) + 16) % 16;
    const ws = wheelSprite(cfg, Rpx, step), N = ws.width;
    for (const w of b.wheels) ctx.drawImage(ws, Math.round(ox + (w * K - N / 2) * P), Math.round(oy + (wy - N / 2) * P), N * P, N * P);
    ctx.drawImage(canvas, ox, oy + low, canvas.width * P, canvas.height * P);
    if (opt.fire) {
      const ex = ox, ey = oy + (19 * K - 1) * P + low;
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(ex, ey - 3 * P); ctx.lineTo(ex - (18 + Math.random() * 8) * P, ey); ctx.lineTo(ex, ey + 3 * P); ctx.fill();
      ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.moveTo(ex, ey - 1.5 * P); ctx.lineTo(ex - 9 * P, ey); ctx.lineTo(ex, ey + 1.5 * P); ctx.fill();
    }
    return b;
  }

  root.Cars = { BODIES, PAINTS, FINISHES, ROOFS, WHEELS, RIM_COLORS, SIZES, STICKERS, STICKER_COLORS, SPOILERS, HEIGHTS, TINTS, LIGHTS, NEONS,
    defaultCfg, randomCfg, spec, power, draw, K };
})(typeof window !== "undefined" ? window : globalThis);
