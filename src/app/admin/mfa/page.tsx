import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logo } from "@/components/site-header";
import AdminMfaForm from "@/components/auth/admin-mfa-form";
import LogoutButton from "@/components/auth/logout-button";
export const dynamic="force-dynamic";
export const metadata={title:"Admin security verification",robots:{index:false,follow:false}};
export default async function Page(){
  const client=await createSupabaseServerClient();
  if(!client)redirect("/admin");
  const {data:user,error}=await client.auth.getUser();
  if(error || !user.user)redirect("/admin");
  const allowed=await client.rpc("admin_password_session");
  if(allowed.data!==true)redirect("/admin");
  const secure=await client.rpc("admin_mfa_session");
  if(secure.data===true)redirect("/admin/dashboard");
  return <main className="flex min-h-screen items-center justify-center bg-light-surface px-gutter-md py-section-sm">
    <section className="w-full max-w-md rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-paper">
      <div className="flex justify-center"><Logo /></div>
      <AdminMfaForm />
      <div className="mt-gutter-md"><LogoutButton redirectTo="/admin"/></div>
    </section>
  </main>;
}
