import {randomBytes,randomUUID,createCipheriv,createDecipheriv} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import path from 'node:path';

export const statuses=['Pending','Confirmed','Completed','Cancelled'];
const state=globalThis[Symbol.for('devam.appointment.store')] ||= {queue:Promise.resolve()};
function config(){
 const dir=process.env.APPOINTMENT_DATA_DIR;
 const key=process.env.APPOINTMENT_DATA_KEY||'';
 if(!dir||!path.isAbsolute(dir)||!/^([0-9a-f]{64})$/i.test(key))throw new Error('Appointment storage is not configured');
 const root=path.resolve(dir),project=path.resolve(process.cwd()),publicDir=path.join(project,'public');
 if(root===project||root===publicDir||root.startsWith(publicDir+path.sep))throw new Error('Unsafe storage path');
 return {dir:root,key:Buffer.from(key,'hex'),file:path.join(root,'appointments.enc')};
}
async function load(c){
 let raw;try{raw=await readFile(c.file)}catch(e){if(e.code==='ENOENT')return [];throw e}
 const p=JSON.parse(raw);const d=createDecipheriv('aes-256-gcm',c.key,Buffer.from(p.iv,'hex'));d.setAuthTag(Buffer.from(p.tag,'hex'));
 const rows=JSON.parse(Buffer.concat([d.update(Buffer.from(p.data,'base64')),d.final()]).toString('utf8'));if(!Array.isArray(rows))throw new Error('Invalid data');return rows;
}
async function save(c,rows){
 await mkdir(c.dir,{recursive:true,mode:0o700});
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',c.key,iv);
 const data=Buffer.concat([cipher.update(JSON.stringify(rows),'utf8'),cipher.final()]);
 const tmp=c.file+'.'+randomUUID()+'.tmp';
 try{await writeFile(tmp,JSON.stringify({iv:iv.toString('hex'),tag:cipher.getAuthTag().toString('hex'),data:data.toString('base64')}),{mode:0o600,flag:'wx'});await rename(tmp,c.file)}finally{await unlink(tmp).catch(()=>{})}
}
function serial(fn){const p=state.queue.then(fn,fn);state.queue=p.catch(()=>{});return p}
export function listAppointments(){return serial(async()=>load(config()))}
export function createAppointment(input){return serial(async()=>{const c=config(),rows=await load(c);if(rows.length>=10000)throw new Error('Appointment capacity reached');const duplicate=rows.find(r=>r.mobile===input.mobile&&r.service===input.service&&r.date===input.date&&r.timing===input.timing&&['Pending','Confirmed'].includes(r.status));if(duplicate)return {reference:duplicate.reference,duplicate:true};const record={id:randomUUID(),reference:'DV-'+randomBytes(8).toString('hex').toUpperCase(),...input,status:'Pending',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};rows.unshift(record);await save(c,rows);return {reference:record.reference,duplicate:false}})}
export function updateAppointment(id,status){return serial(async()=>{const c=config(),rows=await load(c),r=rows.find(x=>x.id===id);if(!r)return false;const allowed={Pending:['Confirmed','Cancelled'],Confirmed:['Completed','Cancelled'],Completed:[],Cancelled:[]};if(r.status!==status&&!allowed[r.status]?.includes(status))return 'invalid';r.status=status;r.updatedAt=new Date().toISOString();await save(c,rows);return true})}
export function removeAppointment(id){return serial(async()=>{const c=config(),rows=await load(c),r=rows.find(x=>x.id===id);if(!r)return false;if(!['Completed','Cancelled'].includes(r.status))return 'invalid';await save(c,rows.filter(x=>x.id!==id));return true})}
