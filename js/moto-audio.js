// Motores v1.18: grabaciones por defecto y alternativa generada seleccionable.
// Son perfiles adaptados para el juego, no réplicas de marcas ni RPM de laboratorio.
// Se conserva síntesis mientras cargan los WAV, sin necesitar servicios externos al jugar.
(function (root) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : a));
  const generated = {
    scooter2t: { clips: ["el_s2_lo", "el_s2_mid", "el_s2_hi"], f: [85.0, 150.0, 240.0], range: [70, 285], filter: 7800, gain: 0.78, boost: 0.12 },
    marchas2t: { clips: ["el_m2_lo", "el_m2_mid", "el_m2_hi"], f: [95.0, 165.0, 280.0], range: [75, 310], filter: 10000, gain: 0.72, boost: 0.15 },
    scooter4t: { clips: ["el_mono_lo", "el_mono_mid", "el_mono_hi"], f: [93.3, 135.3, 220.0], range: [65, 235], filter: 3500, gain: 0.8, boost: 0 },
    mono4t: { clips: ["el_mono_lo", "el_mono_mid", "el_mono_hi"], f: [93.3, 135.3, 220.0], range: [60, 250], filter: 5200, gain: 0.78, boost: 0 },
    twin4t: { clips: ['el_twin_lo', 'el_twin_mid', 'el_twin_hi'], f: [100.0, 180.0, 300.0], range: [75, 340], filter: 7600, gain: .78 },
  };
  const recorded = {
    scooter2t: { clips: ['s2_lo', 's2_hi'], f: [94, 210], range: [74, 300], filter: 6500, gain: .72, boost: .18 },
    marchas2t: { clips: ['m2_lo', 'm2_hi'], f: [125, 224], range: [95, 335], filter: 7800, gain: .72, boost: .65 },
    scooter4t: { clips: ['mono_lo', 'mono_hi'], f: [135, 155], range: [100, 235], filter: 3500, gain: .8 },
    mono4t: { clips: ['mono_lo', 'mono_hi'], f: [135, 155], range: [85, 270], filter: 5200, gain: .78 },
    twin4t: { clips: ['twin_lo', 'twin_hi'], f: [165, 190], range: [125, 340], filter: 6800, gain: .78 }
  };
  let source = 'recorded'; try { if (root.localStorage.getItem('rr.engineSource') === 'generated') source = 'generated'; } catch (_) {}
  const profiles = { ...recorded };
  function setSource(value) { if (!['recorded', 'generated'].includes(value)) return false; silence(); source = value; Object.assign(profiles, value === 'recorded' ? recorded : generated); try { root.localStorage.setItem('rr.engineSource', value); } catch (_) {} return true; }
  if (source === 'generated') Object.assign(profiles, generated);
  function profile(kind, t4, bike) {
    if (!t4) return kind === 's' ? 'scooter2t' : 'marchas2t';
    if (kind === 's') return 'scooter4t';
    return bike === 'sport300' ? 'twin4t' : 'mono4t';
  }
  const buffers = new Map(), voices = new Map();
  function load(name) {
    const snd = root.Snd, c = snd && snd.ctx;
    if (!c || !root.fetch) return null;
    const old = buffers.get(name);
    if (old && old.buffer) return old.buffer;
    if (old && (old.pending || Date.now() < old.retryAt || old.attempts >= 3)) return null;
    const entry = { pending: true, attempts: (old ? old.attempts : 0) + 1 };
    buffers.set(name, entry);
    // Un HTTP fallido o una conexión colgada no desactiva permanentemente el motor.
    const abort = new AbortController(), timer = setTimeout(() => abort.abort(), 12000);
    root.fetch('assets/sonidos/motos/motores/' + name + '.wav', { signal: abort.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(a => new Promise((ok, ko) => { const p = c.decodeAudioData(a, ok, ko); p && p.catch && p.catch(ko); }))
      .then(b => { entry.buffer = b; entry.pending = false; })
      .catch(() => { entry.pending = false; entry.retryAt = Date.now() + 2000 * entry.attempts; })
      .finally(() => clearTimeout(timer));
    return null;
  }
  function preload(key) { const p = profiles[key]; if (p) p.clips.forEach(load); }
  function gain(c, value) { const g = c.createGain(); g.gain.value = value; return g; }
  function stop(id) {
    const v = voices.get(id); if (!v) return;
    voices.delete(id); const t = v.c.currentTime;
    v.out.gain.setTargetAtTime(0, t, .025);
    for (const s of v.sources) { try { s.stop(t + .18); } catch (_) {} }
    // Desconecta cuando termina la cola; también con AudioContext suspendido.
    setTimeout(() => { for (const n of v.nodes) { try { n.disconnect(); } catch (_) {} } }, 250);
  }
  function make(id, key) {
    const c = root.Snd.ctx, p = profiles[key];
    const v = { c, key, sources: [], nodes: [], layers: [], sampled: false, lastRpm: 1600, shiftUntil: 0 };
    v.out = gain(c, 0); v.filter = c.createBiquadFilter(); v.filter.type = 'lowpass'; v.filter.Q.value = .55;
    v.filter.connect(v.out); v.pan = c.createStereoPanner ? c.createStereoPanner() : null;
    if (v.pan) { v.out.connect(v.pan); v.pan.connect(root.Snd.out('motor')); } else v.out.connect(root.Snd.out('motor'));
    v.nodes.push(v.out, v.filter); if (v.pan) v.nodes.push(v.pan);
    // Reserva audible y ligera. El cuatro tiempos dispara a la mitad de frecuencia.
    v.fallback = gain(c, .18 / p.gain); v.osc = c.createOscillator(); v.osc.type = key.endsWith('2t') ? 'sawtooth' : 'triangle';
    v.osc.frequency.value = 50; v.osc.connect(v.fallback); v.fallback.connect(v.filter); v.osc.start();
    v.sources.push(v.osc); v.nodes.push(v.osc, v.fallback);
    voices.set(id, v); preload(key); return v;
  }
  function samples(v) {
    if (v.sampled) return;
    const bs = profiles[v.key].clips.map(load); if (bs.some(b => !b)) return;
    bs.forEach(b => {
      const s = v.c.createBufferSource(), g = gain(v.c, 0); s.buffer = b; s.loop = true;
      s.connect(g); g.connect(v.filter); s.start(); v.layers.push({ s, g }); v.sources.push(s); v.nodes.push(s, g);
    });
    v.sampled = true; v.fallback.gain.setTargetAtTime(0, v.c.currentTime, .09);
  }
  function step(id, rpm, throttle, on, volume, pan, kind, cil, t4, bike) {
    const snd = root.Snd; if (!snd || !snd.ctx) return;
    if (!on) { stop(id); return; }
    const key = profile(kind, t4, bike), p = profiles[key];
    let v = voices.get(id);
    if (v && (v.key !== key || v.c !== snd.ctx)) { stop(id); v = null; }
    if (!v) v = make(id, key);
    samples(v);
    const t = v.c.currentTime, r = clamp(rpm, 1200, 14000), th = clamp(Number(throttle), 0, 1);
    const x = Math.pow(clamp((r - 1600) / 10800, 0, 1), .8);
    // Cada moto tiene un matiz sutil; las mejoras de cilindro refuerzan el cuerpo.
    const hash = Array.from(bike || '').reduce((n, ch) => n + ch.charCodeAt(0), 0);
    const detune = .97 + (hash % 7) * .01;
    const F = p.range[0] * Math.pow(p.range[1] / p.range[0], x) * detune;
    let band = 0; while (band < p.f.length - 2 && F > p.f[band + 1]) band++;
    const blend = clamp(Math.log(F / p.f[band]) / Math.log(p.f[band + 1] / p.f[band]), 0, 1);
    for (const [j, L] of v.layers.entries()) {
      L.s.playbackRate.setTargetAtTime(clamp(F / p.f[j], .6, 2.2), t, .045);
      const weight = j === band ? Math.cos(blend * Math.PI / 2) : j === band + 1 ? Math.sin(blend * Math.PI / 2) : 0;
      L.g.gain.setTargetAtTime(weight, t, .08);
    }
    // Breve caída de carga al cambiar de marcha; no añade golpes a cada fotograma.
    if (kind === 'm' && v.lastRpm - r > 1600 && th > .1) v.shiftUntil = t + .07;
    v.lastRpm = r;
    v.osc.frequency.setTargetAtTime(r / (t4 ? 120 : 60), t, .035);
    v.filter.frequency.setTargetAtTime(p.filter * (.35 + .65 * th) + x * 450, t, .07);
    const body = 1 + .035 * clamp(cil || 0, 0, 4), shift = t < v.shiftUntil ? .65 : 1;
    const level = p.gain * (.58 + .42 * th) * clamp(volume === undefined ? 1 : volume, 0, 1.5) * body * shift * (1 + (p.boost || 0) * th);
    v.out.gain.setTargetAtTime(level, t, .045);
    if (v.pan) v.pan.pan.setTargetAtTime(clamp(pan || 0, -.85, .85), t, .1);
  }
  function silence(except) { for (const id of voices.keys()) if (id !== except) stop(id); }
  root.MotoSound = { source: () => source, setSource, step, silence, preload, profile, profiles, state: () => Array.from(voices, ([id, v]) => ({ id, profile: v.key, sampled: v.sampled, layers: v.layers.length })) };
})(typeof window !== 'undefined' ? window : globalThis);
