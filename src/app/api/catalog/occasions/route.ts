import {getActiveCatalog} from "@/lib/catalog-server";
export const dynamic="force-dynamic";
export async function GET(){
 try{const templates=await getActiveCatalog();const events=Array.from(new Map(templates.map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values());return Response.json(events,{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=120"}});}
 catch{return Response.json([],{status:503,headers:{"Cache-Control":"no-store"}});}
}
