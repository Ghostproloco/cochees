// Sonido sintetizado con WebAudio (sin archivos). iOS exige un toque antes de sonar: Snd.init() en el primer toque.
(function (root) {
  'use strict';
  const Snd = {
    ctx: null, on: true,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.on ? 0.6 : 0;
      this.master.connect(c.destination);
      // Motor: diente de sierra + cuadrada a media frecuencia, por un pasa-bajos
      this.o1 = c.createOscillator(); this.o1.type = 'sawtooth';
      this.o2 = c.createOscillator(); this.o2.type = 'square';
      this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 4;
      this.eg = c.createGain(); this.eg.gain.value = 0;
      const g2 = c.createGain(); g2.gain.value = 0.5;
      this.o1.connect(this.lp); this.o2.connect(g2); g2.connect(this.lp);
      this.lp.connect(this.eg); this.eg.connect(this.master);
      // Silbido del turbo
      this.tu = c.createOscillator(); this.tu.type = 'sine';
      this.tg = c.createGain(); this.tg.gain.value = 0;
      this.tu.connect(this.tg); this.tg.connect(this.master);
      for (const o of [this.o1, this.o2, this.tu]) o.start();
      // Ruido para el soplido de la válvula
      const len = c.sampleRate * 0.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
    },
    setOn(v) {
      this.on = v;
      if (this.ctx) this.master.gain.setTargetAtTime(v ? 0.6 : 0, this.ctx.currentTime, 0.05);
    },
    engine(rpm, thr, boost, running) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, f = Math.max(25, rpm / 60 * 2);
      this.o1.frequency.setTargetAtTime(f, t, 0.02);
      this.o2.frequency.setTargetAtTime(f / 2, t, 0.02);
      this.lp.frequency.setTargetAtTime(300 + rpm * 0.25 + (thr ? 1500 : 0), t, 0.04);
      this.eg.gain.setTargetAtTime(running ? 0.06 + (thr ? 0.11 : 0) : 0, t, 0.05);
      this.tu.frequency.setTargetAtTime(1800 + boost * 2400, t, 0.05);
      this.tg.gain.setTargetAtTime(running ? boost * 0.012 : 0, t, 0.08);
    },
    pssh(vol) { // válvula de alivio al cambiar
      if (!this.ctx) return;
      const c = this.ctx, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.8;
      g.gain.setValueAtTime(0.25 * vol, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35);
      src.connect(bp); bp.connect(g); g.connect(this.master); src.start(); src.stop(c.currentTime + 0.4);
    },
    beep(freq, dur) {
      if (!this.ctx) return;
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.08, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(this.master); o.start(); o.stop(c.currentTime + dur + 0.02);
    },
  };
  root.Snd = Snd;
})(typeof window !== "undefined" ? window : globalThis);
