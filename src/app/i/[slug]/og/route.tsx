import {ImageResponse} from "next/og";
import {resolvePublicInvitation} from "@/lib/public-invitation";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const draft=await resolvePublicInvitation(slug);if(!draft)return new Response("Invitation unavailable",{status:404,headers:{"Cache-Control":"no-store"}});
 const safe=(s:string,n:number)=>Array.from(s).slice(0,n).join("");
 return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:"#f5ecd9",color:"#493a23",padding:36}}><div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",border:"3px solid #b69a60",width:"100%",height:"100%",padding:48,textAlign:"center",gap:22}}><div style={{fontSize:30,letterSpacing:6,color:"#8b713f"}}>YOU ARE INVITED</div><div style={{fontSize:54,fontWeight:700,maxWidth:1000}}>{safe(draft.names,85)}</div><div style={{fontSize:28,maxWidth:950}}>{safe(draft.dateTime,100)}</div><div style={{fontSize:25,maxWidth:950}}>{safe(draft.venue,100)}</div><div style={{fontSize:22,color:"#8b713f"}}>CreateInvite.in</div></div></div>,{width:1200,height:630,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});
}
