'use client';
import {useState,useId} from 'react';
import Link from 'next/link';
import {care} from '../lib/care';
import {appointmentDoctors,timings,todayInIndia} from '../lib/appointment-validation';
import {hospital,phone} from '../lib/hospital';
import s from './AppointmentAdmin.module.css';
const empty={name:'',mobile:'',service:'',doctor:'',date:'',timing:'',consent:false};
function buildWhatsappUrl(details,reference){
 const dept=care.find(c=>c.slug===details.service)?.title||details.service;
 const doc=appointmentDoctors.find(d=>d.id===details.doctor)?.name||'Any available doctor';
 const lines=[
  'Hello Devam Hospital, I would like to request an appointment:',
  ...(reference?['Reference: '+reference]:[]),
  'Patient Name: '+details.name.trim(),
  'Mobile: +91 '+details.mobile.trim(),
  'Department / Facility: '+dept,
  'Preferred Doctor: '+doc,
  'Preferred Date: '+details.date,
  'Preferred Timing: '+details.timing
 ];
 return 'https://wa.me/91'+hospital.phones[0]+'?text='+encodeURIComponent(lines.join('\n'));
}
export default function AppointmentForm(){
 const [data,setData]=useState(empty),[busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState(null);
 const id=useId(),today=todayInIndia(),max=new Date(today+'T00:00:00Z');max.setUTCDate(max.getUTCDate()+90);
 function change(key,value){setData(old=>({...old,[key]:value,...(key==='service'?{doctor:''}:{})}))}
 async function submit(e){
  e.preventDefault();if(busy)return;setBusy(true);setError('');
  const submitted={...data};
  try{
   const res=await fetch('/api/appointments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(submitted)});
   const json=await res.json();
   if(!res.ok)throw new Error(json.error||'Unable to submit.');
   const waUrl=buildWhatsappUrl(submitted,json.reference);
   setResult({...json,waUrl});
   setData(empty);
   window.open(waUrl,'_blank','noopener,noreferrer');
  }catch(e){setError(e.message||'Please call reception.')}finally{setBusy(false)}
 }
 return <section className={s.booking} aria-labelledby={id}><div className={s.intro}><p className={s.kicker}>PATIENT APPOINTMENTS</p><h2 id={id}>Request an appointment</h2><p>Choose a service and preferred visit date. Reception will review your request and contact you to confirm availability.</p><p>For an emergency, do not use this form.</p><a className="btn outline" href={phone()}>Call +91 6392500320</a></div>{result?<div className={s.form} role="status"><h3>{result.duplicate?'Request already received':'Appointment request received'}</h3>{result.reference?<><p>Reference number</p><strong className={s.reference}>{result.reference}</strong></>:null}<p>{result.duplicate?"An active request already exists for these visit details. Contact reception for assistance.":"Your request is saved and ready to send on WhatsApp. Please keep this reference and contact reception if needed."}</p><div className={s.actions}>{result.waUrl&&<a className="btn" href={result.waUrl} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>}<button className="btn outline" type="button" onClick={()=>setResult(null)}>New request</button></div></div>:<form className={s.form} onSubmit={submit}><div className={s.fields}><label>Patient name<input name="name" required autoComplete="name" maxLength={80} minLength={2} value={data.name} onChange={e=>change('name',e.target.value)}/></label><label>Mobile number<input name="mobile" required type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit mobile number" value={data.mobile} onChange={e=>change('mobile',e.target.value)}/></label><label>Department or facility<select name="service" required value={data.service} onChange={e=>change('service',e.target.value)}><option value="">Select service</option>{care.map(c=><option key={c.slug} value={c.slug}>{c.title}</option>)}</select></label><label>Preferred doctor (optional)<select name="doctor" value={data.doctor} onChange={e=>change('doctor',e.target.value)} disabled={!data.service}><option value="">Any available doctor</option>{appointmentDoctors.filter(d=>!d.department||d.department===data.service).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label>Preferred visit date<input name="date" required type="date" min={today} max={max.toISOString().slice(0,10)} value={data.date} onChange={e=>change('date',e.target.value)}/></label><label>Preferred timing<select name="timing" required value={data.timing} onChange={e=>change('timing',e.target.value)}><option value="">Select preference</option>{timings.map(t=><option key={t}>{t}</option>)}</select></label></div><label className={s.consent}><input name="consent" type="checkbox" required checked={data.consent} onChange={e=>change('consent',e.target.checked)}/><span>I agree to Devam Hospital using my contact details to respond to this appointment request. See the <Link href="/privacy">privacy notice</Link>.</span></label>{error&&<p role="alert" className={s.error}>{error}</p>}<button type="submit" className="btn" disabled={busy}>{busy?'Submitting…':'Submit Appointment Request'}</button><p className={s.muted}>No payment or medical records are required. This is a request, not a confirmed booking.</p></form>}</section>
}
