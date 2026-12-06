import Link from "next/link";
import { UserRound, CalendarDays, MailCheck, FileText, ArrowRight, ShieldCheck } from "lucide-react";
import AccountProfileForm from "@/components/auth/account-profile-form";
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
  const { data: profile, error: profileError } = await supabase.from("profiles").select("fullName,onboardingCompletedAt,firstName,lastName,mobileNumber,gender,createdAt,updatedAt").eq("id", user.id).maybeSingle();
  if (!profileError && profile && !profile.onboardingCompletedAt) redirect("/login");
  if (profileError || !profile) return <><SiteHeader /><main className="mx-auto max-w-4xl px-gutter-md py-section-sm"><h1 className="font-headline text-headline-md">Unable to load your profile</h1><p role="alert" className="mt-3">Please refresh the page or sign in again.</p><div className="mt-4"><LogoutButton /></div></main></>;
  const date=(v:string|null)=>v?new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"Asia/Kolkata"}).format(new Date(v)):"—";
  const name=profile.fullName||"Your account";
  const initial={firstName:profile.firstName||"",lastName:profile.lastName||"",mobile:profile.mobileNumber||"",gender:profile.gender||""};
  return <>
    <SiteHeader />
    <main className="mx-auto max-w-6xl px-gutter-md py-section-sm lg:px-gutter-xl">
      <h1 className="font-display text-display-md-mobile md:text-display-md">My account</h1>
      <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Manage your profile and invitations.</p>
      <div className="mt-gutter-lg grid items-start gap-gutter-md lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-gutter-md">
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-paper">
            <div className="flex size-14 items-center justify-center rounded-full bg-gold-tint text-light-tertiary"><UserRound className="size-7"/></div>
            <h2 className="mt-3 break-words font-headline text-headline-md">{name}</h2>
            <p className="mt-1 break-all font-body text-body-sm text-light-on-surface-variant">{user.email}</p>
            {user.email_confirmed_at&&<span className="mt-3 inline-flex items-center gap-2 font-label text-label-sm text-emerald-700"><MailCheck className="size-4"/> Email verified</span>}
            <div className="mt-gutter-md border-t border-light-outline-variant pt-gutter-md"><p className="flex items-center gap-2 font-body text-body-sm"><CalendarDays className="size-4"/> Member since {date(profile.createdAt)}</p><p className="mt-2 font-body text-body-sm text-light-on-surface-variant">Last updated: {date(profile.updatedAt)}</p></div>
          </section>
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"><h2 className="flex items-center gap-2 font-headline text-headline-sm"><ShieldCheck className="size-5"/> Account security</h2><p className="my-3 font-body text-body-sm text-light-on-surface-variant">Keep your account secure. Sign out when using a shared device.</p><LogoutButton/><Link href="/support" className="mt-4 block text-sm underline">Request account or data deletion</Link></section>
        </aside>
        <div className="flex min-w-0 flex-col gap-gutter-md">
          <AccountProfileForm initial={initial} email={user.email||""} verified={Boolean(user.email_confirmed_at)}/>
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"><h2 className="font-headline text-headline-md">Saved designs</h2><p className="mt-2 font-body text-body-sm">Your account favorites are available across devices.</p><Link href="/templates?favorites=1" className="mt-3 inline-flex min-h-11 items-center underline">Browse saved designs</Link></section>
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 font-headline text-headline-md"><FileText className="size-5"/> My invitations</h2><p className="mt-2 font-body text-body-sm text-light-on-surface-variant">Access your saved invitations from any device.</p></div><Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-md text-light-on-primary">View invitations <ArrowRight className="size-4"/></Link></div></section>
        </div>
      </div>
    </main>
  </>;
}
