// v2.0 · RESULTADO en 2 segundos: título, UNA razón, lo que te falta para lo siguiente y OTRA siempre en el mismo sitio.
// Los números completos están en DATOS. Interruptor: ?resultado=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]resultado=0/.test((root.location || {}).search || ''), W = 640, H = 360, L = s => G.L ? G.L(s) : s, n2 = v => G.fmt(Math.abs(v), 2);
  // en qué se te fue (o ganaste) el tiempo. Salida: medida. Acople, marchas y agacharse: estimado con los pilotos de prueba (0,09 s por acople, 0,1 s por cambio)
  function cuentas(r) {
    const me = r.me, rv = r.rival, q = me.ac && me.sp.tipo === 'scooter' ? me.ac.q : null, sh = me.shq, o = { sal: (me.react || 0) - (rv && !rv.foul ? rv.rt || 0 : me.react || 0), aco: 0, mar: 0, aire: 0, az: 0, nq: 0 };
    if (q) { o.nq = q.length; o.az = q.filter(k => k === 'azul').length; for (const k of q) o.aco += k === 'azul' ? 0 : k === 'casi' ? 0.05 : k === 'mal' ? 0.13 : 0.09; }
    if (sh && sh.n) o.mar = (sh.n - sh.ok) * 0.1; o.mar += (me.limT || 0) * 0.5;
    if (me.tuT !== undefined && me.raT > 1) o.aire = Math.max(0, 1 - me.tuT / me.raT) * 0.12; return o;
  }
  function razon(r, R) {
    if (R.why === 'nula') return 'Aceleraste antes del verde'; if (R.why === 'gripada') return 'Motor gripado: pon un chiclé más grande en el taller.'; if (R.why === 'lento') return R.far ? 'Te paraste antes de la meta.' : 'No llegaste a salir: pulsa GAS al verde.';
    if (R.why === 'caida') return 'La rueda subió demasiado: toca ⬇ antes';
    if (R.k === 'arr') { const o = cuentas(r), gap = R.rv !== undefined ? R.me - R.rv : 0;
      if (R.rvFoul) return `Salida nula de ${R.rname}`; if (R.rv === undefined) return `${R.rname} ni ha llegado`;
      if (!R.win) { const c = [[o.sal, `Perdiste ${n2(o.sal)} s en la salida`], [o.aco, `Perdiste unos ${n2(o.aco)} s en el ACOPLE: ${o.az} de ${o.nq} en el azul`], [o.mar, `Perdiste unos ${n2(o.mar)} s cambiando tarde o mal`], [o.aire, 'No te agachaste en la recta: el aire te frenó']].sort((a, b) => b[0] - a[0])[0]; return c[0] > Math.max(0.03, gap * 0.25) ? c[1] : `Te ganó por motor, por ${n2(gap)} s: mejora la moto`; }
      return o.sal < -0.05 && -o.sal > -gap * 0.35 ? `Ganaste ${n2(o.sal)} s en la salida` : o.nq && o.az >= 3 ? `${o.az} de ${o.nq} acoples en el azul` : -gap < 0.005 ? 'Ganas por los pelos' : `Ganas por ${n2(gap)} s`; }
    if (R.k === 'banda') { const d = R.pts[0] - R.pts[1]; return d > 0 ? `Llegas ${R.place}º y ganáis por ${d} puntos` : d === 0 ? `Llegas ${R.place}º: empate, y gana la banda` : `Llegas ${R.place}º y os faltan ${1 - d} puntos`; }
    if (R.k === 'crono') return R.rv ? (R.win ? `Le ganas por ${G.fmt(R.rv.t - R.t, 3)} s` : `Te gana por ${G.fmt(R.t - R.rv.t, 3)} s`) : R.ok < R.n && R.t <= R.L[2] ? `Vas rápido, pero solo ${R.ok} de ${R.n} obstáculos limpios` : R.rec && !R.first && R.prev ? `${G.fmt(R.prev - R.t, 3)} s mejor que tu récord` : `${G.fmt(R.t, 2)} s · ${R.ok} de ${R.n} obstáculos limpios`;
    if (R.k === 'cab') return R.v === 'lento' ? `${G.fmt(R.slow || 0, 1)} s despacio con la rueda arriba` : R.v === 'prec' ? `${(R.up || 0) + (R.dn || 0)} zonas clavadas de ${(R.gates || 0) * 2}` : `Tu caballito más largo: ${Math.round(R.best)} m`;
    if (R.k === 'salto') return R.ok ? R.crashes ? `${R.crashes} caídas: cada una corta el combo` : 'Sin una sola caída' : 'Se acabó el tiempo antes de la meta'; return '';
  }
  // un velo, una placa y tres líneas. o: { a, title, col, falta: [texto, 0..1], money, z2, extra(c), botones: { atras, otra, sig: [txt, fn] }, iconos: [[txt, fn]], datos(c) }
  let ver = 0; const nuevo = () => { ver = 0; };
  function pinta(c, r, R, o) {
    const a = o.a, X0 = G.X0, X1 = G.X1, ease = 1 - Math.pow(1 - a, 3), dx = (1 - ease) * -70; c.fillStyle = `rgba(5,8,26,${0.5 * a})`; c.fillRect(X0, G.Y0 || 0, X1 - X0, (G.Y1 || H) - (G.Y0 || 0));
    c.save(); c.globalAlpha = a; c.translate(dx, 0); c.fillStyle = 'rgba(11,16,38,.93)'; c.beginPath(); c.moveTo(X0 - 80, 44); c.lineTo(X1 + 80, 30); c.lineTo(X1 + 80, 236); c.lineTo(X0 - 80, 250); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = o.col; c.beginPath(); c.moveTo(X0 - 80, 44); c.lineTo(X1 + 80, 30); c.stroke();
    if (ver && o.datos) o.datos(c);
    else { const x = 46;
      const t = L(o.title); let s = 50; c.font = `italic 900 ${s}px ${G.FONT}`; const w = c.measureText(t).width; if (w > 400) s *= 400 / w; G.outlined(t, x, 98, s, o.col, 'left', 9);
      if (o.money) { G.outlined('+' + G.money(o.money), 594, 92, 30, G.COL.GOLD, 'right', 7); if (o.z2) G.outlined(o.z2, 594, 112, 15, '#4fd2ff', 'right', 4); }
      G.textFit(o.razon, x, 136, 23, o.extra ? 470 : 548, '#ffffff', 'left', 900, true);
      if (o.falta) { G.textFit(o.falta[0], x, 163, 16, o.extra ? 548 : 548, '#9fd8ff', 'left', 800); if (o.falta[1] !== undefined && !o.extra) { const bw = 300, p = Math.max(0, Math.min(1, o.falta[1])) * ease, y = 176; c.save(); c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + bw + 5, y); c.lineTo(x + bw - 5, y + 15); c.lineTo(x - 5, y + 15); c.closePath(); c.fillStyle = '#26305c'; c.fill(); c.clip(); c.fillStyle = '#1f8bff'; c.fillRect(x - 6, y, (bw + 12) * p, 15); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < bw * p - 8; i += 14) { c.beginPath(); c.moveTo(x + i + 8, y); c.lineTo(x + i + 13, y); c.lineTo(x + i + 5, y + 15); c.lineTo(x + i, y + 15); c.fill(); } c.restore(); } }
      if (o.extra) o.extra(c); if (o.tag) o.extra ? G.text(o.tag, 594, o.money ? o.z2 ? 134 : 114 : 92, 15, G.COL.GOLD, 'right', 900) : G.text(o.tag, x, 222, 15, G.COL.GOLD, 'left', 900); }
    c.restore(); if (a < 0.6) return;
    if (G.Ropero) G.Ropero.premio(c, a, 46, 242, 340); // v2.0: lo que acabas de ganar
    if (G.Momento) G.Momento.enResultado(c, r, a);
    const B = o.botones; G.button(20 + G.PL, 300, 112, 46, 'VOLVER', 'ghost', B.atras, 18); if (B.otra) G.button(456 + G.PR, 288, 168, 60, B.otraT || 'OTRA', 'primary', B.otra, B.otraT ? 23 : 28); if (B.sig) G.button(B.otra ? 286 + G.PR * 0.6 : 456 + G.PR, B.otra ? 296 : 288, B.otra ? 156 : 168, B.otra ? 50 : 60, B.sig[0], B.otra ? 'blue' : 'primary', B.sig[1], 19);
    if (o.picar) G.button(398, 243, 112, 38, 'PICAR', 'blue', o.picar, 22); // v2.0: enviar tu fantasma
    let ix = 20 + G.PL + 120; if (o.datos) { G.button(ix, 300, 78, 46, ver ? 'CERRAR' : 'DATOS', 'ghost', () => { ver = ver ? 0 : 1; root.Snd && Snd.click && Snd.click(); }, 14); }
    (o.iconos || []).forEach((q, i) => G.button(594 - 42 * (i + 1) + 42 - 36, 246, 36, 32, q[0], 'ghost', q[1], 14));
  }
  G.Resultado = { on, pinta, razon, cuentas, nuevo };
})(typeof window !== 'undefined' ? window : globalThis);
