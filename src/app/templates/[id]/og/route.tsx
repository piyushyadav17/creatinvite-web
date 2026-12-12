import { motionById } from "@/lib/motion";
import { motionPreview } from "@/lib/motion-og";

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const design=motionById((await params).id);
  if(!design)return new Response("Template unavailable",{status:404});
  return motionPreview(design.name,design);
}
