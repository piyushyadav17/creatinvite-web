import Image from "next/image";
import type {InvitationDraft} from "@/lib/draft-store";
import type {Template} from "@/lib/data";
import {cn} from "@/lib/utils";

const PAPER={ivory:"bg-[#fffaf1]",blush:"bg-[#f9e6e6]",sage:"bg-[#e8efe3]",gold:"bg-[#f4e5bd]"} as const;
const ALIGN={left:"items-start text-left",center:"items-center text-center",right:"items-end text-right"} as const;
const LOOK={
 royal:{surface:"bg-[#541c24] text-[#f4dfa9]",frame:"border-[#c8a45d]",accent:"text-[#e9c87b]",shape:"rounded-t-[5rem]"},
 floral:{surface:"text-[#57443d]",frame:"border-[#bc9393]",accent:"text-[#996b75]",shape:"rounded-md"},
 traditional:{surface:"text-[#713c20]",frame:"border-[#d5a044]",accent:"text-[#a35b24]",shape:"rounded-t-[3rem]"},
 minimal:{surface:"text-[#403b35]",frame:"border-[#b3a58f]",accent:"text-[#887350]",shape:"rounded-none"},
 kids:{surface:"text-[#62516a]",frame:"border-[#c5adc8]",accent:"text-[#98749a]",shape:"rounded-[2rem]"},
 dark:{surface:"bg-[#171515] text-[#f4e1bd]",frame:"border-[#c6a264]",accent:"text-[#d8b77b]",shape:"rounded-none"}
} as const;

export default function CollectionCard({draft,template,compact,className,artworkAlt=""}:{draft:InvitationDraft;template:Template;compact:boolean;className?:string;artworkAlt?:string}){
 const type=template.layout||"minimal",look=LOOK[type],variant=template.variant||0;
 const dark=type==="royal"||type==="dark";
 const artwork=(alt:string)=><Image src={template.image} alt={alt} width={600} height={240} unoptimized className={cn("w-full shrink-0 object-contain",compact?"max-h-24":"max-h-44")} />;
 const art=artwork(artworkAlt);
  const NameTag = compact || artworkAlt ? "p" : "h2";
 const title=<NameTag className={cn("max-w-full break-words text-balance leading-tight",draft.font==="sans"?"font-title":"font-headline",compact?"text-headline-md":draft.titleSize==="small"?"text-headline-sm":draft.titleSize==="large"?"text-5xl":"text-headline-lg",type==="minimal"&&"uppercase tracking-tight")}>{draft.names}</NameTag>;
 return <article className={cn("invitation-typography flex w-full flex-col overflow-hidden p-2 shadow-paper",dark?look.surface:PAPER[draft.paper],look.surface,look.frame,look.shape,draft.borderStyle==="minimal"?"border-0":draft.borderStyle==="double"?"border-4 border-double":"border-2",className)}>
 <div className={cn("flex min-w-0 flex-1 flex-col gap-3 p-4",look.frame,look.shape,draft.borderStyle!=="minimal"&&"border",ALIGN[draft.align],compact?"justify-center":"min-h-[24rem] justify-center sm:p-8",variant===1&&"gap-5")}>
 {variant!==2&&type!=="minimal"&&art}
 <p className={cn("font-devanagari-serif text-sm tracking-widest",look.accent)}>{draft.heading}</p>
 {variant===1&&<div className={cn("w-12 border-t",look.frame)}/>}
 {title}
 {(variant===2||type==="minimal")&&art}
 {draft.message&&<p className="max-w-full whitespace-pre-wrap break-words font-body text-body-sm">{draft.message}</p>}
 <div className={cn("w-16 border-t",look.frame)}/>
 <p className="max-w-full break-words font-title text-title-md">{draft.dateTime}</p>
 <p className="max-w-full break-words font-body text-body-sm">{draft.venue}</p>
 {draft.rsvp&&!compact&&<p className={cn("max-w-full break-words font-label text-sm",look.accent)}>RSVP: {draft.rsvp}</p>}
 {type==="floral"&&variant===0&&<div className="w-full rotate-180">{artwork("")}</div>}
 </div></article>;
}
