import JsonLd from "@/components/seo/json-ld";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ArticleCard from "@/components/blog/article-card";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import { ARTICLES, BLOG_CATEGORIES } from "@/lib/blog-content";
import { publicMetadata, absolute, BRAND } from "@/lib/seo";
export const metadata=publicMetadata("Digital Invitation Guides & Wording Ideas","Explore practical wedding and birthday invitation guides, WhatsApp sharing, RSVP, Hindi wording and tips for creating digital invitations in India.","/blog");
export default function BlogPage(){
 return <><SiteHeader/><main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Invitation guides",path:"/blog"}]}/><h1 className="font-display text-display-md-mobile md:text-display-md">Invitation guides & wording ideas</h1><p className="mt-3 max-w-3xl text-body-lg">Find Hindi and English wording for Indian celebrations, plan your invitation video and ask for replies on WhatsApp.</p><nav aria-label="Guide categories" className="my-6 flex flex-wrap gap-2">{BLOG_CATEGORIES.map((category,i)=><a key={category} className="inline-flex min-h-11 items-center rounded-full border px-4" href={"#category-"+i}>{category}</a>)}</nav>{BLOG_CATEGORIES.map((category,i)=><section key={category} id={"category-"+i} className="mt-10 scroll-mt-24"><h2 className="font-headline text-headline-md">{category}</h2><div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ARTICLES.filter(a=>a.category===category).map(a=><ArticleCard key={a.slug} article={a}/>)}</div></section>)}<div className="mt-10 text-center"><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Explore invitation templates</Link></div><JsonLd data={{"@context":"https://schema.org","@type":"Blog",name:BRAND+" invitation guides",url:absolute("/blog"),blogPost:ARTICLES.map(a=>({"@type":"BlogPosting",headline:a.title,url:absolute("/blog/"+a.slug),datePublished:a.published,dateModified:a.updated}))}}/></main><SiteFooter/></>;
}
