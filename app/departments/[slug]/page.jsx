import {notFound} from 'next/navigation';
import {ServiceGuide} from '../../../components/PatientContent';
import Link from 'next/link';
import Icon from '../../../components/Icon';
import {Button,ContactBlock} from '../../../components/Site';
import {care} from '../../../lib/care';
import {pageMeta,phone} from '../../../lib/hospital';
import s from '../../../components/CareDirectory.module.css';
export const dynamicParams=false;
export function generateStaticParams(){return care.map(({slug})=>({slug}))}
export async function generateMetadata({params}){const {slug}=await params;const item=care.find(x=>x.slug===slug);return item?pageMeta(item.title+' in Dubagga, Lucknow',item.description+' Devam Hospital, Hardoi Road, Lucknow.','/departments/'+slug):{}}
export default async function Page({params}){const {slug}=await params;const item=care.find(x=>x.slug===slug);if(!item)notFound();return <div className="wrap interior"><nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/departments">Departments</Link> / {item.title}</nav><div className="department-intro"><p className="eyebrow">DEVAM HOSPITAL · {item.category==='facility'?'HOSPITAL FACILITY':'SPECIALTY ENQUIRY'}</p><h1>{item.title} in Lucknow</h1><div className={s.leadership}><span className={s.icon}><Icon name={item.icon} size={40}/></span><div><h2>{item.focus}</h2><span>Dubagga, Hardoi Road, Lucknow</span></div><Button href={phone()} icon="phone">Call Reception</Button></div><h2>About this service</h2><p style={{maxWidth:'78ch',margin:'12px 0 24px'}}>{item.description}</p>{item.procedures.length>0&&<section style={{margin:'20px 0 28px'}}><h2>Related services</h2><ul className={s.procedures}>{item.procedures.map(p=><li key={p}>{p}</li>)}</ul><p>Contact reception to confirm the procedure and specialist availability.</p></section>}<div className="actions"><Button href="/appointment" icon="calendar">Appointment enquiry</Button><Button href="/contact" icon="pin" secondary>Get directions</Button></div></div><ServiceGuide item={item}/><ContactBlock/><h2>Explore other departments</h2><div className="doctor-grid">{care.filter(x=>x.slug!==slug&&x.category===item.category).slice(0,4).map(x=><Link key={x.slug} href={'/departments/'+x.slug}><Icon name={x.icon}/><strong>{x.title}</strong><span>View details →</span></Link>)}</div></div>}
