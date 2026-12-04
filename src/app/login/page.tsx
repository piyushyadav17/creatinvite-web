import AuthLayout from "@/components/auth/auth-layout";
import OtpForm from "@/components/auth/otp-form";
import { customerProfileStatus } from "@/components/auth/otp-actions";
import { redirect } from "next/navigation";
export const metadata={title:"Sign in",robots:{index:false,follow:false}};
export default async function Page(){
  const status=await customerProfileStatus();
  if(status==="complete") redirect("/");
  return <AuthLayout title={status==="incomplete"?"Welcome to CreateInvite":"Welcome to CreateInvite"} description={status==="incomplete"?"Complete your account to get started.":"Sign in or create your account with your email."}><OtpForm initialProfile={status==="incomplete"}/></AuthLayout>;
}
