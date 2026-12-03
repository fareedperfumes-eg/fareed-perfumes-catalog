// Owner-only helper for the calculator. Never prints codes. Codes are read from files, not argv.
//   node scripts/calc_tool.mjs rebuild  <codeFile> <newSource.html>            re-encrypt calc/payload.bin with the same key
//   node scripts/calc_tool.mjs change   <currentCodeFile> <newCodeFile> [apiBase]   change the shared code (calculator + admin)
import fs from 'fs'; import path from 'path'; import {webcrypto as c} from 'crypto';
const S=c.subtle,E=new TextEncoder(),DIR=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..','calc');
async function ks(ek,n,len){const out=new Uint8Array(len),cnt=Math.ceil(len/32);for(let j=0;j<cnt;j++){const d=new Uint8Array(20);d.set(n);d[16]=j>>>24;d[17]=(j>>>16)&255;d[18]=(j>>>8)&255;d[19]=j&255;const r=new Uint8Array(await S.sign('HMAC',ek,d));for(let t=0;t<32&&j*32+t<len;t++)out[j*32+t]=r[t]}return out}
async function keys(key){return[await S.importKey('raw',key.slice(0,32),{name:'HMAC',hash:'SHA-256'},false,['sign']),await S.importKey('raw',key.slice(32),{name:'HMAC',hash:'SHA-256'},false,['sign'])]}
async function dec(key,b){const n=b.slice(0,16),ct=b.slice(16,b.length-32),mac=b.slice(b.length-32);const[ek,mk]=await keys(key);const nc=new Uint8Array(n.length+ct.length);nc.set(n);nc.set(ct,n.length);const m=new Uint8Array(await S.sign('HMAC',mk,nc));let ok=true;for(let i=0;i<32;i++)if(m[i]!=mac[i])ok=false;if(!ok)throw new Error('bad');const st=await ks(ek,n,ct.length),o=new Uint8Array(ct.length);for(let i=0;i<ct.length;i++)o[i]=ct[i]^st[i];return o}
async function enc(key,pt){const n=c.getRandomValues(new Uint8Array(16)),[ek,mk]=await keys(key);const st=await ks(ek,n,pt.length),ct=new Uint8Array(pt.length);for(let i=0;i<pt.length;i++)ct[i]=pt[i]^st[i];const nc=new Uint8Array(n.length+ct.length);nc.set(n);nc.set(ct,n.length);const mac=new Uint8Array(await S.sign('HMAC',mk,nc)),out=new Uint8Array(16+ct.length+32);out.set(n);out.set(ct,16);out.set(mac,16+ct.length);return out}
async function bits(code,salt){const km=await S.importKey('raw',E.encode(code),'PBKDF2',false,['deriveBits']);return new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:300000},km,512))}
async function unwrap(w,code){return dec(await bits(code,w.slice(0,16)),w.slice(16))}
async function wrapKey(K,code){const salt=c.getRandomValues(new Uint8Array(16)),wb=await enc(await bits(code,salt),K),o=new Uint8Array(16+wb.length);o.set(salt);o.set(wb,16);return o}
const rd=f=>fs.readFileSync(f,'utf8').replace(/[\r\n]+$/,'');
async function currentKey(code,api){
  const cands=[];
  try{const r=await fetch(api+'/api/calc/wrap',{cache:'no-store'});const j=await r.json();if(j.wrap)cands.push(new Uint8Array(Buffer.from(j.wrap,'base64')))}catch(e){}
  cands.push(new Uint8Array(fs.readFileSync(path.join(DIR,'wrap.bin'))));
  for(const w of cands){try{return await unwrap(w,code)}catch(e){}}
  throw new Error('current code does not open the calculator');
}
const [,,cmd,a,b,api0]=process.argv,API=api0||'https://fareed-store-api.engsalaheldinahmed.workers.dev';
if(cmd==='rebuild'){
  const K=await currentKey(rd(a),API);
  const cur=await dec(K,new Uint8Array(fs.readFileSync(path.join(DIR,'payload.bin')))); // proves key
  fs.writeFileSync(path.join(DIR,'payload.bin'),await enc(K,new Uint8Array(fs.readFileSync(b))));
  console.log('payload rebuilt, old size',cur.length,'new size',fs.statSync(b).size);
}else if(cmd==='change'){
  const cur=rd(a),nxt=rd(b);if(nxt.length<8){console.log('new code must be at least 8 characters');process.exit(1)}
  const K=await currentKey(cur,API);const w=Buffer.from(await wrapKey(K,nxt)).toString('base64');
  const r=await fetch(API+'/api/calc/code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({current:cur,next:nxt,wrap:w})});
  console.log('status',r.status,JSON.stringify(await r.json()));
}else console.log('usage: rebuild|change');
