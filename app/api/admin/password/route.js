import {reply,sameOrigin,authorized,body,issueSession,sessionCookie} from '../../../../lib/server/security';
import {updateAdminPassword} from '../../../../lib/server/admin-auth';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function POST(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 let input;
 try{input=await body(req)}catch{return reply({error:'Invalid request.'},400)}
 try{
  await updateAdminPassword(input.currentPassword,input.newPassword);
  return sessionCookie(reply({ok:true}),await issueSession(),8*60*60);
 }catch(e){
  return reply({error:e.message||'Unable to update password.'},400);
 }
}
