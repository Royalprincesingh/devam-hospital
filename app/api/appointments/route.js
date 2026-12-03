import {createHash} from 'node:crypto';
import {reply,sameOrigin,body,limited} from '../../../lib/server/security';
import {createAppointment} from '../../../lib/server/appointment-store';
import {validateAppointment} from '../../../lib/appointment-validation';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(req){
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 if(limited('appointment-global',100,60000))return reply({error:'Too many requests. Please call reception.'},429);
 let input;try{input=await body(req)}catch{return reply({error:'Invalid request.'},400)}
 const result=validateAppointment(input);if(result.error)return reply({error:result.error},400);
 if(limited('appointment-mobile:'+createHash('sha256').update((process.env.ADMIN_SESSION_SECRET||'')+result.value.mobile).digest('hex'),4,3600000))return reply({error:'Too many requests. Please call reception.'},429);
 try{return reply(await createAppointment(result.value),201)}catch{return reply({error:'Online enquiries are temporarily unavailable. Please call reception.'},503)}
}
