// Arranque, bucle principal, entrada y escalado de pantalla.
(function () {
  'use strict';
  const G = window.G, cv = document.getElementById('game'), ctx = G.ctx = cv.getContext('2d');
  let saneRef = null, scale = 1, last = performance.now(), lastMode = G.mode, paused = false, sndHeld = false, locked = false;
  // v0.43: el módulo de la nube ya ha cargado la partida (la local si juegas sin cuenta). Antes se volvía a llamar a
  // Save.load, que en ese momento crea una partida nueva: quien jugaba sin cuenta lo perdía todo al recargar.
  if (!G.save) Save.load();
  const account = window.AccountCloud, timing = window.FrameTiming.create();
  if (!account) { const panel = document.getElementById('account'); panel.showModal(); document.getElementById('account-message').textContent = 'No se pudo cargar el inicio de sesión. Recarga para reintentar.'; }

  Cars.loadImages(); Scenes.loadImages();
  Snd.on = G.save.sound;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Cars.clear());

  // v0.74: al salir de la app (bloquear el móvil, cambiar de app) se calla todo y vuelve al volver; también suelta el acelerador
  let bgHeld = false;
  document.addEventListener('visibilitychange', () => {
    last = performance.now(); timing.reset();
    try {
      if (document.hidden) {
        G.Race && G.Race.releaseAll && G.Race.releaseAll(); G.Moto && G.Moto.silence && G.Moto.silence();
        if (G.Moto && G.Moto.input) { const m = G.Moto.input; m.gas = m.up = m.down = m.trick = 0; m.ids = {}; }
        if (G.Libre && G.Libre.input && G.Libre.input.ids) { const l = G.Libre.input; for (const id in l.ids) l[l.ids[id]] = false; l.ids = {}; l.sw = {}; }
        if (Snd.ctx && Snd.ctx.state === 'running') { Snd.ctx.suspend(); bgHeld = true; }
      } else if (bgHeld && Snd.ctx) { bgHeld = false; Snd.resume(); }
    } catch (e) {}
  });
  // v0.84: CALIDAD AUTOMÁTICA. Cada 3 s mira a cuántas imágenes por segundo va el juego. Si va a menos de 40 (o de 24 ya en ahorro), baja un paso
  // (2 alta → 1 ahorro: menos resolución y humo → 0 mínima: resolución 1×) y lo recuerda para la próxima vez.
  // Si luego va sobrado (más de 57) 12 s seguidos, vuelve a subir un paso.
  // v0.96: en AJUSTES se puede fijar a mano (BAJO 0 · MEDIO 1 · ALTO 2); entonces el automático no la toca. -1 = automática
  let fix = (() => { try { const v = localStorage.getItem('rr.qfix'); if (v !== null && +v >= 0 && +v <= 2) return +v; } catch (e) {} return -1; })();
  let qual = fix >= 0 ? fix : (() => { try { const v = localStorage.getItem('rr.q'); if (v !== null && +v >= 0 && +v <= 2) return +v; } catch (e) {} return window.DEVICE && DEVICE.low ? 1 : 2; })();
  const Q = { n: 0, sum: 0, good: 0 };
  function applyQ() { const D = window.DEVICE; if (D) { D.q = qual; D.low = qual < 2; } try { localStorage.setItem('rr.q', String(qual)); } catch (e) {} resize(); }
  function govern(ms) {
    if (document.hidden || paused || G.mode === 'title' || G.clock - (G.modeAt || 0) < 2 || ms > 700) { Q.n = 0; Q.sum = 0; return; } // al cambiar de pantalla carga imágenes: no cuenta
    Q.n++; Q.sum += ms; if (Q.sum < 3000) return;
    const fps = 1000 * Q.n / Q.sum; Q.n = 0; Q.sum = 0; G.fps = Math.round(fps);
    if (fix >= 0) return;
    if (fps < (qual === 2 ? 40 : 24) && qual > 0) { qual--; // a mínima solo si va muy mal (con ahorro de batería algunos móviles van a 30 fijos)
      Q.good = 0; applyQ(); }
    else if (fps > 57 && qual < 2) { if (++Q.good >= 4) { qual++; Q.good = 0; applyQ(); } }
    else Q.good = 0;
  }
  G.calidad = () => qual;
  G.nivel = (bajo, medio, alto) => qual === 2 ? alto : qual ? medio : bajo; // v2.0: cuánto efecto toca en esta calidad (solo dibujo: nunca física ni azar)
  G.calidadFija = () => fix;
  G.setCalidad = v => { fix = v >= 0 && v <= 2 ? v | 0 : -1; try { fix >= 0 ? localStorage.setItem('rr.qfix', String(fix)) : localStorage.removeItem('rr.qfix'); } catch (e) {}
    Q.good = 0; if (fix >= 0 && fix !== qual) { qual = fix; applyQ(); } };
  function frame(now) {
    const ms = now - last, dt = Number.isFinite(ms) && ms >= 0 && ms <= 250 ? ms / 1000 : 0; last = now; govern(ms);
    if (document.hidden) { timing.reset(); requestAnimationFrame(frame); return; }
    // v0.35: en vertical (móvil o tableta) el juego se para y no suena hasta que lo gires
    const D = window.DEVICE;
    if (D && D.portrait()) {
      timing.reset();
      if (!paused) { paused = true; G.Moto && G.Moto.silence(); Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0); if (Snd.ctx && Snd.ctx.state === 'running') { Snd.ctx.suspend(); sndHeld = true; } }
      requestAnimationFrame(frame); return;
    }
    if (paused) { timing.reset(); paused = false; if (sndHeld && Snd.ctx) Snd.resume(); sndHeld = false; }
    G.clock += dt; G.ui = []; base();
    if (G.save && G.save !== saneRef) { saneRef = G.save; Save.sanitize(G.save); } // v0.43: también la partida que llega de la nube
    try {
      if (!account || account.blocked) { timing.reset(); Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); if (G.mode === 'title' && G.Inicio && G.Inicio.on) { G.Inicio.title(); if (!account || !account.cargando) G.ui = []; } /* v2.0: la portada se mueve detrás de JUGAR */ requestAnimationFrame(frame); return; }
      const simMode = G.mode, sim = simMode === 'race' ? G.Race : simMode === 'libre' ? G.Libre : simMode === 'moto' ? G.Moto : null;
      if (sim) timing.advance(ms, step => { sim.update(step); return G.mode === simMode; });
      else timing.reset();
      if (G.mode === 'race') { G.Race.draw(); }
      else if (G.mode === 'libre') { G.Libre.draw(); }
      else if (G.mode === 'moto') { G.Moto.draw(); Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); } // v0.59: motos 49cc (su propio sonido de 2 tiempos)
      else {
        G.Moto && G.Moto.silence();
        G.engineHold = false;
        (G.screens[G.mode] || G.screens.home)();
        if (!G.engineHold) Snd.engine('me', 0, false, 0, false); // el banco de potencia usa el motor fuera de la carrera
        Snd.engine('rv', 0, false, 0, false); Snd.screech(0); Snd.rain(0);
      }
      if (G.mode !== lastMode) { lastMode = G.mode; G.modeAt = G.clock; Snd.fx && Snd.fx('whoosh', 0.2); /* v0.79 */ const ct = document.getElementById('cloud-tools'); if (ct) ct.hidden = G.SOLO_MOTOS || G.mode !== 'settings'; /* v2.0: la cuenta va por su botón de AJUSTES; la barra tapaba IDIOMA */ /* v0.28/v0.74: la barra de la cuenta solo en ajustes (en inicio va el botón CUENTA) */ G.Coleccion && G.save && G.Coleccion.alb(); G.Secretos && G.Secretos.check(); Snd.music && Snd.music(!['race', 'libre', 'moto'].includes(G.mode)); } // v0.22: no tapa los pedales
      G.transition(); G.drawTap(); G.drawToast(); G.Diag && G.Diag.frame(ms); /* v0.96: panel de desarrollo (?diag=1) */ G.Clip && G.Clip.tick(); // v0.70: últimos segundos para el clip
    } catch (e) { console.error(e); G.mode = 'home'; }
    requestAnimationFrame(frame);
  }
  // v0.35: solo horizontal (antes, en vertical, el juego se giraba 90°). En vertical sale «Gira el móvil» (js/device.js).
  const toLogical = e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return [Math.max(G.X0 + 1, Math.min(G.X1 - 1, x / scale - G.ox)), Math.max(1, Math.min(G.H - 1, y / scale - G.oy))]; // v0.74: un toque en la banda lateral cuenta como el borde
  };
  const PLAY = () => G.mode === 'race' || G.mode === 'libre' || G.mode === 'moto';
  const soltar = () => { const f = G.hold; G.hold = null; if (f) f(false); };
  const down = e => {
    if (!account || account.blocked) return;
    e.preventDefault(); Snd.init();
    if (!locked && window.DEVICE) { locked = true; window.DEVICE.lock(); } // Android: pantalla completa y bloqueo en horizontal
    if (!Snd.musStarted) { Snd.musStarted = 1; Snd.music && Snd.music(!['race', 'libre', 'moto'].includes(G.mode)); }
    let [x, y] = toLogical(e);
    { let hit = 0, best = null, bd = 99; for (let i = G.ui.length - 1; i >= 0 && !hit; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) hit = 1; // v2.0: botones de al menos 44 px para el dedo: si fallas por poco, cuenta el más cercano
      else { const mx = Math.max(0, (44 - b.w) / 2) + 2, my = Math.max(0, (44 - b.h) / 2) + 2, dx = Math.max(b.x - x, x - b.x - b.w, 0), dy = Math.max(b.y - y, y - b.y - b.h, 0); if (dx <= mx && dy <= my && dx + dy < bd) { bd = dx + dy; best = b; } } }
      if (!hit && best && !PLAY()) { x = Math.max(best.x + 1, Math.min(best.x + best.w - 1, x)); y = Math.max(best.y + 1, Math.min(best.y + best.h - 1, y)); } }
    for (let i = G.ui.length - 1; i >= 0; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      G.tap = { x, y, at: G.clock, hit: 1 };
      if (b.hold) { soltar(); G.hold = b.hold; b.hold(true); return; } // v2.0: mantener el dedo (la moto del inicio)
      if (b.drag) { drag = b.drag; drag(x); } else { G.press = { x: b.x, y: b.y, w: b.w, at: G.clock }; if (G.mode !== 'race' && G.mode !== 'libre' && G.mode !== 'moto') Snd.click(); G.snapshot(); b.go(); G.dropSnap(); } return; } }
    if (G.mode !== 'race' && G.mode !== 'libre' && G.mode !== 'moto') G.tap = { x, y, at: G.clock };
    if (G.mode === 'race') G.Race.press(x, y, e.pointerId);
    else if (G.mode === 'libre') G.Libre.press(x, y, e.pointerId);
    else if (G.mode === 'moto') G.Moto.press(x, y, e.pointerId);
  };
  // v2.0: los botones del juego actúan al bajar el dedo; si abren una ventana, al levantarlo el navegador mandaba el «click» a lo que
  // hubiera debajo (cerraba CUENTA, pulsaba ENTRAR). Un toque que empieza en el juego no pulsa nada fuera de él. detail 0 = teclado.
  let abajo = null; addEventListener('pointerdown', e => { abajo = e.target; }, true);
  addEventListener('click', e => { if (e.detail && abajo === cv && e.target !== cv) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  cv.addEventListener('pointerdown', down);
  let drag = null; // deslizador que se está arrastrando
  cv.addEventListener('pointermove', e => { if (drag) { e.preventDefault(); drag(toLogical(e)[0]); } else if (G.mode === 'libre' && G.Libre.move) { const [x, y] = toLogical(e); G.Libre.move(x, y, e.pointerId); } });
  const up = e => { if (drag && drag.fin) drag.fin(); drag = null; soltar(); if (G.mode === 'race') G.Race.release(e.pointerId); else if (G.mode === 'libre') G.Libre.release(e.pointerId); else if (G.Moto) G.Moto.release(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat || !account || account.blocked) return; Snd.init(); if (G.mode === 'race') { if (e.key === ' ') e.preventDefault(); G.Race.key(e.key, true); } else if (G.mode === 'libre') { if (e.key === ' ') e.preventDefault(); G.Libre.key(e.key, true); } else if (G.mode === 'moto') { if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault(); G.Moto.key(e.key, true); } });
  addEventListener('keyup', e => { if (G.mode === 'race') G.Race.key(e.key, false); else if (G.mode === 'libre') G.Libre.key(e.key, false); else if (G.Moto) G.Moto.key(e.key, false); });
  function resize() {
    const dpr = Math.min([1, 1.5, 2][qual], window.devicePixelRatio || 1); // v0.74: 2 de tope (con 3 el móvil se calentaba sin verse mejor) // modo ahorro: menos resolución
    // v2.0: PANTALLA COMPLETA. El lienzo ocupa toda la ventana; lo de siempre (640×360) va en el centro y el mundo sigue hasta los bordes.
    // G.X0/G.X1 (y Y0/Y1) = de dónde a dónde se ve. G.PL/G.PR = cuánto se apartan los mandos hacia las esquinas (respetando la muesca).
    scale = Math.min(innerWidth / G.W, innerHeight / G.H);
    G.ox = Math.min(140, Math.max(0, (innerWidth / scale - G.W) / 2)); G.oy = Math.min(160, Math.max(0, (innerHeight / scale - G.H) / 2));
    G.X0 = -G.ox; G.X1 = G.W + G.ox; G.Y0 = -G.oy; G.Y1 = G.H + G.oy;
    const ins = safe(); G.PL = -Math.max(0, G.ox - Math.max(2, ins[0] / scale)); G.PR = Math.max(0, G.ox - Math.max(2, ins[1] / scale));
    const w = (G.W + 2 * G.ox) * scale, h = (G.H + 2 * G.oy) * scale;
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.transform = 'none';
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); G.k0 = scale * dpr;
    base();
    G.view = { x: G.ox * G.k0, y: G.oy * G.k0, w: G.W * G.k0, h: G.H * G.k0 }; // la parte central, para clips y tarjetas
  }
  const base = () => ctx.setTransform(G.k0, 0, 0, G.k0, Math.round(G.ox * G.k0), Math.round(G.oy * G.k0));
  const probe = document.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(probe);
  const safe = () => { const s = getComputedStyle(probe); return [parseFloat(s.paddingLeft) || 0, parseFloat(s.paddingRight) || 0, parseFloat(s.paddingBottom) || 0]; };
  // Fondos, velos y barras de lado a lado: todo lo que se pinta de 0 a 640 en el lienzo principal sigue hasta el borde de la pantalla
  const FR = ctx.fillRect, DI = ctx.drawImage;
  ctx.fillRect = function (x, y, w, h) {
    if (x <= 0 && x + w >= G.W && w <= G.W + 20) { x -= G.ox + 1; w += 2 * G.ox + 2; }
    if (G.oy && w >= G.W) { if (y <= 0 && h > 0) { y -= G.oy + 1; h += G.oy + 1; } if (y + h >= G.H) h += G.oy + 1; }
    FR.call(ctx, x, y, w, h);
  };
  ctx.drawImage = function (im, a, b, w, h, x, y, dw, dh) {
    if (arguments.length === 5 && a <= 0 && a + w >= G.W && w <= G.W + 90 && h >= G.H * 0.7) { const s = Math.max((G.W + 2 * G.ox) / G.W, (G.H + 2 * G.oy) / G.H); DI.call(ctx, im, a - w * (s - 1) / 2, b - h * (s - 1) / 2, w * s, h * s); }
    else if (arguments.length === 9 && x <= 0 && x + dw >= G.W && dw <= G.W + 90 && dh >= G.H * 0.7) { const s = Math.max((G.W + 2 * G.ox) / G.W, (G.H + 2 * G.oy) / G.H); DI.call(ctx, im, a, b, w, h, x - dw * (s - 1) / 2, y - dh * (s - 1) / 2, dw * s, dh * s); }
    else DI.apply(ctx, arguments);
  };
  addEventListener('resize', resize); applyQ();
  window.RR = G; // para pruebas automáticas
  requestAnimationFrame(frame);
})();
