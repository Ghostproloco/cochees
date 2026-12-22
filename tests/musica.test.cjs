// v2.0 · Música: los 5 temas se calculan, cierran bien el bucle, suenan parejos, y en el juego entran y se callan cuando toca.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs');
test('5 temas: 4 capas, bucle exacto, sin saturar y parejos de volumen',{timeout:90000},async()=>{
  const T=await taller({query:'?musica=todo'});
  try{const o=await T.p.evaluate(async()=>{const L=[];for(const id in G.Musica.TEMAS){const X=await G.Musica.calcula(id,22050);const n=X.n;L.push({id,dur:X.dur,bpm:G.Musica.TEMAS[id].bpm,c:X.C.map(d=>{let p=0,e=0,nan=0;for(const v of d){if(!(v===v))nan++;p=Math.max(p,Math.abs(v));e+=v*v}return{p,r:Math.sqrt(e/n),nan,salto:Math.abs(d[0]-d[n-1])}})});}return L;});
    assert.equal(o.length,5);for(const t of o){assert.ok(Math.abs(t.dur-32*60/t.bpm)<1e-6);assert.equal(t.c.length,4);for(const k of t.c){assert.equal(k.nan,0);assert.ok(k.p<=0.76&&k.r>0.05&&k.r<0.15,t.id+JSON.stringify(k));assert.ok(k.salto<0.1,t.id+' corte '+k.salto);}}assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('en carrera suena la del barrio (solo la base hasta el visto bueno), y se calla en el menú o si la apagas',{timeout:60000},async()=>{
  const T=await taller();
  try{const o=await T.p.evaluate(async()=>{const R={},es=ms=>new Promise(k=>setTimeout(k,ms)),M=G.Musica;Snd.init();G.save.sound=true;G.save.musica=true;Snd.setOn(true);G.save.tut.lec=1;
      Motos.start('arr',{rival:0});R.quiere=M.tema(G.Moto.state);for(let i=0;i<120&&!M.suena;i++)await es(100);R.suena=M.suena;R.aprobada=M.APROBADA;for(let i=0;i<200;i++)G.Moto.update(1/60);
      Snd.music(true);R.menu=M.suena;G.save.musica=false;Motos.start('arr',{rival:0});await es(600);R.apagada=M.suena;R.jefe=M.tema({mode:'arr',opt:{rival:15}});return R;});
    assert.equal(o.suena,o.quiere);assert.equal(o.aprobada,false);assert.equal(o.menu,null);assert.equal(o.apagada,null);assert.equal(o.jefe,'jefe');assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
