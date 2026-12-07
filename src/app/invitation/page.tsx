import type { Metadata } from "next";
import Link from "next/link";
import InvitationView from "@/components/invitation/invitation-view";

export const metadata: Metadata = { robots: { index: false, follow: false },
  title: "You're invited",
  description: "A shareable digital invitation.",
};

export default function InvitationPage() {
  return (
    <main className="min-h-screen bg-gold-tint px-gutter-md py-section-sm">
      <div className="mx-auto flex max-w-md flex-col items-center gap-gutter-lg">
        <InvitationView />
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Made with{" "}
          <Link href="/" className="text-light-tertiary underline underline-offset-4">
            CreateInvite
          </Link>
        </p>
      </div>
    </main>
  );
}
