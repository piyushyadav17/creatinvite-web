"use server";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {templateUpdateSchema,categoryUpdateSchema} from "@/lib/catalog-meta";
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
