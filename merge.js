'use strict';
// Three-way merge. A missing word counts as a deletion only if this device
// previously saw it. Compare-and-swap protects the read/modify/write cycle.
const worktalkMerge = (() => {
  const key = line => line[0].trim().toLowerCase();
  const map = list => new Map(list.map(line => [key(line),line]));
  // JSONB can reorder object keys on a round trip.
  function equal(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
  }
  const prefs = ['tutor','speed','caption','feedback','mode','autoSave'];
  function snapshot(state) {
    const {book,history,start} = state;
    const settings=Object.fromEntries(prefs.map(k=>[k,state[k]]));
    return structuredClone({book,history,start,settings,...(state.placement?{placement:state.placement}:{})});
  }
  function merge(base, local, remote) {
    const prior=new Set((base?.words||[]));
    const incoming=map(remote.book), current=map(local.book);
    for(const word of prior) if(!current.has(word))incoming.delete(word);
    const added=local.book.filter(a=>!prior.has(key(a))&&!incoming.has(key(a)));
    const book=[...map(added).values(),...incoming.values()];
    const byDate=new Map(remote.history.map(h=>[h.started,h]));
    for(const h of local.history){
      const other=byDate.get(h.started);
      if(!other||(h.effortAt||0)>(other.effortAt||0))byDate.set(h.started,h);
    }
    const history=[...byDate.values()].sort((a,b)=>b.started-a.started);
    const start=[local.start,remote.start].filter(Boolean).sort((a,b)=>new Date(a)-new Date(b))[0];
    const settings={};
    for(const k of prefs){
      const changed=base?.settings&&local.settings[k]!==base.settings[k];
      settings[k]=changed?local.settings[k]:remote.settings?.[k]??local.settings[k];
    }
    const placement=(local.placement?.at||0)>(remote.placement?.at||0)?local.placement:remote.placement;
    return {book,history,start,settings,...(placement?{placement}:{})};
  }
  function checkpoint(data){return {words:data.book.map(key),settings:data.settings}}
  async function reconcile(store,base,local){
    for(let attempt=0;attempt<4;attempt++){
      const {data,revision}=await store.load();
      const result=merge(base,local,data);
      if(equal(result,data)||await store.replace(revision,result))return result;
    }
    throw new Error('concurrent writes');
  }
  return {snapshot,checkpoint,merge,reconcile,equal};
})();
if(typeof module!=='undefined')module.exports=worktalkMerge;
