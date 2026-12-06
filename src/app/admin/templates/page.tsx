import {redirect} from "next/navigation";
import {z} from "zod";
import AdminHeader from "@/components/admin/admin-header";
import CatalogManager from "@/components/admin/catalog-manager";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {catalogRowToTemplate,catalogSelect} from "@/lib/template-design";
import type {Template} from "@/lib/data";
import {catalogMetaSchema,categoryUpdateSchema} from "@/lib/catalog-meta";
export const dynamic="force-dynamic";
export const metadata={title:"Admin templates",robots:{index:false,follow:false}};
export default async function Page(){
 const client=await createSupabaseServerClient();if(!client)redirect("/admin");
 const {data,error}=await client.auth.getUser();if(error||!data.user)redirect("/admin");
 const gate=await client.rpc("admin_password_session");if(gate.data!==true)redirect("/admin");
 const [templates,categories,usage]=await Promise.all([client.from("templates").select(catalogSelect).order("eventId").order("sortOrder",{ascending:false}).limit(1000),client.from("eventCategories").select("id,name,description,hindiLabel,sortOrder,isActive").order("sortOrder"),client.rpc("adminTemplateUsage")]);
 const a=z.array(catalogMetaSchema.extend({eventId:z.string()})).safeParse(templates.data),b=z.array(categoryUpdateSchema).safeParse(categories.data),c=z.array(z.object({templateId:z.string(),totalInvitations:z.coerce.number(),publishedInvitations:z.coerce.number()})).safeParse(usage.data);
 if(templates.error||categories.error||usage.error||!a.success||!b.success||!c.success)throw new Error("Unable to load catalog.");
 const map=new Map(c.data.map(x=>[x.templateId,x]));
 const rows=a.data.map(t=>({...t,totalInvitations:map.get(t.id)?.totalInvitations||0,publishedInvitations:map.get(t.id)?.publishedInvitations||0}));
 return <div className="min-h-screen bg-light-surface"><AdminHeader/><main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl"><h1 className="font-display text-display-md-mobile md:text-display-md">Template management</h1><p className="mb-gutter-lg text-light-on-surface-variant">Manage catalog visibility, prices and featured templates. Payment collection is disabled.</p><CatalogManager rows={rows} categories={b.data} designs={(templates.data||[]).map(catalogRowToTemplate).filter((t):t is Template=>t!==null)}/></main></div>;
}
