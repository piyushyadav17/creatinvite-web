import type {InvitationDraft} from "@/lib/draft-store";
import {invitationSchema} from "@/lib/invitation-schema";
const KEY="createinvite-device-draft-v1";
export function readDeviceDraft():InvitationDraft|null{
 try{const value=JSON.parse(localStorage.getItem(KEY)||"null");if(!value||!Number.isFinite(value.savedAt)||Date.now()-value.savedAt>30*86400000){localStorage.removeItem(KEY);return null;}const parsed=invitationSchema.safeParse(value.draft);return parsed.success?parsed.data as InvitationDraft:null;}catch{return null;}
}
export function saveDeviceDraft(draft:InvitationDraft){
 const parsed=invitationSchema.safeParse(draft);if(!parsed.success)return false;
 try{localStorage.setItem(KEY,JSON.stringify({savedAt:Date.now(),draft:parsed.data}));return true;}catch{return false;}
}
export function clearDeviceDraft(){try{localStorage.removeItem(KEY);return true;}catch{return false;}}
