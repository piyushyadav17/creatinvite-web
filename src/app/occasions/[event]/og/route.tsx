import { isOccasionSlug } from "@/lib/occasion-content";
import { motionDesigns } from "@/lib/motion";
import { motionPreview } from "@/lib/motion-og";
import { EVENTS } from "@/lib/data";

export async function GET(_request:Request,{params}:{params:Promise<{event:string}>}){
  const {event}=await params;
  if(!isOccasionSlug(event))return new Response("Unknown occasion",{status:404});
  return motionPreview((EVENTS.find(e=>e.id===event)?.label??"Event")+" invitations",motionDesigns.find(d=>d.event===event));
}
