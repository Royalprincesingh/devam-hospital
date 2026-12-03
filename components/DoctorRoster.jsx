'use client';
import {useState} from 'react';
import Link from 'next/link';
import Icon from './Icon';
import {doctors} from '../lib/doctors';
import {phone} from '../lib/hospital';
import s from './DoctorRoster.module.css';

function Portrait({doctor}){
 const [failed,setFailed]=useState(false);
 return <div className={s.portrait+(doctor.featured?' '+s.featuredPortrait:'')}>{doctor.photo&&!failed?<img src={doctor.photo} alt={doctor.name} width={doctor.featured?3840:640} height={doctor.featured?2880:800} loading={doctor.featured?"eager":"lazy"} onError={()=>setFailed(true)}/>:<div className={s.placeholder} aria-label="Doctor photograph not yet supplied"><svg viewBox="0 0 160 160" width="136" height="136" aria-hidden="true"><circle cx="80" cy="52" r="30" fill="#c2dceb"/><path d="M23 145v-14c0-29 24-46 57-46s57 17 57 46v14Z" fill="#c2dceb"/><path d="M58 91l22 34 22-34M80 125v20" fill="none" stroke="#edf7fc" strokeWidth="6"/><path d="M116 118v20m-10-10h20" stroke="#0b73af" strokeWidth="5" strokeLinecap="round"/></svg><span>Photo to be added</span></div>}</div>
}
function DoctorCard({doctor}){return <article className={s.card+(doctor.featured?" "+s.featured:"")}><Portrait doctor={doctor}/><div className={s.body}><p className={s.specialty}>{doctor.specialty}</p><h3>{doctor.name}</h3>{doctor.spellingPending&&!doctor.verified&&<p className={s.verify}>Name spelling to be confirmed</p>}{doctor.qualification&&<p className={s.qualification}>{doctor.qualification}</p>}{!doctor.verified&&<p className={s.verify}>{doctor.featured?"Qualifications and specialty to be confirmed":"Credentials pending confirmation"}</p>}<div className={s.buttons}>{doctor.department&&<Link href={'/departments/'+doctor.department}>Specialty <Icon name="arrow" size={16}/></Link>}<a href={phone()} aria-label={'Enquire about an appointment with '+doctor.name}><Icon name="phone" size={17}/> Enquire</a></div></div></article>}
export function DoctorRoster({searchable=false,featuredOnly=false}){
 const [q,setQ]=useState('');
 const items=doctors.filter(d=>(!featuredOnly||d.featured)&&[d.name,d.specialty,d.qualification].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
 return <div className={s.roster}>{!featuredOnly&&doctors.some(d=>!d.verified)&&<p className={s.note}>Provisional hospital-supplied roster. Names, qualifications and availability are subject to hospital confirmation. Please call reception before booking.</p>}{searchable&&<div className={s.search}><label htmlFor="doctor-roster-search">Search doctor or specialty</label><input id="doctor-roster-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Name or specialty"/><span aria-live="polite">{items.length} doctors</span></div>}<div className={featuredOnly?s.homeGrid:s.grid}>{items.map(doctor=><DoctorCard key={doctor.id} doctor={doctor}/>)}</div>{items.length===0&&<p className={s.note}>No matching doctors. <button type="button" onClick={()=>setQ('')}>Clear search</button></p>}</div>
}
