// v2.0 · MÁS COSAS QUE HACER EN LA RECTA (solo arrancón y 4 contra 4; los demás modos conservan su física, sus récords y sus fantasmas):
//  · ACOPLE: el variador del scooter pide un toque 4 veces por carrera (6 en el ¼ de milla). Clavarlo en el azul empuja; a destiempo, ahoga.
//  · AGACHARSE: ⬇ con gas. Corta el aire: compensa cuando ya vas rápido; despacio, la rueda pierde apoyo.
//  · REBUFO: detrás de otra moto hay menos aire. En el 4 contra 4 se cambia de carril para chupar rueda.
// Los rivales hacen lo mismo, cada uno según lo bueno que es. Interruptor: ?manos=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]manos=0/.test((root.location || {}).search || '');
  const DUR = 1.15, AZ = [0.58, 0.80], CASI = [0.44, 0.92]; // barrido de la aguja (s), zona azul y «casi»
  const VENT = { 201: [0.09, 0.27, 0.47, 0.70], 402: [0.045, 0.14, 0.27, 0.42, 0.58, 0.75] };
  const EMP = { azul: [1.45, 1], casi: [1.14, 0.9], mal: [0.74, 0.55] }; // [fuerza ×, segundos]
  // calibrado con tests/pilotos.cjs, con la misma moto y mejoras, unas buenas manos ganan 2 de cada 3 y el que solo da GAS pierde (menos con Lolo)
  const AJUSTE = { 0: 0.97, 1: 1.01, 2: 1.03, 3: 1.02, 5: 1.02, 6: 0.97, 7: 0.95, 9: 0.96, 11: 0.965, 13: 0.955, 15: 1.2, b0: 0.96, p0: 0.92, b1: 0.965, p1: 0.965, b2: 0.9, p2: 0.88, b3: 0.91, p3: 0.95, b4: 0.88, p4: 0.965, b5: 0.92, p5: 0.965, bJ: 0.965, pJ: 0.985 }, // b = banda, p = tu peña contra esa banda
     FORMA = 0.03; // potencia × de cada rival, y lo que varía de un día a otro
  const LARGO = r => r.mode === 'banda' ? 402 : 201;
  const esScooter = b => b.sp.tipo === 'scooter';
  function prepara(r) {
    if (!on) return;
    for (const b of [r.me, r.rival].concat(r.pack || [])) if (b) { b.ac = { i: 0, t: -1, q: [], j: (Math.random() - 0.5) * 0.02 }; b.kT = 0; b.kV = 1; }
    if (r.rival && !r.jf) r.rival.sp.W *= (AJUSTE[r.opt.rival] || 1) * (1 + (Math.random() - 0.5) * FORMA);
    if (r.pack) for (const b of r.pack) b.sp.W *= (AJUSTE[(b.team ? 'b' : 'p') + (r.jf ? 'J' : r.opt.banda | 0)] || 1) * (1 + (Math.random() - 0.5) * FORMA);
    if (r.pack) { r.me.ln = 7; r.me.lf = 7; r.me.gy = 0; r.me.gs = 1; }
  }
  const empuje = (b, k) => { const e = EMP[k]; b.kV = e[0]; b.kT = e[1]; };
  function juzga(t) { const p = t / DUR; return p >= AZ[0] && p <= AZ[1] ? 'azul' : p >= CASI[0] && p <= CASI[1] ? 'casi' : 'mal'; }
  // el jugador toca ACOPLE: devuelve 'azul', 'casi', 'mal' o null si no tocaba
  function toque(r) { const b = r.me, a = b.ac; if (!on || !a || a.t < 0 || a.h || b.crash || b.fin !== undefined) return null; const k = juzga(a.t); a.h = k; a.hx = a.t; a.q.push(k); empuje(b, k); return k; }
  function carril(r, d) { const b = r.me; if (!on || !r.pack || b.crash || b.fin !== undefined) return false; const n = Math.max(0, Math.min(7, b.ln + d)); if (n === b.ln) return false; b.ln = n; return true; }
  // antes de cada paso de física: deja en la moto la fuerza (kF), si va agachada (tuck) y el rebufo (draft)
  function paso(r, b, dt, ctl) {
    if (!on || !b.ac) return; const D = LARGO(r), a = b.ac, me = b === r.me, V = VENT[D];
    if (esScooter(b) && !b.crash && b.fin === undefined && b.thr !== undefined) {
      if (a.t < 0 && a.i < V.length && b.x >= (V[a.i] + a.j) * D) { a.t = 0; a.h = null; }
      if (a.t >= 0) { a.t += dt;
        if (!me && !a.h && a.t >= DUR * 0.69) { const s = Math.max(0, Math.min(1, ((b.ai ? b.ai.sh : 0.9) - 0.82) / 0.16)), z = Math.random(); a.h = z < 0.25 + 0.6 * s ? 'azul' : z < 0.6 + 0.38 * s ? 'casi' : 'mal'; a.q.push(a.h); empuje(b, a.h); }
        if (a.t > DUR + (a.h ? 0.25 : 0)) { if (!a.h) a.q.push(''); a.t = -1; a.i++; } }
    }
    if (b.kT > 0) b.kT -= dt;
    b.tuck = me ? !!(ctl.down && ctl.gas && !b.air && b.vx > 7 && (b.wheelie || 0) <= 0.02) : b.x > D * 0.36 && !!ctl.gas;
    b.kF = (b.kT > 0 ? b.kV : 1) * (b.tuck && b.vx < 0.6 * b.sp.vtop ? 0.93 : 1);
    // rebufo: hueco de 1,2 a 9 m detrás de otra moto; mismo carril, entero; el de al lado, a medias
    let k = 0; const L = r.pack ? r.pack.concat([r.me]) : [r.me, r.rival], mi = r.pack ? (me ? b.lf : b.sl) : 0;
    for (const o of L) { if (!o || o === b || o.crash || o.fant) continue; const g = o.x - b.x; if (g < 1.2 || g > 9.5) continue; const dl = r.pack ? Math.abs((o === r.me ? o.lf : o.sl) - mi) : 1; const q = (dl < 0.6 ? 1 : dl < 1.6 ? 0.45 : 0) * Math.min(1, (9.5 - g) / 4); if (q > k) k = q; }
    b.draft = (b.draft || 0) + (k - (b.draft || 0)) * Math.min(1, dt * 5);
    if (r.pack) { // en el mismo carril no se atraviesa a nadie: hay que salirse para pasar
      if (me) { b.lf += (b.ln - b.lf) * Math.min(1, dt * 11); if (Math.abs(b.ln - b.lf) < 0.02) b.lf = b.ln; b.gy = (b.lf - 7) * 9; b.gs = 1 - (7 - b.lf) * 0.025; }
      for (const o of L) if (o !== b && !o.crash && o.x > b.x && o.x - b.x < 1.75 && Math.abs((o === r.me ? o.lf : o.sl) - mi) < 0.45 && b.vx > o.vx) { b.vx = o.vx; if (me) r.tapado = r.t; }
    }
  }
  // ---------- marcador ----------
  const AZUL = '#1f8bff';
  function barra(c, x, y, w, z0, z1, p, txt, on2) { // barra inclinada con la zona azul a rayas (se distingue también por la forma)
    const h = 15, s = 6, sh = (a, b2) => { c.beginPath(); c.moveTo(x + w * a + s, y); c.lineTo(x + w * b2 + s, y); c.lineTo(x + w * b2 - s, y + h); c.lineTo(x + w * a - s, y + h); c.closePath(); };
    c.save(); c.lineJoin = 'round'; sh(0, 1); c.lineWidth = 6; c.strokeStyle = '#0b1026'; c.stroke(); c.fillStyle = '#26305c'; c.fill();
    sh(z0, z1); c.fillStyle = AZUL; c.fill(); c.save(); sh(z0, z1); c.clip(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; for (let k = x + w * z0 - 12; k < x + w * z1 + 14; k += 9) { c.beginPath(); c.moveTo(k + 8, y); c.lineTo(k, y + h); c.stroke(); } c.restore(); sh(z0, z1); c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke();
    const nx = x + w * Math.max(0, Math.min(1, p)); c.beginPath(); c.moveTo(nx + s + 1.5, y - 5); c.lineTo(nx - s - 1.5, y + h + 5); c.lineWidth = 8; c.strokeStyle = '#0b1026'; c.lineCap = 'round'; c.stroke(); c.lineWidth = 4; c.strokeStyle = on2 ? '#ffe14a' : '#ffffff'; c.stroke();
    if (txt) G.outlined(txt, x + w / 2, y - 7, 14, '#ffffff', 'center', 4); c.restore();
  }
  function hud(c, r) {
    if (!on || !r.me.ac || r.res) return; const b = r.me, a = b.ac;
    if (r.phase === 'go' && b.fin === undefined && !b.crash) {
      if (esScooter(b)) { if (a.t >= 0) { const t = a.h ? a.hx : a.t; barra(c, 240, 92, 160, AZ[0], AZ[1], t / DUR, 'ACOPLE', !a.h && juzga(a.t) === 'azul'); } }
      else if (b.sp.gears && b.gear < 6 && !r.ayudaCambio) barra(c, 240, 92, 160, (10800 - 5500) / 7000, (12200 - 5500) / 7000, (b.rpm - 5500) / 7000, 'MARCHA ' + b.gear, b.rpm > 10800);
      if (b.draft > 0.25) { const y = 126; c.save(); c.globalAlpha = Math.min(1, b.draft * 1.6); c.strokeStyle = '#ffffff'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const q = ((G.clock * 2.6 + i * 0.37) % 1), yy = 214 + i * 19; c.globalAlpha = Math.min(1, b.draft) * (1 - q) * 0.8; c.beginPath(); c.moveTo(420 - q * 260, yy); c.lineTo(470 - q * 260, yy); c.stroke(); } c.restore(); if (b.draft > 0.4) G.tag('REBUFO', 320, y, 13, '#bfe6ff'); }
    }
  }
  G.Manos = { on, AJUSTE, DUR, AZ, CASI, VENT, EMP, prepara, paso, toque, carril, juzga, hud, barra };
})(typeof window !== 'undefined' ? window : globalThis);
