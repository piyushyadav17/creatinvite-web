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
export async function hasAuthenticatedCustomer() {
  try {
    const client = await createSupabaseServerClient();
    if (!client) return false;
    const { data, error } = await client.auth.getUser();
    return !error && Boolean(data.user);
  } catch { return false; }
}
