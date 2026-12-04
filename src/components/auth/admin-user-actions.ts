"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {profileSchema,type ProfileInput} from "@/lib/profile-schema";
import {revalidatePath} from "next/cache";
async function clientForAdmin(){const client=await createSupabaseServerClient();if(!client)return null;const {data,error}=await client.auth.getUser();if(error||!data.user)return null;const access=await client.rpc("admin_password_session");return access.data===true?client:null;}
export async function adminUpdateProfile(id:string,input:ProfileInput){
 const parsed=profileSchema.safeParse(input);if(!z.uuid().safeParse(id).success||!parsed.success)return {error:"Check profile details."};
 try{const client=await clientForAdmin();if(!client)return {error:"Admin login required."};const v=parsed.data;const result=await client.rpc("adminUpdateUser",{p_id:id,p_first:v.firstName,p_last:v.lastName,p_mobile:v.mobile,p_gender:v.gender});if(result.error||result.data!==true)return {error:"Unable to update this user."};revalidatePath("/admin/users/"+id);revalidatePath("/admin/dashboard");return {success:true};}catch{return {error:"Unable to update user."};}
}
export async function adminDeleteProfile(id:string,confirmation:string,password:string){
 if(!z.uuid().safeParse(id).success||confirmation!=="DELETE "+id||typeof password!=="string"||!password||password.length>1024)return {error:"Confirmation and admin password required."};
 try{const client=await clientForAdmin();if(!client)return {error:"Admin login required."};const {data}=await client.auth.getUser();if(!data.user?.email)return {error:"Admin login required."};const reauth=await client.auth.signInWithPassword({email:data.user.email,password});if(reauth.error)return {error:"Administrator password verification failed."};const result=await client.rpc("adminDeleteUser",{p_id:id,p_confirmation:confirmation});if(result.error||result.data!==true)return {error:"Unable to delete. Protected administrators or accounts with financial records cannot be deleted here."};revalidatePath("/admin/dashboard");return {success:true};}catch{return {error:"Unable to delete user."};}
}
