import type { SupabaseClient } from "@supabase/supabase-js";

export const RECOVERY_COOKIE = "ci-recovery-session";

// Only called on the server. getClaims validates the signed access token.
// The callback sets the HttpOnly marker after successful recovery verification.
export async function recoverySessionId(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client.auth.getClaims();
  const id = data?.claims?.session_id;
  return !error && typeof id === "string" ? id : null;
}
