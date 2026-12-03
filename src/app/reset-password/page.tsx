import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";
import { cookies } from "next/headers";
import { RECOVERY_COOKIE, recoverySessionId } from "@/lib/supabase/recovery";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Choose a new password", robots: { index: false, follow: false } };
export default async function Page() {
  const client = await createSupabaseServerClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/forgot-password");
  const id = await recoverySessionId(client);
  const recovery = Boolean(id && (await cookies()).get(RECOVERY_COOKIE)?.value === id);
  return <AuthLayout title="Choose a new password" description="Enter and confirm your new password."><LoginForm mode="reset" recovery={recovery} /></AuthLayout>;
}
