"use server";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {templateUpdateSchema,categoryUpdateSchema} from "@/lib/catalog-meta";
import {customTemplateInputSchema} from "@/lib/template-design";
import {revalidatePath} from "next/cache";
async function admin(){
 const client=await createSupabaseServerClient();if(!client)return null;
 const {data,error}=await client.auth.getUser();if(error||!data.user)return null;
 const gate=await client.rpc("admin_password_session");return gate.data===true?client:null;
}
export async function updateTemplate(input:unknown):Promise<{success?:boolean;error?:string}>{
 const parsed=templateUpdateSchema.safeParse(input);if(!parsed.success)return {error:"Check template settings and prices."};
 try{const client=await admin();if(!client)return {error:"Admin access required."};
 const {id,...patch}=parsed.data;
 const result=await client.from("templates").update(patch).eq("id",id).select("id").maybeSingle();
 if(result.error||!result.data)return {error:"Unable to update template."};
 revalidatePath("/admin/templates");revalidatePath("/templates");revalidatePath("/");return {success:true};
 }catch{return {error:"Unable to update template."};}
}
export async function updateCategory(input:unknown):Promise<{success?:boolean;error?:string}>{
 const parsed=categoryUpdateSchema.safeParse(input);if(!parsed.success)return {error:"Check category settings."};
 try{const client=await admin();if(!client)return {error:"Admin access required."};
 const {id,...patch}=parsed.data;const result=await client.from("eventCategories").update(patch).eq("id",id).select("id").maybeSingle();
 if(result.error||!result.data)return {error:"Unable to update category."};
 revalidatePath("/admin/templates");revalidatePath("/templates");revalidatePath("/");return {success:true};
 }catch{return {error:"Unable to update category."};}
}

export async function createTemplate(input:unknown):Promise<{id?:string;error?:string}>{
 const parsed=customTemplateInputSchema.safeParse(input);if(!parsed.success)return {error:"Check the template design and sample details."};
 try{
 const client=await admin();if(!client)return {error:"Admin access required."};
 const v=parsed.data,id="custom-"+crypto.randomUUID();
 const result=await client.from("templates").insert({id,eventId:v.event,name:v.name,theme:v.theme,imageUrl:v.image,styles:v.styles,tier:v.tier,priceMinor:v.priceMinor,salePriceMinor:null,currency:"INR",isActive:false,isFeatured:false,sortOrder:0,popularity:0,sampleContent:{heading:v.heading,names:v.names,details:v.details,layout:v.layout,variant:v.variant,defaultPaper:v.defaultPaper}}).select("id").single();
 if(result.error||!result.data)return {error:"Unable to create template."};
 revalidatePath("/admin/templates");return {id:result.data.id};
 }catch{return {error:"Unable to create template."};}
}
export async function uploadTemplateArtwork(form:FormData):Promise<{path?:string;error?:string}>{
 const file=form.get("artwork");
 if(!(file instanceof File)||file.type!=="image/webp"||file.size<12||file.size>512000)return {error:"Choose a valid compressed WebP image."};
 try{
 const client=await admin();if(!client)return {error:"Admin access required."};
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(String.fromCharCode(...bytes.slice(0,4))!=="RIFF"||String.fromCharCode(...bytes.slice(8,12))!=="WEBP")return {error:"Invalid image."};
 const name=crypto.randomUUID()+".webp";
 const result=await client.storage.from("template-artwork").upload(name,file,{contentType:"image/webp",upsert:false,cacheControl:"31536000"});
 return result.error?{error:"Unable to upload artwork."}:{path:"/api/template-artwork/"+name};
 }catch{return {error:"Unable to upload artwork."};}
}

export async function createCategory(input:unknown):Promise<{success?:boolean;error?:string}>{
 const parsed=categoryUpdateSchema.safeParse(input);
 if(!parsed.success||!/^custom-[a-z0-9-]{1,57}$/.test(parsed.data.id))return {error:"Use a unique category code with lowercase letters, numbers and hyphens."};
 try{const client=await admin();if(!client)return {error:"Admin access required."};
 const result=await client.from("eventCategories").insert({...parsed.data,icon:"calendar",isActive:false}).select("id").single();
 if(result.error||!result.data)return {error:"Unable to create category. The code may already exist."};
 revalidatePath("/admin/templates");return {success:true};}catch{return {error:"Unable to create category."};}
}
