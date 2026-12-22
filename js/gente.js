// v2.0 · GENTE: cada rival, cada banda y cada compañero de peña tiene su cara, su casco, su ropa, su moto pintada y su calle.
// Las caras se pintan por código (busto a tinta, sin repetir) y se guardan en un lienzo. Nada de esto cambia la fuerza de nadie.
(function (root) {
  'use strict';
  const G = root.G, INK = '#070a14';
  // [piel, pelo (color), peinado, extra, casco, rayas del casco, chaqueta, pantalón, color 1 de la moto, color 2, diseño del casco, visera, adorno, vinilo, calle, semilla]
  // peinado: 0 corto con flequillo · 1 melena · 2 coleta · 3 rapado · 4 rizos · 5 cresta · 6 gorra · 7 capucha · 8 moño · 9 trenzas · 10 tupé · 11 canas y entradas
  // extra: gafas, sol, pecas, barba, perilla, bigote, aro, tirita, panuelo, cicatriz, pint (pintalabios), cascos (auriculares)
  const P = {
    'Lolo': ['#f0bd94', '#6b3f22', 6, 'tirita', '#e8434f', '#f4f0e6', '#2b78ff', '#24304f', '#ffd21f', '#16161a', 'liso', 0, 0, 0, 'ciudad', 1],
    'La Pecas': ['#f7cdae', '#d8622a', 9, 'pecas', '#33c47a', '#f4f0e6', '#ff7a2f', '#3d4a6e', '#33c47a', '#f4f4f6', 'estrellas', 0, 0, 'ola', 'costa', 2],
    'Rulo': ['#b9784e', '#1a1420', 4, 'aro', '#ff7a1a', '#16161a', '#ffd21f', '#1a1d2b', '#ff7a1a', '#16161a', 'llamas', 'oro', 0, 'llamas', 'poligono', 3],
    'Yeray': ['#d99a6c', '#2b2f45', 5, 'cicatriz', '#8a3ffc', '#9be22b', '#9be22b', '#24304f', '#8a3ffc', '#9be22b', 'rayo', 'verde', 'cresta', 'rayo', 'canal', 4],
    'Chusta': ['#e8b48c', '#5a5560', 11, 'barba', '#7a4a26', '#d4a635', '#5b4a3c', '#2f3a34', '#7a4a26', '#d4a635', 'cuadros', 0, 0, 'cuadros', 'oxido', 5],
    'Kiko': ['#f0bd94', '#e0b23a', 10, 'sol', '#25c2ee', '#e0242f', '#f4f0e6', '#24304f', '#e0242f', '#25c2ee', 'camo', 'rojo', 0, 'tiburon', 'puerto', 6],
    'Mamen': ['#d99a6c', '#8c2f6a', 1, 'pint', '#ff4fa3', '#16161a', '#16161a', '#1a1d2b', '#ff4fa3', '#16161a', 'llamas', 'iris', 'orejas', 'chevron', 'neon', 7],
    'Rayo': ['#8a5434', '#f4f0e6', 3, 'cascos', '#ffd21a', '#1e5bff', '#1e5bff', '#16161a', '#ffd21a', '#1e5bff', 'rayo', 'oro', 'aleron', 'rayo', 'autopista', 8],
    'Neno': ['#f3cba8', '#3a2418', 7, 'pecas', '#14b5a5', '#f4f4f6', '#14b5a5', '#3d4a6e', '#14b5a5', '#f4f4f6', 'liso', 0, 'antena', 'puntos', 'faro', 9],
    'Lore': ['#e8b48c', '#1a1420', 8, 'gafas', '#7a4a26', '#f4f0e6', '#a8442f', '#3a2c40', '#16245c', '#d4a635', 'cuadros', 'plata', 0, 'rayas', 'casco', 10],
    'Kevin': ['#f0bd94', '#c98a3a', 0, 'aro', '#e0242f', '#f4f4f6', '#e0242f', '#24304f', '#f4f4f6', '#e0242f', 'estrellas', 'azul', 0, 'numero', 'ciudad', 11],
    'Tano': ['#b9784e', '#1a1420', 10, 'perilla', '#1fae4b', '#ffd21a', '#1fae4b', '#16161a', '#1fae4b', '#ffd21a', 'carbono', 'verde', 0, 'kit', 'fundicion', 12],
    'Yaiza': ['#8a5434', '#1a1420', 4, 'pint', '#ff7a1a', '#25c2ee', '#25c2ee', '#5b4a3c', '#25c2ee', '#ff7a1a', 'arcoiris', 'iris', 0, 'ola', 'costa', 13],
    'Bruno': ['#e8b48c', '#8c2f2f', 1, 'barba', '#16161a', '#9aa1ab', '#16161a', '#24304f', '#16161a', '#e0242f', 'llamas', 'plata', 'cuernos', 'llamas', 'casco', 14],
    'Sheila': ['#d99a6c', '#e8d8b0', 2, 'sol', '#8a3ffc', '#25c2ee', '#8a3ffc', '#f4f0e6', '#8a3ffc', '#25c2ee', 'arcoiris', 'azul', 'orejas', 'fade', 'neon', 15],
    'El Jefe': ['#b9784e', '#16161a', 3, 'panuelo', '#16161a', '#d4a635', '#16161a', '#16161a', '#16161a', '#d4a635', 'carbono', 'oro', 'cuernos', 'tribal', 'autopista', 16],
    // bandas
    'Nacho': ['#e8b48c', '#3a2418', 0, 'gafas', '#ff5a6e', '#f4f4f6', '#ff5a6e', '#24304f', '#9aa1ab', '#ff5a6e', 'liso', 0, 0, 0, 'vega', 21],
    'Sole': ['#d99a6c', '#1a1420', 2, 'aro', '#ffe14a', '#16161a', '#ffe14a', '#1a1d2b', '#16161a', '#ffe14a', 'cuadros', 0, 0, 'hex', 'poligono', 22],
    'Mery': ['#f7cdae', '#c0392b', 8, 'pint', '#ffe14a', '#ff4fa3', '#ffe14a', '#24304f', '#ffe14a', '#ff4fa3', 'estrellas', 0, 'orejas', 0, 'poligono', 22],
    'Paqui': ['#b9784e', '#5a2d1c', 4, 'gafas', '#ffa020', '#16245c', '#ffa020', '#3d4a6e', '#16245c', '#ffa020', 'liso', 0, 0, 'ola', 'puerto', 23],
    'Gus': ['#f0bd94', '#8a6a3a', 6, 'bigote', '#ffa020', '#f4f4f6', '#ffa020', '#2f3a34', '#f4f4f6', '#16245c', 'rayo', 0, 0, 0, 'puerto', 23],
    'Dani': ['#e8b48c', '#4a2416', 6, 'tirita', '#4b3a8c', '#e0343f', '#2a1c33', '#24304f', '#b07bff', '#f4f4f6', 'liso', 0, 0, 0, 'canon', 24],
    'Jessi': ['#8a5434', '#e8434f', 9, 'aro', '#b07bff', '#16161a', '#16161a', '#24304f', '#16161a', '#b07bff', 'llamas', 'iris', 0, 'chevron', 'canon', 24],
    'Bolo': ['#d99a6c', '#1a1420', 3, 'barba', '#b07bff', '#ffd21a', '#b07bff', '#1a1d2b', '#ffd21a', '#16161a', 'camo', 0, 'cuernos', 'camo', 'canon', 24],
    'Vane': ['#f0bd94', '#16245c', 1, 'pint', '#2bd67b', '#16161a', '#16161a', '#16161a', '#2bd67b', '#16161a', 'carbono', 'verde', 0, 'kit', 'autopista', 25],
    'Pipe': ['#b9784e', '#2b2f45', 10, 'cascos', '#2bd67b', '#f4f4f6', '#2bd67b', '#24304f', '#f4f4f6', '#2bd67b', 'rayo', 0, 'aleron', 'rayas', 'autopista', 25],
    'Moha': ['#8a5434', '#1a1420', 0, 'perilla', '#2bd67b', '#d4a635', '#2bd67b', '#1a1d2b', '#16161a', '#d4a635', 'cuadros', 'oro', 0, 'hex', 'autopista', 25],
    'El Niño': ['#f7cdae', '#ff4fd8', 5, 'pecas', '#ff4fd8', '#25c2ee', '#ff4fd8', '#16161a', '#ff4fd8', '#25c2ee', 'arcoiris', 'iris', 'cresta', 'salpica', 'fundicion', 26],
    'Sandra': ['#d99a6c', '#16161a', 2, 'cicatriz', '#ff4fd8', '#16161a', '#16161a', '#16161a', '#16161a', '#ff4fd8', 'llamas', 'rojo', 0, 'llamas', 'fundicion', 26],
    'Toñín': ['#e8b48c', '#9aa1ab', 11, 'bigote', '#ff4fd8', '#f4f4f6', '#ff4fd8', '#24304f', '#9aa1ab', '#ff4fd8', 'cuadros', 0, 'antena', 'tribal', 'fundicion', 26],
    'Chino': ['#e8c08c', '#1a1420', 6, 'panuelo', '#ff4fd8', '#ffd21a', '#ff4fd8', '#1a1d2b', '#ffd21a', '#ff4fd8', 'camo', 'oro', 0, 'grafiti', 'fundicion', 26],
    // tu peña (de azul: son de los tuyos)
    'Toni': ['#f0bd94', '#3a2418', 6, 'perilla', '#2b78ff', '#f4f4f6', '#2b78ff', '#24304f', '#1e5bff', '#f4f4f6', 'liso', 0, 0, 0, 'ciudad', 1],
    'Rocío': ['#d99a6c', '#16245c', 2, 'pecas', '#25c2ee', '#f4f4f6', '#2b78ff', '#24304f', '#25c2ee', '#1e5bff', 'estrellas', 'plata', 0, 'ola', 'ciudad', 1],
    'Bubu': ['#8a5434', '#5a5560', 3, 'barba', '#1e5bff', '#d4a635', '#2b78ff', '#3a2c40', '#16245c', '#d4a635', 'cuadros', 0, 0, 'rayas', 'ciudad', 1],
    'Chispa': ['#f0bd94', '#ff3f9a', 0, 'cascos', '#ff4fa3', '#16161a', '#2a1c33', '#1a1d2b', '#ff4fa3', '#16161a', 'rayo', 'iris', 'orejas', 'rayo', 'ciudad', 1], // v2.0: la misma Chispa que la jefa del polígono
    // jefes (js/jefes.js): casco, ropa y moto a juego con su retrato
    'El Rubio': ['#d99a6c', '#ffd24a', 10, 'sol', '#e0242f', '#ffd21a', '#c8202c', '#24304f', '#ffd21a', '#e0242f', 'estrellas', 'oro', 0, 'llamas', 'neon', 31],
    'Bulldog': ['#d99a6c', '#1a1420', 3, 'perilla', '#16161a', '#ffd21a', '#26222c', '#16161a', '#26222c', '#ffd21a', 'carbono', 'oro', 'cuernos', 'rayas', 'fundicion', 32],
    'Lupe': ['#b9784e', '#a8432a', 4, 'aro', '#ff8a1f', '#25c2ee', '#2b3a7a', '#24304f', '#ff8a1f', '#8a3ffc', 'arcoiris', 'iris', 0, 'salpica', 'puerto', 33],
    'Rata': ['#d99a6c', '#2b1a14', 6, 'cicatriz', '#16161a', '#e0242f', '#1c1c24', '#24304f', '#16161a', '#e0242f', 'cuadros', 'rojo', 0, 'rayas', 'canal', 34],
    'DJ Voltio': ['#8a5434', '#5a2d1c', 9, 'sol', '#8a3ffc', '#25e0d0', '#1fae9f', '#2a1c4a', '#25c2ee', '#8a3ffc', 'rayo', 'iris', 'antena', 'grafiti', 'neon', 35],
    'Inspectora Vidal': ['#d99a6c', '#3a1f18', 8, 'pint', '#f4f4f6', '#1e5bff', '#d8ff2a', '#1c2a4a', '#f4f4f6', '#1e5bff', 'liso', 0, 0, 0, 'autopista', 36],
    'Gemelos Kato': ['#e8b48c', '#1a1420', 2, 'cascos', '#9be22b', '#16161a', '#9be22b', '#16161a', '#9be22b', '#16161a', 'carbono', 'verde', 'aleron', 'chevron', 'sierra', 37],
    'Sombra': ['#6b5040', '#16161a', 7, 'panuelo', '#16161a', '#8a3ffc', '#16161a', '#16161a', '#16161a', '#8a3ffc', 'carbono', 'iris', 0, 'tribal', 'sierra', 38],
    'El Toro': ['#b9784e', '#16161a', 0, 'perilla', '#16161a', '#d4a635', '#1c1a1c', '#16161a', '#16161a', '#d4a635', 'llamas', 'oro', 'cuernos', 'tribal', 'autopista', 39],
    'La Reina': ['#b9784e', '#3a1f18', 1, 'pint', '#e0242f', '#f4f4f6', '#1c1a1c', '#16161a', '#e0242f', '#f4f4f6', 'rayo', 'rojo', 0, 'llamas', 'autopista', 40],
    'Tuercas': ['#b9784e', '#1a1420', 0, 'gafas', '#1e5bff', '#ff7a1a', '#2b5a9c', '#24304f', '#1e5bff', '#ff7a1a', 'carbono', 0, 'antena', 'numero', 'ciudad', 1],
  };
  // lo que te dicen: al verte la primera vez · cuando te ganaron la última
  const PIQUE = {
    'Lolo': ['Te gano hasta con el casco del revés', '¿Otra vez tú? Trae pañuelos'],
    'La Pecas': ['Yo no corro. Los demás vais despacio', 'La próxima salgo a la pata coja'],
    'Rulo': ['Mi moto tose, pero muerde', 'Te esperé en la meta. Media hora'],
    'Yeray': ['Cuando veas el verde, yo ya no estoy', 'Parpadeaste. Se siente'],
    'Chusta': ['Llevo en esto desde antes que tú nacieras', 'La experiencia no se compra, chaval'],
    'Kiko': ['Mírame bien, que luego solo ves mi matrícula', 'Bonita vista de mi colín, ¿eh?'],
    'Mamen': ['Ni un cambio fallo. Ni uno', 'Aprende a cambiar y hablamos'],
    'Rayo': ['El barrio es mío. Tú estás de visita', 'Sigues aquí. Qué paciencia'],
    'Neno': ['Pequeño, sí. Lento, no', 'Te ganó el pequeño, cuéntalo'],
    'Lore': ['Café, gas y a casa. En ese orden', 'Me dio tiempo a otro café'],
    'Kevin': ['¡Hoy no me caigo! Creo', '¡Te gané! ¿Lo ha grabado alguien?'],
    'Tano': ['Todo está medido. También tu derrota', 'Salió justo como lo calculé'],
    'Yaiza': ['Calma. Siempre llego antes', 'Respira hondo y vuelve a intentarlo'],
    'Bruno': ['Mi motor ruge. El tuyo pide permiso', 'La carretera se acuerda de mí'],
    'Sheila': ['Sonríe, que te están grabando', 'Tu derrota ya tiene mil visitas'],
    'El Jefe': ['Nadie me ha ganado aquí. Nadie', 'Vuelve cuando estés listo'],
  };
  const ficha = {};
  function de(n) { // ficha completa de una persona (si no está en la lista, se le inventa una fija a partir del nombre)
    if (ficha[n]) return ficha[n]; let a = P[n];
    if (!a) { let h = 7; for (const ch of String(n)) h = (h * 31 + ch.codePointAt(0)) >>> 0; const ks = Object.keys(P); a = P[ks[h % ks.length]].slice(); a[2] = (h >> 3) % 12; a[1] = ['#3a2418', '#1a1420', '#c98a3a', '#8c2f2f', '#5a5560'][(h >> 7) % 5]; }
    const st = { casco: a[4], cascoR: a[5], chq: a[6], pan: a[7], c1: a[8], c2: a[9], cd: a[10], mini: 1 }; if (a[11]) st.vis = a[11]; if (a[12]) st.acc = a[12]; if (a[13]) { st.vinilo = a[13]; st.num = a[15]; }
    return ficha[n] = { n, st, piel: a[0], pelo: a[1], peinado: a[2], extra: a[3], calle: a[14], sem: a[15], p: a, pique: PIQUE[n] || null };
  }
  // ---------- busto a tinta: 100 de ancho × 104 de alto, sin fondo ----------
  const osc = (c, k) => root.Calles.dark(c, k), cla = (c, k) => root.Calles.light(c, k);
  function busto(g, F) {
    const t = root.Calles.T(g), piel = F.piel, pelo = F.pelo, chq = F.st.chq, L = 3; g.lineJoin = g.lineCap = 'round'; const path = f => { g.beginPath(); f(); };
    const fill = (c, lw) => { g.fillStyle = c; g.fill(); if (lw !== 0) { g.lineWidth = lw || L; g.strokeStyle = INK; g.stroke(); } };
    const pn = F.peinado, ex = F.extra;
    // pelo por detrás
    if (pn === 1) { path(() => { g.moveTo(24, 40); g.bezierCurveTo(14, 70, 18, 86, 14, 94); g.lineTo(84, 94); g.bezierCurveTo(80, 84, 86, 66, 76, 38); }); fill(osc(pelo, 0.12)); }
    if (pn === 9) for (const x of [21, 79]) for (let i = 0; i < 4; i++) { t.c(x + Math.sin(i) * 1.5, 58 + i * 9, 6.6 - i * 0.6, osc(pelo, 0.08), 2.4); }
    if (pn === 2) { path(() => { g.moveTo(24, 26); g.bezierCurveTo(2, 22, 0, 52, 10, 70); g.bezierCurveTo(14, 58, 18, 50, 28, 42); }); fill(pelo); }
    if (pn === 7) { path(() => { g.moveTo(18, 88); g.bezierCurveTo(6, 40, 20, 4, 50, 4); g.bezierCurveTo(80, 4, 94, 40, 82, 88); }); fill(osc(chq, 0.18)); }
    // hombros y chupa
    path(() => { g.moveTo(2, 106); g.bezierCurveTo(4, 84, 20, 78, 36, 74); g.lineTo(64, 74); g.bezierCurveTo(80, 78, 96, 84, 98, 106); g.closePath(); }); fill(chq);
    g.save(); path(() => { g.moveTo(2, 106); g.bezierCurveTo(4, 84, 20, 78, 36, 74); g.lineTo(64, 74); g.bezierCurveTo(80, 78, 96, 84, 98, 106); g.closePath(); }); g.clip(); g.fillStyle = 'rgba(7,10,20,.25)'; g.fillRect(0, 74, 26, 40); t.p([[70, 74], [78, 74], [92, 108], [84, 108]], F.st.cascoR === chq ? '#f4f0e6' : F.st.cascoR, 0); root.Calles.dots(g, 0, 84, 100, 24, 0.22); g.restore();
    t.p([[40, 72], [50, 92], [60, 72]], pn === 7 ? osc(chq, 0.4) : '#f4f0e6', 2.4); t.p([[36, 73], [42, 70], [50, 90], [44, 94]], osc(chq, 0.2), 2.4); t.p([[64, 73], [58, 70], [50, 90], [56, 94]], osc(chq, 0.1), 2.4);
    // cuello, orejas y cara
    t.p([[42, 58], [42, 74], [50, 82], [58, 74], [58, 58]], osc(piel, 0.2), 2.4); if (pn !== 7 && pn !== 1) { t.c(24, 46, 5.4, osc(piel, 0.08), 2.4); } t.c(77, 46, 4.6, piel, 2.4);
    path(() => { g.moveTo(26, 34); g.bezierCurveTo(24, 58, 34, 72, 53, 73); g.bezierCurveTo(70, 72, 79, 58, 77, 34); g.bezierCurveTo(74, 14, 30, 14, 26, 34); g.closePath(); }); fill(piel);
    g.save(); g.clip(); g.fillStyle = osc(piel, 0.16); g.beginPath(); g.moveTo(24, 26); g.bezierCurveTo(24, 58, 36, 66, 50, 78); g.lineTo(20, 78); g.fill(); g.fillStyle = 'rgba(232,67,79,.22)'; g.beginPath(); g.arc(40, 56, 5, 0, 7); g.arc(71, 55, 4.4, 0, 7); g.fill(); g.restore();
    // ojos, cejas, nariz y boca (mirando un poco a la derecha)
    const fem = ex === 'pint'; for (const [x, w] of [[46, 6], [66, 5.4]]) { t.p([[x - w, 45], [x - w * 0.4, 40.6], [x + w * 0.6, 40.8], [x + w, 45], [x + w * 0.2, 48.4], [x - w * 0.6, 48]], '#ffffff', 1.6); t.c(x + 1.3, 44.6, 2.7, INK, 0); g.fillStyle = '#fff'; g.fillRect(x + 1.6, 42.8, 1.5, 1.5); g.lineWidth = fem ? 2.8 : 2; g.strokeStyle = INK; path(() => { g.moveTo(x - w - 0.6, 44.6); g.quadraticCurveTo(x, 38.4, x + w + 0.8, 44); if (fem) g.lineTo(x + w + 3, 41.6); }); g.stroke(); }
    const cej = pelo === '#f4f0e6' ? '#c9c2b2' : osc(pelo, 0.2); g.strokeStyle = cej; g.lineWidth = fem ? 2.4 : 3.8; path(() => { g.moveTo(38, 37.5); g.lineTo(51, 35 + (F.sem % 3)); g.moveTo(60, 35.6 + (F.sem % 3)); g.lineTo(73, 36.4 - (F.sem % 2) * 2); }); g.stroke();
    g.strokeStyle = osc(piel, 0.5); g.lineWidth = 2.2; path(() => { g.moveTo(58, 46); g.lineTo(61.4, 53.6); g.lineTo(56.6, 54.4); }); g.stroke();
    if (ex === 'pint') { path(() => { g.moveTo(47, 61.6); g.quadraticCurveTo(56, 58.4, 66, 60.4); g.quadraticCurveTo(57, 68, 47, 61.6); }); fill('#d8284f', 1.8); }
    else { const s = F.sem % 3; if (s === 0) { path(() => { g.moveTo(45, 60); g.quadraticCurveTo(57, 63, 68, 58.4); g.quadraticCurveTo(62, 70, 51, 67.4); g.closePath(); }); fill('#fff', 2.2); } else { g.strokeStyle = INK; g.lineWidth = 2.4; path(() => { if (s === 1) { g.moveTo(46, 63); g.quadraticCurveTo(57, 66, 67, 59.6); } else { g.moveTo(48, 62.4); g.lineTo(65, 61); g.moveTo(65, 61); g.lineTo(68, 58.4); } }); g.stroke(); } }
    if (ex === 'pecas') { g.fillStyle = osc(piel, 0.42); for (const [x, y] of [[36, 53], [40, 55.6], [43, 52.6], [66, 53], [70, 54.6], [72.6, 51.6], [38, 58]]) { g.beginPath(); g.arc(x, y, 1.15, 0, 7); g.fill(); } }
    if (ex === 'barba') { path(() => { g.moveTo(26, 46); g.bezierCurveTo(27, 62, 34, 76, 54, 77); g.bezierCurveTo(70, 76, 78, 62, 77.4, 46); g.bezierCurveTo(72, 57, 66, 55.6, 57, 55.6); g.bezierCurveTo(44, 55.6, 34, 58, 26, 46); }); fill(osc(pelo, 0.05), 2.4); path(() => { g.moveTo(48, 62.6); g.quadraticCurveTo(57, 66, 66, 61.6); }); g.strokeStyle = '#d98a7a'; g.lineWidth = 3; g.stroke(); }
    if (ex === 'perilla') { path(() => { g.moveTo(49, 68); g.quadraticCurveTo(57, 66, 64, 67.6); g.lineTo(58, 77); g.closePath(); }); fill(pelo, 2); }
    if (ex === 'bigote') { path(() => { g.moveTo(43, 61); g.quadraticCurveTo(50, 54.6, 57.4, 57.4); g.quadraticCurveTo(65, 54, 71, 59.4); g.quadraticCurveTo(64, 61.4, 57.4, 60.4); g.quadraticCurveTo(50, 63, 43, 61); }); fill(osc(pelo, 0.1), 2); }
    if (ex === 'cicatriz') { g.strokeStyle = '#c0504a'; g.lineWidth = 2.2; path(() => { g.moveTo(70, 30); g.lineTo(73, 52); g.moveTo(68, 36); g.lineTo(74, 35); g.moveTo(69.6, 49.6); g.lineTo(75.4, 48.6); }); g.stroke(); }
    if (ex === 'tirita') { g.save(); g.translate(39, 55); g.rotate(-0.4); t.rr(-6.4, -2.8, 12.8, 5.6, 2.4, '#f3d9a8', 1.8); g.fillStyle = '#d9a860'; g.fillRect(-2, -2, 4, 4); g.restore(); }
    if (ex === 'aro') { g.strokeStyle = '#ffd21f'; g.lineWidth = 2.4; g.beginPath(); g.arc(24, 54.6, 3.4, 0, 7); g.stroke(); }
    // pelo por delante
    if (pn === 0) { path(() => { g.moveTo(23, 44); g.bezierCurveTo(16, 12, 40, 4, 58, 8); g.bezierCurveTo(76, 6, 84, 24, 78, 40); g.lineTo(73, 29); g.lineTo(66, 34); g.lineTo(60, 25); g.lineTo(50, 34); g.lineTo(43, 26); g.lineTo(35, 35); g.lineTo(31, 30); g.closePath(); }); fill(pelo); }
    if (pn === 1 || pn === 2) { path(() => { g.moveTo(22, 46); g.bezierCurveTo(16, 14, 38, 4, 54, 7); g.bezierCurveTo(76, 6, 84, 22, 80, 44); g.bezierCurveTo(76, 32, 66, 26, 52, 20); g.bezierCurveTo(46, 30, 32, 32, 28, 48); g.closePath(); }); fill(pelo); if (pn === 2) t.rr(19, 22, 8, 7, 2, F.st.casco, 2.2); }
    if (pn === 3) { path(() => { g.moveTo(25, 38); g.bezierCurveTo(22, 14, 40, 10, 53, 11); g.bezierCurveTo(70, 11, 80, 18, 77, 36); g.bezierCurveTo(70, 24, 36, 22, 25, 38); }); fill(osc(pelo === '#f4f0e6' ? '#e8dcc0' : pelo, 0.02), 2.4); }
    if (pn === 4) { const b = [[26, 36, 9], [22, 24, 10], [32, 13, 10.5], [46, 8, 11], [61, 8, 11], [74, 15, 10], [80, 27, 8.6], [40, 19, 9], [58, 18, 9]]; g.beginPath(); b.forEach(q => { g.moveTo(q[0] + q[2], q[1]); g.arc(q[0], q[1], q[2], 0, 7); }); g.lineWidth = L * 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = pelo; g.fill(); g.strokeStyle = cla(pelo, 0.22); g.lineWidth = 1.8; b.forEach(q => { g.beginPath(); g.arc(q[0], q[1], q[2] * 0.55, 3.4, 5.4); g.stroke(); }); }
    if (pn === 5) { path(() => { g.moveTo(25, 40); g.bezierCurveTo(24, 24, 32, 17, 40, 16); g.lineTo(68, 15); g.bezierCurveTo(76, 20, 78, 28, 77, 36); g.bezierCurveTo(66, 24, 36, 24, 25, 40); }); fill(osc(pelo, 0.4), 2.4); path(() => { g.moveTo(28, 22); g.lineTo(24, 4); g.lineTo(37, 11); g.lineTo(41, -4); g.lineTo(50, 7); g.lineTo(60, -5); g.lineTo(63, 9); g.lineTo(76, 3); g.lineTo(72, 24); g.quadraticCurveTo(50, 14, 28, 22); }); fill(pelo); }
    if (pn === 6) { path(() => { g.moveTo(23, 32); g.bezierCurveTo(20, 6, 40, 2, 53, 3); g.bezierCurveTo(74, 3, 81, 16, 79, 28); g.closePath(); }); fill(F.st.casco); path(() => { g.moveTo(52, 23); g.bezierCurveTo(72, 19, 92, 22, 99, 30); g.bezierCurveTo(90, 33, 72, 31, 54, 33); g.closePath(); }); fill(osc(F.st.casco, 0.2)); t.c(52, 14, 6, F.st.cascoR, 2); path(() => { g.moveTo(24, 34); g.lineTo(27, 48); g.lineTo(32, 37); }); fill(pelo, 2); }
    if (pn === 7) { path(() => { g.moveTo(26, 40); g.bezierCurveTo(24, 16, 42, 10, 56, 12); g.bezierCurveTo(72, 13, 80, 24, 77, 40); g.bezierCurveTo(72, 28, 58, 26, 52, 22); g.bezierCurveTo(46, 30, 34, 30, 26, 40); }); fill(pelo, 2.4); g.lineWidth = 7; g.strokeStyle = INK; path(() => { g.moveTo(22, 84); g.bezierCurveTo(12, 42, 22, 8, 51, 8); g.bezierCurveTo(80, 8, 90, 42, 80, 84); }); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = chq; g.stroke(); }
    if (pn === 8) { t.c(46, 2, 9, pelo, L); path(() => { g.moveTo(23, 44); g.bezierCurveTo(18, 14, 38, 7, 53, 8); g.bezierCurveTo(74, 8, 82, 22, 79, 42); g.bezierCurveTo(72, 26, 60, 22, 48, 20); g.bezierCurveTo(36, 24, 28, 32, 23, 44); }); fill(pelo); }
    if (pn === 9) { path(() => { g.moveTo(22, 54); g.bezierCurveTo(14, 14, 40, 6, 53, 7); g.bezierCurveTo(76, 6, 88, 24, 80, 54); g.bezierCurveTo(78, 32, 62, 24, 51, 14); g.bezierCurveTo(42, 26, 26, 30, 22, 54); }); fill(pelo); }
    if (pn === 10) { path(() => { g.moveTo(24, 42); g.bezierCurveTo(18, 24, 24, 14, 34, 12); g.bezierCurveTo(44, -4, 74, -6, 86, 8); g.bezierCurveTo(88, 20, 80, 24, 78, 40); g.bezierCurveTo(74, 26, 60, 27, 44, 26); g.bezierCurveTo(34, 28, 30, 34, 24, 42); }); fill(pelo); g.strokeStyle = cla(pelo, 0.28); g.lineWidth = 2; path(() => { g.moveTo(40, 15); g.quadraticCurveTo(58, 2, 78, 8); g.moveTo(44, 20); g.quadraticCurveTo(60, 11, 76, 15); }); g.stroke(); }
    if (pn === 11) { path(() => { g.moveTo(24, 48); g.bezierCurveTo(18, 24, 24, 14, 34, 14); g.bezierCurveTo(32, 22, 32, 30, 28, 40); }); fill(pelo, 2.4); path(() => { g.moveTo(78, 44); g.bezierCurveTo(84, 24, 78, 14, 68, 13); g.bezierCurveTo(74, 22, 73, 30, 76, 38); }); fill(pelo, 2.4); g.strokeStyle = osc(piel, 0.4); g.lineWidth = 1.6; path(() => { g.moveTo(42, 28); g.quadraticCurveTo(54, 25, 66, 28); }); g.stroke(); }
    // accesorios por encima
    if (ex === 'gafas') { for (const x of [46, 67]) t.rr(x - 9, 38, 18, 13.5, 5, 'rgba(180,225,255,.28)', 2.6); t.l(55, 43, 58, 43, 2.6); t.l(37, 42, 26, 40, 2.6); }
    if (ex === 'sol') { t.p([[33, 38], [56, 38.6], [54, 50], [46, 53], [37, 50]], '#101a3a', 2.4); t.p([[58, 38.6], [78, 38], [75, 50], [67, 53], [60, 50]], '#101a3a', 2.4); g.fillStyle = 'rgba(120,200,255,.6)'; t.p([[38, 40.6], [44, 40.6], [40, 48], [38, 46]], 'rgba(120,200,255,.6)', 0); t.p([[62, 40.6], [68, 40.6], [64, 48], [62, 46]], 'rgba(120,200,255,.6)', 0); }
    if (ex === 'panuelo') { path(() => { g.moveTo(26, 50); g.quadraticCurveTo(54, 58, 78, 49); g.quadraticCurveTo(78, 68, 56, 82); g.quadraticCurveTo(32, 72, 26, 50); }); fill(F.st.cascoR); g.fillStyle = 'rgba(7,10,20,.55)'; for (const [x, y] of [[38, 60], [50, 63], [62, 62], [71, 58], [46, 70], [58, 71]]) { g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); } }
    if (ex === 'cascos') { g.lineWidth = 6.4; g.strokeStyle = INK; path(() => g.arc(51, 38, 30, Math.PI * 1.02, Math.PI * 1.98)); g.stroke(); g.lineWidth = 2.8; g.strokeStyle = F.st.casco; g.stroke(); t.rr(15, 36, 11, 19, 4, F.st.casco, 2.6); t.rr(75, 36, 9, 18, 4, F.st.casco, 2.6); }
  }
  const CA = new Map();
  // retrato en caja: fondo de su color con rayos y semitono. w × h en px lógicos
  function lienzo(c, w, h, n, o) {
    o = o || {}; const m = c.getTransform(), k = G.k0 || Math.hypot(m.a, m.b), F = de(n), key = [n, w, h, (k * 8 | 0) / 8, o.sombra ? 1 : 0].join('|'); let cv = CA.get(key);
    if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const g = cv.getContext('2d'), f = F.st.casco === '#16161a' ? '#d4a635' : F.st.casco; g.scale(k, k); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = root.Calles.dark(f, 0.2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.1; g.beginPath(); g.moveTo(w / 2, h * 0.55); g.arc(w / 2, h * 0.55, w + h, a, a + Math.PI / 12); g.fill(); } root.Calles.dots(g, 0, h * 0.35, w, h * 0.65, 0.35, INK);
      const s = Math.min(w / 100, h / 102) * 1.06; g.translate(w / 2 - 51 * s, h - 100 * s); g.scale(s, s); busto(g, F); if (o.sombra) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; }
      CA.set(key, cv); if (CA.size > 90) CA.delete(CA.keys().next().value); }
    return cv;
  }
  const retrato = (c, x, y, w, h, n, o) => c.drawImage(lienzo(c, w, h, n, o), x, y, w, h);
  // ---------- historial con cada rival (dentro de la partida, en una clave nueva) ----------
  const hist = () => { const d = root.Motos.data(); if (!d.vs || typeof d.vs !== 'object' || Array.isArray(d.vs)) d.vs = {}; return d.vs; };
  function apunta(n, gano) { const h = hist(), v = h[n] = h[n] || { g: 0, p: 0, u: 0 }; if (gano) v.g = Math.min(9999, v.g + 1); else v.p = Math.min(9999, v.p + 1); v.u = gano ? 1 : -1; }
  function frase(n) { const F = de(n), v = hist()[n]; return F.pique ? F.pique[v && v.u === -1 ? 1 : 0] : ''; }
  // ---------- presentación VS (1,5 s; se salta con un toque) ----------
  // q = { t, izq: [nombres] o null (tú), der: [nombres], tit, col, frase, moto: [clave, estilo, escape], suya: [clave, estilo, escape], marca }
  const DUR = 1.5, ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function vs(c, q) {
    const W = 640, H = 360, X0 = G.X0, X1 = G.X1, Y0 = G.Y0, Y1 = G.Y1, t = q.t, e = ease(t / 0.22), sal = ease((t - (DUR - 0.18)) / 0.18), L = root.Calles, M = G.Moto, col = q.col, ay = G.save && G.save.settings && G.save.settings.fx === 0;
    const mx = 330, dx = (1 - e) * 420 + sal * 420, tem = !ay && t > 0.22 && t < 0.34 ? (Math.random() - 0.5) * 5 : 0;
    c.save(); c.translate(tem, tem * 0.6);
    const lado = (izq, f) => { c.save(); c.translate(izq ? -dx : dx, 0); const borde = () => { c.beginPath(); if (izq) { c.moveTo(X0 - 460, Y0); c.lineTo(mx + 46 - Y0 * -0.25, Y0); c.lineTo(mx - 46 - (Y1 - H) * 0.25, Y1); c.lineTo(X0 - 460, Y1); } else { c.moveTo(X1 + 460, Y0); c.lineTo(mx + 46 - Y0 * -0.25, Y0); c.lineTo(mx - 46 - (Y1 - H) * 0.25, Y1); c.lineTo(X1 + 460, Y1); } c.closePath(); }; borde(); c.save(); c.clip();
      c.fillStyle = f; c.fillRect(X0 - 460, Y0, X1 - X0 + 920, Y1 - Y0); c.fillStyle = L.dark(f, 0.16); const ox = izq ? 130 : 520; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * 0.25; c.beginPath(); c.moveTo(ox, 190); c.arc(ox, 190, 620, a, a + Math.PI / 14); c.fill(); } trama(c, izq ? X0 : mx - 60, 236, izq ? mx + 60 - X0 : X1 - mx + 60, Y1 - 236);
      c.restore(); borde(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); };
    const nom = (n, x, y, sz, al) => { c.font = 'italic 900 ' + sz + 'px ' + G.FONT; const w = c.measureText(n).width; const k = Math.min(1, 270 / w); G.outlined(n, x, y, sz * k, '#ffffff', al, 9); };
    lado(true, '#2b78ff');
    if (q.izq) q.izq.forEach((n, i) => cara(c, 26 + (i % 2) * 104 + (i > 1 ? -14 : 0), 48 + (i > 1 ? 112 : 0), 96, 98, n)); 
    if (q.moto) M.drawBike(c, q.moto[0], q.izq ? 150 : 74, q.izq ? 344 : 300, 0, q.izq ? 0.24 : 0.52, { st: q.moto[1], esc: q.moto[2], spin: 0 });
    if (q.izq) G.outlined('TU PEÑA', 20, 36, 26, '#ffffff', 'left', 8); else nom('TÚ', 24, 66, 54, 'left');
    c.restore(); lado(false, col);
    if (q.der.length > 1) q.der.forEach((n, i) => cara(c, 398 + (i % 2) * 104 + (i > 1 ? -14 : 0), 48 + (i > 1 ? 112 : 0), 96, 98, n));
    else { const n = q.der[0], im = q.img && q.img(); if (im) { const h = 252, w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, 536 - w / 2, 6, w, h); } else { c.save(); c.translate(448, 12); c.scale(1.9, 1.9); busto(c, de(n)); c.restore(); } }
    if (q.suya) M.drawBike(c, q.suya[0], 352, 282, 0, 0.22, { st: q.suya[1], esc: q.suya[2] });
    if (q.der.length > 1) nom(q.tit.toUpperCase(), 628, 300, 32, 'right'); else { nom(q.tit.toUpperCase(), 628, 262, 50, 'right'); }
    if (q.sitio) { c.font = 'italic 900 13px ' + G.FONT; const w = c.measureText(G.L(q.sitio)).width + 26; G.plate(628 - w, q.der.length > 1 ? 306 : 268, w, 20, { f: '#f4f0e6', d: '#e2dbc8', o: INK }, { sk: 5, sh: 2 }); G.text(q.sitio, 628 - w / 2, (q.der.length > 1 ? 306 : 268) + 15, 13, INK, 'center', 900, true); }
    c.restore(); // lado derecho
    // VS en el centro, que cae de golpe
    const k = ease((t - 0.12) / 0.14), sc = 1 + (1 - k) * 2.4 + sal * 1.5; if (t > 0.12) { c.save(); c.globalAlpha = Math.min(1, k * 1.4) * (1 - sal); c.translate(mx, 176); c.rotate(-0.1); c.scale(sc, sc); G.outlined('VS', 0, 24, 74, '#ffd21f', 'center', 15); c.restore(); }
    if (q.frase && t > 0.3) { const p = ease((t - 0.3) / 0.16); c.save(); c.globalAlpha = p * (1 - sal); c.font = 'italic 900 16px ' + G.FONT; const f = G.L(q.frase), tw = Math.min(300, c.measureText(f).width) + 30, x = 640 - 14 - tw, y = 304; c.translate(x + tw, y + 20); c.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p); c.translate(-x - tw, -y - 20);
      c.beginPath(); c.moveTo(x + tw - 96, y + 2); c.lineTo(x + tw - 84, y - 12); c.lineTo(x + tw - 66, y + 2); c.fillStyle = '#fff'; c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); G.slant(x, y, tw, 36, 9); c.stroke(); c.fill(); c.beginPath(); c.moveTo(x + tw - 96, y + 3); c.lineTo(x + tw - 84, y - 12); c.lineTo(x + tw - 66, y + 3); c.fill(); G.textFit(q.frase, x + tw / 2, y + 24, 16, tw - 24, INK, 'center', 900, true); c.restore(); }
    if (q.marca && t > 0.3) { c.save(); c.globalAlpha = 1 - sal; G.outlined(q.marca, 24, 92, 18, '#ffd21f', 'left', 6); c.restore(); }
    c.restore();
  }
  let TR = null; function trama(c, x, y, w, h) { // semitono ya hecho (una sola vez)
    const k = c.getTransform().a, key = [w | 0, h | 0, k].join(); if (!TR) TR = new Map(); let cv = TR.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const g = cv.getContext('2d'); g.scale(k, k); root.Calles.dots(g, 0, 0, w, h, 0.3, INK); TR.set(key, cv); if (TR.size > 8) TR.delete(TR.keys().next().value); } c.drawImage(cv, x, y, w, h); }
  function cara(c, x, y, w, h, n) { // retrato con marco de tinta, algo torcido
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(((n.length % 3) - 1) * 0.025); c.fillStyle = INK; c.fillRect(-w / 2 + 3, -h / 2 + 4, w, h); c.drawImage(lienzo(c, w, h, n), -w / 2, -h / 2, w, h); c.lineWidth = 3.4; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h); c.fillStyle = INK; c.fillRect(-w / 2, h / 2 - 16, w, 16); G.textFit(n, 0, h / 2 - 3.5, 13, w - 8, '#ffffff', 'center', 900, true); c.restore(); }
  G.Gente = { de, retrato, cara, busto, apunta, hist, frase, P, PIQUE, vs, trama, DUR };
})(window);
