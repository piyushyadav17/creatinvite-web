"use client";
import {useState,useRef} from "react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import {isEventId,type Template} from "@/lib/data";
import {BUILTIN_ARTWORK,designFromTemplate} from "@/lib/template-design";
import {createTemplate,uploadTemplateArtwork} from "@/lib/admin-catalog-actions";
import {compressPhoto} from "@/lib/compress-photo";
import InvitationCard from "@/components/invitation-card";
import {sampleDraftFromTemplate} from "@/lib/draft-store";
const field="w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3";
type Props={source?:Template;onClose:()=>void;categories:{id:string;name:string}[]};
export default function CreateTemplateForm({source,onClose,categories}:Props){
 const router=useRouter(),lock=useRef(false);
 const [busy,setBusy]=useState(false),[uploading,setUploading]=useState(false);
 const [name,setName]=useState(source?source.name+" copy":"");
 const [event,setEvent]=useState<Template["event"]>(source?.event||((categories.find(c=>isEventId(c.id))?.id||"wedding") as Template["event"]));
 const [theme,setTheme]=useState<Template["theme"]>(source?.theme||"royal");
 const [layout,setLayout]=useState<Template["layout"]>(source?.layout||"royal");
 const [variant,setVariant]=useState(source?.variant||0);
 const [paper,setPaper]=useState<NonNullable<Template["defaultPaper"]>>(source?.defaultPaper||"ivory");
 const [image,setImage]=useState(source?.image||BUILTIN_ARTWORK[0]);
 const [styles,setStyles]=useState(source?.styles.join(", ")||"Traditional, Indian");
 const [heading,setHeading]=useState(source?.heading||"You're invited");
 const [names,setNames]=useState(source?.names||"Your names");
 const [details,setDetails]=useState(source?.details||"Event date • Venue");
 const [tier,setTier]=useState<Template["tier"]>(source?.tier||"Free");
 const [price,setPrice]=useState(String((source?.priceMinor||0)/100));
 const sample:Template={id:"custom-00000000-0000-0000-0000-000000000000",name,event,eventLabel:categories.find(e=>e.id===event)?.name||event,styles:styles.split(",").map(s=>s.trim()).filter(Boolean),tier,theme,image,heading,names,details,popularity:0,layout,variant,defaultPaper:paper};
 async function upload(file:File){
  if(lock.current)return;lock.current=true;setUploading(true);
  try{const blob=await compressPhoto(file);const form=new FormData();form.append("artwork",blob,"artwork.webp");const result=await uploadTemplateArtwork(form);if(!result.path)throw new Error(result.error||"Upload failed");setImage(result.path);toast.success("Artwork uploaded.");}catch(e){toast.error(e instanceof Error?e.message:"Artwork upload failed.");}finally{lock.current=false;setUploading(false);}
 }
 async function submit(e:React.FormEvent){
  e.preventDefault();if(lock.current)return;
  const value=tier==="Free"?0:Math.round(Number(price)*100);
  if(tier==="Premium"&&!/^\d+(\.\d{1,2})?$/.test(price)){toast.error("Enter a valid price.");return;}
  lock.current=true;setBusy(true);
  try{const result=await createTemplate({...designFromTemplate(sample),name,event,styles:sample.styles,heading,names,details,tier,priceMinor:value});if(!result.id){toast.error(result.error||"Unable to create template.");return;}toast.success("Template saved as inactive draft. Preview it, then activate when ready.");onClose();router.refresh();}finally{lock.current=false;setBusy(false);}
 }
 return <section className="grid gap-5 rounded-xl border border-light-outline-variant p-4 lg:grid-cols-2"><form onSubmit={submit} className="flex min-w-0 flex-col gap-3"><h2 className="font-headline text-headline-md">{source?"Duplicate template":"Create template"}</h2><p className="text-sm">New artwork and layout are saved as a new design version. Existing invitations keep their original design.</p>
 <label>Name<input className={field} value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></label>
 <label>Occasion<select className={field} value={event} onChange={e=>setEvent(e.target.value as Template["event"])}>{categories.filter(e=>isEventId(e.id)).map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
 <div className="grid gap-3 sm:grid-cols-2"><label>Theme<select className={field} value={theme} onChange={e=>setTheme(e.target.value as Template["theme"])}>{["royal","sage","blush","marigold","ivory","night"].map(t=><option key={t}>{t}</option>)}</select></label><label>Layout<select className={field} value={layout} onChange={e=>setLayout(e.target.value as Template["layout"])}>{["royal","floral","traditional","minimal","kids","dark"].map(t=><option key={t}>{t}</option>)}</select></label><label>Variation<select className={field} value={variant} onChange={e=>setVariant(Number(e.target.value))}>{[0,1,2].map(t=><option key={t} value={t}>{t+1}</option>)}</select></label><label>Paper<select className={field} value={paper} onChange={e=>setPaper(e.target.value as typeof paper)}>{["ivory","blush","sage","gold"].map(t=><option key={t}>{t}</option>)}</select></label></div>
 <label>Artwork<select className={field} value={image} onChange={e=>setImage(e.target.value)}>{[...new Set([...BUILTIN_ARTWORK,image])].map(p=><option key={p} value={p}>{p.split("/").at(-1)}</option>)}</select></label><label className="rounded-lg border p-3">{uploading?"Uploading…":"Upload original or licensed artwork"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy||uploading} className="mt-2 block w-full" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void upload(file);}}/></label>
 <label>Styles (comma separated)<input className={field} value={styles} onChange={e=>setStyles(e.target.value)} required/></label><label>Sample heading<input className={field} value={heading} onChange={e=>setHeading(e.target.value)} required maxLength={500}/></label><label>Sample names<input className={field} value={names} onChange={e=>setNames(e.target.value)} required maxLength={500}/></label><label>Sample date and venue<input className={field} value={details} onChange={e=>setDetails(e.target.value)} maxLength={1000}/></label><label>Tier<select className={field} value={tier} onChange={e=>setTier(e.target.value as Template["tier"])}><option>Free</option><option>Premium</option></select></label>{tier==="Premium"&&<label>Price (INR)<input className={field} type="number" min="0" max="1000000" step=".01" value={price} onChange={e=>setPrice(e.target.value)} required/></label>}
 <div className="flex gap-3"><button disabled={busy||uploading} className="rounded-full bg-light-primary px-5 py-3 text-light-on-primary disabled:opacity-50">{busy?"Saving…":"Save draft template"}</button><button type="button" disabled={busy||uploading} onClick={onClose}>Cancel</button></div></form>
 <div className="min-w-0 lg:sticky lg:top-24 lg:self-start"><p className="mb-3 text-center text-sm">Live design preview</p><InvitationCard draft={sampleDraftFromTemplate(sample.id,sample)} className="mx-auto max-w-sm"/></div></section>;
}
