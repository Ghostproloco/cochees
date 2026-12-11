// Arranque, bucle principal, entrada y escalado de pantalla.
(function () {
  'use strict';
  const G = window.G, cv = document.getElementById('game'), ctx = G.ctx = cv.getContext('2d');
  let scale = 1, rot = false, last = performance.now(), lastMode = G.mode;
  Save.load();
  const account = window.AccountCloud;
  if (!account) { const panel = document.getElementById('account'); panel.showModal(); document.getElementById('account-message').textContent = 'No se pudo cargar el inicio de sesión. Recarga para reintentar.'; }

  Cars.loadImages(); Scenes.loadImages();
  Snd.on = G.save.sound;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Cars.clear());

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    G.clock += dt; G.ui = [];
    try {
      if (!account || account.blocked) { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); requestAnimationFrame(frame); return; }
      if (G.mode === 'race') { G.Race.update(dt); G.Race.draw(); }
      else if (G.mode === 'libre') { G.Libre.update(dt); G.Libre.draw(); }
      else {
        G.engineHold = false;
        (G.screens[G.mode] || G.screens.home)();
        if (!G.engineHold) Snd.engine('me', 0, false, 0, false); // el banco de potencia usa el motor fuera de la carrera
        Snd.engine('rv', 0, false, 0, false); Snd.screech(0); Snd.rain(0);
      }
      if (G.mode !== lastMode) { lastMode = G.mode; G.modeAt = G.clock; const ct = document.getElementById('cloud-tools'); if (ct) ct.hidden = !['home', 'settings'].includes(G.mode); /* v0.28: la barra de la cuenta solo en inicio y ajustes */ G.Coleccion && G.save && G.Coleccion.alb(); G.Secretos && G.Secretos.check(); Snd.music && Snd.music(!['race', 'libre'].includes(G.mode)); } // v0.22: no tapa los pedales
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
    if (!account || account.blocked) return;
    e.preventDefault(); Snd.init(); if (!Snd.musStarted) { Snd.musStarted = 1; Snd.music && Snd.music(!['race', 'libre'].includes(G.mode)); }
    const [x, y] = toLogical(e);
    for (let i = G.ui.length - 1; i >= 0; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      G.tap = { x, y, at: G.clock, hit: 1 };
      if (b.drag) { drag = b.drag; drag(x); } else { G.press = { x: b.x, y: b.y, w: b.w, at: G.clock }; if (G.mode !== 'race' && G.mode !== 'libre') Snd.click(); G.snapshot(); b.go(); G.dropSnap(); } return; } }
    if (G.mode !== 'race' && G.mode !== 'libre') G.tap = { x, y, at: G.clock };
    if (G.mode === 'race') G.Race.press(x, y, e.pointerId);
    else if (G.mode === 'libre') G.Libre.press(x, y, e.pointerId);
  });
  let drag = null; // deslizador que se está arrastrando
  cv.addEventListener('pointermove', e => { if (drag) { e.preventDefault(); drag(toLogical(e)[0]); } else if (G.mode === 'libre' && G.Libre.move) { const [x, y] = toLogical(e); G.Libre.move(x, y, e.pointerId); } });
  const up = e => { drag = null; if (G.mode === 'race') G.Race.release(e.pointerId); else if (G.mode === 'libre') G.Libre.release(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat || !account || account.blocked) return; Snd.init(); if (G.mode === 'race') { if (e.key === ' ') e.preventDefault(); G.Race.key(e.key, true); } else if (G.mode === 'libre') { if (e.key === ' ') e.preventDefault(); G.Libre.key(e.key, true); } });
  addEventListener('keyup', e => { if (G.mode === 'race') G.Race.key(e.key, false); else if (G.mode === 'libre') G.Libre.key(e.key, false); });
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
