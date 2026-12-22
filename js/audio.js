// Sonido sintetizado con WebAudio (sin archivos). Cada tipo de motor tiene su timbre.
// iOS exige un toque antes de sonar: Snd.init() en el primer toque.
(function (root) {
  'use strict';
  // pulses: explosiones por vuelta · sub: graves · rasp: armónicos agudos · burble: petardeo irregular (V8 / bóxer)
  // dist: saturación · cut: brillo del filtro · q: resonancia
  const PROFILES = {
    diesel: { pulses: 2, sub: 0.85, rasp: 0.55, burble: 0.55, dist: 24, cut: 0.65, q: 4, pops: 0 },
    i4:     { pulses: 2, sub: 0.25, rasp: 0.45, burble: 0.05, dist: 18, cut: 1.0, q: 3, pops: 0.4 },
    i4hi:   { pulses: 2, sub: 0.15, rasp: 0.6, burble: 0.0, dist: 12, cut: 1.25, q: 5, pops: 0.2 },
    i5:     { pulses: 2.5, sub: 0.3, rasp: 0.4, burble: 0.15, dist: 20, cut: 0.95, q: 4, pops: 0.6 },
    i6:     { pulses: 3, sub: 0.2, rasp: 0.35, burble: 0.0, dist: 8, cut: 1.1, q: 6, pops: 0.3 },
    v6:     { pulses: 3, sub: 0.35, rasp: 0.3, burble: 0.12, dist: 14, cut: 0.95, q: 4, pops: 0.3 },
    v8:     { pulses: 4, sub: 0.75, rasp: 0.18, burble: 0.5, dist: 30, cut: 0.62, q: 3, pops: 0.8 },
    v8sc:   { pulses: 4, sub: 0.8, rasp: 0.2, burble: 0.45, dist: 32, cut: 0.66, q: 3, pops: 0.7, whine: 1 },
    flat4:  { pulses: 2, sub: 0.6, rasp: 0.25, burble: 0.45, dist: 22, cut: 0.8, q: 3, pops: 0.6 },
    flat6:  { pulses: 3, sub: 0.3, rasp: 0.55, burble: 0.1, dist: 16, cut: 1.15, q: 6, pops: 0.4 },
    rotary: { pulses: 3, sub: 0.1, rasp: 0.75, burble: 0.2, dist: 35, cut: 1.35, q: 2, pops: 0.9 },
    v10:    { pulses: 5, sub: 0.2, rasp: 0.4, burble: 0.0, dist: 10, cut: 1.3, q: 7, pops: 0.3 },
    v12:    { pulses: 6, sub: 0.15, rasp: 0.45, burble: 0.0, dist: 6, cut: 1.45, q: 8, pops: 0.2 },
    w16:    { pulses: 8, sub: 0.55, rasp: 0.3, burble: 0.04, dist: 12, cut: 0.95, q: 5, pops: 0.15 },
    ev:     { pulses: 9, sub: 0, rasp: 0.3, burble: 0, dist: 1, cut: 2.4, q: 2, pops: 0, ev: 1 }, // eléctrico: silbido que sube
  };
  // v0.51: tono de las grabaciones. Medido (autocorrelación, tools: notas v0.51): en casi todos los motores el bucle «lo» y el «hi»
  // tienen la MISMA nota; antes se tocaban como si fueran de 2.700 y 6.600 rpm y, a medio régimen, sonaban dos motores a una octava.
  // Valor = nota del «hi» / nota del «lo»; las dos capas se afinan juntas y suben con las vueltas.
  const REC_RATIO = { i4: 1, i4hi: 1.5, i5: 1.07, i6: 1.02, v6: 1.6, v8: 1.03, v8sc: 1, flat4: 1, flat6: 0.95, rotary: 0.99, v10: 1.02, v12: 0.95, w16: 1.3, ev: 1.03 };
  // vueltas a las que el bucle suena a su velocidad normal: los V8 más graves, los que gritan (rotativo, V10, bóxer 6) más agudos
  const REC_RPM = { v8: 5200, v8sc: 5200, w16: 5000, i4hi: 4200, rotary: 4200, v10: 4200, flat6: 4300 };
  function curve(k) { const n = 513, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / (n - 1) - 1; // simétrica: 0 → 0 (sin desplazamiento de continua)
 c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }

  class Voice {
    constructor(ctx, out, prof, turbo, ch, noise) {
      this.c = ctx; this.p = PROFILES[prof] || PROFILES.i4; this.turbo = turbo;
      const c = ctx, P = this.p;
      // v0.33: carácter propio del coche (Cars.voiceOf): tono, graves, aspereza, levas, admisión, turbo y averías
      const C = this.ch = Object.assign({ pitch: 1, tone: 1, vol: 1, bass: 0, raw: 0, lope: 0, intake: 0, whistle: 1, miss: 0 }, ch || {});
      this.bus = c.createGain(); this.bus.gain.value = 1; this.out = this.bus; this.tOut = out;
      // v0.51: posición (el rival suena a un lado y más apagado si va lejos)
      this.far = c.createBiquadFilter(); this.far.type = 'lowpass'; this.far.frequency.value = 20000; this.bus.connect(this.far);
      if (c.createStereoPanner) { this.pan = c.createStereoPanner(); this.far.connect(this.pan); this.pan.connect(out); } else this.far.connect(out);
      this.lt = c.currentTime; this.ph = 0; this.phK = 1; this.dip = 0;
      this.main = c.createOscillator(); this.main.type = 'sawtooth';
      this.subO = c.createOscillator(); this.subO.type = 'square';
      this.hi = c.createOscillator(); this.hi.type = 'sawtooth';
      if (P.ev) { this.main.type = 'sine'; this.hi.type = 'triangle'; }
      const gm = c.createGain(), gs = c.createGain(), gh = c.createGain();
      gm.gain.value = 0.55; gs.gain.value = P.sub * 0.6; gh.gain.value = P.rasp * 0.25;
      this.main.connect(gm); this.subO.connect(gs); this.hi.connect(gh);
      // petardeo: modulación de amplitud irregular
      this.am = c.createGain(); this.am.gain.value = 1 - P.burble * 0.5;
      this.lfo = c.createOscillator(); this.lfo.type = 'square';
      const lg = c.createGain(); lg.gain.value = P.burble * 0.5; this.lfo.connect(lg); lg.connect(this.am.gain);
      for (const g of [gm, gs, gh]) g.connect(this.am);
      this.sh = c.createWaveShaper(); this.sh.curve = curve(P.dist * (1 + C.raw * 1.5)); this.sh.oversample = '2x';
      this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = P.q;
      this.hp = c.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 35;
      this.vol = c.createGain(); this.vol.gain.value = 0;
      this.am.connect(this.sh); this.sh.connect(this.lp); this.lp.connect(this.hp); this.hp.connect(this.vol); this.vol.connect(this.bus);
      // turbo / compresor
      this.tw = c.createOscillator(); this.tw.type = P.whine ? 'sawtooth' : 'sine';
      this.tg = c.createGain(); this.tg.gain.value = 0;
      const tf = c.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 3000; tf.Q.value = 1;
      this.tw.connect(tf); tf.connect(this.tg); this.tg.connect(out); this.tf = tf;
      // admisión: el aire entrando (ruido filtrado que sube con las vueltas y el acelerador)
      if (noise && C.intake > 0) {
        this.ins = c.createBufferSource(); this.ins.buffer = noise; this.ins.loop = true;
        this.ibp = c.createBiquadFilter(); this.ibp.type = 'bandpass'; this.ibp.Q.value = 0.9; this.ibp.frequency.value = 500;
        this.ig = c.createGain(); this.ig.gain.value = 0; this.ins.connect(this.ibp); this.ibp.connect(this.ig); this.ig.connect(this.bus); this.ins.start();
      }
      for (const o of [this.main, this.subO, this.hi, this.lfo, this.tw]) o.start();
      this.prof = prof; this.rec = null; this.synthK = 1;
    }
    // Capa grabada (ElevenLabs): dos bucles, vueltas bajas y altas, que se funden según las rpm
    recStart(E) {
      const c = this.c, mk = buf => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.recOut); s.start(c.currentTime, Math.random() * buf.duration); return { s, g }; };
      this.recOut = c.createGain(); this.recOut.gain.value = 0;
      // la grabación pasa por la «cadena» del coche: saturación (motor apretado), graves (escape) y brillo
      const C = this.ch, lo = c.createBiquadFilter(), hi = c.createBiquadFilter();
      lo.type = 'lowshelf'; lo.frequency.value = 140; lo.gain.value = Math.max(-3, Math.min(9, C.bass));
      hi.type = 'highshelf'; hi.frequency.value = 2800; hi.gain.value = Math.max(-8, Math.min(6, (C.tone - 1) * 18));
      let head = this.recOut;
      if (C.raw > 0.02) { const sh = c.createWaveShaper(); sh.curve = curve(C.raw * 6); sh.oversample = '2x'; head.connect(sh); head = sh; }
      // v0.51: carga. Acelerando suena abierto; al soltar con el motor alto, apagado y sordo (retención), como en la realidad
      this.load = c.createBiquadFilter(); this.load.type = 'lowpass'; this.load.Q.value = 0.7; this.load.frequency.value = 9000;
      head.connect(lo); lo.connect(hi); hi.connect(this.load); this.load.connect(this.bus);
      this.rec = { lo: mk(E.lo), hi: mk(E.hi) }; this.synthK = 0.22;
    }
    set(rpm0, thr, boost, on, gain) {
      const t = this.c.currentTime, P = this.p, C = this.ch, dt = Math.min(0.1, Math.max(0, t - this.lt)), rpm = rpm0 * C.pitch, f = Math.max(20, rpm / 60 * P.pulses);
      this.lt = t; gain *= C.vol;
      // ralentí «a golpes» de las levas bravas y fallos de encendido si está averiado
      let m = 1;
      if (on && C.lope > 0) {
        const a = C.lope * Math.max(0, Math.min(1, (3300 - rpm0) / 1700));
        this.ph += dt * rpm0 / 60 / 5.5 * this.phK * Math.PI * 2;
        if (this.ph > Math.PI * 2) { this.ph -= Math.PI * 2; this.phK = 0.75 + Math.random() * 0.5; }
        m *= 1 - a * 0.55 * Math.pow(0.5 + 0.5 * Math.sin(this.ph), 3);
      }
      if (on && C.miss > 0.12) {
        if (this.dip <= 0 && Math.random() < dt * C.miss * (thr ? 3.2 : 1.4)) {
          this.dip = 0.05 + Math.random() * 0.09;
          if (Math.random() < 0.55) Snd.burst(150 + Math.random() * 90, 1.3, 0.12 + 0.25 * C.miss, 0.08); // petardeo sordo del cilindro que falla
        }
        m *= 1 - C.miss * 0.18 * Math.random();
      }
      if (this.dip > 0) { this.dip -= dt; m *= 0.22; }
      this.bus.gain.setTargetAtTime(m, t, 0.012);
      if (this.ig) { this.ibp.frequency.setTargetAtTime(380 + rpm * 0.13, t, 0.04); this.ig.gain.setTargetAtTime(on ? (thr ? 0.045 : 0.006) * C.intake * Math.min(1, 0.25 + rpm / 7000) * gain : 0, t, 0.06); }
      this.main.frequency.setTargetAtTime(f, t, 0.015);
      this.subO.frequency.setTargetAtTime(f / 2, t, 0.015);
      this.hi.frequency.setTargetAtTime(f * 2.01, t, 0.015);
      this.lfo.frequency.setTargetAtTime(rpm / 60 * 0.5 + 3, t, 0.05);
      this.lp.frequency.setTargetAtTime((260 + rpm * 0.32 + (thr ? 1300 : 0)) * P.cut * C.tone, t, 0.04);
      this.vol.gain.setTargetAtTime(on ? (0.085 + (thr ? 0.15 : 0)) * gain * this.synthK : 0, t, 0.05);
      const E = Snd.eng[this.prof];
      if (!this.rec && E && E.lo && E.hi) this.recStart(E);
      if (this.rec) {
        const x = Math.max(0, Math.min(1, (rpm0 - 2600) / 4200)), R = this.rec, rl = Math.max(0.45, Math.min(1.9, rpm / (REC_RPM[this.prof] || 4600)));
        R.lo.s.playbackRate.setTargetAtTime(rl, t, 0.02);
        R.hi.s.playbackRate.setTargetAtTime(Math.max(0.4, Math.min(1.9, rl / (REC_RATIO[this.prof] || 1))), t, 0.02);
        this.load.frequency.setTargetAtTime(thr ? 9000 : 900 + Math.max(0, 3200 - rpm0 * 0.25), t, thr ? 0.03 : 0.12);
        R.lo.g.gain.setTargetAtTime(Math.cos(x * Math.PI / 2), t, 0.05);
        R.hi.g.gain.setTargetAtTime(Math.sin(x * Math.PI / 2), t, 0.05);
        this.recOut.gain.setTargetAtTime(on ? (0.3 + (thr ? 0.44 : 0)) * gain : 0, t, thr ? 0.025 : 0.04); // v0.51: respuesta rápida (corte y cambios se oyen)
      }
      if (P.whine) { this.tw.frequency.setTargetAtTime(rpm * 0.55, t, 0.03); this.tf.frequency.setTargetAtTime(rpm * 0.55, t, 0.03); this.tg.gain.setTargetAtTime(on && thr ? 0.014 * gain * C.whistle * rpm / 7000 : 0, t, 0.05); }
      else { this.tw.frequency.setTargetAtTime(1700 + boost * 2600, t, 0.05); this.tf.frequency.setTargetAtTime(1700 + boost * 2600, t, 0.05); this.tg.gain.setTargetAtTime(on && this.turbo ? boost * 0.028 * gain * C.whistle : 0, t, 0.08); }
    }
    stop() {
      for (const o of [this.main, this.subO, this.hi, this.lfo, this.tw]) try { o.stop(); } catch (e) { /* ya parado */ }
      if (this.rec) { for (const k of ['lo', 'hi']) try { this.rec[k].s.stop(); } catch (e) { /* ya parado */ } this.recOut.disconnect(); }
      if (this.ins) try { this.ins.stop(); } catch (e) { /* ya parado */ }
      this.vol.disconnect(); this.tg.disconnect(); this.bus.disconnect();
    }
  }

  const Snd = {
    ctx: null, on: true, voices: {}, eng: {},
    // Bucles de motor grabados (assets/snd/motor_<tipo>_lo|hi.mp3). Abriendo el archivo directamente (file://) no cargan y suena solo el sintetizado.
    loadEngine(prof) {
      if (prof === 'diesel') return; // motor diésel sintetizado: evita buscar grabaciones de gasolina
      if (!this.ctx || this.eng[prof] || !PROFILES[prof] || typeof fetch === 'undefined') return;
      const E = this.eng[prof] = {};
      for (const r of ['lo', 'hi']) fetch('assets/snd/motor_' + prof + '_' + r + '.mp3').then(x => x.ok ? x.arrayBuffer() : Promise.reject())
        .then(b => new Promise((ok, ko) => { const p = this.ctx.decodeAudioData(b, ok, ko); p && p.catch && p.catch(ko); })).then(buf => { E[r] = buf; }).catch(() => {});
    },
    resume() {
      if (this.ctx && ['suspended', 'interrupted'].includes(this.ctx.state)) {
        try { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
      }
    },
    init() {
      if (this.ctx) { this.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.on ? 0.7 : 0;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.15;
      const make = c.createGain(); make.gain.value = 1.35; // ganancia tras el compresor: todo suena más lleno
      this.master.connect(comp); comp.connect(make); make.connect(c.destination);
      // v1.05: mezclador. Cada grupo (motor, efectos, ambiente, interfaz) pasa por su propio volumen antes del general.
      this.bus = {}; const mx = this.mix(); for (const k of ['motor', 'fx', 'amb', 'ui']) { const g = c.createGain(); g.gain.value = mx[k]; g.connect(this.master); this.bus[k] = g; }
      const len = c.sampleRate * 0.6, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      // chirrido de ruedas (ruido filtrado continuo)
      this.sq = c.createBufferSource(); this.sq.buffer = buf; this.sq.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 6;
      this.sqg = c.createGain(); this.sqg.gain.value = 0;
      this.sq.connect(bp); bp.connect(this.sqg); this.sqg.connect(this.out('fx')); this.sq.start();
      // eco de calle para los petardazos: reverberación generada (rebotes en las fachadas + cola)
      this.verb = c.createConvolver(); this.verb.buffer = this.impulse(1.4);
      this.verbIn = c.createGain(); this.verbIn.gain.value = 0.5; this.verbIn.connect(this.verb); this.verb.connect(this.out('fx'));
      this.loadSfx(); this.loadFx(); this.resume();
      if (this.pending) for (const k in this.pending) this.voice(k, ...this.pending[k]);
    },
    // v1.05: volúmenes del mezclador (0..1 en pasos de 25 %), guardados en este aparato
    MIX: ['motor', 'fx', 'amb', 'mus', 'ui'],
    mix() { let m = {}; try { m = JSON.parse(localStorage.getItem('rr.mix') || '{}') || {}; } catch (e) {}
      const o = {}; for (const k of this.MIX) o[k] = typeof m[k] === 'number' ? Math.max(0, Math.min(1, m[k])) : 1; return o; },
    setMix(k, v) { const m = this.mix(); m[k] = Math.max(0, Math.min(1, Math.round(v * 4) / 4)); try { localStorage.setItem('rr.mix', JSON.stringify(m)); } catch (e) {}
      if (k === 'mus') { if (this.mus && this.musEl && !this.musEl.paused) this.music(true); }
      else if (this.ctx && this.bus && this.bus[k]) this.bus[k].gain.setTargetAtTime(m[k], this.ctx.currentTime, 0.05); },
    out(k) { return (this.bus && this.bus[k]) || this.master; },
    setOn(v) { this.on = v; if (this.ctx) this.master.gain.setTargetAtTime(v ? 0.7 : 0, this.ctx.currentTime, 0.05); if (this.mus) this.music(this.musicWanted); },
    // v0.25: música del menú (assets/music/menu.mp3, «Nocturnal Gear»). Va por un <audio> enganchado al contexto para poder
    // bajar el volumen también en iPhone (allí <audio>.volume no hace nada). Suena en los menús y se apaga en carrera y en libre.
    music(want) {
      this.musicWanted = !!want; if (want && root.G && root.G.Musica) root.G.Musica.para(); // v2.0: al volver a los menús se calla la de carrera
      const on = want && this.on && (!root.G || !G.save || G.save.musica !== false);
      if (!this.ctx) return;
      if (!this.mus) {
        if (!on) return;
        const a = this.musEl = new Audio('assets/music/menu.mp3'); a.loop = true; a.preload = 'auto'; a.crossOrigin = 'anonymous';
        try { const src = this.ctx.createMediaElementSource(a); this.mus = this.ctx.createGain(); this.mus.gain.value = 0; src.connect(this.mus); this.mus.connect(this.master); }
        catch (e) { this.mus = { gain: { setTargetAtTime() {} } }; a.volume = 0.5; }
      }
      const a = this.musEl, t = this.ctx.currentTime;
      this.mus.gain.cancelScheduledValues && this.mus.gain.cancelScheduledValues(t);
      this.mus.gain.setTargetAtTime(on ? 0.30 * this.mix().mus : 0, t, on ? 0.6 : 0.25);
      clearTimeout(this.musT);
      if (on) { if (a.paused) { const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); } }
      else this.musT = setTimeout(() => { try { a.pause(); } catch (e) {} }, 1200);
    },
    // Prepara la voz de un coche ('me' o 'rival') con su tipo de motor
    voice(id, prof, turbo, ch) {
      if (!this.ctx) { (this.pending = this.pending || {})[id] = [prof, turbo, ch]; return; }
      const v = this.voices[id], key = JSON.stringify(ch || null);
      if (v && v.prof === prof && v.turbo === turbo && v.key === key) return;
      if (v) v.stop();
      this.loadEngine(prof);
      this.voices[id] = new Voice(this.ctx, this.out('motor'), prof, turbo, ch, this.noise); this.voices[id].key = key;
    },
    engine(id, rpm, thr, boost, on, gain) { const v = this.voices[id]; if (v) v.set(rpm, thr, boost, on, gain === undefined ? 1 : gain); },
    // v0.51: dónde está el coche respecto a la cámara: pan -1..1 (delante = derecha) y lejos 0..1 (más apagado)
    place(id, pan, far) { const v = this.voices[id]; if (!v || !this.ctx) return; const t = this.ctx.currentTime;
      if (v.pan) v.pan.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, pan)), t, 0.08);
      v.far.frequency.setTargetAtTime(20000 * Math.pow(0.06, Math.max(0, Math.min(1, far))), t, 0.08); },
    screech(k) { if (this.ctx) this.sqg.gain.setTargetAtTime(Math.min(0.09, k * 0.09), this.ctx.currentTime, 0.04); },
    burst(freq, q, vol, dur) {
      if (!this.ctx) return;
      const c = this.ctx, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
      g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      src.connect(bp); bp.connect(g); g.connect(this.out('fx')); src.start(); src.stop(c.currentTime + dur + 0.05);
    },
    popsOf(prof) { return (PROFILES[prof] || PROFILES.i4).pops; },
    pssh(vol) { if (this.sfx && this.sfx.bov) this.play(this.sfx.bov, 0.55 * vol, 0.95 + Math.random() * 0.12, 0.1, 0.15); else this.burst(3200, 0.8, 0.22 * vol, 0.35); },           // válvula de descarga del turbo
    pop(prof) { // petardeo del escape al cambiar
      const P = PROFILES[prof] || PROFILES.i4;
      if (Math.random() > P.pops) return;
      this.burst(380, 1.2, 0.5, 0.09);
      setTimeout(() => this.burst(260, 1.5, 0.35, 0.07), 70);
    },
    // Sonidos grabados (generados con ElevenLabs, en js/sfx.js como base64)
    loadSfx() {
      const S = root.SFX; if (!S) return; this.sfx = { pops: [] };
      const dec = (url, cb) => {
        try {
          const bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          { const p = this.ctx.decodeAudioData(u.buffer, cb, () => {}); p && p.catch && p.catch(() => {}); }
        } catch (e) { /* sin ese sonido: se usa el sintetizado */ }
      };
      (root.ANTILAG_SAMPLES || S.pops).forEach(p => dec(p, b => this.sfx.pops.push(b)));
      dec(S.bov, b => { this.sfx.bov = b; }); dec(S.nos, b => { this.sfx.nos = b; });
    },
    play(buf, vol, rate, pan, wet, at, bus) {
      const c = this.ctx, src = c.createBufferSource(), g = c.createGain(); src.buffer = buf; src.playbackRate.value = rate || 1; g.gain.value = vol;
      src.connect(g); let dst = g;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); dst = p; }
      dst.connect(this.out(bus || 'fx'));
      if (wet) { const sd = c.createGain(); sd.gain.value = wet; g.connect(sd); sd.connect(this.verbIn); }
      src.start(at === undefined ? c.currentTime : at);
    },
    impulse(sec) {
      const c = this.ctx, n = Math.round(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch);
        for (let i = 0; i < n; i++) { const t = i / c.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * 0.5; }
        for (const [ms, a] of [[38, 0.8], [71, 0.55], [118, 0.42], [190, 0.25]]) { // rebotes en las paredes
          const i0 = Math.round(c.sampleRate * (ms + ch * 7) / 1000); for (let k = 0; k < 60; k++) d[i0 + k] += (Math.random() * 2 - 1) * a * (1 - k / 60);
        }
      }
      return b;
    },
    // Petardazo del escape: chasquido + golpe grave del tubo + resonancia + eco. k = fuerza (0..1.5), pan = -1..1
    bang(k, pan, wet, at) {
      if (!this.ctx || k <= 0) return;
      const P = this.sfx && this.sfx.pops;
      if (P && P.length) { // grabación real: una al azar, con algo de variación de tono
        const b = P[Math.random() * P.length | 0];
        this.play(b, Math.min(1.4, k) * 0.95, 0.96 + Math.random() * 0.12 - (k > 1 ? 0.03 : 0), pan, (wet === undefined ? 0.6 : wet) * 0.45, at);
        // golpe grave por debajo (se nota en el pecho): seno que cae de tono
        const c = this.ctx, t = (at === undefined ? c.currentTime : at) + 0.004;
        const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
        o.frequency.setValueAtTime(110 + Math.random() * 40, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.min(1.5, k) * 0.4, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g); g.connect(this.out('fx')); o.start(t); o.stop(t + 0.16);
        return;
      }
      const c = this.ctx, t = (at === undefined ? c.currentTime : at) + 0.005, r = Math.random;
      const out = c.createGain(); out.gain.value = Math.min(1.4, k) * 0.55;
      let dst = out;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan || 0; out.connect(p); dst = p; }
      dst.connect(this.out('fx'));
      const send = c.createGain(); send.gain.value = wet === undefined ? 0.6 : wet; out.connect(send); send.connect(this.verbIn);
      // 1) chasquido: ruido muy corto, saturado
      const n = c.createBufferSource(); n.buffer = this.noise; n.playbackRate.value = 0.8 + r() * 0.5;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500 + r() * 400;
      const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1800 + r() * 1500; pk.gain.value = 9; pk.Q.value = 1.2;
      const sh = c.createWaveShaper(); sh.curve = curve(60);
      const gc = c.createGain(); const dc = 0.018 + r() * 0.03;
      gc.gain.setValueAtTime(0.0001, t); gc.gain.exponentialRampToValueAtTime(0.9, t + 0.0012); gc.gain.exponentialRampToValueAtTime(0.001, t + dc);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200 + r() * 1500;
      n.connect(hp); hp.connect(pk); pk.connect(gc); gc.connect(sh); sh.connect(lp); lp.connect(out); n.start(t, r() * 0.4); n.stop(t + dc + 0.02);
      // 2) golpe grave: seno que cae de tono (la onda de presión en el tubo)
      const o = c.createOscillator(); o.type = 'sine'; const f0 = 95 + r() * 70;
      o.frequency.setValueAtTime(f0 * 1.8, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + 0.09);
      const go = c.createGain(); const db = 0.08 + r() * 0.08;
      go.gain.setValueAtTime(0.0001, t); go.gain.exponentialRampToValueAtTime(1.9, t + 0.003); go.gain.exponentialRampToValueAtTime(0.001, t + db);
      const so = c.createWaveShaper(); so.curve = curve(8);
      o.connect(go); go.connect(so); so.connect(out); o.start(t); o.stop(t + db + 0.02);
      // 3) resonancia del tubo: ruido filtrado en banda, algo más largo
      const n2 = c.createBufferSource(); n2.buffer = this.noise;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 180 + r() * 260; bp.Q.value = 3 + r() * 4;
      const gr = c.createGain(); const drr = 0.06 + r() * 0.07;
      gr.gain.setValueAtTime(0.0001, t); gr.gain.exponentialRampToValueAtTime(2.4, t + 0.004); gr.gain.exponentialRampToValueAtTime(0.001, t + drr);
      n2.connect(bp); bp.connect(gr); gr.connect(out); n2.start(t, r() * 0.4); n2.stop(t + drr + 0.02);
      setTimeout(() => { out.disconnect(); send.disconnect(); }, 2500);
    },
    nos() { this.fx('nitro', 0.7); if (this.sfx && this.sfx.nos) this.play(this.sfx.nos, 0.45, 1, 0, 0.1); else this.burst(5200, 0.5, 0.18, 1.2); },
    splash(k) { this.burst(900, 0.6, 0.25 * k + 0.05, 0.4); setTimeout(() => this.burst(2400, 0.7, 0.12 * k, 0.3), 40); }, // charco
    rain(k) { // lluvia de fondo (ruido filtrado en bucle)
      if (!this.ctx) return;
      if (!this.rg) {
        const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(); this.rg = c.createGain();
        src.buffer = this.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.4;
        this.rg.gain.value = 0; src.connect(f); f.connect(this.rg); this.rg.connect(this.out('amb')); src.start();
      }
      this.rg.gain.setTargetAtTime(0.05 * k, this.ctx.currentTime, 0.3);
      if (this.fxb.lluvia && !this.rl) { const c = this.ctx, src = c.createBufferSource(); this.rl = c.createGain(); this.rl.gain.value = 0; src.buffer = this.fxb.lluvia; src.loop = true; src.connect(this.rl); this.rl.connect(this.out('amb')); src.start(); }
      if (this.rl) this.rl.gain.setTargetAtTime(0.35 * k, this.ctx.currentTime, 0.4);
    },
    beep(freq, dur, bus) {
      if (!this.ctx) return;
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.07, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(this.out(bus || 'fx')); o.start(); o.stop(c.currentTime + dur + 0.02);
    },
    // Cambio de marcha: golpe seco de la caja (grave) y chasquido metálico
    shift(k) {
      if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * k, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(this.out('motor')); o.start(t); o.stop(t + 0.14);
      this.burst(2400, 4, 0.08 * k, 0.03);
    },
    click() { const t = performance.now(); if (t - (this._ck || 0) < 60) return; this._ck = t; if (this.fx('ui_tap', 0.45, 0.95 + Math.random() * 0.1, 0, 'ui')) return; this.beep(1400, 0.025, 'ui'); setTimeout(() => this.beep(2100, 0.02, 'ui'), 18); }, // v0.79: toque grabado
    cash() { this.beep(1320, 0.08); setTimeout(() => this.beep(1760, 0.12), 90); },
    // Efectos sueltos grabados (v0.14, ElevenLabs): assets/snd/fx_<nombre>.mp3. Si no cargan, no suena nada (o el sintetizado de quien llama).
    FX: ['ui_tap', 'whoosh', 'caja', 'choque', 'roce', 'claxon', 'publico', 'persiana', 'turbo', 'nitro', 'frenazo', 'monedas', 'lluvia', 'claxon2', 'claxon3', 'claxon4', 'bov', 'petardeo', 'arranque', 'sirena', 'flash', 'cambio', 'derrape', 'claxon_tren', 'claxon_barco', 'claxon_bici', 'claxon_fanfarria', 'claxon_pato', 'cofre', 'nivel', 'trueno', 'golpe', 'viento', 'surtidor', 'lavado', 'grava', 'fanfarria', 'turbo_grande', 'pieza', 'aparcar'], fxb: {}, // v0.28: 7 sonidos más
    loadFx() {
      if (!this.ctx || this.fxLoaded || typeof fetch === 'undefined') return; this.fxLoaded = true;
      for (const k of this.FX) fetch('assets/snd/fx_' + k + '.mp3').then(x => x.ok ? x.arrayBuffer() : Promise.reject())
        .then(b => new Promise((ok, ko) => { const p = this.ctx.decodeAudioData(b, ok, ko); p && p.catch && p.catch(ko); })).then(buf => { this.fxb[k] = buf; }).catch(() => {});
    },
    fx(k, vol, rate, pan, bus) { const b = this.fxb[k]; if (!this.ctx || !b) return false; this.play(b, vol === undefined ? 0.8 : vol, rate || 1, pan || 0, bus === 'ui' ? 0 : 0.15, undefined, bus); return true; },
    gem() { if (!this.fx('monedas', 0.6)) this.cash(); },
    // v0.17: bocina elegida en el taller (save.horn)
    HORNS: { claxon3: 'Deportiva', claxon: 'Normal', claxon4: 'Clásica', claxon2: 'Camión', claxon_bici: 'Timbre', claxon_pato: 'Patito', claxon_tren: 'Tren', claxon_barco: 'Barco', claxon_fanfarria: 'Fanfarria' },
    HORN_LOCK: { claxon_bici: 'Temporada nivel 3', claxon_pato: 'Temporada nivel 7', claxon_tren: 'Temporada nivel 12', claxon_barco: 'Temporada nivel 18', claxon_fanfarria: 'Temporada nivel 25' },
    horn(kind, vol, pan) {
      const k = kind || (root.G && root.G.save && root.G.save.horn) || 'claxon3', t = performance.now();
      if (t - (this._hn || 0) < 250) return; this._hn = t;
      if (!this.fx(k, vol === undefined ? 0.7 : vol, 1, pan || 0)) { this.beep(440, 0.18); setTimeout(() => this.beep(440, 0.14), 200); }
    },
  };
  root.Snd = Snd;
})(typeof window !== 'undefined' ? window : globalThis);
