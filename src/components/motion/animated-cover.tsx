"use client";

import { useEffect, useRef } from "react";
import type {MotionDesign} from "@/lib/motion";
import { art, demo } from "../../../public/motion/art.js";
import "../../../public/motion/fonts.css";

// Play one brief silent sample as a design scrolls into view. Keep the poster
// underneath for reduced motion, slow font loads and non-JavaScript browsers.
export default function AnimatedCover({design}:{design:MotionDesign}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    const ctx=canvas?.getContext("2d");
    if(!canvas||!ctx||!design.sample||!("IntersectionObserver" in window))return;
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(reduce.matches)return;
    const details={...demo,...design.sample};
    let start=0,frame=0,last=0,disposed=false;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){
        cancelAnimationFrame(frame);
        canvas.style.opacity="0";
        return;
      }
      start=0;
      const draw=(now:number)=>{
        if(disposed||reduce.matches)return;
        if(!start)start=now;
        const elapsed=now-start;
        if(now-last>60){
          last=now;
          ctx.fillStyle="black";
          ctx.fillRect(0,0,canvas.width,canvas.height);
          art(ctx,1.6+elapsed/1000,details,design.clip,null);
          canvas.style.opacity="1";
        }
        if(elapsed<4500)frame=requestAnimationFrame(draw);
        else observer.disconnect();
      };
      frame=requestAnimationFrame(draw);
    },{threshold:.35});
    Promise.all(["Swash","Lora"].map(f=>document.fonts.load("18px "+f)))
      .then(()=>{if(!disposed)observer.observe(canvas)}).catch(()=>{});
    return ()=>{disposed=true;observer.disconnect();cancelAnimationFrame(frame)};
  },[design]);
  return <canvas ref={ref} aria-hidden width={270} height={480} className="absolute inset-0 h-full w-full opacity-0 transition-opacity"/>;
}
