import Image from "next/image";
import Link from "next/link";
import { readingMinutes, type BlogArticle } from "@/lib/blog-content";
export default function ArticleCard({article}:{article:BlogArticle}){
 return <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-paper">
  <div className="flex h-36 items-center justify-center bg-gold-tint p-4"><Image src={article.image} alt="" width={440} height={180} className="h-full w-full object-contain" sizes="(max-width: 640px) 90vw, 360px"/></div>
  <div className="flex flex-1 flex-col gap-3 p-5"><p className="font-label text-label-sm text-light-tertiary">{article.category} · {readingMinutes(article)} min read</p><h3 className="font-headline text-headline-sm"><Link href={"/blog/"+article.slug} className="hover:underline">{article.title}</Link></h3><p className="font-body text-body-sm text-light-on-surface-variant">{article.description}</p><time dateTime={article.published} className="text-sm text-light-on-surface-variant">{new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(article.published))}</time><Link href={"/blog/"+article.slug} className="mt-auto inline-flex min-h-11 items-center font-label text-light-tertiary underline">Read guide <span className="sr-only">{article.title}</span></Link></div>
 </article>;
}
