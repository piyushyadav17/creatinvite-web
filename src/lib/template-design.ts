import {z} from "zod";
import {EVENTS,TEMPLATES,isEventId,type Template} from "@/lib/data";
import {catalogMetaSchema} from "@/lib/catalog-meta";

export const BUILTIN_ARTWORK=[...new Set(TEMPLATES.map(t=>t.image))];
export const templateImageSchema=z.string().max(250).refine(v=>BUILTIN_ARTWORK.includes(v)||/^\/api\/template-artwork\/[a-f0-9-]{36}\.webp$/.test(v),"Invalid artwork");
export const templateDesignSchema=z.object({
 theme:z.enum(["royal","sage","blush","marigold","ivory","night"]),
 image:templateImageSchema,
 layout:z.enum(["royal","floral","traditional","minimal","kids","dark"]).optional(),
 variant:z.number().int().min(0).max(2).optional(),
 defaultPaper:z.enum(["ivory","blush","sage","gold"]).optional()
});
export type TemplateDesign=z.infer<typeof templateDesignSchema>;
export function isCustomTemplate(id:string){return /^custom-[a-f0-9-]{36}$/.test(id);}
export function designFromTemplate(t:Template):TemplateDesign{
 return {theme:t.theme,image:t.image,layout:t.layout,variant:t.variant,defaultPaper:t.defaultPaper};
}
export function resolveDraftTemplate(draft:{templateId:string;event:Template["event"];heading:string;names:string;dateTime:string;venue:string;templateDesign?:TemplateDesign}):Template{
 const legacy=TEMPLATES.find(t=>t.id===draft.templateId);
 if(legacy)return legacy;
 const parsed=templateDesignSchema.safeParse(draft.templateDesign);
 if(isCustomTemplate(draft.templateId)&&parsed.success){
  return {id:draft.templateId,name:"Custom invitation",event:draft.event,eventLabel:EVENTS.find(e=>e.id===draft.event)?.label||draft.event,styles:[],tier:"Free",heading:draft.heading,names:draft.names,details:[draft.dateTime,draft.venue].join(" • "),popularity:0,...parsed.data};
 }
 return TEMPLATES[0];
}
export const catalogSelect="id,name,tier,priceMinor,salePriceMinor,isFeatured,sortOrder,isActive,eventId,theme,imageUrl,sampleContent,styles,popularity";
const customRowSchema=catalogMetaSchema.extend({
 eventId:z.string(),theme:z.string(),imageUrl:z.string(),styles:z.array(z.string().max(80)).max(12),popularity:z.number().int().nonnegative(),
 sampleContent:z.object({heading:z.string().max(500),names:z.string().max(500),details:z.string().max(1000),layout:z.string().optional(),variant:z.number().optional(),defaultPaper:z.string().optional()})
});
export function catalogRowToTemplate(row:unknown):Template|null{
 const meta=catalogMetaSchema.safeParse(row);
 if(!meta.success)return null;
 const legacy=TEMPLATES.find(t=>t.id===meta.data.id);
 if(legacy)return {...legacy,...meta.data};
 const parsed=customRowSchema.safeParse(row);
 if(!parsed.success||!isCustomTemplate(parsed.data.id))return null;
 const v=parsed.data; if(!isEventId(v.eventId))return null; const event=EVENTS.find(e=>e.id===v.eventId);
 const design=templateDesignSchema.safeParse({theme:v.theme,image:v.imageUrl,layout:v.sampleContent.layout,variant:v.sampleContent.variant,defaultPaper:v.sampleContent.defaultPaper});
 if(!design.success)return null;
 return {...meta.data,...design.data,event:v.eventId,eventLabel:event?.label||v.eventId.replace(/^custom-/,"").replaceAll("-"," "),styles:v.styles,popularity:v.popularity,heading:v.sampleContent.heading,names:v.sampleContent.names,details:v.sampleContent.details};
}
export const customTemplateInputSchema=templateDesignSchema.extend({
 name:z.string().trim().min(1).max(120),event:z.string().refine(isEventId),
 styles:z.array(z.string().trim().min(1).max(80)).min(1).max(12),
 heading:z.string().trim().min(1).max(500),names:z.string().trim().min(1).max(500),details:z.string().trim().max(1000),
 tier:z.enum(["Free","Premium"]),priceMinor:z.number().int().min(0).max(100000000)
}).refine(v=>v.tier!=="Free"||v.priceMinor===0,"Free designs must have zero price");
