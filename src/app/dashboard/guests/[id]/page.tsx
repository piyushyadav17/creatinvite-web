import Link from "next/link";
import {redirect,notFound} from "next/navigation";
import {z} from "zod";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import GuestManager from "@/components/dashboard/guest-manager";
export const dynamic="force-dynamic";
export const metadata={title:"Guest management",robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!z.uuid().safeParse(id).success)notFound();
 const client=await createSupabaseServerClient();if(!client)redirect("/login");
 const auth=await client.auth.getUser();if(auth.error||!auth.data.user)redirect("/login");
 const invitation=await client.from("invitations").select("id,title,invitationLinks(slug,isActive)").eq("id",id).eq("userId",auth.data.user.id).maybeSingle();
 if(invitation.error)throw new Error("Unable to load invitation.");if(!invitation.data)notFound();
 const [guests,responses,views]=await Promise.all([client.from("guests").select("id,name,email,mobileNumber,partySize,responseToken").eq("invitationId",id).order("createdAt",{ascending:false}).limit(1000),client.from("rsvpResponses").select("guestId,status,attendeeCount,message").eq("invitationId",id).limit(1000),client.from("invitationDailyViews").select("day,views").eq("invitationId",id).order("day",{ascending:false}).limit(30)]);
 if(guests.error||responses.error||views.error)throw new Error("Unable to load guest information.");
 const links=Array.isArray(invitation.data.invitationLinks)?invitation.data.invitationLinks:[invitation.data.invitationLinks];
 const slug=links.find(l=>l?.isActive)?.slug;
 return <main className="mx-auto max-w-6xl px-gutter-md py-section-sm lg:px-gutter-xl"><Link href="/dashboard" className="underline">Back to my invitations</Link><h1 className="mt-4 font-display text-display-md-mobile">{invitation.data.title}</h1><p className="mb-5 text-light-on-surface-variant">Guests, RSVP responses and invitation views</p><GuestManager invitationId={id} slug={slug} guests={guests.data} responses={responses.data} views={views.data}/></main>;
}
