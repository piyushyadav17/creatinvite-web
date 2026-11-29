import Link from "next/link";
import { Logo } from "@/components/site-header";

const COLUMNS = [
  {
    title: "Create",
    links: [
      { href: "/create", label: "Create Invitation" },
      { href: "/templates", label: "Templates" },
      { href: "/templates?event=wedding", label: "Weddings" },
      { href: "/templates?event=birthday", label: "Birthday" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/login", label: "Login" },
      { href: "/dashboard", label: "My Invitations" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="mx-auto flex max-w-7xl flex-col gap-section-sm px-gutter-md py-section-sm lg:flex-row lg:justify-between lg:px-gutter-xl">
        <div className="flex max-w-xs flex-col gap-gutter-md">
          <Logo />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Beautiful invitations for every celebration, in English and हिन्दी.
          </p>
        </div>
        <div className="flex gap-section-lg">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-gutter-sm">
              <h2 className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
                {column.title}
              </h2>
              {column.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="font-body text-body-sm text-light-on-surface-variant transition-colors duration-150 hover:text-light-on-surface"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-light-outline-variant py-gutter-md text-center font-body text-body-sm text-light-on-surface-variant">
        Created with CreateInvite
      </div>
    </footer>
  );
}
