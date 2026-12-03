import {hospital} from '../lib/hospital';
export default function robots(){return {rules:{userAgent:'*',allow:'/'},...(hospital.url?{sitemap:hospital.url+'/sitemap.xml'}:{})}}
