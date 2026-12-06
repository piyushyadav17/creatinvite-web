"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function adminSignIn(form: FormData): Promise<{ error?: string; success?: boolean; requiresMfa?: boolean }> {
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
    const { data: allowed, error: accessError } = await client.rpc("admin_password_pre_mfa");
    if (accessError || !allowed) {
      await client.auth.signOut({ scope: "local" });
      return { error: "Invalid administrator credentials." };
    }
    const secure=await client.rpc("admin_password_session");
    if(secure.error)return {error:"Unable to verify administrator session."};
    return { success: true, requiresMfa: secure.data!==true };
  } catch {
    return { error: "Unable to sign in. Please try again." };
  }
}

