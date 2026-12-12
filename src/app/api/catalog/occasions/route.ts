import {motionOccasions} from "@/lib/motion";

export async function GET(){
  return Response.json(motionOccasions,{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=120"}});
}
