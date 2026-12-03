import {createHmac,createHash,timingSafeEqual,randomBytes} from 'node:crypto';
import {NextResponse} from 'next/server';
export const cookieName='devam_admin';
const limits=globalThis[Symbol.for('devam.rate')] ||= new Map();
export const reply=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
export function sameOrigin(req){const origin=req.headers.get('origin');if(!origin)return false;try{const configured=process.env.NEXT_PUBLIC_SITE_URL;const expected=configured?new URL(configured).origin:new URL(req.url).origin;return new URL(origin).origin===expected}catch{return false}}
export async function body(req){if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Error('Invalid content type');const reader=req.body?.getReader();if(!reader)throw new Error('Missing body');const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw new Error('Request too large')}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('Invalid request');return parsed}
export function limited(key,max,ms){const now=Date.now(),prev=limits.get(key);const entry=!prev||prev.end<=now?{count:0,end:now+ms}:prev;entry.count++;limits.set(key,entry);return entry.count>max}
function secret(){const s=process.env.ADMIN_SESSION_SECRET||'';return /^[0-9a-f]{64}$/i.test(s)?Buffer.from(s,'hex'):null}
function hash(s){return createHash('sha256').update(s).digest()}
export function configured(){return !!secret()&&(process.env.ADMIN_PASSWORD||'').length>=16&&!!process.env.ADMIN_USERNAME}
export function validLogin(username,password){if(!configured()||typeof username!=='string'||typeof password!=='string'||username.length>128||password.length>512)return false;const a=timingSafeEqual(hash(username),hash(process.env.ADMIN_USERNAME)),b=timingSafeEqual(hash(password),hash(process.env.ADMIN_PASSWORD));return a&&b}
function signature(payload){const key=secret();return key?createHmac('sha256',key).update(payload+'|'+process.env.ADMIN_USERNAME+'|'+hash(process.env.ADMIN_PASSWORD||'').toString('hex')).digest('base64url'):''}
export function issueSession(){const payload=(Date.now()+8*60*60*1000)+'.'+randomBytes(24).toString('base64url');return payload+'.'+signature(payload)}
export function authorized(req){if(!configured())return false;const token=req.cookies.get(cookieName)?.value||'';const parts=token.split('.');if(parts.length!==3||!/^\d{13}$/.test(parts[0])||Number(parts[0])<=Date.now()||! /^[A-Za-z0-9_-]{32}$/.test(parts[1]))return false;const expected=signature(parts[0]+'.'+parts[1]);return timingSafeEqual(hash(parts[2]),hash(expected))}
export function sessionCookie(res,value,maxAge){res.cookies.set(cookieName,value,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge});return res}
