import type {Metadata} from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import MotionCollection from "@/components/motion/collection";

export const metadata:Metadata={title:"Create a wedding video invitation",robots:{index:false,follow:false}};
export default async function CreatePage({searchParams}:{searchParams:Promise<{event?:string}>}){
  const {event}=await searchParams;
  return <>
    <SiteHeader/>
    <main className="mx-auto max-w-6xl px-gutter-md py-section-sm">
      <h1 className="text-center font-display text-display-md-mobile md:text-display-md">Choose a video invitation</h1>
      <p className="my-6 text-center">Edit your invitation and download it for free. No signup needed.</p>
      <MotionCollection event={event}/>
      <p className="mt-8 text-center"><Link href="/resume" className="underline">Resume a saved invitation</Link></p>
    </main>
    <SiteFooter/>
  </>;
}
