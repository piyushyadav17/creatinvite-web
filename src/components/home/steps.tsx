import Link from "next/link";
import { ArrowRight, LayoutTemplate, FilePenLine, Share2 } from "lucide-react";

const STEPS = [
  { title: "Choose a design", description: "Choose Royal Baraat with music or the silent Ivory Garden.", icon: LayoutTemplate },
  { title: "Add your details", description: "Add your names, date, venue and family details. Check the live preview.", icon: FilePenLine },
  { title: "Download or share", description: "Send your MP4 on WhatsApp or download the animated invitation with directions.", icon: Share2 },
];

export default function Steps() {
  return (
    <section id="how-it-works" className="bg-light-surface py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-display-md-mobile text-light-on-surface lg:text-display-md">Create your invitation in 3 easy steps</h2>
          <p className="mt-3 font-body text-body-md text-light-on-surface-variant">No design experience needed. Just choose, personalize and share.</p>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-6">
          {STEPS.map(({ title, description, icon: Icon }, index) => (
            <li key={title} className="flex gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:flex-col md:p-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold-tint text-light-tertiary"><Icon className="size-6" aria-hidden="true" /></span>
              <div className="min-w-0">
                <span className="font-label text-label-sm text-light-tertiary">Step {index + 1}</span>
                <h3 className="mt-1 font-headline text-headline-sm text-light-on-surface">{title}</h3>
                <p className="mt-2 font-body text-body-md text-light-on-surface-variant">{description}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <Link href="/create" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-light-primary px-8 py-3 font-label text-label-lg text-light-on-primary hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-4">
            Create Free Invitation <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
