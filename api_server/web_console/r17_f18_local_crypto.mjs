// Standalone local-only AES-GCM tool. Never sends plaintext, key or ciphertext.
const enc = new TextEncoder();
const dec = new TextDecoder("utf-8", {fatal:true});
const hex = bytes => Array.from(bytes, b=>b.toString(16).padStart(2,"0")).join("");
function fromHex(value, length) {
  if (typeof value !== "string" || value.length!==length*2 || !/^[0-9a-f]+$/i.test(value)) throw new Error("Invalid hex length or encoding");
  return Uint8Array.from(value.match(/../g), s=>parseInt(s,16));
}
function contextBytes(ctx) {
  const fields = ["tenantId","vaultId","keyId"].map(k=>{
    if (typeof ctx[k]!=="string" || !ctx[k].trim() || ctx[k].length>128) throw new Error("Invalid context");
    return ctx[k];
  });
  return enc.encode(JSON.stringify(["r17-f18-aesgcm-v1",...fields]));
}
const b64 = bytes => btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(""));
function unb64(s) {
  if(typeof s!=="string" || s.length>65536 || !s.length) throw new Error("Invalid ciphertext");
  const result=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  if(b64(result)!==s) throw new Error("Noncanonical ciphertext");
  return result;
}
export function generateKeyHex() {return hex(crypto.getRandomValues(new Uint8Array(32)));}
async function importKey(keyHex, usage) {
  const raw = fromHex(keyHex,32);
  try {return await crypto.subtle.importKey("raw",raw,"AES-GCM",false,[usage]);}
  finally {raw.fill(0);}
}
export async function encryptEnvelope(plaintext,keyHex,ctx) {
  const bytes=enc.encode(plaintext);
  if(!bytes.length || bytes.length>49152) throw new Error("Plaintext must be 1 to 49152 UTF-8 bytes");
  const nonce=crypto.getRandomValues(new Uint8Array(12));
  try {
    const combined=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce,additionalData:contextBytes(ctx),tagLength:128},await importKey(keyHex,"encrypt"),bytes));
    return {version:1,cipherSuite:"AES-256-GCM",nonceHex:hex(nonce),ciphertextB64:b64(combined.subarray(0,-16)),tagHex:hex(combined.subarray(-16))};
  } finally {bytes.fill(0);}
}
export async function decryptEnvelope(envelope,keyHex,ctx) {
  if(envelope?.version!==1 || envelope.cipherSuite!=="AES-256-GCM") throw new Error("Unsupported envelope");
  const cipher=unb64(envelope.ciphertextB64);
  const tag=fromHex(envelope.tagHex,16);
  const combined=new Uint8Array(cipher.length+16);combined.set(cipher);combined.set(tag,cipher.length);
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:fromHex(envelope.nonceHex,12),additionalData:contextBytes(ctx),tagLength:128},await importKey(keyHex,"decrypt"),combined));
  try {return dec.decode(plain);} finally {plain.fill(0);}
}
if(typeof document!=="undefined") {
  const $=id=>document.getElementById(id);
  const context=()=>({tenantId:$("tenant").value,vaultId:$("vault").value,keyId:$("keyId").value});
  const status=msg=>{$("status").textContent=msg;};
  $("generate").onclick=()=>{$("key").value=generateKeyHex();status("New random key. Save it securely outside this page.");};
  $("encrypt").onclick=async()=>{try{$("envelope").value=JSON.stringify(await encryptEnvelope($("plain").value,$("key").value,context()),null,2);$("plain").value="";status("Encrypted locally. Copy the envelope if needed.");}catch{status("Encryption failed. Check key, context and text.");}};
  $("decrypt").onclick=async()=>{try{$("plain").value=await decryptEnvelope(JSON.parse($("envelope").value),$("key").value,context());status("Decrypted locally.");}catch{$("plain").value="";status("Decryption failed; wrong key, context, or altered envelope.");}};
  $("clear").onclick=()=>{for(const id of ["key","plain","envelope"])$(id).value="";status("Cleared page fields.");};
}
