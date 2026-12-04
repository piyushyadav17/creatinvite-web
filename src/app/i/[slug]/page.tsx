import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
import {invitationSchema} from "@/lib/invitation-schema";
import type {InvitationDraft} from "@/lib/draft-store";
import InvitationCard from "@/components/invitation-card";
export const dynamic="force-dynamic";
export const revalidate=0;
export const metadata={title:"You're invited",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!/^[a-f0-9]{32}$/.test(slug))notFound();
 const config=supabaseConfig();if(!config)throw new Error("Invitation service unavailable");
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});
 const {data,error}=await client.rpc("resolveInvitation",{p_slug:slug});if(error)throw new Error("Invitation service unavailable");
 const parsed=invitationSchema.safeParse(data);if(!parsed.success)notFound();
 return <main className="min-h-screen bg-gold-tint px-gutter-md py-section-sm"><div className="mx-auto flex max-w-md flex-col items-center gap-gutter-lg"><InvitationCard draft={parsed.data as InvitationDraft} className="w-full"/><p className="font-body text-body-sm text-light-on-surface-variant">Made with <Link href="/" className="text-light-tertiary underline">CreateInvite</Link></p></div></main>;
}
