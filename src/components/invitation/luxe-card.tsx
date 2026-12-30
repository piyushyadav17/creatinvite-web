import Image from "next/image";
import type {ReactNode} from "react";
import type {InvitationDraft} from "@/lib/draft-store";
import type {Template} from "@/lib/data";
import {luxeArtworkPath,luxeSpec} from "@/lib/luxe-artwork";
import {cn} from "@/lib/utils";

const INK = {pearl:"text-[#563728]",ruby:"text-[#fff0c9]",rose:"text-[#6b3444]",jade:"text-[#ffedc9]",saffron:"text-[#713b1d]",midnight:"text-[#fff0ce]",sage:"text-[#344e3b]",sky:"text-[#254b68]",lilac:"text-[#513c70]",peach:"text-[#784331]",ink:"text-[#f4e9d1]",sand:"text-[#554332]",mint:"text-[#35574f]",cobalt:"text-[#fff0d7]",plum:"text-[#ffe9d4]"} as Record<string,string>;
const TONE={auto:"",ink:"text-[#242024]",white:"text-white",burgundy:"text-[#722f46]",forest:"text-[#244c3e]",gold:"text-[#a77835]"};
const TINT={none:"",ivory:"bg-[#fff9ed]/95",blush:"bg-[#fbe7e8]/95",sage:"bg-[#e6efdf]/95",gold:"bg-[#fff0c9]/95"};
const ALIGN={left:"items-start text-left",center:"items-center text-center",right:"items-end text-right"};
const POS={center:"justify-center",upper:"justify-start",lower:"justify-end"};
const PHOTO={arch:"aspect-[4/5] rounded-t-[50%] rounded-b-md",circle:"aspect-square rounded-full",rectangle:"aspect-[4/3] rounded-md"};
const BLOCK_SIZE={small:"text-xs",medium:"text-sm",large:"text-xl"};
export function LuxeCanvas({draft,template,children,compact=false,className,artworkAlt="",secondary=false}:{draft:InvitationDraft;template:Template;children:ReactNode;compact?:boolean;className?:string;artworkAlt?:string;secondary?:boolean}){
 const spec=luxeSpec(template.id),opts=draft.coverOptions;
 const tint=opts?.paperTint??"none";
 const ink=opts?.textTone&&opts.textTone!=="auto"?TONE[opts.textTone]:tint!=="none"?"text-[#47352f]":INK[spec.palette];
 return <article data-design-version="3" data-artwork-family={spec.family} className={cn("invitation-typography relative isolate grid grid-cols-1 w-full max-w-full min-w-0 overflow-hidden rounded-[3px] before:aspect-[2/3] before:w-full before:min-w-0 before:[grid-area:1/1] before:content-[''] bg-[#faf1e5] shadow-paper",ink,className)}>
  <Image src={luxeArtworkPath(template.id)} alt={artworkAlt} width={800} height={1200} unoptimized loading={compact?"lazy":"eager"} className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-fill"/>
  <div className={cn("relative flex min-w-0 flex-col [grid-area:1/1] [overflow-wrap:anywhere] px-[15%] pt-[27%] pb-[30%]",compact?"gap-1.5":"gap-3",secondary?"items-center justify-center text-center":ALIGN[draft.align],!secondary&&POS[opts?.placement??"center"],secondary&&"py-[29%]")}>
   <div className={cn("flex w-full min-w-0 flex-col ",compact?"gap-1.5":"gap-3",secondary?"items-center text-center":ALIGN[draft.align],TINT[tint],tint!=="none"&&"rounded-sm p-2",draft.borderStyle==="double"&&"border-4 border-double border-current p-2")}>
    {children}
   </div>
  </div>
 </article>;
}
export default function LuxeCard({draft,template,compact,className,artworkAlt=""}:{draft:InvitationDraft;template:Template;compact:boolean;className?:string;artworkAlt?:string}){
  const NameTag = compact || artworkAlt ? "p" : "h2";
 const spec=luxeSpec(template.id), opts=draft.coverOptions;
 const blocks=opts?.blocks??[];
 const photo=opts?.photo&&draft.photos?.[0];
 const title=compact?"text-[clamp(1rem,2.6vw,1.6rem)]":draft.titleSize==="small"?"text-2xl":draft.titleSize==="large"?"text-[clamp(2rem,6vw,3.15rem)]":"text-[clamp(1.8rem,5vw,2.6rem)]";
 const custom=(position:"above"|"below")=>blocks.map((block,i)=>block.position===position&&block.text.trim()?<p key={i} className={cn("max-w-full whitespace-pre-wrap font-body leading-snug",compact?"text-[10px]":BLOCK_SIZE[block.size])}>{block.text}</p>:null);
 const divider=draft.borderStyle!=="minimal"&&<svg aria-hidden="true" viewBox="0 0 150 12" className="h-3 w-20 shrink-0 opacity-70" stroke="currentColor" fill="none"><path d="M0 6h62m26 0h62M75 1l6 5-6 5-6-5Z"/><circle cx="62" cy="6" r="1.4"/><circle cx="88" cy="6" r="1.4"/></svg>;
 return <LuxeCanvas draft={draft} template={template} compact={compact} className={className} artworkAlt={artworkAlt}>
  {custom("above")}
  {draft.heading&&<p className={cn("max-w-full whitespace-pre-wrap font-devanagari-serif leading-relaxed",compact?"text-[10px]":"text-xs sm:text-sm",spec.layout==="editorial"&&"tracking-[0.17em] uppercase")}>{draft.heading}</p>}
  {photo&&<Image src={"/api/invitation-photo/"+photo} alt="Celebration cover photo" width={500} height={500} unoptimized loading={compact?"lazy":"eager"} className={cn("w-[57%] max-w-36 border border-current/25 object-cover shadow-sm",PHOTO[opts?.photoShape??"arch"])}/>}
  <NameTag className={cn("max-w-full whitespace-pre-wrap break-words text-balance leading-[1.08]",draft.font==="sans"?"font-title":"font-headline",title,spec.layout==="editorial"&&"tracking-[-0.035em]")}>{draft.names}</NameTag>
  {divider}
  {draft.message&&<p className={cn("max-w-full whitespace-pre-wrap text-pretty font-body leading-relaxed",compact?"text-[10px]":"text-xs sm:text-sm")}>{draft.message}</p>}
  {draft.dateTime&&<p className={cn("max-w-full whitespace-pre-wrap font-title font-semibold leading-snug",compact?"text-xs":"text-sm sm:text-base")}>{draft.dateTime}</p>}
  {draft.venue&&<p className={cn("max-w-full whitespace-pre-wrap font-body leading-relaxed",compact?"text-[10px]":"text-xs sm:text-sm")}>{draft.venue}</p>}
  {custom("below")}
  {draft.rsvp&&!compact&&<p className="max-w-full whitespace-pre-wrap font-label text-xs">RSVP: {draft.rsvp}</p>}
 </LuxeCanvas>;
}
