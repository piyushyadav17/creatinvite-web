import { ImageResponse } from "next/og";
import { ARTICLES, getArticle } from "@/lib/blog-content";
export function generateStaticParams(){return ARTICLES.map(a=>({slug:a.slug}));}
export const dynamic="force-static";
export const dynamicParams=false;
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const a=getArticle((await params).slug);if(!a)return new Response("Guide unavailable",{status:404});
 return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#faf5ea",color:"#344232",padding:38}}><div style={{display:"flex",width:"100%",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:24,border:"3px solid #b89b60",textAlign:"center",padding:48}}><div style={{fontSize:26,letterSpacing:4,color:"#856634"}}>CREATEINVITE.IN · INVITATION GUIDES</div><div style={{fontSize:54,fontWeight:700,maxWidth:1000}}>{a.title}</div><div style={{fontSize:30}}>{a.category}</div></div></div>,{width:1200,height:630});
}
