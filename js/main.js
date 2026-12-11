// Arranque, bucle principal, entrada y escalado de pantalla.
(function () {
  'use strict';
  const G = window.G, cv = document.getElementById('game'), ctx = G.ctx = cv.getContext('2d');
  let scale = 1, last = performance.now();
  Save.load();
  Cars.loadImages();
  Snd.on = G.save.sound;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Cars.clear());

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    G.clock += dt; G.ui = [];
    try {
      if (G.mode === 'race') { G.Race.update(dt); G.Race.draw(); }
      else {
        (G.screens[G.mode] || G.screens.home)();
        Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0);
      }
    } catch (e) { console.error(e); G.mode = 'home'; }
    requestAnimationFrame(frame);
  }
  const toLogical = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Snd.init();
    const [x, y] = toLogical(e);
    for (let i = G.ui.length - 1; i >= 0; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.go(); return; } }
    if (G.mode === 'race') G.Race.press(x, y, e.pointerId);
  });
  const up = e => { if (G.mode === 'race') G.Race.release(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat) return; Snd.init(); if (G.mode === 'race') { if (e.key === ' ') e.preventDefault(); G.Race.key(e.key, true); } });
  addEventListener('keyup', e => { if (G.mode === 'race') G.Race.key(e.key, false); });
  function resize() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    scale = Math.min(innerWidth / G.W, innerHeight / G.H);
    cv.style.width = G.W * scale + 'px'; cv.style.height = G.H * scale + 'px';
    cv.width = Math.round(G.W * scale * dpr); cv.height = Math.round(G.H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();
  window.RR = G; // para pruebas automáticas
  requestAnimationFrame(frame);
})();
