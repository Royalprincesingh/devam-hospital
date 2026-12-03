import {notFound} from 'next/navigation';
import Link from 'next/link';
import Icon from '../../../components/Icon';
import {ContactBlock} from '../../../components/Site';
import {services,pageMeta} from '../../../lib/hospital';
export const dynamicParams=false;
export function generateStaticParams(){return services.map(([slug])=>({slug}))}
export async function generateMetadata({params}){const {slug}=await params;const s=services.find(x=>x[0]===slug);return s?pageMeta((s[1]+' '+s[2]).trim()+' in Dubagga, Lucknow','Enquire about '+s[1]+' at Devam Hospital, Hardoi Road, Lucknow. Call 6392500320.','/departments/'+slug):{}}
export default async function Page({params}){const {slug}=await params;const s=services.find(x=>x[0]===slug);if(!s)notFound();const title=(s[1]+' '+s[2]).trim();return <div className="wrap interior"><Link href="/departments">← All departments</Link><div className="department-intro"><Icon name={s[3]} size={58}/><h1>{title} in Lucknow</h1><p>Contact Devam Hospital in Dubagga, Hardoi Road, Lucknow to enquire about {title.toLowerCase()}, clinical consultation, and current availability.</p></div><ContactBlock/></div>}
