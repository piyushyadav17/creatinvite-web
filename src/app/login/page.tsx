import AuthLayout from "@/components/auth/auth-layout";
import OtpForm from "@/components/auth/otp-form";
export const metadata = { title: "Sign in", robots: { index: false, follow: false } };
export default function Page() {
  return <AuthLayout title="Welcome to CreateInvite" description="Sign in or create your account with a verification code sent to your email."><OtpForm /></AuthLayout>;
}
