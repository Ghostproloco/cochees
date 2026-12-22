// Escenarios: cielo, capas con paralaje, suelo y elementos junto a la pista.
(function (root) {
  'use strict';
  let seed = 1; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function layer(w, h, s, draw) { seed = s; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  const tri = (g, x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - h); g.lineTo(x + w, y); g.fill(); };

  function skyline(g, w, h, body, win, neon) {
    for (let x = 0; x < w;) {
      const bw = 14 + rand() * 28, bh = 18 + rand() * (neon ? 70 : 48);
      g.fillStyle = body; g.fillRect(x, h - bh, bw, bh);
      if (neon && rand() < 0.5) { g.fillStyle = rand() < 0.5 ? '#ff4fd8' : '#2fd6ff'; g.fillRect(x, h - bh, bw, 1.5); }
      g.fillStyle = win;
      for (let wy = h - bh + 4; wy < h - 3; wy += 5) for (let wx = x + 3; wx < x + bw - 3; wx += 4) if (rand() < 0.3) g.fillRect(wx, wy, 1.5, 2);
      x += bw + rand() * 5;
    }
  }
  // Fachadas de calle: portales, escaparates, toldos, balcones, rótulos y grafitis
  function shops(g, w, h, walls, night) {
    const signs = ['#ff4fd8', '#2fd6ff', '#ffe14f', '#4dff9a', '#ff5a3c'];
    for (let x = 0; x < w;) {
      const bw = 70 + rand() * 70, bh = 80 + rand() * 50, wall = walls[rand() * walls.length | 0];
      g.fillStyle = wall; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = h - bh + 3; yy < h; yy += 4) g.fillRect(x, yy, bw, 1); // ladrillo/juntas
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, h - bh, bw, 3);
      // ventanas de pisos
      for (let wy = h - bh + 10; wy < h - 46; wy += 22) for (let wx = x + 8; wx < x + bw - 16; wx += 20) {
        const lit = rand() < (night ? 0.45 : 0.25);
        g.fillStyle = lit ? (rand() < 0.5 ? '#ffd890' : '#ffe9b8') : '#1a2030'; g.fillRect(wx, wy, 10, 13);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx, wy + 6, 10, 1); g.fillRect(wx + 4, wy, 1, 13);
        if (rand() < 0.3) { g.fillStyle = '#20242c'; g.fillRect(wx - 2, wy + 13, 14, 2); for (let k = 0; k < 14; k += 3) g.fillRect(wx - 2 + k, wy + 9, 1, 4); } // balcón
      }
      // planta baja: escaparate o portal
      const sh = 40;
      if (rand() < 0.65) {
        g.fillStyle = night ? 'rgba(255,220,160,.75)' : 'rgba(150,190,220,.55)'; g.fillRect(x + 6, h - sh + 10, bw - 12, sh - 10);
        g.fillStyle = 'rgba(0,0,0,.4)'; for (let k = x + 6; k < x + bw - 6; k += 18) g.fillRect(k, h - sh + 10, 2, sh - 10);
        const aw = signs[rand() * signs.length | 0]; // toldo
        for (let k = 0; k < bw - 8; k += 8) { g.fillStyle = (k / 8) % 2 ? aw : '#eeeeee'; g.fillRect(x + 4 + k, h - sh + 2, 8, 8); }
        if (night) { g.fillStyle = aw; g.fillRect(x + bw * 0.25, h - sh - 12, bw * 0.5, 6); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + bw * 0.25 + 2, h - sh - 10, bw * 0.5 - 4, 2); }
      } else {
        g.fillStyle = '#2a1f1a'; g.fillRect(x + bw / 2 - 10, h - 34, 20, 34); g.fillStyle = 'rgba(255,220,150,.5)'; g.fillRect(x + bw / 2 - 7, h - 31, 14, 8);
        if (rand() < 0.6) { // grafiti: letras gordas con contorno
          const c1 = signs[rand() * signs.length | 0], gx = x + 4, gy = h - 30, n = 3 + (rand() * 3 | 0);
          for (let k = 0; k < n; k++) {
            const lx = gx + k * 9, lh = 12 + rand() * 5;
            g.fillStyle = '#111'; g.fillRect(lx - 1, gy - 1 + (k % 2), 9, lh + 2);
            g.fillStyle = c1; g.fillRect(lx, gy + (k % 2), 7, lh);
            g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(lx + 1, gy + 1 + (k % 2), 2, lh - 4);
          }
        }
      }
      x += bw + (rand() < 0.3 ? 6 + rand() * 10 : 0);
    }
  }
  // Escenarios hechos en 3D con Blender (tools/blender/mapas.py y pista.py). Las capas dibujadas aquí solo se ven mientras cargan las imágenes.
  const SCENES = {
    ciudad: {
      name: 'Ciudad (lluvia)', street: true, wet: true, rain: 1, flash: true, sky: ['#05070d', '#0d111c', '#1c1a26', '#3a2a2a'],
      band: ['#1c1f27', '#14161c'], asphalt: '#16181d', lane: '#191b21', barrier: ['#6f7682', '#3a3f48'], pole: 'street', glow: 'rgba(255,200,140,', midPar: 0.7,
      far: () => layer(800, 150, 41, (g, w, h) => skyline(g, w, h, '#10131c', 'rgba(255,220,160,.45)', false)),
      mid: () => layer(1100, 130, 43, (g, w, h) => shops(g, w, h, ['#3b2f2a', '#2b3240', '#40342c', '#2c2a36'], true)),
    },
    puerto: {
      name: 'Puerto (atardecer)', street: true, wet: true, rain: 0, sky: ['#0b1433', '#26345f', '#c9604a', '#ffa45a'],
      band: ['#3a2f38', '#2a2630'], asphalt: '#22232a', lane: '#26272e', barrier: ['#9ba3ad', '#d33a3a'], pole: 'lamp', glow: 'rgba(255,170,110,', midPar: 0.6,
      far: () => layer(720, 100, 7, (g, w, h) => skyline(g, w, h, '#1c2540', 'rgba(255,214,140,.55)')),
      mid: () => layer(900, 64, 3, (g, w, h) => { const cols = ['#b5473a', '#2f6f8f', '#c98a2e', '#3f7a52']; for (let x = 0; x < w; x += 70) { g.fillStyle = cols[(x / 70) % 4]; g.fillRect(x, h - 30, 64, 30); } }),
    },
    desierto: {
      name: 'Desierto (atardecer)', sky: ['#1a3373', '#4d73bf', '#f29a66', '#ffd28c'],
      band: ['#c98a55', '#a86c40'], asphalt: '#34343a', lane: '#3b3b42', barrier: ['#d9c09a', '#a8562f'], pole: 'cactus', midPar: 0.55,
      far: () => layer(800, 100, 11, (g, w, h) => { for (let x = -20; x < w;) { const mw = 50 + rand() * 90, mh = 25 + rand() * 45; g.fillStyle = '#b8643a'; g.fillRect(x, h - mh, mw, mh); x += mw + 20 + rand() * 60; } }),
      mid: () => layer(900, 64, 5, (g, w, h) => { for (let x = 20; x < w; x += 60 + rand() * 90) { g.fillStyle = '#3f7d3a'; const ch = 18 + rand() * 20; g.fillRect(x, h - ch, 5, ch); } }),
    },
    montana: {
      name: 'Montaña nevada', sky: ['#1a4080', '#4d80cc', '#a6c6eb', '#f2e6d9'],
      band: ['#e9f0f8', '#cdd9e8'], asphalt: '#2b2e35', lane: '#32353d', barrier: ['#e6edf5', '#c43b3b'], pole: 'pine', midPar: 0.55,
      far: () => layer(820, 120, 19, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 50 + rand() * 60; tri(g, x, h, mw, mh, '#55709b'); tri(g, x + mw * 0.32, h - mh * 0.64, mw * 0.36, mh * 0.36, '#eef4fb'); } }),
      mid: () => layer(900, 70, 23, (g, w, h) => { for (let x = 10; x < w; x += 14 + rand() * 30) { const th = 22 + rand() * 30; tri(g, x, h - 4, 13, th, '#1f4a3a'); } }),
    },
    // Pista de aceleración de noche: gradas, torres de luz y muro hechos en 3D con Blender (tools/blender/pista.py)
    pista: {
      name: 'Pista (de noche)', sky: ['#04070f', '#0c1630', '#1a2a4a', '#26344f'], stars: true,
      band: ['#141c2c', '#0c111a'], asphalt: '#1b1d22', lane: '#24272e', barrier: ['#6b6e74', '#ff7a2f'], pole: 'marker', midPar: 0.5,
      far: () => layer(720, 120, 21, (g, w, h) => skyline(g, w, h, '#121a2c', 'rgba(255,230,180,.5)', false)),
      mid: () => layer(600, 40, 23, (g, w, h) => { g.fillStyle = '#6b6e74'; g.fillRect(0, h - 18, w, 18); g.fillStyle = '#ff7a2f'; for (let x = 0; x < w; x += 40) g.fillRect(x, h - 12, 20, 5); }),
    },
    // v0.16: paseo marítimo al atardecer y autopista elevada de noche (tools/blender/mapas.py costa|autopista)
    costa: {
      name: 'Costa (atardecer)', sky: ['#101a48', '#5a3873', '#ff7350', '#ffb862'], sparkle: 'rgba(255,214,150,.55)', sun: [180, 150, 12, '#fff0c0', 'rgba(255,190,120,.5)'],
      band: ['#2b2a48', '#1f1f33'], asphalt: '#2a2b31', lane: '#303138', barrier: ['#e8e2d6', '#2f6f8f'], pole: 'lamp', midPar: 0.55,
      far: () => layer(800, 90, 29, (g, w, h) => { g.fillStyle = '#26284a'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#5a3550'; g.fillRect(w * 0.6, h - 40, 120, 26); }),
      mid: () => layer(900, 70, 31, (g, w, h) => { for (let x = 20; x < w; x += 80 + rand() * 60) { g.fillStyle = '#5a3a22'; g.fillRect(x, h - 50, 4, 50); g.fillStyle = '#1f5a2a'; g.fillRect(x - 14, h - 54, 32, 6); } }),
    },
    autopista: {
      name: 'Autopista (de noche)', street: true, sky: ['#05030c', '#12081e', '#3a0f3e', '#6a2050'], reflect: true,
      band: ['#16121e', '#0d0b12'], asphalt: '#17181d', lane: '#1c1d23', barrier: ['#7a7f88', '#2fd6ff'], pole: 'sodium', glow: 'rgba(255,160,70,', midPar: 0.6,
      far: () => layer(800, 150, 37, (g, w, h) => skyline(g, w, h, '#0c0a16', 'rgba(160,200,255,.5)', true)),
      mid: () => layer(900, 60, 39, (g, w, h) => { g.fillStyle = '#2a2d34'; g.fillRect(0, h - 22, w, 22); g.fillStyle = '#2fd6ff'; g.fillRect(0, h - 22, w, 2); }),
    },
    // v0.27: camino de tierra en la sierra. Capas renderizadas en 3D con three.js (tools/three/sierra.html): cordilleras con nieve,
    // colinas, pinos, valla de madera y balas de paja. En este mapa el barro se pega a las ruedas y a los bajos (Cars: cfg.mud)
    sierra: {
      name: 'Sierra (tierra)', dirt: true, road: 'tierra', sky: ['#2a4a9a', '#8cb0e6', '#ffc890', '#ffe0a8'],
      band: ['#4a6a34', '#3a5628'], asphalt: '#6a4c30', lane: '#86603c', barrier: ['#7a5634', '#5a3e24'], pole: 'pine', midPar: 0.55,
      far: () => layer(800, 100, 47, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 40 + rand() * 50; tri(g, x, h, mw, mh, '#5a6a50'); } }),
      mid: () => layer(900, 70, 53, (g, w, h) => { for (let x = 10; x < w; x += 18 + rand() * 30) { const th = 22 + rand() * 26; tri(g, x, h - 4, 13, th, '#2f5a35'); } }),
    },
    // v0.28: bosque de otoño al atardecer, también de tierra (tools/three/otono.html): árboles rojos, naranjas y amarillos, hojas por el suelo y troncos
    otono: {
      name: 'Bosque de otoño (tierra)', dirt: true, road: 'tierra', sky: ['#3a3a7a', '#a894b8', '#ffa866', '#ffd08a'],
      band: ['#8a4a1e', '#6a3414'], asphalt: '#5e4028', lane: '#7a5434', barrier: ['#6b4a2e', '#4a3220'], pole: 'pine', midPar: 0.55,
      far: () => layer(800, 100, 61, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 40 + rand() * 50; tri(g, x, h, mw, mh, '#6a4a5a'); } }),
      mid: () => layer(900, 70, 67, (g, w, h) => { for (let x = 10; x < w; x += 18 + rand() * 30) { g.fillStyle = ['#c9581e', '#e0a12a', '#b8441c'][x % 3 | 0]; g.beginPath(); g.arc(x, h - 26, 10 + rand() * 6, 0, 7); g.fill(); } }),
    },
    // v0.29: ideas de mapas: pinar con niebla al amanecer (tierra) y salar blanco al mediodía (tools/three/niebla.html, salinas.html)
    niebla: {
      name: 'Bosque de la Niebla (tierra)', dirt: true, road: 'tierra', sky: ['#4a5a80', '#9eaac0', '#e0d0c4', '#f4e2c8'],
      band: ['#3e5a44', '#2e4434'], asphalt: '#5a4a38', lane: '#76624a', barrier: ['#6b4a2e', '#4a3220'], pole: 'pine', midPar: 0.55,
      far: () => layer(800, 100, 71, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 40 + rand() * 50; tri(g, x, h, mw, mh, '#7a8aa0'); } }),
      mid: () => layer(900, 70, 73, (g, w, h) => { for (let x = 10; x < w; x += 14 + rand() * 20) { const th = 26 + rand() * 30; tri(g, x, h - 4, 13, th, '#2f5040'); } }),
    },
    // v0.34: camino de campo después de la lluvia (Blender: tools/blender/mapas.py barro). Granja, vallas, balas de paja y suelo de barro con charcos
    barro: {
      name: 'Camino del Barro (tierra)', dirt: true, road: 'barro', sky: ['#28384f', '#5f7290', '#c8bca8', '#ffd08e'],
      band: ['#3e5a24', '#2e4418'], asphalt: '#3a2614', lane: '#5a3c22', barrier: ['#6b4a2e', '#4a3220'], pole: 'pine', midPar: 0.55,
      far: () => layer(800, 100, 79, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 30 + rand() * 30; tri(g, x, h, mw, mh, '#4a6a3a'); } }),
      mid: () => layer(900, 70, 83, (g, w, h) => { g.fillStyle = '#6b4a2e'; for (let x = 0; x < w; x += 40) g.fillRect(x, h - 30, 4, 26); g.fillRect(0, h - 24, w, 3); g.fillRect(0, h - 14, w, 3); }),
    },
    salinas: {
      name: 'Salinas Blancas', sky: ['#1a5ac8', '#62a0ea', '#bcd8f2', '#eef4fa'],
      band: ['#ece8df', '#dcd6ca'], asphalt: '#c9c2b2', lane: '#7a6e5e', barrier: ['#c9442c', '#8a2e1e'], pole: 'marker', midPar: 0.6,
      far: () => layer(800, 100, 79, (g, w, h) => { for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 160 + rand() * 120, mh = 20 + rand() * 30; tri(g, x, h, mw, mh, '#a88a7a'); } }),
      mid: () => layer(900, 70, 83, (g, w, h) => { for (let x = 30; x < w; x += 120 + rand() * 80) { g.fillStyle = '#6a5038'; g.fillRect(x, h - 60, 3, 56); } }),
    },
    // v0.31: siete mapas más de la lista (tools/three/mapa.html?m=<id>; GEN=1 MAP=<id> node render.js)
    cumbre: {
      name: 'Cumbre Fría (hielo)', sky: ['#33528f', '#9eb8e6', '#f6ccb8', '#ffe6cc'], band: ['#e8eef6', '#cfdbe8'], asphalt: '#3a4250', lane: '#d8e2ee', barrier: ['#c9d4e0', '#d33a3a'], pole: 'marker', midPar: 0.55,
      far: () => layer(800, 100, 101, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 102, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    vega: {
      name: 'Vega del Motor', sky: ['#2e6bd0', '#86b8f0', '#d0e6f8', '#f4f4ec'], band: ['#6f9a3c', '#5e8a2e'], asphalt: '#3a3d44', lane: '#d8d4c8', barrier: ['#e8e2d4', '#9a9488'], pole: 'marker', midPar: 0.6,
      far: () => layer(800, 100, 103, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 104, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    dunas: {
      name: 'Dunas del Sol (tierra)', dirt: true, sky: ['#3366c4', '#8cacd8', '#ffc684', '#ffdc9e'], band: ['#e6b676', '#d29a5c'], asphalt: '#b8875a', lane: '#c99a6a', barrier: ['#e63946', '#ffc53d'], pole: 'cactus', midPar: 0.6,
      far: () => layer(800, 100, 105, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 106, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    faro: {
      name: 'Isla del Faro (anochecer)', sky: ['#1e2460', '#76579e', '#ff866a', '#ffb880'], band: ['#5a6a42', '#4a5836'], asphalt: '#2a2c36', lane: '#3a3c48', barrier: ['#e8e2d4', '#c9442c'], pole: 'lamp', glow: 'rgba(255,190,130,', midPar: 0.6,
      far: () => layer(800, 100, 107, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 108, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    aerodromo: {
      name: 'Aeródromo Olvidado', sky: ['#333876', '#9e7696', '#ff9e66', '#ffcc84'], band: ['#8a8a7e', '#77776c'], asphalt: '#6a6a66', lane: '#e8e2b0', barrier: ['#ff7a2f', '#f2efe8'], pole: 'marker', midPar: 0.6,
      far: () => layer(800, 100, 109, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 110, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    fundicion: {
      name: 'Fundición Roja (noche)', street: true, sky: ['#08080f', '#1a1224', '#4c1e1a', '#8c3418'], band: ['#2a2428', '#201c20'], asphalt: '#1c1c22', lane: '#2a2a30', barrier: ['#5a5a62', '#c9442c'], pole: 'sodium', glow: 'rgba(255,150,80,', midPar: 0.65,
      far: () => layer(800, 100, 111, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 112, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    autocine: {
      name: 'Autocine Lunar (noche)', street: true, sky: ['#04060f', '#0c1438', '#242452', '#4c386a'], band: ['#22301f', '#1a2418'], asphalt: '#1a1c26', lane: '#262a36', barrier: ['#4a4a5a', '#ff5ec8'], pole: 'neon', glow: 'rgba(255,120,220,', midPar: 0.65,
      far: () => layer(800, 100, 113, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#5a5a6a'); }),
      mid: () => layer(900, 70, 114, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    // v0.32: seis mapas más (mismo generador 3D)
    oxido: {
      name: 'Puerto Óxido (atardecer)', street: true, wet: true, rain: 0, sky: ['#141a40', '#6a4a7a', '#f47a4a', '#ffa866'], band: ['#4a4640', '#3a3632'], asphalt: '#26262c', lane: '#2c2c34', barrier: ['#9ba3ad', '#c9442c'], pole: 'lamp', glow: 'rgba(255,170,110,', midPar: 0.6,
      far: () => layer(800, 100, 115, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#4a3a4a'); }),
      mid: () => layer(900, 70, 116, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    neon: {
      name: 'Bulevar Neón (noche)', street: true, wet: true, rain: 0, reflect: true, sky: ['#06030e', '#1a0a32', '#4c1456', '#8c246a'], band: ['#1a1620', '#141018'], asphalt: '#15141c', lane: '#1c1a24', barrier: ['#3a3a4a', '#ff5ec8'], pole: 'neon', glow: 'rgba(255,94,200,', midPar: 0.65,
      far: () => layer(800, 100, 117, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#1a1424'); }),
      mid: () => layer(900, 70, 118, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    coral: {
      name: 'Costa Coral', sky: ['#1a6ad8', '#66b8f4', '#bceafa', '#f4faf0'], band: ['#f0dcae', '#e2c890'], asphalt: '#34373e', lane: '#6a6c72', barrier: ['#f2efe8', '#1fb5c9'], pole: 'palm', midPar: 0.6,
      far: () => layer(800, 100, 119, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#3f8a4a'); }),
      mid: () => layer(900, 70, 120, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    canal: {
      name: 'Canal Seco', sky: ['#4270bc', '#9ab2d6', '#ecdcbc', '#faeacc'], band: ['#b8b2a4', '#a49e90'], asphalt: '#3a3a3e', lane: '#76746e', barrier: ['#8a8a8a', '#ffc53d'], pole: 'marker', midPar: 0.6,
      far: () => layer(800, 100, 121, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#9a8466'); }),
      mid: () => layer(900, 70, 122, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    poligono: {
      name: 'Polígono 404 (anochecer)', street: true, sky: ['#282e42', '#66667a', '#bc9480', '#e6b28e'], band: ['#5a5a5e', '#4a4a4e'], asphalt: '#2a2a30', lane: '#323238', barrier: ['#7a7a82', '#e0782a'], pole: 'sodium', glow: 'rgba(255,170,90,', midPar: 0.6,
      far: () => layer(800, 100, 123, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#4a4a54'); }),
      mid: () => layer(900, 70, 124, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    lluvia: {
      name: 'Distrito Lluvia (noche)', street: true, wet: true, rain: 1, flash: true, sky: ['#0a0c14', '#141a24', '#242838', '#3c3c4c'], band: ['#1e2026', '#16181e'], asphalt: '#14161b', lane: '#1a1c22', barrier: ['#6f7682', '#3a3f48'], pole: 'street', glow: 'rgba(255,200,140,', midPar: 0.7,
      far: () => layer(800, 100, 125, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#14161c'); }),
      mid: () => layer(900, 70, 126, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    // v0.89: seis mapas más (tools/three/mapa.html)
    canon: {
      name: 'Cañón Rojo', sky: ['#285cc8', '#7aa8ea', '#eac69e', '#ffdcae'], band: ['#c87a4a', '#b0603a'], asphalt: '#4a3a34', lane: '#d8c8b0', barrier: ['#e8dcc8', '#c8562e'], pole: 'cactus', midPar: 0.6,
      far: () => layer(800, 100, 127, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#a8442a'); }),
      mid: () => layer(900, 70, 128, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    eolico: {
      name: 'Parque Eólico (atardecer)', sky: ['#384c9e', '#9e8eb8', '#ffb876', '#ffdc9a'], band: ['#c8b060', '#a8944a'], asphalt: '#3a3a40', lane: '#d8d4c8', barrier: ['#f2efe8', '#7a9a4a'], pole: 'marker', midPar: 0.6,
      far: () => layer(800, 100, 129, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#6a7a52'); }),
      mid: () => layer(900, 70, 130, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    casco: {
      name: 'Casco Antiguo (anochecer)', street: true, sky: ['#0f1434', '#38336a', '#b8666a', '#f49e70'], band: ['#7a6a5c', '#6a5a4e'], asphalt: '#2a2630', lane: '#38343e', barrier: ['#a89a88', '#6a3a2a'], pole: 'lamp', glow: 'rgba(255,190,110,', midPar: 0.6,
      far: () => layer(800, 100, 131, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#3a3446'); }),
      mid: () => layer(900, 70, 132, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    selva: {
      name: 'Selva Húmeda (tierra)', dirt: true, road: 'tierra', sky: ['#4c6a8e', '#8ea8b2', '#ccd6c6', '#e6ead6'], band: ['#3a6a2a', '#2e5420'], asphalt: '#5a4430', lane: '#76583c', barrier: ['#6b4a2e', '#4a3220'], pole: 'palm', midPar: 0.55,
      far: () => layer(800, 100, 133, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#24402e'); }),
      mid: () => layer(900, 70, 134, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    fantasma: {
      name: 'Pueblo Fantasma (noche)', street: true, sky: ['#05080f', '#0f142e', '#282847', '#4c425c'], stars: true, band: ['#4a4038', '#3a322c'], asphalt: '#1e1c22', lane: '#2a2830', barrier: ['#5a4a3a', '#3a2e24'], pole: 'marker', glow: 'rgba(180,200,255,', midPar: 0.6,
      far: () => layer(800, 100, 135, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#1c1a22'); }),
      mid: () => layer(900, 70, 136, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
    presa: {
      name: 'La Presa (amanecer)', sky: ['#334c94', '#8e9ed2', '#f4c2a8', '#ffdcb8'], band: ['#5a6a4a', '#4a5a3a'], asphalt: '#34363e', lane: '#d8d4c8', barrier: ['#c8ccd4', '#3a6a8a'], pole: 'pine', midPar: 0.55,
      far: () => layer(800, 100, 137, (g, w, h) => { for (let x = -60; x < w; x += 80 + rand() * 60) tri(g, x, h, 160 + rand() * 100, 20 + rand() * 40, '#3e6a4e'); }),
      mid: () => layer(900, 70, 138, (g, w, h) => { g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 140) g.fillRect(x, h - 40, 4, 36); }),
    },
  };
  // ---------- Imágenes (dibujadas con ChatGPT y preparadas con tools/fondos.py) ----------
  // Se guardan al doble del tamaño lógico. Si una imagen no carga, se usa la versión dibujada por código.
  const IMG = {}, FILES = ['ciudad_sky.jpg', 'ciudad_far.png', 'ciudad_mid.png', 'puerto_sky.jpg', 'puerto_far.png', 'puerto_mid.png',
    'desierto_sky.jpg', 'desierto_far.png', 'desierto_mid.png', 'montana_sky.jpg', 'montana_far.png', 'montana_mid.png', 'pista_sky.jpg', 'pista_far.png', 'pista_mid.png', 'costa_sky.jpg', 'costa_far.png', 'costa_mid.png', 'autopista_sky.jpg', 'sierra_sky.jpg', 'sierra_far.png', 'sierra_mid.png', 'otono_sky.jpg', 'otono_far.png', 'otono_mid.png', 'niebla_sky.jpg', 'niebla_far.png', 'niebla_mid.png', 'salinas_sky.jpg', 'salinas_far.png', 'salinas_mid.png', 'cumbre_sky.jpg', 'cumbre_far.png', 'cumbre_mid.png', 'vega_sky.jpg', 'vega_far.png', 'vega_mid.png', 'dunas_sky.jpg', 'dunas_far.png', 'dunas_mid.png', 'faro_sky.jpg', 'faro_far.png', 'faro_mid.png', 'aerodromo_sky.jpg', 'aerodromo_far.png', 'aerodromo_mid.png', 'fundicion_sky.jpg', 'fundicion_far.png', 'fundicion_mid.png', 'autocine_sky.jpg', 'autocine_far.png', 'autocine_mid.png', 'oxido_sky.jpg', 'oxido_far.png', 'oxido_mid.png', 'neon_sky.jpg', 'neon_far.png', 'neon_mid.png', 'coral_sky.jpg', 'coral_far.png', 'coral_mid.png', 'canal_sky.jpg', 'canal_far.png', 'canal_mid.png', 'poligono_sky.jpg', 'poligono_far.png', 'poligono_mid.png', 'lluvia_sky.jpg', 'lluvia_far.png', 'lluvia_mid.png', 'canon_sky.jpg', 'canon_far.png', 'canon_mid.png', 'eolico_sky.jpg', 'eolico_far.png', 'eolico_mid.png', 'casco_sky.jpg', 'casco_far.png', 'casco_mid.png', 'selva_sky.jpg', 'selva_far.png', 'selva_mid.png', 'fantasma_sky.jpg', 'fantasma_far.png', 'fantasma_mid.png', 'presa_sky.jpg', 'presa_far.png', 'presa_mid.png', 'autopista_far.png', 'autopista_mid.png', 'asfalto.jpg', 'salpicadura.png',
    'barro_sky.jpg', 'barro_far.png', 'barro_mid.png', 'tierra.jpg', 'barro.jpg', 'charco0.png', 'charco1.png', 'charco2.png', 'charco3.png', 'charco4.png', 'charco5.png',
    'ui/taller.jpg', 'ui/taller3d.jpg', 'ui/mapa_historia.jpg', 'ui/dyno.jpg', 'ui/menu3d.jpg', 'ui/concesionario.jpg', 'ui/inicio.jpg', 'ui/inicio2.jpg',
    'ui/trofeo_oro.png', 'ui/trofeo_plata.png', 'ui/trofeo_bronce.png', 'ui/cara_rata.png', 'ui/cara_toro.png', 'ui/cara_nils.png', 'ui/cara_nova.png', 'ui/cara_reina.png',
    'ui/cara_vidal.png', 'ui/cara_sombra.png', 'ui/cara_lupe.png', 'ui/cara_kato.png', 'ui/cara_chispa.png', 'ui/cara_rubio.png', 'ui/cara_hacker.png', 'ui/cara_camionero.png', 'ui/cara_piloto.png', 'ui/cara_gemela.png', 'ui/cara_maton.png', 'ui/cara_novato.png', 'ui/cara_reinajoven.png', 'ui/cara_periodista.png', 'ui/cara_desguace.png', 'ui/cara_dj.png', 'ui/cara_mecanica.png', 'ui/cara_abuelo.png', 'ui/cara_drifter.png', 'ui/cara_rica.png',
    'fx/llama.png', 'fx/nitro.png', 'fx/humo.png', 'fx/humo_negro.png', 'fx/chispas.png', 'fx/arbol.png', 'fx/arbol_off.png'].concat(['i4t', 'rot', 'i6t', 'f6t', 'v8', 'v8sc', 'v10', 'v12', 'v12bt', 'escape_serie', 'escape_deportivo', 'escape_directo',
    'nitro', 'caja', 'turbo', 'gomas', 'centralita', 'freno', 'amortiguador', 'peso',
    'culata', 'piston', 'levas', 'colector', 'downpipe', 'intercooler', 'filtro', 'embrague', 'traccion'].map(k => 'parts/' + k + '.png'));
  function loadImages(base) {
    base = base || 'assets/'; const pre = root.SCENEIMG || {};
    const first = Object.keys(SCENES)[0], later = [];
    const solo = !!(root.G && root.G.SOLO_MOTOS);
    const tinta = solo && root.Calles && root.Calles.on; // v2.0: con las calles pintadas por código no hace falta bajar los escenarios
    const ESS = tinta ? /^(ui\/taller3d\.|fx\/arbol)/ : solo ? /^(ui\/(menu3d|taller3d|cara_nils)\.|fx\/|charco)/ : /^(ui\/(inicio|inicio2|menu3d|taller3d|cara_nils|trofeo_\w+)\.|fx\/|charco)/; // v0.84: lo primero que se ve
    // v0.96: en el modo motos solo se adelantan los escenarios de las calles y circuitos de moto; lo de coches
    // (piezas, caras de la historia, concesionario, escenarios que no usa la moto) se pide solo si algo lo dibuja (img()).
    const MOTO = /^(costa|puerto|faro|ciudad|neon|autopista|poligono|oxido|fundicion|canal|sierra|vega|barro|canon|pista)_|^(tierra|barro|charco\d)\.|^ui\/(taller|trofeo_\w+)\./;
    for (const f of FILES) {
      const key = (f.startsWith('fx/') ? 'fx_' : '') + f.replace(/^.*\//, '').replace(/\..*$/, ''), path = f.includes('/') ? f : 'scenes/' + f, im = new Image();
      im.__src = pre[path] || base + path; IMG[key] = im;
      if (ESS.test(f) || (!solo && f.startsWith(first + '_'))) im.src = im.__src; else if (!tinta && (!solo || MOTO.test(f))) later.push(im);
    }
    root.G.afterLoad(() => later.forEach(im => { if (!im.src) im.src = im.__src; }));
  }
  const img = k => { const i = IMG[k]; if (i && !i.src && i.__src) i.src = i.__src; return i && i.complete && i.naturalWidth ? i : null; }; // v0.84: si aún no se había pedido, se pide ya
  // Fotograma f de una hoja de efectos (assets/fx), con su punto de anclaje en (x, y). s = escala (px lógicos por px de la imagen).
  // Devuelve false si la imagen aún no ha cargado, para que quien llama dibuje el efecto antiguo.
  function fx(ctx, name, f, x, y, s, alpha, flip) {
    const im = img('fx_' + name), M = (root.FXMETA || {})[name];
    if (!im || !M) return false;
    f = Math.max(0, Math.min(M.n - 1, f | 0));
    ctx.save(); if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, f * M.w, 0, M.w, M.h, -M.ax * s, -M.ay * s, M.w * s, M.h * s);
    ctx.restore(); return true;
  }
  // Árbol de luces de la salida: bottom = pie del poste, h = alto. on = [presalida, ámbar1, ámbar2, ámbar3, verde, rojo]
  function tree(ctx, x, bottom, h, on) {
    const a = img('fx_arbol'), b = img('fx_arbol_off'), M = (root.FXMETA || {}).arbol;
    if (!a || !b || !M) return false;
    const s = h / M.h, w = M.w * s, y = bottom - h;
    ctx.drawImage(b, x - w / 2, y, w, h);
    M.rows.forEach((r, i) => { if (on[i]) ctx.drawImage(a, 0, r[0], M.w, r[1] - r[0], x - w / 2, y + r[0] * s, w, (r[1] - r[0]) * s); });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    M.rows.forEach((r, i) => {
      if (!on[i] || !i) return;
      const cy = y + (r[0] + r[1]) / 2 * s, col = ['', '255,180,40', '255,180,40', '255,180,40', '60,255,120', '255,50,40'][i];
      const g = ctx.createRadialGradient(x, cy, 2, x, cy, w * 0.9); g.addColorStop(0, `rgba(${col},.35)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - w, cy - w, 2 * w, 2 * w);
    });
    ctx.restore(); return true;
  }
  // Repite una imagen en horizontal a escala k (k = 0.5 para las guardadas al doble)
  function tileImg(ctx, im, offset, y, W, k, h) {
    const w = im.width * k; h = h || im.height * k;
    let x = -(((offset % w) + w) % w); for (; x < W; x += w) ctx.drawImage(im, Math.round(x), y, Math.ceil(w) + 0.5, h);
  }
  const MIDK = 0.4, FARK = 0.5; // (la pista usa las mismas escalas)
  function drawMid(ctx, S, off, y0, W) { // y0 = línea de la acera
    const im = img(S.id + '_mid');
    if (im) tileImg(ctx, im, off, y0 - im.height * MIDK, W, MIDK); else tile(ctx, S.mid, off, y0 - S.mid.height + 2, W);
  }
  const built = {};
  function get(id) { if (!SCENES[id]) id = 'ciudad'; const s = SCENES[id]; if (!built[id]) built[id] = { far: s.far(), mid: s.mid() }; return Object.assign({ id }, s, built[id]); }
  function tile(ctx, img, offset, y, W) { let x = -(((offset % img.width) + img.width) % img.width); for (; x < W; x += img.width) ctx.drawImage(img, Math.round(x), y); }

  // Fondo completo. L = { W, top, horizon, roadTop, bottom }. cam en metros, PPM píxeles por metro.
  function draw(ctx, id, cam, PPM, clock, L, o) {
    if (root.Calles && root.Calles.has(id)) { // v2.0: calles pintadas a tinta (js/calles.js)
      const G = root.G, grande = ctx === G.ctx && (L.z || Math.abs(ctx.getTransform().a - G.k0) < 1e-6);
      return root.Calles.pinta(ctx, id, cam * PPM, clock, grande ? Object.assign({ x0: G.X0 - 8, x1: G.X1 + 8 }, L) : Object.assign({ mini: 1 }, L), o); }
    if (L.z && L.z !== 1) { ctx.translate(L.vx, 360 + L.cy); ctx.scale(L.z, L.z); ctx.translate(-L.bx, -360); } // v2.0: zoom de la cámara (calle antigua, ?calles=0)
    const S = get(id), W = L.W;
    const sky = ctx.createLinearGradient(0, L.top, 0, L.horizon);
    S.sky.forEach((c, i) => sky.addColorStop([0, 0.55, 0.85, 1][i], c));
    ctx.fillStyle = sky; ctx.fillRect(0, L.top, W, L.horizon - L.top);
    const skyIm = img(id + '_sky');
    if (skyIm) { const h = Math.max(W / 3.2, L.roadTop - L.top), w = h * 3.2; ctx.drawImage(skyIm, (W - w) / 2, L.roadTop - h, w, h); }
    if (S.stars && !skyIm) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = L.top + (i * 53) % (L.horizon - L.top - 60); if ((i + (clock * 2 | 0)) % 7) ctx.fillRect(x, y, 1, 1); } }
    if (S.sun && !skyIm) {
      const [sx0, sy0, r, core, glow] = S.sun, sx = sx0 * (S.street ? 1 : W / 360), sy = L.top + (sy0 - 64) * (L.horizon - L.top) / 166;
      const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 3.5);
      gr.addColorStop(0, core); gr.addColorStop(0.3, glow); gr.addColorStop(1, 'rgba(255,200,150,0)');
      ctx.fillStyle = gr; ctx.fillRect(sx - r * 4, sy - r * 4, r * 8, r * 8);
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
    }
    if (S.moon && !skyIm) { const [mx0, my0, r] = S.moon, mx = mx0 * W / 360, my = L.top + (my0 - 64) * (L.horizon - L.top) / 166; ctx.fillStyle = '#f1efe2'; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.fillStyle = S.sky[1]; ctx.beginPath(); ctx.arc(mx + 5, my - 3, r, 0, 7); ctx.fill(); }
    ctx.imageSmoothingEnabled = false;
    const farIm = img(id + '_far');
    if (farIm) tileImg(ctx, farIm, cam * PPM * 0.04, L.horizon + 4 - farIm.height * FARK, W, FARK);
    else tile(ctx, S.far, cam * PPM * 0.04, L.horizon - S.far.height, W);
    const band = ctx.createLinearGradient(0, L.horizon, 0, L.roadTop);
    band.addColorStop(0, S.band[0]); band.addColorStop(1, S.band[1]);
    if (!farIm) { ctx.fillStyle = band; ctx.fillRect(0, L.horizon, W, L.roadTop - L.horizon); }
    else { ctx.fillStyle = S.band[1]; ctx.fillRect(0, L.horizon + 3, W, L.roadTop - L.horizon - 3); }
    if (S.sparkle) { ctx.fillStyle = S.sparkle; const sx = S.sun ? S.sun[0] * W / 360 : 200; for (let i = 0; i < 6; i++) { const w = 34 - i * 5; ctx.fillRect(sx - w / 2 + Math.sin(clock * 2 + i) * 3, L.horizon + 3 + i * 4, w, 1.5); } }
    const midOff = cam * PPM * (S.midPar || 0.3);
    if (S.fog) { ctx.fillStyle = 'rgba(120,110,95,.18)'; ctx.fillRect(0, L.horizon - 60, W, L.roadTop - L.horizon + 60); }
    drawMid(ctx, S, midOff, L.roadTop + 2, W);
    if (S.flash && flashK(clock) > 0) { ctx.fillStyle = `rgba(210,225,255,${flashK(clock) * 0.35})`; ctx.fillRect(0, L.top, W, L.roadTop - L.top); }
    const laneY = L.laneY || L.roadTop + 56, curbY = L.curbY || L.bottom - 5;
    // pista
    ctx.fillStyle = S.barrier[0]; ctx.fillRect(0, L.roadTop - 4, W, 8);
    ctx.fillStyle = S.barrier[1]; const off = ((cam * PPM) % 40 + 40) % 40;
    if (!S.street) for (let x = -off; x < W; x += 40) ctx.fillRect(x, L.roadTop - 4, 20, 3);
    else { ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let x = -off; x < W; x += 40) ctx.fillRect(x, L.roadTop - 4, 1, 8); }
    const ag = ctx.createLinearGradient(0, L.roadTop + 4, 0, L.bottom);
    ag.addColorStop(0, S.lane); ag.addColorStop(1, S.asphalt);
    ctx.fillStyle = ag; ctx.fillRect(0, L.roadTop + 4, W, L.bottom - L.roadTop - 4);
    const asf = S.street && img('asfalto');
    if (asf) { const h = curbY - L.roadTop - 4; ctx.globalAlpha = 0.9; tileImg(ctx, asf, cam * PPM, L.roadTop + 4, W, h / asf.height, h); ctx.globalAlpha = 1; }
    if (S.wet) { // asfalto mojado: reflejo de las fachadas
      ctx.save(); ctx.beginPath(); ctx.rect(0, L.roadTop + 4, W, L.bottom - L.roadTop - 4); ctx.clip();
      ctx.globalAlpha = 0.22; ctx.translate(0, 2 * (L.roadTop + 4)); ctx.scale(1, -1);
      drawMid(ctx, S, midOff, L.roadTop + 2, W);
      ctx.restore();
      const sh = ctx.createLinearGradient(0, L.roadTop + 4, 0, L.roadTop + 70);
      sh.addColorStop(0, 'rgba(10,12,18,0)'); sh.addColorStop(1, 'rgba(10,12,18,.55)'); ctx.fillStyle = sh; ctx.fillRect(0, L.roadTop + 30, W, L.bottom - L.roadTop - 30);
    }
    if (S.reflect) { ctx.fillStyle = 'rgba(255,79,216,.06)'; ctx.fillRect(0, laneY + 4, W, 30); }
    const road = S.road && img(S.road); // v0.34: suelo de tierra o barro hecho en Blender (tools/blender/camino.py)
    if (road) { const h = curbY - L.roadTop - 4; tileImg(ctx, road, cam * PPM, L.roadTop + 4, W, h / road.height, h); }
    else if (S.dirt) dirtRoad(ctx, cam, PPM, L, W, curbY);
    ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 50; i++) { const x = ((i * 53 - cam * PPM) % W + W) % W; ctx.fillRect(x, L.roadTop + 10 + (i * 37) % (L.bottom - L.roadTop - 16), 2, 1); }
    ctx.fillStyle = S.street ? '#d9c36a' : '#e9e9e9'; const off2 = ((cam * PPM) % 60 + 60) % 60;
    if (!S.dirt) for (let x = -off2; x < W; x += 60) ctx.fillRect(x, laneY, 30, 3);
    if (S.street) { // bordillo y acera de abajo
      ctx.fillStyle = '#8a8f99'; ctx.fillRect(0, curbY, W, 5); ctx.fillStyle = '#5a5f68'; ctx.fillRect(0, curbY + 5, W, L.bottom - curbY);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; for (let x = -((cam * PPM) % 30 + 30) % 30; x < W; x += 30) ctx.fillRect(x, curbY + 5, 1, L.bottom - curbY);
      if (S.wet) { ctx.fillStyle = 'rgba(180,200,230,.12)'; ctx.fillRect(0, curbY + 6, W, 2); }
    } else if (S.dirt) { ctx.fillStyle = '#4f6a2c'; ctx.fillRect(0, curbY, W, L.bottom - curbY); ctx.fillStyle = '#6d8a3a'; for (let i = 0; i < 40; i++) { const x = ((i * 47 - cam * PPM) % W + W) % W; ctx.fillRect(x, curbY - 2 - (i % 3), 2, 4 + (i % 3)); } }
    else { ctx.fillStyle = '#e9e9e9'; ctx.fillRect(0, curbY, W, 2); }
  }
  // v0.27: camino de tierra: roderas más oscuras, piedras, baches y polvo (se mueve con la cámara)
  function dirtRoad(ctx, cam, PPM, L, W, curbY) {
    const top = L.roadTop + 4, h = curbY - top, off = cam * PPM;
    for (let k = 0; k < 8; k++) { const y = top + h * (0.1 + k * 0.115); ctx.fillStyle = k % 2 ? 'rgba(60,38,20,.22)' : 'rgba(255,220,170,.05)'; ctx.fillRect(0, y, W, h * 0.05); }
    for (let i = 0; i < 160; i++) {
      const sx = ((hash(i) * 2000 - off) % 2000 + 2000) % 2000 - 100; if (sx < -6 || sx > W + 6) continue;
      const y = top + hash(i + 400) * h, r = 0.8 + hash(i + 800) * 2.2 * (0.4 + (y - top) / h);
      ctx.fillStyle = hash(i + 1200) < 0.5 ? 'rgba(170,140,105,.9)' : 'rgba(70,48,30,.65)';
      ctx.fillRect(Math.round(sx), Math.round(y), Math.ceil(r * 1.6), Math.ceil(r));
    }
    for (let i = 0; i < 10; i++) { // charcos de barro
      const sx = ((hash(i + 3000) * 3000 - off) % 3000 + 3000) % 3000 - 200; if (sx < -80 || sx > W + 80) continue;
      const y = top + 10 + hash(i + 3100) * (h - 20), w = 30 + hash(i + 3200) * 50;
      ctx.fillStyle = 'rgba(58,38,22,.75)'; ctx.beginPath(); ctx.ellipse(sx, y, w, 4 + w * 0.06, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(180,200,220,.12)'; ctx.beginPath(); ctx.ellipse(sx - w * 0.2, y - 1, w * 0.5, 1.5, 0, 0, 7); ctx.fill();
    }
  }
  // Relámpago: devuelve 0..1 cuando hay destello
  function flashK(clock) { const t = clock % 9; return t < 0.08 ? 1 : t > 0.18 && t < 0.24 ? 0.6 : 0; }
  // ---------- Charcos (posiciones fijas a lo largo de la pista) ----------
  const hash = n => { let h = (n | 0) * 374761393 + 668265263; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function puddleList(id, d0, d1) {
    const S = get(id), out = []; if (!S.wet) return out;
    for (let k = Math.floor(d0 / 7); k <= Math.ceil(d1 / 7); k++) {
      if (k < 2 || hash(k) > 0.55) continue;
      out.push({ d: k * 7 + hash(k + 9) * 3, w: 1.6 + hash(k + 17) * 2.4, lane: hash(k + 31) < 0.5 ? 'rv' : 'me', k });
    }
    return out;
  }
  function puddles(ctx, id, cam, PPM, sx, lanes, clock) {
    const S = get(id);
    for (const p of puddleList(id, cam - 15, cam + 25)) {
      const x = sx(p.d), y = lanes[p.lane] + 3, rw = p.w * PPM / 2, rh = 3.5 + p.w * 1.2;
      if (x + rw < 0 || x - rw > ctx.canvas.width) continue;
      const pim = img('charco' + (p.k % 6));
      if (pim) {
        const ph = rw * 0.17;
        ctx.save(); ctx.drawImage(pim, x - rw, y - ph, rw * 2, ph * 2);
        if (S.rain) ripples(ctx, p, x, y, rw, ph, clock);
        ctx.restore(); continue;
      }
      const g = ctx.createLinearGradient(0, y - rh, 0, y + rh);
      g.addColorStop(0, S.sky[3]); g.addColorStop(0.45, S.sky[2]); g.addColorStop(1, S.sky[0]);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 1, rw + 3, rh + 1.5, 0, 0, 7); ctx.fill(); // borde mojado
      ctx.globalAlpha = 0.9; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, 7); ctx.fill();
      if (S.glow) { const gl = ctx.createRadialGradient(x - rw * 0.2, y, 1, x - rw * 0.2, y, rw * 0.8); gl.addColorStop(0, S.glow + '.55)'); gl.addColorStop(1, S.glow + '0)'); ctx.fillStyle = gl; ctx.fill(); }
      ctx.globalAlpha = 0.8; ctx.strokeStyle = 'rgba(200,215,235,.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x - rw * 0.5, y - rh * 0.35, rw * 0.6, 1); ctx.fillRect(x - rw * 0.1, y + rh * 0.2, rw * 0.4, 1);
      if (S.rain) ripples(ctx, p, x, y, rw, rh, clock);
      ctx.restore();
    }
  }
  function ripples(ctx, p, x, y, rw, rh, clock) { // ondas de lluvia
    ctx.strokeStyle = 'rgba(220,235,255,.7)'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const t = (clock * 1.3 + hash(p.k + i * 5)) % 1, rx = x + (hash(p.k * 3 + i) - 0.5) * rw; ctx.globalAlpha = 0.5 * (1 - t); ctx.beginPath(); ctx.ellipse(rx, y + (hash(p.k + i) - 0.5) * rh, 1 + t * 7, (1 + t * 7) * 0.35, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // Salpicadura animada (6 fotogramas). t de 0 a 1; x,y = punto del suelo; s = escala
  function splash(ctx, x, y, t, s) {
    const im = img('salpicadura'); if (!im || t >= 1) return false;
    const n = 6, fw = im.width / n, f = Math.min(n - 1, t * n | 0), w = fw * 0.5 * s, h = im.height * 0.5 * s;
    ctx.drawImage(im, f * fw, 0, fw, im.height, x - w / 2, y - h * 0.85, w, h); return true;
  }
  // ---------- Lluvia (por encima de todo) ----------
  function rain(ctx, id, clock, L, speed, k) { // k: lluvia del tiempo (v0.54), si llueve en un mapa seco
    const S = get(id), rk = Math.max(S.rain || 0, k || 0); if (!rk) return;
    const n = Math.round(160 * rk), slant = 3 + Math.min(14, speed * 0.35), W = L.W, Ht = L.bottom - L.top;
    ctx.strokeStyle = 'rgba(190,210,240,.38)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const y = L.top + ((i * 131 + clock * 820) % Ht), x = ((i * 73 - clock * (60 + speed * 30)) % W + W) % W;
      ctx.moveTo(x, y); ctx.lineTo(x - slant, y + 12);
    }
    ctx.stroke();
    if (S.flash && flashK(clock) > 0) { ctx.fillStyle = `rgba(220,230,255,${flashK(clock) * 0.15})`; ctx.fillRect(0, L.top, W, Ht); }
  }
  // Elementos junto a la pista (farolas, palmeras...) cada 25 m
  function poles(ctx, id, cam, PPM, sx, L) {
    const S = get(id), W = L.W, y0 = L.roadTop;
    for (let d = Math.floor((cam - 12) / 25) * 25; d < cam + 22; d += 25) {
      const x = sx(d); if (x < -40 || x > W + 40) continue;
      if (S.pole === 'street' || S.pole === 'sodium') {
        const c = S.glow;
        ctx.fillStyle = '#2b2f36'; ctx.fillRect(x, y0 - 110, 4, 110); ctx.fillRect(x - 18, y0 - 110, 22, 3); ctx.fillStyle = '#41464f'; ctx.fillRect(x - 22, y0 - 110, 10, 5);
        const gl = ctx.createRadialGradient(x - 17, y0 - 104, 1, x - 17, y0 - 104, 40); gl.addColorStop(0, c + '.95)'); gl.addColorStop(1, c + '0)');
        ctx.fillStyle = gl; ctx.fillRect(x - 60, y0 - 150, 85, 85);
        const cone = ctx.createLinearGradient(0, y0 - 104, 0, y0 + 10); cone.addColorStop(0, c + '.18)'); cone.addColorStop(1, c + '0)');
        ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(x - 22, y0 - 104); ctx.lineTo(x - 50, y0 + 10); ctx.lineTo(x + 16, y0 + 10); ctx.lineTo(x - 12, y0 - 104); ctx.fill();
        if (S.wet) { // reflejo alargado de la farola en el asfalto mojado
          const rg = ctx.createLinearGradient(0, y0 + 6, 0, L.bottom); rg.addColorStop(0, c + '.45)'); rg.addColorStop(1, c + '0)');
          ctx.fillStyle = rg; ctx.fillRect(x - 22, y0 + 6, 9, L.bottom - y0 - 6); ctx.fillRect(x + 1, y0 + 6, 3, (L.bottom - y0) * 0.5);
        }
      } else if (S.pole === 'lamp' || S.pole === 'neon') {
        ctx.fillStyle = S.pole === 'neon' ? '#2a2d3a' : '#3a4250'; ctx.fillRect(x, y0 - 76, 3, 76); ctx.fillRect(x - 12, y0 - 76, 15, 3);
        const c = S.pole === 'neon' ? 'rgba(80,220,255,' : 'rgba(255,220,150,';
        const gl = ctx.createRadialGradient(x - 10, y0 - 71, 1, x - 10, y0 - 71, 26); gl.addColorStop(0, c + '.9)'); gl.addColorStop(1, c + '0)');
        ctx.fillStyle = gl; ctx.fillRect(x - 40, y0 - 97, 60, 55);
      } else if (S.pole === 'marker') { // cartel con la distancia recorrida
        if (d <= 0 || d > 402) continue;
        ctx.fillStyle = '#2a2e36'; ctx.fillRect(x, y0 - 44, 3, 44);
        ctx.fillStyle = '#0d1219'; ctx.fillRect(x - 15, y0 - 62, 33, 20); ctx.fillStyle = '#ff7a2f'; ctx.fillRect(x - 15, y0 - 62, 33, 2);
        ctx.font = '800 11px "Saira Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(d + ' m', x + 1.5, y0 - 47);
      } else if (S.pole === 'palm') {
        ctx.fillStyle = '#7a5a3a'; for (let i = 0; i < 10; i++) ctx.fillRect(x + Math.sin(i * 0.3) * 3, y0 - i * 8, 4, 8);
        ctx.fillStyle = '#2f8f4a'; const tx = x + 4, ty = y0 - 82;
        for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.9 + i * 0.36; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * 18, ty + Math.sin(a) * 18 - 6, tx + Math.cos(a) * 30, ty + Math.sin(a) * 30 + 8); ctx.lineTo(tx + Math.cos(a) * 26, ty + Math.sin(a) * 26 + 10); ctx.closePath(); ctx.fill(); }
      } else if (S.pole === 'cactus') {
        ctx.fillStyle = '#7a6a55'; ctx.fillRect(x, y0 - 60, 3, 60); ctx.fillStyle = '#f2e6c9'; ctx.fillRect(x - 16, y0 - 64, 36, 16); ctx.fillStyle = '#c4683e'; ctx.fillRect(x - 14, y0 - 62, 32, 3);
      } else if (S.pole === 'pine') {
        ctx.fillStyle = '#5a3c26'; ctx.fillRect(x, y0 - 70, 3, 70); ctx.fillRect(x - 10, y0 - 66, 23, 2);
        const gl = ctx.createRadialGradient(x - 8, y0 - 62, 1, x - 8, y0 - 62, 20); gl.addColorStop(0, 'rgba(255,230,180,.8)'); gl.addColorStop(1, 'rgba(255,230,180,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 30, y0 - 84, 45, 45);
      }
    }
  }
  root.Scenes = { SCENES, get, draw, loadImages, img, fx, tree, splash, poles, puddles, puddleList, rain, ids: Object.keys(SCENES) };
})(typeof window !== 'undefined' ? window : globalThis);
