import {ARTICLES} from "@/lib/blog-content";
import {motionDesigns} from "@/lib/motion";
import {OCCASION_CONTENT} from "@/lib/occasion-content";
import {absolute,BRAND,CONTACT_EMAIL,CONTACT_PHONE} from "@/lib/seo";

export const dynamic="force-dynamic";

/** Experimental public navigation resource. Never enumerate customer invitations. */
export async function GET() {

  const link=(name:string,path:string)=>`- [${name}](${absolute(path)})`;
  const text=[
    `# ${BRAND}`,
    "> CreateInvite.in offers free videos and animations for 13 occasions. Personalize the details and add music from your device, then download MP4 or an animated HTML invitation.",
    ...motionDesigns.map(d=>link(d.name,"/templates/"+d.id)),
    "Other occasions have wording guides. Previous card invitations can still be opened through saved drafts and published links.",
    "Anyone with an active published link can view its published information. Customer invitations are excluded from the sitemap and noindex by default. Noindex is not access control.",
    "## Main pages",
    ...[["Home","/"],["Invitation templates","/templates"],["Pricing","/pricing"],["How it works","/how-it-works"],["FAQs","/faq"],["About","/about"],["Contact","/contact"]].map(([name,path])=>link(name,path)),
    "## Invitation categories",
    ...Object.entries(OCCASION_CONTENT).map(([event,item])=>link(item.title,"/occasions/"+event)),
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
