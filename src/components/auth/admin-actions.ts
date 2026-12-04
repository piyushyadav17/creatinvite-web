"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function adminSignIn(form: FormData): Promise<{ error?: string; success?: boolean }> {
  const credentials = z.object({ email: z.email().max(254), password: z.string().min(1).max(1024) }).safeParse({
    email: String(form.get("email") ?? "").trim(),
    password: form.get("password"),
  });
  if (!credentials.success) return { error: "Enter a valid email and password." };
  try {
    const client = await createSupabaseServerClient();
    if (!client) return { error: "Authentication is temporarily unavailable." };
    const { error } = await client.auth.signInWithPassword(credentials.data);
    if (error) return { error: error.status === 429 ? "Too many attempts. Try again later." : "Invalid administrator credentials." };
    const { data: allowed, error: accessError } = await client.rpc("admin_password_session");
    if (accessError || !allowed) {
      await client.auth.signOut({ scope: "local" });
      return { error: "Invalid administrator credentials." };
    }
    return { success: true };
  } catch {
    return { error: "Unable to sign in. Please try again." };
  }
}

async function authorizedClient() {
  const client = await createSupabaseServerClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const allowed = await client.rpc("admin_password_session");
  return !allowed.error && allowed.data === true ? client : null;
}
export async function beginAdminMfa(): Promise<{error?: string; factorId?: string; qr?: string; secret?: string; factors?: {id:string;name:string}[]}> {
  try {
    const client = await authorizedClient();
    if (!client) return {error:"Sign in with your admin password again."};
    const result = await client.auth.mfa.listFactors();
    if (result.error) return {error:"Unable to load authenticator settings."};
    const verified = result.data.totp.filter(f=>f.status==="verified");
    if (verified.length) return {factors:verified.map((f,i)=>({id:f.id,name:f.friendly_name || "Authenticator "+(i+1)}))};
    // Clear abandoned unverified TOTP enrollment attempts only.
    for (const f of result.data.all.filter(f=>f.factor_type==="totp" && f.status==="unverified")) {
      const removed=await client.auth.mfa.unenroll({factorId:f.id});
      if(removed.error)return {error:"Unable to restart authenticator setup. Please try again."};
    }
    const enrolled=await client.auth.mfa.enroll({factorType:"totp",issuer:"CreateInvite",friendlyName:"CreateInvite Admin"});
    if(enrolled.error || !enrolled.data) return {error:"Unable to set up authenticator. Check that TOTP enrollment is enabled."};
    return {factorId:enrolled.data.id,qr:enrolled.data.totp.qr_code,secret:enrolled.data.totp.secret};
  } catch {return {error:"Unable to set up authenticator. Please try again."};}
}
export async function verifyAdminMfa(factorId:string,code:string):Promise<{error?:string;success?:boolean}> {
  if(!z.uuid().safeParse(factorId).success || !/^\d{6}$/.test(code))return {error:"Enter a valid six-digit authenticator code."};
  try {
    const client=await authorizedClient();
    if(!client)return {error:"Sign in with your admin password again."};
    const factors=await client.auth.mfa.listFactors();
    if(factors.error || !factors.data.all.some(f=>f.id===factorId && f.factor_type==="totp"))return {error:"Authenticator not available."};
    const result=await client.auth.mfa.challengeAndVerify({factorId,code});
    if(result.error)return {error:result.error.status===429?"Too many attempts. Try again later.":"Invalid or expired authenticator code."};
    const check=await client.rpc("admin_mfa_session");
    if(check.error || check.data!==true)return {error:"Unable to confirm your secure session. Sign in again."};
    return {success:true};
  } catch {return {error:"Unable to verify authenticator. Please try again."};}
}
