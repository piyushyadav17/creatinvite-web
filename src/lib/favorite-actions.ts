"use server";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {z} from "zod";
const idSchema=z.string().regex(/^[a-z0-9-]{1,100}$/);
export type FavoriteResult={mode:"guest"|"account"|"error";ids:string[]};
export async function listTemplateFavorites():Promise<FavoriteResult>{
 try{
 const client=await createSupabaseServerClient();if(!client)return {mode:"error",ids:[]};
 const {data,error}=await client.auth.getUser();
 if(!data.user)return {mode:!error||error.name==="AuthSessionMissingError"?"guest":"error",ids:[]};
 if(error)return {mode:"error",ids:[]};
 const res=await client.from("templateFavorites").select("templateId").eq("userId",data.user.id).limit(1000);
 return res.error?{mode:"error",ids:[]}:{mode:"account",ids:res.data.map(x=>x.templateId)};
 }catch{return {mode:"error",ids:[]};}
}
export async function setTemplateFavorite(id:string,selected:boolean):Promise<{error?:string}>{
 if(!idSchema.safeParse(id).success||typeof selected!=="boolean")return {error:"Invalid favorite."};
 try{
 const client=await createSupabaseServerClient();if(!client)return {error:"Favorites unavailable."};
 const {data,error}=await client.auth.getUser();if(error||!data.user)return {error:"Please sign in again."};
 if(selected){
  const res=await client.from("templateFavorites").insert({userId:data.user.id,templateId:id});
  return res.error&&res.error.code!=="23505"?{error:"Unable to save favorite."}:{};
 }
 const res=await client.from("templateFavorites").delete().eq("userId",data.user.id).eq("templateId",id);
 return res.error?{error:"Unable to remove favorite."}:{};
 }catch{return {error:"Favorites unavailable. Try again."};}
}
