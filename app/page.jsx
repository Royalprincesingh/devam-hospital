import Link from 'next/link';
import Icon from '../components/Icon';
import Hero from '../components/Hero';
import {TechnologyShowcase,EditorialCare,SpecialtyShowcase,AppointmentWizard,HealthAwareness} from '../components/MedicalShowcase';
import {PatientFinder,CareNavigator,VisitChecklist,HospitalPhotoTour} from '../components/PatientExperience';
import {AboutContent,CareHighlights,EmergencyBanner,TreatmentLinks,VisitGuide,LocationContent,FAQ} from '../components/PatientContent';
import {DoctorPreview,DepartmentPreview} from '../components/CareDirectory';
import {Button,ServiceCards,ContactBlock} from '../components/Site';
import {services,phone} from '../lib/hospital';
const highlights=[['people','Experienced','Doctor Team'],['bed','Advanced','ICU & NICU'],['gear','Modern','Medical Equipment'],['ambulance','24×7 Emergency','& Ambulance'],['shield','Patient','Support'],['heart','Patient-Centric','Approach']];
export default function Home(){return <><Hero/><div className="wrap highlights">{highlights.map(([icon,a,b])=><div key={icon}><Icon name={icon} size={38}/><strong>{a}<br/>{b}</strong></div>)}</div><DepartmentPreview/><DoctorPreview/><div className="wrap"><SpecialtyShowcase/><EditorialCare/><TechnologyShowcase/><EmergencyBanner/><PatientFinder/><CareNavigator/><TreatmentLinks/><HospitalPhotoTour/><AppointmentWizard/><VisitChecklist/><HealthAwareness/><FAQ/><LocationContent/></div></>}
