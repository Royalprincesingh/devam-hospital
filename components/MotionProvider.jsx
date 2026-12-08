'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

export default function MotionProvider(){
 const pathname=usePathname();

 useEffect(()=>{
  const bar=document.getElementById('scroll-progress');
  function updateProgress(){
   if(!bar)return;
   const doc=document.documentElement;
   const max=doc.scrollHeight-window.innerHeight;
   const pct=max>0?Math.min(100,Math.max(0,(window.scrollY/max)*100)):0;
   bar.style.transform=`scaleX(${pct/100})`;
  }
  updateProgress();
  window.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress,{passive:true});
  return()=>{
   window.removeEventListener('scroll',updateProgress);
   window.removeEventListener('resize',updateProgress);
  };
 },[pathname]);

 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const targets=Array.from(document.querySelectorAll(
   'main .highlights > div, main .service, main .doctor-grid > *, main article, main .contact-block, main details, main figure, main [class*="heading"], main [class*="head"], main [class*="emergency"], main [class*="wizard"], main [class*="finder"], main [class*="navigator"], main [class*="checkPanel"], main [class*="location"], main [class*="tech"], footer .footgrid > div'
  ));

  const pending=new Set();
  targets.forEach((el,idx)=>{
   const rect=el.getBoundingClientRect();
   if(rect.top<=window.innerHeight*0.92){
    el.setAttribute('data-reveal','visible');
   }else{
    el.setAttribute('data-reveal','');
    el.style.setProperty('--reveal-delay',`${(idx%5)*65}ms`);
    pending.add(el);
   }
  });

  if(pending.size===0)return;

  const io=new IntersectionObserver((entries)=>{
   for(const entry of entries){
    if(entry.isIntersecting){
     entry.target.setAttribute('data-reveal','visible');
     pending.delete(entry.target);
     io.unobserve(entry.target);
    }
   }
  },{threshold:0.05,rootMargin:'0px 0px -24px 0px'});

  pending.forEach(el=>io.observe(el));

  function revealOnScroll(){
   const vh=window.innerHeight;
   for(const el of pending){
    const rect=el.getBoundingClientRect();
    if(rect.top<=vh*0.95){
     el.setAttribute('data-reveal','visible');
     pending.delete(el);
     io.unobserve(el);
    }
   }
  }
  window.addEventListener('scroll',revealOnScroll,{passive:true});

  return()=>{
   io.disconnect();
   window.removeEventListener('scroll',revealOnScroll);
  };
 },[pathname]);

 return <div id="scroll-progress" className="scroll-progress" aria-hidden="true"/>;
}
