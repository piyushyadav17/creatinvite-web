import Link from "next/link";
import { redirect } from "next/navigation";
import { Users, UserCheck, Clock, ShieldCheck, Search, RefreshCw } from "lucide-react";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logo } from "@/components/site-header";
import LogoutButton from "@/components/auth/logout-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Users", robots: { index: false, follow: false } };

const directorySchema = z.object({
  total: z.number(), signed_in: z.number(), recent: z.number(), verified: z.number(), filtered_count: z.number(),
  users: z.array(z.object({
    id: z.string(), email: z.string().nullable(), full_name: z.string(),
    created_at: z.string().nullable(), last_sign_in_at: z.string().nullable(),
    email_confirmed_at: z.string().nullable(), provider: z.string(), blocked: z.boolean(),
  })),
});
const dateFormatter = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
function dateLabel(value: string | null) {
  return value ? dateFormatter.format(new Date(value)) : "—";
}
function pageHref(q: string, page: number) {
  return "/admin/dashboard?" + new URLSearchParams({ q, page: String(page) }).toString();
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const client = await createSupabaseServerClient();
  if (!client) redirect("/admin");
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) redirect("/admin");

  const { data: secure } = await client.rpc("admin_password_session");
  if (secure !== true) redirect("/admin");

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 200) : "";
  const rawPage = Number(params.page);
  const page = Number.isSafeInteger(rawPage) ? Math.max(1, Math.min(rawPage, 100000)) : 1;
  const { data, error } = await client.rpc("admin_user_directory", { p_search: q, p_page: page });
  if (error?.code === "42501") return (
    <main className="mx-auto max-w-lg px-gutter-md py-section-lg">
      <Logo />
      <h1 className="mt-gutter-lg font-display text-display-md-mobile">Access restricted</h1>
      <p className="mt-gutter-md font-body text-body-md">This page is only available to authorized administrators.</p>
      <Link href="/account" className="mt-gutter-lg inline-block underline">Return to your account</Link>
    </main>
  );
  const parsed = directorySchema.safeParse(data);
  if (error || !parsed.success) return (
    <main className="mx-auto max-w-lg px-gutter-md py-section-lg">
      <h1 className="font-headline text-headline-md">Unable to load users</h1>
      <p role="alert" className="mt-gutter-md">Please refresh the page or try again later.</p>
      <Link href="/admin/dashboard" className="mt-gutter-md inline-block underline">Try again</Link>
    </main>
  );

  const directory = parsed.data;
  const pages = Math.max(1, Math.ceil(directory.filtered_count / 25));
  if (page > pages) redirect(pageHref(q, pages));
  const stats = [
    { label: "Registered users", value: directory.total, icon: Users },
    { label: "Ever signed in", value: directory.signed_in, icon: UserCheck },
    { label: "Signed in last 24h", value: directory.recent, icon: Clock },
    { label: "Email verified", value: directory.verified, icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-light-surface">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm">
          <Logo />
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link href="/account" className="font-label text-label-md underline">My account</Link>
            <LogoutButton redirectTo="/admin" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-sm uppercase tracking-wide text-light-tertiary">Administration</p>
            <h1 className="font-display text-display-md-mobile md:text-display-md">User dashboard</h1>
            <p className="mt-2 font-body text-body-sm text-light-on-surface-variant">Registration and sign-in activity · All times in IST</p>
          </div>
          <Link href={pageHref(q, page)} prefetch={false} className="inline-flex items-center gap-2 rounded-full border border-light-outline px-gutter-md py-2 font-label text-label-md"><RefreshCw className="size-4" aria-hidden="true" /> Refresh</Link>
        </div>
        <section aria-label="User statistics" className="mt-gutter-lg grid grid-cols-2 gap-gutter-sm lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <article key={label} className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-paper">
              <Icon className="mb-3 size-6 text-light-tertiary" aria-hidden="true" />
              <p className="font-label text-label-sm text-light-on-surface-variant">{label}</p>
              <p className="mt-1 font-headline text-headline-lg tabular-nums">{value.toLocaleString("en-IN")}</p>
            </article>
          ))}
        </section>
        <section aria-labelledby="directory-heading" className="mt-section-sm rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md">
            <div>
              <h2 id="directory-heading" className="font-headline text-headline-md">Registered users</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">{directory.filtered_count} matching accounts</p>
            </div>
            <form action="/admin/dashboard" method="get" className="flex w-full gap-2 sm:w-auto">
              <input name="q" type="search" defaultValue={q} maxLength={200} aria-label="Search users" placeholder="Search name or email" className="min-w-0 flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-body-sm" />
              <button className="inline-flex items-center gap-2 rounded-lg bg-light-primary px-4 py-2 font-label text-label-md text-light-on-primary"><Search className="size-4" aria-hidden="true" /> Search</button>
            </form>
          </div>
          {directory.users.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left font-body text-body-sm">
                <thead className="border-y border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                  <tr>{["User", "Provider", "Registered", "Last sign-in", "Status", "Action"].map(label => <th key={label} scope="col" className="px-gutter-md py-3 font-label text-label-sm">{label}</th>)}</tr>
                </thead>
                <tbody>
                  {directory.users.map(person => (
                    <tr key={person.id} className="border-b border-light-outline-variant last:border-0">
                      <td className="px-gutter-md py-3"><Link href={"/admin/users/"+person.id} className="font-medium underline underline-offset-4">{person.full_name || "Unnamed user"}</Link><p className="break-all text-light-on-surface-variant">{person.email || "No email"}</p><p className="mt-1 text-xs text-light-on-surface-variant">{person.id}</p></td>
                      <td className="px-gutter-md py-3 capitalize">{person.provider}</td>
                      <td className="whitespace-nowrap px-gutter-md py-3">{dateLabel(person.created_at)}</td>
                      <td className="whitespace-nowrap px-gutter-md py-3">{person.last_sign_in_at ? dateLabel(person.last_sign_in_at) : "Never"}</td>
                      <td className="px-gutter-md py-3">{person.blocked ? "Blocked" : person.email_confirmed_at ? "Verified" : "Unverified"}</td>
                      <td className="px-gutter-md py-3"><Link href={"/admin/users/"+person.id} className="underline">View details</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="p-section-sm text-center font-body text-body-md text-light-on-surface-variant">No users found.</p>}
          <div className="flex items-center justify-between gap-2 border-t border-light-outline-variant p-gutter-md font-label text-label-sm">
            {page > 1 ? <Link href={pageHref(q,page-1)} prefetch={false} className="underline">Previous</Link> : <span className="opacity-50">Previous</span>}
            <span>Page {page} of {pages}</span>
            {page < pages ? <Link href={pageHref(q,page+1)} prefetch={false} className="underline">Next</Link> : <span className="opacity-50">Next</span>}
          </div>
        </section>
        <p className="mt-gutter-md font-body text-body-sm text-light-on-surface-variant">Last sign-in is historical activity, not a live online indicator.</p>
      </main>
    </div>
  );
}
