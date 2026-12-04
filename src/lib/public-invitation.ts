import {cache} from "react";
import {createClient} from "@supabase/supabase-js";
import {supabaseConfig} from "@/lib/supabase/config";
import {invitationSchema} from "@/lib/invitation-schema";
import type {InvitationDraft} from "@/lib/draft-store";
export const resolvePublicInvitation=cache(async(slug:string):Promise<InvitationDraft|null>=>{
 if(!/^[a-f0-9]{32}$/.test(slug))return null;
 const config=supabaseConfig();if(!config)throw new Error("Invitation service unavailable");
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});
 const {data,error}=await client.rpc("resolveInvitation",{p_slug:slug});if(error)throw new Error("Invitation service unavailable");
 const parsed=invitationSchema.safeParse(data);return parsed.success?parsed.data as InvitationDraft:null;
});
export function invitationOrigin(){return process.env.NODE_ENV==="development"?"http://localhost:3000":"https://www.createinvite.in";}
