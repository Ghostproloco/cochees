// Arranque, bucle principal, entrada y escalado de pantalla.
(function () {
  'use strict';
  const G = window.G, cv = document.getElementById('game'), ctx = G.ctx = cv.getContext('2d');
  let saneRef = null, scale = 1, last = performance.now(), lastMode = G.mode, paused = false, sndHeld = false, locked = false;
  // v0.43: el módulo de la nube ya ha cargado la partida (la local si juegas sin cuenta). Antes se volvía a llamar a
  // Save.load, que en ese momento crea una partida nueva: quien jugaba sin cuenta lo perdía todo al recargar.
  if (!G.save) Save.load();
  const account = window.AccountCloud;
  if (!account) { const panel = document.getElementById('account'); panel.showModal(); document.getElementById('account-message').textContent = 'No se pudo cargar el inicio de sesión. Recarga para reintentar.'; }

  Cars.loadImages(); Scenes.loadImages();
  Snd.on = G.save.sound;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Cars.clear());

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // v0.35: en vertical (móvil o tableta) el juego se para y no suena hasta que lo gires
    const D = window.DEVICE;
    if (D && D.portrait()) {
      if (!paused) { paused = true; G.Moto && G.Moto.silence(); Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0); if (Snd.ctx && Snd.ctx.state === 'running') { Snd.ctx.suspend(); sndHeld = true; } }
      requestAnimationFrame(frame); return;
    }
    if (paused) { paused = false; if (sndHeld && Snd.ctx) Snd.ctx.resume(); sndHeld = false; }
    G.clock += dt; G.ui = [];
    if (G.save && G.save !== saneRef) { saneRef = G.save; Save.sanitize(G.save); } // v0.43: también la partida que llega de la nube
    try {
      if (!account || account.blocked) { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); requestAnimationFrame(frame); return; }
      if (G.mode === 'race') { G.Race.update(dt); G.Race.draw(); }
      else if (G.mode === 'libre') { G.Libre.update(dt); G.Libre.draw(); }
      else if (G.mode === 'moto') { G.Moto.update(dt); G.Moto.draw(); Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); } // v0.59: motos 49cc (su propio sonido de 2 tiempos)
      else {
        G.Moto && G.Moto.silence();
        G.engineHold = false;
        (G.screens[G.mode] || G.screens.home)();
        if (!G.engineHold) Snd.engine('me', 0, false, 0, false); // el banco de potencia usa el motor fuera de la carrera
        Snd.engine('rv', 0, false, 0, false); Snd.screech(0); Snd.rain(0);
      }
      if (G.mode !== lastMode) { lastMode = G.mode; G.modeAt = G.clock; const ct = document.getElementById('cloud-tools'); if (ct) ct.hidden = !['home', 'settings'].includes(G.mode); /* v0.28: la barra de la cuenta solo en inicio y ajustes */ G.Coleccion && G.save && G.Coleccion.alb(); G.Secretos && G.Secretos.check(); Snd.music && Snd.music(!['race', 'libre', 'moto'].includes(G.mode)); } // v0.22: no tapa los pedales
      G.transition(); G.drawTap(); G.drawToast(); G.Clip && G.Clip.tick(); // v0.70: últimos segundos para el clip
    } catch (e) { console.error(e); G.mode = 'home'; }
    requestAnimationFrame(frame);
  }
  // v0.35: solo horizontal (antes, en vertical, el juego se giraba 90°). En vertical sale «Gira el móvil» (js/device.js).
  const toLogical = e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return [x / scale, y / scale];
  };
  cv.addEventListener('pointerdown', e => {
    if (!account || account.blocked) return;
    e.preventDefault(); Snd.init();
    if (!locked && window.DEVICE) { locked = true; window.DEVICE.lock(); } // Android: pantalla completa y bloqueo en horizontal if (!Snd.musStarted) { Snd.musStarted = 1; Snd.music && Snd.music(!['race', 'libre'].includes(G.mode)); }
    const [x, y] = toLogical(e);
    for (let i = G.ui.length - 1; i >= 0; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      G.tap = { x, y, at: G.clock, hit: 1 };
      if (b.drag) { drag = b.drag; drag(x); } else { G.press = { x: b.x, y: b.y, w: b.w, at: G.clock }; if (G.mode !== 'race' && G.mode !== 'libre' && G.mode !== 'moto') Snd.click(); G.snapshot(); b.go(); G.dropSnap(); } return; } }
    if (G.mode !== 'race' && G.mode !== 'libre' && G.mode !== 'moto') G.tap = { x, y, at: G.clock };
    if (G.mode === 'race') G.Race.press(x, y, e.pointerId);
    else if (G.mode === 'libre') G.Libre.press(x, y, e.pointerId);
    else if (G.mode === 'moto') G.Moto.press(x, y, e.pointerId);
  });
  let drag = null; // deslizador que se está arrastrando
  cv.addEventListener('pointermove', e => { if (drag) { e.preventDefault(); drag(toLogical(e)[0]); } else if (G.mode === 'libre' && G.Libre.move) { const [x, y] = toLogical(e); G.Libre.move(x, y, e.pointerId); } });
  const up = e => { drag = null; if (G.mode === 'race') G.Race.release(e.pointerId); else if (G.mode === 'libre') G.Libre.release(e.pointerId); else if (G.Moto) G.Moto.release(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat || !account || account.blocked) return; Snd.init(); if (G.mode === 'race') { if (e.key === ' ') e.preventDefault(); G.Race.key(e.key, true); } else if (G.mode === 'libre') { if (e.key === ' ') e.preventDefault(); G.Libre.key(e.key, true); } else if (G.mode === 'moto') { if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault(); G.Moto.key(e.key, true); } });
  addEventListener('keyup', e => { if (G.mode === 'race') G.Race.key(e.key, false); else if (G.mode === 'libre') G.Libre.key(e.key, false); else if (G.Moto) G.Moto.key(e.key, false); });
  function resize() {
    const D = window.DEVICE, dpr = Math.min(D && D.low ? 2 : 3, window.devicePixelRatio || 1); // modo ahorro: menos resolución
    scale = Math.min(innerWidth / G.W, innerHeight / G.H);
    cv.style.width = G.W * scale + 'px'; cv.style.height = G.H * scale + 'px';
    cv.style.transform = 'none';
    cv.width = Math.round(G.W * scale * dpr); cv.height = Math.round(G.H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();
  window.RR = G; // para pruebas automáticas
  requestAnimationFrame(frame);
})();
