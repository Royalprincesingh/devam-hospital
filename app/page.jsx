import Link from 'next/link';
import Icon from '../components/Icon';
import Hero from '../components/Hero';
import {DoctorPreview,DepartmentPreview} from '../components/CareDirectory';
import {Button,ServiceCards,ContactBlock} from '../components/Site';
import {services,phone} from '../lib/hospital';
const highlights=[['people','Experienced','Doctor Team'],['bed','Advanced','ICU & NICU'],['gear','Modern','Medical Equipment'],['ambulance','24×7 Emergency','& Ambulance'],['shield','Patient','Support'],['heart','Patient-Centric','Approach']];
export default function Home(){return <><Hero/><div className="wrap highlights">{highlights.map(([icon,a,b])=><div key={icon}><Icon name={icon} size={38}/><strong>{a}<br/>{b}</strong></div>)}</div><DepartmentPreview/><DoctorPreview/><section className="wrap about section"><img src="/images/original-reception.webp" loading="lazy" alt="Original hospital reception photograph"/><div><p className="eyebrow">ABOUT DEVAM HOSPITAL</p><h2>Healthcare close to home.</h2><p>Devam Hospital is located at M.J.H Plaza, Dubagga–Sitapur Bypass, Hardoi Road, Lucknow. Our listed facilities include ICU, NICU, ventilator support, dialysis and C-arm imaging, with 24×7 emergency and ambulance service.</p><Button href="/about">About Us</Button></div></section><section className="wrap section"><ContactBlock/></section></>}
