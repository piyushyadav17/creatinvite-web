"use client";
import { trackFunnel } from "@/lib/customer-funnel";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConfirmation } from "@/components/confirmation-provider";
import { hasWorkingChanges } from "@/lib/confirm-new-design";
import { useDraftStore } from "@/lib/draft-store";
import type { Template } from "@/lib/data";
export default function StartTemplateLink({template}:{template:Template}){
 const router=useRouter();const confirm=useConfirmation();const start=useDraftStore(s=>s.startFromTemplate);const href="/create/details?template="+encodeURIComponent(template.id);
 return <Link href={href} className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary" onClick={async e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(hasWorkingChanges()&&!await confirm({title:"Start a new invitation?",description:"Your current working design will be replaced. Saved account and device copies will stay available.",confirmLabel:"Start new design"}))return;start(template.id,template);trackFunnel("select_template");router.push(href);}}>Use design</Link>;
}
