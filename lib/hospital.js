export const hospital={name:'Devam Hospital',address:'M.J.H Plaza, Dubagga–Sitapur Bypass, Hardoi Road, Lucknow, Uttar Pradesh, India',phones:['6392500320','7524030569','8175000124'],lat:26.876223,lng:80.8556101,map:'https://www.google.com/maps/search/?api=1&query=26.876223%2C80.8556101',url:(process.env.NEXT_PUBLIC_SITE_URL||'').replace(/\/$/,'')};
export const phone=(p=hospital.phones[0])=>'tel:+91'+p;
export const navigation=[['Home','/'],['About Us','/about'],['Departments','/departments'],['Doctors','/doctors'],['Facilities','/facilities'],['Gallery','/gallery'],['Contact Us','/contact']];
export const services=[['icu','ICU','Intensive Care Unit','bed'],['nicu','NICU','Neonatal ICU','baby'],['ventilator','Ventilator','Support','monitor'],['dialysis','Dialysis','Unit','kidney'],['c-arm','C-Arm','Imaging','scan'],['general-medicine','General','Medicine','stethoscope'],['cardiology','Cardiology','','heart'],['pulmonology','Pulmonology','','lungs'],['neurosurgery','Neurosurgery','','brain'],['gastroenterology','Gastroenterology','','stethoscope'],['general-surgery','General Surgery','','scan'],['orthopedics','Orthopedics','','bed'],['urology','Urology','','kidney'],["ent","ENT","Ear, Nose & Throat","stethoscope"],["gynecology","Gynecology & Obstetrics","","baby"],["x-ray","X-Ray","","scan"],["ecg","ECG","","heart"],["pathology","Pathology","","monitor"],["pharmacy","Pharmacy","","shield"],["admission","Inpatient Admission","","bed"]];
export const sections=['about','departments','doctors','facilities','gallery','contact','appointment','emergency','privacy'];
export function pageMeta(title,description,path,keywords=[]){
 const baseKeywords=['Devam Hospital','hospital in Dubagga Lucknow','hospital on Hardoi Road Lucknow','hospital near Sitapur Bypass Lucknow','multispeciality hospital Lucknow','24x7 emergency hospital Lucknow'];
 return {
  title,
  description,
  keywords:[...baseKeywords,...keywords],
  ...(hospital.url?{alternates:{canonical:hospital.url+path},openGraph:{title,description,url:hospital.url+path,siteName:hospital.name,locale:'en_IN',type:'website',images:[{url:hospital.url+'/images/building-4k.webp',alt:'Devam Hospital, Dubagga, Lucknow'}]},twitter:{card:'summary_large_image',title,description,images:[hospital.url+'/images/building-4k.webp']}}:{openGraph:{title,description,siteName:hospital.name,locale:'en_IN',type:'website'},twitter:{card:'summary',title,description}})
 };
}
