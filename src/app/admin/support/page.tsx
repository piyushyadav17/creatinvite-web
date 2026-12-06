import {redirect} from "next/navigation";
import Link from "next/link";
import AdminHeader from "@/components/admin/admin-header";
import SupportTicketCard from "@/components/admin/support-ticket-card";
import {createSupabaseServerClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export const metadata={title:"Support tickets",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{status?:string;page?:string}>}){
 const client=await createSupabaseServerClient();if(!client)redirect("/admin");const gate=await client.rpc("admin_password_session");if(gate.data!==true)redirect("/admin");
 const q=await searchParams,status=["open","reviewing","resolved"].includes(q.status||"")?q.status!:"all",page=Math.min(10000,Math.max(1,Math.floor(Number(q.page)||1)));
 let query=client.from("supportTickets").select("id,topic,subject,message,invitationSlug,status,resolution,createdAt");if(status!=="all")query=query.eq("status",status);
 const result=await query.order("createdAt",{ascending:false}).order("id",{ascending:false}).range((page-1)*25,page*25);
 const href=(p:number)=>"/admin/support?status="+status+"&page="+p;
 return <><AdminHeader/><main className="mx-auto max-w-5xl px-gutter-md py-section-sm"><h1 className="font-display text-display-md-mobile">Support tickets</h1><nav className="my-4 flex flex-wrap gap-3">{["all","open","reviewing","resolved"].map(s=><Link key={s} href={"/admin/support?status="+s} className="rounded-full border px-4 py-2">{s}</Link>)}</nav>{result.error?<p role="alert">Unable to load tickets.</p>:<div className="grid gap-4">{result.data.slice(0,25).map(t=><SupportTicketCard key={t.id+":"+t.status+":"+t.resolution} ticket={t}/>)}{!result.data.length&&<p>No tickets found.</p>}<div className="flex gap-4">{page>1&&<Link href={href(page-1)}>Previous</Link>}{result.data.length>25&&<Link href={href(page+1)}>Next</Link>}</div></div>}</main></>;
}
