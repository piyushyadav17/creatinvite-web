import {redirect} from "next/navigation";
import AdminMfaForm from "@/components/auth/admin-mfa-form";
import {adminMfaStatus} from "@/components/auth/admin-mfa-actions";
export const dynamic="force-dynamic";
export const metadata={title:"Administrator security",robots:{index:false,follow:false}};
export default async function Page(){const result=await adminMfaStatus();if(!result.factors)redirect("/admin");return <main className="min-h-screen bg-light-surface px-4 py-10"><AdminMfaForm factors={result.factors} authorized={Boolean(result.authorized)}/></main>}
