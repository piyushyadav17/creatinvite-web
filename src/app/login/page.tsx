import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/site-header";
import LoginForm from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save invitation drafts and manage your celebrations.",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center gap-gutter-lg px-gutter-md py-section-sm sm:px-section-sm lg:px-section-lg">
        <Link href="/" aria-label="CreateInvite home">
          <Logo />
        </Link>
        <div>
          <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">Welcome back</h1>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
            Sign in to save drafts and manage your invitations.
          </p>
        </div>
        <LoginForm />
      </div>
      <div className="relative hidden bg-gold-tint lg:block">
        <Image
          src="/images/invite/blush-roses.png"
          alt="Blush roses invitation motif"
          fill
          sizes="50vw"
          className="object-cover"
        />
      </div>
    </main>
  );
}
