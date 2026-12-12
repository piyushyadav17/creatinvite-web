import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Logo } from "@/components/site-header";
import WhatsAppSupport from "@/components/whatsapp-support";

const CONTACT = {phone:"+91 99102 22330",email:"createinvite.support@gmail.com"};

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Explore Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/create", label: "Create Invitation" },
  { href: "/demo", label: "Live Demo" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/blog", label: "Invitation Guides" },
  { href: "/about", label: "About CreateInvite" },
];

const INVITATION_LINKS = [
  { href: "/occasions/wedding", label: "Wedding Invitations" },
  { href: "/occasions/engagement", label: "Engagement Invitations" },
  { href: "/occasions/haldi", label: "Haldi Invitations" },
  { href: "/occasions/birthday", label: "Birthday Invitations" },
  { href: "/occasions/anniversary", label: "Anniversary Invitations" },
  { href: "/occasions/baby-shower", label: "Baby Shower" },
  { href: "/occasions/housewarming", label: "Housewarming" },
  { href: "/occasions/mehendi", label: "Mehendi Invitations" },
  { href: "/occasions/sangeet", label: "Sangeet Invitations" },
  { href: "/occasions/reception", label: "Reception Invitations" },
  { href: "/occasions/festival", label: "Festivals & Puja" },
  { href: "/occasions/party", label: "Party Invitations" },
  { href: "/occasions/other", label: "Other Special Events" },
];


const linkClass =
  "font-body text-body-md text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary";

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
    <footer data-site-footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-section-sm px-gutter-md pt-section-sm pb-gutter-xl sm:grid-cols-2 lg:grid-cols-4 lg:gap-gutter-xl lg:px-gutter-xl">
        <div className="flex flex-col items-start gap-gutter-lg">
          <Logo />
          <p className="max-w-xs font-body text-body-md leading-relaxed text-light-on-surface-variant">
            CreateInvite is the one stop place to design, personalize, and share beautiful digital invitations for every celebration.
          </p>


          <div className="w-full border-t border-light-outline-variant pt-gutter-lg">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Help &amp; Support</h2>
            <ul className="mt-gutter-md flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface">
              <li>
                <a
                  data-support-action="" href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-gutter-md transition-colors duration-150 hover:text-champagne-gold"
                >
                  <Phone aria-hidden="true" className="size-5 shrink-0 text-champagne-gold" />
                  <span>{CONTACT.phone}</span>
                </a>
              </li>
              <li>
                <a
                  data-support-action="" href={`mailto:${CONTACT.email}`}
                  className="flex items-center gap-gutter-md transition-colors duration-150 hover:text-champagne-gold"
                >
                  <Mail aria-hidden="true" className="size-5 shrink-0 text-champagne-gold" />
                  <span className="break-all">{CONTACT.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <FooterColumn title="Product" links={QUICK_LINKS} />
        <FooterColumn title="Invitations" links={INVITATION_LINKS} />

        <div className="space-y-8"><FooterColumn title="Help & Support" links={[{href:"/dashboard",label:"My Invitations"},{href:"/resume",label:"Resume Invitation"},{href:"/faq",label:"FAQs"},{href:"/contact",label:"Contact Us"},{href:"/support",label:"Support Centre"}]}/><FooterColumn title="Legal" links={[{href:"/privacy",label:"Privacy Policy"},{href:"/terms",label:"Terms of Use"}]}/></div>
      </div>

      <div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant py-gutter-lg font-body text-body-sm text-light-on-surface-variant xl:flex-row xl:items-center xl:justify-between">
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
          <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-md">
            <p>Made with care for celebrations everywhere.</p>
            <WhatsAppSupport placement="footer" />
          </div>
        </div>
      </div>
    </footer>
  );
}
