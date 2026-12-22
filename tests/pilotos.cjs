// Ayudante (no es una prueba): dos pilotos automáticos para calibrar con números.
//  gas   = solo mantiene GAS (el que no sabe jugar) · loco = aporrea ⤴ y GAS y se cae sin parar · bueno = buenas manos: reacciona, cambia bien, controla la rueda y frena
// Se ejecutan dentro del juego de verdad (misma física y mismas reglas) sin pintar nada, con el azar fijado.
const { abrir, limpia } = require('./navegador.cjs');
function dentro() {
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.PILOTO = {
    // o: { moto, up, modo, opt, piloto, semilla, max, set }
    corre(o) {
      const real = Math.random; Math.random = rnd(o.semilla || 1); const d = Motos.data(), I = G.Moto.input;
      try {
        d.own[o.moto] = { up: Object.assign({}, o.up), col: 0 }; d.cur = o.moto; d.lic = 2; if (o.novato) { delete d.arrSet; delete d.arrN; } else d.arrSet = Object.assign({ cambio: 0, salida: 0, des: 0 }, o.set); G.save.tut = Object.assign({ moto_arr: 1, moto_cab: 1, moto_crono: 1, moto_salto: 1, moto_banda: 1, lec: 1 }, o.tut);
        Motos.start(o.modo, Object.assign({}, o.opt)); const r = G.Moto.state, me = r.me; r.vs = null; r.hint = false; let t = 0, caidas = 0, antes = null, dec = 0, ult = '', rt = 0.13 + Math.random() * 0.1, ver = 0, nf = 0, arriba = 0, cola = [], nfr = 0; me.shTgt2 = 11150;
        while (!(o.hasta && t >= o.hasta) && !r.res && t < (o.max || 120) && G.Moto.state === r) {
          I.gas = 0; I.up = 0; I.down = 0; I.trick = 0;
          const espera = r.phase === 'luces' || (r.goAt !== undefined && r.phase === 'go' && r.t - r.goAt < rt);
          if (o.piloto === 'loco') { I.gas = espera ? 0 : 1; I.up = 1; if (me.eng === false) I.gas = Math.floor(t * 4) % 2; }
          else if (o.piloto === 'gas') { I.gas = r.phase === 'luces' || (r.goAt !== undefined && r.t - r.goAt < rt + 0.1) ? 0 : 1; if (me.eng === false) I.gas = Math.floor(t * 4) % 2; }
          else { (window.PILOTO.manos[o.modo] || window.PILOTO.manos.arr)(r, me, I, t, espera, o); if (!o.robot) { // manos humanas: ve las cosas 0,1 s tarde y no cambia de dedo más de unas 8 veces por segundo
              if (nfr++ % 7 === 0) cola.push([t + 0.1, I.gas, I.up, I.down]); while (cola.length > 1 && cola[1][0] <= t) cola.shift(); const q = cola[0] && cola[0][0] <= t ? cola[0] : [0, 0, 0, 0]; I.gas = q[1]; I.up = q[2]; I.down = q[3]; if (!me.ap && me.ac && me.ac.t >= 0 && !me.ac.h && me.ac.t >= me.ac.pl) { G.Moto.key('e', true); me.ntoq = (me.ntoq || 0) + 1; } if (me.ac && me.ac.t >= 0 && me.ac.pi !== me.ac.i) { me.ac.pi = me.ac.i; me.ac.pl = G.Manos.DUR * 0.69 + (Math.random() + Math.random() - 1) * 0.17; } }
            if (me.eng === false) { I.gas = Math.floor(t * 4) % 2; I.up = I.down = 0; } }
          const k = [I.up, I.down, me.gear, I.azul | 0, I.tuck | 0, me.lane | 0].join(); if (r.phase === 'go' && k !== ult) { dec++; ult = k; }
          G.Moto.update(1 / 60); t += 1 / 60; if (me.crash && !antes) caidas++; antes = me.crash; if (r.rival) { nf++; if (Math.abs(r.rival.x - me.x) < 8) ver++; } if (me.wheelie > 0.1) arriba += 1 / 60;
        }
        if (!o.hasta) I.gas = I.up = I.down = I.trick = 0; const R = r.res || {}; return Object.assign({ t: +t.toFixed(2), caidas, dec: dec + (me.ntoq || 0), ver: nf ? +(ver / nf).toFixed(2) : null, arriba: +arriba.toFixed(1), vmax: +(me.vmax || 0).toFixed(1) }, JSON.parse(JSON.stringify(R)));
      } finally { Math.random = real; }
    },
    manos: {
      // mantiene la rueda en el ángulo a0 con gas, ⤴ y ⬇
      rueda(me, I, a0) { const p = me.wheelie + me.w * 0.4; I.gas = p < a0 + 0.12 ? 1 : 0; I.up = p < a0 - 0.1 ? 1 : 0; I.down = p > a0 + 0.3 ? 1 : 0; },
      arr(r, me, I, t, espera) { if (espera) return; I.gas = 1; const p = me.wheelie + me.w * 0.25; if (p > 0.35) I.down = 1; if (me.sp.gears && me.rpm > me.shTgt2) { G.Moto.key('e', true); me.shTgt2 = 10950 + Math.random() * 900; } if (me.vx > me.sp.vtop * 0.66 && me.wheelie <= 0.02) I.down = 1; if (r.pack && G.Manos.on) window.PILOTO.manos.carriles(r, me, t); },
      // carriles: chupa rueda del de delante y, al llegar a él, sale al carril libre más cercano; en el último tercio, siempre libre
      carriles(r, me, t) { if ((me.pc || 0) > t) return; me.pc = t + 0.3; const libre = n => !r.pack.some(b => !b.crash && b.sl === n && b.x > me.x - 1.2 && b.x < me.x + 4.5), a = r.pack.filter(b => !b.crash && b.sl === me.ln && b.x > me.x).sort((p, q) => p.x - q.x)[0], g = a ? a.x - me.x : 99, ir = n => G.Moto.key(n < me.ln ? 'r' : 'f', true);
        if (g < 3.6 && a.vx < me.vx + 0.35 || (me.x > 270 && g < 12)) { for (let d = 1; d < 8; d++) for (const n of [me.ln + d, me.ln - d]) if (n >= 0 && n < 8 && libre(n)) { ir(n); return; } return; }
        if (g > 10 && me.x < 270) { const o = r.pack.filter(b => !b.crash && b.x > me.x + 2.5 && b.x < me.x + 10 && Math.abs(b.sl - me.ln) < 3).sort((p, q) => Math.abs(p.sl - me.ln) - Math.abs(q.sl - me.ln))[0]; if (o) ir(o.sl); } },
      // en el aire: mira dónde va a caer y deja la moto con el ángulo del suelo de allí
      aire(r, me, I) { const C = r.course; let x = me.x, y = me.y, vy = me.vy, t = 0; while (t < 3 && y > C.h(x)) { t += 0.02; vy -= 9.8 * 0.02; x += me.vx * 0.02; y += vy * 0.02; } const g = C.slope(x), fut = me.a + me.w * Math.min(t, 0.32), e = fut - g; if (e > 0.07) I.down = 1; else if (e < -0.07) I.up = 1; },
      crono(r, me, I) { I.gas = 1; const C = r.course, p = me.wheelie + me.w * 0.3; if (me.air) return window.PILOTO.manos.aire(r, me, I); let sube = 0;
        for (const g of r.cr ? r.cr.g : []) { const dx = g.x0 - me.x; if (g.k === 'rueda' && g.ok === undefined && dx > 0 && dx < me.vx * 0.75) sube = 1; } if (sube) { if (p < 0.45) I.up = 1; else if (p > 0.8) I.down = 1; } else if (p > 0.4) I.down = 1; },
      cab(r, me, I) { const v = r.cv; if (v === 'prec') { const g = r.gates[r.cs.gi]; if (g) { // baja contando lo que tarda en caer
            const cae = me.wheelie > 0.02 ? 0.1 + Math.sqrt(Math.max(0, me.wheelie) / 3.2) : 0, fin = g.b + 3 - me.vx * cae; if (me.x >= g.a - me.vx * 0.1 && me.x < fin) return window.PILOTO.manos.rueda(me, I, 0.5); I.gas = me.x < g.a && me.vx < 9 ? 1 : 0; I.down = me.x >= fin && me.wheelie > 0.02 ? 1 : 0; return; } }
        if (v === 'lento') { window.PILOTO.manos.rueda(me, I, me.vx > 5 ? 1.05 : me.vx > 4 ? 0.95 : 0.8); return; } window.PILOTO.manos.rueda(me, I, 0.6); },
salto(r, me, I) { I.gas = 1; if (me.air) return window.PILOTO.manos.aire(r, me, I); if (me.wheelie + me.w * 0.25 > 0.35) I.down = 1; }
    }
  };
  window.PILOTO.manos.banda = window.PILOTO.manos.arr;
}
// corre muchas partidas: lista de opciones → resultados
exports.taller = async (o = {}) => { const g = await abrir({ partida: o.partida || 'nueva', w: o.w || 640, h: o.h || 360, dsf: o.dsf, lang: o.lang, q: o.q || 0, congela: true, raiz: o.raiz, query: o.query }); await limpia(g.p); await g.p.evaluate(() => { window.__stop = true; Snd.fx = () => {}; }); await g.p.evaluate(dentro);
  return { corre: L => g.p.evaluate(L => { const s = JSON.stringify(G.save); return L.map(x => { G.save = JSON.parse(s); return PILOTO.corre(x); }); }, L), p: g.p, errores: g.errores, cerrar: g.cerrar }; };
exports.dentro = dentro;
