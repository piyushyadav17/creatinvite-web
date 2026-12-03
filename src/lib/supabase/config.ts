// Temporary public defaults for CreateInvite. Environment variables take precedence.
// Publishable keys are intended for client use; never put a secret key here.
const PUBLIC_URL = "https://zdbjnlolnwcnjjotrofz.supabase.co";
const PUBLIC_KEY = "sb_publishable_1KQykJZMhjlG5FD0JbVT-g_TugoMvMS";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || PUBLIC_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || PUBLIC_KEY;
  return { url, key };
}

export function authOrigin() {
  const value = process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://createinvite.in");
  const url = new URL(value);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) {
    throw new Error("Use an HTTPS site URL (or localhost for development).");
  }
  return url.origin;
}
