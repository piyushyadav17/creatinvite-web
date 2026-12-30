"use client";
import {useState,type ReactNode} from "react";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import type {CoverOptions} from "@/lib/luxe-artwork";
export default function OpeningReveal({opening,names,children}:{opening:NonNullable<CoverOptions["opening"]>;names:string;children:ReactNode}){
 const [opened,setOpened]=useState(false);
 const reduced=useReducedMotion();
 if(opening==="none")return <>{children}</>;
 const duration=reduced?0:.65;
 const slide=(direction:number)=>({closed:{x:0},open:{x:direction*105+"%"}});
 return <div className="relative grid grid-cols-1 min-w-0">
  {opened&&<motion.div className="[grid-area:1/1]" initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration}}>{children}</motion.div>}
  <AnimatePresence>
  {!opened&&<motion.section key="cover" initial={false} animate="closed" exit="open" variants={{closed:{opacity:1},open:{opacity:0,transition:{duration:reduced?0:.85}}}} className="invitation-typography relative isolate z-10 mx-auto flex aspect-[2/3] min-h-80 w-full max-w-md flex-col items-center justify-center self-start overflow-hidden rounded-sm bg-[#351729] p-8 text-center text-[#ffe9bd] shadow-xl [grid-area:1/1]">
   {(opening==="doors"||opening==="curtain")&&<>
    <motion.div aria-hidden="true" variants={slide(-1)} transition={{duration}} className={opening==="doors"?"absolute inset-y-0 left-0 -z-10 w-1/2 border-4 border-double border-[#d7b36f] bg-[#53283a]":"absolute inset-y-0 left-0 -z-10 w-1/2 rounded-br-[75%] border-r-4 border-[#d7b36f] bg-[#71334d]"}/>
    <motion.div aria-hidden="true" variants={slide(1)} transition={{duration}} className={opening==="doors"?"absolute inset-y-0 right-0 -z-10 w-1/2 border-4 border-double border-[#d7b36f] bg-[#53283a]":"absolute inset-y-0 right-0 -z-10 w-1/2 rounded-bl-[75%] border-l-4 border-[#d7b36f] bg-[#71334d]"}/>
   </>}
   {opening==="envelope"&&<><div aria-hidden="true" className="absolute inset-5 -z-10 border-2 border-[#d7b36f] bg-[#71334d]"/><motion.div aria-hidden="true" variants={{closed:{y:0,opacity:1},open:{y:"-160%",opacity:0}}} transition={{duration}} className="absolute left-1/2 top-1/4 -z-10 size-52 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#d7b36f] bg-[#53283a]"/></>}
   <motion.div variants={{closed:{opacity:1},open:{opacity:0}}} transition={{duration:reduced?0:.18}} className="relative max-w-full">
    <p className="font-label text-xs uppercase tracking-[.24em]">You are invited</p><h1 className="mt-4 max-w-full break-words font-headline text-3xl leading-tight">{names}</h1>
    <button type="button" className="mt-8 min-h-12 rounded-full border-2 border-[#d7b36f] bg-[#f8e6c3] px-6 py-3 font-label text-sm font-semibold text-[#351729] shadow-xl" onClick={()=>setOpened(true)}>{opening==="doors"?"Open the doors":opening==="curtain"?"Reveal invitation":"Open envelope"}</button>
   </motion.div>
  </motion.section>}
  </AnimatePresence>
 </div>;
}
