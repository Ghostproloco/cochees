// Coches: marcas inventadas, carrocerías, aspecto, mejoras y dibujo detallado.
// Las marcas y modelos son ficticios: recuerdan estilos de coche reales pero no usan sus nombres ni logos.
(function (root) {
  'use strict';
  // ---------- Marcas ----------
  const BRANDS = {
    kaido:  { name: 'Kaido',  from: 'Japón',    color: '#e63946', logo: 'circle',  letter: 'K' },
    raijin: { name: 'Raijin', from: 'Japón',    color: '#ffc53d', logo: 'bolt',    letter: 'R' },
    hikari: { name: 'Hikari', from: 'Japón',    color: '#2fd6ff', logo: 'diamond', letter: 'H' },
    tora:   { name: 'Tora',   from: 'Japón',    color: '#3d8bff', logo: 'star',    letter: 'T' },
    falke:  { name: 'Falke',  from: 'Alemania', color: '#4f9dff', logo: 'wing',    letter: 'F' },
    lince:  { name: 'Lince',  from: 'Alemania', color: '#9be15d', logo: 'circle',  letter: 'L' },
    gecko:  { name: 'Gecko',  from: 'Alemania', color: '#ffb02e', logo: 'shield',  letter: 'G' },
    toro:   { name: 'Toro',   from: 'EE. UU.',  color: '#ff5a3c', logo: 'horns',   letter: 'T' },
    bravo:  { name: 'Bravo',  from: 'EE. UU.',  color: '#ffd23f', logo: 'cross',   letter: 'B' },
    stella: { name: 'Stella', from: 'Italia',   color: '#ff2d55', logo: 'shield',  letter: 'S' },
    nordik: { name: 'Nordik', from: 'Suecia',   color: '#8fb8ff', logo: 'crown',   letter: 'N' },
    shogun: { name: 'Shogun', from: 'Japón',    color: '#c9ced6', logo: 'circle',  letter: 'S' },
    kronen: { name: 'Kronen', from: 'Alemania', color: '#c9ced6', logo: 'crown',   letter: 'K' },
    aurel:  { name: 'Aurel',  from: 'Alemania', color: '#e8e8ee', logo: 'circle',  letter: 'A' },
    ardena: { name: 'Ardena', from: 'Italia',   color: '#3d8bff', logo: 'shield',  letter: 'A' },
    albion: { name: 'Albion', from: 'Reino Unido', color: '#2a3fbf', logo: 'wing', letter: 'A' },
    lyon:   { name: 'Lyon',   from: 'Francia',  color: '#c9ced6', logo: 'diamond', letter: 'L' },
    iberia: { name: 'Ibera', from: 'España',   color: '#ffc53d', logo: 'star',    letter: 'I' },
    pilgrim:{ name: 'Pilgrim', from: 'EE. UU.', color: '#9be15d', logo: 'cross',   letter: 'P' },
    crotalo:{ name: 'Crótalo', from: 'EE. UU.', color: '#e63946', logo: 'bolt',    letter: 'C' },
    vela:   { name: 'Vela',   from: 'Francia',  color: '#4f7dff', logo: 'circle',  letter: 'V' },
    voltra: { name: 'Voltra', from: 'Croacia',  color: '#2fd6ff', logo: 'bolt',    letter: 'V' },
    kestrel:{ name: 'Kestrel', from: 'Reino Unido', color: '#ff7a2f', logo: 'wing', letter: 'K' },
    ashford:{ name: 'Ashford', from: 'Reino Unido', color: '#1fbf75', logo: 'wing', letter: 'A' },
    tizzo:  { name: 'Tizzo',  from: 'Italia',   color: '#ffc53d', logo: 'shield',  letter: 'T' },
    pinta:  { name: 'Pinta',  from: 'Reino Unido', color: '#e63946', logo: 'circle', letter: 'P' },
    duca:   { name: 'Duca',   from: 'Italia',   color: '#e8d24a', logo: 'diamond', letter: 'D' },
    rhein:  { name: 'Rhein',  from: 'Alemania', color: '#d9e2ec', logo: 'bolt',    letter: 'R' },
  };
  const META = root.CARMETA || {}; // generado por tools/sprites.py
  const BASE = { mass: 1300, peakTorque: 420, maxBoost: 1.4, boostGain: 0.45, mu: 1.5, cdA: 0.64 };
  // snd: tipo de motor para el sonido. feat: detalles de carrocería.
  const BODIES = {
    lince: { brand: 'lince', name: 'GT 16V', desc: 'Compacto ligero de los 80', price: 6000, snd: 'i4',
      L: 46, stats: { mass: 980, peakTorque: 200, maxBoost: 0.9, mu: 1.45 } },
    hachi: { brand: 'kaido', name: 'Kotetsu 87', desc: 'Coupé ligero de faros escamoteables', price: 7500, snd: 'i4hi',
      L: 52, stats: { mass: 950, peakTorque: 240, maxBoost: 0, mu: 1.45 } },
    nordik: { brand: 'nordik', name: 'Fjord Turbo', desc: 'Familiar cuadrado, indestructible', price: 8000, snd: 'i4',
      L: 60, stats: { mass: 1350, peakTorque: 275, maxBoost: 0.9, mu: 1.45 } },
    falke30: { brand: 'falke', name: '30 Sport', desc: 'Sedán europeo de los 80, atmosférico', price: 9500, snd: 'i4hi',
      L: 54, stats: { mass: 1200, peakTorque: 355, maxBoost: 0, mu: 1.5 } },
    r32: { brand: 'lince', name: 'R6', desc: 'Compacto con motor de 6 cilindros en V', price: 14000, snd: 'v6',
      L: 48, stats: { mass: 1300, peakTorque: 380, maxBoost: 0, mu: 1.75 } },
    kaze: { brand: 'kaido', name: 'Kaze S', desc: 'Coupé turbo de tracción trasera', price: 16000, snd: 'i4',
      L: 56, stats: { mass: 1250, peakTorque: 320, maxBoost: 1.1, mu: 1.5 } },
    bravo: { brand: 'bravo', name: 'GS 69', desc: 'Muscle car clásico, V8 de bloque grande', price: 24000, snd: 'v8',
      L: 60, stats: { mass: 1500, peakTorque: 680, maxBoost: 0, mu: 1.35 } },
    falkem: { brand: 'falke', name: 'K6 Coupé', desc: 'Coupé deportivo de 6 en línea', price: 26000, snd: 'i6',
      L: 58, stats: { mass: 1500, peakTorque: 580, maxBoost: 0, mu: 1.55 } },
    toro69: { brand: 'toro', name: '69 Fastback', desc: 'Muscle car V8 de los 60', price: 28000, snd: 'v8',
      L: 62, stats: { mass: 1520, peakTorque: 775, maxBoost: 0, mu: 1.35 } },
    sti: { brand: 'tora', name: 'RS 22', desc: 'Coupé de rally, bóxer turbo y tracción total', price: 30000, snd: 'flat4',
      L: 54, stats: { mass: 1300, peakTorque: 355, maxBoost: 1.3, mu: 1.75 } },
    r7: { brand: 'hikari', name: 'R7', desc: 'Deportivo de motor rotativo', price: 32000, snd: 'rotary',
      L: 55, stats: { mass: 1280, peakTorque: 415, maxBoost: 1.2, mu: 1.55 } },
    evo: { brand: 'tora', name: 'Rally IX', desc: 'Sedán de rally, tracción total', price: 34000, snd: 'i4',
      L: 56, stats: { mass: 1350, peakTorque: 385, maxBoost: 1.5, mu: 1.75 } },
    gecko: { brand: 'gecko', name: '73 RS', desc: 'Clásico de motor trasero, bóxer de 6', price: 40000, snd: 'flat6',
      L: 52, stats: { mass: 1180, peakTorque: 555, maxBoost: 0, mu: 1.7 } },
    nx: { brand: 'hikari', name: 'Senkō', desc: 'Superdeportivo japonés de motor central', price: 45000, snd: 'v6',
      L: 56, stats: { mass: 1370, peakTorque: 715, maxBoost: 0, mu: 1.65 } },
    oni: { brand: 'kaido', name: 'Oni GT-X', desc: 'Coupé japonés de los 90, 6 en línea biturbo', price: 48000, snd: 'i6',
      L: 58, stats: { mass: 1380, peakTorque: 500, maxBoost: 1.4, mu: 1.7 } },
    raijin: { brand: 'raijin', name: 'RZ', desc: 'Gran turismo turbo de curvas suaves', price: 55000, snd: 'i6',
      L: 58, stats: { mass: 1420, peakTorque: 495, maxBoost: 1.6, mu: 1.8 } },
    demonio: { brand: 'toro', name: 'Demonio', desc: 'Muscle car moderno, V8 con compresor', price: 85000, snd: 'v8sc',
      L: 64, stats: { mass: 1750, peakTorque: 750, maxBoost: 0.8, spool: 0.06, boostStart: 1200, mu: 1.85 } },
    geckot: { brand: 'gecko', name: 'Turbo S', desc: 'Motor trasero biturbo, aletas anchas', price: 90000, snd: 'flat6',
      L: 53, stats: { mass: 1450, peakTorque: 635, maxBoost: 1.4, mu: 1.85 } },
    tauro: { brand: 'stella', name: 'Tauro V12', desc: 'Superdeportivo en cuña, V12', price: 140000, snd: 'v12',
      L: 60, stats: { mass: 1400, peakTorque: 925, maxBoost: 0, mu: 1.95 } },
    // Tanda japonesa (dibujos hechos con ChatGPT a partir de modelos reales; nombres inventados)
    hana: { brand: 'hikari', name: 'Hana', desc: 'Descapotable ligero de faros escamoteables', price: 5000, snd: 'i4',
      L: 48, stats: { mass: 960, peakTorque: 200, maxBoost: 0, mu: 1.45 } },
    ryu: { brand: 'hikari', name: 'Ryu R', desc: 'Compacto de 4 cilindros que estira hasta 8.500 rpm', price: 7000, snd: 'i4hi',
      L: 47, stats: { mass: 1070, peakTorque: 235, maxBoost: 0, mu: 1.45 } },
    sora: { brand: 'hikari', name: 'Sora 9', desc: 'Roadster de 9.000 rpm, tracción trasera', price: 12000, snd: 'i4hi',
      L: 50, stats: { mass: 1250, peakTorque: 300, maxBoost: 0, mu: 1.55 } },
    tsubasa: { brand: 'shogun', name: 'Tsubasa 35', desc: 'Coupé de V6 atmosférico, tracción trasera', price: 15000, snd: 'v6',
      L: 52, stats: { mass: 1450, peakTorque: 380, maxBoost: 0, mu: 1.55 } },
    rally6: { brand: 'tora', name: 'Rally VI', desc: 'Sedán de rally de finales de los 90, turbo y 4x4', price: 27000, snd: 'i4',
      L: 54, stats: { mass: 1360, peakTorque: 375, maxBoost: 1.3, mu: 1.7 } },
    seika: { brand: 'kaido', name: 'Seika GT4', desc: 'Coupé de rally homologado, turbo y tracción total', price: 29000, snd: 'i4',
      L: 54, stats: { mass: 1400, peakTorque: 365, maxBoost: 1.2, mu: 1.75 } },
    kenzan: { brand: 'shogun', name: 'Kenzan 32', desc: 'Coupé de los 90, 6 en línea biturbo y tracción total', price: 38000, snd: 'i6',
      L: 56, stats: { mass: 1430, peakTorque: 470, maxBoost: 1.0, mu: 1.8 } },
    kenzan35: { brand: 'shogun', name: 'Kenzan 35', desc: 'Bestia moderna: V6 biturbo y tracción total', price: 120000, snd: 'v6',
      L: 58, stats: { mass: 1750, peakTorque: 780, maxBoost: 1.3, mu: 2.0 } },
    // Tanda europea y americana (dibujos hechos con ChatGPT a partir de modelos reales; nombres inventados)
    p205: { brand: 'lyon', name: 'Petit GTI', desc: 'Utilitario francés ligerísimo de los 80', price: 6500, snd: 'i4hi',
      L: 48, stats: { mass: 875, peakTorque: 190, maxBoost: 0, mu: 1.4 } },
    evo190: { brand: 'kronen', name: '21 Evo', desc: 'Berlina alemana de carreras, 4 cilindros de alto régimen', price: 10000, snd: 'i4hi',
      L: 57, stats: { mass: 1340, peakTorque: 310, maxBoost: 0, mu: 1.5 } },
    cupra: { brand: 'iberia', name: 'Furor R', desc: 'Compacto español turbo de 225 CV', price: 18000, snd: 'i4',
      L: 52, stats: { mass: 1300, peakTorque: 330, maxBoost: 1.2, mu: 1.55 } },
    transam: { brand: 'bravo', name: 'Fénix 78', desc: 'Muscle car de los 70, V8 y capó largo', price: 15000, snd: 'v8',
      L: 62, stats: { mass: 1600, peakTorque: 520, maxBoost: 0, mu: 1.35 } },
    r5t: { brand: 'lyon', name: 'Cinq Turbo', desc: 'Bombilla de motor central y turbo, ensanchado de rally', price: 17000, snd: 'i4',
      L: 46, stats: { mass: 970, peakTorque: 280, maxBoost: 0.8, mu: 1.6 } },
    camaro: { brand: 'bravo', name: 'Zeta 32', desc: 'Muscle car de 1969 con V8 de carreras', price: 26000, snd: 'v8',
      L: 60, stats: { mass: 1450, peakTorque: 600, maxBoost: 0, mu: 1.35 } },
    delta: { brand: 'ardena', name: 'Evoluzione', desc: 'Compacto de rally italiano, turbo y tracción total', price: 30000, snd: 'i4',
      L: 50, stats: { mass: 1300, peakTorque: 390, maxBoost: 1.3, mu: 1.8 } },
    quattro: { brand: 'aurel', name: 'Quadra', desc: 'Coupé de rally de 5 cilindros turbo y tracción total', price: 31000, snd: 'i5',
      L: 55, stats: { mass: 1300, peakTorque: 420, maxBoost: 1.2, mu: 1.8 } },
    cuda: { brand: 'pilgrim', name: 'Picuda 70', desc: 'Muscle car de 1970 con V8 Hemi enorme', price: 28000, snd: 'v8',
      L: 62, stats: { mass: 1600, peakTorque: 760, maxBoost: 0, mu: 1.35 } },
    cosworth: { brand: 'albion', name: 'RS Turbo 4x4', desc: 'Compacto británico de rally con alerón gigante', price: 32000, snd: 'i4',
      L: 54, stats: { mass: 1275, peakTorque: 400, maxBoost: 1.4, mu: 1.75 } },
    m3: { brand: 'falke', name: 'S46', desc: 'Coupé deportivo de 6 en línea a 8.000 rpm', price: 24000, snd: 'i6',
      L: 56, stats: { mass: 1500, peakTorque: 470, maxBoost: 0, mu: 1.6 } },
    vette: { brand: 'bravo', name: 'Raya 63', desc: 'Deportivo americano de 1963, cola partida y V8', price: 36000, snd: 'v8',
      L: 56, stats: { mass: 1300, peakTorque: 650, maxBoost: 0, mu: 1.4 } },
    cobra: { brand: 'crotalo', name: '7.0', desc: 'Roadster ligerísimo con un V8 de 7 litros', price: 70000, snd: 'v8',
      L: 50, stats: { mass: 1050, peakTorque: 820, maxBoost: 0, mu: 1.6 } },
    viper: { brand: 'toro', name: 'Áspid XR', desc: 'Coupé con V10 de 8 litros, sin ayudas', price: 75000, snd: 'v10',
      L: 60, stats: { mass: 1550, peakTorque: 780, maxBoost: 0, mu: 1.85 } },
    testa: { brand: 'stella', name: 'Rossa 12', desc: 'Superdeportivo de los 80, 12 cilindros y rejillas laterales', price: 65000, snd: 'v12',
      L: 60, stats: { mass: 1450, peakTorque: 680, maxBoost: 0, mu: 1.85 } },
    p959: { brand: 'gecko', name: '59 Rally', desc: 'Superdeportivo biturbo de tracción total', price: 110000, snd: 'flat6',
      L: 55, stats: { mass: 1450, peakTorque: 570, maxBoost: 1.7, mu: 2.0 } },
    diablo: { brand: 'stella', name: 'Inferno V12', desc: 'Superdeportivo en cuña de los 90, V12', price: 100000, snd: 'v12',
      L: 60, stats: { mass: 1500, peakTorque: 820, maxBoost: 0, mu: 2.0 } },
    gt40: { brand: 'toro', name: 'Resistencia 40', desc: 'Coche de carreras de Le Mans, V8 central', price: 170000, snd: 'v8',
      L: 56, stats: { mass: 1000, peakTorque: 820, maxBoost: 0, mu: 1.95 } },
    furia: { brand: 'stella', name: 'Furia 40', desc: 'Leyenda biturbo de motor central', price: 160000, snd: 'v8',
      L: 58, stats: { mass: 1100, peakTorque: 565, maxBoost: 1.3, mu: 2.0 } },
    // Tanda v0.14 (dibujos de ChatGPT a partir de modelos reales; nombres inventados). Potencia ajustada con tools/ajustar.js
    abarth: { brand: 'tizzo', name: 'Scintilla 590', desc: 'Cochecito italiano de los 60 con escape abierto', price: 3500, snd: 'i4hi',
      L: 40, stats: { mass: 580, peakTorque: 96, maxBoost: 0, mu: 1.3 } },
    mini: { brand: 'pinta', name: 'Pocket S', desc: 'El mini británico de los rallies, ligero y saltarín', price: 4500, snd: 'i4hi',
      L: 40, stats: { mass: 650, peakTorque: 116, maxBoost: 0, mu: 1.35 } },
    express: { brand: 'lyon', name: 'Fourgon', desc: 'Furgoneta de reparto francesa, ¡con ganas de guerra!', price: 4000, snd: 'i4',
      L: 52, stats: { mass: 950, peakTorque: 156, maxBoost: 0, mu: 1.3 } },
    samurai: { brand: 'tora', name: 'Jinba 4x4', desc: 'Todoterreno pequeño de lona, ligero y duro', price: 5500, snd: 'i4',
      L: 44, stats: { mass: 940, rearWeight: 0.9, peakTorque: 147, maxBoost: 0, mu: 1.4 } },
    t3: { brand: 'lince', name: 'Karawan', desc: 'Furgoneta de los 80 con baca, motor bóxer atrás', price: 6000, snd: 'flat4',
      L: 56, stats: { mass: 1450, peakTorque: 237, maxBoost: 0, mu: 1.35 } },
    escortv: { brand: 'albion', name: 'Recado Sport', desc: 'Furgoneta derivada de un compacto deportivo de los 80', price: 6500, snd: 'i4',
      L: 52, stats: { mass: 1000, peakTorque: 189, maxBoost: 0, mu: 1.4 } },
    alpine: { brand: 'lyon', name: 'Berlinette', desc: 'Coupé francés de rally de los 70, ligerísimo', price: 13000, snd: 'i4hi',
      L: 50, stats: { mass: 720, peakTorque: 170, maxBoost: 0, mu: 1.5 } },
    civic: { brand: 'hikari', name: 'Kumo Tipo X', desc: 'Compacto japonés de 3 puertas, 4 cilindros a 8.400 rpm', price: 11000, snd: 'i4hi',
      L: 50, stats: { mass: 1070, peakTorque: 260, maxBoost: 0, mu: 1.5 } },
    c10: { brand: 'bravo', name: 'Ranchera 10', desc: 'Pickup americana bajada, V8 de bloque pequeño', price: 12000, snd: 'v8',
      L: 64, stats: { mass: 1750, peakTorque: 390, maxBoost: 0, mu: 1.3 } },
    s180: { brand: 'shogun', name: 'Kiba 180', desc: 'Coupé turbo de faros escamoteables, rey del derrape', price: 13000, snd: 'i4',
      L: 54, stats: { mass: 1220, peakTorque: 249, maxBoost: 0.8, mu: 1.5 } },
    gr86: { brand: 'raijin', name: 'R88', desc: 'Coupé moderno de tracción trasera, bóxer atmosférico', price: 19000, snd: 'flat4',
      L: 52, stats: { mass: 1270, peakTorque: 340, maxBoost: 0, mu: 1.6 } },
    v850: { brand: 'nordik', name: '87 R', desc: 'Familiar sueco de 5 cilindros turbo, el ladrillo veloz', price: 16000, snd: 'i5',
      L: 58, stats: { mass: 1500, peakTorque: 305, maxBoost: 0.9, mu: 1.45 } },
    chaser: { brand: 'raijin', name: 'Ronin 100', desc: 'Berlina japonesa con 6 en línea turbo de serie', price: 21000, snd: 'i6',
      L: 58, stats: { mass: 1470, peakTorque: 335, maxBoost: 1.0, mu: 1.5 } },
    rs911: { brand: 'gecko', name: '27 RS', desc: 'Clásico ligero de cola de pato, bóxer de 6 atmosférico', price: 42000, snd: 'flat6',
      L: 52, stats: { mass: 975, peakTorque: 288, maxBoost: 0, mu: 1.55 } },
    yaris: { brand: 'raijin', name: 'Rally RZ4', desc: 'Utilitario de rally: 3 cilindros turbo y tracción total', price: 33000, snd: 'i4',
      L: 47, stats: { mass: 1280, rearWeight: 0.9, peakTorque: 285, maxBoost: 1.2, mu: 1.8 } },
    cayenne: { brand: 'gecko', name: 'Cumbre Turbo', desc: 'Todocamino de 2 toneladas con V8 biturbo', price: 95000, snd: 'v8',
      L: 60, stats: { mass: 2175, rearWeight: 0.9, peakTorque: 548, maxBoost: 1.1, mu: 1.85 } },
    s1: { brand: 'aurel', name: 'Quadra Sport', desc: 'Monstruo de rally del Grupo B: 5 cilindros turbo, alas y 4x4', price: 150000, snd: 'i5',
      L: 52, stats: { mass: 1090, rearWeight: 0.9, peakTorque: 347, maxBoost: 1.5, mu: 1.95 } },
    dbs: { brand: 'ashford', name: 'Ligera 12', desc: 'Gran turismo británico con V12 biturbo', price: 220000, snd: 'v12',
      L: 60, stats: { mass: 1690, peakTorque: 810, maxBoost: 1.0, mu: 1.85, finalDrive: 3.2, cdA: 0.6 } },
    m720: { brand: 'kestrel', name: '74X', desc: 'Superdeportivo de fibra de carbono, V8 biturbo central', price: 240000, snd: 'v8',
      L: 58, stats: { mass: 1420, peakTorque: 976, maxBoost: 1.2, mu: 1.95, finalDrive: 3.2, cdA: 0.55 } },
    aventa: { brand: 'stella', name: 'Toro Furioso', desc: 'Cuña de puertas de tijera con V12 atmosférico y 4x4', price: 280000, snd: 'v12',
      L: 62, stats: { mass: 1525, rearWeight: 0.9, peakTorque: 961, maxBoost: 0, mu: 2.05, finalDrive: 3.1, cdA: 0.55 } },
    veyron: { brand: 'vela', name: '16', desc: 'El primer hiperdeportivo de 1.000 CV: W16 cuatriturbo', price: 450000, snd: 'w16',
      L: 60, stats: { mass: 1890, rearWeight: 0.9, peakTorque: 883, maxBoost: 1.3, mu: 2.1, finalDrive: 2.85, cdA: 0.5 } },
    chiron: { brand: 'vela', name: 'Centauro', desc: 'Hiperdeportivo de 1.500 CV que pasa de 400 km/h', price: 650000, snd: 'w16',
      L: 62, stats: { mass: 1995, rearWeight: 0.9, peakTorque: 1016, maxBoost: 1.4, mu: 2.15, finalDrive: 2.6, cdA: 0.48 } },
    nevera: { brand: 'voltra', name: 'Tormenta', desc: 'Hiperdeportivo eléctrico: 4 motores y casi 2.000 CV', price: 700000, snd: 'ev',
      L: 60, stats: { mass: 2150, rearWeight: 0.9, peakTorque: 2246, maxBoost: 0, mu: 2.2, finalDrive: 2.7, cdA: 0.5, ev: true } },
    lmp919: { brand: 'gecko', name: 'LMP 19', desc: 'Prototipo de Le Mans híbrido: 880 kg y 900 CV', price: 900000, snd: 'v6',
      L: 62, stats: { mass: 880, peakTorque: 658, maxBoost: 1.4, mu: 2.3, finalDrive: 3.0, cdA: 0.45 } },
    // v0.22: coches de barrio que se ven por España (dibujos de ChatGPT; nombres y marcas inventados)
    seis: { brand: 'iberia', name: 'Pequeño', desc: 'El cochecito de los 60 con el motor atrás: el más barato del juego', price: 1500, snd: 'i4hi',
      L: 38, stats: { mass: 600, peakTorque: 37, maxBoost: 0, mu: 1.2 } },
    bambino: { brand: 'duca', name: 'Bambino', desc: 'Utilitario italiano diminuto de motor trasero, cabe en cualquier sitio', price: 2000, snd: 'i4hi',
      L: 38, stats: { mass: 620, peakTorque: 41, maxBoost: 0, mu: 1.2 } },
    cubo: { brand: 'iberia', name: 'Dado', desc: 'El cuadradito de los 80: chapa fina, motor pequeño y muchas ganas', price: 2500, snd: 'i4',
      L: 42, stats: { mass: 720, peakTorque: 54, maxBoost: 0, mu: 1.25 } },
    monte: { brand: 'duca', name: 'Monte 4x4', desc: 'El cuadradito de pueblo con tracción total y baca', price: 3500, snd: 'i4',
      L: 42, stats: { mass: 800, rearWeight: 0.9, peakTorque: 58, maxBoost: 0, mu: 1.45 } },
    inca: { brand: 'iberia', name: 'Furgo', desc: 'La furgoneta del albañil: de reparto, con caja y sin prisas', price: 3000, snd: 'diesel',
      L: 52, stats: { mass: 1100, peakTorque: 98, maxBoost: 0, mu: 1.25 }, tdi: true },
    familia: { brand: 'iberia', name: 'Familiar', desc: 'Berlina de los 90, el coche del abuelo con más motor del que parece', price: 4000, snd: 'i4',
      L: 56, stats: { mass: 1150, peakTorque: 120, maxBoost: 0, mu: 1.35 } },
    brisatd: { brand: 'iberia', name: 'Brisa 1.9 TD', desc: 'El utilitario diésel que tuvo todo el mundo: humo negro de serie', price: 4500, snd: 'diesel',
      L: 48, stats: { mass: 1050, peakTorque: 106, maxBoost: 0.9, mu: 1.35 }, tdi: true },
    tornado: { brand: 'lince', name: 'Tornado TD', desc: 'Compacto diésel de los 2000: con centralita es el rey del barrio', price: 7000, snd: 'diesel',
      L: 50, stats: { mass: 1250, peakTorque: 138, maxBoost: 1.1, mu: 1.4 }, tdi: true },
    viva: { brand: 'rhein', name: 'Viva 16V', desc: 'Utilitario alemán de 3 puertas de los 90, ligero y chillón', price: 4000, snd: 'i4hi',
      L: 46, stats: { mass: 950, peakTorque: 113, maxBoost: 0, mu: 1.35 } },
    felin: { brand: 'lyon', name: 'Félin XS', desc: 'Utilitario francés de los 2000 con faros de gato', price: 5000, snd: 'i4',
      L: 47, stats: { mass: 1030, peakTorque: 118, maxBoost: 0, mu: 1.35 } },
    zephyr: { brand: 'lyon', name: 'Zéphyr VTX', desc: 'Utilitario deportivo francés de los 90: poco peso y mucho vicio', price: 6000, snd: 'i4hi',
      L: 46, stats: { mass: 950, peakTorque: 129, maxBoost: 0, mu: 1.4 } },
    corsario: { brand: 'albion', name: 'Corsario Sport', desc: 'Compacto británico de los 90 con alerón: el clásico de polígono', price: 6500, snd: 'i4',
      L: 50, stats: { mass: 1050, peakTorque: 141, maxBoost: 0, mu: 1.4 } },
    brisagti: { brand: 'iberia', name: 'Brisa GTi', desc: 'La versión deportiva de 3 puertas, con alerón y llantas', price: 7500, snd: 'i4hi',
      L: 46, stats: { mass: 1000, peakTorque: 141, maxBoost: 0, mu: 1.45 } },
    xara: { brand: 'lyon', name: 'Kara VTX', desc: 'Coupé compacto de los 2000, el preferido del polígono de noche', price: 8500, snd: 'i4hi',
      L: 50, stats: { mass: 1180, peakTorque: 170, maxBoost: 0, mu: 1.45 } },
  };
  for (const k in BODIES) BODIES[k].id = k;
  const fullName = id => BRANDS[BODIES[id].brand].name + ' ' + BODIES[id].name;

  // ---------- Opciones del taller ----------
  const PAINTS = ['#e63946', '#ff7a2f', '#ffc53d', '#9be15d', '#1fbf75', '#1fb5c9', '#3d8bff', '#2a3fbf',
    '#8f4dff', '#ff5fa8', '#f4f4f4', '#b8bfc8', '#5b636e', '#1b1e23', '#7a1f2b', '#3b5d3a',
    '#c6ff3d', '#00e0b8', '#6a3d9a', '#d4a93a', '#b86b3a', '#e9d8b4', '#4a6fa5',
    // v0.14: más colores
    '#ff2d55', '#ff9f1c', '#f7e04b', '#5ce1e6', '#0b3d91', '#14532d', '#84cc16', '#c026d3',
    '#f9a8d4', '#a3a3a3', '#2e2e38', '#7c2d12', '#365314', '#0f766e', '#7dd3fc', '#fde68a', '#9f1239'];
  const FINISHES = { brillo: 'Brillo', mate: 'Mate', satinado: 'Satinado', metal: 'Metal', perla: 'Perla', cromo: 'Cromo', camaleon: 'Camaleón' };
  const FINISH_GEMS = { cromo: 15, camaleon: 20 }; // acabados que se desbloquean con diamantes
  const WHEELS = { r5: '5 radios', malla: 'Malla', disco: 'Disco', dish: 'Deep dish', turbina: 'Turbina', acero: 'Acero',
    estrella: 'Estrella', multi: 'Multirradio', rally: 'Rally', cuchillas: 'Cuchillas', y6: 'Y doble', forjada: 'Forjada', panal: 'Panal', aero: 'Aero',
    // v0.26: llantas nuevas (dibujadas aquí; se compran una vez y valen para todos tus coches)
    tres: '3 radios', seis: '6 radios', ocho: '8 finos', doble5: '5 dobles', hojas: 'Hojas', ventilador: 'Ventilador', aspa: 'Aspa', gota: 'Gotas',
    retro: 'Retro cromo', alambre: 'Alambre', carbono: 'Carbono', bloque: 'Monobloque', tapacubos: 'Tapacubos', malla2: 'Malla doble',
    // v0.37: diez llantas nuevas en 3D (Blender: tools/blender/accesorios.py)
    beadlock: 'Beadlock drag', turbofan: 'Turbofan', cruz: 'Cruz', tornado: 'Tornado', copa: 'Copa honda', directa: 'Direccional',
    artilleria: 'Artillería', cuchara: 'Palas', escalon: 'Escalón', satelite: 'Satélite',
    // v0.45: ocho más en 3D
    hilos: 'Radios clásicos', ranuras: 'Ranuras 70', trebol: 'Trébol', gemelos: 'Gemelos', helice: 'Hélice', centro: 'Tuerca central', carenada: 'Carenada', lagrima: 'Lágrima' };
  const WHEEL_PRICE = { tres: { money: 2500 }, seis: { money: 1800 }, ocho: { money: 2200 }, doble5: { money: 3500 }, hojas: { money: 4000 }, ventilador: { money: 3000 }, aspa: { money: 1500 },
    gota: { money: 2800 }, retro: { money: 5000 }, alambre: { money: 6500 }, carbono: { gems: 30 }, bloque: { money: 4500 }, tapacubos: { money: 800 }, malla2: { gems: 15 },
    beadlock: { money: 7500 }, turbofan: { money: 5500 }, cruz: { money: 2000 }, tornado: { money: 4200 }, copa: { money: 6000 }, directa: { money: 3800 },
    artilleria: { money: 1200 }, cuchara: { money: 3200 }, escalon: { money: 5200 }, satelite: { gems: 20 },
    hilos: { money: 9000 }, ranuras: { money: 2600 }, trebol: { money: 2400 }, gemelos: { money: 4800 }, helice: { money: 6500 }, centro: { gems: 25 }, carenada: { money: 3600 }, lagrima: { money: 3000 } };
  // Accesorios en 3D (v0.13): renders de Blender en assets/acc, anclajes en js/accmeta.js
  const SPOILERS = { no: 'Sin alerón', labio: 'Labio', pato: 'Cola de pato', gt: 'GT', cisne: 'Cuello de cisne', doble: 'Doble plano', drag: 'Drag' };
  const SPOILER_COLORS = ['carroceria', 'carbono', '#1b1e23', '#f4f4f4', '#e63946', '#ffc53d', '#3d8bff', '#1fbf75'];
  const TIPS = { no: 'De serie', redonda: 'Redonda', doble: 'Doble', cuadrada: 'Cuadrada', titan: 'Titanio', canon: 'Cañón', lateral: 'Doble titanio', cuadruple: 'Cuádruple', hexagonal: 'Hexagonal', ovalada: 'Ovalada' }; // v0.37: tres más (Blender)
  const DECALS = { no: 'Ninguna', marca: 'Redline', calavera: 'Calavera', estrella: 'Estrella', tiras: 'Tres franjas', diana: 'Diana', rayito: 'Rayo' };
  // Kits de carrocería (v0.14): piezas dibujadas sobre cada coche según dónde tiene los pasos de rueda y los bajos
  const KITS = {
    serie:    { name: 'De serie', price: 0 },
    calle:    { name: 'Calle', price: 1800, desc: 'Faldones finos y labio delantero', parts: ['faldon', 'labio'] },
    carreras: { name: 'Carreras', price: 4500, desc: 'Faldones, labio grande y difusor', parts: ['faldon', 'labio', 'labioG', 'difusor'] },
    ancho:    { name: 'Ancho', price: 9000, desc: 'Aletines remachados, faldones y labio', parts: ['aletines', 'faldon', 'labio'] },
    rally:    { name: 'Rally', price: 3500, desc: 'Faldillas de barro y protector de bajos', parts: ['faldillas', 'cubre'] },
    drift:    { name: 'Drift', gems: 20, desc: 'Aletines, faldones, labio, difusor y gancho', parts: ['aletines', 'faldon', 'labio', 'difusor', 'gancho'] },
  };
  const KIT_COLORS = ['carroceria', 'carbono', '#1b1e23', '#f4f4f4', '#e63946', '#ffc53d'];
  const CALIPERS = ['#d6312f', '#ffc53d', '#3d8bff', '#1fbf75', '#ff5fa8', '#eef1f4', '#2b2e33', '#ff7a2f'];
  const TIRES = { normal: 'Normal', letras: 'Letras blancas', banda: 'Banda blanca', letrasA: 'Letras amarillas', roja: 'Raya roja', azul: 'Raya azul', verde: 'Raya verde', letrasR: 'Letras rojas', doble: 'Doble banda' }; // v0.26: tres más; v0.37: otras tres
  // Cambios de motor: sustituyen el motor de serie. tq = par base, boost = bar de serie, kg = peso que añade.
  const ENGINES = {
    serie: { name: 'De serie', price: 0 },
    diesel: { name: '2.0 turbodiésel preparado', snd: 'diesel', tq: 510, boost: 1.8, kg: 55, price: 12500, diesel: true, desc: 'Mucho par, corte a 5.400 rpm y humo negro bajo carga' },
    i4t:   { name: '2.0 turbo 16V',        snd: 'i4',     tq: 300, boost: 1.1, kg: 10,  price: 7000,  desc: '4 cilindros turbo, ligero' },
    rot:   { name: 'Rotativo biturbo',     snd: 'rotary', tq: 300, boost: 1.25, kg: -20, price: 11000, desc: 'Gira muchísimo y pesa poco' },
    i6t:   { name: '3.0 6 en línea biturbo', snd: 'i6',   tq: 420, boost: 1.3, kg: 50,  price: 18000, desc: 'El clásico de los 90' },
    f6t:   { name: 'Bóxer 6 turbo',        snd: 'flat6',  tq: 440, boost: 1.2, kg: 30,  price: 22000, desc: 'Bajo y con mucho empuje' },
    v8:    { name: 'V8 5.7 atmosférico',   snd: 'v8',     tq: 640, boost: 0,   kg: 90,  price: 20000, desc: 'Par a cualquier vuelta' },
    v8sc:  { name: 'V8 6.2 con compresor', snd: 'v8sc',   tq: 650, boost: 0.9, kg: 120, price: 34000, desc: 'Empuja desde abajo, suena a silbido', spool: 0.06, boostStart: 1200 },
    v10:   { name: 'V10 5.0',              snd: 'v10',    tq: 700, boost: 0,   kg: 70,  price: 42000, desc: 'Agudo y rabioso' },
    v12:   { name: 'V12 6.5',              snd: 'v12',    tq: 860, boost: 0,   kg: 110, price: 60000, desc: 'Doce cilindros, suave y brutal' },
    v12bt: { name: 'V12 biturbo de carreras', snd: 'v12', tq: 700, boost: 1.2, kg: 140, price: 95000, desc: 'Lo más bestia del taller' },
  };
  const EXHAUSTS = { serie: { name: 'Serie', price: 0, tq: 0, vol: 1 }, deportivo: { name: 'Deportivo', price: 1500, tq: 0.03, vol: 1.3 }, directo: { name: 'Directo', price: 3500, tq: 0.06, vol: 1.6, pops: true } };
  const OUTLETS = { trasero: { name: 'Trasero', price: 0 }, capo: { name: 'Salida por el capó', price: 4500 } };
  const SMOKE = { auto: 'Según motor', limpio: 'Discreto', denso: 'Competición' };
  const RIM_COLORS = ['#c9ced6', '#eef1f4', '#2b2e33', '#d4a93a', '#b86b3a', '#e63946', '#3d8bff', '#1fbf75'];
  const SIZES = { 15: '15"', 17: '17"', 18: '18"', 19: '19"', 20: '20"' };
  const STICKERS = { none: 'Ninguna', franjas: 'Franjas', numero: 'Número', llamas: 'Llamas', rayo: 'Rayo', damero: 'Damero', degradado: 'Degradado', patro: 'Patrocinio',
    tribal: 'Tribal', pixel: 'Píxeles', ondas: 'Ondas', camuflaje: 'Camuflaje', tiburon: 'Dientes', hockey: 'Hockey', sol: 'Sol naciente', triangulos: 'Triángulos', carreras: 'Resistencia', manchas: 'Manchas',
    zigzag: 'Zigzag', puntos: 'Tramado', flecha: 'Flecha', drift: 'DRIFT', estrellas: 'Estrellas', rombos: 'Rombos', japo: 'Círculo rojo', velocidad: 'Velocidad', garras: 'Garras', fuego: 'Fuego azul' }; // v0.26: 10 más
  const STICKER_COLORS = ['#f4f4f4', '#1b1e23', '#ffc53d', '#e63946', '#3d8bff', '#1fbf75', '#ff5fa8', '#ff7a2f'];
  const HEIGHTS = { 0: 'Serie', 1: 'Bajo', 2: 'Muy bajo' };
  const LIGHTS = { blanco: 'Blancos', ambar: 'Ámbar', azul: 'Azules' };
  // Neones (v0.14): color, efecto y dónde van. Los marcados con gem cuestan diamantes.
  const NEONS = { no: 'Sin neón', azul: 'Azul', rosa: 'Rosa', verde: 'Verde', rojo: 'Rojo', morado: 'Morado', oro: 'Dorado', blanco: 'Blanco', ambar: 'Ámbar', cian: 'Cian', arcoiris: 'Arcoíris' };
  const NEON_COL = { oro: '#ffcf40', azul: '#2f7dff', rosa: '#ff4fd8', verde: '#4dff9a', rojo: '#ff2d3d', morado: '#a64dff', blanco: '#e8f4ff', ambar: '#ffb020', cian: '#2fe6ff' };
  const NEON_MODES = { fijo: 'Fijo', respira: 'Respira', pulso: 'Latido', estrobo: 'Estrobo', ola: 'Ola' };
  const NEON_GEMS = { arcoiris: 25, ola: 15, estrobo: 10 }; // precio en diamantes
  const neonCol = (cfg, t, x) => { // color del neón en este instante (x = 0..1 a lo largo del coche, para la ola y el arcoíris)
    if (cfg.neon === 'arcoiris') return `hsl(${(t * 90 + x * 160) % 360},100%,60%)`;
    return NEON_COL[cfg.neon] || '#2f7dff';
  };
  function neonK(cfg, t) { // intensidad 0..1 según el efecto
    switch (cfg.neonMode) {
      case 'respira': return 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4));
      case 'pulso': { const p = (t * 1.6) % 1; return p < 0.12 ? 1 : p < 0.26 ? 0.55 : p < 0.36 ? 0.95 : 0.4; }
      case 'estrobo': return (t * 9 | 0) % 2 ? 1 : 0.1;
      default: return 1;
    }
  }
  const LIGHT_COL = { blanco: '#fff6d8', ambar: '#ffc46b', azul: '#bfe6ff' };

  function defaultCfg(body) {
    const b = BODIES[body] || BODIES.lince;
    return { body: b.id, paint: (META[b.id] && META[b.id].color) || '#ff7a2f', finish: 'brillo', wheel: 'r5', rim: '#c9ced6', size: 17,
      sticker: 'none', stickerColor: '#f4f4f4', num: 7, height: 0, caliper: '#d6312f', tire: 'normal', lights: 'blanco', neon: 'no',
      spoiler: 'no', spoilerColor: 'carroceria', tip: 'no', decal: 'no', neonMode: 'fijo', kit: 'serie', diesel: !!b.tdi };
  }
  function randomCfg(body) {
    const keys = Object.keys(BODIES), pick = a => a[Math.random() * a.length | 0];
    const c = defaultCfg(body || pick(keys));
    c.caliper = pick(CALIPERS); c.tire = Math.random() < 0.3 ? pick(Object.keys(TIRES)) : 'normal'; c.paint = pick(PAINTS); c.finish = pick(Object.keys(FINISHES)); c.wheel = pick(Object.keys(WHEELS)); c.rim = pick(RIM_COLORS);
    c.sticker = Math.random() < 0.5 ? 'none' : pick(Object.keys(STICKERS)); c.stickerColor = pick(STICKER_COLORS);
    c.height = Math.random() * 3 | 0; c.num = Math.random() * 10 | 0;
    if (Math.random() < 0.25) { c.neon = pick(Object.keys(NEON_COL).filter(k => k !== 'oro')); /* v0.38: el dorado es exclusivo del pack de inicio */ c.neonMode = pick(['fijo', 'respira', 'pulso']); }
    if (Math.random() < 0.4) c.kit = pick(Object.keys(KITS));
    if (Math.random() < 0.5) c.tip = pick(Object.keys(TIPS));
    if (Math.random() < 0.3) c.decal = pick(Object.keys(DECALS));
    if (root.Patro && Math.random() < 0.45) { const P = Object.keys(root.Patro.SP); c.spA = pick(P); if (Math.random() < 0.6) c.spB = pick(P); if (Math.random() < 0.5) c.spC = pick(P); } // v0.41
    return c;
  }

  // ---------- Mejoras de rendimiento ----------
  const UPGRADES = {
    motor:  { name: 'Motor',      max: 5, desc: '+7 % de par por nivel' },
    turbo:  { name: 'Turbo',      max: 5, desc: '+0,15 bar por nivel (instala un turbo si no tiene)' },
    caja:   { name: 'Caja',       max: 3, desc: 'Cambios un 12 % más rápidos por nivel' },
    gomas:  { name: 'Neumáticos', max: 4, desc: 'Más agarre en la salida' },
    peso:   { name: 'Peso',       max: 4, desc: '−3,5 % de peso por nivel' },
    nitro:  { name: 'Nitro',      max: 3, desc: 'Botella de nitro: +25 / 35 / 45 % de potencia' },
  };
  const upPrice = (id, key, lvl) => Math.round((BODIES[id].price * 0.07 + 400) * (lvl + 1) * (key === 'nitro' ? 1.4 : 1) / 50) * 50;
  // ---------- Piezas del motor (taller → PIEZAS) ----------
  // Cada pieza tiene opciones (la 0 es la de serie). tq: +par · lo / hi: par abajo / arriba · rpm: sube el corte máximo
  // bar: más turbo seguro · spool: el turbo carga antes · shift: cambios más rápidos · awd: tracción total · prog: centralita programable
  const PARTS = {
    admision:   { name: 'Admisión', icon: 'filtro', opts: [{ n: 'De serie' }, { n: 'Filtro de cono', tq: 0.02, p: 600, d: '+2 % de par y suena más' }] },
    culata:     { name: 'Culata', icon: 'culata', opts: [{ n: 'De serie' }, { n: 'Pulida', tq: 0.04, p: 2000, d: '+4 % de par' }, { n: 'CNC con válvulas grandes', tq: 0.07, hi: 0.04, rpm: 400, p: 6500, d: '+7 % de par, más arriba, +400 rpm' }] },
    levas:      { name: 'Árboles de levas', icon: 'levas', opts: [{ n: 'De serie' }, { n: 'De calle', hi: 0.05, p: 1800, d: '+5 % de par arriba' }, { n: 'De carreras', hi: 0.12, lo: -0.06, rpm: 600, p: 5200, d: '+12 % arriba, −6 % abajo, +600 rpm' }] },
    pistones:   { name: 'Pistones y bielas', icon: 'piston', opts: [{ n: 'De serie' }, { n: 'Forjados', bar: 0.6, rpm: 300, p: 8000, d: 'Aguantan +0,6 bar de turbo y +300 rpm' }] },
    colector:   { name: 'Colector', icon: 'colector', opts: [{ n: 'De serie' }, { n: 'Tubular', tq: 0.03, p: 900, d: '+3 % de par' }, { n: 'De titanio, igual longitud', tq: 0.06, spool: 0.75, p: 3800, d: '+6 % y el turbo carga antes' }] },
    downpipe:   { name: 'Downpipe', icon: 'downpipe', opts: [{ n: 'De serie' }, { n: 'De 3 pulgadas', tq: 0.03, spool: 0.85, p: 1100, d: '+3 % y el turbo carga antes' }] },
    intercooler:{ name: 'Intercooler', icon: 'intercooler', opts: [{ n: 'De serie' }, { n: 'Frontal grande', turbo: 0.07, p: 2400, d: '+7 % de par (solo con turbo)' }] },
    embrague:   { name: 'Embrague', icon: 'embrague', opts: [{ n: 'De serie' }, { n: 'Cerámico', shift: 0.85, p: 2600, d: 'Cambios un 15 % más rápidos' }] },
    traccion:   { name: 'Tracción', icon: 'traccion', opts: [{ n: 'De serie' }, { n: 'Conversión a 4x4', awd: true, kg: 70, p: 15000, d: 'Tira de las 4 ruedas, +70 kg' }] },
    // v0.28: más piezas para que vaya muchísimo más rápido (las que no tienen dibujo llevan emoji)
    turbokit:   { name: 'Turbo grande', icon: 'turbo', opts: [{ n: 'De serie' }, { n: 'Híbrido', bar: 0.3, turbo: 0.04, spool: 1.1, p: 7500, d: '+0,3 bar y +4 % (con turbo). Carga algo más tarde' }, { n: 'De bolas, enorme', bar: 0.7, turbo: 0.1, spool: 1.35, rpm: 300, p: 19000, d: '+0,7 bar, +10 %, +300 rpm. Mucho retraso' }] },
    inyectores: { name: 'Inyectores', emo: '💉', opts: [{ n: 'De serie' }, { n: '650 cc', tq: 0.03, p: 2200, d: '+3 % de par' }, { n: '1.000 cc', tq: 0.06, hi: 0.03, p: 5800, d: '+6 % y más arriba' }] },
    gasolina:   { name: 'Combustible', emo: '⛽', opts: [{ n: 'Normal 95' }, { n: 'Sin plomo 100', tq: 0.02, p: 800, d: '+2 % de par' }, { n: 'E85 de carreras', tq: 0.05, turbo: 0.03, p: 4200, d: '+5 % y +3 % más con turbo' }] },
    volante:    { name: 'Volante motor', emo: '🥏', opts: [{ n: 'De serie' }, { n: 'Aligerado', shift: 0.92, rpm: 200, p: 2100, d: 'Sube de vueltas más rápido, +200 rpm' }] },
    diferencial:{ name: 'Diferencial', emo: '⚙️', opts: [{ n: 'Abierto' }, { n: 'Autoblocante', mu: 0.06, p: 3400, d: 'Patina menos al salir' }, { n: 'Bloqueado de drag', mu: 0.12, p: 7800, d: 'Pega las ruedas al suelo en la salida' }] },
    chasis:     { name: 'Chasis', emo: '🪶', opts: [{ n: 'De serie' }, { n: 'Sin asientos traseros', kg: -45, p: 1500, d: '−45 kg' }, { n: 'Paneles de carbono', kg: -110, p: 14000, d: '−110 kg' }] },
    bloque:     { name: 'Bloque motor', emo: '🧱', opts: [{ n: 'De serie' }, { n: 'Reforzado', capK: 0.12, rpm: 200, p: 12000, d: 'Aguanta +12 % de potencia máxima' }, { n: 'De competición', capK: 0.28, rpm: 500, p: 38000, d: 'Aguanta +28 % de potencia máxima, +500 rpm' }] },
    // v0.34: cambiar la caja por una de más marchas. Mismo recorrido (1ª y última), marchas más juntas: al cambiar caen menos las vueltas
    cambio:     { name: 'Caja de cambios', icon: 'caja', opts: [{ n: '6 velocidades (de serie)' }, { n: '7 vel. secuencial', gears: 7, shift: 0.82, flat: true, p: 11000, d: '7 marchas cortas, cambios un 18 % más rápidos y sin soltar gas (el turbo no se descarga)' },
      { n: '8 vel. doble embrague', gears: 8, shift: 0.62, flat: true, kg: 25, p: 24000, d: '8 marchas muy juntas, cambios casi instantáneos sin soltar gas, +25 kg' }] },
    ecu:        { name: 'Centralita', icon: 'centralita', opts: [{ n: 'De serie' }, { n: 'Fase 1', tq: 0.05, p: 1500, d: '+5 % de par' }, { n: 'Fase 2', tq: 0.09, p: 3500, d: '+9 % de par' }, { n: 'Programable', tq: 0.12, prog: true, p: 9000, d: '+12 % y desbloquea todos los reglajes' }] },
  };
  const partOf = (up, k) => (PARTS[k].opts[((up || {}).parts || {})[k] | 0]) || PARTS[k].opts[0];
  // Reglajes (taller → AJUSTES y CENTRALITA). Valores de fábrica:
  const curId = () => root.G && root.G.save ? root.G.save.cur : null;
  function defaultTune(id) {
    const C = root.Phys ? root.Phys.CAR : { gears: [3.3, 2.15, 1.58, 1.24, 1.02, 0.85], finalDrive: 3.9 }, b = BODIES[id || curId()];
    return { final: (b && b.stats.finalDrive) || C.finalDrive, gears: C.gears.slice(), ride: 0, tyre: 2.2, boost: [1, 1, 1, 1, 1, 1], launch: 4200, limit: 7900, shiftAt: 6900,
      antilag: 0, cut: 'combustible', bangs: 1, flame: 1, shot: 0 };
  }
  function tuneOf(up, id) {
    const T = Object.assign(defaultTune(id), (up || {}).tune || {}), n = partOf(up, 'cambio').gears || 6;
    if (T.gears.length !== n) { // v0.34: otra caja: reparte las marchas entre la 1ª y la última (todas igual de juntas)
      const a = T.gears[0], z = T.gears[T.gears.length - 1];
      T.gears = Array.from({ length: n }, (_, i) => Math.round(a * Math.pow(z / a, i / (n - 1)) * 100) / 100);
    }
    if (T.boost.length !== n) T.boost = Array.from({ length: n }, (_, i) => T.boost[Math.min(i, T.boost.length - 1)]);
    return T;
  }
  function maxRpm(up) { if (up && up.engine === 'diesel') return 5400; let r = 7900; for (const k in PARTS) r += partOf(up, k).rpm || 0; return r; }
  // Especificaciones físicas de un coche con sus mejoras, piezas y reglajes
  function spec(id, up) {
    up = up || {};
    const b = BODIES[id];
    const s = Object.assign({}, root.Phys ? root.Phys.CAR : {}, BASE, b.stats);
    s.name = fullName(id);
    const E = b.stats.ev ? null : ENGINES[up.engine];
    if (E && E.tq) {
      s.peakTorque = E.tq; s.maxBoost = E.boost; s.mass += E.kg;
      s.boostStart = E.boostStart || 2500; s.spool = E.spool || 0.45;
    }
    s.peakTorque *= (1 + 0.07 * (up.motor || 0)) * (1 + ((EXHAUSTS[up.exhaust] || {}).tq || 0));
    if (up.turbo) { if (!s.maxBoost) { s.maxBoost = 0.35; s.boostStart = 3000; } s.maxBoost += 0.15 * up.turbo; }
    s.shiftK = 1 - 0.12 * (up.caja || 0);
    s.mu += 0.07 * (up.gomas || 0);
    s.mass *= 1 - 0.035 * (up.peso || 0);
    s.nitroPower = [0, 0.25, 0.35, 0.45][up.nitro || 0];
    // piezas
    let tq = 0; s.tqLo = 0; s.tqHi = 0;
    for (const k in PARTS) {
      const o = partOf(up, k);
      tq += o.tq || 0; s.tqLo += o.lo || 0; s.tqHi += o.hi || 0;
      if (o.turbo && s.maxBoost) tq += o.turbo;
      if (o.bar && s.maxBoost) s.maxBoost += o.bar;
      if (o.spool) s.spool = (s.spool || 0.45) * o.spool;
      if (o.shift) s.shiftK *= o.shift;
      if (o.kg) s.mass += o.kg;
      if (o.awd) { s.rearWeight = 0.95; s.awd = true; }
      if (o.prog) s.prog = true;
      if (o.flat) s.flatShift = true; // v0.34: cambio sin soltar gas
      if (o.mu) s.mu *= 1 + o.mu;
      if (o.capK) s.capK = (s.capK || 0) + o.capK;
    }
    s.peakTorque *= 1 + tq;
    // reglajes
    const T = tuneOf(up, id);
    s.finalDrive = T.final; s.gears = T.gears.slice();
    s.cdA *= 1 + T.ride * 0.002; s.mu *= 1 - T.ride * 0.0015; // más bajo: menos aire y algo más de agarre
    s.mu *= 1 + (2.2 - T.tyre) * 0.1; s.crr *= 1 + (2.2 - T.tyre) * 0.5; // menos presión: más agarre, más rozamiento
    if (s.prog) {
      s.limiter = Math.min(maxRpm(up), T.limit); s.redline = s.limiter - 300;
      s.launchRpm = T.launch; s.shiftLo = Math.min(s.limiter - 150, T.shiftAt);
      if (s.maxBoost) { s.boostGear = T.boost.slice(); s.antilag = T.antilag; }
    }
    if ((E && E.diesel) || (b.tdi && !E)) { // v0.22: los TDI de serie también son diésel
      s.diesel = true; s.limiter = Math.min(s.limiter, 5400); s.redline = s.limiter - 300; s.shiftLo = s.limiter - 650;
      s.launchRpm = Math.min(s.launchRpm, 2900); s.boostStart = 1400; s.tqLo += 0.18;
    }
    // Tope de potencia de cada coche (v0.14): por mucho que lo prepares, un utilitario no corre como un hiperdeportivo
    const cap = Math.round(capOf(id) * (1 + (s.capK || 0)) / 10) * 10, pw = rawPower(s);
    s.cap = cap; s.capped = pw > cap;
    if (pw > cap) s.peakTorque *= cap / pw;
    // v0.33: avería mecánica (up.mec, de 0 a 1): golpes en libre, desgaste y coches de segunda mano. Se arregla en el taller.
    const mec = Math.max(0, Math.min(1, +up.mec || 0));
    if (mec > 0) {
      s.mec = mec; s.misfire = mec;
      s.peakTorque *= 1 - 0.35 * mec; if (s.maxBoost) s.maxBoost *= 1 - 0.5 * mec;
      s.shiftK *= 1 + 0.4 * mec; s.mu *= 1 - 0.08 * mec;
    }
    return s;
  }
  // CV máximos (con el turbo a tope) de unas especificaciones
  function rawPower(s) {
    const P = root.Phys; if (!P) return 0; let best = 0;
    for (let r = 1500; r <= (s.limiter || 7900); r += 250) {
      const gk = s.boostGear ? Math.max(...s.boostGear) : 1, bst = (s.maxBoost || 0) * gk * Math.max(0, Math.min(1, (r - (s.boostStart || 2500)) / 2800));
      const nm = s.peakTorque * P.tqAt(s, r) * (1 + s.boostGain * bst);
      best = Math.max(best, nm * r / 7022 * 0.72);
    }
    return best;
  }
  const stockCache = {};
  function stockPower(id) { const k = id + BODIES[id].stats.peakTorque; if (!(k in stockCache)) { const s = Object.assign({}, root.Phys ? root.Phys.CAR : {}, BASE, BODIES[id].stats); s.limiter = s.limiter || 7900; stockCache[k] = rawPower(s); } return stockCache[k]; }
  // Potencial: cuánto puede llegar a dar cada coche. Los baratos se pueden doblar; los hiperdeportivos ya vienen casi al límite.
  function capOf(id) {
    const b = BODIES[id], p = b.price, k = p < 10000 ? 2.1 : p < 40000 ? 1.85 : p < 100000 ? 1.6 : p < 300000 ? 1.35 : 1.2;
    return Math.round(stockPower(id) * k / 10) * 10;
  }
  // v0.33: carácter del sonido de cada coche. Sale del motor (par → cilindrada → más grave), del propio coche (cada uno algo distinto)
  // y de lo que le hayas montado: escape (volumen y graves), levas (ralentí a golpes), admisión (aspira), centralita y motor (más bruto),
  // turbo (silba más) y averías (falla). Mismo coche y mismas piezas → mismo sonido siempre.
  function voiceOf(id, up) {
    up = up || {}; const b = BODIES[id]; if (!b) return null;
    const st = b.stats, E = st.ev ? null : ENGINES[up.engine], P = up.parts || {};
    let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    const r1 = (h % 1000) / 500 - 1, r2 = ((h >>> 10) % 1000) / 500 - 1;
    const tq = E && E.tq ? E.tq : st.peakTorque || 250, ex = EXHAUSTS[up.exhaust] || EXHAUSTS.serie;
    const cl = (v, a, z) => Math.max(a, Math.min(z, v)), mot = up.motor || 0, ecu = P.ecu | 0, cam = P.levas | 0;
    const ch = {
      pitch: cl(1.12 - (tq - 180) * 0.00042 + r1 * 0.05 + (cam === 2 ? 0.02 : 0), 0.8, 1.18),
      tone: cl((1 + r2 * 0.08) * (1 + (ex.vol - 1) * 0.35) * (1 + 0.025 * mot) * (P.admision ? 1.06 : 1), 0.8, 1.5),
      vol: 1 + (ex.vol - 1) * 0.9,
      bass: (ex.vol - 1) * 9 + (P.colector | 0) * 1.2 + (E && E.tq > 400 ? 1.5 : 0),
      raw: cl(mot * 0.05 + ecu * 0.06 + (ex.pops ? 0.22 : ex.vol > 1.2 ? 0.08 : 0) + (P.culata | 0) * 0.03, 0, 0.8),
      lope: st.ev ? 0 : [0, 0.3, 0.85][cam] + (mot >= 4 ? 0.15 : 0),
      intake: st.ev ? 0 : (P.admision ? 1 : 0.2) + (P.turbokit | 0) * 0.2,
      whistle: 1 + 0.12 * (up.turbo || 0) + 0.35 * (P.turbokit | 0) + (P.downpipe ? 0.15 : 0),
      miss: st.ev ? 0 : cl(up.mec || 0, 0, 1),
    };
    for (const k in ch) ch[k] = Math.round(ch[k] * 100) / 100;
    return ch;
  }
  const sndOf = (id, up) => { const E = BODIES[id].stats.ev ? null : ENGINES[(up || {}).engine]; return E && E.snd ? E.snd : BODIES[id].snd; };
  // Curva del banco de potencia: [rpm, Nm, CV] con el turbo a tope
  function dynoCurve(id, up, step) {
    const s = spec(id, up), P = root.Phys, out = [];
    for (let r = 1500; r <= s.limiter; r += step || 250) {
      const gk = s.boostGear ? Math.max(...s.boostGear) : 1, bst = (s.maxBoost || 0) * gk * Math.max(0, Math.min(1, (r - (s.boostStart || 2500)) / 2800));
      const nm = s.peakTorque * P.tqAt(s, r) * (1 + s.boostGain * bst);
      out.push([r, nm, nm * r / 7022 * 0.72]);
    }
    return out;
  }
  function power(id, up) { return Math.round(Math.max(...dynoCurve(id, up, 100).map(p => p[2]))); } // CV aproximados
  const estCache = new Map();
  function estimate(id, up) { // tiempo en el 1/4 de milla con cambios perfectos
    const key = id + JSON.stringify(up || {});
    if (estCache.has(key)) return estCache.get(key);
    const P = root.Phys, c = spec(id, up), s = P.makeRacer(c, 1); s.launched = true; s.throttle = true;
    while (!s.finished && s.t < 30) { if (s.shifting <= 0 && s.rpm >= c.limiter - 200 && s.gear < c.gears.length) P.shiftUp(s); if (s.gear >= 3) P.nitro(s); P.step(s, 1 / 120); }
    estCache.set(key, s.finishT);
    return s.finishT;
  }

  // ---------- Logos de las marcas ----------
  function logo(ctx, brand, x, y, r) {
    const B = BRANDS[brand]; ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#10151c'; ctx.strokeStyle = B.color; ctx.lineWidth = Math.max(1, r * 0.16);
    const shape = () => {
      ctx.beginPath();
      switch (B.logo) {
        case 'shield': ctx.moveTo(-r * 0.8, -r * 0.85); ctx.lineTo(r * 0.8, -r * 0.85); ctx.lineTo(r * 0.8, 0); ctx.quadraticCurveTo(r * 0.7, r * 0.7, 0, r); ctx.quadraticCurveTo(-r * 0.7, r * 0.7, -r * 0.8, 0); ctx.closePath(); break;
        case 'diamond': ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); break;
        case 'wing': ctx.ellipse(0, 0, r, r * 0.62, 0, 0, 7); break;
        case 'crown': ctx.rect(-r * 0.85, -r * 0.7, r * 1.7, r * 1.4); break;
        default: ctx.arc(0, 0, r, 0, 7);
      }
    };
    shape(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = B.color;
    if (B.logo === 'bolt') { ctx.beginPath(); ctx.moveTo(r * 0.15, -r * 0.7); ctx.lineTo(-r * 0.4, r * 0.1); ctx.lineTo(0, r * 0.1); ctx.lineTo(-r * 0.15, r * 0.7); ctx.lineTo(r * 0.4, -r * 0.1); ctx.lineTo(0, -r * 0.1); ctx.closePath(); ctx.fill(); }
    else if (B.logo === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.3 : r * 0.7; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
    else if (B.logo === 'horns') { ctx.lineWidth = r * 0.2; ctx.strokeStyle = B.color; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.5); ctx.quadraticCurveTo(-r * 0.5, r * 0.25, 0, r * 0.3); ctx.quadraticCurveTo(r * 0.5, r * 0.25, r * 0.6, -r * 0.5); ctx.stroke(); }
    else if (B.logo === 'cross') { ctx.fillRect(-r * 0.6, -r * 0.14, r * 1.2, r * 0.28); ctx.fillRect(-r * 0.14, -r * 0.6, r * 0.28, r * 1.2); }
    else if (B.logo === 'crown') { ctx.beginPath(); ctx.moveTo(-r * 0.55, r * 0.35); ctx.lineTo(-r * 0.55, -r * 0.35); ctx.lineTo(-r * 0.25, 0); ctx.lineTo(0, -r * 0.45); ctx.lineTo(r * 0.25, 0); ctx.lineTo(r * 0.55, -r * 0.35); ctx.lineTo(r * 0.55, r * 0.35); ctx.closePath(); ctx.fill(); }
    else { ctx.font = `italic 900 ${Math.round(r * 1.2)}px "Saira Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(B.letter, 0, r * 0.06); }
    ctx.restore();
  }

  // ---------- Dibujo detallado ----------
  // Las carrocerías se definen en "unidades" (≈ 7,7 cm) y se dibujan a K píxeles por unidad.
  const K = 2.6;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgb = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const lite = (c, k) => mix(c, [255, 255, 255], k), dark = (c, k) => mix(c, [0, 0, 0], k);
  const hueShift = (c, deg) => {
    const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), k = 1 / 3, sq = Math.sqrt(k);
    return [
      c[0] * (cs + (1 - cs) * k) + c[1] * (k * (1 - cs) - sq * sn) + c[2] * (k * (1 - cs) + sq * sn),
      c[0] * (k * (1 - cs) + sq * sn) + c[1] * (cs + k * (1 - cs)) + c[2] * (k * (1 - cs) - sq * sn),
      c[0] * (k * (1 - cs) - sq * sn) + c[1] * (k * (1 - cs) + sq * sn) + c[2] * (cs + k * (1 - cs)),
    ].map(v => Math.max(0, Math.min(255, v)));
  };
  function crisp(c) { // bordes de píxel limpios: sin semitransparencias
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 3; i < a.length; i += 4) a[i] = a[i] < 110 ? 0 : 255;
    g.putImageData(d, 0, 0);
  }
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ---------- Sprites a partir de imágenes ----------
  // assets/cars/<id>.png es el coche tal cual; <id>_p.png es la chapa en gris (para recolorear) con su máscara.
  // CARMETA (js/carmeta.js) trae el tamaño de cada imagen y dónde están los pasos de rueda.
  const IMG = {};
  let loaded = 0, total = 0;
  const cache = new Map();
  // Accesorios 3D: hoja de llantas, alerones y salidas de escape
  const ACC = {}, AM = () => root.ACCMETA || null;
  function loadAcc(base) {
    const M = AM(); if (!M) return;
    const add = (k, f) => { const im = new Image(); im.onload = () => cache.clear(); im.src = base + f; ACC[k] = im; };
    add('llantas', 'llantas.png');
    for (const k in M.escapes) add('escape_' + k, 'escape_' + k + '.png');
  }
  const accImg = k => { const i = ACC[k]; return i && i.complete && i.naturalWidth ? i : null; };
  // Imagen teñida (gris de Blender + color en modo superposición), guardada en caché
  const tintCache = new Map();
  function tinted(im, col, sx, sy, sw, sh, key) {
    const k = key + '|' + col; if (tintCache.has(k)) return tintCache.get(k);
    const c = document.createElement('canvas'); c.width = sw; c.height = sh; const g = c.getContext('2d');
    g.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
    if (col === 'carbono') { // fibra de carbono: casi negro con trama en diagonal
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#3a3e46'; g.fillRect(0, 0, sw, sh);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.07)';
      for (let x = -sh; x < sw; x += 3) { g.beginPath(); g.moveTo(x, sh); g.lineTo(x + sh, 0); g.lineTo(x + sh + 1, 0); g.lineTo(x + 1, sh); g.fill(); }
    } else if (col) {
      g.globalCompositeOperation = 'overlay'; g.fillStyle = col; g.fillRect(0, 0, sw, sh);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
    }
    if (tintCache.size > 200) tintCache.clear();
    tintCache.set(k, c); return c;
  }
  function loadImages(base) {
    loadAcc((base || 'assets/cars/').replace(/cars\/?$/, 'acc/'));
    for (const id in BODIES) {
      if (!META[id]) continue;
      const o = IMG[id] = { base: new Image(), paint: new Image(), ok: 0 };
      for (const k of ['base', 'paint']) {
        total++;
        o[k].onload = () => { o.ok++; loaded++; cache.clear(); };
        o[k].src = (base || 'assets/cars/') + id + (k === 'paint' ? '_p' : '') + '.png';
      }
    }
  }
  // Geometría del coche en unidades del juego a partir de la imagen
  for (const id in BODIES) {
    const b = BODIES[id], M = META[id]; if (!M) continue;
    const s = b.L * K / M.w, rr = M.wheels[0][1], gnd = M.ground || M.h;
    // v0.17: las dos ruedas iguales, cada una centrada en su paso de rueda. Si en el dibujo un paso está más alto que el otro,
    // la carrocería se inclina un poco (gira sobre la rueda delantera) para que las dos pisen el suelo, en vez de agrandar una rueda.
    const [wr0, wf0] = M.wheels, botR = wr0[2] + wr0[1], botF = wf0[2] + wf0[1], extra = Math.max(0, gnd - Math.max(botR, botF));
    b.rake = Math.max(-0.045, Math.min(0.045, Math.atan2(botF - botR, wf0[0] - wr0[0])));
    b.img = { s, w: M.w, h: M.h, r: rr, ground: botF + extra, fx: wf0[0], fy: wf0[2] };
    b.wheels = M.wheels.map(w => w[0] * s / K);
    const rad = Math.max(wr0[1], wf0[1]) * 1.02;
    b.wr = M.wheels.map(() => rad * s / K);
    b.R = Math.max(...b.wr);
    b.color = M.color;
  }
  const ready = id => IMG[id] && IMG[id].ok === 2;

  function drawSticker(g, cfg, b, o) {
    const { belt, bot, front, sc } = o, mid = belt + (bot - belt) * 0.45;
    g.fillStyle = sc; g.strokeStyle = sc;
    switch (cfg.sticker) {
      case 'franjas':
        g.fillRect(0, mid - 3, front, 5); g.fillRect(0, mid + 4, front, 2); break;
      case 'numero': {
        const cx = (b.wheels[0] + b.wheels[1]) / 2 * K + 4, cy = mid + 1;
        g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
        g.fillStyle = rgb(dark(o.base, 0.6)); g.font = 'italic 900 14px "Saira Condensed", "Arial Narrow", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cfg.num), cx, cy + 1); break;
      }
      case 'llamas': {
        const draw = (col, k) => {
          g.fillStyle = col; g.beginPath(); g.moveTo(front, belt + 2);
          const n = 5, h = bot - belt - 4;
          for (let i = 0; i <= n; i++) {
            const y = belt + 2 + h * i / n, len = (34 + 26 * Math.sin(i / n * Math.PI) + (i % 2) * 12) * k;
            g.quadraticCurveTo(front - len * 0.6, y - h / n * 0.8, front - len, y);
            g.quadraticCurveTo(front - len * 0.5, y + h / n * 0.2, front - len * 0.3 - 6, y + h / n * 0.5);
          }
          g.lineTo(front, bot - 2); g.closePath(); g.fill();
        };
        draw(sc, 1); draw(rgb(lite(hex(sc), 0.5)), 0.5); break;
      }
      case 'rayo': {
        const y0 = mid - 3;
        const pts = [[8, y0], [front * 0.3, y0 - 2], [front * 0.28, y0 + 3], [front * 0.6, y0 + 1], [front * 0.58, y0 + 6], [front - 8, y0 + 3],
          [front * 0.56, y0 + 9], [front * 0.58, y0 + 4], [front * 0.26, y0 + 7], [front * 0.28, y0 + 2]];
        g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); break;
      }
      case 'damero':
        for (let x = 0; x < front; x += 4) for (let r = 0; r < 2; r++) if (((x / 4) + r) % 2) g.fillRect(x, bot - 9 + r * 4, 4, 4);
        break;
      case 'degradado': {
        const gr = g.createLinearGradient(0, mid - 4, 0, bot);
        gr.addColorStop(0, rgb(hex(sc), 0)); gr.addColorStop(0.6, rgb(hex(sc), 0.85)); gr.addColorStop(1, rgb(hex(sc), 1));
        g.fillStyle = gr; g.fillRect(0, mid - 4, front, bot + 20); break;
      }
      case 'patro':
        g.font = 'italic 900 12px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('NITRO', b.wheels[0] * K + 14, mid);
        g.fillRect(b.wheels[0] * K + 14, mid + 6, 32, 1.5); break;
      case 'tribal': { // puntas afiladas que salen de atrás
        const h = bot - belt;
        for (let i = 0; i < 4; i++) {
          const y = belt + h * (0.18 + i * 0.2), L = front * (0.55 - Math.abs(i - 1.5) * 0.12);
          g.beginPath(); g.moveTo(0, y - 3); g.quadraticCurveTo(L * 0.5, y - 6, L, y + (i % 2 ? 3 : -2)); g.quadraticCurveTo(L * 0.45, y + 1, 0, y + 4); g.fill();
        }
        break;
      }
      case 'pixel': { // cuadraditos que se deshacen hacia atrás
        const R = rnd(3 + cfg.num);
        for (let x = front - 4; x > front * 0.25; x -= 4) for (let y = mid - 6; y < bot; y += 4) if (R() < (x - front * 0.25) / (front * 0.75) * 1.1) g.fillRect(x, y, 3.2, 3.2);
        break;
      }
      case 'ondas':
        g.beginPath(); g.moveTo(0, mid);
        for (let x = 0; x <= front; x += 3) g.lineTo(x, mid + Math.sin(x / 14) * 4);
        for (let x = front; x >= 0; x -= 3) g.lineTo(x, mid + 5 + Math.sin(x / 14 + 1) * 4);
        g.fill(); break;
      case 'camuflaje': {
        const R = rnd(11), c2 = rgb(dark(hex(sc), 0.45)), c3 = rgb(lite(o.base, 0.25));
        for (let i = 0; i < 70; i++) {
          g.fillStyle = [sc, c2, c3][i % 3]; const x = R() * front, y = belt - 10 + R() * (bot - belt + 20), r = 3 + R() * 6;
          g.beginPath(); g.ellipse(x, y, r * 1.6, r, R() * 3, 0, 7); g.fill();
        }
        break;
      }
      case 'tiburon': { // dientes a lo largo de los bajos
        for (let x = 4; x < front - 6; x += 8) { g.beginPath(); g.moveTo(x, bot); g.lineTo(x + 4, bot - 8); g.lineTo(x + 8, bot); g.fill(); }
        g.fillRect(0, bot - 1, front, 3); break;
      }
      case 'hockey': { // dos rayas en palo de hockey en la zaga
        for (let k = 0; k < 2; k++) {
          const y = belt + 3 + k * 5;
          g.fillRect(front * 0.32, y, front * 0.4, 3);
          g.beginPath(); g.moveTo(front * 0.32, y); g.lineTo(front * 0.24 - k * 3, y + 14); g.lineTo(front * 0.24 - k * 3 + 3, y + 14); g.lineTo(front * 0.32 + 3, y + 3); g.fill();
        }
        break;
      }
      case 'sol': { // rayos desde la rueda trasera
        const cx = b.wheels[0] * K, cy = bot + 6;
        for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + i * 0.1), a2 = a - 0.05; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * front, cy + Math.sin(a) * front); g.lineTo(cx + Math.cos(a2) * front, cy + Math.sin(a2) * front); g.fill(); }
        break;
      }
      case 'triangulos': {
        const R = rnd(5);
        for (let x = front * 0.3; x < front; x += 7) {
          const k = (x - front * 0.3) / (front * 0.7), y = mid - 4 + R() * 8;
          g.globalAlpha = 0.3 + 0.7 * k; g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x + 6, y + 5); g.lineTo(x + 3, y - 1); g.fill();
        }
        g.globalAlpha = 1; break;
      }
      case 'carreras': { // reparto en diagonal de dos colores + número
        g.beginPath(); g.moveTo(front * 0.45, belt - 20); g.lineTo(front, belt - 20); g.lineTo(front, bot + 10); g.lineTo(front * 0.3, bot + 10); g.fill();
        g.fillStyle = rgb(dark(o.base, 0.55)); g.fillRect(front * 0.3 - 2, belt - 20, 3, bot - belt + 30);
        const cx = (b.wheels[0] + b.wheels[1]) / 2 * K - 6, cy = mid;
        g.fillStyle = '#f4f4f4'; g.beginPath(); g.roundRect(cx - 9, cy - 8, 18, 16, 3); g.fill();
        g.fillStyle = '#111'; g.font = 'italic 900 13px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cfg.num), cx, cy + 1);
        break;
      }
      // v0.26
      case 'zigzag': g.beginPath(); g.moveTo(0, mid); for (let x = 0, k = 0; x <= front; x += 7, k++) g.lineTo(x, mid + (k % 2 ? -4 : 4)); for (let x = front, k = Math.round(front / 7); x >= 0; x -= 7, k--) g.lineTo(x, mid + 4 + (k % 2 ? -4 : 4)); g.fill(); break;
      case 'puntos': for (let x = front * 0.2; x < front; x += 4) { const r = 0.4 + (x - front * 0.2) / (front * 0.8) * 1.6; for (let y = belt + 2; y < bot; y += 4) { g.beginPath(); g.arc(x + ((y / 4 | 0) % 2) * 2, y, r, 0, 7); g.fill(); } } break;
      case 'flecha': g.beginPath(); g.moveTo(8, mid - 2); g.lineTo(front * 0.7, mid - 2); g.lineTo(front * 0.7, mid - 7); g.lineTo(front - 6, mid + 1.5); g.lineTo(front * 0.7, mid + 10); g.lineTo(front * 0.7, mid + 5); g.lineTo(8, mid + 5); g.fill(); break;
      case 'drift': g.font = 'italic 900 16px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DRIFT', (b.wheels[0] + b.wheels[1]) / 2 * K, mid + 1); g.fillRect(b.wheels[0] * K + 10, mid + 9, (b.wheels[1] - b.wheels[0]) * K - 20, 1.5); break;
      case 'estrellas': { const R = rnd(17); for (let i = 0; i < 14; i++) { const x = front * 0.15 + R() * front * 0.8, y = belt + R() * (bot - belt), r = 1.5 + R() * 2.5; g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, d = j % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); } break; }
      case 'rombos': for (let x = 6; x < front - 6; x += 10) { g.beginPath(); g.moveTo(x, mid + 1); g.lineTo(x + 5, mid - 4); g.lineTo(x + 10, mid + 1); g.lineTo(x + 5, mid + 6); g.fill(); } break;
      case 'japo': { const cx = (b.wheels[0] + b.wheels[1]) / 2 * K, cy = mid; g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); break; }
      case 'velocidad': for (let i = 0; i < 6; i++) { const y = belt + 3 + i * (bot - belt - 6) / 6, L = front * (0.25 + (i % 3) * 0.12); g.fillRect(front * 0.05 + (i % 2) * 10, y, L, 1.6); } break;
      case 'garras': { const x0 = b.wheels[0] * K + 12; for (let i = 0; i < 3; i++) { g.save(); g.translate(x0 + i * 6, belt + 2); g.rotate(0.35); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, (bot - belt) * 0.5, 0, bot - belt - 2); g.lineTo(2.2, bot - belt - 5); g.quadraticCurveTo(5, (bot - belt) * 0.5, 2, 0); g.fill(); g.restore(); } break; }
      case 'fuego': { const blue = ['#7fe8ff', '#3d8bff', '#1a3fbf']; blue.forEach((col, j) => { g.fillStyle = col; g.beginPath(); g.moveTo(front - 4, bot - 2 - j); for (let x = front - 4, k = 0; x > front * (0.2 + j * 0.12); x -= 8, k++) { g.lineTo(x - 4, bot - 12 - (k % 2) * 6 + j * 3); g.lineTo(x - 8, bot - 4 - j); } g.lineTo(front * 0.2, bot); g.lineTo(front - 4, bot); g.fill(); }); break; }
      case 'manchas': {
        const R = rnd(29);
        for (let i = 0; i < 9; i++) {
          const x = R() * front, y = belt + R() * (bot - belt), r = 2 + R() * 4;
          g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
          for (let j = 0; j < 6; j++) { const a = R() * 7, d = r + R() * 6; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.6 + R() * 1.2, 0, 7); g.fill(); }
        }
        break;
      }
    }
  }
  // Pegatina pequeña en la aleta trasera
  function drawDecal(g, cfg, b, o) {
    const x = b.wheels[0] * K + 18, y = o.belt + (o.bot - o.belt) * 0.35, sc = cfg.decal === 'marca' ? '#f4f4f4' : o.sc;
    g.fillStyle = sc; g.strokeStyle = sc; g.lineWidth = 1.2;
    switch (cfg.decal) {
      case 'marca':
        g.fillStyle = '#111'; g.beginPath(); g.roundRect(x - 2, y - 5, 32, 10, 2); g.fill();
        g.fillStyle = '#ff7a2f'; g.font = 'italic 900 8px "Saira Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('REDLINE', x, y + 0.5); break;
      case 'calavera':
        g.beginPath(); g.arc(x + 4, y - 1, 4, 0, 7); g.fill(); g.fillRect(x + 1.5, y + 1, 5, 4);
        g.fillStyle = rgb(dark(o.base, 0.7)); g.fillRect(x + 1.8, y - 2, 1.8, 1.8); g.fillRect(x + 4.4, y - 2, 1.8, 1.8); g.fillRect(x + 3.4, y + 3, 1.2, 2); break;
      case 'estrella':
        g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.2 : 5.5, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + 5 + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); break;
      case 'tiras':
        ['#e63946', '#f4f4f4', '#3d8bff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(x + i * 4, y - 5, 3, 10); }); break;
      case 'diana':
        g.beginPath(); g.arc(x + 5, y, 5, 0, 7); g.fill(); g.fillStyle = rgb(dark(o.base, 0.6)); g.beginPath(); g.arc(x + 5, y, 3.2, 0, 7); g.fill(); g.fillStyle = sc; g.beginPath(); g.arc(x + 5, y, 1.5, 0, 7); g.fill(); break;
      case 'rayito':
        g.beginPath(); g.moveTo(x + 6, y - 6); g.lineTo(x + 1, y + 1); g.lineTo(x + 4, y + 1); g.lineTo(x + 2, y + 6); g.lineTo(x + 8, y - 1); g.lineTo(x + 5, y - 1); g.closePath(); g.fill(); break;
    }
  }

  // Coche pintado a la resolución de la imagen (≈400 px de largo)
  function sprite(cfg) {
    const b = BODIES[cfg.body];
    if (!ready(b.id)) return null;
    const key = [b.id, cfg.paint, cfg.finish, cfg.sticker, cfg.stickerColor, cfg.num, cfg.decal, cfg.spA, cfg.spB, cfg.spC].join('|');
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 80) cache.clear();
    const I = IMG[b.id], { w, h, s, r } = b.img, base = hex(cfg.paint);
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // capa de color (pintura + vinilos), dibujada en px de juego y escalada a px de imagen
    const col = mk(), cg = col.getContext('2d');
    if (cfg.finish === 'perla') {
      const pg = cg.createLinearGradient(0, 0, w, h);
      pg.addColorStop(0, rgb(hueShift(base, -30))); pg.addColorStop(0.5, rgb(base)); pg.addColorStop(1, rgb(hueShift(base, 35)));
      cg.fillStyle = pg;
    } else if (cfg.finish === 'camaleon') { // cambia de color a lo largo del coche
      const pg = cg.createLinearGradient(0, h, w, 0);
      pg.addColorStop(0, rgb(hueShift(base, -90))); pg.addColorStop(0.35, rgb(base)); pg.addColorStop(0.7, rgb(hueShift(base, 80))); pg.addColorStop(1, rgb(hueShift(base, 150)));
      cg.fillStyle = pg;
    } else if (cfg.finish === 'cromo') { // espejo: cielo claro arriba, horizonte oscuro y suelo
      const pg = cg.createLinearGradient(0, 0, 0, h);
      pg.addColorStop(0, rgb(lite(base, 0.75))); pg.addColorStop(0.38, rgb(lite(base, 0.3))); pg.addColorStop(0.5, rgb(dark(base, 0.6))); pg.addColorStop(0.6, rgb(lite(base, 0.2))); pg.addColorStop(1, rgb(dark(base, 0.35)));
      cg.fillStyle = pg;
    } else cg.fillStyle = cfg.paint;
    cg.fillRect(0, 0, w, h);
    const so = { belt: (h - 2.25 * r) * s, bot: (h - 0.8 * r) * s, front: w * s, sc: cfg.stickerColor, base };
    if (cfg.sticker !== 'none') { cg.save(); cg.scale(1 / s, 1 / s); drawSticker(cg, cfg, b, so); cg.restore(); }
    if (cfg.decal && cfg.decal !== 'no') { cg.save(); cg.scale(1 / s, 1 / s); drawDecal(cg, cfg, b, so); cg.restore(); }
    // chapa: gris de la imagen + color en modo superposición
    const pc = mk(), pg2 = pc.getContext('2d');
    pg2.drawImage(I.paint, 0, 0);
    if (cfg.finish === 'mate' || cfg.finish === 'satinado') { pg2.globalCompositeOperation = 'source-atop'; pg2.fillStyle = cfg.finish === 'mate' ? 'rgba(128,128,128,.5)' : 'rgba(128,128,128,.25)'; pg2.fillRect(0, 0, w, h); }
    if (cfg.finish === 'cromo') { pg2.globalCompositeOperation = 'source-atop'; pg2.fillStyle = 'rgba(128,128,128,.35)'; pg2.fillRect(0, 0, w, h); } // el reflejo manda sobre las sombras
    pg2.globalCompositeOperation = 'overlay'; pg2.drawImage(col, 0, 0);
    pg2.globalCompositeOperation = 'destination-in'; pg2.drawImage(I.paint, 0, 0);
    if (cfg.finish === 'metal' || cfg.finish === 'perla' || cfg.finish === 'cromo') {
      pg2.globalCompositeOperation = 'source-atop';
      const R = rnd(7 + w);
      for (let i = 0; i < w * h / 30; i++) { pg2.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.18})`; pg2.fillRect(R() * w | 0, R() * h | 0, 1, 1); }
    }
    const c = mk(), g = c.getContext('2d');
    g.drawImage(I.base, 0, 0); g.drawImage(pc, 0, 0);
    if (root.Patro && (cfg.spA || cfg.spB || cfg.spC)) { // v0.41: patrocinadores, vinilo nítido encima de la chapa (solo donde hay chapa)
      const L = mk(), lg = L.getContext('2d'); lg.scale(1 / s, 1 / s); root.Patro.paint(lg, cfg, b, so, K); lg.setTransform(1, 0, 0, 1, 0, 0);
      lg.globalCompositeOperation = 'destination-in'; lg.drawImage(I.paint, 0, 0);
      const Sh = mk(), sg = Sh.getContext('2d'); sg.drawImage(I.paint, 0, 0); sg.globalCompositeOperation = 'destination-in'; sg.drawImage(L, 0, 0); // brillos y sombras de la chapa, solo sobre el vinilo
      lg.globalCompositeOperation = 'soft-light'; lg.globalAlpha = 0.45; lg.drawImage(Sh, 0, 0); g.globalAlpha = 0.95; g.drawImage(L, 0, 0); g.globalAlpha = 1; }
    const out = { canvas: c, b };
    cache.set(key, out);
    return out;
  }

  // Rueda detallada: neumático, disco de freno, pinza y llanta. step = 0..15 (giro)
  function wheelSprite(cfg, Rpx, step) {
    const key = [cfg.wheel, cfg.rim, cfg.size, cfg.caliper, cfg.tire, Rpx, step, !!accImg('llantas')].join('|');
    if (cache.has(key)) return cache.get(key);
    const Q = 3, N = Math.ceil(Rpx * 2) + 2, c = document.createElement('canvas'); c.width = c.height = N * Q;
    const g = c.getContext('2d'), m = N / 2, rc = hex(cfg.rim); g.scale(Q, Q); c.logical = N;
    const rimR = Rpx - ({ 15: 4.2, 17: 3.2, 18: 2.4, 19: 1.8, 20: 1.3 }[cfg.size] || 3.2);
    // neumático
    const tire = g.createRadialGradient(m, m, rimR, m, m, Rpx);
    tire.addColorStop(0, '#0b0b0d'); tire.addColorStop(0.35, '#33353b'); tire.addColorStop(0.7, '#1c1d21'); tire.addColorStop(1, '#0a0a0c');
    g.fillStyle = tire; g.beginPath(); g.arc(m, m, Rpx, 0, 7); g.fill();
    if (cfg.tire === 'banda') { g.strokeStyle = '#e9ecef'; g.lineWidth = (Rpx - rimR) * 0.35; g.beginPath(); g.arc(m, m, rimR + (Rpx - rimR) * 0.45, 0, 7); g.stroke(); }
    if (cfg.tire === 'doble') { g.strokeStyle = '#e9ecef'; g.lineWidth = Math.max(0.6, (Rpx - rimR) * 0.13); for (const f of [0.3, 0.62]) { g.beginPath(); g.arc(m, m, rimR + (Rpx - rimR) * f, 0, 7); g.stroke(); } } // v0.37
    if (cfg.tire === 'roja' || cfg.tire === 'azul' || cfg.tire === 'verde') { g.strokeStyle = cfg.tire === 'roja' ? '#e63946' : cfg.tire === 'verde' ? '#1fbf75' : '#3d8bff'; g.lineWidth = Math.max(0.7, (Rpx - rimR) * 0.16); g.beginPath(); g.arc(m, m, rimR + (Rpx - rimR) * 0.3, 0, 7); g.stroke(); }
    if (cfg.tire === 'letras' || cfg.tire === 'letrasA' || cfg.tire === 'letrasR') { // letras blancas en el flanco (giran con la rueda)
      g.save(); g.translate(m, m); g.rotate(step / 16 * Math.PI * 2); g.fillStyle = cfg.tire === 'letrasA' ? '#ffd23f' : cfg.tire === 'letrasR' ? '#ff4a4a' : '#eef1f4';
      const rr = rimR + (Rpx - rimR) * 0.5;
      for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { g.save(); g.rotate(k * Math.PI - 0.55 + i * 0.16); g.fillRect(-0.45, -rr - 0.7, 0.9, 1.4); g.restore(); }
      g.restore();
    }
    // disco de freno y pinza
    g.fillStyle = '#5c616a'; g.beginPath(); g.arc(m, m, rimR - 0.8, 0, 7); g.fill();
    g.fillStyle = '#2a2d32'; g.beginPath(); g.arc(m, m, rimR * 0.45, 0, 7); g.fill();
    g.fillStyle = cfg.caliper || '#d6312f'; g.beginPath(); g.arc(m, m, rimR - 1.5, Math.PI * 1.05, Math.PI * 1.45); g.arc(m, m, rimR * 0.62, Math.PI * 1.45, Math.PI * 1.05, true); g.fill();
    // llanta
    const a0 = step / 16 * Math.PI * 2, LM = AM() && AM().llantas, sheet = accImg('llantas'), j = LM ? LM.ids.indexOf(cfg.wheel) : -1;
    if (sheet && j >= 0) { // llanta en 3D (Blender): 4 fotogramas por sector de simetría; el resto del giro se rota aquí
      const S = LM.size, per = Math.PI * 2 / LM.sym[cfg.wheel], q = a0 / (per / 4), f = Math.floor(q) % 4, res = (q - Math.floor(q)) * per / 4;
      const row = tinted(sheet, cfg.rim, 0, j * S, S * 4, S, 'll' + j), k = rimR / LM.r;
      g.save(); g.translate(m, m); g.rotate(res); g.imageSmoothingEnabled = true;
      g.drawImage(row, f * S, 0, S, S, -S / 2 * k, -S / 2 * k, S * k, S * k); g.restore();
      const sh3 = g.createRadialGradient(m - rimR * 0.4, m - rimR * 0.4, 0, m, m, rimR);
      sh3.addColorStop(0, 'rgba(255,255,255,.12)'); sh3.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh3; g.beginPath(); g.arc(m, m, rimR, 0, 7); g.fill();
      cache.set(key, c); return c;
    }
    g.save(); g.translate(m, m); g.rotate(a0);
    const metal = g.createLinearGradient(-rimR, -rimR, rimR, rimR);
    metal.addColorStop(0, rgb(lite(rc, 0.55))); metal.addColorStop(0.5, rgb(rc)); metal.addColorStop(1, rgb(dark(rc, 0.4)));
    g.fillStyle = metal; g.strokeStyle = metal;
    const spokes = (n, w0, w1, twist, r0) => {
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate(i * Math.PI * 2 / n);
        g.beginPath(); g.moveTo(-w0 / 2, -(r0 || 2)); g.quadraticCurveTo(twist || 0, -rimR * 0.6, -w1 / 2 + (twist || 0), -rimR + 0.5);
        g.lineTo(w1 / 2 + (twist || 0), -rimR + 0.5); g.quadraticCurveTo(w0 / 2 + (twist || 0) * 0.5, -rimR * 0.5, w0 / 2, -(r0 || 2)); g.fill();
        g.restore();
      }
    };
    switch (cfg.wheel) {
      case 'r5': spokes(5, 3.4, 4.2); break;
      case 'malla': g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -2); g.lineTo(rimR * 0.45, -rimR + 0.5); g.moveTo(0, -2); g.lineTo(-rimR * 0.45, -rimR + 0.5); g.stroke(); g.restore(); } break;
      case 'disco':
        g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill();
        g.strokeStyle = rgb(dark(rc, 0.35)); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, rimR * 0.62, 0, 7); g.stroke();
        g.fillStyle = rgb(dark(rc, 0.5)); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; g.beginPath(); g.arc(Math.cos(a) * rimR * 0.4, Math.sin(a) * rimR * 0.4, 1, 0, 7); g.fill(); }
        break;
      case 'dish': {
        const lip = g.createLinearGradient(-rimR, -rimR, rimR, rimR);
        lip.addColorStop(0, '#ffffff'); lip.addColorStop(0.5, '#aab2bd'); lip.addColorStop(1, '#5b626c');
        g.fillStyle = lip; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.arc(0, 0, rimR * 0.66, 0, 7, true); g.fill();
        g.fillStyle = metal; spokes(8, 1.8, 2.2, 0, 1.5); break;
      }
      case 'turbina': spokes(10, 1.6, 2.6, 3.5); break;
      case 'estrella': spokes(5, 2.2, 1.2); g.save(); g.rotate(Math.PI / 5); spokes(5, 1.2, 2.4, 0, 3); g.restore(); break;
      case 'multi': g.lineWidth = 0.8; for (let i = 0; i < 20; i++) { g.save(); g.rotate(i * Math.PI / 10); g.beginPath(); g.moveTo(0, -2); g.lineTo(0.6, -rimR + 0.5); g.stroke(); g.restore(); } break;
      case 'rally': {
        g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill();
        g.fillStyle = '#16181c'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.arc(Math.cos(a) * rimR * 0.6, Math.sin(a) * rimR * 0.6, rimR * 0.16, 0, 7); g.fill(); }
        break;
      }
      case 'cuchillas': for (let i = 0; i < 7; i++) { g.save(); g.rotate(i * Math.PI * 2 / 7); g.beginPath(); g.moveTo(-1, -2); g.quadraticCurveTo(rimR * 0.5, -rimR * 0.4, rimR * 0.35, -rimR + 0.5); g.lineTo(rimR * 0.05, -rimR + 0.5); g.quadraticCurveTo(rimR * 0.2, -rimR * 0.5, 1, -2); g.fill(); g.restore(); } break;
      case 'acero': {
        g.fillStyle = rgb(dark(rc, 0.15)); g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill();
        g.fillStyle = '#16181c'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.ellipse(Math.cos(a) * rimR * 0.62, Math.sin(a) * rimR * 0.62, 1.6, 1.1, a, 0, 7); g.fill(); }
        const cap = g.createRadialGradient(-1, -1, 0, 0, 0, rimR * 0.4);
        cap.addColorStop(0, '#ffffff'); cap.addColorStop(1, '#8c949e');
        g.fillStyle = cap; g.beginPath(); g.arc(0, 0, rimR * 0.38, 0, 7); g.fill(); break;
      }
      // v0.26
      case 'tres': spokes(3, 5, 6.2); break;
      case 'seis': spokes(6, 2.6, 3.4); break;
      case 'ocho': spokes(8, 1.3, 1.7); break;
      case 'doble5': for (const d of [-0.13, 0.13]) { g.save(); g.rotate(d); spokes(5, 1.4, 1.8); g.restore(); } break;
      case 'hojas': spokes(6, 2, 4.4, 4.5); break;
      case 'ventilador': spokes(12, 1.1, 3.2, 6); break;
      case 'aspa': spokes(4, 4.2, 5.2); break;
      case 'malla2': g.lineWidth = 0.7; for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); g.beginPath(); g.moveTo(0, -2); g.lineTo(rimR * 0.4, -rimR + 0.5); g.moveTo(0, -2); g.lineTo(-rimR * 0.4, -rimR + 0.5); g.stroke(); g.restore(); } break;
      case 'alambre': g.lineWidth = 0.45; g.strokeStyle = '#e4e8ee'; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; g.beginPath(); g.moveTo(Math.cos(a) * 2.2, Math.sin(a) * 2.2); g.lineTo(Math.cos(a + 0.9) * (rimR - 0.8), Math.sin(a + 0.9) * (rimR - 0.8)); g.stroke(); } g.strokeStyle = metal; break;
      case 'gota': {
        g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.fillStyle = '#16181c';
        for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.ellipse(0, -rimR * 0.58, rimR * 0.13, rimR * 0.26, 0, 0, 7); g.fill(); g.restore(); }
        g.fillStyle = metal; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.fill(); break;
      }
      case 'bloque': {
        g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.fillStyle = '#16181c';
        for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; g.beginPath(); g.arc(Math.cos(a) * rimR * 0.55, Math.sin(a) * rimR * 0.55, rimR * 0.24, 0, 7); g.fill(); }
        g.fillStyle = metal; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill(); break;
      }
      case 'retro': {
        const ch = g.createRadialGradient(-rimR * 0.3, -rimR * 0.3, 0, 0, 0, rimR); ch.addColorStop(0, '#ffffff'); ch.addColorStop(0.5, '#b8c0ca'); ch.addColorStop(1, '#58606a');
        g.fillStyle = ch; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.fillStyle = 'rgba(20,22,26,.8)';
        for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * Math.PI / 5); g.fillRect(-0.5, -rimR * 0.85, 1, rimR * 0.22); g.restore(); }
        g.fillStyle = metal; g.beginPath(); g.arc(0, 0, rimR * 0.36, 0, 7); g.fill(); break;
      }
      case 'carbono': {
        g.fillStyle = '#1d2026'; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.save(); g.clip();
        for (let x = -rimR; x < rimR; x += 1.6) for (let y = -rimR; y < rimR; y += 1.6) if (((x + y) / 1.6 | 0) % 2) { g.fillStyle = '#2f343c'; g.fillRect(x, y, 1.6, 1.6); }
        g.restore(); g.strokeStyle = metal; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, rimR - 0.6, 0, 7); g.stroke();
        g.fillStyle = metal; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.fill(); break;
      }
      case 'tapacubos': {
        const hc = g.createLinearGradient(-rimR, -rimR, rimR, rimR); hc.addColorStop(0, '#f6f7f9'); hc.addColorStop(1, '#9aa1aa');
        g.fillStyle = hc; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.fillStyle = '#2a2d32';
        for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-0.7, -rimR * 0.82, 1.4, rimR * 0.34); g.restore(); }
        g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(0, 0, rimR * 0.3, 0, 7); g.fill(); break;
      }
    }
    if (!['dish', 'disco', 'acero', 'rally', 'gota', 'bloque', 'retro', 'carbono', 'tapacubos'].includes(cfg.wheel)) { // labio y tapa
      g.strokeStyle = metal; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, rimR - 0.8, 0, 7); g.stroke();
      g.fillStyle = metal; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill();
    }
    g.restore();
    const sh = g.createRadialGradient(m - rimR * 0.4, m - rimR * 0.4, 0, m, m, rimR);
    sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
    g.fillStyle = sh; g.beginPath(); g.arc(m, m, rimR, 0, 7); g.fill();
    crisp(c);
    cache.set(key, c);
    return c;
  }

  // Kit de carrocería, en píxeles de la imagen del coche (ctx ya trasladado y escalado)
  function drawKit(g, cfg, b) {
    const Kt = KITS[cfg.kit]; if (!Kt || !Kt.parts) return;
    const M = META[b.id], LMm = (root.LAMPMETA || {})[b.id] || {}, W = M.w, gnd = b.img.ground, sill = M.sill, has = p => Kt.parts.includes(p);
    const col = cfg.kitColor && cfg.kitColor !== 'carroceria' ? (cfg.kitColor === 'carbono' ? '#24272d' : cfg.kitColor) : cfg.paint;
    const base = hex(col), lo = rgb(dark(base, 0.35)), hi = rgb(lite(base, 0.35)), mid = rgb(dark(base, 0.08)), ink = '#0c0d10';
    const wr = b.wr.map(r => r * K / b.img.s), wx = M.wheels.map(w => w[0]), wcy = wr.map(r => gnd - r);
    g.lineJoin = 'round';
    const panel = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = ink; g.stroke(); };
    if (has('aletines')) for (let i = 0; i < 2; i++) { // aletines remachados alrededor de cada paso de rueda
      const cx = wx[i], cy = wcy[i], r1 = wr[i] * 1.06, r2 = wr[i] * 1.3, a0 = Math.PI * 1.06, a1 = Math.PI * 1.94;
      g.beginPath(); g.arc(cx, cy, r2, a0, a1); g.arc(cx, cy, r1, a1, a0, true); g.closePath();
      g.fillStyle = mid; g.fill(); g.lineWidth = 2.2; g.strokeStyle = ink; g.stroke();
      g.strokeStyle = hi; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r2 - 2.5, a0 + 0.12, a1 - 0.12); g.stroke();
      g.fillStyle = '#c9ced6'; for (let k = 0; k < 6; k++) { const a = a0 + 0.2 + (a1 - a0 - 0.4) * k / 5, rr = (r1 + r2) / 2; g.fillRect(cx + Math.cos(a) * rr - 1.2, cy + Math.sin(a) * rr - 1.2, 2.4, 2.4); }
    }
    if (has('faldon')) { // faldón entre las ruedas
      const x0 = wx[0] + wr[0] * (has('aletines') ? 1.22 : 1.02), x1 = wx[1] - wr[1] * (has('aletines') ? 1.22 : 1.02), y0 = sill - 8, y1 = Math.min(gnd - 3, sill + 4);
      panel([[x0, y0], [x1, y0 + 1], [x1 + 2, y1], [x0 - 2, y1]], mid);
      g.fillStyle = hi; g.fillRect(x0 + 2, y0 + 1.5, x1 - x0 - 4, 1.6); g.fillStyle = lo; g.fillRect(x0, y1 - 3, x1 - x0, 2.2);
    }
    if (has('labio')) { // labio delantero
      const bf = LMm.bf || sill, x0 = wx[1] + wr[1] * 1.08, big = has('labioG') ? 5 : 3.2;
      panel([[x0, bf - 2], [W + big, bf - 1], [W + big - 2, bf + big], [x0 + 4, bf + big * 0.6]], has('labioG') ? '#16181c' : mid);
      if (has('labioG')) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x0 + 4, bf - 0.5, W - x0, 1.2); }
    }
    if (has('difusor')) { // difusor trasero con aletas
      const br = LMm.br || sill, x1 = wx[0] - wr[0] * 1.08;
      panel([[-3, br - 3], [x1, br - 2], [x1 - 3, br + 4], [-1, br + 5]], '#16181c');
      g.fillStyle = '#3a3e46'; for (let x = 6; x < x1 - 6; x += 7) g.fillRect(x, br - 2, 2, 7);
    }
    if (has('cubre')) { // protector de bajos de aluminio
      const bf = LMm.bf || sill, x0 = wx[1] + wr[1] * 0.9;
      panel([[x0, bf], [W - 6, bf - 1], [W - 10, bf + 5], [x0 + 2, bf + 5]], '#aab2bd');
    }
    if (has('faldillas')) for (let i = 0; i < 2; i++) { // faldillas de barro detrás de cada rueda
      const x = wx[i] - wr[i] * 1.08 - 6, y0 = wcy[i] - 2;
      panel([[x, y0], [x + 6, y0], [x + 6, gnd - 2], [x, gnd - 2]], i ? '#1b1e23' : '#d6312f');
      g.fillStyle = '#f4f4f4'; g.fillRect(x + 1.5, gnd - 10, 3, 3);
    }
    if (has('gancho')) { const bf = LMm.bf || sill; panel([[W - 14, bf - 8], [W - 4, bf - 8], [W - 4, bf - 3], [W - 14, bf - 3]], '#e63946'); }
  }
  // v0.36: neón de los bajos como en los juegos de arrancones: una mancha de luz plana y viva en el asfalto, de rueda a rueda,
  // con un halo suave alrededor, el hueco bajo el coche iluminado y algo de color en las gomas y los bajos (neonTint, tras las ruedas).
  const rgbaOf = (col, a) => {
    if (col[0] === '#') { const n = parseInt(col.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
    return col.replace('hsl(', 'hsla(').replace(')', `,${a})`);
  };
  const NEON_BUF = {};
  function neonBuf(cfg, t, w, h) { // capa de luz w×h: colores a lo largo del coche (arcoíris, ola) y bordes suaves
    w = Math.max(8, Math.ceil(w)); h = Math.max(4, Math.ceil(h));
    let cv = NEON_BUF[w + 'x' + h];
    if (!cv) { cv = NEON_BUF[w + 'x' + h] = document.createElement('canvas'); cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    const cg = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++) {
      const a = i / 8, kk = cfg.neonMode === 'ola' ? 0.25 + 0.75 * Math.max(0, Math.sin(t * 5 - a * 6)) : 1;
      cg.addColorStop(a, rgbaOf(neonCol(cfg, t, a), kk));
    }
    g.fillStyle = cg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; // bordes: se apaga hacia las puntas y hacia arriba y abajo
    const hx = g.createLinearGradient(0, 0, w, 0); hx.addColorStop(0, 'rgba(0,0,0,0)'); hx.addColorStop(0.16, 'rgba(0,0,0,1)'); hx.addColorStop(0.84, 'rgba(0,0,0,1)'); hx.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hx; g.fillRect(0, 0, w, h);
    const vy = g.createLinearGradient(0, 0, 0, h); vy.addColorStop(0, 'rgba(0,0,0,0)'); vy.addColorStop(0.42, 'rgba(0,0,0,1)'); vy.addColorStop(0.58, 'rgba(0,0,0,1)'); vy.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = vy; g.fillRect(0, 0, w, h);
    return cv;
  }
  function drawNeon(ctx, cfg, b, ox, y, L, P, lift) {
    const t = performance.now() / 1000, k = neonK(cfg, t);
    if (k <= 0.02 || typeof document === 'undefined') return;
    const x0 = ox + (b.wheels[0] - b.R * 0.35) * K * P, x1 = ox + (b.wheels[1] + b.R * 0.35) * K * P, cx = (x0 + x1) / 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
    const put = (w, h, dy, a) => { const bf = neonBuf(cfg, t, w / P, h / P); ctx.globalAlpha = a * k; ctx.drawImage(bf, cx - w / 2, y + dy - h / 2, w, h); };
    put(L * 1.25, 26 * P, 1 * P, 0.42);              // halo grande en el asfalto
    put((x1 - x0) * 1.12, 12 * P, 0.5 * P, 0.8);   // mancha fuerte bajo el coche
    put((x1 - x0) * 1.02, 5 * P, 0, 0.45);           // núcleo más vivo
    // el hueco entre los bajos y el suelo, iluminado
    const gh = (4 + lift / P * 0.8) * P, ug = ctx.createLinearGradient(0, y, 0, y - gh * 2.2);
    ug.addColorStop(0, rgbaOf(neonCol(cfg, t, 0.5), 0.55 * k)); ug.addColorStop(1, rgbaOf(neonCol(cfg, t, 0.5), 0));
    ctx.globalAlpha = 1; ctx.fillStyle = ug; ctx.fillRect(x0 + 2 * P, y - gh * 2.2, x1 - x0 - 4 * P, gh * 2.2);
    ctx.restore();
  }
  function neonTint(ctx, cfg, b, ox, y, P) { // reflejo del neón en las gomas y las llantas (más fuerte abajo, cerca del suelo)
    const t = performance.now() / 1000, k = neonK(cfg, t);
    if (k <= 0.02) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    b.wheels.forEach((w, i) => {
      const r = b.wr[i] * K * P, cx = ox + w * K * P, cy = y - r, col = neonCol(cfg, t, i ? 0.85 : 0.15);
      const g = ctx.createLinearGradient(0, y, 0, y - r * 1.1); g.addColorStop(0, rgbaOf(col, 0.38 * k)); g.addColorStop(1, rgbaOf(col, 0));
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore();
    });
    ctx.restore();
  }
  // Dibuja el coche: x = parachoques delantero, y = suelo, P = escala (1 en carrera), ang = giro de ruedas (rad)

  // v0.20: matrículas (diseño propio, no imitan las de ningún país). Estilo + texto de hasta 8 caracteres.
  const PLATE_STYLES = { normal: 'Clásica', negra: 'Negra', oro: 'Dorada', neon: 'Neón', carbono: 'Carbono' };
  const MAP_PLATE = { ciudad: ['#2a3c5a', '#bcd4ff'], puerto: ['#7a2d1e', '#ffd0a0'], desierto: ['#c98a3c', '#3a1d05'], montana: ['#e8f0fa', '#1d3a66'], pista: ['#0c1630', '#6dffa8'], costa: ['#ff8a5a', '#2a0f40'], autopista: ['#3a0f3e', '#ff7ad9'] };
  const plateText = t => String(t == null ? '' : t).toUpperCase().replace(/[^A-Z0-9ÑÁÉÍÓÚÜ ·-]/g, '').slice(0, 8) || 'RR·000';
  function drawPlate(ctx, x, y, w, style, text, t) { // x,y = esquina superior izquierda; alto = w * 0.27
    const h = w * 0.27, r = h * 0.18, T = plateText(text);
    let bg = '#f4f1e8', fg = '#141820', band = '#ff7a2f', bd = '#1a1d22', glow = null;
    const mp = style && style.startsWith('mapa_') && MAP_PLATE[style.slice(5)];
    if (style === 'negra') { bg = '#121418'; fg = '#f4f1e8'; band = '#3a3f48'; bd = '#8a919c'; }
    else if (style === 'oro') { const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.5, '#e2b341'); g.addColorStop(1, '#9a6a12'); bg = g; fg = '#2a1a02'; band = '#7a4f08'; bd = '#5a3a05'; }
    else if (style === 'neon') { bg = '#0a0716'; fg = '#ff5ad9'; band = '#28e0ff'; bd = '#28e0ff'; glow = '#ff5ad9'; }
    else if (style === 'carbono') { bg = '#1b1d21'; fg = '#e8ecf2'; band = '#c62f2f'; bd = '#55595f'; }
    else if (mp) { bg = mp[0]; fg = mp[1]; band = mp[1]; bd = mp[1]; }
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = bg; ctx.fill();
    ctx.save(); ctx.clip();
    if (style === 'carbono') { ctx.fillStyle = 'rgba(255,255,255,.07)'; const q = Math.max(2, h / 6); for (let i = 0; i < w / q; i++) for (let j = 0; j < h / q; j++) if ((i + j) % 2) ctx.fillRect(x + i * q, y + j * q, q, q); }
    ctx.fillStyle = band; ctx.fillRect(x, y, w * 0.11, h);
    if (mp) { ctx.fillStyle = bg; ctx.font = `900 ${h * 0.42}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('★', x + w * 0.055, y + h * 0.66); }
    else { ctx.fillStyle = style === 'normal' || !style ? '#ffffff' : bg === '#121418' ? '#f4f1e8' : '#ffffff'; ctx.font = `900 ${h * 0.3}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('RR', x + w * 0.055, y + h * 0.62); }
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, y, w, h * 0.12);
    ctx.restore();
    ctx.lineWidth = Math.max(1, h * 0.07); ctx.strokeStyle = bd; ctx.beginPath(); ctx.roundRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth, r); ctx.stroke();
    ctx.font = `800 ${h * 0.66}px "Saira Condensed", "Arial Narrow", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = h * (0.35 + 0.15 * Math.sin((t || 0) * 4)); }
    ctx.fillStyle = fg; ctx.fillText(T, x + w * 0.56, y + h * 0.56, w * 0.84);
    ctx.restore();
  }
  // v0.20: daños de chapa (rayones, abolladuras y masilla) pintados encima de la imagen del coche, solo donde hay carrocería
  const dmgLevel = d => !d || d < 0.08 ? 0 : d < 0.35 ? 1 : d < 0.7 ? 2 : 3;
  // v0.27: barro del camino de tierra (cfg.mud 0..1): salpicaduras marrones de abajo hacia arriba, más detrás de cada rueda
  function mudLayer(base, sp, id, lvl) {
    const key = 'mud' + lvl; if (base[key]) return base[key];
    const w = base.width, h = base.height, o = document.createElement('canvas'); o.width = w; o.height = h;
    const g = o.getContext('2d'); g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-atop';
    let seed = 7; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const k = lvl / 4, band = g.createLinearGradient(0, h * (0.95 - 0.45 * k), 0, h);
    band.addColorStop(0, 'rgba(92,62,34,0)'); band.addColorStop(1, `rgba(92,62,34,${0.35 + 0.45 * k})`); g.fillStyle = band; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60 * lvl; i++) {
      const x = R() * w, y = h * (1 - Math.pow(R(), 1.6) * (0.25 + 0.4 * k)), r = 0.6 + R() * (1.5 + lvl * 0.6);
      g.fillStyle = R() < 0.7 ? `rgba(84,56,30,${0.55 + R() * 0.4})` : `rgba(140,104,66,${0.5 + R() * 0.4})`;
      g.beginPath(); g.ellipse(x, y, r * 1.4, r, 0, 0, 7); g.fill();
    }
    base[key] = o; return o;
  }
  function dmgLayer(sp, id, lvl) {
    const key = 'dmg' + lvl; if (sp[key]) return sp[key];
    const src = sp.canvas, w = src.width, h = src.height, o = document.createElement('canvas'); o.width = w; o.height = h;
    const g = o.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop';
    let seed = 0; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const n = [0, 5, 11, 18][lvl];
    for (let i = 0; i < n; i++) { // abolladuras: sombra con brillo arriba
      const x = w * (0.06 + R() * 0.88), y = h * (0.42 + R() * 0.4), r = h * (0.05 + R() * 0.06) * (0.7 + lvl * 0.25);
      const d = g.createRadialGradient(x, y + r * 0.2, 0, x, y, r); d.addColorStop(0, 'rgba(0,0,0,.38)'); d.addColorStop(0.7, 'rgba(0,0,0,.12)'); d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x - r * 0.5, y - r * 0.75, r, Math.max(1, r * 0.12));
    }
    g.lineCap = 'round';
    for (let i = 0; i < n * 3; i++) { // rayones: metal al aire
      const x = w * (0.04 + R() * 0.92), y = h * (0.45 + R() * 0.38), L = h * (0.06 + R() * 0.22), a = (R() - 0.5) * 0.5;
      g.strokeStyle = `rgba(${200 + R() * 40 | 0},${205 + R() * 40 | 0},${210 + R() * 40 | 0},${0.45 + R() * 0.35})`; g.lineWidth = Math.max(1, h * 0.008);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
    }
    if (lvl >= 2) for (let i = 0; i < lvl * 2 - 1; i++) { // masilla gris y algo de óxido
      const x = w * (0.08 + R() * 0.84), y = h * (0.6 + R() * 0.22), rw = h * (0.04 + R() * 0.05), rh = rw * (0.45 + R() * 0.3);
      g.fillStyle = R() < 0.6 ? 'rgba(150,152,150,.85)' : 'rgba(132,74,38,.75)'; g.beginPath(); g.ellipse(x, y, rw, rh, R() - 0.5, 0, 7); g.fill();
    }
    if (lvl >= 3) { g.fillStyle = 'rgba(10,10,12,.5)'; for (let i = 0; i < 4; i++) { const x = w * (0.1 + R() * 0.8), y = h * (0.55 + R() * 0.25); g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * 0.08, y + h * 0.02); g.lineTo(x + h * 0.02, y + h * 0.07); g.fill(); } }
    return (sp[key] = o);
  }
  function draw(ctx, cfg, x, y, P, ang, opt) {
    opt = opt || {};
    const b = BODIES[cfg.body], sp = sprite(cfg);
    const L = b.L * K * P, ox = Math.round(x - L);
    const sc = b.img.s * P, bh = b.img.h * sc;
    const lift = Math.round((2 - (cfg.height | 0)) * 0.9 * P) + (opt.shake || 0);
    const oy = y - b.img.ground * sc - lift;
    const neon = cfg.neon && cfg.neon !== 'no';
    const sh = ctx.createRadialGradient(ox + L / 2, y, 2, ox + L / 2, y, L * 0.55);
    sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(ox + L / 2, y); ctx.scale(1, 0.09); ctx.translate(-(ox + L / 2), -y);
    ctx.fillStyle = sh; ctx.fillRect(ox - 10, y - L, L + 20, 2 * L); ctx.restore();
    if (neon) drawNeon(ctx, cfg, b, ox, y, L, P, lift); // v0.36: después de la sombra (antes la sombra lo apagaba)
    const LM = (root.LAMPMETA || {})[b.id] || {}, lf = LM.f, lr = LM.r;
    if (opt.beam) { // haz de luz que sale del faro de verdad (tools/faros.py) y se abre hacia el suelo
      const lc = LIGHT_COL[cfg.lights || 'blanco'], hx = lf ? ox + lf[0] * sc : ox + L, hy = lf ? oy + lf[1] * sc : y - b.img.r * 2.1 * sc - lift, D = 120 * P;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const bm = ctx.createLinearGradient(hx, 0, hx + D, 0); bm.addColorStop(0, lc + '50'); bm.addColorStop(0.5, lc + '1c'); bm.addColorStop(1, lc + '00');
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(hx, hy - 1.5 * P); ctx.lineTo(hx + D, hy - 9 * P); ctx.lineTo(hx + D, y + 2 * P); ctx.lineTo(hx, hy + 2 * P); ctx.closePath(); ctx.fill();
      const pool = ctx.createRadialGradient(hx + D * 0.55, y, 1, hx + D * 0.55, y, D * 0.5); pool.addColorStop(0, lc + '30'); pool.addColorStop(1, lc + '00'); // mancha en el asfalto
      ctx.save(); ctx.translate(hx + D * 0.55, y); ctx.scale(1, 0.12); ctx.translate(-(hx + D * 0.55), -y); ctx.fillStyle = pool; ctx.fillRect(hx, y - D, D * 1.2, D * 2); ctx.restore();
      ctx.restore();
    }
    const Rpx = b.R * K, wy = y - Rpx * P;
    const pitch = opt.pitch || 0, px0 = ox + b.wheels[0] * K * P, py0 = wy;
    // carrocería (gira un poco sobre la rueda trasera al acelerar)
    ctx.save();
    if (b.rake) { const fx = ox + b.img.fx * sc, fy = oy + b.img.fy * sc; ctx.translate(fx, fy); ctx.rotate(-b.rake); ctx.translate(-fx, -fy); }
    if (pitch) { ctx.translate(px0, py0); ctx.rotate(-pitch); ctx.translate(-px0, -py0); }
    if (sp) {
      const dev = Math.abs(ctx.getTransform().a) * sc; // px de pantalla por px de imagen
      ctx.imageSmoothingEnabled = dev < 1.15; ctx.imageSmoothingQuality = 'high';
      const M = AM(), tipIm = cfg.tip && cfg.tip !== 'no' && accImg('escape_' + cfg.tip);
      if (tipIm) { // salida de escape (detrás de la carrocería: solo asoma la boca)
        const T = M.escapes[cfg.tip], tx = ox - 6 * sc, ty = y - Rpx * 0.9 * P - lift;
        ctx.drawImage(tipIm, tx - T.ax * sc, ty - T.ay * sc, T.w * sc, T.h * sc);
      }
      const dl = dmgLevel(cfg.dmg);
      const bodyIm = dl ? dmgLayer(sp, b.id, dl) : sp.canvas, ml = cfg.mud > 0.05 ? Math.min(4, 1 + Math.floor(cfg.mud * 4)) : 0;
      ctx.drawImage(ml ? mudLayer(bodyIm, sp, b.id, ml) : bodyIm, ox, oy, sp.canvas.width * sc, bh);
      // v0.14: sin alerones (no encajaban con los dibujos de los coches); kit de carrocería encima
      if (cfg.kit && cfg.kit !== 'serie') { ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc); drawKit(ctx, cfg, b); ctx.restore(); }
      if (opt.beam && sp) { // destello en el faro y brillo rojo en el piloto
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const fl = (x, yy, r, col) => { const g = ctx.createRadialGradient(x, yy, 0, x, yy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, yy - r, r * 2, r * 2); };
        if (lf) fl(ox + lf[0] * sc, oy + lf[1] * sc, 7 * P, LIGHT_COL[cfg.lights || 'blanco'] + 'aa');
        if (lr) fl(ox + lr[0] * sc, oy + lr[1] * sc, (opt.brake ? 9 : 5) * P, opt.brake ? 'rgba(255,40,40,.9)' : 'rgba(255,40,40,.45)');
        ctx.restore();
      }
    } else { // aún cargando: silueta
      ctx.fillStyle = '#20262e'; G_rr(ctx, ox, y - L * 0.28, L, L * 0.24, 6 * P);
    }
    ctx.restore();
    // ruedas encima de los pasos de rueda (negros en la imagen)
    ctx.imageSmoothingEnabled = false;
    const stepOf = a => ((Math.round(a / (Math.PI * 2) * 16) % 16) + 16) % 16;
    ctx.imageSmoothingEnabled = true;
    // v0.33: cada rueda con su giro (la de atrás patina en la salida), desenfoque al girar rápido y goma de drag que se
    // aplasta al arrancar. opt.rearAng / opt.rspd (rad/s) para la trasera, opt.wspd para la delantera, opt.squash 0..1.
    b.wheels.forEach((w, i) => {
      const rear = i === 0, a = rear && opt.rearAng !== undefined ? opt.rearAng : ang, step = stepOf(a), wsp = Math.abs((rear ? opt.rspd : opt.wspd) || 0);
      const rp = Math.round(b.wr[i] * K * 2) / 2, ws = wheelSprite(cfg, rp, step), N = ws.logical;
      const cx = ox + w * K * P, sq = rear ? Math.max(0, Math.min(1, opt.squash || 0)) : 0;
      ctx.save();
      if (sq > 0.01) { ctx.translate(cx, y); ctx.scale(1 + 0.05 * sq, 1 - 0.1 * sq); ctx.translate(-cx, -y); }
      const dx = Math.round(ox + (w * K - N / 2) * P), dy = Math.round(y - rp * P - N / 2 * P);
      ctx.drawImage(ws, dx, dy, N * P, N * P);
      const spf = wsp * 16 / (120 * Math.PI); // fotogramas de giro que avanza en 1/60 s
      if (spf > 1.1) { // la llanta se ve borrosa: dos posiciones de antes encima, más transparentes
        const g0 = ctx.globalAlpha;
        for (const [k, al] of [[1, 0.42], [2, 0.26]]) { ctx.globalAlpha = g0 * al; ctx.drawImage(wheelSprite(cfg, rp, (step - k * Math.min(3, Math.round(spf / 2) || 1) + 32) % 16), dx, dy, N * P, N * P); }
        ctx.globalAlpha = g0;
        if (spf > 3.5) { const rimR = (rp - 3) * P; ctx.fillStyle = `rgba(150,156,166,${Math.min(0.28, (spf - 3.5) * 0.05)})`; ctx.beginPath(); ctx.arc(cx, y - rp * P, Math.max(1, rimR), 0, 7); ctx.fill(); }
      }
      ctx.restore();
      if (cfg.mud > 0.05) { // barro en la goma y en la llanta
        const cx = ox + w * K * P, cy = y - rp * P, rr = rp * P;
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.clip();
        ctx.fillStyle = `rgba(88,58,32,${Math.min(0.85, 0.25 + cfg.mud * 0.6)})`; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.arc(cx, cy, rr * (0.88 - cfg.mud * 0.18), 0, 7, true); ctx.fill();
        ctx.fillStyle = `rgba(98,66,36,${Math.min(0.6, cfg.mud * 0.55)})`; ctx.fillRect(cx - rr, cy + rr * (0.55 - cfg.mud * 0.5), rr * 2, rr);
        ctx.restore();
      }
    });
    if (neon) neonTint(ctx, cfg, b, ox, y, P);
    const outlet = exhaustAt(cfg, x, y, P);
    if (outlet.mount === 'capo') drawHoodPipe(ctx, outlet, P);
    const ex = outlet.x, ey = outlet.y;
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(outlet.angle); ctx.translate(-ex, -ey);
    const SC = root.Scenes;
    if (opt.nos && !b.stats.ev && !cfg.diesel && SC && SC.fx(ctx, 'nitro', (performance.now() / 45 | 0) % 4, ex + 3 * P, ey, (0.58 + Math.random() * 0.06) * P)) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; SC.fx(ctx, 'nitro', (performance.now() / 45 + 2 | 0) % 4, ex + 3 * P, ey, 0.6 * P, 0.45); // resplandor azul sobre el asfalto
      const g = ctx.createRadialGradient(ex - 18 * P, ey, 1, ex - 18 * P, ey, 34 * P); g.addColorStop(0, 'rgba(80,140,255,.35)'); g.addColorStop(1, 'rgba(80,140,255,0)');
      ctx.fillStyle = g; ctx.fillRect(ex - 54 * P, ey - 34 * P, 72 * P, 68 * P); ctx.restore();
    } else if (opt.nos && !b.stats.ev && !cfg.diesel) { // llama azul del nitro (dibujada, si la imagen no ha cargado)
      const l = (26 + Math.random() * 14) * P;
      const ng = ctx.createLinearGradient(ex, 0, ex - l, 0); ng.addColorStop(0, '#e8fbff'); ng.addColorStop(0.3, '#4fc8ff'); ng.addColorStop(1, 'rgba(60,120,255,0)');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(ex, ey - 3.5 * P); ctx.lineTo(ex - l, ey); ctx.lineTo(ex, ey + 3.5 * P); ctx.fill();
    }
    ctx.restore();
    if (opt.fire && !b.stats.ev && !cfg.diesel) drawBackfire(ctx, outlet.x, outlet.y, P, opt.fireF, opt.fireK, outlet.angle);
    return b;
  }
  // Boca del escape (para colocar humo y llamas en la carretera): x = parachoques delantero, y = suelo
  // Posición en pantalla de las ruedas (para los rodillos del banco)
  function wheelXs(cfg, x, P) { const b = BODIES[cfg.body], ox = Math.round(x - b.L * K * P); return { xs: b.wheels.map(w => ox + w * K * P), r: b.R * K * P }; }
  function exhaustAt(cfg, x, y, P) {
    const b = BODIES[cfg.body], lift = Math.round((2 - (cfg.height | 0)) * 0.9 * P), ox = Math.round(x - b.L * K * P);
    if (cfg.outlet === 'capo' && !b.stats.ev) {
      const hoodY = y - b.R * K * 2.25 * P - lift;
      return { x: ox + (b.wheels[1] - 3) * K * P, y: hoodY - 9 * P, baseY: hoodY, angle: Math.PI / 2 - 0.16, mount: 'capo', rear: ox };
    }
    const tip = cfg.tip && cfg.tip !== 'no' && accImg('escape_' + cfg.tip);
    return { x: tip ? ox - 6 * b.img.s * P - 2 * P : ox + 2 * P, y: y - (b.R || 3) * K * 0.9 * P - lift, angle: 0, mount: 'trasero', rear: ox };
  }
  function drawHoodPipe(ctx, e, P) {
    ctx.save();
    const g = ctx.createLinearGradient(e.x - 3 * P, 0, e.x + 3 * P, 0);
    g.addColorStop(0, '#29313c'); g.addColorStop(0.35, '#d6e7ed'); g.addColorStop(0.6, '#75899e'); g.addColorStop(1, '#242b35');
    ctx.fillStyle = '#151d27'; ctx.fillRect(e.x - 4 * P, e.baseY - P, 8 * P, 2 * P);
    ctx.fillStyle = g; ctx.fillRect(e.x - 2.6 * P, e.y, 5.2 * P, e.baseY - e.y);
    ctx.fillStyle = '#a4bfda'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 3 * P, 1.5 * P, -0.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#060b11'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 0.2 * P, 2.2 * P, P, -0.12, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Original layered blue jet and orange fireball. The envelope expands sharply,
  // breaks into tongues, then fades; it never becomes a permanent flame sticker.
  function drawBackfire(ctx, x, y, P, phase, strength, angle) {
    const f = Math.max(0, Math.min(1, phase === undefined ? 0.2 : phase));
    if (f >= 1) return;
    const k = Math.max(0.25, Math.min(1.7, strength || 1));
    const pulse = Math.sin(Math.PI * Math.pow(f, 0.55)), flicker = 0.92 + Math.sin(performance.now() * 0.08) * 0.08;
    const L = (13 + 19 * pulse) * P * k * flicker, w = (2 + 3 * pulse) * P * Math.sqrt(k);
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= Math.min(1, (1 - f) * 3);
    const halo = ctx.createRadialGradient(-L * 0.3, 0, 0, -L * 0.3, 0, L * 0.9);
    halo.addColorStop(0, 'rgba(58,145,255,.32)'); halo.addColorStop(0.5, 'rgba(255,123,30,.12)'); halo.addColorStop(1, 'rgba(255,90,10,0)');
    ctx.fillStyle = halo; ctx.fillRect(-L * 1.2, -L, L * 1.7, L * 2);
    const tongue = (len, width, color, shift) => {
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-2 * P, -width);
      ctx.bezierCurveTo(-len * 0.35, -width * 1.5 + shift, -len * 0.7, -width * 0.8, -len, shift);
      ctx.bezierCurveTo(-len * 0.65, width * 0.6, -len * 0.3, width * 1.3, 0, width); ctx.closePath(); ctx.fill();
    };
    const orange = ctx.createLinearGradient(0, 0, -L, 0); orange.addColorStop(0, 'rgba(71,112,255,.15)'); orange.addColorStop(0.4, '#ffb64a'); orange.addColorStop(1, 'rgba(255,74,14,.2)');
    tongue(L, w, orange, Math.sin(f * 25) * w * 0.45);
    tongue(L * 0.68, w * 0.65, '#258eff', -w * 0.22);
    tongue(L * 0.48, w * 0.43, '#6eeaff', w * 0.1);
    tongue(L * 0.2, w * 0.25, '#f2fcff', 0);
    if (f > 0.1 && f < 0.7) { ctx.fillStyle = '#ffbf63'; for (let i = 0; i < 4; i++) ctx.fillRect(-L * (0.65 + i * 0.14), Math.sin(i * 4 + f * 30) * w, P, P * 0.7); }
    ctx.restore();
  }
  function smokeStrength(cfg, up, throttle, boost) {
    if (!throttle || BODIES[cfg.body].stats.ev) return 0;
    const diesel = (up || {}).engine === 'diesel' || cfg.diesel;
    const tune = (up || {}).tune || {}, prepared = diesel ? 3.8 : Math.min(0.5, ((up || {}).turbo || 0) * 0.08 + ((up || {}).motor || 0) * 0.05 + (tune.antilag || 0) * 0.08);
    // Even before boost builds, a prepared diesel produces a large launch cloud.
    const load = diesel ? 0.75 + Math.min(1.8, boost || 0) * 0.65 : 0.3 + Math.min(1.3, boost || 0) * 0.7;
    return prepared * load * (cfg.smoke === 'limpio' ? 0.25 : cfg.smoke === 'denso' ? 1.4 : 1);
  }
  const exhaustClouds = new WeakMap(), smokeSprites = [];
  function smokeSprite(heavy) {
    const index = heavy ? 1 : 0;
    if (smokeSprites[index]) return smokeSprites[index];
    const cv = document.createElement('canvas'); cv.width = cv.height = 96;
    const c = cv.getContext('2d');
    const puff = (x, y, radius, rgb, opacity) => {
      const g = c.createRadialGradient(x, y, radius * 0.12, x, y, radius);
      g.addColorStop(0, `rgba(${rgb},${opacity})`); g.addColorStop(0.5, `rgba(${rgb},${opacity * 0.85})`);
      g.addColorStop(0.82, `rgba(${rgb},${opacity * 0.25})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };
    // Soft charcoal lobes keep the black cloud visible on both bright and dark maps.
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4; puff(48 + Math.cos(a) * 18, 48 + Math.sin(a) * 13, 26, heavy ? '48,51,55' : '67,71,77', 0.85);
    }
    puff(48, 48, 33, heavy ? '8,9,12' : '25,28,33', 1);
    smokeSprites[index] = cv; return cv;
  }
  const smokeTint = {};
  function tintedSprite(sp, col) { // v0.29: humo de color (TIENDA ♦)
    const k = col + (sp === smokeSprites[1] ? 'h' : 'l'); if (smokeTint[k]) return smokeTint[k];
    const cv = document.createElement('canvas'); cv.width = sp.width; cv.height = sp.height; const g = cv.getContext('2d');
    g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.8; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height);
    return (smokeTint[k] = cv);
  }
  // v0.33: humo con física de partículas. Cada bocanada sale de la boca del escape y se queda en el aire (no va pegada al
  // coche): el chorro la empuja hacia atrás, el aire la frena, sube porque está caliente, se expande y se diluye poco a poco.
  // La emisión crece de forma gradual al pisar (no aparece toda la nube de golpe) y al soltar deja de salir, pero lo que ya
  // está en el aire sigue su vida hasta disiparse. ppm = píxeles por metro de la carretera (para que se quede atrás a la
  // velocidad del coche); el tamaño va con P (escala del coche).
  const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function drawExhaustSmoke(ctx, x, y, P, clock, speed, density, angle, sourceKey, tint, ppm) {
    const steam = angle > 1.9; // v0.33: vapor del motor averiado (sube despacio, blanco y se deshace rápido)
    if (tint && density > 0.01 && !steam) density = Math.max(density, 1.05);
    const now = performance.now() / 1000, key = sourceKey || 'exhaust';
    let sources = exhaustClouds.get(ctx);
    if (!sources) { sources = new Map(); exhaustClouds.set(ctx, sources); }
    let st = sources.get(key);
    if (!st || now - st.at > 0.5) st = { at: now - 1 / 60, level: 0, heavy: density > 1, parts: [], acc: 0 };
    const dt = Math.max(0, Math.min(0.05, now - st.at)); st.at = now; sources.set(key, st);
    const want = Math.max(0, density || 0);
    st.level += (want - st.level) * (1 - Math.exp(-dt * (want > st.level ? 1.7 : 7))); // sube en ~0,6 s, se corta rápido
    if (want > 0.01) st.heavy = want > 1;
    const heavy = st.heavy, v = Math.max(0, speed || 0), hood = angle > 0.5, mpx = ppm || P * 32, spx = P * 32, R = Math.random;
    if (st.level > 0.02) {
      st.acc += dt * Math.min(5, st.level) * (steam ? 26 : heavy ? 24 : 13);
      while (st.acc >= 1) {
        st.acc -= 1; if (st.parts.length >= (heavy ? 170 : 70) * (root.DEVICE && root.DEVICE.low ? 0.55 : 1)) continue; // v0.35: menos humo en móviles viejos
        const push = 0.6 + Math.min(1.5, st.level) * 0.35;
        if (steam) { st.parts.push({ x: (R() - 0.5) * 0.5 * spx, y: 0, age: 0, seed: R() * 6.28, k: Math.min(1, st.level) * (0.7 + R() * 0.4), g: 0.8 + R() * 0.5, sx: (R() - 0.5) * 0.9,
          u: v * 0.5, j: 0, w: -(0.5 + R() * 0.7), life: 1.3 + R() * 0.8, r0: 0.07 + R() * 0.05, steam: 1 }); continue; }
        st.parts.push({ x: (R() - 0.5) * 0.3 * spx, y: (R() - 0.5) * 0.16 * spx, age: 0, seed: R() * 6.28, k: Math.min(1.25, st.level) * (0.75 + R() * 0.4), g: 0.75 + R() * 0.55, sx: (R() - 0.5) * 1.6,
          u: v * (0.45 + R() * 0.25),                                               // aire arrastrado detrás del coche (m/s, + = hacia delante)
          j: (hood ? 0.5 : 3 + R() * 9) * push,                                     // chorro del escape hacia atrás: se frena en 1-2 m
          w: hood ? -(4 + R() * 3) * push : -(0.2 + R() * 0.6),                     // m/s en vertical (− = hacia arriba)
          life: (heavy ? 3.4 : 1.9) * (0.75 + R() * 0.5), r0: (heavy ? 0.24 : 0.1) * (0.8 + R() * 0.4) });
      }
    } else st.acc = 0;
    const drag = Math.exp(-dt / (heavy ? 1 : 0.7)), jet = Math.exp(-dt / 0.22), lift = heavy ? 1.5 : 0.8;
    for (const p of st.parts) {
      p.age += dt; p.u *= drag; p.j *= jet; p.w = p.w * drag - lift * dt;         // el aire frena; el calor la hace subir
      p.sx *= drag; p.x += (p.u - p.j + p.sx - v) * dt * mpx;                    // el coche sigue y la nube se queda atrás
      p.y += p.w * dt * mpx + Math.sin(p.seed + p.age * 2.1) * 0.22 * P;          // remolinos
    }
    st.parts = st.parts.filter(p => p.age < p.life && p.x > -2400);
    if (!st.parts.length) return;
    const sprite = steam ? tintedSprite(smokeSprite(false), '#f4f8fb') : tint ? tintedSprite(smokeSprite(heavy), tint) : smokeSprite(heavy), base = ctx.globalAlpha;
    ctx.save();
    for (const p of st.parts) { // de la más vieja a la más nueva (la recién salida, delante)
      const k = p.age / p.life, r = p.r0 + (heavy ? 0.85 : 0.3) * p.g * Math.sqrt(p.age);
      const a = (steam ? 0.8 : heavy ? 0.55 : 0.5) * p.k * smoothstep(0, 0.14, p.age) * Math.pow(1 - k, 1.35) * Math.pow(p.r0 / r, 0.35);
      if (a < 0.008) continue;
      const wpx = r * 2.6 * spx, hpx = r * 2 * spx;
      ctx.globalAlpha = base * Math.min(0.95, a);
      ctx.drawImage(sprite, x + p.x - wpx / 2, y + p.y - hpx / 2, wpx, hpx);
    }
    ctx.restore();
  }
  // v0.33: motor averiado (up.mec ≥ 0,6): vapor saliendo por las juntas del capó
  function drawSteam(ctx, cfg, x, y, P, speed, mec, key, ppm) {
    const b = BODIES[cfg.body]; if (!b) return;
    const ox = Math.round(x - b.L * K * P), hoodY = y - (y - roofAt(cfg, y, P)) * 0.66;
    const on = (mec || 0) >= 0.6 ? 0.35 + 0.9 * Math.min(1, ((mec || 0) - 0.6) / 0.35) : 0;
    drawExhaustSmoke(ctx, ox + (b.wheels[1] - 4) * K * P, hoodY, P, 0, speed, on, 2, key || 'steam', null, ppm);
  }
  // v0.17: altura del techo (para la sirena de la policía, etc.)
  function roofAt(cfg, y, P) { const b = BODIES[cfg.body]; sprite(cfg); return b.img ? y - b.img.ground * b.img.s * P * 0.97 : y - (b.R || 3) * K * P * 4; }
  function G_rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

  root.Cars = { PLATE_STYLES, MAP_PLATE, drawPlate, plateText, dmgLevel, OUTLETS, SMOKE, drawBackfire, smokeStrength, drawExhaustSmoke, drawSteam, FINISH_GEMS, KITS, KIT_COLORS, NEON_COL, NEON_MODES, NEON_GEMS, TIPS, DECALS, BRANDS, BODIES, PAINTS, FINISHES, WHEELS, WHEEL_PRICE, wheelSprite, RIM_COLORS, SIZES, STICKERS, STICKER_COLORS, HEIGHTS, LIGHTS, NEONS,
    UPGRADES, ENGINES, EXHAUSTS, PARTS, partOf, capOf, defaultTune, tuneOf, maxRpm, dynoCurve, CALIPERS, TIRES, sndOf, voiceOf, upPrice, defaultCfg, randomCfg, spec, power, estimate, fullName, logo, draw, exhaustAt, wheelXs, roofAt, K, loadImages, ready, progress: () => total ? loaded / total : 1, clear: () => cache.clear() };
})(typeof window !== "undefined" ? window : globalThis);
