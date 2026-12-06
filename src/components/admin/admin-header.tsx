import Link from "next/link";
import { ArrowLeft, ShieldCheck, Users } from "lucide-react";
import { Logo } from "@/components/site-header";
import LogoutButton from "@/components/auth/logout-button";

type AdminHeaderProps = {
  backHref?: string;
  backLabel?: string;
};

export default function AdminHeader({ backHref, backLabel = "Back to users" }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-gutter-md gap-y-2 px-gutter-md py-2 lg:h-20 lg:px-gutter-xl">
        <div className="flex min-w-0 items-center gap-gutter-md">
          <Logo />
          <span className="hidden items-center gap-1.5 rounded-full bg-gold-tint px-3 py-1 font-label text-label-sm text-light-tertiary sm:inline-flex">
            <ShieldCheck className="size-4" aria-hidden="true" /> Admin
          </span>
        </div>
        <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-3 sm:gap-gutter-md">
          <Link href="/admin/dashboard" className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface">
            <Users className="size-4" aria-hidden="true" /><span>Users</span>
          </Link>
          <Link href="/admin/templates" className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface">Templates</Link>
          <Link href="/account" className="hidden font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface sm:inline">My account</Link>
          <Link href="/admin/activity" className="font-label text-label-md text-light-on-surface-variant">Activity</Link>
          <Link href="/admin/support" className="font-label text-label-md text-light-on-surface-variant">Support</Link>
          <Link href="/admin/mfa" className="font-label text-label-md text-light-on-surface-variant">Security</Link>
          <LogoutButton redirectTo="/admin" />
        </nav>
      </div>
      {backHref && <div className="border-t border-light-outline-variant">
        <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl items-center gap-3 px-gutter-md py-3 lg:px-gutter-xl">
          <Link href={backHref} className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant transition-colors hover:text-light-on-surface"><ArrowLeft className="size-4" aria-hidden="true" />{backLabel}</Link>
          <span aria-hidden="true" className="text-light-on-surface-variant">/</span>
          <span aria-current="page" className="font-label text-label-md text-light-on-surface">User details</span>
        </nav>
      </div>}
    </header>
  );
}
