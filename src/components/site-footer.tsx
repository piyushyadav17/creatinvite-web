import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/site-header";

const CONTACT = {
  hours: "Mon-Sun 9:00 AM - 10:00 PM",
  phone: "+91 99102 22330",
  email: "createinvite.support@gmail.com",
  address: "CreateInvite Studio, Sector 62, Noida, Uttar Pradesh 201309",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sector+62+Noida",
};

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Explore Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/dashboard", label: "My Invitations" },
  { href: "/login", label: "Sign In" },
  { href: "/support", label: "Help & Support" },
];

const INVITATION_LINKS = [
  { href: "/templates?event=wedding", label: "Wedding Invitations" },
  { href: "/templates?event=engagement", label: "Engagement Invitations" },
  { href: "/templates?event=haldi", label: "Haldi Invitations" },
  { href: "/templates?event=birthday", label: "Birthday Invitations" },
  { href: "/templates?event=anniversary", label: "Anniversary Invitations" },
  { href: "/templates?event=baby-shower", label: "Baby Shower" },
  { href: "/templates?event=housewarming", label: "Housewarming" },
  { href: "/templates?event=mehendi", label: "Mehendi Invitations" },
  { href: "/create", label: "Personalized Invitations" },
];

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://facebook.com/createinvite",
    path: "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com/createinvite",
    path: "M7.8 3h8.4A4.8 4.8 0 0 1 21 7.8v8.4a4.8 4.8 0 0 1-4.8 4.8H7.8A4.8 4.8 0 0 1 3 16.2V7.8A4.8 4.8 0 0 1 7.8 3Zm-.2 1.8A2.8 2.8 0 0 0 4.8 7.6v8.8a2.8 2.8 0 0 0 2.8 2.8h8.8a2.8 2.8 0 0 0 2.8-2.8V7.6a2.8 2.8 0 0 0-2.8-2.8H7.6ZM12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 1.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Zm4.7-2.6a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@createinvite",
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15.2V8.8l5.2 3.2-5.2 3.2Z",
  },
];

const linkClass =
  "font-body text-body-md text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary";

function SocialIcon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
      <path d={path} />
    </svg>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title} className="flex flex-col items-start gap-gutter-lg">
      <h2 className="font-headline text-headline-sm text-light-on-surface">{title}</h2>
      <ul className="flex flex-col gap-gutter-md">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function SiteFooter() {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-section-sm px-gutter-md pt-section-sm pb-gutter-xl sm:grid-cols-2 lg:grid-cols-4 lg:gap-gutter-xl lg:px-gutter-xl">
        <div className="flex flex-col items-start gap-gutter-lg">
          <Logo />
          <p className="max-w-xs font-body text-body-md leading-relaxed text-light-on-surface-variant">
            CreateInvite is the one stop place to design, personalize, and share beautiful digital invitations for every celebration.
          </p>

          <ul className="flex items-center gap-gutter-md">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex size-12 items-center justify-center rounded-full bg-light-surface-container-high text-light-on-surface transition-colors duration-150 hover:bg-light-primary hover:text-light-on-primary"
                >
                  <SocialIcon path={social.path} />
                </a>
              </li>
            ))}
          </ul>

          <div className="w-full border-t border-light-outline-variant pt-gutter-lg">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Help &amp; Support</h2>
            <ul className="mt-gutter-md flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface">
              <li className="flex items-center gap-gutter-md">
                <Clock aria-hidden="true" className="size-5 shrink-0 text-champagne-gold" />
                <span>{CONTACT.hours}</span>
              </li>
              <li>
                <a
                  href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-gutter-md transition-colors duration-150 hover:text-champagne-gold"
                >
                  <Phone aria-hidden="true" className="size-5 shrink-0 text-champagne-gold" />
                  <span>{CONTACT.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex items-center gap-gutter-md transition-colors duration-150 hover:text-champagne-gold"
                >
                  <Mail aria-hidden="true" className="size-5 shrink-0 text-champagne-gold" />
                  <span className="break-all">{CONTACT.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <FooterColumn title="Quick Links" links={QUICK_LINKS} />
        <FooterColumn title="Invitations" links={INVITATION_LINKS} />

        <div className="flex flex-col items-start gap-gutter-lg">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Our Location</h2>
          <address className="font-body text-body-md not-italic leading-relaxed text-light-on-surface-variant">
            {CONTACT.address}
          </address>
          <a
            href={CONTACT.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-lg bg-light-primary px-gutter-lg font-label text-label-md text-light-on-primary shadow-sm transition-colors duration-150 hover:bg-light-primary-container"
          >
            <MapPin aria-hidden="true" className="size-5" />
            Open in Google Maps
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant py-gutter-lg font-body text-body-sm text-light-on-surface-variant sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-gutter-sm">
            <span>© {new Date().getFullYear()} CreateInvite.in. All Rights Reserved</span>
            <span aria-hidden="true">•</span>
            <Link href="/privacy" className="transition-colors duration-150 hover:text-light-primary">
              Privacy Policy
            </Link>
            <span aria-hidden="true">•</span>
            <Link href="/terms" className="transition-colors duration-150 hover:text-light-primary">
              Terms of Use
            </Link>
          </p>
          <p>Made with care for celebrations everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
