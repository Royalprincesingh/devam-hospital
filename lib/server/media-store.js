import {randomUUID} from 'node:crypto';
import {Binary} from 'mongodb';
import {doctors as defaultDoctors} from '../doctors.js';
import {defaultGallery} from '../gallery.js';
import {services} from '../hospital.js';
import {getDb} from './mongodb.js';

const MAX_BYTES=5*1024*1024;
const MIME_BY_EXT={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
const VALID_DEPTS=new Set(services.map(s=>s[0]));
const seedState=globalThis[Symbol.for('devam.media.seed')] ||= {promises:new Map()};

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

function stripMongoId(doc){
 if(!doc)return null;
 const {_id,...rest}=doc;
 return rest;
}

async function ensureSeeded(db){
 const key=db.databaseName;
 if(!seedState.promises.has(key)){
  const p=(async()=>{
   const doctorsCol=db.collection('doctors');
   const galleryCol=db.collection('gallery');
   await Promise.all([
    doctorsCol.createIndex({id:1},{unique:true}),
    galleryCol.createIndex({id:1},{unique:true})
   ]);
   const [docCount,galCount]=await Promise.all([
    doctorsCol.estimatedDocumentCount(),
    galleryCol.estimatedDocumentCount()
   ]);
   if(docCount===0){
    await doctorsCol.insertMany(defaultDoctors.map((d,order)=>({...d,order})),{ordered:false}).catch(()=>{});
   }
   if(galCount===0){
    await galleryCol.insertMany(defaultGallery.map((g,order)=>({...g,order})),{ordered:false}).catch(()=>{});
   }
  })().catch(err=>{
   seedState.promises.delete(key);
   throw err;
  });
  seedState.promises.set(key,p);
 }
 return seedState.promises.get(key);
}

async function storeUploadedFile(db,file){
 if(!file||typeof file==='string'||typeof file.arrayBuffer!=='function')throw new Error('Please choose an image file.');
 if(file.size<=0)throw new Error('Uploaded file is empty.');
 if(file.size>MAX_BYTES)throw new Error('Image must be 5 MB or smaller.');
 const buf=Buffer.from(await file.arrayBuffer());
 if(buf.length>MAX_BYTES)throw new Error('Image must be 5 MB or smaller.');
 const ext=detectImageType(buf);
 if(!ext)throw new Error('Only valid JPG, PNG, or WebP images are allowed.');
 const filename=randomUUID()+'.'+ext;
 await db.collection('media_uploads').insertOne({
  _id:filename,
  mime:MIME_BY_EXT[ext],
  size:buf.length,
  data:new Binary(buf),
  createdAt:new Date().toISOString()
 });
 return '/api/media/'+filename;
}

async function cleanupUploadIfUnused(db,url){
 if(typeof url!=='string'||!url.startsWith('/api/media/'))return;
 const name=url.slice('/api/media/'.length);
 if(!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(name))return;
 const [usedInDocs,usedInGallery]=await Promise.all([
  db.collection('doctors').findOne({photo:url},{projection:{_id:1}}),
  db.collection('gallery').findOne({src:url},{projection:{_id:1}})
 ]);
 if(usedInDocs||usedInGallery)return;
 await db.collection('media_uploads').deleteOne({_id:name});
}

export async function getPublicContent(){
 const db=await getDb();
 await ensureSeeded(db);
 const [doctors,gallery]=await Promise.all([
  db.collection('doctors').find({},{projection:{_id:0,order:0}}).sort({order:1}).toArray(),
  db.collection('gallery').find({},{projection:{_id:0,order:0}}).sort({order:1}).toArray()
 ]);
 return {doctors,gallery};
}

export async function readUploadedMedia(fileParam){
 if(typeof fileParam!=='string'||!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(fileParam))return null;
 const db=await getDb();
 const doc=await db.collection('media_uploads').findOne({_id:fileParam});
 if(!doc||!doc.data)return null;
 const buf=Buffer.isBuffer(doc.data)?doc.data:Buffer.from(doc.data.buffer||doc.data.value(true));
 return {buf,mime:doc.mime};
}

export async function addDoctor(fields,photoFile){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('doctors');
 const name=cleanText(fields.name,100);
 const specialty=cleanText(fields.specialty,80)||'Doctor';
 const qualification=cleanText(fields.qualification,120);
 const deptRaw=cleanText(fields.department,60);
 const department=deptRaw&&VALID_DEPTS.has(deptRaw)?deptRaw:null;
 if(name.length<2)throw new Error('Doctor name must be at least 2 characters.');
 let photo=null;
 if(photoFile&&photoFile.size>0){
  photo=await storeUploadedFile(db,photoFile);
 }
 const featured=Boolean(fields.featured);
 let order;
 if(featured){
  await col.updateMany({featured:true},{$set:{featured:false}});
  const first=await col.find({},{projection:{order:1}}).sort({order:1}).limit(1).toArray();
  order=(first[0]?.order??0)-1;
 }else{
  const last=await col.find({},{projection:{order:1}}).sort({order:-1}).limit(1).toArray();
  order=(last[0]?.order??0)+1;
 }
 const doc={
  id:'doc-'+randomUUID().slice(0,8),
  name,
  qualification,
  specialty,
  department,
  spellingPending:false,
  photo,
  verified:Boolean(fields.verified),
  ...(featured?{featured:true}:{}),
  order
 };
 await col.insertOne({...doc});
 const {order:_,...publicDoc}=doc;
 return publicDoc;
}

export async function updateDoctor(id,fields,photoFile,removePhoto=false){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('doctors');
 const existing=await col.findOne({id});
 if(!existing)return null;
 const prevPhoto=existing.photo;
 const updates={};
 if(fields.name!==undefined){
  const name=cleanText(fields.name,100);
  if(name.length<2)throw new Error('Doctor name must be at least 2 characters.');
  updates.name=name;
 }
 if(fields.specialty!==undefined){
  const specialty=cleanText(fields.specialty,80);
  if(specialty.length<2)throw new Error('Specialty must be at least 2 characters.');
  updates.specialty=specialty;
 }
 if(fields.qualification!==undefined)updates.qualification=cleanText(fields.qualification,120);
 if(fields.department!==undefined){
  const dept=cleanText(fields.department,60);
  updates.department=dept&&VALID_DEPTS.has(dept)?dept:null;
 }
 if(fields.verified!==undefined)updates.verified=Boolean(fields.verified);
 if(fields.featured!==undefined){
  const wantFeatured=Boolean(fields.featured);
  if(wantFeatured){
   await col.updateMany({id:{$ne:id},featured:true},{$set:{featured:false}});
   updates.featured=true;
  }else{
   updates.featured=false;
  }
 }
 if(photoFile&&photoFile.size>0){
  updates.photo=await storeUploadedFile(db,photoFile);
 }else if(removePhoto){
  updates.photo=null;
 }
 if(Object.keys(updates).length>0){
  await col.updateOne({id},{$set:updates});
 }
 const updated=await col.findOne({id},{projection:{_id:0,order:0}});
 if(prevPhoto&&updated&&prevPhoto!==updated.photo)await cleanupUploadIfUnused(db,prevPhoto);
 return updated;
}

export async function deleteDoctor(id){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('doctors');
 const removed=await col.findOneAndDelete({id});
 const doc=removed?.value??removed;
 if(!doc)return false;
 if(doc.featured){
  const next=await col.find({},{projection:{id:1}}).sort({order:1}).limit(1).toArray();
  if(next[0])await col.updateOne({id:next[0].id},{$set:{featured:true}});
 }
 if(doc.photo)await cleanupUploadIfUnused(db,doc.photo);
 return true;
}

export async function addGalleryItem(fields,photoFile){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('gallery');
 const title=cleanText(fields.title,100);
 const description=cleanText(fields.description,240);
 if(title.length<2)throw new Error('Photo title must be at least 2 characters.');
 if(!photoFile||photoFile.size<=0)throw new Error('Please choose a photo to upload.');
 const src=await storeUploadedFile(db,photoFile);
 const last=await col.find({},{projection:{order:1}}).sort({order:-1}).limit(1).toArray();
 const order=(last[0]?.order??0)+1;
 const item={
  id:'gal-'+randomUUID().slice(0,8),
  src,
  title,
  description:description||title,
  order
 };
 await col.insertOne({...item});
 const {order:_,...publicItem}=item;
 return publicItem;
}

export async function updateGalleryItem(id,fields,photoFile){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('gallery');
 const existing=await col.findOne({id});
 if(!existing)return null;
 const prevSrc=existing.src;
 const updates={};
 if(fields.title!==undefined){
  const title=cleanText(fields.title,100);
  if(title.length<2)throw new Error('Photo title must be at least 2 characters.');
  updates.title=title;
 }
 if(fields.description!==undefined)updates.description=cleanText(fields.description,240);
 if(photoFile&&photoFile.size>0){
  updates.src=await storeUploadedFile(db,photoFile);
 }
 if(Object.keys(updates).length>0){
  await col.updateOne({id},{$set:updates});
 }
 const updated=await col.findOne({id},{projection:{_id:0,order:0}});
 if(prevSrc&&updated&&prevSrc!==updated.src)await cleanupUploadIfUnused(db,prevSrc);
 return stripMongoId(updated);
}

export async function deleteGalleryItem(id){
 const db=await getDb();
 await ensureSeeded(db);
 const col=db.collection('gallery');
 const removed=await col.findOneAndDelete({id});
 const doc=removed?.value??removed;
 if(!doc)return false;
 if(doc.src)await cleanupUploadIfUnused(db,doc.src);
 return true;
}
