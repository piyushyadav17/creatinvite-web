// Marketing-only paths. Exclude account, support tickets, invitation links and all query strings. Campaign labels are checked separately.
const pages = new Set(["/","/templates","/pricing","/privacy","/terms","/about","/contact","/faq","/how-it-works","/blog","/hindi-wedding-invitation-maker","/whatsapp-invitation-maker","/wedding-invitation-website","/rsvp-invitation"]);
export function isMarketingPath(path:string) {
 return pages.has(path)||/^\/occasions\/(wedding|birthday|engagement|haldi|mehendi|housewarming|baby-shower|anniversary|festival|sangeet|reception|party|other)$/.test(path)||/^\/blog\/[a-z0-9-]+$/.test(path)||/^\/templates\/[a-z0-9-]+$/.test(path);
}
