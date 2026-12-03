'use client';
import {useState,useId,useEffect,useRef} from 'react';
import Link from 'next/link';
import Icon from './Icon';
import {care} from '../lib/care';
import {hospital,phone} from '../lib/hospital';
import s from './PatientExperience.module.css';

const pathways=[
 {id:'critical',title:'Critical Care',icon:'bed',subtitle:'ICU, NICU & respiratory support',slugs:['icu','nicu','ventilator','admission']},
 {id:'consult',title:'Specialist Care',icon:'stethoscope',subtitle:'Medical consultations',slugs:['general-medicine','cardiology','pulmonology','ent','gastroenterology']},
 {id:'surgery',title:'Surgical Care',icon:'scan',subtitle:'Surgical consultation & procedures',slugs:['general-surgery','orthopedics','neurosurgery','urology']},
 {id:'family',title:'Women & Newborns',icon:'baby',subtitle:'Maternity & newborn care',slugs:['gynecology','nicu']},
 {id:'diagnostics',title:'Diagnostics',icon:'monitor',subtitle:'Tests & imaging facilities',slugs:['x-ray','ecg','pathology','c-arm']},
 {id:'support',title:'Continuing Care',icon:'kidney',subtitle:'Dialysis & pharmacy',slugs:['dialysis','pharmacy']}
];
const checklist=[
 ['schedule','Confirm the appointment or service availability'],
 ['reports','Gather relevant previous reports and prescriptions'],
 ['medicines','Prepare a current medication list'],
 ['documents','Check required identification and admission documents'],
 ['travel','Plan the route and transport to the hospital']
];
const photos=[
 {src:'/images/original-building.webp',title:'Hospital Exterior',description:'Devam Hospital at M.J.H Plaza, Hardoi Road, Dubagga, Lucknow.'},
 {src:'/images/original-reception.webp',title:'Hospital Reception',description:'The reception area shown in the hospital-supplied original photograph.'}
];
function Heading({eyebrow,title,children}){return <div className={s.heading}><p>{eyebrow}</p><h2>{title}</h2>{children&&<span>{children}</span>}</div>}
export function PatientFinder(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all');
 const id=useId();
 const results=care.filter(c=>(category==='all'||c.category===category)&&[c.title,c.name,c.sub,c.focus,...c.procedures].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const visible=query.trim()?results:results.slice(0,6);
 return <section className={s.block} aria-labelledby={id}><div className={s.finder}><div className={s.finderIntro}><p className={s.eyebrow}>PATIENT ACCESS CENTRE</p><h2 id={id}>Find the right hospital service.</h2><p>Know what consultation, test or procedure you need? Search our service directory and connect directly with reception.</p><div className={s.search}><Icon name="stethoscope" size={23}/><label className={s.sr} htmlFor={id+'-search'}>Search hospital services</label><input id={id+'-search'} placeholder="Try dialysis, hernia or ECG…" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}>×</button>}</div><div className={s.quick}>{['Dialysis','Hernia','ECG','ICU'].map(t=><button key={t} type="button" onClick={()=>{setQuery(t);setCategory('all')}}>{t}</button>)}</div><p className={s.disclaimer}>Service navigation only, not a symptom checker or medical diagnosis. For urgent concerns, call emergency services.</p></div><div className={s.finderResults}><div className={s.filter} aria-label="Filter services">{[['all','All'],['facility','Facilities'],['specialty','Specialties']].map(([k,t])=><button key={k} type="button" aria-pressed={category===k} onClick={()=>setCategory(k)}>{t}</button>)}</div><p className={s.resultCount} aria-live="polite">{results.length} matching services{visible.length<results.length?' · showing '+visible.length:''}</p><div className={s.results}>{visible.map(c=><Link key={c.slug} href={'/departments/'+c.slug}><span className={s.smallIcon}><Icon name={c.icon} size={22}/></span><div><strong>{c.title}</strong><small>{c.focus}</small></div><Icon name="arrow" size={17}/></Link>)}</div>{!results.length&&<p className={s.empty}>No matching services. Try another term or contact reception.</p>}<Link className={s.textLink} href="/departments">Browse all services <Icon name="arrow" size={17}/></Link></div></div></section>
}
export function CareNavigator(){
 const [active,setActive]=useState(pathways[0].id);
 const selected=pathways.find(p=>p.id===active);
 return <section className={s.block}><Heading eyebrow="EXPLORE YOUR OPTIONS" title="A Connected Approach to Healthcare">Select a care category to explore relevant hospital facilities and services.</Heading><div className={s.navigator}><div className={s.pathways}>{pathways.map(p=><button type="button" key={p.id} aria-pressed={active===p.id} onClick={()=>setActive(p.id)}><span className={s.smallIcon}><Icon name={p.icon} size={28}/></span><div><strong>{p.title}</strong><small>{p.subtitle}</small></div><Icon name="arrow" size={18}/></button>)}</div><div className={s.carePanel}><div className={s.orbit} aria-hidden="true"><span/><span/><span/><Icon name={selected.icon} size={78}/></div><p className={s.eyebrow}>CARE PATHWAY</p><h3>{selected.title}</h3><p>{selected.subtitle}</p><div className={s.panelLinks}>{selected.slugs.map(slug=>{const item=care.find(c=>c.slug===slug);return item&&<Link href={'/departments/'+slug} key={slug}>{item.title}<Icon name="arrow" size={16}/></Link>})}</div><a className={s.textLink} href={phone()}><Icon name="phone" size={17}/> Confirm availability with reception</a></div></div><p className={s.footnote}>Illustrative care categories, not a physical hospital floor plan.</p></section>
}
export function VisitChecklist(){
 const [checked,setChecked]=useState([]);
 const count=checked.length;
 return <section className={s.block}><div className={s.checkPanel}><div><p className={s.eyebrow}>BEFORE YOU ARRIVE</p><h2>Make your hospital visit easier.</h2><p>Use this interactive checklist to prepare for your visit. No personal information is requested or saved.</p><div className={s.progressRow}><span>{count} of {checklist.length} completed</span><strong>{Math.round(count/checklist.length*100)}%</strong></div><div className={s.progress} role="progressbar" aria-label="Visit checklist progress" aria-valuemin={0} aria-valuemax={checklist.length} aria-valuenow={count}><span style={{width:count/checklist.length*100+'%'}}/></div><a href={hospital.map} className={s.textLink}><Icon name="pin" size={19}/> Get directions to Devam Hospital</a></div><div className={s.checkItems}>{checklist.map(([id,label])=><label key={id}><input type="checkbox" checked={checked.includes(id)} onChange={e=>setChecked(old=>e.target.checked?[...old,id]:old.filter(x=>x!==id))}/><span>{label}</span></label>)}<button type="button" className={s.reset} onClick={()=>setChecked([])}>Reset checklist</button></div></div></section>
}
export function HospitalPhotoTour(){
 const [index,setIndex]=useState(null);const dialog=useRef(null);
 useEffect(()=>{if(index!==null&&!dialog.current?.open)dialog.current?.showModal();if(index===null&&dialog.current?.open)dialog.current.close()},[index]);
 return <section className={s.block}><Heading eyebrow="A CLOSER LOOK" title="Explore Devam Hospital">View the original hospital exterior and reception photographs.</Heading><div className={s.photoGrid}>{photos.map((p,i)=><button type="button" key={p.src} onClick={()=>setIndex(i)}><img src={p.src} alt={p.title} loading="lazy"/><span><strong>{p.title}</strong><small>Expand photograph ↗</small></span></button>)}</div><dialog ref={dialog} className={s.dialog} onClose={()=>setIndex(null)} onCancel={()=>setIndex(null)} onClick={e=>{if(e.target===e.currentTarget)setIndex(null)}}>{index!==null&&<div className={s.dialogBody}><button type="button" className={s.close} aria-label="Close gallery" onClick={()=>setIndex(null)}>×</button><img src={photos[index].src} alt={photos[index].title}/><div className={s.dialogCaption}><button type="button" aria-label="Previous photograph" onClick={()=>setIndex(i=>(i+photos.length-1)%photos.length)}>←</button><div><strong>{photos[index].title}</strong><p>{photos[index].description}</p></div><button type="button" aria-label="Next photograph" onClick={()=>setIndex(i=>(i+1)%photos.length)}>→</button></div></div>}</dialog></section>
}
