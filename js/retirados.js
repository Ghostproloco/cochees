// v0.48: aviso de COCHES RETIRADOS. Algunos coches se quitaron del juego porque se parecían demasiado a modelos reales.
// Save.retirar() ya devolvió su precio y el de sus mejoras; aquí solo se enseña qué se quitó y cuánto se devolvió.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  function ok() { G.save.retirados = null; Save.write(); Snd.cash && Snd.cash(); }
  function panel(L) {
    const c = G.ctx, tot = L.reduce((a, r) => a + (r.money || 0), 0);
    G.hit(0, 0, W, H, () => {});
    c.fillStyle = 'rgba(2,5,9,.84)'; c.fillRect(0, 0, W, H);
    G.panel(60, 46, 520, 270, 0.98);
    G.outlined('🚗 COCHES RETIRADOS', W / 2, 82, 22, G.COL.GOLD, 'center', 5);
    G.text('Hemos quitado del juego algunos coches que se parecían demasiado a modelos reales.', W / 2, 104, 10.5, G.COL.MUTED, 'center', 700);
    G.text('Te devolvemos lo que pagaste por ellos y por sus mejoras:', W / 2, 119, 10.5, G.COL.MUTED, 'center', 700);
    const show = L.slice(0, 6);
    show.forEach((r, i) => {
      const y = 146 + i * 18;
      G.text(r.name, 150, y, 12, '#ffffff', 'left', 800);
      G.text('+' + G.money(r.money || 0), 490, y, 12, G.COL.GREEN, 'right', 900);
    });
    if (L.length > show.length) G.text('y ' + (L.length - show.length) + ' más', W / 2, 146 + show.length * 18, 10.5, G.COL.MUTED, 'center', 700);
    G.text('TOTAL: +' + G.money(tot), W / 2, 268, 15, G.COL.GOLD, 'center', 900, true);
    G.button(W / 2 - 110, 278, 220, 32, 'ENTENDIDO', 'green', ok, 15);
  }
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    const L = G.save && G.save.retirados;
    if (G.mode === 'home' && Array.isArray(L) && L.length) panel(L);
    return r;
  };
})(window);
