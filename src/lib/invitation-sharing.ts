import type {InvitationDraft} from "@/lib/draft-store";
import {formatEvent} from "@/lib/event-time";
import {SITE} from "@/lib/seo";

/** Accept raw text, and encode exactly once at the destination boundary. */
export function whatsappUrl(message:string, phone="") {
  const number = phone.replace(/[+\s()-]/g, "");
  if (number && !/^[1-9][0-9]{6,14}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Only a server-confirmed publication slug can produce a public sharing URL. */
export function publicInvitationUrl(slug:string) {
  return /^[a-f0-9]{32}$/.test(slug) ? `${SITE}/i/${slug}` : null;
}

/** Guest sharing contains the invitation text, never a private editor/draft URL. */
export function invitationMessage(draft:InvitationDraft) {
  return [
    ...(draft.designVersion===3?(draft.coverOptions?.blocks??[]).filter(b=>b.position==="above").map(b=>b.text):[]),
    draft.heading, draft.names, draft.message,
    draft.dateTime && `Date & time: ${draft.dateTime}`,
    draft.venue && `Venue: ${draft.venue}`,
    draft.cardMode === "multi" && draft.schedule?.length
      ? ["Celebration schedule:", ...draft.schedule.map(item => [item.name,item.eventAt ? formatEvent(item.eventAt) : item.dateTime,item.venue,item.note].filter(Boolean).join(" · "))].join("\n") : "",
    draft.hosts, draft.familyDetails, draft.dressCode && `Dress code: ${draft.dressCode}`, draft.specialNote,
    ...(draft.customPages || []).map(page => [page.title,page.body].filter(Boolean).join("\n")),
    ...(draft.designVersion===3?(draft.coverOptions?.blocks??[]).filter(b=>b.position==="below").map(b=>b.text):[]),
    draft.rsvp && `RSVP: ${draft.rsvp}`,
  ].filter(Boolean).join("\n\n");
}
