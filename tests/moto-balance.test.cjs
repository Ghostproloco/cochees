const {test}=require('node:test'),assert=require('node:assert/strict');
const {contact}=require('../js/moto-balance.js');
function simulate(dt,control,duration){
  const b={vx:25,w:.2,plate:0},limit=1.19;let crashed=false,t=0;
  for(;t<duration&&!crashed;t+=dt){b.w=.2;crashed=contact(b,control(t),dt,limit+.002,limit).crash;}
  return {b,crashed,t};
}
test('la placa cede si se tira sin corregir y el resultado no depende del paso de tiempo',()=>{
  const times=[1/30,1/60,1/120].map(dt=>{const r=simulate(dt,()=>({up:true,gas:true}),3);assert.ok(r.crashed);return r.t;});
  assert.ok(Math.max(...times)-Math.min(...times)<.05);
});
test('un roce largo con correcciones no obliga a caer; el freno recupera una sobrecarga',()=>{
  const r=simulate(1/60,t=>t%1<.35?{up:true,gas:true}:{down:true},12);assert.equal(r.crashed,false);
  const b={vx:15,w:.2,plate:.5,plateLoad:.9};
  const result=contact(b,{down:true},.1,1.2,1.19);assert.equal(result.crash,false);assert.ok(b.plateLoad<.7);assert.ok(b.w<0);
});
test('un golpe muy fuerte cae y abandonar el roce elimina contacto y descarga',()=>{
  const b={vx:15,w:4,plateLoad:.8};assert.ok(contact(b,{},1/60,1.2,1.19).crash);
  b.w=0;contact(b,{},.5,1,1.19);assert.equal(b.plate,0);assert.equal(b.plateLoad,0);
});
