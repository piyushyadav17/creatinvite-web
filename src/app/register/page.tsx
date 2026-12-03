import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";

export const metadata = { title: "Create your account", robots: { index: false, follow: false } };
export default function Page() {
  return <AuthLayout title="Create your account" description="Join CreateInvite and start creating beautiful invitations."><LoginForm mode="signup" /></AuthLayout>;
}
