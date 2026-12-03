import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";

export const metadata = { title: "Welcome back", robots: { index: false, follow: false } };
export default function Page() {
  return <AuthLayout title="Welcome back" description="Sign in to manage your account."><LoginForm mode="signin" /></AuthLayout>;
}
