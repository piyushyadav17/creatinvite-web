import {redirect} from "next/navigation";
import {z} from "zod";
import AdminHeader from "@/components/admin/admin-header";
import {createSupabaseServerClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"Platform activity",robots:{index:false,follow:false}};
const schema=z.object({invitations:z.number(),published:z.number(),drafts:z.number(),views30:z.number(),responses:z.number(),openTickets:z.number(),templates:z.number(),sessions30:z.number(),recentSessions:z.array(z.object({email:z.string().nullable(),created_at:z.string()}))});
export default async function Page(){
 const client=await createSupabaseServerClient();if(!client)redirect("/admin");const gate=await client.rpc("admin_password_session");if(gate.data!==true)redirect("/admin");
 const result=await client.rpc("adminPlatformStats");const parsed=schema.safeParse(result.data);
 const values=parsed.success?parsed.data:null;
 const stats=values?[["Invitations",values.invitations],["Live links",values.published],["Drafts",values.drafts],["Views (30 days)",values.views30],["RSVP responses",values.responses],["Open support tickets",values.openTickets],["Active templates",values.templates],["Retained sessions (30 days)",values.sessions30]]:[];
 return <><AdminHeader/><main className="mx-auto max-w-6xl px-gutter-md py-section-sm"><h1 className="font-display text-display-md-mobile">Platform activity</h1>{!values?<p role="alert" className="mt-5">Unable to load activity.</p>:<><div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([label,value])=><article key={label} className="rounded-xl border p-4"><p className="text-sm">{label}</p><p className="font-headline text-headline-lg">{value}</p></article>)}</div><section className="mt-8 space-y-3"><h2 className="font-headline text-headline-md">Recent retained authentication sessions</h2><p className="text-sm">Up to 50 session creation records retained by the authentication provider in the last 30 days. These are not a complete sign-in audit or a live online indicator.</p>{values.recentSessions.length?values.recentSessions.map((s,i)=><article key={i} className="flex flex-wrap justify-between gap-2 rounded-lg border p-3"><span className="break-all">{s.email||"Account without email"}</span><time>{new Date(s.created_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</time></article>):<p>No retained sessions found.</p>}</section></>}</main></>;
}
