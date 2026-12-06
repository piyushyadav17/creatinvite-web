"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {revalidatePath} from "next/cache";
const schema=z.object({topic:z.enum(["invitation","account","abuse","feedback"]),subject:z.string().trim().min(1).max(120),message:z.string().trim().min(1).max(3000),slug:z.union([z.literal(""),z.string().regex(/^[a-f0-9]{32}$/)])});
export async function createSupportTicket(input:unknown){
 const v=schema.safeParse(input);if(!v.success||(v.data.topic==="abuse"&&!v.data.slug))return {error:"Check your details and invitation link."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Support unavailable."};
 const result=await client.rpc("createSupportTicket",{p_topic:v.data.topic,p_subject:v.data.subject,p_message:v.data.message,p_slug:v.data.slug||null});
 if(result.error)return {error:"Unable to submit. Sign in or try again later (maximum five tickets per day)."};
 revalidatePath("/support");return {success:true};
}
export async function updateSupportTicket(input:unknown){
 const v=z.object({id:z.uuid(),status:z.enum(["open","reviewing","resolved"]),resolution:z.string().max(2000)}).safeParse(input);
 if(!v.success)return {error:"Check ticket details."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Sign in again."};
 const gate=await client.rpc("admin_password_session");if(gate.data!==true)return {error:"Administrator access required."};
 const result=await client.from("supportTickets").update({status:v.data.status,resolution:v.data.resolution,updatedAt:new Date().toISOString()}).eq("id",v.data.id).select("id").maybeSingle();
 if(result.error||!result.data)return {error:"Unable to update ticket."};revalidatePath("/admin/support");return {success:true};
}
export async function moderateSupportTicket(id:string,blocked:boolean){
 if(!z.uuid().safeParse(id).success||typeof blocked!=="boolean")return {error:"Invalid ticket."};
 const client=await createSupabaseServerClient();if(!client)return {error:"Sign in again."};
 const result=await client.rpc("moderateReportedLink",{p_ticket:id,p_block:blocked});
 if(result.error||result.data!==true)return {error:"Unable to moderate link."};revalidatePath("/admin/support");return {success:true};
}
