import AuthLayout from "@/components/auth/auth-layout";
import LoginForm from "@/components/auth/login-form";

export const metadata = { title: "Welcome back", robots: { index: false, follow: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const params = await searchParams;
  return <AuthLayout title="Welcome back" description="Sign in to manage your account."><LoginForm mode="signin" initialError={params.error === "verification" ? "This verification link is invalid or expired. Request a new link or sign in." : ""} initialMessage={params.notice === "password-updated" ? "Password updated. Sign in with your new password." : ""} /></AuthLayout>;
}
