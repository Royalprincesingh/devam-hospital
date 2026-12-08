import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import MotionProvider from '../components/MotionProvider';
import QuickAssistance from '../components/QuickAssistance';
import {Header,Footer} from '../components/Site';
import {hospital,services} from '../lib/hospital';

export const metadata={
 ...(hospital.url?{metadataBase:new URL(hospital.url),alternates:{canonical:'/'}}:{}),
 title:{
  default:'Devam Hospital | 24×7 Multispeciality Hospital in Dubagga, Hardoi Road, Lucknow',
  template:'%s | Devam Hospital, Dubagga, Lucknow'
 },
 description:'Devam Hospital at M.J.H Plaza, Dubagga–Sitapur Bypass, Hardoi Road, Lucknow. 24×7 Emergency & Ambulance, ICU, NICU, Ventilator, Dialysis, C-Arm Imaging, Surgery & Specialist Consultations.',
 keywords:[
  'Devam Hospital',
  'hospital near me Lucknow',
  'hospital in Dubagga Lucknow',
  'hospital on Hardoi Road Lucknow',
  'hospital near Sitapur Bypass Lucknow',
  'hospital near Thakurganj Lucknow',
  'hospital near Kakori Lucknow',
  'hospital near IIM Road Lucknow',
  '24x7 emergency hospital Lucknow',
  'ICU NICU hospital Dubagga',
  'dialysis center Hardoi Road Lucknow',
  'multispeciality hospital Dubagga Lucknow',
  'medicine shop in Dubagga Lucknow',
  'medical store near me Dubagga',
  'hospital pharmacy Hardoi Road Lucknow',
  'general medicine physician Dubagga Lucknow',
  'doctor near me Dubagga Lucknow',
  'pathology lab X-ray ECG Dubagga',
  'clinic nursing home Hardoi Road Lucknow'
 ],
 icons:{icon:'/images/logo.webp'},
 robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1}},
 other:{
  'geo.region':'IN-UP',
  'geo.placename':'Dubagga, Lucknow',
  'geo.position':`${hospital.lat};${hospital.lng}`,
  ICBM:`${hospital.lat}, ${hospital.lng}`
 },
 openGraph:{
  siteName:hospital.name,
  locale:'en_IN',
  type:'website',
  title:'Devam Hospital | Multispeciality Hospital in Dubagga, Lucknow',
  description:'24×7 Emergency, ICU, NICU, Ventilator, Dialysis, C-Arm & Specialist Consultations at M.J.H Plaza, Hardoi Road, Dubagga, Lucknow.',
  ...(hospital.url?{images:[{url:hospital.url+'/images/building-4k.webp',alt:'Devam Hospital, Dubagga, Lucknow'}]}:{})
 },
 twitter:{
  card:'summary_large_image',
  title:'Devam Hospital | Multispeciality Hospital in Dubagga, Lucknow',
  description:'24×7 Emergency, ICU, NICU, Ventilator, Dialysis & Specialist Consultations in Dubagga, Hardoi Road, Lucknow.'
 }
};

export default function Layout({children}){
 const schema={
  '@context':'https://schema.org',
  '@type':['Hospital','MedicalOrganization','LocalBusiness'],
  name:hospital.name,
  description:metadata.description,
  telephone:hospital.phones.map(p=>'+91'+p),
  priceRange:'$$',
  address:{
   '@type':'PostalAddress',
   streetAddress:'M.J.H Plaza, Dubagga–Sitapur Bypass, Hardoi Road',
   addressLocality:'Dubagga, Lucknow',
   addressRegion:'Uttar Pradesh',
   addressCountry:'IN'
  },
  geo:{'@type':'GeoCoordinates',latitude:hospital.lat,longitude:hospital.lng},
  hasMap:hospital.map,
  areaServed:[
   'Dubagga','Hardoi Road','Sitapur Bypass','Thakurganj','Balaganj','IIM Road','Kakori','Lucknow','Uttar Pradesh'
  ],
  openingHoursSpecification:[{
   '@type':'OpeningHoursSpecification',
   dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
   opens:'00:00',
   closes:'23:59'
  }],
  contactPoint:hospital.phones.map((p,i)=>({
   '@type':'ContactPoint',
   telephone:'+91'+p,
   contactType:i===0?'emergency':'customer service',
   areaServed:'IN',
   availableLanguage:['English','Hindi']
  })),
  medicalSpecialty:[
   'EmergencyMedicine','Cardiology','Pulmonology','Neurosurgery','Gastroenterology',
   'GeneralSurgery','Orthopedics','Urology','Otolaryngology','ObstetricsAndGynecology','GeneralMedicine','Pharmacy'
  ],
  availableService:services.map(([,name,sub])=>({
   '@type':'MedicalProcedure',
   name:sub?`${name} (${sub})`:name
  })),
  ...(hospital.url?{url:hospital.url,logo:hospital.url+'/images/logo.webp',image:[hospital.url+'/images/building-4k.webp',hospital.url+'/images/original-building.webp']}:{})
 };
 return <html lang="en-IN"><body><MotionProvider/><a className="skip" href="#main">Skip to content</a><Header/><main id="main">{children}</main><Footer/><QuickAssistance/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/></body></html>;
}
