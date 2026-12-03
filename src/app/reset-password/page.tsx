import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Choose a new password", robots: { index: false, follow: false } };
export default async function Page() {
  const client = await createSupabaseServerClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/forgot-password");
  return <AuthLayout title="Choose a new password" description="Enter and confirm your new password."><LoginForm mode="reset" /></AuthLayout>;
}
