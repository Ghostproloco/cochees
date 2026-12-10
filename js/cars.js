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
      poly: [[0.5, 19], [0, 14.5], [1.5, 11], [8, 7.6], [15, 4.6], [23, 3.8], [29.5, 5.2], [35.5, 9.2], [46, 10.4], [50.5, 11.6], [52, 14], [51.5, 19]],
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

  // ---------- Rasterizado propio (bordes de píxel limpios) ----------
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const lite = (c, k) => mix(c, [255, 255, 255], k), dark = (c, k) => mix(c, [0, 0, 0], k);
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hueShift = (c, deg) => { // rotación de tono aproximada
    const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), k = 1 / 3, sq = Math.sqrt(k);
    return [
      c[0] * (cs + (1 - cs) * k) + c[1] * (k * (1 - cs) - sq * sn) + c[2] * (k * (1 - cs) + sq * sn),
      c[0] * (k * (1 - cs) + sq * sn) + c[1] * (cs + k * (1 - cs)) + c[2] * (k * (1 - cs) - sq * sn),
      c[0] * (k * (1 - cs) - sq * sn) + c[1] * (k * (1 - cs) + sq * sn) + c[2] * (cs + k * (1 - cs)),
    ].map(v => Math.max(0, Math.min(255, v)));
  };
  // Letras de 3×5 para el número y el patrocinador
  const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
    5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
    N: '101111111111101', I: '111010010010111', T: '111010010010010', R: '110101110101101', O: '111101101101111' };
  function glyph(str, gx, gy, x, y) {
    for (let i = 0; i < str.length; i++) {
      const f = FONT[str[i]], lx = x - gx - i * 4, ly = y - gy;
      if (f && lx >= 0 && lx < 3 && ly >= 0 && ly < 5 && f[ly * 3 + lx] === '1') return true;
    }
    return false;
  }

  const cache = new Map();
  function sprite(cfg) {
    const key = JSON.stringify(cfg);
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 60) cache.clear();
    const b = BODIES[cfg.body], Wd = Math.ceil(b.L) + 2, Ht = 23;
    const c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
    const g = c.getContext('2d'), img = g.createImageData(Wd, Ht), px = img.data;
    const base = hex(cfg.paint), sc = hex(cfg.stickerColor);
    const roofC = { igual: null, negro: [24, 26, 30], blanco: [240, 240, 240], carbono: null }[cfg.roof];
    const glassC = { clara: [96, 128, 158], tintada: [38, 52, 68], negra: [16, 19, 24] }[cfg.tint];
    const top = Math.min(...b.poly.map(p => p[1])), bot = 19, mid = Math.round(b.belt + (bot - b.belt) * 0.45);
    const inBody = (x, y) => inPoly(b.poly, x + 0.5, y + 0.5);
    const inWell = (x, y) => b.wheels.some(wx => { const dx = x + 0.5 - wx, dy = y + 0.5 - (22 - b.R); return dy < 2 && dx * dx + dy * dy < (b.R + 1) ** 2; });
    const set = (x, y, col) => { const i = (y * Wd + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255; };
    const front = b.L, rearW = b.wheels[0], frontW = b.wheels[1];
    function stickerAt(x, y) {
      switch (cfg.sticker) {
        case 'franjas': return (y === mid || y === mid + 1) || y === mid + 3 ? sc : null;
        case 'numero': {
          const cx = (b.doors[b.doors.length - 2] + b.doors[b.doors.length - 1]) / 2, cy = mid + 1.5;
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d < 4.3) return glyph(String(cfg.num), Math.round(cx) - 1, Math.round(cy) - 2, x, y) ? dark(base, 0.5) : sc;
          return null;
        }
        case 'llamas': {
          if (y < b.belt + 1) return null;
          const rel = (y - b.belt) / (bot - b.belt), len = 10 + 12 * Math.sin(rel * Math.PI) + (y % 2) * 4 + (y % 3) * 2;
          const dx = front - x;
          if (dx < len) return dx < len * 0.45 ? lite(sc, 0.45) : sc;
          return null;
        }
        case 'rayo': {
          if (x < 4 || x > front - 4) return null;
          const t = (x % 10) / 10, zig = t < 0.5 ? t * 2 : 2 - t * 2;
          return Math.abs(y - (mid - 1 + zig * 4)) < 1 ? sc : null;
        }
        case 'damero': return y >= bot - 4 && y < bot - 1 && ((x >> 1) + (y >> 1)) % 2 ? sc : null;
        case 'degradado': {
          const k = (y - b.belt) / (bot - b.belt);
          return k > 0.25 && BAYER[(y % 4) * 4 + (x % 4)] / 16 < (k - 0.25) * 1.6 ? sc : null;
        }
        case 'patro': return glyph('NITRO', rearW + 5, mid - 1, x, y) ? sc : null;
      }
      return null;
    }
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
      if (!inBody(x, y) || inWell(x, y)) continue;
      const edge = !inBody(x, y - 1) || !inBody(x - 1, y) || !inBody(x + 1, y) || (!inBody(x, y + 1) && y < 18);
      let col = base;
      if (y < b.belt && roofC) col = roofC;
      else if (y < b.belt && cfg.roof === 'carbono') col = (x + y) % 2 ? [28, 30, 34] : [44, 47, 53];
      else {
        if (cfg.finish === 'metal') col = mix(lite(base, 0.18), dark(base, 0.25), (y - top) / (bot - top));
        if (y === Math.round(b.belt) || y === Math.round(b.belt) + 1 && cfg.finish !== 'mate') {
          col = cfg.finish === 'perla' ? lite(hueShift(base, 50), 0.35) : lite(base, cfg.finish === 'mate' ? 0.08 : 0.32);
        }
        if (y >= bot - 2) col = dark(col, 0.3);
        if (cfg.finish === 'brillo' && (x + y * 2) % 26 < 2 && y > b.belt + 1 && y < bot - 2) col = lite(col, 0.22);
        if (cfg.finish === 'metal' && hash(x, y) < 0.09) col = lite(col, 0.3);
        if (cfg.finish === 'perla') col = mix(col, hueShift(base, 30), 0.25 * (x / Wd));
        const s = y >= b.belt ? stickerAt(x, y) : null;
        if (s) col = s;
      }
      if (b.doors.includes(x) && y > b.belt && y < bot - 2) col = dark(col, 0.35);
      if (edge) col = dark(col, 0.45);
      set(x, y, col);
    }
    // Lunas y pilares
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
      if (!inPoly(b.glass, x + 0.5, y + 0.5)) continue;
      let col = glassC;
      if ((x - y * 1.2) % 9 > 6.5) col = lite(col, 0.25);
      if (b.pillars.some(p => Math.abs(x + 0.5 - p) < 0.9)) col = [20, 22, 26];
      set(x, y, col);
    }
    // Manillas, faros, pilotos
    for (const d of b.doors.slice(-2, -1)) set(Math.round(d) + 2, Math.round(b.belt) + 2, [22, 24, 28]);
    const rect = (r, col) => { for (let y = Math.floor(r[1]); y < r[1] + r[3]; y++) for (let x = Math.floor(r[0]); x < r[0] + r[2]; x++) set(Math.min(Wd - 1, x), y, col); };
    rect(b.head, hex(LIGHT_COL[cfg.lights])); rect(b.tail, [255, 48, 72]);
    set(Math.floor(b.tail[0]), Math.floor(b.tail[1]), [255, 140, 150]);
    // Alerón
    const [dx, dy] = b.deck, wingC = cfg.roof === 'carbono' ? [36, 38, 43] : dark(base, 0.2), stand = [22, 24, 28];
    if (cfg.spoiler === 'pato') { for (let i = 0; i < 4; i++) set(Math.round(dx) + i, Math.round(dy) - 1, i === 0 ? dark(wingC, 0.3) : wingC); set(Math.round(dx), Math.round(dy) - 2, dark(wingC, 0.3)); }
    if (cfg.spoiler === 'gt') {
      for (let i = 0; i < 3; i++) set(Math.round(dx) + 4, Math.round(dy) - 1 - i, stand);
      for (let i = -1; i < 9; i++) { set(Math.round(dx) + i, Math.round(dy) - 4, wingC); set(Math.round(dx) + i, Math.round(dy) - 5, i < 8 ? lite(wingC, 0.2) : wingC); }
      set(Math.round(dx) - 1, Math.round(dy) - 6, dark(wingC, 0.4)); set(Math.round(dx) - 1, Math.round(dy) - 3, dark(wingC, 0.4));
    }
    if (cfg.spoiler === 'aro') {
      for (let i = 0; i < 2; i++) { set(Math.round(dx) + 1, Math.round(dy) - 1 - i, wingC); set(Math.round(dx) + 8, Math.round(dy) - 1 - i, wingC); }
      for (let i = 1; i < 9; i++) set(Math.round(dx) + i, Math.round(dy) - 3, i === 1 || i === 8 ? dark(wingC, 0.3) : lite(wingC, 0.15));
    }
    g.putImageData(img, 0, 0);
    const out = { canvas: c, b };
    cache.set(key, out);
    return out;
  }

  // Rueda: neumático + llanta según diseño. rot = paso de giro (0..23)
  function wheelSprite(cfg, R, step) {
    const key = cfg.wheel + cfg.rim + cfg.size + R + '|' + step;
    if (cache.has(key)) return cache.get(key);
    R *= 2; // la rueda se dibuja a doble resolución para que se vea el diseño de la llanta
    const N = Math.ceil(R * 2) + 1, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), px = img.data;
    const rimR = R - { 15: 3.4, 17: 2.6, 18: 1.9 }[cfg.size], rc = hex(cfg.rim), rot = step / 24 * Math.PI * 2, ctr = N / 2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - ctr, dy = y + 0.5 - ctr, d = Math.hypot(dx, dy);
      if (d > R) continue;
      let col;
      if (d > rimR) col = d > R - 1.2 ? [34, 35, 40] : (d < rimR + 0.8 ? [10, 10, 12] : [20, 21, 25]);
      else {
        const a = Math.atan2(dy, dx) - rot, gap = [42, 44, 50];
        const spoke = (n, w, twist) => { const t = ((a + d * (twist || 0)) * n / (Math.PI * 2)) % 1; const f = t < 0 ? t + 1 : t; return Math.min(f, 1 - f) < w; };
        const lip = d > rimR - 1, hub = d < 1.8;
        switch (cfg.wheel) {
          case 'r5': col = lip || hub || spoke(5, 0.16) ? rc : gap; break;
          case 'malla': col = lip || hub || spoke(10, 0.14) ? rc : gap; break;
          case 'disco': col = Math.abs(d - rimR * 0.55) < 0.6 ? dark(rc, 0.3) : (d < 1.4 ? lite(rc, 0.4) : rc); break;
          case 'dish': col = d > rimR * 0.62 ? lite(rc, 0.35) : (hub || spoke(6, 0.15) ? rc : gap); break;
          case 'turbina': col = lip || hub || spoke(6, 0.18, 0.55) ? rc : gap; break;
          case 'acero': col = d < 2.4 ? lite(rc, 0.45) : (Math.abs(d - rimR * 0.62) < 0.9 && spoke(6, 0.13) ? gap : dark(rc, 0.12)); break;
        }
        col = mix(col, dx + dy < 0 ? [255, 255, 255] : [0, 0, 0], Math.min(0.2, Math.abs(dx + dy) / (R * 6)));
      }
      const i = (y * N + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    cache.set(key, c);
    return c;
  }

  // Dibuja el coche: x = parachoques delantero, y = suelo, P = tamaño del píxel, ang = giro de ruedas (rad)
  function draw(ctx, cfg, x, y, P, ang, opt) {
    opt = opt || {};
    const { canvas, b } = sprite(cfg);
    const ox = Math.round(x - b.L * P), oy = Math.round(y - 22 * P), low = cfg.height * P * 0.5 + (opt.shake || 0);
    if (cfg.neon !== 'no') {
      const nc = NEON_COL[cfg.neon], gl = ctx.createRadialGradient(ox + b.L * P / 2, y, 2, ox + b.L * P / 2, y, b.L * P * 0.55);
      gl.addColorStop(0, nc + 'cc'); gl.addColorStop(1, nc + '00');
      ctx.fillStyle = gl; ctx.fillRect(ox - 10, y - 6 * P, b.L * P + 20, 9 * P);
    }
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(ox + 2 * P, y - P, (b.L - 3) * P, 2 * P);
    if (opt.beam) {
      const hx = ox + b.L * P, hy = oy + (b.head[1] + 1) * P + low, bm = ctx.createLinearGradient(hx, 0, hx + 36 * P, 0);
      bm.addColorStop(0, LIGHT_COL[cfg.lights] + '55'); bm.addColorStop(1, LIGHT_COL[cfg.lights] + '00');
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(hx, hy - P); ctx.lineTo(hx + 36 * P, hy - 4 * P); ctx.lineTo(hx + 36 * P, y); ctx.lineTo(hx, hy + P); ctx.closePath(); ctx.fill();
    }
    ctx.imageSmoothingEnabled = false;
    // hueco del paso de rueda (se mueve con la carrocería), rueda, y la carrocería encima
    ctx.fillStyle = '#0b0c0f';
    const wy = 22 - b.R;
    for (const wx of b.wheels) { ctx.beginPath(); ctx.arc(ox + wx * P, oy + wy * P + low, (b.R + 1) * P, Math.PI, 0); ctx.fill(); }
    const step = ((Math.round(ang / (Math.PI * 2) * 24) % 24) + 24) % 24;
    const ws = wheelSprite(cfg, b.R, step), N = ws.width;
    for (const wx of b.wheels) ctx.drawImage(ws, Math.round(ox + (wx - N / 4) * P), Math.round(oy + (wy - N / 4) * P), N * P / 2, N * P / 2);
    ctx.drawImage(canvas, ox, Math.round(oy + low), canvas.width * P, canvas.height * P);
    if (opt.fire) {
      const ex = ox, ey = oy + 18 * P + low;
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(ex, ey - 1.5 * P); ctx.lineTo(ex - (7 + Math.random() * 3) * P, ey); ctx.lineTo(ex, ey + 1.5 * P); ctx.fill();
      ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.moveTo(ex, ey - 0.7 * P); ctx.lineTo(ex - 3.5 * P, ey); ctx.lineTo(ex, ey + 0.7 * P); ctx.fill();
    }
    return b;
  }

  root.Cars = { BODIES, PAINTS, FINISHES, ROOFS, WHEELS, RIM_COLORS, SIZES, STICKERS, STICKER_COLORS, SPOILERS, HEIGHTS, TINTS, LIGHTS, NEONS,
    defaultCfg, randomCfg, spec, power, draw };
})(typeof window !== "undefined" ? window : globalThis);
