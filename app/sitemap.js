import {hospital,sections,services} from '../lib/hospital';
export default function sitemap(){if(!hospital.url)return [];return ['/',...sections.map(p=>'/'+p),...services.map(s=>'/departments/'+s[0])].map(path=>({url:hospital.url+path}))}
