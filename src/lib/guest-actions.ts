"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {revalidatePath} from "next/cache";
const guestSchema=z.object({invitationId:z.uuid(),id:z.uuid().optional(),name:z.string().trim().min(1).max(120),email:z.union([z.email(),z.literal("")]),mobileNumber:z.string().regex(/^(?:\+?[0-9]{7,15})?$/),partySize:z.number().int().min(1).max(100)});
export async function saveGuest(input:unknown){
 const parsed=guestSchema.safeParse(input);if(!parsed.success)return {error:"Check guest name, contact and party size."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Sign in again."};
 const {data,error}=await client.auth.getUser();if(error||!data.user)return {error:"Sign in again."};
 const {id,invitationId,...v}=parsed.data;const patch={name:v.name,email:v.email||null,mobileNumber:v.mobileNumber||null,partySize:v.partySize};
 const result=id?await client.from("guests").update(patch).eq("id",id).eq("invitationId",invitationId).select("id").maybeSingle():await client.from("guests").insert({invitationId,...patch}).select("id").single();
 if(result.error||!result.data)return {error:"Unable to save guest."};
 revalidatePath("/dashboard/guests/"+invitationId);return {success:true};
}
export async function deleteGuest(invitationId:string,id:string){
 if(!z.uuid().safeParse(id).success||!z.uuid().safeParse(invitationId).success)return {error:"Invalid guest."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Sign in again."};
 const auth=await client.auth.getUser();if(auth.error||!auth.data.user)return {error:"Sign in again."};
 const result=await client.from("guests").delete().eq("id",id).eq("invitationId",invitationId).select("id").maybeSingle();
 if(result.error||!result.data)return {error:"Unable to delete guest."};
 revalidatePath("/dashboard/guests/"+invitationId);return {success:true};
}
export async function submitRsvp(input:unknown){
 const parsed=z.object({slug:z.string().regex(/^[a-f0-9]{32}$/),token:z.uuid(),status:z.enum(["accepted","declined","maybe"]),count:z.number().int().min(0).max(100),message:z.string().max(1000)}).safeParse(input);
 if(!parsed.success)return {error:"Check your response."};const v=parsed.data;
 const client=await createSupabaseServerClient();if(!client)return {error:"Invitation service unavailable."};
 const result=await client.rpc("submitGuestRsvp",{p_slug:v.slug,p_token:v.token,p_status:v.status,p_count:v.count,p_message:v.message});
 return result.error||result.data!==true?{error:"This response link is unavailable or the attendee count exceeds your invitation."}:{success:true};
}
export async function recordView(slug:string){
 if(!/^[a-f0-9]{32}$/.test(slug))return;
 const client=await createSupabaseServerClient();if(client)await client.rpc("recordInvitationView",{p_slug:slug});
}
