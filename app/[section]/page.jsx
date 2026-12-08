import {notFound} from 'next/navigation';
import AppointmentForm from '../../components/AppointmentForm';
import {TechnologyShowcase,EditorialCare,SpecialtyShowcase,AppointmentWizard,HealthAwareness} from '../../components/MedicalShowcase';
import {PatientFinder,CareNavigator,VisitChecklist,HospitalPhotoTour} from '../../components/PatientExperience';
import {CareHighlights,EmergencyBanner,TreatmentLinks,VisitGuide,FAQ,GalleryPreview} from '../../components/PatientContent';
import {CareDirectory,DoctorDirectory} from '../../components/CareDirectory';
import {Button,ContactBlock,ServiceCards} from '../../components/Site';
import {hospital,sections,services,pageMeta,phone} from '../../lib/hospital';
const titles={about:'About Devam Hospital',departments:'Departments & Specialties',doctors:'Our Doctors',facilities:'Hospital Facilities',gallery:'Hospital Gallery',contact:'Contact Devam Hospital',appointment:'Book an Appointment',emergency:'24×7 Emergency & Ambulance',privacy:'Privacy Notice'};
const sectionSeo={
 about:{desc:'About Devam Hospital at M.J.H Plaza, Dubagga–Sitapur Bypass, Hardoi Road, Lucknow — ICU, NICU, ventilator, dialysis, pharmacy, diagnostics and 24×7 emergency care.',keys:['about Devam Hospital','hospital in Dubagga','medical care Hardoi Road Lucknow']},
 departments:{desc:'Explore 20+ hospital departments, general medicine, pharmacy, cardiology, surgery, orthopedics, neurosurgery, urology and diagnostics in Dubagga, Lucknow.',keys:['hospital departments Lucknow','general medicine Dubagga','pharmacy medicine Hardoi Road','surgery urology orthopedics Lucknow']},
 doctors:{desc:'Consult specialist doctors at Devam Hospital, Dubagga, Lucknow — General Medicine, Cardiology, Pulmonology, Gastroenterology, General Surgery, Neurosurgery, Orthopedics & Urology.',keys:['doctors in Dubagga Lucknow','physician near me Hardoi Road','specialist doctor Sitapur Bypass Lucknow']},
 facilities:{desc:'Hospital facilities in Dubagga, Lucknow: ICU, NICU, Ventilator Support, Dialysis Unit, C-Arm Imaging, X-Ray, ECG, Pathology Lab, Pharmacy and Inpatient Admission.',keys:['ICU NICU ventilator Dubagga','medical store pharmacy Dubagga','X-ray ECG pathology Hardoi Road Lucknow']},
 gallery:{desc:'View Devam Hospital exterior and reception photographs at M.J.H Plaza, Hardoi Road, Dubagga, Lucknow.',keys:['Devam Hospital photos','hospital building Dubagga Lucknow']},
 contact:{desc:'Contact Devam Hospital, Dubagga–Sitapur Bypass, Hardoi Road, Lucknow. Call +91 6392500320, +91 7524030569 or +91 8175000124 for 24×7 reception and directions.',keys:['Devam Hospital phone number','hospital contact Dubagga Lucknow','hospital directions Hardoi Road']},
 appointment:{desc:'Request an online doctor consultation, medicine or diagnostic appointment at Devam Hospital, Dubagga, Lucknow via WhatsApp or reception.',keys:['book doctor appointment Dubagga','OPD appointment Hardoi Road Lucknow','WhatsApp hospital booking Lucknow']},
 emergency:{desc:'24×7 Emergency & Ambulance Service in Dubagga, Sitapur Bypass, Hardoi Road, Lucknow. Call +91 6392500320 immediately for urgent medical assistance.',keys:['24x7 emergency hospital near me','ambulance service Dubagga Lucknow','emergency care Hardoi Road']}
};
export const dynamicParams=false;
export function generateStaticParams(){return sections.map(section=>({section}))}
export async function generateMetadata({params}){const {section}=await params;const seo=sectionSeo[section];return titles[section]?pageMeta(titles[section],seo?.desc||(titles[section]+' in Dubagga, Hardoi Road, Lucknow. Call +91 6392500320.'),'/'+section,seo?.keys||[]):{}}
export default async function Section({params}){const {section}=await params;if(!titles[section])notFound();return <div className="wrap interior"><p className="eyebrow">DEVAM HOSPITAL · DUBAGGA, LUCKNOW</p><h1>{titles[section]}</h1>
{section==='about'&&<><div className="about"><img src="/images/original-building.webp" alt="Original Devam Hospital building"/><div><h2>Healthcare in Dubagga, Lucknow</h2><p>Devam Hospital is located at {hospital.address}. Listed facilities include ICU, NICU, ventilator support, dialysis and C-arm imaging. The hospital offers 24×7 emergency and ambulance service.</p><p>Managing Director: Dr. Vimlesh, as listed on the hospital visiting card.</p></div></div><ContactBlock/></>}
{section==='departments'&&<><p>Explore facilities and specialist consultation enquiries at Devam Hospital.</p><CareDirectory/><ContactBlock/></>}
{section==='facilities'&&<><p>Explore the facilities listed in the hospital's published contact material.</p><CareDirectory facilitiesOnly/><ContactBlock/></>}
{section==='doctors'&&<><DoctorDirectory/><ContactBlock/></>}
{section==='gallery'&&<HospitalPhotoTour/>}
{['contact','appointment','emergency'].includes(section)&&<><p>{section==='appointment'?'Submit an appointment request online or call reception. The hospital must confirm appointment availability.':section==='emergency'?'For urgent assistance call the hospital directly. Do not wait for an online response.':'Visit or contact the hospital using the information below.'}</p><div className="numbers">{hospital.phones.map(p=><Button key={p} href={phone(p)} icon="phone">+91 {p}</Button>)}</div><ContactBlock/>{section==='contact'&&<iframe title="Devam Hospital map, Dubagga, Lucknow" className="map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=26.876223,80.8556101&z=16&output=embed"/>}</>}
{section==='about'&&<><EditorialCare/><CareHighlights/><VisitGuide/><EmergencyBanner/><FAQ/></>}
{section==='departments'&&<><PatientFinder/><CareNavigator/><TreatmentLinks/><VisitGuide/></>}
{section==='facilities'&&<><TechnologyShowcase/><SpecialtyShowcase/><EmergencyBanner/><VisitGuide/><FAQ/></>}
{section==='doctors'&&<VisitGuide/>}
{section==='appointment'&&<><AppointmentForm/><AppointmentWizard/><VisitGuide/><VisitChecklist/><HealthAwareness/><FAQ/></>}
{section==='emergency'&&<><EmergencyBanner/><CareHighlights/></>}
{section==='contact'&&<FAQ/>}
{section==='gallery'&&<><p>Explore original photographs of the hospital exterior and reception. Additional facility photographs will be added when available.</p><CareHighlights/></>}
{section==='privacy'&&<p>The appointment request form collects your name, mobile number, selected service, optional doctor preference, preferred visit date and timing, and your consent. Devam Hospital uses these details to respond to your appointment enquiry. Authorized reception staff can access and update requests. Requests are stored in encrypted server-side storage; the website does not request medical records or payment. Contact reception to ask about access, corrections or deletion of your request. The contact page embeds Google Maps, which is subject to Google's privacy terms. Do not send medical records through unverified channels.</p>}
</div>}
