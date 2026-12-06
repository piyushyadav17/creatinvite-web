import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site-header";
import AdminLoginForm from "@/components/auth/admin-login-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administrator login", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const client = await createSupabaseServerClient();
  if (client) {
    const { data: { user } } = await client.auth.getUser();
    if (user) {
      const { data } = await client.rpc("admin_password_session");
      if (data === true) redirect("/admin/dashboard");
      const pre=await client.rpc("admin_password_pre_mfa");if(pre.data===true)redirect("/admin/mfa");
    }
  }
  return <main className="flex min-h-screen items-center justify-center bg-light-surface px-gutter-md py-section-sm">
    <section className="w-full max-w-md rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-paper sm:p-section-sm">
      <div className="flex justify-center"><Logo /></div>
      <div className="mt-gutter-lg flex flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-light-primary text-light-on-primary"><ShieldCheck className="size-7" aria-hidden="true" /></span>
        <h1 className="font-display text-display-md-mobile">Admin Login</h1>
        <p className="font-body text-body-sm text-light-on-surface-variant">Sign in to manage your CreateInvite platform.</p>
      </div>
      <AdminLoginForm />
      <p className="mt-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">Restricted access · Authorized administrators only</p>
    </section>
  </main>;
}
