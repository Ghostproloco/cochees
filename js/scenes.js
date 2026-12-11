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
  const SCENES = {
    puerto: {
      name: 'Puerto', sky: ['#0b2238', '#1f4a63', '#e97a58', '#ffc977'], sun: [250, 218, 20, '#fff1c7', 'rgba(255,214,140,.85)'],
      band: ['#d97b5f', '#183a52'], sparkle: 'rgba(255,236,180,.7)', asphalt: '#26282f', lane: '#2d3038', barrier: ['#9ba3ad', '#d33a3a'], pole: 'lamp',
      far: () => layer(720, 100, 7, (g, w, h) => {
        skyline(g, w, h, '#1c3550', 'rgba(255,214,140,.55)');
        for (let i = 0; i < 4; i++) {
          const cx = 60 + i * 180 + rand() * 40, top = 8 + rand() * 10; g.fillStyle = '#112437';
          g.fillRect(cx, top, 3, h - top); g.fillRect(cx + 26, top, 3, h - top); g.fillRect(cx - 34, top + 6, 96, 4); g.fillRect(cx - 2, top - 6, 33, 6); g.fillRect(cx, top + 30, 29, 2);
          g.fillStyle = '#ff4d5e'; g.fillRect(cx + 13, top - 9, 3, 3);
        }
      }),
      mid: () => layer(900, 64, 3, (g, w, h) => {
        const cols = ['#b5473a', '#2f6f8f', '#c98a2e', '#3f7a52', '#7a4a8c', '#9aa3ad'];
        for (let x = 10; x < w - 60;) {
          if (rand() < 0.45) { const bw = 60 + rand() * 50, bh = 22 + rand() * 14; g.fillStyle = '#2a3442'; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#323e4f'; g.fillRect(x, h - bh, bw, 4); g.fillStyle = 'rgba(255,200,120,.7)'; g.fillRect(x + bw * 0.3, h - bh + 10, 10, 4); x += bw + 30 + rand() * 50; }
          else { const n = 2 + (rand() * 4 | 0); for (let i = 0; i < n; i++) { const st = 1 + (rand() * 3 | 0); for (let s = 0; s < st; s++) { g.fillStyle = cols[rand() * cols.length | 0]; g.fillRect(x + i * 26, h - 9 - s * 9, 25, 8); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 3; k < 25; k += 3) g.fillRect(x + i * 26 + k, h - 9 - s * 9, 1, 8); } } x += n * 26 + 40 + rand() * 60; }
        }
      }),
    },
    desierto: {
      name: 'Desierto', sky: ['#2f7fd1', '#69b3ea', '#bfe3f6', '#f7e3b5'], sun: [80, 120, 15, '#fffbe8', 'rgba(255,250,220,.7)'],
      band: ['#e8bf83', '#c9955a'], asphalt: '#34343a', lane: '#3b3b42', barrier: ['#d9c09a', '#a8562f'], pole: 'cactus',
      far: () => layer(800, 100, 11, (g, w, h) => {
        for (let x = -20; x < w;) { const mw = 50 + rand() * 90, mh = 25 + rand() * 45; g.fillStyle = '#c4683e'; g.fillRect(x, h - mh, mw, mh); g.fillStyle = '#e08452'; g.fillRect(x, h - mh, mw, 4); g.fillStyle = '#a5532f'; g.fillRect(x + mw * 0.7, h - mh, mw * 0.3, mh); x += mw + 20 + rand() * 80; }
      }),
      mid: () => layer(900, 64, 5, (g, w, h) => {
        for (let x = 20; x < w; x += 40 + rand() * 90) {
          if (rand() < 0.5) { g.fillStyle = '#3f7d3a'; const ch = 18 + rand() * 20; g.fillRect(x, h - ch, 5, ch); g.fillRect(x - 6, h - ch * 0.7, 4, ch * 0.35); g.fillRect(x - 6, h - ch * 0.7, 8, 3); g.fillRect(x + 7, h - ch * 0.8, 4, ch * 0.4); g.fillRect(x + 3, h - ch * 0.5, 8, 3); }
          else { g.fillStyle = '#9b6a44'; g.beginPath(); g.ellipse(x, h - 3, 9 + rand() * 8, 5, 0, Math.PI, 0); g.fill(); }
        }
      }),
    },
    neon: {
      name: 'Ciudad de neón', sky: ['#05060f', '#0d1030', '#271a48', '#4a2257'], moon: [70, 110, 12], stars: true,
      band: ['#1a1230', '#0b0a16'], reflect: true, asphalt: '#15161c', lane: '#1b1c24', barrier: ['#2b2e3a', '#ff4fd8'], pole: 'neon',
      far: () => layer(720, 140, 13, (g, w, h) => skyline(g, w, h, '#151735', 'rgba(140,220,255,.6)', true)),
      mid: () => layer(900, 80, 17, (g, w, h) => {
        for (let x = 0; x < w;) {
          const bw = 40 + rand() * 50, bh = 30 + rand() * 45; g.fillStyle = '#1b1d2e'; g.fillRect(x, h - bh, bw, bh);
          const c = ['#ff4fd8', '#2fd6ff', '#ffe14f', '#4dff9a'][rand() * 4 | 0];
          g.fillStyle = c; g.fillRect(x + 6, h - bh + 8, bw - 12, 7); g.fillStyle = '#1b1d2e'; g.fillRect(x + 8, h - bh + 10, bw - 16, 3);
          g.fillStyle = 'rgba(255,230,160,.55)'; for (let wy = h - bh + 22; wy < h - 4; wy += 7) for (let wx = x + 5; wx < x + bw - 5; wx += 6) if (rand() < 0.4) g.fillRect(wx, wy, 3, 3);
          x += bw + 6 + rand() * 20;
        }
      }),
    },
    nieve: {
      name: 'Montaña nevada', sky: ['#1d3561', '#3f5f93', '#c79bb2', '#ffd1a6'], sun: [290, 214, 16, '#fff0d8', 'rgba(255,200,170,.7)'],
      band: ['#e9f0f8', '#c5d4e6'], asphalt: '#2b2e35', lane: '#32353d', barrier: ['#e6edf5', '#c43b3b'], pole: 'pine',
      far: () => layer(820, 120, 19, (g, w, h) => {
        for (let x = -60; x < w; x += 70 + rand() * 60) { const mw = 140 + rand() * 120, mh = 50 + rand() * 60; tri(g, x, h, mw, mh, '#55709b'); tri(g, x + mw * 0.32, h - mh * 0.64, mw * 0.36, mh * 0.36, '#eef4fb'); }
      }),
      mid: () => layer(900, 70, 23, (g, w, h) => {
        for (let x = 10; x < w; x += 14 + rand() * 30) { const th = 22 + rand() * 30; g.fillStyle = '#4a3020'; g.fillRect(x + 5, h - 6, 3, 6); tri(g, x, h - 4, 13, th, '#1f4a3a'); tri(g, x + 2, h - th * 0.5, 9, th * 0.5, '#e9f2fa'); }
      }),
    },
    costa: {
      name: 'Costa', sky: ['#1e78d6', '#4aa6ee', '#a8dbfb', '#e6f6ff'], sun: [300, 100, 14, '#ffffff', 'rgba(255,255,230,.6)'],
      band: ['#28b4c8', '#11698f'], sparkle: 'rgba(255,255,255,.8)', asphalt: '#303238', lane: '#373a40', barrier: ['#f0f0f0', '#2a7fd1'], pole: 'palm',
      far: () => layer(800, 60, 29, (g, w, h) => {
        for (let x = 0; x < w; x += 160 + rand() * 200) { const iw = 60 + rand() * 90, ih = 12 + rand() * 24; g.fillStyle = '#4c7d8e'; g.beginPath(); g.ellipse(x, h, iw, ih, 0, Math.PI, 0); g.fill(); }
      }),
      mid: () => layer(900, 60, 31, (g, w, h) => {
        for (let x = 0; x < w; x += 120 + rand() * 120) { g.fillStyle = '#e3cf9a'; g.beginPath(); g.ellipse(x, h, 70, 10, 0, Math.PI, 0); g.fill(); }
      }),
    },
  };
  const built = {};
  function get(id) { const s = SCENES[id] || SCENES.puerto; if (!built[id]) built[id] = { far: s.far(), mid: s.mid() }; return Object.assign({ id }, s, built[id]); }
  function tile(ctx, img, offset, y, W) { let x = -(((offset % img.width) + img.width) % img.width); for (; x < W; x += img.width) ctx.drawImage(img, Math.round(x), y); }

  // Fondo completo. L = { W, top, horizon, roadTop, bottom }. cam en metros, PPM píxeles por metro.
  function draw(ctx, id, cam, PPM, clock, L) {
    const S = get(id), W = L.W;
    const sky = ctx.createLinearGradient(0, L.top, 0, L.horizon);
    S.sky.forEach((c, i) => sky.addColorStop([0, 0.55, 0.85, 1][i], c));
    ctx.fillStyle = sky; ctx.fillRect(0, L.top, W, L.horizon - L.top);
    if (S.stars) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = L.top + (i * 53) % (L.horizon - L.top - 60); if ((i + (clock * 2 | 0)) % 7) ctx.fillRect(x, y, 1, 1); } }
    if (S.sun) {
      const [sx, sy0, r, core, glow] = S.sun, sy = L.top + (sy0 - 64);
      const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 3.5);
      gr.addColorStop(0, core); gr.addColorStop(0.3, glow); gr.addColorStop(1, 'rgba(255,200,150,0)');
      ctx.fillStyle = gr; ctx.fillRect(sx - r * 4, sy - r * 4, r * 8, r * 8);
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
    }
    if (S.moon) { const [mx, my0, r] = S.moon, my = L.top + (my0 - 64); ctx.fillStyle = '#f1efe2'; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.fillStyle = S.sky[1]; ctx.beginPath(); ctx.arc(mx + 5, my - 3, r, 0, 7); ctx.fill(); }
    ctx.imageSmoothingEnabled = false;
    tile(ctx, S.far, cam * PPM * 0.04, L.horizon - S.far.height, W);
    const band = ctx.createLinearGradient(0, L.horizon, 0, L.roadTop);
    band.addColorStop(0, S.band[0]); band.addColorStop(1, S.band[1]);
    ctx.fillStyle = band; ctx.fillRect(0, L.horizon, W, L.roadTop - L.horizon);
    if (S.sparkle) { ctx.fillStyle = S.sparkle; const sx = S.sun ? S.sun[0] : 200; for (let i = 0; i < 6; i++) { const w = 34 - i * 5; ctx.fillRect(sx - w / 2 + Math.sin(clock * 2 + i) * 3, L.horizon + 3 + i * 4, w, 1.5); } }
    tile(ctx, S.mid, cam * PPM * 0.3, L.roadTop - S.mid.height + 2, W);
    // pista
    ctx.fillStyle = S.barrier[0]; ctx.fillRect(0, L.roadTop - 4, W, 8);
    ctx.fillStyle = S.barrier[1]; const off = ((cam * PPM) % 40 + 40) % 40;
    for (let x = -off; x < W; x += 40) ctx.fillRect(x, L.roadTop - 4, 20, 3);
    ctx.fillStyle = S.asphalt; ctx.fillRect(0, L.roadTop + 4, W, L.bottom - L.roadTop - 4);
    ctx.fillStyle = S.lane; ctx.fillRect(0, L.roadTop + 4, W, 52);
    if (S.reflect) { ctx.fillStyle = 'rgba(255,79,216,.06)'; ctx.fillRect(0, L.roadTop + 60, W, 30); }
    ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 30; i++) { const x = ((i * 53 - cam * PPM) % W + W) % W; ctx.fillRect(x, L.roadTop + 10 + (i * 37) % (L.bottom - L.roadTop - 16), 2, 1); }
    ctx.fillStyle = '#e9e9e9'; const off2 = ((cam * PPM) % 60 + 60) % 60;
    for (let x = -off2; x < W; x += 60) ctx.fillRect(x, L.roadTop + 56, 30, 3);
    ctx.fillRect(0, L.bottom - 5, W, 2);
  }
  // Elementos junto a la pista (farolas, palmeras...) cada 25 m
  function poles(ctx, id, cam, PPM, sx, L) {
    const S = get(id), W = L.W, y0 = L.roadTop;
    for (let d = Math.floor((cam - 12) / 25) * 25; d < cam + 22; d += 25) {
      const x = sx(d); if (x < -40 || x > W + 40) continue;
      if (S.pole === 'lamp' || S.pole === 'neon') {
        ctx.fillStyle = S.pole === 'neon' ? '#2a2d3a' : '#3a4250'; ctx.fillRect(x, y0 - 76, 3, 76); ctx.fillRect(x - 12, y0 - 76, 15, 3);
        const c = S.pole === 'neon' ? 'rgba(80,220,255,' : 'rgba(255,220,150,';
        const gl = ctx.createRadialGradient(x - 10, y0 - 71, 1, x - 10, y0 - 71, 26); gl.addColorStop(0, c + '.9)'); gl.addColorStop(1, c + '0)');
        ctx.fillStyle = gl; ctx.fillRect(x - 40, y0 - 97, 60, 55);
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
  root.Scenes = { SCENES, get, draw, poles, ids: Object.keys(SCENES) };
})(typeof window !== 'undefined' ? window : globalThis);
