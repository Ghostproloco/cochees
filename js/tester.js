// v0.80: REGALO DE TESTER. Solo en la app de Android mientras está en prueba cerrada (Google Play).
// Una vez por partida: un Shogun Kiba 180 «edición tester» (con sus colores), 50 diamantes y 20.000 €. Todo es del juego (virtual).
// Para apagarlo cuando la app salga para todo el mundo: ACTIVO = false (ver NOTAS v0.80).
(function (root) {
  'use strict';
  const G = root.G;
  const ACTIVO = true;
  const CAR = 's180', GEMS = 50, MONEY = 20000;
  const LOOK = { paint: '#f4f4f4', finish: 'perla', wheel: 'dish', rim: '#d4a93a', kit: 'drift', neon: 'rosa', height: 1, sticker: 'japo', stickerColor: '#e63946' };
  // en la app (o para probar en el navegador con ?tester=1)
  const enApp = () => !!root.RRNative || /[?&]tester=1/.test((root.location && root.location.search) || '');
  const pendiente = () => !!(ACTIVO && enApp() && G.save && !G.save.testerPack && root.Cars && Cars.BODIES[CAR]);
  function recoger() {
    const s = G.save; if (!pendiente()) return;
    const ya = !!s.cars[CAR];
    if (!ya) s.cars[CAR] = { look: Object.assign(Cars.defaultCfg(CAR), LOOK), up: {} };
    Save.gemsEarn(GEMS); Save.earn(ya ? MONEY + Cars.BODIES[CAR].price : MONEY); // si ya lo tenías, te damos lo que vale
    s.testerPack = Date.now(); Save.write();
    Snd.gem && Snd.gem(); Snd.fx && Snd.fx('fanfarria', 0.6); G.vib && G.vib([30, 40, 60]);
    G.toast('🎁 ¡Regalo de tester recogido! ' + (ya ? 'Ya tenías el Kiba 180: te damos su valor.' : 'El Kiba 180 ya está en tu garaje.'), G.COL.GREEN);
    if (root.AccountCloud && AccountCloud.flush) try { AccountCloud.flush(); } catch (e) { /* sin nube */ }
  }
  function panel() {
    const c = G.ctx, W = G.W, H = G.H, t = G.clock;
    c.fillStyle = 'rgba(2,5,9,.84)'; c.fillRect(0, 0, W, H); G.hit(0, 0, W, H, () => {});
    G.panel(60, 34, 520, 296, 0.98);
    G.outlined('🎁 REGALO DE TESTER', W / 2, 70, 24, G.COL.GOLD, 'center', 5);
    G.text('Gracias por probar Zona Azul en Android antes que nadie.', W / 2, 92, 12, '#ffffff', 'center', 700);
    // el coche, con brillo
    const b = Cars.BODIES[CAR], cfg = Object.assign(Cars.defaultCfg(CAR), LOOK);
    c.save(); c.shadowColor = '#ff4fd8'; c.shadowBlur = 14 + 8 * Math.sin(t * 4);
    Cars.draw(c, cfg, W / 2 + b.L * Cars.K * 0.5 * 1.15, 192, 1.15, 0, {}); c.restore();
    G.text(Cars.fullName(CAR) + ' · edición tester', W / 2, 222, 14, '#ffffff', 'center', 900, true);
    G.text('+' + GEMS + ' ♦', W / 2 - 70, 250, 18, '#bff1ff', 'center', 900, true);
    G.text('+' + G.money(MONEY), W / 2 + 60, 250, 18, G.COL.GOLD, 'center', 900, true);
    G.text('Dinero y diamantes del juego. Solo una vez por partida.', W / 2, 270, 10, G.COL.MUTED, 'center', 700);
    G.button(W / 2 - 120, 280, 240, 40, 'RECOGER REGALO', 'green', recoger, 17);
  }
  const home = G.screens.home;
  if (home) G.screens.home = function () {
    const r = home.apply(this, arguments);
    const s = G.save;
    // v0.81: el juego cambia de nombre. Aviso una sola vez a quien ya jugaba (tenía la primera carrera hecha).
    if (G.mode === 'home' && s && !s.nombreZA && G.clock - (G.modeAt || 0) > 1.2) {
      s.nombreZA = 1; if (root.Save && Save.write) Save.write();
      if (s.tut && s.tut.race && G.toast) G.toast('🔵 Redline Rush ahora se llama ZONA AZUL. Tu garaje y tus coches siguen igual.', '#2fd6ff');
    }
    if (G.mode !== 'home' || !pendiente() || !s.tut || !(s.tut.race || (s.guia && s.guia.intro)) || G.clock - (G.modeAt || 0) < 0.6) return r;
    if (G.ui.some(u => !u.x && !u.y && u.w >= G.W && u.h >= G.H)) return r; // hay otra ventana encima (calendario, avisos…): después
    panel();
    return r;
  };
  G.Tester = { ACTIVO, pendiente, recoger, CAR, GEMS, MONEY };
})(window);
