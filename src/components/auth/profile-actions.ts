"use server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileSchema, type ProfileInput } from "@/lib/profile-schema";
export async function updateCustomerProfile(input:ProfileInput):Promise<{error?:string;success?:boolean}>{
  const parsed=profileSchema.safeParse(input);
  if(!parsed.success)return {error:parsed.error.issues[0]?.message || "Check your details."};
  try{
    const client=await createSupabaseServerClient();
    if(!client)return {error:"Authentication is temporarily unavailable."};
    const {data,error}=await client.auth.getUser();
    if(error || !data.user || !data.user.email_confirmed_at)return {error:"Please sign in with your verified email again."};
    const v=parsed.data;
    const result=await client.from("profiles").update({firstName:v.firstName,lastName:v.lastName||null,mobileNumber:v.mobile||null,gender:v.gender,fullName:[v.firstName,v.lastName].filter(Boolean).join(" ").slice(0,120)}).eq("id",data.user.id).not("onboardingCompletedAt","is",null).select("id").maybeSingle();
    if(result.error || !result.data)return {error:"Unable to update your profile. Please try again."};
    revalidatePath("/account");
    return {success:true};
  }catch{return {error:"Unable to update your profile. Please try again."};}
}
