import {createSupabaseServerClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{owner:string;file:string}>}){
 const {owner,file}=await params;
 if(!/^[a-f0-9-]{36}$/.test(owner)||!/^[a-f0-9-]{36}\.webp$/.test(file))return new Response(null,{status:404});
 const client=await createSupabaseServerClient();if(!client)return new Response(null,{status:503});
 const result=await client.storage.from("invitation-photos").download(owner+"/"+file);
 if(result.error||!result.data)return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
 return new Response(result.data,{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
}
