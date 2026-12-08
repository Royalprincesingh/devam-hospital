import {reply,sameOrigin,authorized,body} from '../../../../lib/server/security';
import {getPublicContent,addDoctor,updateDoctor,deleteDoctor} from '../../../../lib/server/media-store';

export const runtime='nodejs';
export const dynamic='force-dynamic';

function boolField(val){
 if(typeof val==='boolean')return val;
 return val==='true'||val==='1'||val==='on';
}

export async function GET(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 try{
  const {doctors}=await getPublicContent();
  return reply({doctors});
 }catch{
  return reply({error:'Unable to load doctors.'},503);
 }
}

export async function POST(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 try{
  const form=await req.formData();
  const file=form.get('photo');
  const doctor=await addDoctor({
   name:form.get('name'),
   specialty:form.get('specialty'),
   qualification:form.get('qualification'),
   department:form.get('department'),
   featured:boolField(form.get('featured')),
   verified:boolField(form.get('verified'))
  },file&&typeof file==='object'?file:null);
  return reply({doctor},201);
 }catch(e){
  return reply({error:e.message||'Unable to add doctor.'},400);
 }
}

export async function PATCH(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 try{
  const ct=req.headers.get('content-type')||'';
  let id='',fields={},file=null,removePhoto=false;
  if(ct.toLowerCase().includes('multipart/form-data')){
   const form=await req.formData();
   id=String(form.get('id')||'');
   if(form.has('name'))fields.name=form.get('name');
   if(form.has('specialty'))fields.specialty=form.get('specialty');
   if(form.has('qualification'))fields.qualification=form.get('qualification');
   if(form.has('department'))fields.department=form.get('department');
   if(form.has('featured'))fields.featured=boolField(form.get('featured'));
   if(form.has('verified'))fields.verified=boolField(form.get('verified'));
   removePhoto=boolField(form.get('removePhoto'));
   const rawFile=form.get('photo');
   if(rawFile&&typeof rawFile==='object')file=rawFile;
  }else{
   const v=await body(req);
   id=typeof v.id==='string'?v.id:'';
   if(v.name!==undefined)fields.name=v.name;
   if(v.specialty!==undefined)fields.specialty=v.specialty;
   if(v.qualification!==undefined)fields.qualification=v.qualification;
   if(v.department!==undefined)fields.department=v.department;
   if(v.featured!==undefined)fields.featured=Boolean(v.featured);
   if(v.verified!==undefined)fields.verified=Boolean(v.verified);
   removePhoto=Boolean(v.removePhoto);
  }
  if(!id)return reply({error:'Doctor id is required.'},400);
  const doctor=await updateDoctor(id,fields,file,removePhoto);
  if(!doctor)return reply({error:'Doctor not found.'},404);
  return reply({doctor});
 }catch(e){
  return reply({error:e.message||'Unable to update doctor.'},400);
 }
}

export async function DELETE(req){
 if(!(await authorized(req)))return reply({error:'Sign in required.'},401);
 if(!sameOrigin(req))return reply({error:'Invalid request origin.'},403);
 let v;
 try{v=await body(req)}catch{return reply({error:'Invalid request.'},400)}
 if(typeof v.id!=='string'||!v.id)return reply({error:'Doctor id is required.'},400);
 try{
  const ok=await deleteDoctor(v.id);
  return ok?reply({ok:true}):reply({error:'Doctor not found.'},404);
 }catch{
  return reply({error:'Unable to delete doctor.'},503);
 }
}
