import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";

export const metadata = { title: "Forgot password?", robots: { index: false, follow: false } };
export default function Page() {
  return <AuthLayout title="Forgot password?" description="Enter your email to receive a password reset link."><LoginForm mode="forgot" /></AuthLayout>;
}
