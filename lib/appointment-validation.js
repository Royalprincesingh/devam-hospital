import {services} from './hospital.js';
import {doctors} from './doctors.js';
export const timings=['Morning','Afternoon','Evening','Flexible'];
export const appointmentDoctors=doctors.filter(d=>d.verified||d.id==='shiv-prakash');
export function todayInIndia(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=k=>parts.find(p=>p.type===k).value;return get('year')+'-'+get('month')+'-'+get('day')}
export function validateAppointment(v){
 const name=typeof v.name==='string'?v.name.trim():'',mobile=typeof v.mobile==='string'?v.mobile.replace(/[\s-]/g,'').replace(/^\+91/,''):'',service=typeof v.service==='string'?v.service:'',doctor=typeof v.doctor==='string'?v.doctor:'',date=typeof v.date==='string'?v.date:'',timing=v.timing;
 if(name.length<2||name.length>80||/[\x00-\x1f\x7f]/.test(name))return {error:'Enter a valid name (2–80 characters).'};
 if(!/^[6-9]\d{9}$/.test(mobile))return {error:'Enter a valid 10-digit Indian mobile number.'};
 if(!services.some(s=>s[0]===service))return {error:'Select a valid department or facility.'};
 if(doctor&&!appointmentDoctors.some(d=>d.id===doctor&&(!d.department||d.department===service)))return {error:'Select an available doctor option.'};
 const today=todayInIndia(),d=new Date(date+'T00:00:00Z'),max=new Date(today+'T00:00:00Z');max.setUTCDate(max.getUTCDate()+90);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date||date<today||date>max.toISOString().slice(0,10))return {error:'Select a valid preferred date within the next 90 days.'};
 if(!timings.includes(timing)||v.consent!==true)return {error:'Select a preferred time and accept the contact consent.'};
 return {value:{name,mobile,service,doctor,date,timing,consentAt:new Date().toISOString()}};
}
