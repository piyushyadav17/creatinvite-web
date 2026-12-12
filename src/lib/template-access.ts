import type {Template} from "@/lib/data";
// Keep the admin pricing metadata intact. Toggle only after paid checkout exists.
export const PAID_TEMPLATES_ENABLED=false;
export function publicTemplateAccess(template:Template):Template {
 return PAID_TEMPLATES_ENABLED?template:{...template,tier:"Free",priceMinor:0,salePriceMinor:null};
}
