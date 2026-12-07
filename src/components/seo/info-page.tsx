import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Breadcrumbs from "./breadcrumbs";
import type { ReactNode } from "react";
export default function InfoPage({title,path,children}:{title:string;path:string;children:ReactNode}){
 return <><SiteHeader/><main className="mx-auto max-w-3xl space-y-6 px-gutter-md py-section-sm font-body text-body-md leading-relaxed"><Breadcrumbs items={[{name:"Home",path:"/"},{name:title,path}]}/><h1 className="font-display text-display-md-mobile text-balance md:text-display-md">{title}</h1>{children}</main><SiteFooter/></>;
}
