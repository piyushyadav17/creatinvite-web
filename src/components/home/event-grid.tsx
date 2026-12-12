"use client";
import Link from "next/link";
import type {EventId} from "@/lib/data";
import { ArrowRight, Cake, Diamond, Flower2, Heart, House, PartyPopper, Baby, Sun } from "lucide-react";

const OCCASIONS: {id:EventId;title:string;hindi:string;icon:typeof Heart;tone:string}[] = [
  { id: "wedding", title: "Wedding", hindi: "विवाह", icon: Heart, tone: "from-[#faede7] to-[#f1dcd7] text-[#84554f]" },
  { id: "birthday", title: "Birthday", hindi: "जन्मदिन", icon: Cake, tone: "from-[#fbf3dc] to-[#f2e4c1] text-[#85652e]" },
  { id: "engagement", title: "Engagement", hindi: "सगाई", icon: Diamond, tone: "from-[#edf1e8] to-[#dce5d6] text-[#526b51]" },
  { id: "haldi", title: "Haldi", hindi: "हल्दी", icon: Sun, tone: "from-[#fff3d1] to-[#f6e4b1] text-[#88651f]" },
  { id: "mehendi", title: "Mehendi", hindi: "मेहंदी", icon: Flower2, tone: "from-[#edf1e8] to-[#dce5d6] text-[#526b51]" },
  { id: "housewarming", title: "Housewarming", hindi: "गृह प्रवेश", icon: House, tone: "from-[#f9f0e0] to-[#eddfc7] text-[#806440]" },
  { id: "baby-shower", title: "Baby Shower", hindi: "गोद भराई", icon: Baby, tone: "from-[#faede7] to-[#f1dcd7] text-[#84554f]" },
  { id: "anniversary", title: "Anniversary", hindi: "सालगिरह", icon: PartyPopper, tone: "from-[#edf1e8] to-[#dce5d6] text-[#526b51]" },
];

export default function EventGrid({available,onSelect}:{available?:EventId[];onSelect?:(event:EventId)=>void}={}) {
  return (
    <section id="categories" className="bg-light-primary py-12 text-light-on-primary lg:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-display-md-mobile lg:text-display-md">What are you celebrating?</h2>
          <p className="mt-3 font-body text-body-md text-light-on-primary-container">Explore wedding videos or find wording ideas for another celebration.</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5">
          {OCCASIONS.filter(t=>!available||available.includes(t.id)).map(({ id, title, hindi, icon: Icon, tone }) => (
            <li key={id} className="min-w-0">
              <Link href={`/occasions/${id}`} onClick={e=>{if(onSelect&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();onSelect(id)}}} className="group relative isolate flex h-full min-h-[190px] flex-col items-center justify-center overflow-hidden rounded-[24px] border border-[#d5c4a2] bg-gradient-to-br from-[#fffdf8] via-[#faf7f0] to-[#f2ebdd] px-3 py-6 text-center text-light-on-surface shadow-[0_4px_16px_rgba(0,0,0,0.10)] transition-[transform,box-shadow,border-color] duration-300 hover:border-champagne-gold hover:shadow-[0_12px_28px_rgba(0,0,0,0.18)] motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold motion-reduce:transition-none sm:min-h-[204px] sm:px-5 sm:py-7">
                <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] -z-10 rounded-[19px] border border-[#b89a60]/25"/>
                <span aria-hidden="true" className="pointer-events-none absolute -right-9 -top-9 -z-10 size-28 rounded-full border border-[#b89a60]/15"/>
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-12 -z-10 size-32 rounded-full border border-[#b89a60]/15"/>
                <span className={`mb-3 flex size-14 items-center justify-center rounded-full border border-[#b89a60]/30 bg-gradient-to-br shadow-sm sm:size-16 ${tone}`}><Icon className="size-6 sm:size-7" strokeWidth={1.65} aria-hidden="true" /></span>
                <h3 className="font-headline text-[1.35rem] max-w-full break-words font-semibold leading-tight tracking-tight text-[#302f29] sm:text-2xl">{title}</h3>
                <span lang="hi" className="mt-1 font-devanagari-serif text-body-sm text-[#6b6254]">{hindi}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 font-label text-[11px] sm:text-xs font-medium text-[#795d30]">{id==="wedding"?"Explore videos":"Wording ideas"} <ArrowRight className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true"/></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-center">
          <Link href="/templates" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-champagne-gold px-6 font-label text-label-md text-light-on-primary hover:bg-light-primary-container">Browse wedding videos <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
