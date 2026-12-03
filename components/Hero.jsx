import Link from 'next/link';
import {Button} from './Site';
import {services,phone} from '../lib/hospital';
import styles from './Hero.module.css';

export default function Hero(){
 return <section className={styles.hero} aria-labelledby="hero-title">
   <svg className={styles.waves} viewBox="0 0 1536 490" preserveAspectRatio="none" aria-hidden="true">
     <path d="M0 250 C155 438 470 485 830 442 S1330 80 1536 0 L1536 70 C1365 165 1310 452 1000 490 H0Z" fill="#49b4ed" opacity=".25"/>
     <path d="M0 378 C230 470 420 465 710 458 S1210 270 1536 120 V245 C1300 330 1280 460 1100 490 H0Z" fill="#fff" opacity=".45"/>
     <path d="M1536 0 C1360 25 1280 290 1050 410 L1536 490Z" fill="#087ebf" opacity=".22"/>
     <g fill="#fff" opacity=".13"><path d="M610 36h12v-12h12v12h12v12h-12v12h-12V48h-12z"/><path d="M1480 429h18v-18h18v18h18v18h-18v18h-18v-18h-18z"/></g>
   </svg>
   <div className={styles.stage}>
     <div className={styles.building}>
       <img src="/images/building-4k.webp" width="3840" height="2160" fetchPriority="high" alt="Enhanced view of Devam Hospital exterior, Dubagga, Lucknow"/>
     </div>
     <div className={styles.copy}>
       <p className={styles.kicker}>YOUR HEALTH, OUR PRIORITY <span/></p>
       <h1 id="hero-title">Devam <em>Hospital</em></h1>
       <h2>A Multi-Speciality Hospital in Lucknow</h2>
       <div className={styles.pill}>{services.slice(0,5).map(([slug,name])=><Link key={slug} href={'/departments/'+slug}>{name}</Link>)}</div>
       <p className={styles.description}>Advanced Care <span>|</span> Specialist Consultations <span>|</span> Medical Facilities<br/>Compassionate Treatment</p>
       <div className={styles.actions}><Button href="/appointment" icon="calendar">Book Appointment</Button><Button href={phone()} icon="phone" secondary>Call Now</Button></div>
     </div>
     <div className={styles.reception}>
       <svg viewBox="0 0 520 330" preserveAspectRatio="none" className={styles.frame} role="img" aria-label="Enhanced view of Devam Hospital reception with golden lettering">
         <defs><clipPath id="devam-reception-frame"><path d="M113 2 H486 Q518 2 518 34 V296 Q518 328 486 328 H38 Q2 328 8 292 L68 39 Q77 2 113 2Z"/></clipPath></defs>
         <image href="/images/reception-4k.webp" width="520" height="330" preserveAspectRatio="xMidYMid slice" clipPath="url(#devam-reception-frame)"/>
         <path d="M113 2 H486 Q518 2 518 34 V296 Q518 328 486 328 H38 Q2 328 8 292 L68 39 Q77 2 113 2Z" fill="none" stroke="rgba(56,189,248,0.65)" strokeWidth="3.5"/>
       </svg>
     </div>
     <p className={styles.photoNote}>Enhanced reference photographs</p>
   </div>
 </section>
}
