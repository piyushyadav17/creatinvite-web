import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#faf5ea",color:"#344232",padding:38}}>
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",border:"2px solid #b89b60",width:"100%",gap:24,textAlign:"center",padding:50}}>
      <div style={{fontSize:30,letterSpacing:5,color:"#856634"}}>CREATEINVITE.IN</div>
      <div style={{fontSize:65,fontWeight:700,maxWidth:1000}}>Beautiful invitations for every celebration</div>
      <div style={{fontSize:30}}>English & Hindi · Design · Download · Share</div>
      <div style={{fontSize:25,color:"#856634"}}>Free digital invitation maker</div>
    </div>
  </div>, {width:1200,height:630});
}
