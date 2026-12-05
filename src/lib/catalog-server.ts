import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
import {catalogMetaSchema} from "@/lib/catalog-meta";
import {TEMPLATES,EVENTS,type Template,type EventCategory} from "@/lib/data";
import {z} from "zod";
export async function getActiveCatalog():Promise<Template[]>{
 const config=supabaseConfig();if(!config)throw new Error("Template catalog unavailable");
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});
 const result=await client.from("templates").select("id,name,tier,priceMinor,salePriceMinor,isFeatured,sortOrder,isActive").eq("isActive",true).limit(1000);
 const parsed=z.array(catalogMetaSchema).safeParse(result.data);
 if(result.error||!parsed.success)throw new Error("Template catalog unavailable");
 const byId=new Map(parsed.data.map(t=>[t.id,t]));
 return TEMPLATES.flatMap(t=>{const meta=byId.get(t.id);return meta?[{...t,...meta}]:[];});
}

export async function getActiveEvents():Promise<EventCategory[]>{const config=supabaseConfig();if(!config)throw new Error("Catalog unavailable");const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});const result=await client.from("eventCategories").select("id,name,description,hindiLabel,sortOrder").eq("isActive",true).order("sortOrder");if(result.error)throw new Error("Catalog unavailable");return result.data.flatMap(row=>{const event=EVENTS.find(e=>e.id===row.id);return event?[{...event,label:row.name,description:row.description,devanagari:row.hindiLabel||undefined}]:[];});}
