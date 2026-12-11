'use strict';
// Run the trusted game on the server. Clients send controls, never balances,
// prices, elapsed time, win flags, unlocked cars, or replacement save files.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const files = ['physics', 'ui', 'carmeta', 'accmeta', 'lampmeta', 'cars', 'fxmeta', 'scenes', 'save', 'hud', 'race', 'libre', 'screens', 'taller', 'historia_datos', 'historia', 'nave'];
const scripts = files.map(f => new vm.Script(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f + '.js' }));
const noop = () => {};
function canvas() {
  const c = { width: 640, height: 360 };
  const ctx = new Proxy({ canvas: c, measureText: s => ({ width: String(s).length * 7 }),
    createLinearGradient: () => ({ addColorStop: noop }), createRadialGradient: () => ({ addColorStop: noop }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) }, { get: (o, k) => k in o ? o[k] : noop });
  c.getContext = () => ctx; return c;
}
const KEYS = new Set([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'e', 'q', 'n', 'Shift']);
class Game {
  constructor(save, profile) {
    const c = canvas(); this.effects = []; this.drag = null; this.revision = 0;
    const emit = (name, args) => { if (this.effects.length < 64) this.effects.push({ type: 'sound', name, args: args.slice(0, 3) }); };
    const snd = new Proxy({ ctx: null, popsOf: prof => prof === 'diesel' ? 0 : 0.5,
      fx: (...args) => { emit('fx', args); return true; } }, { get: (o, k) => k in o ? o[k] :
        ['bang', 'shift', 'cash', 'gem', 'nos', 'pssh', 'splash', 'beep'].includes(k) ? (...args) => emit(k, args) : noop });
    const world = { console, performance, Date, setTimeout: noop, clearTimeout: noop,
      document: { createElement: canvas }, Image: class {}, Snd: snd,
      history: { replaceState: noop }, location: { hash: '', href: 'https://redline.invalid/' },
      navigator: { clipboard: { writeText: text => { this.effects.push({ type: 'share', text }); return Promise.resolve(); } } },
      prompt: () => null, btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'),
      localStorage: { getItem: () => null, setItem: noop } };
    world.window = world; this.context = vm.createContext(world);
    for (const script of scripts) script.runInContext(this.context, { timeout: 1000 });
    const G = this.G = world.G;
    G.ctx = c.getContext();
    // Artwork is drawn by the browser. Menus still generate the real hit areas.
    for (const k of ['draw', 'rain', 'poles', 'puddles', 'tree', 'splash']) world.Scenes[k] = noop;
    world.Scenes.img = () => null; world.Scenes.fx = () => false;
    world.Cars.draw = noop; world.Cars.logo = noop;
    G.snapshot = G.dropSnap = noop;
    G.save = save ? JSON.parse(JSON.stringify(save)) : world.Save.fresh();
    G.mode = 'home'; G.profile = profile; G.dt = 1 / 60;
    world.Save.write = noop;
    this.draw();
  }
  draw() {
    const G = this.G;
    G.ui = [];
    if (G.mode === 'race') G.Race.draw();
    else if (G.mode === 'libre') G.Libre.draw();
    else (G.screens[G.mode] || G.screens.home)();
  }
  tick(dt) {
    // Only the process monotonic clock supplies dt, never the network protocol.
    const G = this.G;
    G.dt = Math.min(0.05, Math.max(0, dt)); G.clock += G.dt;
    if (G.mode === 'race') G.Race.update(G.dt);
    else if (G.mode === 'libre') G.Libre.update(G.dt);
    const before = G.mode; this.draw();
    if (before !== G.mode) G.modeAt = G.clock;
    this.revision++;
  }
  input(m) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) throw Error('Control inválido');
    const allowed = { down: ['type', 'x', 'y', 'id', 'mode'], move: ['type', 'x', 'mode'], up: ['type', 'id', 'mode'], key: ['type', 'key', 'down', 'mode'], blur: ['type', 'mode'], visit: ['type', 'code', 'mode'] }[m.type];
    if (!allowed || Object.keys(m).some(k => !allowed.includes(k))) throw Error('Control inválido');
    const G = this.G;
    // Reject stale taps from a screen that has already changed.
    if (m.mode !== G.mode) return;
    const id = m.id;
    if (['up', 'down'].includes(m.type) && !Number.isSafeInteger(id)) throw Error('Control inválido');
    if (['down', 'move'].includes(m.type) && (!Number.isFinite(m.x) || m.x < 0 || m.x > 640)) throw Error('Control inválido');
    if (m.type === 'down' && (!Number.isFinite(m.y) || m.y < 0 || m.y > 360)) throw Error('Control inválido');
    if (m.type === 'key') {
      if (!KEYS.has(m.key) || typeof m.down !== 'boolean') throw Error('Tecla inválida');
      if (G.mode === 'race') G.Race.key(m.key, m.down);
      if (G.mode === 'libre') G.Libre.key(m.key, m.down);
    } else if (m.type === 'down') {
      this.draw();
      const b = [...G.ui].reverse().find(b => m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h);
      if (b) { if (b.drag) { this.drag = b.drag; b.drag(m.x); } else b.go(); }
      else if (G.mode === 'race') G.Race.press(m.x, m.y, id);
      else if (G.mode === 'libre') G.Libre.press(m.x, m.y, id);
    } else if (m.type === 'move') { if (this.drag) this.drag(m.x); }
    else if (m.type === 'up') {
      this.drag = null;
      if (G.mode === 'race') G.Race.release(id);
      if (G.mode === 'libre') G.Libre.release(id);
    } else if (m.type === 'blur') this.release();
    else if (m.type === 'visit') {
      if (['race', 'libre'].includes(G.mode) || typeof m.code !== 'string' || m.code.length > 20000) throw Error('Código inválido');
      const visit = G.Nave.decode(m.code); if (!visit) throw Error('Código inválido');
      G.mode = 'nave'; G.Nave.ui.visit = visit; G.Nave.ui.page = 0;
    }
    this.draw(); this.revision++;
  }
  release() {
    this.drag = null;
    if (this.G.Race.R) {
      this.G.Race.release('key');
      for (let id = 0; id < 32; id++) this.G.Race.release(id);
      this.G.Race.releaseAll();
    }
    const input = this.G.Libre.input; input.gas = input.brake = false; input.ids = {};
  }
  saveJSON() { return JSON.stringify(this.G.save); }
  snapshot() {
    const G = this.G;
    return JSON.parse(JSON.stringify({ type: 'state', revision: this.revision, mode: G.mode, clock: G.clock, backTo: G.backTo,
      save: G.save, screen: G.ScreenUI, workshop: G.WorkshopUI, storyUI: G.Story.ui, nave: G.Nave.ui,
      race: G.Race.R, raceInput: G.Race.input, libre: G.Libre.R, libreInput: G.Libre.input, toast: G.toastMsg, effects: this.effects.splice(0) }));
  }
}
module.exports = { Game };
