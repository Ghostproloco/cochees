// v2.0 · ECONOMÍA: se empieza con 0 €, repetir paga cada vez menos y nunca más de 1.300 €/min, los modos pagan parecido y nadie pierde lo suyo.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs'),V=require('./navegador.cjs');
test('repetir paga menos cada vez y nunca pasa del tope',{timeout:60000},async()=>{
  const T=await taller({partida:'llena'});
  try{const o=await T.p.evaluate(()=>{const E=G.Eco,d=Motos.data();d.eco={l:[]};const L=[];for(let i=0;i<12;i++){const r={};L.push([E.paga(r,'arr3',12,1.3),E.extra(r,1e9,1e9),r.topeM]);}
      const lim=L.map(x=>x[0]/(24/60)),otra=E.paga({},'cab',12,1.3);const K=E.K.base;E.K.base=1e6;const r={},t=E.paga(r,'z',12,1.3),x=E.extra(r,t,1e9);E.K.base=K;return {L:L.map(x=>x[0]),lim,otra,t,x,tope:r.topeM};});
    for(let i=1;i<o.L.length;i++)assert.ok(o.L[i]<=o.L[i-1]);assert.ok(o.L[11]<=o.L[0]*0.55);assert.ok(Math.max(...o.lim)<=1300);assert.ok(o.otra>o.L[11]*1.5);
    assert.ok(o.t+o.x<=1300*24/60+10);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('de verdad: 6 arrancones seguidos al mismo rival no pasan de 1.300 €/min',{timeout:90000},async()=>{
  const T=await taller({partida:'media'});
  try{const o=await T.p.evaluate(()=>{G.toast=()=>{};Motos.data().liga=16;const R=[];for(let i=0;i<6;i++){const r=PILOTO.corre({moto:'naked400',up:{escape:3,carbu:3,vari:3,gomas:3,cilindro:3,encendido:3},modo:'arr',opt:{rival:15},piloto:'bueno',semilla:7+i});R.push((r.money||0)/(r.t+12)*60);}return R;});
    assert.ok(Math.max(...o)<=1310,o.join());assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('empezar de cero y calendario que no se reinicia; sin cambio de diamantes por dinero',{timeout:60000},async()=>{
  const T=await taller({partida:'nueva'});
  try{const o=await T.p.evaluate(()=>{const r={fresh:Save.fresh().money};G.save.daily={day:Save.dayOf(Date.now()-5*864e5),streak:3};Save.daily();r.pend=G.save.daily.pend;r.streak=G.save.daily.streak;
      G.abrirTienda('dinero','home');G.ui=[];const t=[];const B=G.text;G.text=(...a)=>{t.push(String(a[0]));return B(...a);};G.screens.tienda();G.text=B;r.txt=t.join('|');return r;});
    assert.equal(o.fresh,0);assert.ok(!/DINERO|VIP|−85|SOLO UNA VEZ/.test(o.txt),o.txt);assert.deepEqual([o.streak,o.pend],[4,3]);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
for(const partida of ['nueva','media','llena'])test('partida '+partida+' conserva dinero, diamantes y motos',{timeout:60000},async()=>{
  const T=await taller({partida}),v=V.partida(partida);
  try{const o=await T.p.evaluate(()=>{Motos.sanitize(G.save);return {m:G.save.money,g:G.save.gems,k:Object.keys(G.save.moto.own)};});assert.ok(o.m>=v.money);assert.ok(o.g>=v.gems);for(const k in v.moto.own)assert.ok(o.k.includes(k));}finally{await T.cerrar();}
});
