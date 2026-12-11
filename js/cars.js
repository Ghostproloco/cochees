// Coches: marcas inventadas, carrocerías, aspecto, mejoras y dibujo detallado.
// Las marcas y modelos son ficticios: recuerdan estilos de coche reales pero no usan sus nombres ni logos.
(function (root) {
  'use strict';
  // ---------- Marcas ----------
  const BRANDS = {
    kaido:  { name: 'Kaido',  from: 'Japón',    color: '#e63946', logo: 'circle',  letter: 'K' },
    raijin: { name: 'Raijin', from: 'Japón',    color: '#ffc53d', logo: 'bolt',    letter: 'R' },
    hikari: { name: 'Hikari', from: 'Japón',    color: '#2fd6ff', logo: 'diamond', letter: 'H' },
    tora:   { name: 'Tora',   from: 'Japón',    color: '#3d8bff', logo: 'star',    letter: 'T' },
    falke:  { name: 'Falke',  from: 'Alemania', color: '#4f9dff', logo: 'wing',    letter: 'F' },
    lince:  { name: 'Lince',  from: 'Alemania', color: '#9be15d', logo: 'circle',  letter: 'L' },
    gecko:  { name: 'Gecko',  from: 'Alemania', color: '#ffb02e', logo: 'shield',  letter: 'G' },
    toro:   { name: 'Toro',   from: 'EE. UU.',  color: '#ff5a3c', logo: 'horns',   letter: 'T' },
    bravo:  { name: 'Bravo',  from: 'EE. UU.',  color: '#ffd23f', logo: 'cross',   letter: 'B' },
    stella: { name: 'Stella', from: 'Italia',   color: '#ff2d55', logo: 'shield',  letter: 'S' },
    nordik: { name: 'Nordik', from: 'Suecia',   color: '#8fb8ff', logo: 'crown',   letter: 'N' },
  };
  const META = root.CARMETA || {}; // generado por tools/sprites.py
  const BASE = { mass: 1300, peakTorque: 420, maxBoost: 1.4, boostGain: 0.45, mu: 1.5, cdA: 0.64 };
  // snd: tipo de motor para el sonido. feat: detalles de carrocería.
  const BODIES = {
    lince: { brand: 'lince', name: 'GT 16V', desc: 'Compacto ligero de los 80', price: 6000, snd: 'i4',
      L: 46, stats: { mass: 980, peakTorque: 200, maxBoost: 0.9, mu: 1.45 } },
    hachi: { brand: 'kaido', name: 'Hachi 86', desc: 'Coupé ligero de faros escamoteables', price: 7500, snd: 'i4hi',
      L: 52, stats: { mass: 950, peakTorque: 240, maxBoost: 0, mu: 1.45 } },
    nordik: { brand: 'nordik', name: '240 Turbo', desc: 'Familiar cuadrado, indestructible', price: 8000, snd: 'i4',
      L: 60, stats: { mass: 1350, peakTorque: 275, maxBoost: 0.9, mu: 1.45 } },
    falke30: { brand: 'falke', name: '30 Sport', desc: 'Sedán europeo de los 80, atmosférico', price: 9500, snd: 'i4hi',
      L: 54, stats: { mass: 1200, peakTorque: 355, maxBoost: 0, mu: 1.5 } },
    r32: { brand: 'lince', name: 'R6', desc: 'Compacto con motor de 6 cilindros en V', price: 14000, snd: 'v6',
      L: 48, stats: { mass: 1300, peakTorque: 380, maxBoost: 0, mu: 1.75 } },
    kaze: { brand: 'kaido', name: 'Kaze S', desc: 'Coupé turbo de tracción trasera', price: 16000, snd: 'i4',
      L: 56, stats: { mass: 1250, peakTorque: 320, maxBoost: 1.1, mu: 1.5 } },
    bravo: { brand: 'bravo', name: 'SS 69', desc: 'Muscle car clásico, V8 de bloque grande', price: 24000, snd: 'v8',
      L: 60, stats: { mass: 1500, peakTorque: 680, maxBoost: 0, mu: 1.35 } },
    falkem: { brand: 'falke', name: 'M6 Coupé', desc: 'Coupé deportivo de 6 en línea', price: 26000, snd: 'i6',
      L: 58, stats: { mass: 1500, peakTorque: 580, maxBoost: 0, mu: 1.55 } },
    toro69: { brand: 'toro', name: '69 Fastback', desc: 'Muscle car V8 de los 60', price: 28000, snd: 'v8',
      L: 62, stats: { mass: 1520, peakTorque: 775, maxBoost: 0, mu: 1.35 } },
    sti: { brand: 'tora', name: 'RS 22', desc: 'Coupé de rally, bóxer turbo y tracción total', price: 30000, snd: 'flat4',
      L: 54, stats: { mass: 1300, peakTorque: 355, maxBoost: 1.3, mu: 1.75 } },
    r7: { brand: 'hikari', name: 'R7', desc: 'Deportivo de motor rotativo', price: 32000, snd: 'rotary',
      L: 55, stats: { mass: 1280, peakTorque: 415, maxBoost: 1.2, mu: 1.55 } },
    evo: { brand: 'tora', name: 'Rally IX', desc: 'Sedán de rally, tracción total', price: 34000, snd: 'i4',
      L: 56, stats: { mass: 1350, peakTorque: 385, maxBoost: 1.5, mu: 1.75 } },
    gecko: { brand: 'gecko', name: '73 RS', desc: 'Clásico de motor trasero, bóxer de 6', price: 40000, snd: 'flat6',
      L: 52, stats: { mass: 1180, peakTorque: 555, maxBoost: 0, mu: 1.7 } },
    nx: { brand: 'hikari', name: 'NX', desc: 'Superdeportivo japonés de motor central', price: 45000, snd: 'v6',
      L: 56, stats: { mass: 1370, peakTorque: 715, maxBoost: 0, mu: 1.65 } },
    oni: { brand: 'kaido', name: 'Oni GT-X', desc: 'Coupé japonés de los 90, 6 en línea biturbo', price: 48000, snd: 'i6',
      L: 58, stats: { mass: 1380, peakTorque: 500, maxBoost: 1.4, mu: 1.7 } },
    raijin: { brand: 'raijin', name: 'RZ', desc: 'Gran turismo turbo de curvas suaves', price: 55000, snd: 'i6',
      L: 58, stats: { mass: 1420, peakTorque: 495, maxBoost: 1.6, mu: 1.8 } },
    demonio: { brand: 'toro', name: 'Demonio', desc: 'Muscle car moderno, V8 con compresor', price: 85000, snd: 'v8sc',
      L: 64, stats: { mass: 1750, peakTorque: 750, maxBoost: 0.8, spool: 0.06, boostStart: 1200, mu: 1.85 } },
    geckot: { brand: 'gecko', name: 'Turbo S', desc: 'Motor trasero biturbo, aletas anchas', price: 90000, snd: 'flat6',
      L: 53, stats: { mass: 1450, peakTorque: 635, maxBoost: 1.4, mu: 1.85 } },
    tauro: { brand: 'stella', name: 'Tauro V12', desc: 'Superdeportivo en cuña, V12', price: 140000, snd: 'v12',
      L: 60, stats: { mass: 1400, peakTorque: 925, maxBoost: 0, mu: 1.95 } },
    furia: { brand: 'stella', name: 'Furia 40', desc: 'Leyenda biturbo de motor central', price: 160000, snd: 'v8',
      L: 58, stats: { mass: 1100, peakTorque: 565, maxBoost: 1.3, mu: 2.0 } },
  };
  for (const k in BODIES) BODIES[k].id = k;
  const fullName = id => BRANDS[BODIES[id].brand].name + ' ' + BODIES[id].name;

  // ---------- Opciones del taller ----------
  const PAINTS = ['#e63946', '#ff7a2f', '#ffc53d', '#9be15d', '#1fbf75', '#1fb5c9', '#3d8bff', '#2a3fbf',
    '#8f4dff', '#ff5fa8', '#f4f4f4', '#b8bfc8', '#5b636e', '#1b1e23', '#7a1f2b', '#3b5d3a'];
  const FINISHES = { brillo: 'Brillo', mate: 'Mate', metal: 'Metal', perla: 'Perla' };
  const WHEELS = { r5: '5 radios', malla: 'Malla', disco: 'Disco', dish: 'Deep dish', turbina: 'Turbina', acero: 'Acero' };
  const RIM_COLORS = ['#c9ced6', '#eef1f4', '#2b2e33', '#d4a93a', '#b86b3a', '#e63946', '#3d8bff', '#1fbf75'];
  const SIZES = { 15: '15"', 17: '17"', 18: '18"' };
  const STICKERS = { none: 'Ninguna', franjas: 'Franjas', numero: 'Número', llamas: 'Llamas', rayo: 'Rayo', damero: 'Damero', degradado: 'Degradado', patro: 'Patrocinio' };
  const STICKER_COLORS = ['#f4f4f4', '#1b1e23', '#ffc53d', '#e63946', '#3d8bff', '#1fbf75', '#ff5fa8', '#ff7a2f'];
  const HEIGHTS = { 0: 'Serie', 1: 'Bajo', 2: 'Muy bajo' };
  const LIGHTS = { blanco: 'Blancos', ambar: 'Ámbar', azul: 'Azules' };
  const NEONS = { no: 'No', azul: 'Azul', rosa: 'Rosa', verde: 'Verde' };
  const NEON_COL = { azul: '#2fd6ff', rosa: '#ff4fd8', verde: '#4dff9a' };
  const LIGHT_COL = { blanco: '#fff6d8', ambar: '#ffc46b', azul: '#bfe6ff' };

  function defaultCfg(body) {
    const b = BODIES[body] || BODIES.lince;
    return { body: b.id, paint: (META[b.id] && META[b.id].color) || '#ff7a2f', finish: 'brillo', wheel: 'r5', rim: '#c9ced6', size: 17,
      sticker: 'none', stickerColor: '#f4f4f4', num: 7, height: 0, lights: 'blanco', neon: 'no' };
  }
  function randomCfg(body) {
    const keys = Object.keys(BODIES), pick = a => a[Math.random() * a.length | 0];
    const c = defaultCfg(body || pick(keys));
    c.paint = pick(PAINTS); c.finish = pick(Object.keys(FINISHES)); c.wheel = pick(Object.keys(WHEELS)); c.rim = pick(RIM_COLORS);
    c.sticker = Math.random() < 0.5 ? 'none' : pick(Object.keys(STICKERS)); c.stickerColor = pick(STICKER_COLORS);
    c.height = Math.random() * 3 | 0; c.num = Math.random() * 10 | 0;
    return c;
  }

  // ---------- Mejoras de rendimiento ----------
  const UPGRADES = {
    motor:  { name: 'Motor',      max: 5, desc: '+7 % de par por nivel' },
    turbo:  { name: 'Turbo',      max: 5, desc: '+0,15 bar por nivel (instala un turbo si no tiene)' },
    caja:   { name: 'Caja',       max: 3, desc: 'Cambios un 12 % más rápidos por nivel' },
    gomas:  { name: 'Neumáticos', max: 4, desc: 'Más agarre en la salida' },
    peso:   { name: 'Peso',       max: 4, desc: '−3,5 % de peso por nivel' },
    nitro:  { name: 'Nitro',      max: 3, desc: 'Botella de nitro: +25 / 35 / 45 % de potencia' },
  };
  const upPrice = (id, key, lvl) => Math.round((BODIES[id].price * 0.07 + 400) * (lvl + 1) * (key === 'nitro' ? 1.4 : 1) / 50) * 50;
  // Especificaciones físicas de un coche con sus mejoras
  function spec(id, up) {
    up = up || {};
    const b = BODIES[id];
    const s = Object.assign({}, root.Phys ? root.Phys.CAR : {}, BASE, b.stats);
    s.name = fullName(id);
    s.peakTorque *= 1 + 0.07 * (up.motor || 0);
    if (up.turbo) { if (!s.maxBoost) { s.maxBoost = 0.35; s.boostStart = 3000; } s.maxBoost += 0.15 * up.turbo; }
    s.shiftK = 1 - 0.12 * (up.caja || 0);
    s.mu += 0.07 * (up.gomas || 0);
    s.mass *= 1 - 0.035 * (up.peso || 0);
    s.nitroPower = [0, 0.25, 0.35, 0.45][up.nitro || 0];
    return s;
  }
  function power(id, up) { // CV aproximados
    const s = spec(id, up); let best = 0;
    for (let r = 2000; r <= 7600; r += 100) best = Math.max(best, s.peakTorque * root.Phys.torqueAt(r) * (1 + s.boostGain * s.maxBoost) * r / 7022);
    return Math.round(best * 0.72);
  }
  const estCache = new Map();
  function estimate(id, up) { // tiempo en el 1/4 de milla con cambios perfectos
    const key = id + JSON.stringify(up || {});
    if (estCache.has(key)) return estCache.get(key);
    const P = root.Phys, s = P.makeRacer(spec(id, up), 1); s.launched = true; s.throttle = true;
    while (!s.finished && s.t < 30) { if (s.shifting <= 0 && s.rpm >= 7300 && s.gear < 6) P.shiftUp(s); if (s.gear >= 3) P.nitro(s); P.step(s, 1 / 120); }
    estCache.set(key, s.finishT);
    return s.finishT;
  }

  // ---------- Logos de las marcas ----------
  function logo(ctx, brand, x, y, r) {
    const B = BRANDS[brand]; ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#10151c'; ctx.strokeStyle = B.color; ctx.lineWidth = Math.max(1, r * 0.16);
    const shape = () => {
      ctx.beginPath();
      switch (B.logo) {
        case 'shield': ctx.moveTo(-r * 0.8, -r * 0.85); ctx.lineTo(r * 0.8, -r * 0.85); ctx.lineTo(r * 0.8, 0); ctx.quadraticCurveTo(r * 0.7, r * 0.7, 0, r); ctx.quadraticCurveTo(-r * 0.7, r * 0.7, -r * 0.8, 0); ctx.closePath(); break;
        case 'diamond': ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); break;
        case 'wing': ctx.ellipse(0, 0, r, r * 0.62, 0, 0, 7); break;
        case 'crown': ctx.rect(-r * 0.85, -r * 0.7, r * 1.7, r * 1.4); break;
        default: ctx.arc(0, 0, r, 0, 7);
      }
    };
    shape(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = B.color;
    if (B.logo === 'bolt') { ctx.beginPath(); ctx.moveTo(r * 0.15, -r * 0.7); ctx.lineTo(-r * 0.4, r * 0.1); ctx.lineTo(0, r * 0.1); ctx.lineTo(-r * 0.15, r * 0.7); ctx.lineTo(r * 0.4, -r * 0.1); ctx.lineTo(0, -r * 0.1); ctx.closePath(); ctx.fill(); }
    else if (B.logo === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.3 : r * 0.7; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
    else if (B.logo === 'horns') { ctx.lineWidth = r * 0.2; ctx.strokeStyle = B.color; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.5); ctx.quadraticCurveTo(-r * 0.5, r * 0.25, 0, r * 0.3); ctx.quadraticCurveTo(r * 0.5, r * 0.25, r * 0.6, -r * 0.5); ctx.stroke(); }
    else if (B.logo === 'cross') { ctx.fillRect(-r * 0.6, -r * 0.14, r * 1.2, r * 0.28); ctx.fillRect(-r * 0.14, -r * 0.6, r * 0.28, r * 1.2); }
    else if (B.logo === 'crown') { ctx.beginPath(); ctx.moveTo(-r * 0.55, r * 0.35); ctx.lineTo(-r * 0.55, -r * 0.35); ctx.lineTo(-r * 0.25, 0); ctx.lineTo(0, -r * 0.45); ctx.lineTo(r * 0.25, 0); ctx.lineTo(r * 0.55, -r * 0.35); ctx.lineTo(r * 0.55, r * 0.35); ctx.closePath(); ctx.fill(); }
    else { ctx.font = `italic 900 ${Math.round(r * 1.2)}px "Saira Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(B.letter, 0, r * 0.06); }
    ctx.restore();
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
  function crisp(c) { // bordes de píxel limpios: sin semitransparencias
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] < 110 ? 0 : 255;
    g.putImageData(d, 0, 0);
  }
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ---------- Sprites a partir de imágenes ----------
  // assets/cars/<id>.png es el coche tal cual; <id>_p.png es la chapa en gris (para recolorear) con su máscara.
  // CARMETA (js/carmeta.js) trae el tamaño de cada imagen y dónde están los pasos de rueda.
  const IMG = {};
  let loaded = 0, total = 0;
  const cache = new Map();
  function loadImages(base) {
    for (const id in BODIES) {
      if (!META[id]) continue;
      const o = IMG[id] = { base: new Image(), paint: new Image(), ok: 0 };
      for (const k of ['base', 'paint']) {
        total++;
        o[k].onload = () => { o.ok++; loaded++; cache.clear(); };
        o[k].src = (base || 'assets/cars/') + id + (k === 'paint' ? '_p' : '') + '.png';
      }
    }
  }
  // Geometría del coche en unidades del juego a partir de la imagen
  for (const id in BODIES) {
    const b = BODIES[id], M = META[id]; if (!M) continue;
    const s = b.L * K / M.w, rr = (M.wheels[0][1] + M.wheels[1][1]) / 2;
    b.img = { s, w: M.w, h: M.h, r: rr };
    b.wheels = M.wheels.map(w => w[0] * s / K);
    b.R = rr * s / K;
    b.color = M.color;
  }
  const ready = id => IMG[id] && IMG[id].ok === 2;

  function drawSticker(g, cfg, b, o) {
    const { belt, bot, front, sc } = o, mid = belt + (bot - belt) * 0.45;
    g.fillStyle = sc; g.strokeStyle = sc;
    switch (cfg.sticker) {
      case 'franjas':
        g.fillRect(0, mid - 3, front, 5); g.fillRect(0, mid + 4, front, 2); break;
      case 'numero': {
        const cx = (b.wheels[0] + b.wheels[1]) / 2 * K + 4, cy = mid + 1;
        g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
        g.fillStyle = rgb(dark(o.base, 0.6)); g.font = 'italic 900 14px "Saira Condensed", "Arial Narrow", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cfg.num), cx, cy + 1); break;
      }
      case 'llamas': {
        const draw = (col, k) => {
          g.fillStyle = col; g.beginPath(); g.moveTo(front, belt + 2);
          const n = 5, h = bot - belt - 4;
          for (let i = 0; i <= n; i++) {
            const y = belt + 2 + h * i / n, len = (34 + 26 * Math.sin(i / n * Math.PI) + (i % 2) * 12) * k;
            g.quadraticCurveTo(front - len * 0.6, y - h / n * 0.8, front - len, y);
            g.quadraticCurveTo(front - len * 0.5, y + h / n * 0.2, front - len * 0.3 - 6, y + h / n * 0.5);
          }
          g.lineTo(front, bot - 2); g.closePath(); g.fill();
        };
        draw(sc, 1); draw(rgb(lite(hex(sc), 0.5)), 0.5); break;
      }
      case 'rayo': {
        const y0 = mid - 3;
        const pts = [[8, y0], [front * 0.3, y0 - 2], [front * 0.28, y0 + 3], [front * 0.6, y0 + 1], [front * 0.58, y0 + 6], [front - 8, y0 + 3],
          [front * 0.56, y0 + 9], [front * 0.58, y0 + 4], [front * 0.26, y0 + 7], [front * 0.28, y0 + 2]];
        g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); break;
      }
      case 'damero':
        for (let x = 0; x < front; x += 4) for (let r = 0; r < 2; r++) if (((x / 4) + r) % 2) g.fillRect(x, bot - 9 + r * 4, 4, 4);
        break;
      case 'degradado': {
        const gr = g.createLinearGradient(0, mid - 4, 0, bot);
        gr.addColorStop(0, rgb(hex(sc), 0)); gr.addColorStop(0.6, rgb(hex(sc), 0.85)); gr.addColorStop(1, rgb(hex(sc), 1));
        g.fillStyle = gr; g.fillRect(0, mid - 4, front, bot + 20); break;
      }
      case 'patro':
        g.font = 'italic 900 12px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('NITRO', b.wheels[0] * K + 14, mid);
        g.fillRect(b.wheels[0] * K + 14, mid + 6, 32, 1.5); break;
    }
  }

  // Coche pintado a la resolución de la imagen (≈400 px de largo)
  function sprite(cfg) {
    const b = BODIES[cfg.body];
    if (!ready(b.id)) return null;
    const key = [b.id, cfg.paint, cfg.finish, cfg.sticker, cfg.stickerColor, cfg.num].join('|');
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 80) cache.clear();
    const I = IMG[b.id], { w, h, s, r } = b.img, base = hex(cfg.paint);
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // capa de color (pintura + vinilos), dibujada en px de juego y escalada a px de imagen
    const col = mk(), cg = col.getContext('2d');
    if (cfg.finish === 'perla') {
      const pg = cg.createLinearGradient(0, 0, w, h);
      pg.addColorStop(0, rgb(hueShift(base, -30))); pg.addColorStop(0.5, rgb(base)); pg.addColorStop(1, rgb(hueShift(base, 35)));
      cg.fillStyle = pg;
    } else cg.fillStyle = cfg.paint;
    cg.fillRect(0, 0, w, h);
    if (cfg.sticker !== 'none') {
      cg.save(); cg.scale(1 / s, 1 / s);
      drawSticker(cg, cfg, b, { belt: (h - 2.25 * r) * s, bot: (h - 0.8 * r) * s, front: w * s, sc: cfg.stickerColor, base });
      cg.restore();
    }
    // chapa: gris de la imagen + color en modo superposición
    const pc = mk(), pg2 = pc.getContext('2d');
    pg2.drawImage(I.paint, 0, 0);
    if (cfg.finish === 'mate') { pg2.globalCompositeOperation = 'source-atop'; pg2.fillStyle = 'rgba(128,128,128,.5)'; pg2.fillRect(0, 0, w, h); }
    pg2.globalCompositeOperation = 'overlay'; pg2.drawImage(col, 0, 0);
    pg2.globalCompositeOperation = 'destination-in'; pg2.drawImage(I.paint, 0, 0);
    if (cfg.finish === 'metal' || cfg.finish === 'perla') {
      pg2.globalCompositeOperation = 'source-atop';
      const R = rnd(7 + w);
      for (let i = 0; i < w * h / 30; i++) { pg2.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.18})`; pg2.fillRect(R() * w | 0, R() * h | 0, 1, 1); }
    }
    const c = mk(), g = c.getContext('2d');
    g.drawImage(I.base, 0, 0); g.drawImage(pc, 0, 0);
    const out = { canvas: c, b };
    cache.set(key, out);
    return out;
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
    const b = BODIES[cfg.body], sp = sprite(cfg);
    const L = b.L * K * P, ox = Math.round(x - L);
    const sc = b.img.s * P, bh = b.img.h * sc;
    const lift = Math.round((2 - (cfg.height | 0)) * 0.9 * P) + (opt.shake || 0);
    const oy = y - bh - lift;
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
      const hx = ox + L, hy = y - b.img.r * 2.1 * sc - lift, bm = ctx.createLinearGradient(hx, 0, hx + 90 * P, 0);
      bm.addColorStop(0, LIGHT_COL[cfg.lights || 'blanco'] + '55'); bm.addColorStop(1, LIGHT_COL[cfg.lights || 'blanco'] + '00');
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(hx, hy - 2 * P); ctx.lineTo(hx + 90 * P, hy - 10 * P); ctx.lineTo(hx + 90 * P, y); ctx.lineTo(hx, hy + 3 * P); ctx.closePath(); ctx.fill();
    }
    const Rpx = b.R * K, wy = y - Rpx * P;
    const pitch = opt.pitch || 0, px0 = ox + b.wheels[0] * K * P, py0 = wy;
    // carrocería (gira un poco sobre la rueda trasera al acelerar)
    ctx.save();
    if (pitch) { ctx.translate(px0, py0); ctx.rotate(-pitch); ctx.translate(-px0, -py0); }
    if (sp) {
      const dev = Math.abs(ctx.getTransform().a) * sc; // px de pantalla por px de imagen
      ctx.imageSmoothingEnabled = dev < 1.15; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sp.canvas, ox, oy, sp.canvas.width * sc, bh);
    } else { // aún cargando: silueta
      ctx.fillStyle = '#20262e'; G_rr(ctx, ox, y - L * 0.28, L, L * 0.24, 6 * P);
    }
    ctx.restore();
    // ruedas encima de los pasos de rueda (negros en la imagen)
    ctx.imageSmoothingEnabled = false;
    const step = ((Math.round(ang / (Math.PI * 2) * 16) % 16) + 16) % 16;
    const ws = wheelSprite(cfg, Rpx, step), N = ws.width;
    for (const w of b.wheels) ctx.drawImage(ws, Math.round(ox + (w * K - N / 2) * P), Math.round(wy - N / 2 * P), N * P, N * P);
    const ex = ox + 2 * P, ey = y - Rpx * 0.9 * P - lift;
    if (opt.nos) { // llama azul del nitro
      const l = (26 + Math.random() * 14) * P;
      const ng = ctx.createLinearGradient(ex, 0, ex - l, 0); ng.addColorStop(0, '#e8fbff'); ng.addColorStop(0.3, '#4fc8ff'); ng.addColorStop(1, 'rgba(60,120,255,0)');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(ex, ey - 3.5 * P); ctx.lineTo(ex - l, ey); ctx.lineTo(ex, ey + 3.5 * P); ctx.fill();
    }
    if (opt.fire) {
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(ex, ey - 3 * P); ctx.lineTo(ex - (18 + Math.random() * 8) * P, ey); ctx.lineTo(ex, ey + 3 * P); ctx.fill();
      ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.moveTo(ex, ey - 1.5 * P); ctx.lineTo(ex - 9 * P, ey); ctx.lineTo(ex, ey + 1.5 * P); ctx.fill();
    }
    return b;
  }
  function G_rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

  root.Cars = { BRANDS, BODIES, PAINTS, FINISHES, WHEELS, RIM_COLORS, SIZES, STICKERS, STICKER_COLORS, HEIGHTS, LIGHTS, NEONS,
    UPGRADES, upPrice, defaultCfg, randomCfg, spec, power, estimate, fullName, logo, draw, K, loadImages, ready, progress: () => total ? loaded / total : 1, clear: () => cache.clear() };
})(typeof window !== "undefined" ? window : globalThis);
