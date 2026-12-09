import {getActiveEvents} from "@/lib/catalog-server";
import type { Metadata } from "next";
import Link from "next/link";
import FlowHeader from "@/components/flow-header";
import { customerProfileStatus } from "@/components/auth/otp-actions";
import EventPicker from "@/components/create/event-picker";

export const metadata: Metadata = { robots: { index: false, follow: false },
  title: "Choose an occasion",
  description: "Pick the celebration you are inviting guests to and browse tailored templates.",
};

export default async function CreatePage({searchParams}:{searchParams:Promise<{pricing?:string}>}) {
  const pricing = (await searchParams).pricing === "free" ? "free" : undefined;
  const [status,events]=await Promise.all([customerProfileStatus(),getActiveEvents().catch(()=>null)]);
  return (
    <>
      <FlowHeader backHref="/" step="Step 1 of 3" />
      <main className="mx-auto max-w-5xl px-gutter-md py-section-sm lg:py-section-lg">
        <p className="text-center font-body text-body-sm text-light-on-surface-variant">
          No signup needed to start
        </p>
        <h1 className="mt-gutter-sm text-center font-display text-display-md-mobile text-balance md:text-display-md">
          What Are You Celebrating?
        </h1>
        <p className="mx-auto mt-gutter-sm max-w-xl text-center font-body text-body-lg text-light-on-surface-variant">
          Choose an occasion to browse tailored templates and event-specific details.
        </p>
        {events?<EventPicker events={events} pricing={pricing}/>:<section role="alert" className="mt-8 rounded-xl border p-6 text-center"><p>Occasions could not be loaded. Please try again.</p><Link href={pricing ? "/templates?pricing=free" : "/templates"} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-light-primary px-5 text-light-on-primary">Browse templates</Link></section>}
        {status === "guest" && <p className="mt-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
          Already have an account?{" "}
          <Link href="/login" className="text-light-tertiary underline underline-offset-4">
            Sign in
          </Link>
        </p>}
      </main>
    </>
  );
}

export const dynamic="force-dynamic";
