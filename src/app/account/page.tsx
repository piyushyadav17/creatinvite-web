import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import LogoutButton from "@/components/auth/logout-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "My account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  const { data: profile, error: profileError } = await supabase.from("profiles").select("fullName,onboardingCompletedAt,firstName,lastName,mobileNumber,gender").eq("id", user.id).maybeSingle();
  if (!profileError && profile && !profile.onboardingCompletedAt) redirect("/login");
  if (profileError || !profile) return <><SiteHeader /><main className="mx-auto max-w-4xl px-gutter-md py-section-sm"><h1 className="font-headline text-headline-md">Unable to load your profile</h1><p role="alert" className="mt-3">Please refresh the page or sign in again.</p><div className="mt-4"><LogoutButton /></div></main></>;
  return <>
    <SiteHeader />
    <main className="mx-auto max-w-4xl px-gutter-md py-section-sm">
      <h1 className="font-display text-display-md-mobile">My account</h1>
      <div className="mt-gutter-lg flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-headline-md">{profile?.fullName || "Your profile"}</h2>
        <p className="font-body text-body-md">{user.email}</p>
        {profile?.mobileNumber && <p className="font-body text-body-md">Mobile: {profile.mobileNumber}</p>}
        {profile?.gender && <p className="font-body text-body-md capitalize">Gender: {profile.gender.replaceAll("_"," ")}</p>}
        <p className="font-body text-body-sm text-light-on-surface-variant">Invitations are currently saved in this browser tab only.</p>
        <div className="flex flex-wrap gap-gutter-sm">
          <Link href="/dashboard" className="rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary">My invitations</Link>
          <LogoutButton />
        </div>
      </div>
    </main>
  </>;
}
