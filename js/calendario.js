// v0.44: CALENDARIO DE 7 DÍAS. Cada día que entras, una casilla con su premio (el séptimo, el gordo). Si faltas un día,
// sigues donde estabas (v2.0; antes volvías al día 1). Sustituye al aviso de «Premio diario: +N diamantes». El premio queda pendiente hasta que lo recoges.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const mi = (n, v) => G.Eco && G.Eco.on && G.save ? G.Eco.min(n) : v; // v2.0: el dinero va con tu etapa (minutos de juego), no regala motos
  const DIAS = [{ g: 5 }, { get m() { return mi(2, 3000); } }, { g: 8 }, { get m() { return mi(3, 6000); } }, { g: 12 }, { get m() { return mi(4, 10000); } }, { g: 25, get m() { return mi(6, 15000); }, top: 1 }];
  const txt = r => [r.g ? r.g + ' ♦' : '', r.m ? G.money(r.m) : ''].filter(Boolean).join(' + ');
  G.Cal = { DIAS, txt }; // v0.79: para los avisos de la app
  Save.daily = function () {
    const d = Save.dayOf(Date.now()), D = G.save.daily;
    if (D.day === d) return 0;
    if (!this.clockOK()) { G.toast && G.toast('⏰ La hora del móvil no cuadra: el premio diario espera a la hora real', '#ffb347'); return 0; }
    D.streak = (D.streak | 0) + 1; /* v2.0: si faltas un día, sigues donde estabas */ D.day = d; D.pend = (D.streak - 1) % 7; this.write();
    return 0; // el aviso lo da el calendario
  };
  function recoger() {
    const D = G.save.daily, k = D.pend; if (k == null) return;
    const r = DIAS[k]; if (r.g) Save.gemsEarn(r.g); if (r.m) Save.earn(r.m);
    D.pend = null; D.got = (D.got | 0) + 1; Save.write(); Snd.gem(); if (r.top) Snd.fx('fanfarria', 0.6); G.vib && G.vib([30, 40, 60]);
    G.toast('🎁 Día ' + (k + 1) + ': +' + txt(r), '#bff1ff'); ui.closeAt = G.clock;
    if (root.AccountCloud && AccountCloud.flush) try { AccountCloud.flush(); } catch (e) { /* sin nube */ }
  }
  const ui = { closeAt: -9 };
  function panel() {
    const c = G.ctx, D = G.save.daily, k = D.pend, t = G.clock;
    G.hit(0, 0, W, H, () => {});
    c.fillStyle = 'rgba(2,5,9,.84)'; c.fillRect(0, 0, W, H);
    G.panel(20, 40, 600, 290, 0.98);
    G.outlined('🎁 PREMIO DIARIO', W / 2, 74, 24, G.COL.GOLD, 'center', 5);
    G.text('El séptimo es el gordo. Si faltas un día, sigues donde estabas.', W / 2, 94, 11, G.COL.MUTED, 'center', 700);
    DIAS.forEach((r, i) => {
      const big = i === 6, w = big ? 112 : 70, x = 34 + i * 76, y = 110, h = 150, done = i < k, now = i === k;
      const p = 0.5 + 0.5 * Math.sin(t * 5);
      c.save(); if (now) { c.shadowColor = G.COL.GOLD; c.shadowBlur = 10 + 10 * p; }
      G.rr(x, y, w, h, 10); c.fillStyle = now ? 'rgba(255,211,107,.16)' : done ? 'rgba(77,255,154,.08)' : 'rgba(10,15,22,.9)'; c.fill();
      c.lineWidth = now ? 3 : 1.2; c.strokeStyle = now ? G.COL.GOLD : done ? 'rgba(77,255,154,.5)' : big ? 'rgba(255,211,107,.5)' : '#2c3a4a'; c.stroke(); c.restore();
      G.text('DÍA ' + (i + 1), x + w / 2, y + 20, 12, now ? G.COL.GOLD : '#ffffff', 'center', 900);
      const cy = y + 66;
      if (r.g) { G.gemIcon ? G.gemIcon(x + w / 2 - (r.m ? 14 : 0), cy - (r.m ? 8 : 0), big ? 16 : 13) : 0; }
      if (r.m && !r.g) { c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(x + w / 2, cy, 13, 0, 7); c.fill(); G.text('€', x + w / 2, cy + 5, 15, '#5a3a00', 'center', 900); }
      if (r.m && r.g) { c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(x + w / 2 + 18, cy + 8, 12, 0, 7); c.fill(); G.text('€', x + w / 2 + 18, cy + 13, 14, '#5a3a00', 'center', 900); }
      G.text(r.g ? '+' + r.g + ' ♦' : '', x + w / 2, y + 108, big ? 15 : 13, '#bff1ff', 'center', 900, true);
      G.text(r.m ? '+' + G.money(r.m) : '', x + w / 2, y + (r.g ? 126 : 108), big ? 12 : 12, G.COL.GOLD, 'center', 800, true);
      if (done) { c.fillStyle = 'rgba(5,9,14,.55)'; G.rr(x, y, w, h, 10); c.fill(); G.outlined('✔', x + w / 2, y + 86, 34, G.COL.GREEN, 'center', 4); }
      if (big && !done) G.text('👑', x + w - 14, y + 18, 14, '#ffffff', 'center', 700);
    });
    G.button(W / 2 - 120, 272, 240, 44, 'RECOGER DÍA ' + (k + 1), 'green', recoger, 18);
  }
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    const s = G.save, D = s && s.daily;
    if (G.mode === 'home' && D && D.pend != null && (s.tut.race || (s.guia && s.guia.intro))) panel();
    return r;
  };
  G.Calendario = { DIAS, recoger };
})(window);
