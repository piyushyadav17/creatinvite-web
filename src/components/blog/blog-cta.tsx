"use client";
import Link from "next/link";
import { trackPublicFunnel } from "@/lib/customer-funnel";
export default function BlogCta({href}:{href:string}){
 return <Link href={href} onClick={()=>trackPublicFunnel("blog_cta_click")} className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-5 text-light-on-primary">Explore relevant designs</Link>;
}
