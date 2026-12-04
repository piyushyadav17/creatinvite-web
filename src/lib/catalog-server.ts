import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
import {catalogMetaSchema} from "@/lib/catalog-meta";
import {TEMPLATES,type Template} from "@/lib/data";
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
