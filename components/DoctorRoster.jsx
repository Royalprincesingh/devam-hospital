'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import Icon from './Icon';
import {doctors as defaultDoctors} from '../lib/doctors';
import {leadership} from '../lib/care';
import {hospital,phone,services} from '../lib/hospital';
import s from './DoctorRoster.module.css';

const deptIcons=Object.fromEntries(services.map(([slug,,,icon])=>[slug,icon]));

function Portrait({doctor,spotlight=false}){
 const [failed,setFailed]=useState(false);
 useEffect(()=>{setFailed(false)},[doctor?.photo]);
 return <div className={s.portrait+(doctor.featured?' '+s.featuredPortrait:'')+(spotlight?' '+s.spotlightPortrait:'')}>{doctor.photo&&!failed?<img src={doctor.photo} alt={doctor.name} width={doctor.featured?3840:640} height={doctor.featured?2880:800} loading={doctor.featured?"eager":"lazy"} onError={()=>setFailed(true)}/>:<div className={s.placeholder} aria-label="Doctor photograph not yet supplied"><svg viewBox="0 0 160 160" width="136" height="136" aria-hidden="true"><circle cx="80" cy="52" r="30" fill="#c2dceb"/><path d="M23 145v-14c0-29 24-46 57-46s57 17 57 46v14Z" fill="#c2dceb"/><path d="M58 91l22 34 22-34M80 125v20" fill="none" stroke="#edf7fc" strokeWidth="6"/><path d="M116 118v20m-10-10h20" stroke="#0b73af" strokeWidth="5" strokeLinecap="round"/></svg><span>Photo to be added</span></div>}</div>
}

function DoctorCard({doctor}){return <article className={s.card+(doctor.featured?" "+s.featured:"")}><Portrait doctor={doctor}/><div className={s.body}><p className={s.specialty}>{doctor.specialty}</p><h3>{doctor.name}</h3>{doctor.spellingPending&&!doctor.verified&&<p className={s.verify}>Name spelling to be confirmed</p>}{doctor.qualification&&<p className={s.qualification}>{doctor.qualification}</p>}{!doctor.verified&&<p className={s.verify}>{doctor.featured?"Qualifications and specialty to be confirmed":"Credentials pending confirmation"}</p>}<div className={s.buttons}>{doctor.department&&<Link href={'/departments/'+doctor.department}>Specialty <Icon name="arrow" size={16}/></Link>}<a href={phone()} aria-label={'Enquire about an appointment with '+doctor.name}><Icon name="phone" size={17}/> Enquire</a></div></div></article>}

function HomeDoctorShowcase({list}){
 const featured=list.find(d=>d.featured)||list[0];
 if(!featured)return null;
 const specialists=list.filter(d=>d.id!==featured.id);
 return <div className={s.showcase}>
  <article className={s.spotlightCard}>
   <div className={s.spotlightMedia}>
    <Portrait doctor={featured} spotlight/>
    <span className={s.spotlightBadge}>Featured Consultant</span>
   </div>
   <div className={s.spotlightBody}>
    <p className={s.specialty}>{featured.specialty}</p>
    <h3>{featured.name}</h3>
    {featured.qualification&&<p className={s.qualification}>{featured.qualification}</p>}
    {!featured.verified&&<p className={s.spotlightNote}>Qualifications and specialty to be confirmed with reception.</p>}
    <div className={s.spotlightActions}>
     <a href={phone()} className={s.primaryAction} aria-label={'Enquire about an appointment with '+featured.name}><Icon name="phone" size={17}/> Enquire Now</a>
     <Link href="/appointment" className={s.secondaryAction}><Icon name="calendar" size={17}/> Book Visit</Link>
    </div>
   </div>
  </article>
  <div className={s.panel}>
   <div className={s.panelHead}>
    <div className={s.leaderBox}>
     <span className={s.leaderIcon}><Icon name="people" size={24}/></span>
     <div>
      <p className={s.eyebrow}>Hospital Leadership</p>
      <h3>{leadership.name} <span>· {leadership.role}</span></h3>
     </div>
    </div>
    <a href={phone()} className={s.helplineChip}><Icon name="phone" size={16}/> Reception: {hospital.phones[0]}</a>
   </div>
   <div className={s.panelTitleRow}>
    <p className={s.panelTitle}>Specialist Departments &amp; Consultation Panel</p>
    <span className={s.panelCount}>{specialists.length} listed specialists</span>
   </div>
   <div className={s.specialistGrid}>
    {specialists.map(doc=><Link key={doc.id} href={doc.department?'/departments/'+doc.department:'/doctors'} className={s.specialistTile}>
     <span className={s.tileIcon}>{doc.photo?<img src={doc.photo} alt={doc.name} className={s.tileAvatar}/>:<Icon name={deptIcons[doc.department]||'stethoscope'} size={20}/>}</span>
     <span className={s.tileContent}>
      <span className={s.tileDept}>{doc.specialty}</span>
      <strong>{doc.name}</strong>
      {doc.qualification&&<span className={s.tileQual}>{doc.qualification}</span>}
     </span>
     <span className={s.tileArrow} aria-hidden="true"><Icon name="arrow" size={15}/></span>
    </Link>)}
   </div>
   <div className={s.panelFoot}>
    <p>Provisional roster — please call reception to confirm consultant timings and availability.</p>
    <Link href="/doctors" className={s.panelLink}>Explore full directory <Icon name="arrow" size={15}/></Link>
   </div>
  </div>
 </div>;
}

export function DoctorRoster({searchable=false,featuredOnly=false}){
 const [q,setQ]=useState('');
 const [list,setList]=useState(defaultDoctors);
 useEffect(()=>{
  let active=true;
  fetch('/api/media/content',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   if(active&&data&&Array.isArray(data.doctors)){
    setList(Array.from(new Map(data.doctors.map(d=>[d.id,d])).values()));
   }
  }).catch(()=>{});
  return()=>{active=false};
 },[]);
 if(featuredOnly)return <HomeDoctorShowcase list={list}/>;
 const items=list.filter(d=>[d.name,d.specialty,d.qualification].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
 return <div className={s.roster}>{list.some(d=>!d.verified)&&<p className={s.note}>Provisional hospital-supplied roster. Names, qualifications and availability are subject to hospital confirmation. Please call reception before booking.</p>}{searchable&&<div className={s.search}><label htmlFor="doctor-roster-search">Search doctor or specialty</label><input id="doctor-roster-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Name or specialty"/><span aria-live="polite">{items.length} doctors</span><Link href="/admin?tab=doctors" className={s.panelLink}>Upload / Manage Photos <Icon name="arrow" size={14}/></Link></div>}<div className={s.grid}>{items.map(doctor=><DoctorCard key={doctor.id} doctor={doctor}/>)}</div>{items.length===0&&<p className={s.note}>No matching doctors. <button type="button" onClick={()=>setQ('')}>Clear search</button></p>}</div>
}
