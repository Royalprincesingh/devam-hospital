import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {homedir} from 'node:os';
import path from 'node:path';
import {doctors as defaultDoctors} from '../doctors.js';
import {defaultGallery} from '../gallery.js';
import {services} from '../hospital.js';

const MAX_BYTES=5*1024*1024;
const MIME_BY_EXT={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
const VALID_DEPTS=new Set(services.map(s=>s[0]));
const state=globalThis[Symbol.for('devam.media.store')] ||= {queue:Promise.resolve()};

function getMediaDir(){
 const explicit=process.env.MEDIA_DATA_DIR;
 const appt=process.env.APPOINTMENT_DATA_DIR;
 const dir=explicit?path.resolve(explicit):appt&&path.isAbsolute(appt)?path.join(path.resolve(appt),'media'):path.join(homedir(),'.devam-hospital-data','media');
 return {
  root:dir,
  uploads:path.join(dir,'uploads'),
  file:path.join(dir,'content.json')
 };
}

function detectImageType(buf){
 if(!buf||buf.length<12)return null;
 if(buf[0]===0xff&&buf[1]===0xd8&&buf[2]===0xff)return 'jpg';
 if(buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4e&&buf[3]===0x47&&buf[4]===0x0d&&buf[5]===0x0a&&buf[6]===0x1a&&buf[7]===0x0a)return 'png';
 if(buf.subarray(0,4).toString('ascii')==='RIFF'&&buf.subarray(8,12).toString('ascii')==='WEBP')return 'webp';
 return null;
}

function cleanText(value,maxLen){
 if(typeof value!=='string')return '';
 return value.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,maxLen);
}

function serial(fn){
 const p=state.queue.then(fn,fn);
 state.queue=p.catch(()=>{});
 return p;
}

async function loadContent(cfg){
 try{
  const raw=await readFile(cfg.file,'utf8');
  const parsed=JSON.parse(raw);
  if(parsed&&Array.isArray(parsed.doctors)&&Array.isArray(parsed.gallery))return parsed;
 }catch(e){
  if(e.code!=='ENOENT')throw e;
 }
 const seeded={
  doctors:defaultDoctors.map(d=>({...d})),
  gallery:defaultGallery.map(g=>({...g}))
 };
 await saveContent(cfg,seeded);
 return seeded;
}

async function saveContent(cfg,data){
 await mkdir(cfg.uploads,{recursive:true,mode:0o755});
 const tmp=cfg.file+'.'+randomUUID()+'.tmp';
 try{
  await writeFile(tmp,JSON.stringify(data,null,2),{mode:0o644,flag:'wx'});
  await rename(tmp,cfg.file);
 }finally{
  await unlink(tmp).catch(()=>{});
 }
}

async function storeUploadedFile(cfg,file){
 if(!file||typeof file==='string'||typeof file.arrayBuffer!=='function')throw new Error('Please choose an image file.');
 if(file.size<=0)throw new Error('Uploaded file is empty.');
 if(file.size>MAX_BYTES)throw new Error('Image must be 5 MB or smaller.');
 const buf=Buffer.from(await file.arrayBuffer());
 if(buf.length>MAX_BYTES)throw new Error('Image must be 5 MB or smaller.');
 const ext=detectImageType(buf);
 if(!ext)throw new Error('Only valid JPG, PNG, or WebP images are allowed.');
 await mkdir(cfg.uploads,{recursive:true,mode:0o755});
 const filename=randomUUID()+'.'+ext;
 await writeFile(path.join(cfg.uploads,filename),buf,{mode:0o644});
 return '/api/media/'+filename;
}

async function cleanupUploadIfUnused(cfg,url,data){
 if(typeof url!=='string'||!url.startsWith('/api/media/'))return;
 const name=url.slice('/api/media/'.length);
 if(!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(name))return;
 const usedInDocs=data.doctors.some(d=>d.photo===url);
 const usedInGallery=data.gallery.some(g=>g.src===url);
 if(usedInDocs||usedInGallery)return;
 await unlink(path.join(cfg.uploads,name)).catch(()=>{});
}

export function getPublicContent(){
 return serial(async()=>loadContent(getMediaDir()));
}

export async function readUploadedMedia(fileParam){
 if(typeof fileParam!=='string'||!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(fileParam))return null;
 const cfg=getMediaDir();
 const ext=fileParam.split('.').pop().toLowerCase();
 const mime=MIME_BY_EXT[ext];
 if(!mime)return null;
 try{
  const buf=await readFile(path.join(cfg.uploads,fileParam));
  return {buf,mime};
 }catch(e){
  if(e.code==='ENOENT')return null;
  throw e;
 }
}

