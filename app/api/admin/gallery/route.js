import {reply,sameOrigin,authorized,body} from '../../../../lib/server/security';
import {getPublicContent,addGalleryItem,updateGalleryItem,deleteGalleryItem} from '../../../../lib/server/media-store';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 try{
  const {gallery}=await getPublicContent();
  return reply({gallery});
 }catch{
  return reply({error:'Unable to load gallery.'},503);
 }
}

export async function POST(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 try{
  const form=await req.formData();
  const file=form.get('photo');
  const item=await addGalleryItem({
   title:form.get('title'),
   description:form.get('description')
  },file&&typeof file==='object'?file:null);
  return reply({item},201);
 }catch(e){
  return reply({error:e.message||'Unable to add gallery photo.'},400);
 }
}

export async function PATCH(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 try{
  const form=await req.formData();
  const id=String(form.get('id')||'');
  if(!id)return reply({error:'Gallery photo id is required.'},400);
  const fields={};
  if(form.has('title'))fields.title=form.get('title');
  if(form.has('description'))fields.description=form.get('description');
  const rawFile=form.get('photo');
  const item=await updateGalleryItem(id,fields,rawFile&&typeof rawFile==='object'?rawFile:null);
  if(!item)return reply({error:'Gallery photo not found.'},404);
  return reply({item});
 }catch(e){
  return reply({error:e.message||'Unable to update gallery photo.'},400);
 }
}

export async function DELETE(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 let v;
 try{v=await body(req)}catch{return reply({error:'Invalid request.'},400)}
 if(typeof v.id!=='string'||!v.id)return reply({error:'Gallery photo id is required.'},400);
 try{
  const ok=await deleteGalleryItem(v.id);
  return ok?reply({ok:true}):reply({error:'Gallery photo not found.'},404);
 }catch{
  return reply({error:'Unable to delete gallery photo.'},503);
 }
}
