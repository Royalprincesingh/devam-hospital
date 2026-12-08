import {hospital,sections,services} from '../lib/hospital';

export default function sitemap(){
 if(!hospital.url)return [];
 const now=new Date().toISOString();
 const highPriority=new Set(['/','/appointment','/emergency','/doctors','/departments','/facilities']);
 return [
  {url:hospital.url+'/',lastModified:now,changeFrequency:'weekly',priority:1.0},
  ...sections.map(p=>({
   url:hospital.url+'/'+p,
   lastModified:now,
   changeFrequency:p==='privacy'?'yearly':'weekly',
   priority:highPriority.has('/'+p)?0.9:p==='privacy'?0.3:0.8
  })),
  ...services.map(s=>({
   url:hospital.url+'/departments/'+s[0],
   lastModified:now,
   changeFrequency:'monthly',
   priority:0.85
  }))
 ];
}
