import {services} from './hospital';
const content={
icu:['Intensive Care Unit','Critical care','Intensive care involves close monitoring and support for seriously ill patients. Contact reception to confirm admission criteria and current bed availability.'],
nicu:['Neonatal Intensive Care Unit','Newborn care','Neonatal intensive care supports newborns who need specialist monitoring. Ask the hospital about current admission and staffing arrangements.'],
ventilator:['Ventilator Support','Respiratory support','Ventilators provide breathing support when clinically indicated. Call the hospital to confirm availability and transfer arrangements.'],
dialysis:['Dialysis Unit','Kidney care','Dialysis helps remove waste and excess fluid when kidney function is inadequate. Contact reception for scheduling and clinical assessment.'],
'c-arm':['C-Arm Imaging','Medical imaging','C-arm imaging provides real-time X-ray guidance during certain procedures. Confirm procedure availability with the hospital.'],
'general-medicine':['General Medicine','Adult medical care','General medicine consultation covers a broad range of adult medical concerns. Ask reception about the appropriate consultant.'],
cardiology:['Cardiology','Heart health','Cardiology focuses on heart and cardiovascular conditions. Contact reception for current specialist consultation availability.'],
pulmonology:['Pulmonology','Respiratory health','Pulmonology focuses on lung and breathing conditions. Contact reception for specialist consultation availability.'],
neurosurgery:['Neurosurgery','Brain & spine','Neurosurgery concerns surgical conditions of the brain, spine and nervous system. Ask reception about specialist availability.'],
gastroenterology:['Gastroenterology','Digestive health','Gastroenterology focuses on digestive system conditions. Ask reception about specialist consultation availability.'],
'general-surgery':['General Surgery','Surgical consultation','General surgery covers assessment and treatment of surgical conditions. Contact reception to confirm available consultations and procedures.'],
orthopedics:['Orthopedics','Bone & joint health','Orthopedics focuses on bones, joints and the musculoskeletal system. Contact reception for consultation availability.'],
urology:['Urology','Urinary health','Urology focuses on urinary tract and related conditions. Ask reception about specialist consultation availability.']
};
export const care=services.map(([slug,name,sub,icon],index)=>({slug,name,sub,icon,category:index<5?'facility':'specialty',title:content[slug][0],focus:content[slug][1],description:content[slug][2]}));
export const specialties=care.filter(x=>x.category==='specialty');
export const leadership={name:'Dr. Vimlesh',role:'Managing Director'};
