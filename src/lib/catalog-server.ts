import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
import {catalogRowToTemplate,catalogSelect} from "@/lib/template-design";
import {EVENTS,isEventId,type Template,type EventCategory} from "@/lib/data";
import {publicTemplateAccess} from "@/lib/template-access";
export async function getActiveCatalog():Promise<Template[]>{
 const config=supabaseConfig();if(!config)throw new Error("Template catalog unavailable");
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});
 const [result, events] = await Promise.all([
  client.from("templates").select(catalogSelect).eq("isActive",true).limit(1000),
  getActiveEvents(),
 ]);
 if(result.error||!result.data)throw new Error("Template catalog unavailable");
 const byId=new Map(events.map(e=>[e.id,e]));
 return result.data.map(catalogRowToTemplate).filter((t):t is Template=>t!==null&&byId.has(t.event)).map(t=>publicTemplateAccess({...t,eventLabel:byId.get(t.event)?.label||t.eventLabel}));
}

export async function getActiveEvents():Promise<EventCategory[]>{const config=supabaseConfig();if(!config)throw new Error("Catalog unavailable");const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});const result=await client.from("eventCategories").select("id,name,description,hindiLabel,sortOrder").eq("isActive",true).order("sortOrder");if(result.error)throw new Error("Catalog unavailable");return result.data.flatMap(row=>{const event=EVENTS.find(e=>e.id===row.id);return isEventId(row.id)?[{id:row.id,icon:event?.icon||"calendar",label:row.name,description:row.description,devanagari:row.hindiLabel||undefined}]:[];});}
