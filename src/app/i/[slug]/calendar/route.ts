import {resolvePublicInvitation,invitationOrigin} from "@/lib/public-invitation";
import {calendarStamp,escapeCalendar,foldCalendar} from "@/lib/event-time";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const draft=await resolvePublicInvitation(slug);if(!draft?.eventAt)return new Response("Calendar unavailable",{status:404,headers:{"Cache-Control":"no-store"}});
 const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CreateInvite//Invitation//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+slug+"@createinvite.in","DTSTAMP:"+calendarStamp(new Date().toISOString()),"DTSTART:"+calendarStamp(draft.eventAt),"SUMMARY:"+escapeCalendar(draft.names||"Invitation"),"LOCATION:"+escapeCalendar(draft.venue),"URL:"+invitationOrigin()+"/i/"+slug,"END:VEVENT","END:VCALENDAR"];
 return new Response(lines.map(foldCalendar).join("\r\n")+"\r\n",{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":"attachment; filename=invitation.ics","Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});
}
