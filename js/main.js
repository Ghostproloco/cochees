// Arranque, bucle principal, entrada y escalado de pantalla.
(function () {
  'use strict';
  const G = window.G, cv = document.getElementById('game'), ctx = G.ctx = cv.getContext('2d');
  let scale = 1, rot = false, last = performance.now(), lastMode = G.mode;
  Save.load();
  const cloud = window.Cloud;
  if (!cloud) {
    const panel = document.getElementById('account'); if (!panel.open) panel.showModal();
    document.getElementById('account-message').textContent = 'El guardado en la nube está pendiente de activar. Abre el juego desde su servidor Firebase. Consulta FIREBASE.md en el repositorio.';
    document.getElementById('cloud-status').textContent = '☁ Pendiente de activar';
  }
  Cars.loadImages(); Scenes.loadImages();
  Snd.on = G.save.sound;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Cars.clear());

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    G.clock += dt; G.ui = [];
    try {
      if (!cloud || !cloud.ready) { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); }
      else if (G.mode === 'race') { G.Race.draw(); cloud.renderAudio(); }
      else if (G.mode === 'libre') { G.Libre.draw(); cloud.renderAudio(); }
      else {
        G.engineHold = false;
        (G.screens[G.mode] || G.screens.home)();
        if (!G.engineHold) Snd.engine('me', 0, false, 0, false); // el banco de potencia usa el motor fuera de la carrera
        Snd.engine('rv', 0, false, 0, false); Snd.screech(0); Snd.rain(0);
      }
      if (G.mode !== lastMode) { lastMode = G.mode; G.modeAt = G.clock; }
      G.transition(); G.drawTap(); G.drawToast();
    } catch (e) { console.error(e); G.mode = 'home'; }
    requestAnimationFrame(frame);
  }
  // Con el móvil en vertical el juego se gira 90°: así se juega en horizontal aunque el giro de pantalla esté bloqueado.
  const toLogical = e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return rot ? [y / scale, G.H - x / scale] : [x / scale, y / scale];
  };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Snd.init();
    const [x, y] = toLogical(e);
    if (cloud) {
      G.tap = { x, y, at: G.clock, hit: 1 };
      if (G.mode !== 'race' && G.mode !== 'libre') Snd.click();
      // These controls only share/read a cosmetic garage link; progression stays on the server.
      if (G.mode === 'nave') {
        const b = [...G.ui].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
        if (b && b.local) { b.go(); return; }
      }
      cloud.send({ type: 'down', x, y, id: e.pointerId % 32 });
      cv.setPointerCapture(e.pointerId); return;
    }
  });
  let moveAt = 0;
  cv.addEventListener('pointermove', e => { if (cloud && e.buttons && performance.now() - moveAt > 35) { moveAt = performance.now(); cloud.send({ type: 'move', x: Math.max(0, Math.min(640, toLogical(e)[0])) }); } });
  const up = e => { cloud?.send({ type: 'up', id: e.pointerId % 32 }); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
  const keys = new Set([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'e', 'q', 'n', 'Shift']);
  addEventListener('keydown', e => { if (e.repeat || !keys.has(e.key) || !cloud?.ready) return; Snd.init(); e.preventDefault(); cloud.send({ type: 'key', key: e.key, down: true }); });
  addEventListener('keyup', e => { if (keys.has(e.key)) cloud?.send({ type: 'key', key: e.key, down: false }); });
  function resize() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    rot = innerHeight > innerWidth * 1.1;
    const sw = rot ? innerHeight : innerWidth, sh = rot ? innerWidth : innerHeight;
    scale = Math.min(sw / G.W, sh / G.H);
    cv.style.width = G.W * scale + 'px'; cv.style.height = G.H * scale + 'px';
    cv.style.transform = rot ? 'rotate(90deg)' : 'none';
    cv.width = Math.round(G.W * scale * dpr); cv.height = Math.round(G.H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();
  window.RR = G; // para pruebas automáticas
  requestAnimationFrame(frame);
})();
