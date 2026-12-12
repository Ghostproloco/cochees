// v0.54: el tiempo cambia la carrera. Cada mapa tiene su tiempo por franjas de 2 horas (igual para todos) y un pronóstico.
// Lluvia: menos agarre (las gomas de lluvia lo arreglan casi todo) y más premio. Calor: menos potencia, más agarre. Frío: al revés.
(function (root) {
  'use strict';
  const G = root.G;
  const T = {
    seco:   { name: 'Despejado', ico: '☀️', mu: 1,    pw: 1,    pay: 0,    txt: 'Sin efectos' },
    calor:  { name: 'Calor',     ico: '🔥', mu: 1.03, pw: 0.96, pay: 0,    txt: 'Potencia −4 % · agarre +3 %' },
    frio:   { name: 'Frío',      ico: '❄️', mu: 0.92, pw: 1.03, pay: 0,    txt: 'Potencia +3 % · agarre −8 % (el burnout ayuda)' },
    lluvia: { name: 'Lluvia',    ico: '🌧️', mu: 0.8,  pw: 1,    pay: 0.2,  txt: 'Agarre −20 % · premio +20 %' },
  };
  const GOMAS = 400, MU_GOMAS = 0.97; // gomas de lluvia: alquiler para una carrera
  const SLOT = 2 * 3600 * 1000;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const night = id => /noche/i.test((root.Scenes && Scenes.SCENES[id] || {}).name || '');
  // tiempo de un mapa en una franja (0 = ahora, 1 = las 2 h siguientes...)
  function at(id, k) {
    const S = root.Scenes && Scenes.SCENES[id]; if (!S) return 'seco';
    if (S.rain >= 1) return 'lluvia'; // los mapas que ya son de lluvia
    const slot = Math.floor(Date.now() / SLOT) + (k || 0), r = hash(id + ':' + slot);
    let w = r < 0.5 ? 'seco' : r < 0.65 ? 'calor' : r < 0.8 ? 'frio' : 'lluvia';
    if (w === 'calor' && night(id)) w = 'frio';
    if (S.dirt && w === 'calor') w = 'seco';
    return w;
  }
  const hourOf = k => { const d = new Date((Math.floor(Date.now() / SLOT) + k) * SLOT); return String(d.getHours()).padStart(2, '0') + ':00'; };
  // aplica el tiempo a una carrera (opciones de G.Race.start): mu y potencia de todos; las gomas de lluvia, solo a ti
  function apply(R) {
    const w = R.o.clima, t = T[w]; if (!t || w === 'seco') return;
    const all = [R.me, R.rv].concat(R.ex.map(e => e.r));
    for (const r of all) {
      let mu = t.mu; if (r === R.me && w === 'lluvia' && R.gomas) mu = MU_GOMAS;
      r.car = Object.assign({}, r.car, { mu: r.car.mu * mu }); r.perf = (r.perf || 1) * t.pw;
    }
  }
  // franja del tiempo en la pantalla del cara a cara
  function vsChip(o, y) {
    if (!o.clima) return;
    const t = T[o.clima], c = G.ctx, x = 320;
    G.panel(x - 170, y, 340, 40, 0.82);
    G.text(t.ico + ' ' + t.name.toUpperCase(), x - 160, y + 16, 13, o.clima === 'lluvia' ? '#9fd0ff' : o.clima === 'calor' ? '#ffb347' : o.clima === 'frio' ? '#bfe6ff' : G.COL.GOLD, 'left', 900);
    G.text(o.clima === 'lluvia' && o.gomasLluvia ? 'Con gomas de lluvia: agarre −3 % · premio +20 %' : t.txt, x - 160, y + 31, 10, G.COL.INK, 'left', 700);
    const nx = [1, 2].map(k => at(o.map, k));
    G.text('Luego', x + 160, y + 15, 9, G.COL.MUTED, 'right', 700);
    G.text(hourOf(1) + ' ' + T[nx[0]].ico + '  ' + hourOf(2) + ' ' + T[nx[1]].ico, x + 160, y + 31, 10.5, '#ffffff', 'right', 800);
    void c;
  }
  // botón para alquilar gomas de lluvia (solo con lluvia)
  function vsTyres(o, x, y, w, h) {
    if (o.clima !== 'lluvia') return;
    if (o.gomasLluvia) { G.button(x, y, w, h, '🛞 GOMAS PUESTAS', 'on', () => {}, 11); return; }
    G.button(x, y, w, h, '🛞 GOMAS LLUVIA ' + G.money(GOMAS), 'green', () => {
      if (!Save.spend(GOMAS)) { G.toast('Te falta dinero', G.COL.RED); return; }
      o.gomasLluvia = true; Save.write(); Snd.click(); G.toast('Gomas de lluvia puestas para esta carrera', G.COL.GREEN);
    }, 10.5);
  }
  // ¿lleva tiempo esta carrera? No en el tutorial, ni contra fantasmas, en directo o retos online (deben ser iguales para los dos)
  const fits = o => !o.tutorial && !o.ghost && !o.live && (!o.after || o.llaves);
  G.Clima = { T, at, apply, vsChip, vsTyres, fits, hourOf, GOMAS };
})(typeof window !== 'undefined' ? window : globalThis);
