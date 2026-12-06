// Only fixed, non-identifying event names. Never pass draft data, URLs, names or guest tokens.
export type FunnelEvent="template_preview"|"invitation_create"|"invitation_download"|"invitation_publish"|"whatsapp_share";
export function trackPublicFunnel(event:Extract<FunnelEvent,"template_preview"|"invitation_create">){
 if(typeof window==="undefined"||!["createinvite.in","www.createinvite.in"].includes(window.location.hostname))return;
 try{
  if(localStorage.getItem("createinvite-google-analytics-consent-v1")!=="granted")return;
  const path=window.location.pathname.replace(/\/$/,"")||"/";
  if(path!=="/"&&path!=="/templates"&&path!=="/pricing")return;
  const w=window as Window&{gtag?:(...args:unknown[])=>void;"ga-disable-G-N84RE1RESM"?:boolean};
  if(w["ga-disable-G-N84RE1RESM"]||!w.gtag)return;
  w.gtag("event",event,{send_to:"G-N84RE1RESM",page_location:window.location.origin+path,page_referrer:"",page_title:"CreateInvite"});
 }catch{/* Analytics must never interfere with creating invitations. */}
}
