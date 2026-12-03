import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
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
  const recovery = type === "recovery" || request.nextUrl.searchParams.get("flow") === "recovery";
  const destination = success ? (recovery ? "/reset-password" : "/account") : "/login?error=verification";
  const response = NextResponse.redirect(new URL(destination, authOrigin()));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
