import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {snapshot,checkpoint,merge,reconcile}=createRequire(import.meta.url)('./merge.js');
const make=(words=[],dates=[],speed=1)=>snapshot({book:words.map(w=>[w,'中文']),history:dates.map(started=>({started})),start:'2026/12/20',speed});
test('first sign in combines completed lessons and ignores secrets and pending sessions',()=>{
 const data=merge(null,make(['Hello'],[1,2]),make(['hello','later'],[2,3],0.75));
 assert.deepEqual(data.history.map(h=>h.started),[3,2,1]);
 assert.equal(data.book.length,2);assert.equal(data.settings.speed,0.75);
 const local=snapshot({...make(),session:{log:['test']},endpoint:'secret',accessCode:'private'});
 for(const k of ['session','endpoint','accessCode'])assert.ok(!(k in local));
});
test('offline edits do not bring back words removed elsewhere',()=>{
 const base=checkpoint(make(['a','b']));
 const result=merge(base,make(['a','c'],[1]),make(['b','d'],[2]));
 assert.deepEqual(result.book.map(w=>w[0]).sort(),['c','d']);
 assert.deepEqual(result.history.map(h=>h.started),[2,1]);
});
test('retry concurrent updates without overwriting another device',async()=>{
 const base=checkpoint(make(['hello'],[4]));
 let attempts=0;
 const store={
   load:async()=>({revision:attempts,data:attempts?make(['phone'],[4,5]):make(['hello'],[4])}),
   replace:async revision=>{attempts++;return revision===1}
 };
 const result=await reconcile(store,base,make(['hello','laptop'],[4,6],1.2));
 assert.equal(attempts,2);assert.equal(result.settings.speed,1.2);
 assert.deepEqual(result.history.map(h=>h.started),[6,5,4]);
 assert.deepEqual(result.book.map(w=>w[0]),['laptop','phone']);
});
test('an unreachable server never results in a write',async()=>{
 let writes=0;
 const store={load:async()=>{throw Error('offline')},replace:async()=>writes++};
 await assert.rejects(reconcile(store,null,make()),/offline/);
 assert.equal(writes,0);
});
test('keep the newest placement across devices, even if one has no test',()=>{
  const a=make(),b=make();
  a.placement={at:100,talk:0,ear:2};
  assert.deepEqual(merge(null,b,a).placement,a.placement);
  b.placement={at:101,talk:1,ear:0};
  assert.deepEqual(merge(null,b,a).placement,b.placement);
  assert.deepEqual(merge(null,a,b).placement,b.placement);
});
test('the newest difficulty feedback survives remote and local merging',()=>{
  const local=make([], [9]),remote=make([], [9]);
  Object.assign(local.history[0],{effort:0,effortAt:200});
  Object.assign(remote.history[0],{effort:1,effortAt:100});
  for(const [a,b] of [[local,remote],[remote,local]])assert.equal(merge(null,a,b).history[0].effort,0);
});
