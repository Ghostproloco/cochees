// v0.93: ICONOS DIBUJADOS. Sustituyen a los emojis en botones, casillas y barras (los emojis cambian según el móvil
// y hacían que el menú pareciera una plantilla). Cada icono se dibuja en una caja de 24×24 y se escala.
// G.icon(nombre, cx, cy, tamaño, color[, fondo]) · G.iconOf('🏁') → 'flag' · G.splitIcon('🏁 ARRANCÓN') → ['flag', 'ARRANCÓN']
(function (root) {
  'use strict';
  const G = root.G;
  const P = {
    flag(c, k) { // bandera de cuadros
      line(c, 5, 3, 5, 22);
      c.beginPath(); c.rect(6, 4, 14, 10); c.fill();
      c.save(); c.fillStyle = k.bg; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(6 + i * 3.5, 4 + j * 5, 3.5, 5); c.restore();
    },
    crew(c, k) { // dos pilotos
      const man = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - r * 1.9, 23); c.quadraticCurveTo(x - r * 1.9, y + r * 1.4, x, y + r * 1.4); c.quadraticCurveTo(x + r * 1.9, y + r * 1.4, x + r * 1.9, 23); c.closePath(); c.fill(); };
      man(16, 7.5, 3.6); c.save(); c.lineWidth = 2.2; c.strokeStyle = k.bg; c.beginPath(); c.arc(8.5, 9.5, 4.3, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 23); c.quadraticCurveTo(0.4, 15.5, 8.5, 15.5); c.quadraticCurveTo(16.6, 15.5, 17, 23); c.stroke(); c.restore(); man(8.5, 9.5, 4.3);
    },
    flame(c) {
      c.beginPath(); c.moveTo(12, 2); c.bezierCurveTo(14, 7, 20, 9, 19, 15); c.bezierCurveTo(18.5, 20, 15, 22.5, 12, 22.5); c.bezierCurveTo(8, 22.5, 4.5, 19.5, 5, 15);
      c.bezierCurveTo(5.4, 11.5, 8, 10, 8.5, 7); c.bezierCurveTo(10, 9, 10.5, 10.5, 10.4, 12.5); c.bezierCurveTo(12.5, 10, 12.8, 6, 12, 2); c.closePath(); c.fill();
    },
    jump(c) { // rampa y trayectoria del salto
      c.beginPath(); c.moveTo(1.5, 22.5); c.lineTo(10.5, 22.5); c.lineTo(10.5, 14.5); c.closePath(); c.fill();
      c.save(); c.setLineDash([2.6, 2.4]); c.beginPath(); c.moveTo(11, 13.5); c.quadraticCurveTo(15.5, 1.5, 20.5, 13); c.stroke(); c.restore();
      c.beginPath(); c.moveTo(22.8, 18.5); c.lineTo(17.6, 14.4); c.lineTo(23, 11.8); c.closePath(); c.fill(); c.fillRect(13, 21, 10, 1.8);
    },
    wrench(c, k) {
      c.save(); c.translate(12, 12); c.rotate(-Math.PI / 4);
      c.beginPath(); c.roundRect(-2, -2, 4, 13, 2); c.fill();
      c.beginPath(); c.arc(0, -6, 5.5, 0, 7); c.fill();
      c.fillStyle = k.bg; c.fillRect(-2, -13, 4, 7); c.restore();
    },
    target(c) { ring(c, 12, 12, 9.5); ring(c, 12, 12, 5.5); c.beginPath(); c.arc(12, 12, 2, 0, 7); c.fill(); },
    user(c, k) { helmet(c, 12, 9.5, 6.5, k); c.beginPath(); c.moveTo(3.5, 23); c.quadraticCurveTo(12, 13, 20.5, 23); c.closePath(); c.fill(); },
    gear(c, k) {
      c.save(); c.translate(12, 12); c.beginPath();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 7.4 : 10; c.lineTo(Math.cos(a - 0.18) * r, Math.sin(a - 0.18) * r); c.lineTo(Math.cos(a + 0.18) * r, Math.sin(a + 0.18) * r); }
      c.closePath(); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); c.restore();
    },
    chat(c) { c.beginPath(); c.roundRect(2, 3.5, 20, 13.5, 4); c.fill(); c.beginPath(); c.moveTo(7, 16); c.lineTo(6, 22); c.lineTo(12.5, 16); c.closePath(); c.fill(); },
    city(c, k) {
      c.beginPath(); c.rect(1.5, 12, 5, 11); c.rect(7, 5, 6, 18); c.rect(14, 9, 4, 14); c.rect(18.5, 13.5, 4, 9.5); c.fill();
      c.save(); c.fillStyle = k.bg; for (let y = 7.5; y < 21; y += 3.2) { c.fillRect(8.4, y, 1.3, 1.6); c.fillRect(10.4, y, 1.3, 1.6); } c.restore();
    },
    cart(c) { c.beginPath(); c.moveTo(1.5, 4); c.lineTo(5, 4); c.lineTo(7.5, 15.5); c.lineTo(19.5, 15.5); c.lineTo(21.5, 7.5); c.lineTo(6.2, 7.5); c.stroke(); c.beginPath(); c.arc(9, 20, 2, 0, 7); c.arc(18, 20, 2, 0, 7); c.fill(); },
    gift(c, k) { c.beginPath(); c.rect(3, 10, 18, 12); c.rect(2, 7, 20, 4); c.fill(); c.fillStyle = k.bg; c.fillRect(10.8, 7, 2.4, 15); c.fillRect(2, 11, 20, 1.2);
      c.fillStyle = k.col; c.beginPath(); c.ellipse(9, 5, 3.4, 2.2, 0.5, 0, 7); c.ellipse(15, 5, 3.4, 2.2, -0.5, 0, 7); c.fill(); },
    card(c, k) { c.beginPath(); c.roundRect(1.5, 5, 21, 14.5, 2.5); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(7.5, 11, 2.6, 0, 7); c.fill(); c.fillRect(4, 14.5, 7, 2.2); c.fillRect(13, 9, 7, 1.8); c.fillRect(13, 12.5, 7, 1.8); c.fillRect(13, 16, 4.5, 1.8); },
    moto(c, k) {
      ring(c, 5.5, 16.5, 4); ring(c, 18.5, 16.5, 4);
      c.beginPath(); c.moveTo(5.5, 16.5); c.lineTo(9, 10.5); c.lineTo(15.5, 10.5); c.lineTo(18.5, 16.5); c.moveTo(15.5, 10.5); c.lineTo(14, 5.5); c.lineTo(17, 5); c.stroke();
      c.beginPath(); c.moveTo(7.5, 10); c.lineTo(13.5, 8); c.lineTo(15, 11); c.lineTo(9, 12); c.closePath(); c.fill();
    },
    lock(c, k) { c.beginPath(); c.roundRect(4, 10.5, 16, 12, 2.5); c.fill(); c.beginPath(); c.arc(12, 10.5, 5, Math.PI, 0); c.stroke(); c.fillStyle = k.bg; c.fillRect(11, 14.5, 2, 4); },
    unlock(c, k) { c.beginPath(); c.roundRect(4, 10.5, 16, 12, 2.5); c.fill(); c.beginPath(); c.arc(17, 7.5, 4.5, Math.PI, 0.1); c.stroke(); c.fillStyle = k.bg; c.fillRect(11, 14.5, 2, 4); },
    check(c) { c.save(); c.lineWidth *= 1.35; c.beginPath(); c.moveTo(3.5, 12.5); c.lineTo(9.5, 18.5); c.lineTo(20.5, 5.5); c.stroke(); c.restore(); },
    cross(c) { c.save(); c.lineWidth *= 1.35; c.beginPath(); c.moveTo(5, 5); c.lineTo(19, 19); c.moveTo(19, 5); c.lineTo(5, 19); c.stroke(); c.restore(); },
    trophy(c) { c.beginPath(); c.moveTo(6, 3); c.lineTo(18, 3); c.lineTo(17.5, 10); c.quadraticCurveTo(12, 17, 6.5, 10); c.closePath(); c.fill(); c.fillRect(10.8, 13, 2.4, 5); c.fillRect(7, 18.5, 10, 3);
      c.beginPath(); c.moveTo(6, 5); c.quadraticCurveTo(1.5, 5, 3, 9); c.quadraticCurveTo(4.5, 11.5, 7, 11); c.moveTo(18, 5); c.quadraticCurveTo(22.5, 5, 21, 9); c.quadraticCurveTo(19.5, 11.5, 17, 11); c.stroke(); },
    medal(c, k) { c.beginPath(); c.moveTo(6, 1.5); c.lineTo(10.5, 1.5); c.lineTo(13, 9); c.lineTo(9, 10); c.closePath(); c.moveTo(18, 1.5); c.lineTo(13.5, 1.5); c.lineTo(11, 9); c.lineTo(15, 10); c.closePath(); c.fill();
      c.beginPath(); c.arc(12, 15.5, 6.8, 0, 7); c.fill(); c.fillStyle = k.bg; star(c, 12, 15.6, 3.6, 1.6); c.fill(); },
    star(c) { star(c, 12, 12.8, 10.5, 4.4); c.fill(); },
    palette(c, k) { c.beginPath(); c.moveTo(12, 2.5); c.bezierCurveTo(4, 2.5, 1.5, 9, 2.5, 14); c.bezierCurveTo(3.5, 19, 8, 22, 12, 21.5); c.bezierCurveTo(14.5, 21, 14, 18.5, 13, 17.5);
      c.bezierCurveTo(12, 16, 13, 14, 15.5, 14.5); c.bezierCurveTo(19, 15, 22, 13.5, 21.5, 10); c.bezierCurveTo(21, 5, 17, 2.5, 12, 2.5); c.closePath(); c.fill();
      c.fillStyle = k.bg; [[7, 9], [11, 6], [16, 7.5], [6.5, 14]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); }); },
    toolbox(c, k) { c.beginPath(); c.rect(2, 9, 20, 12); c.fill(); c.beginPath(); c.moveTo(8, 9); c.lineTo(8, 5); c.lineTo(16, 5); c.lineTo(16, 9); c.stroke(); c.fillStyle = k.bg; c.fillRect(2, 13.5, 20, 1.6); c.fillRect(10.5, 12.5, 3, 3.6); },
    clock(c) { ring(c, 12, 13.5, 8.5); c.fillRect(10, 1.5, 4, 2.4); c.beginPath(); c.moveTo(12, 13.5); c.lineTo(12, 8.5); c.moveTo(12, 13.5); c.lineTo(15.5, 15.5); c.stroke(); },
    crown(c) { c.beginPath(); c.moveTo(2.5, 19); c.lineTo(2.5, 7); c.lineTo(8, 12); c.lineTo(12, 4.5); c.lineTo(16, 12); c.lineTo(21.5, 7); c.lineTo(21.5, 19); c.closePath(); c.fill(); c.fillRect(2.5, 20, 19, 2.2); },
    warn(c, k) { c.beginPath(); c.moveTo(12, 2.5); c.lineTo(22.5, 21); c.lineTo(1.5, 21); c.closePath(); c.fill(); c.fillStyle = k.bg; c.fillRect(11, 8.5, 2, 6.5); c.fillRect(11, 16.8, 2, 2); },
    key(c) { ring(c, 7.5, 12, 4.5); c.beginPath(); c.moveTo(12, 12); c.lineTo(22, 12); c.moveTo(18.5, 12); c.lineTo(18.5, 16); c.moveTo(21.5, 12); c.lineTo(21.5, 15); c.stroke(); },
    tag(c, k) { c.beginPath(); c.moveTo(2.5, 4); c.lineTo(12, 3); c.lineTo(21.5, 12.5); c.lineTo(12.5, 21.5); c.lineTo(3, 12); c.closePath(); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(7.5, 8, 1.9, 0, 7); c.fill(); },
    camera(c, k) { c.beginPath(); c.roundRect(2, 7, 20, 14, 2.5); c.fill(); c.fillRect(8, 4, 8, 4); c.fillStyle = k.bg; c.beginPath(); c.arc(12, 14, 4.2, 0, 7); c.fill(); c.fillStyle = k.col; c.beginPath(); c.arc(12, 14, 2.2, 0, 7); c.fill(); },
    share(c) { c.beginPath(); c.moveTo(12, 15); c.lineTo(12, 3); c.moveTo(7, 7.5); c.lineTo(12, 2.5); c.lineTo(17, 7.5); c.moveTo(8, 10.5); c.lineTo(4, 10.5); c.lineTo(4, 21.5); c.lineTo(20, 21.5); c.lineTo(20, 10.5); c.lineTo(16, 10.5); c.stroke(); },
    link(c) { c.save(); c.translate(12, 12); c.rotate(-Math.PI / 4); c.beginPath(); c.roundRect(-9.5, -3.6, 10, 7.2, 3.6); c.roundRect(-0.5, -3.6, 10, 7.2, 3.6); c.stroke(); c.restore(); },
    search(c) { ring(c, 10, 10, 6.5); c.save(); c.lineWidth *= 1.4; c.beginPath(); c.moveTo(15, 15); c.lineTo(21, 21); c.stroke(); c.restore(); },
    bell(c) { c.beginPath(); c.moveTo(4, 18); c.lineTo(6, 15); c.lineTo(6, 10); c.quadraticCurveTo(6, 4, 12, 4); c.quadraticCurveTo(18, 4, 18, 10); c.lineTo(18, 15); c.lineTo(20, 18); c.closePath(); c.fill(); c.beginPath(); c.arc(12, 20, 2.3, 0, 7); c.fill(); },
    bolt(c) { c.beginPath(); c.moveTo(14, 1.5); c.lineTo(4.5, 13.5); c.lineTo(11, 13.5); c.lineTo(9.5, 22.5); c.lineTo(19.5, 10); c.lineTo(13, 10); c.closePath(); c.fill(); },
    coin(c, k) { c.beginPath(); c.arc(12, 12, 9.5, 0, 7); c.fill(); c.fillStyle = k.bg; c.font = '900 13px sans-serif'; c.textAlign = 'center'; c.fillText('€', 12, 16.5); },
    fuel(c, k) { c.beginPath(); c.roundRect(3, 3, 12, 19, 2); c.fill(); c.fillStyle = k.bg; c.fillRect(5.5, 5.5, 7, 5); c.beginPath(); c.moveTo(15, 8); c.lineTo(19, 11); c.lineTo(19, 18); c.quadraticCurveTo(19, 20, 21, 20); c.stroke(); },
    play(c) { c.beginPath(); c.moveTo(6, 3.5); c.lineTo(20, 12); c.lineTo(6, 20.5); c.closePath(); c.fill(); },
    back(c) { c.save(); c.lineWidth *= 1.5; c.beginPath(); c.moveTo(15, 4); c.lineTo(7, 12); c.lineTo(15, 20); c.stroke(); c.restore(); },
    next(c) { c.save(); c.lineWidth *= 1.5; c.beginPath(); c.moveTo(9, 4); c.lineTo(17, 12); c.lineTo(9, 20); c.stroke(); c.restore(); },
    pizza(c, k) { c.beginPath(); c.moveTo(3, 4); c.quadraticCurveTo(12, 0, 21, 4); c.lineTo(12, 22); c.closePath(); c.fill(); c.fillStyle = k.bg; [[9, 7], [14.5, 8], [12, 13]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); }); },
    siren(c) { c.beginPath(); c.moveTo(6, 19); c.lineTo(6, 12); c.quadraticCurveTo(6, 6, 12, 6); c.quadraticCurveTo(18, 6, 18, 12); c.lineTo(18, 19); c.closePath(); c.fill(); c.fillRect(3.5, 19.5, 17, 3);
      c.beginPath(); c.moveTo(12, 1.5); c.lineTo(12, 3.5); c.moveTo(3, 5); c.lineTo(4.5, 6.5); c.moveTo(21, 5); c.lineTo(19.5, 6.5); c.stroke(); },
    pen(c) { c.save(); c.translate(12, 12); c.rotate(Math.PI / 4); c.beginPath(); c.rect(-2.6, -10, 5.2, 15); c.fill(); c.beginPath(); c.moveTo(-2.6, 6); c.lineTo(0, 10.5); c.lineTo(2.6, 6); c.closePath(); c.fill(); c.restore(); },
    eye(c, k) { c.beginPath(); c.moveTo(1.5, 12); c.quadraticCurveTo(12, 1, 22.5, 12); c.quadraticCurveTo(12, 23, 1.5, 12); c.closePath(); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(12, 12, 4, 0, 7); c.fill(); c.fillStyle = k.col; c.beginPath(); c.arc(12, 12, 2, 0, 7); c.fill(); },
    phone(c, k) { c.beginPath(); c.roundRect(6, 1.5, 12, 21, 2.5); c.fill(); c.fillStyle = k.bg; c.fillRect(8, 4.5, 8, 13); },
    tire(c, k) { c.beginPath(); c.arc(12, 12, 10, 0, 7); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(12, 12, 5.5, 0, 7); c.fill(); c.fillStyle = k.col; c.beginPath(); c.arc(12, 12, 2, 0, 7); c.fill(); },
    shield(c) { c.beginPath(); c.moveTo(12, 2); c.lineTo(20.5, 5); c.lineTo(20, 12); c.quadraticCurveTo(19, 19, 12, 22.5); c.quadraticCurveTo(5, 19, 4, 12); c.lineTo(3.5, 5); c.closePath(); c.fill(); },
    globe(c) { ring(c, 12, 12, 9.5); c.beginPath(); c.ellipse(12, 12, 4, 9.5, 0, 0, 7); c.moveTo(2.5, 12); c.lineTo(21.5, 12); c.stroke(); },
    // v0.96: flechas de los mandos, manos, patada, temperatura, aceite y altavoz (salían como emoji en avisos y consejos)
    down(c) { c.beginPath(); c.moveTo(8.5, 2.5); c.lineTo(15.5, 2.5); c.lineTo(15.5, 11); c.lineTo(21, 11); c.lineTo(12, 21.5); c.lineTo(3, 11); c.lineTo(8.5, 11); c.closePath(); c.fill(); },
    up(c) { c.beginPath(); c.moveTo(8.5, 21.5); c.lineTo(15.5, 21.5); c.lineTo(15.5, 13); c.lineTo(21, 13); c.lineTo(12, 2.5); c.lineTo(3, 13); c.lineTo(8.5, 13); c.closePath(); c.fill(); },
    left(c) { c.beginPath(); c.moveTo(21.5, 8.5); c.lineTo(21.5, 15.5); c.lineTo(13, 15.5); c.lineTo(13, 21); c.lineTo(2.5, 12); c.lineTo(13, 3); c.lineTo(13, 8.5); c.closePath(); c.fill(); },
    right(c) { c.beginPath(); c.moveTo(2.5, 8.5); c.lineTo(2.5, 15.5); c.lineTo(11, 15.5); c.lineTo(11, 21); c.lineTo(21.5, 12); c.lineTo(11, 3); c.lineTo(11, 8.5); c.closePath(); c.fill(); },
    lift(c) { c.save(); c.lineWidth *= 1.4; c.beginPath(); c.moveTo(4, 20); c.quadraticCurveTo(5, 7, 17, 6); c.stroke(); c.restore(); c.beginPath(); c.moveTo(14, 1.5); c.lineTo(21.5, 6.5); c.lineTo(14, 11); c.closePath(); c.fill(); },
    hands(c, k) { [5.5, 18.5].forEach(x => { c.beginPath(); c.roundRect(x - 4, 9, 8, 13, 3); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(x - 4 + i * 2.1, 2.5 + (i === 1 || i === 2 ? 0 : 1.5), 1.8, 8, 0.9); c.fill(); } }); },
    leg(c) { c.beginPath(); c.moveTo(7, 1.5); c.lineTo(13, 1.5); c.lineTo(12.5, 12); c.lineTo(15.5, 17); c.lineTo(22, 18); c.lineTo(22, 22.5); c.lineTo(9, 22.5); c.lineTo(6.5, 13); c.closePath(); c.fill(); },
    temp(c, k) { c.beginPath(); c.roundRect(9, 1.5, 6, 15, 3); c.fill(); c.beginPath(); c.arc(12, 18.5, 4.5, 0, 7); c.fill(); c.fillStyle = k.bg; c.fillRect(11, 4, 2, 10); c.fillRect(16.5, 4, 4, 1.6); c.fillRect(16.5, 8, 3, 1.6); c.fillRect(16.5, 12, 4, 1.6); },
    oil(c, k) { c.beginPath(); c.moveTo(12, 1.5); c.bezierCurveTo(12, 1.5, 4.5, 11, 4.5, 15); c.bezierCurveTo(4.5, 19.5, 8, 22.5, 12, 22.5); c.bezierCurveTo(16, 22.5, 19.5, 19.5, 19.5, 15); c.bezierCurveTo(19.5, 11, 12, 1.5, 12, 1.5); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(9.3, 15.5, 2, 0, 7); c.fill(); },
    speaker(c) { c.beginPath(); c.moveTo(2.5, 9); c.lineTo(7, 9); c.lineTo(13, 3.5); c.lineTo(13, 20.5); c.lineTo(7, 15); c.lineTo(2.5, 15); c.closePath(); c.fill(); c.beginPath(); c.arc(13, 12, 5, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(13, 12, 9, -0.8, 0.8); c.stroke(); },
    skull(c, k) { c.beginPath(); c.arc(12, 10, 8.5, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(17, 22); c.lineTo(7, 22); c.closePath(); c.fill(); c.fillStyle = k.bg; c.beginPath(); c.arc(8.6, 11, 2.6, 0, 7); c.arc(15.4, 11, 2.6, 0, 7); c.fill(); c.fillRect(10, 18, 1.4, 4); c.fillRect(12.6, 18, 1.4, 4); },
    gem(c) { c.beginPath(); c.moveTo(6, 4); c.lineTo(18, 4); c.lineTo(22, 9); c.lineTo(12, 21.5); c.lineTo(2, 9); c.closePath(); c.fill(); },
  };
  function line(c, a, b, x, y) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
  function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  function wheel(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function helmet(c, x, y, r, k) { // casco de lado: cúpula y visera
    c.beginPath(); c.arc(x, y, r, Math.PI * 0.85, Math.PI * 2.25); c.lineTo(x + r * 0.15, y + r); c.lineTo(x - r * 0.75, y + r * 0.7); c.closePath(); c.fill();
    c.save(); c.fillStyle = k.bg; c.beginPath(); c.moveTo(x + r * 0.05, y - r * 0.12); c.lineTo(x + r * 0.98, y - r * 0.12); c.lineTo(x + r * 0.9, y + r * 0.38); c.lineTo(x + r * 0.05, y + r * 0.38); c.closePath(); c.fill(); c.restore();
  }
  // emoji → icono (los que salen en botones, casillas, barras y cabeceras)
  const OF = {
    '🏁': 'flag', '🚩': 'flag', '👥': 'crew', '🔥': 'flame', '🚀': 'jump', '🔧': 'wrench', '🎯': 'target', '👤': 'user', '⚙': 'gear', '💬': 'chat', '🏙': 'city', '🏗': 'city',
    '🛒': 'cart', '🎁': 'gift', '🪪': 'card', '🏍': 'moto', '🔒': 'lock', '🔓': 'unlock', '✔': 'check', '✓': 'check', '✅': 'check', '✗': 'cross', '⛔': 'cross',
    '🏆': 'trophy', '🏅': 'medal', '🎖': 'medal', '🥇': 'medal', '🥈': 'medal', '🥉': 'medal', '⭐': 'star', '★': 'star', '🎨': 'palette', '🧰': 'toolbox', '⏱': 'clock', '⏰': 'clock', '⏳': 'clock', '⌛': 'clock',
    '👑': 'crown', '♛': 'crown', '⚠': 'warn', '🔑': 'key', '🏷': 'tag', '📸': 'camera', '📷': 'camera', '🎬': 'camera', '📤': 'share', '🔗': 'link', '🔍': 'search', '🔔': 'bell', '📢': 'bell',
    '⚡': 'bolt', '🔋': 'bolt', '💰': 'coin', '💶': 'coin', '⛽': 'fuel', '▶': 'play', '🍕': 'pizza', '🚨': 'siren', '🚔': 'siren', '✏': 'pen', '👁': 'eye', '👀': 'eye', '📱': 'phone', '📲': 'phone',
    '🛞': 'tire', '🛡': 'shield', '🌐': 'globe', '💎': 'gem', '♦': 'gem',
    '⬇': 'down', '⬆': 'up', '⬅': 'left', '➡': 'right', '➜': 'right', '◀': 'left', '⤴': 'lift', '🙌': 'hands', '🦵': 'leg', '🌡': 'temp', '🛢': 'oil', '🔊': 'speaker', '📳': 'phone',
    '🧔': 'user', '💼': 'coin', '🔕': 'bell', '💀': 'skull', '📦': 'gift', '🔁': 'next', '🔀': 'next',
  };
  const EMO = /^((?:\p{Extended_Pictographic}|[\u2600-\u27BF\u2190-\u21FF\u2B00-\u2BFF])[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u;
  G.iconOf = e => OF[String(e).replace(/\uFE0F/g, '')] || null;
  // texto ya traducido → [icono o null, resto]. Si el emoji no tiene icono, se deja como estaba.
  G.splitIcon = t => { t = String(t); const m = EMO.exec(t); if (!m) return [null, t]; const n = G.iconOf(m[1]); return n ? [n, t.slice(m[0].length)] : [null, t]; };
  G.hasIcon = n => !!P[n];
  G.icon = (name, cx, cy, s, col, bg) => {
    const f = P[name]; if (!f) return; const c = G.ctx, k = s / 24;
    c.save(); c.translate(cx - s / 2, cy - s / 2); c.scale(k, k);
    c.fillStyle = c.strokeStyle = col || '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round';
    f(c, { col: col || '#fff', bg: bg || '#0b0f15' });
    c.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
