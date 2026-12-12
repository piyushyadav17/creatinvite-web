import { getActiveCatalog } from "@/lib/catalog-server";
import { guideDesigns } from "@/lib/design-guides";
import { templateArtworkAlt, templateArtworkUrl } from "@/lib/template-image-seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ArticleCard from "@/components/blog/article-card";
import BlogCta from "@/components/blog/blog-cta";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import JsonLd from "@/components/seo/json-ld";
import { ARTICLES, getArticle, readingMinutes } from "@/lib/blog-content";
import { absolute, publicMetadata, SITE, BRAND } from "@/lib/seo";

const formatDate=(value:string)=>new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(value));
type Props={params:Promise<{slug:string}>};
export const dynamic="force-dynamic";
export async function generateMetadata({params}:Props){
 const a=getArticle((await params).slug);
 if(!a)return {title:"Guide not found",robots:{index:false,follow:false}};
 const meta=publicMetadata(a.title,a.description,"/blog/"+a.slug,"/blog/"+a.slug+"/og");
 return {...meta,openGraph:{...meta.openGraph,type:"article" as const,publishedTime:a.published,modifiedTime:a.updated,authors:[BRAND]}};
}
export default async function ArticlePage({params}:Props){
 const a=getArticle((await params).slug);if(!a)notFound();
 const path="/blog/"+a.slug;
 const designs=guideDesigns(a.slug,await getActiveCatalog().catch(()=>[]));
 const related=[...ARTICLES.filter(v=>v.slug!==a.slug&&v.category===a.category),...ARTICLES.filter(v=>v.slug!==a.slug&&v.category!==a.category)].slice(0,3);
 const category=a.event?"/occasions/"+a.event:"/templates";
 return <><SiteHeader/><main className="mx-auto max-w-6xl px-gutter-md py-section-sm lg:px-gutter-xl">
  <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Invitation guides",path:"/blog"},{name:a.title,path}]}/>
  <article className="mx-auto max-w-3xl space-y-6 font-body text-body-md leading-relaxed">
   <header className="space-y-3"><p className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">{a.category}</p><h1 className="font-display text-display-md-mobile text-balance md:text-display-md">{a.title}</h1><p className="text-sm text-light-on-surface-variant">By {BRAND} · <time dateTime={a.published}>{formatDate(a.published)}</time> · {readingMinutes(a)} min read</p><p className="text-sm text-light-on-surface-variant">Updated <time dateTime={a.updated}>{formatDate(a.updated)}</time></p><p className="text-body-lg">{a.intro}</p></header>
   <div className="flex h-44 justify-center rounded-2xl bg-gold-tint p-5"><Image src={a.image} alt="" width={600} height={240} className="h-full w-full object-contain" sizes="(max-width: 768px) 90vw, 700px"/></div>
   <nav aria-label="Table of contents" className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5"><h2 className="font-headline text-headline-sm">In this guide</h2><ol className="mt-3 list-decimal space-y-2 pl-5">{a.sections.map(([heading],i)=><li key={heading}><a href={"#section-"+i} className="underline">{heading}</a></li>)}</ol></nav>
   {a.sections.map(([heading,body],i)=><section key={heading} id={"section-"+i} className="scroll-mt-24 space-y-3"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}
   <section className="space-y-3"><h2 className="font-headline text-headline-md">{a.faq[0]}</h2><p>{a.faq[1]}</p></section>
   {designs.length>0 && <section className="space-y-4">
    <h2 className="font-headline text-headline-md">Try these examples with a design</h2>
    {designs.map(({template,text})=><div key={template.id} className="flex items-start gap-4 rounded-2xl border border-light-outline-variant p-4 sm:gap-6">
      <Image src={new URL(templateArtworkUrl(template)).pathname} alt={templateArtworkAlt(template)} width={112} height={168} unoptimized className="w-16 shrink-0 rounded-lg sm:w-28"/>
      <div className="min-w-0"><p lang={/[ऀ-ॿ]/.test(text)?"hi":"en"}>{text}</p>
      <Link href={"/templates/"+template.id} className="mt-2 inline-flex min-h-11 items-center font-semibold text-light-tertiary underline underline-offset-4">Preview {template.name}</Link></div>
    </div>)}
   </section>}
   <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6"><h2 className="font-headline text-headline-md">Make your own invitation</h2><p className="my-3">Find a design, add your details and preview it before sharing. Available features are free today.</p><div className="flex flex-wrap gap-3"><BlogCta href={category}/><Link href="/pricing" className="inline-flex min-h-12 items-center rounded-full border px-5">Check current pricing</Link><Link href="/how-it-works" className="inline-flex min-h-12 items-center underline">How it works</Link>{a.slug==="what-is-rsvp"&&<Link href="/rsvp-invitation" className="inline-flex min-h-12 items-center underline">Create an RSVP invitation</Link>}{a.slug==="send-invitations-on-whatsapp"&&<Link href="/whatsapp-invitation-maker" className="inline-flex min-h-12 items-center underline">WhatsApp invitation maker</Link>}{a.slug==="hindi-wedding-card-matter"&&<Link href="/hindi-wedding-invitation-maker" className="inline-flex min-h-12 items-center underline">Hindi wedding invitation maker</Link>}</div></section>
  </article>
  <section className="mt-12"><h2 className="font-headline text-headline-md">Related invitation guides</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map(v=><ArticleCard key={v.slug} article={v}/>)}</div></section>
  <JsonLd data={{"@context":"https://schema.org","@type":"BlogPosting",headline:a.title,description:a.description,mainEntityOfPage:absolute(path),image:absolute(path+"/og"),datePublished:a.published,dateModified:a.updated,author:{"@type":"Organization",name:BRAND,url:SITE},publisher:{"@id":SITE+"/#organization"},inLanguage:"en-IN"}}/>
 </main><SiteFooter/></>;
}
