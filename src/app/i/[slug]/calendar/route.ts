import {resolvePublicInvitation,invitationOrigin} from "@/lib/public-invitation";
import {calendarStamp,escapeCalendar,foldCalendar} from "@/lib/event-time";
import {calendarFunctions} from "@/lib/function-calendar";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const draft=await resolvePublicInvitation(slug);const events=draft?calendarFunctions(draft):[];
 if(!events.length)return new Response("Calendar unavailable",{status:404,headers:{"Cache-Control":"no-store"}});
 const stamp=calendarStamp(new Date().toISOString());
 const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CreateInvite//Invitation//EN","CALSCALE:GREGORIAN",...events.flatMap(event=>["BEGIN:VEVENT","UID:"+slug+(draft?.scheduleLayout?"-"+event.index:"")+"@createinvite.in","DTSTAMP:"+stamp,"DTSTART:"+calendarStamp(event.eventAt),"SUMMARY:"+escapeCalendar(event.name),"LOCATION:"+escapeCalendar(event.venue),...(event.note?["DESCRIPTION:"+escapeCalendar(event.note)]:[]),"URL:"+invitationOrigin()+"/i/"+slug,"END:VEVENT"]),"END:VCALENDAR"];
 return new Response(lines.map(foldCalendar).join("\r\n")+"\r\n",{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":"attachment; filename=invitation.ics","Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});
}
