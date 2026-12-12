import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { MotionDesign } from "./motion";

export async function motionPreview(title:string,design?:MotionDesign) {
  const poster=design?await readFile(join(process.cwd(),"public",design.poster)):null;
  return new ImageResponse(
    <div style={{display:"flex",alignItems:"center",width:"100%",height:"100%",padding:50,background:"#f8f5ef",color:"#392629",gap:54}}>
      {poster&&(
        // next/og needs embedded local bytes.
        // eslint-disable-next-line @next/next/no-img-element
        <img width={294} height={523} alt="" src={"data:image/jpeg;base64,"+poster.toString("base64")}/>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:24,width:poster?710:1060}}>
        <div style={{fontSize:26,letterSpacing:4,color:"#842b46"}}>CREATEINVITE.IN</div>
        <div style={{fontSize:68,fontWeight:700}}>{title}</div>
        <div style={{fontSize:32,color:"#842b46"}}>{design?"Video invitation · "+design.duration+" seconds":"Animated invitations"}</div>
      </div>
    </div>,{width:1200,height:630}
  );
}
