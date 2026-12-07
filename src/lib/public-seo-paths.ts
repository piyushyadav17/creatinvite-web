// Marketing-only paths. Exclude account, support tickets, invitation links and all query strings.
const pages = new Set(["/","/templates","/pricing","/privacy","/terms","/about","/contact","/faq","/how-it-works","/blog"]);
export function isMarketingPath(path:string) {
 return pages.has(path)||/^\/occasions\/(wedding|birthday|engagement|haldi|mehendi|housewarming|baby-shower|anniversary|festival|sangeet|reception|party|other)$/.test(path)||/^\/blog\/[a-z0-9-]+$/.test(path)||/^\/templates\/[a-z0-9-]+$/.test(path);
}
