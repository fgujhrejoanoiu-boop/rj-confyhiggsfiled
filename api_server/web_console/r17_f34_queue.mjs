// Encrypted local mutation queue. No network dispatch or stored credentials.
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', {fatal:true});
const LABEL = /^[a-zA-Z0-9_.:-]{1,128}$/;
const MAX = 100, MAX_BYTES = 16384;
const hex = bytes => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');
const digest = async bytes => hex(await crypto.subtle.digest('SHA-256',bytes));
function label(x) { if (typeof x !== 'string' || !LABEL.test(x)) throw Error('Invalid queue scope or ID'); return x; }
function req(r) { return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
function done(tx) { return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error??Error('Queue transaction aborted'));tx.onerror=()=>reject(tx.error);}); }
function exactKeys(obj, keys) {
  return obj && typeof obj==='object' && !Array.isArray(obj)
    && JSON.stringify(Object.keys(obj).sort())===JSON.stringify([...keys].sort());
}
function mutation(input) {
  // Narrow queue contract: rename a workspace item, not arbitrary URLs/actions.
  if (!exactKeys(input,['id','resourceId','expectedVersion','title']) ||
      !Number.isSafeInteger(input.expectedVersion) || input.expectedVersion<1 ||
      typeof input.title!=='string' || !input.title.trim() || input.title.length>512)
    throw Error('Invalid mutation');
  return {id:label(input.id),resourceId:label(input.resourceId),expectedVersion:input.expectedVersion,title:input.title};
}
export class OfflineMutationQueue {
  static async open({tenant,actor,device,key}) {
    if (!key || key.type!=='secret' || key.extractable || key.algorithm.name!=='AES-GCM'
        || key.algorithm.length!==256 || !key.usages.includes('encrypt') || !key.usages.includes('decrypt'))
      throw Error('Non-extractable AES-256-GCM key required');
    const scope=JSON.stringify([label(tenant),label(actor),label(device)]);
    const r=indexedDB.open('r17-f34-offline-queue',1);
    r.onupgradeneeded=()=>{
      const store=r.result.createObjectStore('mutations',{keyPath:['scope','id']});
      store.createIndex('scope','scope',{unique:false});
    };
    const db=await req(r);
    db.onversionchange=()=>db.close();
    return new OfflineMutationQueue(db,scope,key);
  }
  constructor(db,scope,key){this.db=db;this.scope=scope;this.key=key;}
  close(){this.db.close();}
  aad(id,hash){return enc.encode(JSON.stringify(['r17-f34-v1',this.scope,id,hash]));}
  async enqueue(input){
    const item=mutation(input);
    const plain=enc.encode(JSON.stringify(item));
    if(plain.length>MAX_BYTES)throw Error('Mutation too large');
    const hash=await digest(plain);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:this.aad(item.id,hash)},this.key,plain);
    const tx=this.db.transaction('mutations','readwrite'), completed=done(tx);
    try {
      const store=tx.objectStore('mutations');
      const previous=await req(store.get([this.scope,item.id]));
      if(previous){
        if(previous.hash!==hash)throw Error('Mutation ID conflict');
        await completed;
        return {id:item.id,hash,replay:true};
      }
      if(await req(store.index('scope').count(this.scope))>=MAX)throw Error('Queue full');
      await req(store.add({scope:this.scope,id:item.id,hash,iv,cipher,created:Date.now()}));
      await completed;
      return {id:item.id,hash,replay:false};
    } catch(err){try{tx.abort();}catch{} await completed.catch(()=>{});throw err;}
  }
  async list(){
    const tx=this.db.transaction('mutations','readonly'), completed=done(tx);
    const rows=await req(tx.objectStore('mutations').index('scope').getAll(this.scope,MAX+1));
    await completed;
    if(rows.length>MAX)throw Error('Queue bounds exceeded');
    const output=[];
    for(const row of rows.sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id))){
      if(row.scope!==this.scope||!(row.cipher instanceof ArrayBuffer)||row.cipher.byteLength>MAX_BYTES+16)
        throw Error('Stored mutation malformed');
      const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:this.aad(row.id,row.hash)},this.key,row.cipher);
      const item=mutation(JSON.parse(dec.decode(plain)));
      if(item.id!==row.id||await digest(plain)!==row.hash)throw Error('Stored mutation mismatch');
      output.push({item,hash:row.hash});
    }
    return output;
  }
  // Call only after the application's authenticated sync service confirms
  // this exact mutation ID and digest. No synthetic success or deletion on failure.
  async acknowledge(receipt){
    if(!exactKeys(receipt,['id','hash'])||typeof receipt.hash!=='string'||!/^[a-f0-9]{64}$/.test(receipt.hash))
      throw Error('Invalid receipt');
    const id=label(receipt.id);
    const tx=this.db.transaction('mutations','readwrite'), completed=done(tx);
    try{
      const store=tx.objectStore('mutations'), row=await req(store.get([this.scope,id]));
      if(!row||row.hash!==receipt.hash)throw Error('Receipt mismatch');
      await req(store.delete([this.scope,id]));
      await completed;
    }catch(err){try{tx.abort();}catch{} await completed.catch(()=>{});throw err;}
  }
}
