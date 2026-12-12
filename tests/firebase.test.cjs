const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,getDocs,collection,updateDoc,serverTimestamp,deleteDoc}=require('firebase/firestore');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('reglas: dueño, monedas, edad, incrementos, revisión y datos privados',{skip:!process.env.FIRESTORE_EMULATOR_HOST,timeout:60000},async t=>{
 const env=await initializeTestEnvironment({projectId:'demo-redline-rush',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});t.after(()=>env.cleanup());
 const uid='owner-'+Date.now(),db=env.authenticatedContext(uid).firestore(),ref=doc(db,'cloudSaves',uid);
 const data={v:1,profile:{name:'Piloto',age:22},save:{v:1,money:8000,gems:60,cars:{lince:{look:{body:'lince'},up:{}}},cur:'lince',stats:{races:0,wins:0,earned:0}},rev:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
 await assertSucceeds(setDoc(ref,data));
 for(const c of [env.unauthenticatedContext(),env.authenticatedContext('stranger')]){await assertFails(getDoc(doc(c.firestore(),'cloudSaves',uid)));await assertFails(setDoc(doc(c.firestore(),'cloudSaves',uid),data));}
 await assertFails(getDocs(collection(db,'cloudSaves')));
 await assertFails(updateDoc(ref,{profile:{name:'Otro',age:22},rev:2,updatedAt:serverTimestamp()}));
 await sleep(1100);
 const current=(await getDoc(ref)).data(), next={...current.save,money:5500};
 await assertSucceeds(updateDoc(ref,{save:next,rev:2,updatedAt:serverTimestamp()}));
 assert.equal((await getDoc(ref)).data().save.money,5500);
 await sleep(1100);
 await assertFails(updateDoc(ref,{save:{...next,money:-1},rev:3,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref,{save:{...next,money:1000000000},rev:3,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref,{save:{...next,gems:999999},rev:3,updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref,{save:next,rev:2,updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(ref,{save:{...next,money:6700},rev:3,updatedAt:serverTimestamp()}));
 const invalid=doc(env.authenticatedContext('invalid').firestore(),'cloudSaves','invalid');
 await assertFails(setDoc(invalid,{...data,profile:{name:'Piloto',age:0}}));
 // v0.52: borrar la cuenta: solo el dueño puede borrar su partida
 await assertFails(deleteDoc(doc(env.authenticatedContext('stranger').firestore(),'cloudSaves',uid)));
 await assertSucceeds(deleteDoc(ref)); assert.equal((await getDoc(ref)).exists(),false);
});
