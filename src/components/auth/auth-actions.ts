"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { recoverySessionId, RECOVERY_COOKIE } from "@/lib/supabase/recovery";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authOrigin } from "@/lib/supabase/config";

const emailSchema = z.email().max(254);
const passwordSchema = z.string().min(8).max(72).refine((value) => new TextEncoder().encode(value).length <= 72);
const nameSchema = z.string().trim().min(2).max(120);
type Mode = "signin" | "signup" | "forgot" | "reset" | "google";
type Result = { error?: string; message?: string; redirect?: string };

export async function submitAuth(mode: Mode, form: FormData): Promise<Result> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { error: "Authentication is not configured yet." };
    if (mode === "google") {
      if (process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true") return { error: "Google sign-in is not available." };
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: authOrigin() + "/auth/callback", skipBrowserRedirect: true },
      });
      return error || !data.url ? { error: "Google sign-in could not start." } : { redirect: data.url };
    }
    if (mode === "reset") {
      const password = passwordSchema.safeParse(form.get("password"));
      if (!password.success || password.data !== form.get("confirmPassword")) return { error: "Enter matching passwords of 8–72 bytes." };
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { error: "Open a valid password recovery link first." };
      const store = await cookies();
      const sessionId = await recoverySessionId(supabase);
      if (!sessionId || store.get(RECOVERY_COOKIE)?.value !== sessionId) {
        const current = z.string().min(1).max(1024).safeParse(form.get("currentPassword"));
        if (!current.success || !user.email) return { error: "Enter your current password or request a recovery link." };
        const { error: reauthError } = await supabase.auth.signInWithPassword({ email: user.email, password: current.data });
        if (reauthError) return { error: "Current password could not be verified." };
      }
      const { error } = await supabase.auth.updateUser({ password: password.data });
      if (error) return { error: "Password could not be updated. Try a new recovery link." };
      store.delete(RECOVERY_COOKIE);
      const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
      return signOutError ? { message: "Password updated. Sign out and sign in again." } : { redirect: "/login?notice=password-updated" };
    }

    const email = emailSchema.safeParse(String(form.get("email") ?? "").trim().toLowerCase());
    if (!email.success) return { error: "Enter a valid email address." };
    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: authOrigin() + "/auth/callback?flow=recovery" });
      if (error && error.status === 429) return { error: "Too many requests. Try again later." };
      if (error && (error.status ?? 0) >= 500) return { error: "Recovery email service is temporarily unavailable. Try again later." };
      return { message: "If an account exists, check your inbox for a password reset link." };
    }
    if (mode === "signin") {
      const password = z.string().min(1).max(1024).safeParse(form.get("password"));
      if (!password.success) return { error: "Enter your password." };
      const { error } = await supabase.auth.signInWithPassword({ email: email.data, password: password.data });
      if (error) return { error: error.status === 429 ? "Too many attempts. Try again later." : "Unable to sign in. Check your credentials and email verification." };
      return { redirect: "/account" };
    }
    if (mode !== "signup") return { error: "Invalid authentication request." };
    const password = passwordSchema.safeParse(form.get("password"));
    const name = nameSchema.safeParse(form.get("name"));
    if (!name.success) return { error: "Enter a name between 2 and 120 characters." };
    if (!password.success || password.data !== form.get("confirmPassword")) return { error: "Enter matching passwords of 8–72 bytes." };
    const { data, error } = await supabase.auth.signUp({
      email: email.data, password: password.data,
      options: { data: { full_name: name.data }, emailRedirectTo: authOrigin() + "/auth/callback" },
    });
    if (error) return { error: error.status === 429 ? "Too many requests. Try again later." : "Registration could not be completed. Please try again." };
    return data.session ? { redirect: "/account" } : { message: "Check your inbox to confirm your email. If you already have an account, sign in instead." };
  } catch {
    return { error: "Authentication is temporarily unavailable. Please try again." };
  }
}

export async function logout() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Authentication is not configured." };
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (!error) (await cookies()).delete(RECOVERY_COOKIE);
  return error ? { error: "Could not sign out. Try again." } : {};
}
