import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import {getActiveCatalog} from "@/lib/catalog-server";
import type {EventId} from "@/lib/data";
const COPY: Partial<Record<EventId,{title:string;intro:string;tip:string}>> = {
 wedding:{title:"Wedding invitations",intro:"Invite family and friends to your wedding with traditional, royal or floral designs in English or Hindi.",tip:"Include both names, the wedding date, ceremony time, venue and a contact for questions."},
 birthday:{title:"Birthday invitations",intro:"Find a playful or elegant design for a child's first birthday, a milestone party or a family celebration.",tip:"Add the birthday person's name, party time, location and any special dress or activity instructions."},
 engagement:{title:"Engagement invitations",intro:"Celebrate a roka or ring ceremony with a personalized invitation for both families.",tip:"Include the couple's names, ceremony time and venue."},
 haldi:{title:"Haldi invitations",intro:"Invite guests to your turmeric ceremony with warm, festive Indian designs.",tip:"Share the ceremony time, venue and any yellow dress-code request."},
 mehendi:{title:"Mehendi invitations",intro:"Choose a colorful design to invite loved ones to your mehendi celebration.",tip:"Include the start time, location and any dress or music details."},
 housewarming:{title:"Griha Pravesh invitations",intro:"Welcome friends and family to your new home with a housewarming or Griha Pravesh invitation.",tip:"Mention the puja or gathering time, address and directions."},
 "baby-shower":{title:"Baby shower invitations",intro:"Celebrate a growing family with a sweet baby shower or Godh Bharai invitation.",tip:"Include the host's name, date, venue and any guest instructions."},
 anniversary:{title:"Anniversary invitations",intro:"Bring loved ones together for a wedding anniversary or milestone celebration.",tip:"Add the couple's names, anniversary milestone, time and venue."},
 festival:{title:"Festival invitations",intro:"Invite loved ones to a festive gathering, family puja or celebration.",tip:"Mention the festival, program timing and venue."}
};
type Props={params:Promise<{event:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {event}=await params;const item=COPY[event as EventId];return item?{title:item.title+" maker",description:item.intro,alternates:{canonical:"/occasions/"+event}}:{robots:{index:false,follow:false}};}
export default async function OccasionPage({params}:Props){
 const {event}=await params;const item=COPY[event as EventId];if(!item)notFound();
 const catalog=await getActiveCatalog().catch(()=>null);const templates=catalog?.filter(t=>t.event===event);
 return <><SiteHeader/><main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl"><h1 className="font-display text-display-md-mobile lg:text-display-md">{item.title}</h1><p className="mt-3 max-w-2xl font-body text-body-lg">{item.intro}</p><Link href={"/templates?event="+event} className="mt-5 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse designs</Link>{templates?<TemplateGallery initialEvent={event as EventId} templates={templates}/>:<p role="alert" className="mt-6">Designs are temporarily unavailable. Please try again.</p>}<section className="mt-10 max-w-2xl space-y-3"><h2 className="font-headline text-headline-md">What should I include?</h2><p>{item.tip}</p><h2 className="font-headline text-headline-md">Can I share on WhatsApp?</h2><p>Personalize your invitation, preview it, then download it or publish a link to share with guests.</p><Link href="/templates" className="underline">Explore other occasions</Link></section></main><SiteFooter/></>;
}
