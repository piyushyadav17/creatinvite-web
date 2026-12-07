"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import type {InvitationDraft,SavedInvitation} from "@/lib/draft-store";
import {invitationSchema as schema, invitationWriteSchema} from "@/lib/invitation-schema";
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
function rowToItem(row:{id:string;content:unknown;updatedAt:string;status?:string;invitationLinks?:unknown}):SavedInvitation|null{
 const parsed=schema.safeParse(row.content);
 const links=z.array(z.object({slug:z.string(),isActive:z.boolean()})).safeParse(Array.isArray(row.invitationLinks)?row.invitationLinks:row.invitationLinks?[row.invitationLinks]:[]);
 const slug=links.success?links.data.find(l=>l.isActive)?.slug:undefined;
 return parsed.success?{id:row.id,draft:parsed.data as InvitationDraft,updatedAt:row.updatedAt,status:row.status==="published"?"published":"draft",slug}:null;
}
export async function saveInvitation(id:string,draft:InvitationDraft):Promise<Result>{
 const parsed=invitationWriteSchema.safeParse(draft);
 if(!z.uuid().safeParse(id).success)return {error:"Invalid invitation."};
 if(!parsed.success)return {error:parsed.error.issues.find(issue=>issue.code==="custom"&&issue.message.endsWith("characters or fewer."))?.message||"Invalid invitation details. Please check your text and template."};
 try{
  const auth=await owner();if(!auth)return {error:"Please sign in and complete your profile."};
  const {client,id:userId}=auth;
  const v=parsed.data;
  const payload={eventId:v.event,templateId:v.templateId,title:(v.names.trim()||v.heading.trim()||"Untitled invitation").slice(0,200),content:v,eventAt:v.eventAt||null,eventTimezone:"Asia/Kolkata",schemaVersion:1};
  const update=()=>client.from("invitations").update(payload).eq("id",id).eq("userId",userId).in("status",["draft","published"]).select("id,content,updatedAt,status,invitationLinks(slug,isActive)").maybeSingle();
  let result=await update();
  if(!result.error&&!result.data){
    const inserted=await client.from("invitations").insert({id,userId,...payload}).select("id,content,updatedAt,status,invitationLinks(slug,isActive)").single();
    result=inserted.error?.code==="23505"?await update():inserted;
  }
  const item=result.data?rowToItem(result.data):null;
  return result.error||!item?{error:"Unable to save invitation. Your working draft is still available."}:{item};
 }catch{return {error:"Unable to save invitation. Please try again."};}
}
export async function listInvitations(page=0,search="",status:"all"|"draft"|"published"="all"):Promise<{items?:SavedInvitation[];more?:boolean;error?:string}>{
 try{
  const auth=await owner();if(!auth)return {error:"Please sign in to view invitations."};
  const offset=Number.isSafeInteger(page)&&page>=0&&page<100000?page*24:0;
  const term=typeof search==="string"?search.trim().slice(0,120):"";
  let query=auth.client.from("invitations").select("id,content,updatedAt,status,invitationLinks(slug,isActive)").eq("userId",auth.id).in("status",["draft","published"]);
  if(status==="draft"||status==="published")query=query.eq("status",status);
  if(term)query=query.ilike("title","%"+term.replace(/[\\%_]/g,match=>"\\"+match)+"%");
  const result=await query.order("updatedAt",{ascending:false}).order("id",{ascending:false}).range(offset,offset+24);
  if(result.error)return {error:"Unable to load invitations."};
  const items=result.data.slice(0,24).map(rowToItem);
  if(items.some(x=>!x))return {error:"One or more invitations could not be read. Your records have not been changed."};
  return {items:items.filter((x):x is SavedInvitation=>x!==null),more:result.data.length>24};
 }catch{return {error:"Unable to load invitations. Please try again."};}
}
/** Small owner-scoped homepage list; invalid legacy rows do not hide readable invitations. */
export async function listRecentInvitations():Promise<{items?:SavedInvitation[];error?:string}>{
 try{
  const auth=await owner();if(!auth)return {error:"Please sign in to view invitations."};
  const result=await auth.client.from("invitations").select("id,content,updatedAt,status,invitationLinks(slug,isActive)").eq("userId",auth.id).in("status",["draft","published"]).order("updatedAt",{ascending:false}).order("id",{ascending:false}).limit(6);
  if(result.error)return {error:"Unable to load invitations."};
  const items=result.data.map(rowToItem).filter((item):item is SavedInvitation=>item!==null).slice(0,3);
  if(result.data.length&&!items.length)return {error:"Open your invitations to review saved records."};
  return {items};
 }catch{return {error:"Unable to load invitations."};}
}
export async function removeInvitation(id:string):Promise<{success?:boolean;error?:string}>{
 if(!z.uuid().safeParse(id).success)return {error:"Invalid invitation."};
 try{
 const auth=await owner();if(!auth)return {error:"Please sign in again."};
 const result=await auth.client.from("invitations").delete().eq("id",id).eq("userId",auth.id).eq("status","draft").select("id").maybeSingle();
 return result.error||!result.data?{error:"Unable to remove invitation."}:{success:true};
 }catch{return {error:"Unable to remove invitation."};}
}

