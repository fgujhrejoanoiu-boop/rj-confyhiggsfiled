"use strict";
(() => {
  const ENDPOINT="/api/v2/r17/e2ee-prerelease-vault";
  const FORMAT="client_aes_gcm_v2_aad";
  const $=id=>document.getElementById(id);
  let epoch=0, busy=false;
  const buttons=["upload","download","newAsset"];
  function status(text){ $("status").textContent=text; }
  function context(){
    const tenant=$("tenant").value, vault=$("vault").value, asset=$("asset").value;
    if (!tenant || tenant.length>128 || vault.length<3 || vault.length>128 ||
        asset.length<3 || asset.length>128 || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(asset)) throw Error("Invalid scope or opaque asset ID.");
    const credential=$("apiKey").value.trim();
    if(!credential) throw Error("API credential required.");
    const headers={"Content-Type":"application/json"};
    if(credential.startsWith("Bearer ")) headers.Authorization=credential;
    else headers["X-API-Key"]=credential;
    return {tenant,vault,asset,headers,epoch};
  }
  function current(c){if(c.epoch!==epoch) throw Error("Scope changed; operation discarded.");}
  function b64(bytes){return btoa(String.fromCharCode(...bytes));}
  function decode(text){
    if(typeof text!=="string" || text.length>21868) throw Error("Invalid envelope.");
    const raw=Uint8Array.from(atob(text),v=>v.charCodeAt(0));
    if(b64(raw)!==text) throw Error("Invalid canonical base64.");
    return raw;
  }
  async function key(){
    const rawText=$("key").value; $("key").value="";
    if(!window.isSecureContext || !crypto.subtle) throw Error("Secure context required.");
    const raw=decode(rawText);
    try{
      if(raw.length!==32) throw Error("Expected 32-byte AES key.");
      return await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);
    }finally{raw.fill(0);}
  }
  function aad(c){return new TextEncoder().encode(JSON.stringify(["r17-f66-v2",c.tenant,c.vault,c.asset]));}
  function checkRecord(data,c){
    if(data.tenant_id!==c.tenant || !data.payload ||
       data.payload.vault_id!==c.vault || data.payload.asset_name!==c.asset ||
       data.payload.envelope_format!==FORMAT || data.payload.aad_tenant_id!==c.tenant || data.status!=="envelope_stored") throw Error("Record scope or format mismatch.");
  }
  async function upload(){
    const c=context(), file=$("file").files[0];
    $("file").value="";
    if(!file || file.size<1 || file.size>16384) throw Error("Choose a 1–16,384 byte file.");
    const k=await key(); current(c);
    const plain=new Uint8Array(await file.arrayBuffer());
    let cipher;
    const nonce=crypto.getRandomValues(new Uint8Array(12));
    try{
      current(c);
      cipher=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce,additionalData:aad(c),tagLength:128},k,plain));
    }finally{plain.fill(0);}
    current(c);
    const body={vault_id:c.vault,asset_name:c.asset,envelope_format:FORMAT,aad_tenant_id:c.tenant,nonce_b64:b64(nonce),ciphertext_b64:b64(cipher)};
    const response=await fetch(ENDPOINT,{method:"POST",headers:{...c.headers,"Idempotency-Key":"vault-v2-"+c.asset},body:JSON.stringify(body),cache:"no-store"});
    if(!response.ok) throw Error("Upload rejected.");
    const data=await response.json(); current(c); checkRecord(data,c);
    if(data.payload.nonce_b64!==body.nonce_b64 || data.payload.ciphertext_b64!==body.ciphertext_b64) throw Error("Stored envelope mismatch.");
    $("record").value=data.id;
    status("Encrypted envelope stored. Record ID: "+data.id);
  }
  async function download(){
    const c=context(), id=$("record").value.trim();
    if(!id || id.length>128) throw Error("Record ID required.");
    const k=await key(); current(c);
    const response=await fetch(ENDPOINT+"/"+encodeURIComponent(id),{headers:c.headers,cache:"no-store"});
    if(!response.ok) throw Error("Retrieval rejected.");
    const data=await response.json(); current(c); checkRecord(data,c);
    const nonce=decode(data.payload.nonce_b64), cipher=decode(data.payload.ciphertext_b64);
    if(nonce.length!==12 || cipher.length<17 || cipher.length>16400) throw Error("Invalid envelope.");
    const plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:nonce,additionalData:aad(c),tagLength:128},k,cipher));
    try{
      current(c);
      const url=URL.createObjectURL(new Blob([plain],{type:"application/octet-stream"}));
      const a=document.createElement("a"); a.href=url;a.download="vault-"+c.asset+".bin";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      status("Authenticated ciphertext decrypted locally.");
    }finally{plain.fill(0);}
  }
  async function run(operation){
    if(busy)return;
    busy=true;buttons.forEach(id=>$(id).disabled=true);
    status("Working locally…");
    try{await operation();}
    catch{status("Operation rejected. Check scope, format, key and permissions.");}
    finally{$("key").value="";busy=false;buttons.forEach(id=>$(id).disabled=false);}
  }
  for(const id of ["apiKey","tenant","vault","asset","record"]){
    $(id).addEventListener("input",()=>{epoch++;$("key").value="";});
  }
  $("newAsset").addEventListener("click",()=>{epoch++;$("key").value="";$("asset").value=crypto.randomUUID();});
  $("upload").addEventListener("click",()=>run(upload));
  $("download").addEventListener("click",()=>run(download));
})();
