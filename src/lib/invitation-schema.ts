import {z} from "zod";
import {TEMPLATES,EVENTS} from "@/lib/data";
export const invitationSchema=z.object({event:z.string(),templateId:z.string(),heading:z.string().max(500),names:z.string().max(500),message:z.string().max(10000),dateTime:z.string().max(500),venue:z.string().max(2000),rsvp:z.string().max(2000),font:z.enum(["serif","sans"]),align:z.enum(["left","center","right"]),paper:z.enum(["ivory","blush","sage","gold"])}).refine(v=>EVENTS.some(e=>e.id===v.event)&&TEMPLATES.some(t=>t.id===v.templateId&&t.event===v.event),"Invalid template or event.");
