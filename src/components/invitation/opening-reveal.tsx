"use client";
import {useState,type ReactNode} from "react";
import {motion,useReducedMotion} from "framer-motion";
import type {CoverOptions} from "@/lib/luxe-artwork";
export default function OpeningReveal({opening,names,children}:{opening:NonNullable<CoverOptions["opening"]>;names:string;children:ReactNode}){
 const [opened,setOpened]=useState(false);const reduced=useReducedMotion();
 if(opening==="none"||opened)return <motion.div initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.55}}>{children}</motion.div>;
 return <section className="relative isolate flex aspect-[2/3] min-h-80 w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-sm bg-[#351729] p-8 text-center text-[#ffe9bd] shadow-xl mx-auto">
  {opening==="doors"&&<><div aria-hidden="true" className="absolute inset-3 -z-10 rounded-t-[45%] border-4 border-double border-[#d7b36f] bg-[#53283a]"/><div aria-hidden="true" className="absolute inset-y-0 left-1/2 -z-10 w-px bg-[#d7b36f]"/></>}
  {opening==="curtain"&&<><div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 w-1/2 rounded-br-[75%] border-r-4 border-[#d7b36f] bg-[#71334d]"/><div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-1/2 rounded-bl-[75%] border-l-4 border-[#d7b36f] bg-[#71334d]"/></>}
  {opening==="envelope"&&<><div aria-hidden="true" className="absolute inset-5 -z-10 border-2 border-[#d7b36f] bg-[#71334d]"/><div aria-hidden="true" className="absolute left-1/2 top-1/4 -z-10 size-52 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#d7b36f] bg-[#53283a]"/></>}
  <p className="font-label text-xs uppercase tracking-[.24em]">You are invited</p><h1 className="mt-4 max-w-full break-words font-headline text-3xl leading-tight">{names}</h1>
  <button type="button" className="mt-8 min-h-12 rounded-full border-2 border-[#d7b36f] bg-[#f8e6c3] px-6 py-3 font-label text-sm font-semibold text-[#351729] shadow-xl" onClick={()=>setOpened(true)}>{opening==="doors"?"Open the doors":opening==="curtain"?"Reveal invitation":"Open envelope"}</button>
 </section>;
}
