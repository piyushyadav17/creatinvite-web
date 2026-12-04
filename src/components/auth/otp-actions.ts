"use server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
const emailSchema = z.email().max(254);
export async function sendEmailOtp(email: string) {
  const parsed = emailSchema.safeParse(email.trim().toLowerCase());
  if (!parsed.success) return { error: "Enter a valid email address." };
  try {
    const client = await createSupabaseServerClient();
    if (!client) return { error: "Authentication is temporarily unavailable." };
    const { error } = await client.auth.signInWithOtp({ email: parsed.data, options: { shouldCreateUser: true } });
    if (error) return { error: error.status === 429 ? "Please wait before requesting another code." : "Unable to send a code. Please try again." };
    return { success: true };
  } catch { return { error: "Unable to send a code. Please try again." }; }
}
export async function verifyEmailOtp(email: string, token: string) {
  const parsed = emailSchema.safeParse(email.trim().toLowerCase());
  if (!parsed.success || !/^\d{6}$/.test(token)) return { error: "Enter the six-digit verification code." };
  try {
    const client = await createSupabaseServerClient();
    if (!client) return { error: "Authentication is temporarily unavailable." };
    const { data, error } = await client.auth.verifyOtp({ email: parsed.data, token, type: "email" });
    if (error || !data.user || !data.session) return { error: error?.status === 429 ? "Too many attempts. Try again later." : "Invalid or expired code. Request a new code." };
    return { success: true };
  } catch { return { error: "Unable to verify the code. Please try again." }; }
}
export async function customerProfileStatus(): Promise<"guest" | "incomplete" | "complete" | "error"> {
  try {
    const client = await createSupabaseServerClient();
    if (!client) return "error";
    const { data, error } = await client.auth.getUser();
    if (!data.user) return error && error.name !== "AuthSessionMissingError" ? "error" : "guest";
    if (error) return "error";
    const result = await client.from("profiles").select("onboarding_completed_at").eq("id", data.user.id).single();
    if (result.error || !result.data) return "error";
    return result.data.onboarding_completed_at ? "complete" : "incomplete";
  } catch { return "error"; }
}
export async function completeCustomerProfile(input: {firstName: string; lastName: string; mobile: string; gender: string}): Promise<{error?: string; success?: boolean}> {
  const parsed = z.object({
    firstName: z.string().trim().min(1,"First name is required.").max(60,"First name is too long."),
    lastName: z.string().trim().max(60,"Last name is too long."),
    mobile: z.string().trim().refine(v => !v || /^\+?[0-9]{7,15}$/.test(v),"Enter a valid mobile number (7–15 digits, optional +)."),
    gender: z.enum(["male","female","other","prefer_not_to_say"],{error:"Select a gender."})
  }).safeParse(input);
  if (!parsed.success) return {error:parsed.error.issues[0]?.message || "Check your details."};
  try {
    const client = await createSupabaseServerClient();
    if (!client) return {error:"Authentication is temporarily unavailable."};
    const {data,error} = await client.auth.getUser();
    if (error || !data.user) return {error:"Please sign in again."};
    const v = parsed.data;
    const result = await client.from("profiles").update({
      first_name:v.firstName,last_name:v.lastName || null,mobile_number:v.mobile || null,gender:v.gender,
      full_name:[v.firstName,v.lastName].filter(Boolean).join(" ").slice(0,120),
      onboarding_completed_at:new Date().toISOString()
    }).eq("id",data.user.id).is("onboarding_completed_at",null).select("onboarding_completed_at").maybeSingle();
    if (result.error) return {error:"Unable to save your profile. Please try again."};
    if (!result.data && await customerProfileStatus() !== "complete") return {error:"Unable to save your profile. Please try again."};
    return {success:true};
  } catch { return {error:"Unable to save your profile. Please try again."}; }
}
