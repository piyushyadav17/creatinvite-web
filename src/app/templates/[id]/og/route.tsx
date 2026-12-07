import { ImageResponse } from "next/og";
import { getActiveCatalog } from "@/lib/catalog-server";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const catalog=await getActiveCatalog();const t=catalog.find(t=>t.id===id);if(!t)return new Response("Template unavailable",{status:404});
 const dark=t.theme==="night"||t.theme==="royal";const bg=dark?"#344232":"#faf5ea";const fg=dark?"#fff4d9":"#344232";
 return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:bg,color:fg,padding:38}}>
  <div style={{display:"flex",width:"100%",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:28,border:"3px solid #b89b60",padding:48,textAlign:"center"}}>
   <div style={{fontSize:28,letterSpacing:4}}>CREATEINVITE.IN · TEMPLATE</div>
   <div style={{fontSize:54,fontWeight:700,maxWidth:1000}}>{t.name.slice(0,100)}</div>
   <div style={{fontSize:32}}>{t.eventLabel+" invitation"}</div>
   <div style={{fontSize:26}}>Personalize in English or Hindi</div>
  </div>
 </div>,{width:1200,height:630,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}
