import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RECOVERY_COOKIE, recoverySessionId } from "@/lib/supabase/recovery";
import { authOrigin } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const code = request.nextUrl.searchParams.get("code");
  const token = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  let success = false;
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    success = !error;
  } else if (supabase && token && (type === "email" || type === "signup" || type === "recovery")) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: token, type });
    success = !error;
  }
  const recovery = type === "recovery" && Boolean(token) && !code;
  // A query parameter alone is not proof of a recovery session. PKCE links
  // still establish a session, but password changes require the current password
  // unless the recovery token was explicitly verified.
  const requestedRecovery = recovery || request.nextUrl.searchParams.get("flow") === "recovery";
  const destination = success ? (requestedRecovery ? "/reset-password" : "/account") : "/login?error=verification";
  const response = NextResponse.redirect(new URL(destination, authOrigin()));
  response.cookies.delete(RECOVERY_COOKIE);
  if (success && recovery && supabase) {
    const id = await recoverySessionId(supabase);
    if (id) response.cookies.set(RECOVERY_COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600 });
  }
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
