import {reply} from '../../../../lib/server/security';
import {getPublicContent} from '../../../../lib/server/media-store';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(){
 try{
  return reply(await getPublicContent());
 }catch{
  return reply({error:'Unable to load hospital media.'},503);
 }
}
