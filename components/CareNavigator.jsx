'use client';
import {useMemo,useState} from 'react';
import Link from 'next/link';
import Icon from './Icon';
import {care} from '../lib/care';
import {doctors} from '../lib/doctors';
import {hospital,phone} from '../lib/hospital';
import s from './CareNavigator.module.css';

const modes=[
 {id:'all',label:'All Care',slugs:null},
 {id:'critical',label:'Critical & Emergency',slugs:new Set(['icu','nicu','ventilator','dialysis','c-arm','admission'])},
 {id:'surgery',label:'Surgery & Ortho',slugs:new Set(['general-surgery','neurosurgery','orthopedics','urology','gynecology'])},
 {id:'medicine',label:'Heart, Lung & Medicine',slugs:new Set(['general-medicine','cardiology','pulmonology','gastroenterology','ent'])},
 {id:'diagnostics',label:'Diagnostics & Lab',slugs:new Set(['x-ray','ecg','pathology','pharmacy','c-arm'])}
];

const quickTags=['ICU','Dialysis','Heart','Gallstone','Kidney stones','Neurosurgery','X-Ray','Pathology'];

export default function CareNavigator(){
 const [mode,setMode]=useState('all');
 const [query,setQuery]=useState('');

 const activeMode=modes.find(m=>m.id===mode)||modes[0];
 const cleanQuery=query.trim().toLowerCase();

 const matchedCare=useMemo(()=>care.filter(item=>{
  const inMode=!activeMode.slugs||activeMode.slugs.has(item.slug);
  if(!inMode)return false;
  if(!cleanQuery)return true;
  return [item.title,item.name,item.focus,item.description,...item.procedures].join(' ').toLowerCase().includes(cleanQuery);
 }),[activeMode,cleanQuery]);

 const matchedDoctors=useMemo(()=>doctors.filter(doc=>{
  if(!doc.department)return false;
  const inMode=!activeMode.slugs||activeMode.slugs.has(doc.department);
  if(!inMode&&!cleanQuery)return false;
  if(!cleanQuery)return true;
  return [doc.name,doc.specialty,doc.qualification,doc.department].join(' ').toLowerCase().includes(cleanQuery);
 }),[activeMode,cleanQuery]);

 const visibleCare=matchedCare.slice(0,6);

 return <section className={'wrap section '+s.wrapper} aria-labelledby="care-navigator-heading">
  <div className={s.shell}>
   <div className={s.topRow}>
    <div>
     <p className={s.kicker}><span className={s.pulseDot} aria-hidden="true"/> INSTANT CARE FINDER</p>
     <h2 id="care-navigator-heading">Find the Right Department or Specialist</h2>
     <p className={s.subtitle}>Search by symptom, procedure, diagnostic test, or specialist across Devam Hospital&apos;s 20 listed services.</p>
    </div>
    <a href={phone()} className={s.urgentChip}>
     <span className={s.urgentPulse} aria-hidden="true"/>
     <Icon name="ambulance" size={18}/>
     <span><strong>24×7 Emergency</strong><small>Call +91 {hospital.phones[0]}</small></span>
    </a>
   </div>

   <div className={s.controls}>
    <div className={s.searchBox}>
     <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
     <label htmlFor="instant-care-search" className={s.srOnly}>Search departments, procedures or doctors</label>
     <input id="instant-care-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try: ICU, kidney stones, cardiology, X-ray, Dr. Mithilesh..."/>
     {(query||mode!=='all')&&<button type="button" onClick={()=>{setQuery('');setMode('all')}} className={s.clearBtn}>Reset</button>}
    </div>

    <div className={s.tabs} role="tablist" aria-label="Filter care categories">
     {modes.map(m=><button key={m.id} type="button" role="tab" aria-selected={mode===m.id} className={mode===m.id?s.tabActive:s.tab} onClick={()=>setMode(m.id)}>{m.label}</button>)}
    </div>

    <div className={s.quickRow} aria-label="Popular searches">
     <span>Quick lookups:</span>
     {quickTags.map(tag=><button key={tag} type="button" className={cleanQuery===tag.toLowerCase()?s.quickActive:s.quickTag} onClick={()=>{setMode('all');setQuery(tag)}}>{tag}</button>)}
    </div>
   </div>

   <div className={s.resultsGrid}>
    <div className={s.careColumn}>
     <div className={s.colHead}>
      <strong>Matching Services &amp; Facilities</strong>
      <span>{matchedCare.length} {matchedCare.length===1?'match':'matches'}</span>
     </div>
     {visibleCare.length>0?<div className={s.careCards}>
      {visibleCare.map(item=><Link key={item.slug} href={'/departments/'+item.slug} className={s.careCard}>
       <div className={s.cardTop}>
        <span className={s.cardIcon}><Icon name={item.icon} size={22}/></span>
        <span className={s.cardType}>{item.category==='facility'?'Facility':'Specialty'}</span>
       </div>
       <h3>{item.title}</h3>
       <p>{item.procedures[0]||item.focus}</p>
       <span className={s.cardLink}>View department <Icon name="arrow" size={14}/></span>
      </Link>)}
     </div>:<div className={s.emptyBox}>
      <p>No matching department found for &ldquo;{query}&rdquo;.</p>
      <button type="button" onClick={()=>{setQuery('');setMode('all')}}>Show all services</button>
     </div>}
    </div>

    <aside className={s.docColumn} aria-label="Matching specialists">
     <div className={s.colHead}>
      <strong>Specialist Panel</strong>
      <span>{matchedDoctors.length} {matchedDoctors.length===1?'doctor':'doctors'}</span>
     </div>
     <div className={s.docList}>
      {matchedDoctors.slice(0,5).map(doc=><Link key={doc.id} href={'/departments/'+doc.department} className={s.docRow}>
       <span className={s.docDot} aria-hidden="true"/>
       <div>
        <strong>{doc.name}</strong>
        <span>{doc.specialty}{doc.qualification?' · '+doc.qualification:''}</span>
       </div>
       <Icon name="arrow" size={15}/>
      </Link>)}
      {matchedDoctors.length===0&&<p className={s.noDocs}>Call reception on +91 {hospital.phones[0]} to confirm the right consultant for your need.</p>}
     </div>
     <div className={s.docFooter}>
      <Link href="/departments">Browse all {care.length} departments <Icon name="arrow" size={14}/></Link>
      <a href={phone()}><Icon name="phone" size={14}/> Call Reception</a>
     </div>
    </aside>
   </div>
  </div>
 </section>;
}
