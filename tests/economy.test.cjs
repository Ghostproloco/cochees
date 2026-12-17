const {test}=require('node:test');
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function fixture(){
  const stored=new Map(),G={save:{money:1000,gems:20,stats:{earned:0},unlocks:{},daily:{day:'',streak:0}}};
  const ctx=vm.createContext({G,window:{G},Date,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)}});
  vm.runInContext(fs.readFileSync(require.resolve('../js/save.js'),'utf8'),ctx);
  return {Save:ctx.window.Save,G,stored};
}
test('compras y premios rechazan negativos, NaN, texto, decimales y desbordamientos sin guardar',()=>{
  for(const method of ['spend','earn','gemsSpend','gemsEarn']) for(const value of [-1,NaN,Infinity,'10',undefined,0.5,Number.MAX_SAFE_INTEGER+1]){
    const {Save,G,stored}=fixture(),before=JSON.stringify(G.save);
    assert.equal(Save[method](value),false,`${method}(${String(value)})`);
    assert.equal(JSON.stringify(G.save),before);assert.equal(stored.size,0);
  }
});
test('una compra válida se descuenta, un saldo insuficiente no se descuenta y el premio se persiste',()=>{
  const {Save,G,stored}=fixture();
  assert.equal(Save.spend(750),true);assert.equal(Save.spend(251),false);
  assert.equal(Save.gemsSpend(12),true);assert.equal(Save.gemsSpend(9),false);
  assert.equal(Save.earn(100),true);assert.equal(Save.gemsEarn(3),true);
  assert.deepEqual(JSON.parse(stored.get('rr.save')),{money:350,gems:11,stats:{earned:100},unlocks:{},daily:{day:'',streak:0}});
  assert.equal(G.save.stats.earned,100);
});
test('un desbloqueo y un premio diario no se vuelven a cobrar al repetir la acción',()=>{
  const {Save,G}=fixture();
  assert.equal(Save.unlockGems('pista',7),true);assert.equal(Save.unlockGems('pista',7),true);
  assert.equal(G.save.gems,13);
  Save.clockOK=()=>true;
  assert.equal(Save.daily(),5);assert.equal(Save.daily(),0);assert.equal(G.save.gems,18);
});
test('un premio que desborda el saldo o el historial se rechaza completo',()=>{
  const {Save,G}=fixture();G.save.money=Number.MAX_SAFE_INTEGER;
  assert.equal(Save.earn(1),false);assert.equal(G.save.stats.earned,0);
  G.save.gems=Number.MAX_SAFE_INTEGER;assert.equal(Save.gemsEarn(1),false);
});
