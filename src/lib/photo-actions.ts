"use server";
import {createSupabaseServerClient} from "@/lib/supabase/server";
export async function uploadInvitationPhoto(form:FormData):Promise<{path?:string;error?:string}>{
 const file=form.get("photo");if(!(file instanceof File)||file.size<12||file.size>512000||file.type!=="image/webp")return {error:"Invalid compressed photo."};
 try{
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(String.fromCharCode(...bytes.slice(0,4))!=="RIFF"||String.fromCharCode(...bytes.slice(8,12))!=="WEBP")return {error:"Invalid WebP image."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Storage unavailable."};
 const {data,error}=await client.auth.getUser();if(error||!data.user?.email_confirmed_at)return {error:"Sign in to upload photos."};
 const profile=await client.from("profiles").select("onboardingCompletedAt").eq("id",data.user.id).single();if(!profile.data?.onboardingCompletedAt)return {error:"Complete your profile first."};
 const path=data.user.id+"/"+crypto.randomUUID()+".webp";
 const result=await client.storage.from("invitation-photos").upload(path,file,{contentType:"image/webp",upsert:false,cacheControl:"0"});
 return result.error?{error:"Unable to upload photo."}:{path};
 }catch{return {error:"Unable to upload photo."};}
}