export function addDoctor(fields,photoFile){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const name=cleanText(fields.name,100);
  const specialty=cleanText(fields.specialty,80)||'Doctor';
  const qualification=cleanText(fields.qualification,120);
  const deptRaw=cleanText(fields.department,60);
  const department=deptRaw&&VALID_DEPTS.has(deptRaw)?deptRaw:null;
  if(name.length<2)throw new Error('Doctor name must be at least 2 characters.');
  let photo=null;
  if(photoFile&&photoFile.size>0){
   photo=await storeUploadedFile(cfg,photoFile);
  }
  const featured=Boolean(fields.featured);
  if(featured)data.doctors.forEach(d=>{d.featured=false});
  const doc={
   id:'doc-'+randomUUID().slice(0,8),
   name,
   qualification,
   specialty,
   department,
   spellingPending:false,
   photo,
   verified:Boolean(fields.verified),
   ...(featured?{featured:true}:{})
  };
  if(featured)data.doctors.unshift(doc);
  else data.doctors.push(doc);
  await saveContent(cfg,data);
  return doc;
 });
}

export function updateDoctor(id,fields,photoFile,removePhoto=false){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const doc=data.doctors.find(d=>d.id===id);
  if(!doc)return null;
  const prevPhoto=doc.photo;
  if(fields.name!==undefined){
   const name=cleanText(fields.name,100);
   if(name.length<2)throw new Error('Doctor name must be at least 2 characters.');
   doc.name=name;
  }
  if(fields.specialty!==undefined){
   const specialty=cleanText(fields.specialty,80);
   if(specialty.length<2)throw new Error('Specialty must be at least 2 characters.');
   doc.specialty=specialty;
  }
  if(fields.qualification!==undefined)doc.qualification=cleanText(fields.qualification,120);
  if(fields.department!==undefined){
   const dept=cleanText(fields.department,60);
   doc.department=dept&&VALID_DEPTS.has(dept)?dept:null;
  }
  if(fields.verified!==undefined)doc.verified=Boolean(fields.verified);
  if(fields.featured!==undefined){
   const wantFeatured=Boolean(fields.featured);
   if(wantFeatured){
    data.doctors.forEach(d=>{d.featured=d.id===doc.id});
   }else{
    doc.featured=false;
   }
  }
  if(photoFile&&photoFile.size>0){
   doc.photo=await storeUploadedFile(cfg,photoFile);
  }else if(removePhoto){
   doc.photo=null;
  }
  await saveContent(cfg,data);
  if(prevPhoto&&prevPhoto!==doc.photo)await cleanupUploadIfUnused(cfg,prevPhoto,data);
  return doc;
 });
}

export function deleteDoctor(id){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const idx=data.doctors.findIndex(d=>d.id===id);
  if(idx<0)return false;
  const [removed]=data.doctors.splice(idx,1);
  if(removed.featured&&data.doctors.length>0&&!data.doctors.some(d=>d.featured)){
   data.doctors[0].featured=true;
  }
  await saveContent(cfg,data);
  if(removed.photo)await cleanupUploadIfUnused(cfg,removed.photo,data);
  return true;
 });
}

export function addGalleryItem(fields,photoFile){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const title=cleanText(fields.title,100);
  const description=cleanText(fields.description,240);
  if(title.length<2)throw new Error('Photo title must be at least 2 characters.');
  if(!photoFile||photoFile.size<=0)throw new Error('Please choose a photo to upload.');
  const src=await storeUploadedFile(cfg,photoFile);
  const item={
   id:'gal-'+randomUUID().slice(0,8),
   src,
   title,
   description:description||title
  };
  data.gallery.push(item);
  await saveContent(cfg,data);
  return item;
 });
}

export function updateGalleryItem(id,fields,photoFile){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const item=data.gallery.find(g=>g.id===id);
  if(!item)return null;
  const prevSrc=item.src;
  if(fields.title!==undefined){
   const title=cleanText(fields.title,100);
   if(title.length<2)throw new Error('Photo title must be at least 2 characters.');
   item.title=title;
  }
  if(fields.description!==undefined){
   item.description=cleanText(fields.description,240);
  }
  if(photoFile&&photoFile.size>0){
   item.src=await storeUploadedFile(cfg,photoFile);
  }
  await saveContent(cfg,data);
  if(prevSrc&&prevSrc!==item.src)await cleanupUploadIfUnused(cfg,prevSrc,data);
  return item;
 });
}

export function deleteGalleryItem(id){
 return serial(async()=>{
  const cfg=getMediaDir();
  const data=await loadContent(cfg);
  const idx=data.gallery.findIndex(g=>g.id===id);
  if(idx<0)return false;
  const [removed]=data.gallery.splice(idx,1);
  await saveContent(cfg,data);
  if(removed.src)await cleanupUploadIfUnused(cfg,removed.src,data);
  return true;
 });
}
