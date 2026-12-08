import Link from 'next/link';
import Icon from '../components/Icon';
import Hero from '../components/Hero';
import {TechnologyShowcase,EditorialCare,SpecialtyShowcase,AppointmentWizard,HealthAwareness} from '../components/MedicalShowcase';
import {PatientFinder,CareNavigator,VisitChecklist,HospitalPhotoTour} from '../components/PatientExperience';
import {AboutContent,CareHighlights,EmergencyBanner,TreatmentLinks,VisitGuide,LocationContent,FAQ} from '../components/PatientContent';
import {DoctorPreview,DepartmentPreview} from '../components/CareDirectory';
import {Button,ServiceCards,ContactBlock} from '../components/Site';
import {services,phone,hospital,pageMeta} from '../lib/hospital';
export const metadata=pageMeta(
 'Devam Hospital | 24×7 Multispeciality Hospital in Dubagga, Hardoi Road, Lucknow',
 'Looking for a hospital, doctor, pharmacy or medicine center near Dubagga, Hardoi Road or Sitapur Bypass, Lucknow? Devam Hospital offers 24×7 Emergency & Ambulance, ICU, NICU, Ventilator, Dialysis, Pharmacy & Specialist Consultations.',
 '/',
 ['nearby hospital Dubagga','24 hour hospital Hardoi Road Lucknow','ambulance near Sitapur Bypass Lucknow','medicine shop in Dubagga Lucknow','medical store pharmacy Hardoi Road Lucknow','general medicine physician Dubagga Lucknow']
);
const faqSchema={
 '@context':'https://schema.org',
 '@type':'FAQPage',
 mainEntity:[
  {'@type':'Question',name:'Where is Devam Hospital located?',acceptedAnswer:{'@type':'Answer',text:hospital.address+'. Located near Dubagga–Sitapur Bypass on Hardoi Road, Lucknow.'}},
  {'@type':'Question',name:'Is emergency and ambulance service available?',acceptedAnswer:{'@type':'Answer',text:'Devam Hospital advertises 24×7 emergency and ambulance service. Call +91 6392500320 for immediate assistance.'}},
  {'@type':'Question',name:'How do I book a consultation?',acceptedAnswer:{'@type':'Answer',text:'Call reception on +91 6392500320, +91 7524030569 or +91 8175000124, or submit an appointment request online.'}},
  {'@type':'Question',name:'Which critical care facilities are listed?',acceptedAnswer:{'@type':'Answer',text:'Devam Hospital lists ICU, NICU, ventilator support, dialysis unit and C-arm imaging.'}}
 ]
};
const highlights=[['people','Experienced','Doctor Team'],['bed','Advanced','ICU & NICU'],['gear','Modern','Medical Equipment'],['ambulance','24×7 Emergency','& Ambulance'],['shield','Patient','Support'],['heart','Patient-Centric','Approach']];
export default function Home(){return <><Hero/><div className="wrap highlights">{highlights.map(([icon,a,b])=><div key={icon}><Icon name={icon} size={38}/><strong>{a}<br/>{b}</strong></div>)}</div><DepartmentPreview/><DoctorPreview/><div className="wrap"><SpecialtyShowcase/><EditorialCare/><TechnologyShowcase/><EmergencyBanner/><PatientFinder/><CareNavigator/><TreatmentLinks/><HospitalPhotoTour/><AppointmentWizard/><VisitChecklist/><HealthAwareness/><FAQ/><LocationContent/></div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema).replace(/</g,'\\u003c')}}/></>}
