import Link from "next/link";
import SupportTicketForm from "@/components/support-ticket-form";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
export const metadata: Metadata = { robots: { index: false, follow: false },title: "Help & support", alternates: {canonical: "/support"}};
const CONTACT = "createinvite.support@gmail.com";
const topics = [{title:"Invitation or download problem",subject:"Invitation support"},{title:"Account access or data deletion",subject:"Account or data deletion request"},{title:"Report an invitation",subject:"Invitation abuse report"},{title:"Share feedback",subject:"CreateInvite feedback"}];
export const dynamic="force-dynamic";
export default async function SupportPage({searchParams}:{searchParams:Promise<{report?:string}>}) {
 const params=await searchParams;const slug=typeof params.report==="string"&&/^[a-f0-9]{32}$/.test(params.report)?params.report:"";
 const client=await createSupabaseServerClient();const auth=client?await client.auth.getUser():null;const user=auth?.data.user;
 const tickets=user&&client?await client.from("supportTickets").select("id,subject,status,resolution,createdAt").eq("userId",user.id).order("createdAt",{ascending:false}).limit(25):null;
 return <><SiteHeader/><main className="mx-auto max-w-3xl px-gutter-md py-section-sm"><h1 className="font-display text-display-md-mobile">How can we help?</h1><p className="mt-3 font-body text-body-md">Choose a topic to contact us by email. Please never send passwords, OTPs or payment credentials.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{topics.map(t=><a key={t.subject} data-support-action="" href={"mailto:"+CONTACT+"?subject="+encodeURIComponent(t.subject)+(slug&&t.subject==="Invitation abuse report"?"&body="+encodeURIComponent("Invitation: https://www.createinvite.in/i/"+slug+"\nReason: "):"")} className="flex min-h-24 items-center rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 font-label text-label-lg">{t.title} →</a>)}</div>{user?<><SupportTicketForm initialSlug={slug}/><section className="mt-8 space-y-3"><h2 className="font-headline text-headline-md">Your recent requests</h2>{tickets?.error?<p role="alert">Unable to load requests.</p>:tickets?.data?.length?tickets.data.map(t=><article key={t.id} className="rounded-lg border p-4"><h3 className="font-medium break-words">{t.subject}</h3><p className="capitalize text-sm">{t.status}</p>{t.resolution&&<p className="mt-2 whitespace-pre-wrap break-words">{t.resolution}</p>}</article>):<p>No requests yet.</p>}</section></>:<p className="mt-6"><Link href="/login" className="underline">Sign in</Link> to submit and track a support ticket, or use email below.</p>}<p className="mt-5 break-all">Email: {CONTACT}</p><p className="mt-3 text-sm">Your request is sent only when you send the email from your mail app. For deletion requests, use your registered email so ownership can be verified.</p></main><SiteFooter/></>;
}
