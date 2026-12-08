import {reply,sameOrigin,body,limited,configured,validLogin,issueSession,sessionCookie} from '../../../../lib/server/security';
export const runtime='nodejs';
export async function POST(req){
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 if(!(await configured()))return reply({error:'Admin access is not configured.'},503);
 if(limited('admin-login',10,15*60*1000))return reply({error:'Too many login attempts. Try again later.'},429);
 let input;try{input=await body(req)}catch{return reply({error:'Invalid request.'},400)}
 if(!(await validLogin(input.username,input.password)))return reply({error:'Invalid credentials.'},401);
 return sessionCookie(reply({ok:true}),await issueSession(),8*60*60);
}
export async function DELETE(req){if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);return sessionCookie(reply({ok:true}),'',0)}
