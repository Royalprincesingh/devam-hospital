import {hospital} from '../lib/hospital';
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/']},...(hospital.url?{sitemap:hospital.url+'/sitemap.xml'}:{})}}
