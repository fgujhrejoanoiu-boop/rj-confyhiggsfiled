// Explicit actual Chromium check against a local fixture HTTP server.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium as playwright } from 'playwright-core';
import chromium from '@sparticuz/chromium';

const bytes=await readFile(new URL('../../api_server/web_console/r17_f34_queue.mjs',import.meta.url));
const server=createServer((req,res)=>{
  if(req.url==='/console/r17/f34/queue.mjs'){
    res.writeHead(200,{'Content-Type':'text/javascript'});res.end(bytes);
  }else{res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><title>Queue fixture</title>');}
});
const external=process.env.R17_TEST_BASE_URL;
if(!external)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
  const context=await browser.newContext();
  const page=await context.newPage();
  const url=external ? external+'/console/r17/f34' : 'http://127.0.0.1:'+server.address().port;
  await page.goto(url);
  const run=fn=>page.evaluate(fn);
  const receipt=await run(async()=>{
    const {OfflineMutationQueue}=await import('/console/r17/f34/queue.mjs');
    // Fixture key only; real keys must come from authenticated session key provisioning.
    const key=await crypto.subtle.importKey('raw',new Uint8Array(32).fill(9),'AES-GCM',false,['encrypt','decrypt']);
    const queue=await OfflineMutationQueue.open({tenant:'tenantA',actor:'alice',device:'phone',key});
    const m={id:'m1',resourceId:'item1',expectedVersion:2,title:'Private draft'};
    const [a,b]=await Promise.all([queue.enqueue(m),queue.enqueue(m)]);
    if(a.replay===b.replay)throw Error('Expected one replay');
    const items=await queue.list();
    if(items.length!==1||items[0].item.title!==m.title)throw Error('Missing mutation');
    let rejected=false;try{await queue.enqueue({...m,title:'different'});}catch{rejected=true;}
    if(!rejected)throw Error('Duplicate conflict allowed');
    const tx=queue.db.transaction('mutations','readonly');
    const row=await new Promise((res,rej)=>{const r=tx.objectStore('mutations').get([queue.scope,'m1']);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
    if('title' in row || new TextDecoder().decode(row.cipher).includes(m.title))throw Error('Plaintext stored');
    queue.close();
    return {id:a.id,hash:a.hash};
  });
  await page.reload();
  // Load the module on the refreshed page before going offline.
  await run(async()=>{window.Queue=(await import('/console/r17/f34/queue.mjs')).OfflineMutationQueue;});
  await context.setOffline(true);
  const final=await page.evaluate(async receipt=>{
    const key=await crypto.subtle.importKey('raw',new Uint8Array(32).fill(9),'AES-GCM',false,['encrypt','decrypt']);
    const scope={tenant:'tenantA',actor:'alice',device:'phone',key};
    const q=await window.Queue.open(scope);
    const wrong=await window.Queue.open({...scope,tenant:'tenantB'});
    if((await wrong.list()).length!==0)throw Error('Tenant leak');
    wrong.close();
    if((await q.list()).length!==1)throw Error('Reload lost data');
    const wrongKey=await crypto.subtle.importKey('raw',new Uint8Array(32).fill(7),'AES-GCM',false,['encrypt','decrypt']);
    const other=await window.Queue.open({...scope,key:wrongKey});
    let denied=false;try{await other.list();}catch{denied=true;}other.close();
    if(!denied)throw Error('Wrong key accepted');
    let mismatch=false;try{await q.acknowledge({...receipt,hash:'0'.repeat(64)});}catch{mismatch=true;}
    if(!mismatch||(await q.list()).length!==1)throw Error('Bad receipt removed entry');
    // A synthetic receipt is only a fixture. No network or server sync asserted.
    await q.acknowledge(receipt);
    await q.enqueue({id:'m2',resourceId:'item2',expectedVersion:1,title:'Offline'});
    const rows=await q.list();
    const tx=q.db.transaction('mutations','readwrite'), store=tx.objectStore('mutations');
    const row=await new Promise((res,rej)=>{const r=store.get([q.scope,'m2']);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
    new Uint8Array(row.cipher)[0]^=1;store.put(row);
    await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
    let tamper=false;try{await q.list();}catch{tamper=true;}
    if(!tamper)throw Error('Ciphertext corruption accepted');
    q.close();
    return rows.map(x=>x.item.title);
  },receipt);
  assert.deepEqual(final,['Offline']);
  console.log('Real Chromium IndexedDB/WebCrypto: concurrent replay, reload, offline enqueue, wrong-key and tenant denial, exact receipt verified.');
}finally{if(browser)await browser.close();if(!external)await new Promise(resolve=>server.close(resolve));}
