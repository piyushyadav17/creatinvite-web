import Link from "next/link";
import ArticleCard from "@/components/blog/article-card";
import { ARTICLES } from "@/lib/blog-content";
export default function LatestGuides(){
 return <section className="border-b border-light-outline-variant bg-light-surface py-12 lg:py-16"><div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl"><header className="mb-6 text-center"><h2 className="font-display text-display-md-mobile lg:text-display-md">Helpful invitation guides</h2><p className="mt-3 text-light-on-surface-variant">Make your invitation easy to read, share and respond to.</p></header><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ARTICLES.slice(0,3).map(article=><ArticleCard key={article.slug} article={article}/>)}</div><div className="mt-6 text-center"><Link href="/blog" className="inline-flex min-h-12 items-center rounded-full border border-light-outline px-6">Explore all invitation guides</Link></div></div></section>;
}