/** Published invitations must be unpublished before the existing draft-only delete policy allows removal. */
export async function deleteSavedInvitation(id:string,wasPublished:boolean=false):Promise<{success?:boolean;error?:string;unpublished?:boolean}>{
 if(wasPublished){
  const result=await unpublishInvitation(id);
  if(!result.success)return {error:result.error||"Unable to unpublish the invitation."};
  const deleted=await removeInvitation(id);
  return deleted.success?deleted:{unpublished:true,error:"Invitation unpublished, but deletion failed. You can retry deleting the draft."};
 }
 return removeInvitation(id);
}

export async function publishInvitation(id:string):Promise<{slug?:string;error?:string}>{
 if(!z.uuid().safeParse(id).success)return {error:"Invalid invitation."};
 try{const auth=await owner();if(!auth)return {error:"Sign in and complete your profile first."};const result=await auth.client.rpc("publishInvitation",{p_id:id});return result.error||typeof result.data!=="string"||!/^[a-f0-9]{32}$/.test(result.data)?{error:"Unable to publish. Check your invitation details."}:{slug:result.data};}catch{return {error:"Unable to publish. Try again."};}
}
export async function unpublishInvitation(id:string):Promise<{success?:boolean;error?:string}>{
 if(!z.uuid().safeParse(id).success)return {error:"Invalid invitation."};
 try{const auth=await owner();if(!auth)return {error:"Sign in again."};const result=await auth.client.rpc("unpublishInvitation",{p_id:id});return result.error||result.data!==true?{error:"Unable to unpublish."}:{success:true};}catch{return {error:"Unable to unpublish."};}
}

/** Autosave only an existing owned draft, using a revision guard. Never creates or publishes. */
export async function autosaveInvitation(id:string,draft:InvitationDraft,expectedUpdatedAt:string):Promise<Result>{
 const parsed=invitationWriteSchema.safeParse(draft);
 if(!z.uuid().safeParse(id).success||!Number.isFinite(Date.parse(expectedUpdatedAt)))return {error:"Check invitation details before saving."};
 if(!parsed.success)return {error:parsed.error.issues.find(issue=>issue.code==="custom"&&issue.message.endsWith("characters or fewer."))?.message||"Check invitation details before saving."};
 try{
  const auth=await owner();if(!auth)return {error:"Sign in again to save changes."};
  const v=parsed.data;
  const result=await auth.client.from("invitations").update({eventId:v.event,templateId:v.templateId,title:(v.names.trim()||v.heading.trim()||"Untitled invitation").slice(0,200),content:v,eventAt:v.eventAt||null,eventTimezone:"Asia/Kolkata",schemaVersion:1}).eq("id",id).eq("userId",auth.id).eq("updatedAt",expectedUpdatedAt).in("status",["draft","published"]).select("id,content,updatedAt,status,invitationLinks(slug,isActive)").maybeSingle();
  if(result.error)return {error:"Autosave unavailable. Your working changes are still here."};
  if(!result.data)return {error:"This invitation may have changed on another device. Review the saved version before saving again."};
  const item=rowToItem(result.data);return item?{item}:{error:"Unable to read the saved version."};
 }catch{return {error:"Autosave unavailable. Your working changes are still here."};}
}
