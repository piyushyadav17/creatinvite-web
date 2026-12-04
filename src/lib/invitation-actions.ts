"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {TEMPLATES,EVENTS} from "@/lib/data";
import type {InvitationDraft,SavedInvitation} from "@/lib/draft-store";
const schema=z.object({event:z.string(),templateId:z.string(),heading:z.string().max(500),names:z.string().max(500),message:z.string().max(10000),dateTime:z.string().max(500),venue:z.string().max(2000),rsvp:z.string().max(2000),font:z.enum(["serif","sans"]),align:z.enum(["left","center","right"]),paper:z.enum(["ivory","blush","sage","gold"])}).refine(v=>EVENTS.some(e=>e.id===v.event)&&TEMPLATES.some(t=>t.id===v.templateId&&t.event===v.event),"Invalid template or event.");
type Result={error?:string;item?:SavedInvitation};
async function owner(){
 const client=await createSupabaseServerClient();
 if(!client)return null;
 const {data,error}=await client.auth.getUser();
 if(error||!data.user||!data.user.email_confirmed_at)return null;
 const profile=await client.from("profiles").select("onboardingCompletedAt").eq("id",data.user.id).single();
 if(profile.error||!profile.data?.onboardingCompletedAt)return null;
 return {client,id:data.user.id};
}
function rowToItem(row:{id:string;content:unknown;updatedAt:string}):SavedInvitation|null{
 const parsed=schema.safeParse(row.content);
 return parsed.success?{id:row.id,draft:parsed.data as InvitationDraft,updatedAt:row.updatedAt}:null;
}
export async function saveInvitation(id:string,draft:InvitationDraft):Promise<Result>{
 const parsed=schema.safeParse(draft);
 if(!z.uuid().safeParse(id).success||!parsed.success)return {error:"Invalid invitation details. Please check your text and template."};
 try{
  const auth=await owner();if(!auth)return {error:"Please sign in and complete your profile."};
  const {client,id:userId}=auth;
  const v=parsed.data;
  const payload={eventId:v.event,templateId:v.templateId,title:(v.names.trim()||v.heading.trim()||"Untitled invitation").slice(0,200),content:v,schemaVersion:1};
  const update=()=>client.from("invitations").update(payload).eq("id",id).eq("userId",userId).eq("status","draft").select("id,content,updatedAt").maybeSingle();
  let result=await update();
  if(!result.error&&!result.data){
    const inserted=await client.from("invitations").insert({id,userId,...payload}).select("id,content,updatedAt").single();
    result=inserted.error?.code==="23505"?await update():inserted;
  }
  const item=result.data?rowToItem(result.data):null;
  return result.error||!item?{error:"Unable to save invitation. Your working draft is still available."}:{item};
 }catch{return {error:"Unable to save invitation. Please try again."};}
}
export async function listInvitations(page=0):Promise<{items?:SavedInvitation[];more?:boolean;error?:string}>{
 try{
  const auth=await owner();if(!auth)return {error:"Please sign in to view invitations."};
  const offset=Number.isSafeInteger(page)&&page>=0&&page<100000?page*24:0;
  const result=await auth.client.from("invitations").select("id,content,updatedAt").eq("userId",auth.id).eq("status","draft").order("updatedAt",{ascending:false}).order("id",{ascending:false}).range(offset,offset+24);
  if(result.error)return {error:"Unable to load invitations."};
  const items=result.data.slice(0,24).map(rowToItem);
  if(items.some(x=>!x))return {error:"One or more invitations could not be read. Your records have not been changed."};
  return {items:items.filter((x):x is SavedInvitation=>x!==null),more:result.data.length>24};
 }catch{return {error:"Unable to load invitations. Please try again."};}
}
export async function removeInvitation(id:string):Promise<{success?:boolean;error?:string}>{
 if(!z.uuid().safeParse(id).success)return {error:"Invalid invitation."};
 try{
 const auth=await owner();if(!auth)return {error:"Please sign in again."};
 const result=await auth.client.from("invitations").delete().eq("id",id).eq("userId",auth.id).eq("status","draft").select("id").maybeSingle();
 return result.error||!result.data?{error:"Unable to remove invitation."}:{success:true};
 }catch{return {error:"Unable to remove invitation."};}
}
