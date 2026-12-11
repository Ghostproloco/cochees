// Sonido sintetizado con WebAudio (sin archivos). Cada tipo de motor tiene su timbre.
// iOS exige un toque antes de sonar: Snd.init() en el primer toque.
(function (root) {
  'use strict';
  // pulses: explosiones por vuelta · sub: graves · rasp: armónicos agudos · burble: petardeo irregular (V8 / bóxer)
  // dist: saturación · cut: brillo del filtro · q: resonancia
  const PROFILES = {
    i4:     { pulses: 2, sub: 0.25, rasp: 0.45, burble: 0.05, dist: 18, cut: 1.0, q: 3, pops: 0.4 },
    i4hi:   { pulses: 2, sub: 0.15, rasp: 0.6, burble: 0.0, dist: 12, cut: 1.25, q: 5, pops: 0.2 },
    i6:     { pulses: 3, sub: 0.2, rasp: 0.35, burble: 0.0, dist: 8, cut: 1.1, q: 6, pops: 0.3 },
    v6:     { pulses: 3, sub: 0.35, rasp: 0.3, burble: 0.12, dist: 14, cut: 0.95, q: 4, pops: 0.3 },
    v8:     { pulses: 4, sub: 0.75, rasp: 0.18, burble: 0.5, dist: 30, cut: 0.62, q: 3, pops: 0.8 },
    v8sc:   { pulses: 4, sub: 0.8, rasp: 0.2, burble: 0.45, dist: 32, cut: 0.66, q: 3, pops: 0.7, whine: 1 },
    flat4:  { pulses: 2, sub: 0.6, rasp: 0.25, burble: 0.45, dist: 22, cut: 0.8, q: 3, pops: 0.6 },
    flat6:  { pulses: 3, sub: 0.3, rasp: 0.55, burble: 0.1, dist: 16, cut: 1.15, q: 6, pops: 0.4 },
    rotary: { pulses: 3, sub: 0.1, rasp: 0.75, burble: 0.2, dist: 35, cut: 1.35, q: 2, pops: 0.9 },
    v10:    { pulses: 5, sub: 0.2, rasp: 0.4, burble: 0.0, dist: 10, cut: 1.3, q: 7, pops: 0.3 },
    v12:    { pulses: 6, sub: 0.15, rasp: 0.45, burble: 0.0, dist: 6, cut: 1.45, q: 8, pops: 0.2 },
  };
  function curve(k) { const n = 512, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }

  class Voice {
    constructor(ctx, out, prof, turbo) {
      this.c = ctx; this.p = PROFILES[prof] || PROFILES.i4; this.turbo = turbo;
      const c = ctx, P = this.p;
      this.main = c.createOscillator(); this.main.type = 'sawtooth';
      this.subO = c.createOscillator(); this.subO.type = 'square';
      this.hi = c.createOscillator(); this.hi.type = 'sawtooth';
      const gm = c.createGain(), gs = c.createGain(), gh = c.createGain();
      gm.gain.value = 0.55; gs.gain.value = P.sub * 0.6; gh.gain.value = P.rasp * 0.25;
      this.main.connect(gm); this.subO.connect(gs); this.hi.connect(gh);
      // petardeo: modulación de amplitud irregular
      this.am = c.createGain(); this.am.gain.value = 1 - P.burble * 0.5;
      this.lfo = c.createOscillator(); this.lfo.type = 'square';
      const lg = c.createGain(); lg.gain.value = P.burble * 0.5; this.lfo.connect(lg); lg.connect(this.am.gain);
      for (const g of [gm, gs, gh]) g.connect(this.am);
      this.sh = c.createWaveShaper(); this.sh.curve = curve(P.dist); this.sh.oversample = '2x';
      this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = P.q;
      this.hp = c.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 35;
      this.vol = c.createGain(); this.vol.gain.value = 0;
      this.am.connect(this.sh); this.sh.connect(this.lp); this.lp.connect(this.hp); this.hp.connect(this.vol); this.vol.connect(out);
      // turbo / compresor
      this.tw = c.createOscillator(); this.tw.type = P.whine ? 'sawtooth' : 'sine';
      this.tg = c.createGain(); this.tg.gain.value = 0;
      const tf = c.createBiquadFilter(); tf.type = 'bandpass'; tf.frequency.value = 3000; tf.Q.value = 1;
      this.tw.connect(tf); tf.connect(this.tg); this.tg.connect(out); this.tf = tf;
      for (const o of [this.main, this.subO, this.hi, this.lfo, this.tw]) o.start();
    }
    set(rpm, thr, boost, on, gain) {
      const t = this.c.currentTime, P = this.p, f = Math.max(20, rpm / 60 * P.pulses);
      this.main.frequency.setTargetAtTime(f, t, 0.015);
      this.subO.frequency.setTargetAtTime(f / 2, t, 0.015);
      this.hi.frequency.setTargetAtTime(f * 2.01, t, 0.015);
      this.lfo.frequency.setTargetAtTime(rpm / 60 * 0.5 + 3, t, 0.05);
      this.lp.frequency.setTargetAtTime((260 + rpm * 0.32 + (thr ? 1300 : 0)) * P.cut, t, 0.04);
      this.vol.gain.setTargetAtTime(on ? (0.07 + (thr ? 0.12 : 0)) * gain : 0, t, 0.05);
      if (P.whine) { this.tw.frequency.setTargetAtTime(rpm * 0.55, t, 0.03); this.tf.frequency.setTargetAtTime(rpm * 0.55, t, 0.03); this.tg.gain.setTargetAtTime(on && thr ? 0.014 * gain * rpm / 7000 : 0, t, 0.05); }
      else { this.tw.frequency.setTargetAtTime(1700 + boost * 2600, t, 0.05); this.tf.frequency.setTargetAtTime(1700 + boost * 2600, t, 0.05); this.tg.gain.setTargetAtTime(on && this.turbo ? boost * 0.016 * gain : 0, t, 0.08); }
    }
    stop() { for (const o of [this.main, this.subO, this.hi, this.lfo, this.tw]) try { o.stop(); } catch (e) { /* ya parado */ } this.vol.disconnect(); this.tg.disconnect(); }
  }

  const Snd = {
    ctx: null, on: true, voices: {},
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.on ? 0.7 : 0;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      this.master.connect(comp); comp.connect(c.destination);
      const len = c.sampleRate * 0.6, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      // chirrido de ruedas (ruido filtrado continuo)
      this.sq = c.createBufferSource(); this.sq.buffer = buf; this.sq.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 6;
      this.sqg = c.createGain(); this.sqg.gain.value = 0;
      this.sq.connect(bp); bp.connect(this.sqg); this.sqg.connect(this.master); this.sq.start();
      if (this.pending) for (const k in this.pending) this.voice(k, ...this.pending[k]);
    },
    setOn(v) { this.on = v; if (this.ctx) this.master.gain.setTargetAtTime(v ? 0.7 : 0, this.ctx.currentTime, 0.05); },
    // Prepara la voz de un coche ('me' o 'rival') con su tipo de motor
    voice(id, prof, turbo) {
      if (!this.ctx) { (this.pending = this.pending || {})[id] = [prof, turbo]; return; }
      const v = this.voices[id];
      if (v && v.prof === prof && v.turbo === turbo) return;
      if (v) v.stop();
      this.voices[id] = new Voice(this.ctx, this.master, prof, turbo); this.voices[id].prof = prof;
    },
    engine(id, rpm, thr, boost, on, gain) { const v = this.voices[id]; if (v) v.set(rpm, thr, boost, on, gain === undefined ? 1 : gain); },
    screech(k) { if (this.ctx) this.sqg.gain.setTargetAtTime(Math.min(0.09, k * 0.09), this.ctx.currentTime, 0.04); },
    burst(freq, q, vol, dur) {
      if (!this.ctx) return;
      const c = this.ctx, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
      g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      src.connect(bp); bp.connect(g); g.connect(this.master); src.start(); src.stop(c.currentTime + dur + 0.05);
    },
    pssh(vol) { this.burst(3200, 0.8, 0.22 * vol, 0.35); },           // válvula de descarga del turbo
    pop(prof) { // petardeo del escape al cambiar
      const P = PROFILES[prof] || PROFILES.i4;
      if (Math.random() > P.pops) return;
      this.burst(380, 1.2, 0.5, 0.09);
      setTimeout(() => this.burst(260, 1.5, 0.35, 0.07), 70);
    },
    nos() { this.burst(5200, 0.5, 0.18, 1.2); },
    splash(k) { this.burst(900, 0.6, 0.25 * k + 0.05, 0.4); setTimeout(() => this.burst(2400, 0.7, 0.12 * k, 0.3), 40); }, // charco
    rain(k) { // lluvia de fondo (ruido filtrado en bucle)
      if (!this.ctx) return;
      if (!this.rg) {
        const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(); this.rg = c.createGain();
        src.buffer = this.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.4;
        this.rg.gain.value = 0; src.connect(f); f.connect(this.rg); this.rg.connect(this.master); src.start();
      }
      this.rg.gain.setTargetAtTime(0.05 * k, this.ctx.currentTime, 0.3);
    },
    beep(freq, dur) {
      if (!this.ctx) return;
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.07, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(this.master); o.start(); o.stop(c.currentTime + dur + 0.02);
    },
    click() { this.beep(1400, 0.03); },
    cash() { this.beep(1320, 0.08); setTimeout(() => this.beep(1760, 0.12), 90); },
  };
  root.Snd = Snd;
})(typeof window !== 'undefined' ? window : globalThis);
