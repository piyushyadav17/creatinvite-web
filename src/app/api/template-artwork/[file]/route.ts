import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
export async function GET(_request:Request,{params}:{params:Promise<{file:string}>}){
 const {file}=await params;
 if(!/^[a-f0-9-]{36}\.webp$/.test(file))return new Response(null,{status:404});
 const config=supabaseConfig();if(!config)return new Response(null,{status:503});
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const result=await client.storage.from("template-artwork").download(file);
 if(result.error||!result.data)return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
 return new Response(result.data,{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=86400, immutable","X-Content-Type-Options":"nosniff"}});
}
