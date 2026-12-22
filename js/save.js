// Partida guardada (localStorage), economía y modo carrera.
(function (root) {
  'use strict';
  const G = root.G, KEY = 'rr.save', MARCA = 'rr.save.n', PEST = Date.now().toString(36) + (root.performance ? Math.round(root.performance.now() * 1000).toString(36) : ''); let mio, nMar = 0, avis = 0;
  // Rechazar importes inválidos antes de tocar el saldo o escribir la partida.
  const amount = v => Number.isSafeInteger(v) && v >= 0;
  const SKILL = {
    novato: { rt: [0.38, 0.6], shift: [5600, 6700], perf: 1 },
    medio:  { rt: [0.26, 0.4], shift: [6300, 7200], perf: 1 },
    bueno:  { rt: [0.2, 0.3],  shift: [6700, 7400], perf: 1 },
    pro:    { rt: [0.16, 0.24], shift: [6900, 7500], perf: 1 },
    elite:  { rt: [0.13, 0.19], shift: [7000, 7550], perf: 1 },
  };
  const R = (name, body, look, up, skill, reward, map, boss) => ({ name, body, look, up, skill, reward, map, boss: !!boss });
  const CAREER = [
    R('Rata', 'ryu', { paint: '#f4f4f4', roof: 'negro', wheel: 'acero', rim: '#2b2e33' }, {}, 'novato', 1200, 'puerto'),
    R('Chispa', 'falke30', { paint: '#3d8bff', sticker: 'franjas', stickerColor: '#f4f4f4' }, {}, 'novato', 1600, 'pista'),
    R('Abuelo Nils', 'nordik', { paint: '#7a1f2b', wheel: 'disco' }, { turbo: 2 }, 'medio', 2000, 'montana'),
    R('Kenta', 'kaze', { paint: '#ff5fa8', wheel: 'malla', rim: '#d4a93a', height: 2 }, {}, 'medio', 2600, 'ciudad'),
    R('La Sombra', 'cupra', { paint: '#1b1e23', finish: 'mate', wheel: 'r5', rim: '#2b2e33', tint: 'negra', neon: 'azul' }, { motor: 2, gomas: 1 }, 'bueno', 5000, 'ciudad', true),
    R('Gata', 'sti', { paint: '#2a3fbf', wheel: 'r5', rim: '#d4a93a', sticker: 'patro', stickerColor: '#ffc53d' }, { turbo: 1 }, 'medio', 3500, 'montana'),
    R('Dante', 'bravo', { paint: '#ff7a2f', sticker: 'franjas', stickerColor: '#1b1e23', wheel: 'acero' }, { motor: 2 }, 'bueno', 4000, 'desierto'),
    R('Kenji', 's180', { paint: '#e63946', wheel: 'turbina', rim: '#eef1f4' }, { turbo: 2 }, 'bueno', 4500, 'pista'),
    R('Lola', 'falkem', { paint: '#1fb5c9', finish: 'metal', wheel: 'malla' }, { motor: 2, peso: 2 }, 'bueno', 5000, 'puerto'),
    R('El Toro', 'bravo', { paint: '#ffc53d', sticker: 'llamas', stickerColor: '#e63946', wheel: 'dish' }, { motor: 3, gomas: 3, nitro: 1 }, 'pro', 12000, 'desierto', true),
    R('Viper', 'oni', { paint: '#9be15d', finish: 'perla', wheel: 'r5', rim: '#2b2e33', sticker: 'numero', num: 4 }, { turbo: 2, gomas: 2 }, 'pro', 9000, 'puerto'),
    R('Nova', 'oni', { paint: '#8f4dff', finish: 'perla', wheel: 'dish', neon: 'rosa' }, { motor: 2, turbo: 2, gomas: 2 }, 'pro', 11000, 'ciudad'),
    R('Max', 'demonio', { paint: '#b8bfc8', finish: 'metal', wheel: 'turbina', rim: '#2b2e33' }, { caja: 2, nitro: 1, gomas: 2 }, 'pro', 14000, 'desierto'),
    R('Duque', 'demonio', { paint: '#1b1e23', sticker: 'franjas', stickerColor: '#e63946', wheel: 'r5', rim: '#2b2e33' }, { motor: 3, gomas: 3, nitro: 2, exhaust: 'directo' }, 'pro', 18000, 'pista'),
    R('Reina', 'm720', { paint: '#e63946', wheel: 'r5', rim: '#d4a93a', roof: 'carbono' }, { motor: 3, turbo: 3, caja: 3, gomas: 3, nitro: 2 }, 'elite', 50000, 'ciudad', true),
  ];
  // Retratos de algunos rivales (assets/ui/cara_*.png), por su número en la carrera
  const FACES = { 0: 'cara_rata', 1: 'cara_chispa', 2: 'cara_nils', 3: 'cara_drifter', 4: 'cara_sombra', 5: 'cara_mecanica', 6: 'cara_maton', 7: 'cara_piloto',
    8: 'cara_gemela', 9: 'cara_toro', 10: 'cara_hacker', 11: 'cara_nova', 12: 'cara_camionero', 13: 'cara_rubio', 14: 'cara_reina' };
  const TIERS = ['Barrio', 'Polígono', 'Autopista'];
  const RETIRADOS = { // id: [nombre que tenía, precio]
    lince: ['Lince GT 16V', 6000], hachi: ['Kaido Kotetsu 87', 7500], r32: ['Lince R6', 14000], toro69: ['Toro 69 Fastback', 28000],
    r7: ['Hikari R7', 32000], gecko: ['Gecko 73 RS', 40000], nx: ['Hikari Senkō', 45000], raijin: ['Raijin RZ', 55000],
    geckot: ['Gecko Turbo S', 90000], tauro: ['Stella Tauro V12', 140000], kenzan: ['Shogun Kenzan 32', 38000], kenzan35: ['Shogun Kenzan 35', 120000],
    camaro: ['Bravo Zeta 32', 26000], vette: ['Bravo Raya 63', 36000], cobra: ['Crótalo 7.0', 70000], testa: ['Stella Rossa 12', 65000],
    p959: ['Gecko 59 Rally', 110000], diablo: ['Stella Inferno V12', 100000], gt40: ['Toro Resistencia 40', 170000], furia: ['Stella Furia 40', 160000],
    abarth: ['Tizzo Scintilla 590', 3500], mini: ['Pinta Pocket S', 4500], rs911: ['Gecko 27 RS', 42000], aventa: ['Stella Toro Furioso', 280000],
    veyron: ['Vela 16', 450000], chiron: ['Vela Centauro', 650000], bambino: ['Duca Bambino', 2000] };
  const OLD = { oni: 'oni', raijin: 'oni', tora: 'evo', falke: 'falke30', lince: 'p205', toro: 'bravo', gecko: 'alpine' };

  // Las cuentas nuevas empiezan con 50.000 € y 100 ♦ (v0.32); el saldo guardado nunca se rellena.
  const DINERO_PRUEBA = 0;
  const DIAMANTES_INICIO = 40; // v0.38: antes 100 (con el cambio a dinero se compraba un coche de 250.000 € el primer día) // diamantes al empezar: se ganan en la historia, en retos y cada día
  const Save = {
    fresh() {
      return { v: 1, money: DINERO_PRUEBA || 0, /* v2.0: antes 25.000. Solo partidas nuevas: el saldo guardado no se toca */ cars: { [Cars.DEF]: { look: Cars.defaultCfg(Cars.DEF), up: {} } }, cur: Cars.DEF, career: 0,
        best: {}, sound: true, units: 'kmh', map: 'ciudad', level: 'normal', stats: { races: 0, wins: 0, earned: 0 }, ...this.extras() };
    },
    // v0.14: diamantes, historia, garaje decorado, tutorial y conducción libre
    extras() {
      return { gems: DIAMANTES_INICIO, unlocks: {}, story: null, tut: { race: 0, garage: 0 }, gar: { deco: {}, owned: {}, slots: [], wall: 'ladrillo', floor: 'hormigon', light: 'blanca' },
        free: { best: 0, km: 0 }, daily: { day: '', streak: 0 } };
    },
    load() {
      let d = null; try { mio = localStorage.getItem(MARCA); } catch (e) { mio = undefined; }
      let raw = null; try { raw = localStorage.getItem(KEY); d = JSON.parse(raw); } catch (e) { d = null; }
      // v0.85: si la partida guardada está dañada, se aparta una copia antes de empezar otra (no se pisa sin más)
      if (raw && (!d || !d.cars)) try { if (!localStorage.getItem(KEY + '.danada')) localStorage.setItem(KEY + '.danada', raw); } catch (e) { /* sin sitio */ }
      if (!d || !d.cars) {
        d = this.fresh();
        try { // coche del prototipo anterior
          const old = JSON.parse(localStorage.getItem('rr.car'));
          const id = old && OLD[old.body];
          if (id) { d.cars[id] = { look: Object.assign(Cars.defaultCfg(id), old, { body: id }), up: {} }; d.cur = id; }
        } catch (e) { /* nada que migrar */ }
      }
      if (DINERO_PRUEBA && d.money < DINERO_PRUEBA) d.money = DINERO_PRUEBA;
      const ex = this.extras(); for (const k in ex) if (d[k] === undefined) d[k] = ex[k]; // partidas de antes de la v0.14
      for (const id in d.cars) { const L = d.cars[id].look; if (L) { L.spoiler = 'no'; if (!L.kit) L.kit = 'serie'; if (!L.neonMode) L.neonMode = 'fijo'; } }
      if (root.Scenes && !root.Scenes.SCENES[d.map]) d.map = 'ciudad'; // v0.13: los mapas antiguos se quitaron
      this.retirar(d);
      for (const id in d.cars) if (!Cars.BODIES[id]) delete d.cars[id];
      if (!d.cars[d.cur]) d.cur = Object.keys(d.cars)[0] || Cars.DEF;
      if (!d.cars[d.cur]) d.cars[Cars.DEF] = { look: Cars.defaultCfg(Cars.DEF), up: {} };
      this.sanitize(d); G.save = d; return d;
    },
    // v0.43: ANTITRAMPAS. Deja la partida dentro de lo que el juego permite: números válidos, mejoras hasta su máximo y
    // reglajes dentro de los deslizadores. No borra nada legítimo; lo que no cuadra se recorta y se cuenta en d.fix.
    // v0.48: coches retirados del juego (su silueta se parecía demasiado a un coche real). Quien tenga uno recibe
    // lo que pagó por él y por sus mejoras, y un aviso al entrar (d.retirados). Los coches de cliente no se pagan.
    retirar(d) {
      if (!d || !d.cars || typeof d.cars !== 'object') return;
      let ch = false;
      for (const id in d.cars) {
        if (Cars.BODIES[id] || !(id in RETIRADOS)) continue;
        const [name, price] = RETIRADOS[id], c = d.cars[id] || {}, up = c.up && typeof c.up === 'object' ? c.up : {};
        let money = 0;
        if (!c.cliente) {
          money = price;
          for (const k in Cars.UPGRADES) { const lv = Math.max(0, Math.min(Cars.UPGRADES[k].max, up[k] | 0)); for (let l = 0; l < lv; l++) money += Math.round((price * 0.07 + 400) * (l + 1) * (k === 'nitro' ? 1.4 : 1) / 50) * 50; }
          d.money = (Number(d.money) || 0) + money;
          (d.retirados = Array.isArray(d.retirados) ? d.retirados : []).push({ name, money });
        }
        delete d.cars[id]; ch = true;
        if (d.contrato && d.contrato.body === id) { if (d.cars[d.contrato.prev]) d.cur = d.contrato.prev; d.contrato = null; }
      }
      if (!d.cars[d.cur]) d.cur = Object.keys(d.cars).find(k => Cars.BODIES[k] && !d.cars[k].cliente) || Object.keys(d.cars).find(k => Cars.BODIES[k]) || Cars.DEF;
      if (!d.cars[d.cur]) d.cars[d.cur] = { look: Cars.defaultCfg(d.cur), up: {} };
      if (ch) setTimeout(() => { if (G.save === d) Save.write(); }, 0); // que no se cobre dos veces al recargar
    },
    sanitize(d) {
      if (!d || typeof d !== 'object') return d;
      this.retirar(d);
      let n = 0;
      const num = (v, a, b, def) => { const x = Number(v); const y = Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : def; if (y !== v) n++; return y; };
      const int = (v, a, b, def) => { const y = Math.round(num(v, a, b, def)); return y; };
      d.money = Math.floor(num(d.money, 0, 2e9, 0)); d.gems = int(d.gems, 0, 1e6, 0);
      d.career = int(d.career, 0, CAREER.length, 0);
      const st = d.stats = d.stats && typeof d.stats === 'object' ? d.stats : { races: 0, wins: 0, earned: 0 };
      st.races = int(st.races, 0, 1e7, 0); st.wins = int(st.wins, 0, 1e7, 0); st.earned = num(st.earned, 0, 1e12, 0);
      if (d.free && typeof d.free === 'object') { d.free.km = num(d.free.km, 0, 1e7, 0); d.free.best = num(d.free.best, 0, 1e9, 0); }
      for (const id in d.cars) {
        const c = d.cars[id]; if (!c || typeof c !== 'object') { delete d.cars[id]; n++; continue; }
        const up = c.up = c.up && typeof c.up === 'object' ? c.up : {};
        for (const k in Cars.UPGRADES) if (up[k] !== undefined) up[k] = int(up[k], 0, Cars.UPGRADES[k].max, 0);
        if (up.mec !== undefined) up.mec = num(up.mec, 0, 1, 0);
        const T = up.tune; if (T && typeof T === 'object') {
          if (T.final !== undefined) T.final = num(T.final, 2.5, 5.5, 3.9);
          if (Array.isArray(T.gears)) T.gears = T.gears.slice(0, 8).map((g, i) => num(g, 0.45, 4.8, i ? 1 : 3.3));
          if (Array.isArray(T.boost)) T.boost = T.boost.slice(0, 8).map(b => num(b, 0.3, 1, 1));
          if (T.ride !== undefined) T.ride = num(T.ride, -30, 40, 0); if (T.tyre !== undefined) T.tyre = num(T.tyre, 0.8, 2.6, 2.2);
          if (T.antilag !== undefined) T.antilag = num(T.antilag, 0, 1, 0); if (T.launch !== undefined) T.launch = num(T.launch, 2500, 7000, 4200);
          if (T.limit !== undefined) T.limit = num(T.limit, 6500, 11000, 7900); if (T.shiftAt !== undefined) T.shiftAt = num(T.shiftAt, 5000, 10850, 6900);
          if (T.flame !== undefined) T.flame = num(T.flame, 0.5, 1.6, 1);
        }
        if (c.km !== undefined) c.km = num(c.km, 0, 1e8, 0);
        if (!c.look || typeof c.look !== 'object' || c.look.body !== id) { c.look = Object.assign(Cars.defaultCfg(id), c.look && typeof c.look === 'object' ? c.look : {}, { body: id }); n++; } // aspecto roto: se rellena con el de fábrica
        c.look.dmg = num(c.look.dmg || 0, 0, 1, 0);
      }
      if (root.Motos) root.Motos.sanitize(d); // v0.59: motos 49cc
      if (n) d.fix = (d.fix | 0) + n;
      return d;
    },
    // v0.43: reloj del móvil. Guarda la hora más alta vista; si el reloj va hacia atrás (o se adelantó para cobrar y
    // luego se devolvió) los premios por día esperan a que la hora real alcance la guardada.
    clockOK() {
      const d = G.save, now = Date.now(); if (!d) return true;
      if (!(d.clk > 0) || now >= d.clk) { d.clk = now; return true; }
      return now > d.clk - 10 * 60e3;
    },
    // v2.0: dos pestañas abiertas. Cada escritura deja su marca; si la marca no es la nuestra, otra pestaña ha jugado después:
    // no se pisa su partida, se vuelve a leer del disco.
    write() {
      if (this.vieja()) { this.relee(); return; }
      const pon = () => { localStorage.setItem(KEY, JSON.stringify(G.save)); if (mio !== undefined) { const m = PEST + '.' + (++nMar); localStorage.setItem(MARCA, m); mio = m; } };
      try { pon(); } catch (e) { // sin sitio: fuera lo prescindible (los fantasmas del contrarreloj) y otra vez; si no, se avisa
        try { for (const k of Object.keys(localStorage)) if (k.startsWith('rr.gh.')) localStorage.removeItem(k); pon(); } catch (e2) { if (Date.now() - avis > 60e3) { avis = Date.now(); G.toast && G.toast('⚠ No queda sitio en el móvil: tu partida NO se está guardando', '#ff8a8a'); } }
      }
    },
    vieja() { if (mio === undefined) return false; try { return localStorage.getItem(MARCA) !== mio; } catch (e) { return false; } },
    relee() { leeDisco(); G.toast && G.toast('Has jugado en otra pestaña: partida al día', '#bff1ff'); },
    reset() { G.save = this.fresh(); this.write(); },
    car(id) { return G.save.cars[id || G.save.cur]; },
    // Diamantes
    gemsSpend(v) { if (!amount(v) || G.save.gems < v) return false; G.save.gems -= v; this.write(); return true; },
    gemsEarn(v) { if (!amount(v) || !amount(G.save.gems + v)) return false; G.save.gems += v; this.write(); return true; },
    unlocked(k) { return !!G.save.unlocks[k]; },
    unlockGems(k, v) { if (G.save.unlocks[k]) return true; if (!this.gemsSpend(v)) return false; G.save.unlocks[k] = 1; this.write(); return true; },
    // Premio diario: 5 diamantes (+1 por cada día seguido, hasta 12)
    // v0.74: el día va por la hora LOCAL del móvil (antes UTC: en España el premio cambiaba a la 1 o las 2 de la noche)
    dayOf(t) { const x = new Date(t), z = n => String(n).padStart(2, '0'); return x.getFullYear() + '-' + z(x.getMonth() + 1) + '-' + z(x.getDate()); },
    daily() {
      const d = Save.dayOf(Date.now()), D = G.save.daily;
      if (D.day === d) return 0;
      if (!this.clockOK()) { G.toast && G.toast('⏰ La hora del móvil no cuadra: el premio diario espera a la hora real', '#ffb347'); return 0; } // v0.43
      const y = Save.dayOf(Date.now() - 864e5);
      D.streak = D.day === y ? D.streak + 1 : 1; D.day = d;
      const n = Math.min(12, 4 + D.streak); this.gemsEarn(n); return n;
    },
    // Kit de carrocería: se compra una vez por coche (con dinero o con diamantes)
    kit(k) {
      const c = this.car(), K = Cars.KITS[k], tag = 'kit:' + k; c.owned = c.owned || {};
      if (k !== 'serie' && !c.owned[tag]) {
        if (K.gems) { if (!this.gemsSpend(K.gems)) return false; } else if (!this.spend(this.kitPrice(k))) return false;
        c.owned[tag] = 1;
      }
      c.look.kit = k; this.write(); return true;
    },
    kitPrice(k) { const K = Cars.KITS[k]; return K.gems ? 0 : Math.round(K.price * (0.6 + Cars.BODIES[G.save.cur].price / 60000) / 50) * 50; },
    spend(v) { if (!amount(v) || G.save.money < v) return false; G.save.money -= v; this.write(); if (v > 0 && root.Snd && Snd.fx) Snd.fx('caja', 0.4); return true; }, // v0.79: «ka-ching» al pagar
    earn(v) { if (!amount(v) || !amount(G.save.money + v) || !amount(G.save.stats.earned + v)) return false; G.save.money += v; G.save.stats.earned += v; this.write(); return true; },
    buy(id) {
      if (G.save.cars[id] || (G.Secretos && G.Secretos.locked(id)) || !this.spend(Cars.BODIES[id].price)) return false; // v0.26: los secretos no se compran
      G.save.cars[id] = { look: Cars.defaultCfg(id), up: {} };
      G.save.cur = id; this.write(); return true;
    },
    upgrade(key) {
      const c = this.car(), lvl = c.up[key] || 0;
      if (lvl >= Cars.UPGRADES[key].max || !this.spend(Cars.upPrice(G.save.cur, key, lvl))) return false;
      c.up[key] = lvl + 1; this.write(); return true;
    },
    // Piezas del motor (PIEZAS): cada opción se compra una vez por coche; cambiar entre las tuyas es gratis
    piece(key, lvl) {
      const c = this.car(), o = Cars.PARTS[key].opts[lvl], tag = 'pieza:' + key + ':' + lvl;
      c.owned = c.owned || {}; c.up.parts = c.up.parts || {};
      if (lvl > 0 && !c.owned[tag]) { if (!this.spend(o.p)) return false; c.owned[tag] = 1; }
      c.up.parts[key] = lvl; this.write(); return true;
    },
    ownsPiece(key, lvl) { const c = this.car(); return !lvl || !!(c.owned && c.owned['pieza:' + key + ':' + lvl]); },
    // Reglajes (AJUSTES y CENTRALITA): gratis
    tune(k, v) { const c = this.car(); c.up.tune = Object.assign(Cars.tuneOf(c.up), c.up.tune || {}); c.up.tune[k] = v; this.write(); },
    resetTune(keys) { const c = this.car(), d = Cars.defaultTune(); c.up.tune = Cars.tuneOf(c.up); for (const k of keys) c.up.tune[k] = Array.isArray(d[k]) ? d[k].slice() : d[k]; this.write(); },
    // Motores y escapes: se compran una vez por coche y luego se cambian gratis
    part(kind, key) { // kind: 'engine' | 'exhaust'
      const c = this.car(), list = kind === 'engine' ? Cars.ENGINES : Cars.EXHAUSTS, P = list[key];
      c.owned = c.owned || {};
      const tag = kind + ':' + key;
      if (key !== 'serie' && !c.owned[tag]) { if (!this.spend(P.price)) return false; c.owned[tag] = 1; }
      c.up[kind] = key === 'serie' ? undefined : key; if (kind === 'engine') c.look.diesel = key === 'diesel' || (key === 'serie' && !!(Cars.BODIES[c.look.body] || {}).tdi); this.write(); return true;
    },
    outlet(key) {
      const c = this.car(), item = Cars.OUTLETS[key];
      if (!item || Cars.BODIES[G.save.cur].stats.ev) return false;
      c.owned = c.owned || {}; const tag = 'outlet:' + key;
      if (item.price && !c.owned[tag]) { if (!this.spend(item.price)) return false; c.owned[tag] = 1; }
      c.look.outlet = key; this.write(); return true;
    },
    owns(kind, key) { const c = this.car(); return key === 'serie' || !!(c.owned && c.owned[kind + ':' + key]); },
    rival(i) {
      const r = CAREER[i];
      return { name: r.name, cfg: Object.assign(Cars.defaultCfg(r.body), r.look), spec: Cars.spec(r.body, r.up), up: r.up, rivalUp: r.up, skill: SKILL[r.skill], reward: r.reward, map: r.map, boss: r.boss, face: FACES[i] };
    },
  };
  // al volver a esta pestaña (o si la otra guarda ahora mismo) se relee la partida. Con cuenta ya lo vigila la nube.
  const leeDisco = Save.load.bind(Save); // la de este fichero: con cuenta, la nube cambia Save.load por otra
  const mira = () => { const A = root.AccountCloud; if (!G.save || A && !A.guest) return; if (Save.vieja()) Save.relee(); };
  if (root.addEventListener) { root.addEventListener('storage', e => { if (e.key === MARCA) mira(); }); for (const ev of ['focus', 'pageshow']) root.addEventListener(ev, mira); }
  if (root.document && root.document.addEventListener) root.document.addEventListener('visibilitychange', () => { if (!root.document.hidden) mira(); });
  root.Save = Save; root.CAREER = CAREER; root.TIERS = TIERS; root.SKILL = SKILL;
})(window);
