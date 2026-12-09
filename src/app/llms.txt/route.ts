import {ARTICLES} from "@/lib/blog-content";
import {getActiveCatalog} from "@/lib/catalog-server";
import {OCCASION_CONTENT} from "@/lib/occasion-content";
import {absolute,BRAND,CONTACT_EMAIL,CONTACT_PHONE} from "@/lib/seo";

export const dynamic="force-dynamic";

/** Experimental public navigation resource. Never enumerate customer invitations. */
export async function GET() {
  const catalog=await getActiveCatalog().catch(()=>[]);
  const link=(name:string,path:string)=>`- [${name}](${absolute(path)})`;
  const text=[
    `# ${BRAND}`,
    "> CreateInvite.in is an online digital invitation maker for Indian celebrations. Choose a design, personalize event details in English or Hindi, then download a card or sign in to publish a shareable link.",
    `Base URL: ${absolute("/")}`,
    "Available features include PNG, JPG and PDF downloads, device drafts, account saving, multiple celebration functions and invitation pages. Published links can provide directions, scheduled-event tools and RSVP when configured. Guests do not need a CreateInvite account to open an active shared invitation.",
    "Free and Premium design filters identify catalog tiers. Paid plan checkout has not launched; check the pricing page for current availability. CreateInvite opens WhatsApp sharing for the customer to review and send, and does not send messages automatically.",
    "Anyone with an active published link can view its published information. Customer invitations are excluded from the sitemap and noindex by default. Noindex is not access control.",
    "## Main pages",
    ...[["Home","/"],["Invitation templates","/templates"],["Pricing","/pricing"],["How it works","/how-it-works"],["FAQs","/faq"],["About","/about"],["Contact","/contact"]].map(([name,path])=>link(name,path)),
    "## Invitation categories",
    ...Object.entries(OCCASION_CONTENT).filter(([event])=>catalog.some(t=>t.event===event)).map(([event,item])=>link(item.title,"/occasions/"+event)),
    "## Guides and articles",
    link("All invitation guides","/blog"),
    ...ARTICLES.map(article=>link(article.title,"/blog/"+article.slug)),
    "## Optional",
    link("Privacy policy","/privacy"),link("Terms","/terms"),
    `- [Email support](mailto:${CONTACT_EMAIL}): ${CONTACT_PHONE}`,
    "This experimental resource provides factual navigation; it does not guarantee indexing, rankings or AI citations.",
  ].join("\n\n")+"\n";
  return new Response(text,{headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
