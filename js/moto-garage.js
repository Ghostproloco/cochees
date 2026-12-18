// Garaje personal y tres retos permanentes. Premios cosméticos, sin modificar saldo ni motos.
(function (root) {
  'use strict';
  const G = root.G;
  const LANG = () => (root.ZA && root.ZA.lang || 'es').split('-')[0];
  const words = {
    title: ['MI GARAJE', 'MY GARAGE', 'MEINE GARAGE', 'MINHA GARAGEM', 'MON GARAGE', 'IL MIO GARAGE'],
    base: ['Cochera', 'Garage', 'Garage', 'Garagem', 'Garage', 'Garage'],
    plaza: ['Plaza al atardecer', 'Sunset square', 'Platz am Abend', 'Praça ao pôr do sol', 'Place au couchant', 'Piazza al tramonto'],
    taller: ['Taller de campeón', 'Champion workshop', 'Champion-Werkstatt', 'Oficina de campeão', 'Atelier du champion', 'Officina del campione'],
    neon: ['Luz bajo la moto', 'Bike underglow', 'Unterbodenlicht', 'Luz sob a moto', 'Éclairage sous la moto', 'Luce sotto la moto'],
    scrape: ['Roza matrícula 5 m y recupérala', 'Scrape 5 m and recover', '5 m schleifen und abfangen', 'Raspe 5 m e recupere', 'Frotte sur 5 m et redresse', 'Striscia 5 m e recupera'],
    wheelie: ['Caballito de 30 m con bajada limpia', '30 m wheelie with a clean landing', '30 m Wheelie, sanft landen', 'Grau de 30 m com descida suave', 'Wheeling de 30 m, réception douce', 'Impennata di 30 m, atterraggio dolce'],
    wins: ['Gana 3 arrancones o carreras 4 contra 4', 'Win 3 drag or 4v4 races', '3 Drag- oder 4v4-Rennen gewinnen', 'Vença 3 arrancadas ou corridas 4x4', 'Gagne 3 courses de drag ou de 4 contre 4', 'Vinci 3 gare drag o 4 contro 4'],
    claim: ['RECOGER', 'CLAIM', 'ABHOLEN', 'RESGATAR', 'RÉCUPÉRER', 'RISCATTA'],
    play: ['JUGAR', 'PLAY', 'SPIELEN', 'JOGAR', 'JOUER', 'GIOCA'],
    done: ['CONSEGUIDO', 'UNLOCKED', 'FREIGESCHALTET', 'DESBLOQUEADO', 'DÉBLOQUÉ', 'SBLOCCATO'],
    locked: ['Completa el reto', 'Complete the challenge', 'Aufgabe abschließen', 'Conclua o desafio', 'Termine le défi', 'Completa la sfida'],
    rewards: ['RETOS DEL GARAJE', 'GARAGE CHALLENGES', 'GARAGEN-AUFGABEN', 'DESAFIOS DA GARAGEM', 'DÉFIS DU GARAGE', 'SFIDE DEL GARAGE'],
    risk: ['CORRIGE CON FRENO', 'CORRECT WITH BRAKE', 'MIT BREMSE ABFANGEN', 'CORRIJA COM FREIO', 'CORRIGE AVEC LE FREIN', 'CORREGGI COL FRENO'],
    touch: ['MATRÍCULA · EQUILIBRIO', 'PLATE · BALANCE', 'KENNZEICHEN · BALANCE', 'PLACA · EQUILÍBRIO', 'PLAQUE · ÉQUILIBRE', 'TARGA · EQUILIBRIO'],
    safe: ['Suelta GAS y toca FRENAR para recuperarla', 'Release GAS and tap BRAKE to recover', 'GAS loslassen, zum Abfangen BREMSEN', 'Solte GAS e toque em FREAR para recuperar', 'Relâche GAZ et touche FREIN pour redresser', 'Rilascia GAS e tocca FRENO per recuperare'],
    cosmetic: ['Premios de estilo · no cambian la potencia', 'Style rewards · no power changes', 'Stil-Belohnungen · keine Mehrleistung', 'Prêmios visuais · sem alterar potência', 'Récompenses visuelles · puissance inchangée', 'Premi estetici · potenza invariata'],
    reward: ['Premio: ', 'Reward: ', 'Belohnung: ', 'Prêmio: ', 'Récompense : ', 'Premio: '],
    on: ['ENCENDIDA', 'ON', 'AN', 'LIGADA', 'ACTIF', 'ACCESA'],
    off: ['APAGADA', 'OFF', 'AUS', 'DESLIGADA', 'INACTIF', 'SPENTA']
  };
  const tx = k => words[k][({ es: 0, en: 1, de: 2, pt: 3, fr: 4, it: 5 })[LANG()] ?? 1];
  const defs = [{ id: 'scrape', n: 5, reward: 'plaza' }, { id: 'wheelie', n: 30, reward: 'neon' }, { id: 'wins', n: 3, reward: 'taller' }];
  function state() {
    const d = root.Motos.data();
    let s = d.garage;
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = d.garage = {};
    if (!s.progress || typeof s.progress !== 'object' || Array.isArray(s.progress)) s.progress = {};
    if (!s.got || typeof s.got !== 'object' || Array.isArray(s.got)) s.got = {};
    for (const q of defs) {
      const p = Number(s.progress[q.id]); s.progress[q.id] = Number.isFinite(p) ? Math.max(0, Math.min(q.n, p)) : 0;
      s.got[q.id] = s.got[q.id] === 1 && s.progress[q.id] >= q.n ? 1 : 0;
    }
    if (!['base', 'plaza', 'taller'].includes(s.theme) || s.theme === 'plaza' && !s.got.scrape || s.theme === 'taller' && !s.got.wins) s.theme = 'base';
    s.neon = !!s.neon && !!s.got.wheelie;
    return s;
  }
  function event(id, n) {
    if (!G.save || !Number.isFinite(n) || n <= 0) return;
    const q = defs.find(q => q.id === id); if (!q) return;
    const s = state(), old = s.progress[id];
    if (s.got[id]) return;
    s.progress[id] = Math.min(q.n, id === 'wins' ? old + n : Math.max(old, n));
    if (old < q.n && s.progress[id] >= q.n) G.toast(tx('done') + ' · ' + tx(q.reward), '#77e5ff');
    if (old !== s.progress[id]) Save.write();
  }
  function claim(id) {
    const s = state(), q = defs.find(q => q.id === id);
    if (!q || s.got[id] || s.progress[id] < q.n) return false;
    s.got[id] = 1;
    if (q.reward === 'neon') s.neon = true; else s.theme = q.reward;
    Save.write(); Snd.click(); return true;
  }
  function select(theme) {
    const s = state();
    if (theme === 'base' || theme === 'plaza' && s.got.scrape || theme === 'taller' && s.got.wins) { s.theme = theme; Save.write(); Snd.click(); return true; }
    return false;
  }
  function open() { G.mode = 'motoGarage'; Snd.click(); }
  function play(id) { if (id === 'wins') G.mode = 'motoArr'; else root.Motos.start('cab', { v: 'libre' }); Snd.click(); }
  function background(c) {
    const s = state(), plaza = s.theme === 'plaza', workshop = s.theme === 'taller';
    const sky = c.createLinearGradient(0, 40, 0, 270);
    sky.addColorStop(0, plaza ? '#462d61' : workshop ? '#15323f' : '#152332');
    sky.addColorStop(1, plaza ? '#df916d' : workshop ? '#284a53' : '#314252');
    c.fillStyle = sky; c.fillRect(0, 40, 405, 250);
    if (plaza) {
      c.fillStyle = '#ffc17a'; c.beginPath(); c.arc(278, 158, 33, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 7; i++) { const h = 35 + (i * 37 % 47); c.fillStyle = i % 2 ? '#373648' : '#443d50'; c.fillRect(i * 63 - 8, 217 - h, 56, h); c.fillStyle = '#e9b074'; for (let j = 0; j < 3; j++) c.fillRect(i * 63 + j * 15, 225 - h, 6, 9); }
    } else if (workshop && Scenes.img('taller3d')) {
      const im = Scenes.img('taller3d'); c.save(); c.beginPath(); c.rect(0, 40, 405, 252); c.clip(); c.drawImage(im, 0, 40, 405, 252); c.fillStyle = 'rgba(7,24,33,.3)'; c.fillRect(0, 40, 405, 252); c.restore();
    } else {
      c.strokeStyle = workshop ? '#446775' : '#435160'; c.lineWidth = 1;
      for (let y = 55; y < 219; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(405, y); c.stroke(); }
      for (let x = 25; x < 405; x += 50) c.fillRect(x, 100, 2, 1);
      c.fillStyle = '#0b1521'; c.fillRect(28, 166, 100, 48); c.fillRect(302, 154, 76, 60);
      c.fillStyle = workshop ? '#f5bc50' : '#78adca'; c.fillRect(28, 163, 100, 4); c.fillRect(302, 151, 76, 4);
      c.strokeStyle = '#b4c6ce'; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(312 + i * 13, 167); c.lineTo(312 + i * 13, 192 - i % 2 * 8); c.stroke(); }
    }
    c.fillStyle = plaza ? '#594f5a' : '#1c2732'; c.fillRect(0, 216, 405, 76);
    c.strokeStyle = 'rgba(230,235,255,.1)'; c.beginPath(); c.moveTo(0, 246); c.lineTo(405, 246); c.stroke();
    // Vitrina con los trofeos ganados, a la izquierda de la moto.
    defs.forEach((q, i) => { if (!s.got[q.id]) return; const x = 42 + i * 27; c.fillStyle = '#ffd36b'; c.fillRect(x, 182, 13, 12); c.fillRect(x + 5, 194, 3, 6); c.fillRect(x + 1, 200, 11, 3); });
    if (s.neon) { c.save(); c.translate(204, 244); c.scale(1, .16); const g = c.createRadialGradient(0, 0, 2, 0, 0, 120); g.addColorStop(0, 'rgba(59,221,255,.7)'); g.addColorStop(1, 'rgba(59,221,255,0)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240); c.restore(); }
  }
  function homeCard() {
    const s = state(), q = defs.find(q => !s.got[q.id] && s.progress[q.id] >= q.n) || defs.find(q => !s.got[q.id]);
    G.button(14, 140, 143, 28, tx('title') + '  ›', q && s.progress[q.id] >= q.n ? 'green' : 'ghost', open, 11);
    G.textFit(q ? Math.floor(s.progress[q.id]) + '/' + q.n + ' · ' + tx(q.reward) : tx('done') + ' · 3/3', 22, 184, 9.5, 125, '#b8c5d4', 'left', 700);
  }
  function risk(c, b) {
    if (!b.plate || b.crash || b.air) return;
    const n = Math.min(1, b.plateLoad || 0), col = n > .65 ? '#ff6575' : '#ffc45f';
    c.fillStyle = 'rgba(5,11,20,.88)'; c.fillRect(216, 220, 208, 33);
    G.textFit(tx(n > .65 ? 'risk' : 'touch'), 320, 233, 10, 194, col, 'center', 900);
    c.fillStyle = '#283647'; c.fillRect(226, 241, 188, 5); c.fillStyle = col; c.fillRect(226, 241, 188 * n, 5);
  }
  G.screens.motoGarage = () => {
    const s = state(); root.Motos.stage(G.ctx, 194, 252, .34);
    G.header(tx('title'), () => { G.mode = 'home'; Snd.click(); });
    G.panel(330, 48, 300, 302, .96);
    G.textFit(tx('rewards'), 344, 68, 13, 272, '#77e5ff', 'left', 900);
    defs.forEach((q, i) => {
      const y = 79 + i * 78, done = s.progress[q.id] >= q.n, got = s.got[q.id];
      G.textFit(tx(q.id), 344, y + 14, 11.5, 270, '#ffffff', 'left', 800);
      G.textFit(tx('reward') + tx(q.reward), 344, y + 30, 10, 270, '#ffd36b', 'left', 700);
      const c = G.ctx; c.fillStyle = '#233443'; c.fillRect(344, y + 42, 149, 5); c.fillStyle = done ? '#65eeac' : '#52bcff'; c.fillRect(344, y + 42, 149 * s.progress[q.id] / q.n, 5);
      G.text(Math.floor(s.progress[q.id]) + '/' + q.n + (q.id === 'wins' ? '' : ' m'), 344, y + 62, 10, '#b8c5d4', 'left', 700);
      G.button(506, y + 36, 110, 28, tx(got ? 'done' : done ? 'claim' : 'play'), got ? 'off' : done ? 'green' : 'primary', () => { if (!got) { if (done) claim(q.id); else play(q.id); } }, 10);
    });
    G.textFit(tx('cosmetic'), 344, 335, 9, 270, '#afbdcc', 'left', 700);
    ['base', 'plaza', 'taller'].forEach((theme, i) => {
      const ok = theme === 'base' || theme === 'plaza' && s.got.scrape || theme === 'taller' && s.got.wins;
      G.button(14 + i * 103, 278, 98, 31, (ok ? s.theme === theme ? '✓ ' : '' : '🔒 ') + tx(theme), ok ? s.theme === theme ? 'green' : 'ghost' : 'off', () => { if (ok) select(theme); }, 10);
    });
    G.button(14, 318, 304, 28, (s.got.wheelie ? '' : '🔒 ') + tx('neon') + ' · ' + tx(s.neon ? 'on' : 'off'), s.got.wheelie ? 'ghost' : 'off', () => { if (s.got.wheelie) { s.neon = !s.neon; Save.write(); Snd.click(); } }, 11);
    G.textFit(tx('safe'), 20, 92, 10, 290, '#e1c8b3', 'left', 700);
  };
  G.MotoGarage = { state, event, claim, select, open, background, homeCard, risk, tx };
})(window);
