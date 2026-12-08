import {createHmac,createHash,timingSafeEqual,randomBytes} from 'node:crypto';
import {NextResponse} from 'next/server';
import {getAdminRecord,verifyAdminCredentials} from './admin-auth.js';

export const cookieName='devam_admin';
const limits=globalThis[Symbol.for('devam.rate')] ||= new Map();
export const reply=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
export function sameOrigin(req){const origin=req.headers.get('origin');if(!origin)return false;try{const configured=process.env.NEXT_PUBLIC_SITE_URL;if(configured)return new URL(origin).origin===new URL(configured).origin;const reqHost=req.headers.get('x-forwarded-host')||req.headers.get('host')||new URL(req.url).host;return new URL(origin).host===reqHost}catch{return false}}
export async function body(req){if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Error('Invalid content type');const reader=req.body?.getReader();if(!reader)throw new Error('Missing body');const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw new Error('Request too large')}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('Invalid request');return parsed}
export function limited(key,max,ms){const now=Date.now();if(limits.size>1000)for(const [k,v] of limits)if(v.end<=now)limits.delete(k);if(limits.size>5000&&!limits.has(key))return true;const prev=limits.get(key);const entry=!prev||prev.end<=now?{count:0,end:now+ms}:prev;entry.count++;limits.set(key,entry);return entry.count>max}
function hash(s){return createHash('sha256').update(s).digest()}
function signatureWithRecord(payload,record){
 const envSecret=process.env.ADMIN_SESSION_SECRET;
 const hexSecret=/^[0-9a-f]{64}$/i.test(envSecret||'')?envSecret:record.sessionSecret;
 const key=Buffer.from(hexSecret,'hex');
 return createHmac('sha256',key).update(payload+'|'+record.username+'|'+record.passwordHash).digest('base64url');
}
export async function configured(){
 try{const r=await getAdminRecord();return Boolean(r&&r.username&&r.passwordHash)}catch{return false}
}
export function validLogin(username,password){
 return verifyAdminCredentials(username,password);
}
export async function issueSession(){
 const record=await getAdminRecord();
 const payload=(Date.now()+8*60*60*1000)+'.'+randomBytes(24).toString('base64url');
 return payload+'.'+signatureWithRecord(payload,record);
}
export async function authorized(req){
 const token=req.cookies.get(cookieName)?.value||'';
 const parts=token.split('.');
 if(parts.length!==3||!/^\d{13}$/.test(parts[0])||Number(parts[0])<=Date.now()||!/^[A-Za-z0-9_-]{32}$/.test(parts[1]))return false;
 try{
  const record=await getAdminRecord();
  const expected=signatureWithRecord(parts[0]+'.'+parts[1],record);
  return timingSafeEqual(hash(parts[2]),hash(expected));
 }catch{
  return false;
 }
}
export function sessionCookie(res,value,maxAge){res.cookies.set(cookieName,value,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge});return res}
