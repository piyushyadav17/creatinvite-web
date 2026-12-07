import Link from "next/link";
import JsonLd from "./json-ld";
import { breadcrumbSchema } from "@/lib/seo";

export default function Breadcrumbs({ items }: { items: { name:string; path:string }[] }) {
  return <>
    <nav aria-label="Breadcrumb" className="mb-5 font-body text-body-sm text-light-on-surface-variant">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item,i)=><li key={item.path} className="flex min-w-0 items-center gap-2">
          {i>0&&<span aria-hidden="true">/</span>}
          {i===items.length-1?<span aria-current="page" className="break-words">{item.name}</span>:<Link href={item.path} className="underline underline-offset-4">{item.name}</Link>}
        </li>)}
      </ol>
    </nav>
    <JsonLd data={breadcrumbSchema(items)}/>
  </>;
}
