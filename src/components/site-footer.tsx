import Link from "next/link";
import { Logo } from "@/components/site-header";

const FOOTER_GROUPS = [
  {
    title: "Quick Links",
    links: [
      { href: "/", label: "Home" },
      { href: "/templates", label: "Explore Templates" },
      { href: "/pricing", label: "Pricing" },
      { href: "/login", label: "Sign In" },
    ],
  },
  {
    title: "Create an Invitation",
    links: [
      { href: "/templates?event=wedding", label: "Wedding Invitations" },
      { href: "/templates?event=birthday", label: "Birthday Invitations" },
      { href: "/create", label: "Personalized Invitations" },
      { href: "/dashboard", label: "My Invitations" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-section-sm px-gutter-md py-section-sm sm:grid-cols-2 lg:grid-cols-4 lg:gap-gutter-xl lg:px-gutter-xl">
        <div className="flex flex-col items-start gap-gutter-md">
          <Logo />
          <p className="max-w-sm font-body text-body-md leading-relaxed text-light-on-surface-variant">
            Thoughtful digital invitations for life&apos;s most meaningful celebrations. Create, personalize, and share yours in minutes.
          </p>
          <Link
            href="/create"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-light-primary px-gutter-lg font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            Create your invitation
          </Link>
        </div>

        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title} className="flex flex-col items-start gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">{group.title}</h2>
            <ul className="flex flex-col gap-gutter-sm">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="font-body text-body-md text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col items-start gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Here to help</h2>
          <p className="font-body text-body-md leading-relaxed text-light-on-surface-variant">
            Find inspiration, choose a design, and make every celebration feel personal.
          </p>
          <Link
            href="/templates"
            className="font-body text-body-md text-light-primary underline-offset-4 hover:underline"
          >
            Browse all templates
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-sm border-t border-light-outline-variant px-gutter-md py-gutter-lg font-body text-body-sm text-light-on-surface-variant sm:flex-row sm:items-center sm:justify-between lg:px-gutter-xl">
        <p>© {new Date().getFullYear()} CreateInvite.in. All rights reserved.</p>
        <p>Made with care for celebrations everywhere.</p>
      </div>
    </footer>
  );
}
