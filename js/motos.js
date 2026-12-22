// v0.62 · MOTOS 49cc: modo propio con 17 motos, ciudad abierta (calles conectadas, policía, minimapa), caballitos, saltos con mortales y arrancones.
// Dibujos de ChatGPT con el mismo piloto (assets/motos, preparados con tools/motos.py; medidas en js/motometa.js).
// Física propia (no usa physics.js): la moto gira sobre la rueda trasera al levantarla y vuela en los saltos.
(function (root) {
  'use strict';
  const Math = root.Mates || root.Math; // v2.0: las mismas cuentas en todos los móviles y en el servidor (js/mates.js)
  const G = root.G, W = 640, H = 360, S = G.screens;
  const META = () => root.MOTOMETA || {};
  const PF = k => { const v = R0 && R0.opt.pique ? G.Pique.pf(k, R0) : undefined; return v !== undefined ? v : PF0(k); }; // v2.0: en un pique, las habilidades de quien te pica
  const PF0 = k => G.Piloto && G.Piloto.fx && G.Piloto.fx[k] ? G.Piloto.fx[k]() : 1; // v0.97: habilidades de moto del piloto (1 = sin efecto)
  const xp = o => { const g = G.Piloto && G.Piloto.gain ? G.Piloto.gain(o) : null; if (R0 && R0.res && g) R0.res.xp = g.xp; if (g && G.Fama && !(R0 && R0.nc && R0.nc.presta)) G.Fama.domGain(data().cur, g.xp); }; // v0.97: experiencia de piloto (v1.07: y dominio de la moto)
  const go = m => { G.mode = m; Snd.click(); };
  const TR = s => (root.ZA && root.ZA.t ? root.ZA.t(s) : s); // v1.00: traduce un trozo antes de juntarlo
  const OUT = k => (Snd.out ? Snd.out(k) : Snd.master); // v1.05: grupo del mezclador (motor, fx, amb)

  // ---------- Motos ----------
  // Las MARCAS van todas aquí: si una tienda pide quitar nombres reales, se cambian en este sitio y en ninguno más.
  // v0.69: marcas y modelos inventados (las claves internas no cambian para no romper las partidas guardadas).
  const MARCAS = { yamaha: 'Kanzaki', mbk: 'Mobix', piaggio: 'Ponzio', beta: 'Zenda', derbi: 'Darro', rieju: 'Ribalta', sherco: 'Escorpa', aprilia: 'Lírica', peugeot: 'Fausto', gilera: 'Corsario' };
  // tipo: scooter (automática, variador) o marchas (6 velocidades). cv: potencia libre de serie. susp: aguante al caer (0-1).
  // lift: facilidad para levantarla (0-1). grip: agarre. cda: resistencia al aire. imgs: colores (la primera, de serie).
  const M = (m, n, tipo, cv, kg, susp, lift, grip, cda, price, imgs, txt) => ({ m, n, tipo, cv, kg, susp, lift, grip, cda, price, imgs, txt });
  const MOTOS = {
    brisa: M('piaggio', 'Brisa 50', 'scooter', 4.9, 86, .48, .56, 1.03, .61, 2800, ['brisa'], 'Clásica de chapa redonda: suave, ligera y hecha para personalizar.'),
    pulga: M('sherco', 'Pulga 125', 'marchas', 11, 78, .93, .88, 1.05, .65, 12500, ['pulga'], 'Pit bike compacta: poco peso, mucho recorrido y diversión en las rampas.'),
    fenix: M('derbi', 'Fénix 200', 'marchas', 26, 119, .57, .78, 1.10, .54, 24500, ['fenix'], 'Dos tiempos de calle: patada arriba y chasis ligero.'),
    zip: M('piaggio', 'Pipo', 'scooter', 4.4, 80, 0.35, 0.45, 1, 0.6, 0, ['zip'], 'Pequeña y ligera. La primera de casi todos.'),
    // v0.99: las otras dos motos para elegir al empezar (de segunda mano, con el motor cansado: tan buenas como la Pipo, cada una en lo suyo)
    rodada: M('derbi', 'Ruta X Rodada', 'marchas', 5.0, 95, 0.85, 0.86, 1.0, 0.62, 1500, ['sendar'], 'De segunda mano, con 6 marchas: tú cambias. Cae de pie en los saltos.'),
    smrodada: M('derbi', 'Ruta SM Rodada', 'marchas', 5.15, 98, 0.6, 0.76, 1.06, 0.58, 1500, ['sendasm'], 'Supermotard pequeña de segunda mano: la de los caballitos.'),
    neos: M('yamaha', 'Nube', 'scooter', 4.6, 88, 0.4, 0.5, 1, 0.6, 1200, ['neos', 'neos2'], 'Cómoda y fiable, con ruedas grandes.'),
    booster: M('mbk', 'Búfalo', 'scooter', 4.8, 92, 0.7, 0.55, 1.08, 0.64, 1600, ['booster'], 'Ruedas gordas de taco: aguanta cualquier caída.'),
    ark: M('beta', 'Arpa', 'scooter', 5, 85, 0.45, 0.55, 1, 0.6, 1800, ['ark'], 'Deportiva de barrio, ágil en ciudad.'),
    jogrr: M('yamaha', 'Chispa RR', 'scooter', 5.2, 82, 0.45, 0.62, 1, 0.58, 2100, ['jogrr', 'jogrr2'], 'Muy ligera: sale disparada de los semáforos.'),
    speedfight: M('peugeot', 'Rayo X', 'scooter', 5.4, 90, 0.5, 0.6, 1.02, 0.58, 2500, ['speedfight'], 'Un clásico de las carreras de barrio.'),
    sr50: M('aprilia', 'Saeta 50', 'scooter', 5.8, 92, 0.5, 0.66, 1.04, 0.56, 3000, ['sr50'], 'Frenos y ruedas de carreras.'),
    runner: M('gilera', 'Galgo', 'scooter', 6, 95, 0.5, 0.66, 1.04, 0.56, 3400, ['runner'], 'La scooter más rápida de la calle.'),
    aerox: M('yamaha', 'Aeris', 'scooter', 6.2, 94, 0.55, 0.7, 1.05, 0.55, 3800, ['aerox', 'aerox2'], 'La reina de las scooters de 50.'),
    sendasm: M('derbi', 'Ruta SM', 'marchas', 6.6, 98, 0.6, 0.76, 1.1, 0.58, 4200, ['sendasm'], 'Supermotard de 6 marchas: caballitos fáciles.'),
    mrt: M('rieju', 'Montaraz', 'marchas', 6.8, 97, 0.75, 0.8, 1.08, 0.6, 4600, ['mrt'], 'Motard con suspensión larga.'),
    shercosm: M('sherco', 'Dardo SM', 'marchas', 7, 96, 0.65, 0.8, 1.12, 0.57, 5000, ['shercosm'], 'Motard de competición, muy precisa.'),
    sendar: M('derbi', 'Ruta X', 'marchas', 6.6, 95, 0.85, 0.86, 1.02, 0.62, 4500, ['sendar'], 'Enduro: hecha para volar y caer de pie.'),
    rr: M('rieju', 'Cabra RR', 'marchas', 7, 94, 0.9, 0.9, 1.02, 0.62, 5400, ['rr'], 'Enduro ligera: la mejor para los saltos.'),
    shercose: M('sherco', 'Dardo EN', 'marchas', 7.2, 93, 0.95, 0.9, 1.04, 0.62, 6000, ['shercose'], 'Enduro de carreras: vuela y aterriza como nadie.'),
    rs50: M('aprilia', 'Bala 50', 'marchas', 7.6, 104, 0.35, 0.5, 1.12, 0.46, 6600, ['rs50'], 'Deportiva carenada: la más rápida en recta.'),
    gpr: M('derbi', 'Furia GP', 'marchas', 7.8, 102, 0.35, 0.5, 1.14, 0.45, 7200, ['gpr'], 'Réplica de carreras: con el 86 cc pasa de 160.'),
    // v0.92: motos del CARNET. A1 (hasta 125 cc) y A2 (hasta 47 CV). Cada una con su escape de serie dibujado.
    semiauto: M('mbk', 'Hormiga 110', 'marchas', 8.6, 99, 0.5, 0.55, 1.04, 0.62, 9000, ['semiauto'], 'La de reparto de toda la vida: no se rompe nunca.'),
    pistera: M('derbi', 'Pique 115', 'marchas', 13, 95, 0.4, 0.5, 1.12, 0.5, 11000, ['pistera'], 'Preparada para piques: basculante largo y escape de expansión.'),
    cafe125: M('peugeot', 'Café 125', 'marchas', 12.5, 126, 0.45, 0.6, 1.1, 0.52, 13000, ['cafe125'], 'Clásica de las de antes, con semimanillares.'),
    smoto125: M('sherco', 'Dardo SM 125', 'marchas', 15, 134, 0.7, 0.85, 1.14, 0.56, 15500, ['smoto125'], 'Supermotard de 125: caballitos y derrapes.'),
    motoneta: M('piaggio', 'Urbana 150', 'scooter', 14, 130, 0.45, 0.5, 1.06, 0.55, 17000, ['motoneta'], 'Scooter grande: cómoda, rápida y con baúl.'),
    grau: M('yamaha', 'Faena 160', 'marchas', 15, 122, 0.55, 0.78, 1.08, 0.56, 19000, ['grau'], 'La de trabajo de todo el barrio. Caballitos de los buenos.'),
    chopera: M('gilera', 'Coyote 160', 'marchas', 15, 150, 0.5, 0.45, 1.06, 0.6, 21000, ['chopera'], 'Custom baja: para pasear… y para ganar a lo bruto.'),
    doble: M('rieju', 'Sierra 250', 'marchas', 22, 130, 0.95, 0.85, 1.06, 0.62, 27000, ['doble'], 'Trail de 250: salta y aguanta lo que le eches.'),
    sport300: M('aprilia', 'Saeta 300', 'marchas', 39, 172, 0.4, 0.55, 1.16, 0.42, 42000, ['sport300'], 'Deportiva carenada de verdad: pasa de 160.'),
    naked400: M('beta', 'Lobo 400', 'marchas', 44, 163, 0.55, 0.8, 1.16, 0.5, 52000, ['naked400'], 'Naked de 400: la más bestia del barrio.'),
  };
  // v1.04: FÍSICA 2.0 · CATEGORÍAS. Cambian cómo se siente la moto (caballito, suspensión, baches y caídas), NO la velocidad en recta:
  // eso ya lo dan la potencia, el peso y la aerodinámica de cada una (y así los arrancones siguen equilibrados).
  // g: peso en el caballito (más = más estable y cuesta más subirla) · d: amortiguación del caballito · up: respuesta a ⤴
  // tr: recorrido de suspensión (se ve) · bump: aguante en baches · land: aguante al caer de un salto
  const CLS = {
    scooter: { n: 'Scooter', pro: 'Caballito estable y fácil de controlar', con: 'Suspensión corta: sufre en baches y caídas', g: 1, d: 1.12, up: 0.95, tr: 0.7, bump: 0.9, land: 0.95 },
    ciclo: { n: 'Ciclomotor', pro: 'Ligera: sube rápido al caballito', con: 'Suspensión sencilla', g: 1, d: 1, up: 1.05, tr: 0.85, bump: 1, land: 1 },
    motard: { n: 'Supermotard', pro: 'Muy ágil: el caballito responde al momento', con: 'Nerviosa: hay que dosificar ⤴', g: 0.97, d: 0.94, up: 1.12, tr: 1.2, bump: 1.1, land: 1.05 },
    enduro: { n: 'Enduro', pro: 'Recorrido largo: vuela y aguanta baches y caídas', con: 'El caballito sube algo más despacio', g: 1, d: 1, up: 0.95, tr: 1.35, bump: 1.3, land: 1.1 },
    trail: { n: 'Trail', pro: 'Suspensión flexible: baches y caídas', con: 'Pesa: cuesta más levantarla', g: 1.06, d: 1.04, up: 0.92, tr: 1.3, bump: 1.3, land: 1.1 },
    sport: { n: 'Deportiva', pro: 'Carenada: la más rápida en recta', con: 'Suspensión dura y caballito nervioso', g: 1, d: 0.9, up: 0.97, tr: 0.6, bump: 0.85, land: 0.9 },
    naked: { n: 'Naked', pro: 'Mucho par y caballito equilibrado', con: 'Sin carenado: el aire frena a fondo', g: 1.02, d: 1.08, up: 1.05, tr: 0.9, bump: 1, land: 1 },
    custom: { n: 'Custom', pro: 'Centro de gravedad bajo: la más estable', con: 'Cuesta levantarla y salta poco', g: 1.12, d: 1.15, up: 0.85, tr: 0.75, bump: 0.95, land: 0.95 },
    cafe: { n: 'Café racer', pro: 'Clásica y equilibrada', con: 'Ni muy ágil ni muy cómoda', g: 1, d: 1.02, up: 1, tr: 0.8, bump: 0.95, land: 0.97 },
  };
  const CLS_OF = { pulga: 'enduro', fenix: 'naked', rodada: 'enduro', sendar: 'enduro', rr: 'enduro', shercose: 'enduro', doble: 'trail', smrodada: 'motard', sendasm: 'motard', mrt: 'motard', shercosm: 'motard', smoto125: 'motard',
    rs50: 'sport', gpr: 'sport', sport300: 'sport', pistera: 'sport', naked400: 'naked', grau: 'naked', chopera: 'custom', cafe125: 'cafe', semiauto: 'ciclo' };
  const clsKey = id => CLS_OF[id] || (MOTOS[id] && MOTOS[id].tipo === 'scooter' ? 'scooter' : 'ciclo'), clsOf = id => CLS[clsKey(id)];
  // v0.92: cilindrada, tiempos y carnet (0 AM hasta 50 cc · 1 A1 hasta 125 cc · 2 A2 hasta 47 CV · 3 A)
  const CC = { pulga: 125, fenix: 200, semiauto: 110, pistera: 115, cafe125: 125, smoto125: 125, motoneta: 150, grau: 160, chopera: 160, doble: 250, sport300: 300, naked400: 400 };
  const ccOf = id => CC[id] || 49, tiempos = id => (CC[id] && !['pistera', 'fenix'].includes(id) ? 4 : 2);
  const CARNETS = ['AM', 'A1', 'A2', 'A'], licOf = id => ccOf(id) <= 50 ? 0 : ccOf(id) <= 125 ? 1 : 2;
  const IDS = Object.keys(MOTOS);
  const fullName = id => MARCAS[MOTOS[id].m] + ' ' + MOTOS[id].n;
  // v1.12: «🥉 Bronce a 4.000» como frase entera (antes se montaba a trozos y en otros idiomas salía en español)
  const LOC = () => (root.ZA && ZA.locale) || 'es-ES';
  // v1.12: metros de caballito en pantalla: el récord se guarda con 1 decimal y luego se redondea; el resultado y el marcador
  // hacen lo mismo con el valor sin guardar (87,46 → 87,5 → 88 en todas partes; antes el resultado decía 87 y el menú 88)
  const mM = v => Math.round(Math.round((+v || 0) * 10) / 10);
  const medAt = (m, v) => m === 0 ? '🥉 Bronce a ' + v : m === 1 ? '🥈 Plata a ' + v : '🥇 Oro a ' + v;
  const UPS = {
    escape: { n: 'Escape de expansión', d: '+8 % de potencia', max: 3, p: 260 },
    carbu: { n: 'Carburador', d: '+6 % de potencia', max: 3, p: 220 },
    vari: { n: 'Variador / piñón', d: 'Más aceleración', max: 3, p: 200 },
    susp: { n: 'Suspensión', d: 'Aguanta caídas más duras', max: 3, p: 180 },
    gomas: { n: 'Neumáticos', d: 'Más agarre al salir', max: 3, p: 150 },
    cilindro: { n: 'Kit de cilindro', d: 'Mucha más potencia… y más calor', max: 3, p: 520 }, // v0.77
    encendido: { n: 'Encendido de carreras', d: '+6 % de potencia', max: 2, p: 300 },
    aero: { n: 'Carenado y postura', d: 'Corta mejor el aire: más punta', max: 2, p: 280 },
  };
  const CARBU = ['de serie', '17,5 mm', '19 mm', '21 mm'];
  const CIL = ['50 cc de serie', '70 cc', '86 cc', '86 cc carreras'], CILK = [1, 1.55, 2.3, 2.72]; // v0.77: kits de cilindro (potencia ×)
  const CILG = ['de serie', 'Kit 1', 'Kit 2', 'Kit de carreras'], CILKG = [1, 1.15, 1.3, 1.45]; // v0.92: en las grandes, kits más suaves
  const cilName = (id, l) => (CC[id] ? CILG : CIL)[Math.max(0, Math.min(3, l | 0))];
  const upPrice = (id, k, lvl) => Math.round(UPS[k].p * (lvl + 1) * (1 + MOTOS[id].price / 5000) / 10) * 10;

  // ---------- Partida (G.save.moto) ----------
  function data() {
    const s = G.save; if (!s) return null;
    if (!s.moto || typeof s.moto !== 'object') s.moto = { own: {}, cur: 'zip', best: { cab: 0, arr: 0, salt: {} }, liga: 0 };
    return s.moto;
  }
  function sanitize(d) { // v0.43 antitrampas: la parte de las motos también se recorta a lo que el juego permite
    if (!d || !d.moto) return;
    const m = d.moto; if (typeof m !== 'object') { delete d.moto; return; }
    const num = (v, a, b) => { const x = Number(v); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : a; };
    m.own = m.own && typeof m.own === 'object' ? m.own : {};
    for (const id in m.own) {
      if (!MOTOS[id] || !m.own[id] || typeof m.own[id] !== 'object') { delete m.own[id]; continue; }
      const o = m.own[id], up = o.up = o.up && typeof o.up === 'object' ? o.up : {};
      for (const k in up) if (!UPS[k]) delete up[k]; else up[k] = Math.round(num(up[k], 0, UPS[k].max));
      if (o.builds) { const v = o.builds; o.builds = {}; if (v && typeof v === 'object') for (const k of ['calle', 'cab', 'salto']) if (v[k] === 1) o.builds[k] = 1; }
      o.col = Math.round(num(o.col, 0, MOTOS[id].imgs.length - 1));
      if (o.dmg !== undefined) o.dmg = Math.round(num(o.dmg, 0, 100)); // v0.72: daños (los arregla Paco)
      if (o.ch !== undefined) o.ch = Math.round(num(o.ch, JET[0], JET[1]) / 2) * 2; // v0.71: chiclé del carburador
      sanStyle(o);
      // v0.96: las motos con escape de 4 tiempos dibujado (sin hueco mt.e) no admiten los diseños de expansión: si alguien lo pagó, se le devuelve
      const mt0 = META()[MOTOS[id].imgs[o.col] || id];
      if (o.st.esc && mt0 && !mt0.e) { d.money = (Number(d.money) || 0) + 500 + o.st.esc * 120; delete o.st.esc; }
    }
    if (!m.own[m.cur]) m.cur = Object.keys(m.own)[0] || 'zip';
    if (m.crew !== undefined && !(Array.isArray(m.crew) && m.crew.length === 3 && new Set(m.crew).size === 3 && m.crew.every(n => typeof n === 'string' && CREW[n]))) delete m.crew; // v1.00
    if (m.curBack !== undefined && !m.own[m.curBack]) delete m.curBack; // v1.00: la moto a la que se vuelve tras el 4 contra 4
    if (m.m49 !== undefined && !(m.own[m.m49] && licOf(m.m49) === 0)) delete m.m49;
    const b = m.best = m.best && typeof m.best === 'object' ? m.best : {};
    b.cab = num(b.cab, 0, 5000); b.arr = num(b.arr, 0, 60); b.tot = num(b.tot, 0, 1e7);
    b.salt = b.salt && typeof b.salt === 'object' ? b.salt : {};
    for (const k in b.salt) { const v = b.salt[k]; if (!v || typeof v !== 'object') { delete b.salt[k]; continue; } v.p = Math.round(num(v.p, 0, 1e6)); v.med = Math.round(num(v.med, 0, 3)); v.fin = v.fin || v.med > 0 ? 1 : 0; }
    m.liga = Math.round(num(m.liga, 0, RIVALES.length));
    if (m.vs !== undefined) { if (!m.vs || typeof m.vs !== 'object' || Array.isArray(m.vs)) m.vs = {}; for (const k in m.vs) { const v = m.vs[k]; if (!RIVALES.some(q => q.n === k) || !v || typeof v !== 'object') { delete m.vs[k]; continue; } m.vs[k] = { g: Math.round(num(v.g, 0, 9999)), p: Math.round(num(v.p, 0, 9999)), u: v.u === 1 || v.u === -1 ? v.u : 0 }; } } // v2.0: tu historial con cada rival
    if (m.banda !== undefined) m.banda = Math.round(num(m.banda, 0, 6)); // v0.79: 4 contra 4
    if (b.placa !== undefined) b.placa = num(b.placa, 0, 2000);
    if (b.city !== undefined) b.city = Math.round(num(b.city, 0, 1e6)); // v0.99: veces que has salido a la ciudad
    if (b.rt !== undefined) b.rt = num(b.rt, 0, 3); // v1.01: mejor reacción
    if (b.cabPr > 0) { b.cabPrH = Math.max(num(b.cabPrH, 0, 1e6), num(b.cabPr, 0, 1e6)); delete b.cabPr; } // v2.0: el récord antiguo de Precisión se hacía sin pisar las zonas y ya no se puede batir: queda como «histórico»
    if (m.arrN !== undefined) m.arrN = Math.round(num(m.arrN, 0, 99));
    for (const k of ['cabP', 'cabS', 'cabC', 'cabL', 'cabPz', 'cabPrH']) if (b[k] !== undefined) b[k] = num(b[k], 0, k === 'cabC' ? 3 : k === 'cabS' ? 600 : 1e6); // v1.02: récords de caballitos
    if (b.cabM !== undefined) { if (!b.cabM || typeof b.cabM !== 'object' || Array.isArray(b.cabM)) b.cabM = {}; for (const k in b.cabM) if (!MOTOS[k]) delete b.cabM[k]; else b.cabM[k] = num(b.cabM[k], 0, 5000); }
    if (b.crono !== undefined) { if (!b.crono || typeof b.crono !== 'object' || Array.isArray(b.crono)) b.crono = {}; // v1.09: contrarreloj
      for (const k in b.crono) { const v = b.crono[k]; if (!CRONO.some(T => T.id === k) || !v || typeof v !== 'object') { delete b.crono[k]; continue; }
        v.t = num(v.t, 5, 900); v.med = Math.round(num(v.med, 0, 3)); if (v.pl) v.pl = 1; else delete v.pl; v.sp = Array.isArray(v.sp) ? v.sp.slice(0, 4).map(x => num(x, 0, 900)) : []; } }
    if (m.elim !== undefined) { if (!m.elim || typeof m.elim !== 'object' || Array.isArray(m.elim)) m.elim = {}; m.elim.w = Math.round(num(m.elim.w, 0, 1e5)); m.elim.r = Math.round(num(m.elim.r, 0, 9)); } // v1.09: eliminación
    if (b.arrM !== undefined) { if (!b.arrM || typeof b.arrM !== 'object' || Array.isArray(b.arrM)) b.arrM = {}; for (const k in b.arrM) if (!MOTOS[k]) delete b.arrM[k]; else b.arrM[k] = num(b.arrM[k], 0, 60); } // v1.01: récord del ⅛ con cada moto
    if (m.pts !== undefined) m.pts = Math.round(num(m.pts, 0, 12)); // v0.72: carnet por puntos
    if (m.ptsDay !== undefined && !/^\d{4}-\d\d-\d\d$/.test(String(m.ptsDay))) delete m.ptsDay;
    m.jobs = Math.round(num(m.jobs, 0, 1e6));
    // v0.92: permiso de la autoescuela (0 AM, 1 A1, 2 A2). Si ya tienes una moto de un permiso, ese permiso cuenta como sacado.
    m.lic = Math.round(num(m.lic, 0, 2)); for (const id in m.own) m.lic = Math.max(m.lic, licOf(id)); if (m.ex !== undefined) { const x = m.ex; if (x && typeof x === 'object' && x.l === m.lic + 1 && x.l < 3) { const i = Math.round(num(x.i, 0, 4)); m.ex = { l: x.l, i, good: Math.min(i, Math.round(num(x.good, 0, 4))) }; } else delete m.ex; }
    if (G.Pena) G.Pena.limpia(m); if (G.Temp) G.Temp.limpia(m); if (G.Ropero) G.Ropero.limpia(m); if (G.Barrio) G.Barrio.limpia(m); if (G.Jefes) G.Jefes.limpia(m); if (G.Vecinos) G.Vecinos.limpia(m); if (G.Noche) G.Noche.limpia(m); // v2.0: lo comprado vale en todas las motos
  }
  const owned = id => !!(data() && data().own[id]);
  function giveStarter() { const d = data(); if (!Object.keys(d.own).length) { d.own.zip = { up: {}, col: 0 }; d.cur = 'zip'; Save.write(); return true; } return false; }

  // ---------- Física ----------
  const GRAV = 9.81, PXM = 260;
  // v0.71: chiclé (paso de gasolina del carburador). Cada carburador tiene su chiclé bueno; con menos va «pobre»
  // (un poco más de potencia pero se calienta y puede gripar) y con más va «rico» (menos potencia, más humo, motor fresco).
  const JET = [60, 90], jetOpt = carbu => 66 + 6 * (carbu | 0);
  function jetFx(carbu, ch) {
    const dj = ch === undefined ? 0 : (ch - jetOpt(carbu)) / 2, lean = Math.max(0, -dj), rich = Math.max(0, dj);
    const pw = 1 + Math.min(lean, 3) * 0.012 - Math.max(0, lean - 3) * 0.03 - rich * 0.015;
    return { dj, pw, heat: 1 + lean * 0.2 - rich * 0.07, smoke: 1 + rich * 0.25 - lean * 0.08, plug: dj <= -3 ? 'blanca' : dj < -1 ? 'gris' : dj <= 1 ? 'marron' : dj <= 3 ? 'oscura' : 'negra' };
  }
  function spec(id, up, ch) {
    const B = MOTOS[id], u = up || {}, mt = META()[B.imgs[0]] || { r: [70, 370, 70], f: [400, 370, 72] }, jet = jetFx(u.carbu, ch);
    const cil = Math.min(3, u.cilindro | 0), cv = B.cv * (1 + 0.08 * (u.escape | 0) + 0.06 * (u.carbu | 0) + 0.06 * (u.encendido | 0)) * (CC[id] ? CILKG : CILK)[cil] * jet.pw;
    const m = B.kg + 72 + cil * 1.5, Wt = cv * 735.5 * 0.86, cda = B.cda * (1 - 0.09 * (u.aero | 0)), crr = 0.015 * m * GRAV;
    let v = 15; for (let i = 0; i < 30; i++) { const f = 0.6 * cda * v * v * v + crr * v - Wt, df = 1.8 * cda * v * v + crr; v -= f / df; } // punta sin límite de régimen
    const wb = (mt.f[0] - mt.r[0]) / PXM, Rr = mt.r[2] / PXM, Rf = mt.f[2] / PXM;
    return { id, tipo: B.tipo, t4: tiempos(id) === 4, cv, W: Wt, m, cda, crr, vtop: v, wb, Rr, Rf, acc: 1 + 0.06 * (u.vari | 0), susp: Math.min(1, B.susp + 0.07 * (u.susp | 0)),
      lift: B.lift, grip: B.grip * (1 + 0.05 * (u.gomas | 0)), carbu: u.carbu | 0, jet, cil, heat: 1 + 0.18 * cil, cl: clsOf(id), cls: clsKey(id),
      gears: B.tipo === 'marchas' ? [3, 2.1, 1.62, 1.32, 1.13, 1].map(k => k * 11400 / (v * 1.03)) : null };
  }
  // curva de un 2 tiempos: poca fuerza abajo y patada al entrar en la «banda» (9.000-11.500 rpm)
  const PC = [[1500, 0.12], [4000, 0.28], [6500, 0.52], [8500, 0.84], [10500, 1], [11700, 0.9], [12400, 0.62]];
  const curve = r => { if (r <= PC[0][0]) return PC[0][1]; for (let i = 1; i < PC.length; i++) if (r <= PC[i][0]) { const [a, va] = PC[i - 1], [b, vb] = PC[i]; return va + (vb - va) * (r - a) / (b - a); } return PC[PC.length - 1][1]; };
  const LIMIT = 12300;
  // fuerza del motor en la rueda (N) y régimen, para una moto en el estado b
  function drive(sp, b, dt) {
    const v = Math.max(0, b.vx);
    if (b.eng === false) { b.rpm += (0 - b.rpm) * Math.min(1, dt * 3); return 0; } // v0.71: motor parado (gripado o sin arrancar)
    if (sp.tipo === 'scooter') {
      // variador: el motor se queda arriba (~8.500 rpm) y la relación cambia sola; el embrague centrífugo patina al salir
      const tgt = b.thr ? 8200 + 1400 * Math.min(1, v / sp.vtop) + sp.carbu * 150 : 1600 + Math.min(4000, v * 160);
      b.rpm += (tgt - b.rpm) * Math.min(1, dt * (b.thr ? 7 : 4));
      if (!b.thr) return 0;
      const clutch = Math.min(1, 0.55 + b.rpm / 9000 * 0.5);
      return sp.W * sp.acc * clutch / Math.max(v, 5) * (b.rpm / 9600);
    }
    // marchas: rpm según la velocidad y la marcha (embrague patinando al salir)
    const k = sp.gears[b.gear - 1], wr = v * k;
    if (b.shiftT > 0) { b.shiftT -= dt; b.rpm += (wr - b.rpm) * Math.min(1, dt * 20); return 0; }
    if (!b.thr) { b.rpm += (Math.max(1500, wr) - b.rpm) * Math.min(1, dt * 8); return 0; }
    const clutchR = 8200 + sp.carbu * 200;
    if (b.gear === 1 && wr < clutchR) { b.rpm += (clutchR - b.rpm) * Math.min(1, dt * 10); return sp.W * curve(clutchR) * k / clutchR * 0.95 * sp.acc; }
    b.rpm = wr;
    if (wr >= LIMIT) { b.cut = (b.cut || 0) + dt; if ((b.cut % 0.09) < 0.045) return 0; } // corte de encendido
    return sp.W * curve(wr) * k / Math.max(1500, wr) * sp.acc;
  }
  const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  // ---------- Terreno ----------
  // Lista de puntos [x, h] en metros. h < 0: foso. kinds: rampas y decorados para dibujar.
  function Course(pts, objs) {
    this.p = pts; this.o = objs || []; this.end = pts[pts.length - 1][0];
  }
  Course.prototype.h = function (x) {
    const p = this.p; if (x <= p[0][0]) return p[0][1]; if (x >= this.end) return p[p.length - 1][1];
    let lo = 0, hi = p.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m][0] <= x) lo = m; else hi = m; }
    const a = p[lo], b = p[hi]; return b[0] === a[0] ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  };
  // pendiente bajo x; en un borde (labio de la rampa, pared del foso) se queda con el lado más suave
  Course.prototype.slope = function (x) {
    const h0 = this.h(x), b = Math.atan2(h0 - this.h(x - 0.12), 0.12), f = Math.atan2(this.h(x + 0.12) - h0, 0.12);
    return Math.abs(b - f) > 0.5 ? (Math.abs(b) < Math.abs(f) ? b : f) : (b + f) / 2;
  };
  // Construye un circuito a partir de piezas: ['llano', m], ['rampa', largo, alto], ['mesa', subida, alto, arriba, bajada],
  // ['foso', subida, alto, hueco, bajada], ['badenes', n], ['olas', n], ['escalon', subida, alto, arriba]
  function build(pieces) {
    const pts = [[-30, 0]], objs = [], cps = [0]; let x = 0;
    const add = (dx, h) => { x += dx; pts.push([x, h]); };
    const curveUp = (L, Hh, h0) => { for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push([x + L * t, h0 + (Hh - h0) * (0.35 * t + 0.65 * t * t)]); } x += L; };
    const curveDown = (L, Hh) => { for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push([x + L * t, Hh * (1 - (1.6 * t - 0.6 * t * t))]); } x += L; };
    for (const pc of pieces) {
      const [k, a, b, c, d] = pc;
      if (k === 'llano') { cps.push(x + 1); add(a, 0); }
      else if (k === 'rampa') { const x0 = x; curveUp(a, b, 0); pts.push([x + 0.001, 0]); objs.push({ k: 'rampa', x0, x1: x, h: b }); }
      else if (k === 'mesa') { const x0 = x; curveUp(a, b, 0); add(c, b); curveDown(d, b); objs.push({ k: 'mesa', x0, x1: x, h: b }); }
      else if (k === 'escalon') { const x0 = x; curveUp(a, b, 0); add(c, b); pts.push([x + 0.001, 0]); objs.push({ k: 'mesa', x0, x1: x, h: b, drop: 1 }); }
      else if (k === 'foso') {
        const x0 = x; curveUp(a, b, 0); const x1 = x; pts.push([x + 0.001, -3]); x += c; pts.push([x, -3]); pts.push([x + 0.001, b * 0.9]);
        const x2 = x; curveDown(d, b * 0.9); objs.push({ k: 'rampa', x0, x1, h: b }, { k: 'foso', x0: x1, x1: x2 }, { k: 'caida', x0: x2, x1: x, h: b * 0.9 });
      }
      else if (k === 'badenes') { for (let i = 0; i < a; i++) { const x0 = x; add(0.35, 0.09); add(0.35, 0); objs.push({ k: 'baden', x0, x1: x }); add(3 + (i % 2) * 2, 0); } }
      else if (k === 'olas') { const x0 = x; for (let i = 0; i < a; i++) { for (let j = 1; j <= 6; j++) pts.push([x + j * 0.5, 0.45 * Math.sin(j / 6 * Math.PI)]); x += 3; } objs.push({ k: 'olas', x0, x1: x }); }
      else if (k === 'suave') { for (let j = 1; j <= 16; j++) pts.push([x + a * j / 16, b * (1 - Math.cos(j / 16 * Math.PI * 2)) / 2]); objs.push({ k: 'suave', x0: x, x1: x + a, h: b }); x += a; } // v2.0: lomo largo (a m de largo, b de alto): no te hace saltar
      else if (k === 'meta') { objs.push({ k: 'meta', x0: x }); add(60, 0); }
    }
    const len = x; add(400, 0);
    const C = new Course(pts, objs); C.len = len; C.cps = cps; C.fin = (objs.find(o => o.k === 'meta') || {}).x0 || 1e9; return C;
  }
  const CIRCUITOS = [
    { id: 'poligono', n: 'Polígono', scene: 'poligono', t: 70, med: [4000, 10000, 16000], premio: 1, piezas: [['llano', 26], ['rampa', 3.6, 1.1], ['llano', 26], ['mesa', 4, 1.3, 5, 5], ['llano', 18], ['badenes', 3], ['llano', 24], ['foso', 4, 1.5, 4, 5], ['llano', 26], ['rampa', 4.2, 1.6], ['llano', 30], ['escalon', 4, 1.4, 8], ['llano', 26], ['foso', 4.5, 1.8, 5.5, 6], ['llano', 30], ['rampa', 4.6, 2], ['llano', 30], ['meta']] },
    { id: 'cantera', n: 'Cantera', scene: 'barro', t: 80, med: [5000, 12000, 20000], premio: 1.5, piezas: [['llano', 26], ['olas', 4], ['llano', 22], ['rampa', 4.2, 1.7], ['llano', 30], ['mesa', 4.5, 1.9, 6, 6], ['llano', 26], ['foso', 4.5, 1.9, 6, 7], ['llano', 24], ['olas', 6], ['llano', 24], ['rampa', 5, 2.2], ['llano', 34], ['foso', 5, 2.2, 7.5, 8], ['llano', 28], ['mesa', 5, 2.4, 6, 8], ['llano', 30], ['meta']] },
    { id: 'puerto', n: 'Puerto', scene: 'puerto', t: 90, med: [6000, 14000, 24000], premio: 2.2, piezas: [['llano', 28], ['rampa', 4.4, 1.9], ['llano', 32], ['foso', 5, 2.2, 7, 8], ['llano', 26], ['escalon', 4.5, 2, 6], ['llano', 26], ['rampa', 5.2, 2.5], ['llano', 36], ['foso', 5.5, 2.5, 8.5, 9], ['llano', 24], ['badenes', 4], ['llano', 22], ['mesa', 5.5, 2.7, 7, 9], ['llano', 30], ['foso', 6, 2.8, 10, 10], ['llano', 32], ['meta']] },
    // v0.89: Cañón Rojo, el más largo y alto (se abre con bronce en Puerto)
    { id: 'canon', n: 'Cañón Rojo', scene: 'canon', t: 100, med: [7000, 16000, 28000], premio: 2.8, piezas: [['llano', 28], ['rampa', 4.6, 2.1], ['llano', 34], ['mesa', 5.5, 2.6, 7, 9], ['llano', 26], ['olas', 5], ['llano', 24], ['foso', 5.5, 2.6, 9, 9], ['llano', 28], ['escalon', 5, 2.4, 7], ['llano', 28], ['rampa', 5.6, 2.9], ['llano', 38], ['foso', 6, 3, 10.5, 10], ['llano', 26], ['badenes', 4], ['llano', 24], ['mesa', 6, 3.1, 8, 10], ['llano', 32], ['foso', 6.5, 3.2, 11, 11], ['llano', 34], ['meta']] },
    { id: 'patio', get n() { return G.MotoWorkshop ? G.MotoWorkshop.tx('patio') : 'Patio de saltos'; }, scene: 'poligono', practice: 1, t: 90, med: [4500, 10000, 17000], premio: .8, piezas: [['llano', 42], ['mesa', 7, 1.8, 4, 10], ['llano', 35], ['rampa', 7, 2.4], ['llano', 44], ['mesa', 8, 2.6, 5, 12], ['llano', 42], ['rampa', 8, 3.2], ['llano', 50], ['meta']] },
  ];

  // Arrancón: escalera de 8 rivales (⅛ de milla). Nombres inventados.
  const R = (n, moto, up, rt, sh, premio, col) => ({ n, moto, up, rt, sh, premio, col: col || 0 });
  const RIVALES = [
    R('Lolo', 'zip', {}, [0.5, 0.75], 0.86, 250), R('La Pecas', 'neos', {}, [0.34, 0.5], 0.88, 350, 1), R('Rulo', 'booster', { escape: 1 }, [0.3, 0.44], 0.9, 450),
    R('Yeray', 'jogrr', { escape: 1, carbu: 1 }, [0.26, 0.4], 0.92, 600, 1), R('Chusta', 'speedfight', { escape: 2, carbu: 1, vari: 1 }, [0.22, 0.34], 0.94, 800),
    R('Kiko', 'aerox', { escape: 2, carbu: 2, vari: 2 }, [0.2, 0.3], 0.95, 1000, 1), R('Mamen', 'sendasm', { escape: 2, carbu: 2, vari: 2, gomas: 2, cilindro: 1 }, [0.17, 0.26], 0.96, 1300),
    R('Rayo', 'gpr', { escape: 3, carbu: 3, vari: 3, gomas: 3, cilindro: 1, encendido: 1 }, [0.14, 0.22], 0.98, 2000),
    // v0.94: categoría A1 (hasta 125 cc) y A2: hace falta el permiso para correr contra ellos
    R('Neno', 'semiauto', { escape: 2, carbu: 1 }, [0.2, 0.3], 0.94, 2500), R('Lore', 'cafe125', { escape: 2, carbu: 2, vari: 1 }, [0.18, 0.27], 0.95, 3200),
    R('Kevin', 'smoto125', { escape: 2, carbu: 2, vari: 2, gomas: 1 }, [0.16, 0.24], 0.96, 4000), R('Tano', 'pistera', { escape: 3, carbu: 3, vari: 2, gomas: 2, cilindro: 1 }, [0.14, 0.22], 0.97, 5000),
    R('Yaiza', 'doble', { escape: 2, carbu: 2 }, [0.16, 0.24], 0.95, 6000), R('Bruno', 'chopera', { escape: 3, carbu: 2, vari: 2, cilindro: 1 }, [0.15, 0.22], 0.96, 7500),
    R('Sheila', 'sport300', { escape: 2, carbu: 2, vari: 2, gomas: 2, cilindro: 1 }, [0.13, 0.2], 0.97, 9500), R('El Jefe', 'naked400', { escape: 3, carbu: 3, vari: 3, gomas: 3, cilindro: 2, encendido: 1 }, [0.12, 0.18], 0.985, 12000),
  ];
  // v1.01: ARRANCONES 2.0 · cada rival tiene un perfil y comete los errores de su perfil (nadie acelera «por arte de magia»:
  // la IA solo sabe cuándo se pone el verde, igual que tú). rt: reacción ±; jit: rpm de error al cambiar (motos de marchas);
  // over: cambia tarde (se come el limitador); foul: probabilidad de salida nula; cut: probabilidad de cortar gas al salir (rueda arriba o atasco).
  const PERF = {
    salidas: { n: 'Salidas', t: 'Sale muy rápido; cambia normal', c: '#4fd2ff', rt: -0.03, jit: 450, foul: 0.02 },
    cambios: { n: 'Cambios', t: 'Cambia en el punto justo; sale algo lento', c: '#7dff9a', rt: 0.02, jit: 120 },
    constante: { n: 'Constante', t: 'Siempre igual: sin sorpresas', c: '#cfd8e2', narrow: 1, jit: 250 },
    agresivo: { n: 'Agresivo', t: 'Sale a tope: a veces se adelanta o se le sube la rueda', c: '#ff7a2f', rt: -0.02, jit: 500, over: 650, foul: 0.06, cut: 0.3 },
    nervioso: { n: 'Nervioso', t: 'A veces se adelanta o se atasca al salir', c: '#ffe14a', wide: 0.08, jit: 1100, foul: 0.08, cut: 0.15 },
    tecnico: { n: 'Técnico', t: 'Cambios perfectos: difícil de pillar', c: '#b07bff', jit: 60 },
    veterano: { n: 'Veterano', t: 'No falla nunca, pero no arriesga', c: '#ffb347', rt: 0.015, jit: 200 },
  };
  const PERF_DE = { Lolo: 'nervioso', 'La Pecas': 'constante', Rulo: 'agresivo', Yeray: 'salidas', Chusta: 'veterano', Kiko: 'agresivo', Mamen: 'cambios', Rayo: 'tecnico',
    Neno: 'cambios', Lore: 'veterano', Kevin: 'nervioso', Tano: 'tecnico', Yaiza: 'constante', Bruno: 'veterano', Sheila: 'salidas', 'El Jefe': 'tecnico' };
  RIVALES.forEach(rv => { rv.pf = PERF_DE[rv.n] || 'constante'; });
  const LIM_AI = 12250, shBase = b => 10400 + 1300 * b.ai.sh;
  function aiShift(b) { const P = b.pf; if (!P) return; b.shTgt = Math.max(9600, Math.min(LIM_AI, shBase(b) + (P.over || 0) + (Math.random() * 2 - 1) * (P.jit || 0))); }
  function setRival(rv, ri, r) { // v1.01: reacción, salida nula y errores de este rival en esta carrera
    const P = PERF[ri.pf], R = Math.random; let [a, b2] = ri.rt; rv.pf = P;
    if (P.narrow) { const m = (a + b2) / 2; a = m - 0.015; b2 = m + 0.015; }
    if (P.wide) b2 += P.wide;
    rv.rt = Math.max(0.1, a + R() * (b2 - a) + (P.rt || 0));
    if (P.foul && R() < P.foul) rv.foulAt = 1.2 + R() * Math.max(0.1, r.greenAt - 1.35);
    if (P.cut && R() < P.cut) { const t0 = rv.rt + 0.25 + R() * 0.5; rv.cut = [t0, t0 + 0.18 + R() * 0.17]; }
    aiShift(rv);
  }
  const RIV49 = 8, rivCat = i => i < RIV49 ? 0 : i < RIV49 + 4 ? 1 : 2; // 0-7: 49 cc · 8-11: A1 · 12-15: A2
  const rivOk = (i, d) => i <= (d.liga | 0) && rivCat(i) <= (d.lic | 0); // se puede correr contra él

  // v0.79: 4 CONTRA 4: tú y tu peña (Toni, Rocío y Bubu) contra una banda, ¼ de milla. Puntos por puesto; gana el equipo que sume más.
  const PTS4 = [10, 8, 6, 5, 4, 3, 2, 1], D4 = 402.336, WIN4 = 4; // suman 39 (+4 al equipo del ganador = 43): nunca hay empate
  const P4 = i => PTS4[i] + (i === 0 ? WIN4 : 0); // v1.00: quien gana la carrera vale 14: llegar 1.º casi siempre da la victoria a su peña
  // v1.00: GUERRAS DE PEÑAS. Seis compañeros, cada uno útil en lo suyo; llevas a tres. Su especialidad cambia de verdad cómo corren
  // (reflejos, cambios, mejoras de la moto, agarre). Los que no están desde el principio se unen al vencer a una banda.
  // Ventajas pequeñas y parecidas (≈0,2-0,3 s en el ¼ de milla): pw = potencia ×, rt = reacción, wet = con lluvia sale antes.
  const CREW = {
    'Toni': { t: 'Constante: siempre sale bien', f: q => { q.rt = [q.rt[0], q.rt[0] + 0.02]; q.pw = 1.015; } },
    'Rocío': { t: 'Agarre: con lluvia es la mejor', f: q => { q.up.gomas = Math.min(3, (q.up.gomas | 0) + 1); q.pw = 1.015; q.wet = 0.15; } },
    'Bubu': { t: 'Veterano: no falla un cambio', f: q => { q.pw = 1.025; q.sh = Math.min(0.995, q.sh + 0.03); } },
    'Chispa': { t: 'Reflejos: sale como un rayo', f: q => { q.rt = [Math.max(0.1, q.rt[0] - 0.12), Math.max(0.12, q.rt[1] - 0.12)]; q.pw = 1.01; }, need: 2 },
    'Tuercas': { t: 'Mecánico: su moto va más fina', f: q => { q.pw = 1.035; }, need: 3 },
    'Kevin': { t: 'Novato: mejora al ganar bandas', f: (q, r, d) => { const n = Math.min(5, d.banda | 0); q.pw = 0.99 + 0.009 * n; q.rt = [q.rt[0] + 0.03 - 0.012 * n, q.rt[1] + 0.03 - 0.012 * n]; } },
  };
  const PENA_PW = 0.975; // la base de tu peña: con su especialidad quedan como antes de v1.00 (de media)
  const CREW_IDS = Object.keys(CREW), CREW0 = ['Toni', 'Rocío', 'Bubu'];
  const crewOk = (n, d) => CREW[n] && (d.banda | 0) >= (CREW[n].need || 0);
  function crew() { const d = data(), c = Array.isArray(d.crew) ? d.crew : CREW0; return c.length === 3 && new Set(c).size === 3 && c.every(n => crewOk(n, d)) ? c : CREW0; }
  const Bn = (n, col, premio, riders, pena) => ({ n, col, premio, riders: riders.map(a => ({ n: a[0], moto: a[1], up: a[2], rt: a[3], sh: a[4] })), pena: pena.map(a => ({ moto: a[0], up: a[1], rt: a[2], sh: a[3] })) });
  const BANDAS = [
    Bn('Los del Parque', '#ff5a6e', 600, [['Lolo', 'zip', {}, [0.4, 0.6], 0.86], ['Nacho', 'neos', {}, [0.38, 0.56], 0.87], ['La Pecas', 'neos', {}, [0.34, 0.5], 0.88], ['Rulo', 'booster', { escape: 1 }, [0.32, 0.46], 0.9]],
      [['zip', {}, [0.4, 0.58], 0.87], ['neos', {}, [0.38, 0.54], 0.88], ['booster', {}, [0.36, 0.52], 0.88]]),
    Bn('Las Avispas', '#ffe14a', 900, [['Yeray', 'jogrr', { escape: 1, carbu: 1 }, [0.28, 0.42], 0.92], ['Sole', 'ark', { escape: 1, carbu: 1 }, [0.3, 0.44], 0.9], ['Chusta', 'speedfight', { escape: 1 }, [0.28, 0.4], 0.92], ['Mery', 'jogrr', { escape: 1 }, [0.3, 0.46], 0.9]],
      [['jogrr', { escape: 1 }, [0.3, 0.46], 0.9], ['ark', { escape: 1 }, [0.32, 0.46], 0.9], ['speedfight', {}, [0.3, 0.44], 0.9]]),
    Bn('Los del Muelle', '#ffa020', 1300, [['Kiko', 'aerox', { escape: 2, carbu: 2 }, [0.22, 0.32], 0.94], ['Tano', 'sr50', { escape: 2, carbu: 1 }, [0.24, 0.36], 0.93], ['Paqui', 'runner', { escape: 1, carbu: 1 }, [0.24, 0.36], 0.93], ['Gus', 'speedfight', { escape: 2, carbu: 1, vari: 1 }, [0.24, 0.34], 0.94]],
      [['sr50', { escape: 2, carbu: 1 }, [0.24, 0.36], 0.93], ['runner', { escape: 1, carbu: 1 }, [0.25, 0.37], 0.93], ['aerox', { escape: 2, carbu: 1 }, [0.24, 0.35], 0.93]]),
    Bn('Motard Crew', '#b07bff', 1800, [['Mamen', 'sendasm', { escape: 2, carbu: 2, vari: 2 }, [0.18, 0.28], 0.95], ['Dani', 'mrt', { escape: 2, carbu: 2 }, [0.2, 0.3], 0.95], ['Jessi', 'shercosm', { escape: 2, carbu: 2, vari: 1 }, [0.18, 0.28], 0.96], ['Bolo', 'sendar', { escape: 2 }, [0.2, 0.3], 0.94]],
      [['sendasm', { escape: 2, carbu: 2, vari: 1 }, [0.2, 0.3], 0.95], ['mrt', { escape: 1, carbu: 1 }, [0.22, 0.32], 0.94], ['shercosm', { escape: 2, carbu: 1, vari: 1 }, [0.2, 0.3], 0.95]]),
    Bn('Los Carenados', '#2bd67b', 2600, [['Rayo', 'gpr', { escape: 2, carbu: 2, vari: 2, cilindro: 1 }, [0.16, 0.24], 0.97], ['Vane', 'rs50', { escape: 3, carbu: 2, vari: 2, gomas: 2, cilindro: 1 }, [0.16, 0.24], 0.97], ['Pipe', 'aerox', { escape: 3, carbu: 3, vari: 3, cilindro: 1 }, [0.17, 0.25], 0.96], ['Moha', 'rs50', { escape: 2, carbu: 2 }, [0.18, 0.26], 0.96]],
      [['rs50', { escape: 2, carbu: 1 }, [0.2, 0.28], 0.95], ['gpr', { escape: 2, carbu: 1 }, [0.19, 0.27], 0.95], ['aerox', { escape: 2, carbu: 2, vari: 2 }, [0.2, 0.28], 0.95]]),
    Bn('La Banda del Humo', '#ff4fd8', 4000, [['El Niño', 'gpr', { escape: 3, carbu: 3, vari: 3, gomas: 3, cilindro: 2, encendido: 1 }, [0.13, 0.2], 0.98], ['Sandra', 'rs50', { escape: 3, carbu: 3, vari: 3, gomas: 3, cilindro: 2 }, [0.14, 0.21], 0.98], ['Toñín', 'gpr', { escape: 3, carbu: 2, vari: 2, cilindro: 1 }, [0.15, 0.22], 0.97], ['Chino', 'shercosm', { escape: 3, carbu: 3, vari: 2, cilindro: 2 }, [0.15, 0.22], 0.97]],
      [['gpr', { escape: 3, carbu: 3, vari: 3, gomas: 3, cilindro: 2 }, [0.14, 0.21], 0.98], ['rs50', { escape: 3, carbu: 3, vari: 2, gomas: 2, cilindro: 2 }, [0.15, 0.22], 0.97], ['aerox', { escape: 3, carbu: 3, vari: 3, gomas: 2, cilindro: 1 }, [0.16, 0.23], 0.97]]),
  ];
  const MYCOL = '#4fd2ff';
  // v1.06: ESTRATEGIA DE LA PEÑA (antes de cada 4 contra 4). Las que arriesgan pueden salir mal: es una apuesta, no una mejora gratis.
  const EST = {
    una: { n: 'TODOS A UNA', t: 'Cada uno corre como sabe. Sin sorpresas.' },
    rayo: { n: 'SALIDA RELÁMPAGO', t: 'Tu peña sale 0,05 s antes, pero a cada uno se le puede calar la moto (12 %).' },
    limite: { n: 'MOTOS AL LÍMITE', t: 'Algo más de potencia, pero a cada uno se le puede gripar a mitad (25 %).' },
    seguro: { n: 'A LO SEGURO', t: 'Salidas siempre buenas, sin riesgo, pero nunca las mejores.' },
  };
  const estOf = () => { const d = data(); return EST[d.est] ? d.est : 'una'; };
  // v1.06: COPAS · 3 carreras seguidas contra 3 bandas; gana la peña que sume más puntos entre las tres
  const COPAS = [
    { id: 'barrio', n: 'COPA DEL BARRIO', b: [0, 1, 2], need: 3, premio: 2500, col: '#4fd2ff' },
    { id: 'motard', n: 'COPA MOTARD', b: [2, 3, 4], need: 5, premio: 5000, col: '#b07bff' },
    { id: 'humo', n: 'COPA DEL HUMO', b: [3, 4, 5], need: 6, premio: 8000, col: '#ff4fd8' },
  ];
  if (G.Eco.on) { G.Eco.PRE.arr.forEach((v, i) => { if (RIVALES[i]) RIVALES[i].premio = v; }); G.Eco.PRE.banda.forEach((v, i) => { if (BANDAS[i]) BANDAS[i].premio = v; }); G.Eco.PRE.copa.forEach((v, i) => { COPAS[i].premio = v; }); } // v2.0: js/economia.js
  const copaOf = id => COPAS.find(C => C.id === id);

  // Motores reales CC0 por familia. Los efectos de calle mantienen su cargador propio.
  const engine = (...args) => root.MotoSound.step(...args);
  // ---------- Efectos grabados: calle, arranque y golpes (créditos en assets/sonidos/motos).
  const SBUF = {};
  function sbuf(name) {
    if (SBUF[name] !== undefined) return SBUF[name] || null;
    const c = Snd.ctx; if (!c || !root.fetch) return null;
    SBUF[name] = null;
    fetch('assets/sonidos/motos/' + name + '.mp3').then(r => r.arrayBuffer()).then(a => new Promise((ok, ko) => { const p = c.decodeAudioData(a, ok, ko); p && p.catch && p.catch(ko); })).then(b => {
      const d = b.getChannelData(0); let i = 0, j = d.length - 1; // el mp3 añade silencio al principio y al final: fuera, para que el bucle no salte
      while (i < 6000 && Math.abs(d[i]) < 1e-4) i++; while (j > d.length - 6000 && Math.abs(d[j]) < 1e-4) j--;
      b._ls = i / b.sampleRate; b._le = j / b.sampleRate; SBUF[name] = b;
    }).catch(() => { SBUF[name] = false; });
    return null;
  }
  function preload() { const id = data().cur, B = MOTOS[id]; if (B) root.MotoSound.preload(root.MotoSound.profile(B.tipo === 'scooter' ? 's' : 'm', tiempos(id) === 4, id)); for (const n of ['cambio', 'caida', 'aterriza', 'sirena', 'claxon_a', 'claxon_b', 'timbre', 'arranque', 'patada', 'gripa', 'bache', 'perro', 'palomas', 'splat', 'agua', 'propina', 'trueno', 'trombon', 'boing', 'ciudad', 'viento', 'intermitente', 'raspado', 'chapa', 'bocinas']) sbuf(n); } // v0.75: sonidos nuevos
  function bang(vol) { // petardeo del escape (v0.68): estallido corto de ruido grave
    const c = Snd.ctx; if (!c || !Snd.noise) return; const t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = Snd.noise; f.type = 'lowpass'; f.frequency.value = 700 + Math.random() * 700; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    s.connect(f); f.connect(g); g.connect(OUT('motor')); s.start(t, Math.random() * 0.4, 0.12);
  }
  function sfx(name, vol, fallback) { // golpe suelto grabado (o el sintetizado de siempre)
    const c = Snd.ctx, b = sbuf(name);
    if (c && b) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(OUT('fx')); s.start(); return; }
    if (fallback && Snd.fx) Snd.fx(fallback, vol);
  }
  // v0.75: ambiente de tráfico de la ciudad en bucle (grabación CC0 de IgnasD, opengameart.org)
  let ambSrc = null;
  function ambOn(name, vol) {
    const c = Snd.ctx; if (!c || ambSrc) return; const b = sbuf(name); if (!b) return; // se intenta otra vez en el siguiente fotograma
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = b._le; g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, 0.8);
    s.connect(g); g.connect(OUT('amb')); s.start(); ambSrc = { s, g };
  }
  // v0.78: viento al ir rápido (bucle sintetizado: tools/sonidos_sinte.py); más fuerte y más agudo cuanto más corres
  let wind = null;
  function windStep(v, air) {
    const c = Snd.ctx; if (!c) return; const k = Math.max(0, Math.min(1, (v - 11) / 33)), g = 0.32 * Math.pow(k, 1.4) * (air ? 1.25 : 1);
    if (!wind) { if (g < 0.01) return; const b = sbuf('viento'); if (!b) return;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = b._le;
      f.type = 'lowpass'; f.Q.value = 0.7; gn.gain.value = 0; s.connect(f); f.connect(gn); gn.connect(OUT('amb')); s.start(); wind = { s, f, gn }; }
    const t = c.currentTime; wind.gn.gain.setTargetAtTime(g, t, 0.25); wind.f.frequency.setTargetAtTime(500 + 5000 * k, t, 0.3); wind.s.playbackRate.setTargetAtTime(0.85 + 0.35 * k, t, 0.3);
  }
  // v0.79: bucles sueltos (raspado de la matrícula o de la moto en el suelo...): vol 0 = se apaga
  const LOOPS = {};
  function loopFx(name, vol, rate) {
    const c = Snd.ctx; if (!c) return; let L = LOOPS[name];
    if (!L) { if (vol < 0.01) return; const b = sbuf(name); if (!b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = b._le; g.gain.value = 0; s.connect(g); g.connect(OUT('fx')); s.start(); L = LOOPS[name] = { s, g }; }
    const t = c.currentTime; L.g.gain.setTargetAtTime(vol, t, vol > 0.01 ? 0.03 : 0.08); if (rate) L.s.playbackRate.setTargetAtTime(rate, t, 0.1);
  }
  function loopsOff() { const c = Snd.ctx; for (const k in LOOPS) { const L = LOOPS[k]; delete LOOPS[k]; try { L.g.gain.setTargetAtTime(0, c.currentTime, 0.05); L.s.stop(c.currentTime + 0.4); } catch (e) { } } }
  function windOff() { if (!wind) return; const w = wind; wind = null; try { const t = Snd.ctx.currentTime; w.gn.gain.setTargetAtTime(0, t, 0.12); w.s.stop(t + 0.7); } catch (e) { } }
  function ambOff() { if (!ambSrc) return; const { s, g } = ambSrc; ambSrc = null; try { const t = Snd.ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.15); s.stop(t + 0.8); } catch (e) { } }
  let DEDO = 0; // v2.0: el dedo en la moto del inicio (acelera)
  function silence() { ambOff(); sirenOff(); windOff(); loopsOff(); root.MotoSound.silence(REV && ['motoInicio', 'motoTaller', 'mezcla'].includes(G.mode) || DEDO ? 'rev' : null); }

  // ---------- Imágenes ----------
  const IMG = {};
  const WEBP = { ruedas: 1, escapes: 1, piloto: 1 }; // v2.0: los tres atlas grandes, en WebP (2 MB → 0,4 MB). Las máscaras siguen en PNG
  function img(k) {
    let i = IMG[k]; if (!i) { i = IMG[k] = new Image(); i.src = (root.SCENEIMG || {})['motos/' + k + '.png'] || 'assets/motos/' + k + (WEBP[k] ? '.webp' : '.png'); }
    return i.complete && i.naturalWidth ? i : null;
  }
  // Motos por piezas (v0.60, tools/montar.py): cuerpo sin ruedas ni escape + ruedas que giran (ruedas.png, con la
  // pinza de freno aparte, quieta) + escape según el nivel del Taller (escapes.png: 4 de scooter y 4 de marchas).
  const PZ = () => root.MOTOPIEZAS || null;
  // Piloto aparte (v0.66, tools/piloto.py): 6 posturas en piloto.png y en cada moto dónde se sienta (MOTOPILOTO).
  // Posturas: 0 sentado, 1 agachado, 2 de pie, 3 echado atrás (caballito), 4 saludando, 5 celebrando.
  const PL = () => root.MOTOPILOTO || null;
  const RIDC = {}, RIDO = [];
  const riderStyled = st => st && (isHex(st.casco) || isHex(st.cascoR) || isHex(st.chq) || isHex(st.pan) || st.cd || st.vis || st.acc || st.z && (st.z.cd || st.z.chupa));
  // v0.68: diseños del casco, visera y adornos (en la casilla de cada postura cabe lo que sale por encima del casco)
  const CDIS = [['liso', 'Liso', 120], ['llamas', 'Llamas', 260], ['cuadros', 'Cuadros', 200], ['estrellas', 'Estrellas', 220], ['rayo', 'Rayo', 220], ['carbono', 'Carbono', 300], ['camo', 'Camuflaje', 240], ['arcoiris', 'Arcoíris', 320]];
  const VISE = [['oro', 'Espejo oro', '#ffc93a', 180], ['plata', 'Espejo plata', '#dfe6ee', 150], ['azul', 'Espejo azul', '#2f8cff', 150], ['rojo', 'Roja', '#ff3048', 150], ['verde', 'Verde ácido', '#7dff3a', 150], ['iris', 'Tornasol', null, 260]];
  const ACCS = [['cresta', 'Cresta punk', 350], ['orejas', 'Orejas de gato', 300], ['cuernos', 'Cuernos', 350], ['aleron', 'Alerón', 280], ['antena', 'Antena', 220]];
  function helmetDesign(x, d, cx, cy, r, C1, C2) { // dibuja el diseño d en el círculo del casco (se usa solo donde hay casco)
    const R = rnd(Math.round(cx * 7 + cy)), col = c => 'rgb(' + c.join(',') + ')';
    x.save(); x.beginPath(); x.arc(cx, cy, r * 1.08, 0, 7); x.clip();
    if (d.startsWith('z:')) G.RArte.CASCO[d.slice(2)](x, cx, cy, r, C1, C2); // v2.0
    else if (d === 'llamas') { // lenguas de fuego de delante (derecha, abajo) hacia atrás
      for (const [cl, k] of [[C2, 1], [[255, 214, 60], 0.62]]) { x.fillStyle = col(cl); x.beginPath(); x.moveTo(cx + r * 1.1, cy + r * 0.25);
        for (let i = 0; i < 5; i++) { const yy = cy + r * (0.55 - i * 0.24) * k + r * 0.2, tip = cx - r * (0.35 + 0.65 * k) + i * r * 0.12; x.quadraticCurveTo(cx, yy + r * 0.2, tip, yy - r * 0.12); x.quadraticCurveTo(cx + r * 0.1, yy - r * 0.05, cx + r * 0.3, yy - r * 0.16); }
        x.lineTo(cx + r * 1.1, cy - r * 0.6); x.lineTo(cx + r * 1.1, cy + r * 0.8); x.fill(); }
    } else if (d === 'cuadros') { const q = r / 3; x.fillStyle = col(C2); for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) if ((i + j) & 1) x.fillRect(cx + i * q, cy + j * q, q, q);
    } else if (d === 'estrellas') { x.fillStyle = col(C2); for (let n = 0; n < 6; n++) { const sx = cx + (R() - 0.5) * r * 1.5, sy = cy + (R() - 0.6) * r * 1.4, sr = r * (0.13 + R() * 0.1);
        x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k & 1 ? sr * 0.45 : sr; x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } x.fill(); }
    } else if (d === 'rayo') { x.fillStyle = col(C2); const P2 = [[1.1, -0.42], [0.05, -0.55], [0.22, -0.18], [-1.1, -0.5], [-0.12, 0.18], [-0.3, -0.12], [1.1, 0.22]];
      x.beginPath(); P2.forEach(([u, v]) => x.lineTo(cx + u * r, cy + v * r)); x.fill();
    } else if (d === 'carbono') { const q = r / 5; for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) { x.fillStyle = (i + j) & 1 ? '#3a3f47' : '#22252a'; x.fillRect(cx + i * q, cy + j * q, q, q); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(cx + i * q, cy + j * q, q, q * 0.3); }
    } else if (d === 'camo') { const T = [[76, 92, 52], [110, 122, 70], [52, 60, 38], [150, 140, 98]]; x.fillStyle = col(T[0]); x.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
      for (let n = 0; n < 16; n++) { x.fillStyle = col(T[1 + n % 3]); x.beginPath(); x.ellipse(cx + (R() - 0.5) * r * 2, cy + (R() - 0.5) * r * 2, r * (0.15 + R() * 0.25), r * (0.1 + R() * 0.15), R() * 3, 0, 7); x.fill(); }
    } else if (d === 'arcoiris') { ['#ff3b3b', '#ff9a1f', '#ffe23a', '#3bdc5a', '#2f8cff', '#8a3ffc'].forEach((c, i) => { x.fillStyle = c; x.fillRect(cx - r * 1.2, cy - r * 1.1 + i * r * 0.37, r * 2.4, r * 0.38); }); }
    x.restore();
  }
  function helmetAcc(x, a, cx, cy, r, shell, acc) { // adorno por encima del casco (a: cresta, orejas, cuernos, aleron, antena)
    const P = (ang, k) => [cx + Math.cos(ang) * r * k, cy + Math.sin(ang) * r * k], D = Math.PI / 180;
    x.save(); x.lineJoin = 'round'; x.lineWidth = Math.max(2, r * 0.07); x.strokeStyle = '#111';
    const poly = (pts, fill) => { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); x.stroke(); };
    if (a === 'cresta') { for (let i = 0; i < 6; i++) { const g = (-168 + i * 21) * D; poly([P(g - 10 * D, 0.9), P(g, 1.55 + (i === 2 || i === 3 ? 0.12 : 0)), P(g + 10 * D, 0.9)], acc); } }
    else if (a === 'orejas') { for (const g of [-128 * D, -72 * D]) { poly([P(g - 17 * D, 0.92), P(g, 1.62), P(g + 17 * D, 0.92)], shell); x.lineWidth = 0; poly([P(g - 9 * D, 1.0), P(g, 1.42), P(g + 9 * D, 1.0)], '#ff8fbf'); x.lineWidth = Math.max(2, r * 0.07); } }
    else if (a === 'cuernos') { for (const [g, sd] of [[-112 * D, -1], [-68 * D, 1]]) { const b1 = P(g - 13 * D, 0.9), b2 = P(g + 13 * D, 0.9), t = P(g + sd * 16 * D, 1.85), m1 = P(g - sd * 2 * D, 1.4), m2 = P(g + sd * 14 * D, 1.3);
        x.beginPath(); x.moveTo(b1[0], b1[1]); x.quadraticCurveTo(m1[0], m1[1], t[0], t[1]); x.quadraticCurveTo(m2[0], m2[1], b2[0], b2[1]); x.closePath(); x.fillStyle = '#f1e7cf'; x.fill(); x.stroke();
        x.beginPath(); const q1 = P(g, 1.05), q2 = P(g + sd * 6 * D, 1.3); x.moveTo(q1[0] - r * 0.12, q1[1]); x.lineTo(q1[0] + r * 0.12, q1[1]); x.moveTo(q2[0] - r * 0.08, q2[1]); x.lineTo(q2[0] + r * 0.08, q2[1]); x.lineWidth = Math.max(1, r * 0.04); x.strokeStyle = 'rgba(120,100,70,.8)'; x.stroke(); x.strokeStyle = '#111'; x.lineWidth = Math.max(2, r * 0.07); } }
    else if (a === 'aleron') { const b1 = P(-150 * D, 0.92), b2 = P(-185 * D, 0.98), t1 = P(-158 * D, 1.5), t2 = P(-184 * D, 1.45); poly([b1, t1, [t2[0] - r * 0.25, t2[1]], b2], acc); }
    else if (a === 'antena') { const b1 = P(-100 * D, 0.95), t = P(-108 * D, 1.75); x.beginPath(); x.moveTo(b1[0], b1[1]); x.lineTo(t[0], t[1]); x.lineWidth = Math.max(2, r * 0.08); x.stroke();
      const gl = x.createRadialGradient(t[0], t[1], 1, t[0], t[1], r * 0.45); gl.addColorStop(0, acc); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gl; x.fillRect(t[0] - r * 0.5, t[1] - r * 0.5, r, r);
      x.beginPath(); x.arc(t[0], t[1], r * 0.17, 0, 7); x.fillStyle = acc; x.fill(); x.lineWidth = Math.max(1.5, r * 0.05); x.stroke(); }
    x.restore();
  }
  function riderAtlas(st) { // piloto.png con casco, rayas, chaqueta y pantalón pintados (máscara piloto_m.png: R casco, G chaqueta, B vaqueros)
    const im = img('piloto'); if (!im || !riderStyled(st)) return im;
    const mk = img('piloto_m'); if (!mk || !root.document) return im;
    const ck = [st.casco, st.cascoR, st.chq, st.pan, st.cd, st.vis, st.acc, st.mini ? 'm' : '', st.z && st.z.cd, st.z && st.z.chupa].join(','), Z = st.mini ? 0.5 : 1; if (RIDC[ck] !== undefined) { if (RIDO[RIDO.length - 1] !== ck) { RIDO.splice(RIDO.indexOf(ck), 1); RIDO.push(ck); } return RIDC[ck] || im; } // v2.0: mini = rivales a media resolución (4 veces más rápido y ligero)
    let cv = null;
    try {
      const w = Math.round(im.naturalWidth * Z), h = Math.round(im.naturalHeight * Z), P = PL(), uy = (P && P.uy) || 0; cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
      x.drawImage(mk, 0, 0, w, h); const M = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); const D = x.getImageData(0, 0, w, h), d = D.data; cv._k = Z;
      const zc = st.z && G.RArte && G.RArte.CASCO[st.z.cd] ? 'z:' + st.z.cd : null, CU = st.z && G.RArte && G.RArte.CHUPA[st.z.chupa], des = zc || CDIS.some(v => v[0] === st.cd) && st.cd, vis = VISE.find(v => v[0] === st.vis), circ = [];
      if (P) for (const q of P.poses) if (q[15]) circ.push([(q[0] + q[13]) * Z, (q[1] + q[14] + uy) * Z, q[15] * Z]); // el casco va en la fila del tronco
      const CH = isHex(st.casco) ? hex(st.casco) : des ? [22, 22, 26] : null, CR = isHex(st.cascoR) ? hex(st.cascoR) : null, CJ = isHex(st.chq) ? hex(st.chq) : CU ? hex(CU.r) : false, CP = isHex(st.pan) && hex(st.pan), o = [0, 0, 0];
      let pd = null; // diseño del casco pintado aparte: donde hay dibujo manda su color
      if (des && des !== 'liso') { const pc = document.createElement('canvas'); pc.width = w; pc.height = h; const px = pc.getContext('2d');
        for (const [cx, cy, r] of circ) helmetDesign(px, des, cx, cy, r, CH, CR || [255, 122, 26]); pd = px.getImageData(0, 0, w, h).data; }
      const shade = (C, k) => { const g = Math.pow(Math.min(1.25, k), 1.1), hi = Math.max(0, g - 1) * 2.2; for (let c = 0; c < 3; c++) o[c] = Math.min(255, C[c] * Math.min(1, g) + (255 - C[c]) * Math.min(0.6, hi)); };
      const mix = (i, wgt) => { for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - wgt) + o[c] * wgt; };
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue; const L = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, R = M[i];
        if (des && R > 90) { const kL = R > 200 ? L / 72 : L / 150; if (pd && pd[i + 3] > 40) { o[0] = pd[i]; o[1] = pd[i + 1]; o[2] = pd[i + 2]; shade([o[0], o[1], o[2]], kL * (R > 200 ? 1 : 0.9)); } else shade(CH, kL); mix(i, 1); }
        else if (R > 200 && CH) { shade(CH, L / 72); mix(i, 1); } else if (R > 90 && R < 170 && CR) { shade(CR, L / 150); mix(i, 1); }
        if (CU && R < 9 && M[i + 1] < 9 && M[i + 2] < 9 && L > 19 && L < 125) { const p = i >> 2, xx = p % w, yy = (p / w) | 0; if (yy > uy * Z - 4) { let q = null; for (const e of P.poses) if (xx >= e[0] * Z && xx < (e[0] + e[2]) * Z && yy >= (e[1] + uy) * Z && yy < (e[1] + uy + e[3]) * Z) { q = e; break; } // v2.0: la tela de la chupa (ni casco ni guantes)
          if (q && !(q[15] && Math.hypot(xx - (q[0] + q[13]) * Z, yy - (q[1] + q[14] + uy) * Z) < q[15] * Z * 1.02) && !(q[11] >= 0 && Math.hypot(xx - (q[0] + q[11]) * Z, yy - (q[1] + q[12] + uy) * Z) < 30 * Z)) { shade(CU.f((xx - q[0] * Z) / (q[2] * Z), (yy - (q[1] + uy + q[14]) * Z) / (200 * Z)), 0.42 + L / 95); mix(i, 1); } } }
        if (M[i + 1] > 8 && CJ) { shade(CJ, L / 165); mix(i, M[i + 1] / 255); }
        if (M[i + 2] > 8 && CP) { shade(CP, L / 118); mix(i, M[i + 2] / 255); }
      }
      if (vis) { // visera: lo oscuro del casco por delante que no es carcasa
        for (const [cx, cy, r] of circ) for (let yy = Math.max(0, cy - r) | 0; yy < Math.min(h, cy + r * 0.6); yy++) for (let xx = Math.max(0, cx - r * 0.3) | 0; xx < Math.min(w, cx + r); xx++) {
          const i = (yy * w + xx) * 4; if (d[i + 3] < 100 || M[i] > 40 || M[i + 1] > 8 || M[i + 2] > 8 || Math.hypot(xx - cx, yy - cy) > r * 0.97) continue;
          const L = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (L > 150) continue;
          let T = vis[2] ? hex(vis[2]) : null; if (!T) { const hu = ((xx - cx) / r * 140 + (yy - cy) / r * 90 + 400) % 360, c2 = v => Math.round(255 * Math.max(0, Math.min(1, Math.abs((hu / 60 + v) % 6 - 3) - 1))); T = [c2(0), c2(4), c2(2)]; }
          const k = 0.3 + 1.6 * L / 255 + Math.max(0, 0.35 - Math.abs((yy - cy) / r + 0.35)) * 1.2;
          for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, T[c] * k + 40 * Math.max(0, k - 1));
        }
      }
      x.putImageData(D, 0, 0);
      const A = ACCS.find(v => v[0] === st.acc);
      if (A) { const sh = 'rgb(' + (CH || [22, 22, 26]).join(',') + ')', ac = isHex(st.cascoR) ? st.cascoR : '#ff2d6f'; for (const [cx, cy, r] of circ) helmetAcc(x, A[0], cx, cy, r, sh, ac); }
    } catch (e) { cv = null; }
    RIDC[ck] = cv; RIDO.push(ck); if (RIDO.length > 14) delete RIDC[RIDO.shift()];
    return cv || im;
  }
  // postura de serie de la moto o la elegida en el Taller (st.post: 0 sentado, 1 agachado, 2 de pie)
  const basePose = (key, st) => st && st.post !== undefined ? st.post : ((PL() || { motos: {} }).motos[key] || {}).p | 0;
  // Las piernas van fijas en el asiento (o en los pies, de pie) y el tronco gira en la cintura y se estira un poco
  // para que el puño caiga en el manillar de cada moto (m.grip). Si no llega, el piloto se corre un poco en el asiento.
  function riderFit(P, m, q) {
    const [, , , , bx, by, fx, fy, an, pvx, pvy, hx, hy] = q, A = an ? m.foot : m.seat;
    let ox = A[0] - (an ? fx : bx), oy = A[1] - (an ? fy : by), th = 0, k = 1;
    if (hx >= 0 && m.grip) {
      const G = m.grip;
      for (let it = 0; it < 2; it++) {
        const Px = ox + pvx, Py = oy + pvy, hdx = hx - pvx, hdy = hy - pvy, gdx = G[0] - Px, gdy = G[1] - Py, dh = Math.hypot(hdx, hdy), dg = Math.hypot(gdx, gdy);
        th = Math.max(-0.45, Math.min(0.45, Math.atan2(gdy, gdx) - Math.atan2(hdy, hdx))); k = Math.max(0.86, Math.min(1.14, dg / dh));
        const c = Math.cos(th), s = Math.sin(th), ex = G[0] - (Px + k * (hdx * c - hdy * s)), ey = G[1] - (Py + k * (hdx * s + hdy * c));
        ox += Math.max(-26, Math.min(26, ex)); oy += Math.max(-8, Math.min(8, ey));
      }
    }
    return { ox, oy, th, k };
  }
  function drawRider(c, key, rc, s, o) { // dentro del sistema de la moto (ya girado); o.pose, o.lean (rad, + adelante), o.bob (px)
    const P = PL(); if (!P || o.noRider) return; const m = P.motos[key]; if (!m) return;
    const at = riderAtlas(o.rst || o.st); if (!at) return;
    const pi = o.pose !== undefined ? o.pose : basePose(key, o.st), q = P.poses[pi] || P.poses[0];
    const ck = key + '|' + pi; let f = (m._fit || (m._fit = {}))[ck]; if (!f) f = m._fit[ck] = riderFit(P, m, q);
    const [qx, qy, qw, qh, , , , , , pvx, pvy] = q, uy = P.uy || 0, K = at._k || 1;
    c.save(); c.translate((f.ox - rc[0]) * s, (f.oy - rc[1]) * s + (o.bob || 0));
    if (o.lean && pi >= 4) c.rotate(o.lean);
    c.drawImage(at, qx * K, qy * K, qw * K, qh * K, 0, 0, qw * s, qh * s);                       // piernas
    if (uy) { c.translate(pvx * s, pvy * s); c.rotate(f.th + (o.lean && pi < 4 ? o.lean * 0.5 : 0)); c.scale(f.k, f.k);
      c.drawImage(at, qx * K, (qy + uy) * K, qw * K, qh * K, -pvx * s, -pvy * s, qw * s, qh * s); } // tronco
    c.restore();
  }
  function drawRiderFree(c, x, y, ang, s, pose, st) { // el piloto suelto (caídas): centrado en (x, y)
    const P = PL(), at = riderAtlas(st); if (!P || !at) return; const [qx, qy, qw, qh] = P.poses[pose] || P.poses[0], K = at._k || 1;
    c.save(); c.translate(x, y); c.rotate(-ang); c.drawImage(at, qx * K, qy * K, qw * K, qh * K, -qw * s / 2, -qh * s / 2, qw * s, qh * s);
    if (P.uy) c.drawImage(at, qx * K, (qy + P.uy) * K, qw * K, qh * K, -qw * s / 2, -qh * s / 2, qw * s, qh * s); c.restore();
  }
  function drawWheel(c, at, mt, w, wk, rc, s, ang, dAng, st) {
    const P = PZ(), T = P.T, k = w[2] / P.R0 * s, cx = (w[0] - rc[0]) * s, cy = (w[1] - rc[1]) * s, sx = (wk - 1) * T;
    if (st) wheelFx(c, cx, cy, w[2] * s, ang, st, true);
    const sec = 2 * Math.PI / P.ruedas[wk][0], blur = Math.min(Math.abs(dAng), sec), n = blur > sec * 0.12 ? 3 : 1, a0 = c.globalAlpha;
    for (let i = 0; i < n; i++) { // a mucha velocidad: varias copias repartidas en el giro de un fotograma (desenfoque)
      c.save(); c.translate(cx, cy); c.rotate(ang - (n > 1 ? blur * i / (n - 1) * Math.sign(dAng) : 0));
      if (n > 1) c.globalAlpha = a0 * (i === 0 ? 1 : 0.45);
      c.drawImage(at, sx, 0, T, T, -T / 2 * k, -T / 2 * k, T * k, T * k);
      c.restore();
    }
    c.globalAlpha = a0;
    if (P.ruedas[wk][1]) c.drawImage(at, sx, T, T, T, cx - T / 2 * k, cy - T / 2 * k, T * k, T * k); // pinza, no gira
    if (st) wheelFx(c, cx, cy, w[2] * s, ang, st, false);
  }
  function wheelFx(c, cx, cy, R, ang, st, back) { // v0.73: llantas que brillan (detrás y encima) y letras en el neumático
    if (back && isHex(st.rglow)) { const pl = 0.8 + 0.2 * Math.sin(G.clock * 6); c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 1.15); g.addColorStop(0, rgba(st.rglow, 0)); g.addColorStop(0.55, rgba(st.rglow, 0.55 * pl)); g.addColorStop(1, rgba(st.rglow, 0));
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.15, 0, 7); c.fill(); c.restore(); }
    if (!back && isHex(st.rglow)) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(st.rglow, 0.85); c.lineWidth = Math.max(1, R * 0.06); c.beginPath(); c.arc(cx, cy, R * 0.6, 0, 7); c.stroke(); c.restore(); }
    if (!back && st.letras) { c.save(); c.strokeStyle = st.letras === 'oro' ? 'rgba(255,205,70,.95)' : 'rgba(250,250,250,.9)'; c.lineWidth = Math.max(0.8, R * 0.07); c.translate(cx, cy); c.rotate(ang);
      for (let i = 0; i < 3; i++) { const a = i * 2.094; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(0, 0, R * 0.86, a + j * 0.13, a + j * 0.13 + 0.09); c.stroke(); } } c.restore(); }
  }
  function drawPet(c, kind, u, up, t, v) { // v0.73: mascota en el portabultos (u = px por metro; up: más arriba si va la caja de la pizza)
    // v0.95: dibujo nuevo con forma real (js/mascotas.js); v = velocidad para el aire en las orejas y la cola
    if (!G.drawPetArt) return; c.save(); c.translate(-0.04 * u, -(up ? 1.3 : 0.76) * u); const k = u / 46 * 0.86; c.scale(k, k);
    G.drawPetArt(c, kind, t, v === undefined ? (R0 && R0.me ? R0.me.vx : 0) : v); c.restore();
  }
  function drawEscape(c, mt, rc, s, lvl, design) {
    const P = PZ(), at = img('escapes'); if (!P || !at || !mt.e) return;
    const fam = mt.et === 'm' ? 1 : 0, base = P.escapes[fam ? 4 : 0], k = mt.e[2];
    const nd = design && P.escapes.length > 8 ? 8 + (design - 1) * 2 + fam : -1, e = nd >= 0 && P.escapes[nd] ? P.escapes[nd] : P.escapes[(fam ? 4 : 0) + Math.max(0, Math.min(3, lvl | 0))];
    // los de serie se apoyan abajo a la derecha (donde se une al motor); los de expansión (v0.64), por la brida de arriba a la derecha
    const x = mt.e[0] + (base[2] - e[2]) * k, y = nd >= 0 && P.escapes[nd] ? mt.e[1] - (fam ? 6 : 4) : mt.e[1] + (base[3] - e[3]) * k;
    c.drawImage(at, e[0], e[1], e[2], e[3], (x - rc[0]) * s, (y - rc[1]) * s, e[2] * k * s, e[3] * k * s);
  }
  // ---------- Estilo (v0.64): pintura en 2 colores, vinilos, casco, color y modelo de llanta, escape de expansión ----------
  // Cada dibujo tiene su máscara <key>_m.png (tools/pintura.py): R = color principal, G = secundario, B = casco (255 carcasa, 128 rayas).
  // Se pinta conservando las sombras del dibujo y se guarda en caché (un lienzo por combinación).
  const COLORES = ['#f4f4f6', '#16161a', '#9aa1ab', '#e0242f', '#ff7a1a', '#ffd21a', '#9be22b', '#1fae4b', '#14b5a5', '#25c2ee', '#1e5bff', '#16245c', '#8a3ffc', '#ff4fa3', '#d4a635', '#7a4a26'];
  // v0.76: vinilos rehechos (se ven en el colín y en el frontal, con contorno de pegatina) y 5 nuevos
  const VINILOS = [['rayas', 'Rayas GP', 250], ['llamas', 'Llamas', 400], ['cuadros', 'Bandera', 300], ['rayo', 'Rayo', 300], ['tribal', 'Tribal', 350],
    ['numero', 'Dorsal 49', 200], ['camo', 'Camuflaje', 350], ['puntos', 'Trama', 250], ['fade', 'Degradado', 300],
    ['tiburon', 'Tiburón', 450], ['chevron', 'Flechas', 300], ['salpica', 'Salpicadura', 350], ['hex', 'Panal', 300], ['ola', 'Ola', 300],
    // v0.91: bandera de tu país, kit de carreras con patrocinador inventado, tu nombre y grafiti
    ['pais', 'Bandera de tu país', 350], ['kit', 'Kit de carreras', 500], ['texto', 'Tu nombre', 300], ['grafiti', 'Grafiti', 400]];
  const PAISES = [['es', 'España'], ['mx', 'México'], ['co', 'Colombia'], ['ar', 'Argentina'], ['ve', 'Venezuela'], ['pe', 'Perú'], ['cl', 'Chile'], ['ec', 'Ecuador'], ['bo', 'Bolivia'], ['py', 'Paraguay'], ['uy', 'Uruguay'],
    ['do', 'República Dominicana'], ['pr', 'Puerto Rico'], ['cu', 'Cuba'], ['gt', 'Guatemala'], ['hn', 'Honduras'], ['sv', 'El Salvador'], ['ni', 'Nicaragua'], ['cr', 'Costa Rica'], ['pa', 'Panamá'], ['br', 'Brasil'], ['pt', 'Portugal'], ['it', 'Italia'], ['fr', 'Francia']];
  const SPONS = ['TALLER EL PRIMO', 'LLANTAS LOLO', 'GASOLINERA LA 49', 'PIZZERÍA RAYO', 'TURBO AREPA', 'ESCAPES CHISPA', 'RADIO BARRIO FM', 'TACOS EL PISTÓN', 'GRÚAS ROCÍO', 'LAVADO EL CHARCO']; // inventados
  const cleanTxt = t => String(t || '').replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 12);
  // Banderas simplificadas, dibujadas en el recuadro (fx, fy, fw, fh)
  function flag(x, code, fx, fy, fw, fh) {
    const hs = (cols, wt) => { wt = wt || cols.map(() => 1); const T = wt.reduce((a, b) => a + b, 0); let y = fy; cols.forEach((c, i) => { const hh = fh * wt[i] / T; x.fillStyle = c; x.fillRect(fx, y, fw, hh + 0.6); y += hh; }); };
    const vs = (cols, wt) => { wt = wt || cols.map(() => 1); const T = wt.reduce((a, b) => a + b, 0); let xx = fx; cols.forEach((c, i) => { const ww = fw * wt[i] / T; x.fillStyle = c; x.fillRect(xx, fy, ww + 0.6, fh); xx += ww; }); };
    const star = (cx, cy, r, c) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = c; x.fill(); };
    const disc = (cx, cy, r, c) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = c; x.fill(); };
    const sun = (cx, cy, r, c) => { x.save(); x.translate(cx, cy); x.fillStyle = c; for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(-r * 0.25, 0); x.lineTo(0, -r * 1.6); x.lineTo(r * 0.25, 0); x.fill(); } x.restore(); disc(cx, cy, r, c); };
    const tri = (c, k) => { x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + fw * k, fy + fh / 2); x.lineTo(fx, fy + fh); x.closePath(); x.fillStyle = c; x.fill(); };
    const quads = (a, b, c2, d) => { x.fillStyle = a; x.fillRect(fx, fy, fw / 2, fh / 2); x.fillStyle = b; x.fillRect(fx + fw / 2, fy, fw / 2, fh / 2); x.fillStyle = c2; x.fillRect(fx, fy + fh / 2, fw / 2, fh / 2); x.fillStyle = d; x.fillRect(fx + fw / 2, fy + fh / 2, fw / 2, fh / 2); };
    const mx = fx + fw / 2, my = fy + fh / 2;
    switch (code) {
      case 'es': hs(['#c60b1e', '#ffc400', '#c60b1e'], [1, 2, 1]); break;
      case 'mx': vs(['#006847', '#ffffff', '#ce1126']); disc(mx, my, fh * 0.16, '#8c5a2b'); disc(mx, my, fh * 0.09, '#5a8a3a'); break;
      case 'co': hs(['#fcd116', '#003893', '#ce1126'], [2, 1, 1]); break;
      case 'ec': hs(['#fcd116', '#034ea2', '#ed1c24'], [2, 1, 1]); disc(mx, my, fh * 0.14, '#7a5a2a'); break;
      case 'ar': hs(['#74acdf', '#ffffff', '#74acdf']); sun(mx, my, fh * 0.09, '#f6b40e'); break;
      case 've': hs(['#ffcc00', '#00247d', '#cf142b']); for (let i = 0; i < 8; i++) { const a = Math.PI * (0.15 + 0.7 * i / 7); star(mx - Math.cos(a) * fh * 0.3, my + fh * 0.08 - Math.sin(a) * fh * 0.22, fh * 0.045, '#ffffff'); } break;
      case 'pe': vs(['#d91023', '#ffffff', '#d91023']); break;
      case 'cl': hs(['#ffffff', '#d52b1e']); x.fillStyle = '#0039a6'; x.fillRect(fx, fy, fh / 2, fh / 2); star(fx + fh / 4, fy + fh / 4, fh * 0.13, '#ffffff'); break;
      case 'bo': hs(['#d52b1e', '#f9e300', '#007934']); break;
      case 'py': hs(['#d52b1e', '#ffffff', '#0038a8']); disc(mx, my, fh * 0.1, '#e8c93a'); break;
      case 'uy': hs(['#ffffff', '#0038a8', '#ffffff', '#0038a8', '#ffffff', '#0038a8', '#ffffff', '#0038a8', '#ffffff']); x.fillStyle = '#ffffff'; x.fillRect(fx, fy, fh * 5 / 9, fh * 5 / 9); sun(fx + fh * 5 / 18, fy + fh * 5 / 18, fh * 0.09, '#fcd116'); break;
      case 'do': quads('#002d62', '#ce1126', '#ce1126', '#002d62'); x.fillStyle = '#ffffff'; x.fillRect(mx - fh * 0.08, fy, fh * 0.16, fh); x.fillRect(fx, my - fh * 0.08, fw, fh * 0.16); break;
      case 'pr': hs(['#ed0000', '#ffffff', '#ed0000', '#ffffff', '#ed0000']); tri('#0050f0', 0.43); star(fx + fw * 0.15, my, fh * 0.13, '#ffffff'); break;
      case 'cu': hs(['#002a8f', '#ffffff', '#002a8f', '#ffffff', '#002a8f']); tri('#cf142b', 0.43); star(fx + fw * 0.15, my, fh * 0.13, '#ffffff'); break;
      case 'gt': vs(['#4997d0', '#ffffff', '#4997d0']); disc(mx, my, fh * 0.1, '#6a9a4a'); break;
      case 'hn': hs(['#0073cf', '#ffffff', '#0073cf']); [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => star(mx + a * fh * 0.14, my + b * fh * 0.07, fh * 0.04, '#0073cf')); break;
      case 'sv': hs(['#0047ab', '#ffffff', '#0047ab']); disc(mx, my, fh * 0.09, '#d4b03a'); break;
      case 'ni': hs(['#0067c6', '#ffffff', '#0067c6']); disc(mx, my, fh * 0.09, '#3a8ad8'); break;
      case 'cr': hs(['#002b7f', '#ffffff', '#ce1126', '#ffffff', '#002b7f'], [1, 1, 2, 1, 1]); break;
      case 'pa': quads('#ffffff', '#da121a', '#072357', '#ffffff'); star(fx + fw / 4, fy + fh / 4, fh * 0.1, '#072357'); star(fx + fw * 3 / 4, fy + fh * 3 / 4, fh * 0.1, '#da121a'); break;
      case 'br': x.fillStyle = '#009c3b'; x.fillRect(fx, fy, fw, fh); x.beginPath(); x.moveTo(mx, fy + fh * 0.1); x.lineTo(fx + fw * 0.92, my); x.lineTo(mx, fy + fh * 0.9); x.lineTo(fx + fw * 0.08, my); x.closePath(); x.fillStyle = '#ffdf00'; x.fill(); disc(mx, my, fh * 0.22, '#002776'); break;
      case 'pt': vs(['#006600', '#ff0000'], [2, 3]); disc(fx + fw * 0.4, my, fh * 0.2, '#ffcc29'); disc(fx + fw * 0.4, my, fh * 0.12, '#ff0000'); break;
      case 'it': vs(['#009246', '#ffffff', '#ce2b37']); break;
      case 'fr': vs(['#0055a4', '#ffffff', '#ef4135']); break;
      default: hs(['#c60b1e', '#ffc400', '#c60b1e'], [1, 2, 1]);
    }
  }
  const ESCN = { avispa: 'Avispa R', halcon: 'Halcón Z', tifon: 'Tifón Corsa', mamba: 'Mamba X', lince: 'Lince Extra', trueno: 'Trueno R/T' }; // v0.76: nombres inventados
  const RUEDAN = { r5: '5 radios', y6: 'Y de 6', estrella: 'Estrella', cuchillas: 'Cuchillas', gemelos: 'Gemelos', helice: 'Hélice', trebol: 'Trébol', tornado: 'Tornado',
    directa: 'Direccional', cruz: 'Cruz', forjada: 'Forjada', satelite: 'Satélite', hilos_t: 'Radios de campo', y6_t: 'Supermotard' };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const isHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  // v0.73: acabados, pegatinas, extras y cláxones de broma
  const FINS = [['mate', 'Mate', 300], ['metal', 'Metalizado', 400], ['perla', 'Perlado', 500], ['cama', 'Camaleón', 900]];
  const PEGS = [['rayo', '⚡ Rayo', 80], ['llama', '🔥 Fuego', 80], ['num', '#49', 60], ['2t', '2T POWER', 100], ['ojos', '👀 Ojos', 90], ['calavera', '💀 Calavera', 120], ['estrella', '⭐ Estrella', 70], ['pizza', '🍕 Pizza', 60]];
  // v0.79: MATRÍCULA colgando detrás (de serie, amarilla como las de los ciclomotores). Por moto: punta de la cola [x, y],
  // borde de abajo de la placa [x, y] (px del dibujo) y el ángulo de caballito al que roza el suelo (rad). Medido con tools (ver NOTAS v0.79).
  const PLACA = {"aerox":[44,207,36,235,1.319],"aerox2":[46,243,38,271,1.331],"ark":[31,322,23,350,1.021],"booster":[40,350,32,378,1.067],"gpr":[25,187,17,215,1.078],"jogrr":[26,248,18,276,1.165],"jogrr2":[39,293,31,321,1.082],"mrt":[16,307,8,335,0.979],"neos":[37,269,29,297,1.245],"neos2":[48,307,40,335,1.084],"rr":[34,318,26,346,1.133],"rs50":[33,186,25,214,1.167],"runner":[33,285,25,313,1.116],"sendar":[31,318,23,346,1.058],"sendasm":[40,302,32,330,1.066],"shercose":[31,331,23,359,1.11],"shercosm":[24,293,16,321,0.993],"speedfight":[18,251,10,279,1.171],"sr50":[58,309,50,337,1.158],"zip":[73,300,65,328,1.192],"pistera":[60,74,52,102,1.449],"grau":[18,144,10,172,1.002],"semiauto":[5,166,-3,194,1.017],"motoneta":[17,128,9,156,1.175],"chopera":[4,174,-4,202,0.89],"doble":[39,156,31,184,1.246],"smoto125":[23,182,15,210,1.17],"cafe125":[33,137,25,165,1.163],"sport300":[39,160,31,188,1.197],"naked400":[46,143,38,171,1.282],"brisa":[25,155,18,181,1.129],"pulga":[28,61,23,77,1.372],"fenix":[26,49,19,71,1.379]}; // v0.92: las del carnet, de tools/motos_carnet.py
  const PLACAS = [['blanca', 'Blanca', 80], ['negra', 'Negra', 120], ['carbono', 'Carbono', 200], ['neon', 'Neón', 300], ['oro', 'Oro', 400]];
  const PLACOL = { '': ['#f2c21b', '#15151a'], blanca: ['#f2f2f2', '#15151a'], negra: ['#16161a', '#f2f2f2'], carbono: ['#2a2a30', '#cfd3da'], neon: ['#0b1d2a', '#3ff0ff'], oro: ['#e8b93a', '#3a2600'] };
  function drawPlaca(c, key, rc, s, st, scrape) { // en coordenadas del dibujo de la moto (ya giradas)
    const P = PLACA[key]; if (!P) return; const k = (st && st.placa) || '', C = PLACOL[k] || PLACOL[''];
    const X = v => (v - rc[0]) * s, Yy = v => (v - rc[1]) * s, tx = X(P[0] + 4), ty = Yy(P[1] + 2), bx = X(P[2]), by = Yy(P[3]), hgt = 32 * s, wd = 9 * s;
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#1a1a1e'; c.lineWidth = Math.max(1, 3.2 * s); c.beginPath(); c.moveTo(tx, ty); c.lineTo(bx + wd * 0.5, by - hgt * 0.75); c.stroke(); // soporte
    c.translate(bx, by); c.rotate(-0.12); c.fillStyle = C[0]; c.strokeStyle = '#0c0c0e'; c.lineWidth = Math.max(0.8, 2 * s);
    if (k === 'neon') { c.shadowColor = C[1]; c.shadowBlur = 8; }
    c.beginPath(); c.rect(-wd, -hgt, wd * 2, hgt); c.fill(); c.shadowBlur = 0; c.stroke();
    c.fillStyle = C[1]; for (let i = 0; i < 3; i++) c.fillRect(-wd * 0.35, -hgt * (0.82 - i * 0.28), wd * 0.7, hgt * 0.14); // números, de canto
    if (scrape) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 18 * s + 6); g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(0.4, 'rgba(255,140,40,.55)'); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 18 * s + 6, 0, 7); c.fill(); }
    c.restore();
  }
  const LETRAS = [['blancas', 'Blancas', 150], ['oro', 'Doradas', 200]], MASCS = [['perro', 'Perro', 500], ['gato', 'Gato', 500], ['loro', 'Loro', 600]];
  const CLAX = [['claxon_a', 'Claxon doble', 0], ['claxon_b', 'Bocina', 80], ['timbre', 'Timbre de bici', 50], ['claxon_pato', 'Patito', 150], ['claxon2', 'Camión', 200], ['claxon_tren', 'Tren', 250], ['claxon_barco', 'Barco', 250], ['claxon_fanfarria', 'Fanfarria', 400]];
  const hornPlay = (k, v) => { if (Snd.HORNS && Snd.HORNS[k]) Snd.fx && Snd.fx(k, v); else sfx(k, v); };
  function hsl2(r, g, b, rot) { // gira el tono (grados) de un color RGB
    r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, sa = 0;
    if (mx !== mn) { const d = mx - mn; sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    h = (h + rot / 360 + 1) % 1; sa = Math.min(1, sa * 1.15 + 0.15);
    const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, p2 = 2 * l - q; return [f(p2, q, h + 1 / 3) * 255, f(p2, q, h) * 255, f(p2, q, h - 1 / 3) * 255];
  }
  function sticker(x, k, cx, cy, sz, num) { // pegatina dibujada en (cx, cy), tamaño sz px (imagen)
    x.save(); x.translate(cx, cy); x.rotate(-0.08); x.textAlign = 'center'; x.textBaseline = 'middle';
    const E = { rayo: '⚡', llama: '🔥', ojos: '👀', calavera: '💀', estrella: '⭐', pizza: '🍕' }[k];
    if (E) { x.font = Math.round(sz) + 'px sans-serif'; x.fillText(E, 0, 0); }
    else { const t = k === 'num' ? '#' + (num === undefined ? 49 : num) : '2T POWER', f = k === 'num' ? sz * 0.8 : sz * 0.3; x.font = 'italic 900 ' + Math.round(f) + 'px sans-serif';
      if (k === 'num') { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, sz * 0.62, 0, 7); x.fill(); x.lineWidth = sz * 0.06; x.strokeStyle = '#111'; x.stroke(); x.fillStyle = '#111'; x.fillText(t, 0, sz * 0.04); }
      else { x.lineWidth = f * 0.25; x.strokeStyle = '#111'; x.strokeText(t, 0, 0); x.fillStyle = '#ffd23a'; x.fillText(t, 0, 0); } }
    x.restore();
  }
  const PCACHE = {}, PORDER = [];
  function rnd(seed) { let s = seed | 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const lumOf = h => { const [r, g, b] = hex(h); return r * 0.3 + g * 0.59 + b * 0.11; };
  const mixHex = (h, t, k) => { const A = hex(h), B = hex(t); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  // Zonas de chapa que se ven (colín y frontal): se parte la máscara de pintura por el hueco del centro, donde va el piloto.
  function zonesOf(VM, w, b) {
    const [bx0, by0, bx1, by1] = b, cw = bx1 - bx0 + 1, cnt = new Float32Array(cw);
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (VM[y * w + x]) cnt[x - bx0]++;
    let sx = -1, bv = 1e18; for (let i = (cw * 0.3) | 0; i < cw * 0.7; i++) { let v = 0; for (let j = -6; j <= 6; j++) v += cnt[Math.max(0, Math.min(cw - 1, i + j))]; if (v < bv) { bv = v; sx = i; } }
    const box = (a0, a1) => { const hx = [], hy = new Float32Array(by1 - by0 + 1); let n = 0;
      for (let y = by0; y <= by1; y++) for (let x = bx0 + a0; x < bx0 + a1; x++) if (VM[y * w + x]) { hx.push(x); hy[y - by0]++; n++; }
      if (n < 60) return null; hx.sort((p, q) => p - q); const q = f => { let a = 0; for (let i = 0; i < hy.length; i++) { a += hy[i]; if (a >= n * f) return by0 + i; } return by1; };
      const z = { x0: hx[(n * 0.03) | 0], x1: hx[(n * 0.97) | 0], y0: q(0.04), y1: q(0.96), n }; z.w = Math.max(8, z.x1 - z.x0); z.h = Math.max(8, z.y1 - z.y0); z.cx = (z.x0 + z.x1) / 2; z.cy = (z.y0 + z.y1) / 2; return z; };
    const Z = [box(0, sx), box(sx, cw)].filter(Boolean), tot = Z.reduce((a, z) => a + z.n, 0);
    const out = Z.filter(z => z.n > tot * 0.08); if (!out.length) out.push(box(0, cw)); return out.filter(Boolean);
  }
  // Vinilos (v0.76): cada diseño se pinta en cada zona; contorno oscuro de pegatina y un segundo color que contrasta.
  function vinyl(x, kind, zones, col, acc, bh, o) {
    o = o || {}; const num = String(o.num === undefined ? 49 : o.num), txt = o.txt || 'BARRIO';
    const ink = 'rgba(10,10,14,.92)', lw = Math.max(1.6, bh * 0.014), R = rnd(kind.length * 977 + 13);
    const out = (path, fill, wid) => { x.beginPath(); path(); x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = (wid || lw) * 2; x.strokeStyle = ink; x.stroke(); x.fillStyle = fill; x.fill(); };
    const band = (z, k, off, th) => () => { const L = z.x0 - z.w * 0.2, Rr = z.x1 + z.w * 0.2, yy = xx => z.cy + off + (xx - z.cx) * k;
      x.moveTo(L, yy(L) - th / 2); x.lineTo(Rr, yy(Rr) - th / 2); x.lineTo(Rr, yy(Rr) + th / 2); x.lineTo(L, yy(L) + th / 2); x.closePath(); };
    zones.forEach((z, zi) => {
      const front = zi === zones.length - 1 && zones.length > 1, k = front ? -0.45 : 0.22, h = z.h, w = z.w;
      if (kind === 'rayas') { out(band(z, k, -h * 0.08, h * 0.2), col); out(band(z, k, h * 0.13, h * 0.07), col);
        x.beginPath(); band(z, k, -h * 0.08, h * 0.035)(); x.fillStyle = acc; x.fill(); }
      else if (kind === 'llamas') { const n = 5, hot = lumOf(col) > 190 ? '#ff5a1a' : mixHex(col, '#ffe14d', 0.75);
        for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const R2 = rnd(i * 31 + zi * 7 + 5), yb = z.y0 + h * (0.18 + 0.66 * i / (n - 1)), L = w * (0.55 + R2() * 0.45) * (pass ? 0.58 : 1), th = h * (pass ? 0.05 : 0.09), yt = yb + (R2() - 0.6) * h * 0.25;
          out(() => { x.moveTo(z.x1 + 8, yb - th); x.quadraticCurveTo(z.x1 - L * 0.45, yb - th * 1.9 + Math.sin(i * 2) * h * 0.05, z.x1 - L, yt);
            x.quadraticCurveTo(z.x1 - L * 0.62, yb + th * 0.2, z.x1 - L * 0.5, yb + th * 1.1); x.quadraticCurveTo(z.x1 - L * 0.25, yb + th * 0.6, z.x1 + 8, yb + th); x.closePath(); }, pass ? hot : col, pass ? lw * 0.6 : lw); } }
      else if (kind === 'cuadros') { const q = Math.max(4, h * 0.11), a = Math.atan(k); x.save(); x.translate(z.cx, z.cy - h * 0.02); x.rotate(a);
        const L = w * 0.75 + h * 0.4; out(() => x.rect(-L, -q * 1.5, L * 2, q * 3), acc);
        for (let i = -Math.ceil(L / q); i < L / q; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) { const t = (i * q + L) / (2 * L), sz = q * Math.min(1, 0.35 + t * 0.9); x.fillStyle = col; x.fillRect(i * q + (q - sz) / 2, -q * 1.5 + j * q + (q - sz) / 2, sz, sz); }
        x.restore(); }
      else if (kind === 'rayo') { const P = [[1.1, 0.02], [0.5, 0.34], [0.62, 0.5], [-0.1, 1.0], [0.36, 0.62], [0.26, 0.46]].map(([u, v]) => [z.x0 + u * w, z.y0 + v * h]);
        out(() => { x.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(p => x.lineTo(p[0], p[1])); x.closePath(); }, col);
        const P2 = [[1.08, 0.5], [0.72, 0.66], [0.78, 0.74], [0.3, 1.02], [0.6, 0.78], [0.54, 0.7]].map(([u, v]) => [z.x0 + u * w, z.y0 + v * h]);
        out(() => { x.moveTo(P2[0][0], P2[0][1]); P2.slice(1).forEach(p => x.lineTo(p[0], p[1])); x.closePath(); }, col);
        x.beginPath(); x.moveTo(P[0][0] - w * 0.06, P[0][1] + h * 0.06); x.lineTo(P[1][0], P[1][1] + h * 0.04); x.lineTo(P[3][0] + w * 0.08, P[3][1] - h * 0.1); x.lineWidth = lw * 0.9; x.strokeStyle = acc; x.stroke(); }
      else if (kind === 'tribal') { for (let i = 0; i < 3; i++) { const yc = z.y0 + h * (0.3 + i * 0.22), t = h * 0.1, L = w * (1.05 - i * 0.15);
        out(() => { x.moveTo(z.x1 + 8, yc - t); x.quadraticCurveTo(z.x1 - L * 0.5, yc - t * 2.4, z.x1 - L, yc - t * 3.2); x.quadraticCurveTo(z.x1 - L * 0.55, yc - t * 0.3, z.x1 - L * 0.38, yc + t * 1.4);
          x.quadraticCurveTo(z.x1 - L * 0.42, yc + t * 0.2, z.x1 - L * 0.22, yc + t * 0.2); x.quadraticCurveTo(z.x1 - L * 0.1, yc + t * 0.9, z.x1 + 8, yc + t); x.closePath(); }, col); } }
      else if (kind === 'numero') { if (zi === 0) { const rx = Math.min(w * 0.3, h * 0.62), ry = rx * 0.72, cx = z.x0 + w * 0.5, cy = z.cy;
          out(() => x.ellipse(cx, cy, rx, ry, -0.12, 0, 7), col); x.save(); x.translate(cx, cy); x.rotate(-0.12); x.font = 'italic 900 ' + Math.round(ry * 1.35) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.lineWidth = lw * 1.6; x.strokeStyle = col; x.strokeText(num, 0, ry * 0.06); x.fillStyle = acc; x.fillText(num, 0, ry * 0.06); x.restore(); }
        else { x.save(); x.translate(z.cx, z.cy); x.rotate(-0.2); x.font = 'italic 900 ' + Math.round(Math.min(h * 0.4, w * 0.4)) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.lineWidth = lw * 2.4; x.strokeStyle = ink; x.strokeText(num, 0, 0); x.fillStyle = col; x.fillText(num, 0, 0); x.restore(); } }
      else if (kind === 'camo') { const q = Math.max(3, h * 0.075), dk = mixHex(col, '#000000', 0.5), lt = mixHex(col, '#ffffff', 0.35), a = R() * 6, b2 = R() * 6;
        for (let yy = z.y0 - q; yy < z.y1 + q; yy += q) for (let xx = z.x0 - q; xx < z.x1 + q; xx += q) { const i = xx / q, j = yy / q, v = Math.sin(i * 0.55 + a) + Math.sin(j * 0.9 + b2) + Math.sin((i + j) * 0.37) + (R() - 0.5) * 0.9;
          const c2 = v > 0.95 ? col : v < -0.95 ? dk : v > 0.15 && v < 0.5 ? lt : null; if (c2) { x.fillStyle = c2; x.fillRect(xx, yy, q + 0.5, q + 0.5); } } }
      else if (kind === 'puntos') { const q = Math.max(4, h * 0.1); for (let yy = z.y0; yy < z.y1 + q; yy += q * 0.87) for (let xx = z.x0 - q + ((yy / q | 0) % 2) * q / 2; xx < z.x1 + q; xx += q) {
          const u = Math.max(0, Math.min(1, (xx - z.x0) / w)), r = q * 0.48 * Math.pow(u, 0.9); if (r < 0.6) continue; x.beginPath(); x.arc(xx, yy, r, 0, 7); x.fillStyle = col; x.fill(); } }
      else if (kind === 'fade') { const g = x.createLinearGradient(z.x0, z.y1, z.x1, z.y0); g.addColorStop(0, col); g.addColorStop(0.38, col); g.addColorStop(0.75, rgba(col, 0)); x.fillStyle = g; x.fillRect(z.x0 - 20, z.y0 - 20, w + 40, h + 40);
        x.beginPath(); band(z, -h / w * 0.9, 0, h * 0.03)(); x.fillStyle = acc; x.globalAlpha = 0.85; x.fill(); x.globalAlpha = 1; }
      else if (kind === 'tiburon') { if (front || zones.length === 1) { const mx = z.x1 + 6, my = z.y0 + h * 0.58, L = w * 0.62, o1 = h * 0.08, o2 = h * 0.3;
          out(() => { x.moveTo(mx, my - o1); x.quadraticCurveTo(mx - L * 0.6, my - o1 - h * 0.02, mx - L, my + h * 0.06); x.quadraticCurveTo(mx - L * 0.55, my + o2, mx, my + o2); x.closePath(); }, '#7a0d14');
          x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const t = 0.12 + i * 0.13, tx = mx - L * t, s2 = h * 0.07 * (1 - t * 0.6);
            const ty = my - o1 - h * 0.02 * t + (h * 0.08) * t * t; x.beginPath(); x.moveTo(tx - s2 * 0.6, ty); x.lineTo(tx + s2 * 0.6, ty); x.lineTo(tx, ty + s2 * 1.4); x.closePath(); x.fill();
            const by2 = my + o2 - h * 0.17 * t * t - h * 0.01; x.beginPath(); x.moveTo(tx - s2 * 0.6, by2); x.lineTo(tx + s2 * 0.6, by2); x.lineTo(tx, by2 - s2 * 1.4); x.closePath(); x.fill(); }
          const ex = mx - L * 0.55, ey = z.y0 + h * 0.3, er = h * 0.07; out(() => x.arc(ex, ey, er, 0, 7), '#ffffff'); x.beginPath(); x.arc(ex + er * 0.25, ey, er * 0.5, 0, 7); x.fillStyle = '#111'; x.fill();
          x.beginPath(); x.moveTo(ex - er * 1.6, ey - er * 1.9); x.lineTo(ex + er * 1.4, ey - er * 1.1); x.lineWidth = lw * 1.6; x.strokeStyle = col; x.stroke(); }
        if (!front) for (let i = 0; i < 3; i++) { const gx = z.x0 + w * (0.55 + i * 0.12); x.beginPath(); x.moveTo(gx, z.y0 + h * 0.25); x.quadraticCurveTo(gx - w * 0.07, z.cy, gx, z.y1 - h * 0.2);
          x.lineWidth = lw * 3.2; x.strokeStyle = ink; x.stroke(); x.lineWidth = lw * 1.5; x.strokeStyle = col; x.stroke(); } }
      else if (kind === 'chevron') { for (let i = 0; i < 3; i++) { const cx = z.x1 - w * (0.12 + i * 0.22), t = h * 0.13, a2 = h * 0.32; x.globalAlpha = 1 - i * 0.25;
          out(() => { x.moveTo(cx - a2 * 0.8, z.cy - a2); x.lineTo(cx, z.cy); x.lineTo(cx - a2 * 0.8, z.cy + a2); x.lineTo(cx - a2 * 0.8 - t, z.cy + a2); x.lineTo(cx - t, z.cy); x.lineTo(cx - a2 * 0.8 - t, z.cy - a2); x.closePath(); }, col); }
        x.globalAlpha = 1; }
      else if (kind === 'salpica') { for (let i = 0; i < 3; i++) { const R2 = rnd(i * 17 + zi * 101 + 3), bx = z.x0 + w * (0.2 + R2() * 0.6), by = z.y0 + h * (0.3 + R2() * 0.4), r = h * (0.22 + R2() * 0.14);
          out(() => { const N = 14; for (let j = 0; j <= N; j++) { const a2 = j / N * Math.PI * 2, rr = r * (j % 2 ? 0.7 + R2() * 0.2 : 1 + R2() * 0.5); j ? x.lineTo(bx + Math.cos(a2) * rr, by + Math.sin(a2) * rr) : x.moveTo(bx + Math.cos(a2) * rr, by + Math.sin(a2) * rr); } x.closePath();
            x.moveTo(bx - r * 0.2, by); x.rect(bx - r * 0.2, by, r * 0.22, r * (1.1 + R2() * 0.8)); }, col, lw * 0.7);
          for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(bx + (R2() - 0.5) * r * 3.4, by + (R2() - 0.5) * r * 2.6, r * (0.06 + R2() * 0.1), 0, 7); x.fillStyle = col; x.fill(); } } }
      else if (kind === 'hex') { const q = Math.max(4, h * 0.12), hw = q * Math.sqrt(3);
        for (let row = -1; row * q * 1.5 < h + q * 2; row++) for (let colI = -1; colI * hw < w + hw * 2; colI++) { const cx = z.x0 + colI * hw + (row % 2) * hw / 2, cy = z.y0 + row * q * 1.5, u = (cx - z.x0) / w;
          if (u < 0.15) continue; x.globalAlpha = Math.min(1, u * 1.3); x.beginPath(); for (let j = 0; j < 6; j++) { const a2 = Math.PI / 6 + j * Math.PI / 3; x[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a2) * q * 0.82, cy + Math.sin(a2) * q * 0.82); } x.closePath();
          x.lineWidth = q * 0.28; x.strokeStyle = ink; x.stroke(); x.lineWidth = q * 0.14; x.strokeStyle = col; x.stroke(); }
        x.globalAlpha = 1; }
      else if (kind === 'ola') { const wave = (off, amp, th, fq) => () => { const L = z.x0 - 10, Rr = z.x1 + 10, f = xx => z.cy + off + Math.sin((xx - z.x0) / w * Math.PI * 2 * fq + zi) * amp;
          x.moveTo(L, f(L) - th / 2); for (let xx = L; xx <= Rr; xx += 3) x.lineTo(xx, f(xx) - th / 2 * (0.4 + 0.6 * (xx - L) / (Rr - L))); for (let xx = Rr; xx >= L; xx -= 3) x.lineTo(xx, f(xx) + th / 2 * (0.4 + 0.6 * (xx - L) / (Rr - L))); x.closePath(); };
        out(wave(0, h * 0.14, h * 0.3, 1.1), col); out(wave(h * 0.2, h * 0.1, h * 0.08, 1.1), acc, lw * 0.7); }
      // v0.91
      else if (kind === 'pais') { const fw = w * (front ? 0.8 : 0.95), fh = Math.min(h * 0.62, fw * 0.62); x.save(); x.translate(z.cx, z.cy); x.rotate(Math.atan(k) * 0.6);
        x.beginPath(); x.roundRect(-fw / 2, -fh / 2, fw, fh, fh * 0.12); x.lineWidth = lw * 2; x.strokeStyle = ink; x.stroke(); x.save(); x.clip(); flag(x, o.pais || 'es', -fw / 2, -fh / 2, fw, fh); x.restore();
        x.beginPath(); x.roundRect(-fw / 2, -fh / 2, fw, fh, fh * 0.12); x.lineWidth = lw * 0.8; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke(); x.restore(); }
      else if (kind === 'kit') { const sp = SPONS[(o.spon | 0) % SPONS.length];
        out(band(z, k, -h * 0.02, h * 0.42), col); x.beginPath(); band(z, k, h * 0.24, h * 0.05)(); x.fillStyle = acc; x.fill();
        x.save(); x.translate(z.cx, z.cy - h * 0.02 + 0); x.rotate(Math.atan(k)); x.textAlign = 'center'; x.textBaseline = 'middle';
        let fs = Math.min(h * 0.26, w * 1.55 / Math.max(6, sp.length)); x.font = 'italic 900 ' + Math.round(fs) + 'px sans-serif'; { const mw = w * (front ? 0.54 : 0.5), tw0 = x.measureText(sp).width; if (tw0 > mw) { fs *= mw / tw0; x.font = 'italic 900 ' + Math.round(fs) + 'px sans-serif'; } } x.translate(w * (front ? 0.17 : 0.06), 0); // lejos de las piernas del piloto
        x.lineWidth = fs * 0.22; x.strokeStyle = ink; x.strokeText(sp, 0, 0); x.fillStyle = acc; x.fillText(sp, 0, 0); x.restore();
        if (!front) { const rx = Math.min(w * 0.16, h * 0.36), cx = z.x0 + w * 0.2, cy = z.cy + h * 0.02; out(() => x.ellipse(cx, cy, rx, rx * 0.78, -0.12, 0, 7), '#f4f4f6');
          x.save(); x.translate(cx, cy); x.rotate(-0.12); x.font = 'italic 900 ' + Math.round(rx * 1.15) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#16161a'; x.fillText(num, 0, rx * 0.05); x.restore(); } }
      else if (kind === 'texto' || kind === 'grafiti') { if (front && zones.length > 1 && kind === 'texto') return;
        const t = txt.toUpperCase(), gr = kind === 'grafiti'; let fs = Math.max(6, Math.min(h * (gr ? 0.5 : 0.42), w * (gr ? 1.5 : 1.7) / Math.max(3, t.length)));
        x.save(); x.translate(z.cx + w * (front ? 0.12 : -0.08), z.cy); x.rotate(gr && !front ? -0.12 : Math.atan(k) * 0.7); x.textAlign = 'center'; x.textBaseline = 'middle'; const fnt = f => (gr ? '900 ' : 'italic 900 ') + Math.round(f) + 'px sans-serif'; x.font = fnt(fs);
        { const mw = w * (front ? 0.66 : 0.72), tw0 = x.measureText(t).width; if (tw0 > mw) { fs = Math.max(5, fs * mw / tw0); x.font = fnt(fs); } }
        if (gr) { // letras gordas: sombra, contorno doble, brillo y chorretones
          x.lineJoin = 'round'; x.lineWidth = fs * 0.36; x.strokeStyle = ink; x.strokeText(t, fs * 0.06, fs * 0.08); x.lineWidth = fs * 0.2; x.strokeStyle = acc; x.strokeText(t, 0, 0); x.lineWidth = fs * 0.06; x.strokeStyle = ink; x.strokeText(t, 0, 0);
          x.fillStyle = col; x.fillText(t, 0, 0); const tw = x.measureText(t).width, R2 = rnd(t.length * 31 + 7);
          for (let i = 0; i < 5; i++) { const dx = (R2() - 0.5) * tw * 0.9, L = fs * (0.25 + R2() * 0.45); x.fillStyle = col; x.fillRect(dx - fs * 0.04, fs * 0.3, fs * 0.08, L); x.beginPath(); x.arc(dx, fs * 0.3 + L, fs * 0.07, 0, 7); x.fill(); }
          x.globalAlpha = 0.55; x.fillStyle = '#ffffff'; x.font = (gr ? '900 ' : '') + Math.round(fs * 0.3) + 'px sans-serif'; x.fillText('✦', tw * 0.42, -fs * 0.3); x.globalAlpha = 1; }
        else { x.lineWidth = fs * 0.24; x.strokeStyle = ink; x.strokeText(t, 0, 0); x.fillStyle = col; x.fillText(t, 0, 0);
          const tw = x.measureText(t).width; x.beginPath(); x.moveTo(-tw * 0.5, fs * 0.5); x.quadraticCurveTo(0, fs * 0.72, tw * 0.55, fs * 0.42); x.lineWidth = fs * 0.12; x.strokeStyle = acc; x.stroke(); }
        x.restore(); }
    });
  }
  const styled = st => st && (st.z && st.z.fin || isHex(st.c1) || isHex(st.c2) || isHex(st.casco) || isHex(st.cascoR) || st.vinilo || st.fin || st.pg);
  function painted(key, st) {
    const im = img(key), mk = img(key + '_m'); if (!im || !mk || !root.document) return null;
    const ck = key + '|' + [st.c1, st.c2, st.casco, st.cascoR, st.vinilo, st.vcol, st.fin, st.pg, st.pgs, st.vcol2, st.num, st.pais, st.spon, st.txt, st.z && st.z.fin].join(',');
    if (PCACHE[ck] !== undefined) return PCACHE[ck];
    let cv = null;
    try {
      const w = im.naturalWidth, h = im.naturalHeight; cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
      x.drawImage(mk, 0, 0, w, h); const M = x.getImageData(0, 0, w, h).data;
      // recuadro de la pintura principal y brillo de referencia de cada grupo (percentil 92)
      let bx0 = w, by0 = h, bx1 = 0, by1 = 0; const H1 = new Uint32Array(256), H2 = new Uint32Array(256);
      x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, w, h), d = D.data;
      for (let i = 0, p = 0; i < d.length; i += 4, p++) { const L = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) | 0;
        if (M[i] > 128) { H1[L]++; const px = p % w, py = (p / w) | 0; if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py; }
        if (M[i + 1] > 128) H2[L]++; }
      const pct = (Hh, q) => { let n = 0; for (let i = 0; i < 256; i++) n += Hh[i]; let a = 0; for (let i = 0; i < 256; i++) { a += Hh[i]; if (a >= n * q) return Math.max(40, i); } return 200; };
      const l1 = pct(H1, 0.92) < 90 ? Math.max(40, pct(H1, 0.55) * 1.35) : pct(H1, 0.92), l2 = pct(H2, 0.92); // v0.77: chapa negra -> el color no sale oscuro
      let V = null, VM = null; if (st.vinilo && bx1 > bx0) { // v0.76: por zonas visibles; sin color elegido, uno que contraste con la chapa
        // dónde va el vinilo: pintura principal y los paneles grandes del secundario (las piezas pequeñas, como los faros, no)
        VM = new Uint8Array(w * h); const stk = [], minA = w * h * 0.0022; let vx0 = w, vy0 = h, vx1 = 0, vy1 = 0;
        for (let p = 0; p < w * h; p++) if (M[p * 4] > 128) VM[p] = 1;
        for (let p0 = 0; p0 < w * h; p0++) { if (VM[p0] || M[p0 * 4 + 1] <= 128) continue; const comp = []; stk.push(p0); VM[p0] = 3;
          while (stk.length) { const p = stk.pop(); comp.push(p); const px = p % w; for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && !VM[q] && Math.abs((q % w) - px) <= 1 && M[q * 4 + 1] > 128) { VM[q] = 3; stk.push(q); } }
          const v = comp.length >= minA ? 2 : 4; for (const p of comp) VM[p] = v; }
        for (let p = 0; p < w * h; p++) { if (VM[p] === 4) VM[p] = 0; if (VM[p]) { const px = p % w, py = (p / w) | 0; if (px < vx0) vx0 = px; if (px > vx1) vx1 = px; if (py < vy0) vy0 = py; if (py > vy1) vy1 = py; } }
        let n1 = 0, s1 = 0; for (let i = 0; i < 256; i++) { n1 += H1[i]; s1 += H1[i] * i; } const bodyL = isHex(st.c1) ? lumOf(st.c1) : s1 / Math.max(1, n1);
        const vc0 = isHex(st.vcol) ? st.vcol : st.vinilo === 'llamas' ? (bodyL > 150 ? '#e0242f' : '#ff7a1a') : bodyL > 150 ? '#16161a' : '#f4f4f6';
        const acc = isHex(st.vcol2) ? st.vcol2 : lumOf(vc0) > 140 ? '#16161a' : '#ffffff'; // v0.91: segundo color a elegir
        const vc = document.createElement('canvas'); vc.width = w; vc.height = h; const vx = vc.getContext('2d'); vinyl(vx, st.vinilo, zonesOf(VM, w, [vx0, vy0, vx1, vy1]), vc0, acc, h, { num: st.num, pais: st.pais, spon: st.spon, txt: st.txt }); V = vx.getImageData(0, 0, w, h).data; }
      const C1 = isHex(st.c1) && hex(st.c1), C2 = isHex(st.c2) && hex(st.c2), CH = isHex(st.casco) && hex(st.casco), CR = isHex(st.cascoR) && hex(st.cascoR);
      const shade = (C, k, o, i) => { const g = Math.pow(Math.min(1.25, k), 1.1), hi = Math.max(0, g - 1) * 2.2; for (let c = 0; c < 3; c++) o[c] = Math.min(255, C[c] * Math.min(1, g) + (255 - C[c]) * Math.min(0.6, hi)); };
      const o = [0, 0, 0]; let FX = null; const fz = st.z && G.RArte && G.RArte.PINTA[st.z.fin]; if (fz && bx1 > bx0) { const pc = document.createElement('canvas'); pc.width = w; pc.height = h; const px = pc.getContext('2d'); fz(px, bx0, by0, bx1 - bx0, by1 - by0); FX = px.getImageData(0, 0, w, h).data; } // v2.0: pinturas del ropero
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue;
        const L = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
        let w1 = M[i] / 255, w2 = M[i + 1] / 255;
        if (FX && w1 > 0 && FX[i + 3]) { shade([FX[i], FX[i + 1], FX[i + 2]], 1.15 * Math.pow(L / l1, 0.55), o); for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - w1) + o[c] * w1; } else if (C1 && w1 > 0) { shade(C1, L / l1, o); for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - w1) + o[c] * w1; }
        if (st.fin && w1 > 0 && !FX) { // v0.73: acabado de la pintura principal
          const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2], lum = r0 * 0.3 + g0 * 0.59 + b0 * 0.11; let q;
          if (st.fin === 'mate') { const hi = Math.max(0, lum - 165) * 0.55; q = [r0, g0, b0].map(v => (v * 0.78 + lum * 0.22) * 0.93 - hi); }
          else if (st.fin === 'metal') { const fl = (((i * 2654435761) >>> 0) % 29) - 14; q = [r0, g0, b0].map(v => 128 + (v - 128) * 1.28 + fl); }
          else if (st.fin === 'perla') { const k2 = lum / 255; q = [r0 * 0.8 + 255 * 0.2 * k2 + 14 * k2, g0 * 0.8 + 255 * 0.2 * k2, b0 * 0.8 + 255 * 0.2 * k2 + 22 * (1 - k2)]; }
          else { const p = (i >> 2), px = p % w, py = (p / w) | 0; q = hsl2(r0, g0, b0, 170 * ((px - bx0) / Math.max(1, bx1 - bx0) * 0.75 + (py - by0) / Math.max(1, by1 - by0) * 0.25)); }
          for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - w1) + Math.max(0, Math.min(255, q[c])) * w1; }
        if (C2 && w2 > 0) { shade(C2, L / l2, o); for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - w2) + o[c] * w2; }
        if (V && V[i + 3]) { const vm = VM[i >> 2], wv = vm === 1 ? w1 : vm === 2 ? w2 : 0; // v0.76: el vinilo va encima, como una pegatina
          if (wv > 0) { const a = V[i + 3] / 255 * wv; shade([V[i], V[i + 1], V[i + 2]], L / (vm === 1 ? l1 : l2), o); for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - a) + o[c] * a; } }
        const B = M[i + 2];
        if (B > 200 && CH) { shade(CH, L / 70, o); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; }
        else if (B > 90 && B < 170 && CR) { shade(CR, L / 150, o); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; }
      }
      x.putImageData(D, 0, 0);
      if (st.pg && bx1 > bx0) { // v0.73: pegatina recortada a la pintura principal
        const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const sx2 = sc.getContext('2d'), bh = by1 - by0, bw = bx1 - bx0;
        sticker(sx2, st.pg, bx0 + bw * [0.5, 0.7, 0.3][st.pgs | 0], by0 + bh * 0.45, Math.min(bh * 0.42, bw * 0.2), st.num);
        const SD = sx2.getImageData(0, 0, w, h), sd = SD.data; for (let i = 0; i < sd.length; i += 4) sd[i + 3] = sd[i + 3] * M[i] / 255; sx2.putImageData(SD, 0, 0); x.drawImage(sc, 0, 0); }
    } catch (e) { cv = null; } PCACHE[ck] = cv; PORDER.push(ck); if (PORDER.length > 30) delete PCACHE[PORDER.shift()]; // v0.76: antes no se guardaba y se repintaba cada fotograma
    return cv;
  }
  const RCACHE = {}, RORD = []; // v2.0: con tope (cada una ocupa 5 MB): se va la que lleva más tiempo sin usarse
  function rimAtlas(col, dz) { // atlas de ruedas con las llantas (no la goma) teñidas del color elegido (dz: llanta del ropero)
    const lz = dz && G.RArte && G.RArte.LLANTA[dz], ck = lz ? 'z' + dz : col; if (!lz && !col) return null; if (RCACHE[ck] !== undefined) { if (RORD[RORD.length - 1] !== ck) { RORD.splice(RORD.indexOf(ck), 1); RORD.push(ck); } return RCACHE[ck]; }
    const at = img('ruedas'), P = PZ(); if (!at || !P || !root.document) return null;
    let cv = null;
    try {
      const w = at.naturalWidth, h = at.naturalHeight, T = P.T; cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(at, 0, 0);
      const D = x.getImageData(0, 0, w, T), d = D.data, C0 = lz ? null : hex(col), rr = P.R0 * 0.7;
      for (let yy = 0; yy < T; yy++) for (let xx = 0; xx < w; xx++) {
        const i = (yy * w + xx) * 4; if (d[i + 3] < 8) continue; const dx = xx % T - T / 2, dy = yy - T / 2; if (dx * dx + dy * dy > rr * rr) continue;
        const L = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; if (L < 0.2) continue;
        const k = Math.min(1.25, L / (lz ? 0.6 : 0.72)), hi = Math.max(0, k - 1) * 2, C = C0 || lz(Math.atan2(dy, dx), Math.hypot(dx, dy) / rr);
        for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, C[c] * Math.min(1, k) + (255 - C[c]) * Math.min(0.6, hi));
      }
      x.putImageData(D, 0, 0);
    } catch (e) { cv = null; }
    RORD.push(ck); if (RORD.length > 9) delete RCACHE[RORD.shift()]; return (RCACHE[ck] = cv);
  }
  function sanStyle(o) { // antitrampas: el estilo guardado solo puede tener valores del juego
    const st = o.st = o.st && typeof o.st === 'object' ? o.st : {};
    for (const k of ['c1', 'c2', 'casco', 'cascoR', 'llanta', 'vcol', 'vcol2', 'chq', 'pan', 'neon', 'humo']) if (st[k] !== undefined && !isHex(st[k])) delete st[k];
    if (st.num !== undefined) { const n = Math.round(Number(st.num)); if (!(n >= 0 && n <= 99)) delete st.num; else st.num = n; } // v0.91
    if (st.pais !== undefined && !PAISES.some(v => v[0] === st.pais)) delete st.pais;
    if (st.spon !== undefined) { const n = Math.round(Number(st.spon)); if (!(n >= 0 && n < SPONS.length)) delete st.spon; else st.spon = n; }
    if (st.txt !== undefined) { st.txt = cleanTxt(st.txt); if (!st.txt) delete st.txt; }
    if (st.cd !== undefined && !CDIS.some(v => v[0] === st.cd)) delete st.cd;
    if (st.vis !== undefined && !VISE.some(v => v[0] === st.vis)) delete st.vis;
    if (st.acc !== undefined && !ACCS.some(v => v[0] === st.acc)) delete st.acc;
    if (st.pet !== undefined && st.pet !== 1) delete st.pet;
    if (st.riding !== undefined && ![0, 1, 2].includes(st.riding)) delete st.riding;
    if (st.post !== undefined && ![0, 1, 2].includes(st.post)) delete st.post;
    if (st.vinilo && !VINILOS.some(v => v[0] === st.vinilo)) delete st.vinilo;
    // v0.91: vinilos ya comprados (volver a uno no se cobra otra vez); solo ids del juego
    st.vins = Array.isArray(st.vins) ? st.vins.filter((v, i, a) => VINILOS.some(w => w[0] === v) && a.indexOf(v) === i) : []; if (st.vinilo && st.vins.indexOf(st.vinilo) < 0) st.vins.push(st.vinilo); if (!st.vins.length) delete st.vins;
    const P = root.MOTOPIEZAS || {}; const nr = Object.keys(P.ruedas || {}).length || 24, ne = (P.escapesN || []).length || 6;
    st.rueda = Math.max(0, Math.min(nr, Math.round(Number(st.rueda) || 0))); st.esc = Math.max(0, Math.min(ne, Math.round(Number(st.esc) || 0)));
    if (st.claxon && !CLAX.some(v => v[0] === st.claxon)) delete st.claxon;
    if (st.fin !== undefined && !FINS.some(v => v[0] === st.fin)) delete st.fin;
    if (st.pg !== undefined && !PEGS.some(v => v[0] === st.pg)) delete st.pg;
    if (st.pgs !== undefined && ![0, 1, 2].includes(st.pgs)) delete st.pgs;
    if (st.placa !== undefined && !PLACAS.some(v => v[0] === st.placa)) delete st.placa;
    if (st.rglow !== undefined && !isHex(st.rglow)) delete st.rglow;
    if (st.letras !== undefined && !LETRAS.some(v => v[0] === st.letras)) delete st.letras;
    if (st.masc !== undefined && !MASCS.some(v => v[0] === st.masc)) delete st.masc;
    return st;
  }
  // Dibuja la moto con la rueda trasera apoyada en (x, y), inclinada ang (positivo = morro arriba) y escala s (px de pantalla por px de imagen)
  // o.spin / o.spinF: giro de las ruedas (rad); o.dr / o.df: cuánto giraron en el último fotograma (para el desenfoque)
  // v0.78: dónde está la luz de freno de cada moto (máscara: B = 64 son luces; las rojas de la mitad de atrás)
  const LAMPS = {};
  function brakeLamp(key) {
    if (LAMPS[key] !== undefined) return LAMPS[key];
    const im = img(key), mk = img(key + '_m'); if (!im || !mk || !root.document) return null;
    let out = null;
    try {
      const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
      x.drawImage(mk, 0, 0, w, h); const M = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data;
      let n = 0, sx = 0, sy = 0, nf = 0, fx = 0, fy = 0;
      for (let p = 0, i = 0; p < w * h; p++, i += 4) { const px = p % w; if (M[i + 2] < 40 || M[i + 2] > 90 || d[i + 3] < 100) continue;
        if (px < w * 0.4 && d[i] > 120 && d[i] > d[i + 1] * 1.8 && d[i] > d[i + 2] * 1.6) { n++; sx += px; sy += (p / w) | 0; }
        else if (px > w * 0.6 && d[i] + d[i + 1] + d[i + 2] > 540 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 70) { nf++; fx += px; fy += (p / w) | 0; } } // faro: blanco delante
      out = { b: n > 15 ? { x: sx / n, y: sy / n, r: Math.sqrt(n / Math.PI) } : null, f: nf > 15 ? { x: fx / nf, y: fy / nf, r: Math.sqrt(nf / Math.PI) } : null };
    } catch (e) { out = null; }
    return (LAMPS[key] = out);
  }
  // v2.0: mientras se ve el VS se van pintando las motos de la carrera, una por fotograma: antes salían todas de golpe y daba un tirón
  function calienta(r) {
    if (!r.cal) { r.cal = []; for (const b of [r.me, r.rival].concat(r.pack || [])) if (b && b.key) r.cal.push(() => { const st = b.st; if (styled(st)) painted(b.key, st); }, () => { const st = b.st; if (st) riderAtlas(st); }, () => { const st = b.st; if (st && (isHex(st.llanta) || st.z && st.z.lla)) rimAtlas(isHex(st.llanta) ? st.llanta : null, st.z && st.z.lla); }); }
    const f = r.cal.shift(); if (f) f(); else if (G.Calles && G.Calles.adelanta) G.Calles.adelanta(r.scene, 6);
  }
  function drawBike(c, key, x, y, ang, s, o) {
    o = o || {}; const mt = META()[key], st = o.st; let im = img(key);
    if (im && styled(st) && key !== 'policia') im = painted(key, st) || im;
    if (!mt) return;
    const rc = [mt.r[0], mt.r[1] + mt.r[2]], fc = [mt.f[0], mt.f[1] + mt.f[2]], a0 = Math.atan2(fc[1] - rc[1], fc[0] - rc[0]);
    c.save(); c.translate(x, y); c.rotate(-ang - a0);
    if (o.center) c.translate(-((rc[0] + fc[0]) / 2 - rc[0]) * s, (rc[1] - mt.h * 0.55) * s); // gira sobre el centro (caídas)
    if (o.shake) c.translate(0, o.shake);
    if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    let at = img('ruedas');
    if (at && st && (isHex(st.llanta) || st.z && st.z.lla)) at = rimAtlas(isHex(st.llanta) ? st.llanta : null, st.z && st.z.lla) || at;
    if (im && at && PZ() && mt.wr) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = G.nivel('low', 'medium', 'high');
      const sr = o.spin || 0, sf = o.spinF !== undefined ? o.spinF : sr * mt.r[2] / mt.f[2];
      const rw = st && st.rueda && PZ().ruedas[st.rueda] ? st.rueda : 0;
      if (st && isHex(st.neon) && !o.center) { // v0.68: neón de bajos: luz bajo el chasis entre las dos ruedas
        const wbp = (fc[0] - rc[0]) * s, cy0 = -mt.r[2] * s * 0.35, pl = 0.85 + 0.15 * Math.sin(G.clock * 5); c.save(); c.globalCompositeOperation = 'lighter';
        c.translate(wbp / 2, cy0); c.scale(1, 0.22); const g = c.createRadialGradient(0, 0, 2, 0, 0, wbp * 0.75); g.addColorStop(0, rgba(st.neon, 0.85 * pl)); g.addColorStop(0.5, rgba(st.neon, 0.35 * pl)); g.addColorStop(1, rgba(st.neon, 0));
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, wbp * 0.75, 0, 7); c.fill(); c.restore(); }
      if (st && st.z && st.z.luz && !o.center && G.RArte && G.RArte.LUZ[st.z.luz]) { c.save(); c.globalCompositeOperation = 'lighter'; const wbp = (fc[0] - rc[0]) * s; c.translate(wbp / 2, -mt.r[2] * s * 0.35); c.scale(1, 0.24); G.RArte.LUZ[st.z.luz](c, wbp, G.clock); c.restore(); } // v2.0
      const wx = st && (isHex(st.rglow) || st.letras) ? st : null;
      drawWheel(c, at, mt, mt.r, rw || mt.wr, rc, s, sr, o.dr || 0, wx);
      drawWheel(c, at, mt, mt.f, rw || mt.wf, rc, s, sf, o.df || 0, wx);
      const MJ = o.up && G.Mejoras; if (MJ) { MJ.rueda(c, key, mt, mt.r, rc, s, sr, o.up, 1); MJ.rueda(c, key, mt, mt.f, rc, s, sf, o.up); } // v2.0: las mejoras se ven
      c.save(); if (o.sq || o.pt) { // v1.04: SUSPENSIÓN 2.0 · las ruedas se quedan ancladas; el chasis baja detrás y cabecea delante
        const T = 26 * s * (o.tr || 1), qR = Math.max(-0.4, Math.min(1.1, (o.sq || 0) - 0.5 * (o.pt || 0))) * T, qF = Math.max(-0.5, Math.min(1.1, (o.sq || 0) + (o.pt || 0))) * T;
        c.translate(0, qR); c.rotate(Math.atan2(qF - qR, Math.hypot(fc[0] - rc[0], fc[1] - rc[1]) * s)); }
      if (st && st.masc && !o.noRider && !o.center) { c.save(); c.rotate(a0); drawPet(c, st.masc, PXM * s, o.box, G.clock); c.restore(); }
      if (MJ) MJ.pinta(c, key, mt, rc, s, o.up, 0); c.drawImage(im, -rc[0] * s, -rc[1] * s, mt.w * s, mt.h * s); if (MJ) MJ.pinta(c, key, mt, rc, s, o.up, 1);
      if (key !== 'policia' && !o.noPlate) drawPlaca(c, key, rc, s, st, o.plate); // v0.79: matrícula colgando de la cola
      if (o.beam) { const L = brakeLamp(key), F = L && L.f; if (F) { const lx = (F.x - rc[0]) * s, ly = (F.y - rc[1]) * s, len = mt.w * s * 2.6; // v0.78: faro de noche
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(lx, ly, lx + len, ly); g.addColorStop(0, 'rgba(255,246,210,.34)'); g.addColorStop(0.5, 'rgba(255,240,200,.11)'); g.addColorStop(1, 'rgba(255,240,200,0)');
          c.fillStyle = g; c.beginPath(); c.moveTo(lx, ly - 2 * s * 4); c.lineTo(lx + len, ly - len * 0.08); c.lineTo(lx + len, ly + len * 0.42); c.lineTo(lx, ly + 2 * s * 4); c.closePath(); c.fill();
          const h = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(5, F.r * s * 3)); h.addColorStop(0, 'rgba(255,255,235,.9)'); h.addColorStop(1, 'rgba(255,255,235,0)'); c.fillStyle = h; c.beginPath(); c.arc(lx, ly, Math.max(5, F.r * s * 3), 0, 7); c.fill(); c.restore(); } }
      if (o.brake) { const L0 = brakeLamp(key), L = L0 && L0.b; if (L) { const lx = (L.x - rc[0]) * s, ly = (L.y - rc[1]) * s, R = Math.max(6, L.r * s * 4.5); // v0.78: luz de freno
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(lx, ly, 0, lx, ly, R); g.addColorStop(0, 'rgba(255,60,40,.95)'); g.addColorStop(0.4, 'rgba(255,30,20,.5)'); g.addColorStop(1, 'rgba(255,0,0,0)');
          c.fillStyle = g; c.beginPath(); c.arc(lx, ly, R, 0, 7); c.fill(); c.restore(); } }
      drawEscape(c, mt, rc, s, o.esc, st && st.esc);
      drawRider(c, key, rc, s, o);
      c.restore();
    } // si aún cargan las imágenes, no se dibuja nada
    c.restore();
  }
  const keyOf = (id, col) => MOTOS[id].imgs[Math.min(col | 0, MOTOS[id].imgs.length - 1)];

  // ---------- Partida en curso ----------
  const PPM = 46, BX = 236, GY = 316, RGY = 266;
  const L = { W, top: 0, horizon: 176, roadTop: 228, bottom: H, laneY: 296, curbY: 351 }, LC = Object.assign({}, L, { laneY: 9999 });
  // v0.68: la ciudad tiene 4 carriles, todos en tu sentido. 0 es el de más lejos (el rápido) y 3 el de más cerca (el lento).
  // Cada carril tiene su altura en pantalla (LG, donde apoyan las ruedas) y su tamaño (LSC). Los coches miden CARL m.
  const LG = [258, 282, 307, 333], LSC = [0.8, 0.86, 0.93, 1], KCAR = 0.42, CARL = 400 * KCAR / PPM;
  const lerpL = (A, f) => { const i = Math.max(0, Math.min(2.999, f)), a = i | 0, t = i - a; return A[a] + (A[a + 1] - A[a]) * t; };
  const laneDY = f => lerpL(LG, f) - GY, laneS = f => lerpL(LSC, f), carLen = c => CARL * laneS(c.lnF);
  const lanesOn = r => !!r && r.mode === 'ciudad';
  let R0 = null; // estado de la carrera/sesión
  const inp0 = { gas: 0, up: 0, down: 0, trick: 0, ids: {} }; let inp = inp0; // v2.0: en DOS EN UN MÓVIL cada jugador pone el suyo un momento (js/duo.js)
  function newBike(id, up, col, x, st, ch) {
    const sp = spec(id, up, ch);
    return { up: up || null, temp: 0.3, tyre: 0, stop: 0, sw: 0, seizeT: 0, eng: true, kicks: 0, id, key: keyOf(id, col), sp, st: st || null, x: x || 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, air: false, rpm: 1600, gear: 1, shiftT: 0, thr: 0, esc: (up && up.escape) | 0, spin: 0, spinF: 0, wR: 0, dr: 0, df: 0, sq: 0, airT: 0, rot: 0, maxY: 0, slip: 0, crash: null, wheelie: 0 };
  }
  // v1.00: 4 CONTRA 4 = LIGA DE 49 cc (las bandas llevan 49). Con una moto grande corres con tu 49 (la elegida o la más potente)
  // y al salir del 4 contra 4 vuelves a la tuya
  function moto49() {
    const d = data(); if (d.own[d.cur] && licOf(d.cur) === 0) return d.cur;
    if (d.m49 && d.own[d.m49] && licOf(d.m49) === 0) return d.m49;
    return Object.keys(d.own).filter(id => licOf(id) === 0).sort((a, b) => spec(b, d.own[b].up).cv - spec(a, d.own[a].up).cv)[0] || null;
  }
  setInterval(() => { const d = G.save && data(); if (d && d.curBack && G.mode !== 'moto') { if (d.own[d.curBack]) d.cur = d.curBack; delete d.curBack; Save.write(); } }, 500);
  // v2.0: cada rival lleva siempre su ropa, su casco, su moto pintada y corre en su calle (js/gente.js)
  const ropa = n => G.Gente ? G.Gente.de(n).st : null, calleDe = (n, banda) => { const k = G.Gente && G.Gente.de(n).calle; return k && root.Calles && root.Calles.has(k) ? k : 'pista'; void banda; };
  const SITIO = { ciudad: 'Gran Vía', casco: 'Casco viejo', neon: 'Avenida Neón', poligono: 'Polígono', puerto: 'Puerto', oxido: 'Calle del Óxido', fundicion: 'La Fundición', pista: 'La recta', autopista: 'Ronda Este', canal: 'Canal', costa: 'Paseo marítimo', faro: 'Muelle del faro', sierra: 'Sierra', vega: 'La vega', barro: 'Barrizal', canon: 'Cañón' };
  function presenta(r) { // VS de 1,5 s antes de las luces
    if (!G.Gente || !r.opt.vs) return; if (r.jf) { r.vs = G.Jefes.vs(r); sfx('whoosh', 0.4); return; } const d = data(), own = d.own[d.cur] || { up: {} }, q = r.vs = { t: 0, der: [], moto: [r.me.key, r.me.st, r.me.esc], sitio: SITIO[r.scene] };
    if (r.mode === 'arr') { const n = RIVALES[r.opt.rival].n, F = G.Gente.de(n), h = G.Gente.hist()[n]; q.der = [n]; q.tit = n; q.col = F.st.casco === '#16161a' ? '#8a2f3c' : F.st.casco; q.frase = G.Gente.frase(n); q.suya = [r.rival.key, r.rival.st, r.rival.esc]; if (h && h.g + h.p) q.marca = h.g + ' – ' + h.p; }
    else { const B = BANDAS[r.opt.banda | 0] || BANDAS[0]; q.izq = crew().slice(); q.der = B.riders.map(x => x.n); q.tit = B.n; q.col = B.col; }
    void own; sfx('whoosh', 0.4);
  }
  function start(mode, opt) {
    preload(); if (G.Ropero) G.Ropero.suelta(); /* v2.0: el premio de una carrera no sale en el resultado de la siguiente */ if (G.Clip && G.Clip.reset) G.Clip.reset(); // v1.08: la repetición es solo de esta carrera
    if (G.Leccion && !(opt && opt.pique) && G.Leccion.toca(mode, opt || {})) { opt = { next: { mode, opt: Object.assign({}, opt) } }; mode = 'lec'; } // v2.0: la primera vez, 15 s de lección
    if (mode === 'banda') { const d = data(), m = moto49(); if (m && m !== d.cur) { if (!d.curBack) d.curBack = d.cur; d.cur = m; } }
    opt = opt || {}; const d = data(), mia = d.own[d.cur] || { up: {}, col: 0 }, PQ = opt.pique, own = PQ ? G.Pique.presta(PQ, mia.st) : mia; // v2.0: pique: moto prestada, igual para los dos
    const me = newBike(PQ ? PQ.moto : d.cur, own.up, own.col, 0, own.st, own.ch); me.sp.W *= 1 - (own.dmg || 0) * 0.0012;
    if ((mode === 'arr' || mode === 'banda') && me.sp.gears) { const k = DES_K[PQ ? PQ.des : arrSet().des]; me.sp.gears = me.sp.gears.map(g => g * k); } // v1.06
    let course, scene = 'ciudad', rival = null, pack = null;
    const greenAt = 2.2 + Math.random() * 0.6; // v1.01: el verde no sale siempre a la vez: hay que reaccionar, no adivinar
    if (mode === 'banda') { course = build([['llano', 900]]); scene = calleDe((BANDAS[opt.banda | 0] || BANDAS[0]).riders[0].n, 1); pack = makePack(opt.jefe ? G.Jefes.banda(me) : opt.banda | 0, me); }
    else if (mode === 'jefe') { const q = G.Jefes.curso(opt.jefe, me); course = build(q.p); scene = q.scene; }
    else if (mode === 'arr' && PQ) { course = build([['llano', 600]]); scene = 'poligono'; rival = G.Pique.rival(PQ); }
    else if (mode === 'arr') { course = build([['llano', 600]]); const r = opt.jefe ? G.Jefes.rival(opt.jefe, me) : RIVALES[opt.rival]; scene = opt.scene || calleDe(r.n); rival = newBike(r.moto, r.up, r.col, 0, ropa(r.n)); rival.ai = r; rival.rt = r.rt[0] + Math.random() * (r.rt[1] - r.rt[0]); }
    else if (mode === 'cab') { const p = [['llano', 45]]; if (opt.v === 'lento' || opt.v === 'prec') p.push(['llano', 2400]); else if (opt.v === 'superv') for (let i = 0; i < 160; i++) p.push(['suave', 22 + (i * 13 % 12), 0.25 + Math.min(0.55, i * 0.02)], ['llano', 10 + (i * 37 % 14)]); else if (opt.v === 'libre') for (let i = 0; i < 400; i++) p.push(['badenes', 1], ['llano', 30 + (i * 37 % 45)]); else for (let i = 0; i < 60; i++) p.push(['suave', 26, 0.2 + (i % 4) * 0.08], ['llano', 24 + (i * 37 % 30)]); course = build(p); scene = 'ciudad'; } // v1.02: lento y precisión, en llano
    else if (mode === 'lec') { course = build([['llano', 900]]); scene = 'poligono'; }
    else if (mode === 'crono') { const T = CRONO[opt.tr | 0] || CRONO[0]; course = build(T.piezas); scene = T.scene; } // v1.09
    else { const C = CIRCUITOS[opt.circ]; course = build(C.piezas); scene = C.scene; }
    R0 = { mode, opt, me, rival, pack, course, scene, t: 0, phase: mode === 'cab' || mode === 'salto' || mode === 'crono' || mode === 'lec' || mode === 'jefe' && !G.Jefes.luces(opt.jefe) ? 'go' : 'luces', lightT: 0, camX: -3, camY: 0, zoom: 1, parts: [], pops: [], shake: 0, slow: 1, slowT: 0,
      score: 0, combo: 0, mult: 1, comboT: 0, cabNow: 0, cabBest: 0, cabTot: 0, cp: 0, crashes: 0, timeLeft: mode === 'cab' ? (opt.elim ? ELIM_T : opt.v === 'superv' ? 30 : opt.v === 'libre' ? 1e9 : 60) : mode === 'salto' ? CIRCUITOS[opt.circ].t : 0,
      res: null, cars: [], greenAt, hint: HO.ay !== 0 && !((G.save.tut || {})['moto_' + mode]) };
    if (mode === 'salto') R0.cars = [];
    if (opt.jefe) G.Jefes.nace(R0); if (rival && !opt.jefe && !PQ) setRival(rival, RIVALES[opt.rival], R0);
    if (mode === 'cab') { R0.cv = CABV[opt.v] ? opt.v : 'dist'; R0.cs = { pts: 0, mult: 1, runs: 0, clean: 0, bestC: 1, bestS: 0, slow: 0, recent: [], lastTags: [], lastEnd: -9, gi: 0, gUp: -1, up: 0, dn: 0 }; if (R0.cv === 'prec') R0.gates = gates(); } // v1.02
    weather(R0); if (!isDrag(R0) && mode !== 'lec' && !opt.jefe && !(PQ && PQ.sem)) coldStart(me); // v0.71: en frío hay que arrancarla a patadas
    presenta(R0); if (isDrag(R0)) G.Manos.prepara(R0); if (G.Pique) G.Pique.nace(R0); if (PQ && PQ.sem) G.Graba.empieza(R0, PQ.per * 31 + 11);
    if (pack && R0.wxk === 'lluvia') pack.forEach(b => { if (b.ai && b.ai.wet) b.rt = Math.max(0.1, b.rt - b.ai.wet); }); // v1.00: Rocío con lluvia
    inp.gas = inp.up = inp.down = inp.trick = 0; inp.ids = {}; inp.hop = 0; inp.upAt = -9;
    Snd.init && Snd.init();
    G.mode = 'moto'; Snd.music && Snd.music(false); G.Musica.toca(G.Musica.tema(R0));
  }
  const isDrag = r => !!r && (r.mode === 'arr' || r.mode === 'banda' || !!(r.jf && r.jf.drag)), rivN = r => r.rival && r.rival.ai && r.rival.ai.n || RIVALES[r.opt.rival].n; // v2.0: jefes (js/jefes.js)
  // v1.06: ajustes previos del arrancón (y del 4 contra 4): ayudas y desarrollo. Se guardan en la partida.
  // v2.0: con una moto de marchas, la ayuda del cambio va puesta las 3 primeras carreras (salvo que la quites tú)
  const novato = d => d.arrN !== undefined && d.arrN < 3;
  const arrSet = () => { const d = data(); if (!d.arrSet) { d.arrSet = {}; if (!d.best.arr && !(d.liga | 0) && d.arrN === undefined) { d.arrN = 0; d.arrSet.cambio = 1; } } const a = d.arrSet; a.cambio = a.cambio ? 1 : 0; a.salida = a.salida ? 1 : 0; a.des = [-1, 0, 1].includes(a.des) ? a.des : 0; return a; };
  const DES_K = { '-1': 1.07, 0: 1, 1: 0.94 }; // corto = más fuerza en cada marcha y antes al corte; largo = menos fuerza y más estirada
  // v0.79: 8 carriles en la recta: tú en el de delante; los demás detrás, más pequeños y desplazados (perspectiva). Equipos mezclados.
  function makePack(gi, me) {
    const B = gi.riders ? gi : BANDAS[gi] || BANDAS[0], L = [], mk = (q, team, n) => { const b = newBike(q.moto, q.up, Math.random() * 2 | 0, 0, ropa(n)); b.ai = q; b.rt = q.rt[0] + Math.random() * (q.rt[1] - q.rt[0]); if (q.pw) b.sp.W *= q.pw; b.team = team; b.nm = n; return b; };
    // tu peña lleva las mismas mejoras que la banda: tu puesto es el que decide
    const C3 = crew(), d = data();
    for (let i = 0; i < 4; i++) { L.push(mk(B.riders[i], 1, B.riders[i].n)); if (i < 3) { const q = Object.assign({}, B.pena[i], { up: Object.assign({}, B.riders[i + 1].up, B.pena[i].up), rt: B.pena[i].rt.slice() }); CREW[C3[i]].f(q, null, d); q.pw = (q.pw || 1) * PENA_PW; L.push(mk(q, 0, C3[i])); } }
    me.team = 0; me.nm = 'Tú';
    const E = estOf(); // v1.06
    for (const b of L) if (b.team === 0) {
      if (E === 'rayo') { b.rt = Math.max(0.08, b.rt - 0.05); if (Math.random() < 0.12) b.stall = 1; }
      else if (E === 'limite') { b.sp.W *= 1.007; if (Math.random() < 0.25) b.gripT = 2 + Math.random() * 4; }
      else if (E === 'seguro') { b.rt = b.ai.rt[0] + (b.ai.rt[1] - b.ai.rt[0]) * 0.15; }
    }
    L.forEach((b, i) => { b.sl = i; b.gy = (i - 7) * 9; b.gs = 1 - (7 - i) * 0.025; });
    return L;
  }
  const acierto = (k, n) => { if (R0) { if (R0.nc && !R0.res) G.Noche.acierto(R0, k, n || 1); G.Zona.acierto(R0, k, n || 1); if (R0.tr && !R0.jf && !R0.nc && G.Barrio) G.Barrio.azul(R0, n || 1); if (G.Ropero && k !== 'foto') G.Ropero.acierto(R0, k); } };
  function pop(t, sub, col) { if (!R0) return; if (G.Clip && /^¡/.test(t) && !/CAÍDO|FOSO|FALTÓ|PASADO|GRIPADA/.test(t)) G.Clip.caption(t); // v0.70: la última hazaña es el texto del clip
    if (R0.hint && R0.t > 1.2) R0.hint = false; const last = R0.pops[R0.pops.length - 1]; // v0.75b: el mismo aviso seguido no se apila: se renueva con ×2, ×3…
    if (last && last.t0 === t && R0.t - last.at < 1.8) { last.n = (last.n || 1) + 1; last.t = t + ' ×' + last.n; last.sub = sub; last.at = R0.t; return; }
    R0.pops.push({ t, t0: t, sub, col: col || '#ffffff', at: R0.t }); if (R0.pops.length > 3) R0.pops.shift(); }
  function part(k, x, y, vx, vy, life, size, col, fo) { if (!R0 || R0.parts.length > 260) return; R0.parts.push({ k, x, y, vx, vy, life, max: life, size, col, fo, dy: R0.pdy !== undefined ? R0.pdy : lanesOn(R0) && R0.me.laneF !== undefined ? laneDY(R0.me.laneF) : 0 }); }

  // ---------- v0.71: realismo del motor ----------
  // Tiempo del día (el mismo que en los coches): el calor calienta el motor, el frío cuesta arrancar y la lluvia quita agarre.
  const WX = { seco: 0.25, calor: 0.42, frio: 0.1, lluvia: 0.17 };
  function weather(r) {
    const k = r.opt.pique ? r.opt.pique.wx : r.nc ? r.nc.agua ? 'lluvia' : 'seco' : (G.Clima && G.Clima.at(r.scene === 'pista' ? 'ciudad' : r.scene)) || 'seco', T = (G.Clima && G.Clima.T[k]) || { mu: 1, pw: 1, ico: '', name: '' };
    r.wxk = WX[k] !== undefined ? k : 'seco'; r.wx = { amb: WX[r.wxk], mu: r.wxk === 'lluvia' && !(r.nc && r.nc.m.agua) ? 0.86 : 1, pw: T.pw || 1, ico: r.nc && !r.nc.agua ? '' : T.ico || '', name: T.name || '' };
  }
  function coldStart(b) { b.eng = false; b.kicks = 0; b.rpm = 0; b.cold = 1; }
  // temperatura: sube con el motor arriba y gas; la enfría el aire (cuanto más rápido, más); el chiclé pobre la sube
  function heatStep(b, dt) {
    const sp = b.sp, amb = R0 && R0.wx ? R0.wx.amb : 0.25, x = Math.max(0, (b.rpm - 7800) / 4500);
    const q = b.eng !== false && b.thr ? (0.02 + 0.12 * x * x) * sp.jet.heat * (sp.heat || 1) * (R0 && b === R0.me ? PF('mHeat') : 1) : 0;
    b.temp = Math.max(0, Math.min(1.1, b.temp + (q - (b.temp - amb) * (0.06 + 0.012 * Math.max(0, b.vx))) * dt));
  }
  // gripaje: con el motor al rojo se clava el pistón; tienes medio segundo para apretar el embrague (⬇) o te vas al suelo
  function engineFx(b, F, ctl, dt) {
    heatStep(b, dt);
    F *= (R0 && R0.wx ? R0.wx.pw : 1) * (b.temp > 0.85 ? 1 - (b.temp - 0.85) * 0.6 : 1);
    if (b.seizeT > 0) {
      b.seizeT -= dt;
      if (ctl.down) { b.seizeT = 0; b.eng = false; b.kicks = 0; b.seized = 1; b.temp = Math.max(b.temp, 0.88); pop('¡EMBRAGUE A TIEMPO!', 'Motor parado: pulsa GAS para darle patadas', G.COL.GREEN); G.vib && G.vib(20); }
      else if (b.seizeT <= 0) { b.eng = false; b.kicks = 0; b.seized = 1; b.temp = 0.92; if (b.vx > 6 && !b.air) crash(b, 'gripada'); else pop('MOTOR GRIPADO', 'Pulsa GAS para darle patadas', G.COL.RED); }
      return 0;
    }
    if (b.eng !== false && b.temp >= 1 && b.thr && b.rpm > 8000 && !b.crash) {
      b.seizeT = 0.5; pop('¡SE GRIPA!', '¡Pulsa ⬇ (embrague) YA!', G.COL.RED); bang(0.8); sfx('gripa', 0.7); shake(5); G.vib && G.vib([60, 40, 60]);
      if (!(G.save.tut || {}).moto_gripa && !R0.duo && !R0.opt.pique) { (G.save.tut = G.save.tut || {}).moto_gripa = 1; }
      return 0;
    }
    return F;
  }
  // arranque a patadas: cada toque de GAS es una patada; en frío o con el motor caliente cuesta más
  const KICKS = ['Tose pero no arranca…', 'Dale con cariño', 'Huele a gasolina…', '¡Casi!', 'Paco diría: «con más fe»', 'Hace «put put» y nada', 'El vecino mira…'];
  function kick(b) {
    const r = R0; if ((b.kickT || 0) > r.t) return;
    b.kickT = r.t + 0.36; b.kicks++; b.kickAt = r.t;
    const rolling = b.vx > 4, cold = r.wxk === 'frio' && b.sp.jet.dj <= 0 ? 0.2 : 0, hot = b.temp > 0.85 ? 0.3 : 0, p = rolling || b.kicks >= 4 ? 1 : [0, 0.5, 0.72, 0.9][b.kicks] - cold - hot;
    sfx('patada', 0.75, 'golpe'); G.vib && G.vib(18); shake(1.5);
    const ex = b.x - 0.25, ey = b.y + 0.32;
    if (G.Graba.az(r) < p) {
      b.eng = true; b.rpm = 4500; b.seized = 0; b.cold = 0; sfx('arranque', 0.8, 'motor');
      pop('¡ARRANCA!', '', G.COL.GREEN); // v0.95: sin subtítulo
      for (let i = 0; i < 16; i++) part('humo2t', ex, ey, -1.5 - Math.random() * 2, Math.random() * 0.6, 1 + Math.random(), 3 + Math.random() * 4);
    } else {
      pop('¡PATADA!', hot ? 'Está muy caliente… espera un poco' : cold ? 'Hace frío: le cuesta' : KICKS[(Math.random() * KICKS.length) | 0], '#ffb347');
      for (let i = 0; i < 3; i++) part('humo2t', ex, ey, -1 - Math.random(), Math.random() * 0.4, 0.6, 2 + Math.random() * 2);
    }
  }
  // burnout: freno (⬇) + GAS parado. La rueda patina, echa humo y se calienta (más agarre al salir), pero el motor también
  function burnStep(b, dt) {
    b.burnR = (b.burnR || b.rpm) + (11300 - (b.burnR || b.rpm)) * Math.min(1, dt * 4);
    b.rpm = b.burnR + Math.sin(R0.t * 37) * 260; b.thr = 1; b.slip = 1; b.tyre = Math.min(1, (b.tyre || 0) + dt * 0.4); b.burnT = (b.burnT || 0) + dt;
    if (b.burnT > 0.6 && !b.burnPop && R0.phase !== 'luces') { b.burnPop = 1; pop('¡BURNOUT!', 'Rueda caliente: más agarre al salir', '#ffb347'); }
    if (R0.mode === 'salto') R0.combo += 120 * dt;
  }

  // Paso de física de una moto (b) sobre el terreno C. ctl = { gas, up, down, shift } ; ai: sin caballitos
  function step(b, C, ctl, dt, isMe) { // + aceleración suavizada, para que el piloto se eche atrás al acelerar y adelante al frenar
    const v0 = b.vx; step0(b, C, ctl, dt, isMe);
    if (dt > 0) b.accS = (b.accS || 0) + ((b.vx - v0) / dt - (b.accS || 0)) * Math.min(1, dt * 5);
  }
  function step0(b, C, ctl, dt, isMe) {
    const sp = b.sp;
    if (b.crash) { crashStep(b, C, dt); return; }
    b.thr = ctl.gas ? 1 : 0;
    // marchas automáticas fuera del arrancón (y la máquina siempre)
    if (sp.gears && (ctl.auto || !isMe)) {
      const shAt = isMe ? (ctl.auto === 2 ? 10900 : 11500) : b.shTgt || (b.ai ? 10400 + 1300 * b.ai.sh : 11300); // v1.01: con perfil, cada cambio tiene su error
      if (b.rpm > shAt && b.gear < 6 && b.shiftT <= 0 && b.thr) { b.gear++; b.shiftT = isMe && ctl.auto === 2 ? 0.15 : 0.11; if (isMe) sfx('cambio', 0.5, 'cambio'); else aiShift(b); } // v1.06: la ayuda cambia algo antes y más lenta que un cambio perfecto
      else if (b.rpm < 6500 && b.gear > 1 && b.shiftT <= 0) { b.gear--; }
    }
    let F = drive(sp, b, dt);
    if (isMe) F = engineFx(b, F, ctl, dt);
    if (b.kF) F *= b.kF; // v2.0: acople del variador y agachado (js/manos.js, solo arrancón y 4 contra 4)
    const g0 = C.slope(b.x);
    if (!b.air) {
      // ---- en el suelo: ángulo del terreno bajo las dos ruedas
      // v1.04: al entrar en una subida (o un bache) la suspensión se comprime; cuanto más recorrido, menos se nota
      const dg = b.gPrev == null ? 0 : g0 - b.gPrev; b.gPrev = g0;
      if (dg > 0.01 && b.vx > 2) b.sqv = (b.sqv || 0) + Math.min(4, dg * b.vx * 5 / sp.cl.tr);
      const xf = b.x + sp.wb * Math.cos(b.a);
      let gA = Math.atan2(C.h(xf) - C.h(b.x), sp.wb); if (gA < g0 - 0.25) gA = g0; // la delantera ya pasó el borde de la rampa
      let rel = b.a - gA;
      // v0.71: burnout parado (freno + gas)
      const burn = isMe && ctl.down && ctl.gas && b.eng !== false && b.vx < 1.5 && rel < 0.05 && !(b.seizeT > 0) && !b.stop;
      if (burn) { burnStep(b, dt); F = 0; b.vx = Math.max(0, b.vx - 4 * dt); } else { b.burnT = 0; b.burnPop = 0; b.burnR = 0; }
      // tracción: en caballito todo el peso va atrás; la goma caliente agarra más; lluvia y aceite, menos
      const wet = R0 && R0.wx ? R0.wx.mu : 1, oil = b.oilT > 0 ? 0.35 : 1;
      const load = 0.55 + 0.45 * Math.min(1, Math.max(0, rel) / 0.3), trac = 1.05 * sp.grip * sp.m * GRAV * load * Math.cos(g0) * (1 + 0.12 * (b.tyre || 0)) * wet * oil * (isMe && !(R0 && R0.nc && R0.nc.presta) ? PF('mGrip') : 1); // la moto prestada de LA NOCHE DE HOY es igual para todos
      if (!burn) b.slip = F > trac ? Math.min(1, (F - trac) / trac + 0.3) : Math.max(0, b.slip - dt * 3);
      if (b.seizeT > 0) b.slip = 0.7; // rueda trasera clavada
      if (F > trac) F = trac;
      if (!burn) b.tyre = Math.max(0, Math.min(1, (b.tyre || 0) + (b.slip > 0.3 ? 0.1 : -0.03) * dt));
      const acc = F / sp.m;
      // giro sobre la rueda trasera (caballito)
      if (!b.ai) {
        // par: gas (menos cuanto menos acelera la moto), ⤴ (tirar del manillar), ⬇ (echarse adelante / freno trasero) y peso.
        // Con solo gas se equilibra a unos 20°; por encima sube y por debajo baja. Mucha amortiguación para poder controlarla con el dedo.
        const beta = 0.35, accR = Math.max(0.35, Math.min(1.15, acc / 2.4));
        // v1.02: posturas (caballitos): con una mano o de pie se controla peor; de pie, el peso va más alto
        const cl = sp.cl; // v1.04: cada categoría pesa y responde distinto
        let al = (b.thr ? 2 * (0.7 + 0.6 * sp.lift) * accR : 0) - 3.4 * cl.g * (b.post === 2 ? 1.12 : 1) * Math.cos(rel + beta);
        if (ctl.up) al += (2.6 + 2.2 * sp.lift) * cl.up * (b.post ? 0.6 : 1);
        if (ctl.down && rel > 0.02) al -= b.post ? 3.5 : 5;
        if (ctl.up && !b.upWas && rel < 0.08 && b.vx > 0.8) b.w += (0.9 + 1.3 * sp.lift) * cl.up * (b.thr ? 1 : 0.5); // tirón de embrague
        if (rel <= 0 && al < 0) al = 0;
        b.w += al * dt; b.w *= Math.exp(-2.4 * cl.d * dt);
        rel += b.w * dt;
        // v1.17: A MATRÍCULA: contacto flexible; corregir evita cargarla hasta caer hacia atrás.
        const PL = PLACA[b.key], thP = PL && Math.min(PL[4], 1.29 + 0.08 * sp.lift);
        if (PL && (rel >= thP || b.plate > 0 && rel >= thP - .025 && !ctl.down)) { if (b.w > 3.4) { crash(b, 'loop'); return; }
          if (!b.plate && isMe) { sfx('chapa', Math.min(0.9, 0.35 + b.w * 0.2), 'golpe'); shake(1.5 + b.w); G.vib && G.vib(12); }
          const contact = root.MotoBalance.contact(b, ctl, dt, Math.max(rel, thP), thP);
          rel = contact.angle; if (contact.crash) { crash(b, 'loop'); return; } }
        else { b.plate = 0; b.plateLoad = Math.max(0, (b.plateLoad || 0) - dt * 1.8); }
        if (rel <= 0) { if ((b.wheelie || 0) > 0.05) b.landW = b.w; /* v1.02: con qué fuerza baja la rueda */ if (b.w < -1.6 && isMe) { b.sqv = Math.max(b.sqv || 0, -b.w * 2.2); Snd.fx && Snd.fx('golpe', Math.min(0.5, -b.w / 8)); shake(-b.w * 0.7); } rel = 0; b.w = Math.max(0, b.w); }
        if (rel > 1.35 + 0.08 * sp.lift) { crash(b, 'loop'); return; }
        // v0.71: STOPPIE: frenando fuerte (⬇ sin gas) a más de unos 40 km/h se levanta la rueda de atrás. Suelta ⬇ para bajarla.
        const hardB = ctl.down && !b.thr && rel <= 0.02 && b.vx > 1 && !(b.seizeT > 0);
        let sal = (hardB ? 7.5 * Math.max(0, Math.min(1, (b.vx - 4) / 7)) * (1 - b.stop / 1.05) : 0) - 4 * Math.cos(b.stop + 0.35);
        if (b.stop <= 0 && sal < 0) sal = 0;
        b.sw += sal * dt; b.sw *= Math.exp(-2.6 * dt); b.stop += b.sw * dt;
        if (b.stop <= 0) { if (b.sw < -1.4 && isMe) { b.sqv = Math.max(b.sqv || 0, -b.sw * 2); Snd.fx && Snd.fx('golpe', Math.min(0.4, -b.sw / 8)); shake(-b.sw * 0.6); } b.stop = 0; b.sw = Math.max(0, b.sw); }
        if (b.stop > 1.0) { b.stop = 0; b.sw = 0; crash(b, 'stoppie'); return; }
      } else { rel = 0; b.w = 0; b.plate = 0; }
      b.upWas = ctl.up;
      b.a = gA + rel; b.wheelie = rel;
      // resistencia, pendiente y freno
      let Fr = 0.6 * sp.cda * b.vx * b.vx * (1 - 0.4 * (b.draft || 0)) * (b.tuck ? 0.82 : 1) + sp.crr + sp.m * GRAV * Math.sin(g0); // rebufo (v0.68): detrás de un coche hay menos aire
      if (ctl.down && rel <= 0.02 && !burn && !b.tuck) Fr += sp.m * (7 + 2 * Math.min(1, b.stop * 3));
      if (b.seizeT > 0) Fr += sp.m * 5;
      b.vx += (acc - Fr / sp.m) * dt; if (b.vx < 0) b.vx = 0;
      const nx = b.x + b.vx * Math.cos(g0) * dt, nh = C.h(nx), yb = b.y + b.vy * dt - GRAV * dt * dt;
      if (yb > nh + 0.015 && b.vx > 1) { b.stop = 0; b.sw = 0; b.air = true; b.x = nx; b.y = yb; b.vy -= GRAV * dt; b.airT = 0; b.rot = 0; b.maxY = b.y; b.w = b.w * 0.6 + 0; if (isMe) takeoff(b); }
      else { b.vy = (nh - b.y) / dt; b.x = nx; b.y = nh; }
    } else {
      // ---- en el aire: balística; ⤴ gira hacia atrás y ⬇ hacia delante; el acelerador también levanta un poco (la rueda gira)
      b.gPrev = null;
      b.vx -= 0.6 * sp.cda * b.vx * b.vx / sp.m * dt; b.vy -= GRAV * dt; b.stop = 0; b.plate = 0;
      root.MotoAir.step(b, ctl, dt); b.airT += dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.maxY = Math.max(b.maxY, b.y);
      if (isMe) airTricks(b);
      if (isMe && R0.mode === 'salto' && b.vy < 0 && b.vy + GRAV * dt >= 0 && b.maxY > 2.6 && R0.slowT <= 0) { R0.slow = 0.55; R0.slowT = 0.28; } // punto más alto: un instante a cámara lenta
      // contacto: rueda trasera o delantera tocan el suelo
      const xf = b.x + sp.wb * Math.cos(b.a), yf = b.y + sp.wb * Math.sin(b.a);
      const hr = C.h(b.x), hf = C.h(xf);
      if (hr > b.y + 0.35 || hf > yf + 0.35) { crash(b, 'muro'); return; } // contra la pared del foso
      if (b.y <= hr || yf <= hf) land(b, C, isMe);
      if (b.y < -0.8) { crash(b, 'foso'); return; }
    }
    const wr = b.burnT > 0 ? 80 : b.seizeT > 0 ? 0 : b.vx / sp.Rr * (b.slip ? 1 + b.slip * 2 : 1);
    if (!b.air) b.wR = wr;
    else if (b.thr) b.wR += (120 - b.wR) * Math.min(1, 0.8 * dt); // en el aire, con gas la trasera se embala
    else b.wR *= Math.exp(-0.4 * dt);
    b.dr = b.wR * dt; b.spin += b.dr;
    b.df = b.air ? b.df * Math.exp(-0.3 * dt) : b.vx / sp.Rf * dt; b.spinF += b.df;
    // v0.68: la suspensión es un muelle con amortiguador: se hunde al caer, rebota y se estira un poco
    // v1.04: más amortiguada (pesa, sin rebotes de goma) y en el aire se estira. Además, delante y detrás por separado (b.pt):
    // al frenar se hunde la horquilla, al acelerar se agacha la trasera y en el caballito la delantera va estirada.
    const sv0 = b.sqv || 0, pv0 = b.ptv || 0; b.sq = b.sq || 0;
    b.sqv = sv0 + (-140 * (b.sq - (b.air ? -0.25 : 0)) - 14 * sv0) * dt; b.sq += b.sqv * dt;
    const ptT = b.air || b.crash ? 0 : Math.max(-0.6, Math.min(0.9, -(b.accS || 0) * 0.07)) - ((b.wheelie || 0) > 0.05 ? 0.5 : 0);
    b.ptv = pv0 + (-90 * ((b.pt || 0) - ptT) - 13 * pv0) * dt; b.pt = Math.max(-0.8, Math.min(1, (b.pt || 0) + b.ptv * dt));
    if (b.sq < -0.35) { b.sq = -0.35; b.sqv = Math.max(0, b.sqv); } else if (b.sq > 1) { b.sq = 1; b.sqv = Math.min(0, b.sqv); }
  }
  function land(b, C, isMe) {
    if (b.noHands) { b.noHands = 0; b.y = Math.max(b.y, C.h(b.x)); crash(b, 'manos'); return; } // v0.68: caer sin manos en el manillar
    const sp = b.sp, g = C.slope(b.x), rel = wrapA(b.a - g);
    const vn = -(b.vy * Math.cos(g) - b.vx * Math.sin(g)); // velocidad contra el suelo
    const vmax = (7.5 + 7 * sp.susp) * sp.cl.land; // v1.04: según la categoría
    if (rel < -0.5 - 0.15 * sp.susp || rel > 1.05 || vn > vmax) { b.y = Math.max(b.y, C.h(b.x)); crash(b, vn > vmax ? 'duro' : rel < 0 ? 'morro' : 'atras'); return; }
    const vt = b.vx * Math.cos(g) + b.vy * Math.sin(g);
    b.air = false; b.y = C.h(b.x); b.vy = 0;
    let keep = 1;
    if (rel < -0.12) { keep = 0.82; b.a = g; b.w = 0; } // de morro: se pierde velocidad
    else if (rel > 0.12) { const r2 = Math.min(rel, 0.75); b.a = g + r2; b.w = -1.2 - 2.2 * r2; } // de atrás: la suspensión trasera se hunde y la delantera cae sola
    else { b.a = g; b.w = 0; }
    b.vx = Math.max(0, vt) * keep * (1 - Math.min(0.25, vn / 60));
    b.sqv = Math.max(b.sqv || 0, 2.5 + vn * 1.1); b.sq = Math.max(b.sq, 0.05);
    if (isMe) landed(b, rel, vn);
  }
  function crash(b, why) {
    const sp = b.sp; if (b === (R0 && R0.me) && G.Clip && G.Clip.mark) G.Clip.mark('LA CAÍDA'); // v1.08
    if (R0 && b === R0.me && G.Ropero && !R0.duo) G.Ropero.caida(R0);
    b.crash = { t: 0, why, x: b.x + sp.wb * 0.5 * Math.cos(b.a), y: Math.max(b.y, 0) + 0.55, vx: b.vx * 0.7, vy: Math.max(2, b.vy * 0.4 + 3), a: b.a, w: (why === 'loop' || why === 'atras' ? 1 : -1) * (5 + Math.random() * 4) };
    b.thr = 0; b.air = false; b.slip = 0; b.stop = 0; b.sw = 0; b.seizeT = 0; b.oilT = 0;
    // el piloto sale despedido por su cuenta (v0.66): hacia delante si cae de morro, hacia arriba y atrás si es de espaldas
    const back = why === 'atras' || why === 'loop';
    b.crash.rid = { x: b.x + sp.wb * 0.45 * Math.cos(b.a), y: Math.max(b.y, 0) + 1.0, vx: b.vx * (back ? 0.55 : 0.95) + (back ? -0.5 : 1), vy: Math.max(2.2, b.vy * 0.5 + (back ? 4.5 : 3.2)),
      a: 0, w: (back ? 1 : -1) * (5 + Math.random() * 3), still: 0 };
    if (R0 && b === R0.me) {
      hurt(why === 'duro' || why === 'coche' ? 12 : 7); if (R0.job) pizzaHit(35, '¡LA PIZZA POR LOS AIRES!');
      R0.crashes++; R0.combo = 0; R0.mult = 1; R0.comboT = 0; R0.cabNow = 0;
      shake(9); if (why === 'foso') Snd.fx && Snd.fx('lavado', 0.8); else sfx('caida', 0.85, 'choque'); G.vib && G.vib([40, 30, 80]);
      const EXTRA = { gripada: ['¡GRIPADA!', 'Motor muy caliente: chiclé más grande o menos corte'], stoppie: ['¡POR ENCIMA DEL MANILLAR!', 'En el stoppie suelta ⬇ antes'], aceite: ['¡ACEITE EN LA CARRETERA!', 'Suelta el gas al pisar una mancha'], bache: ['¡MENUDO BACHE!', 'Con más suspensión no pasa (o levanta la rueda)'] }[why];
      if (EXTRA) pop(EXTRA[0], EXTRA[1], G.COL.RED);
      else if (why === 'coche') pop('¡CONTRA UN COCHE!', 'Cambia de carril con ▲ ▼ para esquivarlos', G.COL.RED);
      else if (why === 'manos') pop('¡SIN MANOS AL CAER!', 'Suelta 🙌 antes de tocar el suelo', G.COL.RED);
      else pop(why === 'foso' ? '¡AL FOSO!' : why === 'muro' ? '¡TE FALTÓ VELOCIDAD!' : why === 'loop' ? '¡TE HAS PASADO!' : '¡TE HAS CAÍDO!', why === 'loop' ? 'Suelta gas o pulsa ⬇ antes de llegar arriba' : why === 'muro' ? 'Coge más carrerilla antes de la rampa' : why === 'duro' ? 'Caída muy dura: mejora la suspensión' : why === 'morro' ? 'Has caído de morro: gira con ⤴' : 'Has caído de espaldas: gira con ⬇', G.COL.RED);
      for (let i = 0; i < 26; i++) part(why === 'foso' ? 'agua' : 'chispa', b.x + 0.5, Math.max(0.05, b.y), -2 + Math.random() * 8, Math.random() * 5, 0.5 + Math.random() * 0.6, 1 + Math.random() * 2);
      for (let i = 0; i < 10; i++) part('polvo', b.x + Math.random(), Math.max(0, b.y), Math.random() * 3 - 1, Math.random() * 1.5, 0.8 + Math.random() * 0.6, 6 + Math.random() * 8);
    }
  }
  function crashStep(b, C, dt) {
    const k = b.crash; k.t += dt;
    k.vy -= GRAV * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.w * dt;
    const h = C.h(k.x) + 0.5; // k es el centro de la moto: rebota cuando el centro está a medio metro del suelo
    if (k.y < h && h > -1.5) { k.y = h; if (k.vy < -1.5) { k.vy = -k.vy * 0.32; k.w *= 0.6; if (R0 && b === R0.me) { shake(4); Snd.fx && Snd.fx('golpe', 0.4); for (let i = 0; i < 6; i++) part('chispa', k.x, h + 0.1, k.vx * 0.5 + Math.random() * 2, Math.random() * 3, 0.4, 1.5); } } else { k.vy = 0; k.w *= Math.exp(-4 * dt); k.vx *= Math.exp(-2.2 * dt); if (k.vx > 2 && R0 && b === R0.me && Math.random() < 0.5) part('chispa', k.x, h + 0.05, -k.vx * 0.3, Math.random() * 1.5, 0.3, 1.2); } }
    if (k.y < h && h <= -1.5) { k.vx *= 0.9; }
    k.slide = k.y <= h + 0.02 && Math.abs(k.vx) > 1.5 && h > -1.5; // v0.79: la moto se arrastra por el suelo: chispas
    if (k.slide && R0 && Math.random() < 0.8) for (let i = 0; i < 3; i++) part('chispa', k.x + (Math.random() - 0.5) * 0.8, h - 0.45, k.vx * (0.2 + Math.random() * 0.6), 0.5 + Math.random() * 2.5, 0.25 + Math.random() * 0.3, 1.5);
    const p = k.rid;
    if (p) { // el piloto: rueda y se arrastra hasta pararse tumbado
      p.vy -= GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
      const hp = C.h(p.x) + 0.42;
      if (p.y < hp && hp > -1.5) { p.y = hp;
        if (p.vy < -1.5) { p.vy = -p.vy * 0.35; p.vx *= 0.75; p.w *= 0.55; if (R0 && b === R0.me) for (let i = 0; i < 4; i++) part('polvo', p.x, hp - 0.3, p.vx * 0.3, Math.random(), 0.6, 5 + Math.random() * 5); }
        else { p.vy = 0; p.vx *= Math.exp(-3 * dt); const lie = Math.PI / 2; p.w *= Math.exp(-9 * dt); p.a += wrapA(lie - p.a) * Math.min(1, dt * 6); } }
      if (p.y < hp && hp <= -1.5) p.vx *= 0.9;
    }
    b.x = k.x; b.vx = k.vx; b.rpm = 1500;
  }
  function respawn(b) {
    const C = R0.course; let x = 0; for (const c of C.cps) if (c < b.crash.x - 17) x = c; // con carrerilla para volver a intentarlo
    if ((R0.jf || R0.nc) && R0.mode !== 'crono') x = Math.max(0, b.crash.x - 3); // con un jefe sigues donde caíste (sus calles no tienen puntos de control)
    const v = R0.nc ? b.sp.vtop * 0.5 : Math.min(11, b.sp.vtop * 0.72);
    if (b.seized) { b.eng = false; b.kicks = 0; } // gripada: al volver hay que arrancarla
    Object.assign(b, { x, y: C.h(x), vx: v, vy: 0, a: 0, w: 0, air: false, crash: null, gear: b.sp.gears ? 3 : 1, rpm: 9000, sq: 0, sqv: 0, slip: 0, flips: 0, noHands: 0, lane: b.lane, laneF: b.lane });
    R0.camX = x + 1.5;
    if (R0.mode === 'ciudad') { R0.traffic = R0.traffic.filter(c => Math.abs(c.x - x) > 28); if (R0.cop) R0.cop.x = Math.min(R0.cop.x, x - (R0.jf ? 12 : R0.nc ? 14 : 20)); if (R0.nc) R0.nc.c.vallas = R0.nc.c.vallas.filter(v => v.x < x - 3 || v.x > x + 30); } // sitio libre al volver
  }
  // v1.05: cámara NORMAL / SUAVE / QUIETA (para quien se marea): menos temblores y zoom más lento
  const CAMK = 'rr.cam'; let CAM = (() => { try { const v = +localStorage.getItem(CAMK); return [0, 1, 2].includes(v) ? v : 0; } catch (e) { return 0; } })();
  const camSet = v => { CAM = v; try { localStorage.setItem(CAMK, String(v)); } catch (e) {} };
  function shake(k) { if (R0) R0.shake = Math.max(R0.shake, k * [1, 0.35, 0][CAM]); }

  // ---------- Trucos (caballitos y saltos) ----------
  function takeoff(b) {
    if (R0.mode === 'cab') return; R0.comboT = 0;
    // v0.68: impulso: tirar del manillar (⤴) justo en el borde de la rampa te eleva más
    const g = R0.course.slope(b.x - 0.3);
    if (g > 0.12 && R0.t - (inp.upAt || -9) < 0.35) { b.vy += 0.9 + 0.7 * b.sp.susp; b.pumped = 1; pop('¡IMPULSO!', R0.mode === 'salto' ? '+200' : 'Más alto', '#9fe8ff'); if (R0.mode === 'salto') R0.combo += 200; G.vib && G.vib(15); }
  }
  function airTricks(b) {
    if (R0.mode !== 'salto') return;
    const turns = b.rot / (2 * Math.PI), n = root.MotoAir.turns(b.rot); // vueltas completas desde el despegue, sin contar la inclinación inicial
    if (n > (b.flips || 0)) {
      const added = n - (b.flips || 0); b.flips = n; const back = turns > 0, pts = (back ? 1500 : 1800) * added * (b.noHands ? 2 : 1);
      R0.combo += pts; const name = G.MotoWorkshop ? G.MotoWorkshop.tx(back ? 'backflip' : 'frontflip') : back ? 'MORTAL ATRÁS' : 'MORTAL ADELANTE'; pop((n > 1 ? n + ' × ' : '') + name + (b.noHands ? ' · ' + TR('SIN MANOS') : ''), '+' + pts, G.COL.GOLD);
      R0.slow = 0.45; R0.slowT = 0.35; Snd.fx && Snd.fx('publico', 0.35); acierto(n > 1 ? 'doble' : 'mortal'); G.Clip && G.Clip.mark && G.Clip.mark('EL MORTAL'); // v1.08
    }
  }
  function landed(b, rel, vn) {
    const air = b.airT, flips = b.flips || 0; b.flips = 0;
    for (let i = 0; i < 12; i++) part(R0.scene === 'barro' ? 'barro' : 'polvo', b.x + Math.random() * b.sp.wb, R0.course.h(b.x), (Math.random() - 0.5) * 4 + b.vx * 0.2, Math.random() * 1.6, 0.6 + Math.random() * 0.5, 4 + Math.random() * 6 * Math.min(1, vn / 6));
    sfx('aterriza', Math.min(0.9, 0.25 + vn / 10), 'golpe'); shake(Math.min(7, vn * 0.8)); G.vib && G.vib(Math.min(60, 10 + vn * 6));
    if (vn > 1.5 || (b.airT || 0) > 0.3) b.landT = R0.t + Math.min(0.4, 0.15 + vn * 0.04 + (b.airT || 0) * 0.08); // v1.05: el piloto amortigua con las piernas
    if (R0.job && air > 0.4) pizzaHit(12, '¡LA PIZZA HA SALTADO EN LA CAJA!');
    if (R0.mode === 'crono' && R0.cr && air > 0.25) { let g = null; for (const q of R0.cr.g) if (q.k === 'salto' && q.x0 < b.x) g = q; if (g && g.ok === undefined) limpia(g, Math.abs(rel) <= RG.RECTO); }
    if (R0.nc) { G.Noche.cae(R0, rel, air); return; }
    if (R0.mode !== 'salto' || air < 0.35) return;
    const big = b.maxY > 4 ? 300 : 0, ap = Math.round(air * 120) + big;
    R0.combo += ap;
    const down = R0.course.slope(b.x + b.sp.wb * 0.5) < -0.12; // v0.68: caer en la bajada de la mesa es lo suave y lo que más puntúa
    if (Math.abs(rel) <= 0.12 && down) { R0.combo += 400; pop('¡EN LA BAJADA!', 'Aterrizaje de seda · +400', '#9fe8ff'); }
    if (Math.abs(rel) <= 0.12) acierto('aterriza'); else if (rel < -0.12) G.Zona.fallo(R0);
    if (Math.abs(rel) <= 0.12) { R0.mult = Math.min(6, R0.mult + 1); R0.combo += 250; pop('¡ATERRIZAJE PERFECTO!', 'Aire ' + G.fmt(air, 1) + ' s' + (big ? ' · ¡altura!' : '') + ' · x' + R0.mult, G.COL.GREEN); if (flips) Snd.fx && Snd.fx('publico', 0.5); }
    else if (rel < -0.12) { R0.mult = 1; pop('De morro', 'Aire ' + G.fmt(air, 1) + ' s · +' + ap, '#ffb347'); }
    else pop(flips ? 'Aterrizaje' : 'Salto', 'Aire ' + G.fmt(air, 1) + ' s · +' + ap, '#ffffff');
    R0.comboT = 0;
  }
  function trickInput(b, dt) { // v0.68: SIN MANOS: mantén 🙌 en el aire y suéltalo antes de caer
    if (b.crash) { b.noHands = 0; return; }
    if (b.air && b.airT > 0.12 && inp.trick) {
      if (!b.noHands) { b.noHands = 1; b.nhT = 0; R0.combo += 300; pop('¡SIN MANOS!', 'Suelta 🙌 antes de caer', '#ff4fa3'); Snd.fx && Snd.fx('publico', 0.25); G.vib && G.vib(15); }
      b.nhT += dt; R0.combo += 1600 * dt;
    } else if (b.noHands) { b.noHands = 0; if (b.nhT > 0.25) pop('SIN MANOS ' + G.fmt(b.nhT, 1) + ' s', '+' + Math.round(300 + 1600 * b.nhT), '#ff4fa3'); }
  }
  function bank() { if (R0.combo > 0) { const p = Math.round(R0.combo * R0.mult * PF('mTricks')); R0.score += p; if (p >= 500) pop('COMBO ' + p.toLocaleString('es-ES'), R0.mult > 1 ? 'x' + R0.mult : '', G.COL.ORANGE); } R0.combo = 0; R0.mult = 1; }

  // ---------- Actualizar ----------
  function sigue(r, dt) { // v2.0: tras la meta las motos siguen rodando mientras sale el resultado
    for (const b of [r.me, r.rival].concat(r.pack || [])) if (b && !b.crash) { b.x += b.vx * dt; b.vx *= Math.exp(-0.35 * dt); b.spin = (b.spin || 0) + b.vx * dt / 0.24; b.spinF = (b.spinF || 0) + b.vx * dt / 0.24; }
    if (!r.me.crash) { r.camX += r.me.vx * dt; G.Camara.paso(r, dt / Math.max(0.01, r.slow)); }
  }
  function efectos(r, dt0, dt) { const me = r.me; // v2.0: aparte, para que DOS EN UN MÓVIL lo use con cada jugador
    // efectos: humo del 2 tiempos, rueda patinando, chispas del corte
    for (const b of [me, r.rival].concat(r.pack || [])) {
      r.pdy = b && b.gy !== undefined ? b.gy : undefined;
      if (!b || b.crash) continue;
      const ex = b.x - 0.25 * Math.cos(b.a), ey = b.y + 0.32 + 0.25 * Math.sin(b.a);
      const hz = b.st && b.st.z && b.st.z.humo && G.RArte ? G.RArte.humo(b.st.z.humo) : null, hc = hz ? hz.col : b.st && isHex(b.st.humo) ? b.st.humo : undefined; // v0.68: humo de colores
      if (b.eng === false) continue;
      if (Math.random() < (b.thr ? 0.55 : 0.12) * b.sp.jet.smoke * Math.min(1, dt0 * 60)) part('humo2t', ex, ey, -0.8 - Math.random() + b.vx * 0.15, 0.2 + Math.random() * 0.3, 0.9 + Math.random() * 0.6, 2 + Math.random() * 2.5, hc, hz && hz.fo);
      if (r.wxk === 'lluvia' && !b.air && b.vx > 4 && Math.random() < 0.5) part('agua', b.x - 0.1, b.y + 0.05, -1 - Math.random() * 2, 0.6 + Math.random(), 0.4, 1 + Math.random());
      if (r.wxk === 'lluvia' && !b.air && b.vx > 9 && Math.random() < Math.min(0.6, b.vx / 40)) part('agua', b.x + b.sp.wb * Math.cos(b.a) - 0.1, b.y + 0.05, -0.5 - Math.random() * 1.5 + b.vx * 0.1, 0.8 + Math.random() * 1.2, 0.35, 1 + Math.random()); // v1.04: la delantera también levanta agua
      if (b.plate > 0 && !b.air) { const P = PLACA[b.key], mt = META()[b.key]; if (P && mt) { // v0.79: chispas de la matrícula contra el asfalto
        const rc = [mt.r[0], mt.r[1] + mt.r[2]], d = (rc[0] - P[2]) / PXM, hh = (rc[1] - P[3]) / PXM, ca = Math.cos(b.a), sa = Math.sin(b.a);
        const px = b.x - d * ca - hh * sa, py = Math.max(b.y, b.y - d * sa + hh * ca), n = 2 + Math.min(6, b.vx * 0.5) * Math.min(1, dt0 * 60);
        for (let i = 0; i < n; i++) part('chispa', px, py + 0.02, b.vx * (0.15 + Math.random() * 0.5) - 1 - Math.random() * 3, 0.6 + Math.random() * 2.6, 0.25 + Math.random() * 0.35, 1.5);
        if (Math.random() < 0.3) part('chispa', px, py + 0.02, b.vx * 0.9 + Math.random() * 2, 1.5 + Math.random() * 2, 0.3, 1.5); } }
      const dirt = r.scene === 'barro' || r.scene === 'canon' || (r.tr && r.tr.tierra); // v1.04: en tierra el derrape levanta polvo (o barro), no humo de goma
      if (b.slip > 0.2 && !b.air && Math.random() < 0.7) part(dirt ? (r.scene === 'barro' && Math.random() < 0.5 ? 'barro' : 'polvo') : 'goma', b.x - 0.1, b.y + 0.05, -1 - Math.random() * 2, 0.4 + Math.random(), 0.8 + Math.random() * 0.5, 5 + Math.random() * 6, dirt ? undefined : hc);
      // v0.68: petardeo: llamarada y estallido al soltar el gas con el motor arriba
      if (b === me && b.st && b.st.pet) {
        const fire = (n, v) => { for (let i = 0; i < n; i++) part('llama', ex - 0.05, ey, -2.5 - Math.random() * 2 + b.vx * 0.6, (Math.random() - 0.4) * 0.8, 0.12 + Math.random() * 0.12, 3 + Math.random() * 3); bang(v); };
        if (b.thrWas && !b.thr && b.rpm > 8000) fire(6, 0.55);
        else if (!b.thr && b.rpm > 6500 && Math.random() < dt0 * 4) fire(2, 0.3);
        b.thrWas = b.thr;
      }
    }
    r.pdy = undefined;
    const tope = G.nivel ? G.nivel(26, 70, 180) : 180; if (r.parts.length > tope) r.parts.splice(0, r.parts.length - tope); // v2.0: humo, polvo y chispas según la calidad
    for (let i = r.parts.length - 1; i >= 0; i--) { const p = r.parts[i]; p.life -= dt; if (p.life <= 0) { r.parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'chispa' || p.k === 'agua' || p.k === 'barro') { p.vy -= GRAV * dt; if (p.y < 0 && p.k !== 'agua') { p.y = 0; p.vy *= -0.3; } }
      else { p.vx *= Math.exp(-1.2 * dt); p.size += dt * (p.k === 'humo2t' ? 4 : 6); } }
  }
  function update(dt0) {
    const r = R0; if (!r) { G.mode = HUB(); return; } if (r.gr) G.Graba.paso(r, inp, dt0);
    if (r.vs) { const q = r.vs, a = q.t; q.t += dt0; if (a < 0.13 && q.t >= 0.13) { Snd.fx && Snd.fx('golpe', 0.5); G.vib && G.vib(25); } if (q.t >= G.Gente.DUR) { r.vs = null; inp.gas = inp.up = inp.down = inp.trick = 0; inp.ids = {}; } return; } // v2.0
    if (r.nc && r.nc.pide && !r.res) { G.Noche.quieto(r, dt0); return; } // v2.0: LA NOCHE, semáforo en rojo: se para todo, también la ZONA AZUL
    if (r.slowT > 0) { r.slowT -= dt0; if (r.slowT <= 0) r.slow = 1; }
    const dt = dt0 * r.slow; r.t += isDrag(r) && r.me.fin !== undefined && !r.res ? dt : dt0; // v2.0: pasada tu meta, la cámara lenta frena también el reloj: el tiempo del rival sale igual
    G.Impacto.paso(r, dt0); G.Zona.paso(r, dt0); G.Musica.paso(r);
    if (r.res && !r.rop && G.Ropero) { r.rop = 1; G.Ropero.fin(r); if (G.Temp) G.Temp.corre(r); }
    if (r.res || r.map) { silence(); if (r.res && isDrag(r) && r.t - (r.resAt || r.t) < 4) sigue(r, dt); return; }
    const me = r.me, C = r.course;
    if (r.mode === 'ciudad') { // v0.75: ruido de tráfico de fondo y, si llueve, algún trueno con relámpago
      ambOn('ciudad', r.wxk === 'lluvia' ? 0.16 : 0.22);
      if (r.wxk === 'lluvia') { if (!r.thT) r.thT = r.t + 6 + Math.random() * 14; if (r.t > r.thT) { r.thT = r.t + 18 + Math.random() * 25; r.flash = r.t; setTimeout(() => sfx('trueno', 0.7), 250 + Math.random() * 900); } }
    }
    // salida: semáforo (arrancón) o cuenta atrás corta
    if (r.phase === 'luces') {
      r.lightT += dt0;
      if (inp.gas && !inp.down && !arrSet().salida && r.lightT < (r.greenAt || 2.2) && r.lightT > 0.2 && !(r.rival && r.rival.foul)) { (r.pack ? finishBanda : r.mode === 'jefe' ? G.Jefes.nula : finishArr)(false, 'nula'); return; } // salió antes del verde (si el rival ya se adelantó, pierde él)
      if (inp.gas && inp.down) { burnStep(me, dt0); heatStep(me, dt0); } // v0.71: burnout en la línea (freno + gas)
      else { me.thr = 0; me.slip = 0; me.burnR = 0; drive(me.sp, me, dt0); heatStep(me, dt0); }
      const rv = r.rival;
      if (rv && rv.foulAt && !rv.foul && r.lightT >= rv.foulAt) { rv.foul = r.t; if (r.jf) pop('¡EL RUBIO YA HA SALIDO!', '', '#ffb347'); else pop('¡SALIDA NULA DE ' + RIVALES[r.opt.rival].n.toUpperCase() + '!', 'Se adelantó: solo tienes que llegar', G.COL.GREEN); Snd.beep && Snd.beep(300, 0.3); }
      if (rv && rv.foul) step(rv, C, { gas: 1 }, dt0, false); // v1.01: el que se adelanta sale (y pierde)
      else if (rv) drive(rv.sp, rv, dt0);
      if (r.pack) { for (const b of r.pack) { b.thr = r.lightT > 0.6 && Math.random() < 0.3 ? 1 : 0; drive(b.sp, b, dt0); } // la banda da gas en la línea
        if (!r.honked && r.lightT > 0.15) { r.honked = 1; sfx('bocinas', 0.55, 'claxon_a'); } }
      if (r.lightT >= (r.greenAt || 2.2)) { r.phase = 'go'; r.goAt = r.t; Snd.beep && Snd.beep(1200, 0.25); G.vib && G.vib(35); G.Camara.empuja(r, 0.1); if (rv && rv.foul) { rv.rt = rv.foul - r.t; if (r.jf) r.pops.length = 0; } }
      else if (Math.floor(r.lightT / 0.55) !== Math.floor((r.lightT - dt0) / 0.55) && r.lightT > 0.5) Snd.beep && Snd.beep(700, 0.12);
    }
    if (r.phase === 'go') {
      if (isDrag(r) && arrSet().salida && !me.crash && me.fin === undefined && r.t - r.goAt >= 0.4) inp.gas = 1; // v1.06: salida automática (reacción fija de 0,4 s y gas a fondo)
      if (isDrag(r) && me.react === undefined && inp.gas && !inp.down) { if (me.tyre > 0.5) pop('¡SALIDA CON LA RUEDA CALIENTE!', 'Más agarre', '#ffb347'); me.react = r.t - r.goAt; if (me.react < 0.2) { pop('¡SALIDA PERFECTA!', G.fmt(me.react, 3) + ' s', G.COL.GREEN); acierto('verde'); } me.w += ((me.sp.gears ? 0.9 : 0.4) + 1.3 * me.sp.lift) * PF('mLaunch'); } // al soltar el embrague se levanta un poco la rueda
      if (r.mode === 'salto') trickInput(me, dt);
      if (me.eng === false && !me.crash && inp.gas && !r.gasWas) kick(me); // v0.71: motor parado: GAS = patada
      const gasOn = (inp.gas || (isDrag(r) && r.t < (inp.hop || 0))) && me.eng !== false; // v2.0: al saltar el pulgar de GAS a ACOPLE no se corta el gas
      const sub = Math.ceil(dt / (1 / 120)), h = dt / sub, nov = isDrag(r) && arrSet().cambio && novato(data()); // v2.0: en tus 3 primeras carreras la ayuda también baja la rueda antes de caer
      const ay = isDrag(r) && arrSet().cambio, dr = isDrag(r); r.ayudaCambio = ay;
      for (let i = 0; i < sub; i++) {
        if (dr) { G.Manos.paso(r, me, h, { gas: gasOn, down: inp.down }); if (r.rival && !r.rival.fant) G.Manos.paso(r, r.rival, h, { gas: 1 }); if (r.pack) for (const b of r.pack) G.Manos.paso(r, b, h, { gas: 1 }); }
        if (dr) { if (me.vx > me.sp.vtop * 0.6) { me.raT = (me.raT || 0) + h; me.tuT = (me.tuT || 0) + (me.tuck ? h : 0); } }
        if (!r.jf || !r.jf.solo) step(me, C, { gas: gasOn, up: inp.up, down: inp.down || (nov && !me.air && me.wheelie + me.w * 0.25 > 0.6), auto: !isDrag(r) ? 1 : arrSet().cambio ? 2 : 0 }, h, true);
        if (r.rival && !r.rival.fant) { const rv = r.rival, tt = r.t - r.goAt; step(rv, C, { gas: tt > rv.rt && !(rv.cut && tt > rv.cut[0] && tt < rv.cut[1]) }, h, false); } // v1.01: cut = corta gas un momento (su error)
        if (r.pack) for (const b of r.pack) step(b, C, { gas: r.t - r.goAt > b.rt && !b.stall && !(b.gripT && r.t - r.goAt > b.gripT) && !(b.fin !== undefined && b.x > D4 + 25) }, h, false);
      }
      if (r.rival && r.rival.fant) G.Pique.mueve(r.rival, r.t - r.goAt, dt);
      if (r.mode === 'arr') arrLogic(dt);
      else if (r.mode === 'banda') bandaLogic(dt);
      else if (r.mode === 'jefe') { G.Jefes.paso(r, dt, inp); if (R0 !== r) return; }
      else if (r.mode === 'cab') cabLogic(dt);
      else if (r.mode === 'lec') { G.Leccion.paso(r, inp, dt0, pop); if (R0 !== r) return; }
      else if (r.mode === 'ciudad') cityLogic(dt);
      else if (r.mode === 'crono') cronoLogic(dt); // v1.09
      else saltoLogic(dt);
      if (r.pq && !r.res) G.Pique.graba(r);
      stoppieScore(r, me, dt); plateScore(r, me, dt);
      if (me.crash && me.crash.t > (r.nc ? r.nc.m.lev : 1.7) && !r.res) { if ((r.mode === 'arr' || r.mode === 'banda') && me.fin !== undefined) { /* v0.94: ya habías llegado */ } else if (r.jf && G.Jefes.caida(r)) { /* este jefe acaba si te caes */ } else if (r.mode === 'arr') finishArr(false, me.crash.why === 'gripada' ? 'gripada' : 'caida'); else if (r.mode === 'banda') finishBanda(false, me.crash.why === 'gripada' ? 'gripada' : 'caida'); else respawn(me); }
    }
    r.gasWas = inp.gas;
    efectos(r, dt0, dt);
    Snd.screech && Snd.screech(me.slip > 0.2 && !me.air && !me.crash ? me.slip * 0.6 : 0);
    // cámara
    // la moto va a la izquierda y se ve lo que viene (más cuanto más rápido); sin retraso: la cámara se mueve con la moto
    const vx = me.crash ? me.crash.vx : me.vx, lead = r.mode === 'ciudad' ? Math.min(2.4, vx * 0.13) : Math.min(1.6, vx * 0.09) /* en la ciudad se ve más por delante para esquivar */, tx = (me.crash ? me.crash.x - 0.6 : me.x) + 0.2 + lead - (r.jf && r.cop && r.cop.x > me.x - 9 ? 2.2 * Math.min(1, (r.cop.x - me.x + 9) / 4) : 0), by = me.crash ? me.crash.y : me.y;
    r.camX += vx * dt; r.camX += (tx - r.camX) * Math.min(1, dt0 * 3);
if (G.Camara.on) G.Camara.paso(r, dt0); else { const zt = Math.max(0.74, Math.min(1, 1 - (by - 1.4) * 0.07)); r.zoom += (zt - r.zoom) * Math.min(1, dt0 * [2.5, 1.4, 0.8][CAM]); }
    const ct = Math.max(0, by - 5); r.camY += (ct - r.camY) * Math.min(1, dt0 * 4);
    r.shake *= Math.exp(-dt0 * 7);
    // sonido
    engine('me', me.crash ? 1500 : me.rpm, me.thr, (!me.crash || me.crash.t < 0.3) && me.eng !== false, 1 + 0.08 * (me.sp.cil || 0), 0, me.sp.tipo === 'marchas' ? 'm' : 's', me.sp.cil || 0, me.sp.t4, me.id);
    windStep(me.crash ? 0 : Math.hypot(me.vx, me.vy || 0), me.air);
    loopFx('raspado', me.plate > 0 && !me.air ? 0.25 + Math.min(0.35, me.vx * 0.03) : me.crash && me.crash.slide ? 0.35 : 0, 0.8 + Math.min(0.5, Math.max(me.vx, me.crash ? me.crash.vx : 0) * 0.04)); // v0.79
    if (r.pack) { const near = r.pack.slice().sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x)); // v0.79: suenan las 2 más cercanas
      near.slice(0, 2).forEach((b, i) => { const dx = b.x - me.x; engine(i ? 'rv2' : 'rv', b.rpm, b.thr, b.eng !== false && (!b.crash || b.crash.t < 0.3), Math.max(0.1, (i ? 0.5 : 0.65) - Math.abs(dx) * 0.03), Math.max(-0.8, Math.min(0.8, dx * 0.05)), b.sp.tipo === 'marchas' ? 'm' : 's', b.sp.cil || 0, b.sp.t4, b.id); }); }
    if (r.rival) { const dx = r.rival.x - me.x; engine('rv', r.rival.rpm, r.rival.thr, r.rival.eng !== false && (!r.rival.crash || r.rival.crash.t < 0.3), Math.max(0.15, 0.75 - Math.abs(dx) * 0.03), Math.max(-0.8, Math.min(0.8, dx * 0.05)), r.rival.sp.tipo === 'marchas' ? 'm' : 's', r.rival.sp.cil || 0, r.rival.sp.t4, r.rival.id); }
  }
  function plateScore(r, me, dt) { // v0.79: «a matrícula»: metros con la placa sacando chispas
    if (me.plate > 0 && !me.crash) { me.plD = (me.plD || 0) + me.vx * dt;
      if (r.mode === 'cab') { r.cabNow += me.vx * dt; if (r.cs.run) r.cs.run.x2 = (r.cs.run.x2 || 0) + me.vx * dt; } // cuenta doble
      if (r.mode === 'salto') r.combo += me.vx * dt * 80;
      if (!me.plHint && me.plate > 0.25) { me.plHint = 1; pop('¡A MATRÍCULA!', r.mode === 'cab' ? 'Los metros cuentan doble' : 'Chispas por todo el asfalto', '#ffb347'); Snd.fx && Snd.fx('publico', 0.3); } }
    else if (me.plD && (me.plate <= 0 || me.crash)) {
      const m = me.plD; me.plD = 0; me.plHint = 0;
      if (r.nc || r.opt.pique) { if (m > 3 && !me.crash) { pop('¡MATRÍCULA ' + G.fmt(m, 1) + ' m!', '', '#ffb347'); acierto('caballo'); } } else if (m > 3 && !me.crash) { if (G.MotoGarage) G.MotoGarage.event('scrape', m); const money = r.mode === 'ciudad' && !r.nc ? G.Eco.calle(r, Math.min(90, Math.round(m * 5))) : 0; if (money) Save.earn(money); const d = data(); if (d && m > (d.best.placa || 0)) d.best.placa = Math.round(m * 10) / 10;
        pop('¡MATRÍCULA ' + G.fmt(m, 1) + ' m!', money ? '+' + G.money(money) : r.mode === 'salto' ? '+' + Math.round(m * 80) : 'Récord: ' + G.fmt((data().best.placa || 0), 1) + ' m', '#ffb347'); }
    }
  }
  function stoppieScore(r, me, dt) { // v0.71
    if (me.stop > 0.12 && !me.crash) { me.stopD = (me.stopD || 0) + me.vx * dt; if (r.mode === 'salto') r.combo += me.vx * dt * 60;
      if (!me.stopHint) { me.stopHint = 1; if (!r.opt.pique && !(G.save.tut || {}).moto_stoppie) { (G.save.tut = G.save.tut || {}).moto_stoppie = 1; pop('¡STOPPIE!', 'Rueda de atrás arriba: suelta ⬇ para bajarla', '#9fe8ff'); } } }
    else if (me.stop <= 0 && me.stopD) {
      const m = me.stopD; me.stopD = 0; me.stopHint = 0;
      if (m > 2 && !me.crash) { G.Metas && G.Metas.ev('m_stoppie'); if (r.job) pizzaHit(15, '¡LA PIZZA SE HA IDO AL FONDO!'); const money = r.mode === 'ciudad' && !r.nc ? G.Eco.calle(r, Math.min(60, Math.round(m * 4))) : 0; if (money) Save.earn(money);
        pop('¡STOPPIE!', G.fmt(m, 1) + ' m' + (money ? ' · +' + G.money(money) : r.mode === 'salto' ? ' · +' + Math.round(m * 60) : ''), '#9fe8ff'); Snd.fx && Snd.fx('publico', 0.25); }
    }
  }
  const FT60 = 18.288, HALF8 = 100.584; // v1.01: 60 pies y mitad del ⅛ (1/16 de milla)
  function arrLogic(dt) {
    const r = R0, me = r.me, rv = r.rival, D = 201.168, t = r.t - r.goAt;
    for (const b of [me, rv]) { if (b.t60 === undefined && b.x >= FT60) b.t60 = t; if (b.t100 === undefined && b.x >= HALF8) { b.t100 = t;
      if (b === me && HO.lv < 2) pop('PARCIAL ' + G.fmt(t, 2) + ' s', rv.t100 !== undefined ? '+' + G.fmt(t - rv.t100, 2) + ' s' : rv.foul ? '' : '−' + G.fmt(Math.max(0, (HALF8 - rv.x) / Math.max(1, rv.vx)), 2) + ' s', rv.t100 !== undefined ? '#ff8a9a' : G.COL.GREEN); } }
    if (me.sp.gears && me.fin === undefined && me.rpm >= LIMIT - 80 && !me.crash) me.limT = (me.limT || 0) + (dt || 0); // tiempo pegado al limitador
    if (me.eng === false && !me.crash && me.fin === undefined) { finishArr(false, 'gripada'); return; }
    if (rv.fin !== undefined && me.fin === undefined && r.t - r.goAt - rv.fin > (me.x < 5 ? 3 : 20)) { finishArr(false, 'lento'); return; } // no salió nunca (v1.01: si sí salió, se le deja llegar; 20 s si se para)
    for (const b of [me, rv]) if (b.fin === undefined && b.x >= D && !b.fant) { b.fin = r.t - r.goAt; b.vfin = b.vx; if (b === me) { me.finZ = G.Zona.activa(r); Snd.fx && Snd.fx('flash', 0.4); G.Clip && G.Clip.mark && G.Clip.mark('LA LLEGADA'); if (!rv.crash && Math.abs(rv.x - me.x) < 3.2) { r.slow = 0.3; r.slowT = 1; r.pie = G.clock + 3; } }
      if (me.fin !== undefined && rv.fin !== undefined && Math.abs(me.fin - rv.fin) < 0.09) acierto('foto'); }
    me.vmax = Math.max(me.vmax || 0, me.vx);
    if (me.fin !== undefined && (rv.fin !== undefined || r.t - r.goAt - me.fin > 3)) finishArr(!!rv.foul || rv.fin === undefined || me.fin < rv.fin, 'fin'); // v1.01: el que se adelanta pierde
  }
  // v2.0: ZONA AZUL: cruzar la meta dentro dobla el premio; si no, vale doble la parte que hiciste dentro
  const zx = (r, m) => (r.zx = G.Eco.extra(r, m, Math.round(m * (r.me.finZ ? 1 : G.Zona.parte(r))))), ECO = () => G.Eco.on;
  function finishArr(win, why) {
    if (!R0 || R0.res) return; if (R0.opt.pique) { G.Pique.fin(R0, { why }); return; } if (R0.jf) { G.Jefes.fin(R0, { win, why }); return; } // v0.94: nunca se acaba dos veces
    const r = R0, d = data(), rv = r.rival, i = r.opt.rival, ri = RIVALES[i];
    let money = 0, first = false;
    if (win) { first = i >= d.liga; money = first ? ri.premio : ECO() ? G.Eco.paga(r, 'arr' + i, r.t - r.goAt, 0.6 + 0.4 * Math.min(1, (i + 1) / Math.max(1, d.liga))) : Math.round(ri.premio * 0.3 / 10) * 10; if (first) d.liga = i + 1; money = Math.round(money * PF('mMoney')) ; money += zx(r, money); Save.earn(money); Snd.fx && Snd.fx('fanfarria', 0.6); }
    else if (ECO() && why === 'fin') { money = G.Eco.paga(r, 'arr' + i, r.t - r.goAt, 0.5); Save.earn(money); } // v2.0: correr hasta el final siempre deja algo
    // v1.01: récords (cuentan aunque pierdas: es tu tiempo): el mejor ⅛, el de esta moto y la mejor reacción
    const me = r.me, fin = why === 'fin' && me.fin; let rec = false, recM = false;
    if (fin) { rec = !d.best.arr || fin < d.best.arr; if (rec) d.best.arr = fin; const M = d.best.arrM = d.best.arrM || {}; recM = !M[d.cur] || fin < M[d.cur]; if (recM) M[d.cur] = fin;
      if (me.react !== undefined && (!d.best.rt || me.react < d.best.rt)) d.best.rt = me.react; }
    if (rec) G.vib && G.vib([30, 40, 30, 40, 70]); // v1.05: récord
    G.save.stats.races++; if (win) G.save.stats.wins++;
    if (G.Gente) G.Gente.apunta(ri.n, win); // v2.0: quien te ganó te pica la próxima vez
    Save.write();
    if (win && G.Metas) G.Metas.ev('m_win'); // v0.90
    r.res = { k: 'arr', aid: !!(arrSet().cambio || arrSet().salida), far: r.me.x >= 5, rec, recM, t60: me.t60, t100: me.t100, rv60: rv.t60, vfin: me.vfin || 0, sh: me.shq, lim: me.limT || 0, gears: !!me.sp.gears, rvFoul: !!rv.foul, pf: RIVALES[i].pf, bike: d.cur, win, why, money, first, me: r.me.fin, rv: rv.fin, react: r.me.react, vmax: r.me.vmax || 0, rname: ri.n };
    if (why !== 'nula') { xp({ win, pstart: r.me.react !== undefined && r.me.react < 0.2 }); cuenta(r.me); Save.write(); }
    silence();
  }
  function cuenta(me) { const d = data(); if (!novato(d) || !me.sp.gears) return; if (++d.arrN >= 3 && d.arrSet.cambio) { d.arrSet.cambio = 0; G.toast && G.toast(TR('Ya cambias tú: toca ▲ en la zona azul'), G.COL.GOLD); } }
  // v0.79: 4 contra 4
  function bandaOrder(r) { // los que llegaron, por tiempo; luego los demás, por distancia (los caídos al final)
    const all = [r.me].concat(r.pack), key = b => b.fin !== undefined ? b.fin : 1e3 + (b.crash ? 1e4 : 0) - b.x;
    return all.slice().sort((a, b) => key(a) - key(b));
  }
  function bandaLogic() {
    const r = R0, me = r.me, t = r.t - r.goAt;
    for (const b of r.pack) if (b.team === 0 && !b.told) { // v1.06: la estrategia salió mal
      if (b.stall && t > 0.5) { b.told = 1; pop('¡A ' + b.nm.toUpperCase() + ' SE LE CALA!', 'La salida relámpago no salió', '#ffb347'); }
      else if (b.gripT && t > b.gripT) { b.told = 1; pop('¡SE LE GRIPA A ' + b.nm.toUpperCase() + '!', 'Iba al límite', '#ffb347'); } }
    if (me.eng === false && !me.crash && me.fin === undefined) { finishBanda(false, 'gripada'); return; }
    for (const b of [me].concat(r.pack)) if (b.fin === undefined && b.x >= D4 && !b.crash) { b.fin = t; b.vfin = b.vx;
      if (b === me) { me.finZ = G.Zona.activa(r); Snd.fx && Snd.fx('flash', 0.4); if (r.pack.some(o => !o.crash && Math.abs(o.x - me.x) < 2.2)) { r.slow = 0.35; r.slowT = 0.8; r.pie = G.clock + 3; } } else if (me.fin === undefined && b.team === 0 && !r.mateIn) { r.mateIn = 1; pop('¡' + b.nm.toUpperCase() + ' EN META!', 'Tu peña suma', MYCOL); } }
    me.vmax = Math.max(me.vmax || 0, me.vx);
    // adelantamientos: aviso al pasar a uno de la banda
    const pos = bandaOrder(r).indexOf(me); if (r.lastPos !== undefined && pos < r.lastPos && t > 1.5 && me.fin === undefined) { pop((pos + 1) + 'º', pos === 0 ? '¡Vas primero!' : 'Adelantas', pos === 0 ? G.COL.GOLD : '#ffffff'); Snd.fx && Snd.fx('whoosh', 0.25); }
    r.lastPos = pos;
    const others = r.pack.filter(b => !b.crash && !b.stall && !(b.gripT && t > b.gripT && b.fin === undefined)), lastF = others.every(b => b.fin !== undefined) ? Math.max(...others.map(b => b.fin)) : undefined;
    if (me.fin !== undefined && (lastF !== undefined || t - me.fin > 4)) finishBanda(null, 'fin');
    else if (me.fin === undefined && lastF !== undefined && t - lastF > 3) finishBanda(me.x < 5 ? false : null, me.x < 5 ? 'lento' : 'fin'); // v0.94: sin salir no se gana
  }
  function finishBanda(win, why) {
    if (!R0 || R0.res) return; // v0.94
    const r = R0, d = data(), gi = r.opt.banda | 0, B = BANDAS[gi], order = bandaOrder(r), dnf = why !== 'fin';
    const pts = [0, 0], rows = [];
    order.filter(b => !(dnf && b === r.me)).forEach((b, i) => { pts[b.team] += P4(i); rows.push({ n: b.nm, team: b.team, me: b === r.me, p: P4(i) }); });
    if (dnf) rows.push({ n: 'Tú', team: 0, me: true, p: 0 });
    if (win === null) win = pts[0] > pts[1];
    if (why === 'nula') win = false; if (r.jf) { G.Jefes.fin(r, { win, why, pts }); return; }
    let money = 0, first = false;
    const place = rows.findIndex(o => o.me) + 1;
    const CP = r.opt.copa && copaOf(r.opt.copa), cs = CP && d.copa && d.copa.id === CP.id ? d.copa : null; let copa = null; // v1.06: carrera de copa
    if (win && !cs) { first = gi >= (d.banda | 0); money = first ? B.premio : ECO() ? G.Eco.paga(r, 'banda' + gi, r.t - r.goAt, 0.7) : Math.round(B.premio * 0.3 / 10) * 10; if (first) d.banda = gi + 1; Snd.fx && Snd.fx('fanfarria', 0.6); setTimeout(() => sfx('bocinas', 0.5, 'claxon_a'), 700); }
    if (cs) { cs.pts[0] += pts[0]; cs.pts[1] += pts[1]; cs.i++; copa = { n: CP.n, i: cs.i, pts: cs.pts.slice(), done: cs.i >= 3 };
      if (copa.done) { copa.win = cs.pts[0] > cs.pts[1]; d.copa = null; const C = d.copas = d.copas || {};
        if (copa.win) { copa.first = !C[CP.id]; C[CP.id] = (C[CP.id] | 0) + 1; money = copa.first ? CP.premio : ECO() ? G.Eco.min(1.6) : Math.round(CP.premio * 0.3 / 10) * 10; Snd.fx && Snd.fx('fanfarria', 0.7); G.vib && G.vib([40, 60, 40, 60, 90]); } } }
    if (!dnf && place === 1) money += 100; // ganar tú la carrera también paga
    if (!money && !dnf && ECO() && !copa) money = G.Eco.paga(r, 'banda' + gi, r.t - r.goAt, 0.4);
    money = Math.round(money * PF('mMoney')) ; if (!dnf) money += zx(r, money); if (money) Save.earn(money);
    G.save.stats.races++; if (win) G.save.stats.wins++;
    Save.write();
    if (win && G.Metas) G.Metas.ev('m_win'); // v0.90
    r.res = { k: 'banda', copa, est: estOf(), win, why, money, first, me: r.me.fin, react: r.me.react, vmax: r.me.vmax || 0, pts, rows, place, bn: B.n, bcol: B.col };
    if (why !== 'nula') { xp({ win, pos: dnf ? 0 : place, pstart: r.me.react !== undefined && r.me.react < 0.2 }); cuenta(r.me); Save.write(); }
    silence();
  }
  // ---------- v1.02: CABALLITOS 2.0 ----------
  // Cada caballito suma: metros (o segundos despacio) + control (aguja en la zona ★) + estabilidad + trucos + aterrizaje limpio,
  // por el multiplicador (sube hasta x3 si encadenas caballitos con algo distinto). Repetir el mismo truco vale cada vez menos.
  const CABV = {
    dist: { n: 'DISTANCIA', ico: '🔥', t: 'El caballito más largo en 60 s. Suman metros, control, trucos distintos y aterrizar limpio.', col: '#ff5a2a' },
    lento: { n: 'CONTROL LENTO', ico: '⏱', t: 'Aguanta la rueda arriba muy despacio: solo cuenta por debajo de 20 km/h.', col: '#4fd2ff' },
    prec: { n: 'PRECISIÓN', ico: '🎯', t: 'Levanta la rueda en la zona verde y bájala en la naranja.', col: '#7dff9a' },
    superv: { n: 'SUPERVIVENCIA', ico: '❤', t: 'Un solo caballito: aguanta todo lo que puedas. Cada vez hay más baches. Si la rueda baja, se acaba.', col: '#ffb347', mini: 1 }, // v1.06
    libre: { n: 'ESTILO LIBRE', ico: '∞', t: 'Sin tiempo ni premio: practica trucos y posturas. Sal con ‹ cuando quieras.', col: '#c9a0ff', mini: 1 }, // v1.06
  };
  // lo bien que ha salido el caballito, 0..1,3 (1 = una partida normal)
  const calCab = (r, v, S) => Math.min(v === 'superv' ? 0.95 : 1, v === 'dist' ? 0.35 + (r.cabTot + r.cabBest * 0.5) / 900 : v === 'superv' ? (r.cabBest > 5 ? 0.45 + r.cabBest / 700 : 0.1) : v === 'prec' ? 0.3 + 0.8 * ((S.up || 0) + (S.dn || 0)) / Math.max(4, (S.gi || 0) * 2) : v === 'lento' ? 0.35 + (S.slow || 0) / 40 : 0);
  const CABK = v => ({ dist: 'cabP', lento: 'cabL', prec: 'cabPz', superv: 'cabSvP' })[v] || 'cabP'; // récord de puntos de cada modo
  const SLOW = 5.6, OPT = [0.35, 0.93], ZN = 6; // 20 km/h; zona ★ (20°-53°); largo de las zonas de precisión (m)
  const TRK = { 'ALTO': 200, 'LENTO': 200, 'UNA MANO': 250, 'DE PIE': 300, 'CAMBIO DE POSTURA': 200, 'MATRÍCULA': 150 };
  const cabLim = b => { const PL = PLACA[b.key], l = 1.35 + 0.08 * b.sp.lift; return PL ? Math.min(l, PL[4], 1.29 + 0.08 * b.sp.lift) : l; };
  function gates() { const g = []; let x = 40; while (x < 2300) { const a = x, b = a + ZN + 16 + Math.random() * 22; g.push({ a, b }); x = b + ZN + 22 + Math.random() * 14; } return g; }
  function cabLogic(dt) {
    const r = R0, me = r.me, S = r.cs, v = r.cv;
    if (!me.cold && v !== 'libre' && !r.svOn) r.timeLeft -= dt; // v1.06: en supervivencia el reloj (30 s para empezar) se para al levantar la rueda
    const on = !me.crash && !me.air && me.wheelie > 0.1;
    if (inp.trick && !r.trWas && on) { me.post = ((me.post || 0) + 1) % 3; if (S.run) S.run.chg++; Snd.click && Snd.click(); G.vib && G.vib(8); } // tocar 🙌: cambia de postura
    r.trWas = inp.trick;
    if (v === 'dist' || v === 'superv') viento(r, me, on, dt);
    if (me.wheelie <= 0.02 || me.crash) me.post = 0;
    if (on) { r.cabNow += me.vx * dt; r.offT = 0; if (v === 'superv' && r.cabNow > 3) r.svOn = 1;
      if (v === 'dist' || v === 'superv') for (const m of [25, 50, 100, 200, 300, 500, 1000]) if (r.cabNow >= m && r.cabNow - me.vx * dt < m) { pop(m + ' METROS', '', G.COL.GOLD); Snd.fx && Snd.fx('publico', 0.25 + Math.min(0.4, m / 500)); }
      if (!S.run) { S.run = { d: 0, t: 0, opt: 0, n: 0, s1: 0, s2: 0, slow: 0, high: 0, one: 0, pie: 0, chg: 0, pl: 0, t0: r.t };
        const g = r.gates && r.gates[S.gi]; if (g && me.x >= g.a && me.x <= g.a + ZN) { S.gUp = S.gi; S.up++; S.pts += 150; pop('¡ARRIBA EN LA ZONA!', '+150', '#7dff9a'); Snd.fx && Snd.fx('publico', 0.2); } }
      const R = S.run, a = me.wheelie; R.d += me.vx * dt; R.t += dt; R.n++; R.s1 += a; R.s2 += a * a;
      if (a >= OPT[0] && a <= OPT[1]) R.opt += dt; if (a > 0.75) R.high += dt;
      if (me.vx < SLOW) R.slow += dt; else if (v === 'lento' && !R.warn) { R.warn = 1; pop('¡MÁS DESPACIO!', 'Solo cuenta por debajo de 20 km/h', '#ffb347'); }
      if (me.post === 1) R.one += dt; else if (me.post === 2) R.pie += dt;
      if (me.plate > 0) R.pl += me.vx * dt;
    } else if (r.cabNow > 0 || S.run) { r.offT = (r.offT || 0) + dt; if (r.offT > 0.2 || me.crash) { if (r.cabNow > r.cabBest) r.cabBest = r.cabNow; if (r.cabNow > 2) G.Metas && G.Metas.ev('m_cab', Math.round(r.cabNow)); r.cabNow = 0; endRun(r, me); if (r.svOn) { r.timeLeft = 0; r.svOn = 0; } } } // v1.06: supervivencia: se acaba al bajar la rueda
    if (r.gates) { const g = r.gates[S.gi]; if (g && me.x > g.b + ZN + 1 && !S.run) { if (S.gUp === S.gi) pop('SIN BAJAR EN LA ZONA', '', '#ffb347'); S.gi++; S.gUp = -1; } }
    if (r.timeLeft <= 0) {
      if (r.cabNow > r.cabBest) r.cabBest = r.cabNow; if (r.cabNow > 2) G.Metas && G.Metas.ev('m_cab', Math.round(r.cabNow)); r.cabNow = 0;
      me.landW = 0; endRun(r, me); // el que estaba en marcha cuenta (se acaba el tiempo, no te caes)
      if (r.opt.pique) { G.Pique.fin(r, {}); return; }
      const d = data(), b = d.best, rec = v === 'superv' ? r.cabBest > (b.cabSv || 0) && r.cabBest > 2 : v === 'dist' && !r.opt.elim && r.cabBest > (b.cab || 0), K = CABK(v), recP = S.pts > (b[K] || 0) && S.pts > 0;
      if (v === 'superv' && rec) b.cabSv = Math.round(r.cabBest * 10) / 10;
      let money = ECO() ? (r.opt.elim ? 0 : Math.round(G.Eco.paga(r, 'cab' + v, r.t, calCab(r, v, S)) * PF('mMoney'))) : Math.round((v === 'dist' ? Math.min(1500, Math.round(r.cabTot + r.cabBest)) : v === 'superv' ? Math.min(1500, Math.round(r.cabBest * 2)) : Math.min(1500, Math.round(S.pts / 5))) * PF('mMoney')); // v0.94: antes hasta 2.500 €/min (el arrancón quedaba sin sentido)
      if (rec && v !== 'superv') b.cab = Math.round(r.cabBest * 10) / 10; b.tot = (b.tot || 0) + r.cabTot;
      if (recP) b[K] = S.pts; if (S.bestS > (b.cabS || 0)) b.cabS = Math.round(S.bestS * 10) / 10; if (S.bestC > (b.cabC || 0)) b.cabC = S.bestC;
      const M = b.cabM = b.cabM || {}, recM = v === 'dist' && r.cabBest > (M[d.cur] || 0); if (recM && r.cabBest > 0) M[d.cur] = Math.round(r.cabBest * 10) / 10;
      if (!r.opt.elim) { money += zx(r, money); Save.earn(money); } Save.write(); if (rec || recP) Snd.fx && Snd.fx('fanfarria', 0.5);
      r.res = { k: 'cab', v, best: r.cabBest, tot: r.cabTot, money, rec, recP, pts: S.pts, bestS: S.bestS, bestC: S.bestC, clean: S.clean, runs: S.runs, slow: S.slow, up: S.up, dn: S.dn, gates: S.gi, recM: recM && !rec && r.cabBest > 2 };
      if (r.opt.elim) { r.res.money = 0; r.res.elim = elimRound(r.cabBest); } // v1.09: ronda de la eliminación
      if (r.cabTot > 5) xp({ win: rec || recP || !!(r.res.elim && r.res.elim.win) });
    }
  }
  // v2.0: RÁFAGAS. Antes, en Distancia y Supervivencia te tiraba el primer badén hicieras lo que hicieras. Ahora empuja el viento: avisa
  // 0,9 s antes hacia dónde va a tirar de la rueda y cada vez sopla más. Dura lo que tú aguantes.
  function viento(r, me, on, dt) {
    const V = r.vi || (r.vi = { t: 0, n: 0, sig: RG.rafaga(r.cv, 0, G.Graba.rafaga(r, 0)).espera, dir: 0, k: 0 });
    if (!on) { V.dir = 0; if (!S0run(r)) { V.t = 0; V.n = 0; V.sig = RG.rafaga(r.cv, 0, G.Graba.rafaga(r, 0)).espera; } return; }
    V.t += dt;
    if (!V.dir && V.t >= V.sig - RG.AVISO) { const q = RG.rafaga(r.cv, V.n, G.Graba.rafaga(r, V.n)); V.dir = q.dir; V.k = q.k; Snd.fx && Snd.fx('whoosh', 0.2); }
    if (V.dir && V.t >= V.sig) { me.w += V.dir * V.k; shake(1 + V.k); Snd.fx && Snd.fx('whoosh', 0.35 + V.k * 0.2); G.vib && G.vib(14); V.n++; V.dir = 0; V.t = 0; V.sig = RG.rafaga(r.cv, V.n, G.Graba.rafaga(r, V.n)).espera;
      for (let i = 0; i < 10; i++) part('polvo', me.x - 1 + Math.random() * 3, me.y + 0.3 + Math.random() * 1.6, -5 - Math.random() * 4, (Math.random() - 0.5) * 0.6, 0.5, 2 + Math.random() * 3); }
  }
  const S0run = r => !!(r.cs && r.cs.run);
  function endRun(r, me) { // se acaba un caballito: se puntúa
    const S = r.cs, R = S.run; S.run = null; if (!R) return;
    if (!me.crash) r.cabTot += R.d + (R.x2 || 0); // v2.0: solo cuentan (y pagan) los metros del caballito que acaba sin caída
    if (me.crash) { if (R.d > 3) pop('TE CAES', 'Pierdes este caballito y el combo', G.COL.RED); S.mult = 1; S.lastTags = []; S.gUp = -1; return; }
    if (R.d < 3) return;
    if (r.cv === 'prec' && S.gUp !== S.gi) { me.landW = 0; S.mult = 1; S.lastTags = []; pop('FUERA DE LA ZONA', 'Levanta en la verde y baja en la naranja', '#ffb347'); return; } // v2.0: sin pisar las zonas no hay puntos
    const v = r.cv, m1 = R.s1 / R.n, sd = Math.sqrt(Math.max(0, R.s2 / R.n - m1 * m1)), tags = [];
    if (R.high >= 1) tags.push('ALTO'); if (R.slow >= 1.5 && v !== 'lento') tags.push('LENTO'); if (R.one >= 1) tags.push('UNA MANO'); if (R.pie >= 1) tags.push('DE PIE');
    if (R.chg >= 2) tags.push('CAMBIO DE POSTURA'); if (R.pl >= 3) tags.push('MATRÍCULA');
    // v1.12: CONTROL LENTO: solo cuenta lo hecho por debajo de 20 km/h. Antes la base sí, pero las bonificaciones (ángulo, estabilidad,
    // posturas y aterrizaje) se sumaban también a toda velocidad: un caballito a 46 km/h daba ~700 puntos. Ahora van en proporción.
    const kSlow = v === 'lento' ? Math.min(1, R.slow / Math.max(R.t, 1e-6)) : 1;
    if (v === 'lento' && kSlow < 0.05) { me.landW = 0; S.mult = 1; S.lastTags = []; S.lastEnd = r.t; pop(TR('DEMASIADO RÁPIDO') + ': 0', 'Solo cuenta por debajo de 20 km/h', '#ffb347'); return; }
    const clean = (me.landW || 0) > -1.0; me.landW = 0; if (clean) { S.clean++; if (G.MotoGarage && !r.opt.pique && me.wheelie <= .1 && !me.air) G.MotoGarage.event('wheelie', R.d); }
    const base = v === 'lento' ? Math.round(R.slow * 60) : v === 'prec' ? 0 : Math.round(R.d * 10);
    const control = Math.round(R.opt * 40), stab = R.t >= 2 ? Math.round(R.t * 25 * Math.max(0, 1 - sd / 0.12)) : 0;
    let trick = 0; for (const t of tags) { const used = S.recent.filter(x => x.includes(t)).length; trick += Math.round((TRK[t] + (t === 'MATRÍCULA' ? R.pl * 15 : 0)) * Math.pow(0.6, used)); } // repetir vale menos
    const fresh = tags.some(t => !S.lastTags.includes(t)), near = R.t0 - S.lastEnd <= 3;
    S.mult = !near ? 1 : fresh ? Math.min(3, S.mult + 0.5) : S.mult; // encadenar con algo distinto sube el combo
    const enZ = v !== 'prec' || (me.x >= r.gates[S.gi].b && me.x <= r.gates[S.gi].b + ZN) ? 1 : 0; // v2.0: en Precisión el estilo solo cuenta si además bajas en la zona
    const pts = Math.round((base + enZ * (control + stab + trick + (clean ? 100 : 0)) * kSlow) * S.mult);
    S.pts += pts; S.runs++; S.recent.push(tags); if (S.recent.length > 3) S.recent.shift(); S.lastTags = tags; S.lastEnd = r.t;
    S.bestC = Math.max(S.bestC, S.mult); S.bestS = Math.max(S.bestS, R.t); S.slow = Math.max(S.slow, R.slow);
    pop('+' + pts.toLocaleString('es-ES') + (S.mult > 1 ? ' x' + G.fmt(S.mult, 1) : ''), [TR(clean ? 'Limpio' : 'Aterrizaje duro')].concat(tags.map(t => TR(t))).join(' · '), clean ? G.COL.GOLD : '#ffffff');
    if (r.gates && S.gUp === S.gi) { const g = r.gates[S.gi]; // precisión: ¿bajó en la zona naranja?
      if (me.x >= g.b && me.x <= g.b + ZN) { S.dn++; S.pts += 350; pop('¡ABAJO EN LA ZONA!', '+350', '#ffb347'); Snd.fx && Snd.fx('publico', 0.3); } else pop(me.x < g.b ? 'BAJASTE ANTES' : 'TE PASASTE', '', '#ff8a9a');
      S.gUp = -1; S.gi++; }
  }
  function wheelGauge(c, me) { // v1.02: zona segura (fina), ★ óptima (gruesa), cuidado y riesgo (rayas y «!»); la aguja es el ángulo real y el triángulo, hacia dónde va
    const cx = 320, cy = 302, rr = 36, lim = cabLim(me), A = v => Math.PI + Math.PI * Math.min(1, Math.max(0, v / lim)), a = me.wheelie;
    const seg = (a0, a1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(cx, cy, rr, A(a0), A(a1)); c.stroke(); };
    c.save(); c.lineCap = 'butt';
    seg(0, lim, 'rgba(0,0,0,.5)', 12);
    seg(0.08, OPT[0], 'rgba(205,215,225,.5)', 4);
    seg(OPT[0], OPT[1], 'rgba(109,255,168,.85)', 10);
    seg(OPT[1], lim - 0.13, 'rgba(255,210,80,.7)', 5);
    for (let k = 0; k < 4; k++) seg(lim - 0.13 + k * 0.033, lim - 0.13 + k * 0.033 + 0.018, 'rgba(255,90,110,.95)', 12);
    const inOpt = a >= OPT[0] && a <= OPT[1], risk = a > lim - 0.13, am = A((OPT[0] + OPT[1]) / 2), ar = A(lim - 0.065);
    G.text('★', cx + Math.cos(am) * (rr + 14), cy + Math.sin(am) * (rr + 14) + 4, inOpt ? 13 : 10, inOpt ? G.COL.GOLD : 'rgba(255,255,255,.55)', 'center', 900);
    G.text('!', cx + Math.cos(ar) * (rr + 14), cy + Math.sin(ar) * (rr + 14) + 4, risk ? 15 : 11, '#ff5a6e', 'center', 900);
    const na = A(a); c.lineCap = 'round'; c.strokeStyle = risk ? '#ff5a6e' : '#ffffff'; c.lineWidth = risk ? 4 : 3;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (rr + 7), cy + Math.sin(na) * (rr + 7)); c.stroke();
    if (Math.abs(me.w) > 0.25) { const dr = Math.sign(me.w), ta = na + dr * 0.2, tr = rr + 10; c.fillStyle = c.strokeStyle; c.beginPath(); // hacia dónde va la rueda
      c.moveTo(cx + Math.cos(ta) * tr, cy + Math.sin(ta) * tr); c.lineTo(cx + Math.cos(na) * (tr - 5), cy + Math.sin(na) * (tr - 5)); c.lineTo(cx + Math.cos(na) * (tr + 5), cy + Math.sin(na) * (tr + 5)); c.closePath(); c.fill(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, 3.5, 0, 7); c.fill();
    if (HO.lv < 2) G.text(Math.round(a * 180 / Math.PI) + '°', cx, cy + 15, 11, '#ffffff', 'center', 900);
    const V = R0.vi; if (V && V.dir) { const f = Math.min(1, Math.max(0, 1 - (V.sig - V.t) / RG.AVISO)), n = V.k > 1.3 ? 3 : V.k > 0.8 ? 2 : 1, sx = cx + V.dir * 62, col = V.dir > 0 ? '#ff8a5a' : '#7fd0ff'; // v2.0: hacia dónde va a tirar la ráfaga y cuánto
      G.outlined(V.dir > 0 ? 'SUBE' : 'BAJA', sx, cy - 42, 13, col, 'center', 4);
      c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = 'round'; for (let i = 0; i < n; i++) { const yy = cy - 12 - (V.dir > 0 ? i : -i) * 9 - (V.dir > 0 ? 0 : 14); c.globalAlpha = 0.35 + 0.65 * f; c.beginPath(); c.moveTo(sx - 9, yy + V.dir * 5); c.lineTo(sx, yy - V.dir * 4); c.lineTo(sx + 9, yy + V.dir * 5); c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(sx - 18, cy + 4, 36, 4); c.fillStyle = col; c.fillRect(sx - 18, cy + 4, 36 * f, 4); }
    c.restore();
  }
  function cabWorld(c, r, x0, x1) { // v1.02: zonas de precisión pintadas en el suelo (flechas, no solo color) y su cartel
    if (!r.gates) return;
    r.gates.forEach((g, i) => { for (const [z, up] of [[g.a, 1], [g.b, 0]]) { if (z + ZN < x0 || z > x1) continue;
      const a = X(z), w = ZN * PPM, y0 = Y(0), col = up ? '#7dff9a' : '#ffb347', done = i < r.cs.gi;
      c.save(); c.globalAlpha = done ? 0.35 : 1; c.fillStyle = up ? 'rgba(109,255,168,.22)' : 'rgba(255,170,60,.22)'; c.fillRect(a, y0 - 2, w, 14);
      c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(a, y0 - 2, w, 14); c.beginPath();
      for (let k = a + 10; k < a + w - 6; k += 18) { if (up) { c.moveTo(k - 5, y0 + 9); c.lineTo(k, y0 + 1); c.lineTo(k + 5, y0 + 9); } else { c.moveTo(k - 5, y0 + 1); c.lineTo(k, y0 + 9); c.lineTo(k + 5, y0 + 1); } }
      c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(a + w / 2 - 1, y0 - 44, 2, 42);
      c.fillStyle = 'rgba(5,9,14,.85)'; G.rr(a + w / 2 - 38, y0 - 62, 76, 20, 5); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
      G.text(up ? '⤴ LEVANTA' : '⬇ BAJA', a + w / 2, y0 - 48, 10, col, 'center', 900); c.restore(); } });
  }
  // ---------- v1.09 · CONTRARRELOJ: recorridos cerrados, parciales, tu fantasma y medallas ----------
  // El tiempo empieza al cruzar la línea (x = 1 m) y acaba en la meta. Si te caes vuelves al último tramo y el reloj sigue.
  // El fantasma es tu mejor vuelta: 15 posiciones por segundo, guardado solo en este aparato (localStorage), no en la nube.
  const CRONO = [
    { id: 'cr_barrio', n: 'Vuelta al barrio', scene: 'ciudad', med: [30, 26.5, 24.5], piezas: [['llano', 40], ['badenes', 3], ['llano', 55], ['olas', 2], ['llano', 45], ['rampa', 3, 0.7], ['llano', 60], ['badenes', 2], ['llano', 50], ['meta']] },
    { id: 'cr_canal', n: 'Ruta del canal', scene: 'canal', med: [42, 37, 33.5], piezas: [['llano', 50], ['olas', 4], ['llano', 40], ['mesa', 4, 1, 6, 5], ['llano', 55], ['badenes', 4], ['llano', 40], ['escalon', 3, 0.8, 8], ['llano', 70], ['olas', 3], ['llano', 45], ['meta']] },
    { id: 'cr_sierra', n: 'Subida a la sierra', scene: 'sierra', med: [54, 47, 41], piezas: [['llano', 45], ['rampa', 4, 1.2], ['llano', 40], ['olas', 5], ['llano', 35], ['mesa', 5, 1.4, 8, 6], ['llano', 45], ['foso', 4, 1.3, 4, 5], ['llano', 50], ['badenes', 5], ['llano', 45], ['escalon', 3, 1, 10], ['llano', 60], ['meta']] },
  ];
  CRONO.forEach((T, i) => { if (i) T.prevN = CRONO[i - 1].n; });
  const RG = root.Reglas, cronoL = (T, id) => RG.tiempos(T.id, licOf(id || data().cur)); // v2.0: tiempos de medalla según la clase de tu moto
  const GKEY = id => 'rr.gh.' + id;
  function ghostLoad(id) { try { const g = JSON.parse(localStorage.getItem(GKEY(id)) || 'null'); if (g && g.v === 1 && Array.isArray(g.f) && g.f.length >= 8 && META()[g.key]) return g; } catch (e) { /* sin fantasma */ } return null; }
  function ghostSave(id, f) { try { const d = data(), own = d.own[d.cur] || {}; localStorage.setItem(GKEY(id), JSON.stringify({ v: 1, key: R0.me.key, st: own.st || null, f: f.slice(0, 4 * 15 * 300) })); } catch (e) { /* sin sitio */ } }
  const cronoT = (r) => r.cr && r.cr.t0 !== null ? (r.res && r.res.k === 'crono' ? r.res.t : r.t - r.cr.t0) : 0;
  function cronoLogic(dt) {
    const r = R0, me = r.me, T = CRONO[r.opt.tr | 0] || CRONO[0], C = r.course, d = data();
    const cr = r.cr || (r.cr = { t0: null, sp: [], si: 0, gh: [], acc: 0, best: !r.opt.pique && (d.best.crono || {})[T.id] || null, ghost: r.jf || r.opt.pique && !r.opt.rival ? null : r.opt.rival ? r.opt.rival.ghost : ghostLoad(T.id), marks: [C.fin / 3, C.fin * 2 / 3], g: RG.grupos(C), L: cronoL(T, me.id) });
    if (cr.t0 === null) { if (me.x < 1) return; cr.t0 = r.t; Snd.beep && Snd.beep(1200, 0.15); }
    const t = r.t - cr.t0;
    for (const g of cr.g) if (g.ok === undefined && g.k === 'rueda' && me.x + me.sp.wb >= g.x0) { if (!me.crash) limpia(g, me.air || me.wheelie > RG.RUEDA); }
      else if (g.ok === undefined && me.x > g.x1 + 14 && !me.air && !me.crash) limpia(g, false); // pasó sin saltar
    cr.acc += dt; if (cr.acc >= 1 / 15 || !cr.gh.length) { cr.acc = 0; const k = me.crash, x = k ? k.x : me.x, y = k ? k.y : me.y, a = k ? k.a : me.a;
      const want = Math.floor(t * 15); while (cr.gh.length / 4 <= want) cr.gh.push(Math.round(x * 100), Math.round(y * 100), Math.round(a * 100), k ? 1 : 0); }
    if (cr.si < cr.marks.length && me.x >= cr.marks[cr.si]) { // parcial
      cr.sp.push(t); const b = cr.best && cr.best.sp[cr.si], dlt = b ? t - b : null;
      pop(TR('PARCIAL') + ' ' + (cr.si + 1) + ' · ' + G.fmt(t, 2) + ' s', dlt === null ? '' : (dlt <= 0 ? '−' : '+') + G.fmt(Math.abs(dlt), 2) + ' s', dlt === null ? '#ffffff' : dlt <= 0 ? G.COL.GREEN : G.COL.RED); cr.si++; }
    if (me.x >= C.fin && !me.crash) {
      if (r.jf) { G.Jefes.fin(r, { t, why: 'fin' }); return; } if (r.opt.pique) { G.Pique.fin(r, { t }); return; } const prev = cr.best, rec = !prev || t < prev.t, ok = cr.g.filter(g => g.ok).length, mm = RG.medalla(t, ok, cr.g.length, cr.L), med = Math.min(3, mm), pl = mm === 4 ? 1 : 0, pm = prev ? prev.med | 0 : 0, ppl = prev && prev.pl ? 1 : 0, MEDP = ECO() ? G.Eco.PRE.med : [0, 300, 700, 1500];
      let money = ECO() ? G.Eco.paga(r, 'crono' + T.id, Math.min(t, cr.L[0] * 1.3), [0.6, 0.8, 0.95, 1.05][med]) : Math.min(400, 120 + med * 60); for (let m = pm + 1; m <= med; m++) money += MEDP[m]; if (pl && !ppl) money += ECO() ? 1500 : 3000;
      money = Math.round(money * PF('mMoney'));
      const B = d.best.crono = d.best.crono || {}; B[T.id] = { t: rec ? Math.round(t * 1000) / 1000 : prev.t, sp: rec ? cr.sp.map(v => Math.round(v * 1000) / 1000) : prev.sp, med: Math.max(pm, med) }; if (pl || ppl) B[T.id].pl = 1; /* v2.0: el platino va aparte: la app antigua no lo conoce y no lo borra */
      while (cr.gh.length / 4 <= Math.floor(t * 15) + 1) cr.gh.push(Math.round(me.x * 100), Math.round(me.y * 100), Math.round(me.a * 100), 0); if (rec) ghostSave(T.id, cr.gh);
      money += zx(r, money); Save.earn(money); Save.write(); if (med > pm || rec || pl > ppl) Snd.fx && Snd.fx('fanfarria', 0.6);
      G.Clip && G.Clip.mark && G.Clip.mark('LA LLEGADA');
      const rv = r.opt.rival ? { name: r.opt.rival.name, t: r.opt.rival.ms / 1000 } : null; // v1.10: contra el fantasma de otro jugador
      r.res = { k: 'crono', tr: r.opt.tr | 0, t, prev: prev && prev.t, rec, med, pl, ok, n: cr.g.length, L: cr.L, newMed: med > pm || pl > ppl, money, first: !prev, ghost: !!cr.ghost, rv, win: rv ? t < rv.t : undefined };
      xp({ win: rec || med > pm || !!(rv && t < rv.t) });
      if (!rec && G.Pena) G.Pena.vuelta(T, t, cr.gh); if (rec) cronoUpload(T, t, cr.gh); // v1.10: tu mejor vuelta a la clasificación (si tienes cuenta)
    }
  }
  function limpia(g, ok) { g.ok = ok; const cr = R0.cr, n = cr.g.filter(q => q.ok).length; // v2.0: obstáculo pasado limpio (o no)
    if (!ok) G.Zona.fallo(R0); else acierto('limpio'); if (R0.jf) { G.Jefes.limpio(R0, ok); return; }
    if (ok) { pop('¡LIMPIO!', n + ' / ' + cr.g.length, '#4fd2ff'); Snd.fx && Snd.fx('publico', 0.18); } else if (R0.opt.pique && R0.opt.pique.sem) pop('+1 SEGUNDO', g.k === 'rueda' ? '⤴ justo antes del badén' : 'Endereza en el aire con ⤴ ⬇', '#ffb347'); else if (HO.lv < 2) pop(g.k === 'rueda' ? 'RUEDA ABAJO' : 'CAÍSTE TORCIDO', g.k === 'rueda' ? '⤴ justo antes del badén' : 'Endereza en el aire con ⤴ ⬇', '#ffb347'); }
  // ---------- v1.10 · P3: clasificación del contrarreloj y fantasmas de otros jugadores (servidor propio, api.legendcourt.com) ----------
  const idOfKey = k => IDS.find(id => MOTOS[id].imgs.includes(k)) || null;
  function cronoUpload(T, t, f, quiet) {
    if (!G.Net || !G.Net.signed()) return Promise.resolve(null);
    const d = data(), own = d.own[d.cur] || {}, key = R0 && R0.me ? R0.me.key : keyOf(d.cur, own.col | 0); SUB[T.id] = Math.min(SUB[T.id] || 1e9, t);
    return G.Net.api('/rr/mtime', { track: T.id, t, ghost: { key, st: own.st || {}, f } }).then(r => {
      const av = r && r.best && !quiet; if (av) G.toast('🌍 ' + TR('Clasificación') + ': ' + TR('Puesto') + ' ' + r.rank, G.COL.GREEN); if (r && r.pen && G.Pena) G.Pena.sumada(r.pen, av ? 2400 : 0); TOP[T.id] = null; return r; },
      e => { if (!quiet) G.toast(e.status === 409 ? TR('Elige tu apodo en ONLINE para salir en la clasificación') : e.message, G.COL.MUTED); return null; });
  }
  const TOP = {}, SUB = {}; // clasificación cargada de cada recorrido, y lo mejor que ya ha subido esta visita
  // v2.0: una vuelta que no es tu récord, para la peña. Si el récord aún no está en el servidor (lo hiciste sin cuenta), va delante: que no salga publicada una peor
  function subeCallada(T, t, f) { const b = (data().best.crono || {})[T.id], g = ghostLoad(T.id), L = b && g && b.t < t && !(SUB[T.id] <= b.t) ? cronoUpload(T, b.t, g.f, true) : Promise.resolve(); return L.then(() => cronoUpload(T, t, f, true)); }
  function topLoad(id, force) {
    const L = TOP[id]; if (L && (L.busy || (!force && Date.now() - L.at < 60e3))) return;
    TOP[id] = { busy: true, at: Date.now(), d: L && L.d, err: '' };
    G.Net.api('/rr/mtop?track=' + id).then(d => { TOP[id] = { busy: false, at: Date.now(), d, err: '' }; }, e => { TOP[id] = { busy: false, at: Date.now(), d: null, err: e.message }; });
  }
  function raceGhost(i, row) {
    const T = CRONO[i]; if (ui.ghBusy) return; ui.ghBusy = 1;
    G.Net.api('/rr/mghost?track=' + T.id + '&id=' + row.id).then(g => {
      ui.ghBusy = 0; const gh = g && g.ghost;
      if (!gh || !Array.isArray(gh.f) || gh.f.length < 40 || gh.f.length % 4 || !gh.f.every(Number.isFinite)) { G.toast(TR('Ese fantasma no funciona'), G.COL.RED); return; }
      if (!Object.prototype.hasOwnProperty.call(META(), gh.key) || !idOfKey(gh.key)) { const d = data(); gh.key = keyOf(d.cur, (d.own[d.cur] || {}).col | 0); } // moto que este aparato no tiene: se ve la tuya
      start('crono', { tr: i, rival: { name: String(g.name || row.name).slice(0, 16), ms: +g.ms || row.ms, ghost: { key: gh.key, st: gh.st && typeof gh.st === 'object' ? sanStyle({ st: gh.st }) : null, f: gh.f } } });
    }, e => { ui.ghBusy = 0; G.toast(e.message, G.COL.RED); });
  }
  S.cronoTop = () => { // v2.0: filas grandes, por páginas; tocar una abre su ficha
    const c = G.ctx, i = ui.ctr | 0, T = CRONO[i] || CRONO[0], d = data(), mine = (d.best.crono || {})[T.id], INK = '#070a14';
    G.bg('sierra'); G.header('VUELTAS DE SIEMPRE', () => go('motoModos'));
    if (G.Net && G.Net.gate(c, W, H)) return;
    topLoad(T.id); const L = TOP[T.id] || {}, D = L.d, tab = ui.ctab | 0, pon = (k, v) => () => { ui[k] = v; ui.cpg = 0; Snd.click(); };
    CRONO.forEach((X, k) => G.button(14 + k * 122, 50, 118, 38, TR(X.n), k === i ? 'on' : 'ghost', pon('ctr', k), 15));
    G.button(W - 252, 50, 118, 38, 'TODOS', tab === 0 ? 'on' : 'ghost', pon('ctab', 0), 16); G.button(W - 130, 50, 116, 38, 'AMIGOS', tab === 1 ? 'on' : 'ghost', pon('ctab', 1), 16);
    G.plate(14, 94, 408, 258, { f: '#18214a', d: '#10173a', o: INK }, { sk: 0, sh: 4, lw: 3 });
    const list = D ? (tab ? D.friends : D.top) : [];
    if (!D) G.text(L.err ? L.err : TR('Cargando…'), 218, 220, 16, L.err ? G.COL.RED : '#ffffff', 'center', 800);
    else if (!list.length) G.wrap(tab ? 'Ninguno de tus amigos ha corrido aquí todavía.' : 'Nadie ha corrido aquí todavía: ¡estrena la clasificación!', 218, 200, 340, 17, '#ffffff', 22, 'center', 700);
    const pg = Math.max(1, Math.ceil(list.length / 5)), p = ui.cpg = Math.min(ui.cpg | 0, pg - 1), nom = G.Pena ? G.Pena.nombre : (s, x, y, z, m, q) => G.crudo(s, x, y, z, q, 'left', 900);
    list.slice(p * 5, p * 5 + 5).forEach((o, q) => { const k = p * 5 + q, y = 100 + q * 41, id2 = idOfKey(o.bike);
      G.plate(20, y, 396, 37, { f: o.me ? '#3a3a1c' : '#222d5a', d: '#141b3c', o: INK }, { sk: 4, sh: 2, lw: 2.4 });
      if (!tab) G.text(k + 1, 42, y + 25, 17, k < 3 ? G.COL.GOLD : '#9fd8ff', 'center', 900); nom(o.name, tab ? 32 : 60, y + (id2 ? 18 : 25), 16, tab ? 190 : 162, o.me ? G.COL.GOLD : '#ffffff'); G.textFit(id2 ? fullName(id2) : '', tab ? 32 : 60, y + 32, 12, tab ? 190 : 162, G.COL.MUTED, 'left', 700);
      G.text(G.fmt(o.ms / 1000, 2) + ' s', 304, y + 25, 17, '#ffffff', 'right', 900);
      if (!o.me && G.Pena && G.Pena.on) G.hit(20, y, 292, 37, () => G.Pena.ficha({ code: o.id, name: o.name }));
      if (!o.me) G.button(314, y + 1, 98, 35, 'RETAR', 'primary', () => raceGhost(i, o), 17); });
    if (pg > 1) { G.button(20, 308, 64, 38, '‹', p ? 'blue' : 'off', () => { if (p) ui.cpg = p - 1; }, 22); G.button(352, 308, 64, 38, '›', p < pg - 1 ? 'blue' : 'off', () => { if (p < pg - 1) ui.cpg = p + 1; }, 22); G.text(p + 1 + ' / ' + pg, 218, 333, 16, '#ffffff', 'center', 900); }
    // derecha: tu vuelta
    G.plate(432, 94, 194, 258, { f: '#18214a', d: '#10173a', o: INK }, { sk: 0, sh: 4, lw: 3 }); G.text('TU VUELTA', 446, 118, 16, G.COL.GOLD, 'left', 900);
    G.outlined(mine ? G.fmt(mine.t, 2) + ' s' : '—', 446, 154, 30, '#ffffff', 'left', 5);
    if (D && D.me) G.textFit(TR('Puesto') + ' ' + D.me.rank, 446, 178, 16, 166, '#9fd8ff', 'left', 900);
    const gh = ghostLoad(T.id), canUp = mine && gh && (!D || !D.me || Math.round(mine.t * 1000) < D.me.ms);
    if (canUp) G.button(442, 190, 174, 46, 'SUBIR MI VUELTA', 'blue', () => { cronoUpload(T, mine.t, gh.f).then(() => topLoad(T.id, true)); }, 17); else G.wrap('Con cualquier moto. Reta a quien quieras: corres contra su vuelta grabada.', 446, 204, 168, 14, G.COL.MUTED, 18, 'left', 700);
    G.button(442, 292, 174, 50, 'CORRER SOLO', 'primary', () => start('crono', { tr: i }), 20); if (G.Pena) G.Pena.capa();
  };
  function ghostDraw(c, r, g, nom, alfa) {
    const cr = r.cr; g = g || cr && cr.ghost; if (!g) return;
    const f = g.f, n = f.length / 4, q = Math.max(0, Math.min(n - 1, cronoT(r) * 15 / (g.k || 1))), i = Math.floor(q), j = Math.min(n - 1, i + 1), k = q - i;
    const L = o => (f[i * 4 + o] + (f[j * 4 + o] - f[i * 4 + o]) * k) / 100, x = L(0), y = L(1), a = L(2), down = f[i * 4 + 3];
    const sx = BX + (x - r.camX) * PPM, sy = Y(y); if (sx < G.X0 - 90 || sx > G.X1 + 90) return;
    drawBike(c, g.key, sx, sy, a, PPM / PXM, { alpha: alfa || 0.36, st: g.st, noRider: !!down, center: !!down, spin: x / 0.3, pose: 0 });
    if (nom) G.outlined(nom, sx + 26, sy - 70, 13, '#ffffff', 'center', 4); else G.text('👻' + (r.opt.rival ? ' ' + r.opt.rival.name : ''), sx + 20, sy - 64, r.opt.rival ? 10 : 12, '#ffffff', 'center', 800);
  }
  function cronoHud(c, r) {
    const T = CRONO[r.opt.tr | 0] || CRONO[0], cr = r.cr, me = r.me, t = cronoT(r), best = cr && cr.best;
    G.outlined(cr && cr.t0 !== null ? G.fmt(t, 2) + ' s' : TR('Sal cuando quieras'), 60, 30, cr && cr.t0 !== null ? 22 : 13, '#ffffff', 'left', 4);
    const k = Math.min(1, Math.max(0, me.x / r.course.fin)); c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(220, 22, 200, 5, 2.5); c.fill(); c.fillStyle = G.COL.ORANGE; G.rr(220, 22, 200 * k, 5, 2.5); c.fill();
    for (const m of (cr ? cr.marks : [])) { c.fillStyle = '#ffffff'; c.fillRect(220 + 200 * m / r.course.fin - 1, 19, 2, 11); }
    if (r.opt.pique && r.opt.pique.sem) G.textFit(G.Semana.hud(r), 220, 43, 12, 120, '#ffffff', 'left', 900); else if (HO.lv < 2) G.text(best ? TR('Récord') + ' ' + G.fmt(best.t, 2) + ' s' : '🥉 ' + G.fmt(cronoL(T, me.id)[0], 1) + ' s', 220, 42, 9.5, G.COL.MUTED, 'left', 800);
    const bd = !r.res && r.course.o.find(o => (o.k === 'baden' || (o.k === 'mesa' && o.drop)) && o.x0 - me.x > 0 && o.x0 - me.x < 30); // aviso: badenes (frena un poco) y escalón
    if (bd && (bd.k !== 'baden' || me.wheelie < 0.1)) G.outlined(bd.k === 'baden' ? '⤴ ' + TR('LEVANTA EN EL BADÉN') : '⚠ ' + TR('ESCALÓN: SÚBELE EL MORRO'), W / 2, 92, 15, '#ffb347', 'center', 4);
    if (cr && !r.res) cr.g.forEach((g, i) => { const x = 416 - (cr.g.length - 1 - i) * 13, y = 40; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = g.ok ? '#2f9bff' : 'rgba(0,0,0,.45)'; c.fillRect(-4, -4, 8, 8); c.strokeStyle = g.ok === false ? '#ff8a5a' : '#ffffff'; c.lineWidth = 1.3; c.strokeRect(-4, -4, 8, 8); c.restore(); if (g.ok === false) { c.strokeStyle = '#ff8a5a'; c.beginPath(); c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3); c.stroke(); } }); // v2.0: un rombo por obstáculo: azul = limpio, tachado = no
    if (cr && cr.ghost && cr.t0 !== null && !r.res) { // distancia con tu fantasma
      const f = cr.ghost.f, n = f.length / 4, i = Math.min(n - 1, Math.floor(t * 15)), gx = f[i * 4] / 100, dx = me.x - gx;
      G.text('👻 ' + (dx >= 0 ? '+' : '−') + Math.round(Math.abs(dx)) + ' m', 420, 60, 12, dx >= 0 ? G.COL.GREEN : G.COL.RED, 'right', 900);
      if (r.opt.rival) G.textFit(TR('contra') + ' ' + r.opt.rival.name, 220, 58, 9.5, 200, '#ffffff', 'left', 800); }
  }

  // ---------- v1.09 · ELIMINACIÓN: rondas de caballito de 25 s; en cada una se va el que hace el caballito más corto ----------
  const ELIM_T = 25, ELIM_RIV = [['Chispa', 20], ['El Rubio', 24], ['Maca', 28], ['Tito', 32], ['Yeray', 37]];
  let EL = null;
  function elimStart() { EL = { round: 1, ai: ELIM_RIV.map(([n, sk]) => ({ n, sk, out: 0 })), done: false }; start('cab', { v: 'dist', elim: 1 }); }
  function elimRound(mine) {
    if (!EL) EL = { round: 1, ai: ELIM_RIV.map(([n, sk]) => ({ n, sk, out: 0 })), done: false };
    const alive = EL.ai.filter(a => !a.out), rows = [{ n: TR('Tú'), m: Math.round(mine * 10) / 10, me: 1 }];
    for (const a of alive) rows.push({ n: a.n, m: Math.round(a.sk * (0.78 + Math.random() * 0.36) * (1 + 0.05 * (EL.round - 1)) * 10) / 10, ai: a });
    const low = rows.reduce((lo, x) => x.m < lo.m || (x.m === lo.m && x.ai) ? x : lo, rows[0]); low.out = 1;
    rows.sort((p, q) => q.m - p.m);
    const meOut = !!low.me, d = data(), E = d.elim = d.elim || { w: 0, r: 0 };
    if (!meOut) low.ai.out = EL.round;
    const win = !meOut && alive.length === 1, place = meOut ? alive.length + 1 : win ? 1 : 0, round = EL.round;
    let money = 0;
    if (meOut || win) { EL.done = true; E.r = Math.max(E.r | 0, meOut ? round - 1 : round);
      if (win) { money = E.w ? ECO() ? G.Eco.min(3.6) : 1000 : 3000; if (!E.w) Save.gemsEarn && Save.gemsEarn(10); E.w = (E.w | 0) + 1; Snd.fx && Snd.fx('fanfarria', 0.7); } else money = ECO() ? G.Eco.min(0.25 + (round - 1) * 0.5) : (round - 1) * 120;
      money = Math.round(money * PF('mMoney')); Save.earn(money); Save.write(); }
    else EL.round++;
    return { round, rows, meOut, win, place, money, firstWin: win && E.w === 1 };
  }
  function elimResults(c, r, R2, a) {
    const E = R2.elim; c.save(); c.globalAlpha = a; G.panel(150, 40, 340, 278);
    const title = E.win ? '🏆 ¡GANAS LA ELIMINACIÓN!' : E.meOut ? 'ELIMINADO' : TR('RONDA') + ' ' + E.round + ' ' + TR('SUPERADA');
    G.textFit(title, W / 2, 80, 28, 236, E.win ? G.COL.GOLD : E.meOut ? G.COL.RED : G.COL.GREEN, 'center', 900, true);
    G.text(TR('Tu caballito más largo') + ': ' + mM(R2.best) + ' m', W / 2, 102, 12, '#ffffff', 'center', 800);
    E.rows.forEach((o, i) => { const y = 124 + i * 19, x = 200;
      G.rr(x, y - 12, 240, 17, 5); c.fillStyle = o.me ? 'rgba(255,211,107,.18)' : 'rgba(255,255,255,.05)'; c.fill();
      G.text((i + 1) + '. ' + o.n, x + 8, y + 1, 11, o.out ? G.COL.RED : o.me ? G.COL.GOLD : '#ffffff', 'left', o.me ? 900 : 700);
      G.text((o.out ? '❌ ' : '') + mM(o.m) + ' m', x + 232, y + 1, 11, o.out ? G.COL.RED : '#ffffff', 'right', 900); });
    const y2 = Math.min(258, 124 + E.rows.length * 19 + 10);
    if (E.win || E.meOut) G.text(E.win ? (E.firstWin ? '+' + G.money(E.money) + ' · +10 ♦' : '+' + G.money(E.money)) : E.money ? TR('Rondas superadas') + ': ' + (E.round - 1) + ' · +' + G.money(E.money) : TR('A la próxima'), W / 2, y2, 13, G.COL.GOLD, 'center', 900);
    else G.text(TR('Quedáis') + ' ' + (E.rows.length - 1) + ' · ' + TR('se va el más corto'), W / 2, y2, 12, G.COL.INK, 'center', 800);
    c.restore();
    const back = () => { R0 = null; if (EL && EL.done) EL = null; G.mode = G.Noche && G.Noche.on ? 'nocheRetos' : 'motoModos'; };
    if (E.win || E.meOut) { G.button(176, 272, 136, 36, 'VOLVER', 'ghost', back, 16); G.button(328, 272, 136, 36, 'OTRA VEZ', 'primary', () => elimStart(), 16); }
    else { G.button(176, 272, 136, 36, 'ABANDONAR', 'ghost', () => { EL = null; R0 = null; G.mode = G.Noche && G.Noche.on ? 'nocheRetos' : 'motoModos'; }, 15); G.button(328, 272, 136, 36, TR('RONDA') + ' ' + EL.round + ' ›', 'primary', () => start('cab', { v: 'dist', elim: 1 }), 15); }
  }

  function saltoLogic(dt) {
    const r = R0, me = r.me, C = CIRCUITOS[r.opt.circ];
    if (!me.cold) r.timeLeft -= dt;
    if (!me.air && !me.crash) {
      if (me.wheelie > 0.12) { const p = me.vx * dt * 40; r.combo += p; r.wh = (r.wh || 0) + me.vx * dt; if (r.wh > 10 && !r.whPop) { r.whPop = 1; pop('CABALLITO', '+40 por metro', '#9fe8ff'); } r.comboT = 0; }
      else { r.wh = 0; r.whPop = 0; r.comboT += dt; if (r.comboT > 1.6 && r.combo > 0) bank(); }
    }
    if (me.x >= r.course.fin || r.timeLeft <= 0) {
      bank();
      const ok = me.x >= r.course.fin, bonus = ok ? Math.round(Math.max(0, r.timeLeft) * 40) : 0, total = r.score + bonus;
      const med = ok ? C.med.filter(v => total >= v).length : 0, d = data(), rec = d.best.salt[C.id] || { p: 0, med: 0 };
      let money = ECO() ? G.Eco.paga(r, 'salto' + C.id, r.t, ok ? 0.65 + 0.45 * Math.min(1.4, total / C.med[1]) : 0.6 * Math.min(1, total / C.med[1])) : Math.min(900, Math.round(total / 25 * C.premio));
      const MED = ECO() ? G.Eco.PRE.med : [0, 300, 700, 1500];
      if (med > rec.med) for (let m = rec.med + 1; m <= med; m++) money += Math.round(MED[m] * C.premio);
      const isRec = total > rec.p;
      d.best.salt[C.id] = { p: Math.max(rec.p, total), med: Math.max(rec.med, med), fin: rec.fin || ok ? 1 : 0 }; // v0.94: fin = has llegado alguna vez
      money = Math.round(money * PF('mMoney')); money += zx(r, money); Save.earn(money); Save.write(); if (med) Snd.fx && Snd.fx('fanfarria', 0.6);
      if (ok && G.Metas) G.Metas.ev('m_salto'); // v0.90
      r.res = { k: 'salto', ok, score: r.score, bonus, total, med, money, rec: isRec, crashes: r.crashes };
      if (ok) xp({ win: med > rec.med || isRec });
    }
  }

  // ---------- Dibujo ----------
  const X = x => BX + (x - R0.camX) * PPM, Y = h => GY - h * PPM;
  function draw() {
    const r = R0, c = G.ctx; if (!r) return;
    if (r.vs && r.vs.t > 0.22 && r.vs.t < G.Gente.DUR - 0.18) { G.Gente.vs(c, r.vs); calienta(r); return; } // tapa toda la pantalla: no hace falta pintar la calle
    if (G.hielo && performance.now() < G.hielo && !r.vs) return; // v2.0: imagen quieta un instante (el reloj sigue)
    const V = G.Camara.on ? G.Camara.vista(r) : { z: r.zoom, vx: BX, ay: H }, z = V.z, cy = r.camY * PPM * z, sh = r.shake, sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh; r.V = V;
    const SC = Scenes.get(r.scene); r.tierra = !!(root.Calles && root.Calles.M && root.Calles.M[r.scene] && root.Calles.M[r.scene].tierra);
    const mundo = f => { const a0 = G.X0, a1 = G.X1; c.save(); c.translate(sx + V.vx, sy + V.ay + cy); c.scale(z, z); c.translate(-BX, -V.ay); G.X0 = BX + (a0 - V.vx) / z; G.X1 = BX + (a1 - V.vx) / z; try { f(); } finally { G.X0 = a0; G.X1 = a1; c.restore(); } };
    c.fillStyle = SC.sky[0]; c.fillRect(0, 0, W, H);
    c.save(); c.translate(sx, sy);
    Scenes.draw(c, r.scene, r.camX, PPM, G.clock, Object.assign({ z, vx: V.vx, cy, bx: BX }, lanesOn(r) && !r.tr.tierra ? LC : L), r.nc ? G.Noche.cielo(r.nc.n, r.scene) : undefined);
    c.restore();
    mundo(() => drawWorld(c, r));
    const zk = G.Zona.k(r); if (zk) { G.Zona.velo(c, r); mundo(() => { const gy = r.me.gy || (lanesOn(r) ? laneDY(r.me.laneF) : 0); G.Zona.estela(c, r, X, Y, gy); bike(c, r, r.me, false); drawParts(c, r, false); G.Impacto.pinta(c, r, X, Y); }); }
    if (r.nc && !r.res) mundo(() => G.Noche.encima(c, r, X, Y));
    G.Camara.rayas(c, r); if (r.duo) return; G.Camara.delante(c, r);
    if (r.wxk === 'lluvia') { // v0.71: lluvia
      c.save(); c.strokeStyle = 'rgba(190,215,255,.35)'; c.lineWidth = 1.2; c.beginPath();
      const WW = G.X1 - G.X0 + 40; for (let i = 0, nl = G.nivel(36, 72, 130); i < nl; i++) { const x = ((i * 97.3 + G.clock * 140 - r.camX * PPM * 0.15) % WW + WW) % WW - 20 + G.X0, y = ((i * 53.7 + G.clock * 620) % (H + 40)) - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 14); }
      c.stroke(); c.fillStyle = 'rgba(40,60,90,.12)'; c.fillRect(0, 0, W, H); c.restore();
      const fl = r.flash ? r.t - r.flash : 9; // relámpago: dos destellos
      if (fl < 0.45) { c.fillStyle = `rgba(225,235,255,${(fl < 0.08 ? 0.55 : fl > 0.16 && fl < 0.24 ? 0.4 : 0.12) * (1 - fl / 0.45)})`; c.fillRect(0, 0, W, H); }
    }
    if (G.Clip && G.Clip.snap) G.Clip.snap(V.vx + ((r.me.crash ? r.me.crash.x : r.me.x) + 0.7 - r.camX) * PPM * z); // v1.08: foto para la repetición, sin los mandos
    hud(c, r); G.Zona.hud(c, r); if (r.rival) G.Camara.borde(c, r, V.vx + (r.rival.x + 0.7 - r.camX) * PPM * z);
    if (!r.res && !r.hint && r.mode === 'salto' && G.MotoWorkshop) G.MotoWorkshop.airHUD(c, r.me, r.course);
    if (!r.res && !r.hint && G.MotoGarage) G.MotoGarage.risk(c, r.me);
    if (r.map) cityMap(c, r);
    if (r.res) results(c, r);
    if (r.vs) G.Gente.vs(c, r.vs);
  }
  function wood(c, pts, h, col) {
    c.beginPath(); c.moveTo(X(pts[0][0]), Y(0)); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); c.lineTo(X(pts[pts.length - 1][0]), Y(0)); c.closePath();
  }
  function drawWorld(c, r) {
    const C = r.course, x0 = r.camX - (BX - G.X0) / PPM - 6, x1 = r.camX + (G.X1 - BX) / PPM + 6;
    // decorados según el modo
    if (isDrag(r)) dragStrip(c, r);
    const city = lanesOn(r), ody = city ? laneDY(r.me.laneF) : 0;
    if (city && !r.tr.tierra) laneLines(c, r);
    for (const o of C.o) {
      if (o.x1 !== undefined && (o.x1 < x0 || o.x0 > x1)) continue;
      c.save(); try { // en la ciudad, rampas y olas se ven en tu carril; los badenes cruzan toda la calle
      if (city && o.k === 'baden') {
        const a = X(o.x0), b = X(o.x1), nr = 347, fr = 246, sk = (nr - fr) * 0.5;
        c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(a, nr); c.quadraticCurveTo((a + b) / 2, nr - 10, b, nr); c.lineTo(b - sk, fr); c.quadraticCurveTo((a + b) / 2 - sk, fr - 7, a - sk, fr); c.fill();
        c.fillStyle = '#ffcc00'; for (let k = 0; k < 8; k++) { const t = k / 8 + 0.03, t2 = t + 0.055, yy = q => nr - (nr - fr) * q; c.beginPath(); c.moveTo(a - sk * t, yy(t)); c.lineTo(b - sk * t, yy(t)); c.lineTo(b - sk * t2, yy(t2)); c.lineTo(a - sk * t2, yy(t2)); c.fill(); }
        continue;
      }
      if (city) c.translate(0, ody);
      if (o.k === 'foso') {
        const a = X(o.x0), b = X(o.x1), dy = 26;
        c.fillStyle = '#0a1016'; c.beginPath(); c.moveTo(a, Y(0)); c.lineTo(b, Y(0)); c.lineTo(b + dy * 0.6, Y(0) + 60); c.lineTo(a + dy * 0.6, Y(0) + 60); c.fill();
        c.fillStyle = 'rgba(40,110,160,.55)'; c.beginPath(); c.moveTo(a + 4, Y(0) + 18); c.lineTo(b - 2, Y(0) + 18); c.lineTo(b + 10, Y(0) + 60); c.lineTo(a + 14, Y(0) + 60); c.fill();
        c.strokeStyle = 'rgba(160,220,255,.35)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const yy = Y(0) + 24 + i * 9, o2 = Math.sin(G.clock * 2 + i) * 6; c.beginPath(); c.moveTo(a + 10 + o2 + i * 3, yy); c.lineTo(b - 6 + o2, yy); c.stroke(); }
        c.fillStyle = '#ffcc00'; for (let xx = a; xx < b; xx += 14) c.fillRect(xx, Y(0) - 2, 7, 3);
      } else if (o.k === 'rampa' || o.k === 'mesa' || o.k === 'caida') {
        const pts = C.p.filter(p => p[0] >= o.x0 - 0.001 && p[0] <= o.x1 + 0.001 && p[1] >= 0);
        if (pts.length < 2) continue;
        // cara de detrás (profundidad), cara lateral con tablones y canto
        const D = 14;
        c.fillStyle = '#4a2f18'; c.beginPath(); c.moveTo(X(pts[0][0]) - 6, Y(0) - D); for (const p of pts) c.lineTo(X(p[0]) - 6, Y(p[1]) - D); c.lineTo(X(pts[pts.length - 1][0]) - 6, Y(0) - D); c.fill();
        c.fillStyle = '#c78b4a'; c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(X(pts[i][0]) - 6, Y(pts[i][1]) - D); c.fill();
        c.save(); wood(c, pts); c.clip();
        const gr = c.createLinearGradient(0, Y(o.h), 0, Y(0)); gr.addColorStop(0, '#a8692f'); gr.addColorStop(1, '#6d4220'); c.fillStyle = gr; c.fillRect(X(o.x0) - 2, Y(o.h) - 2, X(o.x1) - X(o.x0) + 4, o.h * PPM + 4);
        c.strokeStyle = 'rgba(40,20,8,.45)'; c.lineWidth = 1; for (let yy = Y(0) - 7; yy > Y(o.h) - 2; yy -= 7) { c.beginPath(); c.moveTo(X(o.x0), yy); c.lineTo(X(o.x1), yy); c.stroke(); }
        c.strokeStyle = 'rgba(30,16,6,.5)'; c.lineWidth = 2; for (let xx = X(o.x0) + 18; xx < X(o.x1); xx += 26) { c.beginPath(); c.moveTo(xx, Y(0)); c.lineTo(xx, Y(o.h)); c.stroke(); }
        c.restore();
        const edge = o.k === 'caida' ? '#6dffb8' : '#66d6ff';
        c.save(); wood(c, pts); c.clip(); c.strokeStyle = '#293946'; c.lineWidth = 3;
        for (let xx = X(o.x0) + 10; xx < X(o.x1) - 5; xx += 22) { c.beginPath(); c.moveTo(xx, Y(0) - 1); c.lineTo(Math.min(X(o.x1), xx + 20), Y(o.h) + 5); c.stroke(); }
        c.restore();
        if (G.MotoWorkshop && o.x0 - r.me.x < 18 && o.x0 - r.me.x > -1) G.textFit(G.MotoWorkshop.tx(o.k === 'caida' ? 'landing' : 'ramp'), (X(o.x0) + X(o.x1)) / 2, Y(o.h) - 12, 10, 135, edge, 'center', 900);
        c.strokeStyle = edge; c.lineWidth = 3; c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); c.stroke();
        if (o.k === 'rampa' || o.drop) { const lx = X(o.x1); c.fillStyle = '#ff5a6e'; c.fillRect(lx - 3, Y(o.h) - 1, 3, o.h * PPM + 1); }
      } else if (o.k === 'baden') {
        const a = X(o.x0), b = X(o.x1);
        c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(a, Y(0)); c.quadraticCurveTo((a + b) / 2, Y(0.18), b, Y(0)); c.lineTo(b - 14, Y(0) - 26); c.quadraticCurveTo((a + b) / 2 - 14, Y(0.18) - 26, a - 14, Y(0) - 26); c.fill();
        c.fillStyle = '#ffcc00'; for (let k = 0; k < 4; k++) { const t = k / 4 + 0.06; c.beginPath(); c.moveTo(a - 14 * t, Y(0) - 26 * t + 0); c.lineTo(b - 14 * t, Y(0) - 26 * t); c.lineTo(b - 14 * (t + 0.1), Y(0) - 26 * (t + 0.1)); c.lineTo(a - 14 * (t + 0.1), Y(0) - 26 * (t + 0.1)); c.fill(); }
      } else if (o.k === 'suave') { // v2.0: lomo largo del asfalto
        const pts = C.p.filter(p => p[0] >= o.x0 - 0.001 && p[0] <= o.x1 + 0.001), D = 62, up = h => h * PPM; if (pts.length < 2) continue;
        c.fillStyle = 'rgba(120,130,165,.20)'; c.beginPath(); c.moveTo(X(pts[0][0]), Y(0)); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(X(pts[i][0]) - 10, Y(0) - D - up(pts[i][1]) * 0.55); c.fill();
        c.fillStyle = 'rgba(8,10,22,.42)'; c.beginPath(); c.moveTo(X(pts[0][0]), Y(0)); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); c.lineTo(X(o.x1), Y(0)); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.setLineDash([22, 16]); c.beginPath(); c.moveTo(X(pts[0][0]), Y(0)); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); c.stroke(); c.setLineDash([]);
      } else if (o.k === 'olas') {
        const pts = C.p.filter(p => p[0] >= o.x0 && p[0] <= o.x1);
        c.fillStyle = '#6b4a2c'; c.beginPath(); c.moveTo(X(o.x0), Y(0)); for (const p of pts) c.lineTo(X(p[0]), Y(p[1])); c.lineTo(X(o.x1), Y(0)); c.fill();
        c.fillStyle = '#4c331d'; c.beginPath(); c.moveTo(X(o.x0), Y(0)); for (const p of pts) c.lineTo(X(p[0]) - 8, Y(p[1]) - 12); c.lineTo(X(o.x1) - 8, Y(0) - 12); c.lineTo(X(o.x1), Y(0)); c.fill();
      } else if (o.k === 'meta') {
        const a = X(o.x0); c.fillStyle = '#e9e9e9'; c.fillRect(a - 3, Y(0) - 150, 6, 150); c.fillRect(a + 47, Y(0) - 180, 6, 150);
        for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.beginPath(); const u = a + i * 6.25, v = Y(0) - 150 - j * 7 - i * 3.75; c.moveTo(u, v); c.lineTo(u + 6.25, v - 3.75); c.lineTo(u + 6.25, v - 10.75); c.lineTo(u, v - 7); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(a, Y(0)); c.lineTo(a + 50, Y(0) - 30); c.lineTo(a + 54, Y(0) - 30); c.lineTo(a + 4, Y(0)); c.fill();
      }
      } finally { c.restore(); }
    }
    if (r.mode === 'ciudad') cityWorld(c, r);
    if (r.mode === 'cab' || r.gates) cabWorld(c, r, x0, x1); if (r.opt.pique && r.mode === 'cab') G.Pique.dibuja(c, r, X, Y); if (r.jf) G.Jefes.mundo(c, r, X, Y, x0, x1);
    if (r.mode === 'cab' && !r.gates) for (let m = Math.ceil(x0 / 25) * 25; m < x1; m += 25) if (m > 0) { const a = X(m); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(a, Y(0) - 30, 2, 30); G.text(m + ' m', a + 4, Y(0) - 22, 9, 'rgba(255,255,255,.55)', 'left', 800); }
    if (r.mode === 'salto') for (const cp of C.cps.slice(1)) { if (cp < x0 || cp > x1) continue; const a = X(cp); c.fillStyle = '#2bb86d'; c.fillRect(a, Y(0) - 40, 2, 40); c.beginPath(); c.moveTo(a + 2, Y(0) - 40); c.lineTo(a + 14, Y(0) - 35); c.lineTo(a + 2, Y(0) - 30); c.fill(); }
    if (r.mode !== 'ciudad' && r.mode !== 'salto') G.Camara.luces(c, r, X, Y, x0, x1); // v2.0
    // humo detrás de las motos
    drawParts(c, r, true);
    if (r.rival) bike(c, r, r.rival, true); if (r.mu && !city) for (const b of r.mu) if (!b.no) bike(c, r, b, true); // v2.0: jefes de los modos que la máquina no sabe correr
    if (r.pack) { for (const b of r.pack.concat([r.me]).sort((p, q) => (p.gy || 0) - (q.gy || 0) || (p === r.me ? 1 : -1))) bike(c, r, b, false); for (const b of r.pack) tag4(c, r, b); }
    if (city) cityActors(c, r);
    else { if (r.cop) copBike(c, r, r.cop.x, r.cop.y, true); if (r.mode === 'crono') { if (r.jf) for (const f of r.jf.fant) ghostDraw(c, r, f, f.n, 0.75); else ghostDraw(c, r); } if (!r.pack) bike(c, r, r.me, false); }
    drawParts(c, r, false); if (r.mode !== 'ciudad') G.Camara.barrido(c, r, X, Y); G.Impacto.pinta(c, r, X, Y);
    // líneas de velocidad
    const v = r.me.vx; if (!G.Camara.on && v > 16 && !r.me.crash) { c.save(); c.globalAlpha = Math.min(0.5, (v - 16) / 10); c.strokeStyle = '#ffffff'; c.lineWidth = 1; for (let i = 0; i < 8; i++) { const yy = 40 + ((i * 97 + Math.floor(G.clock * 30) * 31) % 260), xx = (i * 211 + G.clock * 900) % (G.X1 - G.X0 + 200) - 100; c.beginPath(); c.moveTo(G.X1 - xx, yy); c.lineTo(G.X1 - xx + 40 + v * 2, yy); c.stroke(); } c.restore(); }
  }
  function tag4(c, r, b) { // nombre y color de equipo encima de cada moto del 4 contra 4
    const x = b.crash ? b.crash.x : b.x, sx = BX + (x - r.camX) * PPM - b.gy * 0.5 + b.sp.wb * PPM * (b.sl % 2 ? -0.1 : 0.9), sy = Y(b.crash ? b.crash.y : b.y) + b.gy - 92 * b.gs;
    if (sx < G.X0 - 40 || sx > G.X1 + 40) return; const col = b.team ? r.jf ? r.jf.J.col : (BANDAS[r.opt.banda | 0] || BANDAS[0]).col : MYCOL, w = b.nm.length * 5.6 + 12;
    c.save(); c.globalAlpha = 0.85; c.fillStyle = 'rgba(5,9,14,.75)'; G.rr(sx - w / 2, sy - 9, w, 13, 6); c.fill(); c.fillStyle = col; c.fillRect(sx - w / 2 + 3, sy - 5, 3, 5); c.restore();
    G.text(b.nm, sx + 2, sy + 1, 9, col, 'center', 900);
  }
  // v2.0: el público de la pista: dos corrillos (salida y meta) que saltan detrás de la valla. Dos dibujos en caché, casi gratis
  const PUB = {};
  function publico(c, r, m, len) {
    const K = root.Calles; if (!K || !K.on) return; const a = X(m), w = len * PPM; if (a > G.X1 || a + w < G.X0) return; const fr = r.phase !== 'luces' && G.calidad() ? Math.floor(G.clock * 7) % 2 : 0, id = [len, fr, G.k0].join('|'); let v = PUB[id];
    if (!v) { v = PUB[id] = K.mk(Math.ceil(w * G.k0), Math.ceil(60 * G.k0)); const g = v.getContext('2d'); g.scale(G.k0, G.k0); K.seed(49 + len);
      for (let f = 0; f < 2; f++) for (let x = 9 + f * 6, n = f; x < w - 8; x += 12.5, n++) { const q = K.quien(), up = (n + fr) % 2; q.pose = n % 5 === 3 ? 4 : up ? 3 : 0; q.izq = n % 3 === 0; K.gente(g, x, 46 + f * 6 - (up ? 4 : 0), 1.04, q); }
      const t = K.T(g); for (let x = 2; x < w - 4; x += 34) { t.r(x, 38, 32, 18, '#c9d2ec', 2); g.fillStyle = '#1c2750'; for (let i = 0; i < 6; i++) g.fillRect(x + 4 + i * 5, 41, 1.6, 12); if ((x / 34 | 0) % 3 === 1) { t.r(x + 2, 40, 28, 13, '#2b9bff', 1.6); g.fillStyle = '#fff'; g.font = 'italic 900 10px ' + G.FONT; g.fillText('AZUL', x + 6, 50.4); } } }
    const pie = r.pie > G.clock; if (pie) c.drawImage(v, a + 7, Y(0) - 147 - Math.abs(Math.sin(G.clock * 11)) * 7, w, 60); c.drawImage(v, a, Y(0) - 136 - (pie ? Math.abs(Math.sin(G.clock * 9)) * 6 : 0), w, 60);
  }
  function dragStrip(c, r) {
    publico(c, r, -11, 9); publico(c, r, 1.2, 15); publico(c, r, (r.mode === 'banda' ? D4 : 201.168) - 13, 11); publico(c, r, (r.mode === 'banda' ? D4 : 201.168) + 1.2, 13);
    const marks = r.mode === 'banda' ? [[0, 'SALIDA'], [100.584, "330'"], [201.168, '⅛ MILLA'], [D4, '¼ MILLA']] : [[0, 'SALIDA'], [18.288, "60'"], [100.584, "330'"], [201.168, '⅛ MILLA']];
    for (const [d, t] of marks) { const a = X(d); if (a < G.X0 - 60 || a > G.X1 + 60) continue; c.fillStyle = d ? 'rgba(255,255,255,.75)' : '#ffffff'; c.beginPath(); c.moveTo(a, Y(0) + 6); c.lineTo(a + 3, Y(0) + 6); c.lineTo(a + 3 + 24, Y(0) - 42); c.lineTo(a + 24, Y(0) - 42); c.fill();
      if (d === (r.mode === 'banda' ? D4 : 201.168)) { for (let j = 0; j < 8; j++) { c.fillStyle = j % 2 ? '#111' : '#fff'; c.fillRect(a + 3 + j * 3, Y(0) + 4 - j * 6, 3, 6); } }
      c.fillStyle = '#0d1520'; c.fillRect(a - 26, Y(0) - 108, 52, 18); G.text(t, a, Y(0) - 95, 11, '#ffd36b', 'center', 900); c.fillStyle = '#555'; c.fillRect(a - 1, Y(0) - 90, 2, 48); }
    // semáforo de salida
    const a = X(-1.2);
    if (a > G.X0 - 40 && a < G.X1 + 40) {
      const k = r.lightT, on = r.phase === 'luces' ? [1, k > 0.55, k > 1.1, k > 1.65, 0, 0] : r.res && r.res.why === 'nula' ? [1, 1, 1, 1, 0, 1] : [1, 1, 1, 1, 1, 0];
      if (!Scenes.tree(c, a, Y(0) - 44, 96, on)) { c.fillStyle = '#222'; c.fillRect(a - 7, Y(0) - 140, 14, 96); }
    }
  }
  function bike(c, r, b, far) {
    const k = b.crash; let x = k ? k.x : b.x, y = k ? k.y : b.y, a = k ? k.a : b.a;
    if (!k && b.stop > 0) { const xf = x + b.sp.wb * Math.cos(a), yf = y + b.sp.wb * Math.sin(a); a -= b.stop; x = xf - b.sp.wb * Math.cos(a); y = yf - b.sp.wb * Math.sin(a); } // v0.71: stoppie
    const ln = lanesOn(r) && b.laneF !== undefined, ls = ln ? laneS(b.laneF) : 1, s = PPM / PXM * (far ? 0.86 : 1) * ls * (b.gs || 1);
    const pk = b.gy !== undefined, gy = pk ? b.gy : far ? RGY - GY : ln ? laneDY(b.laneF) : 0, sx = BX + (x - r.camX) * PPM - (pk ? b.gy * 0.5 : 0), sy = Y(y) + gy;
    // sombra en el suelo
    const hg = r.course.h(x), up = Math.max(0, y - (k ? 0.5 : 0) - Math.max(0, hg)), sw = b.sp.wb * PPM * ls * (1.25 - Math.min(0.6, up * 0.12));
    if (hg > -1) { c.save(); c.globalAlpha = Math.max(0.12, 0.45 - up * 0.07); c.fillStyle = '#000'; c.beginPath(); c.ellipse(sx + b.sp.wb * PPM * ls * 0.5, Y(Math.max(0, hg)) + gy + 1, sw * 0.6, 4.5 * ls, 0, 0, 7); c.fill(); c.restore(); }
    const vib = !k && !b.air && b.vx < 0.5 ? Math.sin(G.clock * 70) * 0.35 : 0, rp = k ? null : riderPose(r, b); if (rp && rp.a) a += rp.a; const gyy = rp && rp.y || 0; // v2.0: gestos a una rueda o a saltos
    drawBike(c, b.key, sx, sy + vib - gyy, a, s, { spin: b.spin, spinF: b.spinF, dr: k ? 0 : b.dr, df: k ? 0 : b.df, sq: b.sq, pt: b.pt, tr: b.sp.cl.tr, center: !!k, esc: b.esc, up: b.up, st: b.st,
      noRider: !!k, pose: rp && rp.pose, lean: rp && rp.lean, bob: rp && rp.bob, box: !!(r.job && b === r.me), brake: !k && b === r.me && inp.down && !inp.gas, plate: !k && b.plate > 0 && !b.air, beam: !k && r.mode === 'ciudad' && b.eng !== false });
    if (!k && r.job && b === r.me) drawBox(c, sx, sy + vib, a, PPM * ls);
    if (k && k.rid) { const p = k.rid, P = PL(), q = P && P.poses[3]; // tumbado boca arriba al pararse (cabeza hacia atrás)
      if (q) drawRiderFree(c, BX + (p.x - r.camX) * PPM, Y(p.y) + gy, p.a, s, 3, b.st); }
  }
  // Postura del piloto según lo que pasa (v0.66): de pie en el aire, echado atrás en el caballito, agachado a fondo,
  // saluda al pitar y lo celebra al ganar. Se inclina con la aceleración y rebota con la suspensión.
  function riderPose(r, b) {
    const base = basePose(b.key, b.st), rel = wrapA(b.a - r.course.slope(b.x)), res = r.res;
    let pose = base;
    const won = res && (((res.k === 'arr' || res.k === 'jefe' && b.team === undefined) && (b === r.me ? res.win : !res.win)) || ((res.k === 'banda' || res.k === 'jefe') && b.team !== undefined && (b.team ? !res.win : res.win)) || (b === r.me && ((res.k === 'salto' && res.ok) || (res.k === 'cab' && res.best > 0 && !(res.elim && res.elim.meOut)) || (res.k === 'crono' && (res.med > 0 || res.win)))));
    const gz = won && b === r.me && G.Ropero && G.Ropero.puesto('gesto'), gg = gz && G.RArte.GESTO[gz] ? G.RArte.GESTO[gz](r.t - (r.resAt || r.t)) : null; // v2.0: tu gesto de victoria
    if (gg) return { pose: gg.pose, lean: gg.lean || 0, bob: 0, a: gg.a || 0, y: gg.y || 0 };
    if (won) pose = 5;
    else if (b.noHands) pose = 5; // sin manos: brazos arriba
    else if (b.post === 1) pose = 4; // v1.02: caballito con una mano
    else if (b.post === 2) pose = 2; // v1.02: caballito de pie
    else if ((b.waveT || 0) > r.t) pose = 4;
    else if (b.air) {
      const near = b.vy < 0 && b.y - r.course.h(b.x + b.vx * .2) < 1.8;
      pose = b.airT < .18 || Math.abs(b.w) > 1.7 && !near ? 1 : near ? 2 : (b.st && b.st.riding === 2 ? 4 : 2);
    }
    else if (!b.air && r.mode === 'salto' && b.vx > 5 && r.course.slope(b.x + b.sp.wb + b.vx * .12) > .12) pose = 1; // se prepara antes del labio
    else if ((b.landT || 0) > r.t) pose = 1; // v1.05: recepción: se agacha al caer
    else if (rel > 0.3) pose = 3;
    else if (rel < -0.18 || b.stop > 0.15 || (b.accS || 0) < -3) pose = 1;
    else if (b.tuck) pose = 1;
    else if (!isDrag(r) && base === 0 && b.thr && b.vx > 0.62 * b.sp.vtop) pose = 1; // a fondo se agacha solo
    const airLean = b.air && pose < 4 ? Math.max(-.22, Math.min(.22, -(b.w || 0) * .045)) : 0;
    const personality = (b.st && b.st.riding || 0) === 1 ? 1.4 : 1;
    const correction = pose === 3 ? Math.max(-.12, Math.min(.18, -(b.w || 0) * .09 + (b.plateLoad || 0) * .14)) : 0;
    const lean = airLean + correction + (pose >= 4 ? 0 : Math.max(-0.12, Math.min(0.12, -(b.accS || 0) * 0.018 * personality)) + (pose === 3 ? -Math.min(0.25, Math.max(0, rel - 0.3) * 0.4) : 0));
    const idle = !won && !b.air && b.vx < 0.3 && !b.thr; // v1.05: parado: respira y se echa un poco atrás
    const land = Math.max(0, (b.landT || 0) - r.t);
    const bob = (b.sq || 0) * 1.5 + (won ? -Math.abs(Math.sin(r.t * 7)) * 3 : 0) + (b.vx < 0.5 && !b.air ? Math.sin(G.clock * 70) * 0.25 : 0) + (idle ? Math.sin(G.clock * 2.2) * 0.7 : 0) + land * 6;
    if (idle && pose === base && pose < 4) return { pose, lean: -0.04 + Math.sin(G.clock * 0.9) * 0.02, bob };
    return { pose, lean, bob };
  }
  function drawParts(c, r, back) {
    for (const p of r.parts) {
      const behind = p.k === 'humo2t' || p.k === 'goma' || p.k === 'polvo' || p.k === 'barro';
      if (behind !== back) continue;
      const k = p.life / p.max, x = X(p.x), y = Y(p.y) + (p.dy || 0);
      if (p.fo) G.RArte.motita(c, p, x, y, k); // v2.0: estrellas, plumas y burbujas
      else if (p.k === 'humo2t') { c.fillStyle = p.col ? rgba(p.col, 0.4 * k) : `rgba(200,215,235,${0.28 * k})`; c.beginPath(); c.arc(x, y, p.size, 0, 7); c.fill(); }
      else if (p.k === 'goma') { c.fillStyle = p.col ? rgba(p.col, 0.55 * k) : `rgba(225,225,228,${0.45 * k})`; c.beginPath(); c.arc(x, y - p.size * 0.4, p.size, 0, 7); c.fill(); }
      else if (p.k === 'llama') { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, p.size * 2.2); g.addColorStop(0, `rgba(255,255,220,${k})`); g.addColorStop(0.35, `rgba(255,150,40,${0.9 * k})`); g.addColorStop(1, 'rgba(90,60,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, p.size * 2.2, 0, 7); c.fill(); c.restore(); }
      else if (p.k === 'polvo') { c.fillStyle = `rgba(190,170,140,${0.4 * k})`; c.beginPath(); c.arc(x, y - p.size * 0.3, p.size, 0, 7); c.fill(); }
      else if (p.k === 'barro') { c.fillStyle = `rgba(92,62,34,${0.8 * k})`; c.fillRect(x, y, 2.5, 2.5); }
      else if (p.k === 'chispa') { c.strokeStyle = `rgba(255,${180 + 60 * k | 0},90,${k})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * 2.5, y + p.vy * 2.5); c.stroke(); }
      else if (p.k === 'agua') { c.fillStyle = `rgba(170,215,255,${0.8 * k})`; c.beginPath(); c.arc(x, y, p.size, 0, 7); c.fill(); }
    }
  }
  // ---------- Controles y marcador ----------
  // v2.0: mandos pequeños y pegados a los lados: tapan la mitad que antes. La zona que responde al dedo es mucho más grande que el dibujo (which)
  const BTN0 = { up: [8, 200, 68, 66], down: [8, 274, 68, 70], gas: [560, 238, 72, 106], shift: [480, 274, 72, 70], lup: [480, 200, 72, 66], ldn: [480, 274, 72, 70], trick: [480, 274, 72, 70] };
  const BTN4 = Object.assign({}, BTN0, { lup: [8, 200, 68, 66], ldn: [8, 274, 68, 70], down: [84, 274, 68, 70], up: [84, 200, 0, 0] }); // 4 contra 4: los carriles, a la izquierda
  // v0.98: marcador con 3 niveles (0 completo, 1 normal, 2 mínimo) y mandos con 3 tamaños y 3 transparencias. Se guarda en este móvil
  // (no en la cuenta): cada pantalla y cada mano es distinta
  const HUDK = 'rr.hud', HUD0 = { lv: 1, sz: 1, al: 1, ay: 1 }; // v0.99: ay = ayudas (frase de cómo se juega y flechas de la guía)
  let HO = (() => { try { const o = JSON.parse(localStorage.getItem(HUDK) || 'null'); if (o) return { lv: [0, 1, 2].includes(o.lv) ? o.lv : 1, sz: [0, 1, 2].includes(o.sz) ? o.sz : 1, al: [0, 1, 2].includes(o.al) ? o.al : 1, ay: o.ay === 0 ? 0 : 1 }; } catch (e) {} return Object.assign({}, HUD0); })();
  const hudSet = (k, v) => { HO[k] = v; BTNk = -1; try { localStorage.setItem(HUDK, JSON.stringify(HO)); } catch (e) {} };
  const SZ = [0.85, 1, 1.15];
  let BTN = BTN0, BTNk = -1;
  function layout() { // los de la izquierda crecen desde la esquina de abajo a la izquierda; los de la derecha, desde la de abajo a la derecha
    const B0 = R0 && R0.pack && G.Manos.on ? BTN4 : BTN0, cl = (B0 === BTN4 ? 'b' : '') + HO.sz + '|' + G.PL + '|' + G.PR; if (BTNk === cl) return BTN; BTNk = cl; const k = SZ[HO.sz]; BTN = {};
    for (const n in B0) { const [x, y, w, h] = B0[n], ax = x < W / 2 ? 8 : 632, ay = 346; BTN[n] = [ax + (x - ax) * k + (x < W / 2 ? G.PL : G.PR), ay + (y - ay) * k, w * k, h * k]; }
    return BTN;
  }
  // v2.0: pegatina: placa inclinada, tinta gorda y relleno casi transparente para que se vea la calle. Al pulsarla se llena de su color
  function pad(c, k, label, sub, on, col) {
    const [x, y0, w, h] = Array.isArray(k) ? k : layout()[k], y = y0 + (on ? 2 : 0), s = 7, acc = col.replace(/rgba?\(([^)]+?),\s*[\d.]+\)/, 'rgb($1)'), cx = x + w / 2, big = label === 'GAS' || k === 'gas';
    const forma = () => { c.beginPath(); c.moveTo(x + s, y); c.lineTo(x + w, y); c.lineTo(x + w - s, y + h); c.lineTo(x, y + h); c.closePath(); };
    c.save(); c.lineJoin = 'round'; const ga = c.globalAlpha * (!on && HO.al === 2 ? 0.55 : 1); c.globalAlpha = ga;
    forma(); c.globalAlpha = ga * (on ? 0.92 : HO.al === 0 ? 0.72 : 0.3); c.fillStyle = on ? acc : '#0b1026'; c.fill(); c.globalAlpha = ga;
    c.lineWidth = 6; c.strokeStyle = '#0b1026'; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = on ? '#ffffff' : acc; c.stroke();
    const cy = y + h / 2 - (HO.lv < 2 ? 7 : 0), A = big ? 13 : 12;
    const traza = (lw, st) => { c.lineWidth = lw; c.strokeStyle = c.fillStyle = st; c.lineCap = 'round'; c.beginPath();
      if (label === '⤴') { c.moveTo(cx - A, cy + A * 0.8); c.quadraticCurveTo(cx - A * 0.8, cy - A * 0.5, cx + A * 0.5, cy - A * 0.45); c.moveTo(cx + 1, cy - A * 1.1); c.lineTo(cx + A, cy - A * 0.45); c.lineTo(cx + 1, cy + A * 0.25); }
      else if (label === '⬇') { c.moveTo(cx, cy - A); c.lineTo(cx, cy + A * 0.8); c.moveTo(cx - A * 0.75, cy + A * 0.1); c.lineTo(cx, cy + A * 0.9); c.lineTo(cx + A * 0.75, cy + A * 0.1); }
      else if (label === 'AGA') { c.moveTo(cx - A * 1.2, cy + A * 0.7); c.quadraticCurveTo(cx - A * 0.2, cy - A * 0.6, cx + A * 0.7, cy - A * 0.1); c.moveTo(cx + A * 0.2, cy - A * 0.9); c.lineTo(cx + A * 1.15, cy); c.lineTo(cx + A * 0.1, cy + A * 0.7); }
      else if (label === 'ACO') { c.arc(cx, cy, A, 0, 7); c.moveTo(cx, cy - A); c.lineTo(cx, cy); c.lineTo(cx + A * 0.55, cy + A * 0.35); }
      else { const d = label === '▲' ? 1 : -1; c.moveTo(cx - A, cy + d * A * 0.45); c.lineTo(cx, cy - d * A * 0.55); c.lineTo(cx + A, cy + d * A * 0.45); } c.stroke(); };
    if (['⤴', '⬇', '▲', '▼', 'AGA', 'ACO'].includes(label)) { traza(10, '#0b1026'); traza(4.6, '#ffffff'); }
    else G.outlined(label, cx, cy + (big ? 9 : 8), big ? 27 : 24, '#ffffff', 'center', 5);
    if (HO.lv < 2 || /PATADA|BURNOUT|SIN MANOS/.test(sub)) { c.save(); c.beginPath(); c.rect(x - 2, y, w + 4, h + 4); c.clip(); G.textFit(sub, cx, y + h - 8, 12, w - 15, '#ffffff', 'center', 900, true); c.restore(); }
    c.restore();
  }
  function gauges(c, me, wx, drag) { // velocímetro, régimen y temperatura. v0.98: según el nivel del marcador
    const lv = HO.lv, v = G.speed(me.vx), gears = me.sp.gears;
    const P = G.PR; c.save(); c.translate(P, 0); G.outlined(String(v), 520, 44, lv === 2 ? 30 : 38, '#ffffff', 'right', 5); G.text(G.unit(), 525, 44, 12, '#ffffff', 'left', 800);
    const rk = Math.min(1, me.rpm / 12500), bx = 446, by = 52, bw = 108, band = me.rpm > 9000 && me.rpm < 11800;
    if (lv < 2 && !(gears && drag)) {
      c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(bx, by, bw, 7, 3.5); c.fill();
      c.fillStyle = me.rpm > 12000 ? G.COL.RED : band ? G.COL.GREEN : G.COL.ORANGE; G.rr(bx, by, bw * rk, 7, 3.5); c.fill();
    }
    me.letra = lv === 0 || gears && lv === 1 && !drag; // debajo va una línea de texto: los rombos de la Zona Azul se bajan
    if (lv === 0) G.text((gears ? 'Marcha ' + me.gear + ' · ' : 'Automática · ') + Math.round(me.rpm / 100) * 100 + ' rpm', bx, by + 20, 12, band ? G.COL.GREEN : G.COL.MUTED, 'left', 800);
    else if (gears && lv === 1 && !drag) G.text('Marcha ' + me.gear, bx, by + 20, 12, band ? G.COL.GREEN : G.COL.MUTED, 'left', 800);
    // v0.71: temperatura del motor (y el tiempo que hace). En MÍNIMO solo si se calienta
    if (lv < 2 || me.temp > 0.6) {
      const tk = Math.min(1, me.temp), tc = me.temp > 0.85 ? G.COL.RED : me.temp > 0.65 ? G.COL.ORANGE : '#6dd3ff', tx = 566, ty = 14;
      c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(tx, ty, 8, 30, 4); c.fill(); c.fillStyle = tc; G.rr(tx, ty + 30 * (1 - tk), 8, 30 * tk, 4); c.fill();
      c.beginPath(); c.arc(tx + 4, ty + 33, 5.5, 0, 7); c.fill();
      if (wx && wx.ico && lv < 2) G.text(wx.ico, tx + 16, ty + 12, 12, '#fff', 'left', 700);
    }
    c.restore();
  }
  function hud(c, r) {
    const me = r.me;
    if (!r.res) {
      G.button(8 + G.PL, 6, 38, 30, '‹', 'ghost', () => { if (r.nc && r.nc.n > 0) { G.Noche.fin(r, 1); return; } if (r.cop && !r.nc && !r.jf) endChase(true); /* v2.0: dejar el reto de la Inspectora no es que te pille la policía */ silence(); sirenOff(); if (r.opt.city) { startCity(r.opt.city); return; } const sm = r.opt.pique && r.opt.pique.sem; const mp = r.jf && r.opt.mapa && G.Barrio && G.Barrio.on; R0 = null; G.mode = sm ? 'semana' : mp ? 'barrio' : HUB(); }, 24);
      if (G.Clip) G.Clip.button(W - 22 + G.PR, 22, 14); // v0.70: guardar los últimos segundos como clip
      const manual = isDrag(r) && me.sp.gears && !arrSet().cambio, four = !!r.pack && G.Manos.on, aga = isDrag(r) && G.Manos.on && me.wheelie <= 0.02 && me.vx > 3; // v1.06: con la ayuda no sale el botón de marcha
      if (!four) pad(c, 'up', '⤴', me.air ? 'ATRÁS' : 'LEVANTA', inp.up, 'rgba(61,139,255,.85)');
      pad(c, 'down', aga ? 'AGA' : '⬇', me.air ? 'ADELANTE' : me.wheelie > 0.02 ? 'BAJA' : aga ? 'AGÁCHATE' : 'FRENA', inp.down, aga ? 'rgba(127,208,255,.85)' : 'rgba(255,90,110,.85)');
      if (four) { const fl = inp.laneFlash > G.clock; pad(c, 'lup', '▲', 'CARRIL', fl && inp.laneK < 0, 'rgba(255,210,60,.9)'); pad(c, 'ldn', '▼', 'CARRIL', fl && inp.laneK > 0, 'rgba(255,210,60,.9)'); }
      const off = me.eng === false && !me.crash;
      pad(c, 'gas', off ? '🦵' : 'GAS', off ? 'PATADA' : me.burnT > 0 ? 'BURNOUT' : 'ACELERAR', inp.gas, off ? 'rgba(255,170,40,.95)' : 'rgba(43,184,109,.9)');
      if (manual) pad(c, 'shift', '▲', 'MARCHA', inp.shiftFlash > G.clock, 'rgba(255,198,26,.9)');
      else if (isDrag(r) && G.Manos.on && me.sp.tipo === 'scooter') pad(c, 'shift', 'ACO', 'ACOPLE', inp.shiftFlash > G.clock || (me.ac && me.ac.t >= 0 && !me.ac.h && G.Manos.juzga(me.ac.t) === 'azul'), 'rgba(31,139,255,.95)');
      if (r.mode === 'ciudad') { const fl = inp.laneFlash > G.clock; pad(c, 'lup', '▲', 'CARRIL', fl && inp.laneK < 0, 'rgba(255,210,60,.9)'); pad(c, 'ldn', '▼', 'CARRIL', fl && inp.laneK > 0, 'rgba(255,210,60,.9)'); }
      if (r.mode === 'salto') pad(c, 'trick', '🙌', me.noHands ? '¡SUELTA!' : 'SIN MANOS', inp.trick, 'rgba(255,79,163,.9)');
      else if (r.mode === 'cab') pad(c, 'trick', '🙌', ['POSTURA', '1 MANO', 'DE PIE'][me.post || 0], inp.trick, 'rgba(255,79,163,.9)'); // v1.02
      if (r.mode !== 'lec') gauges(c, me, r.wx, isDrag(r)); else G.Leccion.hud(c, r, k => layout()[k]);
      if (me.temp > 0.85 && !me.crash && me.eng !== false) { const p = 0.5 + 0.5 * Math.sin(G.clock * 14); G.text('🌡 ¡CALIENTE! Suelta gas', 560 + G.PR, 84, 13, `rgba(255,${90 + 100 * p | 0},90,1)`, 'right', 900, true); }
      if (me.seizeT > 0) { const p = 0.5 + 0.5 * Math.sin(G.clock * 30); G.outlined('¡⬇ EMBRAGUE!', W / 2, 152, 30, `rgba(255,${60 + 120 * p | 0},60,1)`, 'center', 6); }
      if (off && r.phase === 'go') { const p = 0.5 + 0.5 * Math.sin(G.clock * 6); G.outlined(me.seized ? 'MOTOR GRIPADO' : 'MOTOR APAGADO', W / 2, 146, 24, '#ffffff', 'center', 5);
        G.text(me.vx > 4 ? 'Pulsa GAS: arranque en marcha' : 'Pulsa 🦵 GAS para darle una patada' + (me.kicks ? ' (' + me.kicks + ')' : ''), W / 2, 164, 13, `rgba(255,${200 + 55 * p | 0},120,1)`, 'center', 900, true); }
      if (me.oilT > 0 && !me.crash) G.text('🛢 SIN AGARRE', W / 2, 166, 13, '#ffd84a', 'center', 900, true);
      if (manual && !G.Manos.on && me.rpm > 11300 && me.gear < 6 && !me.crash) { const p = 0.5 + 0.5 * Math.sin(G.clock * 20); const sb = layout().shift; G.outlined('¡CAMBIA!', sb[0] + sb[2] / 2, sb[1] - 12, 18, `rgba(255,${180 + 70 * p | 0},80,1)`, 'center', 4); }
      if (me.wheelie > 0.03 && !me.air && !me.crash) wheelGauge(c, me); // v1.02: indicador con zonas (forma y color)
    }
    if (isDrag(r)) G.Manos.hud(c, r);
    // marcador del modo
    if (r.mode === 'arr') {
      const D = 201.168, x0 = 120, w = 220, y = 14;
      c.fillStyle = 'rgba(0,0,0,.5)'; G.rr(x0 - 6, y - 8, w + 12, 30, 8); c.fill();
      for (const [b, col, yy] of [[r.rival, '#ff5a6e', y + 2], [me, G.COL.ORANGE, y + 12]]) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(x0, yy, w, 3); c.fillStyle = col; c.fillRect(x0, yy, w * Math.min(1, b.x / D), 3); c.beginPath(); c.arc(x0 + w * Math.min(1, b.x / D), yy + 1.5, 3.5, 0, 7); c.fill(); }
      G.text(rivN(r), x0 + w + 10, y + 7, 10, '#ff8a9a', 'left', 800); G.text('Tú', x0 + w + 10, y + 18, 10, G.COL.ORANGE, 'left', 800);
      if (r.phase === 'go') G.text(G.fmt(me.fin !== undefined ? me.fin : Math.max(0, r.t - r.goAt), me.fin !== undefined ? 3 : 2) + ' s', x0 - 12, y + 16, 13, me.fin !== undefined ? G.COL.GOLD : '#ffffff', 'right', 900);
      if (me.fin !== undefined && r.rival.fin !== undefined && !r.res) { const g = me.fin - r.rival.fin; G.outlined((g < 0 ? '−' : '+') + G.fmt(Math.abs(g), 3) + ' s', W / 2, 92, 22, g < 0 ? G.COL.GREEN : G.COL.RED, 'center', 4); } // v1.01: diferencia en meta
      if (r.phase === 'luces' && HO.lv < 2 && !r.jf && !r.opt.pique) { const P = PERF[RIVALES[r.opt.rival].pf]; G.tag(RIVALES[r.opt.rival].n + ' · ' + P.n + ': ' + P.t, W / 2, 168, 12, P.c); } // v1.01: cómo es tu rival
      if (r.phase === 'luces') { const hy = 120; G.outlined(r.lightT < 0.55 ? 'PREPARADO…' : 'ATENTO AL VERDE', W / 2, hy, 24, '#ffffff', 'center', 5); // v0.95: sin frases largas (solo la primera vez)
        if (me.burnT > 0) G.tag('Rueda ' + Math.round(me.tyre * 100) + ' % · suelta ⬇ al verde', W / 2, hy + 23, 12, '#ffb347');
        else if (r.hint) G.tag('Truco: mantén ⬇ + GAS para quemar rueda (más agarre)', W / 2, hy + 23, 12, '#ffffff'); }
      else if (r.t - r.goAt < 0.8 && !r.res) G.outlined('¡YA!', W / 2, 130, 40, G.COL.GREEN, 'center', 6);
    } else if (r.mode === 'banda') hud4(c, r);
    else if (r.mode === 'jefe') { /* abajo */ }
    else if (r.mode === 'cab') {
      const S = r.cs, v = r.cv, b = data().best, K = CABK(v); // v1.02: puntos, combo y récord del modo
      if (v === 'libre') G.text('∞', 60, 29, 18, '#c9a0ff', 'left', 900); else if (v === 'superv' && r.svOn) G.text('❤ 1', 60, 27, 15, '#ffb347', 'left', 900); // v1.06
      else G.text('⏱ ' + Math.max(0, Math.ceil(r.timeLeft)) + ' s', 60, 27, 15, r.timeLeft < 10 ? G.COL.RED : '#ffffff', 'left', 900);
      G.outlined(S.pts.toLocaleString('es-ES'), 196, 30, 22, '#ffffff', 'right', 4); G.text(S.mult > 1 ? 'PTS x' + G.fmt(S.mult, 1) : 'PTS', 200, 29, 10, S.mult > 1 ? G.COL.ORANGE : G.COL.INK, 'left', 900);
      if (r.opt.pique) G.textFit(r.opt.pique.sem ? G.Semana.hud(r) : r.opt.pique.name + ' · ' + G.Pique.marca(r.opt.pique), 246, 28, 15, 180, '#ffffff', 'left', 900); else if (HO.lv < 2 && v !== 'libre') G.text(v === 'superv' ? 'Récord ' + Math.round(b.cabSv || 0) + ' m' : 'Récord ' + Math.round(b[K] || 0).toLocaleString('es-ES') + (v === 'dist' ? ' · ' + Math.round(b.cab || 0) + ' m' : ''), 246, 27, 10.5, G.COL.INK, 'left', 800);
      if (r.cabNow > 0.5) { if (v === 'lento') { const fast = me.vx >= SLOW, sl = S.run ? S.run.slow : 0; G.outlined(G.fmt(sl, 1) + ' s', W / 2, 92, 30, fast ? '#ffb347' : G.COL.GOLD, 'center', 5); G.text(fast ? '¡MÁS DESPACIO!' : 'DESPACIO', W / 2, 106, 9.5, '#ffffff', 'center', 900); }
        else { G.outlined(mM(r.cabNow) + ' m', W / 2, 92, 30, G.COL.GOLD, 'center', 5); G.text('DE CABALLITO', W / 2, 106, 9.5, '#ffffff', 'center', 900); } } // v0.95: más pequeño
      else if (r.gates && r.gates[S.gi] && HO.lv < 2) { const g = r.gates[S.gi], dz = g.a - me.x; if (dz > 0) G.text('Zona ⤴ en ' + Math.round(dz) + ' m', W / 2, 100, 12, '#7dff9a', 'center', 900); }
      if (r.opt.elim && EL && HO.lv < 2) G.text(TR('ELIMINACIÓN') + ' · ' + TR('RONDA') + ' ' + EL.round + ' · ' + TR('quedáis') + ' ' + (EL.ai.filter(a => !a.out).length + 1), W / 2, 58, 10.5, G.COL.GOLD, 'center', 900); // v1.09
    } else if (r.mode === 'crono') cronoHud(c, r); // v1.09
    else if (r.nc) G.Noche.hud(c, r);
    else if (r.mode === 'ciudad' && !r.jf) cityHud(c, r);
    if (r.jf) G.Jefes.hud(c, r); // v2.0
    else if (r.mode === 'salto') {
      const C = CIRCUITOS[r.opt.circ];
      G.text('⏱ ' + Math.max(0, Math.ceil(r.timeLeft)) + ' s', 60, 27, 15, r.timeLeft < 15 ? G.COL.RED : '#ffffff', 'left', 900);
      G.outlined(r.score.toLocaleString('es-ES'), 230, 30, 22, '#ffffff', 'right', 4); G.text('PUNTOS', 234, 29, 10, G.COL.INK, 'left', 800);
      if (r.combo > 0) { G.outlined('+' + Math.round(r.combo).toLocaleString('es-ES') + (r.mult > 1 ? ' x' + r.mult : ''), W / 2, 92, 22, G.COL.ORANGE, 'center', 4); }
      const k = Math.min(1, Math.max(0, me.x / r.course.fin)); c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(120, 40, 200, 5, 2.5); c.fill(); c.fillStyle = G.COL.ORANGE; G.rr(120, 40, 200 * k, 5, 2.5); c.fill();
      const md = C.med.findIndex(v => r.score < v); if (HO.lv < 2) G.text(md < 0 ? '🥇 Oro asegurado' : medAt(md, C.med[md].toLocaleString(LOC())), 120, 58, 9.5, G.COL.MUTED, 'left', 800);
      if (me.air && me.airT > 0.3 && !me.crash && HO.lv < 2) G.text('AIRE ' + G.fmt(me.airT, 1) + ' s' + (Math.abs(me.rot) > 1 ? ' · ' + Math.round(Math.abs(me.rot) * 180 / Math.PI) + '°' : ''), W / 2, 112, 12, '#ffffff', 'center', 900);
    }
    // avisos (trucos). v0.95: más pequeños y que duran menos: solo el último va grande; el anterior, pequeño y sin subtítulo
    const LIFE = 1.4, vis = r.nc && r.nc.pide ? [] : r.pops.filter(p => r.t - p.at <= LIFE).slice(-2);
    let py = (r.mode === 'ciudad' ? 196 : r.mode === 'cab' ? 140 : 128) - Math.min(6, (r.t - (vis.length ? vis[vis.length - 1].at : r.t)) * 8);
    vis.slice().reverse().forEach((p, j) => {
      const age = r.t - p.at, old = j > 0, big = old ? 0.62 : 0.8, base = py + 20 * big;
      py = base + (p.sub && !old ? 20 : 6) * big + 4;
      const k = Math.min(1, age / 0.12), sc = big * (age < 0.12 ? 0.7 + 0.35 * k : age < 0.2 ? 1.05 - (age - 0.12) * 0.6 : 1), al = (age > LIFE - 0.35 ? (LIFE - age) / 0.35 : 1) * (old ? 0.7 : 1);
      c.save(); c.globalAlpha = Math.max(0, al); c.translate(W / 2, base); c.scale(sc, sc);
      G.outlined(p.t, 0, 0, 26, p.col, 'center', 6); if (p.sub && !old) G.text(p.sub, 0, 18, 12, '#ffffff', 'center', 800);
      c.restore();
    });
    while (r.pops.length && r.t - r.pops[0].at > LIFE) r.pops.shift();
    // primera vez en el modo: cómo se juega
    if (r.hint && !r.res && !(r.mode === 'ciudad' && me.eng === false)) { if (r.hint === true) r.hint = r.t + 0.001; const ht = r.t - r.hint; // v2.0: en la ciudad, primero se lee cómo arrancar
      // v0.95: una sola línea corta arriba (antes era un párrafo en mitad de la pantalla mientras jugabas)
      const T = { banda: ['4 CONTRA 4', 'Chupa rueda con ▲ ▼ y sal a adelantar: cada puesto suma'],
        arr: ['ARRANCÓN', G.Manos.on ? me.sp.gears ? 'GAS al verde · ▲ en la zona azul · agáchate en la recta' : 'GAS al verde · ACOPLE en la zona azul · agáchate en la recta' : 'GAS justo al verde'],
        cab: ['CABALLITOS', 'Mantén ⤴ para levantarla · la aguja en la zona verde'],
        ciudad: ['CIUDAD', '▲ ▼ cambia de carril · adelanta pegado para ganar dinero'],
        salto: ['SALTOS', '⤴ al final de la rampa · en el aire ⤴ ⬇ giran · cae recto'],
        crono: ['CONTRARRELOJ', 'Rueda arriba en los badenes · cae recto en los saltos'] }[r.mode]; // v1.12: faltaba el contrarreloj (fallaba la 1.ª vez)
      if (!T) r.hint = false; else { // v1.12: un modo sin consejo ya no rompe el marcador
      const life = r.mode === 'ciudad' ? 6 : 4.5, al = Math.min(1, ht / 0.3, (life - ht) / 0.5);
      c.save(); c.globalAlpha = Math.max(0, al); c.font = '800 13px "Saira Condensed",sans-serif';
      const tw = Math.min(450, c.measureText(G.L ? G.L(T[1]) : T[1]).width + 24), hcx = W / 2, hx = hcx - tw / 2, hy = r.mode === 'ciudad' ? 150 : isDrag(r) ? 196 : 66; // en la ciudad, debajo del mapa
      c.fillStyle = 'rgba(5,9,14,.8)'; G.rr(hx, hy, tw, 37, 4); c.fill(); c.fillStyle = G.COL.ORANGE; c.fillRect(hx, hy, 3, 37);
      G.text(T[0], hcx, hy + 14, 13, G.COL.GOLD, 'center', 900); G.textFit(T[1], hcx, hy + 30, 13, 430, '#ffffff', 'center', 800);
      c.restore();
      if (ht > life || (r.phase === 'go' && r.me.x > 40)) { r.hint = false; if (!r.opt.pique) (G.save.tut = G.save.tut || {})['moto_' + r.mode + (r.mode === 'ciudad' ? '2' : '')] = 1; Save.write(); }
      }
    }
  }
  function hud4(c, r) { // v0.79: barra con las 8 motos y los puntos de cada equipo en vivo
    const me = r.me, x0 = 120, w = 220, y = 12, B = r.jf ? r.jf.J && { n: r.jf.J.n, col: r.jf.J.col } : BANDAS[r.opt.banda | 0] || BANDAS[0], order = bandaOrder(r), pts = [0, 0];
    order.forEach((b, i) => { pts[b.team] += P4(i); });
    c.fillStyle = 'rgba(0,0,0,.5)'; G.rr(x0 - 6, y - 6, w + 12, 30, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(x0, y + 6, w, 3); c.fillStyle = '#fff'; c.fillRect(x0 + w - 1, y, 2, 15);
    for (const b of r.pack.concat([me])) { const k = Math.min(1, Math.max(0, (b.crash ? b.crash.x : b.x) / D4)), xx = x0 + w * k, yy = y + 7.5 + (b === me ? 0 : b.team ? 5 : -5);
      c.fillStyle = b.team ? B.col : MYCOL; c.globalAlpha = b.crash ? 0.35 : 1; c.beginPath(); c.arc(xx, yy, b === me ? 4.5 : 3, 0, 7); c.fill(); c.globalAlpha = 1;
      if (b === me) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); } }
    G.text('TU PEÑA ' + pts[0], x0, y + 21, 9.5, MYCOL, 'left', 900); G.text(pts[1] + ' ' + B.n.toUpperCase(), x0 + w, y + 21, 9.5, B.col, 'right', 900);
    const pos = order.indexOf(me) + 1; G.outlined(pos + 'º', x0 + w + 34, y + 22, 22, pos === 1 ? G.COL.GOLD : '#ffffff', 'center', 4);
    if (r.phase === 'go') G.text(G.fmt(Math.max(0, r.t - r.goAt), 2) + ' s', x0 - 12, y + 16, 13, '#ffffff', 'right', 900);
    if (r.phase === 'luces') { const hy = 120; G.outlined(r.lightT < 0.55 ? '4 CONTRA 4' : 'ATENTO AL VERDE', W / 2, hy, 24, '#ffffff', 'center', 5); G.tag('Contra ' + B.n, W / 2, hy + 24, 13, '#ffffff'); } // v0.95: más corto
    else if (r.t - r.goAt < 0.8 && !r.res) G.outlined('¡YA!', W / 2, r.hint ? 180 : 130, 44, G.COL.GREEN, 'center', 6);
  }
  function results(c, r) {
    const R2 = r.res, won = R2.k === 'jefe' && R2.win || ((R2.k === 'arr' || R2.k === 'banda') && R2.win) || (R2.k === 'salto' && R2.ok) || (R2.k === 'cab' && R2.best > 0) || (R2.k === 'crono' && R2.med > 0);
    const a = Math.min(1, (r.t - (r.resAt || (r.resAt = r.t)) - (won ? 1 : isDrag(r) && R2.why === 'fin' ? 0.5 : R2.k === 'noche' && !R2.sale ? 0.4 : 0)) / 0.3); // si ganas, primero se ve al piloto celebrarlo
    if (a <= 0) return;
    if (G.Clip && G.Clip.hold) G.Clip.hold(true); // v1.08: lo que se graba para la repetición acaba aquí
    if (!G.Resultado.on || R2.elim) { c.fillStyle = `rgba(3,6,10,${0.7 * a})`; c.fillRect(0, 0, W, H); }
    if (R2.pq) { G.Pique.resultado(c, r, R2, a); return; } if (R2.k === 'jefe') { G.Jefes.resultado(c, r, R2, a); return; } if (R2.k === 'noche') { G.Noche.resultado(c, r, R2, a); return; }
    if (R2.elim) { elimResults(c, r, R2, a); if (G.Clip && G.Clip.replayReady && G.Clip.replayReady()) G.button(158, 48, 32, 28, '⏪', 'ghost', () => G.Clip.replay('moto'), 13); return; } // v1.09
    const nv = G.Resultado.on; c.save(); c.globalAlpha = a; if (!nv) G.panel(150, 50, 340, 262);
    let title, col, lines = [];
    if (R2.k === 'arr') {
      title = R2.why === 'nula' ? 'SALIDA NULA' : R2.why === 'caida' ? 'TE HAS CAÍDO' : R2.why === 'gripada' ? '¡GRIPADA!' : R2.why === 'lento' ? 'NO SALISTE' : R2.win ? '¡GANAS!' : 'PIERDES'; col = R2.win ? G.COL.GREEN : G.COL.RED;
      if (R2.why !== 'fin') lines = [R2.why === 'nula' ? 'Has acelerado antes del verde.' : R2.why === 'gripada' ? 'Motor gripado: pon un chiclé más grande en el taller.' : R2.why === 'lento' ? (R2.far ? 'Te paraste antes de la meta.' : 'No llegaste a salir: pulsa GAS al verde.') : 'La rueda subió demasiado. Pulsa ⬇ para bajarla.'];
      if (R2.win && R2.why !== 'fin') lines.push((R2.first ? '🏆 Rival vencido · ' : 'Revancha · ') + '+' + G.money(R2.money));
    } else if (R2.k === 'banda') {
      title = R2.why === 'nula' ? 'SALIDA NULA' : R2.why === 'caida' ? 'TE HAS CAÍDO' : R2.why === 'gripada' ? '¡GRIPADA!' : R2.win ? '¡GANA TU PEÑA!' : 'GANA LA BANDA'; col = R2.win ? G.COL.GREEN : G.COL.RED;
      lines = ['Tu peña ' + R2.pts[0] + ' – ' + R2.pts[1] + ' ' + R2.bn, R2.why === 'fin' ? 'Llegas ' + R2.place + 'º (' + P4(R2.place - 1) + ' pts) · ' + G.fmt(R2.me || 0, 2) + ' s · ' + G.speed(R2.vmax) + ' ' + G.unit() : R2.why === 'nula' ? 'Has acelerado antes del verde.' : 'Sin puntos: tu peña corre con 3.'];
      if (R2.copa && R2.copa.done) title = R2.copa.win ? '🏆 ¡COPA GANADA!' : 'COPA PERDIDA'; // v1.06
      if (R2.money) lines.push((R2.copa ? (R2.copa.done && R2.copa.win ? '🏆 ' + TR(R2.copa.n) + ' · ' : '') : R2.first ? '🏆 Banda vencida · ' : R2.win ? 'Revancha · ' : '') + '+' + G.money(R2.money));
    } else if (R2.k === 'crono') { // v1.09
      const T = CRONO[R2.tr] || CRONO[0];
      title = R2.rec && !R2.first && !R2.newMed ? '¡NUEVO RÉCORD!' : R2.med ? R2.pl ? '¡PLATINO!' : ['', 'BRONCE', 'PLATA', '¡ORO!'][R2.med] : 'SIN MEDALLA'; col = R2.pl ? '#bdf3ff' : R2.rec && !R2.first ? G.COL.GOLD : ['#ffffff', '#d08a52', '#cfd8e2', G.COL.GOLD][R2.med];
      lines = [TR(T.n) + ' · ' + G.fmt(R2.t, 3) + ' s', R2.prev ? (R2.rec ? TR('Antes') + ': ' + G.fmt(R2.prev, 3) + ' s · −' + G.fmt(R2.prev - R2.t, 3) + ' s' : TR('Tu récord') + ': ' + G.fmt(R2.prev, 3) + ' s · +' + G.fmt(R2.t - R2.prev, 3) + ' s') : TR('Primera vuelta: ya tienes fantasma'),
        TR('Limpias') + ' ' + R2.ok + '/' + R2.n + ' · ' + (R2.pl ? TR('Todo perfecto') : R2.med < 2 ? medAt(R2.med, G.fmt(R2.L[R2.med], 1) + ' s') : (R2.med === 2 ? '🥇 ' : '💠 ') + G.fmt(R2.L[R2.med], 1) + ' s + ' + (R2.med === 2 ? RG.hacen(R2.n) : R2.n) + ' ' + TR('limpias')), 'Premio: +' + G.money(R2.money)];
      if (R2.rv) { lines.splice(1, 1, (R2.win ? TR('Ganas a') : TR('Pierdes contra')) + ' ' + R2.rv.name + ' · ' + (R2.win ? '−' : '+') + G.fmt(Math.abs(R2.t - R2.rv.t), 3) + ' s'); if (R2.win) { title = '¡LE GANAS!'; col = G.COL.GREEN; } } // v1.10
    } else if (R2.k === 'cab') {
      title = R2.rec || R2.recP ? '¡NUEVO RÉCORD!' : 'TIEMPO'; col = R2.rec || R2.recP ? G.COL.GOLD : '#ffffff'; // v1.02
      const P = 'Puntos: ' + (R2.pts || 0).toLocaleString('es-ES') + (R2.recP ? ' · ¡récord!' : ''), cmb = 'Mejor combo x' + G.fmt(R2.bestC || 1, 1) + ' · Limpios: ' + (R2.clean || 0) + ' / ' + (R2.runs || 0);
      lines = R2.v === 'lento' ? [P, 'Más tiempo despacio: ' + G.fmt(R2.slow || 0, 1) + ' s', cmb, 'Premio: +' + G.money(R2.money)]
        : R2.v === 'superv' ? ['Has aguantado ' + mM(R2.best) + ' m · ' + G.fmt(R2.bestS || 0, 1) + ' s' + (R2.rec ? ' · ¡récord!' : ''), P, 'Premio: +' + G.money(R2.money)]
        : R2.v === 'prec' ? [P, 'Zonas: arriba ' + (R2.up || 0) + ' · abajo ' + (R2.dn || 0) + ' de ' + (R2.gates || 0), cmb, 'Premio: +' + G.money(R2.money)]
        : [P, 'Más largo: ' + mM(R2.best) + ' m · ' + G.fmt(R2.bestS || 0, 1) + ' s' + (R2.recM ? ' · ' + TR('récord con esta moto') : ''), cmb, 'Premio: +' + G.money(R2.money)];
    } else {
      title = !R2.ok ? 'SE ACABÓ EL TIEMPO' : R2.med ? ['', 'BRONCE', 'PLATA', '¡ORO!'][R2.med] : 'SIN MEDALLA'; col = ['#ffffff', '#d08a52', '#cfd8e2', G.COL.GOLD][R2.med];
      lines = ['Trucos: ' + R2.score.toLocaleString('es-ES') + ' · Tiempo: +' + R2.bonus.toLocaleString('es-ES'), 'Total: ' + R2.total.toLocaleString('es-ES') + (R2.rec ? ' · ¡récord!' : ''), 'Caídas: ' + R2.crashes, 'Premio: +' + G.money(R2.money)];
    }
    if (nv) { c.restore(); resNuevo(c, r, R2, a, title, col, lines); return; }
    G.outlined(title, W / 2, 96, 34, col, 'center', 6);
    const arrFin = R2.k === 'arr' && R2.why === 'fin';
    if (arrFin) arrStats(c, R2); // v1.01: resultados completos del arrancón
    if (R2.k === 'banda' && R2.copa) G.textFit(TR(R2.copa.n) + ' · ' + TR('carrera') + ' ' + R2.copa.i + '/3 · ' + TR('tu peña') + ' ' + R2.copa.pts[0] + ' – ' + R2.copa.pts[1], W / 2, 126, 12, 320, G.COL.GOLD, 'center', 900);
    if ((R2.k === 'salto' || R2.k === 'crono') && R2.med) for (let i = 0; i < 3; i++) { c.globalAlpha = a * (i < R2.med ? 1 : 0.25); G.text('★', W / 2 - 30 + i * 30, 128, 26, i < R2.med ? G.COL.GOLD : '#556', 'center', 900); } c.globalAlpha = a;
    if (R2.k === 'banda') R2.rows.forEach((o, i) => { const x = W / 2 - 152 + (i % 4) * 76, y = 212 + Math.floor(i / 4) * 20; // clasificación
      G.rr(x, y - 11, 72, 16, 5); c.fillStyle = o.me ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; c.fill(); c.fillStyle = o.team ? R2.bcol : MYCOL; c.fillRect(x + 3, y - 8, 3, 10);
      G.text((i + 1) + ' ' + o.n, x + 9, y + 1, 9.5, o.me ? '#ffffff' : G.COL.INK, 'left', o.me ? 900 : 700); G.text(String(o.p), x + 68, y + 1, 9, o.team ? R2.bcol : MYCOL, 'right', 900); });
    lines.forEach((t, i) => G.text(t, W / 2, 150 + i * 22, 14, i === lines.length - 1 && /\+/.test(t) ? G.COL.GOLD : '#ffffff', 'center', 800));
    if (R2.xp && !arrFin) G.text('⭐ +' + R2.xp + ' XP DE PILOTO', W / 2, Math.min(244, 148 + lines.length * 22), 11, '#ffd36b', 'center', 900); // v0.97
    c.restore();
    const again = () => { const m = r.mode, o = Object.assign({}, r.opt, { vs: 0 }); start(m, o); }, back = () => { if (r.opt.city) { startCity(r.opt.city); return; } R0 = null; G.mode = m2back(r.mode, r.opt); };
    if (R2.k === 'crono' && R2.med && (r.opt.tr | 0) + 1 < CRONO.length) { G.button(166, 264, 96, 36, 'VOLVER', 'ghost', back, 15); G.button(270, 264, 96, 36, 'OTRA VEZ', 'ghost', again, 15); // v1.09
      G.button(374, 264, 100, 36, 'SIGUIENTE ›', 'primary', () => start('crono', { tr: (r.opt.tr | 0) + 1 }), 15); } else
    if (R2.k === 'banda' && R2.copa) { // v1.06: en la copa no hay revancha: se sigue o se vuelve (la copa queda a medias)
      const d = data(), CP = copaOf(r.opt.copa);
      if (!R2.copa.done && d.copa && CP) { G.button(176, 264, 136, 36, 'VOLVER', 'ghost', () => { R0 = null; G.mode = 'motoCopas'; }, 16); G.button(328, 264, 136, 36, 'SIGUIENTE ›', 'primary', () => start('banda', { banda: CP.b[d.copa.i], copa: CP.id, vs: 1 }), 16); }
      else G.button(252, 264, 136, 36, 'COPAS', 'primary', () => { R0 = null; G.mode = 'motoCopas'; }, 16);
    } else if (R2.k === 'banda' && R2.win && (r.opt.banda | 0) + 1 < BANDAS.length) {
      G.button(166, 264, 96, 36, 'VOLVER', 'ghost', back, 15); G.button(270, 264, 96, 36, 'REVANCHA', 'ghost', again, 15);
      G.button(374, 264, 100, 36, 'SIGUIENTE ›', 'primary', () => start('banda', { banda: (r.opt.banda | 0) + 1, vs: 1 }), 15);
    } else if (R2.k === 'arr' && R2.win && r.opt.rival + 1 < RIVALES.length && rivOk(r.opt.rival + 1, data())) {
      G.button(166, 264, 96, 36, 'VOLVER', 'ghost', back, 15); G.button(270, 264, 96, 36, 'REVANCHA', 'ghost', again, 15);
      G.button(374, 264, 100, 36, 'SIGUIENTE ›', 'primary', () => start('arr', Object.assign({}, r.opt, { rival: r.opt.rival + 1, vs: 1 })), 15);
    } else { G.button(176, 264, 136, 36, 'VOLVER', 'ghost', back, 16); G.button(328, 264, 136, 36, R2.k === 'arr' ? 'REVANCHA' : 'OTRA VEZ', 'primary', again, 16); }
    if (G.Clip && G.Clip.replayReady && G.Clip.replayReady()) G.button(158, 58, 32, 28, '⏪', 'ghost', () => G.Clip.replay('moto'), 13); // v1.08: repetición
    const cd = recCard(R2); if (cd && G.Card) G.button(arrFin ? 414 : 450, 58, 32, 28, '🃏', 'primary', () => G.Card.open(cd, 'moto'), 13); // v1.08: tarjeta de récord
    if (arrFin && G.Share) G.button(450, 58, 32, 28, '📤', 'ghost', () => { // v1.01: compartir tu tiempo
      G.Share.shareText(TR('Mi ⅛ de milla: ' + G.fmt(R2.me, 3) + ' s con mi ' + fullName(R2.bike)) + ' · ' + TR('¿Me ganas en Zona Azul?'), G.Share.SITE); }, 13);
  }
  function resNuevo(c, r, R2, a, title, col, lines) { // v2.0: el resultado que se lee en 2 segundos (js/resultado.js)
    const d = data(), otra = () => { G.Resultado.nuevo(); if (G.Ropero) G.Ropero.suelta(); start(r.mode, Object.assign({}, r.opt, { vs: 0 })); }, go = (m, o) => () => { G.Resultado.nuevo(); start(m, o); };
    let atras = () => { G.Resultado.nuevo(); if (G.Ropero) G.Ropero.suelta(); if (r.opt.city) { startCity(r.opt.city); return; } R0 = null; G.mode = m2back(r.mode, r.opt); }, sig = null, falta = null, extra = null, B = { atras, otra };
    const fin = R2.why === 'fin', o = { a, title, col, razon: G.Resultado.razon(r, R2), money: R2.money, z2: r.zx > 0 ? '+' + G.money(r.zx) + ' ' + TR('de ZONA AZUL') : '', botones: B, iconos: [], tag: '' };
    if (R2.k === 'arr') { const i = r.opt.rival, nx = i + 1 < RIVALES.length; falta = [d.liga < RIVALES.length ? `Te espera ${RIVALES[d.liga].n} · rival ${d.liga + 1} de ${RIVALES.length}` : TR('Has vencido a los 16'), d.liga / RIVALES.length];
      if (R2.win && nx && rivOk(i + 1, d)) sig = ['SIGUIENTE ›', go('arr', Object.assign({}, r.opt, { rival: i + 1, vs: 1 }))]; if (fin) o.datos = cc => arrStats(cc, R2); o.tag = R2.rec ? '¡RÉCORD PERSONAL!' : R2.recM ? '¡Récord con esta moto!' : ''; }
    else if (R2.k === 'banda') { const i = r.opt.banda | 0, cp = R2.copa; falta = [TR('Tu peña') + ' ' + R2.pts[0] + ' – ' + R2.pts[1] + ' ' + R2.bn + (cp ? ' · ' + TR(cp.n) + ' ' + cp.i + '/3' : ''), undefined];
      extra = cc => R2.rows.forEach((q, j) => { const x = 46 + (j % 4) * 138, y = 188 + (j >> 2) * 25; cc.fillStyle = q.me ? '#ffffff' : 'rgba(255,255,255,.08)'; cc.beginPath(); cc.moveTo(x + 6, y - 14); cc.lineTo(x + 132, y - 14); cc.lineTo(x + 126, y + 7); cc.lineTo(x, y + 7); cc.fill(); cc.fillStyle = q.team ? R2.bcol : MYCOL; cc.fillRect(x + 6, y - 11, 4, 15); G.textFit((j + 1) + ' ' + TR(q.n), x + 15, y + 2, 14, 82, q.me ? '#0b1026' : '#ffffff', 'left', 900); G.text(String(q.p), x + 122, y + 2, 14, q.me ? '#0b1026' : '#ffe14a', 'right', 900); });
      if (cp) { const CP = copaOf(r.opt.copa); B.otra = null; if (!cp.done && d.copa && CP) { sig = ['SIGUIENTE ›', go('banda', { banda: CP.b[d.copa.i], copa: CP.id, vs: 1 })]; B.atras = () => { R0 = null; G.mode = 'motoCopas'; }; } else sig = ['COPAS', () => { R0 = null; G.mode = 'motoCopas'; }]; }
      else if (R2.win && i + 1 < BANDAS.length) sig = ['SIGUIENTE ›', go('banda', { banda: i + 1, vs: 1 })]; }
    else if (R2.k === 'crono') { const m = R2.pl ? 4 : R2.med, need = m >= 4 ? 0 : m === 3 ? R2.n : m === 2 ? RG.hacen(R2.n) : 0; falta = m >= 4 ? [TR('Todo perfecto'), 1] : [TR(['Bronce', 'Plata', 'Oro', 'Platino'][m]) + ': ' + G.fmt(R2.L[m], 1) + ' s' + (need ? ' + ' + need + ' ' + TR('limpias') : ''), Math.min(1, R2.L[m] / R2.t) * (need ? 0.5 + 0.5 * Math.min(1, R2.ok / need) : 1)];
      if (R2.med && (r.opt.tr | 0) + 1 < CRONO.length) sig = ['SIGUIENTE ›', go('crono', { tr: (r.opt.tr | 0) + 1 })]; }
    else if (R2.k === 'salto') { const M = CIRCUITOS[r.opt.circ | 0].med, i = M.findIndex(v => R2.total < v); falta = i < 0 ? [TR('Oro asegurado'), 1] : [TR(['Bronce', 'Plata', 'Oro'][i]) + ': ' + M[i].toLocaleString(LOC()) + ' · ' + TR('llevas') + ' ' + R2.total.toLocaleString(LOC()), R2.total / M[i]]; o.tag = R2.rec ? '¡NUEVO RÉCORD!' : ''; }
    else if (R2.k === 'cab') { const b = d.best, K = R2.v === 'prec' ? 'cabPz' : R2.v === 'superv' ? 'cabSv' : R2.v === 'lento' ? 'cabSl' : 'cab', v = R2.v === 'prec' || R2.v === 'lento' ? R2.pts || 0 : R2.best, t = b[K] || v, u = R2.v === 'prec' || R2.v === 'lento' ? ' pts' : ' m';
      if (R2.v !== 'lento') falta = [R2.rec || R2.recP || b[K] > 0 && v >= t ? TR('Récord nuevo: a por el siguiente') : TR('Tu récord') + ': ' + Math.round(t).toLocaleString(LOC()) + u + ' · ' + TR('te faltan') + ' ' + Math.max(1, Math.round(t - v)).toLocaleString(LOC()) + u, v / Math.max(1, t)]; }
    if (!o.datos && lines.length > 1) o.datos = cc => lines.forEach((t, i) => G.textFit(t, 46, 96 + i * 32, 19, 548, '#ffffff', 'left', 800));
    if (r.rep < 0.95 && R2.money && !R2.first) o.tag = (o.tag ? TR(o.tag) + ' · ' : '') + TR('Repetida: paga menos'); // v2.0
    if (R2.xp) o.tag = (o.tag ? TR(o.tag) + ' · ' : '') + '+' + R2.xp + ' XP';
    const cd = recCard(R2), pk = G.Pique && G.Pique.on && r.pq ? r.pqh === undefined ? r.pqh = (R2.k !== 'arr' || fin) && G.Pique.ofrece(r) : r.pqh : null; if (pk) o.picar = () => G.Pique.pica(pk); else if (G.Share && R2.k === 'arr' && fin) o.iconos.push(['📤', () => G.Share.shareText(TR('Mi ⅛ de milla: ' + G.fmt(R2.me, 3) + ' s con mi ' + fullName(R2.bike)) + ' · ' + TR('¿Me ganas en Zona Azul?'), G.Share.SITE)]);
    if (cd && G.Card) o.iconos.push(['🃏', () => G.Card.open(cd, 'moto')]); if (G.Clip && G.Clip.replayReady && G.Clip.replayReady()) o.iconos.push(['⏪', () => G.Clip.replay('moto')]);
    o.falta = falta; o.extra = extra; B.sig = sig; G.Resultado.pinta(c, r, R2, o);
  }
  function recCard(R2) { // v1.08: datos de la tarjeta de récord (solo si hay récord en esta carrera)
    const d = data(), own = d.own[d.cur] || {}, base = { bike: d.cur, st: own.st, sub: fullName(d.cur) };
    if (R2.k === 'arr' && R2.why === 'fin' && (R2.rec || R2.recM)) return Object.assign(base, { bike: R2.bike, sub: fullName(R2.bike), title: R2.rec ? '¡NUEVO RÉCORD!' : '¡Récord con esta moto!', mode: 'ARRANCÓN · ⅛ DE MILLA', val: G.fmt(R2.me, 3) + ' s' });
    if (R2.k === 'cab' && (R2.rec || R2.recP)) { const V = CABV[R2.v] || CABV.dist;
      return Object.assign(base, { mode: TR('CABALLITOS') + ' · ' + TR(V.n), val: R2.rec ? mM(R2.best) + ' m' : (R2.pts || 0).toLocaleString((root.ZA && ZA.locale) || 'es-ES') + ' pts' }); }
    if (R2.k === 'crono' && R2.rec && !R2.first) return Object.assign(base, { mode: TR('CONTRARRELOJ') + ' · ' + TR((CRONO[R2.tr] || CRONO[0]).n), val: G.fmt(R2.t, 3) + ' s' }); // v1.09
    if (R2.k === 'salto' && R2.rec) { const C = CIRCUITOS[R0 && R0.opt ? R0.opt.circ | 0 : 0] || CIRCUITOS[0];
      return Object.assign(base, { mode: TR('SALTOS') + ' · ' + TR(C.n), val: R2.total.toLocaleString((root.ZA && ZA.locale) || 'es-ES') + ' pts' }); }
    return null;
  }
  const dif = g => g < 0.0005 ? TR('por los pelos') : TR('por') + ' ' + G.fmt(g, 3) + ' s'; // v2.0: nada de «ganas por 0,000 s»
  function arrStats(c, R2) { // v1.01: ganador, tiempo, reacción, 60 pies, parcial, velocidad final, cambios, récord y premio
    const rn = R2.rname, gap = R2.rv !== undefined ? Math.abs(R2.me - R2.rv) : 0;
    G.textFit(R2.rvFoul ? TR('Salida nula de ' + rn) + ' · ' + TR('ganas tú') : R2.rv === undefined ? TR(`${rn} ni ha llegado`) : (R2.win ? TR(`Ganas a ${rn}`) : TR(`${rn} te gana`)) + ' ' + dif(gap), W / 2, 124, 13, 320, '#ffffff', 'center', 800);
    const d = data(), cam = !R2.gears ? 'Automática' : R2.aid ? 'Ayuda' : R2.sh && R2.sh.n ? R2.sh.ok + ' / ' + R2.sh.n + (R2.lim > 0.3 ? ' · ' + TR('limitador') : '') : '—';
    const rows = [['Tu tiempo', G.fmt(R2.me, 3) + ' s'], [rn, R2.rvFoul ? 'NULA' : R2.rv !== undefined ? G.fmt(R2.rv, 3) + ' s' : '—'],
      ['Reacción', R2.react !== undefined ? G.fmt(R2.react, 3) + ' s' : '—'], ['60 pies', R2.t60 !== undefined ? G.fmt(R2.t60, 3) + ' s' : '—'],
      ['Mitad (1/16)', R2.t100 !== undefined ? G.fmt(R2.t100, 2) + ' s' : '—'], ['Velocidad final', G.speed(R2.vfin) + ' ' + G.unit()],
      ['Cambios buenos', cam], ['Tu récord', d.best.arr ? G.fmt(d.best.arr, 3) + ' s' : '—']];
    rows.forEach(([k, v], i) => { const x = i % 2 ? 330 : 166, y = 148 + Math.floor(i / 2) * 19;
      G.textFit(k, x, y, 10.5, 82, G.COL.MUTED, 'left', 700); G.textFit(v, x + 146, y, 11, 66, i === 7 && R2.rec ? G.COL.GOLD : '#ffffff', 'right', 900); });
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(320, 138, 1, 76);
    const tag = R2.rec ? '¡RÉCORD PERSONAL!' : R2.recM ? '¡Récord con esta moto!' : '';
    if (tag) G.text(tag, W / 2, 232, 12, G.COL.GOLD, 'center', 900);
    const pay = (R2.win ? (R2.first ? '🏆 ' : '') + '+' + G.money(R2.money) : '') + (R2.xp ? (R2.win ? ' · ' : '') + '⭐ +' + R2.xp + ' XP' : '');
    if (pay) G.text(pay, W / 2, 252, 12, G.COL.GOLD, 'center', 900);
  }
  const m2back = (m, o) => o && o.pique && o.pique.sem ? 'semana' : o && o.de === 'retos' ? 'nocheRetos' : o && o.mapa && G.Barrio && G.Barrio.on ? 'barrio' : m === 'crono' ? (o && o.rival ? 'cronoTop' : 'motoModos') : m === 'arr' ? 'motoArr' : m === 'banda' ? 'motoBanda' : m === 'salto' ? 'motoSaltos' : m === 'cab' ? 'motoCab' : HUB();

  // ---------- CIUDAD (v0.65): cuadrícula de 12 cruces y 17 calles, semáforos, tráfico, gente por la acera y policía ----------
  // Cada calle une dos cruces (a y b, [fila, columna]) y se puede recorrer en los dos sentidos (siempre se ve hacia la derecha).
  // Al llegar a un cruce eliges izquierda, recto o derecha. En el mapa: x = columna, y = fila (abajo = sur).
  const NODO = (r, c) => r * 4 + c;
  const urb = (L, seed) => { const p = [['llano', 40]]; let x = 40, i = seed; while (x < L - 50) { const d = 30 + ((i * 37) % 40); p.push(i % 3 ? ['llano', d] : ['badenes', 1 + (i % 2)]); x += i % 3 ? d : 8; i++; } p.push(['llano', 46]); return p; };
  const CALLES = [
    ['h00', [0, 0], [0, 1], 'Paseo marítimo', 'costa', 40, urb(260, 1), [130], []],
    ['h01', [0, 1], [0, 2], 'Puerto', 'puerto', 50, urb(300, 2), [], [{ at: 160, t: 'salto', circ: 2, n: 'Saltos del puerto' }]],
    ['h02', [0, 2], [0, 3], 'Muelle del faro', 'faro', 50, urb(240, 3), [180], []],
    ['h10', [1, 0], [1, 1], 'Gran Vía', 'ciudad', 50, urb(300, 4), [200], []],
    ['h11', [1, 1], [1, 2], 'Avenida Neón', 'neon', 50, urb(280, 5), [], [{ at: 140, t: 'cab', n: 'Caballitos de la avenida' }]],
    ['h12', [1, 2], [1, 3], 'Ronda Este', 'autopista', 80, urb(320, 6), [220], []],
    ['h20', [2, 0], [2, 1], 'Polígono', 'poligono', 0, [['llano', 130], ['llano', 120], ['rampa', 7, 1.2], ['llano', 70]], [], [{ at: 110, t: 'arr', n: 'Arrancón del polígono' }]],
    ['h21', [2, 1], [2, 2], 'Calle del Óxido', 'oxido', 50, urb(260, 7), [150], []],
    ['h22', [2, 2], [2, 3], 'La Fundición', 'fundicion', 60, urb(280, 8), [], []],
    ['v00', [0, 0], [1, 0], 'Cuesta del Mar', 'costa', 50, urb(220, 9), [], []],
    ['v01', [0, 1], [1, 1], 'Calle de la Lonja', 'puerto', 40, urb(220, 10), [110], []],
    ['v02', [0, 2], [1, 2], 'Calle del Canal', 'canal', 50, urb(240, 11), [], []],
    ['v03', [0, 3], [1, 3], 'Carretera del Faro', 'sierra', 70, [['llano', 90], ['olas', 3], ['llano', 120], ['olas', 2], ['llano', 80]], [60], []],
    ['v10', [1, 0], [2, 0], 'Parque', 'vega', 0, [['llano', 55], ['rampa', 8, 1.4], ['llano', 40], ['mesa', 7, 1.4, 6, 7], ['llano', 50], ['olas', 3], ['llano', 60]], [], [{ at: 30, t: 'salto', circ: 0, n: 'Saltos del parque' }], 1],
    ['v11', [1, 1], [2, 1], 'Calle Mayor', 'ciudad', 40, urb(230, 12), [120], []],
    ['v12', [1, 2], [2, 2], 'Cantera', 'barro', 0, [['llano', 55], ['olas', 3], ['llano', 50], ['rampa', 8, 1.6], ['llano', 50], ['olas', 2], ['llano', 60]], [], [{ at: 30, t: 'salto', circ: 1, n: 'Saltos de la cantera' }], 1],
    ['v13', [1, 3], [2, 3], 'Autovía', 'autopista', 90, [['llano', 200], ['llano', 150]], [250], []],
  ].map(([id, a, b, n, scene, lim, piezas, poli, car, tierra]) => ({ id, a: NODO(a[0], a[1]), b: NODO(b[0], b[1]), n, scene, lim, piezas, poli, car, tierra: !!tierra }));
  const CALLE = {}; CALLES.forEach(e => { CALLE[e.id] = e; e.len = build(e.piezas).len; });
  const NPOS = n => [12 + (n % 4) * 25.3, 8 + Math.floor(n / 4) * 23]; // posición del cruce en el minimapa (100 x 62)
  const URBANAS = { costa: 1, puerto: 1, faro: 1, ciudad: 1, neon: 1, oxido: 1, fundicion: 0.5, canal: 1, poligono: 0.4, autopista: 0 };
  const CITY = {};
  function tramo(e, dir) { // la calle e recorrida en el sentido dir (+1 de a a b, -1 de b a a), en coordenadas de ese recorrido
    const k = e + (dir > 0 ? '+' : '-'); if (CITY[k]) return CITY[k];
    const E = CALLE[e], P = dir > 0 ? E.piezas : E.piezas.slice().reverse(), C = build(P), L = C.len, f = v => dir > 0 ? v : L - v;
    return (CITY[k] = { id: k, e, dir, n: E.n, scene: E.scene, lim: E.lim, tierra: E.tierra, C, len: L, from: dir > 0 ? E.a : E.b, to: dir > 0 ? E.b : E.a,
      poli: E.poli.map(f), car: E.car.map(cr => Object.assign({}, cr, { at: f(cr.at) })), sal: [] });
  }
  const other = (E, n) => E.a === n ? E.b : E.a;
  const vec = (from, to) => [(to % 4) - (from % 4), Math.floor(to / 4) - Math.floor(from / 4)];
  function salidas(T) { // salidas del cruce al final de la calle: [{e, dir, giro: -1 izq / 0 recto / 1 der}]
    const h = vec(T.from, T.to), out = [];
    for (const E of CALLES) { if (E.id === T.e || (E.a !== T.to && E.b !== T.to)) continue;
      const v = vec(T.to, other(E, T.to)), giro = v[0] === h[0] && v[1] === h[1] ? 0 : v[0] === h[1] && v[1] === -h[0] ? -1 : 1;
      out.push({ e: E.id, dir: E.a === T.to ? 1 : -1, giro }); }
    return out.sort((p, q) => p.giro - q.giro);
  }
  const defSalida = (T, list) => list.find(s => s.giro === 0) || list[0];
  function mapAt(T, x) { const A = NPOS(T.from), B = NPOS(T.to), k = Math.max(0, Math.min(1, x / T.len)); return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; }
  function route(T, x, dest) { // ruta más corta hasta la carrera dest = {e, at (en el sentido a→b)}: distancia y primera salida
    if (T.e === dest.e) { const at = T.dir > 0 ? dest.at : T.len - dest.at; if (at >= x - 1) return { d: at - x, first: null }; }
    const best = {}, q = [{ T, d: T.len - x, first: null }]; let out = null;
    while (q.length) {
      q.sort((p, r) => p.d - r.d); const s = q.shift(); if (out && s.d >= out.d) break;
      const key = s.T.id; if (best[key] !== undefined && best[key] <= s.d) continue; best[key] = s.d;
      for (const sl of salidas(s.T)) {
        const N = tramo(sl.e, sl.dir), first = s.first || sl;
        if (sl.e === dest.e) { const at = N.dir > 0 ? dest.at : N.len - dest.at, d = s.d + at; if (!out || d < out.d) out = { d, first }; }
        q.push({ T: N, d: s.d + N.len, first });
      }
    }
    return out;
  }
  function allCar() { const out = []; for (const E of CALLES) E.car.forEach((c, i) => out.push({ e: E.id, at: c.at, c, key: E.id + i })); return out; }
  const semaforo = n => { const t = (G.clock + n * 3.7) % 14; return t < 7 ? 'verde' : t < 9 ? 'ambar' : 'rojo'; };

  function startCity(st) {
    preload();
    st = st && st.e ? st : { e: 'h10', dir: 1, x: 5 }; if (st.noche && G.Clip && G.Clip.reset) G.Clip.reset();
    const d = data(), pre = st.noche && st.noche.presta, own = pre ? { up: pre.up, col: 0 } : d.own[d.cur] || { up: {}, col: 0 }, T = st.jefe ? G.Jefes.calle(st.jefe, tramo(st.e, 1)) : tramo(st.e, st.dir || 1);
    if (!st.jefe && !st.noche) d.best.city = (d.best.city | 0) + 1;
    const me = newBike(pre ? pre.id : d.cur, own.up, own.col, st.x, own.st, own.ch); me.sp.W *= 1 - (own.dmg || 0) * 0.0012; me.y = T.C.h(st.x); me.vx = st.v || 0; me.lane = me.laneF = st.lane !== undefined ? st.lane : 3;
    R0 = { mode: 'ciudad', opt: st.jefe ? { jefe: st.jefe, vs: st.vs, mapa: 1 } : st.noche ? { noche: st.noche } : {}, me, rival: null, course: T.C, scene: T.scene, tr: T, t: 0, phase: 'go', camX: st.x - 3, camY: 0, zoom: 1, parts: [], pops: [], shake: 0, slow: 1, slowT: 0,
      score: 0, combo: 0, mult: 1, comboT: 0, cabNow: 0, crashes: 0, res: null, cars: [], hint: HO.ay !== 0 && !((G.save.tut || {}).moto_ciudad2), want: null, fade: 0.6, cop: null, dest: st.dest || null, map: false,
      traffic: [], peds: [], spawnT: 0, near: 0, ncombo: 0, nbank: 0, nT: 0 };
    inp.gas = inp.up = inp.down = inp.trick = 0; inp.ids = {}; inp.hop = 0; inp.upAt = -9;
    Snd.init && Snd.init(); G.mode = 'moto'; Snd.music && Snd.music(false); G.Musica.toca(G.Musica.tema(R0));
    if (st.noche) { me.eng = true; G.Noche.nace(R0, st.noche); weather(R0); R0.fun = []; hazards(R0); populate(R0, true); return; }
    weather(R0); if (!st.v && !st.jefe && !st.enc) coldStart(me);
    if (st.jefe) { G.Jefes.nace(R0); presenta(R0); R0.haz = []; R0.fun = []; populate(R0, true); return; }
    populate(R0, true); hazards(R0); if (st.enc) newJob(R0, st.enc);
  }
  function goTramo(T, x) { // cambiar de calle sin parar
    const r = R0, me = r.me, dx = x - me.x;
    if (r.cop) r.cop.x += dx;
    for (const p of r.parts) p.x += dx;
    me.x = x; me.y = Math.max(me.y, T.C.h(x)); r.camX += dx; r.course = T.C; r.tr = T; if (G.Barrio && !r.nc) G.Barrio.entra(r); r.scene = T.scene; r.want = null; r.fade = 0.35; r.redRun = false;
    r.traffic = []; r.peds = []; populate(r, true); hazards(r); weather(r);
    r.streetT = r.t; // v0.95: sin aviso grande: se ilumina el cartel de la calle (arriba a la izquierda)
  }
  // tráfico (coches del juego en los dos carriles de enfrente) y gente por la acera
  const TCARS = ['nordik', 'bravo', 'civic', 'yaris', 'familia', 'cubo', 'viva', 'p205', 'r5t', 'cupra', 'xara', 'zephyr', 'monte', 'c10', 'express', 'samurai'];
  const TCOL = ['#e9e4f0', '#c8202c', '#1d4fbf', '#1c1c22', '#9aa1ab', '#f2c21b', '#2f8f4a', '#7a2b8f', '#e86a1c', '#5fb7e8'];
  const SKIN = ['#f1c7a5', '#d9a07a', '#a8714d', '#6e4429', '#f6d6bd'], HAIR = ['#1c140f', '#4a2c17', '#a8742f', '#e3c27a', '#777', '#b8322a'], ROPA = ['#d23b3b', '#2f6fd6', '#2fa25a', '#f2c230', '#8a3ffc', '#ffffff', '#222', '#e86ab0', '#24a6b8', '#ff8a2a'];
  function populate(r, all) {
    const T = r.tr, me = r.me, urbano = URBANAS[T.scene] !== undefined ? URBANAS[T.scene] : 0, R = r.nc && all ? G.Noche.azar(r.nc, 11) : () => G.Graba.az(r);
    if (T.tierra) return;
    // coches en los 4 carriles y en tu sentido (v0.68): más deprisa por los de arriba, más despacio por el de abajo
    const base = T.lim ? T.lim / 3.6 : 14, LV = [1.0, 0.86, 0.72, 0.58], /* v0.95: más despacio, para que los alcances y se vean */ dens = r.nc ? G.Noche.trafico(r.nc) : T.jefe ? 0.95 : T.scene === 'autopista' ? 1.4 : T.scene === 'poligono' ? 0.6 : 1;
    const vj = r.opt && r.opt.jefe || r.nc ? me.sp.vtop : 0, VL = ln => vj ? Math.max(6, vj - (18.7 - 14 * LV[ln]) * Math.pow(vj / 18.7, 0.25)) : base * LV[ln]; // con jefe, el tráfico va acorde con tu moto: cuesta lo mismo con todas
    for (let ln = 0; ln < 4; ln++) {
      // v0.95: solo cuentan los coches cercanos (antes contaban los que ya iban 200 m por delante y la calle se quedaba vacía)
      const mine = r.traffic.filter(c => c.ln === ln && c.x < me.x + 110), want = Math.round((all ? 3 : 2) * dens);
      let far = mine.reduce((m, c) => Math.max(m, c.x), me.x + (all ? -8 : 55)); // al empezar, el primero ya a la vista
      for (let i = mine.filter(c => c.x > me.x + 10).length; i < want; i++) { const x = far + 14 + R() * 40 / dens; if (x > T.len - 10) break; far = x;
        r.traffic.push(newCar(ln, x, VL(ln) * (0.9 + R() * 0.2), T, R)); }
    }
    // de vez en cuando uno más rápido que viene por detrás por los carriles de arriba
    // v0.95: y si vas despacio (o parado), te adelantan por cualquier carril a su velocidad
    if (!all && R() < (me.vx < base * 0.6 ? 0.7 : 0.3) * dens) { const slow = me.vx < base * 0.6, ln = slow ? (R() * 4) | 0 : R() < 0.6 ? 0 : 1, x = me.x - 32, v = slow ? VL(ln) * (0.9 + R() * 0.2) : Math.max(me.vx + 3, base * 1.15);
      if (x > (r.t < 20 ? -30 : 3) && v > me.vx + 1.5 && carsFree(r, ln, x - 8, x + CARL + 8)) r.traffic.push(newCar(ln, x, v, T)); }
    if (!urbano) return;
    const n = Math.round((all ? 14 : 2) * urbano);
    for (let i = 0; i < n; i++) r.peds.push({ x: (all ? me.x - 40 + R() * 160 : me.x + 70 + R() * 40), v: (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.7), kid: R() < 0.15, dog: R() < 0.08,
      skin: SKIN[(R() * SKIN.length) | 0], hair: HAIR[(R() * HAIR.length) | 0], top: ROPA[(R() * ROPA.length) | 0], legs: R() < 0.6 ? '#2a3a5c' : ROPA[(R() * ROPA.length) | 0], ph: R() * 6, react: 0 });
  }
  // v0.71: baches y manchas de aceite en la calzada. El bache te sacude (si llevas la rueda levantada la delantera lo salta);
  // el aceite quita agarre un segundo: si no sueltas el gas, al suelo.
  function hazards(r) {
    const T = r.tr; r.haz = []; r.fun = []; if (!r.nc) funEvents(r); if (T.tierra) return;
    const R = r.nc ? G.Noche.azar(r.nc, 12) : Math.random, n = Math.floor(T.len / 55);
    for (let i = 0; i < n; i++) { const x = 25 + R() * (T.len - 50); if (r.haz.some(h => Math.abs(h.x - x) < 12)) continue;
      r.haz.push({ x, ln: (R() * 4) | 0, k: R() < 0.68 ? 'bache' : 'aceite', w: 0.9 + R() * 0.7, s: (R() * 1e6) | 0 }); }
  }
  function hazardStep(r, dt) {
    const me = r.me; me.oilT = Math.max(0, (me.oilT || 0) - dt);
    if (me.oilT > 0 && me.thr && me.vx > 7 && !me.air) { me.oilW = (me.oilW || 0) + dt; if (me.oilW > 0.55) { crash(me, 'aceite'); return; } } else me.oilW = Math.max(0, (me.oilW || 0) - dt * 2);
    if (me.crash || me.air || !r.haz) return;
    const xf = me.x + me.sp.wb, ls = laneS(me.laneF);
    for (const h of r.haz) {
      if (Math.abs(me.laneF - h.ln) > 0.45) continue;
      const len = h.w * (h.k === 'aceite' ? 2 : 1) * ls;
      if (h.k === 'bache') {
        if (!h.f && xf > h.x && xf < h.x + len + 0.6) { h.f = 1; if (me.wheelie > 0.1) { h.skip = 1; } else bump(r, me, 1); }
        if (!h.r && me.x > h.x && me.x < h.x + len + 0.6) { h.r = 1; if (h.skip && r.nc) { acierto('limpio'); bump(r, me, 0.5); } else if (h.skip) { const pz = G.Eco.calle(r, 15); if (pz) Save.earn(pz); pop('¡BACHE SALTADO!', 'Con la rueda arriba · +' + G.money(pz), '#9fe8ff'); bump(r, me, 0.5); } else bump(r, me, 0.8); if (me.crash) return; }
      } else if (!h.r && me.x > h.x && me.x < h.x + len && !(r.nc && r.nc.m.agua)) { h.r = 1; me.oilT = 1; me.oilW = 0; pop('¡ACEITE!', '¡Suelta el gas!', '#ffd84a'); G.vib && G.vib([20, 20, 20]); }
    }
  }
  const OUCH = ['¡Mis riñones!', 'El ayuntamiento, gracias', '¡Ay, la espalda!', 'Eso ha dolido', '¿Esto es un cráter?'];
  function bump(r, me, k) {
    me.sqv = Math.max(me.sqv || 0, (3 + me.vx * 0.35 * k) / Math.sqrt(me.sp.cl.tr)); shake(2 + me.vx * 0.15 * k); sfx('bache', Math.min(0.85, 0.3 + me.vx * 0.03), 'golpe'); G.vib && G.vib(25);
    if (me.vx > 8) me.vx *= 1 - 0.05 * k;
    if (k >= 1 && me.vx > 18 && me.sp.susp * me.sp.cl.bump < 0.65 && G.Graba.az(r) < 0.4) { crash(me, 'bache'); return; } // v1.04: enduro y trail aguantan más
    if (r.job) pizzaHit(k >= 1 ? 8 : 4);
    if (k >= 1 && (r.ouchT || 0) < r.t) { r.ouchT = r.t + 6; pop('¡BACHE!', OUCH[(Math.random() * OUCH.length) | 0], '#ffb347'); }
  }
  function drawHazard(c, r, h) {
    const sx = X(h.x); if (sx < G.X0 - 80 || sx > G.X1 + 80) return;
    const ls = laneS(h.ln), gy = lerpL(LG, h.ln) - 4 * ls, len = h.w * (h.k === 'aceite' ? 2 : 1) * PPM * ls, cx = sx + len / 2, ry = 6.5 * ls;
    c.save();
    if (h.k === 'bache') { // bache: parche de asfalto claro con el agujero oscuro y grietas
      c.fillStyle = 'rgba(128,128,136,.75)'; c.beginPath(); c.ellipse(cx, gy, len / 2 + 5, ry + 2.5, 0, 0, 7); c.fill();
      c.fillStyle = '#0b0b0e'; c.beginPath(); c.ellipse(cx, gy + 0.5, len / 2, ry, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(cx, gy + ry * 0.45, len / 2.4, ry * 0.35, 0, 0, 7); c.fill();
      const rr = rnd(h.s); c.strokeStyle = 'rgba(30,30,34,.9)'; c.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) { const a = i < 2 ? sx - 3 : sx + len + 3, d = i < 2 ? -1 : 1; c.beginPath(); c.moveTo(a, gy); c.lineTo(a + d * (5 + rr() * 9), gy + (rr() - 0.5) * 9); c.stroke(); }
    } else { // aceite: mancha negra brillante con reflejos de arcoíris
      c.fillStyle = 'rgba(6,6,10,.88)'; c.beginPath(); c.ellipse(cx, gy, len / 2, ry, 0, 0, 7); c.fill();
      c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(sx, gy, sx + len, gy);
      g.addColorStop(0, 'rgba(255,60,200,.45)'); g.addColorStop(0.35, 'rgba(60,200,255,.5)'); g.addColorStop(0.7, 'rgba(255,230,60,.4)'); g.addColorStop(1, 'rgba(120,255,120,.35)');
      c.fillStyle = g; c.beginPath(); c.ellipse(cx, gy - 0.5, len / 2.3, ry * 0.6, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(cx - len * 0.15, gy - ry * 0.35, len * 0.08, 1.2, 0, 0, 7); c.fill();
    }
    c.restore();
  }

  // ---------- v0.72: LA VIDA DEL BARRIO (humor), REPARTO DE PIZZAS, CARNET POR PUNTOS Y DAÑOS ----------
  const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function pts() { // 12 puntos; se recupera 1 al día
    const d = data(), t = dayKey(); if (d.pts === undefined) d.pts = 12;
    if (d.ptsDay && d.ptsDay !== t && d.pts < 12) { const days = Math.max(1, Math.round((Date.parse(t) - Date.parse(d.ptsDay)) / 864e5) || 1); d.pts = Math.min(12, d.pts + days); }
    d.ptsDay = t; return d.pts;
  }
  function losePts(n, why) {
    if (R0 && R0.nc) return; const d = data(); d.pts = Math.max(0, pts() - n); pop('−' + n + ' PUNTOS DEL CARNET', why + ' · te quedan ' + d.pts, '#ff8a5a');
    if (d.pts === 0) { const fine = Math.min(G.save.money, G.Eco.on ? G.Eco.min(1.5) : 300); if (fine) Save.spend(fine); d.pts = 6; setTimeout(() => { pop('¡CARNET A CERO!', 'Depósito y curso de reciclaje: −' + G.money(fine) + ' · vuelves con 6', G.COL.RED); sfx('trombon', 0.35); }, 900); }
    Save.write();
  }
  function hurt(n) { if (R0 && (R0.nc || R0.duo || R0.opt.pique)) return; // daños de la moto: menos potencia hasta que Paco la arregla
    const d = data(), o = d && d.own[d.cur]; if (!o) return; const was = o.dmg || 0; o.dmg = Math.min(100, was + n * PF('mHurt'));
    if (was < 50 && o.dmg >= 50) setTimeout(() => pop('PACO: «TRÁEMELA AL TALLER»', 'La moto tiene muchos golpes: corre menos', '#ffb347'), 1200);
  }
  // --- personajes del barrio: palomas en la calzada, una abuela que cruza, el perro del vecino y el vecino que riega
  const FUN = ['palomas', 'abuela', 'perro', 'riego'];
  function funEvents(r) {
    const T = r.tr; r.fun = []; if (T.tierra) return; const R = Math.random, n = 1 + (R() < 0.6 ? 1 : 0) + (T.len > 260 ? 1 : 0);
    for (let i = 0; i < n; i++) { const x = 45 + R() * (T.len - 90); if (r.fun.some(f => Math.abs(f.x - x) < 40)) continue;
      const k = FUN[(R() * FUN.length) | 0]; r.fun.push({ k, x, ln: (R() * 4) | 0, lnF: 3.7, st: 0, t: 0, ph: R() * 6 }); }
  }
  const laneYX = f => f < 0 ? LG[0] + f * 24 : f > 3 ? LG[3] + (f - 3) * 25 : lerpL(LG, f), laneSX = f => laneS(Math.max(0, Math.min(3, f)));
  const ABU = ['«¡GAMBERRO! ¡Se lo digo a tu madre!»', '«¡En mis tiempos se iba andando!»', '«¡Que te conozco, Manolito!»', '«¡Sinvergüenza, que llevo huevos!»'];
  function funStep(r, dt) {
    const me = r.me; if (!r.fun) return;
    for (const f of r.fun) {
      f.t += dt; f.ph += dt * 6;
      if (f.k === 'abuela') {
        if (f.st === 0 && me.x > f.x - 55) f.st = 1;
        if (f.st === 1) { f.lnF -= 0.36 * dt; if (f.lnF < -0.8) f.st = 2; }
        f.mad = Math.max(0, (f.mad || 0) - dt);
        if (f.st === 1 && !f.hit && !me.crash && f.lnF < 3.4 && f.lnF > -0.4) {
          const dl = Math.abs(me.laneF - f.lnF), front = me.x + me.sp.wb * laneS(me.laneF);
          if (dl < 0.55 && front > f.x - 0.3 && me.x < f.x + 0.5) { f.hit = 1; f.mad = 3;
            if (me.vx > 2) { me.vx = 0; shake(6); Snd.fx && Snd.fx('golpe', 0.4); G.vib && G.vib([30, 30, 30]); pop('¡LA ABUELA!', ABU[(Math.random() * ABU.length) | 0], '#ff8a5a'); sfx('derrape', 0.5); setTimeout(() => sfx('boing', 0.45), 350); losePts(2, 'Casi atropellas a una abuela'); if (r.job) pizzaHit(10); }
            f.lnF += me.laneF > f.lnF ? -0.6 : 0.6; }
          else if (!f.near && dl < 1.3 && Math.abs(front - f.x) < 1 && me.vx > 8) { f.near = 1; f.mad = 2; pop('ABUELA:', '«¡Más despacio, sinvergüenza!»', '#ffd0a0'); }
        }
      } else if (f.k === 'palomas') {
        if (!f.birds) { f.birds = []; for (let i = 0; i < 6; i++) f.birds.push({ dx: (i % 3) * 0.55 + Math.random() * 0.3, dy: (i / 3 | 0) * 0.3, vx: 0, vy: 0, ox: 0, oy: 0 }); }
        if (f.st === 0 && f.x - (me.x + me.sp.wb) < 5 && f.x - me.x > -1 && Math.abs(me.laneF - f.ln) < 1.4 && !me.crash) {
          f.st = 1; f.birds.forEach(b => { b.vx = (Math.random() - 0.3) * 90; b.vy = -60 - Math.random() * 70; }); sfx('palomas', 0.65);
          if (Math.abs(me.laneF - f.ln) < 0.6 && me.vx > 4) { pop('¡PALOMAZO!', 'Todas volando', '#e0e6ee'); G.Metas && G.Metas.ev('m_paloma');
            if (Math.random() < 0.3) { r.splat = r.t + 4; setTimeout(() => { pop('¡REGALITO DE PALOMA!', 'Justo en la visera…', '#ffffff'); sfx('splat', 0.9); }, 700); } }
        }
        if (f.st === 1) f.birds.forEach(b => { b.ox += b.vx * dt; b.oy += b.vy * dt; b.vy -= 25 * dt; });
      } else if (f.k === 'perro') {
        if (f.st === 0 && me.x > f.x && me.x < f.x + 4 && !me.crash) { if (me.vx < 9) { f.st = 1; f.dx = f.x; f.bite = 0; f.bk = r.t + 1; sfx('perro', 0.75); pop('¡EL PERRO DEL VECINO!', 'Acelera para librarte', '#ffb347'); } else f.st = 2; }
        if (f.st === 1) {
          f.dx = Math.min(me.x - 0.4, f.dx + 8.4 * dt); const gap = me.x - f.dx;
          if (r.t > f.bk) { f.bk = r.t + 0.9 + Math.random() * 0.9; sfx('perro', Math.max(0.15, 0.6 - gap * 0.02)); } // ladra mientras te persigue (más flojo cuanto más lejos)
          if (gap < 1.1) { f.bite += dt; if (f.bite > 1.2 && !f.bitten) { f.bitten = 1; pop('¡ÑAM!', 'Te ha mordido el pantalón', '#ff8a5a'); sfx('boing', 0.5); if (r.job) pizzaHit(10); G.vib && G.vib(30); } }
          if (gap > 28) { f.st = 2; const pz = G.Eco.calle(r, 10); if (pz) Save.earn(pz); pop('¡TE LIBRAS DEL CHUCHO!', '+' + G.money(pz), G.COL.GREEN); }
          else if (f.t > 40 || me.crash || f.dx < me.x - 60) f.st = 2;
        }
      } else if (f.k === 'riego') {
        if (!f.done && !me.crash && me.x + me.sp.wb > f.x && me.x < f.x + 1) { f.done = 1; me.temp = Math.max(0, me.temp - 0.3); r.wet = r.t + 3;
          pop('¡EL VECINO REGANDO!', 'Motor fresquito… y tú, empapado', '#9fe8ff'); sfx('agua', 0.5); for (let i = 0; i < 18; i++) part('agua', me.x + Math.random(), 1.2 + Math.random(), (Math.random() - 0.5) * 3, Math.random() * 2, 0.6, 1.5 + Math.random()); }
      }
    }
  }
  function drawFun(c, r, f) {
    const sx = X(f.k === 'perro' && f.st === 1 ? f.dx : f.x); if (sx < G.X0 - 120 || sx > G.X1 + 120) return;
    c.save();
    if (f.k === 'abuela') {
      const y = laneYX(f.lnF), k = laneSX(f.lnF);
      c.translate(sx, y); c.scale(k, k);
      c.fillStyle = '#3b6fb6'; G.rr(6, -16, 9, 12, 2); c.fill(); c.fillStyle = '#c93030'; c.fillRect(6, -12, 9, 2); c.fillRect(10, -16, 2, 12); // carrito de la compra
      c.fillStyle = '#222'; c.beginPath(); c.arc(8, -2, 2, 0, 7); c.arc(13, -2, 2, 0, 7); c.fill(); c.strokeStyle = '#888'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, -16); c.lineTo(17, -22); c.stroke();
      person(c, 0, 0, { skin: '#f1c7a5', hair: '#e9e9ee', top: '#8a4f9e', legs: '#4a3a5a', ph: f.st === 1 ? f.ph * 0.6 : 0, v: 1, react: 0 }, r.t);
      if (f.mad > 0) { const w = Math.sin(r.t * 18) * 0.6; c.strokeStyle = '#7a5230'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -28); c.lineTo(-2 + Math.sin(w) * 14, -28 - Math.cos(w) * 14); c.stroke(); // el bastón en alto
        G.text('¡!', 0, -50, 12, '#ff5a3a', 'center', 900); }
    } else if (f.k === 'palomas') {
      const y = LG[f.ln] - 2, k = laneS(f.ln);
      for (const b of f.birds || []) { const bx = sx + b.dx * PPM * k + b.ox, by = y - b.dy * 8 + b.oy; if (by < -20) continue;
        c.fillStyle = '#8b93a0'; c.beginPath(); c.ellipse(bx, by - 4 * k, 5 * k, 3.4 * k, 0, 0, 7); c.fill();
        c.fillStyle = '#5d6672'; c.beginPath(); c.arc(bx + 4.5 * k, by - 6.5 * k - (f.st ? 0 : Math.max(0, Math.sin(f.ph + b.dx * 9)) * 2.5 * k), 2.3 * k, 0, 7); c.fill();
        c.fillStyle = '#e0a040'; c.fillRect(bx + 6.5 * k, by - 6.8 * k, 2 * k, 1 * k);
        if (f.st) { const fl = Math.sin(r.t * 30 + b.dx * 7) * 6 * k; c.strokeStyle = '#a7aeb9'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx - 4 * k, by - 4 * k - fl); c.lineTo(bx, by - 4 * k); c.lineTo(bx + 3 * k, by - 4 * k - fl); c.stroke(); } }
    } else if (f.k === 'perro') {
      const run = f.st === 1, y = run ? laneYX(r.me.laneF) + 2 : 233, k = run ? laneS(r.me.laneF) * 1.3 : 1, leg = run ? Math.sin(r.t * 26) * 3 : 0;
      c.translate(sx, y); c.scale(k, k); c.fillStyle = '#8a5a2b';
      G.rr(-9, -10, 16, 7, 3); c.fill(); c.beginPath(); c.arc(8, -11, 4, 0, 7); c.fill(); c.fillStyle = '#5a3a1b'; c.fillRect(9, -16, 3, 5); // cuerpo, cabeza, oreja
      c.fillStyle = '#8a5a2b'; c.fillRect(-8 + leg, -4, 2.5, 4); c.fillRect(4 - leg, -4, 2.5, 4); c.strokeStyle = '#8a5a2b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -9); c.lineTo(-13, -13 + Math.sin(r.t * 20) * 2); c.stroke();
      c.fillStyle = '#111'; c.beginPath(); c.arc(11.5, -11, 1.2, 0, 7); c.fill();
      if (run && Math.floor(r.t * 2.5) % 2 === 0) G.text('¡GUAU!', 4, -22, 10, '#ffffff', 'center', 900, true);
    } else if (f.k === 'riego') {
      const top = 150; c.fillStyle = '#3a3f48'; c.fillRect(sx - 18, top, 36, 5); c.strokeStyle = '#6b717c'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(sx - 16 + i * 8, top); c.lineTo(sx - 16 + i * 8, top - 12); c.stroke(); }
      c.fillStyle = '#e0b090'; c.beginPath(); c.arc(sx - 4, top - 17, 5, 0, 7); c.fill(); c.fillStyle = '#4a6a3a'; c.fillRect(sx - 9, top - 12, 10, 12);
      if (!f.done || r.t < (r.wet || 0)) { c.strokeStyle = 'rgba(150,200,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx + 2, top - 6); c.quadraticCurveTo(sx + 30, top + 10, sx + 26, LG[3] - 10); c.stroke();
        c.fillStyle = 'rgba(170,215,255,.7)'; for (let i = 0; i < 6; i++) { const t = (r.t * 1.6 + i / 6) % 1; c.beginPath(); c.arc(sx + 2 + 26 * t + Math.sin(i) * 3, top - 6 + (LG[3] - top) * t * t, 1.6, 0, 7); c.fill(); } }
      c.fillStyle = 'rgba(150,200,255,.25)'; c.beginPath(); c.ellipse(sx + 26, LG[3] - 2, 26, 5, 0, 0, 7); c.fill(); // charco
    }
    c.restore();
  }
  // --- REPARTO: pide una pizza, llévala a la puerta del cliente antes de que se enfríe. Golpes, caídas, saltos y stoppies la estropean.
  const CLIENTES = ['Doña Paqui', 'El Tito', 'Los del 3.º B', 'Manoli', 'Un tal Kevin', 'La abuela Remedios', 'El del gimnasio', 'Toñi, la del bar', 'Un youtuber', 'Don Anselmo', 'La vecina cotilla', 'Un estudiante sin blanca'];
  const PIZZAS = ['barbacoa', 'cuatro quesos', 'con piña (polémica)', 'margarita', 'carbonara', 'de atún', 'kebab-pizza', 'familiar con extra de queso'];
  function newJob(r, enc) { // enc: encargo de Rosa (v2.0): repartos que pagan una mejora
    const me = r.me; let list = CALLES.filter(E => !E.tierra && E.id !== r.tr.e); if (enc) { const L = list.map(E => { const q = route(r.tr, me.x, { e: E.id, at: E.len / 2 }); return [E, q ? Math.abs(q.d - 900) : 9e9]; }).sort((a, b) => a[1] - b[1]).slice(0, 3); list = L.map(q => q[0]); }
    const E = list[(Math.random() * list.length) | 0];
    const job = { e: E.id, at: 30 + Math.random() * (E.len - 60), key: 'job', name: CLIENTES[(Math.random() * CLIENTES.length) | 0], pizza: PIZZAS[(Math.random() * PIZZAS.length) | 0], pz: 100, t0: r.t };
    const rt = route(r.tr, me.x, job), d = rt ? rt.d : 500; job.d = d; job.lim = Math.round(d / 8.5 + 25); job.pay = ECO() ? G.Eco.pedido(d) : Math.round((30 + d * 0.12) / 5) * 5;
    if (enc) { job.enc = enc; job.lim = Math.round(d / 5.5 + 45); job.pay = Math.ceil(enc.pago / enc.de); }
    r.job = job; r.dest = job; Snd.click && Snd.click();
    pop('🍕 PEDIDO: ' + job.name.toUpperCase(), 'Pizza ' + job.pizza + ' · ' + Math.round(d) + ' m · ' + job.lim + ' s', '#ffb347');
  }
  function pizzaHit(n, t) { const j = R0 && R0.job; if (!j) return; j.pz = Math.max(0, j.pz - n); if (t) setTimeout(() => pop(t, 'Pizza al ' + j.pz + ' %', '#ffb347'), 500); }
  function jobAt(r) { const j = r.job; return r.tr.e === j.e ? (r.tr.dir > 0 ? j.at : r.tr.len - j.at) : null; }
  function jobStep(r, dt) {
    if (r.encFin && r.t > r.encFin[0]) { const e = r.encFin[1]; r.encFin = null; silence(); R0 = null; G.Vecinos.hecho(e); return; }
    const j = r.job, me = r.me; if (!j) return;
    if (me.wheelie > 0.3 && !me.air) j.pz = Math.max(0, j.pz - 4 * dt);
    const left = j.lim - (r.t - j.t0);
    if (left <= 0 && j.enc) { j.lim += 60; pop('ROSA ESPERA', 'Tranquilo, llega cuando puedas', '#ffb347'); return; }
    if (left <= 0) { pop('PEDIDO CANCELADO', '«' + j.name + ': ya he cenado, gracias»', G.COL.RED); r.job = null; if (r.dest === j) r.dest = null; return; }
    const at = jobAt(r);
    if (at !== null && Math.abs(me.x - at) < 7 && me.vx < 4 && !me.crash) {
      const k = j.pz / 100, base = j.enc ? G.Vecinos.cobro(j.enc, j.pay) : Math.round(j.pay * (0.4 + 0.6 * k)), fast = left / j.lim, tip = !j.enc && j.pz >= 85 && fast > 0.3 ? Math.round(j.pay * 0.5 * fast / 5) * 5 : 0;
      const say = j.pz < 40 ? '«Esto parece una tortilla»' : j.pz < 75 ? '«Bueno… se come igual»' : tip ? '«¡Qué rápido, majo! Toma, para ti»' : '«Gracias, guapo»';
      Save.earn(base + tip); const d = data(); d.jobs = (d.jobs || 0) + 1; Save.write(); G.Metas && G.Metas.ev('m_reparto'); Snd.cash && Snd.cash(); if (tip) setTimeout(() => sfx('propina', 0.8), 250); else if (j.pz < 40) setTimeout(() => sfx('trombon', 0.3), 400);
      pop('¡ENTREGADA! +' + G.money(base + tip), j.name + ': ' + say + (tip ? ' · propina ' + G.money(tip) : ''), tip ? G.COL.GOLD : G.COL.GREEN);
      r.job = null; if (r.dest === j) r.dest = null;
      if (j.enc) { j.enc.n--; if (j.enc.n > 0) newJob(r, j.enc); else r.encFin = [r.t + 1.8, j.enc]; }
    }
  }
  function drawJob(c, r) { // el cliente en su puerta, con el cartel
    const j = r.job; if (!j) return; const at = jobAt(r); if (at === null) return; const sx = X(at); if (sx < G.X0 - 60 || sx > G.X1 + 60) return;
    const b = Math.abs(Math.sin(G.clock * 4)) * 4;
    c.fillStyle = '#5a3a24'; G.rr(sx - 14, 186, 28, 44, 3); c.fill(); c.fillStyle = '#ffd27a'; c.fillRect(sx - 10, 190, 20, 4); // la puerta
    person(c, sx + 18, 229, { skin: SKIN[j.name.length % SKIN.length], hair: HAIR[j.name.length % HAIR.length], top: ROPA[j.name.length % ROPA.length], legs: '#2a3a5c', ph: 0, v: -1, react: 1 }, r.t);
    c.fillStyle = 'rgba(255,170,40,.95)'; G.rr(sx - 34, 150 - b, 68, 24, 8); c.fill(); G.text('🍕 ' + j.name.split(' ').slice(-1)[0], sx, 166 - b, 10, '#fff', 'center', 900);
    const pl = 0.5 + 0.5 * Math.sin(G.clock * 5); c.fillStyle = `rgba(255,190,60,${0.15 + 0.25 * pl})`; c.fillRect(sx - 30, LG[0] - 6, 60, LG[3] - LG[0] + 12);
  }
  function drawBox(c, sx, sy, a, u) { // caja de reparto en el portabultos
    c.save(); c.translate(sx, sy); c.rotate(-a);
    c.fillStyle = '#d8312a'; G.rr(-0.3 * u, -1.32 * u, 0.5 * u, 0.42 * u, 3); c.fill(); c.strokeStyle = '#7a1410'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#ffd23a'; c.font = '900 ' + Math.round(0.2 * u) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('🍕', -0.05 * u, -1.04 * u);
    c.restore();
  }
  function newCar(ln, x, v, T, R) { R = R || (() => G.Graba.az(R0));
    return { ln, lnF: ln, x, v, vw: v, car: TCARS[(R() * TCARS.length) | 0], col: TCOL[(R() * TCOL.length) | 0], poli: R() < 0.07 && T.lim > 0, sig: 0, sigT: 0, chT: 2 + R() * 3, br: 0 }; }
  function carsFree(r, ln, x0, x1, skip) { return !r.traffic.some(c => c !== skip && (Math.abs(c.lnF - ln) < 0.7 || c.ln === ln) && c.x + carLen(c) > x0 && c.x < x1); }
  function laneFree(r, ln, x0, x1, skip) { // ni coches, ni tú, ni la policía en el carril ln entre x0 y x1
    const me = r.me, cp = r.cop;
    if ((Math.abs(me.laneF - ln) < 0.7 || me.lane === ln) && me.x + me.sp.wb > x0 && me.x - 0.5 < x1) return false;
    if (cp && Math.abs(cp.laneF - ln) < 0.7 && cp.x + 1.4 > x0 && cp.x < x1) return false;
    return carsFree(r, ln, x0, x1, skip);
  }
  // tráfico: cada coche sigue al de delante (o a ti), frena con las luces de freno y cambia de carril con el intermitente puesto
  function trafficStep(r, dt) {
    const me = r.me, T = r.tr, mx = me.crash ? me.crash.x : me.x;
    for (const c of r.traffic) {
      let gap = 1e9, lv = 0, byMe = false; const cl = carLen(c);
      for (const o of r.traffic) if (o !== c && Math.abs(o.lnF - c.lnF) < 0.6 && o.x > c.x) { const g = o.x - c.x - cl; if (g < gap) { gap = g; lv = o.v; } }
      if (Math.abs(me.laneF - c.lnF) < 0.6 && mx > c.x - 0.5) { const g = mx - 0.3 - c.x - cl; if (g < gap) { gap = g; lv = me.crash ? 0 : me.vx; byMe = true; } }
      let want = c.vw; if (gap < 18) want = Math.min(want, lv + Math.max(-5, (gap - 4) * 0.55));
      const dv = want - c.v; c.v = Math.max(0, c.v + Math.max(-9 * dt, Math.min(2.2 * dt, dv))); c.br = dv < -0.4 || c.v < 0.5 ? 1 : 0;
      c.chT -= dt;
      if (c.sig) { c.sigT -= dt; if (c.sigT <= 0) { const n = c.ln + c.sig; if (n >= 0 && n <= 3 && laneFree(r, n, c.x - 5, c.x + cl + 4, c)) c.ln = n; c.sig = 0; c.chT = 3 + G.Graba.az(r) * 3; } }
      else if (c.chT <= 0 && gap < 24 && lv < c.vw - 1.5 && !c.poli) {
        const d = G.Graba.az(r) < 0.5 ? -1 : 1; for (const dd of [d, -d]) { const n = c.ln + dd; if (n >= 0 && n <= 3 && laneFree(r, n, c.x - 7, c.x + cl + 8, c)) { c.sig = dd; c.sigT = 0.9; break; } }
        if (!c.sig) c.chT = 1;
      }
      c.lnF += Math.max(-1.4 * dt, Math.min(1.4 * dt, c.ln - c.lnF));
      c.x += c.v * dt;
      if (byMe && !me.crash) { const lim = me.x - 0.3 - cl; if (c.x > lim) { c.x = lim; c.v = Math.min(c.v, me.vx); }
        if (gap < 3 && c.v > 3 && (c.honkT || 0) < r.t) { c.honkT = r.t + 5; sfx('claxon_b', 0.22); } } // si le cierras el paso, te pita
    }
    r.traffic = r.traffic.filter(c => c.x > mx - 60 && c.x < T.len + 3 && c.x < mx + 160);
  }
  // tú entre los coches: choques, adelantamientos por los pelos (dan dinero en racha) y rebufo
  function cityTraffic(r, dt) {
    const me = r.me; if (r.nT > 0) { r.nT -= dt; if (r.nT <= 0) bankNear(r); }
    if (me.crash) { me.draft = 0; return; }
    const ls = laneS(me.laneF), hb = me.y - r.course.h(me.x), x0 = me.x - 0.2 * ls, x1 = me.x + (me.sp.wb + 0.35) * ls; let draft = 0;
    for (const c of r.traffic) {
      const dl = Math.abs(me.laneF - c.lnF), cl = carLen(c), ahead = x0 > c.x + cl ? 1 : 0;
      if (c.side === undefined) c.side = ahead;
      if (ahead && !c.side) { c.side = 1; if (dl > 0.45 && dl < 1.5 && me.vx - c.v > 2 && me.vx > 8) nearMiss(r, c); }
      else if (!ahead && c.side && x1 < c.x) c.side = 0;
      if (dl < 0.5 && x1 > c.x && x0 < c.x + cl) {
        if (hb > 1.25) { if (!c.jumped) { c.jumped = 1; const pz = r.nc ? 0 : G.Eco.calle(r, 100); if (pz) Save.earn(pz); if (r.nc) acierto('pelos'); pop('¡POR ENCIMA DEL COCHE!', r.nc ? '' : '+' + G.money(pz), G.COL.GOLD); } continue; }
        if (me.vx - c.v > 4.5 || x0 > c.x + 0.6) { crashCar(r, c); return; }
        me.vx = Math.min(me.vx, Math.max(0, c.v - 0.5)); me.x = c.x - (me.sp.wb + 0.36) * ls; shake(2.5); Snd.fx && Snd.fx('golpe', 0.35); G.vib && G.vib(15);
        if ((r.bumpT || 0) < r.t) { r.bumpT = r.t + 2.5; pop('¡CUIDADO!', 'Cambia de carril con ▲ ▼', '#ffb347'); }
      } else if (dl < 0.5 && c.x > x1 && c.x - x1 < 9 && me.vx > 8) draft = 1;
    }
    me.draft = (me.draft || 0) + (draft - (me.draft || 0)) * Math.min(1, dt * 2);
    if (draft && me.draft > 0.6 && !r.draftPop) { r.draftPop = 1; const tu = G.save.tut = G.save.tut || {}; if (!tu.rebufo) { tu.rebufo = 1; pop('REBUFO', 'Detrás del coche corres más', '#9fe8ff'); } } // v0.95: solo la primera vez
    if (!draft && me.draft < 0.1) r.draftPop = 0;
  }
  function crashCar(r, c) {
    const me = r.me; c.v *= 0.4; c.vw = Math.max(3, c.vw * 0.6); crash(me, 'coche');
    if (me.crash) { me.crash.vx = Math.min(me.crash.vx, c.v + 1.5); me.crash.vy += 1.5; if (me.crash.rid) me.crash.rid.vy += 2.5; }
    if (r.nbank) pop('RACHA PERDIDA', '−' + G.money(r.nbank), G.COL.RED); r.nbank = 0; r.ncombo = 0; r.nT = 0;
  }
  function nearMiss(r, c) {
    r.near++; r.ncombo++; G.Metas && G.Metas.ev('m_near'); const mult = Math.min(5, 1 + Math.floor((r.ncombo - 1) / 2)), wh = r.me.wheelie > 0.25; if (r.nc) { acierto('pelos'); Snd.fx && Snd.fx('roce', 0.4, 1 + Math.min(0.4, r.ncombo * 0.05)); r.nT = 3.5; pop(wh ? '¡CABALLITO ENTRE COCHES!' : '¡POR LOS PELOS!', '', wh ? '#ff4fa3' : G.COL.GOLD); G.vib && G.vib(12); return; } const p = G.Eco.calle(r, 12 * mult * (wh ? 2 : 1));
    r.nbank += p; r.nT = 3.5;
    acierto('pelos'); if (G.Zona.activa(R0)) Save.earn(p); // en la ZONA AZUL, el doble
    pop(wh ? '¡CABALLITO ENTRE COCHES!' : '¡POR LOS PELOS!', '+' + G.money(G.Zona.activa(R0) ? p * 2 : p) + (mult > 1 ? ' · x' + mult : ''), wh ? '#ff4fa3' : G.COL.GOLD);
    Snd.fx && Snd.fx('roce', 0.4, 1 + Math.min(0.4, r.ncombo * 0.05)); Snd.beep && Snd.beep(900 + Math.min(8, r.ncombo) * 110, 0.05); G.vib && G.vib(12);
  }
  function bankNear(r) {
    if (!r.nbank) return; Save.earn(r.nbank); Save.write(); if (r.ncombo >= 2) pop('RACHA DE ' + r.ncombo, '+' + G.money(r.nbank), G.COL.GREEN); Snd.cash && Snd.cash();
    r.nbank = 0; r.ncombo = 0; r.nT = 0;
  }
  function laneTo(d) { // ▲ (d = -1) al carril de arriba, ▼ (d = 1) al de abajo
    const r = R0; if (r && r.gr) G.Graba.toque(r, d < 0 ? 1 : 2); if (r && r.pack) { inp.laneFlash = G.clock + 0.15; inp.laneK = d; if (!r.res && G.Manos.carril(r, d)) { G.vib && G.vib(8); sfx('intermitente', 0.3); } return; }
    if (!lanesOn(r) || r.me.crash || r.res || r.map) return; const n = Math.max(0, Math.min(3, r.me.lane + d));
    inp.laneFlash = G.clock + 0.15; inp.laneK = d; if (n === r.me.lane) return; r.me.lane = n; G.vib && G.vib(8); sfx('intermitente', 0.35); // v0.78
  }
  let siren = null;
  function sirenOn(vol) {
    const c = Snd.ctx, b = sbuf('sirena'); if (!c || !b) return;
    if (!siren) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = b._ls; s.loopEnd = b._le; g.gain.value = 0; s.connect(g); g.connect(OUT('amb')); s.start(); siren = { s, g }; }
    siren.g.gain.setTargetAtTime(vol, c.currentTime, 0.1);
  }
  function sirenOff() { if (siren && Snd.ctx) { const s = siren; s.g.gain.setTargetAtTime(0, Snd.ctx.currentTime, 0.15); setTimeout(() => { try { s.s.stop(); } catch (e) {} }, 600); siren = null; } }
  function startChase(why) {
    const r = R0, me = r.me; if (r.cop || r.copCool > 0 || me.crash || (r.job && r.job.enc)) return; // en un encargo de Rosa, la patrulla te deja trabajar
    r.cop = { x: me.x - 26, v: me.vx * 0.5, t: 0, close: 0, lane: me.lane, laneF: me.lane, reT: 0.8 }; pop('¡POLICÍA!', why + ' · ¡despístala!', G.COL.RED); G.vib && G.vib(40);
  }
  function endChase(caught) {
    const r = R0; if (!r.cop) return; if (r.nc) { r.cop = null; r.copCool = 8; sirenOff(); G.Noche.poli(r, caught); return; }
    if (caught) { const fine = Math.min(G.save.money, ECO() ? G.Eco.min(0.6) : 150 + Math.round(r.me.sp.cv * 10)); if (fine > 0) Save.spend(fine); pop('¡TE HAN PILLADO!', 'Multa de ' + G.money(fine), G.COL.RED); r.me.vx = Math.min(r.me.vx, 2); losePts(4, 'Te ha pillado la policía'); }
    else { const pz = ECO() ? G.Eco.min(0.6) : 150; Save.earn(pz); G.Metas && G.Metas.ev('m_escape'); pop('¡LA HAS DESPISTADO!', '+' + G.money(pz), G.COL.GREEN); Snd.fx && Snd.fx('monedas', 0.4); }
    Save.write(); r.cop = null; r.copCool = 8; sirenOff();
  }
  function honk() {
    const d = data(), own = d.own[d.cur] || {}, R = R0; if (R && R.gr) G.Graba.toque(R, 10); if (!R || (R.honkT || 0) > R.t) return; R.honkT = R.t + 0.5; if (R.nc) G.Noche.pita(R); if (!(own.st && own.st.z && own.st.z.cla && G.RArte && G.RArte.pita(own.st.z.cla, 0.7))) hornPlay((own.st && own.st.claxon) || 'claxon_a', 0.7); if (G.Ropero) G.Ropero.ev('pita', 1); R.me.waveT = R.t + 1.3;
    if (R.peds) for (const p of R.peds) if (Math.abs(p.x - R.me.x) < 28) { p.react = 1.2; p.v = Math.sign(p.x - R.me.x || 1) * (2.2 + Math.random()); }
  }
  function cityLogic(dt) {
    const r = R0, me = r.me, T = r.tr;
    r.fade = Math.max(0, r.fade - dt); const J = r.jf; if (J) { G.Jefes.paso(r, dt, inp); if (r.res || R0 !== r) return; } else if (r.nc) { G.Noche.paso(r, dt, inp); if (r.res || R0 !== r) return; } else if (G.Barrio) G.Barrio.paso(r, dt);
    // semáforo al final de la calle
    const luz = J || r.nc ? 'verde' : semaforo(T.to);
    if (!r.redRun && me.x > T.len - 6 && me.x < T.len - 2 && luz === 'rojo' && me.vx > 3 && !T.tierra) {
      r.redRun = true; pop('¡SEMÁFORO EN ROJO!', '', G.COL.RED);
      if (T.poli.some(px => Math.abs(px - me.x) < 140) || r.traffic.some(c => c.poli && Math.abs(c.x - me.x) < 80)) startChase('Te has saltado un semáforo');
    }
    // cruce: sigues por la salida elegida (o recto)
    if (r.nc && me.x >= T.len && !me.crash) { G.Noche.cruza(r); return; }
    if (!J && me.x >= T.len && !me.crash) {
      const list = salidas(T), s = (r.want && list.find(o => o.e === r.want.e)) || defSalida(T, list), N = tramo(s.e, s.dir);
      if (r.cop && r.cop.t > 4 && (me.x - r.cop.x > 20 || N.tierra)) r.cop.lost = 1; // v0.94: antes, saltarte un rojo junto al cruce pagaba 150 € seguros
      if (G.Barrio) G.Barrio.cruza(r); goTramo(N, me.x - T.len); if (r.cop && r.cop.lost) endChase(false);
      return;
    }
    // policía: si te pasas del límite (o haces el caballito) cerca de una patrulla, te persigue
    const kmh = me.vx * 3.6; r.copCool = Math.max(0, (r.copCool || 0) - dt);
    if (!J && !r.nc && !r.cop && !r.copCool && !me.crash) {
      const near = T.poli.some(px => Math.abs(me.x - px) < 22) || r.traffic.some(c => c.poli && Math.abs(c.x - me.x) < 16);
      if (near && ((T.lim && kmh > T.lim + 8) || me.wheelie > 0.35)) startChase(me.wheelie > 0.35 ? 'Te han visto haciendo el caballito' : 'Ibas a ' + Math.round(kmh) + ' en una calle de ' + T.lim);
    }
    if (!J && r.cop) {
      const cp = r.cop, d0 = me.x - cp.x; cp.t += dt; if (cp.laneF === undefined) { cp.lane = cp.laneF = me.lane; cp.reT = 0.5; }
      const want = Math.min(r.nc ? Math.max(12, me.sp.vtop * 0.97) : 23, Math.max(6, me.vx + (d0 > 40 ? 3 : d0 > 10 ? 1.2 : 0.5)));
      cp.v += Math.max(-6, Math.min(5, want - cp.v)) * dt * 1.4;
      // v0.68: la patrulla busca tu carril, pero el tráfico la frena: zigzaguea entre los coches para despistarla
      cp.reT -= dt; if (cp.reT <= 0) { cp.reT = 0.7; if (carsFree(r, me.lane, cp.x - 3, cp.x + 6)) cp.lane = me.lane; }
      let blk = null; for (const c of r.traffic) if (Math.abs(c.lnF - cp.laneF) < 0.6 && c.x > cp.x && c.x - cp.x < 7.5 && (!blk || c.x < blk.x)) blk = c;
      if (blk) { cp.v = Math.min(cp.v, blk.v + Math.max(0, blk.x - cp.x - 3) * 0.6);
        for (const n of [cp.lane - 1, cp.lane + 1].sort((p, q) => Math.abs(p - me.lane) - Math.abs(q - me.lane))) if (n >= 0 && n <= 3 && carsFree(r, n, cp.x - 4, cp.x + 7)) { cp.lane = n; break; } }
      cp.laneF += Math.max(-3 * dt, Math.min(3 * dt, cp.lane - cp.laneF));
      cp.x = Math.min(cp.x + cp.v * dt, me.x - 1.6); cp.y = r.course.h(cp.x);
      const d = me.x - cp.x; sirenOn(Math.max(0.08, 0.55 - d * 0.004));
      if ((d < 2.6 && Math.abs(cp.laneF - me.laneF) < 0.6) || me.crash && (!r.nc || d < 12)) { cp.close += dt; if (cp.close > (me.crash ? 0.6 : 1.2)) endChase(true); } else cp.close = Math.max(0, cp.close - dt);
      if (d > 170 || cp.t > 40) endChase(false);
    }
    // tráfico y peatones
    me.laneF += Math.max(-dt * 4.5, Math.min(dt * 4.5, me.lane - me.laneF)); // cambiar de carril tarda un cuarto de segundo
    trafficStep(r, dt); cityTraffic(r, dt); hazardStep(r, dt); funStep(r, dt); jobStep(r, dt); if (R0 !== r) return;
    // v0.71: quemar rueda delante de la policía no es buena idea
    if (!J && !r.nc && !r.cop && !r.copCool && me.burnT > 1 && (T.poli.some(px => Math.abs(me.x - px) < 22) || r.traffic.some(c => c.poli && Math.abs(c.x - me.x) < 16))) startChase('Quemando rueda delante de la policía');
    for (const p of r.peds) { p.x += p.v * dt; p.ph += Math.abs(p.v) * dt * 3.2; if (p.react > 0) { p.react -= dt; if (p.react <= 0) p.v = Math.sign(p.v) * (0.7 + Math.random() * 0.5); } }
    r.peds = r.peds.filter(p => Math.abs(p.x - me.x) < 120);
    r.spawnT -= dt; if (r.spawnT <= 0) { r.spawnT = 1.2; populate(r, false); }
  }
  // ---- dibujo
  const TINT = {};
  function tinted(id, col) { // coche del juego (blanco) pintado de un color, con ruedas
    const k = id + col; if (TINT[k] !== undefined) return TINT[k];
    const im = img2('cars/' + id); const M = (root.CARMETA || {})[id]; if (!im || !M) return null;
    const cv = document.createElement('canvas'); cv.width = M.w; cv.height = Math.ceil(M.ground) + 2; const x = cv.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over';
    for (const [wx, wr, wy] of M.wheels) { x.fillStyle = '#121214'; x.beginPath(); x.arc(wx, wy, wr, 0, 7); x.fill(); x.fillStyle = '#9aa1ab'; x.beginPath(); x.arc(wx, wy, wr * 0.55, 0, 7); x.fill(); x.fillStyle = '#4a4f57'; x.beginPath(); x.arc(wx, wy, wr * 0.2, 0, 7); x.fill(); }
    return (TINT[k] = cv);
  }
  const IMG2 = {};
  function img2(path) { let i = IMG2[path]; if (!i) { i = IMG2[path] = new Image(); i.src = (root.SCENEIMG || {})[path + '.png'] || 'assets/' + path + '.png'; } return i.complete && i.naturalWidth ? i : null; }
  function person(c, x, y, p, t) { // persona de 30 px andando (o asustada si le pitas)
    const s = (p.kid ? 0.72 : 1) * 1.35, sw = Math.sin(p.ph) * (p.react > 0 ? 1.4 : 1), dir = p.v < 0 ? -1 : 1, jump = p.react > 0.9 ? -4 * Math.sin((1.2 - p.react) * 10) : 0;
    c.save(); c.translate(x, y + jump); c.scale(dir * s, s);
    c.strokeStyle = p.legs; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -12); c.lineTo(sw * 4, -1); c.moveTo(0, -12); c.lineTo(-sw * 4, -1); c.stroke();
    c.fillStyle = '#111'; c.fillRect(sw * 4 - 1, -2, 4, 2); c.fillRect(-sw * 4 - 1, -2, 4, 2);
    c.fillStyle = p.top; G.rr(-3.5, -24, 7, 13, 3); c.fill();
    c.strokeStyle = p.skin; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -21); c.lineTo(-sw * 4, -14); c.stroke();
    if (p.react > 0) { c.beginPath(); c.moveTo(0, -21); c.lineTo(3, -31); c.stroke(); }
    c.fillStyle = p.skin; c.beginPath(); c.arc(0.5, -28, 3.6, 0, 7); c.fill(); c.fillStyle = p.hair; c.beginPath(); c.arc(0, -29.5, 3.7, Math.PI * 1.05, Math.PI * 2.1); c.fill();
    if (p.dog) { c.fillStyle = '#8a5a2b'; c.fillRect(9, -6, 9, 4); c.fillRect(16, -9, 4, 4); c.fillRect(10, -2, 2, 2); c.fillRect(15, -2, 2, 2); c.strokeStyle = '#333'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(2, -16); c.lineTo(17, -8); c.stroke(); }
    c.restore();
    if (p.react > 0) G.text('!', x, y - 36 * s, 11, '#ffd21a', 'center', 900);
  }
  function crossStreet(c, X0) { // calle que cruza: asfalto que se aleja entre los edificios y paso de cebra
    const top = 186, rt = 228;
    c.fillStyle = '#2b2e34'; c.beginPath(); c.moveTo(X0 - 70, rt + 1); c.lineTo(X0 + 70, rt + 1); c.lineTo(X0 + 16, top); c.lineTo(X0 - 16, top); c.fill();
    c.fillStyle = '#8b8f97'; c.beginPath(); c.moveTo(X0 - 78, rt + 1); c.lineTo(X0 - 70, rt + 1); c.lineTo(X0 - 16, top); c.lineTo(X0 - 18, top); c.fill(); c.beginPath(); c.moveTo(X0 + 70, rt + 1); c.lineTo(X0 + 78, rt + 1); c.lineTo(X0 + 18, top); c.lineTo(X0 + 16, top); c.fill();
    c.fillStyle = 'rgba(255,215,90,.6)'; for (let i = 0; i < 6; i++) { const k = i / 6, y = rt - (rt - top) * k; c.fillRect(X0 - 1, y - 4 + k * 2, 2, 4 - k * 2); }
    c.fillStyle = 'rgba(240,240,240,.75)'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(X0 + i * 18 - 6, 236); c.lineTo(X0 + i * 18 + 6, 236); c.lineTo(X0 + i * 26 + 9, 354); c.lineTo(X0 + i * 26 - 9, 354); c.fill(); }
  }
  function cityWorld(c, r) {
    const T = r.tr, x0 = r.camX - (BX - G.X0) / PPM - 8, x1 = r.camX + (G.X1 - BX) / PPM / 0.7 + 8, me = r.me;
    // cruces (al principio y al final de la calle) con semáforo
    if (!T.tierra) for (const [cx, n] of [[0, T.from], [T.len, T.to]]) { if (cx < x0 - 4 || cx > x1 + 4) continue; crossStreet(c, X(cx)); }
    if (!T.tierra && T.len > x0 && T.len - 3 < x1) { const a = X(T.len - 3), luz = r.nc ? (r.nc.n + 1) % G.Noche.N.cada ? 'verde' : 'rojo' : semaforo(T.to);
      c.fillStyle = '#30343a'; c.fillRect(a - 2, 120, 4, 108); c.fillStyle = '#15171b'; G.rr(a - 9, 92, 18, 46, 4); c.fill();
      [['rojo', '#ff3048', 102], ['ambar', '#ffb020', 115], ['verde', '#2bdc6d', 128]].forEach(([k, col, y]) => { c.fillStyle = luz === k ? col : 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(a, y, 5, 0, 7); c.fill(); if (luz === k) { c.save(); c.globalAlpha = 0.35; c.beginPath(); c.arc(a, y, 10, 0, 7); c.fill(); c.restore(); } });
      const sl = X(T.len - 6); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(sl + 14, 244); c.lineTo(sl + 18, 244); c.lineTo(sl - 2, 348); c.lineTo(sl - 6, 348); c.fill(); }
    // gente por la acera (detrás de todo lo de la calzada)
    if (G.Barrio && !r.jf && !r.nc) G.Barrio.mundo(c, r, X);
    for (const p of r.peds) { const sx = X(p.x); if (sx > G.X0 - 20 && sx < G.X1 + 20) person(c, sx, 229, p, r.t); }
    // carteles de límite, arcos de carrera, patrullas aparcadas
    T.car.forEach(cr => {
      if (cr.at < x0 - 10 || cr.at > x1 + 10) return;
      const a = X(cr.at), y0 = Y(0), col = cr.t === 'arr' ? '#ff7a2f' : cr.t === 'cab' ? '#ff4f9a' : '#2fd6ff';
      c.fillStyle = col; c.fillRect(a - 60, y0 - 110, 8, 110); c.fillRect(a + 52, y0 - 110, 8, 110);
      G.rr(a - 66, y0 - 136, 132, 30, 8); c.fill(); G.text((cr.t === 'arr' ? '🏁 ' : cr.t === 'cab' ? '🔥 ' : '🚀 ') + cr.n.toUpperCase(), a, y0 - 117, 9.5, '#ffffff', 'center', 900);
      const pl = 0.5 + 0.5 * Math.sin(G.clock * 4); c.fillStyle = `rgba(255,255,255,${0.15 + 0.2 * pl})`; c.fillRect(a - 52, y0 - 4, 104, 4);
    });
    if (T.lim) for (let m = Math.ceil(x0 / 120) * 120; m < x1; m += 120) if (m > 15 && m < T.len - 15) { const a = X(m), y0 = 232; /* en la acera de arriba */ c.fillStyle = '#9aa3ad'; c.fillRect(a - 1.5, y0 - 70, 3, 70); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, y0 - 80, 13, 0, 7); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#d62b2b'; c.stroke(); G.text(String(T.lim), a, y0 - 76, 11, '#111', 'center', 900); }
    if (!r.cop) for (const px of T.poli) if (px > x0 && px < x1) copBike(c, r, px, 0, false, X(px), 236, 0.72); // aparcada en la acera de arriba
    drawJob(c, r);
  }
  function drawCar(c, r, cr) { // coche del tráfico en su carril, con luces de freno e intermitentes
    const sx = X(cr.x); if (sx < G.X0 - 260 || sx > G.X1 + 80) return;
    const ls = laneS(cr.lnF), gy = lerpL(LG, cr.lnF), fade = Math.max(0, Math.min(1, (r.tr.len + 3 - cr.x) / 6));
    if (fade <= 0) return; c.save(); c.globalAlpha = fade;
    if (cr.poli) { copBike(c, r, cr.x, 0, true, sx, gy, ls); c.restore(); return; }
    const im = tinted(cr.car, cr.col), M = (root.CARMETA || {})[cr.car]; if (!im || !M) { c.restore(); return; }
    const k = KCAR * ls, Lp = CARL * ls * PPM;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sx + Lp / 2, gy + 1, Lp * 0.56, 4.5 * ls, 0, 0, 7); c.fill();
    c.translate(sx, gy); c.scale(k, k); c.drawImage(im, 0, -M.ground);
    const LM = (root.LAMPMETA || {})[cr.car];
    if (LM && (G.calidad() || cr.br || cr.sig)) { c.globalCompositeOperation = 'lighter'; // en BAJO, solo las luces que avisan: freno e intermitente
      const glow = (px, py, col, rad) => { const g = c.createRadialGradient(px, py - M.ground, 1, px, py - M.ground, rad); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(px - rad, py - M.ground - rad, rad * 2, rad * 2); };
      glow(LM.r[0], LM.r[1], cr.br ? 'rgba(255,40,40,.95)' : 'rgba(255,40,40,.3)', cr.br ? 50 : 20);
      if (G.calidad()) glow(LM.f[0], LM.f[1], 'rgba(255,245,200,.35)', 26);
      if (cr.sig && Math.floor(G.clock * 3) % 2 === 0) { glow(LM.r[0] + 6, LM.r[1] - 10, 'rgba(255,170,30,.95)', 36); glow(LM.f[0] - 6, LM.f[1] - 8, 'rgba(255,170,30,.9)', 32); }
    }
    c.restore();
  }
  function cityActors(c, r) { // coches, policía y tú, del carril de lejos al de cerca (lo de delante tapa lo de detrás)
    const list = r.traffic.map(cr => [cr.lnF, () => drawCar(c, r, cr)]), cp = r.cop; if (r.nc) for (const v of r.nc.c.vallas) list.push([v.ln - 0.2, () => G.Noche.valla(c, v, X(v.x), Y(0) + laneDY(v.ln), laneS(v.ln))]);
    (r.haz || []).forEach(h => list.push([h.ln - 0.4, () => drawHazard(c, r, h)]));
    (r.fun || []).forEach(f => list.push([f.k === 'abuela' ? f.lnF - 0.05 : f.k === 'perro' && f.st === 1 ? r.me.laneF + 0.2 : f.ln - 0.3, () => drawFun(c, r, f)]));
    if (cp) { const lf = cp.laneF !== undefined ? cp.laneF : r.me.laneF; list.push([lf, () => copBike(c, r, cp.x, cp.y || 0, true, X(cp.x), Y(cp.y || 0) + laneDY(lf), laneS(lf))]); }
    list.push([r.me.laneF + 0.01, () => bike(c, r, r.me, false)]); for (const b of r.mu || []) list.push([b.laneF, () => bike(c, r, b, false)]);
    list.sort((p, q) => p[0] - q[0]).forEach(e => e[1]());
    const me = r.me; if (me.draft > 0.3 && !me.crash) { const y = Y(me.y) + laneDY(me.laneF) - 24; c.save(); c.globalAlpha = Math.min(0.6, me.draft * 0.6); c.strokeStyle = '#bfefff'; c.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) { const xx = X(me.x) - 30 - ((G.clock * 400 + i * 37) % 70), yy = y - 10 + i * 7; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 26, yy); c.stroke(); } c.restore(); }
  }
  function laneLines(c, r) { // las rayas entre carriles
    const off = ((r.camX * PPM) % 60 + 60) % 60; c.fillStyle = 'rgba(235,232,215,.6)';
    for (let i = 0; i < 3; i++) { const y = (LG[i] + LG[i + 1]) / 2 - 3, th = 1.6 + i * 0.5, sk = 6 - i * 2; for (let x = -off - 60 - Math.ceil(G.ox / 60) * 60; x < G.X1 + 60; x += 60) { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + 30 + sk, y); c.lineTo(x + 30, y + th); c.lineTo(x, y + th); c.fill(); } }
  }
  function copBike(c, r, x, y, on, sx0, sy0, k0) { // la moto de la patrulla (v0.66): dibujo propio con sus luces y el agente
    const mt = META().policia; if (!mt) return;
    const k1 = k0 || 1, s = PPM / PXM * k1, sx = sx0 !== undefined ? sx0 : X(x), sy = sy0 !== undefined ? sy0 : Y(y), rc = [mt.r[0], mt.r[1] + mt.r[2]];
    drawBike(c, 'policia', sx, sy, 0, s, { spin: (x || G.clock * 20) / 0.3, esc: 0, st: COPST, pose: on && Math.abs(Math.sin(G.clock * 0.7)) > 0.97 ? 4 : on ? 1 : 0 });
    const p = Math.floor(G.clock * (on ? 8 : 2)) % 2, L = mt.luces || [];
    L.forEach((l, i) => { if (!l) return; const lit = on ? (i === p) : (i === p && Math.floor(G.clock * 2) % 3 === 0), lx = sx + (l[0] - rc[0]) * s, ly = sy + (l[1] - rc[1]) * s;
      if (!lit) return; c.save(); c.globalCompositeOperation = 'lighter'; const R = (on ? 34 : 14) * k1, g = c.createRadialGradient(lx, ly, 1, lx, ly, R);
      g.addColorStop(0, i ? 'rgba(255,60,80,.95)' : 'rgba(70,140,255,.95)'); g.addColorStop(0.25, i ? 'rgba(255,48,72,.45)' : 'rgba(47,123,255,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(lx - R, ly - R, 2 * R, 2 * R); c.restore(); });
    if (!k0) { const lx = sx + (mt.f[0] - mt.r[0]) * s * 0.5; c.fillStyle = 'rgba(10,30,80,.85)'; G.rr(lx - 24, sy - mt.h * s * 1.32, 48, 12, 3); c.fill(); G.text('POLICÍA', lx, sy - mt.h * s * 1.32 + 9.5, 8, '#ffffff', 'center', 900); }
  }
  const COPST = { casco: '#f4f4f6', cascoR: '#1e5bff', chq: '#d8ff2a', pan: '#1c2a4a' }; // agente: casco blanco, chaleco amarillo flúor
  function minimap(c, r, x, y, w, h, big) {
    c.fillStyle = 'rgba(5,9,14,.78)'; G.rr(x, y, w, h, 8); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.stroke();
    const sx = (w - 16) / 100, sy = (h - 14) / 62, P = p => [x + 8 + p[0] * sx, y + 6 + p[1] * sy];
    for (const E of CALLES) {
      const A = P(NPOS(E.a)), B = P(NPOS(E.b)), cur = r.tr.e === E.id;
      c.strokeStyle = cur ? '#ffffff' : E.tierra ? 'rgba(201,150,90,.8)' : E.lim >= 80 ? 'rgba(120,170,255,.7)' : 'rgba(150,170,190,.6)'; c.lineWidth = big ? (cur ? 6 : 4) : (cur ? 3 : 2);
      c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
      if (big) { const vert = E.id[0] === 'v'; G.text(E.n, (A[0] + B[0]) / 2 + (vert ? 6 : 0), (A[1] + B[1]) / 2 - (vert ? 0 : 6), 8.5, '#cfe0f0', vert ? 'left' : 'center', 800); }
      for (const px of E.poli) { const k = px / E.len, q = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; c.fillStyle = '#2f7bff'; c.fillRect(q[0] - 2, q[1] - 2, 4, 4); }
    }
    for (let n = 0; n < 12; n++) { const q = P(NPOS(n)); c.fillStyle = big ? '#3a4250' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(q[0], q[1], big ? 4 : 2, 0, 7); c.fill(); }
    for (const a of allCar()) { const E = CALLE[a.e], A = P(NPOS(E.a)), B = P(NPOS(E.b)), k = a.at / E.len, q = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], dest = r.dest && r.dest.key === a.key;
      G.text(a.c.t === 'arr' ? '🏁' : a.c.t === 'cab' ? '🔥' : '🚀', q[0], q[1] + 4, big ? 15 : 10, '#fff', 'center', 900);
      if (dest) { c.strokeStyle = G.COL.GREEN; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], big ? 12 : 8, 0, 7); c.stroke(); }
      if (big) G.hit(q[0] - 16, q[1] - 16, 32, 32, () => { r.dest = r.dest && r.dest.key === a.key ? null : a; Snd.click && Snd.click(); }); }
    if (r.job) { const E = CALLE[r.job.e], A = P(NPOS(E.a)), B = P(NPOS(E.b)), k = r.job.at / E.len; G.text('🍕', A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k + 4, big ? 15 : 10, '#fff', 'center', 900); }
    if (r.cop) { const q = P(mapAt(r.tr, r.cop.x)); c.fillStyle = Math.floor(G.clock * 6) % 2 ? '#2f7bff' : '#ff3048'; c.beginPath(); c.arc(q[0], q[1], 3.5, 0, 7); c.fill(); }
    const me = P(mapAt(r.tr, r.me.x)), hv = vec(r.tr.from, r.tr.to), pl = 0.5 + 0.5 * Math.sin(G.clock * 6), R = big ? 7 : 5;
    c.save(); c.translate(me[0], me[1]); c.rotate(Math.atan2(hv[1], hv[0])); c.fillStyle = G.COL.ORANGE; c.beginPath(); c.moveTo(R, 0); c.lineTo(-R * 0.7, R * 0.7); c.lineTo(-R * 0.35, 0); c.lineTo(-R * 0.7, -R * 0.7); c.closePath(); c.fill();
    c.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * pl})`; c.lineWidth = 1.2; c.stroke(); c.restore();
  }
  const GIRO = { '-1': '⬅', 0: '⬆', 1: '➡' };
  function cityHud(c, r) {
    const me = r.me, T = r.tr, MX = 54;
    minimap(c, r, MX, 6, 176, 78, false); if (G.Barrio) G.Barrio.hud(c, r);
    G.hit(MX, 6, 176, 78, () => { r.map = true; inp.gas = inp.up = inp.down = 0; inp.ids = {}; Snd.click && Snd.click(); });
    const over = T.lim && me.vx * 3.6 > T.lim + 8;
    c.fillStyle = 'rgba(5,9,14,.62)'; G.rr(MX, 87, 176, 30, 7); c.fill();
    if (r.streetT !== undefined && r.t - r.streetT < 2.5) { c.strokeStyle = 'rgba(255,210,31,' + (1 - (r.t - r.streetT) / 2.5) + ')'; c.lineWidth = 2; c.stroke(); }
    G.text(T.n + (T.lim ? ' · máx ' + T.lim : ' · sin límite'), MX + 6, 99, 10, over ? G.COL.RED : G.COL.INK, 'left', 800);
    G.text(G.money(G.save.money), MX + 170, 99, 10, G.COL.GOLD, 'right', 900);
    // GPS
    let gps = null;
    if (r.dest) {
      const rt = route(T, me.x, r.dest);
      if (rt && !rt.first && rt.d < 10) G.text(r.dest.key === 'job' ? '🍕 Has llegado: para junto al cliente' : '🏁 Has llegado: frena en el arco', MX + 6, 112, 10, G.COL.GREEN, 'left', 900);
      else if (rt) { gps = rt.first; G.text(gps ? 'GPS: en el cruce, ' + GIRO[gps.giro] + ' ' + CALLE[gps.e].n + ' · ' + Math.round(rt.d) + ' m' : 'GPS: sigue recto · ' + Math.round(rt.d) + ' m', MX + 6, 112, 9.5, G.COL.GREEN, 'left', 900); }
    } else G.text('Toca el mapa para elegir carrera', MX + 6, 112, 9, G.COL.MUTED, 'left', 700);
    // cruce: botones de giro al acercarte
    let y = 122; const dd = T.len - me.x;
    if (dd < 90 && dd > 0) {
      const list = salidas(T), cur = (r.want && list.find(o => o.e === r.want.e)) || defSalida(T, list);
      G.text('CRUCE EN ' + Math.round(dd) + ' m · semáforo ' + semaforo(T.to), 320, y + 6, 10, semaforo(T.to) === 'rojo' ? G.COL.RED : '#ffffff', 'center', 900);
      list.forEach((s, i) => { const bw = 196 / list.length - 4, x = 222 + i * (bw + 4), sel = cur === s, sug = gps && gps.e === s.e;
        G.button(x, y + 12, bw, 40, GIRO[s.giro] + ' ' + CALLE[s.e].n.replace(/^(Calle |Carretera |Avenida )/, ''), sel ? 'green' : sug ? 'primary' : 'ghost', () => { r.want = s; Snd.click && Snd.click(); }, list.length > 2 ? 8.5 : 10); });
      y += 60;
    }
    // carrera: para en el arco
    for (const cr of T.car) { if (Math.abs(me.x - cr.at) < 10) {
      const ok = me.vx < 7 && !r.cop;
      G.button(222, y, 196, 40, r.cop ? '¡TE SIGUE LA POLICÍA!' : ok ? '▶ ' + cr.n.toUpperCase() : 'FRENA PARA ECHARLA', ok ? 'primary' : 'off', () => { if (ok) cityRace(cr); }, 11); y += 48; } }
    const px = 552 + G.PR, dy = Math.max(0, 222 - layout().gas[1]); // v0.98: con mandos grandes, PITA y REPARTO suben para no pisar el GAS
    G.button(px, 184 - dy, 80, 40, '📢 PITA', 'ghost', () => honk(), 12);
    // v0.72: reparto de pizzas y carnet por puntos
    { const pp = pts(); c.fillStyle = 'rgba(5,9,14,.62)'; G.rr(MX + 180, 87, 40, 30, 7); c.fill(); G.text('🪪', MX + 200, 99, 10, '#fff', 'center', 700); G.text(pp + ' pts', MX + 200, 112, 9, pp <= 4 ? G.COL.RED : '#ffffff', 'center', 900); }
    if (r.job) { const j = r.job, left = Math.max(0, Math.ceil(j.lim - (r.t - j.t0))); c.fillStyle = 'rgba(5,9,14,.7)'; G.rr(W - 178 + G.PR, 112 - dy, 170, 54, 8); c.fill(); c.strokeStyle = '#ffb347'; c.lineWidth = 2; c.stroke();
      G.textFit('🍕 ' + j.name + (j.enc ? ' · ' + (j.enc.de - j.enc.n + 1) + '/' + j.enc.de : ''), W - 170 + G.PR, 130 - dy, 14, 154, '#ffb347', 'left', 900); G.textFit(left + ' s · ' + (j.enc ? '+' + G.money(j.pay) : 'pizza ' + Math.round(j.pz) + ' %'), W - 170 + G.PR, 149 - dy, 14, 154, left < 10 ? G.COL.RED : '#ffffff', 'left', 800);
      c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(W - 170 + G.PR, 156 - dy, 154, 4); c.fillStyle = j.pz > 70 ? G.COL.GREEN : j.pz > 40 ? G.COL.ORANGE : G.COL.RED; c.fillRect(W - 170 + G.PR, 156 - dy, 1.54 * j.pz, 4); }
    else if (!r.cop) G.button(px, 136 - dy, 80, 40, '🍕 REPARTO', 'primary', () => newJob(r), 11);
    if (r.splat > r.t) { const a = Math.min(1, (r.splat - r.t) / 1.2); c.save(); c.globalAlpha = 0.92 * a; c.fillStyle = '#f4f4ee'; const rr = rnd(7);
      for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(470 + rr() * 60, 190 + rr() * 40 + i * 3, 6 + rr() * 14, 0, 7); c.fill(); } c.fillStyle = '#d9d6c4'; c.beginPath(); c.arc(500, 215, 9, 0, 7); c.fill(); c.restore(); }
    if (r.wet > r.t) { c.save(); c.globalAlpha = Math.min(1, (r.wet - r.t) / 1.5) * 0.6; c.fillStyle = '#bfe0ff'; const rr = rnd(3); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(rr() * W, rr() * H + (r.t * 30 * rr()) % 40, 2 + rr() * 4, 0, 7); c.fill(); } c.restore(); }
    // aviso de los coches que vienen por delante en cada carril (aún fuera de la vista): rojo si vas a alcanzarlo en tu carril
    if (!me.crash) for (let ln = 0; ln < 4; ln++) { let n = null; for (const cr of r.traffic) if (Math.abs(cr.lnF - ln) < 0.5 && X(cr.x) > 404 && cr.x - me.x < 55 && (!n || cr.x < n.x)) n = cr; if (!n) continue;
      const d = n.x - me.x, mine = Math.abs(me.laneF - ln) < 0.5, close = mine && me.vx - n.v > 2, y = LG[ln] - 16 * laneS(ln), k = 1 - d / 55, bl = close && d < 25 && Math.floor(G.clock * 8) % 2;
      c.save(); c.globalAlpha = 0.45 + 0.5 * k; c.fillStyle = close ? (bl ? '#ffffff' : '#ff3048') : '#ffc23a';
      c.beginPath(); c.moveTo(416, y); c.lineTo(404, y - 7); c.lineTo(404, y + 7); c.fill(); G.text(Math.round(d) + ' m', 400, y + 4, 9, c.fillStyle, 'right', 900); c.restore(); }
    if (r.nbank > 0) { const mult = Math.min(5, 1 + Math.floor((r.ncombo - 1) / 2)); c.fillStyle = 'rgba(5,9,14,.62)'; G.rr(W - 150, 88, 142, 30, 7); c.fill();
      G.text('🔥 RACHA ' + r.ncombo + (mult > 1 ? ' · x' + mult : ''), W - 144, 100, 10, G.COL.GOLD, 'left', 900); G.text('+' + G.money(r.nbank), W - 14, 100, 10, G.COL.GREEN, 'right', 900);
      c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(W - 144, 108, 130, 3); c.fillStyle = G.COL.GOLD; c.fillRect(W - 144, 108, 130 * Math.max(0, r.nT / 3.5), 3); }
    if (r.cop) { const d = Math.max(0, me.x - r.cop.x); c.fillStyle = 'rgba(0,0,0,.6)'; G.rr(240, 8, 112, 40, 8); c.fill();
      G.text('🚨 POLICÍA', 248, 24, 12, Math.floor(G.clock * 5) % 2 ? '#ff5a6e' : '#7fb0ff', 'left', 900);
      G.text('a ' + Math.round(d) + ' m · despístala', 248, 37, 9, '#ffffff', 'left', 700);
      c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(248, 41, 96, 3); c.fillStyle = G.COL.GREEN; c.fillRect(248, 41, 96 * Math.min(1, d / 170), 3); }
    if (r.fade > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(0.8, r.fade * 2)})`; c.fillRect(0, 0, W, H); }
  }
  function cityMap(c, r) {
    c.fillStyle = 'rgba(3,6,10,.86)'; c.fillRect(0, 0, W, H);
    G.outlined('MAPA', W / 2, 30, 22, '#ffffff', 'center', 4);
    G.text('Toca una carrera para llevarte el GPS hasta allí', W / 2, 46, 10, G.COL.INK, 'center', 700);
    minimap(c, r, 60, 56, 520, 250, true);
    G.button(250, 314, 140, 38, 'SEGUIR', 'primary', () => { r.map = false; }, 15);
  }
  function cityRace(cr) {
    const r = R0, d = data(), back = { e: r.tr.e, dir: r.tr.dir, x: cr.at + 10, dest: null, lane: r.me.lane };
    sirenOff();
    if (cr.t === 'arr') { let ri = Math.min(d.liga, RIVALES.length - 1); while (ri > 0 && !rivOk(ri, d)) ri--; start('arr', { rival: ri, city: back, scene: 'poligono', vs: 1 }); }
    else if (cr.t === 'cab') start('cab', { city: back });
    else {
      const ok = cr.circ === 0 || ((d.best.salt[CIRCUITOS[cr.circ - 1].id] || {}).med || 0) >= 1;
      if (!ok) { G.toast('Antes, bronce en ' + CIRCUITOS[cr.circ - 1].n, G.COL.RED); return; }
      start('salto', { circ: cr.circ, city: back });
    }
  }

  // ---------- Entrada ----------
  function which(x, y) { // v2.0: primero el mando que tocas; si no, el más cercano de tu lado (el dibujo es pequeño, la zona es media pantalla)
    const dr = R0 && isDrag(R0), four = dr && R0.pack && G.Manos.on, L = layout(), act = four ? ['lup', 'ldn', 'down', 'gas', 'shift'] : ['up', 'down', 'gas'].concat(R0 && R0.mode === 'ciudad' ? ['lup', 'ldn'] : R0 && (R0.mode === 'salto' || R0.mode === 'cab') ? ['trick'] : dr ? ['shift'] : []);
    let near = null, D = Infinity;
    for (const k of act) { const [bx, by, w, h] = L[k], dx = Math.max(bx - x, 0, x - bx - w), dy = Math.max(by - y, 0, y - by - h), d = Math.hypot(dx, dy); if ((bx < W / 2) !== (x < W / 2) || y < 60) continue; if (d < D) { D = d; near = k; } }
    if (D <= 8) return near; if (x > W * 0.62) return D < 30 ? near : 'gas';
    return x < W * 0.34 ? near : null;
  }
  function press(x, y, id) {
    if (!R0 || R0.res || R0.map) return;
    if (R0.nc && R0.nc.pide) { G.Noche.toque(R0); if (R0.nc.pide === 'apano') { if (which(x, y) === 'gas') { inp.ids[id] = 'gas'; inp.gas = 1; } return; } } // en rojo, el pulgar en GAS ya cuenta para la salida
    if (R0.vs) { R0.vs.t = Math.max(R0.vs.t, G.Gente.DUR - 0.18); return; } // un toque se salta la presentación
    const k = which(x, y); if (!k) return;
    if (isDrag(R0) && (k === 'shift' || k === 'lup' || k === 'ldn') && (inp.gas || R0.t < (inp.hop || 0) + 0.1)) inp.hop = R0.t + 0.4;
    if (k === 'shift') { if (isDrag(R0)) doShift(); return; }
    if (k === 'lup' || k === 'ldn') { laneTo(k === 'lup' ? -1 : 1); return; }
    if (k === 'up') { inp.upAt = R0.t; if (R0.gr) G.Graba.toque(R0, 11); }
    inp.ids[id] = k; inp[k] = 1;
  }
  function release(id) { const k = inp.ids[id]; if (!k) return; if (k === 'gas' && R0 && isDrag(R0)) inp.hop = Math.max(inp.hop || 0, R0.t + 0.12); delete inp.ids[id]; if (!Object.values(inp.ids).includes(k)) inp[k] = 0; }
  function doShift() { if (R0 && R0.gr && !isDrag(R0)) return; // LA SEMANA y LA NOCHE: el cambio es automático (con teclado se colaba y no quedaba grabado)
    if (R0 && isDrag(R0) && R0.me.sp.tipo === 'scooter') { const k = G.Manos.toque(R0); if (!k) return; inp.shiftFlash = G.clock + 0.15; sfx('cambio', k === 'azul' ? 0.7 : 0.4, 'cambio'); if (k !== 'azul') G.vib && G.vib(14); if (k === 'mal') G.Zona.fallo(R0);
      if (k === 'azul') { pop('¡ACOPLE PERFECTO!', '', '#4fd2ff'); acierto('acople'); } else if (k === 'casi') pop('ACOPLE BUENO', '', '#ffffff'); else pop('SE AHOGA', '', '#ffb347'); return; }
    const me = R0 && R0.me; if (!me || !me.sp.gears || me.gear >= 6 || me.crash || (isDrag(R0) && arrSet().cambio)) return;
    const ok = me.rpm > 10800, q = me.shq = me.shq || { n: 0, ok: 0 }; q.n++; if (ok) q.ok++; // v1.01: calidad de los cambios (en el limitador también cuenta como bueno, pero pierdes tiempo pegado a él)
    me.gear++; me.shiftT = 0.1; inp.shiftFlash = G.clock + 0.15; sfx('cambio', 0.55, 'cambio'); G.vib && G.vib(ok ? [10, 25, 10] : 22); // v1.05
    if (ok && me.rpm < LIMIT - 80) { pop('CAMBIO PERFECTO', '', '#4fd2ff'); acierto('cambio'); } else if (!ok && HO.lv < 2) pop('CAMBIO PRONTO', '', '#ffb347');
  }
  function key(k, down) {
    if (!R0) return;
    if (R0.vs) { if (down) R0.vs.t = Math.max(R0.vs.t, G.Gente.DUR - 0.18); return; }
    const map = { ArrowRight: 'gas', d: 'gas', D: 'gas', ArrowUp: 'up', w: 'up', W: 'up', ' ': 'up', ArrowLeft: 'down', ArrowDown: 'down', a: 'down', A: 'down', s: 'down', S: 'down', q: 'trick', Q: 'trick' };
    if (down && (R0.mode === 'ciudad' || R0.pack) && ['r', 'R', 'f', 'F', 'PageUp', 'PageDown'].includes(k)) { laneTo(k === 'r' || k === 'R' || k === 'PageUp' ? -1 : 1); return; }
    if (down && (k === 'e' || k === 'E' || k === 'Shift')) { doShift(); return; }
    if (down && (k === 'h' || k === 'H')) { honk(); return; }
    if (down && R0.nc && '123'.includes(k)) { G.Noche.tecla(R0, +k - 1); return; }
    if (down && R0.mode === 'ciudad' && !R0.nc && 'zxcZXC'.includes(k)) { const list = salidas(R0.tr), g = { z: -1, x: 0, c: 1 }[k.toLowerCase()], s = list.find(o => o.giro === g); if (s) R0.want = s; return; }
    const m = map[k]; if (!m) return;
    if (R0.res && down) return;
    const id = 'k' + m; if (down) { if (m === 'up' && !inp.up) { inp.upAt = R0.t; if (R0.gr) G.Graba.toque(R0, 11); } inp.ids[id] = m; inp[m] = 1; } else release(id);
  }
  addEventListener('blur', () => { inp.gas = inp.up = inp.down = inp.trick = 0; inp.ids = {}; });

  // ---------- Pantallas ----------
  const ui = { i: 0, col: 0 };
  const HUB = () => G.SOLO_MOTOS ? G.puerta || 'home' : 'motos'; /* v2.0: G.puerta = la puerta del inicio por la que entraste */ // v0.90: con solo motos, «volver» lleva al inicio
  function showroom(c, x0, y0, x1, y1) {
    if (c === G.ctx) { if (x0 <= 0) x0 = G.X0; if (x1 >= W) x1 = G.X1; if (y0 <= 0) y0 = G.Y0; if (y1 >= H) y1 = G.Y1; } // v2.0: hasta los bordes de la pantalla
    const im = Scenes.img('taller3d') || Scenes.img('taller');
    if (c === G.ctx && G.Ropero && G.Ropero.on && G.Ropero.fondo(c, x0, y0, x1 - x0, y1 - y0, G.mode === 'ropero' && G.Ropero.ui.pr && G.Ropero.ui.pr.s === 'fondo' ? G.Ropero.ui.pr.v : G.Ropero.puesto('fondo'))) { c.fillStyle = 'rgba(5,8,26,.22)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); return; } // v2.0: el fondo que te has ganado
    if (im) { const k = Math.max((x1 - x0) / im.width, (y1 - y0) / im.height), w = im.width * k, h = im.height * k; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.drawImage(im, (x0 + x1 - w) / 2, y1 - h, w, h); c.fillStyle = 'rgba(5,9,14,.45)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore(); }
    else { c.fillStyle = '#121a23'; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    const cx = (x0 + x1) / 2, l = c.createRadialGradient(cx, y0 + 10, 4, cx, y0 + 10, (x1 - x0) * 0.7); l.addColorStop(0, 'rgba(255,170,110,.25)'); l.addColorStop(1, 'rgba(255,170,110,0)'); c.fillStyle = l; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  // v0.90: escenario del inicio (solo motos): el taller de fondo y tu moto en el centro, con un caballito de vez en cuando
  function stage(c, cx, gy, size) {
    const d = data(); giveStarter(); showroom(c, 0, 0, W, H);
    if (G.MotoGarage && (G.mode === 'home' || G.mode === 'motoGarage')) G.MotoGarage.background(c);
    const id = d.cur, own = d.own[id] || { up: {}, col: 0 }, key = keyOf(id, own.col), mt = META()[key], pulse = 0.5 + 0.5 * Math.sin(G.clock * 2.4);
    c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(cx, gy, 6, cx, gy, 160); gl.addColorStop(0, `rgba(47,214,255,${0.1 + 0.1 * pulse})`); gl.addColorStop(1, 'rgba(47,214,255,0)');
    c.fillStyle = gl; c.save(); c.translate(cx, gy); c.scale(1, 0.2); c.beginPath(); c.arc(0, 0, 160, 0, 7); c.fill(); c.restore(); c.restore();
    if (!mt) return;
    const s = size || 0.42, wb = (mt.f[0] - mt.r[0]) * s, t = G.clock % 9, lift = !size && t > 6 && t < 8 ? Math.sin((t - 6) / 2 * Math.PI) * 0.32 : 0;
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx, gy + 1, wb * 0.8, 6, 0, 0, 7); c.fill();
    drawBike(c, key, cx - wb / 2, gy, lift, s, { esc: own.up.escape | 0, up: own.up, st: own.st, pose: lift ? 4 : undefined, lean: Math.sin(G.clock * 1.7) * .025, bob: Math.sin(G.clock * 2.2) * .5 });
  }
  function stat(c, x, y, w, k, label, val) { G.bar(x, y, w, k, G.COL.ORANGE, label, val); }
  const topKmh = id => Math.round(spec(id, (data().own[id] || {}).up).vtop * 3.6);
  S.motos = () => {
    const c = G.ctx, d = data(); if (giveStarter()) G.toast('🎁 Te regalamos una '+fullName('zip')+' para empezar', G.COL.GOLD);
    if (ui.i === undefined || ui.first === undefined) { ui.i = Math.max(0, IDS.indexOf(d.cur)); ui.first = 1; }
    ui.i = ((ui.i % IDS.length) + IDS.length) % IDS.length; // v0.94: dar la vuelta entera con ‹ rompía la pantalla
    const id = IDS[ui.i], B = MOTOS[id], own = d.own[id], col = own ? own.col : Math.min(ui.col, B.imgs.length - 1);
    G.bg('casco');
    G.header('MOTOS', () => go(G.puerta === 'garaje' ? 'garaje' : 'home'));
    if (G.MotoWorkshop) G.button(190, 7, 116, 28, G.MotoWorkshop.tx('catalog'), 'ghost', () => G.MotoWorkshop.catalog(), 11);
    showroom(c, 0, 43, 410, H);
    const pulse = 0.5 + 0.5 * Math.sin(G.clock * 2.4); c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(205, 262, 6, 205, 262, 150); gl.addColorStop(0, `rgba(255,120,40,${0.12 + 0.1 * pulse})`); gl.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gl; c.save(); c.translate(205, 262); c.scale(1, 0.2); c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fill(); c.restore(); c.restore();
    const key = keyOf(id, col), mt = META()[key];
    if (mt) { const s = .28, wb = (mt.f[0] - mt.r[0]) * s; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(205, 263, wb * 0.75, 6, 0, 0, 7); c.fill();
      drawBike(c, key, 205 - wb / 2, 251 + Math.sin(G.clock * 2) * 0.6, Math.max(0, Math.sin(G.clock * 0.9) * 0.06) * 0, s * 1.0, { esc: own ? own.up.escape | 0 : 0, up: own && own.up, st: own && own.st, pose: own && G.clock % 8 < 1.4 ? 4 : undefined }); }
    G.button(14, 170, 34, 46, '‹', 'ghost', () => { ui.i = (ui.i - 1 + IDS.length) % IDS.length; ui.col = 0; Snd.click(); }, 22); G.button(362, 170, 34, 46, '›', 'ghost', () => { ui.i = (ui.i + 1) % IDS.length; ui.col = 0; Snd.click(); }, 22);
    G.text(MARCAS[B.m].toUpperCase(), 18, 64, 12, G.COL.ORANGE, 'left', 900);
    G.outlined(B.n, 18, 90, 26, '#ffffff', 'left', 5);
    G.text(TR(clsOf(id).n) + ' · ' + TR(B.tipo === 'scooter' ? 'automática' : '6 marchas') + ' · ' + ccOf(id) + ' cc ' + tiempos(id) + 'T · ' + TR('permiso') + ' ' + CARNETS[licOf(id)], 18, 106, 11, G.COL.INK, 'left', 700);
    G.wrap(G.MotoWorkshop && G.MotoWorkshop.description(id) || B.txt, 18, 119, 380, 10, G.COL.MUTED, 12, 'left', 600);
    G.text(((ui.i % IDS.length) + IDS.length) % IDS.length + 1 + '/' + IDS.length, 392, 64, 11, G.COL.MUTED, 'right', 800);
    if (B.imgs.length > 1) B.imgs.forEach((k2, i) => { const on = i === col, x = 300 + i * 30, y = 74; G.rr(x, y, 24, 18, 6); c.fillStyle = on ? 'rgba(255,122,47,.4)' : 'rgba(255,255,255,.08)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.2)'; c.stroke(); G.text(String(i + 1), x + 12, y + 13, 11, '#fff', 'center', 900); G.hit(x, y, 24, 18, () => { if (own) { own.col = i; Save.write(); } else ui.col = i; Snd.click(); }); });
    if (B.imgs.length > 1) G.text('COLOR', 296, 87, 9, G.COL.MUTED, 'right', 800);
    // ficha
    const up = (own || {}).up, sp = spec(id, up);
    G.rr(12, 286, 386, 72, 10); c.fillStyle = 'rgba(5,9,14,.82)'; c.fill();
    stat(c, 24, 300, 110, Math.log(sp.cv / 3) / Math.log(60 / 3), 'Potencia', G.fmt(sp.cv, 1) + ' CV'); // v0.92: escala para 4 a 60 CV
    stat(c, 148, 300, 110, (sp.vtop * 3.6 - 50) / 150, 'Punta', G.speed(sp.vtop) + ' ' + G.unit());
    stat(c, 272, 300, 110, (sp.cv / sp.m * sp.acc - 0.025) / 0.035, 'Aceleración', (B.tipo === 'scooter' ? 'auto' : '6 vel.'));
    stat(c, 24, 327, 170, sp.susp, 'Saltos (suspensión)', Math.round(sp.susp * 100) + '%');
    stat(c, 212, 327, 170, sp.lift, 'Caballitos', Math.round(sp.lift * 100) + '%');
    { const cl = clsOf(id); G.textFit('▲ ' + TR(cl.pro), 24, 352, 9, 178, '#7dffb0', 'left', 800); G.textFit('▼ ' + TR(cl.con), 212, 352, 9, 178, '#ffb38a', 'left', 800); } // v1.04: ventaja y pega de la categoría
    if (!own && licOf(id) > (d.lic | 0)) { // v0.92: sin el permiso no se puede comprar
      G.button(16, 255, 382, 30, '🪪 NECESITAS EL ' + CARNETS[licOf(id)], 'green', () => go('motoCarnet'), 13);
      G.textFit('Sácalo en la autoescuela', 18, 151, 10, 160, G.COL.GOLD, 'left', 800);
    } else if (!own) {
      const can = G.save.money >= B.price;
      G.button(16, 255, 382, 30, 'COMPRAR · ' + G.money(B.price), can ? 'primary' : 'off', () => { if (Save.spend(B.price)) { d.own[id] = { up: {}, col }; if (G.Ropero) G.Ropero.hereda(d.own[id]); d.cur = id; Save.write(); Snd.cash && Snd.cash(); if (!(G.Momento && G.Momento.abre({ k: 'moto', id }))) G.toast('¡' + fullName(id) + ' es tuya!', G.COL.GREEN); } }, 14);
      if (!can) G.textFit('Te faltan ' + G.money(B.price - G.save.money), 18, 151, 10, 160, G.COL.RED, 'left', 800);
    } else if (d.cur !== id) G.button(16, 255, 382, 30, 'USAR ESTA', 'green', () => { d.cur = id; Save.write(); Snd.click(); }, 15);
    else G.text('✔ LA LLEVAS', 392, 278, 13, G.COL.GREEN, 'right', 900, true);
    if (G.Garaje && G.Garaje.on) { G.Garaje.rejilla(c, ui.i, i => { ui.i = i; ui.col = 0; }); return; } // v2.0: los modos están en el inicio; aquí, todas las motos
    // modos
    const Xr = 420, BW = 210, cur = MOTOS[d.cur];
    G.text('Con tu ' + fullName(d.cur), Xr + 2, 60, 11, G.COL.MUTED, 'left', 800);
    tileM(Xr, 66, BW, 44, '🏙 CIUDAD ABIERTA', 'Calles, atajos, carreras y policía', () => startCity(), true); // v1.09: casillas algo más bajas para MÁS MODOS
    tileM(Xr, 114, BW, 32, '🏁 ARRANCÓN', '⅛ de milla · rival ' + Math.min(RIVALES.length, d.liga + 1) + '/' + RIVALES.length, () => go('motoArr'), false, G.K.yellow);
    tileM(Xr, 149, BW, 32, '👥 4 CONTRA 4', 'Tu peña vs banda · ' + Math.min(BANDAS.length, (d.banda | 0) + 1) + '/' + BANDAS.length, () => go('motoBanda'), false, G.K.blue);
    tileM(Xr, 184, BW, 32, '🔥 CABALLITOS', 'Récord ' + Math.round(d.best.cab || 0) + ' m · ' + (G.MotoWorkshop ? G.MotoWorkshop.tx('cabModes') : '5 modos'), () => go('motoCab'), false, '#ff5a2a');
    const meds = CIRCUITOS.reduce((s, C) => s + ((d.best.salt[C.id] || {}).med || 0), 0);
    tileM(Xr, 219, BW, 32, '🚀 SALTOS Y MORTALES', CIRCUITOS.length + ' circuitos · ★ ' + meds + '/' + CIRCUITOS.length * 3, () => go('motoSaltos'), false, G.K.green);
    tileM(Xr, 254, BW, 32, '⏱ MÁS MODOS', 'Contrarreloj y eliminación', () => go('motoModos'), false, '#ff4fa3');
    tileM(Xr, 289, BW, 32, '🔧 TALLER DE MOTOS', 'Escape, carburador ' + CARBU[((d.own[d.cur] || {}).up || {}).carbu | 0] + '…', () => go('motoTaller'), false, '#c9d3df');
    tileM(Xr, 324, BW, 32, '🪪 AUTOESCUELA', 'Tu permiso: ' + CARNETS[d.lic | 0] + ((d.lic | 0) < 2 ? ' · saca el ' + CARNETS[(d.lic | 0) + 1] : ''), () => go('motoCarnet'), false, '#b48cff');
  };
  // v1.09: MÁS MODOS: contrarreloj (3 recorridos) y eliminación
  S.motoModos = () => {
    const c = G.ctx, d = data(), B = d.best.crono || {}, E = d.elim || {}; G.bg('casco'); G.header('MÁS MODOS', () => go(HUB()));
    G.panel(12, 52, 370, 296, 0.92); G.text('⏱ CONTRARRELOJ', 26, 76, 15, G.COL.GOLD, 'left', 900);
    G.textFit('Del principio a la meta lo antes posible. Corres contra tu fantasma: tu mejor vuelta.', 26, 94, 10, 344, G.COL.MUTED, 'left', 700);
    CRONO.forEach((T, i) => { const y = 106 + i * 78, rec = B[T.id], lock = i > 0 && !((B[CRONO[i - 1].id] || {}).med > 0), len = Math.round(T.len || (T.len = build(T.piezas).fin));
      G.rr(24, y, 346, 70, 10); c.fillStyle = lock ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.07)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = lock ? 'rgba(255,255,255,.1)' : 'rgba(255,79,163,.45)'; c.stroke();
      G.textFit((lock ? '🔒 ' : '') + TR(T.n).toUpperCase(), 36, y + 22, 15, 200, lock ? G.COL.MUTED : '#ffffff', 'left', 900, true);
      G.text(len + ' m', 36, y + 38, 9.5, G.COL.INK, 'left', 700);
      G.textFit(lock ? TR('Saca bronce en') + ' ' + TR(T.prevN) : rec ? TR('Récord') + ' ' + G.fmt(rec.t, 3) + ' s' + (ghostLoad(T.id) ? ' · 👻' : '') : TR('Sin jugar'), 36, y + 58, 10.5, lock ? 200 : 152, lock ? G.COL.MUTED : '#ffffff', 'left', 800);
      for (let m = 0; m < 3; m++) G.text('★', 250 + m * 20, y + 26, 18, rec && m < rec.med ? G.COL.GOLD : 'rgba(255,255,255,.18)', 'left', 900);
      G.text('🥉' + G.fmt(T.med[0], 1) + ' 🥈' + G.fmt(T.med[1], 1) + ' 🥇' + G.fmt(T.med[2], 1), 362, y + 44, 8.5, G.COL.MUTED, 'right', 700);
      if (!lock) { G.hit(24, y, 250, 70, () => start('crono', { tr: i })); G.button(282, y + 50, 80, 16, 'CORRER ›', 'primary', () => start('crono', { tr: i }), 9.5);
        G.button(196, y + 46, 80, 18, '🏆 ' + TR('RANKING'), 'ghost', () => { ui.ctr = i; go('cronoTop'); }, 9); } }); // v1.10
    G.panel(394, 52, 234, 296, 0.92); G.text('🔥 ELIMINACIÓN', 408, 76, 15, G.COL.GOLD, 'left', 900);
    G.wrap('6 pilotos, rondas de caballito de 25 s. En cada ronda se va el que hace el caballito más corto. Gana el último que queda.', 408, 96, 208, 10.5, G.COL.INK, 14, 'left', 700);
    ELIM_RIV.forEach(([n], i) => G.text('· ' + n, 408 + (i % 2) * 104, 180 + Math.floor(i / 2) * 16, 10.5, '#ffffff', 'left', 800));
    G.text(TR('Victorias') + ': ' + (E.w | 0) + ' · ' + TR('mejor ronda') + ': ' + (E.r | 0), 408, 238, 10.5, G.COL.GOLD, 'left', 800);
    G.textFit((E.w ? TR('Premio') + ': ' + G.money(1000) : TR('Primera victoria') + ': ' + G.money(3000) + ' + 10 ♦'), 408, 256, 10.5, 208, G.COL.MUTED, 'left', 700);
    G.button(408, 284, 206, 44, '🔥 EMPEZAR', 'primary', () => elimStart(), 16);
  };
  function tileM(x, y, w, h, title, sub, fn, main, col) { G.card(x, y, w, h, title, fn, { sub, main, col }); } // v0.93: diseño en G.card (ui.js)
  S.motoArr = () => {
    const c = G.ctx, d = data(); G.bg('casco'); G.header('ARRANCÓN · ⅛ DE MILLA', () => go(HUB()));
    if (ui.arrCat === undefined) ui.arrCat = Math.min(rivCat(Math.min(d.liga | 0, RIVALES.length - 1)), d.lic | 0); // v0.94: abre en la categoría que te toca
    const CATS = ['49 CC', 'A1 · 125 CC', 'A2'];
    CATS.forEach((t, k) => G.button(16 + k * 124, 52, 116, 24, (k > (d.lic | 0) ? '🔒 ' : '') + t, ui.arrCat === k ? 'on' : 'ghost', () => { ui.arrCat = k; Snd.click(); }, 11));
    if (d.best.arr) G.text('Tu mejor ⅛: ' + G.fmt(d.best.arr, 3) + ' s', W - 16, 69, 11, G.COL.GOLD, 'right', 800);
    const cat = ui.arrCat, list = RIVALES.map((rv, i) => [rv, i]).filter(([, i]) => rivCat(i) === cat);
    list.forEach(([rv, i], j) => {
      const x = 16 + (j % 4) * 154, y = 84 + Math.floor(j / 4) * 132, w = 146, h = 124, beat = i < d.liga, noLic = rivCat(i) > (d.lic | 0), next = i === d.liga && !noLic, lock = !rivOk(i, d);
      const anim = G.enter(c, x, y, w, h);
      G.cutBox(x + 3, y + 3, w, h, 14); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); // v0.93
      G.cutBox(x, y, w, h, 14); c.fillStyle = next ? '#2a2508' : beat ? '#111a16' : '#11161e'; c.fill(); c.lineWidth = 2; c.strokeStyle = next ? G.K.yellow : beat ? '#27543c' : '#273243'; c.stroke();
      if (next) { c.fillStyle = G.K.yellow; c.beginPath(); c.moveTo(x + w - 14, y); c.lineTo(x + w, y + 14); c.lineTo(x + w, y); c.closePath(); c.fill(); }
      const key = keyOf(rv.moto, rv.col), mt = META()[key];
      if (mt) { c.save(); if (lock) c.globalAlpha = 0.35; const s = 0.15; drawBike(c, key, x + w / 2 - (mt.f[0] - mt.r[0]) * s / 2, y + 78, 0, s, { esc: (rv.up && rv.up.escape) | 0, up: rv.up, st: ropa(rv.n) }); c.restore(); }
      G.textFit(fullName(rv.moto), x + 10, y + 15, 9.5, w - 30, G.COL.MUTED, 'left', 700); // v0.93: la moto arriba, ya no pisa el nombre
      G.textFit((i + 1) + '. ' + rv.n, x + 10, y + 96, 15, w - 20, lock ? '#9aa6b5' : '#ffffff', 'left', 900, true);
      G.textFit(beat ? '✔ Vencido · revancha ' + G.money(Math.round(rv.premio * 0.3 / 10) * 10) : noLic ? '🔒 Necesitas el ' + CARNETS[rivCat(i)] : lock ? '🔒 Gana al anterior' : 'Premio ' + G.money(rv.premio), x + 10, y + 110, 10, w - 16, beat ? G.COL.GREEN : lock ? G.COL.MUTED : G.COL.GOLD, 'left', 800);
      G.textFit(PERF[rv.pf].n + ' · ' + G.fmt(rv.rt[0], 2) + '-' + G.fmt(rv.rt[1], 2) + ' s', x + 10, y + 121, 9, w - 18, lock ? G.COL.MUTED : PERF[rv.pf].c, 'left', 800); // v1.01: perfil
      if (anim) c.restore();
      if (!lock) G.hit(x, y, w, h, () => { ui.arrSel = i; Snd.click(); }); // v1.06: antes de correr, la ficha (comparar y ajustes)
      else if (noLic) G.hit(x, y, w, h, () => go('motoCarnet'));
    });
    if (cat === 0) G.text('Gana a los 8 del barrio, uno detrás de otro. Cada rival nuevo da su premio; la revancha, un 30 %.', 16, 352, 10, G.COL.MUTED, 'left', 700);
    else {
      G.wrap(cat === 1 ? 'Motos de hasta 125 cc. Para correr aquí necesitas el permiso A1 y ganar antes a los 8 del barrio.' : 'Las más rápidas del barrio. Necesitas el permiso A2 y ganar a los de A1.', 16, 236, 380, 12, G.COL.INK, 16, 'left', 700);
      if (cat > (d.lic | 0)) G.button(16, 280, 200, 34, '🪪 IR A LA AUTOESCUELA', 'primary', () => go('motoCarnet'), 13);
      else if (!Object.keys(d.own).some(id => licOf(id) === cat)) G.button(16, 280, 200, 34, '🏍 VER MOTOS ' + CARNETS[cat], 'ghost', () => go('motos'), 13);
    }
    if (ui.arrSel !== undefined && RIVALES[ui.arrSel]) arrSheet(c, ui.arrSel);
  };
  // v1.06: FICHA ANTES DEL ARRANCÓN · tu moto contra la suya y ajustes previos (ayudas y desarrollo)
  function arrSheet(c, i) {
    const d = data(), rv = RIVALES[i], own = d.own[d.cur] || { up: {}, col: 0 }, A = arrSet();
    const me = spec(d.cur, own.up, own.ch), him = spec(rv.moto, rv.up), close = () => { ui.arrSel = undefined; };
    c.fillStyle = 'rgba(4,8,14,.78)'; c.fillRect(0, 0, W, H); G.hit(0, 0, W, H, close);
    G.panel(40, 34, 560, 312, 0.98); G.hit(40, 34, 560, 312, () => {});
    G.outlined(TR('TÚ') + '  vs  ' + rv.n.toUpperCase(), 320, 60, 18, '#ffffff', 'center', 4);
    const bk = (id, q, x) => { const key = keyOf(id, q.col | 0), mt = META()[key]; if (mt) { const sc = 0.17; drawBike(c, key, x - (mt.f[0] - mt.r[0]) * sc / 2, 128, 0, sc, { esc: (q.up && q.up.escape) | 0, up: q.up, st: q.st }); } };
    bk(d.cur, own, 120); bk(rv.moto, Object.assign({ st: ropa(rv.n) }, rv), 250);
    G.textFit(fullName(d.cur), 120, 144, 10, 120, G.COL.GREEN, 'center', 800); G.textFit(fullName(rv.moto), 250, 144, 10, 120, '#ff9a8a', 'center', 800);
    const rows = [['Potencia', me.cv, him.cv, v => G.fmt(v, 1) + ' cv', 1], ['Peso con piloto', me.m, him.m, v => Math.round(v) + ' kg', -1], ['Punta', me.vtop, him.vtop, v => G.speed(v) + ' ' + G.unit(), 1], ['Kilos por cv', me.m / me.cv, him.m / him.cv, v => G.fmt(v, 1), -1]];
    rows.forEach(([n, a, b, f, better], k) => { const y = 168 + k * 30, aw = (a - b) * better > 0.001, bw = (b - a) * better > 0.001;
      G.text(TR(n), 185, y, 10, G.COL.MUTED, 'center', 700);
      G.text(f(a), 120, y + 14, 12, aw ? G.COL.GREEN : '#ffffff', 'center', 900); G.text(f(b), 250, y + 14, 12, bw ? '#ff9a8a' : '#ffffff', 'center', 900); });
    G.textFit(PERF[rv.pf].n + ' · ' + TR('reacción') + ' ' + G.fmt(rv.rt[0], 2) + '-' + G.fmt(rv.rt[1], 2) + ' s', 185, 296, 10, 270, PERF[rv.pf].c, 'center', 800);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(330, 80, 1, 216);
    let y = 84; const opt = (t, vals, cur, set, note) => { G.text(t, 346, y, 11, G.COL.GOLD, 'left', 900);
      vals.forEach(([n, v], j) => G.button(346 + j * (232 / vals.length), y + 6, 232 / vals.length - 6, 26, n, cur === v ? 'on' : 'ghost', () => { set(v); Snd.click(); }, 10));
      if (note) G.textFit(note, 346, y + 44, 9, 236, G.COL.MUTED, 'left', 700); y += 62; };
    if (me.gears) opt('CAMBIO', [['MANUAL', 0], ['AYUDA', 1]], A.cambio, v => { A.cambio = v; Save.write(); }, A.cambio ? 'Cambia sola, algo peor que un cambio perfecto' : 'Tú cambias con ▲: el cambio perfecto gana');
    opt('SALIDA', [['TÚ', 0], ['AYUDA', 1]], A.salida, v => { A.salida = v; Save.write(); }, A.salida ? 'Sale sola a 0,40 s del verde: nunca es nula' : 'Tú das gas en el verde');
    if (me.gears) opt('DESARROLLO', [['CORTO', -1], ['NORMAL', 0], ['LARGO', 1]], A.des, v => { A.des = v; Save.write(); }, ['Más fuerza y antes al corte: más cambios', 'Como viene de fábrica', 'Menos fuerza y más estirada: menos cambios'][A.des + 1]);
    G.button(346, 300, 100, 36, 'VOLVER', 'ghost', close, 13);
    G.button(452, 300, 132, 36, '¡A CORRER!', 'primary', () => { close(); start('arr', { rival: i, vs: 1 }); }, 15);
  }
  // v1.02: CABALLITOS 2.0: elegir modo; récords y cómo se puntúa
  S.motoCab = () => {
    const c = G.ctx, d = data(), b = d.best; G.bg('casco'); G.header('CABALLITOS', () => go(HUB()));
    const RC = { dist: 'Récord ' + Math.round(b.cab || 0) + ' m · ' + Math.round(b.cabP || 0).toLocaleString('es-ES') + ' pts', lento: 'Récord ' + Math.round(b.cabL || 0).toLocaleString('es-ES') + ' pts', prec: 'Récord ' + Math.round(b.cabPz || 0).toLocaleString('es-ES') + ' pts', superv: 'Récord ' + Math.round(b.cabSv || 0) + ' m', libre: 'Sin tiempo · sin premio' };
    Object.keys(CABV).filter(k => !CABV[k].mini).forEach((k, i) => { const V = CABV[k], x = 16 + i * 206, y = 54, w = 198, h = 176;
      G.cutBox(x + 3, y + 3, w, h, 14); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); G.cutBox(x, y, w, h, 14); c.fillStyle = '#11161e'; c.fill(); c.lineWidth = 2; c.strokeStyle = V.col; c.stroke();
      c.fillStyle = V.col; c.fillRect(x, y + 10, 4, 26);
      G.outlined(V.ico + ' ' + V.n, x + 14, y + 30, 16, '#ffffff', 'left', 4);
      G.wrap(V.t, x + 14, y + 54, w - 26, 11, G.COL.INK, 15, 'left', 700);
      G.textFit(RC[k], x + 14, y + 128, 11, w - 26, G.COL.GOLD, 'left', 800);
      G.button(x + 14, y + 136, w - 28, 32, 'JUGAR', i ? 'ghost' : 'primary', () => start('cab', { v: k }), 14); });
    G.panel(16, 240, 400, 108, 0.92);
    G.text('CÓMO SE PUNTÚA', 30, 262, 12, G.COL.GOLD, 'left', 900);
    G.wrap('Metros + control (aguja en ★) + estabilidad + trucos + aterrizar limpio, por el combo (hasta x3 si encadenas algo distinto). Si te caes, pierdes ese caballito y el combo. Trucos: toca 🙌 (UNA MANO, DE PIE), ALTO, LENTO, A MATRÍCULA.', 30, 280, 372, 10, G.COL.INK, 13, 'left', 700);
    G.textFit('Más tiempo: ' + G.fmt(b.cabS || 0, 1) + ' s · Mejor combo x' + G.fmt(b.cabC || 1, 1) + ' · Con tu ' + fullName(d.cur) + ': ' + Math.round((b.cabM || {})[d.cur] || 0) + ' m', 30, 340, 10, 372, '#8fa0b2', 'left', 700);
    Object.keys(CABV).filter(k => CABV[k].mini).forEach((k, i) => { const V = CABV[k], x = 424, y = 240 + i * 56, w = 200, h = 50; // v1.06: modos cortos
      G.cutBox(x, y, w, h, 10); c.fillStyle = '#11161e'; c.fill(); c.lineWidth = 2; c.strokeStyle = V.col; c.stroke(); c.fillStyle = V.col; c.fillRect(x, y + 8, 4, 18);
      G.textFit(V.ico + ' ' + TR(V.n), x + 12, y + 21, 13, w - 70, '#ffffff', 'left', 900); G.textFit(RC[k], x + 12, y + 40, 10, w - 70, G.COL.GOLD, 'left', 800);
      G.button(x + w - 62, y + 10, 54, 30, 'JUGAR', 'ghost', () => start('cab', { v: k }), 11); });
  };
  // v0.97: MI PEÑA (menú nuevo): tu peña del 4 contra 4, cómo vais contra las bandas y vuestros récords
  // v0.99: PACO, el mecánico, dibujado (cara redonda, gorra azul, bigote y mono con grasa). cx, cy: centro; r: radio
  function paco(c, cx, cy, r) {
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = '#24405e'; c.fill(); c.clip();
    const k = r / 50;
    c.fillStyle = '#2d5d9c'; c.beginPath(); c.moveTo(cx - 46 * k, cy + 60 * k); c.quadraticCurveTo(cx - 40 * k, cy + 24 * k, cx, cy + 22 * k); c.quadraticCurveTo(cx + 40 * k, cy + 24 * k, cx + 46 * k, cy + 60 * k); c.fill(); // mono
    c.fillStyle = '#1f4677'; c.fillRect(cx - 4 * k, cy + 24 * k, 8 * k, 30 * k); c.fillStyle = '#c9a227'; c.beginPath(); c.arc(cx - 15 * k, cy + 36 * k, 2.6 * k, 0, 7); c.arc(cx + 15 * k, cy + 36 * k, 2.6 * k, 0, 7); c.fill();
    c.fillStyle = '#d39a6f'; c.fillRect(cx - 9 * k, cy + 10 * k, 18 * k, 14 * k); // cuello
    c.beginPath(); c.ellipse(cx - 23 * k, cy - 2 * k, 5 * k, 7 * k, 0, 0, 7); c.ellipse(cx + 23 * k, cy - 2 * k, 5 * k, 7 * k, 0, 0, 7); c.fill(); // orejas
    c.fillStyle = '#e4ad80'; c.beginPath(); c.ellipse(cx, cy - 2 * k, 22 * k, 25 * k, 0, 0, 7); c.fill(); // cara
    c.fillStyle = 'rgba(180,90,60,.25)'; c.beginPath(); c.arc(cx - 12 * k, cy + 6 * k, 5 * k, 0, 7); c.arc(cx + 12 * k, cy + 6 * k, 5 * k, 0, 7); c.fill(); // mofletes
    c.fillStyle = 'rgba(40,30,25,.35)'; c.beginPath(); c.ellipse(cx + 13 * k, cy + 13 * k, 4 * k, 2.5 * k, 0.4, 0, 7); c.fill(); // mancha de grasa
    c.fillStyle = '#2a1c14'; c.beginPath(); c.arc(cx - 8 * k, cy - 4 * k, 2.6 * k, 0, 7); c.arc(cx + 8 * k, cy - 4 * k, 2.6 * k, 0, 7); c.fill(); // ojos
    c.strokeStyle = '#4a3020'; c.lineWidth = 2.6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 13 * k, cy - 11 * k); c.lineTo(cx - 4 * k, cy - 10 * k); c.moveTo(cx + 4 * k, cy - 10 * k); c.lineTo(cx + 13 * k, cy - 11 * k); c.stroke(); // cejas
    c.fillStyle = '#d0906a'; c.beginPath(); c.ellipse(cx, cy + 3 * k, 4.5 * k, 6 * k, 0, 0, 7); c.fill(); // nariz
    c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(cx - 17 * k, cy + 13 * k); c.quadraticCurveTo(cx - 10 * k, cy + 5 * k, cx, cy + 9 * k); c.quadraticCurveTo(cx + 10 * k, cy + 5 * k, cx + 17 * k, cy + 13 * k); c.quadraticCurveTo(cx + 8 * k, cy + 14 * k, cx, cy + 12 * k); c.quadraticCurveTo(cx - 8 * k, cy + 14 * k, cx - 17 * k, cy + 13 * k); c.fill(); // bigote
    c.fillStyle = '#2e63a6'; c.beginPath(); c.moveTo(cx - 25 * k, cy - 12 * k); c.quadraticCurveTo(cx - 24 * k, cy - 36 * k, cx, cy - 37 * k); c.quadraticCurveTo(cx + 24 * k, cy - 36 * k, cx + 25 * k, cy - 12 * k); c.closePath(); c.fill(); // gorra
    c.fillStyle = '#21497d'; c.beginPath(); c.moveTo(cx - 26 * k, cy - 13 * k); c.lineTo(cx + 34 * k, cy - 13 * k); c.quadraticCurveTo(cx + 30 * k, cy - 7 * k, cx + 20 * k, cy - 8 * k); c.lineTo(cx - 26 * k, cy - 9 * k); c.closePath(); c.fill(); // visera
    c.fillStyle = '#ffd36b'; c.font = '900 ' + Math.round(12 * k) + 'px ' + G.FONT; c.textAlign = 'center'; c.fillText('P', cx, cy - 20 * k); c.textAlign = 'left';
    c.restore(); c.lineWidth = Math.max(2, 3 * k); c.strokeStyle = '#ffd36b'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  }
  // v0.99: ESCUCHAR EL MOTOR fuera de la carrera: arranca, dos acelerones y se apaga (3 s)
  let REV = null;
  function revStart(id) { Snd.init && Snd.init(); if (!Snd.ctx) return; preload(); sfx('arranque', 0.7, 'motor'); REV = { id, t0: G.clock + 0.45 }; }
  function revTick() {
    if (!REV) return; const t = G.clock - REV.t0, B = MOTOS[REV.id], kind = B.tipo === 'scooter' ? 's' : 'm';
    if (t > 3.4 || !['motoInicio', 'motoTaller', 'mezcla'].includes(G.mode)) { engine('rev', 1500, 0, false); REV = null; return; }
    if (t < 0) return;
    const k = t < 0.5 ? 0 : t < 1.1 ? (t - 0.5) / 0.6 : t < 1.4 ? 1 : t < 1.9 ? 0.15 : t < 2.5 ? (t - 1.9) / 0.6 : t < 2.8 ? 1 : 0;
    engine('rev', 1700 + k * 9600, k > 0.12, true, 1, 0, kind, 0, tiempos(REV.id) === 4, REV.id);
  }
  // v2.0: gas con el dedo en el inicio. k = 0-1 (cuánto), -1 = en silencio
  function acelera(id, k, on) { if (k < 0) { if (DEDO) { DEDO = 0; engine('rev', 1500, 0, false); } return; } if (!Snd.ctx) return; const B = MOTOS[id]; if (!DEDO) preload(); DEDO = 1; engine('rev', 1700 + k * 9400 + (k > 0.96 ? Math.sin(G.clock * 70) * 350 : 0), on, true, 1, 0, B.tipo === 'scooter' ? 's' : 'm', 0, tiempos(id) === 4, id); }
  setInterval(() => { if (DEDO && G.mode !== 'home') { DEDO = 0; engine('rev', 1500, 0, false); } if (REV && !['motoInicio', 'motoTaller', 'mezcla'].includes(G.mode)) { engine('rev', 1500, 0, false); REV = null; } }, 300); // si te vas a mitad, se calla
  const START = ['zip', 'rodada', 'smrodada'];
  const START_TXT = { zip: ['AUTOMÁTICA', 'Gas y a correr: no hay que cambiar.', [3, 2, 2, 5]], rodada: ['6 MARCHAS', 'Tú cambias. Aterriza los saltos como nadie.', [3, 3, 4, 3]], smrodada: ['SUPERMOTARD', '6 marchas. Levanta la rueda casi sola.', [3, 4, 3, 3]] };
  // ¿puede elegir? jugador nuevo: solo la moto regalada, sin mejoras ni carreras ganadas
  const canChoose = () => { const d = data(), ks = Object.keys(d.own); return (d.liga | 0) === 0 && (d.banda | 0) === 0 && ks.length === 1 && ks[0] === 'zip' && !Object.values(d.own.zip.up || {}).some(v => +v > 0); };
  // v0.99: ELIGE TU PRIMERA MOTO (minuto 1 del plan maestro): tres de 49, ninguna mejor que las otras, cada una en lo suyo
  S.motoInicio = () => {
    if (G.Inicio && G.Inicio.on) return G.Inicio.primera(); // v2.0
    const c = G.ctx; giveStarter(); revTick();
    if (!canChoose()) { G.mode = 'home'; return; }
    showroom(c, 0, 0, W, H); c.fillStyle = 'rgba(3,6,10,.55)'; c.fillRect(0, 0, W, H);
    G.header('ELIGE TU PRIMERA MOTO', () => go('home'));
    paco(c, 40, 76, 22);
    G.textFit('Paco: «Tengo tres de 49 listas. Las tres andan igual: elige la que más te guste.»', 72, 80, 11.5, 556, '#ffffff', 'left', 800, true);
    START.forEach((id, i) => {
      const x = 14 + i * 206, y = 104, w = 200, h = 246, B = MOTOS[id], T = START_TXT[id], key = keyOf(id, 0);
      G.rr(x, y, w, h, 10); c.fillStyle = 'rgba(8,13,20,.92)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,211,107,.35)'; c.stroke();
      if (META()[key]) drawBike(c, key, x + 30, y + 106, 0, 0.25, {});
      G.text(T[0], x + w - 12, y + 18, 9.5, G.COL.GOLD, 'right', 900);
      G.textFit(fullName(id), x + 12, y + 126, 15, w - 24, '#ffffff', 'left', 900, true);
      G.textFit(T[1], x + 12, y + 141, 9.5, w - 24, G.COL.MUTED, 'left', 700);
      ['SALIDA', 'CABALLITOS', 'SALTOS', 'FÁCIL'].forEach((n, j) => { const yy = y + 152 + j * 13;
        G.text(n, x + 12, yy + 7, 8.5, G.COL.INK, 'left', 800);
        for (let q = 0; q < 5; q++) { c.fillStyle = q < T[2][j] ? G.COL.ORANGE : 'rgba(255,255,255,.12)'; G.rr(x + 92 + q * 20, yy, 17, 7, 3); c.fill(); } });
      G.button(x + 10, y + 208, 70, 32, '🔊', REV && REV.id === id ? 'on' : 'ghost', () => revStart(id), 13);
      G.button(x + 86, y + 208, 104, 32, 'ELEGIR', 'primary', () => {
        const d = data(); d.own = { [id]: { up: {}, col: 0 } }; d.cur = id; Save.write(); Snd.click();
        if (REV) { engine('rev', 1500, 0, false); REV = null; }
        G.toast('🔑 ' + fullName(id) + ': es tuya', G.COL.GOLD);
        if (G.Guia && G.Guia.PASOS_M) G.Guia.PASOS_M[0].go(); else G.mode = 'home';
      }, 14);
    });
  };
  // v0.98: MANDOS Y MARCADOR (desde AJUSTES): 3 niveles de marcador, tamaño y transparencia de los mandos, con vista previa
  S.mandos = () => {
    const c = G.ctx; G.bg('casco');
    G.header('MANDOS Y MARCADOR', () => go('settings'));
    G.panel(12, 52, 300, 296, 0.92);
    const row = (y, t, k, names) => { G.text(t, 24, y, 12, G.COL.GOLD, 'left', 900);
      names.forEach((n, i) => G.button(24 + i * 94, y + 8, 88, 28, n, HO[k] === i ? 'on' : 'ghost', () => { hudSet(k, i); Snd.click(); }, 11)); };
    row(76, 'MARCADOR', 'lv', ['COMPLETO', 'NORMAL', 'MÍNIMO']);
    G.textFit(['Todo: vueltas del motor, grados del caballito, récords y rótulos.', 'Lo importante: velocidad, marcha y temperatura.', 'Solo velocidad y avisos. Mandos sin rótulo.'][HO.lv], 24, 132, 10, 276, G.COL.MUTED, 'left', 700);
    row(156, 'TAMAÑO DE LOS MANDOS', 'sz', ['PEQUEÑOS', 'NORMALES', 'GRANDES']);
    row(210, 'MANDOS', 'al', ['SÓLIDOS', 'NORMALES', 'SUAVES']);
    // v0.99: ayudas (frase de cómo se juega cada modo y flechas de la guía) y repetir el tutorial
    G.text('AYUDAS', 24, 264, 12, G.COL.GOLD, 'left', 900);
    [['SÍ', 1], ['NO', 0]].forEach(([n, v], i) => G.button(24 + i * 64, 272, 58, 28, n, HO.ay === v ? 'on' : 'ghost', () => { hudSet('ay', v); Snd.click(); }, 11));
    G.button(156, 272, 144, 28, '↺ REPETIR TUTORIAL', 'ghost', () => { if (G.Guia && G.Guia.repetir) G.Guia.repetir(); }, 10);
    const same = HO.lv === HUD0.lv && HO.sz === HUD0.sz && HO.al === HUD0.al && HO.ay === HUD0.ay;
    G.button(24, 310, 276, 28, 'COMO AL PRINCIPIO', same ? 'off' : 'ghost', () => { if (same) return; for (const k in HUD0) hudSet(k, HUD0[k]); Snd.click(); }, 11);
    // vista previa: la pantalla de carrera en pequeño
    const px = 324, py = 56, k = 304 / W, pw = 304, ph = H * k;
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.translate(px, py); c.scale(k, k);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d3354'); g.addColorStop(0.7, '#0d1626'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#262c35'; c.fillRect(0, 286, W, 74); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 80) c.fillRect(x, 318, 44, 5);
    const d = data(), q = d.own[d.cur], key = q ? keyOf(d.cur, q.col | 0) : null;
    if (key && META()[key]) drawBike(c, key, 190, 290, 0, 0.42, { esc: (q.up && q.up.escape) | 0, up: q.up, st: q.st });
    const bordes = [G.PL, G.PR, G.X0, G.X1]; G.PL = G.PR = G.X0 = 0; G.X1 = W; // v2.0: en un móvil ancho los mandos se iban a las esquinas de la pantalla de verdad y aquí no se veían
    G.button(8, 6, 38, 30, '‹', 'ghost', null, 24);
    pad(c, 'up', '⤴', 'LEVANTAR', 0, 'rgba(61,139,255,.85)'); pad(c, 'down', '⬇', 'FRENAR', 0, 'rgba(255,90,110,.85)');
    pad(c, 'gas', 'GAS', 'ACELERAR', 0, 'rgba(43,184,109,.9)'); pad(c, 'shift', '▲', 'MARCHA', 0, 'rgba(255,198,26,.9)');
    gauges(c, { vx: 19, rpm: 10200, gear: 3, temp: 0.45, sp: { gears: true } }, { ico: '☀' }, true);
    [G.PL, G.PR, G.X0, G.X1] = bordes; c.restore();
    G.rr(px, py, pw, ph, 6); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke();
    G.text('Así se ve en carrera', px + pw / 2, py + ph + 18, 11, G.COL.INK, 'center', 800);
    G.wrap('Se guarda en este móvil. En la ciudad y en los saltos salen también sus mandos.', px + pw / 2, py + ph + 40, pw - 10, 10, G.COL.MUTED, 13, 'center', 600);
  };
  // v1.05: mezclador (cada grupo de sonidos con su volumen), cámara y vibración
  S.mezcla = () => {
    const c = G.ctx, m = Snd.mix ? Snd.mix() : null, sv = G.save; G.bg('casco');
    G.header('SONIDO Y CÁMARA', () => go('settings'));
    G.panel(12, 52, 300, 296, 0.92); G.panel(324, 52, 304, 296, 0.92);
    G.text('VOLUMEN (%)', 24, 74, 12, G.COL.GOLD, 'left', 900);
    revTick(); const test = { motor: () => { if (!REV) revStart(data().cur); }, fx: () => Snd.fx('golpe', 0.6), amb: () => Snd.fx('viento', 0.7, 1, 0, 'amb'), mus: () => {}, ui: () => {} };
    [['motor', 'MOTOR'], ['fx', 'EFECTOS'], ['amb', 'AMBIENTE'], ['mus', 'MÚSICA'], ['ui', 'BOTONES']].forEach(([k, n], i) => {
      const y = 96 + i * 48; G.text(n, 24, y, 11, '#ffffff', 'left', 800);
      [0, 0.25, 0.5, 0.75, 1].forEach((v, j) => G.button(24 + j * 55, y + 6, 52, 26, String(v * 100), m && m[k] === v ? 'on' : 'ghost', () => { if (!Snd.setMix) return; Snd.init && Snd.init(); Snd.setMix(k, v); test[k](); }, 11));
    });
    if (sv.sound === false) G.textFit('El sonido está apagado en AJUSTES', 24, 340, 10, 276, '#ffb347', 'left', 700);
    G.text('MOTOR', 336, 266, 11, G.COL.GOLD, 'left', 900);
    if (G.MotoWorkshop) ['recorded', 'generated'].forEach((k, i) => G.button(336 + i * 142, 275, 136, 32, G.MotoWorkshop.tx(k), root.MotoSound.source() === k ? 'green' : 'ghost', () => { root.MotoSound.setSource(k); Snd.click(); }, 10));
    G.text('CÁMARA', 336, 74, 12, G.COL.GOLD, 'left', 900);
    ['NORMAL', 'SUAVE', 'QUIETA'].forEach((n, i) => G.button(336 + i * 96, 82, 90, 28, n, CAM === i ? 'on' : 'ghost', () => { camSet(i); Snd.click(); }, 11));
    G.wrap(['Zooms, temblor y destellos en los golpes.', 'Tiembla poco. El zoom se mueve despacio.', 'Sin temblor, destellos ni empujones. Para quien se marea.'][CAM], 336, 128, 280, 10, G.COL.MUTED, 13, 'left', 700);
    G.text('VIBRACIÓN', 336, 170, 12, G.COL.GOLD, 'left', 900);
    [['SÍ', true], ['NO', false]].forEach(([n, v], i) => G.button(336 + i * 66, 178, 60, 28, n, (sv.vibra !== false) === v ? 'on' : 'ghost', () => { sv.vibra = v; Save.write(); if (v) G.vib && G.vib([30]); }, 11));
    G.wrap('Al cambiar de marcha, al salir en verde, al caer de un salto y al batir un récord.', 336, 224, 280, 10, G.COL.MUTED, 13, 'left', 700);
    const same = root.MotoSound.source() === 'recorded' && CAM === 0 && (!m || Snd.MIX.every(k => m[k] === 1));
    G.button(336, 310, 280, 28, 'COMO AL PRINCIPIO', same ? 'off' : 'ghost', () => { if (same) return; camSet(0); root.MotoSound.setSource('recorded'); if (Snd.setMix) Snd.MIX.forEach(k => Snd.setMix(k, 1)); Snd.click(); }, 11);
  };
  S.pena = () => {
    const c = G.ctx, d = data(), lv = d.banda | 0, B = BANDAS[Math.min(lv, BANDAS.length - 1)]; G.bg('casco');
    G.header('MI PEÑA', () => go('home'));
    G.panel(12, 52, 300, 296, 0.92);
    G.text('LOS DE TU BARRIO', 26, 74, 12, G.COL.GOLD, 'left', 900);
    const m49 = moto49() || d.cur, me = d.own[m49] || { up: {}, col: 0 }, C3 = crew(), team = [{ n: 'Tú', moto: m49, up: me.up, col: me.col | 0, st: me.st, t: fullName(m49) }] // v1.00: tu 49
      .concat(C3.map((n, j) => ({ n, moto: B.pena[j].moto, up: B.pena[j].up, col: j % 2, t: CREW[n].t, slot: j }))); // v1.00: tus 3 compañeros
    const libres = CREW_IDS.filter(n => crewOk(n, d)), bloq = CREW_IDS.filter(n => !crewOk(n, d));
    team.forEach((q, i) => {
      const x = 22 + (i % 2) * 144, y = 84 + Math.floor(i / 2) * 128, w = 138, h = 122, key = keyOf(q.moto, q.col);
      G.rr(x, y, w, h, 8); c.fillStyle = i ? 'rgba(255,255,255,.05)' : 'rgba(79,210,255,.12)'; c.fill(); c.lineWidth = 1; c.strokeStyle = i ? 'rgba(255,255,255,.12)' : MYCOL; c.stroke();
      c.fillStyle = MYCOL; c.fillRect(x, y, 4, h);
      if (META()[key]) drawBike(c, key, x + 14, y + 76, 0, 0.21, { esc: (q.up && q.up.escape) | 0, up: q.up, st: q.st });
      G.text(q.n, x + 12, y + 96, 13, '#ffffff', 'left', 900, true);
      G.textFit(q.t, x + 12, y + 112, 9, w - 18, G.COL.MUTED, 'left', 700);
      if (q.slot !== undefined && libres.length > 3) { // v1.00: toca para cambiar de compañero
        G.text('⇄', x + w - 10, y + 18, 13, G.COL.ORANGE, 'right', 900);
        G.hit(x, y, w, h, () => { const cur = C3.slice(), others = cur.filter((n, k) => k !== q.slot);
          const pool = libres.filter(n => !others.includes(n)), k = pool.indexOf(cur[q.slot]);
          cur[q.slot] = pool[(k + 1) % pool.length]; d.crew = cur; Save.write(); Snd.click(); });
      }
    });
    if (bloq.length) G.textFit('Se unen al vencer bandas: ' + bloq.map(n => n + ' (' + BANDAS[CREW[n].need - 1].n + ')').join(' · '), 26, 340, 9, 278, '#8fa0b2', 'left', 700);
    else if (libres.length > 3) G.textFit('Toca un compañero para cambiarlo', 26, 340, 9, 278, '#8fa0b2', 'left', 700);
    // las bandas
    G.panel(326, 52, 302, 186, 0.92);
    G.text('4 CONTRA 4', 340, 74, 12, G.COL.GOLD, 'left', 900);
    G.text('Bandas vencidas: ' + Math.min(lv, BANDAS.length) + ' / ' + BANDAS.length, 614, 74, 11, '#ffffff', 'right', 800);
    BANDAS.forEach((b2, i) => { const x = 340 + i * 46, y = 84, beat = i < lv, next = i === lv;
      G.rr(x, y, 40, 26, 4); c.fillStyle = beat ? b2.col : next ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)'; c.fill();
      if (next) { c.lineWidth = 2; c.strokeStyle = G.COL.ORANGE; c.stroke(); }
      G.text(beat ? '✔' : String(i + 1), x + 20, y + 18, 12, beat ? '#0b0b0b' : next ? '#ffffff' : G.COL.MUTED, 'center', 900); });
    if (lv < BANDAS.length) { G.text('Siguiente: ' + B.n, 340, 132, 13, '#ffffff', 'left', 900, true); G.text(B.riders.map(q => q.n).join(' · '), 340, 148, 10, G.COL.MUTED, 'left', 700);
      G.text('Premio ' + G.money(B.premio), 340, 166, 11, G.COL.GOLD, 'left', 800); }
    else G.text('¡Habéis vencido a todas las bandas!', 340, 140, 13, G.COL.GREEN, 'left', 900);
    G.button(340, 184, 274, 40, '👥 A CORRER: 4 CONTRA 4', 'primary', () => go('motoBanda'), 14);
    // récords
    G.panel(326, 250, 302, 98, 0.92);
    G.text('RÉCORDS', 340, 272, 12, G.COL.GOLD, 'left', 900);
    const meds = CIRCUITOS.reduce((t, C) => t + ((d.best.salt[C.id] || {}).med || 0), 0);
    if (G.Card && (d.best.arr || d.best.cab)) G.button(540, 257, 78, 22, '🃏 ' + TR('TARJETA'), 'ghost', () => G.Card.open({ title: 'MIS RÉCORDS', mode: fullName(d.cur), bike: d.cur, st: (d.own[d.cur] || {}).st, // v1.08
      rows: [['Arrancón ⅛', d.best.arr ? G.fmt(d.best.arr, 3) + ' s' : '—'], ['Reacción', d.best.rt ? G.fmt(d.best.rt, 3) + ' s' : '—'], ['Caballito', Math.round(d.best.cab || 0) + ' m'], ['Saltos', '★ ' + meds + ' / ' + CIRCUITOS.length * 3]] }, G.mode), 10);
    [['Arrancón', d.best.arr ? G.fmt(d.best.arr, 2) + ' s' : '—'], ['Caballito', Math.round(d.best.cab || 0) + ' m'], ['Saltos', '★ ' + meds + ' / ' + CIRCUITOS.length * 3], ['Rivales', Math.min(d.liga | 0, RIVALES.length) + ' / ' + RIVALES.length]]
      .forEach(([k, v], i) => { const x = 340 + (i % 2) * 140, y = 294 + Math.floor(i / 2) * 22; G.text(k, x, y, 11, G.COL.MUTED, 'left', 700); G.text(v, x + 128, y, 11, '#ffffff', 'right', 900); });
    G.text('Amigos y retos online de moto: llegan con los fantasmas.', W / 2, 356, 9, '#5f6d7c', 'center', 700);
  };
  S.motoBanda = () => { // v0.79
    const c = G.ctx, d = data(), lv = d.banda | 0; G.bg('casco'); G.header('4 CONTRA 4 · ¼ DE MILLA', () => go(HUB()));
    // v1.00: liga de 49 cc: con qué moto corres y botón para cambiarla (solo entre tus 49)
    const m = moto49(), l49 = Object.keys(d.own).filter(id => licOf(id) === 0);
    G.textFit(TR('LIGA DE 49 cc · corres con tu ' + (m ? fullName(m) : '—')) + (licOf(d.cur) > 0 ? ' (' + TR('luego vuelves a tu ' + fullName(d.cur)) + ')' : ''), 16, 64, 11, l49.length > 1 ? 350 : 476, G.COL.INK, 'left', 700);
    G.button(l49.length > 1 ? W - 262 : W - 136, 49, 120, 22, '🏆 COPAS', d.copa ? 'primary' : 'ghost', () => go('motoCopas'), 10); // v1.06
    if (l49.length > 1) G.button(W - 136, 49, 120, 22, 'CAMBIAR DE 49 ›', 'ghost', () => { const i = l49.indexOf(m), n = l49[(i + 1) % l49.length]; if (licOf(d.cur) === 0) d.cur = n; else d.m49 = n; Save.write(); Snd.click(); G.toast(fullName(n), G.COL.GREEN); }, 9.5);
    BANDAS.forEach((B, i) => {
      const x = 16 + (i % 3) * 206, y = 76 + Math.floor(i / 3) * 136, w = 198, h = 128, beat = i < lv, next = i === lv, lock = i > lv;
      const anim = G.enter(c, x, y, w, h);
      G.rr(x, y, w, h, 12); c.fillStyle = next ? 'rgba(255,198,26,.12)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = next ? 2 : 1; c.strokeStyle = next ? G.COL.ORANGE : 'rgba(255,255,255,.12)'; c.stroke();
      c.fillStyle = B.col; G.rr(x + 8, y + 8, 5, 18, 2); c.fill();
      G.text((i + 1) + '. ' + B.n, x + 20, y + 22, 13, '#ffffff', 'left', 900, true);
      c.save(); if (lock) c.globalAlpha = 0.35;
      B.riders.forEach((q, j) => { const key = keyOf(q.moto, j % 2), mt = META()[key]; if (mt) drawBike(c, key, x + 14 + j * 44, y + 78 - (j % 2) * 4, 0, 0.1, { esc: (q.up && q.up.escape) | 0, up: q.up, st: ropa(q.n) }); });
      c.restore();
      G.text(B.riders.map(q => q.n).join(' · '), x + 10, y + 96, 9, G.COL.MUTED, 'left', 700);
      G.text(beat ? '✔ Vencida · revancha ' + G.money(Math.round(B.premio * 0.3 / 10) * 10) : lock ? '🔒 Gana a la anterior' : 'Premio ' + G.money(B.premio), x + 10, y + 114, 10, beat ? G.COL.GREEN : lock ? G.COL.MUTED : G.COL.GOLD, 'left', 800);
      if (anim) c.restore();
      if (!lock) G.hit(x, y, w, h, () => { ui.bSel = i; Snd.click(); }); // v1.06: antes, la estrategia
    });
    G.textFit('Puntos: 10-8-6-5-4-3-2-1 · +4 a quien gane', 16, 355, 10, 300, G.COL.MUTED, 'left', 800);
    G.text('Si llegas 1º tú: +' + G.money(100), W - 16, 355, 10, G.COL.GOLD, 'right', 800); // v0.94: abajo (arriba pisaba la cabecera)
    if (ui.bSel !== undefined && BANDAS[ui.bSel]) bandaSheet(c, { banda: ui.bSel }, () => { ui.bSel = undefined; });
  };
  // v1.06: antes del 4 contra 4: estrategia de la peña y ayuda de salida. o = opciones de start('banda')
  function bandaSheet(c, o, close) {
    const d = data(), B = BANDAS[o.banda], A = arrSet(), E = estOf(), C3 = crew();
    c.fillStyle = 'rgba(4,8,14,.78)'; c.fillRect(0, 0, W, H); G.hit(0, 0, W, H, close);
    G.panel(40, 34, 560, 312, 0.98); G.hit(40, 34, 560, 312, () => {});
    G.outlined(TR('TU PEÑA') + '  vs  ' + B.n.toUpperCase(), 320, 60, 18, '#ffffff', 'center', 4);
    if (o.copa) G.textFit(TR(copaOf(o.copa).n) + ' · ' + TR('carrera') + ' ' + (((d.copa && d.copa.i) | 0) + 1) + '/3', 320, 78, 11, 400, G.COL.GOLD, 'center', 900);
    G.text('ESTRATEGIA', 60, 98, 11, G.COL.GOLD, 'left', 900);
    Object.keys(EST).forEach((k, j) => G.button(60 + (j % 2) * 176, 106 + Math.floor(j / 2) * 34, 170, 28, EST[k].n, E === k ? 'on' : 'ghost', () => { d.est = k; Save.write(); Snd.click(); }, 10.5));
    G.wrap(EST[E].t, 60, 192, 340, 10.5, G.COL.INK, 14, 'left', 700);
    G.text('TU PEÑA', 60, 238, 11, G.COL.GOLD, 'left', 900);
    C3.forEach((n, j) => G.textFit(n + ' · ' + TR(CREW[n].t), 60, 256 + j * 16, 10, 340, '#ffffff', 'left', 700));
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(420, 92, 1, 196);
    G.text('SALIDA', 436, 98, 11, G.COL.GOLD, 'left', 900);
    [['TÚ', 0], ['AYUDA', 1]].forEach(([n, v], j) => G.button(436 + j * 74, 106, 68, 28, n, A.salida === v ? 'on' : 'ghost', () => { A.salida = v; Save.write(); Snd.click(); }, 10.5));
    G.wrap(A.salida ? 'Sale sola a 0,40 s del verde: nunca es nula' : 'Tú das gas en el verde', 436, 152, 148, 10, G.COL.MUTED, 13, 'left', 700);
    G.text('Premio', 436, 214, 11, G.COL.GOLD, 'left', 900); G.textFit(o.copa ? TR('al ganar la copa') : G.money(o.banda < (d.banda | 0) ? Math.round(B.premio * 0.3 / 10) * 10 : B.premio), 436, 232, 13, 150, '#ffffff', 'left', 900);
    G.button(346, 300, 100, 36, 'VOLVER', 'ghost', close, 13);
    G.button(452, 300, 132, 36, '¡A CORRER!', 'primary', () => { close(); start('banda', Object.assign({ vs: 1 }, o)); }, 15);
  }
  // v1.06: COPAS del 4 contra 4
  S.motoCopas = () => {
    const c = G.ctx, d = data(), lv = d.banda | 0, ui = S.motoCopas.ui = S.motoCopas.ui || {}; G.bg('casco'); G.header('COPAS · 4 CONTRA 4', () => go('motoBanda'));
    G.textFit('3 carreras seguidas contra 3 bandas. Gana la peña que sume más puntos entre las tres.', 16, 66, 11, 608, G.COL.INK, 'left', 700);
    COPAS.forEach((C, i) => { const x = 16 + i * 206, y = 80, w = 198, h = 220, lock = lv < C.need, cur = d.copa && d.copa.id === C.id ? d.copa : null, won = (d.copas || {})[C.id] | 0;
      G.rr(x, y, w, h, 12); c.fillStyle = 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = cur ? 2 : 1; c.strokeStyle = cur ? G.COL.ORANGE : 'rgba(255,255,255,.12)'; c.stroke();
      c.fillStyle = C.col; G.rr(x + 8, y + 8, 5, 18, 2); c.fill();
      G.textFit(TR(C.n), x + 20, y + 22, 14, w - 30, '#ffffff', 'left', 900);
      c.save(); c.globalAlpha = won ? 1 : 0.18; G.text('🏆', x + w / 2, y + 74, 40, G.COL.GOLD, 'center', 900); c.restore();
      C.b.forEach((bi, j) => { const B = BANDAS[bi], done = cur && j < cur.i; c.fillStyle = B.col; c.fillRect(x + 14, y + 104 + j * 18, 3, 11); G.textFit((j + 1) + '. ' + B.n + (done ? ' ✔' : ''), x + 22, y + 114 + j * 18, 10.5, w - 34, done ? G.COL.GREEN : G.COL.INK, 'left', 700); });
      G.textFit(won ? TR('Ganada') + ' ×' + won + ' · ' + TR('otra vez') + ' ' + G.money(Math.round(C.premio * 0.3 / 10) * 10) : TR('Premio') + ' ' + G.money(C.premio), x + 12, y + 172, 10.5, w - 24, won ? G.COL.GREEN : G.COL.GOLD, 'left', 800);
      if (lock) G.textFit('🔒 ' + TR('Gana a ' + C.need + ' bandas'), x + 12, y + 202, 11, w - 24, G.COL.MUTED, 'left', 800);
      else if (cur) G.button(x + 12, y + 182, w - 24, 30, TR('SEGUIR') + ' ' + (cur.i + 1) + '/3 · ' + cur.pts[0] + '-' + cur.pts[1], 'primary', () => { ui.sel = C.id; Snd.click(); }, 11);
      else G.button(x + 12, y + 182, w - 24, 30, 'EMPEZAR', d.copa ? 'ghost' : 'primary', () => { d.copa = { id: C.id, i: 0, pts: [0, 0] }; Save.write(); ui.sel = C.id; Snd.click(); }, 12);
    });
    if (d.copa) G.textFit('Empezar otra copa deja la que llevas a medias.', 16, 322, 10, 608, G.COL.MUTED, 'left', 700);
    const sel = ui.sel && copaOf(ui.sel);
    if (sel && d.copa && d.copa.id === sel.id) bandaSheet(c, { banda: sel.b[d.copa.i], copa: sel.id }, () => { ui.sel = undefined; });
    else ui.sel = undefined;
  };
  S.motoSaltos = () => {
    const c = G.ctx, d = data(); G.bg('casco'); G.header('SALTOS Y MORTALES', () => go(HUB()));
    G.text('Llega a la meta haciendo trucos: mortales, caballitos y aterrizajes perfectos. Cada medalla nueva da premio.', 16, 64, 11, G.COL.INK, 'left', 700);
    const pages = Math.ceil(CIRCUITOS.length / 2), pg = Math.min(pages - 1, S.motoSaltos.page | 0);
    CIRCUITOS.slice(pg * 2, pg * 2 + 2).forEach((C, j) => { const i = pg * 2 + j;
      const N = 2, w = Math.floor((W - 32 - (N - 1) * 8) / N), x = 16 + j * (w + 8), y = 76, h = 230, rec = d.best.salt[C.id] || { p: 0, med: 0 }, prev = i ? (d.best.salt[CIRCUITOS[i - 1].id] || {}).med || 0 : 1, lock = !prev && !C.practice;
      const anim = G.enter(c, x, y, w, h);
      c.save(); G.rr(x, y, w, h, 14); c.clip();
      if (!(root.Calles && root.Calles.postal(c, C.scene, x, y, w, h, { suelo: 0.8 }))) { const sky = Scenes.img(C.scene + '_sky'); if (sky) c.drawImage(sky, x - 40, y, w + 80, h * 0.75); else { c.fillStyle = '#1c2a3a'; c.fillRect(x, y, w, h); } } // v2.0: la postal del sitio
      c.fillStyle = lock ? 'rgba(5,9,14,.72)' : 'rgba(5,9,14,.38)'; c.fillRect(x, y, w, h);
      // perfil del circuito
      const Cc = build(C.piezas), k = (w - 20) / (Cc.fin + 10); c.strokeStyle = G.COL.ORANGE; c.lineWidth = 2; c.beginPath();
      for (let xx = 0; xx <= Cc.fin; xx += 1) { const hh = Cc.h(xx), px = x + 10 + xx * k, py = y + 150 - Math.max(-1.2, hh) * 9; xx ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      c.restore();
      c.lineWidth = lock ? 1 : 2; c.strokeStyle = lock ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.3)'; G.rr(x, y, w, h, 14); c.stroke();
      const tn = (C.practice && G.MotoWorkshop ? G.MotoWorkshop.tx('patio') : G.L(C.n)).toUpperCase(); c.font = 'italic 900 20px ' + G.FONT; // v0.89: el título encoge si no cabe (4 tarjetas, idiomas largos)
      G.outlined(tn, x + 12, y + 30, Math.max(11, Math.min(20, 20 * (w - 22) / c.measureText(tn).width)), '#ffffff', 'left', 5);
      G.text(C.t + ' s · ' + Math.round(Cc.fin) + ' m', x + 12, y + 46, 10, G.COL.INK, 'left', 800);
      for (let m = 0; m < 3; m++) G.text('★', x + 14 + m * 22, y + 182, 20, m < rec.med ? G.COL.GOLD : 'rgba(255,255,255,.18)', 'left', 900);
      G.textFit(lock ? '🔒 Saca bronce en ' + CIRCUITOS[i - 1].n : rec.p ? 'Récord ' + rec.p.toLocaleString('es-ES') : 'Sin jugar', x + 12, y + 202, 10, w - 20, lock ? G.COL.MUTED : '#ffffff', 'left', 800);
      G.text('🥉 ' + C.med[0] / 1000 + 'k · 🥈 ' + C.med[1] / 1000 + 'k · 🥇 ' + C.med[2] / 1000 + 'k', x + 12, y + 218, 9.5, G.COL.MUTED, 'left', 700);
      if (anim) c.restore();
      if (!lock) G.hit(x, y, w, h, () => start('salto', { circ: i }));
    });
    G.button(16, 319, 84, 32, '‹', 'ghost', () => { S.motoSaltos.page = (pg + pages - 1) % pages; }, 18); G.button(540, 319, 84, 32, '›', 'ghost', () => { S.motoSaltos.page = (pg + 1) % pages; }, 18); G.text((pg + 1) + ' / ' + pages, 320, 341, 12, G.COL.MUTED, 'center', 800);
  };
  S.motoTaller = () => {
    const c = G.ctx, d = data(), id = d.cur, own = d.own[id]; G.bg('oxido'); G.header('TALLER DE MOTOS', () => go(HUB()));
    if (!own) { go('motos'); return; }
    showroom(c, 0, 43, 300, H);
    const key = keyOf(id, own.col), mt = META()[key];
    if (mt) { const s = 180 / mt.w; drawBike(c, key, 150 - (mt.f[0] - mt.r[0]) * s / 2, 291, 0, s, { esc: own.up.escape | 0, up: own.up, st: own.st }); }
    G.outlined(fullName(id), 16, 76, 22, '#ffffff', 'left', 5);
    if (G.MotoWorkshop) G.button(136, 104, 151, 28, G.MotoWorkshop.tx('builds'), 'ghost', () => G.MotoWorkshop.open(), 10);
    revTick(); G.button(16, 104, 104, 24, REV ? '🔊 …' : '🔊 ESCUCHAR', REV ? 'on' : 'ghost', () => { if (!REV) revStart(id); }, 10); // v0.99: oír tu moto
    if (G.Guia && G.Guia.regalo && G.Guia.regalo()) G.textFit('🎁 Paco te regala el primer cambio de ESTILO', 16, 335, 10.5, 278, G.COL.GOLD, 'left', 900, true);
    const sp = spec(id, own.up); G.text(G.fmt(sp.cv, 1) + ' CV · punta ' + G.speed(sp.vtop) + ' ' + G.unit() + ' · ' + cilName(id, sp.cil).replace(' de serie', '') + ' · carbu ' + CARBU[own.up.carbu | 0], 16, 94, 10.5, G.COL.INK, 'left', 700);
    c.fillStyle = G.COL.BG; c.fillRect(300, 43, W - 300, H - 43);
    const TS = S.motoTaller.ui = S.motoTaller.ui || { tab: 'motor', sub: 'pintura' }; ['carraca', 'spray', 'pegatina'].forEach(sbuf); // v0.78
    [['motor', '🔧 MOTOR'], ['carbu', '🧰 PACO'], ['estilo', '🎨 ESTILO']].forEach(([k, t], i) => G.button(312 + i * 107, 50, 101, 30, t, TS.tab === k ? 'primary' : 'ghost', () => { TS.tab = k; Snd.click(); }, 11));
    if (TS.tab === 'estilo') { if (G.Ropero && G.Ropero.on) { TS.tab = 'motor'; G.Ropero.abre(); return; } tallerEstilo(c, d, id, own, TS); return; }
    if (TS.tab === 'carbu') { tallerCarbu(c, id, own); return; }
    const ks = Object.keys(UPS), pg = TS.motorPage | 0;
    ks.slice(pg * 4, pg * 4 + 4).forEach((k, j) => { const i = j; // v0.77: 8 mejoras en filas compactas
      const U = UPS[k], lvl = own.up[k] | 0, y = 86 + i * 56, x = 312, w = 316, max = lvl >= U.max, p = max ? 0 : upPrice(id, k, lvl);
      G.rr(x, y, w, 51, 8); c.fillStyle = k === 'cilindro' ? 'rgba(255,140,40,.09)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.1)'; c.stroke();
      G.textFit(U.n, x + 10, y + 17, 11.5, 177, '#ffffff', 'left', 900, true);
      G.textFit(k === 'carbu' ? CARBU[lvl] + (max ? '' : ' → ' + CARBU[lvl + 1]) : k === 'cilindro' ? cilName(id, lvl) + (max ? '' : ' → ' + cilName(id, lvl + 1)) : U.d, x + 10, y + 34, 9, 177, G.COL.MUTED, 'left', 700);
      for (let l = 0; l < U.max; l++) { c.fillStyle = l < lvl ? G.COL.ORANGE : 'rgba(255,255,255,.15)'; G.rr(x + w - 128 + l * 9, y + 12, 7, 7, 2); c.fill(); }
      G.button(x + w - 96, y + 6, 90, 38, max ? 'AL MÁXIMO' : G.money(p), max ? 'off' : G.save.money >= p ? 'primary' : 'off', () => { if (Math.abs(G.clock - (TS.compra || -9)) < 0.7) return; if (Save.spend(p)) { TS.compra = G.clock; own.up[k] = lvl + 1; Save.write(); if (['susp', 'gomas'].includes(k)) Snd.fx && Snd.fx('pieza', 0.6); else sfx('carraca', 0.6, 'pieza'); G.toast(k === 'cilindro' ? 'Cilindro de ' + cilName(id, lvl + 1) + ' montado' : U.n + ' nivel ' + (lvl + 1), G.COL.GREEN); } }, 11);
    });
    G.button(312, 320, 148, 30, '‹ 1 / 2', pg === 0 ? 'off' : 'ghost', () => { TS.motorPage = 0; Snd.click(); }, 12);
    G.button(468, 320, 160, 30, '2 / 2 ›', pg === 1 ? 'off' : 'ghost', () => { TS.motorPage = 1; Snd.click(); }, 12);
  };


  // v0.71: carburación: el chiclé y la lectura de la bujía. Cambiarlo es gratis (es apretar un tornillo).
  const PLUG = { blanca: ['#f2f2ee', 'BLANCA', 'Va muy pobre: más potencia… y mucho riesgo de GRIPAR'], gris: ['#c9c4b8', 'GRIS CLARA', 'Un pelo pobre: corre más pero se calienta'],
    marron: ['#b8794a', 'MARRÓN CLARA', '¡Perfecta! Así la quiere el motor'], oscura: ['#5a3a26', 'MARRÓN OSCURA', 'Algo rica: motor fresco, menos potencia'], negra: ['#1d1a18', 'NEGRA', 'Muy rica: humo, poca potencia, motor frío'] };
  const PACO = { roto: ['Esto no es una moto, es un sonajero.', 'Has traído la moto o los restos?', 'Madre mía… ¿la has tirado por un barranco?'],
    golpes: ['¿Otra vez por el suelo? El caballito no se hace mirando el móvil.', 'Te la dejo nueva, pero conduce con cabeza.', 'Esos arañazos no los ha hecho una paloma.'],
    pobre: ['¿Chiclé tan pequeño? Tú quieres gripar, chaval.', 'Así corre más… hasta que deja de correr.'], rico: ['Echa más humo que la barbacoa de mi cuñado.', 'Tan rica la llevas que se ahoga.'],
    ok: ['Una 49 bien carburada es una joya.', 'Aquí se arregla todo menos el corazón.', 'Escucha ese 2 tiempos… música.', 'Lo que no arregla Paco no lo arregla nadie.', 'El secreto: mezcla buena y bujía limpia.'] };
  function tallerCarbu(c, id, own) { // v0.72: PACO, el mecánico: daños, chiclé y bujía
    const carbu = own.up.carbu | 0, opt = jetOpt(carbu), ch = own.ch === undefined ? opt : own.ch, fx = jetFx(carbu, ch), P = PLUG[fx.plug], X0 = 316, dmg = own.dmg || 0;
    const set = v => { v = Math.max(JET[0], Math.min(JET[1], v)); if (v === ch) return; own.ch = v; Save.write(); Snd.click(); };
    const mood = dmg >= 60 ? 'roto' : dmg >= 20 ? 'golpes' : fx.dj <= -3 ? 'pobre' : fx.dj >= 3 ? 'rico' : 'ok', L = PACO[mood], q = L[(Math.floor(G.clock / 6) + id.length) % L.length];
    G.text('🧔 PACO', X0, 102, 13, G.COL.GOLD, 'left', 900, true); G.text('el mecánico del barrio', X0 + 66, 102, 9.5, G.COL.MUTED, 'left', 700);
    G.wrap('«' + TR(q) + '»', X0, 117, 306, 10, '#ffffff', 12, 'left', 700);
    // estado y reparación
    const price = G.Guia && G.Guia.aprendiendo && G.Guia.aprendiendo() ? 0 : Math.round(dmg * (2 + MOTOS[id].price / 2000) * PF('mRepair') / 10) * 10; // v0.99: aprendiendo, gratis
    G.text('Estado de la moto: ' + (100 - dmg) + ' %' + (dmg ? ' · −' + Math.round(dmg * 0.12) + ' % potencia' : ''), X0, 148, 10.5, dmg >= 50 ? G.COL.RED : dmg ? G.COL.ORANGE : G.COL.GREEN, 'left', 800);
    c.fillStyle = 'rgba(255,255,255,.12)'; G.rr(X0, 154, 170, 6, 3); c.fill(); c.fillStyle = dmg >= 50 ? G.COL.RED : dmg ? G.COL.ORANGE : G.COL.GREEN; G.rr(X0, 154, 170 * (100 - dmg) / 100, 6, 3); c.fill();
    G.button(X0 + 182, 136, 126, 30, dmg ? (price ? 'REPARAR · ' + G.money(price) : 'REPARAR GRATIS') : '✓ COMO NUEVA', dmg && G.save.money >= price ? 'green' : 'off', () => { if (dmg && (!price || Save.spend(price))) { own.dmg = 0; Save.write(); Snd.fx && Snd.fx('pieza', 0.6); G.Metas && G.Metas.ev('reparar'); G.toast('Paco: «Como nueva. No me la rompas»', G.COL.GREEN); } }, 11);
    // chiclé
    G.text('CHICLÉ DEL CARBURADOR', X0, 186, 11, G.COL.GOLD, 'left', 900);
    G.button(X0, 192, 38, 34, '−', 'ghost', () => set(ch - 2), 20); G.button(X0 + 96, 192, 38, 34, '+', 'ghost', () => set(ch + 2), 20);
    G.outlined(String(ch), X0 + 67, 219, 26, '#ffffff', 'center', 4);
    G.text('Bueno para ' + CARBU[carbu] + ': ' + opt, X0 + 144, 204, 9.5, G.COL.MUTED, 'left', 700);
    if (ch !== opt) G.button(X0 + 144, 210, 100, 22, 'PONER ' + opt, 'green', () => set(opt), 10);
    // bujía
    const bx = X0, by = 240; c.fillStyle = '#e8e8ea'; G.rr(bx, by, 60, 14, 4); c.fill(); c.fillStyle = '#9aa1ab'; c.fillRect(bx + 60, by + 3, 22, 8);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#7d848e'; c.fillRect(bx + 62 + i * 5, by + 2, 2, 10); }
    c.fillStyle = P[0]; c.beginPath(); c.arc(bx + 86, by + 7, 6, 0, 7); c.fill(); c.strokeStyle = '#444'; c.lineWidth = 1; c.stroke();
    G.text('Bujía ' + P[1], X0 + 102, by + 6, 11, '#ffffff', 'left', 900, true); G.wrap(P[2], X0 + 102, by + 19, 204, 9.5, G.COL.INK, 11, 'left', 700);
    const pct = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + ' %';
    G.text('Potencia ' + pct(fx.pw - 1) + ' · Calor ' + pct(fx.heat - 1) + ' · Humo ' + pct(fx.smoke - 1), X0, 288, 10.5, fx.dj < -2 ? G.COL.RED : '#ffffff', 'left', 800);
    const wk = (G.Clima && G.Clima.at('ciudad')) || 'seco', WT = (G.Clima && G.Clima.T[wk]) || {};
    G.wrap('Hoy: ' + (WT.ico || '') + ' ' + (WT.name || 'Despejado') + '. ' + (wk === 'calor' ? 'Con calor se calienta antes: no la pongas pobre.' : wk === 'frio' ? 'Con frío cuesta arrancar: un chiclé algo rico ayuda.' : wk === 'lluvia' ? 'Con lluvia hay menos agarre.' : 'Buen día para apurar la carburación.') + ' Si se calienta demasiado, GRIPA: aprieta ⬇ (embrague) en medio segundo.', X0, 306, 306, 9.5, G.COL.MUTED, 12, 'left', 700);
  }

  // pestaña de estilo del taller: elegir es gratis si ya lo tienes; cada cambio cuesta poco y se ve al momento
  function buyStyle(own, k, v, price, label) {
    const st = sanStyle(own); if (st[k] === v) return; if (G.Ropero && G.Ropero.on) price = G.Ropero.precio(k, v, price);
    const gift = price && G.Guia && G.Guia.regalo && G.Guia.regalo(); if (gift) price = 0; // v0.99: el primer cambio de estilo de la guía lo regala Paco
    if (price && !Save.spend(price)) { G.toast('Te faltan ' + G.money(price - G.save.money), G.COL.RED); return; }
    if (gift) { G.Guia.regalado(); G.toast('Paco: «Esta te la regalo yo»', G.COL.GOLD); label = null; }
    if (v === null || v === 0 || v === '') delete st[k]; else st[k] = v; if (G.Ropero) G.Ropero.apunta(k, v);
    if (gift && k === 'vinilo' && v) { st.vins = st.vins || []; if (st.vins.indexOf(v) < 0) st.vins.push(v); } // regalado: ya es tuyo
    Save.write();
    const snd = { c1: 'spray', c2: 'spray', fin: 'spray', llanta: 'spray', vinilo: 'pegatina', vcol: 'spray', vcol2: 'spray', pg: 'pegatina' }[k]; // v0.78
    if (snd) sfx(snd, 0.55, 'pieza'); else Snd.fx && Snd.fx('pieza', 0.5); if (label) G.toast(label + (price ? ' · −' + G.money(price) : ''), G.COL.GREEN);
  }
  function swatches(c, x, y, cur, price, pick, allowNone) {
    const list = allowNone ? [null].concat(COLORES) : COLORES;
    list.forEach((col, i) => { const xx = x + (i % 9) * 34, yy = y + Math.floor(i / 9) * 34, on = (cur || null) === col;
      G.rr(xx, yy, 28, 28, 7); c.fillStyle = col || 'rgba(255,255,255,.06)'; c.fill(); c.lineWidth = on ? 3 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.25)'; c.stroke();
      if (!col) G.text('DE SERIE', xx + 14, yy + 17, 6.5, '#ffffff', 'center', 900);
      G.hit(xx, yy, 28, 28, () => pick(col)); });
    G.text('Cada color: ' + G.money(price), x, y + 78, 9.5, G.COL.MUTED, 'left', 700);
  }
  function tallerEstilo(c, d, id, own, TS) {
    const st = sanStyle(own), P = PZ() || {};
    const SUBS = [['pintura', 'PINTURA'], ['acabado', 'ACABADO'], ['vinilo', 'VINILOS'], ['casco', 'CASCO'], ['piloto', 'PILOTO'], ['ruedas', 'LLANTAS'], ['escape', 'ESCAPE'], ['neon', 'NEÓN·HUMO'], ['extras', 'EXTRAS'], ['claxon', 'CLAXON']];
    const crow = (y, t, k, label, price) => { G.text(t + ' · ' + G.money(price), X0, y, 10, G.COL.GOLD, 'left', 900); // fila de colores compacta
      [null].concat(COLORES).forEach((col, i) => { const xx = X0 + i * 18.3, yy = y + 6, on = (st[k] || null) === col; G.rr(xx, yy, 15, 15, 4); c.fillStyle = col || '#555'; c.fill(); c.lineWidth = on ? 2.5 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.25)'; c.stroke();
        if (!col) G.text('×', xx + 7.5, yy + 11.5, 10, '#fff', 'center', 900); G.hit(xx, yy, 16, 18, () => buyStyle(own, k, col, col ? price : 0, label)); }); };
    const opts = (y, list, k, cols, w, h, none) => [['', none, 0]].concat(list).forEach((o, i) => { const v = o[0], on = (st[k] || '') === v, p = o[o.length - 1], x = X0 + (i % cols) * (w + 4), yy = y + Math.floor(i / cols) * (h + 4);
      G.button(x, yy, w, h, (on ? '✓ ' : '') + o[1] + (p && !on ? ' · ' + G.money(p) : ''), on ? 'primary' : 'ghost', () => { if (!on) buyStyle(own, k, v || null, p, v ? o[1] : none); }, 9); });
    SUBS.forEach(([k, t], i) => { const x = 312 + (i % 5) * 64, y = 86 + Math.floor(i / 5) * 30; G.button(x, y, 61, 26, t, TS.sub === k ? 'green' : 'ghost', () => { TS.sub = k; Snd.click(); }, 8.5); });
    const X0 = 312, Y0 = 156;
    if (TS.sub === 'pintura') {
      G.text('COLOR PRINCIPAL', X0, Y0, 11, G.COL.GOLD, 'left', 900);
      swatches(c, X0, Y0 + 8, st.c1, 120, col => buyStyle(own, 'c1', col, col ? 120 : 0, 'Pintura principal'), true);
      G.text('COLOR SECUNDARIO', X0, Y0 + 104, 11, G.COL.GOLD, 'left', 900);
      swatches(c, X0, Y0 + 112, st.c2, 120, col => buyStyle(own, 'c2', col, col ? 120 : 0, 'Pintura secundaria'), true);
    } else if (TS.sub === 'vinilo') {
      // v0.91: por páginas (12 por página), dos colores y, según el diseño, número, país, patrocinador o texto
      const L = [['', 'Sin vinilo', 0]].concat(VINILOS), per = 12, pages = Math.ceil(L.length / per);
      if (TS.vpage === undefined) TS.vpage = Math.max(0, Math.floor(L.findIndex(v => v[0] === (st.vinilo || '')) / per));
      const pg = Math.max(0, Math.min(pages - 1, TS.vpage | 0));
      L.slice(pg * per, pg * per + per).forEach(([k, n, p], i) => { const x = X0 + (i % 3) * 106, y = Y0 - 8 + Math.floor(i / 3) * 26, on = (st.vinilo || '') === k, mine = !k || (st.vins || []).indexOf(k) >= 0;
        G.button(x, y, 102, 23, (on ? '✓ ' : '') + n + (p && !on && !mine ? ' · ' + G.money(p) : ''), on ? 'primary' : 'ghost', () => { const m0 = G.save.money; buyStyle(own, 'vinilo', k, mine ? 0 : p, n);
          if (k && st.vinilo === k && (mine || G.save.money < m0)) { st.vins = st.vins || []; if (st.vins.indexOf(k) < 0) st.vins.push(k); Save.write(); } }, 8.5); });
      const ry = Y0 + 98;
      G.button(X0, ry, 26, 22, '‹', 'ghost', () => { TS.vpage = (pg + pages - 1) % pages; Snd.click(); }, 13);
      G.text((pg + 1) + '/' + pages, X0 + 41, ry + 15, 10, G.COL.MUTED, 'center', 800);
      G.button(X0 + 56, ry, 26, 22, '›', pg < pages - 1 ? 'green' : 'ghost', () => { TS.vpage = (pg + 1) % pages; Snd.click(); }, 13);
      const V = st.vinilo, ox = X0 + 92, step = (k, n, fn) => { G.button(ox, ry, 24, 22, '‹', 'ghost', () => { fn(-1); }, 12); G.textFit(n, ox + 80, ry + 15, 10, 104, '#ffffff', 'center', 800); G.button(ox + 136, ry, 24, 22, '›', 'ghost', () => { fn(1); }, 12); };
      const setSt = (k, v) => { if (v === undefined || v === '') delete st[k]; else st[k] = v; Save.write(); sfx('pegatina', 0.4, 'pieza'); };
      if (V === 'numero' || V === 'kit') { const n = st.num === undefined ? 49 : st.num; step('num', (V === 'kit' ? '#' : 'Dorsal ') + n, d2 => setSt('num', (n + d2 + 100) % 100));
        if (V === 'kit') { const si = st.spon | 0; G.button(ox + 166, ry, 54, 22, 'MARCA ›', 'ghost', () => setSt('spon', (si + 1) % SPONS.length), 8.5); } }
      else if (V === 'pais') { const pi = Math.max(0, PAISES.findIndex(v => v[0] === (st.pais || 'es'))); step('pais', PAISES[pi][1], d2 => setSt('pais', PAISES[(pi + d2 + PAISES.length) % PAISES.length][0])); }
      else if (V === 'texto' || V === 'grafiti') G.button(ox, ry, 160, 22, '✏ ' + (st.txt || 'BARRIO'), 'ghost', () => G.ask('Texto del vinilo (12 letras)', st.txt || '', t => { if (t === null) return; setSt('txt', cleanTxt(t)); }, 12), 10);
      const crowV = (y, t, k) => { G.text(t, X0, y, 9, G.COL.GOLD, 'left', 900);
        [null].concat(COLORES).forEach((col, i) => { const xx = X0 + i * 18.6, yy = y + 4, on = (st[k] || null) === col; G.rr(xx, yy, 16, 16, 4); c.fillStyle = col || 'rgba(255,255,255,.08)'; c.fill();
          c.lineWidth = on ? 2.5 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.25)'; c.stroke(); if (!col) G.text('AUTO', xx + 8, yy + 10.5, 5.5, '#ffffff', 'center', 900);
          G.hit(xx, yy, 17, 18, () => buyStyle(own, k, col, 0)); }); };
      crowV(Y0 + 132, 'COLOR 1 DEL VINILO (gratis)', 'vcol'); crowV(Y0 + 160, 'COLOR 2: CONTORNOS Y DETALLES (gratis)', 'vcol2');
    } else if (TS.sub === 'casco') { // v0.68: color, diseño, visera y adorno
      const cs = TS.csub || 'color';
      [['color', 'COLOR'], ['diseno', 'DISEÑO'], ['visera', 'VISERA'], ['adorno', 'ADORNO']].forEach(([k, t], i) => G.button(X0 + i * 80, Y0 - 8, 76, 24, t, cs === k ? 'green' : 'ghost', () => { TS.csub = k; Snd.click(); }, 9.5));
      if (cs === 'color') { crow(Y0 + 34, 'CASCO', 'casco', 'Casco', 60); crow(Y0 + 76, 'RAYAS, DIBUJO Y ADORNO', 'cascoR', 'Color de las rayas', 60);
        G.text('El segundo color pinta las rayas, el dibujo del diseño', X0, Y0 + 124, 9, G.COL.MUTED, 'left', 700); G.text('(llamas, cuadros, estrellas, rayo) y la cresta o la antena.', X0, Y0 + 137, 9, G.COL.MUTED, 'left', 700); }
      else if (cs === 'diseno') { opts(Y0 + 26, CDIS, 'cd', 3, 101, 30, 'De serie'); G.text('Los colores salen de COLOR (casco y segundo color).', X0, Y0 + 138, 9, G.COL.MUTED, 'left', 700); }
      else if (cs === 'visera') { opts(Y0 + 26, VISE.map(v => [v[0], v[1], v[3]]), 'vis', 2, 154, 30, 'Ahumada (de serie)');
        VISE.forEach((v, i) => { const j = i + 1, x = X0 + (j % 2) * 158 + 142, y = Y0 + 26 + Math.floor(j / 2) * 34 + 9; c.fillStyle = v[2] || '#ff4fd8'; c.beginPath(); c.arc(x, y + 6, 4.5, 0, 7); c.fill(); }); }
      else { opts(Y0 + 26, ACCS, 'acc', 2, 154, 30, 'Sin adorno'); G.text('Se ve encima del casco. Cresta y antena llevan el segundo color.', X0, Y0 + 138, 9, G.COL.MUTED, 'left', 700); }
    } else if (TS.sub === 'piloto') {
      G.text('POSTURA AL IR', X0, Y0, 11, G.COL.GOLD, 'left', 900);
      [[undefined, 'DE SERIE'], [0, 'SENTADO'], [1, 'AGACHADO'], [2, 'DE PIE']].forEach(([v, n], i) => { const on = st.post === v;
        G.button(X0 + i * 80, Y0 + 8, 76, 28, n, on ? 'primary' : 'ghost', () => { if (on) return; if (v === undefined) delete st.post; else st.post = v; Save.write(); Snd.fx && Snd.fx('pieza', 0.4); G.toast('Postura: ' + n.toLowerCase(), G.COL.GREEN); }, 10); });
      crow(Y0 + 58, 'RAYAS DE LA CHAQUETA', 'chq', 'Chaqueta', 60);
      crow(Y0 + 96, 'PANTALÓN', 'pan', 'Pantalón', 60);
      G.text('El casco se pinta en la pestaña CASCO.', X0, Y0 + 138, 9, G.COL.MUTED, 'left', 700);
      if (G.MotoWorkshop) ['suave', 'racing', 'libre'].forEach((k, i) => G.button(X0 + i * 105, Y0 + 148, 99, 34, G.MotoWorkshop.tx(k), (st.riding || 0) === i ? 'green' : 'ghost', () => buyStyle(own, 'riding', i, 0, G.MotoWorkshop.tx(k)), 10));
    } else if (TS.sub === 'ruedas') {
      const names = P.ruedasN || [], at = img('ruedas'), T = P.T || 169, page = TS.rpage | 0, per = 8;
      const opts = [0].concat(names.map((_, i) => 11 + i)), shown = opts.slice(page * per, page * per + per);
      shown.forEach((rw, i) => { const x = X0 + (i % 4) * 78, y = Y0 - 6 + Math.floor(i / 4) * 66, on = (st.rueda || 0) === rw, price = rw ? 300 + (rw % 5) * 120 : 0;
        G.rr(x, y, 72, 60, 8); c.fillStyle = on ? 'rgba(255,198,26,.15)' : 'rgba(255,255,255,.05)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.15)'; c.stroke();
        if (at && rw) c.drawImage(at, (rw - 1) * T, 0, T, T, x + 18, y + 3, 36, 36); else G.text('DE SERIE', x + 36, y + 24, 9, '#fff', 'center', 900);
        G.text(rw ? (RUEDAN[names[rw - 11]] || names[rw - 11]) : 'La suya', x + 36, y + 47, 8, '#ffffff', 'center', 800); G.text(on ? 'PUESTA' : price ? G.money(price) : 'GRATIS', x + 36, y + 57, 7.5, on ? G.COL.GREEN : G.COL.GOLD, 'center', 800);
        G.hit(x, y, 72, 60, () => buyStyle(own, 'rueda', rw, price, rw ? 'Llantas ' + (RUEDAN[names[rw - 11]] || '') : 'Llantas de serie')); });
      const pages = Math.ceil(opts.length / per); if (pages > 1) { G.button(X0, Y0 + 128, 40, 24, '‹', 'ghost', () => { TS.rpage = (page + pages - 1) % pages; }, 14); G.button(X0 + 272, Y0 + 128, 40, 24, '›', 'ghost', () => { TS.rpage = (page + 1) % pages; }, 14); G.text((page + 1) + '/' + pages, X0 + 156, Y0 + 144, 10, G.COL.MUTED, 'center', 800); }
      G.text('COLOR DE LLANTA', X0, Y0 + 168, 10, G.COL.GOLD, 'left', 900);
      [null].concat(COLORES).forEach((col, i) => { const xx = X0 + i * 18.3, yy = Y0 + 174, on = (st.llanta || null) === col; G.rr(xx, yy, 15, 15, 4); c.fillStyle = col || '#555'; c.fill(); c.lineWidth = on ? 2.5 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.25)'; c.stroke(); G.hit(xx, yy, 16, 18, () => buyStyle(own, 'llanta', col, col ? 150 : 0, 'Color de llanta')); });
    } else if (TS.sub === 'escape' && !(META()[keyOf(id, own.col)] || {}).e) { // v0.96: escape de 4 tiempos ya dibujado
      G.text('ESCAPE DE SERIE', X0, Y0 + 4, 11, G.COL.GOLD, 'left', 900);
      G.wrap('Esta moto lleva su escape de 4 tiempos de fábrica. Los diseños de expansión son para las 49 cc.', X0, Y0 + 26, 300, 10, '#ffffff', 14);
      G.wrap('La potencia del escape se sube igual en la pestaña MOTOR.', X0, Y0 + 66, 300, 9, G.COL.MUTED, 13);
    } else if (TS.sub === 'escape') {
      const names = P.escapesN || [], at = img('escapes'), fam = (META()[keyOf(id, own.col)] || {}).et === 'm' ? 1 : 0;
      [0].concat(names.map((_, i) => i + 1)).forEach((e, i) => { const x = X0 + (i % 2) * 158, y = Y0 - 6 + Math.floor(i / 2) * 50, on = (st.esc || 0) === e, price = e ? 500 + e * 120 : 0;
        G.rr(x, y, 152, 44, 8); c.fillStyle = on ? 'rgba(255,198,26,.15)' : 'rgba(255,255,255,.05)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(255,255,255,.15)'; c.stroke();
        const r = e ? P.escapes[8 + (e - 1) * 2 + fam] : null; if (at && r) { const k = Math.min(70 / r[2], 34 / r[3]); c.drawImage(at, r[0], r[1], r[2], r[3], x + 4, y + 5, r[2] * k, r[3] * k); }
        G.text(e ? ESCN[names[e - 1]] || names[e - 1] : 'Según el taller', x + (e ? 80 : 10), y + 19, 9.5, '#ffffff', 'left', 900);
        G.text(on ? 'PUESTO' : price ? G.money(price) : 'Nivel del escape', x + (e ? 80 : 10), y + 33, 8.5, on ? G.COL.GREEN : G.COL.GOLD, 'left', 800);
        G.hit(x, y, 152, 44, () => buyStyle(own, 'esc', e, price, e ? 'Escape ' + (ESCN[names[e - 1]] || '') : 'Escape de serie')); });
      G.text('Solo cambia cómo se ve; la potencia la da el nivel del escape (pestaña MOTOR).', X0, Y0 + 200, 8.5, G.COL.MUTED, 'left', 700);
    } else if (TS.sub === 'neon') { // v0.68
      crow(Y0, 'NEÓN DE BAJOS', 'neon', 'Neón de bajos', 250);
      crow(Y0 + 42, 'HUMO DEL ESCAPE Y DE LA RUEDA', 'humo', 'Humo de colores', 150);
      G.text('PETARDEO · ' + G.money(400), X0, Y0 + 90, 10, G.COL.GOLD, 'left', 900);
      [[0, 'NO'], [1, 'SÍ, CON LLAMAS']].forEach(([v, n], i) => { const on = (st.pet | 0) === v; G.button(X0 + i * 104, Y0 + 98, i ? 150 : 96, 28, (on ? '✓ ' : '') + n, on ? 'primary' : 'ghost', () => { if (!on) buyStyle(own, 'pet', v || null, v ? 400 : 0, v ? 'Petardeo' : 'Sin petardeo'); }, 10); });
      G.text('El escape escupe llamas y pega estallidos al soltar el gas', X0, Y0 + 142, 9, G.COL.MUTED, 'left', 700);
      G.text('con el motor arriba. El neón brilla debajo de la moto.', X0, Y0 + 155, 9, G.COL.MUTED, 'left', 700);
    } else if (TS.sub === 'claxon') { // v0.73: más cláxones (algunos de broma)
      CLAX.forEach(([k, n, p], i) => { const x = X0 + (i % 2) * 158, y = Y0 - 4 + (i >> 1) * 36, on = (st.claxon || 'claxon_a') === k;
        G.button(x, y, 112, 30, (on ? '✓ ' : '') + n + (p && !on ? ' · ' + G.money(p) : ''), on ? 'primary' : 'ghost', () => { if (!on) buyStyle(own, 'claxon', k === 'claxon_a' ? null : k, p, n); }, 9);
        G.button(x + 114, y, 38, 30, '🔊', 'ghost', () => { Snd.init && Snd.init(); preload(); Snd.loadFx && Snd.loadFx(); hornPlay(k, 0.7); }, 12); });
      G.text('En la ciudad suena con 📢 PITA (o la tecla H).', X0, Y0 + 150, 9.5, G.COL.MUTED, 'left', 700);
    } else if (TS.sub === 'acabado') { // v0.73
      G.text('ACABADO DE LA PINTURA PRINCIPAL', X0, Y0, 10, G.COL.GOLD, 'left', 900);
      opts(Y0 + 6, FINS, 'fin', 3, 100, 26, 'Brillo normal');
      G.text('PEGATINA', X0, Y0 + 76, 10, G.COL.GOLD, 'left', 900);
      opts(Y0 + 82, PEGS, 'pg', 3, 100, 22, 'Sin pegatina');
      if (st.pg) { G.text('SITIO', X0 + 208, Y0 + 76, 10, G.COL.GOLD, 'left', 900); ['CENTRO', 'DELANTE', 'ATRÁS'].forEach((t, i) => { const on = (st.pgs | 0) === i; G.button(X0 + 104 + i * 70, Y0 + 158, 66, 22, t, on ? 'green' : 'ghost', () => { st.pgs = i; if (!i) delete st.pgs; Save.write(); Snd.click(); }, 9); }); }
    } else if (TS.sub === 'extras') { // v0.73
      crow(Y0, 'LLANTAS QUE BRILLAN', 'rglow', 'Llantas que brillan', 220);
      G.text('LETRAS EN LOS NEUMÁTICOS', X0, Y0 + 44, 10, G.COL.GOLD, 'left', 900);
      opts(Y0 + 50, LETRAS, 'letras', 3, 100, 26, 'Sin letras');
      G.text('MASCOTA (VA DETRÁS CONTIGO)', X0, Y0 + 94, 10, G.COL.GOLD, 'left', 900);
      opts(Y0 + 100, MASCS, 'masc', 4, 76, 24, 'Ninguna');
      G.text('MATRÍCULA (ROZA EL SUELO EN EL CABALLITO)', X0, Y0 + 140, 10, G.COL.GOLD, 'left', 900); // v0.79
      opts(Y0 + 146, PLACAS, 'placa', 3, 102, 22, 'Amarilla');
    }
  }

  // ---------- Botón en el inicio ----------
  function homeButton(x, y, w, h) { // v0.74: casilla de la rejilla de modos del inicio
    w = w || 92; h = h || 44; const c = G.ctx, p = 0.5 + 0.5 * Math.sin(G.clock * 3), anim = G.enter(c, x, y, w, h);
    G.rr(x, y, w, h, 11); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#1e6bff'); g.addColorStop(1, '#25c2ee'); c.fillStyle = g; c.fill();
    c.save(); c.shadowColor = 'rgba(47,214,255,.9)'; c.shadowBlur = 5 + 8 * p; c.lineWidth = 1.5; c.strokeStyle = 'rgba(220,250,255,.85)'; G.rr(x, y, w, h, 11); c.stroke(); c.restore();
    G.text('🏍 MOTOS', x + 9, y + h / 2 - 1, 15, '#ffffff', 'left', 900, true);
    G.textFit('49cc · ciudad · pizzas', x + 9, y + h / 2 + 13, 9.5, w - 14, '#e2f6ff', 'left', 800);
    if (!(G.save.moto && Object.keys(G.save.moto.own || {}).length)) { G.rr(x + w - 34, y - 7, 40, 15, 7.5); c.fillStyle = '#ff4058'; c.fill(); G.text('NUEVO', x + w - 14, y + 4, 9, '#fff', 'center', 900); }
    G.shine(x, y, w, h, 11, 0.35);
    if (anim) c.restore();
    G.hit(x, y, w, h, () => go('motos'));
  }

  // ---------- v0.92: AUTOESCUELA · permisos AM → A1 → A2 (→ A, pronto). Requisitos del barrio + examen teórico (5 preguntas, aprueba con 4) ----------
  const PERM = [
    { n: 'AM', d: 'Ciclomotores de 50 cc', tasa: 0 },
    { n: 'A1', d: 'Motos de hasta 125 cc', tasa: 1500 },
    { n: 'A2', d: 'Motos de hasta 47 CV', tasa: 4000 },
    { n: 'A', d: 'Sin límite · muy pronto', tasa: 0 },
  ];
  // requisitos de cada permiso: [texto, ¿cumplido?]
  const reqs = (l, d) => l === 1 ? [['Gana a 4 rivales del arrancón', (d.liga | 0) >= 4], ['Gana a una banda en 4 contra 4', (d.banda | 0) >= 1]]
    : l === 2 ? [['Gana a los ' + RIV49 + ' rivales del arrancón', (d.liga | 0) >= RIV49], ['Gana a 3 bandas en 4 contra 4', (d.banda | 0) >= 3], ['Ten una moto del A1', IDS.some(id => d.own[id] && licOf(id) === 1)]] : [];
  // preguntas: [pregunta, respuesta buena, mala, mala] (las respuestas se barajan)
  const TEST = {
    1: [['¿Qué cilindrada máxima permite el permiso A1?', '125 cc', '250 cc', 'Lo que aguante el motor'],
      ['El semáforo se pone en ámbar. ¿Qué haces?', 'Paro si puedo hacerlo con seguridad', 'Acelero para pasar', 'Hago un caballito'],
      ['¿Cuándo hay que llevar casco?', 'Siempre, en ciudad y en carretera', 'Solo en autopista', 'Cuando hace frío'],
      ['¿Por qué lado se adelanta a un coche?', 'Por la izquierda', 'Por la acera', 'Entre los peatones'],
      ['Con lluvia, la distancia de frenado…', 'Es más larga', 'Es igual', 'Es más corta'],
      ['¿Qué significa la señal de STOP?', 'Parar del todo y ceder el paso', 'Frenar un poquito', 'Tocar el claxon'],
      ['Llevas a un amigo detrás. ¿Qué necesita?', 'Casco y su sitio con estribos', 'Agarrarse fuerte y ya', 'Nada si el viaje es corto'],
      ['De noche, la luz de cruce…', 'Va siempre encendida', 'Solo si hay policía', 'Se apaga para ahorrar'],
      ['Un peatón cruza por el paso de cebra. ¿Qué haces?', 'Paro y le dejo pasar', 'Le pito para que corra', 'Lo esquivo sin frenar'],
      ['¿Dónde se hacen los caballitos?', 'En un circuito o zona cerrada', 'En la avenida', 'Delante del colegio']],
    2: [['¿Qué potencia máxima permite el permiso A2?', '35 kW (unos 47 CV)', '100 CV', 'Sin límite'],
      ['En una curva, ¿hacia dónde miras?', 'Hacia la salida de la curva', 'A la rueda delantera', 'Al móvil'],
      ['Frenando fuerte, ¿qué freno sujeta más?', 'El delantero', 'El trasero', 'El de mano del vecino'],
      ['Con los neumáticos fríos…', 'Agarran menos: cuidado al principio', 'Agarran más', 'Da igual'],
      ['Antes de cambiar de carril…', 'Retrovisor, intermitente y giro la cabeza', 'Solo acelero', 'Toco el claxon dos veces'],
      ['Si la moto empieza a bailar a mucha velocidad…', 'Suelto gas poco a poco, sin frenar de golpe', 'Freno a fondo', 'Me pongo de pie'],
      ['¿Qué ropa te protege más?', 'Chaqueta, guantes y botas de moto', 'Chanclas y bañador', 'Una sudadera'],
      ['Has bebido alcohol. ¿Qué haces?', 'No conduzco', 'Conduzco despacio', 'Solo por el barrio'],
      ['Para rodar en grupo…', 'En zigzag y con distancia', 'Pegados en fila', 'Uno al lado del otro, rozando'],
      ['Con la moto cargada o con pasajero…', 'Frena antes y ajusta la suspensión', 'Corre más para compensar', 'No cambia nada']],
  };
  const EX = { q: null };
  function examStart(l) {
    const d = data(), P = PERM[l]; if (!(d.ex && d.ex.l === l) && !Save.spend(P.tasa)) { G.toast('Te faltan ' + G.money(P.tasa - G.save.money), G.COL.RED); return; }
    const L = TEST[l].slice().sort(() => Math.random() - 0.5).slice(0, 5).map(q => { const o = [q[1], q[2], q[3]].sort(() => Math.random() - 0.5); return { q: q[0], o, ok: o.indexOf(q[1]) }; });
    const S0 = d.ex && d.ex.l === l ? d.ex : d.ex = { l, i: 0, good: 0 }; EX.q = { l, L, i: S0.i, good: S0.good, pick: -1, t: 0, t0: G.clock, done: false }; Save.write(); Snd.click(); // v2.0: el examen a medias se guarda: salir o que se cierre el juego no pierde la tasa ni los aciertos
  }
  S.motoCarnet = () => {
    const c = G.ctx, d = data(), lic = d.lic | 0; G.bg('vega');
    const X = EX.q;
    if (X) { // examen en curso
      G.header('EXAMEN TEÓRICO · PERMISO ' + PERM[X.l].n, () => { EX.q = null; go('motoCarnet'); });
      if (X.done) {
        const ok = X.good >= 4; G.outlined(ok ? '¡APROBADO!' : 'SUSPENSO', W / 2, 140, 40, ok ? G.COL.GREEN : G.COL.RED, 'center', 6);
        G.text(X.good + ' de 5 bien', W / 2, 172, 16, '#ffffff', 'center', 800);
        G.text(ok ? 'Ya tienes el permiso ' + PERM[X.l].n + ': ' + PERM[X.l].d.toLowerCase() + '.' : 'Hace falta acertar 4. Puedes repetir el examen (se paga la tasa otra vez).', W / 2, 198, 12, G.COL.INK, 'center', 700);
        G.button(W / 2 - 110, 240, 220, 46, ok ? 'VER MOTOS NUEVAS' : 'VOLVER', ok ? 'primary' : 'ghost', () => { EX.q = null; go(ok ? 'motos' : 'motoCarnet'); }, 16);
        return;
      }
      const q = X.L[X.i]; G.text('Pregunta ' + (X.i + 1) + ' de 5', 24, 70, 12, G.COL.MUTED, 'left', 800);
      for (let i = 0; i < 5; i++) { G.rr(W - 24 - (5 - i) * 22, 60, 18, 8, 4); c.fillStyle = i < X.i ? G.COL.ORANGE : 'rgba(255,255,255,.15)'; c.fill(); }
      G.wrap(q.q, 24, 104, W - 48, 18, '#ffffff', 22, 'left', 800);
      q.o.forEach((t, i) => { const y = 158 + i * 56, ans = X.pick >= 0, st = ans ? (i === q.ok ? 'green' : i === X.pick ? 'off' : 'ghost') : 'ghost';
        G.button(24, y, W - 48, 46, (ans && i === q.ok ? '✓ ' : ans && i === X.pick ? '✗ ' : '') + t, st, ans ? null : () => { if (X.pick >= 0 || G.clock - (X.t0 || 0) < 0.6) return; X.pick = i; X.t = G.clock; if (d.ex && X.i < 4) { d.ex.i = X.i + 1; d.ex.good = X.good + (i === q.ok ? 1 : 0); Save.write(); } if (i === q.ok) { X.good++; Snd.fx && Snd.fx('pieza', 0.5); } else Snd.fx && Snd.fx('golpe', 0.3); }, 14); });
      if (X.pick >= 0 && G.clock - X.t > 1.1) { X.pick = -1; X.i++; X.t0 = G.clock; if (X.i >= 5) { X.done = true; delete d.ex; if (X.good < 4) Save.write(); if (X.good >= 4) { d.lic = Math.max(lic, X.l); Save.write(); Snd.fx && Snd.fx('fanfarria', 0.6); G.Metas && G.Metas.ev('m_carnet'); if (G.Momento && G.Momento.on) { const l = X.l; EX.q = null; G.Momento.abre({ k: 'carnet', l, sal: () => go('motos') }); } } } }
      return;
    }
    G.header('AUTOESCUELA', () => go(HUB()));
    G.text('Saca los permisos para llevar motos más grandes. Cada uno pide algo de calle y un examen teórico.', 16, 62, 11, G.COL.INK, 'left', 700);
    PERM.forEach((P, i) => { const x = 16 + i * 154, y = 74, w = 146, h = 86, has = i <= lic, next = i === lic + 1 && i < 3, soon = i === 3;
      G.rr(x, y, w, h, 12); c.fillStyle = has ? 'rgba(43,184,109,.16)' : next ? 'rgba(255,198,26,.12)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = next ? 2 : 1; c.strokeStyle = has ? G.COL.GREEN : next ? G.COL.ORANGE : 'rgba(255,255,255,.12)'; c.stroke();
      G.outlined(P.n, x + 14, y + 38, 30, has ? '#ffffff' : next ? G.COL.ORANGE : '#6b7785', 'left', 5);
      G.textFit(P.d, x + 12, y + 58, 10, w - 20, G.COL.MUTED, 'left', 700);
      G.text(has ? '✔ LO TIENES' : soon ? '🔒 MUY PRONTO' : next ? 'SIGUIENTE' : '🔒', x + 12, y + 76, 10, has ? G.COL.GREEN : next ? G.COL.ORANGE : G.COL.MUTED, 'left', 900); });
    const n = lic + 1;
    if (n > 2) { G.text('Tienes el A2: todas las motos del juego son para ti.', 16, 196, 14, G.COL.GREEN, 'left', 900); G.text('El permiso A (motos grandes) llegará pronto.', 16, 218, 11, G.COL.MUTED, 'left', 700); return; }
    const P = PERM[n], R = reqs(n, d), ok = R.every(r => r[1]);
    G.rr(16, 172, 608, 176, 12); c.fillStyle = 'rgba(5,9,14,.82)'; c.fill();
    G.text('PERMISO ' + P.n + ' · ' + P.d.toUpperCase(), 30, 196, 13, G.COL.ORANGE, 'left', 900);
    R.forEach((r, i) => G.text((r[1] ? '✔ ' : '✗ ') + r[0], 30, 222 + i * 20, 12, r[1] ? G.COL.GREEN : '#ffffff', 'left', 800));
    const list = IDS.filter(id => licOf(id) === n).map(id => fullName(id)); G.wrap('Motos que abre: ' + list.join(', '), 30, 292, 360, 10, G.COL.MUTED, 13, 'left', 700);
    const pag = !!d.ex && d.ex.l === n, llega = pag || G.save.money >= P.tasa; G.button(420, 214, 190, 50, pag ? 'SEGUIR EXAMEN' : 'EXAMEN · ' + G.money(P.tasa), ok && llega ? 'primary' : 'off', () => examStart(n), 15);
    G.text(!ok ? 'Cumple antes los requisitos' : !llega ? 'Te faltan ' + G.money(P.tasa - G.save.money) : '5 preguntas · apruebas con 4', 515, 282, 10, ok && llega ? G.COL.MUTED : G.COL.RED, 'center', 800);
  };

  root.Motos = { view: id => { if (MOTOS[id]) { ui.i = IDS.indexOf(id); ui.first = 1; G.mode = 'motos'; Snd.click(); } }, hud: { get: () => Object.assign({}, HO), set: hudSet }, paco, canChoose, START, drawPet, MARCAS, MOTOS, IDS, UPS, RIVALES, BANDAS, CIRCUITOS, CALLES, CIL, cilName, ccOf, licOf, CARNETS, exam: () => EX.q, spec, build, sanitize, data, fullName, homeButton, start, startCity, route, silence, upPrice, stage, topKmh, giveStarter, rivOk, rivCat, keyOf, acelera, elimStart: () => elimStart(), faro: key => brakeLamp(key), I: { cronoL, get ui() { return ui; }, arrSheet, bandaSheet, crew, CREW, CREW_IDS, crewOk, moto49, COPAS, copaOf, CRONO, PERF, CABV, arrSet, EST, estOf, spec, keyOf }, fichaRival: i => { ui.arrCat = rivCat(i); ui.arrSel = i; G.mode = 'motoArr'; } };
  function cardBike(g, id, cx, gy, wbPx) { // v1.08: la moto (con su pintura y piloto) haciendo el caballito, para la tarjeta de récord
    const d = data(), own = d.own[id] || { up: {}, col: 0 }, key = keyOf(id, own.col | 0), mt = META()[key]; if (!mt) return;
    const s = wbPx / (mt.f[0] - mt.r[0]); drawBike(g, key, cx - wbPx / 2, gy, 0.22, s, { esc: (own.up && own.up.escape) | 0, up: own.up, st: own.st, pose: 4 });
  }
  const LISTAS = { COLORES, VINILOS, FINS, PEGS, PLACAS, CDIS, VISE, ACCS, LETRAS, MASCS, CLAX, PAISES, SPONS, get RUEDAS() { const N = (PZ() || {}).ruedasN || Object.keys(RUEDAN); return N.map((k, i) => [11 + i, RUEDAN[k] || k, 300 + ((11 + i) % 5) * 120]); }, get ESCAPES() { const N = (PZ() || {}).escapesN || Object.keys(ESCN); return N.map((k, i) => [i + 1, ESCN[k] || k, 500 + (i + 1) * 120]); } };
  const arte = { LISTAS, vinyl, helmetDesign, helmetAcc, img, PZ, PLACOL, sticker, hex, lumOf, rimAtlas, sfx, sbuf, showroom, cleanTxt, riderFree: drawRiderFree, pita: hornPlay }; // v2.0: lo que usa el ropero
  const duo = (k, f) => (...a) => R0 && R0.duo ? G.Duo[k](...a) : f(...a); // v2.0: dos en un móvil
  G.Moto = { arte, sube: subeCallada, topFuera: () => { for (const k in TOP) TOP[k] = null; }, olvida: () => { for (const k in SUB) delete SUB[k]; }, update: duo('update', update), draw: duo('draw', draw), cam: () => CAM, press: duo('press', press), release: duo('release', release), key: duo('key', key), silence, get state() { return R0; }, fuera: () => { silence(); R0 = null; }, K: { honk, CRONO, sanStyle, arrSet, pon: (r, i) => { R0 = r; inp = i || inp0; }, escena: draw, efectos, pad, engine, windStep, burnStep, drive, heatStep, part, route, tramo, goTramo, populate, startChase, laneTo, newBike, build, step, crash, pop, acierto, sfx, xp, zx, silence, carsFree, carLen, trafficStep, ghostLoad, ghostDraw, crew, cronoL, shake, weather, bike, laneDY, laneS, respawn, sirenOn, sirenOff, layout: () => layout(), PF, ZN, get PPM() { return PPM; }, KM: (id, col) => keyOf(id, col || 0) }, // v2.0: para js/jefes.js y js/noche.js
    input: inp0, voces: () => root.MotoSound.state().map(v => v.id), drawBike, cardBike, CRONO, elimStart, get EL() { return EL; } };
})(window);
