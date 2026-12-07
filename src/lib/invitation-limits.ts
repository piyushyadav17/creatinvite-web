import type { InvitationDraft } from "@/lib/draft-store";

/** Limits match HTML maxLength (UTF-16 units), including Hindi and emoji. */
export const INVITATION_LIMITS = {
  heading: 80,
  names: 180,
  message: 500,
  dateTime: 120,
  venue: 300,
  rsvp: 120,
  hosts: 160,
  familyDetails: 500,
  dressCode: 100,
  specialNote: 500,
  contactName: 80,
} as const;

export const SCHEDULE_LIMITS = { name: 80, dateTime: 120, venue: 300, note: 250 } as const;
export const EXTRA_PAGE_LIMITS = { title: 80, body: 500 } as const;

export function eventFieldLimit(key: string): number {
  if (key === "age" || key === "years") return 3;
  if (key === "agenda" || key === "rituals") return 200;
  if (key === "pujaTime" || key === "prasadTime") return 100;
  return 80;
}

const labels: Record<keyof typeof INVITATION_LIMITS, string> = {
  heading: "Heading / blessing",
  names: "Names or title",
  message: "Invitation message",
  dateTime: "Date & time",
  venue: "Venue",
  rsvp: "RSVP contact",
  hosts: "Hosted by",
  familyDetails: "Family / celebration details",
  dressCode: "Dress code",
  specialNote: "Special message",
  contactName: "RSVP contact name",
};

type LimitIssue = { path: (string | number)[]; message: string };
function tooLong(value: string | undefined, limit: number, label: string, path: (string | number)[]): LimitIssue | null {
  return (value?.length ?? 0) > limit
    ? { path, message: label + " must be " + limit + " characters or fewer." }
    : null;
}

/** New saves are bounded; existing stored invitations retain their original read schema. */
export function invitationLimitIssue(draft: Pick<InvitationDraft, keyof typeof INVITATION_LIMITS | "eventDetails" | "schedule" | "customPages">): LimitIssue | null {
  for (const key of Object.keys(INVITATION_LIMITS) as (keyof typeof INVITATION_LIMITS)[]) {
    const issue = tooLong(draft[key], INVITATION_LIMITS[key], labels[key], [key]);
    if (issue) return issue;
  }
  for (const [key, value] of Object.entries(draft.eventDetails || {})) {
    const label = key.replace(/([a-z])([A-Z])/g, "$1 $2");
    const issue = tooLong(value, eventFieldLimit(key), label.charAt(0).toUpperCase() + label.slice(1), ["eventDetails", key]);
    if (issue) return issue;
  }
  for (const [index, item] of (draft.schedule || []).entries()) {
    for (const key of Object.keys(SCHEDULE_LIMITS) as (keyof typeof SCHEDULE_LIMITS)[]) {
      const label = { name: "name", dateTime: "date & time", venue: "venue", note: "note" }[key];
      const issue = tooLong(item[key], SCHEDULE_LIMITS[key], "Function " + (index + 1) + " " + label, ["schedule", index, key]);
      if (issue) return issue;
    }
  }
  for (const [index, page] of (draft.customPages || []).entries()) {
    for (const key of Object.keys(EXTRA_PAGE_LIMITS) as (keyof typeof EXTRA_PAGE_LIMITS)[]) {
      const issue = tooLong(page[key], EXTRA_PAGE_LIMITS[key], "Extra page " + (index + 1) + " " + (key === "title" ? "title" : "message"), ["customPages", index, key]);
      if (issue) return issue;
    }
  }
  return null;
}
