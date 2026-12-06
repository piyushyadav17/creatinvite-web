"use client";

import {createContext,useCallback,useContext,useEffect,useId,useRef,useState,type ReactNode} from "react";
import {AlertTriangle,Info,X} from "lucide-react";

type Confirmation={title:string;description:string;confirmLabel:string;danger?:boolean};
type Confirm=(options:Confirmation)=>Promise<boolean>;
const ConfirmationContext=createContext<Confirm|null>(null);

export function useConfirmation(){
 const confirm=useContext(ConfirmationContext);
 if(!confirm)throw new Error("ConfirmationProvider is required");
 return confirm;
}

function ConfirmationModal({options,onResolve}:{options:Confirmation;onResolve:(confirmed:boolean)=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const cancel=useRef<HTMLButtonElement>(null);
 const titleId=useId(),descriptionId=useId();
 useEffect(()=>{
  const dialog=ref.current;
  if(!dialog)return;
  dialog.showModal();
  cancel.current?.focus();
  return ()=>{if(dialog.open)dialog.close();};
 },[]);
 const Icon=options.danger?AlertTriangle:Info;
 return <dialog ref={ref} aria-labelledby={titleId} aria-describedby={descriptionId}
   onCancel={event=>{event.preventDefault();onResolve(false);}}
   onClick={event=>{if(event.target===event.currentTarget)onResolve(false);}}
   className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-[2px]">
   <div className="relative p-6 sm:p-7">
    <button type="button" aria-label="Close confirmation" onClick={()=>onResolve(false)} className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low focus-visible:outline-2"><X className="size-5" aria-hidden="true"/></button>
    <div className={"mb-4 flex size-12 items-center justify-center rounded-full "+(options.danger?"bg-red-50 text-red-700":"bg-gold-tint text-light-tertiary")}><Icon className="size-6" aria-hidden="true"/></div>
    <h2 id={titleId} className="pr-7 font-headline text-headline-md">{options.title}</h2>
    <p id={descriptionId} className="mt-2 font-body text-body-md leading-relaxed text-light-on-surface-variant">{options.description}</p>
    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button ref={cancel} type="button" onClick={()=>onResolve(false)} className="min-h-11 rounded-full border border-light-outline-variant px-5 py-2.5 font-label text-label-md focus-visible:outline-2 focus-visible:outline-offset-2">Cancel</button>
      <button type="button" onClick={()=>onResolve(true)} className={"min-h-11 rounded-full px-5 py-2.5 font-label text-label-md focus-visible:outline-2 focus-visible:outline-offset-2 "+(options.danger?"bg-red-700 text-white hover:bg-red-800":"bg-light-primary text-light-on-primary hover:bg-light-primary-container")}>{options.confirmLabel}</button>
    </div>
   </div>
 </dialog>;
}

export default function ConfirmationProvider({children}:{children:ReactNode}){
 const [options,setOptions]=useState<Confirmation|null>(null);
 const pending=useRef<((confirmed:boolean)=>void)|null>(null);
 const resolve=useCallback((confirmed:boolean)=>{
  const finish=pending.current;
  pending.current=null;
  setOptions(null);
  finish?.(confirmed);
 },[]);
 const confirm=useCallback<Confirm>(next=>{
  if(pending.current)return Promise.resolve(false);
  return new Promise<boolean>(finish=>{pending.current=finish;setOptions(next);});
 },[]);
 useEffect(()=>()=>{pending.current?.(false);pending.current=null;},[]);
 return <ConfirmationContext.Provider value={confirm}>{children}{options&&<ConfirmationModal options={options} onResolve={resolve}/>}</ConfirmationContext.Provider>;
}
