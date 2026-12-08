import {randomBytes,randomUUID,createCipheriv,createDecipheriv} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import path from 'node:path';
import {getDb} from './mongodb.js';

export const statuses=['Pending','Confirmed','Completed','Cancelled'];
const allowedTransitions={Pending:['Confirmed','Cancelled'],Confirmed:['Completed','Cancelled'],Completed:[],Cancelled:[]};
const state=globalThis[Symbol.for('devam.appointment.store')] ||= {queue:Promise.resolve()};

function useFileStore(){
 return process.env.APPOINTMENT_STORAGE==='file'||(!process.env.MONGODB_URI&&Boolean(process.env.APPOINTMENT_DATA_DIR)&&Boolean(process.env.APPOINTMENT_DATA_KEY));
}

function fileConfig(){
 const dir=process.env.APPOINTMENT_DATA_DIR;
 const key=process.env.APPOINTMENT_DATA_KEY||'';
 if(!dir||!path.isAbsolute(dir)||!/^([0-9a-f]{64})$/i.test(key))throw new Error('Appointment storage is not configured');
 const root=path.resolve(dir),project=path.resolve(process.cwd());
 if(root===project||root.startsWith(project+path.sep))throw new Error('Unsafe storage path');
 return {dir:root,key:Buffer.from(key,'hex'),file:path.join(root,'appointments.enc')};
}

async function loadFile(c){
 let raw;try{raw=await readFile(c.file)}catch(e){if(e.code==='ENOENT')return [];throw e}
 const p=JSON.parse(raw);const d=createDecipheriv('aes-256-gcm',c.key,Buffer.from(p.iv,'hex'));d.setAuthTag(Buffer.from(p.tag,'hex'));
 const rows=JSON.parse(Buffer.concat([d.update(Buffer.from(p.data,'base64')),d.final()]).toString('utf8'));if(!Array.isArray(rows))throw new Error('Invalid data');return rows;
}

async function saveFile(c,rows){
 await mkdir(c.dir,{recursive:true,mode:0o700});
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',c.key,iv);
 const data=Buffer.concat([cipher.update(JSON.stringify(rows),'utf8'),cipher.final()]);
 const tmp=c.file+'.'+randomUUID()+'.tmp';
 try{await writeFile(tmp,JSON.stringify({iv:iv.toString('hex'),tag:cipher.getAuthTag().toString('hex'),data:data.toString('base64')}),{mode:0o600,flag:'wx'});await rename(tmp,c.file)}finally{await unlink(tmp).catch(()=>{})}
}

function serial(fn){const p=state.queue.then(fn,fn);state.queue=p.catch(()=>{});return p}

export function listAppointments(){
 if(useFileStore())return serial(async()=>loadFile(fileConfig()));
 return (async()=>{
  const db=await getDb();
  return db.collection('appointments').find({},{projection:{_id:0}}).sort({createdAt:-1}).toArray();
 })();
}

export function createAppointment(input){
 if(useFileStore()){
  return serial(async()=>{
   const c=fileConfig(),rows=await loadFile(c);
   if(rows.length>=10000)throw new Error('Appointment capacity reached');
   const duplicate=rows.find(r=>r.mobile===input.mobile&&r.service===input.service&&r.date===input.date&&r.timing===input.timing&&['Pending','Confirmed'].includes(r.status));
   if(duplicate)return {reference:null,duplicate:true};
   const record={id:randomUUID(),reference:'DV-'+randomBytes(8).toString('hex').toUpperCase(),...input,status:'Pending',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
   rows.unshift(record);await saveFile(c,rows);
   return {reference:record.reference,duplicate:false};
  });
 }
 return serial(async()=>{
  const db=await getDb();
  const col=db.collection('appointments');
  const duplicate=await col.findOne({mobile:input.mobile,service:input.service,date:input.date,timing:input.timing,status:{$in:['Pending','Confirmed']}},{projection:{_id:1}});
  if(duplicate)return {reference:null,duplicate:true};
  const now=new Date().toISOString();
  const record={id:randomUUID(),reference:'DV-'+randomBytes(8).toString('hex').toUpperCase(),...input,status:'Pending',createdAt:now,updatedAt:now};
  await col.insertOne({...record});
  return {reference:record.reference,duplicate:false};
 });
}

export function updateAppointment(id,status){
 if(useFileStore()){
  return serial(async()=>{
   const c=fileConfig(),rows=await loadFile(c),r=rows.find(x=>x.id===id);
   if(!r)return false;
   if(r.status!==status&&!allowedTransitions[r.status]?.includes(status))return 'invalid';
   r.status=status;r.updatedAt=new Date().toISOString();await saveFile(c,rows);return true;
  });
 }
 return serial(async()=>{
  const db=await getDb();
  const col=db.collection('appointments');
  const r=await col.findOne({id});
  if(!r)return false;
  if(r.status!==status&&!allowedTransitions[r.status]?.includes(status))return 'invalid';
  await col.updateOne({id},{$set:{status,updatedAt:new Date().toISOString()}});
  return true;
 });
}

export function removeAppointment(id){
 if(useFileStore()){
  return serial(async()=>{
   const c=fileConfig(),rows=await loadFile(c),r=rows.find(x=>x.id===id);
   if(!r)return false;
   if(!['Completed','Cancelled'].includes(r.status))return 'invalid';
   await saveFile(c,rows.filter(x=>x.id!==id));return true;
  });
 }
 return serial(async()=>{
  const db=await getDb();
  const col=db.collection('appointments');
  const r=await col.findOne({id});
  if(!r)return false;
  if(!['Completed','Cancelled'].includes(r.status))return 'invalid';
  await col.deleteOne({id});
  return true;
 });
}
