"use server";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
async function preAuth(){const client=await createSupabaseServerClient();if(!client)return null;const {data,error}=await client.auth.getUser();if(error||!data.user)return null;const gate=await client.rpc("admin_password_pre_mfa");return gate.data===true?client:null;}
export async function adminMfaStatus(){
 try{const client=await preAuth();if(!client)return {error:"Administrator password sign-in required."};const result=await client.auth.mfa.listFactors();if(result.error)return {error:"Unable to load authenticator settings."};const gate=await client.rpc("admin_password_session");return {factors:result.data.totp.filter(f=>f.status==="verified").map(f=>({id:f.id,name:f.friendly_name||"Authenticator"})),authorized:gate.data===true};}catch{return {error:"Unable to load authenticator settings."};}
}
export async function enrollAdminMfa(){
 try{const client=await preAuth();if(!client)return {error:"Administrator password sign-in required."};const gate=await client.rpc("admin_password_session");if(gate.data!==true)return {error:"Verify your existing authenticator first."};const result=await client.auth.mfa.enroll({factorType:"totp",friendlyName:"CreateInvite "+new Date().toISOString()});if(result.error||result.data.type!=="totp")return {error:"Unable to start authenticator setup."};return {id:result.data.id,secret:result.data.totp.secret};}catch{return {error:"Unable to start authenticator setup."};}
}
export async function verifyAdminMfa(id:string,code:string){
 if(!z.uuid().safeParse(id).success||!/^\d{6}$/.test(code))return {error:"Enter a valid six-digit code."};
 try{const client=await preAuth();if(!client)return {error:"Sign in with your administrator password again."};const result=await client.auth.mfa.challengeAndVerify({factorId:id,code});if(result.error)return {error:"Incorrect or expired code. Try again."};const gate=await client.rpc("admin_mfa_session");return gate.data===true?{success:true}:{error:"Verification could not establish a secure administrator session. Sign in again."};}catch{return {error:"Unable to verify code."};}
}
