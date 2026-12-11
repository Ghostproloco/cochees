'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Game } = require('./game');
const { profileInput } = require('./index');
function tap(g, x, y) { g.input({ type: 'down', x, y, id: 1, mode: g.G.mode }); }
test('all menus render on the trusted server', () => {
  const game = new Game(null, { name: 'Piloto', age: 22 });
  for (const mode of Object.keys(game.G.screens)) {
    if (mode === 'vs') continue;
    game.G.mode = mode; game.draw(); assert.ok(game.G.ui.length);
  }
});
test('all custom tabs render and hood/diesel purchases persist', () => {
  const g=new Game(null,{name:'Piloto',age:22});g.G.mode='custom';
  for(const tab of ['pintura','llantas','vinilos','kit','piezas','motor','escape','mejoras','reloj']) {g.G.ScreenUI.tab=tab;g.draw();}
  g.G.save.money=20000;assert.equal(g.context.Save.outlet('capo'),true);assert.equal(g.G.save.money,15500);
  assert.equal(g.context.Save.part('engine','diesel'),true);assert.equal(g.G.save.money,3000);
  assert.equal(g.context.Cars.spec('lince',g.context.Save.car().up).limiter,5400);assert.equal(g.context.Save.car().look.diesel,true);
});
test('starts with legitimate funds and ignores client money, rewards and time', () => {
  const game = new Game(null, { name: 'Piloto', age: 22 });
  assert.equal(game.G.save.money, 8000);
  const before = game.saveJSON();
  for (const m of [{ type: 'save', money: 999999 }, { type: 'win' }, { type: 'tick', dt: 100000 },
    { type: 'down', id: 1, x: 1, y: 1, mode: 'home', money: 999999 }]) assert.throws(() => game.input(m));
  assert.equal(game.saveJSON(), before);
});
test('purchases charge the server catalogue exactly once, insufficient funds cannot buy', () => {
  const game = new Game(null, { name: 'Piloto', age: 22 });
  game.G.mode = 'dealer'; game.G.ScreenUI.dealer = 0; game.draw();
  const initial = game.G.save.money;
  // cheapest vehicle is not owned; the current Lince is selected separately.
  const id = Object.keys(game.context.Cars.BODIES).sort((a,b) => game.context.Cars.BODIES[a].price - game.context.Cars.BODIES[b].price).find(id => !game.G.save.cars[id]);
  const ids = Object.keys(game.context.Cars.BODIES).sort((a,b) => game.context.Cars.BODIES[a].price - game.context.Cars.BODIES[b].price);
  game.G.ScreenUI.dealer = ids.indexOf(id); game.draw();
  const price = game.context.Cars.BODIES[id].price; tap(game, 500, 270);
  assert.equal(game.G.save.money, initial - price); assert.ok(game.G.save.cars[id]);
  assert.equal(game.context.Save.buy(id), false); assert.equal(game.G.save.money, initial - price);
  const expensive = ids.at(-1); assert.equal(game.context.Save.buy(expensive), false); assert.ok(!game.G.save.cars[expensive]);
  const restored = new Game(JSON.parse(game.saveJSON()), game.G.profile);
  assert.equal(restored.G.save.money, initial - price); assert.ok(restored.G.save.cars[id]);
});
test('a completed race rewards only once; clock advances only through server ticks', () => {
  const game = new Game(null, { name: 'Piloto', age: 22 });
  game.G.tutorialRace(); game.G.Race.R.o.tutorial = false;
  let shifted = 0;
  for (let i=0; i<15000 && game.G.Race.R.phase !== 'done'; i++) {
    const r = game.G.Race.R;
    if (r.phase === 'race' && !r.me.launched) game.input({ type:'key', key:' ', down:true, mode:'race' });
    if (r.me.rpm > 6800 && r.me.gear !== shifted) { shifted = r.me.gear; game.input({ type:'key',key:'e',down:true,mode:'race' }); }
    game.tick(1/60);
  }
  assert.equal(game.G.Race.R.phase, 'done'); assert.equal(game.G.save.stats.races, 1);
  const money = game.G.save.money; assert.ok(money > 8000);
  for(let i=0;i<60;i++)game.tick(1/60);
  assert.equal(game.G.save.money,money); assert.equal(game.G.save.stats.races,1);
});
test('daily reward cannot be replayed and profile data is validated', () => {
  const game = new Game(null, { name:'Piloto', age:22 });
  const gems = game.G.save.gems; assert.equal(game.context.Save.daily(),0); assert.equal(game.G.save.gems,gems);
  assert.deepEqual(profileInput({ name:'  Piloto_22 ', age:22 }),{ name:'Piloto_22',age:22 });
  for(const p of [{name:'<script>',age:22},{name:'X',age:20},{name:'Piloto',age:0},{name:'Piloto',age:22,money:999}]) assert.throws(()=>profileInput(p));
});
